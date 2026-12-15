import { initializeApp } from 'firebase/app';
import type { FirebaseOptions } from 'firebase/app';
import { applyActionCode, browserLocalPersistence, browserSessionPersistence, confirmPasswordReset,
 createUserWithEmailAndPassword, deleteUser, getAuth, inMemoryPersistence, onIdTokenChanged,
 reload, sendEmailVerification, sendPasswordResetEmail, setPersistence, signInWithEmailAndPassword,
 signOut, verifyPasswordResetCode, connectAuthEmulator } from 'firebase/auth';
import type { User } from 'firebase/auth';
import { connectFirestoreEmulator, doc, getDocFromServer, getFirestore, runTransaction, serverTimestamp } from 'firebase/firestore';
import type { Firestore } from 'firebase/firestore';
import type { AuthOutcome,AuthService } from '../auth/service';
import { normalizedUsername } from '../auth/clientConfig';

const ok=(message:string):AuthOutcome=>({status:'success',message});
const err=(message:string):AuthOutcome=>({status:'error',message});
const badLogin=err('Não foi possível entrar. Confira o e-mail e a senha.');
const rate=err('Muitas tentativas. Aguarde um pouco e tente novamente.');
const unverified=err('Confirme seu e-mail antes de entrar.');
function errorCode(error:unknown){
 return error&&typeof error==='object'&&'code' in error?String(error.code):'';
}
const returnTo=(kind:'confirm'|'recovery')=>{
 const url=new URL('.',window.location.href);url.searchParams.set('sd_flow',kind);return {url:url.href};
};
async function reserveName(db:Firestore,user:User,input:string){
 const name=normalizedUsername(input);
 const profile=doc(db,'users',user.uid),claim=doc(db,'usernameClaims',name.usernameLower);
 await runTransaction(db,async tx=>{
  const existing=await tx.get(profile);
  if(existing.exists()){
   if(existing.data().usernameLower!==name.usernameLower)throw new Error('Perfil já criado.');
   return;
  }
  tx.set(profile,{...name,createdAt:serverTimestamp(),updatedAt:serverTimestamp()});
  tx.set(claim,{uid:user.uid,username:name.username});
 });
}
export function connectFirebase(options:FirebaseOptions,emulator=false){
 if(!options.apiKey||!options.authDomain||!options.projectId||!options.appId)return null;
 const app=initializeApp(options);
 const auth=getAuth(app), db=getFirestore(app);
 auth.languageCode='pt-BR';
 if(emulator){
  connectAuthEmulator(auth,'http://127.0.0.1:9099',{disableWarnings:true});
  connectFirestoreEmulator(db,'127.0.0.1',8080);
 }
 // Signup happens on a separate, memory-only Auth instance. It never opens the game.
 const registration=initializeApp(options,'registration');
 const signup=getAuth(registration), signupDb=getFirestore(registration);
 signup.languageCode='pt-BR';
 if(emulator){
  connectAuthEmulator(signup,'http://127.0.0.1:9099',{disableWarnings:true});
  connectFirestoreEmulator(signupDb,'127.0.0.1',8080);
 }
 let recoveryCode:string|null=null;
 const service:AuthService={
  async signUp({username,email,password}){
   let user:User|undefined;
   let reserved=false;
   try{
    normalizedUsername(username);
    await setPersistence(signup,inMemoryPersistence);
    user=(await createUserWithEmailAndPassword(signup,email.trim(),password)).user;
    await reserveName(signupDb,user,username);
    reserved=true;
    await sendEmailVerification(user,returnTo('confirm'));
    return {status:'success',message:'Confira o e-mail de verificação.',requiresEmailConfirmation:true};
   }catch(e){
    const code=errorCode(e);
    if(user&&!reserved&&code==='permission-denied'){
      try{await deleteUser(user);}catch{return err('Não foi possível concluir o cadastro. Tente entrar com este e-mail para terminar o perfil.');}
      return err('Não foi possível reservar esse nome de usuário. Escolha outro e tente novamente.');
    }
    if(reserved)return {status:'success',message:'Conta criada. Se o e-mail não chegar, use Reenviar na tela de login.',requiresEmailConfirmation:true};
    if(code==='auth/too-many-requests')return rate;
    if(code==='auth/weak-password'||code==='auth/password-does-not-meet-requirements')return err('Escolha uma senha mais forte.');
    return err('Não foi possível concluir o cadastro. Se este e-mail já tem conta, tente entrar.');
   }finally{await signOut(signup);}
  },
  async signIn({identifier,password,remember}){
   try{
    await setPersistence(auth,remember?browserLocalPersistence:browserSessionPersistence);
    const {user}=await signInWithEmailAndPassword(auth,identifier.trim(),password);
    await reload(user);
    if(!user.emailVerified){await signOut(auth);return {...unverified,canResend:true};}
    await user.getIdToken(true);
    const profile=await getDocFromServer(doc(db,'users',user.uid));
    if(!profile.exists()){await signOut(auth);return {...err('Seu perfil não terminou de ser criado. Finalize o cadastro para continuar.'),canFinishProfile:true};}
    return {status:'success',message:'Login confirmado.',userId:user.uid};
   }catch(e){await signOut(auth).catch(()=>{});return errorCode(e)==='auth/too-many-requests'?rate:badLogin;}
  },
  async finishProfile({identifier,password,username}){
   try{
    await setPersistence(signup,inMemoryPersistence);
    const {user}=await signInWithEmailAndPassword(signup,identifier.trim(),password);
    await reserveName(signupDb,user,username);
    return ok('Perfil concluído. Entre novamente para jogar.');
   }catch(e){return errorCode(e)==='permission-denied'?err('Esse nome não está disponível. Tente outro.'):err('Não foi possível concluir o perfil. Confira os dados e tente novamente.');}
   finally{await signOut(signup);}
  },
  async resendConfirmation({identifier,password}){
   try{
    await setPersistence(signup,inMemoryPersistence);
    const {user}=await signInWithEmailAndPassword(signup,identifier.trim(),password);
    if(user.emailVerified)return ok('Seu e-mail já foi confirmado. Você já pode entrar.');
    await sendEmailVerification(user,returnTo('confirm'));
    return ok('Enviamos outro e-mail de verificação. Confira também o spam.');
   }catch(e){return errorCode(e)==='auth/too-many-requests'?rate:err('Não foi possível reenviar. Confira o e-mail, digite a senha e tente novamente.');}
   finally{await signOut(signup);}
  },
  async confirmEmail(code){
   try{await applyActionCode(auth,code);return ok('E-mail confirmado. Agora entre com sua senha.');}
   catch{return err('Não foi possível usar este link. Se já confirmou seu e-mail, tente entrar.');}
  },
  async recover({email}){
   const generic=ok('Se houver uma conta nesse endereço, você receberá um link para redefinir a senha.');
   try{await sendPasswordResetEmail(auth,email,returnTo('recovery'));return generic;}
   catch(e){return errorCode(e)==='auth/user-not-found'?generic:errorCode(e)==='auth/too-many-requests'?rate:err('Não foi possível pedir a recuperação agora. Tente mais tarde.');}
  },
  async authorizeRecovery(code){
   try{await verifyPasswordResetCode(auth,code); recoveryCode=code; return ok('Escolha uma nova senha.');}
   catch{return err('O link não está mais válido. Solicite um novo.');}
  },
  async changeRecoveredPassword(password){
   if(!recoveryCode)return err('O link não está mais válido. Solicite um novo.');
   try{await confirmPasswordReset(auth,recoveryCode,password); recoveryCode=null; return ok('Senha atualizada. Entre com a nova senha.');}
   catch{return err('Não foi possível trocar a senha. Confira o link e tente uma senha mais forte.');}
  },
  async restoreSession(){
   await auth.authStateReady();
   const user=auth.currentUser;
   if(!user)return null;
   try{
    await reload(user);
    if(!user.emailVerified){await signOut(auth);return null;}
    await user.getIdToken(true);
    return (await getDocFromServer(doc(db,'users',user.uid))).exists()?user.uid:null;
   }catch{return null;}
  },
  onSessionEnded(callback){
   let prior:string|null=null;
   return onIdTokenChanged(auth,user=>{if(!user&&prior)callback();prior=user?.uid??null;});
  },
  async signOut(){try{await signOut(auth);return ok('Sessão encerrada.');}catch{return err('Não foi possível encerrar a sessão.');}}
 };
 return {db,service};
}
