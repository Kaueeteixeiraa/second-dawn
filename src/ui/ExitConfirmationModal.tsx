import { useId } from 'react';
import type { ComponentPropsWithRef } from 'react';
import { Diamond } from './Atmosphere';
import './exit-confirmation.css';

function Corner() {
  return <svg viewBox="0 0 96 96" fill="none" aria-hidden="true">
    <path d="M2 93V20C2 10 10 2 20 2h73M2 53c5-16 10-21 23-27C36 21 34 9 45 7c8-1 11 5 8 10-2 4-8 4-9 0M4 42C8 32 17 27 23 28c8 1 6 8 1 10M7 24c7-12 20-18 32-18M10 18c2-6 9-10 15-10M6 63c3-14 7-21 13-24 6-3 10-1 8 4-1 4-6 6-8 3M34 14C44 3 59 2 72 6"
      stroke="currentColor" strokeWidth="1.18" strokeLinecap="round"/>
    <path d="M20 25c1-3 4-4 8-4-1 4-4 6-8 4ZM29 14c4-5 10-7 17-6-6 1-12 4-17 6Z" fill="currentColor"/>
  </svg>;
}

function Crest({ lower = false }: { lower?: boolean }) {
  const id = useId();
  return <svg className={`exit-crest exit-crest--${lower ? 'lower' : 'upper'}`} viewBox="0 0 310 105" aria-hidden="true">
    <defs>
      <linearGradient id={id} x1="0" y1="0" x2="0" y2="100%">
        <stop stopColor="#ffe3b2"/><stop offset=".49" stopColor="#e06a58"/><stop offset="1" stopColor="#74132c"/>
      </linearGradient>
    </defs>
    <g fill="none" stroke={`url(#${id})`} strokeWidth="1.5" strokeLinecap="round">
      <path d="M155 4c-5 24-39 21-43 38-3 15 33 24 43 54 10-30 46-39 43-54-4-17-38-14-43-38Z" fill="#2a0712"/>
      <path d="M155 17c-8 19-29 17-30 29-1 9 22 18 30 34 8-16 31-25 30-34-1-12-22-10-30-29Z" fill="#4d0b1d"/>
      <path d="M130 66C98 53 93 32 69 45c-13 7-23 17-43 16 12 5 27-1 43-9 13-7 27-5 39 5M116 59c-13 1-26 5-40 3-12-1-14-10-9-14m-16 9c-16 8-29 4-34-2-4-6 6-9 9-4M180 66c32-13 37-34 61-21 13 7 23 17 43 16-12 5-27-1-43-9-13-7-27-5-39 5m-8 2c13 1 26 5 40 3 12-1 14-10 9-14m16 9c16 8 29 4 34-2 4-6-6-9-9-4"/>
    </g>
    <path className="exit-crest-star" d="M155 25c3 12 8 20 20 23-12 4-17 10-20 24-3-14-8-20-20-24 12-3 17-11 20-23Z" fill="#ff4055"/>
    <path d="M155 35c2 8 5 11 12 13-7 3-10 6-12 14-2-8-5-11-12-14 7-2 10-5 12-13Z" fill="#ffe8c9"/>
  </svg>;
}

type Props = ComponentPropsWithRef<'dialog'> & {
  busy: boolean;
  closing: boolean;
  error: string;
  onDismiss: () => void;
  onConfirm: () => void;
};

export function ExitConfirmationModal({ busy, closing, error, onDismiss, onConfirm, ...dialog }: Props) {
  const id = useId();
  return <dialog {...dialog} className="exit-confirmation" aria-labelledby={id+'title'}
    aria-describedby={id+'description'} data-closing={closing || undefined}>
    <div className="exit-ornament" aria-hidden="true">
      <span className="exit-rim"/>
      <span className="exit-haze"><span className="exit-smoke exit-smoke--upper"/><span className="exit-smoke exit-smoke--lower"/></span>
      {['nw','ne','sw','se'].map(corner => <span className={`exit-corner exit-corner--${corner}`} key={corner}><Corner/></span>)}
      <Crest/><Crest lower/>
    </div>
    <div className="exit-message">
      <h2 id={id+'title'}>Sair de Second Dawn?</h2>
      <div className="exit-divider" aria-hidden="true"><Diamond/></div>
      <p id={id+'description'}>Você voltará à tela inicial. Suas histórias salvas não serão apagadas.</p>
      {error && <p className="exit-error" role="alert">{error}</p>}
      <div className="exit-buttons">
        <button type="button" className="exit-choice exit-choice--cancel" autoFocus disabled={busy || closing} onClick={onDismiss}>
          <Diamond/> <span>Cancelar</span> <Diamond/>
        </button>
        <button type="button" className="exit-choice exit-choice--confirm" disabled={busy || closing}
          aria-busy={busy} onClick={onConfirm}>
          <Diamond/> <span>{busy ? 'Saindo…' : 'Sair'}</span> <Diamond/>
        </button>
      </div>
    </div>
  </dialog>;
}
