import { createRoot } from 'react-dom/client';
import { App } from './App';
import { connectFirebase } from './services/firebase';
import { takeEmailCallback } from './auth/clientConfig';
import { playerSaveRepository } from './saves/firebaseRepository';

const env=import.meta.env;
const emailCallback=takeEmailCallback(window.location,window.history);
const emulator=env.DEV&&env.VITE_FIREBASE_EMULATORS==='true';
const configured=connectFirebase(emulator?{
 apiKey:'demo-key',authDomain:'localhost',projectId:'demo-second-dawn',appId:'demo-app',
}:{
 apiKey:env.VITE_FIREBASE_API_KEY,authDomain:env.VITE_FIREBASE_AUTH_DOMAIN,projectId:env.VITE_FIREBASE_PROJECT_ID,
 storageBucket:env.VITE_FIREBASE_STORAGE_BUCKET,messagingSenderId:env.VITE_FIREBASE_MESSAGING_SENDER_ID,appId:env.VITE_FIREBASE_APP_ID,
},emulator);
const repositoryFor=configured?(id:string)=>playerSaveRepository(configured.db,id):undefined;
const root=document.getElementById('root');
if(!root)throw new Error('Missing app root');
createRoot(root).render(<App service={configured?.service} repositoryFor={repositoryFor} emailCallback={emailCallback}/>);
