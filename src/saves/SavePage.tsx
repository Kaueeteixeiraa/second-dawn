import { useEffect, useMemo, useRef, useState } from 'react';
import { Diamond } from '../ui/Atmosphere';
import { SaveIcon } from './SaveIcons';
import { SaveSidebar } from './SaveSidebar';
import { SaveGrid } from './SaveGrid';
import { SaveSlotInteraction } from './SaveSlotInteraction';
import { assembleSlots, slotLabel } from './repository';
import type { SaveRecord, SaveRepository, SaveSlotModel, SlotId } from './repository';
import { useExitDialog } from '../ui/useExitDialog';
import './saves.css';

export type SavePageProps={
 repository?:SaveRepository;
 initialRecords?:ReadonlyArray<SaveRecord>;
 onNewStory?:(slot:SlotId)=>void;
 onContinue?:(record:SaveRecord)=>void;
 onSaveRemoved?:(slot:SlotId)=>void;
 onExit:()=>Promise<void>;
 onSettings?:()=>void;
 onCredits?:()=>void;
 preview?:boolean;
};
export function SavePage({repository,initialRecords,onNewStory,onContinue,onSaveRemoved,onExit,onSettings,onCredits,preview=false}:SavePageProps) {
  const heading=useRef<HTMLHeadingElement>(null);
  const {open,exitDialog}=useExitDialog(onExit);
  const [records,setRecords]=useState<ReadonlyArray<SaveRecord>>(initialRecords??[]);
  const [selection,setSelection]=useState<SaveSlotModel|null>(null);
  const trigger=useRef<HTMLButtonElement|null>(null);
  const [notice,setNotice]=useState('');
  const [loadState,setLoadState]=useState<'idle'|'loading'|'error'>(repository&&!initialRecords?'loading':'idle');
  const slots=useMemo(()=>assembleSlots(records),[records]);
  useEffect(()=>{heading.current?.focus({preventScroll:true});},[]);
  useEffect(()=>{
    if(initialRecords){setRecords(initialRecords);setLoadState('idle');return;}
    if(!repository)return;
    let current=true;
    setLoadState('loading');setRecords([]);setSelection(null);setNotice('');
    repository.list().then(found=>{if(current){setRecords(found);setLoadState('idle');}},
      ()=>{if(current)setLoadState('error');});
    return ()=>{current=false;};
  },[repository,initialRecords]);
  function select(slot:SaveSlotModel,button:HTMLButtonElement){
    if(loadState!=='idle')return;
    trigger.current=button;
    setNotice('');
    setSelection(slot);
  }
  function dismiss(){
    setSelection(null);
    trigger.current?.focus({preventScroll:true});
  }
  function create(slot:SaveSlotModel){
    dismiss();
    if(slot.campaign&&slot.campaign.creatorStatus!=='draft')return;
    if(onNewStory)onNewStory(slot.id);
    else setNotice(`${slotLabel(slot.id)} selecionado. A criação de personagem estará disponível em breve.`);
  }
  function resume(slot:SaveSlotModel){
    dismiss();
    if(!slot.campaign)return;
    if(onContinue)onContinue(slot.campaign);
    else setNotice(`${slotLabel(slot.id)} selecionado. A continuação da história estará disponível em breve.`);
  }
  async function remove(slot:SaveSlotModel){
    const label=slotLabel(slot.id);
    if(!slot.campaign){setNotice(`${label} já está vazio.`);return;}
    if(!repository)throw new Error('Repositório indisponível.');
    await repository.remove(slot.id,slot.campaign);
    setRecords(current=>current.filter(record=>record.slotId!==slot.id));
    onSaveRemoved?.(slot.id);
    setNotice(`${label} excluído. O slot está vazio.`);
  }
  return <section className="save-page enter-view" aria-labelledby="saves-title">
    <SaveSidebar onSaves={()=>heading.current?.focus()} onExit={open} onSettings={onSettings} onCredits={onCredits}/>
    <section className="save-content">
      <header className="save-page-heading">
        <h1 id="saves-title" ref={heading} tabIndex={-1}><SaveIcon icon="save"/> Saves</h1>
        <p>Salve seu progresso e continue sua história quando quiser.</p>
        <div className="save-divider" aria-hidden="true"><Diamond/></div>
      </header>
      {loadState==='idle'?<SaveGrid slots={slots} selected={selection?.id??null} onSelect={select}/>:null}
      <p className="save-status" role="status">{loadState==='loading'?'Consultando seus saves…':loadState==='error'?'Não foi possível abrir seus saves. Nenhuma história foi alterada.':notice||(preview?'Prévia visual · nenhum save real é criado.':' ')}</p>
    </section>
    {exitDialog}
    {selection&&<SaveSlotInteraction key={selection.id} slot={selection} onDismiss={dismiss}
      onCreate={()=>create(selection)} onContinue={()=>resume(selection)} onDelete={()=>remove(selection)}/>}
  </section>;
}
