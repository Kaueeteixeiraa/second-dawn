import {useId} from 'react';

export const outfitNames = ['Alfaiataria lunar','Brocado de cobre','Rosa de veludo','Caçadora de Vesper','Prisma de gelo','Acólita dos astros','Gala do Eclipse','Pijama da Bea','Corsária do Néon','Noiva do Crepúsculo'] as const;
export const trouserOutfits = [0,3,7,8] as const;
export const tailNames = ['Sem cauda','Espada','Coração','Serpente','Plumas','Tridente','Escorpião','Espinho','Crescente','Fagulha','Flor'] as const;
export const accessoryNames = ['Gotas antigas','Óculos redondos','Gargantilha lunar','Tiara estrelada','Cinto dracônico','Broche de rosa','Piercings de prata','Máscara de baile','Faixa da corte','Camafeu oval'] as const;
export const accessoryGroups = ['orelhas','rosto','pescoço','cabeça','cintura','peito','orelhas','rosto','cabeça','pescoço'] as const;

type Props = { part:'tail'|'torso'|'skirt'|'sleeve'|'leg'|'faceAccessories'|'torsoAccessories'; outfit:number; tail:number; colors:{main:string;trim:string;tail:string}; accessories:Readonly<Record<number,string>>; side?:'left'|'right'; seated?:boolean };
const ink='#261326';
const torsoPaths = [
  'M153 199 Q165 190 182 191 L200 212 218 191 Q238 191 247 200 L239 236 229 274 248 322 Q225 334 200 315 Q174 334 152 322 L171 273 161 235Z',
  'M153 200 Q165 190 183 193 Q200 217 217 193 Q235 191 247 200 L238 231 229 273 244 323 Q200 338 156 323 L171 273 162 233Z',
  'M159 225 Q176 218 190 229 Q200 237 211 229 Q226 219 241 225 L235 249 226 278 239 314 Q200 330 161 314 L174 278 165 249Z',
  'M153 199 L181 190 Q201 208 218 190 L247 200 237 233 229 274 245 322 Q200 330 155 322 L171 274 162 233Z',
  'M153 199 L170 194 181 207 200 220 219 207 230 194 247 199 238 235 229 275 248 319 224 332 200 314 176 332 152 319 171 275 162 235Z',
  'M151 198 Q173 186 186 193 L200 208 214 193 Q230 188 249 198 L239 238 229 276 247 319 Q200 339 153 319 L171 276 161 238Z',
  'M160 219 Q181 219 191 230 Q201 239 210 230 Q221 218 240 219 L235 252 227 276 240 317 Q199 331 160 317 L173 276 165 252Z',
  'M151 199 Q162 187 181 189 Q198 204 219 189 Q240 186 249 199 L240 238 233 272 248 325 Q200 334 152 325 L167 272 160 238Z',
  'M155 198 L174 192 191 207 212 196 225 190 246 198 236 231 228 271 246 314 230 329 204 320 177 333 154 317 173 275 162 232Z',
  'M153 203 Q169 196 185 205 L200 224 215 205 Q231 196 247 203 L237 231 227 273 243 318 Q200 330 157 318 L173 273 163 231Z'
];
const skirts = [
  'M168 281 Q200 297 231 281 L247 320 265 397 L225 386 200 363 174 386 135 397 152 320Z',
  'M169 278 Q200 289 231 278 Q243 329 259 364 L243 383 200 368 157 383 141 364 Q157 329 169 278Z',
  'M171 281 Q200 297 229 281 Q248 334 276 385 Q256 409 235 400 Q199 421 164 400 Q146 409 124 385 Q155 329 171 281Z',
  '',
  'M170 280 Q200 295 230 280 L249 321 278 407 245 427 218 401 200 435 182 401 154 427 122 407 151 321Z',
  'M170 279 Q200 292 230 279 Q243 312 249 344 Q258 408 292 481 Q246 499 200 484 Q154 498 108 481 Q143 407 151 344 Q157 312 170 279Z',
  'M169 282 Q200 295 231 282 Q236 332 258 380 L305 508 Q263 532 235 519 Q192 539 156 520 Q126 528 94 508 L143 377 Q162 333 169 282Z',
  '',
  'M170 279 Q196 287 230 280 L249 319 266 358 Q238 358 201 396 L169 378 144 351 151 318Z',
  'M169 282 Q200 298 231 282 Q246 331 254 361 L282 435 315 531 Q255 560 200 544 Q149 557 85 531 L118 435 146 361 Q154 330 169 282Z'
];
const skirtsSeated=['M168 281 Q200 296 231 281 L247 320 270 370 Q232 394 200 364 Q165 395 129 370 L152 320Z','M169 278 Q200 288 231 278 L248 320 270 362 Q231 389 200 369 Q169 389 130 362 L152 320Z', 'M171 281 Q200 297 229 281 L251 329 Q271 347 284 370 Q253 401 200 387 Q148 401 116 370 Q129 344 149 329Z', '', 'M170 280 Q200 295 230 280 L250 320 282 378 246 390 220 379 200 403 181 379 152 390 118 378 151 320Z', 'M170 279 Q200 292 230 279 L249 328 266 385 294 427 Q245 447 200 434 Q155 447 106 427 L134 385 151 328Z', 'M170 282 Q200 295 230 282 L250 331 Q268 387 309 441 Q252 475 200 451 Q147 475 91 441 Q132 387 150 331Z', '', 'M170 279 Q200 295 230 279 L250 320 274 353 215 398 178 370 126 351 151 320Z', 'M170 282 Q200 294 230 282 L250 326 Q268 392 319 464 Q267 489 200 478 Q131 489 81 464 Q132 392 150 326Z'];
const sleeves = ['M-13 0 Q0-7 13 0 L12 29 9 56 H-10 L-12 29Z','M-13 0 Q0-8 13 0 Q17 13 12 29 L10 56 H-10 L-12 29Z','M-13 0 Q0-10 13 0 Q18 15 11 25 Q0 31-11 25 Q-18 15-13 0Z','M-13 1 Q0-7 13 1 L11 44 10 55 H-10 L-11 44Z','M-14 0 Q0-7 14 0 L12 38 19 54 10 56-10 56-19 54-12 38Z','M-15 0 Q0-10 15 0 L12 25 17 38 22 56 Q0 48-22 56 L-17 38-12 25Z','','M-14 1 Q0-8 14 1 L12 45 13 56 H-13 L-12 45Z','M-14 0 Q0-9 14 0 L15 20 13 30 10 56 H-10 L-13 30-15 20Z','M-12 1 Q0-6 12 1 L9 34 13 56 H-13 L-9 34Z'];
const tailCurves=[
  '', 'M222 315 C247 330 278 410 331 385 Q351 374 350 341','M226 314 Q263 322 277 369 Q299 422 329 381 Q345 359 334 330','M224 314 C267 321 259 400 303 412 C337 419 365 387 351 363 Q339 344 324 356','M225 314 C267 329 278 398 325 385 Q355 375 353 349','M224 313 C264 331 281 434 329 400 Q351 385 348 350','M225 314 C257 335 263 425 322 411 C352 403 369 373 351 353 Q341 340 326 347','M226 315 Q256 327 283 383 Q313 416 346 367','M221 313 C256 333 278 396 330 386 Q362 378 354 337','M224 315 C251 337 268 412 315 403 Q344 387 348 352','M225 315 C255 333 265 411 307 406 Q331 400 345 364'
];
const tips=[
  '', 'M349 349 334 336 350 315 363 339Z', 'M335 340 C309 319 320 309 332 317 C343 303 362 315 335 340Z','M329 354 Q313 345 309 356 L322 368Z','M350 360 Q333 340 340 310 Q354 325 356 341 Q363 318 375 314 Q373 350 352 362Z','M347 360 331 341 327 321 340 333 348 311 355 334 367 324 362 347Z','M329 347 Q313 332 302 349 Q308 341 320 359Z','M342 374 339 354 363 342 362 366Z','M354 346 Q335 322 354 299 Q348 322 376 322 Q368 337 354 346Z','M344 360 Q330 342 350 316 Q354 334 367 321 Q371 342 344 360Z','M345 364 C329 369 324 354 336 349 C325 338 338 324 345 337 C357 326 367 339 355 347 C369 359 357 370 345 364Z'
];

export function WardrobeArt({part,outfit,tail,colors,accessories,seated}:Props){
  const uid=useId().replace(/[^A-Za-z0-9_-]/g,'');
  const n=Number.isInteger(outfit)&&outfit>=0&&outfit<outfitNames.length?outfit:0;
  const bodyFill='url(#wardrobe-'+uid+')';
  const trim=colors.trim;
  const defs=<defs><linearGradient id={'wardrobe-'+uid} x1="0" x2="1" y1=".2" y2=".7" gradientUnits="objectBoundingBox"><stop stopColor={colors.main}/><stop offset=".43" stopColor={colors.main}/><stop offset="1" stopColor={ink}/></linearGradient></defs>;
  const line=(d:string,w=1.2)=> <path d={d} fill="none" stroke={trim} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round"/>;
  const diamond=(cx:number,cy:number,r:number,c=trim)=><path d={`M${cx} ${cy-r} ${cx+r*.7} ${cy} ${cx} ${cy+r} ${cx-r*.7} ${cy}Z`} fill={c} stroke={ink} strokeWidth=".7"/>;
  if(part==='tail'){
    if(!tailCurves[tail])return null;
    const t=colors.tail;
    return <g><path d={tailCurves[tail]} fill="none" stroke={ink} strokeWidth={tail===6?13:10} strokeLinecap="round"/><path d={tailCurves[tail]} fill="none" stroke={t} strokeWidth={tail===6?9:6.5} strokeLinecap="round"/><path d={tips[tail]} fill={t} stroke={ink} strokeWidth="1.6" strokeLinejoin="round"/>{tail===6&&<path d="M299 407l14-5m2 9 14-7m1 4 12-10m-1 4 12-11" stroke={ink} strokeWidth="2"/>}{tail===7&&<path d="m281 379-3-14 13 8m8 26 10-13 5 10" fill={t} stroke={ink} strokeWidth="1.5"/>}{tail===10&&<circle cx="345" cy="350" r="5" fill={ink}/>}</g>;
  }
  if(part==='sleeve') return sleeves[n]?<g>{defs}<path d={sleeves[n]} fill={bodyFill} stroke={ink} strokeWidth="2"/><path d={n===2?'M-11 21Q0 28 11 21':n===5?'M-19 50Q0 44 19 50':'M-10 50H10'} fill="none" stroke={trim} strokeWidth={n===7?4:2}/>{[1,4,8].includes(n)&&diamond(0,n===1?12:19,4)}{n===0&&line('M-8 4Q-3 17-6 42')}{n===6&&line('M-10 25H10')}</g>:null;
  if(part==='leg'){
    const footwear=['M-10-30H10L9 0 19 9 17 17H-10L-13 12Z','M-13-29Q-4-24 11-30L10 0 21 10 18 17H-11L-14 11Z','M-9-18L9-20 8 0 19 9 18 16H-12L-13 11Z','M-12-31H12L10 0 19 9 19 17H-13L-15 12Z','M-12-27L0-32 12-25 8 0 20 12 12 18H-12L-13 11Z','M-9-21H9L8 2 20 10 17 15H-11L-13 10Z','M-10-26L11-22 8 0 20 10 18 16H-11L-13 10Z','M-10-9H10L13 3 19 9Q22 16 13 18H-11Q-16 15-13 10Z','M-13-31H11L10 0 21 9 19 17H-13L-15 12Z','M-9-19L10-22 8 1 18 9 17 16H-11L-12 10Z'];
    return <g>{defs}<path d={footwear[n]} fill={bodyFill} stroke={ink} strokeWidth="2" strokeLinejoin="round"/>{line(n===7?'M-11 8Q1 12 17 8':'M-10 12Q4 13 18 10',2)}{[0,1,3,4,8].includes(n)&&line('M-7-21H7M-6-16H6M-6-11H6')}{[2,5,6,9].includes(n)&&diamond(5,-2,4)}</g>;
  }
  if(part==='skirt'){
    if(!skirts[n])return null;
    if(n===6&&!seated){
      return <g>
        {defs}
        <defs><linearGradient id={'silk-'+uid} x2="1" y2="1"><stop stopColor={colors.main}/><stop offset=".64" stopColor={colors.main}/><stop offset="1" stopColor="#160713"/></linearGradient></defs>
        <path d="M169 282Q200 294 231 282Q242 349 259 404Q282 484 323 580Q272 600 238 568L218 435 209 374 187 433 164 555Q121 597 84 576Q126 486 144 392 159 347 169 282Z" fill={ink} stroke={ink} strokeWidth="2.4"/>
        <path d="M167 309Q155 419 84 576Q116 591 152 565 179 460 193 377L200 336Q169 360 167 309Zm65 0q13 107 91 271-29 15-66-3-35-85-49-190l-7-41Z" fill={trim} fillOpacity=".84" stroke={ink} strokeWidth="1.7"/>
        <path d="M174 286Q171 326 193 367Q182 431 162 518Q144 577 97 579 146 472 151 400Q161 337 174 286ZM225 286Q230 339 209 374Q225 525 263 572Q292 580 312 580Q269 496 250 417Q237 359 225 286Z" fill={'url(#silk-'+uid+')'} stroke={ink} strokeWidth="1.9"/>
        {line('M174 299Q163 372 155 443Q144 522 103 573M224 298Q227 359 247 427Q264 503 304 574',2.1)}
        {line('M178 333Q192 355 181 392q-14 16-8 34m47-94q-13 24-1 56 15 18 12 43M110 565q28-12 26-30-11-15 4-28 16-3 13 18m144 42q-27-9-31-29 8-15-5-28-17-3-14 17',1.65)}
        {line('M153 484q17-5 19-22 0-9-9-11m77 0q-9 3-8 12 4 17 21 23 M138 540q-17-4-20 10m148-8q16-6 21 9',1.2)}
        {[358,413,470,524].map((y,i)=><g key={y}>{diamond(170-i*12,y,4)}{diamond(230+i*12,y,4)}</g>)}
        <path d="M165 296Q173 344 200 319q26 28 36-24M162 302q20 57 38 21 20 43 39-22" stroke={trim} strokeWidth="1.5" strokeDasharray="4 2" fill="none"/>
        {diamond(200,319,8)}
      </g>;
    }
    const end=seated?(n===9?465:n===6?447:n===5?430:379):(n===9?533:n===6?513:n===5?482:n===4?407:n===2?384:365);
    return <g>{defs}<path d={(seated?skirtsSeated:skirts)[n]} fill={bodyFill} stroke={ink} strokeWidth="2.1" strokeLinejoin="round"/><path d={`M185 302 Q177 ${(end+303)/2} 159 ${end-7} Q177 ${(end+315)/2} 189 305Z M212 304 Q222 ${(end+320)/2} 243 ${end-12} Q221 ${(end+310)/2} 216 303Z`} fill={ink} opacity=".32"/>{line('M158 315Q200 330 242 315')}{[2,4,5,6,9].includes(n)&&[0,1,2].map((i)=><g key={i}>{diamond(185+15*i,end-21-5*Math.abs(1-i),4)}</g>)}</g>;
  }
  if(part==='torso'){
    return <g>{defs}<path d={torsoPaths[n]} fill={bodyFill} stroke={ink} strokeWidth="2.3" strokeLinejoin="round"/><path d="M162 220Q175 246 177 269L163 302 173 305 184 266 Q173 243 176 221Z M233 219Q223 244 220 269L234 306 242 306 229 265Q236 242 238 219Z" fill={ink} opacity=".28"/>
    {n===0&&<><path d="m181 193-18 10 12 16-5 8 29 29-12-34zM218 193l18 10-12 16 5 8-29 29 12-34Z" fill={trim} stroke={ink} strokeWidth="1.3"/>{line('M200 253V306M170 271l16-5m44 5-16-5')}{[258,270,282,294].map(y=><circle key={y} cx="201" cy={y} r="2.2" fill={trim}/>)}</>}
    {n===1&&<><path d="M178 197q22 25 44 0l-7 38-15 26-15-26Z" fill={trim} stroke={ink} strokeWidth="1.5"/>{line('M166 207h10m-8 11 12 2m54-13h-10m8 11-12 2M173 271q27 21 54 0M167 290q33 15 66 0')}{[237,253,269,285].map((y)=><g key={y}>{diamond(200,y,4)}</g>)}</>}
    {n===2&&<><path d="M160 225Q177 216 190 230Q200 238 211 230 Q224 216 240 225L237 232 Q221 225 211 239 Q201 246 189 239 Q177 225 163 232Z" fill={trim} stroke={ink}/>{line('M180 239L187 272 179 307M220 239L213 272 221 307')}{[249,261,273,285,297].map((y)=><g key={y}>{line(`M195 ${y}l10 7m-10 0 10-7`)}</g>)}</>}
    {n===3&&<><path d="m175 195 8-3 45 99-7 8zM226 195l8 2-45 100-7-7z" fill={trim} stroke={ink}/><path d="M171 277q29 8 58 0l3 10q-32 10-64 0Z" fill={ink} stroke={trim} strokeWidth="1.3"/>{diamond(200,284,7)}</>}
    {n===4&&<><path d="M155 201l15-6 29 28-19 22-14-15ZM245 201l-15-6-29 28 19 22 14-15Z" fill={trim} opacity=".8" stroke={ink}/><path d="m182 248 18-15 18 15-18 25Z" fill={trim} stroke={ink} strokeWidth="1.5"/>{diamond(200,251,11,colors.main)}{line('M180 267l20 14 20-14m-38 14 18 12 18-12')}</>}
    {n===5&&<>{line('M177 195q-10 48 23 78 33-30 23-78M175 275q25 17 50 0m-54 16q29 17 58 0')}{diamond(200,236,11)}<path d="M199 238q-8 2-8 12 0 7 9 10-6-4-4-11 2-6 7-7Z" fill={trim}/>{[183,200,217].map(x=><g key={x}>{diamond(x,302,3)}</g>)}</>}
    {n===6&&<><path d="M161 221q20-4 39 16 21-20 39-16l-1 10q-18-3-38 16-20-19-38-16Z" fill={trim} stroke={ink}/>
      <path d="M168 225q6-14 23-10l9 11 10-11q16-4 23 10l-3 5-30 11-28-12Z" fill={colors.main} stroke={trim} strokeWidth="1.3"/>
      <path d="M171 264 182 277 172 305Q184 307 200 294Q217 308 229 305L218 277 231 264 229 256 218 268 200 277 182 268 171 256Z" fill={ink} stroke={trim} strokeWidth="1.55"/>
      {line('M184 236q5 18-4 34m36-34q-5 18 4 34M184 290l16 16 16-16M176 244q6-3 7 8m41-8q-6-3-7 8',1.45)}
      {diamond(200,251,6)}{diamond(200,284,7)}
    </>}
    {n===7&&<><path d="M154 199q15-18 33-4l13 18 13-18q19-14 33 4-13 19-26 23l-20-8-20 8q-14-6-26-23Z" fill={trim} opacity=".82" stroke={ink}/>{line('M200 216V319M170 286q10 4 16 17m44-17q-10 4-16 17',2)}<rect x="198" y="221" width="4" height="11" rx="1" fill={trim}/></>}
    {n===8&&<><path d="m166 202 8-8 17 16 23-13 13-6 12 9-15 20-29 31-4-24Z" fill={trim} opacity=".85" stroke={ink}/>{line('M194 242l23 57m-47-66 13 12m44-15-10 12M167 295q29-8 66-10',2)}{diamond(221,287,6)}</>}
    {n===9&&<><path d="M154 202q15-11 31 4l15 18 15-18q16-15 31-4l-6 13q-15-2-22 6l-18 16-18-16q-7-9-22-6Z" fill={trim} stroke={ink}/>{line('M179 220q10 42 3 83m39-83q-10 42-3 83M170 278q30 11 60 0')}{[250,261,272,283,294].map(y=><g key={y}>{diamond(200,y,3)}</g>)}</>}
    </g>;
  }
  const items=Object.entries(accessories).flatMap(([key,c])=>{
    const k=Number(key);
    const face=[0,1,3,6,7,8,11].includes(k);
    if(k<0 || k>=accessoryNames.length || (part==='faceAccessories')!==face || !c)return [];
    const shapes=[
      <g><path d="M153 135v14m94-14v14" stroke={c} strokeWidth="1.6"/>{diamond(153,152,6,c)}{diamond(247,152,6,c)}</g>,
      <g fill={c} fillOpacity=".11" stroke={c} strokeWidth="1.6"><circle cx="179" cy="124" r="15"/><circle cx="221" cy="124" r="15"/><path d="M194 122q6-5 12 0m-44 1-10-7m86 7 10-7" fill="none"/></g>,
      <g><path d="M184 176q16 8 32 0v6q-16 8-32 0Z" fill={c} stroke={ink}/>{diamond(200,187,5,c)}</g>,
      <g><path d="M172 89l-4-13 16 6 16-22 16 22 16-6-4 13q-28-9-56 0Z" fill={c} stroke={ink} strokeWidth="1.2"/>{diamond(200,80,4,'#fff3dd')}</g>,
      <g><path d="M171 277q29 7 58 0l2 7q-31 9-62 0Z" fill={c} stroke={ink}/>{diamond(200,282,6,c)}</g>,
      <g transform="translate(220 211)"><path d="M-6 3Q-13 0-7-6Q-3-10 0-5 5-10 9-6 13-1 6 3 7 8 0 7-5 8-6 3Z" fill={c} stroke={ink}/><path d="M0-3q5 1 0 4-4 0-2-4" stroke={ink} fill="none"/></g>,
      <g fill="none" stroke={c} strokeWidth="2"><path d="M146 130q-6 3 0 9m6-7q-7 3-1 10m103-12q6 3 0 9m-6-7q7 3 1 10"/></g>,
      <path d="M159 112q21 6 41 4 20 2 41-4l-4 14q-7 15-21 10l-16-8-16 8q-14 5-21-10Zm8 10q8 10 23 5-13-13-23-5Zm66 0q-8 10-23 5 13-13 23-5Z" fillRule="evenodd" fill={c} stroke={ink}/>,
      <g><path d="M160 93q35-22 77-10l-1 6q-42-11-75 11Z" fill={c} stroke={ink}/><path d="M229 83q22-8 20 4 3 9-19-2m0 0q10 6 9 17l-6-4-6 3Z" fill={c} stroke={ink}/></g>,
      <g><path d="M185 179q0 15 15 23 15-8 15-23" fill="none" stroke={c} strokeWidth="2"/><ellipse cx="200" cy="205" rx="6" ry="8" fill={c} stroke={ink}/><ellipse cx="200" cy="204" rx="3" ry="5" fill="#f4d5bf"/></g>,
      <g><path d="m220 205 8 0-2 13-4 0Z" fill={c} stroke={ink}/>{diamond(224,221,6,c)}</g>,
      <g fill={c} fillOpacity=".14" stroke={c} strokeWidth="1.8"><path d="m161 117 10 20q18 2 24-14-16-8-34-6zm78 0-10 20q-18 2-24-14 16-8 34-6zm-44 6q5-5 10 0"/></g>];
    return shapes[k]?[<g key={k}>{shapes[k]}</g>]:[];
  });
  return <g>{items}</g>;
}
