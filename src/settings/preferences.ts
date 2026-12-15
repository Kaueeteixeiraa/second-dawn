export const PREFERENCES_KEY='second-dawn:preferences:v1';
export const DEFAULT_PREFERENCES={
 display:'window' as 'window'|'fullscreen',
 resolution:'1920' as '1280'|'1366'|'1600'|'1920',
 quality:'high' as 'low'|'medium'|'high',
 particles:true, clouds:true, glow:true, lightMode:false,
 fps:'60' as '30'|'60'|'auto',
 reduceMotion:false, batterySaver:false,
 master:100, music:80, effects:90, voices:100,
 textSpeed:2, skipRead:true, confirmChoices:true,
 dialogueColor:'wine' as 'wine'|'purple'|'blue'|'green'|'gold',
 highContrast:false, largeText:false, noEffects:false,
};
export type Preferences=typeof DEFAULT_PREFERENCES;
export type AudioChannel='music'|'effects'|'voices';
const switches=['particles','clouds','glow','lightMode','reduceMotion','batterySaver','skipRead','confirmChoices','highContrast','largeText','noEffects'] as const;
const channels=['master','music','effects','voices'] as const;
const choice=<T extends string>(value:unknown, options:readonly T[], fallback:T):T =>
  typeof value==='string'&&options.includes(value as T)?value as T:fallback;
const whole=(value:unknown, fallback:number,limit:number)=>typeof value==='number'&&Number.isFinite(value)
  ? Math.round(Math.min(limit,Math.max(0,value))):fallback;
export function normalizePreferences(input:unknown):Preferences{
 const src=input&&typeof input==='object' ? input as Record<string,unknown>:{};
 const p={...DEFAULT_PREFERENCES};
 p.display=choice(src.display,['window','fullscreen'],p.display);
 p.resolution=choice(src.resolution,['1280','1366','1600','1920'],p.resolution);
 p.quality=choice(src.quality,['low','medium','high'],p.quality);
 p.fps=choice(src.fps,['30','60','auto'],p.fps);
 p.dialogueColor=choice(src.dialogueColor,['wine','purple','blue','green','gold'],p.dialogueColor);
 for(const name of switches){const val=src[name];if(typeof val==='boolean')p[name]=val;}
 for(const name of channels)p[name]=whole(src[name],p[name],100);
 p.textSpeed=whole(src.textSpeed,p.textSpeed,4);
 return p;
}
type StorageLike=Pick<Storage,'getItem'|'setItem'>;
export function readPreferences(storage:StorageLike):Preferences{
 try{return normalizePreferences(JSON.parse(storage.getItem(PREFERENCES_KEY)||'null'));}catch{return normalizePreferences(null);}
}
export function savePreferences(storage:StorageLike,p:Preferences):boolean{
 try{storage.setItem(PREFERENCES_KEY,JSON.stringify(normalizePreferences(p)));return true;}catch{return false;}
}
export function getMixGain(p:Preferences,channel:AudioChannel):number{
 return p.master*p[channel]/10_000;
}
export function getDialoguePreferences(p:Preferences){
 return {speed:p.textSpeed,skipRead:p.skipRead,confirmChoices:p.confirmChoices,color:p.dialogueColor,largeText:p.largeText};
}
export function getVisualPreferences(p:Preferences){
 const minimal=p.noEffects;
 const light=p.lightMode||p.batterySaver||p.quality==='low';
 const reduced=p.reduceMotion||minimal||p.batterySaver;
 return {
   quality:p.quality, light, minimal, reduced,
   clouds:p.clouds&&!reduced,
   glow:p.glow&&!minimal&&!light,
   particles:p.particles&&!minimal&&!light&&!reduced&&p.fps!=='30',
   density:({'1280':.87,'1366':.91,'1600':.96,'1920':1})[p.resolution],
   fps:p.fps, contrast:p.highContrast, largeText:p.largeText,
 };
}
