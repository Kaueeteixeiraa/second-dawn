export const SLOT_IDS = ['save-01','save-02','save-03','save-04','save-05','save-06','save-07','save-08','save-09','save-10'] as const;
export type SlotId = typeof SLOT_IDS[number];
type SaveAtom=string|number|boolean|null;
export type Campaign = {
  storyName:string;
  character:{name:string;appearance:Record<string,SaveAtom>};
  chapter:{id:string;title:string;sceneId:string};
  choices:Record<string,string>;
  relationships:Record<string,{status:string;affinity:number}>;
  inventory:Record<string,number>;
  progress:Record<string,SaveAtom>;
  updatedAt:string;
  thumbnailUrl?:string;
};
export type SaveRecord=Campaign&{slotId:SlotId;revision:number};
export type SaveSlotModel={id:SlotId;campaign:SaveRecord|null};
export type SaveVersion=Pick<SaveRecord,'revision'|'updatedAt'>;
export const sameSaveVersion=(a:SaveVersion,b:SaveVersion)=>a.revision===b.revision&&a.updatedAt===b.updatedAt;
export interface SaveRepository {
  remove:(id:SlotId,expected:SaveVersion)=>Promise<void>;
  list:()=>Promise<ReadonlyArray<SaveRecord>>;
  load:(id:SlotId)=>Promise<SaveRecord|null>;
  create:(id:SlotId,campaign:Campaign)=>Promise<SaveRecord>;
  update:(id:SlotId,expectedRevision:number,campaign:Campaign)=>Promise<SaveRecord>;
}
export function slotLabel(id:SlotId){return 'Save '+id.slice(-2);}
export function assembleSlots(records:ReadonlyArray<SaveRecord>):SaveSlotModel[]{
  const byId=new Map(records.map(entry=>[entry.slotId,entry]));
  return SLOT_IDS.map(id=>({id,campaign:byId.get(id)??null}));
}
/** Per-player store contract and a session-local implementation for tests.
 * The live app does not instantiate this: saved stories eventually come from the authenticated player's repository.
 */
export function createSessionSaveRepository():SaveRepository {
  const slots=new Map<SlotId,SaveRecord>();
  function check(id:SlotId){if(!SLOT_IDS.includes(id))throw new Error('Slot inválido.');}
  return {
    async list(){return [...slots.values()].map(row=>structuredClone(row));},
    async load(id){check(id);return structuredClone(slots.get(id)??null);},
    async create(id,campaign){
      check(id);
      if(slots.has(id))throw new Error('Este slot já contém uma história.');
      const added=structuredClone({...campaign,slotId:id,revision:1});
      slots.set(id,added);return structuredClone(added);
    },
    async remove(id,expected){
      check(id);
      const existing=slots.get(id);
      if(!existing)return;
      if(!sameSaveVersion(existing,expected))throw new Error('O save foi alterado.');
      slots.delete(id);
    },
    async update(id,expectedRevision,campaign){
      check(id);
      const existing=slots.get(id);
      if(!existing||existing.revision!==expectedRevision)throw new Error('O save foi alterado. Abra a versão mais recente.');
      const next=structuredClone({...campaign,slotId:id,revision:expectedRevision+1});
      slots.set(id,next);return structuredClone(next);
    }
  };
}
