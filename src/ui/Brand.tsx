import { Diamond } from './Atmosphere';
export function Brand({ compact = false }: { compact?: boolean }) {
  return <div className={'brand'+(compact?' brand--compact':'')}>
    <svg className="brand-tail" viewBox="0 0 420 440" aria-hidden="true">
      <defs><linearGradient id="tail" x1=".17" y1=".15" x2=".75" y2="1"><stop stopColor="#ef1c37"/><stop offset=".64" stopColor="#6e0616" stopOpacity=".27"/><stop offset="1" stopColor="#e31733" stopOpacity=".65"/></linearGradient></defs>
      <path d="M159 25c173-7 255 121 184 254-25 47-94 81-161 93-50 9-97 5-136-12 45 31 159 33 247-18 102-59 119-153 76-225C327 48 246 14 159 25Z" fill="url(#tail)"/>
    </svg>
    <svg className="brand-star" viewBox="0 0 192 158" aria-hidden="true">
      <path d="M96 0 103 67 137 39 113 73 192 79 112 86 136 114 103 92 96 158 89 92 55 119 79 85 0 79 79 72 55 43 89 67Z" fill="#bb1026"/>
      <path d="M96 0 96 79 103 67ZM192 79 96 79 112 86ZM96 158 96 79 89 92ZM0 79 96 79 79 72ZM137 39 96 79 113 73ZM55 119 96 79 79 85Z" fill="#ff4251"/>
      <path d="m96 79 40 35-33-22ZM96 79 55 43l34 24Z" fill="#e5233d"/>
    </svg>
    {compact
      ? <p className="wordmark wordmark--compact">SECOND DAWN</p>
      : <h1 className="wordmark" aria-label="Second Dawn">
          <span className="wordmark-line">SEC<span className="wordmark-o">O<Diamond/></span>ND</span>
          <span className="wordmark-line">DAWN</span>
        </h1>}
    {!compact && <>
      <p className="brand-caption"><span/>Art &amp; Love the Game<span/></p>
      <svg className="brand-flourish" viewBox="0 0 800 90" aria-hidden="true">
        <defs><linearGradient id="flourish"><stop stopColor="#bf0d28"/><stop offset=".47" stopColor="#6b0915" stopOpacity=".2"/><stop offset=".53" stopColor="#6b0915" stopOpacity=".2"/><stop offset="1" stopColor="#bf0d28"/></linearGradient></defs>
        <path d="M270 34C220 98 91 0 41 4 9 5-11 26 5 40c12 10 42 1 34-13-1-2-3-4-6-4 12 2 11 14 1 20C11 55-11 39 1 19 48-45 206 104 270 34Zm260 0c50 64 179-34 229-30 32 1 52 22 36 36-12 10-42 1-34-13 1-2 3-4 6-4-12 2-11 14-1 20 23 12 45-4 33-24-47-64-205 85-269 15Z" fill="url(#flourish)"/>
        <path d="M257 64h111m64 0h111M367 59l7 5-7 5m66-10-7 5 7 5" fill="none" stroke="#c21630" strokeWidth="1.15"/>
        <g className="flourish-jewel" transform="translate(375 39)" color="#e5233d"><path d="M25 0C22 14 15 22 0 25c15 3 22 11 25 25 3-14 10-22 25-25C35 22 28 14 25 0Zm0 12c-2 8-5 11-13 13 8 2 11 5 13 13 2-8 5-11 13-13-8-2-11-5-13-13Z" fill="currentColor" fillRule="evenodd"/></g>
      </svg>
    </>}
  </div>;
}
