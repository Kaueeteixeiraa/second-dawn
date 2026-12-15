/** Bind an authenticated server provider at the composition root in a future release. */
export type AuthOutcome = { status:'success'; message:string; requiresEmailConfirmation?:boolean; userId?:string }
  | {status:'unavailable'|'error'; message:string; canResend?:boolean; canFinishProfile?:boolean};
export interface AuthService {
  signIn(data: { identifier:string; password:string; remember?:boolean }): Promise<AuthOutcome>;
  signUp(data: { username:string; email:string; password:string }): Promise<AuthOutcome>;
  recover(data: { email:string }): Promise<AuthOutcome>;
  resendConfirmation?(data:{identifier:string;password:string}):Promise<AuthOutcome>;
  finishProfile?(data:{identifier:string;password:string;username:string}):Promise<AuthOutcome>;
  confirmEmail?(code:string):Promise<AuthOutcome>;
  signOut?(): Promise<AuthOutcome>;
  restoreSession?(): Promise<string|null>;
  onSessionEnded?(callback:()=>void):()=>void;
  authorizeRecovery?(code:string):Promise<AuthOutcome>;
  changeRecoveredPassword?(password:string):Promise<AuthOutcome>;
}
// Production currently uses the unavailable implementation; inject the configured provider at the app boundary.
// Preview only: never logs, sends, persists, or simulates creating credentials.
export const previewAuth: AuthService = {
  async signIn() { return {status:'unavailable',message:'O login ainda não está conectado. Nenhum dado foi enviado.'}; },
  async signUp() { return {status:'unavailable',message:'Os campos estão válidos, mas o cadastro ainda não está conectado. Nenhuma conta foi criada.'}; },
  async recover() { return {status:'unavailable',message:'A recuperação ainda não está conectada. Nenhum e-mail foi enviado.'}; },
};
