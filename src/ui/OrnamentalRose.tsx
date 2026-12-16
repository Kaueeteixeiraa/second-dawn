import { useId } from 'react';

export function OrnamentalRose({ className }: {className:string}) {
  const id = useId();
  const fill = (name: string) => `url(#${id}-${name})`;
  return <svg className={className} viewBox="0 0 230 155" aria-hidden="true">
    <defs>
      <radialGradient id={id+'-glow'}><stop stopColor="#8c051b" stopOpacity=".65"/><stop offset="1" stopColor="#8c051b" stopOpacity="0"/></radialGradient>
      <linearGradient id={id+'-bloom'} x1=".15" y1=".04" x2=".85" y2=".97" gradientUnits="objectBoundingBox">
        <stop stopColor="#ff3d56"/><stop offset=".34" stopColor="#b71131"/><stop offset=".76" stopColor="#5b0718"/><stop offset="1" stopColor="#25040d"/>
      </linearGradient>
      <linearGradient id={id+'-leaf'} x2=".18" y2="1"><stop stopColor="#7c1525"/><stop offset=".65" stopColor="#340612"/><stop offset="1" stopColor="#150407"/></linearGradient>
    </defs>
    <ellipse cx="125" cy="78" rx="105" ry="74" fill={fill('glow')}/>
    <path d="M12 146C55 124 91 97 141 79m-91 52c27-3 66 0 107-16M80 120C69 95 53 83 30 73" fill="none" stroke="#6b1426" strokeWidth="2"/>
    <g fill={fill('leaf')} stroke="#691224" strokeWidth=".8">
      <path d="M56 122C27 123 16 113 8 99c24-2 40 8 48 23ZM64 110C40 100 25 76 26 59c25 9 41 22 38 51ZM82 111C69 86 68 62 76 48c15 18 21 40 6 63ZM75 131c-22 17-44 17-57 10 15-17 39-21 57-10ZM104 123c17-4 36 2 45 19-21 5-37-2-45-19ZM156 116c13-16 34-20 52-15-8 16-28 22-52 15ZM164 117c21-3 39 5 47 18-23 1-36-4-47-18Z"/>
    </g>
    <g stroke="#c72a44" strokeWidth=".95" strokeLinejoin="round">
      <path fill={fill('bloom')} d="M101 38c3-16 16-23 32-16 16-7 34 1 41 13 18 3 27 15 22 30 10 12 5 29-7 37-3 15-20 22-36 19-14 11-29 6-40-4-15 1-30-10-29-23-12-10-14-25-4-35 2-13 10-19 21-21Z"/>
      <path fill={fill('bloom')} d="M90 56c9-12 27-10 39-5-5 17-7 35 4 52-23 5-38-4-45-15-6-11-4-23 2-32Z"/>
      <path fill={fill('bloom')} d="M111 32c13-9 27-5 42 5 12-2 25 3 31 13-17 3-29 10-36 21-15-3-31-13-43-15-5-10-2-17 6-24Z"/>
      <path fill={fill('bloom')} d="M177 48c16 4 23 20 16 34-9 18-29 24-49 19 12-11 15-24 14-35 4-8 10-15 19-18Z"/>
      <path fill="#7d0b21" d="M99 77c12 6 22 17 42 17 20-1 33-10 42-16-2 13-15 29-32 31-23 5-44-4-52-18-2-5-2-9 0-14Z"/>
      <path fill={fill('bloom')} d="M113 54c7-14 27-18 43-11 15 5 20 17 12 29-9 12-25 18-39 11-14-6-20-16-16-29Z"/>
      <path fill="#8d1028" d="M124 58c7-10 20-12 30-6 10 5 9 13 2 20-8 7-21 7-28 1-6-5-7-11-4-15Z"/>
      <path fill="#420716" d="M131 62c4-5 12-7 19-4 5 2 6 5 3 9-4 5-10 6-16 3-4-2-5-5-6-8Z"/>
      <path d="M136 63c5-3 10-3 14 0-2 4-6 5-10 3M113 51c4-4 10-7 15-7m25 44c7-2 14-5 19-8" fill="none" stroke="#fa5267"/>
    </g>
  </svg>;
}
