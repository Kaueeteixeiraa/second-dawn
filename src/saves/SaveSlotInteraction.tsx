import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { DeleteSaveConfirmationModal, SaveActionModal } from './SaveSlotDialogs';
import { slotLabel } from './repository';
import type { SaveSlotModel } from './repository';

type Props={
  slot:SaveSlotModel;
  onDismiss:()=>void;
  onCreate:()=>void;
  onContinue:()=>void;
  onDelete:()=>Promise<void>;
};

export function SaveSlotInteraction({slot,onDismiss,onCreate,onContinue,onDelete}:Props){
  const dialog=useRef<HTMLDialogElement>(null);
  const lock=useRef(false);
  const timer=useRef<number|undefined>(undefined);
  const [confirming,setConfirming]=useState(false);
  const [busy,setBusy]=useState(false);
  const [error,setError]=useState('');
  const [closing,setClosing]=useState(false);
  useLayoutEffect(()=>{
    const node=dialog.current;
    if(!node)return;
    node.showModal();
    return ()=>{if(node.open)node.close();};
  },[confirming]);
  useEffect(()=>()=>window.clearTimeout(timer.current),[]);
  function close(next:()=>void){
    if(lock.current||timer.current!==undefined)return;
    const finish=()=>{dialog.current?.close();setClosing(false);next();};
    if(window.matchMedia('(prefers-reduced-motion: reduce)').matches||document.documentElement.dataset.sdReduced==='true'){
      finish();return;
    }
    setClosing(true);
    timer.current=window.setTimeout(()=>{timer.current=undefined;finish();},165);
  }
  function goBack(){
    if(confirming)close(()=>{setError('');setConfirming(false);});
    else close(onDismiss);
  }
  async function remove(){
    if(lock.current||timer.current!==undefined)return;
    lock.current=true;
    setBusy(true);
    setError('');
    try{
      await onDelete();
      lock.current=false;
      close(onDismiss);
    }catch{
      setError('Não foi possível excluir este save. Confira sua conexão e recarregue a lista antes de tentar de novo.');
    }finally{
      lock.current=false;
      setBusy(false);
    }
  }
  const shared={
    label:slotLabel(slot.id),ref:dialog,closing,
    onCancel:(event:React.SyntheticEvent<HTMLDialogElement>)=>{event.preventDefault();goBack();},
  };
  return confirming
    ? <DeleteSaveConfirmationModal {...shared} busy={busy} error={error}
        onBack={goBack} onConfirm={()=>void remove()}/>
    : <SaveActionModal {...shared} occupied={Boolean(slot.campaign)&&slot.campaign?.creatorStatus!=='draft'} draft={slot.campaign?.creatorStatus==='draft'} ready={slot.campaign?.creatorStatus==='ready'} onBack={goBack} onCreate={()=>close(onCreate)}
        onContinue={()=>close(onContinue)} onDelete={()=>close(()=>setConfirming(true))}/>;
}
