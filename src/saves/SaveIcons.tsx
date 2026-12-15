export function SaveIcon({icon}:{icon:'save'|'settings'|'info'|'exit'|'plus'|'continue'}){
  return <svg viewBox="0 0 36 36" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {icon==='save'&&<><path d="M4 4h22l6 6v22H4Z"/><path d="M11 4v10h14V4M9 32V21h18v11m-6-24v3"/></>}
    {icon==='settings'&&<><path d="m15 3 6 0 1.2 4.5 3 .9 3.9-2.2 4.1 4.3-2.3 3.9.9 3 4.2 1v5.9l-4.4 1.1-1 2.7 2.3 3.8-4.2 4-3.9-2.3-2.9.9-1 4.3-5.7 0-1.1-4.3-3-.9-3.8 2.3-4.2-4.1 2.3-3.7-.9-2.9L0 24.3v-5.9l4.5-1 1-2.8L3.1 11l4.3-4.3 3.9 2.2 2.6-1.1Z" transform="translate(2 -1) scale(.88)"/><circle cx="18" cy="17.5" r="5"/></>}
    {icon==='info'&&<><circle cx="18" cy="18" r="14"/><path d="M18 17v9m-2 0h4m-4-9h2m0-6h.01"/></>}
    {icon==='exit'&&<path d="M19 6h11v24H19M23 18H4l7-7m-7 7 7 7"/>}
    {icon==='plus'&&<path d="M18 5v26M5 18h26"/>}
    {icon==='continue'&&<path d="M6 18h24m0 0-9-9m9 9-9 9"/>}
  </svg>;
}
