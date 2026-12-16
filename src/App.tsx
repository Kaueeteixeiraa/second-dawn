import { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { Atmosphere, Frame } from './ui/Atmosphere';
import { Brand } from './ui/Brand';
import { PortalButton } from './ui/PortalButton';
import { AuthForm } from './auth/AuthForm';
import { RegistrationPage } from './registration/RegistrationPage';
import { LoginPage } from './login/LoginPage';
import { previewAuth } from './auth/service';
import type { AuthService } from './auth/service';
import type { LoginArrival } from './auth/flow';
import type { AuthScreen } from './auth/validation';
import { SettingsPage } from './settings/SettingsPage';
import { usePreferences } from './settings/usePreferences';
import { SavePage } from './saves/SavePage';
import type { SavePageProps } from './saves/SavePage';
import type { SaveRecord, SaveRepository, SlotId } from './saves/repository';
import type { EmailCallback } from './auth/clientConfig';
import { ResetPassword } from './auth/ResetPassword';
import { CreditsPage } from './credits/CreditsPage';
import { LoadingScreen } from './loading/LoadingScreen';
import { mobileLayoutQuery, useMobileKeyboard } from './ui/useMobileKeyboard';
import './styles.css';
import './mobile.css';

const CreatorPage=lazy(()=>import('./creator/CreatorPage'));

type Route = 'inicio' | AuthScreen;
const routes = new Set(['entrar','criar-conta','recuperar']);
function getRoute():Route {
  const hash=location.hash.slice(1);
  return routes.has(hash)?hash as AuthScreen:'inicio';
}
export function App({service=previewAuth,saves,repositoryFor,emailCallback}:{
 service?:AuthService;saves?:Pick<SavePageProps,'repository'|'onNewStory'|'onContinue'>;
 repositoryFor?:(userId:string)=>SaveRepository;emailCallback?:EmailCallback|null;
}={}) {
  const [route,setRoute]=useState(getRoute);
  const [postLogin,setPostLogin]=useState<'none'|'loading'|'saves'|'settings'|'credits'|'creator'>('none');
  const [creatorSlot,setCreatorSlot]=useState<SlotId|null>(null);
  const {prefs,apply}=usePreferences();
  const [userId,setUserId]=useState<string|null>(null);
  const [initializing,setInitializing]=useState(Boolean(service.restoreSession));
  const [resetting,setResetting]=useState(false);
  const [portalDone,setPortalDone]=useState(false);
  const [initialSaves,setInitialSaves]=useState<ReadonlyArray<SaveRecord>|null>(null);
  const [saveLoadFailed,setSaveLoadFailed]=useState(false);
  const [loginNotice,setLoginNotice]=useState('');
  const repository=useMemo(()=>userId&&repositoryFor?repositoryFor(userId):saves?.repository,[userId,repositoryFor,saves?.repository]);
  const [arrival,setArrival]=useState<LoginArrival|null>(null);
  const homeButton=useRef<HTMLDivElement>(null);
  const change=useRef(false);
  useMobileKeyboard(postLogin==='none'&&(resetting||route!=='inicio'));
  useEffect(()=>{
    if((change.current||postLogin!=='none')&&window.matchMedia(mobileLayoutQuery).matches)window.scrollTo(0,0);
  },[route,postLogin]);
  useEffect(()=>{
    const handle=()=>{change.current=true;setRoute(getRoute());};
    window.addEventListener('hashchange',handle);
    return ()=>window.removeEventListener('hashchange',handle);
  },[]);
  useEffect(()=>{
    let active=true;
    const reset=()=>{if(active){setUserId(null);setPostLogin('none');setArrival(null);setInitialSaves(null);setCreatorSlot(null);}};
    const unsubscribe=service.onSessionEnded?.(reset);
    async function load(){
      try{
        if(emailCallback?.kind==='confirm'){
          const answer=emailCallback.code&&!emailCallback.failed?await service.confirmEmail?.(emailCallback.code):undefined;
          if(active)setLoginNotice(answer?.message??(emailCallback.failed?'Não foi possível confirmar o e-mail.':'Se o e-mail foi confirmado, você já pode entrar com a senha.'));
          return;
        }
        if(emailCallback?.kind==='recovery'){
          const answer=!emailCallback.failed&&emailCallback.code
            ?await service.authorizeRecovery?.(emailCallback.code):undefined;
          if(active){
            if(answer?.status==='success')setResetting(true);
            else setLoginNotice(answer?.message??'Este link não está mais válido. Solicite um novo.');
          }
          return;
        }
        const prior=await service.restoreSession?.();
        if(active&&prior){setUserId(prior);setPostLogin('saves');}
      }catch{if(active)setLoginNotice('Não foi possível verificar a sessão. Você pode tentar entrar novamente.');}
      finally{if(active)setInitializing(false);}
    }
    void load();
    return ()=>{active=false;unsubscribe?.();};
  },[service,emailCallback]);
  useEffect(()=>{if(postLogin==='none'&&route==='inicio'&&change.current)homeButton.current?.querySelector('button')?.focus({preventScroll:true});},[route,postLogin]);
  useEffect(()=>{
    if(postLogin!=='loading'||!repository)return;
    let active=true;
    repository.list().then(rows=>{if(active)setInitialSaves(rows);},()=>{if(active)setSaveLoadFailed(true);});
    return ()=>{active=false;};
  },[postLogin,repository]);
  useEffect(()=>{
    if(postLogin!=='loading'||!portalDone)return;
    if(saveLoadFailed){setPostLogin('saves');return;}
    if(!repository||initialSaves!==null)setPostLogin('saves');
  },[postLogin,portalDone,repository,initialSaves,saveLoadFailed]);
  function navigate(to:Route) {
    if(to==='inicio'){setArrival(null);history.pushState(null,'',location.pathname+location.search);change.current=true;setRoute('inicio');}
    else if(route!==to){location.hash=to;}
  }
  async function exitSession(){
    if(!service.signOut)throw new Error('Serviço de saída indisponível.');
    const result=await service.signOut();
    if(result.status!=='success')throw new Error('Não foi possível encerrar a sessão.');
    navigate('inicio');
    setPostLogin('none');setUserId(null);setInitialSaves(null);setCreatorSlot(null);
  }
  function openCreator(slot:SlotId){
    if(saves?.onNewStory){saves.onNewStory(slot);return;}
    if(repository){setCreatorSlot(slot);setPostLogin('creator');}
  }
  function closeCreator(saved?:SaveRecord){
    setInitialSaves(current=>saved&&current?[...current.filter(row=>row.slotId!==saved.slotId),saved]:null);
    setCreatorSlot(null);setPostLogin('saves');
  }
  return <>
    <Atmosphere/><Frame/>
    <main className={'stage'+(resetting?' stage--registration':(postLogin==='saves'||postLogin==='settings'||postLogin==='credits')?' stage--saves':postLogin==='creator'?' stage--creator':postLogin==='loading'?' stage--loading':route==='inicio'?' stage--home':(route==='criar-conta'||route==='entrar')?' stage--registration':' stage--auth')}>
      {initializing ? <p role="status">Verificando sua sessão…</p>
        : resetting ? <ResetPassword service={service} onExit={message=>{setResetting(false);setLoginNotice(message??'');navigate('entrar');}}/>
        : postLogin==='settings' ? <SettingsPage prefs={prefs} onApply={apply} onBack={()=>setPostLogin('saves')} onCredits={()=>setPostLogin('credits')} onExit={exitSession}/>
        : postLogin==='credits' ? <CreditsPage onSaves={()=>setPostLogin('saves')} onSettings={()=>setPostLogin('settings')} onExit={exitSession}/>
        : postLogin==='saves' ? <SavePage {...saves} repository={repository} onNewStory={repository||saves?.onNewStory?openCreator:undefined} initialRecords={initialSaves??undefined} onSaveRemoved={slot=>setInitialSaves(current=>current?.filter(row=>row.slotId!==slot)??null)} onExit={exitSession} onSettings={()=>setPostLogin('settings')} onCredits={()=>setPostLogin('credits')}/>
        : postLogin==='creator'&&creatorSlot&&repository ? <Suspense fallback={<p role="status">Abrindo o ateliê…</p>}><CreatorPage key={creatorSlot} slot={creatorSlot} repository={repository} onBack={closeCreator}/></Suspense>
        : postLogin==='loading' ? <LoadingScreen onComplete={()=>setPortalDone(true)}/>
        : route==='inicio'
        ? <section className="home enter-view">
            <Brand/>
            <div className="home-actions" ref={homeButton} aria-label="Menu inicial">
              <PortalButton icon="person" onClick={()=>navigate('entrar')}>Entrar</PortalButton>
              <PortalButton icon="plus" tone="secondary" onClick={()=>navigate('criar-conta')}>Criar Conta</PortalButton>
            </div>
          </section>
        : route==='criar-conta' ? <RegistrationPage service={service} onBack={()=>navigate('inicio')} onCreated={received=>{setArrival(received);navigate('entrar');}}/>
        : route==='entrar' ? <LoginPage service={service} arrival={arrival} loginNotice={loginNotice} onAuthenticated={id=>{if(repositoryFor&&!id){setLoginNotice('Não foi possível verificar sua conta.');return;}setUserId(id??null);setArrival(null);setLoginNotice('');setPortalDone(false);setInitialSaves(null);setSaveLoadFailed(false);setPostLogin('loading');}} onBack={()=>navigate('inicio')} onRecover={()=>navigate('recuperar')}/>
        : <AuthForm key={route} mode={route} navigate={navigate} service={service}/>}
    </main>
  </>;
}
