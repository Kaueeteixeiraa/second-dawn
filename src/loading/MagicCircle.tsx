const cx=260, cy=164;
const marks=['M-4 4 0-5 4 4 M-2 0h4','M-4-4v8l8-4-8-4','M-4 2 0-3 4 2 M-3 5h6','M0-5v10m-3-7 3 3 3-3','M-4-4 4 4M4-4-4 4','M-4 4-2-2h4l2 6m-6-6 2-3 2 3'];
const points='M0-34C3-13 10-5 34 0 10 5 3 13 0 34-3 13-10 5-34 0-10-5-3-13 0-34Z';
const diamond='M0-19C2-10 8-2 19 0 8 2 2 10 0 19-2 10-8 2-19 0-8-2-2-10 0-19Zm0 7c-1.2 6-6 10-12 12 6 2 10.8 6 12 12 1.2-6 6-10 12-12-6-2-10.8-6-12-12Z';
const sparks=Array.from({length:21},(_,i)=>{
  const angle=(i*137.508+9)*Math.PI/180, orbit=118+((i*47)%95);
  return {x:cx+Math.cos(angle)*orbit,y:cy+Math.sin(angle)*orbit*.68,r:i%7===0?1.6:.75+i%3*.22};
});
export function MagicCircle(){
  return <div className="magic-circle" aria-hidden="true">
    <div className="magic-smoke magic-smoke--red"/><div className="magic-smoke magic-smoke--ember"/>
    <svg className="magic-sigil" viewBox="0 0 520 328" fill="none" focusable="false">
      <defs>
        <radialGradient id="portal-halo"><stop stopColor="#fa4f2c" stopOpacity=".47"/><stop offset=".36" stopColor="#a61624" stopOpacity=".16"/><stop offset="1" stopColor="#7c1525" stopOpacity="0"/></radialGradient>
        <linearGradient id="portal-arc" x1="0%" y1="0%" x2="100%" y2="100%"><stop stopColor="#720719"/><stop offset=".36" stopColor="#ab1330"/><stop offset=".73" stopColor="#ff3544"/><stop offset=".94" stopColor="#f6af71"/><stop offset="1" stopColor="#fff0c2"/></linearGradient>
        <linearGradient id="portal-metal" x1="0%" y1="0%" x2="100%" y2="100%"><stop stopColor="#fc6f54"/><stop offset=".45" stopColor="#ffbe81"/><stop offset=".63" stopColor="#e5233d"/><stop offset="1" stopColor="#7c1525"/></linearGradient>
        <linearGradient id="portal-wisp-paint"><stop stopColor="#80112a" stopOpacity="0"/><stop offset=".49" stopColor="#cf1236" stopOpacity=".8"/><stop offset=".68" stopColor="#f1314a" stopOpacity=".58"/><stop offset="1" stopColor="#af1131" stopOpacity="0"/></linearGradient>
        <radialGradient id="portal-star-color"><stop stopColor="#fff3cc"/><stop offset=".58" stopColor="#ffad72"/><stop offset="1" stopColor="#ff6654"/></radialGradient>
      </defs>
      <ellipse cx={cx} cy={cy} rx="188" ry="150" fill="url(#portal-halo)" opacity=".53"/>
      <g className="magic-wisp" stroke="url(#portal-wisp-paint)" strokeLinecap="round">
        <path d="M74 105C37 151 38 222 125 261 182 287 243 278 274 292" opacity=".24" strokeWidth="7"/>
        <path d="M72 127C39 171 59 219 129 253 169 272 223 285 273 281" strokeWidth="1.7"/>
        <path d="M70 142C62 188 83 236 166 266" opacity=".49" strokeWidth=".85"/>
      </g>
      <g className="magic-wisp magic-wisp--far" stroke="url(#portal-wisp-paint)" strokeLinecap="round">
        <path d="M447 224C483 180 483 110 393 67 336 41 278 50 245 34" opacity=".2" strokeWidth="7"/>
        <path d="M452 203C481 160 461 109 388 75 346 57 305 44 250 47" strokeWidth="1.65"/>
      </g>
      <g className="magic-outer" stroke="url(#portal-metal)">
        <circle cx={cx} cy={cy} r="147" strokeWidth=".9" opacity=".40"/>
        <circle cx={cx} cy={cy} r="135" strokeWidth=".8" opacity=".66"/>
        <circle cx={cx} cy={cy} r="127" strokeWidth="1.8" opacity=".8"/>
        <circle cx={cx} cy={cy} r="119" strokeWidth=".85" opacity=".57"/>
        {Array.from({length:32},(_,i)=><g key={i} transform={`rotate(${i*11.25} 260 164)`} opacity={i%3===0?.73:.43}>
          <path d={marks[i%marks.length]} transform="translate(260 23) scale(.67)" strokeWidth="1.05" strokeLinecap="round"/>
        </g>)}
        {Array.from({length:8},(_,i)=><g key={i} transform={`rotate(${i*45} 260 164)`} opacity=".74">
          <path d="M260 11v35m-7-17 7-7 7 7-7 7Zm-3 8 3-3m14 0 3 3" strokeWidth="1"/>
        </g>)}
      </g>
      <g className="magic-middle" stroke="url(#portal-metal)">
        <circle cx={cx} cy={cy} r="109" strokeWidth="1.4" opacity=".74"/>
        <circle cx={cx} cy={cy} r="77" strokeWidth="1.3" opacity=".88"/>
        <circle cx={cx} cy={cy} r="72" strokeWidth=".75" opacity=".75"/>
        <path d="m260 86 55 23 23 55-23 55-55 23-55-23-23-55 23-55Z" strokeWidth=".72" opacity=".58"/>
        {Array.from({length:8},(_,i)=><g key={i} transform={`rotate(${i*45} 260 164)`}>
          <path d={diamond} fill="url(#portal-metal)" stroke="none" fillRule="evenodd" transform="translate(260 86) scale(.58)"/>
          <path d="M260 81v10m-4-5h8" opacity=".7" strokeWidth=".7"/>
        </g>)}
      </g>
      <g className="magic-orbit">
        <circle cx={cx} cy={cy} r="114" stroke="#ff252e" strokeWidth="5" opacity=".23" strokeDasharray="192 525" strokeLinecap="round"/>
        <circle cx={cx} cy={cy} r="114" pathLength="100" stroke="url(#portal-arc)" strokeWidth="3.8" strokeDasharray="29 71" strokeLinecap="round" strokeDashoffset="-75" className="magic-arc"/>
        <circle cx={cx} cy={cy} r="121" pathLength="100" stroke="#eb253f" strokeWidth="1" strokeDasharray="19 81" strokeDashoffset="-78" opacity=".8"/>
      </g>
      {[0,90,180,270].map((angle)=><g key={angle} transform={`rotate(${angle} 260 164)`}>
        <path d={diamond} transform="translate(260 42) scale(1.27)" fill="url(#portal-metal)" fillRule="evenodd"/>
        <path d="M260 18v13m0 22v13" stroke="url(#portal-metal)" strokeWidth="1.3"/>
      </g>)}
      <g className="magic-stars">{sparks.map(({x,y,r},i)=><circle key={i} className={`magic-spark magic-spark--${i%4}`} cx={x} cy={y} r={r} fill={i%4===0?'#ffc36e':'#f62c41'}/>)}</g>
      <g className="magic-core">
        <circle cx={cx} cy={cy} r="61" fill="url(#portal-halo)" opacity=".94"/>
        <path d="M260 146 271 153 278 164 271 175 260 182 249 175 242 164 249 153Z" stroke="#fc5046" strokeWidth=".85" opacity=".68"/>
        <path d={points} transform="translate(260 164)" fill="url(#portal-star-color)"/>
        <path d="m260 137 3 24 24 3-24 3-3 24-3-24-24-3 24-3Z" fill="#ffe9b7" opacity=".88"/>
      </g>
    </svg>
  </div>;
}
