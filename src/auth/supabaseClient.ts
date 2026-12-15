import { createClient } from '@supabase/supabase-js';
import type { SupabaseClient } from '@supabase/supabase-js';
import type { AuthOutcome, AuthService } from './service';
import { isPublicSupabaseKey } from './clientConfig';

const badCredentials:AuthOutcome={status:'error',message:'Não foi possível entrar. Confira seus dados e se o e-mail já foi confirmado.'};
const unavailable:AuthOutcome={status:'unavailable',message:'A autenticação está indisponível. Tente novamente em instantes.'};
const retry:AuthOutcome={status:'error',message:'Muitas tentativas. Aguarde um pouco e tente novamente.'};
const mainSiteUrl=()=>new URL('.',window.location.href);
function emailRedirect(kind:'confirm'|'recovery'):string{
 const url=mainSiteUrl();
 url.searchParams.set('sd_flow',kind);
 return url.href;
}
function messageFor(code:string|undefined):AuthOutcome{
 if(code==='email_not_confirmed')return {status:'error',message:'Confirme seu e-mail antes de entrar.'};
 if(code==='over_request_rate_limit'||code==='over_email_send_rate_limit')return retry;
 return badCredentials;
}
export function connectSupabase(rawUrl:string, key:string):{client:SupabaseClient;service:AuthService}|null {
 const k=key.trim();if(!isPublicSupabaseKey(k))return null;
 let url:URL;
 try{url=new URL(rawUrl.trim());if(url.protocol!=='https:'&&!['localhost','127.0.0.1'].includes(url.hostname))return null;}
 catch{return null;}
 const projectUrl=url.origin;
 const client=createClient(projectUrl,k,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:false,flowType:'pkce'}});
 const signup=createClient(projectUrl,k,{auth:{storageKey:'second-dawn-signup',persistSession:false, autoRefreshToken:false,detectSessionInUrl:false,flowType:'pkce'}});
 const recovery=createClient(projectUrl,k,{auth:{storageKey:'second-dawn-recovery',storage:{
   getItem:key=>sessionStorage.getItem(key), setItem:(key,val)=>sessionStorage.setItem(key,val),removeItem:key=>sessionStorage.removeItem(key),
 },persistSession:true,autoRefreshToken:false,detectSessionInUrl:false,flowType:'pkce'}});
 const service:AuthService={
  async signUp({username,email,password}){
   const {data,error}=await signup.auth.signUp({email:email.trim(),password,options:{
    data:{username:username.normalize('NFC')},emailRedirectTo:emailRedirect('confirm'),
   }});
   if(error){
    if(error.code==='over_email_send_rate_limit'||error.status===429)return retry;
    if(error.code==='weak_password')return {status:'error',message:'Escolha uma senha mais forte e tente novamente.'};
    return {status:'error',message:'Não foi possível criar a conta. Confira o e-mail e tente um nome de usuário diferente.'};
   }
   if(!data.user||data.user.identities?.length===0)return {status:'error',message:'Não foi possível criar uma nova conta. Se você já se cadastrou, use Entrar.'};
   if(data.session)await signup.auth.signOut({scope:'local'});
   return {status:'success',message:'Cadastro concluído.',requiresEmailConfirmation:!data.session};
  },
  async signIn({identifier,password}){
   if(identifier.includes('@')){
    const {data,error}=await client.auth.signInWithPassword({email:identifier,password});
    if(error)return messageFor(error.code);
    if(!data.session||!data.user)return badCredentials;
    return {status:'success',message:'Login confirmado.',userId:data.user.id};
   }
   try{
    const response=await fetch(projectUrl+'/functions/v1/username-login',{
      method:'POST',headers:{apikey:k,'Content-Type':'application/json'},
      body:JSON.stringify({username:identifier,password}),signal:AbortSignal.timeout(15000),
    });
    if(response.status===429)return retry;
    if(response.status>=500||response.status===404)return unavailable;
    if(!response.ok)return badCredentials;
    const tokens=await response.json();
    if(typeof tokens.access_token!=='string'||typeof tokens.refresh_token!=='string')return badCredentials;
    const {data,error}=await client.auth.setSession({access_token:tokens.access_token,refresh_token:tokens.refresh_token});
    if(error||!data.user||!data.session)return badCredentials;
    return {status:'success',message:'Login confirmado.',userId:data.user.id};
   }catch{return unavailable;}
  },
  async recover({email}){
   const {error}=await recovery.auth.resetPasswordForEmail(email,{redirectTo:emailRedirect('recovery')});
   if(error)return error.status===429?retry:{status:'error',message:'Não foi possível solicitar a recuperação. Tente novamente mais tarde.'};
   return {status:'success',message:'Se houver uma conta nesse endereço, você receberá o link. Abra-o neste mesmo navegador.'};
  },
  async authorizeRecovery(code){
   const {data,error}=await recovery.auth.exchangeCodeForSession(code);
   if(error||!data.session)return {status:'error',message:'O link expirou ou foi aberto em outro navegador. Solicite um novo link.'};
   return {status:'success',message:'Escolha uma nova senha.'};
  },
  async changeRecoveredPassword(password){
   const {error}=await recovery.auth.updateUser({password});
   if(error)return {status:'error',message:'Não foi possível trocar a senha. Tente uma senha nova e forte.'};
   await recovery.auth.signOut({scope:'local'});
   return {status:'success',message:'Senha atualizada. Entre com a nova senha.'};
  },
  async restoreSession(){
   try{
    const {data:s}=await client.auth.getSession();
    if(!s.session)return null;
    const {data,error}=await client.auth.getUser();
    return error?null:data.user?.id??null;
   }catch{return null;}
  },
  onSessionEnded(callback){
   const {data}=client.auth.onAuthStateChange(event=>{if(event==='SIGNED_OUT')callback();});
   return ()=>data.subscription.unsubscribe();
  },
  async signOut(){
   const {error}=await client.auth.signOut({scope:'local'});
   return error?{status:'error',message:'Não foi possível encerrar a sessão.'}:{status:'success',message:'Sessão encerrada.'};
  }
 };
 return {client,service};
}
