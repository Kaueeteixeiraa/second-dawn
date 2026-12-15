import test from 'node:test';
import assert from 'node:assert/strict';
import { registrationArrival, getRememberedIdentifier, rememberIdentifier, rememberedIdentifierKey } from '../src/auth/flow.ts';

test('signup redirects only for a successful provider response, with email and never password',()=>{
 const email=' aurora@example.test ';
 assert.equal(registrationArrival(email,{status:'unavailable',message:''}),null);
 assert.equal(registrationArrival(email,{status:'error',message:''}),null);
 const success=registrationArrival(email,{status:'success',message:''});
 assert.equal(success.email,'aurora@example.test');
 assert.deepEqual(Object.keys(success).sort(),['email','message']);
 assert.match(success.message,/Agora você pode entrar/);
 assert.match(registrationArrival(email,{status:'success',message:'',requiresEmailConfirmation:true}).message,/Confirme seu e-mail/);
});
test('persistence is opt-in and only stores the identifier',()=>{
 const map=new Map(), store={getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,v),removeItem:k=>map.delete(k)};
 assert.equal(getRememberedIdentifier(store),'');
 rememberIdentifier(store,'  Aurora.Vesper  ',true);
 assert.deepEqual([...map],[[rememberedIdentifierKey,'Aurora.Vesper']]);
 rememberIdentifier(store,'Aurora.Vesper',false);
 assert.equal(getRememberedIdentifier(store),'');
});
test('a blocked preference store does not break auth',()=>{
 const no=()=>{throw Error('blocked')};const store={getItem:no,setItem:no,removeItem:no};
 assert.equal(getRememberedIdentifier(store),'');
 assert.doesNotThrow(()=>rememberIdentifier(store,'user',true));
});
