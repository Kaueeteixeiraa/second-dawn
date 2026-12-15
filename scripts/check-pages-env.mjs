const required=['API_KEY','AUTH_DOMAIN','PROJECT_ID','MESSAGING_SENDER_ID','APP_ID'];
const missing=required.filter(key=>!process.env['VITE_FIREBASE_'+key]?.trim());
if(missing.length)throw new Error('Variáveis Firebase ausentes: '+missing.join(', '));
if(!/^AIza[\w-]{30,}$/.test(process.env.VITE_FIREBASE_API_KEY)||!/^[-a-z0-9]+\.firebaseapp\.com$/.test(process.env.VITE_FIREBASE_AUTH_DOMAIN))throw new Error('Forneça a configuração pública do aplicativo Web Firebase.');
