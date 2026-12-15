import { isPublicSupabaseKey } from '../src/auth/clientConfig.ts';
const url=process.env.VITE_SUPABASE_URL?.trim()??'';
const key=(process.env.VITE_SUPABASE_PUBLISHABLE_KEY||process.env.VITE_SUPABASE_ANON_KEY||'').trim();
if(!/^https:\/\/[a-z0-9.-]+\/?$/i.test(url)||!isPublicSupabaseKey(key)){
 console.error('Configure VITE_SUPABASE_URL e VITE_SUPABASE_PUBLISHABLE_KEY com os valores públicos do projeto. Não use service_role.');
 process.exit(1);
}
