import { useEffect, useMemo, useRef, useState } from 'react';
import { Diamond } from '../ui/Atmosphere';
import { SaveIcon } from './SaveIcons';
import { SaveSidebar } from './SaveSidebar';
import { SaveGrid } from './SaveGrid';
import { assembleSlots, slotLabel } from './repository';
import type { SaveRecord, SaveRepository, SaveSlotModel, SlotId } from './repository';
import { useExitDialog } from '../ui/useExitDialog';
import './saves.css';

export type SavePageProps={
 repository?:SaveRepository;
 initialRecords?:ReadonlyArray<SaveRecord>;
 onNewStory?:(slot:SlotId)=>void;
 onContinue?:(record:SaveRecord)=>void;
 onExit:()=>Promise<void>;
 onSettings?:()=>void;
 onCredits?:()=>void;
 preview?:boolean;
};
export function SavePage({repository,initialRecords,onNewStory,onContinue,onExit,onSettings,onCredits,preview=false}:SavePageProps) {
  const heading=useRef<HTMLHeadingElement>(null);
  const {open,exitDialog}=useExitDialog(onExit);
  const [records,setRecords]=useState<ReadonlyArray<SaveRecord>>(initialRecords??[]);
  const [selection,setSelection]=useState<SlotId|null>(null);
  const [notice,setNotice]=useState('');
  const [loadState,setLoadState]=useState<'idle'|'loading'|'error'>(repository&&!initialRecords?'loading':'idle');
  const slots=useMemo(()=>assembleSlots(records),[records]);
  useEffect(()=>{heading.current?.focus({preventScroll:true});},[]);
  useEffect(()=>{
    if(!repository||initialRecords)return;
    let current=true;
    setLoadState('loading');setRecords([]);setSelection(null);setNotice('');
    repository.list().then(found=>{if(current){setRecords(found);setLoadState('idle');}},
      ()=>{if(current)setLoadState('error');});
    return ()=>{current=false;};
  },[repository,initialRecords]);
  function select(slot:SaveSlotModel){
    if(loadState!=='idle')return;
    setSelection(slot.id);
    const label=slotLabel(slot.id);
    if(slot.campaign){
      setNotice(onContinue?`${label} selecionado.`:`${label} selecionado. A continuação da história ainda não está disponível.`);
      onContinue?.(slot.campaign);
    }else{
      setNotice(onNewStory?`${label} selecionado.`:`${label} selecionado. Nenhuma história foi criada neste slot.`);
      onNewStory?.(slot.id);
    }
  }
  return <section className="save-page enter-view" aria-labelledby="saves-title">
    <SaveSidebar onSaves={()=>heading.current?.focus()} onExit={open} onSettings={onSettings} onCredits={onCredits}/>
    <section className="save-content">
      <header className="save-page-heading">
        <h1 id="saves-title" ref={heading} tabIndex={-1}><SaveIcon icon="save"/> Saves</h1>
        <p>Salve seu progresso e continue sua história quando quiser.</p>
        <div className="save-divider" aria-hidden="true"><Diamond/></div>
      </header>
      {loadState==='idle'?<SaveGrid slots={slots} selected={selection} onSelect={select}/>:null}
      <p className="save-status" role="status">{loadState==='loading'?'Consultando seus saves…':loadState==='error'?'Não foi possível abrir seus saves. Nenhuma história foi alterada.':notice||(preview?'Prévia visual · nenhum save real é criado.':' ')}</p>
    </section>
    {exitDialog}
  </section>;
}
