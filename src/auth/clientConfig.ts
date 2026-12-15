export function isPublicSupabaseKey(key:string):boolean{
 if(/^sb_publishable_[A-Za-z0-9_-]{15,}$/.test(key))return true;
 try{
  const token=key.split('.')[1];if(!token||key.split('.').length!==3)return false;
  return JSON.parse(atob(token.replace(/-/g,'+').replace(/_/g,'/'))).role==='anon';
 }catch{return false;}
}
export type EmailCallback={kind:'confirm'|'recovery';code:string|null;failed:boolean};
export function takeEmailCallback(location:Location,history:History):EmailCallback|null{
 const url=new URL(location.href), kind=url.searchParams.get('sd_flow');
 if(kind!=='confirm'&&kind!=='recovery')return null;
 const hash=new URLSearchParams(url.hash.replace(/^#/,''));
 const code=url.searchParams.get('code');
 const failed=Boolean(url.searchParams.get('error')||hash.get('error')||hash.get('error_code'));
 for(const key of ['sd_flow','code','error','error_code','error_description','token_hash'])url.searchParams.delete(key);
 url.hash='#entrar';
 history.replaceState(null,'',url);
 return {kind,code,failed};
}
