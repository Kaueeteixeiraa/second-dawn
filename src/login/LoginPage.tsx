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
    try{
      const result=await service.signIn({identifier:values.identifier,password:values.password,remember:persist});
      if(form.current!==node)return;
      if(result.status==='success'){onAuthenticated(result.userId);return;}
      setOutcome(result);
    }catch{
      setOutcome({status:'error',message:'Não foi possível entrar agora. Tente novamente.'});
    }finally{
      busy.current=false;setPending(false);
      if(form.current===node)setSecretRevision(n=>n+1);
    }
  }
  return <AccountLayout id="login-title" title="Entrar" subtitle="Acesse sua conta e continue sua história." headingRef={heading} className="login-screen">
    <form ref={form} className="registration-form login-form" onSubmit={submit} noValidate aria-busy={pending}
      onChange={e=>{
        const field=e.target;
        if(!(field instanceof HTMLInputElement))return;
        if(field.name==='identifier'||field.name==='password'){
          setErrors(p=>({...p,[field.name]:undefined}));
          if(outcome)setOutcome(null);
        }
      }}>
      {(arrival||loginNotice)&&<p className="login-arrival" role="status">{arrival?.message??loginNotice}</p>}
      <div className="registration-fields">
        <FormField name="identifier" label="Nome de usuário ou E-mail" prefix="login" icon="person" autoComplete="username"
          autoCapitalize="none" maxLength={254} defaultValue={arrival?.email??saved} error={errors.identifier}/>
        <FormField key={secretRevision} name="password" label="Senha" prefix="login" icon="lock" secret autoComplete="current-password"
          maxLength={128} error={errors.password}/>
      </div>
      <div className="registration-terms login-extras">
        <div className="registration-terms-line">
          <input id="login-remember" name="remember" type="checkbox" checked={remember} aria-describedby="remember-note"
            onChange={e=>{setRemember(e.target.checked);if(!e.target.checked)saveIdentifier('',false);}}/>
          <label htmlFor="login-remember">Lembrar de mim</label>
        </div>
        <span className="registration-sr-only" id="remember-note">Guarda apenas seu nome de usuário ou e-mail para preencher o campo neste navegador. Sua senha não é guardada pelo jogo.</span>
        <button className="login-recover" type="button" onClick={onRecover}>Esqueci minha senha</button>
      </div>
      <div className="registration-buttons">
        <PortalButton type="submit" icon="person-enter" disabled={pending} aria-busy={pending}>{pending?'Entrando…':'Entrar'}</PortalButton>
        <PortalButton type="button" icon="back" tone="secondary" onClick={onBack}>Voltar</PortalButton>
      </div>
      <p className="registration-status" data-outcome={outcome?.status} aria-live="polite">
        {outcome?.message??(remember?'Só o identificador é lembrado neste campo, nunca a senha.':service===previewAuth?'Prévia do login. Use apenas dados de teste.':'Entre com seu e-mail ou nome de usuário.')}
      </p>
    </form>
  </AccountLayout>;
}
