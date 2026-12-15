import { useRef,useState } from 'react';
export function useExitDialog(onExit:()=>Promise<void>){
 const dialog=useRef<HTMLDialogElement>(null),lock=useRef(false);
 const [error,setError]=useState('');
 const [busy,setBusy]=useState(false);
 async function confirm(){
  if(lock.current)return;
  lock.current=true;setBusy(true);setError('');
  try{await onExit();dialog.current?.close();}
  catch{setError('Não foi possível encerrar a sessão. Você ainda está no jogo.');}
  finally{lock.current=false;setBusy(false);}
 }
 return {
  open:()=>{setError('');dialog.current?.showModal();},
  exitDialog:<dialog ref={dialog} className="terms-dialog save-exit-dialog" aria-labelledby="save-exit-title" onCancel={e=>{if(busy)e.preventDefault();}}>
      <h2 id="save-exit-title">Sair de Second Dawn?</h2>
      <p>Você voltará à tela inicial. Suas histórias salvas não serão apagadas.</p>
      {error&&<p role="alert" className="save-exit-error">{error}</p>}
      <div className="save-exit-actions">
        <button type="button" className="text-action" autoFocus disabled={busy} onClick={()=>dialog.current?.close()}>Cancelar</button>
        <button type="button" className="save-exit-confirm" disabled={busy} onClick={confirm}>{busy?'Saindo…':'Sair'}</button>
      </div>
    </dialog>
 };
}
