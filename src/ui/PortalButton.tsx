import { useId } from 'react';
import type { ButtonHTMLAttributes, ReactNode } from 'react';

const outline = 'M49 6H501Q504 14 519 22Q528 28 531 38Q537 46 547 48Q537 50 531 58Q528 68 519 74Q504 82 501 90H49Q46 82 31 74Q22 68 19 58Q13 50 3 48Q13 46 19 38Q22 28 31 22Q46 14 49 6Z';

type Props = ButtonHTMLAttributes<HTMLButtonElement> & { tone?: 'primary'|'secondary'; icon?: 'person'|'plus'|'key'|'person-plus'|'back'|'person-enter'; iconGlyph?:ReactNode };
export function PortalButton({children, tone = 'primary', icon, iconGlyph, className = '', ...rest}: Props) {
  const id = useId();
  return <button className={`portal-button portal-button--${tone} ${className}`} {...rest}>
    <svg className="portal-shape" viewBox="0 0 550 96" preserveAspectRatio="none" aria-hidden="true">
      <defs>
        <linearGradient id={id+'fill'} x1="0" x2="0" y1="0%" y2="100%"><stop offset="0" style={{stopColor:'var(--button-top)'}}/><stop offset="1" style={{stopColor:'var(--button-bottom)'}}/></linearGradient>
        <linearGradient id={id+'rim'} x1="0" x2="0" y1="0%" y2="100%"><stop offset="0" stopColor="#f1a080"/><stop offset=".24" stopColor="#ff3751"/><stop offset=".5" stopColor="#ae0d24"/><stop offset=".87" stopColor="#ea3344"/><stop offset="1" stopColor="#b41e2b"/></linearGradient>
        <clipPath id={id+'clip'}><path d={outline}/></clipPath>
        <linearGradient id={id+'glint'}><stop stopColor="#f12a40" stopOpacity="0"/><stop offset=".5" stopColor="#ff4f49" stopOpacity=".9"/><stop offset="1" stopColor="#f12a40" stopOpacity="0"/></linearGradient>
      </defs>
      <path d={outline} fill={`url(#${id}fill)`} stroke={`url(#${id}rim)`} strokeWidth="2.2" vectorEffect="non-scaling-stroke"/>
      <path className="portal-corners" d="M55 13q-3 9-15 11m455-11q3 9 15 11M55 83q-3-9-15-11m455 11q3-9 15-11" stroke="#f65c59" strokeWidth="1.6" fill="none"/>
      <g clipPath={`url(#${id}clip)`}><rect className="portal-glint" x="2" y="5" width="95" height="3" fill={`url(#${id}glint)`}/></g>
    </svg>
    <span className="portal-content">
      <span className="portal-icon">
        {iconGlyph??<svg viewBox="0 0 36 36" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          {icon==='person' ? <><circle cx="18" cy="9" r="6.7"/><path d="M5 32v-4a13 11 0 0 1 26 0v4Z"/></> : icon==='plus' ? <path d="M18 5v26M5 18h26"/> : icon==='back' ? <path d="M30 18H6m0 0 10-10M6 18l10 10"/> : icon==='person-enter' ? <><circle cx="13.5" cy="8.7" r="6"/><path d="M2.4 31v-3.2a11.1 9.5 0 0 1 22.2 0V31Zm21-10.5h11m-4-4 4 4-4 4"/></> : icon==='person-plus' ? <><circle cx="13.5" cy="8.7" r="6"/><path d="M2.4 31v-3.2a11.1 9.5 0 0 1 22.2 0V31Zm25.4-11.5h8m-4-4v8"/></> : <><circle cx="12" cy="14" r="6"/><path d="m16.5 18.5 11 11m-4-4 4-4m0 8 4-4"/></>}
        </svg>}
      </span>
      <span>{children}</span>
    </span>
  </button>;
}
