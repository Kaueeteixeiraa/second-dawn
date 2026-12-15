import { createRoot } from 'react-dom/client';
import { App } from './App';
import { connectSupabase } from './auth/supabaseClient';
import { takeEmailCallback } from './auth/clientConfig';
import { playerSaveRepository } from './saves/supabaseRepository';

const emailCallback=takeEmailCallback(window.location,window.history);
const configured=connectSupabase(
 import.meta.env.VITE_SUPABASE_URL??'',
 import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY || import.meta.env.VITE_SUPABASE_ANON_KEY || '',
);
const repositoryFor=configured?(id:string)=>playerSaveRepository(configured.client,id):undefined;
const root = document.getElementById('root');
if (!root) throw new Error('Missing app root');
createRoot(root).render(<App service={configured?.service} repositoryFor={repositoryFor} emailCallback={emailCallback}/>);
