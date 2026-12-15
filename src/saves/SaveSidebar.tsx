import { Brand } from '../ui/Brand';
import { PortalButton } from '../ui/PortalButton';
import { SaveIcon } from './SaveIcons';

function CastleIllustration(){
  return <div className="save-castle" aria-hidden="true">
    <img src={import.meta.env.BASE_URL+"castle-crimson.webp"} alt="" decoding="async" fetchPriority="high"/>
    <div className="save-castle-luminance"/>
  </div>;
}
export function SaveSidebar({onExit,onSaves,onSettings,onCredits,active='saves'}:{onExit:()=>void;onSaves:()=>void;onSettings?:()=>void;onCredits?:()=>void;active?:'saves'|'settings'|'credits'}){
  return <aside className="save-sidebar">
    <div className="save-brand" aria-hidden="true"><Brand/></div>
    <CastleIllustration/>
    <nav className="save-sidebar-nav" aria-label="Menu do jogo">
      <PortalButton type="button" iconGlyph={<SaveIcon icon="save"/>} tone={active==='saves'?'primary':'secondary'} aria-current={active==='saves'?'page':undefined} onClick={onSaves}>Saves</PortalButton>
      <PortalButton type="button" iconGlyph={<SaveIcon icon="settings"/>} tone={active==='settings'?'primary':'secondary'} aria-current={active==='settings'?'page':undefined} disabled={!onSettings} onClick={onSettings}>Configurações</PortalButton>
      <PortalButton type="button" iconGlyph={<SaveIcon icon="info"/>} tone={active==='credits'?'primary':'secondary'} aria-current={active==='credits'?'page':undefined} disabled={!onCredits} onClick={onCredits}>Créditos</PortalButton>
      <PortalButton type="button" iconGlyph={<SaveIcon icon="exit"/>} tone="secondary" onClick={onExit}>Sair</PortalButton>
    </nav>
    <svg className="save-rose" aria-hidden="true" viewBox="0 0 190 123">
      <defs><radialGradient id="rose-red"><stop stopColor="#c81b30"/><stop offset=".66" stopColor="#8a1323"/><stop offset="1" stopColor="#30060e"/></radialGradient></defs>
      <g fill="#24080e" stroke="#5e1221" strokeWidth="1">
        <path d="M12 121C14 79 13 49 8 12m4 92c24-23 73-31 151-20m-90 7c27 11 54 23 105 23" fill="none" strokeWidth="2"/>
        <path d="M12 93C6 66 19 55 16 36 37 46 39 73 12 93Zm2-10C-4 73 3 49 0 38c19 8 28 27 14 45Zm74 12c14-19 31-26 48-29-2 19-21 31-48 29Zm20 1c30-1 38 15 58 23-21 8-46 0-58-23Zm28-11c14-13 32-13 44-18-4 13-18 22-44 18Z"/>
      </g>
      <g fill="url(#rose-red)" stroke="#a3162b" strokeWidth=".65">
        <path d="M24 76C16 56 31 41 49 44c12-11 30-6 40 4 15 6 25 21 18 36 5 18-10 32-23 28-9 9-31 9-40-2-18 6-33-11-30-25Z"/>
        <path d="M28 77c0-13 10-14 20-16 8-16 29-15 41-4 7 7 11 17 7 22 1 18-13 27-29 29-16 3-29-4-31-15-7-3-10-8-8-16Z"/>
        <path d="M43 73c11-2 13-16 28-14 10 1 17 7 17 14-3 15-11 23-23 24-12 1-20-10-22-24Z"/>
        <path d="M56 75c-2-8 12-15 20-9 6 5 2 12-4 16-6 3-15 2-16-7Z"/>
        <path d="M65 73c4-4 10-3 9 1-2 4-8 6-11 1Z" fill="#27060d"/>
        <path d="M129 97c0-11 11-19 20-14 11-2 19 6 18 17-3 11-17 17-26 10-7 0-12-5-12-13Zm9-1c3-8 13-9 17-3 6 4 4 11-2 12-6 1-13-2-15-9Z"/>
      </g>
    </svg>
  </aside>;
}
