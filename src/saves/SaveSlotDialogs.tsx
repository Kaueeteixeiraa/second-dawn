import { useId } from 'react';
import type { ComponentPropsWithRef, ReactNode } from 'react';
import { Diamond } from '../ui/Atmosphere';
import { OrnamentalCorner } from '../ui/OrnamentalCorner';
import { OrnamentalRose } from '../ui/OrnamentalRose';
import { SaveIcon } from './SaveIcons';
import './save-slot-dialogs.css';

type FrameProps=ComponentPropsWithRef<'dialog'>&{closing:boolean;title:string;description:ReactNode;children:ReactNode};

function SaveDialogFrame({closing,title,description,children,...dialog}:FrameProps){
  const id=useId();
  return <dialog {...dialog} className="slot-dialog" data-closing={closing||undefined}
    aria-labelledby={id+'-title'} aria-describedby={id+'-description'}>
    <div className="slot-dialog-body">
      <div className="slot-dialog-art" aria-hidden="true">
        <div className="slot-dialog-rim"/>
        <div className="slot-dialog-mist"/>
        <span className="slot-dialog-corner slot-dialog-corner--left"><OrnamentalCorner/></span>
        <span className="slot-dialog-corner slot-dialog-corner--right"><OrnamentalCorner/></span>
        <OrnamentalRose className="slot-dialog-rose slot-dialog-rose--left"/>
        <OrnamentalRose className="slot-dialog-rose slot-dialog-rose--right"/>
        <svg className="slot-dialog-star" viewBox="0 0 100 100">
          <path d="M50 0 56 38 80 20 62 44 100 50 62 56 80 80 56 62 50 100 44 62 20 80 38 56 0 50 38 44 20 20 44 38Z" fill="#ff163e"/>
          <path d="M50 28 54 45 69 50 54 55 50 72 45 55 31 50 45 45Z" fill="#ff6b67"/>
        </svg>
        <Diamond className="slot-dialog-bottom"/>
      </div>
      <div className="slot-dialog-content">
        <div className="slot-dialog-heading">
          <span aria-hidden="true"><Diamond/></span>
          <h2 id={id+'-title'}>{title}</h2>
          <span aria-hidden="true"><Diamond/></span>
        </div>
        <p id={id+'-description'} className="slot-dialog-description">{description}</p>
        {children}
      </div>
    </div>
  </dialog>;
}

type ButtonProps=ComponentPropsWithRef<'button'>&{icon:'person-add'|'trash'|'back'|'continue';variant?:'primary'|'back'};
function SlotButton({icon,variant,children,...props}:ButtonProps){
  return <button type="button" className={'slot-dialog-btn'+(variant?' slot-dialog-btn--'+variant:'')} {...props}>
    <SaveIcon icon={icon}/><span>{children}</span>
  </button>;
}

type CommonProps=Omit<FrameProps,'title'|'description'|'children'>&{label:string};

export function SaveActionModal({label,occupied,draft,ready,onCreate,onDelete,onBack,onContinue,closing,...dialog}:CommonProps&{
  occupied:boolean;draft:boolean;ready:boolean;onCreate:()=>void;onContinue:()=>void;onDelete:()=>void;onBack:()=>void;
}){
  return <SaveDialogFrame {...dialog} title={label} closing={closing}
    description={<>{ready?'Personagem confirmada. A história ainda não começou.':occupied?'Este slot contém uma história.':draft?'Este slot contém um visual em rascunho.':'Este slot está vazio.'}<br/>O que você deseja fazer?</>}>
    <div className="slot-dialog-actions">
      {occupied ? <SlotButton icon="continue" variant="primary" onClick={onContinue} disabled={closing}>Continuar</SlotButton>
        : <SlotButton icon="person-add" variant="primary" onClick={onCreate} disabled={closing}>{draft?'Editar Personagem':'Criar Personagem'}</SlotButton>}
      <SlotButton icon="trash" onClick={onDelete} disabled={closing}>Excluir</SlotButton>
    </div>
    <SlotButton icon="back" variant="back" autoFocus onClick={onBack} disabled={closing}>Voltar</SlotButton>
  </SaveDialogFrame>;
}

export function DeleteSaveConfirmationModal({label,busy,closing,error,onBack,onConfirm,...dialog}:CommonProps&{
  busy:boolean;error:string;onBack:()=>void;onConfirm:()=>void;
}){
  return <SaveDialogFrame {...dialog} title={`Excluir ${label}?`} closing={closing}
    description={<>Tem certeza de que deseja excluir este espaço de salvamento?<br/>Essa ação não poderá ser desfeita.</>}>
    {error&&<p className="slot-dialog-error" role="alert">{error}</p>}
    <div className="slot-dialog-actions">
      <SlotButton icon="back" autoFocus onClick={onBack} disabled={busy||closing}>Cancelar</SlotButton>
      <SlotButton icon="trash" variant="primary" onClick={onConfirm} disabled={busy||closing} aria-busy={busy}>
        {busy?'Excluindo…':'Excluir definitivamente'}
      </SlotButton>
    </div>
  </SaveDialogFrame>;
}
