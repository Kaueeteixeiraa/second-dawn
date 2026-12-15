export type EmailCallback={kind:'confirm'|'recovery';code:string|null;failed:boolean};
export function takeEmailCallback(location:Location,history:History):EmailCallback|null{
 const url=new URL(location.href),mode=url.searchParams.get('mode'),flow=url.searchParams.get('sd_flow');
 const kind=mode==='verifyEmail'?'confirm':mode==='resetPassword'?'recovery':flow==='confirm'?'confirm':flow==='recovery'?'recovery':null;
 if(!kind)return null;
 if(kind==='recovery'&&flow==='recovery'&&!mode&&!url.searchParams.has('oobCode')&&!url.searchParams.has('error')){
  url.searchParams.delete('sd_flow');url.hash='#entrar';history.replaceState(null,'',url);
  return null;
 }
 const code=url.searchParams.get('oobCode');
 // The hosted Firebase handler may have already applied the code before returning.
 const failed=kind==='recovery'&&!code || Boolean(url.searchParams.get('error'));
 for(const key of ['mode','oobCode','apiKey','continueUrl','lang','sd_flow','error'])url.searchParams.delete(key);
 url.hash='#entrar';
 history.replaceState(null,'',url);
 return {kind,code,failed};
}
export function normalizedUsername(value:string){
 const name=value.trim();
 if(!/^[A-Za-z0-9._-]{3,24}$/.test(name))throw new Error('Nome de usuário inválido.');
 return {username:name,usernameLower:name.toLowerCase()};
}
