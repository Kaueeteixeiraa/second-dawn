import { useEffect,useRef } from 'react';
import { Diamond } from '../ui/Atmosphere';
import { useExitDialog } from '../ui/useExitDialog';
import { SaveIcon } from '../saves/SaveIcons';
import { SaveSidebar } from '../saves/SaveSidebar';
import './credits.css';

type Props={onSaves:()=>void;onSettings:()=>void;onExit:()=>Promise<void>};
export function CreditsPage({onSaves,onSettings,onExit}:Props){
 const title=useRef<HTMLHeadingElement>(null);
 const {open,exitDialog}=useExitDialog(onExit);
 useEffect(()=>{title.current?.focus({preventScroll:true});},[]);
 return <section className="save-page credits-page enter-view" aria-labelledby="credits-title">
  <SaveSidebar active="credits" onSaves={onSaves} onSettings={onSettings} onCredits={()=>title.current?.focus()} onExit={open}/>
  <section className="save-content credits-content">
   <header className="save-page-heading">
    <h1 id="credits-title" ref={title} tabIndex={-1}><SaveIcon icon="info"/>Créditos</h1>
    <p>Conheça quem dá vida ao mundo de Second Dawn.</p>
    <div className="save-divider" aria-hidden="true"><Diamond/></div>
   </header>
   <div className="credits-card">
    <div className="credits-ornament" aria-hidden="true"><Diamond/></div>
    <h2>Second Dawn</h2>
    <p className="credits-subtitle">Art &amp; Love the Game</p>
    <dl>
     <div><dt>Criação e universo</dt><dd>Kauê</dd></div>
     <div><dt>Apoio no desenvolvimento e na direção visual</dt><dd>Lotte</dd></div>
    </dl>
    <p className="credits-thanks">Obrigada por fazer parte de Vesper.</p>
   </div>
  </section>
  {exitDialog}
 </section>;
}
