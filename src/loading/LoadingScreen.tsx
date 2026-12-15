import { useEffect, useRef, useState } from 'react';
import type { CSSProperties } from 'react';
import { Brand } from '../ui/Brand';
import { Diamond } from '../ui/Atmosphere';
import { MagicCircle } from './MagicCircle';
import { LOADING_DURATION_MS, startLoadingWindow } from './timing';
import './loading.css';

function LoadingProgressBar({complete}:{complete:boolean}){
  return <div className="loading-progress">
    <Diamond className="loading-progress-diamond"/>
    <div role="progressbar" aria-label="Preparando sua história" aria-valuemin={0} aria-valuemax={100}
      aria-valuenow={complete?100:undefined} className="loading-progress-track">
      <div className="loading-progress-fill"/>
    </div>
    <Diamond className="loading-progress-diamond"/>
  </div>;
}

export function LoadingScreen({onComplete}:{onComplete?:()=>void}){
  const [complete,setComplete]=useState(false);
  const callback=useRef(onComplete);
  const title=useRef<HTMLHeadingElement>(null);
  useEffect(()=>{callback.current=onComplete;},[onComplete]);
  useEffect(()=>{
    title.current?.focus({preventScroll:true});
    return startLoadingWindow(()=>{setComplete(true);callback.current?.();});
  },[]);
  return <section className="loading-screen enter-view" aria-labelledby="loading-title" data-complete={complete}
      style={{'--loading-duration':LOADING_DURATION_MS+'ms'} as CSSProperties}>
    <div className="loading-brand" aria-hidden="true"><Brand/></div>
    <MagicCircle/>
    <h1 id="loading-title" ref={title} tabIndex={-1}>Entrando em Second Dawn...</h1>
    <p className="loading-copy" role="status">{complete?'Concluindo a entrada…':'Preparando sua história.'}</p>
    <LoadingProgressBar complete={complete}/>
  </section>;
}
