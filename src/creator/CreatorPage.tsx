import {useEffect,useMemo,useRef,useState} from 'react';
import type { ReactNode } from 'react';
import { Avatar } from './Avatar';
import { catalog, accessoryGroups } from './catalog';
const accessoryNames=catalog.accessories.options;
import { ACCESSORY_COUNT, COLOR_PALETTE, colorPattern, decodeAppearance, defaultAppearance, encodeAppearance, nameCount, normalizeName, randomAppearance, toggleAccessory, validName } from './model';
import type { Appearance, ColorKey, OptionKey } from './model';
import { CharacterConflict, slotLabel } from '../saves/repository';
import type { CharacterStatus, SaveRecord, SaveRepository, SlotId } from '../saves/repository';
import { Brand } from '../ui/Brand';
import { Diamond } from '../ui/Atmosphere';
import { OrnamentalCorner } from '../ui/OrnamentalCorner';
import { OrnamentalRose } from '../ui/OrnamentalRose';
import { SaveIcon } from '../saves/SaveIcons';
import './creator.css';

type Tab='hair'|'eyes'|'face'|'horns'|'tail'|'outfit'|'accessories';
const tabs:ReadonlyArray<[Tab,string]>=[['hair','Cabelo'],['eyes','Olhos'],['face','Rosto'],['horns','Chifres'],['tail','Cauda'],['outfit','Roupas'],['accessories','Acessórios']];
const glyphs:Record<Tab,string>={
 hair:'M5 19C2 14 5 4 12 3c6-1 9 4 9 9 0 3-1 5 1 8l-5-1c1-1 2-4 0-6-2-3-6-4-8-7 1 3-3 5-3 8s1 4 2 6Z',
 eyes:'M2 12s4-6 10-6 10 6 10 6-4 6-10 6S2 12 2 12ZM12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8Z',
 face:'M5 9c0-4 3-7 7-7s7 3 7 7v4c0 5-7 9-7 9s-7-4-7-9Zm3 2h2m4 0h2m-6 6h4',
 horns:'M8 18C1 15 2 8 6 3c-1 7 1 8 5 11Zm8 0c7-3 6-10 2-15 1 7-1 8-5 11Z',
 tail:'M7 20C-1 15 4 6 10 7c5 1 2 10 8 10 4 0 4-5 2-8m-4 3 4-6 3 5Z',
 outfit:'M7 3 4 6l4 4-4 10c4 2 12 2 16 0l-4-10 4-4-3-3-5 4Z',
 accessories:'M12 2c1 6 4 9 10 10-6 1-9 4-10 10-1-6-4-9-10-10 6-1 9-4 10-10Z',
};
const labels:Record<ColorKey,string>={skin:'Pele',hairColor:'Cabelo',eyeColor:'Íris',hornColor:'Chifres',tailColor:'Cauda',main:'Tecido principal',trim:'Detalhes da roupa'};
const faceColors=['skin'] as const;
const keys:Partial<Record<Tab,OptionKey>>={hair:'hair',eyes:'eyes',horns:'horns',tail:'tail',outfit:'outfit'};
type Face='nose'|'mouth'|'skin';
const displayFace:ReadonlyArray<[Face,string]>=[['nose','Nariz'],['mouth','Boca'],['skin','Pele']];
function Glyph({tab}:{tab:Tab}){return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={glyphs[tab]}/></svg>;}
function PageNav({page,total,set,label}:{page:number;total:number;set:(n:number)=>void;label:string}){
 return <div className="creator-pages" aria-label={label}>
  <button type="button" aria-label={`Página anterior: ${label}`} onClick={()=>set(page-1)} disabled={page===0}>‹</button>
  {Array.from({length:total},(_,index)=><button type="button" key={index} aria-label={`${label}, página ${index+1}`} aria-current={index===page?'page':undefined} onClick={()=>set(index)}><span/></button>)}
  <button type="button" aria-label={`Próxima página: ${label}`} onClick={()=>set(page+1)} disabled={page===total-1}>›</button>
 </div>;
}
function MiniGallery({title,options,current,onChange,kind}:{title:string;options:readonly string[];current:number;onChange:(n:number)=>void;kind:'body'|'pose'}){
 const [page,set]=useState(Math.floor(current/3));
 useEffect(()=>{set(Math.floor(current/3));},[current]);
 return <section className="creator-minis">
  <h2><Diamond/>{title}</h2>
  <div className="creator-mini-grid">{options.slice(page*3,page*3+3).map((name,i)=>{
    const n=page*3+i, preview={...defaultAppearance(),[kind]:n,tail:0,horns:0};
    return <button type="button" key={n} className="creator-card creator-mini" title={name} aria-label={name} aria-pressed={n===current} onClick={()=>onChange(n)}>
      <Avatar a={preview} view="body"/><span>{name}</span>
    </button>;
  })}</div>
  <PageNav label={title} total={Math.ceil(options.length/3)} page={page} set={set}/>
 </section>;
}
function hueOf(hex:string){
 const [r,g,b]=[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)/255) as [number,number,number],max=Math.max(r,g,b),d=max-Math.min(r,g,b);
 return d?Math.round(((max===r?(g-b)/d:max===g?2+(b-r)/d:4+(r-g)/d)*60+360)%360):0;
}
function hueToHex(h:number){
 const c=.65,x=c*(1-Math.abs((h%360)/60%2-1)),v=h%360;
 return '#'+(v<60?[c,x,0]:v<120?[x,c,0]:v<180?[0,c,x]:v<240?[0,x,c]:v<300?[x,0,c]:[c,0,x]).map(n=>Math.round((n+.23)*255).toString(16).padStart(2,'0')).join('');
}
function Colors({label,value,onChange,swatches,onAdd}:{label:string;value:string;onChange:(hex:string)=>void;swatches:readonly string[];onAdd:(hex:string)=>void}){
 const [input,setInput]=useState(value);
 useEffect(()=>{setInput(value);},[value]);
 const valid=colorPattern.test(input);
 return <div className="creator-colors">
  <div className="creator-color-title"><span>Cor · {label}</span><i>Qualquer cor</i></div>
  <div className="creator-color-editor">
   <label className="creator-color-chip" title="Abrir seletor visual de cores"><input type="color" aria-label={`Seletor visual: ${label}`} value={value} onChange={e=>onChange(e.target.value)}/></label>
   <div className="creator-color-forms">
    <input className="creator-hue" type="range" aria-label={`Matiz: ${label}`} min="0" max="359" value={hueOf(value)} onChange={e=>onChange(hueToHex(Number(e.target.value)))}/>
    <div className="creator-swatches">{[...COLOR_PALETTE,...swatches].map(hex=><button type="button" key={hex} aria-label={`Usar cor ${hex}`} aria-pressed={hex===value} title={hex} style={{background:hex}} onClick={()=>onChange(hex)}/>)}</div>
    <div className="creator-hex"><label>Hex <input aria-label={`Hexadecimal: ${label}`} autoComplete="off" maxLength={7} value={input} aria-invalid={!valid} onChange={e=>{const v=e.target.value;setInput(v);if(colorPattern.test(v))onChange(v.toLowerCase());}} onBlur={()=>{if(!valid)setInput(value);}}/></label>
     <button type="button" aria-label="Adicionar cor à paleta desta sessão" disabled={!valid||COLOR_PALETTE.includes(value)||swatches.includes(value)} onClick={()=>onAdd(value)}>+ Salvar cor</button></div>
   </div>
  </div>
 </div>;
}
function Gallery({label,items,onSelect,isSelected,preview}:{label:string;items:readonly string[];onSelect:(n:number)=>void;isSelected:(n:number)=>boolean;preview:(n:number)=>ReactNode}){
 const [page,set]=useState(0),pageSize=10,total=Math.ceil(items.length/pageSize);
 return <>
  <h2 className="creator-gallery-title"><Diamond/>{label}<i>{items.length} opções</i></h2>
  <div className="creator-gallery" aria-label={`Opções de ${label}`}>
   {items.slice(page*pageSize,(page+1)*pageSize).map((title,i)=>{
    const n=page*pageSize+i;
    return <button type="button" key={n} className="creator-card" aria-pressed={isSelected(n)} title={title} aria-label={title} onClick={()=>onSelect(n)}>
      {preview(n)}<span>{title}</span>
    </button>;
   })}
  </div>
  {total>1&&<PageNav page={page} total={total} set={set} label={label}/>}
 </>;
}
function CreatorButton({kind,children,...props}:React.ComponentProps<'button'>&{kind?:'primary'|'quiet'}){
 return <button {...props} type="button" className={'creator-btn'+(kind?' creator-btn--'+kind:'')}>{children}</button>;
}
type Props={slot:SlotId;repository:SaveRepository;onBack:(saved?:SaveRecord)=>void};
export default function CreatorPage({slot,repository,onBack}:Props){
 const [look,setLook]=useState(defaultAppearance),[name,setName]=useState('');
 const [tab,setTab]=useState<Tab>('hair'),[face,setFace]=useState<Face>('nose'),[activeAccessory,setActiveAccessory]=useState<number|null>(null);
 const [swatches,setSwatches]=useState<string[]>([]);
 const palette={swatches,onAdd:(hex:string)=>setSwatches(s=>[...s.slice(-5),hex])};
 const [activeColor,setActiveColor]=useState<ColorKey|null>(null);
 const [working,setWorking]=useState<CharacterStatus|null>(null),[loading,setLoading]=useState(true),[blocked,setBlocked]=useState(false),[retry,setRetry]=useState(0);
 const [error,setError]=useState(''),[nameError,setNameError]=useState('');
 const before=useRef<SaveRecord|null>(null),savedState=useRef(''),busy=useRef(false),current=useRef(false);
 const discard=useRef<HTMLDialogElement>(null),heading=useRef<HTMLHeadingElement>(null),nameInput=useRef<HTMLInputElement>(null);
 const serialized=useMemo(()=>JSON.stringify([normalizeName(name),encodeAppearance(look)]),[name,look]);
 useEffect(()=>{heading.current?.focus({preventScroll:true});},[]);
 useEffect(()=>{
   let active=true;current.current=true;
   setLoading(true);setBlocked(false);setError('');
   repository.load(slot).then(record=>{
     if(!active)return;
     before.current=record;
     const next=record?decodeAppearance(record.character.appearance):defaultAppearance();
     if((record&&record.creatorStatus!=='draft')||!next){
       setBlocked(true);setError(!next&&record?.creatorStatus==='draft'?'Este rascunho usa uma versão que não pode ser editada aqui. Nada foi alterado.':'Este slot já está ocupado. Volte aos saves para atualizar a lista.');
       return;
     }
     const nextName=record?.character.name??'';
     setName(nextName);setLook(next);
     savedState.current=JSON.stringify([normalizeName(nextName),encodeAppearance(next)]);
   },()=>{
     if(active){setBlocked(true);setError('Não foi possível consultar este slot. Sua personalização salva não foi alterada.');}
   }).finally(()=>{if(active)setLoading(false);});
   return()=>{active=false;current.current=false;};
 },[repository,slot,retry]);
 const dirty=Boolean(savedState.current)&&savedState.current!==serialized;
 useEffect(()=>{
   if(!dirty)return;
   const guard=(event:BeforeUnloadEvent)=>{event.preventDefault();event.returnValue='';};
   window.addEventListener('beforeunload',guard);
   return()=>window.removeEventListener('beforeunload',guard);
 },[dirty]);
 const locked=loading||blocked||working!==null;
 const changeOption=(key:OptionKey,value:number)=>setLook(a=>({...a,[key]:value}));
 function goBack(){
   if(busy.current)return;
   if(dirty)discard.current?.showModal();
   else onBack();
 }
 async function save(status:CharacterStatus){
   if(locked||busy.current||!current.current)return;
   if(!validName(name,status==='draft')){
     setNameError(status==='ready'?'Use de 2 a 20 caracteres, com letras, espaços, hífens ou apóstrofos.':'Use somente letras, espaços, hífens ou apóstrofos no rascunho.');
     nameInput.current?.focus();return;
   }
   const appearance=encodeAppearance(look);
   if(!decodeAppearance(appearance)){setError('A aparência contém uma opção inválida.');return;}
   busy.current=true;setWorking(status);setError('');setNameError('');
   try{
     const record=await repository.saveCharacter(slot,before.current,{status,name:normalizeName(name),appearance});
     if(!current.current)return;
     before.current=record;savedState.current=serialized;onBack(record);
   }catch(e){
     if(current.current)setError(e instanceof CharacterConflict?e.message:'Não foi possível confirmar o salvamento. Verifique a conexão; sua edição continua aberta.');
   }finally{
     busy.current=false;if(current.current)setWorking(null);
   }
 }
 const option=tab==='face'?(face==='skin'?undefined:face):keys[tab];
 const namedTab=tab==='face'?(displayFace.find(([k])=>k===face)?.[1]??'Rosto'):(tabs.find(([k])=>k===tab)?.[1]??'');
 const galleryItems=tab==='accessories'?accessoryNames:option&&option!=='pupils'?catalog[option].options:[];
 const colorKeys:readonly ColorKey[]=tab==='face'?faceColors:catalog[tab].colors;
 const color=colorKeys.includes(activeColor as ColorKey)?activeColor!:colorKeys[0];
 const showColor=!!color&&!(tab==='face'&&face!=='skin');
 const selected=option?look[option]:null;
 const grouped=tab==='accessories'?accessoryGroups:[];
 function selectItem(i:number){
   if(option){changeOption(option,i);return;}
   setLook(a=>toggleAccessory(a,i,accessoryGroups));
   setActiveAccessory(look.accessories[i]?null:i);
 }
 function pickTab(next:Tab){setTab(next);setActiveColor(null);}
 return <section className="creator" aria-labelledby="creator-heading" aria-busy={loading||!!working}>
  <header className="creator-header">
   <div className="creator-brand"><Brand/></div>
   <div className="creator-title"><Diamond/><h1 ref={heading} tabIndex={-1} id="creator-heading">Criação de Personagem</h1><Diamond/></div>
   <span className="creator-slot">Ateliê de Vesper · {slotLabel(slot)}</span>
  </header>
  {loading||blocked?<div className="creator-loading">
    {loading?<p role="status">Abrindo o ateliê…</p>:<><p role="alert">{error}</p><CreatorButton onClick={()=>setRetry(n=>n+1)}>Tentar novamente</CreatorButton></>}
    <CreatorButton onClick={goBack}><SaveIcon icon="back"/>Voltar</CreatorButton>
  </div>:<>
   <div className="creator-layout">
    <aside className="creator-panel creator-identity" aria-label="Identidade e silhueta">
     <OrnamentalCorner/>
     <fieldset disabled={locked}>
      <label className="creator-name" htmlFor="creator-name">Nome da Personagem</label>
      <div className="creator-name-box">
       <input ref={nameInput} id="creator-name" placeholder="Como ela se chama?" value={name} maxLength={40} onChange={e=>{setName(e.target.value.slice(0,40));setNameError('');}} aria-describedby="creator-name-hint" aria-invalid={!!nameError}/>
       <span id="creator-name-hint">{nameCount(name)}/20</span>
      </div>
      {nameError&&<p role="alert" className="creator-error">{nameError}</p>}
      <div className="creator-portrait"><Avatar a={look} view="portrait"/><OrnamentalRose className="creator-portrait-rose left"/><OrnamentalRose className="creator-portrait-rose right"/></div>
      <MiniGallery title="Tipo de Corpo" options={catalog.body.options} current={look.body} onChange={n=>changeOption('body',n)} kind="body"/>
      <MiniGallery title="Pose" options={catalog.pose.options} current={look.pose} onChange={n=>changeOption('pose',n)} kind="pose"/>
      <div className="creator-random">
       <CreatorButton onClick={()=>{setLook(randomAppearance(accessoryGroups));setActiveAccessory(null);}}>◇ Aleatório</CreatorButton>
       <CreatorButton onClick={()=>{setLook(defaultAppearance());setActiveAccessory(null);}}>↶ Padrão</CreatorButton>
      </div>
     </fieldset>
    </aside>
    <div className="creator-stage">
      <div className="creator-stage-curtain" aria-hidden="true"/>
      <Avatar a={look} className="creator-figure"/>
    </div>
    <section className="creator-panel creator-options" aria-label="Personalização">
     <fieldset disabled={locked}>
      <nav className="creator-tabs" aria-label="Categorias">
       {tabs.map(([key,label])=><button type="button" key={key} aria-pressed={key===tab} onClick={()=>pickTab(key)}><Glyph tab={key}/><span>{label}</span></button>)}
      </nav>
      <div className="creator-customization">
       {tab==='face'&&<div className="creator-subtabs">{displayFace.map(([key,title])=><button type="button" aria-pressed={face===key} key={key} onClick={()=>setFace(key)}>{title}</button>)}</div>}
       {galleryItems.length>0&&<Gallery key={tab+'-'+option} label={namedTab} items={galleryItems} onSelect={selectItem}
        isSelected={i=>tab==='accessories'?Boolean(look.accessories[i]):i===selected}
        preview={i=>{
         const shot=tab==='accessories'?{...look,accessories:{[i]:look.accessories[i]??'#e5b46f'}}:option?{...look,[option]:i}:look;
         const full=tab==='outfit'||tab==='tail'||(tab==='accessories'&&['cintura','peito','mãos'].includes(grouped[i]??''));
         return <Avatar a={shot} view={full?'body':'portrait'}/>;
        }}/>}
       {tab==='eyes'&&<label className="creator-pupils">Pupilas <select value={look.pupils} onChange={e=>changeOption('pupils',Number(e.target.value))}><option value={0}>Felinas</option><option value={1}>Redondas</option><option value={2}>Diamante</option><option value={3}>Coração</option></select></label>}
       {tab==='outfit'&&<p className="creator-note">Conjuntos completos · tecido e detalhes têm cores independentes.</p>}
       {colorKeys.length>1&&<div className="creator-subtabs">{colorKeys.map(k=><button type="button" key={k} onClick={()=>setActiveColor(k)} aria-pressed={color===k}>{labels[k]}</button>)}</div>}
       {showColor&&<Colors {...palette} key={color} label={labels[color]} value={look[color]} onChange={hex=>setLook(a=>({...a,[color]:hex}))}/>}
       {tab==='accessories'&&<div className="creator-accessory-details">
        {Object.keys(look.accessories).length===0?<p className="creator-note">Escolha acessórios para combinar. Peças da mesma área se substituem.</p>:
          <div className="creator-subtabs" aria-label="Acessórios em uso">
           {Array.from({length:ACCESSORY_COUNT},(_,k)=>k).filter(k=>look.accessories[k]).map(i=><button type="button" key={i} aria-pressed={i===activeAccessory} onClick={()=>setActiveAccessory(i)}>{accessoryNames[i]}</button>)}
          </div>}
        {activeAccessory!==null&&look.accessories[activeAccessory]&&<Colors {...palette} key={activeAccessory} label={accessoryNames[activeAccessory]??'Acessório'} value={look.accessories[activeAccessory]!} onChange={hex=>setLook(a=>({...a,accessories:{...a.accessories,[activeAccessory]:hex}}))}/>}
       </div>}
       {selected!==null&&galleryItems[selected]&&<p className="creator-note">Selecionado: {galleryItems[selected]}</p>}
       {tab==='face'&&face==='skin'&&<p className="creator-note">Do porcelana ao cinza infernal: qualquer tom vale.</p>}
      </div>
     </fieldset>
    </section>
   </div>
   <footer className="creator-footer">
    <OrnamentalRose className="creator-footer-rose left"/><OrnamentalRose className="creator-footer-rose right"/>
    {error&&<p role="alert" className="creator-error">{error}</p>}
    <div className="creator-footer-actions">
     <CreatorButton disabled={!!working} onClick={goBack}><SaveIcon icon="back"/>Voltar</CreatorButton>
     <CreatorButton disabled={!!working} onClick={()=>void save('draft')}><SaveIcon icon="save"/>{working==='draft'?'Salvando…':'Salvar Visual'}</CreatorButton>
     <CreatorButton disabled={!!working} kind="primary" onClick={()=>void save('ready')}><Diamond/>{working==='ready'?'Confirmando…':'Confirmar Personagem'}</CreatorButton>
    </div>
   </footer>
  </>}
  <dialog className="creator-discard" ref={discard} aria-labelledby="creator-discard-heading">
   <h2 id="creator-discard-heading">Descartar alterações?</h2>
   <p>Você voltará aos saves sem as mudanças feitas desde o último salvamento.</p>
   <div><CreatorButton autoFocus onClick={()=>discard.current?.close()}>Continuar editando</CreatorButton><CreatorButton onClick={()=>{discard.current?.close();onBack();}}>Descartar e voltar</CreatorButton></div>
  </dialog>
 </section>;
}
