import { useState } from 'react';
import type { InputHTMLAttributes } from 'react';

export function FieldIcon({ kind }: { kind:'person'|'mail'|'lock'|'eye'|'eye-off' }) {
  return <svg viewBox="0 0 36 36" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {kind==='person'&&<><circle cx="18" cy="9" r="6.7"/><path d="M5 32v-4a13 11 0 0 1 26 0v4Z"/></>}
    {kind==='mail'&&<><rect x="2.5" y="6" width="31" height="24" rx="2"/><path d="m3 8 15 12L33 8"/></>}
    {kind==='lock'&&<><rect x="4.5" y="14" width="27" height="18" rx="2"/><path d="M10 14V9a8 8 0 0 1 16 0v5M18 22v4"/><circle cx="18" cy="22" r="1.1"/></>}
    {(kind==='eye'||kind==='eye-off')&&<><path d="M2 18s6-10 16-10 16 10 16 10-6 10-16 10S2 18 2 18Z"/><circle cx="18" cy="18" r="4.5"/>{kind==='eye-off'&&<path d="m4 4 28 28"/>}</>}
  </svg>;
}
type FieldProps = Omit<InputHTMLAttributes<HTMLInputElement>,'name'|'id'> & {
  name:'username'|'email'|'password'|'confirm'|'identifier'; prefix?:string; label:string; icon:'person'|'mail'|'lock'; error?:string; valid?:boolean; secret?:boolean;
};
export function FormField({name,label,icon,error,valid,secret,type='text',prefix='signup',...props}:FieldProps) {
  const [visible,setVisible]=useState(false);
  const fieldId=prefix+'-'+name;
  const toggleName=visible ? (name==='confirm'?'Ocultar confirmação de senha':'Ocultar senha') : (name==='confirm'?'Mostrar confirmação de senha':'Mostrar senha');
  return <div className="registration-field" data-error={!!error}>
    <label htmlFor={fieldId} className="registration-sr-only">{label}</label>
    <div className="registration-input" data-invalid={!!error} data-valid={!!valid}>
      <span className="registration-input-icon"><FieldIcon kind={icon}/></span>
      <input {...props} id={fieldId} name={name} type={secret?(visible?'text':'password'):type} required
        placeholder={label} aria-invalid={!!error} aria-describedby={error?fieldId+'-error':undefined}/>
      {secret&&<button type="button" className="registration-reveal" aria-label={toggleName} aria-controls={fieldId} aria-pressed={visible} onClick={()=>setVisible(v=>!v)}>
        <FieldIcon kind={visible?'eye':'eye-off'}/>
      </button>}
    </div>
    {error&&<p id={fieldId+'-error'} className="registration-error" role="status">{error}</p>}
  </div>;
}
