import { useEffect,useLayoutEffect,useState } from 'react';
import { getVisualPreferences, normalizePreferences, PREFERENCES_KEY, readPreferences, savePreferences } from './preferences';
import type { Preferences } from './preferences';
import './preferences-effects.css';

export function usePreferences(){
 const [prefs,setPrefs]=useState(()=>{try{return readPreferences(window.localStorage);}catch{return normalizePreferences(null);}});
 useLayoutEffect(()=>{
  const root=document.documentElement,v=getVisualPreferences(prefs);
  for(const [key,value] of Object.entries(v)){
   if(key!=='density')root.setAttribute('data-sd-'+key.replace(/[A-Z]/g,m=>'-'+m.toLowerCase()),String(value));
  }
  root.style.setProperty('--sd-density',String(v.density));
 },[prefs]);
 useEffect(()=>{
  const handle=(e:StorageEvent)=>{if(e.key!==PREFERENCES_KEY&&e.key!==null)return;try{setPrefs(readPreferences(window.localStorage));}catch{/* isolated environment */}};
  window.addEventListener('storage',handle);return ()=>window.removeEventListener('storage',handle);
 },[]);
 function apply(draft:Preferences){
  const next=normalizePreferences(draft);
  setPrefs(next);
  try{return savePreferences(window.localStorage,next);}catch{return false;}
 }
 return {prefs,apply};
}
