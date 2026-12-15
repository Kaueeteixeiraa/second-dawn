import { useEffect,useRef,useState } from 'react';
import { Diamond } from '../ui/Atmosphere';
import { PortalButton } from '../ui/PortalButton';
import { useExitDialog } from '../ui/useExitDialog';
import { SaveIcon } from '../saves/SaveIcons';
import { SaveSidebar } from '../saves/SaveSidebar';
import { DEFAULT_PREFERENCES,normalizePreferences } from './preferences';
import type { Preferences } from './preferences';
import { Panel,Toggle,Slider,Select,RadioGroup,ColorPicker,SettingsIcon } from './controls';
import './settings.css';

const textSpeeds=['Muito lenta','Lenta','Normal','Rápida','Muito rápida'] as const;
const dialogueColors=[
 ['wine','Vermelho escuro','#4c0a19'],['purple','Roxo escuro','#2c1439'],['blue','Azul escuro','#11293b'],
 ['green','Verde escuro','#253817'],['gold','Dourado escuro','#452b12'],
] as const;
type Props={prefs:Preferences;onApply:(draft:Preferences)=>boolean;onBack:()=>void;onCredits?:()=>void;onExit:()=>Promise<void>;preview?:boolean};
export function SettingsPage({prefs,onApply,onBack,onCredits,onExit,preview}:Props){
 const [draft,setDraft]=useState(()=>normalizePreferences(prefs));
 const [feedback,setFeedback]=useState('');
 const [actualFull,setActualFull]=useState(()=>Boolean(document.fullscreenElement));
 const [applying,setApplying]=useState(false);
 const title=useRef<HTMLHeadingElement>(null),reset=useRef<HTMLDialogElement>(null);
 const lock=useRef(false),{open,exitDialog}=useExitDialog(onExit);
 useEffect(()=>{
  title.current?.focus({preventScroll:true});
  const read=()=>setActualFull(Boolean(document.fullscreenElement));
  document.addEventListener('fullscreenchange',read);return ()=>document.removeEventListener('fullscreenchange',read);
 },[]);
 function change<K extends keyof Preferences>(key:K,value:Preferences[K]){
  setDraft(p=>({...p,[key]:value}));setFeedback('');
 }
 async function apply(){
  if(lock.current)return;
  lock.current=true;setApplying(true);
  let warning='';
  let next=normalizePreferences(draft);
  try{
   // Native fullscreen must be called synchronously within the Apply click's activation.
   if(next.display==='fullscreen'&&!document.fullscreenElement){
    if(!document.fullscreenEnabled||!document.documentElement.requestFullscreen)throw new Error('Fullscreen indisponível');
    await document.documentElement.requestFullscreen();
    if(!document.fullscreenElement)throw new Error('Fullscreen não confirmado');
   }else if(next.display==='window'&&document.fullscreenElement){
    await document.exitFullscreen();
    if(document.fullscreenElement)throw new Error('Saída não confirmada');
   }
  }catch{
   next={...next,display:document.fullscreenElement?'fullscreen':'window'};
   warning=' O navegador não permitiu mudar o modo de exibição.';
  }
  const persisted=onApply(next);
  setActualFull(Boolean(document.fullscreenElement));setDraft(next);
  setFeedback((persisted?'Alterações aplicadas e salvas.':'Alterações aplicadas nesta sessão. O navegador não permitiu salvar.')+warning);
  lock.current=false;setApplying(false);
 }
 return <section className="save-page settings-page enter-view" aria-labelledby="settings-title">
  <SaveSidebar active="settings" onSaves={onBack} onSettings={()=>title.current?.focus()} onCredits={onCredits} onExit={open}/>
  <section className="settings-content">
   <header className="save-page-heading settings-heading">
    <h1 id="settings-title" ref={title} tabIndex={-1}><SaveIcon icon="settings"/>Configurações</h1>
    <p>Ajuste o jogo do seu jeito e tenha a melhor experiência em Second Dawn.</p>
    <div className="save-divider" aria-hidden="true"><Diamond/></div>
   </header>
   <div className="settings-columns">
    <div className="settings-column">
     <Panel title="Tela" icon="screen">
      <RadioGroup<Preferences["display"]|"borderless"> label="Modo de exibição" value={draft.display} set={v=>{if(v!=="borderless")change('display',v);}} options={[
       ['fullscreen','Tela cheia'],['window','Janela'],['borderless','Sem borda',true],
      ] as const}/>
      <Select label="Resolução interna" value={draft.resolution} set={v=>change('resolution',v)} options={[
       ['1280','1280 × 720'],['1366','1366 × 768'],['1600','1600 × 900'],['1920','1920 × 1080'],
      ] as const} help="Ajusta a escala do jogo, não a resolução física do monitor."/>
      <p className="settings-panel-note">Modo atual: {actualFull?'tela cheia':'janela'}. Sem borda não está disponível no navegador.</p>
     </Panel>
     <Panel title="Gráficos" icon="graphics">
      <RadioGroup label="Qualidade gráfica" value={draft.quality} set={v=>change('quality',v)} options={[
       ['low','Baixa'],['medium','Média'],['high','Alta'],
      ] as const}/>
      <Toggle label="Efeitos de partículas" checked={draft.particles} set={v=>change('particles',v)} help="Controla as faíscas decorativas do portal."/>
      <Toggle label="Animações de fundo (nuvens)" checked={draft.clouds} set={v=>change('clouds',v)} help="Mantém a névoa estática quando desativado."/>
      <Toggle label="Brilhos e efeitos visuais" checked={draft.glow} set={v=>change('glow',v)} help="Controla halos, sombras e brilhos decorativos."/>
      <Toggle label="Modo Leve" checked={draft.lightMode} set={v=>change('lightMode',v)} help="Reduz camadas de névoa e faíscas, remove brilhos e desacelera a animação."/>
     </Panel>
     <Panel title="Desempenho" icon="performance">
      <Select label="Meta de FPS" value={draft.fps} set={v=>change('fps',v)} options={[
       ['30','30 FPS · menos efeitos'],['60','60 FPS (recomendado)'],['auto','Automático'],
      ] as const} help="A meta de 30 reduz animações secundárias. O navegador controla a taxa real de atualização."/>
      <Toggle label="Reduzir animações" checked={draft.reduceMotion} set={v=>change('reduceMotion',v)} help="Pausa movimentos decorativos, sem mudar o tempo do portal."/>
      <Toggle label="Economia de energia" checked={draft.batterySaver} set={v=>change('batterySaver',v)} help="Reduz camadas e evita animações contínuas, especialmente em notebooks."/>
     </Panel>
    </div>
    <div className="settings-column">
     <Panel title="Áudio" icon="audio">
      <Slider label="Volume geral" value={draft.master} set={v=>change('master',v)}/>
      <Slider label="Volume da música" value={draft.music} set={v=>change('music',v)}/>
      <Slider label="Volume dos efeitos" value={draft.effects} set={v=>change('effects',v)}/>
      <Slider label="Volume das vozes" value={draft.voices} set={v=>change('voices',v)}/>
      <p className="settings-panel-note">Preferências salvas para quando o jogo tiver áudio.</p>
     </Panel>
     <Panel title="Texto & Leitura" icon="text">
      <Slider label="Velocidade do texto" value={draft.textSpeed} set={v=>change('textSpeed',v)} max={4} readout={textSpeeds[draft.textSpeed]??'Normal'}/>
      <Toggle label="Pular texto já lido" checked={draft.skipRead} set={v=>change('skipRead',v)} help="Será aplicado ao histórico da história em jogo."/>
      <Toggle label="Confirmação de escolhas" checked={draft.confirmChoices} set={v=>change('confirmChoices',v)} help="Será usado nas escolhas importantes dos capítulos."/>
      <ColorPicker value={draft.dialogueColor} set={v=>change('dialogueColor',v)} options={dialogueColors}/>
      <p className="settings-panel-note">Preferências para os diálogos, ainda em desenvolvimento.</p>
     </Panel>
     <Panel title="Acessibilidade" icon="access">
      <Toggle label="Alto contraste" checked={draft.highContrast} set={v=>change('highContrast',v)} help="Clareia textos e reforça bordas de controles."/>
      <Toggle label="Texto maior" checked={draft.largeText} set={v=>change('largeText',v)} help="Aumenta a fonte da interface."/>
      <Toggle label="Modo sem efeitos" checked={draft.noEffects} set={v=>change('noEffects',v)} help="Desliga movimentos e efeitos decorativos sem esconder controles."/>
     </Panel>
    </div>
   </div>
   <footer className="settings-footer">
    <PortalButton iconGlyph={<SettingsIcon icon="reset"/>} type="button" tone="secondary" disabled={applying} onClick={()=>reset.current?.showModal()}>Restaurar padrões</PortalButton>
    <PortalButton iconGlyph={<SettingsIcon icon="cancel"/>} type="button" tone="secondary" disabled={applying} onClick={onBack}>Cancelar</PortalButton>
    <PortalButton iconGlyph={<SettingsIcon icon="apply"/>} type="button" disabled={applying} onClick={apply}>Aplicar alterações</PortalButton>
   </footer>
   <p className="settings-feedback" role="status">{feedback||(preview?'Prévia interativa · preferências deste navegador.':'Preferências deste navegador, separadas das histórias.')}</p>
  </section>
  <dialog className="terms-dialog settings-reset" aria-labelledby="settings-reset-title" ref={reset}>
   <h2 id="settings-reset-title">Restaurar padrões?</h2>
   <p>Os campos voltam aos valores originais. Para salvar essa mudança, clique em Aplicar alterações. Seus saves não serão alterados.</p>
   <div className="save-exit-actions">
    <button type="button" className="text-action" autoFocus onClick={()=>reset.current?.close()}>Não restaurar</button>
    <button type="button" className="save-exit-confirm" onClick={()=>{setDraft({...DEFAULT_PREFERENCES});setFeedback('Valores padrão restaurados. Clique em Aplicar alterações para salvar.');reset.current?.close();}}>Restaurar</button>
   </div>
  </dialog>
  {exitDialog}
 </section>;
}
