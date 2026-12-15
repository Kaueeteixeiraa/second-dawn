export type AuthScreen = 'entrar'|'criar-conta'|'recuperar';
export type Credentials = { identifier: string; username: string; email: string; password: string; confirm: string; terms: boolean };
export type Field = keyof Credentials;
export type Errors = Partial<Record<Field,string>>;
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export function validate(mode: AuthScreen, values: Credentials): Errors {
  const errors: Errors = {};
  if (mode==='entrar') {
    const id=values.identifier.trim();
    if (!id) errors.identifier='Digite seu e-mail ou nome de usuário.';
    else if(id.includes('@') && !emailPattern.test(id)) errors.identifier='Digite um e-mail válido.';
  }
  if (mode==='criar-conta') {
    const user=values.username.trim();
    if (!user) errors.username='Escolha um nome de usuário.';
    else if (!/^[\p{L}\p{N}._-]{3,24}$/u.test(user)) errors.username='Use de 3 a 24 letras, números, pontos, hífens ou sublinhados.';
    if (!values.confirm) errors.confirm='Repita a senha.';
    else if (values.confirm!==values.password) errors.confirm='As senhas não coincidem.';
    if (!values.terms) errors.terms='Confirme que leu as condições da prévia.';
  }
  if(mode!=='entrar') {
    if(!values.email.trim()) errors.email='Digite seu e-mail.';
    else if(!emailPattern.test(values.email.trim())) errors.email='Digite um e-mail válido.';
  }
  if(mode!=='recuperar') {
    if(!values.password || !values.password.trim()) errors.password='Digite sua senha.';
    else if(mode==='criar-conta' && values.password.length<8) errors.password='Use pelo menos 8 caracteres.';
  }
  return errors;
}
