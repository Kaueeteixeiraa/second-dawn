import type { MouseEventHandler } from 'react';
import { Diamond } from '../ui/Atmosphere';
import { slotLabel } from './repository';
import type { SaveSlotModel, SlotId } from './repository';
import { SaveIcon } from './SaveIcons';

const formatter=new Intl.DateTimeFormat('pt-BR',{dateStyle:'short',timeStyle:'short'});
function formatted(iso:string){const date=new Date(iso);return Number.isNaN(date.valueOf())?'':formatter.format(date);}
function SaveThumbnail({url}:{url?:string}){
  return <span aria-hidden="true" className="save-thumbnail">
    <span className="save-thumbnail-illustration"><span className="save-thumbnail-crescent"/><Diamond/></span>
    {url&&<img src={url} alt="" loading="lazy" decoding="async" onError={e=>{e.currentTarget.hidden=true;}}/>}
  </span>;
}
function SaveSlot({slot,selected,onSelect}:{slot:SaveSlotModel;selected:boolean;onSelect:MouseEventHandler<HTMLButtonElement>}){
  const campaign=slot.campaign,id=slotLabel(slot.id),savedAt=campaign&&formatted(campaign.updatedAt);
  return <button type="button" className="save-slot" aria-haspopup="dialog" aria-expanded={selected} data-slot={slot.id} data-filled={!!campaign}
    aria-label={campaign?`${id}: ${campaign.storyName}, ${campaign.character.name}`:`${id}: Vazio`} onClick={onSelect}>
    <span className="save-slot-surface" aria-hidden="true"/>
    <SaveThumbnail url={campaign?.thumbnailUrl}/>
    <span className="save-slot-copy">
      <span className="save-slot-label">{id}{campaign&&<span className="save-slot-story"> · {campaign.storyName}</span>}</span>
      {campaign ? <>
        <span className="save-slot-meta">{campaign.character.name} · {campaign.chapter.title}</span>
        {savedAt&&<time className="save-slot-date" dateTime={campaign.updatedAt}>{savedAt}</time>}
      </> : <span className="save-slot-meta">Vazio</span>}
    </span>
    <span className="save-slot-icon"><SaveIcon icon={campaign?'continue':'plus'}/></span>
  </button>;
}
export function SaveGrid({slots,selected,onSelect}:{slots:SaveSlotModel[];selected:SlotId|null;onSelect:(slot:SaveSlotModel,button:HTMLButtonElement)=>void}){
  return <div className="save-grid" aria-label="Dez espaços para histórias">
    {slots.map(slot=><SaveSlot key={slot.id} slot={slot} selected={slot.id===selected} onSelect={event=>onSelect(slot,event.currentTarget)}/>)}
  </div>;
}
