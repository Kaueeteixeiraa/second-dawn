import { useId,useState } from 'react';
import type { CSSProperties,ReactNode } from 'react';
export type SettingsIconName='screen'|'graphics'|'performance'|'audio'|'text'|'access'|'reset'|'cancel'|'apply';
export function SettingsIcon({icon}:{icon:SettingsIconName}){
 return <svg aria-hidden="true" viewBox="0 0 36 36" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round">
 {icon==='screen'&&<><rect x="3" y="6" width="30" height="20" rx="2"/><path d="M18 26v5m-8 0h16"/></>}
 {icon==='graphics'&&<><rect x="3" y="5" width="30" height="25" rx="2"/><circle cx="11" cy="12" r="2.8"/><path d="m5 26 8-9 6 6 5-8 7 11"/></>}
 {icon==='performance'&&<><path d="M4 27a14 14 0 1 1 28 0M18 11v3M8 17l2 2m16 0 2-2m-11 8 7-7"/><circle cx="17.5" cy="24.5" r="1.8"/></>}
 {icon==='audio'&&<path d="M4 14h6l8-7v22l-8-7H4Zm19-1c3 3 3 7 0 10m4-15c6 6 6 14 0 20"/>}
 {icon==='text'&&<path d="m3 28 8-20 8 20M6 21h10m6-2c3-4 10-3 10 2v7m0-5h-6c-5 0-5 6 0 6 3 0 5-1 6-3"/>}
 {icon==='access'&&<><circle cx="18" cy="7" r="3"/><path d="M5 13a39 39 0 0 0 26 0m-13 4v7m0-1-6 9m6-9 6 9"/></>}
 {icon==='reset'&&<path d="M8 13A11 11 0 1 1 7 25m0-12V6m0 7h7"/>}
 {icon==='cancel'&&<path d="m8 8 20 20M28 8 8 28"/>}
 {icon==='apply'&&<path d="m6 18 8 8L31 9"/>}
 </svg>;
}
export function Help({label,text}:{label:string;text:string}){
 const [open,setOpen]=useState(false),id=useId();
 return <span className="settings-help" onBlur={e=>{if(!e.currentTarget.contains(e.relatedTarget))setOpen(false);}}>
  <button type="button" aria-label={'Ajuda: '+label} aria-describedby={id} aria-expanded={open}
    onClick={()=>setOpen(o=>!o)} onKeyDown={e=>{if(e.key==='Escape')setOpen(false);}}>?</button>
  <span className="settings-tooltip" id={id} role="tooltip" data-open={open}>{text}</span>
 </span>;
}
export function Panel({title,icon,children}:{title:string;icon:SettingsIconName;children:ReactNode}){
 const id=useId();
 return <section className="settings-panel" aria-labelledby={id}>
  <h2 id={id}><SettingsIcon icon={icon}/>{title}</h2>{children}
 </section>;
}
export function Toggle({label,checked,set,help}:{label:string;checked:boolean;set:(v:boolean)=>void;help?:string}){
 const id=useId();
 return <div className="settings-row">
  <span className="settings-row-label"><label htmlFor={id}>{label}</label>{help&&<Help label={label} text={help}/>}</span>
  <label className="settings-toggle"><input id={id} role="switch" type="checkbox" checked={checked} onChange={e=>set(e.target.checked)}/><span aria-hidden="true"/></label>
 </div>;
}
export function Slider({label,value,set,max=100,readout}:{label:string;value:number;set:(v:number)=>void;max?:number;readout?:string}){
 const id=useId(),shown=readout??value+'%';
 return <div className="settings-row settings-slider">
  <label htmlFor={id}>{label}</label>
  <input id={id} type="range" min={0} max={max} step={1} value={value} aria-valuetext={shown}
    onChange={e=>set(e.target.valueAsNumber)} style={{'--setting-value':value/max*100+'%'} as CSSProperties}/>
  <output htmlFor={id}>{shown}</output>
 </div>;
}
type Opt<T>=readonly [value:T,label:string,disabled?:boolean];
export function Select<T extends string>({label,value,set,options,help}:{label:string;value:T;set:(v:T)=>void;options:ReadonlyArray<Opt<T>>;help?:string}){
 const id=useId();
 return <div className="settings-row settings-select">
  <span className="settings-row-label"><label htmlFor={id}>{label}</label>{help&&<Help label={label} text={help}/>}</span>
  <select id={id} value={value} onChange={e=>set(e.target.value as T)}>{options.map(([v,name,disabled])=><option key={v} value={v} disabled={disabled}>{name}</option>)}</select>
 </div>;
}
export function RadioGroup<T extends string>({label,value,set,options}:{label:string;value:T;set:(v:T)=>void;options:ReadonlyArray<Opt<T>>}){
 const name=useId();
 return <fieldset className="settings-row settings-radio">
  <legend className="registration-sr-only">{label}</legend><span aria-hidden="true">{label}</span>
  <span className="settings-radio-options">{options.map(([v,label,disabled])=><label key={v} aria-disabled={disabled}>
   <input type="radio" name={name} value={v} checked={value===v} disabled={disabled} onChange={()=>set(v)}/><span>{label}</span>
  </label>)}</span>
 </fieldset>;
}
export function ColorPicker<T extends string>({value,set,options}:{value:T;set:(v:T)=>void;options:ReadonlyArray<readonly [T,string,string]>}){
 const name=useId();
 return <fieldset className="settings-row settings-colors">
  <legend className="registration-sr-only">Cor da caixa de diálogo</legend><span aria-hidden="true">Cor da caixa de diálogo</span>
  <span className="settings-swatches">{options.map(([v,label,color])=><label key={v} title={label} style={{'--swatch':color} as CSSProperties}>
   <input type="radio" name={name} aria-label={label} value={v} checked={value===v} onChange={()=>set(v)}/>
   <span aria-hidden="true">{value===v?'✓':''}</span>
  </label>)}</span>
 </fieldset>;
}
