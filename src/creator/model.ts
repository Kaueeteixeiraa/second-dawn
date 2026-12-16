export const OPTION_LIMITS = {body:10,pose:10,hair:10,eyes:10,nose:10,mouth:10,horns:11,tail:11,outfit:10,pupils:4} as const;
export const COLOR_DEFAULTS = {skin:'#f6c3b8',hairColor:'#ffc6d4',eyeColor:'#ffc052',hornColor:'#98223e',tailColor:'#a81e38',main:'#641129',trim:'#eac078'} as const;
export const APPEARANCE_VERSION=1;
export const ACCESSORY_COUNT=10;
export const COLOR_PALETTE=['#fee1bd','#ffba77','#df885f','#fca6b8','#d22442','#740722','#bd4383','#773b9d','#44516c','#241828','#e9edf3','#9fc7cc'];
export type OptionKey=keyof typeof OPTION_LIMITS;
export type ColorKey=keyof typeof COLOR_DEFAULTS;
export type Appearance=Record<OptionKey,number>&Record<ColorKey,string>&{accessories:Record<number,string>};
type Atom=string|number|boolean|null;
export const colorPattern=/^#[0-9a-f]{6}$/i;
const options=Object.keys(OPTION_LIMITS) as OptionKey[];
const colors=Object.keys(COLOR_DEFAULTS) as ColorKey[];
const accessoryIds=Array.from({length:ACCESSORY_COUNT},(_,index)=>index);
export const defaultAppearance=():Appearance=>({
 body:1,pose:2,hair:0,eyes:3,nose:0,mouth:1,horns:2,tail:2,outfit:6,pupils:0,...COLOR_DEFAULTS,accessories:{2:'#e9bb73'},
});
export const normalizeName=(name:string)=>name.normalize('NFC').trim().replace(/ +/g,' ');
export const nameCount=(name:string)=>[...normalizeName(name)].length;
export function validName(name:string,draft=false){
 const normalized=normalizeName(name),count=nameCount(normalized);
 if(draft)return count<=20&&/^[\p{L} ’'-]*$/u.test(normalized);
 return count>=2&&count<=20&&/^\p{L}[\p{L} ’'-]*\p{L}$/u.test(normalized);
}
export function encodeAppearance(value:Appearance):Record<string,Atom>{
 return {version:APPEARANCE_VERSION,...Object.fromEntries(options.map(k=>[k,value[k]])),
   ...Object.fromEntries(colors.map(k=>[k,value[k].toLowerCase()])),
   ...Object.fromEntries(accessoryIds.map(id=>['a'+id,value.accessories[id]?.toLowerCase()??null]))};
}
export function decodeAppearance(row:Readonly<Record<string,unknown>>):Appearance|null{
 if(row.version!==APPEARANCE_VERSION)return null;
 const out=defaultAppearance();
 for(const key of options){
   const n=row[key];if(typeof n!=='number'||!Number.isInteger(n)||n<0||n>=OPTION_LIMITS[key])return null;
   out[key]=n;
 }
 for(const key of colors){
   const hex=row[key];if(typeof hex!=='string'||!colorPattern.test(hex))return null;
   out[key]=hex.toLowerCase();
 }
 out.accessories={};
 for(const id of accessoryIds){
   const hex=row['a'+id];if(hex===null)continue;
   if(typeof hex!=='string'||!colorPattern.test(hex))return null;
   out.accessories[id]=hex.toLowerCase();
 }
 return out;
}
export function toggleAccessory(a:Appearance,id:number,groups:readonly string[]):Appearance{
 const next={...a.accessories};
 if(next[id])delete next[id];
 else{
   for(const current of Object.keys(next).map(Number))if(groups[current]===groups[id])delete next[current];
   next[id]='#e5b46f';
 }
 return {...a,accessories:next};
}
export function randomAppearance(groups:readonly string[],roll=Math.random):Appearance{
 const a=defaultAppearance(),used=new Set<string>();
 const choose=(max:number)=>Math.min(max-1,Math.floor(roll()*max));
 const randomColor=()=>roll()<.72?COLOR_PALETTE[choose(COLOR_PALETTE.length)]!:'#'+choose(0x1000000).toString(16).padStart(6,'0');
 for(const key of options)a[key]=choose(OPTION_LIMITS[key]);
 for(const key of colors)a[key]=key==='skin'&&roll()<.65?['#f6c3b8','#ddb38f','#965941','#e8dae7','#cda2bd','#baaaa9'][choose(6)]!:randomColor();
 a.accessories={};
 for(const id of accessoryIds){
   const group=groups[id];
   if(group&&!used.has(group)&&roll()<.34){used.add(group);a.accessories[id]=randomColor();}
 }
 return a;
}
