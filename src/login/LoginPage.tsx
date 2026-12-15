import { useEffect, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { AccountLayout } from '../ui/AccountLayout';
import { PortalButton } from '../ui/PortalButton';
import { FormField } from '../registration/RegistrationFields';
import { validate } from '../auth/validation';
import type { Credentials, Errors } from '../auth/validation';
import { previewAuth } from '../auth/service';
import type { AuthOutcome, AuthService } from '../auth/service';
import { getRememberedIdentifier, rememberIdentifier } from '../auth/flow';
import type { LoginArrival } from '../auth/flow';
import './login.css';

type Props={onBack:()=>void;onRecover:()=>void;onAuthenticated:(userId?:string)=>void;loginNotice?:string;arrival:LoginArrival|null;service:AuthService};
function initialRemembered(){
  try{return getRememberedIdentifier(window.localStorage);}catch{return '';}
}
function saveIdentifier(identifier:string,remember:boolean){
  try{rememberIdentifier(window.localStorage,identifier,remember);}catch{/* Storage may be disabled. */}
}
export function LoginPage({onBack,onRecover,onAuthenticated,loginNotice,arrival,service}:Props){
  const heading=useRef<HTMLHeadingElement>(null);
  const form=useRef<HTMLFormElement>(null);
  const busy=useRef(false);
  const [saved]=useState(initialRemembered);
  const [remember,setRemember]=useState(Boolean(saved));
  const [errors,setErrors]=useState<Errors>({});
  const [outcome,setOutcome]=useState<AuthOutcome|null>(null);
  const [pending,setPending]=useState(false);
  const [remedy,setRemedy]=useState<'resend'|'profile'|null>(null);
  const [secretRevision,setSecretRevision]=useState(0);
  useEffect(()=>{
    if(arrival)form.current?.querySelector<HTMLInputElement>('#login-password')?.focus({preventScroll:true});
    else heading.current?.focus({preventScroll:true});
  },[arrival]);
  async function submit(event:FormEvent<HTMLFormElement>){
    event.preventDefault();if(busy.current)return;
    const node=event.currentTarget,data=new FormData(node);
    const values:Credentials={
      identifier:String(data.get('identifier')??'').trim(),password:String(data.get('password')??''),
      username:'',email:'',confirm:'',terms:false,
    };
    const findings=validate('entrar',values);setErrors(findings);setOutcome(null);
    const invalid=findings.identifier?'identifier':findings.password?'password':null;
    if(invalid){node.querySelector<HTMLInputElement>('#login-'+invalid)?.focus();return;}
    const persist=data.has('remember');
    saveIdentifier(values.identifier,persist);
    busy.current=true;setPending(true);
    let keepForResend=false;
    try{
      const result=await service.signIn({identifier:values.identifier,password:values.password,remember:persist});
      if(form.current!==node)return;
      if(result.status==='success'){onAuthenticated(result.userId);return;}
      keepForResend=Boolean(result.canResend);
      setRemedy(result.canResend?'resend':result.canFinishProfile?'profile':null);
      setOutcome(result);
    }catch{
      setOutcome({status:'error',message:'Não foi possível entrar agora. Tente novamente.'});
    }finally{
      busy.current=false;setPending(false);
      if(form.current===node&&!keepForResend)setSecretRevision(n=>n+1);
    }
  }
  async function fixAccount(){
    const node=form.current;if(!node||busy.current)return;
    const data=new FormData(node),identifier=String(data.get('identifier')??'').trim(),
      password=String(data.get('password')??''), username=String(data.get('username')??'').trim();
    if(!identifier||!password){setOutcome({status:'error',message:'Digite novamente seu e-mail e sua senha.'});return;}
    if(remedy==='profile'&&!/^[A-Za-z0-9._-]{3,24}$/.test(username)){
      setOutcome({status:'error',message:'Escolha um nome de 3 a 24 letras sem acento, números, pontos, hífens ou sublinhados.'});return;
    }
    busy.current=true;setPending(true);
    try{
      const result=remedy==='profile'?await service.finishProfile?.({identifier,password,username}):await service.resendConfirmation?.({identifier,password});
      if(result){setOutcome(result);if(result.status==='success')setRemedy(null);}
    }catch{setOutcome({status:'error',message:'Não foi possível concluir agora. Tente novamente.'});}
    finally{busy.current=false;setPending(false);setSecretRevision(n=>n+1);}
  }
  return <AccountLayout id="login-title" title="Entrar" subtitle="Acesse sua conta e continue sua história." headingRef={heading} className="login-screen">
    <form ref={form} className="registration-form login-form" onSubmit={submit} noValidate aria-busy={pending}
      onChange={e=>{
        const field=e.target;
        if(!(field instanceof HTMLInputElement))return;
        if(field.name==='identifier'||field.name==='password'){
          setErrors(p=>({...p,[field.name]:undefined}));
          if(outcome)setOutcome(null);
          if(field.name==='identifier')setRemedy(null);
        }
      }}>
      {remedy==='resend'&&<div className="login-arrival login-verify" role="status">
        <strong>Falta confirmar seu e-mail</strong>
        <p>Abra o e-mail do Second Dawn, clique em confirmar e depois volte pra entrar. Se não estiver na caixa de entrada, confira o spam ou peça outro abaixo.</p>
      </div>}
      {!remedy&&(arrival||loginNotice)&&<p className="login-arrival" role="status">{arrival?.message??loginNotice}</p>}
      <div className="registration-fields">
        <FormField name="identifier" label="E-mail" type="email" prefix="login" icon="person" autoComplete="username" inputMode="email"
          autoCapitalize="none" maxLength={254} defaultValue={arrival?.email??saved} error={errors.identifier}/>
        <FormField key={secretRevision} name="password" label="Senha" prefix="login" icon="lock" secret autoComplete="current-password"
          maxLength={128} error={errors.password}/>
      </div>
      {remedy==='profile'&&<FormField name="username" label="Nome de usuário do jogo" prefix="login" icon="person" maxLength={24}/>}
      {remedy&&<button className="login-recover" type="button" onClick={()=>void fixAccount()} disabled={pending}>{remedy==='resend'?'Reenviar e-mail de verificação':'Concluir perfil'}</button>}
      <div className="registration-terms login-extras">
        <div className="registration-terms-line">
          <input id="login-remember" name="remember" type="checkbox" checked={remember} aria-describedby="remember-note"
            onChange={e=>{setRemember(e.target.checked);if(!e.target.checked)saveIdentifier('',false);}}/>
          <label htmlFor="login-remember">Lembrar de mim</label>
        </div>
        <span className="registration-sr-only" id="remember-note">Mantém sua sessão neste navegador. Sua senha não é guardada pelo jogo.</span>
        <button className="login-recover" type="button" onClick={onRecover}>Esqueci minha senha</button>
      </div>
      <div className="registration-buttons">
        <PortalButton type="submit" icon="person-enter" disabled={pending} aria-busy={pending}>{pending?'Entrando…':'Entrar'}</PortalButton>
        <PortalButton type="button" icon="back" tone="secondary" onClick={onBack}>Voltar</PortalButton>
      </div>
      <p className="registration-status" data-outcome={outcome?.status} aria-live="polite">
        {outcome?.message??(remember?'Sua sessão fica ativa neste navegador, sem salvar a senha.':service===previewAuth?'Prévia do login. Use apenas dados de teste.':'Entre com o e-mail cadastrado.')}
      </p>
    </form>
  </AccountLayout>;
}
