import { useId } from 'react';

export const hairNames = ['Ondas de vinho','Bob de veludo','Trança da noite','Pixie rebelde','Coques de rosa','Franja reta','Rabo alto','Liso imperial','Cachos de teatro','Meia-lua'] as const;
export const eyeNames = ['Amêndoa felina','Sereno','Redondo','Delineado','Lânguido','Afiado','Melancólico','Travesso','Sonhador','Imperial'] as const;
export const noseNames = ['Delicado','Arrebitado','Reto','Romano','Aquolino','Curto','Alongado','Redondo','Angular','Suave'] as const;
export const mouthNames = ['Sorriso de canto','Lábios fechados','Sorriso doce','Presas à mostra','Boca de coração','Meio sorriso','Desdém','Risada','Batom marcado','Sorriso tímido'] as const;
export const hornNames = ['Sem chifres','Obsidiana','Ariete','Marfim','Coroa de espinhos','Lua crescente','Espiras','Veludo','Cristal','Fios antigos','Chamas da Coroa'] as const;
type Props = {
  part:'back'|'front'|'face'|'horns'; hair:number; eyes:number; nose:number; mouth:number; horns:number;
  skin:string; hairColor:string; eyeColor:string; hornColor:string; pupils:number;
};
const ink='#28121e';
const color=(x:string,fallback:string)=>/^#[a-f\d]{6}$/i.test(x)?x:fallback;
const idx=(i:number,n:number)=>Number.isInteger(i)&&i>=0&&i<n?i:0;
const hairBack=[
'M162 82Q171 55 202 54Q239 52 246 84Q247 115 257 148Q280 171 259 202Q254 216 271 238Q276 259 254 277Q242 285 252 309Q233 304 226 284Q208 299 196 280Q178 306 148 309Q160 286 143 269Q122 257 138 233Q145 216 135 203Q123 183 140 164Q151 146 151 110Z',
'M160 85Q169 55 200 55Q227 52 243 80Q253 112 253 154Q250 183 230 197L225 181Q199 198 172 190L165 200Q145 184 147 151Q153 115 160 85Z',
'M156 103Q149 70 180 59Q216 51 235 75Q252 99 246 144Q244 174 217 184L193 179Q183 167 160 178Q152 216 139 229Q149 254 130 281Q135 311 111 322Q119 296 104 278Q116 256 108 238Q122 214 118 191Q145 157 156 103Z',
'M157 103Q143 94 158 66Q183 45 206 54Q223 53 247 68Q235 82 249 94Q245 116 232 133Q202 131 178 145Q150 137 157 103Z',
'M153 111Q143 104 143 84Q121 86 123 61Q126 39 151 41Q167 40 177 58Q204 46 224 60Q238 37 258 43Q281 51 276 68Q273 80 255 84Q258 108 246 121L228 145L170 145Z',
'M160 85Q172 54 197 55Q230 53 244 82Q253 105 253 148L259 243Q242 254 226 241L221 210L181 206L172 244Q151 254 140 242Q150 196 147 153Q145 120 160 85Z',
'M151 105Q144 76 173 62Q204 49 228 64Q249 32 276 49Q293 61 285 87Q274 109 290 136Q301 160 281 188Q265 213 284 232Q270 251 250 234Q259 216 253 207Q236 180 244 163Q216 153 189 175Q157 157 151 105Z',
'M157 87Q166 56 199 56Q233 55 246 83Q250 140 247 175L258 318Q241 338 220 321L207 277L187 276L180 322Q158 335 140 318L152 174Q146 137 157 87Z',
'M171 61Q186 48 199 55Q219 45 226 59Q246 56 250 77Q267 89 253 107Q270 124 258 141Q276 162 260 180Q270 194 252 214Q259 240 233 242Q216 252 207 235Q181 252 163 239Q139 247 137 225Q119 220 132 198Q117 180 132 163Q117 145 138 129Q124 107 145 97Q134 73 156 70Q160 60 171 61Z',
'M159 87Q171 45 213 58Q239 61 242 91Q258 117 253 153Q263 182 250 213Q257 236 234 246Q222 233 229 212Q207 221 190 200Q167 224 142 211Q158 186 148 164Q134 146 150 120Z'
];
const hairFront=[
'M157 135Q145 131 150 106Q148 71 173 59Q191 49 212 56Q243 61 248 93Q247 114 239 133Q241 112 226 96Q212 88 200 75Q191 93 171 99Q156 108 157 135ZM154 129Q140 146 147 168Q160 186 150 203Q173 189 158 170Q151 151 154 129ZM241 126Q260 146 251 163Q239 182 249 198Q228 189 237 172Q245 151 241 126Z',
'M150 137Q149 103 156 79Q174 51 200 56Q235 51 245 83Q249 111 246 142Q244 166 232 178Q236 152 235 123Q232 95 202 79Q192 94 175 103Q161 114 162 145L169 181Q148 166 150 137Z',
'M153 119Q150 87 165 71Q187 48 211 57Q244 62 247 94Q246 116 235 130Q236 105 216 93Q201 88 190 79Q178 102 155 111ZM156 112Q153 143 145 167Q135 187 139 199Q153 200 154 216Q134 225 137 242Q146 254 130 268Q132 291 117 304Q116 281 109 274Q125 250 119 234Q127 216 122 199Q139 169 142 138Z',
'M151 111Q142 93 153 76Q171 57 201 60Q222 54 241 67L248 59Q249 73 243 82L254 83Q247 97 230 102L237 108Q206 104 192 83Q183 95 166 104L160 130Q154 118 151 111Z',
'M153 113Q140 99 152 77Q167 56 198 58Q220 51 242 72Q256 86 248 113L235 137Q240 101 224 94Q209 86 200 77Q193 88 179 97Q162 100 159 123L163 143Z',
'M150 130Q145 91 163 69Q178 53 200 54Q229 53 244 75Q257 96 246 131L236 142L238 112Q221 111 217 110L215 103L213 111L187 112L184 105L182 113L161 112L162 144Z',
'M149 117Q144 90 156 76Q184 48 207 57Q234 58 246 81Q251 100 238 128Q241 107 230 95Q212 80 204 73Q186 99 161 106L157 136Z',
'M152 133Q148 99 158 76Q179 50 199 56Q221 51 243 77Q254 98 247 126L242 178L239 223Q229 219 228 194L234 130Q239 99 201 75Q183 92 172 108Q162 128 172 182L169 223Q155 220 154 185Z',
'M148 118Q137 106 148 93Q142 80 155 74Q154 62 169 61Q180 53 190 61Q199 48 213 58Q231 56 234 69Q249 67 252 83Q265 94 251 104Q252 118 235 133Q235 112 222 105Q206 104 199 88Q187 105 174 102Q157 111 159 134Z',
'M151 123Q145 99 154 76Q173 54 199 55Q241 51 249 85Q250 106 234 121Q243 91 221 86Q209 88 196 92Q182 109 164 109Q162 120 161 133Z'
];
const eyePaths=[
'M0 4Q12 -7 26 2Q17 11 5 8Z','M0 5Q12 -5 26 3Q16 10 4 8Z','M0 5Q4 -4 14 -4Q24 -3 26 5Q21 13 13 13Q4 13 0 5Z','M-2 2Q11 -7 26 2Q20 11 4 8Z','M0 6Q10 0 26 3Q16 10 4 8Z','M-1 2L8 -3Q17 -5 26 3Q16 10 3 8Z','M0 7Q8 -5 26 2Q20 11 8 10Z','M0 3Q11 -6 26 -1Q23 8 13 9Q3 10 0 3Z','M1 5Q7 -6 18 -4Q25 -2 27 4Q22 13 14 12Q4 12 1 5Z','M-1 1Q12 -8 27 1L23 7Q12 12 3 8Z'
];
const noses=[
'M201 121Q199 133 196 137Q200 141 205 138','M202 124L197 134Q196 139 205 136','M201 119L198 136L205 138','M202 119Q197 126 197 130L195 138Q198 142 205 139','M201 119Q196 130 194 138Q194 143 202 138L207 138','M202 128L198 137L204 139','M202 117Q200 130 197 142Q201 144 205 140','M202 123Q202 135 196 137Q195 142 204 141Q207 139 206 138','M202 121L196 135L193 138L199 141L206 137','M202 124Q200 132 197 137Q199 140 204 139'
];
const mouths=[
'M187 151Q200 154 214 147Q207 157 198 159Q192 157 187 151Z','M188 153Q193 151 201 153Q206 152 212 153','M187 150Q200 152 213 149Q207 160 199 159Q193 159 187 150Z','M186 150Q198 155 214 147Q209 160 199 161Q191 159 186 150Z','M188 153Q194 147 200 151Q205 147 212 153Q200 163 188 153Z','M187 154Q198 156 211 150Q205 157 198 158Q191 157 187 154Z','M188 154Q198 150 212 152','M188 150Q201 153 212 149Q210 163 200 164Q191 164 188 150Z','M187 152Q196 147 200 151Q204 147 213 152Q205 160 200 160Q194 159 187 152Z','M191 153Q202 156 209 152Q202 159 197 158Z'
];
const hornPaths=[
'','M165 76Q146 69 150 53Q153 39 142 23Q166 31 171 46Q174 59 179 69Z','M171 76Q144 76 142 55Q142 39 155 40Q166 42 164 54Q161 47 155 49Q149 54 156 62Q164 67 178 68Z','M165 75Q147 69 148 54Q153 41 163 31Q170 23 165 15Q182 25 174 44Q171 54 180 68Z','M165 77L150 66L143 45L155 53L154 32L165 49L174 32L174 54L180 69Z','M169 76Q146 75 145 57Q146 43 158 31Q150 52 161 61Q172 66 180 67Z','M168 77Q151 70 155 58Q158 49 150 44Q142 39 145 29Q153 42 162 40Q173 45 167 57Q165 64 178 69Z','M163 75Q150 69 150 58Q151 45 143 38Q162 36 170 50Q168 62 179 68Z','M165 76L151 64L146 50L157 23L169 42L173 58L179 68Z','M165 76Q150 66 154 54Q161 43 152 29Q170 34 171 46Q168 60 179 69Z',
'M166 77Q148 69 146 60Q149 50 137 38Q148 40 151 45Q153 40 148 24Q164 31 167 42Q174 31 172 24Q182 39 173 54Q167 65 180 70Z'
];

const lockDetails = [
  'M156 157Q148 182 168 204Q177 228 154 259M241 148Q256 173 239 197Q233 221 253 246Q263 265 239 286',
  'M157 117Q152 149 161 179M242 114Q250 148 237 180',
  'M132 190L151 204L127 216L142 229L121 244L140 256L118 272L128 285',
  'M159 86Q179 67 196 72M194 64Q215 63 239 76',
  'M130 61Q138 46 151 49Q165 53 158 62Q150 67 144 60M270 63Q258 45 248 50Q237 57 248 63Q257 68 259 59',
  'M151 143L148 229M247 143L252 228',
  'M260 56Q281 53 276 79Q264 115 282 145Q289 168 270 184Q256 208 267 222',
  'M156 147Q161 220 149 312M243 145Q237 222 251 313',
  'M141 165Q159 178 137 192Q156 200 145 214Q150 230 166 230M250 158Q232 172 250 184Q239 206 249 217',
  'M150 151Q164 173 156 197M250 157Q235 174 241 203Q249 223 234 234',
];

export function IdentityArt(p:Props) {
  const unique = useId().replace(/[^a-zA-Z0-9_-]/g,'');
  const id=(s:string)=>'identity-'+unique+'-'+s;
  const paint=(s:string)=>'url(#'+id(s)+')';
  const h=idx(p.hair,10),e=idx(p.eyes,10),n=idx(p.nose,10),m=idx(p.mouth,10),j=idx(p.horns,hornPaths.length);
  const skin=color(p.skin,'#f8c1bd'),hair=color(p.hairColor,'#70273d'),iris=color(p.eyeColor,'#edac57'),horn=color(p.hornColor,'#834354');
  const nose=noses[n],mouth=mouths[m],line=eyePaths[e]??eyePaths[0]!;
  const strand = 'M161 95Q174 74 190 67M207 62Q232 68 241 87M165 90Q173 78 183 75M222 71Q235 77 239 86';
  if(p.part==='back'||p.part==='front') return <g strokeLinejoin="round" strokeLinecap="round">
    <defs>
      <linearGradient id={id('hair')} x1="0%" y1="10%" x2="82%" y2="83%">
        <stop stopColor={hair}/><stop offset=".30" stopColor={hair}/><stop offset=".75" stopColor={hair}/><stop offset="1" stopColor="#24121d"/>
      </linearGradient>
      <linearGradient id={id('light')} x1="0%" y1="10%" x2="100%" y2="76%">
        <stop stopColor="#fff2e0" stopOpacity=".50"/><stop offset=".55" stopColor="#f2c1c4" stopOpacity=".23"/><stop offset="1" stopColor="#f8b9bd" stopOpacity=".06"/>
      </linearGradient>
      <clipPath id={id('locks')}><path d={(p.part==='back'?hairBack:hairFront)[h]}/></clipPath>
    </defs>
    <path d={(p.part==='back'?hairBack:hairFront)[h]} fill={paint('hair')} stroke={ink} strokeWidth="2.2"/>
    <g clipPath={paint('locks')}>
      <path d={p.part==='back'?lockDetails[h]:strand} fill="none" stroke="#1c0e17" strokeWidth="6" opacity=".4"/>
      <path d={p.part==='back'?lockDetails[h]:strand} fill="none" stroke={paint('light')} strokeWidth={p.part==='back'?3.2:2.4}/>
      <path d={p.part==='back'?lockDetails[h]:strand} transform="translate(3 -2)" fill="none" stroke="#f2b1ae" strokeWidth=".67" opacity=".42"/>
    </g>
  </g>;
  if(p.part==='horns') return j===0?null:<g stroke={ink} strokeLinejoin="round" strokeLinecap="round">
    <defs><linearGradient id={id('horn')} x2=".8" y2="1">
      <stop stopColor="#e1b4ae"/><stop offset=".27" stopColor={horn}/><stop offset=".78" stopColor={horn}/><stop offset="1" stopColor="#211521"/>
    </linearGradient><clipPath id={id('carve')}><path d={hornPaths[j]}/></clipPath></defs>
    {[false,true].map(mirror=><g key={String(mirror)} transform={mirror?'translate(400 0) scale(-1 1)':undefined}>
      <path d={hornPaths[j]} fill={paint('horn')} strokeWidth="2"/>
      <g clipPath={paint('carve')} fill="none">
        <path d="M147 62Q162 64 172 55M145 54Q153 57 169 49M144 48Q153 51 169 44M146 42Q152 44 169 37M151 70Q164 72 175 63" strokeWidth={j===2?1.4:.65} opacity=".65"/>
        {j===8&&<path d="M158 28L151 49L161 45L157 63L174 70M161 45L166 48" stroke="#faeae8" opacity=".65"/>}
        {j===9&&<path d="M144 66Q158 73 178 54M147 52Q164 48 174 44M147 44L171 54" stroke="#fff2e6" strokeWidth="1.5"/>}
      </g>
    </g>)}
  </g>;
  return <g strokeLinecap="round" strokeLinejoin="round">
    <defs>
      <radialGradient id={id('complexion')} cx=".50" cy=".30" r=".76">
        <stop stopColor={skin}/><stop offset=".63" stopColor={skin}/><stop offset="1" stopColor="#ab657c"/>
      </radialGradient>
      <linearGradient id={id('iris')} x2=".2" y2="1">
        <stop stopColor="#33162c"/><stop offset=".42" stopColor={iris}/><stop offset="1" stopColor="#fff0b9"/>
      </linearGradient>
      <radialGradient id={id('blush')}><stop stopColor="#b94461" stopOpacity=".56"/><stop offset="1" stopColor="#b94461" stopOpacity="0"/></radialGradient>
      {[0,1].map(i=><clipPath key={i} id={id('eye'+i)}><path d={line}/></clipPath>)}
    </defs>
    <path d="M162 122Q143 116 136 110Q142 132 166 142M238 122Q257 116 264 110Q258 132 234 142" fill={paint('complexion')} stroke={ink} strokeWidth="1.7"/>
    <path d="M143 116Q155 125 164 132M257 116Q245 125 236 132" fill="none" stroke="#9a5368" strokeWidth="1.2"/>
    <path d="M160 105Q161 77 184 72Q191 69 200 69Q230 69 238 91Q243 112 240 135Q235 150 224 160Q208 174 200 174Q189 173 175 160Q162 150 159 135Z" fill={paint('complexion')} stroke={ink} strokeWidth="1.85"/>
    <path d="M160 115Q161 87 180 77Q170 99 173 117L169 133Q162 132 160 115M239 115Q237 88 221 76Q231 101 228 117L232 136Z" fill="#87435e" opacity=".19"/>
    <ellipse cx="175" cy="139" rx="13" ry="8" fill={paint('blush')}/><ellipse cx="225" cy="139" rx="13" ry="8" fill={paint('blush')}/>
    {[0,1].map(i=><g key={i} transform={i?'translate(233 117) scale(-1 1)':'translate(167 117)'}>
      <path d={e===6?'M1 -10Q14 -13 23 -9Q13 -15 2 -12Z':e===4?'M0 -10Q12 -13 23 -8Q10 -10 1 -8Z':'M0 -9Q12 -20 24 -9Q11 -15 1 -7Z'} fill={hair} stroke={ink} strokeWidth=".6"/>
      <path d="M1 0Q12 -10 25 -1" fill="none" stroke="#843e63" strokeWidth="2" opacity=".4"/>
      <path d={line} fill="#fff2e5" stroke={ink} strokeWidth="1.16"/>
      <g clipPath={paint('eye'+i)}>
        <ellipse cx="14" cy="4.5" rx="6.7" ry="8.3" fill={paint('iris')} stroke="#462337" strokeWidth=".7"/>
        {p.pupils===2?<path d="M14 0L17 5L14 11L11 5Z" fill={ink}/>:p.pupils===1?<ellipse cx="14" cy="4.5" rx="2.9" ry="4.1" fill={ink}/>:p.pupils===3?<path d="M9 3Q12 0 14 3Q16 0 19 3Q19 6 14 10Q9 6 9 3Z" fill={ink}/>:<path d="M14 -2Q17 5 14 11Q11 5 14 -2Z" fill={ink}/>}
        <circle cx="11" cy="1.8" r="1.7" fill="#fff8ee"/><circle cx="17.5" cy="7.4" r=".9" fill="#fff8ee"/>
      </g>
      <path d={line.slice(0,line.indexOf('Q',line.indexOf('Q')+1)>0?line.indexOf('Q',line.indexOf('Q')+1):line.indexOf('L',2)>0?line.indexOf('L',2):undefined)} fill="none" stroke={ink} strokeWidth={e===3||e===9?'2.7':'1.9'}/>
      <path d="M4 6Q.5 5 -3 1Q1 3 5 1" fill={ink}/>
    </g>)}
    <path d={nose} fill="none" stroke="#874356" strokeWidth="1.2"/>
    <path d="M198 135Q201 133 204 135" fill="none" stroke="#fff1df" strokeWidth=".8" opacity=".78"/>
    <path d={mouth} fill={m===1||m===6?'none':m===8?'#76364e':'#8c455c'} stroke="#592b3f" strokeWidth="1.15"/>
    {(m===0||m===2||m===3||m===7)&&<path d={m===3?'M190 152L194 153L193 157L196 154L207 152L209 155L210 150Z':'M192 152Q201 154 209 151Q202 156 195 154Z'} fill="#fff0e4"/>}
    <path d="M197 163Q201 164 204 162" fill="none" stroke="#ffd8d5" opacity=".75" strokeWidth=".9"/>
  </g>;
}
export default IdentityArt;
