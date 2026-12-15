import test from 'node:test';
import assert from 'node:assert/strict';
import {normalizedUsername,takeEmailCallback} from '../src/auth/clientConfig.ts';
const run=url=>{
 let replaced;
 const parsed=takeEmailCallback({href:url},{replaceState(_a,_b,next){replaced=String(next);}});
 return {parsed,replaced};
};
test('canonical name makes differently cased claims collide',()=>{
 assert.deepEqual(normalizedUsername(' Aurora.Vesper '),{username:'Aurora.Vesper',usernameLower:'aurora.vesper'});
 assert.throws(()=>normalizedUsername('Aú'));assert.throws(()=>normalizedUsername('a/b'));
});
test('confirmation code is scrubbed and Pages prefix preserved',()=>{
 assert.deepEqual(run('https://example.github.io/second-dawn/?mode=verifyEmail&oobCode=code-test&apiKey=key&continueUrl=x'),{
  parsed:{kind:'confirm',code:'code-test',failed:false},replaced:'https://example.github.io/second-dawn/#entrar',
 });
});
test('missing password recovery code fails closed',()=>{
 assert.equal(run('https://example.github.io/second-dawn/?mode=resetPassword').parsed.failed,true);
});

test('return from Firebase-hosted reset goes to login without a fake expired-link error',()=>{
 assert.deepEqual(run('https://example.github.io/second-dawn/?sd_flow=recovery'),{
  parsed:null,replaced:'https://example.github.io/second-dawn/#entrar',
 });
});
