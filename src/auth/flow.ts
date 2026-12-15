import type { AuthOutcome } from './service';

export type LoginArrival = Readonly<{ email:string; message:string }>;
/** Only a positive signal from the configured provider may move signup to login. */
export function registrationArrival(email:string, outcome:AuthOutcome):LoginArrival|null {
  if(outcome.status!=='success')return null;
  const identifier=email.trim();
  if(!identifier)return null;
  return {
    email:identifier,
    message:outcome.requiresEmailConfirmation
      ? 'Conta criada! Confirme seu e-mail antes de entrar em Second Dawn.'
      : 'Conta criada com sucesso! Agora você pode entrar em Second Dawn.',
  };
}
export const rememberedIdentifierKey='second-dawn:login:identifier:v1';
type PreferenceStore=Pick<Storage,'getItem'|'setItem'|'removeItem'>;
export function getRememberedIdentifier(store:PreferenceStore):string {
  try{return (store.getItem(rememberedIdentifierKey)||'').trim().slice(0,254);}catch{return '';}
}
export function rememberIdentifier(store:PreferenceStore, identifier:string, remember:boolean):void {
  try{
    if(remember&&identifier.trim())store.setItem(rememberedIdentifierKey,identifier.trim().slice(0,254));
    else store.removeItem(rememberedIdentifierKey);
  }catch{/* A browser storage restriction does not prevent login. */}
}
