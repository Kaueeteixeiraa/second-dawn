import test from 'node:test';
import assert from 'node:assert/strict';
import {initializeApp,deleteApp} from 'firebase/app';
import {
 applyActionCode, confirmPasswordReset, connectAuthEmulator, createUserWithEmailAndPassword,
 getAuth, reload, sendEmailVerification, sendPasswordResetEmail, signInWithEmailAndPassword,
 signOut, verifyPasswordResetCode,
} from 'firebase/auth';

test('verifies and resets an account with real SDK calls to the Auth emulator',async()=>{
 const projectId='demo-second-dawn',origin='http://127.0.0.1:9099';
 const email='test-player@example.test',password='Unicamente-teste-123',newPassword='Senha-teste-trocada-246';
 const app=initializeApp({apiKey:'demo-key',authDomain:'localhost',projectId,appId:'demo-app'},'emulator-integration');
 const auth=getAuth(app);
 connectAuthEmulator(auth,origin,{disableWarnings:true});
 const code=async type=>{
  const res=await fetch(origin+'/emulator/v1/projects/'+projectId+'/oobCodes');
  assert.equal(res.ok,true);
  const body=await res.json();
  return body.oobCodes.find(r=>r.email===email&&r.requestType===type)?.oobCode;
 };
 try{
  const {user}=await createUserWithEmailAndPassword(auth,email,password);
  assert.equal(user.emailVerified,false);
  await sendEmailVerification(user);
  const verification=await code('VERIFY_EMAIL');
  assert.ok(verification);
  await signOut(auth);
  assert.equal(auth.currentUser,null);
  await applyActionCode(auth,verification);
  await assert.rejects(signInWithEmailAndPassword(auth,email,'invalid-pass'));
  const {user:logged}=await signInWithEmailAndPassword(auth,email,password);
  await reload(logged);
  assert.equal(logged.emailVerified,true);
  await signOut(auth);
  await sendPasswordResetEmail(auth,email);
  const reset=await code('PASSWORD_RESET');
  assert.ok(reset);
  assert.equal(await verifyPasswordResetCode(auth,reset),email);
  await confirmPasswordReset(auth,reset,newPassword);
  await assert.rejects(signInWithEmailAndPassword(auth,email,password));
  await signInWithEmailAndPassword(auth,email,newPassword);
  await signOut(auth);
 }finally{await deleteApp(app);}
});
