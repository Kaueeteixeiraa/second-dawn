import { useEffect, useRef } from 'react';
import { Diamond } from '../ui/Atmosphere';
import { useExitDialog } from '../ui/useExitDialog';
import { SaveIcon } from '../saves/SaveIcons';
import { SaveSidebar } from '../saves/SaveSidebar';
import { CreditsIcon, CreditsRose, FloralCorner } from './CreditsArt';
import './credits.css';

const roles = [
  { icon: 'quill', title: 'Criação & Roteiro', description: 'Concepção do universo, enredo, personagens e desenvolvimento da narrativa.' },
  { icon: 'code', title: 'Desenvolvimento', description: 'Programação, sistema do jogo, interface, integrações e funcionalidades.' },
  { icon: 'palette', title: 'Direção de Arte', description: 'Identidade visual, design de interface, ilustrações, cenários e elementos gráficos.' },
  { icon: 'music', title: 'Áudio', description: 'Trilha sonora, efeitos sonoros e ambientação.' },
] as const;

type Props = { onSaves: () => void; onSettings: () => void; onExit: () => Promise<void> };

export function CreditsPage({ onSaves, onSettings, onExit }: Props) {
  const title = useRef<HTMLHeadingElement>(null);
  const { open, exitDialog } = useExitDialog(onExit);
  useEffect(() => { title.current?.focus({ preventScroll: true }); }, []);
  return <section className="save-page credits-page enter-view" aria-labelledby="credits-title">
    <SaveSidebar active="credits" onSaves={onSaves} onSettings={onSettings}
      onCredits={() => title.current?.focus({ preventScroll: true })} onExit={open}/>
    <section className="save-content credits-content">
      <header className="save-page-heading">
        <h1 id="credits-title" ref={title} tabIndex={-1}><SaveIcon icon="info"/>Créditos</h1>
        <p>Conheça a equipe, os créditos e as inspirações por trás de Second Dawn.</p>
        <div className="save-divider" aria-hidden="true"><Diamond/></div>
      </header>

      <section className="credits-panel credits-about" aria-labelledby="credits-about-title">
        <CreditsRose/>
        <div className="credits-about-copy">
          <h2 id="credits-about-title">Sobre o Jogo</h2>
          <p>Second Dawn é uma Visual Novel de romance, drama e fantasia, que mistura escolhas, relacionamentos intensos e um universo sombrio repleto de mistérios.</p>
          <p>Viva uma história original, onde cada decisão pode mudar o seu destino.</p>
        </div>
        <svg className="credits-arc" viewBox="0 0 180 150" aria-hidden="true">
          <path d="M8 33C76-20 167 25 166 117C169 50 107-4 8 33Z" fill="currentColor"/>
          <path d="M139 26l2 18 17-5-14 11 11 14-15-10-9 17 3-19-18-2 18-5-7-17 12 14Z" fill="currentColor"/>
        </svg>
      </section>

      <div className="credits-team" role="group" aria-label="Créditos da equipe">
        {roles.map(({ icon, title: roleTitle, description }) =>
          <article className="credits-panel credits-role" key={icon}>
            <CreditsIcon icon={icon}/>
            <div>
              <h2>{roleTitle}</h2>
              <p className="credits-team-name">Equipe Second Dawn</p>
              <p>{description}</p>
            </div>
          </article>
        )}
      </div>

      <section className="credits-panel credits-thanks" aria-labelledby="credits-thanks-title">
        <FloralCorner side="left"/><FloralCorner side="right"/>
        <h2 id="credits-thanks-title">Agradecimentos Especiais</h2>
        <p>A todos que acompanham, apoiam e acreditam em Second Dawn.</p>
        <p>Sua presença torna este projeto possível e dá vida a esse universo.</p>
      </section>
    </section>
    {exitDialog}
  </section>;
}
