import { useRef, useState } from 'react';

export function RegistrationTerms({error,live=false}:{error?:string;live?:boolean}) {
  const dialog=useRef<HTMLDialogElement>(null);
  const [document,setDocument]=useState<'terms'|'privacy'>('terms');
  function open(doc:'terms'|'privacy'){
    setDocument(doc);
    dialog.current?.showModal();
  }
  return <div className="registration-terms" data-error={!!error}>
    <div className="registration-terms-line">
      <input type="checkbox" id="signup-terms" name="terms" required aria-label="Li e concordo com os Termos de Uso e Política de Privacidade" aria-invalid={!!error} aria-describedby={error?'signup-terms-error':undefined}/>
      <span><label htmlFor="signup-terms">Li e concordo com os</label>{' '}
        <button type="button" onClick={()=>open('terms')}>Termos de Uso</button>{' e '}
        <button type="button" onClick={()=>open('privacy')}>Política de Privacidade</button>.
      </span>
    </div>
    {error&&<p className="registration-error" id="signup-terms-error" role="status">{error}</p>}
    <dialog ref={dialog} className="terms-dialog registration-dialog" aria-labelledby="registration-policy-title">
      <h2 id="registration-policy-title">{document==='terms'?'Termos de Uso':'Política de Privacidade'} · {live?'Acesso de teste':'Prévia'}</h2>
      {document==='terms'
        ? <p>{live?'Second Dawn está em desenvolvimento. A conta dá acesso ao jogo em teste. Use uma senha exclusiva e não compartilhe suas credenciais. Novas funcionalidades podem mudar antes do lançamento.':'Esta é uma prévia da tela de cadastro. Use apenas dados fictícios. Nenhuma conta é criada.'}</p>
        : <p>{live?'O Firebase Authentication processa seu e-mail e sua senha. O nome de usuário é armazenado no Firestore. A senha não é armazenada pelo jogo no navegador. A sessão pode ser lembrada neste navegador; as preferências ficam separadas; os saves ficam vinculados à sua conta.':'O formulário valida os campos no navegador. Nesta prévia, nada é enviado ou gravado por ele.'}</p>}
      <button type="button" className="text-action" onClick={()=>dialog.current?.close()} autoFocus>Fechar</button>
    </dialog>
  </div>;
}
