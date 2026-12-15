import { useEffect, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { AccountLayout } from '../ui/AccountLayout';
import { PortalButton } from '../ui/PortalButton';
import { previewAuth } from '../auth/service';
import type { AuthOutcome, AuthService } from '../auth/service';
import { registrationArrival } from '../auth/flow';
import type { LoginArrival } from '../auth/flow';
import { validate } from '../auth/validation';
import type { Credentials, Errors, Field } from '../auth/validation';
import { FormField } from './RegistrationFields';
import { RegistrationTerms } from './RegistrationTerms';
import './registration.css';

const fieldOrder = ['username','email','password','confirm','terms'] as const;
const read = (data:FormData):Credentials => ({
  identifier:'', username:String(data.get('username')??''), email:String(data.get('email')??''),
  password:String(data.get('password')??''), confirm:String(data.get('confirm')??''), terms:data.has('terms'),
});
type Props={onBack:()=>void; onCreated:(arrival:LoginArrival)=>void; service:AuthService};
function RegistrationForm({onBack,onCreated,service}:Props) {
  const [errors,setErrors]=useState<Errors>({});
  const [valid,setValid]=useState<Partial<Record<Field,boolean>>>({});
  const [outcome,setOutcome]=useState<AuthOutcome|null>(null);
  const [pending,setPending]=useState(false);
  const [fieldRevision,setFieldRevision]=useState(0);
  const pendingRef=useRef(false);
  const formRef=useRef<HTMLFormElement>(null);
  const touched=useRef<Set<Field>>(new Set());
  function inspect(form:HTMLFormElement, field:Field, show:boolean) {
    const data=read(new FormData(form)), issues=validate('criar-conta',data);
    const v=field==='terms'?data.terms:data[field];
    setValid(prior=>({...prior,[field]:Boolean(v&&!issues[field]),confirm:!!data.confirm&&!issues.confirm}));
    if(show)setErrors(prior=>({...prior,[field]:issues[field],...(field==='password'&&touched.current.has('confirm')?{confirm:issues.confirm}:{})}));
  }
  async function submit(event:FormEvent<HTMLFormElement>) {
    event.preventDefault();if(pendingRef.current)return;
    const form=event.currentTarget,data=read(new FormData(form)),issues=validate('criar-conta',data);
    touched.current = new Set(fieldOrder);
    setErrors(issues);setOutcome(null);
    setValid(Object.fromEntries(fieldOrder.map(k=>[k,!issues[k]])));
    const failed=fieldOrder.find(k=>issues[k]);
    if(failed){form.querySelector<HTMLInputElement>('#signup-'+failed)?.focus();return;}
    pendingRef.current=true;setPending(true);
    try {
      const result=await service.signUp({username:data.username.trim(),email:data.email.trim(),password:data.password});
      if(formRef.current!==form)return;
      const arrival=registrationArrival(data.email,result);
      if(arrival){onCreated(arrival);return;}
      setOutcome(result);
    } catch {
      setOutcome({status:'error',message:'Não foi possível concluir o cadastro. Tente novamente.'});
    } finally {
      pendingRef.current=false;setPending(false);
      if(formRef.current===form){setFieldRevision(i=>i+1);setValid(p=>({...p,password:false,confirm:false}));}
    }
  }
  return <form ref={formRef} className="registration-form" aria-busy={pending} noValidate onSubmit={submit}
    onBlur={event=>{
      const el=event.target;if(!(el instanceof HTMLInputElement))return;
      const key=el.name as Field;if(!el.value || el.type==='checkbox')return;
      touched.current.add(key);inspect(event.currentTarget,key,true);
    }}
    onChange={event=>{
      const el=event.target;if(!(el instanceof HTMLInputElement))return;
      const key=el.name as Field;
      if(outcome)setOutcome(null);
      inspect(event.currentTarget,key,touched.current.has(key));
    }}>
    <div className="registration-fields">
      <FormField name="username" label="Nome de usuário" icon="person" autoComplete="username" autoCapitalize="none" maxLength={24} error={errors.username} valid={valid.username}/>
      <FormField name="email" label="E-mail" icon="mail" autoComplete="email" autoCapitalize="none" type="email" maxLength={254} error={errors.email} valid={valid.email}/>
      <FormField key={'password-'+fieldRevision} name="password" label="Senha" icon="lock" secret autoComplete="new-password" maxLength={128} error={errors.password} valid={valid.password}/>
      <FormField key={'confirm-'+fieldRevision} name="confirm" label="Confirmar senha" icon="lock" secret autoComplete="new-password" maxLength={128} error={errors.confirm} valid={valid.confirm}/>
    </div>
    <RegistrationTerms error={errors.terms} live={service!==previewAuth}/>
    <div className="registration-buttons">
      <PortalButton type="submit" icon="person-plus" disabled={pending} aria-busy={pending}>{pending?'Validando…':'Criar Conta'}</PortalButton>
      <PortalButton type="button" icon="back" tone="secondary" onClick={onBack}>Voltar</PortalButton>
    </div>
    <p className="registration-status" data-outcome={outcome?.status} aria-live="polite" aria-atomic="true">
      {outcome?.message??(service===previewAuth?'Prévia do cadastro. Use apenas dados de teste.':'Pode ser necessário confirmar seu endereço por e-mail.')}
    </p>
  </form>;
}
export function RegistrationPage(props:Props) {
  const title=useRef<HTMLHeadingElement>(null);
  useEffect(()=>{title.current?.focus({preventScroll:true});},[]);
  return <AccountLayout id="registration-title" title="Criar Conta"
    subtitle="Junte-se a Second Dawn e viva sua própria história." headingRef={title}>
    <RegistrationForm {...props}/>
  </AccountLayout>;
}
