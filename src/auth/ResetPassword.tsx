import { useRef,useState } from 'react';
import type { FormEvent } from 'react';
import { AccountLayout } from '../ui/AccountLayout';
import { FormField } from '../registration/RegistrationFields';
import { PortalButton } from '../ui/PortalButton';
import type { AuthService } from './service';

export function ResetPassword({service,onExit}:{service:AuthService;onExit:(message?:string)=>void}){
 const heading=useRef<HTMLHeadingElement>(null),busyRef=useRef(false);
 const [busy,setBusy]=useState(false),[notice,setNotice]=useState('');
 async function submit(e:FormEvent<HTMLFormElement>){
  e.preventDefault();if(busyRef.current)return;
  const form=e.currentTarget,d=new FormData(form),password=String(d.get('password')??'');
  if(password.length<8||password!==d.get('confirm')){setNotice('Use pelo menos 8 caracteres e repita exatamente a mesma senha.');return;}
  busyRef.current=true;setBusy(true);setNotice('');
  try{
   const r=await service.changeRecoveredPassword?.(password);
   if(r?.status==='success')onExit(r.message);
   else setNotice(r?.message??'Recuperação indisponível.');
  }catch{setNotice('Não foi possível alterar a senha. Solicite um novo link e tente novamente.');}
  finally{form.reset();busyRef.current=false;setBusy(false);}
 }
 return <AccountLayout className="login-screen" id="reset-password" title="Nova senha" subtitle="Escolha sua nova senha para Second Dawn." headingRef={heading}>
  <form className="registration-form login-form" onSubmit={submit} noValidate>
   <div className="registration-fields">
    <FormField name="password" label="Nova senha" icon="lock" secret prefix="reset" maxLength={128} autoComplete="new-password"/>
    <FormField name="confirm" label="Confirmar nova senha" icon="lock" secret prefix="reset" maxLength={128} autoComplete="new-password"/>
   </div>
   <p className="registration-status" role="status">{notice}</p>
   <div className="registration-buttons">
    <PortalButton icon="key" type="submit" disabled={busy}>Salvar nova senha</PortalButton>
    <PortalButton icon="back" tone="secondary" type="button" disabled={busy} onClick={()=>onExit()}>Voltar</PortalButton>
   </div>
  </form>
 </AccountLayout>;
}
