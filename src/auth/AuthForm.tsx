import { useEffect, useRef, useState } from 'react';
import type { FormEvent, InputHTMLAttributes } from 'react';
import { PortalButton } from '../ui/PortalButton';
import { Brand } from '../ui/Brand';
import { previewAuth } from './service';
import type { AuthOutcome, AuthService } from './service';
import { validate } from './validation';
import type { AuthScreen, Credentials, Errors, Field } from './validation';

type Route = 'inicio'|AuthScreen;
const fieldOrder = ['username','email','identifier','password','confirm','terms'] satisfies Field[];
const titles = { entrar:'Entrar', 'criar-conta':'Criar conta', recuperar:'Recuperar senha' } satisfies Record<AuthScreen,string>;
const blurbs = { entrar:'Volte para a sua história em Vesper.', 'criar-conta':'Escolha como será conhecida em Vesper.', recuperar:'Informe o e-mail ligado à sua conta.' } satisfies Record<AuthScreen,string>;

function Input({name,label,error,...rest}:{name:Field; label:string;error?:string}&InputHTMLAttributes<HTMLInputElement>) {
  return <div className="field">
    <label htmlFor={name}>{label}</label>
    <input id={name} name={name} aria-invalid={!!error} aria-describedby={error?name+'-error':undefined} required {...rest}/>
    {error && <p className="field-error" id={name+'-error'}>{error}</p>}
  </div>;
}
export function AuthForm({mode,navigate,service=previewAuth}:{mode:AuthScreen;navigate:(route:Route)=>void;service?:AuthService}) {
  const [errors,setErrors]=useState<Errors>({});
  const [outcome,setOutcome]=useState<AuthOutcome|null>(null);
  const [pending,setPending]=useState(false);
  const heading=useRef<HTMLHeadingElement>(null);
  const terms=useRef<HTMLDialogElement>(null);
  const running=useRef(false);
  useEffect(()=>{heading.current?.focus({preventScroll:true});},[]);
  async function submit(event:FormEvent<HTMLFormElement>) {
    event.preventDefault();if(running.current)return;
    const form=event.currentTarget, f=new FormData(form);
    const pull=(key:Field)=>String(f.get(key)??'');
    const values:Credentials={identifier:pull('identifier'),username:pull('username'),email:pull('email'),password:pull('password'),confirm:pull('confirm'),terms:f.has('terms')};
    const validation=validate(mode,values);
    setErrors(validation);setOutcome(null);
    const first=fieldOrder.find(k=>validation[k]);
    if(first){form.querySelector<HTMLInputElement>('#'+first)?.focus();return;}
    setPending(true);running.current=true;
    try {
      const result=mode==='entrar' ? await service.signIn({identifier:values.identifier.trim(),password:values.password})
        :mode==='criar-conta' ? await service.signUp({username:values.username.trim(),email:values.email.trim(),password:values.password})
        :await service.recover({email:values.email.trim()});
      setOutcome(result);
    } catch {
      setOutcome({status:'error',message:'Não consegui concluir agora. Tente novamente.'});
    } finally {
      for(const selector of ['#password','#confirm']) { const el=form.querySelector<HTMLInputElement>(selector);if(el)el.value=''; }
      running.current=false;setPending(false);
    }
  }
  const register=mode==='criar-conta', recover=mode==='recuperar';
  return <section className="auth enter-view" aria-labelledby="auth-title" data-screen={mode}>
    <Brand compact />
    <div className="auth-panel">
      <header><h1 ref={heading} id="auth-title" tabIndex={-1}>{titles[mode]}</h1><p>{blurbs[mode]}</p></header>
      <form noValidate onSubmit={submit} aria-busy={pending} onChange={e=>{
        if (!(e.target instanceof HTMLInputElement)) return;
        const field=e.target.name as Field;
        if(errors[field])setErrors(prior=>({...prior,[field]:undefined}));
        if(outcome)setOutcome(null);
      }}>
        {mode==='entrar'&&<Input name="identifier" label="E-mail ou nome de usuário" autoComplete="username" maxLength={254} error={errors.identifier}/>}
        {register&&<Input name="username" label="Nome de usuário" autoComplete="username" maxLength={24} error={errors.username}/>}
        {(register||recover)&&<Input name="email" label="E-mail" type="email" autoComplete="email" maxLength={254} error={errors.email}/>}
        {!recover&&<Input name="password" label="Senha" type="password" autoComplete={register?'new-password':'current-password'} maxLength={128} error={errors.password}/>}
        {register&&<Input name="confirm" label="Confirmar senha" type="password" autoComplete="new-password" maxLength={128} error={errors.confirm}/>}
        {register&&<div className="terms">
          <div className="terms-row">
            <label><input id="terms" name="terms" type="checkbox" required aria-invalid={!!errors.terms} aria-describedby={errors.terms?'terms-error':undefined}/> Li e aceito os termos da prévia.</label>
            <button type="button" className="text-action" onClick={()=>terms.current?.showModal()}>Ler termos</button>
          </div>
          {errors.terms&&<p className="field-error" id="terms-error">{errors.terms}</p>}
        </div>}
        {outcome && <p className="auth-notice" role={outcome.status==='error'?'alert':'status'}>{outcome.message}</p>}
        <PortalButton type="submit" icon={register?'plus':recover?'key':'person'} className="submit" disabled={pending}>{recover?'Solicitar recuperação':titles[mode]}</PortalButton>
        <nav className="auth-links" aria-label="Navegação da conta">
          <button type="button" className="text-action" onClick={()=>navigate(recover?'entrar':'inicio')}>Voltar</button>
          {mode==='entrar'&&<button type="button" className="text-action" onClick={()=>navigate('recuperar')}>Esqueci minha senha</button>}
        </nav>
      </form>
      <p className="preview-caption">{service===previewAuth?'Prévia dos formulários. Use apenas dados de teste.':'Abra o link no mesmo navegador usado para solicitar a recuperação.'}</p>
    </div>
    <dialog ref={terms} aria-labelledby="terms-title" className="terms-dialog">
      <h2 id="terms-title">Termos da prévia</h2>
      <p>Esta tela é um ambiente de teste. Não cria contas, não autentica usuários e não envia os dados preenchidos.</p>
      <p>Use somente dados fictícios. Os termos de uso do jogo não fazem parte desta prévia.</p>
      <form method="dialog"><button className="text-action" autoFocus>Fechar</button></form>
    </dialog>
  </section>;
}
