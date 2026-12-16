import { OrnamentalRose } from '../ui/OrnamentalRose';

type Icon = 'quill' | 'code' | 'palette' | 'music';

export function CreditsIcon({ icon }: { icon: Icon }) {
  const paths = {
    quill: <><path d="M7 52C20 34 33 24 48 11M17 39C14 22 36 7 54 5c-2 9-8 16-14 20l-7 1 2 4C28 37 23 41 17 39ZM16 53c11-5 22-6 37-3"/><path d="m26 31 2-9m9 1 3-9"/></>,
    code: <><rect x="5" y="10" width="54" height="35" rx="4"/><path d="m25 19-8 8 8 7m15-15 8 8-8 7m-5-16-6 19M25 45l-2 9m16-9 2 9m-25 1h32"/></>,
    palette: <><path d="M32 6C15 6 5 16 5 31s12 26 26 26c6 0 11-3 11-8 0-3-4-6-4-9 0-5 5-7 11-6 5 0 10-3 10-9C59 14 44 6 32 6Z"/><circle cx="17" cy="25" r="3"/><circle cx="28" cy="16" r="3"/><circle cx="42" cy="16" r="3"/><circle cx="49" cy="25" r="3"/><circle cx="18" cy="39" r="3"/><path d="M28 46c4-5 8 1 4 4-4 3-8 0-4-4Z"/></>,
    music: <><path d="M23 47V13l31-8v34M23 24l31-8"/><ellipse cx="15" cy="48" rx="8" ry="6" transform="rotate(-18 15 48)"/><ellipse cx="46" cy="40" rx="8" ry="6" transform="rotate(-18 46 40)"/></>,
  };
  return <svg className="credits-role-icon" viewBox="0 0 64 64" fill="none"
    stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"
    aria-hidden="true">{paths[icon]}</svg>;
}

export function CreditsRose() {
  return <OrnamentalRose className="credits-rose"/>;
}

export function FloralCorner({ side }: { side: 'left' | 'right' }) {
  return <svg className={`credits-floral credits-floral--${side}`} viewBox="0 0 145 91" aria-hidden="true">
    <path d="M142 88C98 53 52 72 24 34 4 8 34 1 35 21M99 66c-18-4-37-5-59 5m31-15C52 47 47 35 50 23M51 52C32 50 19 43 12 37"
      fill="none" stroke="#a22539" strokeWidth="1.7" strokeLinecap="round"/>
    <g fill="#7c1525" stroke="#ad273d" strokeWidth=".7">
      <path d="M55 47c-12-4-17-13-11-23 12 4 16 12 11 23ZM75 58c-4-9 1-18 9-22 6 10 2 18-9 22ZM88 67c-9-1-17 2-22 11 12 3 22 0 22-11ZM56 64c-10-3-20 2-24 10 12 4 23 0 24-10ZM32 49c-11-7-19-4-24 2 5 8 17 9 24-2ZM106 69c-6-8-4-16 3-22 9 7 8 15-3 22Z"/>
    </g>
  </svg>;
}
