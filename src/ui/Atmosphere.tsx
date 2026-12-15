const diamond = "M20 1C18 12 12 18 1 20c11 2 17 8 19 19 2-11 8-17 19-19C28 18 22 12 20 1Zm0 9c-1.5 5.8-4.2 8.5-10 10 5.8 1.5 8.5 4.2 10 10 1.5-5.8 4.2-8.5 10-10-5.8-1.5-8.5-4.2-10-10Z";
export function Atmosphere() {
  return <div className="atmosphere" aria-hidden="true">
    <div className="mist mist--nw" />
    <div className="mist mist--se" />
    <div className="mist mist--echo" />
    <div className="mist mist--deep" />
    <div className="vignette" />
  </div>;
}
export function Diamond({ className }: { className?: string }) {
  return <svg aria-hidden="true" viewBox="0 0 40 40" className={className}><path fill="currentColor" fillRule="evenodd" d={diamond}/><path fill="currentColor" d="m20 15 5 5-5 5-5-5Z"/></svg>;
}
export function Frame() {
  return <div className="frame" aria-hidden="true">
    <div className="frame-line frame-line--top"/><div className="frame-line frame-line--bottom"/>
    <div className="frame-line frame-line--left"/><div className="frame-line frame-line--right"/>
    {['nw','ne','se','sw'].map(c=><svg key={c} className={'corner corner--'+c} viewBox="0 0 100 100" fill="none">
      <path d="M2 98C5 75 14 58 12 34 9 17 6 10 2 2c9 6 20 13 40 13 26 0 43-3 56-13M8 73C12 52 24 43 25 24m-9-8c21 10 29 11 44 5m-37 3c11 1 21 0 37-3M2 25c4-3 11-11 13-20" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round"/>
      <path d="M2 2c6 11 16 14 29 13-6 6-9 11-8 17-6-7-12-11-21-10C7 17 6 10 2 2Zm28 28c4 5 8 5 14 4-3 4-4 7-2 13-4-3-7-4-13-2 3-5 3-10 1-15Z" fill="currentColor"/>
    </svg>)}
    {['north','south','east','west'].map(c=><span key={c} className={'frame-jewel frame-jewel--'+c}><Diamond/></span>)}
  </div>;
}
