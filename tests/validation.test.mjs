import test from 'node:test';
import assert from 'node:assert/strict';
import { validate } from '../src/auth/validation.ts';
import { previewAuth } from '../src/auth/service.ts';
const blank={identifier:'',username:'',email:'',password:'',confirm:'',terms:false};
const full={identifier:'Aurora',username:'Aurora.Vesper',email:'aurora@example.test',password:'Teste2027!',confirm:'Teste2027!',terms:true};
test('login validates empty fields and accepts email or username',()=>{
 assert.deepEqual(Object.keys(validate('entrar',blank)).sort(),['identifier','password']);
 assert.deepEqual(validate('entrar',full),{});
 assert.deepEqual(validate('entrar',{...full,identifier:full.email}),{});
 assert.ok(validate('entrar',{...full,identifier:'x@'}).identifier);
});
test('signup validates username, email, password, confirmation and terms',()=>{
 assert.equal(Object.keys(validate('criar-conta',blank)).length,5);
 assert.ok(validate('criar-conta',{...full,username:'x'}).username);
 assert.ok(validate('criar-conta',{...full,email:'x@y'}).email);
 assert.ok(validate('criar-conta',{...full,password:'short'}).password);
 assert.ok(validate('criar-conta',{...full,confirm:'n'}).confirm);
 assert.ok(validate('criar-conta',{...full,terms:false}).terms);
 assert.deepEqual(validate('criar-conta',full),{});
});
test('password recovery asks only for a valid email',()=>{
 assert.deepEqual(Object.keys(validate('recuperar',blank)),['email']);
 assert.deepEqual(validate('recuperar',{...blank,email:full.email}),{});
});
test('no auth action reports success without a backend',async()=>{
 for(const result of await Promise.all([previewAuth.signIn(full),previewAuth.signUp(full),previewAuth.recover(full)]))
 assert.equal(result.status,'unavailable');
});
