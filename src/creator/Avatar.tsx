import { memo, useId } from 'react';
import { IdentityArt } from './IdentityArt';
import { WardrobeArt, trouserOutfits } from './WardrobeArt';
import type { Appearance } from './model';

export const bodyNames=['Esbelta','Curvilínea','Atlética','Delicada','Alongada','Robusta','Ampulheta','Retangular','Pera','Triângulo invertido'] as const;
export const poseNames=['Mão na cintura','Braços cruzados','Mão junto ao rosto','Elegante','Descontraída','Confiante','Tímida','Sentada','Perna dobrada','Aristocrática'] as const;
type Point=readonly [number,number];
type Pose={elbow:readonly [Point,Point];wrist:readonly [Point,Point];knee:readonly [Point,Point];ankle:readonly [Point,Point];lean?:number;head?:number;y?:number};
const poses:readonly Pose[]=[
 {elbow:[[129,269],[279,252]],wrist:[[144,348],[232,290]],knee:[[168,461],[222,465]],ankle:[[157,587],[235,588]],lean:-3,head:4},
 {elbow:[[139,257],[258,256]],wrist:[[222,248],[185,250]],knee:[[175,466],[224,461]],ankle:[[174,586],[229,585]],head:-5},
 {elbow:[[115,248],[252,275]],wrist:[[156,167],[252,343]],knee:[[183,455],[227,463]],ankle:[[196,587],[247,584]],lean:5,head:8},
 {elbow:[[135,264],[271,248]],wrist:[[130,341],[311,215]],knee:[[194,457],[224,463]],ankle:[[220,586],[237,584]],lean:-5,head:-7},
 {elbow:[[141,264],[259,270]],wrist:[[152,332],[273,335]],knee:[[161,460],[220,459]],ankle:[[142,583],[227,588]],lean:6},
 {elbow:[[107,250],[293,251]],wrist:[[171,279],[228,280]],knee:[[155,457],[240,456]],ankle:[[143,585],[256,585]],head:-2},
 {elbow:[[150,274],[250,275]],wrist:[[185,343],[210,347]],knee:[[177,459],[214,459]],ankle:[[185,585],[207,587]],lean:-3,head:9},
 {elbow:[[133,270],[275,253]],wrist:[[169,326],[306,212]],knee:[[153,403],[248,406]],ankle:[[164,522],[235,509]],y:63,head:5},
 {elbow:[[131,254],[261,263]],wrist:[[128,317],[273,328]],knee:[[167,460],[256,421]],ankle:[[162,588],[231,529]],head:-6},
 {elbow:[[120,268],[271,245]],wrist:[[85,228],[258,166]],knee:[[179,461],[219,459]],ankle:[[176,587],[229,586]],lean:3,head:-7},
];
const bodies=[
 [.86,.95,1.01,.93],[1,1,1,1],[1.15,.95,1.02,1.16],[.83,.9,.93,.83],
 [.91,.97,1.07,.92],[1.18,1.22,.94,1.2],[1.1,1.06,1,1.07],[1,.86,1,1],
 [.94,1.17,.98,1.08],[1.18,.86,1.04,1.1],
] as const;
const trousers=new Set<number>(trouserOutfits);
function mix(a:string,b:string,amount:number){
 return '#'+[1,3,5].map(i=>Math.round(parseInt(a.slice(i,i+2),16)*(1-amount)+parseInt(b.slice(i,i+2),16)*amount).toString(16).padStart(2,'0')).join('');
}
function angle(a:Point,b:Point){return Math.atan2(-(b[0]-a[0]),b[1]-a[1])*180/Math.PI;}
function thickness(a:Point,b:Point,w:number){
 const dx=b[0]-a[0],dy=b[1]-a[1],len=Math.hypot(dx,dy)||1;
 return [dy/len*w,-dx/len*w] as const;
}
function limb(a:Point,b:Point,c:Point,width:number,end:number,startShape=.97,middleShape=.74){
 const first=thickness(a,b,width),middle=thickness(a,c,width*middleShape),last=thickness(b,c,end);
 const coord=(p:Point,n:Point,k:number)=>[p[0]+n[0]*k,p[1]+n[1]*k].join(' ');
 return `M${coord(a,first,startShape)} Q${coord(b,first,1)} ${coord(b,middle,1)} Q${coord(c,last,1)} ${coord(c,last,1)}
 Q${c.join(' ')} ${coord(c,last,-1)} Q${coord(b,last,-1)} ${coord(b,middle,-1)} Q${coord(a,first,-1)} ${coord(a,first,-startShape)} Q${a.join(' ')} ${coord(a,first,startShape)}Z`;
}
export const Avatar=memo(function Avatar({a,view='full',className}:{a:Appearance;view?:'full'|'portrait'|'body';className?:string}){
 const uid=useId().replaceAll(':',''),id=(s:string)=>uid+s;
 const pose=poses[a.pose]??poses[0]!,body=bodies[a.body]??bodies[1];
 const offset=pose.y??0,x=(n:number,s:number)=>200+(n-200)*s;
 const upper=body[0],lower=body[1],length=body[2],width=body[3];
 const lean=pose.lean??0,head=pose.head??0;
 const headShift=[(body[2]-1)*-6,(1-length)*165] as const;
 const accessory=a.accessories;
 const identity={hair:a.hair,eyes:a.eyes,nose:a.nose,mouth:a.mouth,horns:a.horns,skin:a.skin,hairColor:a.hairColor,eyeColor:a.eyeColor,hornColor:a.hornColor,pupils:a.pupils};
 const attire={outfit:a.outfit,tail:a.tail,colors:{main:a.main,trim:a.trim,tail:a.tailColor},accessories:accessory,seated:offset>0};
 const skinShade=`url(#${id('skin')})`,skinDeep=mix(a.skin,'#331126',.53),skinLine=mix(a.skin,'#1e0b17',.71);
 const bare=trousers.has(a.outfit)?`url(#${id('stocking')})`:skinShade;
 const shoulder:readonly [Point,Point]=[[x(154,upper),200],[x(246,upper),200]];
 const hip:readonly [Point,Point]=[[x(174,lower),321],[x(226,lower),321]];
 const torso='M183 156 Q186 174 179 185 C165 187 154 190 151 203 C148 219 154 240 162 251 Q177 271 168 285 C152 314 151 323 158 339 Q199 360 242 339 C250 320 244 305 232 285 Q224 269 239 250 C249 234 253 214 247 200 Q241 189 220 185 Q214 177 217 155Z';
 return <svg className={className} viewBox={view==='portrait'?'112 23 176 177':view==='body'?'73 42 254 590':'0 0 400 650'}
   role="img" aria-label={view==='portrait'?'Retrato da personagem':'Prévia da personagem'} preserveAspectRatio="xMidYMid meet">
  <defs>
   <linearGradient id={id('skin')} x1="0" x2="100%" y1="0" y2="76%"><stop stopColor={mix(a.skin,'#fff7e9',.27)}/><stop offset=".38" stopColor={a.skin}/><stop offset=".75" stopColor={mix(a.skin,'#60253c',.24)}/><stop offset="1" stopColor={skinDeep}/></linearGradient>
   <linearGradient id={id('stocking')} x1="0" x2="100%" y1="0" y2="65%"><stop stopColor={mix(a.main,'#fff1d8',.2)}/><stop offset=".53" stopColor={mix(a.main,'#1a0b19',.29)}/><stop offset="1" stopColor={mix(a.main,'#09030b',.57)}/></linearGradient>
   <radialGradient id={id('shadow')}><stop stopColor="#180109" stopOpacity=".85"/><stop offset="1" stopColor="#180109" stopOpacity="0"/></radialGradient>
   <linearGradient id={id('stool')} x2="0" y2="100%"><stop stopColor="#773343"/><stop offset=".52" stopColor="#4a0e28"/><stop offset="1" stopColor="#260612"/></linearGradient>
  </defs>
  <g transform={view==='portrait'?'':`translate(0 ${offset}) translate(200 327) rotate(${lean}) translate(-200 -327)`}>
   {view==='full'&&<ellipse cx="203" cy={offset?543:612} rx="150" ry="13" fill={`url(#${id('shadow')})`}/>}
   {offset>0&&view!=='portrait'&&<g stroke="#c79353" strokeWidth="1.5"><path d="M150 342 138 539h10l21-197m87 0 15 197h9l-5-197" fill="#3c1922"/><ellipse cx="205" cy="337" rx="78" ry="20" fill={`url(#${id('stool')})`}/></g>}
   {view!=='portrait'&&<g data-layer="tail"><WardrobeArt part="tail" {...attire}/></g>}
   <g data-layer="hair-back" transform={`translate(${headShift.join(' ')}) rotate(${view==='portrait'?0:head} 200 160)`}><IdentityArt part="back" {...identity}/></g>
   <g data-layer="legs" stroke={skinLine} strokeWidth="1.8" strokeLinejoin="round">
   {view!=='portrait'&&hip.map((joint,i)=>{
    const k=pose.knee[i]!,f=pose.ankle[i]!;
    const knee:Point=[x(k[0],lower*.3+.7),321+(k[1]-321)*length];
    const foot:Point=[x(f[0],lower*.25+.75),321+(f[1]-321)*length];
    return <g key={i}>
      <path d={limb(joint,knee,foot,22*width,7*width,.93,.65)} fill={bare}/>
      <path d={`M${joint[0]-7} ${joint[1]+18}Q${knee[0]-13} ${knee[1]-30} ${knee[0]-8} ${knee[1]+15}`} stroke={trousers.has(a.outfit)?a.trim:a.skin} strokeOpacity=".44" strokeWidth="2.2" fill="none"/>
    </g>;
   })}
   </g>
   <g transform={`translate(200 0) scale(${upper} 1) translate(-200 0)`}>
    <path data-layer="body" d={torso} fill={skinShade} stroke={skinLine} strokeWidth="1.8"/>
    <path d="M169 200q18 0 27 11m34-11q-17 0-26 11" fill="none" stroke={skinDeep} strokeOpacity=".7" strokeWidth="1.35"/>
   </g>
   {view!=='portrait'&&<g data-layer="outfit-skirt" transform={`translate(200 317) scale(${lower} ${offset>0?.89:length}) translate(-200 -317)`}><WardrobeArt part="skirt" {...attire}/></g>}
   <g data-layer="outfit-bodice" transform={`translate(200 0) scale(${upper} 1) translate(-200 0)`}>
    <WardrobeArt part="torso" {...attire}/><WardrobeArt part="torsoAccessories" {...attire}/>
   </g>
   {view!=='portrait'&&pose.ankle.map((foot,i)=>{
     const f:Point=[x(foot[0],lower*.25+.75),321+(foot[1]-321)*length];
     return <g key={i} transform={`translate(${f.join(' ')}) scale(${i===0?-width:width} ${width})`}><WardrobeArt part="leg" side={i===0?'left':'right'} {...attire}/></g>;
   })}
   {view!=='portrait'&&shoulder.map((joint,i)=>{
    const e=pose.elbow[i]!,w=pose.wrist[i]!,elbow:Point=[x(e[0],upper*.3+.7),e[1]],wrist:Point=[x(w[0],upper*.2+.8),w[1]],last=angle(elbow,wrist);
    return <g key={i} data-layer={i===0?'arm-left':'arm-right'}>
     <path d={limb(joint,elbow,wrist,11.7*width,4.5*width)} fill={skinShade} stroke={skinLine} strokeWidth="1.45"/>
     <g transform={`translate(${joint.join(' ')}) rotate(${angle(joint,elbow)}) scale(${width} ${Math.hypot(elbow[0]-joint[0],elbow[1]-joint[1])/63})`}><WardrobeArt part="sleeve" side={i===0?'left':'right'} {...attire}/></g>
     <g transform={`translate(${wrist.join(' ')}) rotate(${last}) scale(${i===0?-1:1} 1)`}>
      <path d="M-4-4Q2-6 4-2L7 8Q8 12 11 16Q12 19 10 19L6 15 8 22Q8 24 6 23L2 18 3 24Q2 26 0 24L-3 17 -6 13 -8 9Q-8 6-6 7l3 3q1-3-1-7Z" fill={skinShade} stroke={skinLine} strokeWidth="1.1"/>

     </g>
    </g>;
   })}
   <g transform={`translate(${headShift.join(' ')}) rotate(${view==='portrait'?0:head} 200 160)`}>
    <g data-layer="face"><IdentityArt part="face" {...identity}/></g>
    <g data-layer="hair-front"><IdentityArt part="front" {...identity}/></g>
    <g data-layer="horns"><IdentityArt part="horns" {...identity}/></g>
    <g data-layer="head-accessories"><WardrobeArt part="faceAccessories" {...attire}/></g>
   </g>
  </g>
 </svg>;
});
