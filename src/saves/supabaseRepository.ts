import type { SupabaseClient } from '@supabase/supabase-js';
import { SLOT_IDS } from './repository';
import type { Campaign,SaveRecord,SaveRepository,SlotId } from './repository';

const columns='slot_number,story_name,character_name,chapter_id,scene_id,game_state,thumbnail_url,updated_at,revision';
function slotNumber(id:SlotId){
 const i=SLOT_IDS.indexOf(id);
 if(i===-1)throw new Error('Slot inválido.');
 return i+1;
}
type SaveRow={slot_number:number;story_name:string;character_name:string;chapter_id:string;scene_id:string;game_state:unknown;thumbnail_url:string|null;updated_at:string;revision:number};
type Obj=Record<string,unknown>;
const object=(x:unknown):Obj=>x&&typeof x==='object'&&!Array.isArray(x)?x as Obj:{};
const only=<T>(input:unknown,check:(value:unknown)=>value is T):Record<string,T>=>Object.fromEntries(
 Object.entries(object(input)).filter((entry):entry is [string,T]=>check(entry[1])),
);
type Atom=string|number|boolean|null;
const atom=(value:unknown):value is Atom=>value===null||typeof value==='string'||typeof value==='boolean'||typeof value==='number'&&Number.isFinite(value);
function fromRow(row:SaveRow):SaveRecord{
 const slotId=SLOT_IDS[row.slot_number-1];if(!slotId)throw new Error('Slot inválido.');
 const state=object(row.game_state),parsedRelationships=Object.entries(object(state.relationships)).flatMap(([key,input])=>{
   const value=object(input);
   return typeof value.status==='string'&&typeof value.affinity==='number'?[[key,{status:value.status,affinity:value.affinity}] as const]:[];
 });
 return {slotId,revision:row.revision,storyName:row.story_name,character:{name:row.character_name,appearance:only(state.appearance,atom)},
  chapter:{id:row.chapter_id,title:typeof state.chapterTitle==='string'?state.chapterTitle:row.chapter_id,sceneId:row.scene_id},
  choices:only(state.choices,(x):x is string=>typeof x==='string'),relationships:Object.fromEntries(parsedRelationships),
  inventory:only(state.inventory,(x):x is number=>typeof x==='number'&&Number.isFinite(x)),progress:only(state.progress,atom),
  updatedAt:row.updated_at,thumbnailUrl:row.thumbnail_url?.startsWith('https://')?row.thumbnail_url:undefined};
}
const payload=(c:Campaign)=>({
 story_name:c.storyName,character_name:c.character.name,chapter_id:c.chapter.id,scene_id:c.chapter.sceneId,
 thumbnail_url:c.thumbnailUrl??null,game_state:{chapterTitle:c.chapter.title,appearance:c.character.appearance,
  choices:c.choices,relationships:c.relationships,inventory:c.inventory,progress:c.progress},
});
export function playerSaveRepository(db:SupabaseClient,userId:string):SaveRepository{
 return {
  async list(){
   // Scope on both client and server; Row Level Security is the authorization boundary.
   const r=await db.from('game_saves').select(columns).eq('user_id',userId).order('slot_number').limit(10);
   if(r.error)throw new Error('Não foi possível abrir seus saves.');
   return ((r.data??[]) as SaveRow[]).map(fromRow);
  },
  async load(id){
   const r=await db.from('game_saves').select(columns).eq('user_id',userId).eq('slot_number',slotNumber(id)).maybeSingle();
   if(r.error)throw new Error('Não foi possível abrir este save.');
   return r.data?fromRow(r.data as SaveRow):null;
  },
  async create(id,c){
   const r=await db.from('game_saves').insert({...payload(c),slot_number:slotNumber(id)}).select(columns).single();
   if(r.error||!r.data)throw new Error(r.error?.code==='23505'?'Este slot já contém uma história.':'Não foi possível criar o save.');
   return fromRow(r.data as SaveRow);
  },
  async update(id,revision,c){
   const r=await db.from('game_saves').update(payload(c)).eq('user_id',userId).eq('slot_number',slotNumber(id)).eq('revision',revision).select(columns).maybeSingle();
   if(r.error||!r.data)throw new Error('Não foi possível salvar. Abra a versão mais recente do slot.');
   return fromRow(r.data as SaveRow);
  },
 };
}
