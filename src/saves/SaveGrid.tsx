import { lazy, Suspense } from 'react';
import type { MouseEventHandler } from 'react';
import { Diamond } from '../ui/Atmosphere';
import { slotLabel } from './repository';
import type { SaveSlotModel, SlotId } from './repository';
import { SaveIcon } from './SaveIcons';
import { decodeAppearance } from '../creator/model';
import type { Appearance } from '../creator/model';

const Portrait=lazy(()=>import('../creator/Avatar').then(module=>({default:module.Avatar})));
const formatter=new Intl.DateTimeFormat('pt-BR',{dateStyle:'short',timeStyle:'short'});
function formatted(iso:string){const date=new Date(iso);return Number.isNaN(date.valueOf())?'':formatter.format(date);}
function SaveThumbnail({url,look}:{url?:string;look?:Appearance|null}){
  return <span aria-hidden="true" className="save-thumbnail">
    <span className="save-thumbnail-illustration"><span className="save-thumbnail-crescent"/><Diamond/></span>
    {look&&<Suspense fallback={null}><Portrait a={look} view="portrait" className="save-avatar"/></Suspense>}
    {!look&&url&&<img src={url} alt="" loading="lazy" decoding="async" onError={e=>{e.currentTarget.hidden=true;}}/>}
  </span>;
}
function SaveSlot({slot,selected,onSelect}:{slot:SaveSlotModel;selected:boolean;onSelect:MouseEventHandler<HTMLButtonElement>}){
  const campaign=slot.campaign,id=slotLabel(slot.id),savedAt=campaign&&formatted(campaign.updatedAt);
  const draft=campaign?.creatorStatus==='draft',ready=campaign?.creatorStatus==='ready';
  const look=campaign?.creatorStatus?decodeAppearance(campaign.character.appearance):null;
  const meta=draft?`Rascunho${campaign?.character.name?' · '+campaign.character.name:''}`:campaign?`${campaign.character.name} · ${ready?'Ocupado':campaign.chapter.title}`:'Vazio';
  return <button type="button" className="save-slot" aria-haspopup="dialog" aria-expanded={selected}
    data-slot={slot.id} data-filled={!!campaign&&!draft} data-draft={draft||undefined}
    aria-label={campaign&&!campaign.creatorStatus?`${id}: ${campaign.storyName}, ${campaign.character.name}`:`${id}: ${meta}`} onClick={onSelect}>
    <span className="save-slot-surface" aria-hidden="true"/>
    <SaveThumbnail url={campaign?.thumbnailUrl} look={look}/>
    <span className="save-slot-copy">
      <span className="save-slot-label">{id}{campaign&&!draft&&!ready&&<span className="save-slot-story"> · {campaign.storyName}</span>}</span>
      <span className="save-slot-meta">{meta}</span>
      {savedAt&&<time className="save-slot-date" dateTime={campaign!.updatedAt}>{savedAt}</time>}
    </span>
    <span className="save-slot-icon"><SaveIcon icon={campaign&&!draft?'continue':'plus'}/></span>
  </button>;
}
export function SaveGrid({slots,selected,onSelect}:{slots:SaveSlotModel[];selected:SlotId|null;onSelect:(slot:SaveSlotModel,button:HTMLButtonElement)=>void}){
  return <div className="save-grid" aria-label="Dez espaços para histórias">
    {slots.map(slot=><SaveSlot key={slot.id} slot={slot} selected={slot.id===selected} onSelect={event=>onSelect(slot,event.currentTarget)}/>)}
  </div>;
}
