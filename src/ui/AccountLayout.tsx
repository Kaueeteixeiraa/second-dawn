import type { ReactNode, Ref } from 'react';
import { Brand } from './Brand';
import { Diamond } from './Atmosphere';

export function AccountLayout({id,title,subtitle,headingRef,children,className=''}:{
 id:string;title:string;subtitle:string;headingRef:Ref<HTMLHeadingElement>;children:ReactNode;className?:string;
}) {
  return <section className={'registration '+className} aria-labelledby={id}>
    <div className="registration-brand enter-view" aria-hidden="true"><Brand/></div>
    <div className="registration-divider" aria-hidden="true"><Diamond/></div>
    <div className="registration-body enter-view">
      <header className="registration-heading">
        <h1 id={id} ref={headingRef} tabIndex={-1}>{title}</h1>
        <p>{subtitle}</p>
      </header>
      {children}
    </div>
  </section>;
}
