import { collection, doc, getDocFromServer, getDocsFromServer, runTransaction, serverTimestamp } from 'firebase/firestore';
import type { Firestore, Timestamp } from 'firebase/firestore';
import { SLOT_IDS, sameSaveVersion, assertCharacterSlot, characterCampaign } from './repository';
import type { Campaign,CharacterStatus,SaveRecord,SaveRepository,SlotId } from './repository';
type SaveRow={slotNumber:number;storyName:string;characterName:string;chapterId:string;sceneId:string;gameState:unknown;thumbnailUrl:string|null;updatedAt:Timestamp;revision:number;creatorStatus?:CharacterStatus};
type Obj=Record<string,unknown>;
const object=(x:unknown):Obj=>x&&typeof x==='object'&&!Array.isArray(x)?x as Obj:{};
const only=<T>(input:unknown,check:(value:unknown)=>value is T):Record<string,T>=>Object.fromEntries(
 Object.entries(object(input)).filter((entry):entry is [string,T]=>check(entry[1])),
);
type Atom=string|number|boolean|null;
const atom=(value:unknown):value is Atom=>value===null||typeof value==='string'||typeof value==='boolean'||typeof value==='number'&&Number.isFinite(value);
function fromRow(row:SaveRow):SaveRecord{
 const slotId=SLOT_IDS[row.slotNumber-1];if(!slotId)throw new Error('Slot inválido.');
 const state=object(row.gameState),parsedRelationships=Object.entries(object(state.relationships)).flatMap(([key,input])=>{
   const value=object(input);
   return typeof value.status==='string'&&typeof value.affinity==='number'?[[key,{status:value.status,affinity:value.affinity}] as const]:[];
 });
 return {slotId,creatorStatus:row.creatorStatus,revision:row.revision,storyName:row.storyName,character:{name:row.characterName,appearance:only(state.appearance,atom)},
  chapter:{id:row.chapterId,title:typeof state.chapterTitle==='string'?state.chapterTitle:row.chapterId,sceneId:row.sceneId},
  choices:only(state.choices,(x):x is string=>typeof x==='string'),relationships:Object.fromEntries(parsedRelationships),
  inventory:only(state.inventory,(x):x is number=>typeof x==='number'&&Number.isFinite(x)),progress:only(state.progress,atom),
  updatedAt:row.updatedAt.toDate().toISOString(),thumbnailUrl:row.thumbnailUrl?.startsWith('https://')?row.thumbnailUrl:undefined};
}

export function playerSaveRepository(db:Firestore,uid:string):SaveRepository{
 const saves=collection(db,'users',uid,'saves');
 const getRef=(id:SlotId)=>{if(!SLOT_IDS.includes(id))throw new Error('Slot inválido.');return doc(saves,id);};
 const payload=(id:SlotId,c:Campaign)=>({
  slotNumber:SLOT_IDS.indexOf(id)+1, storyName:c.storyName, characterName:c.character.name,
  chapterId:c.chapter.id, sceneId:c.chapter.sceneId, thumbnailUrl:c.thumbnailUrl??null,
  gameState:{chapterTitle:c.chapter.title,appearance:c.character.appearance,choices:c.choices,
    relationships:c.relationships,inventory:c.inventory,progress:c.progress}, updatedAt:serverTimestamp(),
 });
 async function load(id:SlotId){
  const snap=await getDocFromServer(getRef(id)); return snap.exists()?fromRow(snap.data() as SaveRow):null;
 }
 return {
  async list(){return (await getDocsFromServer(saves)).docs.map(entry=>fromRow(entry.data() as SaveRow));},
  load,
  async remove(id,expected){
   const ref=getRef(id);
   // Transactions require a connection and recheck the document if it changes.
   await runTransaction(db,async tx=>{
    const before=await tx.get(ref);
    if(!before.exists())return;
    const current=fromRow(before.data() as SaveRow);
    if(!sameSaveVersion(current,expected))throw new Error('O save foi alterado.');
    tx.delete(ref);
   });
  },
  async create(id,c){
   const ref=getRef(id);
   await runTransaction(db,async tx=>{
    if((await tx.get(ref)).exists())throw new Error('Este slot já contém uma história.');
    tx.set(ref,{...payload(id,c),createdAt:serverTimestamp(),revision:1});
   });
   const saved=await load(id);if(!saved)throw new Error('O save não está disponível.');return saved;
  },
  async saveCharacter(id,expected,input){
   const ref=getRef(id);
   await runTransaction(db,async tx=>{
    const before=await tx.get(ref);
    const existing=before.exists()?fromRow(before.data() as SaveRow):null;
    assertCharacterSlot(existing,expected);
    const next={...payload(id,characterCampaign(input)),creatorStatus:input.status,revision:(existing?.revision??0)+1};
    if(existing)tx.update(ref,next);
    else tx.set(ref,{...next,createdAt:serverTimestamp()});
   });
   const saved=await load(id);if(!saved)throw new Error('Não foi possível confirmar o salvamento.');return saved;
  },
  async update(id,revision,c){
   const ref=getRef(id);
   await runTransaction(db,async tx=>{
    const before=await tx.get(ref);
    if(before.data()?.revision!==revision||before.data()?.creatorStatus==='draft')throw new Error('O save foi alterado. Abra a versão mais recente.');
    tx.update(ref,{...payload(id,c),revision:revision+1});
   });
   const saved=await load(id);if(!saved)throw new Error('O save não está disponível.');return saved;
  },
 };
}
