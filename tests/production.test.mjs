import test from 'node:test';
import assert from 'node:assert/strict';
import {isPublicSupabaseKey,takeEmailCallback} from '../src/auth/clientConfig.ts';
const b64=value=>Buffer.from(JSON.stringify(value)).toString('base64url');
test('accepts publishable and anonymous keys, rejects administrative keys',()=>{
 const jwt=role=>b64({alg:'HS256'})+'.'+b64({role})+'.signature';
 assert.equal(isPublicSupabaseKey('sb_publishable_example_key_for_tests'),true);
 assert.equal(isPublicSupabaseKey(jwt('anon')),true);
 assert.equal(isPublicSupabaseKey(jwt('service_role')),false);
 assert.equal(isPublicSupabaseKey('sb_secret_example_key_for_tests'),false);
});
test('confirmation strips all callback secrets and preserves the Pages subdirectory',()=>{
 let replaced;
 const result=takeEmailCallback({href:'https://example.github.io/second-dawn/?sd_flow=confirm&code=code-test#access_token=token-test'},{
  replaceState(_a,_b,url){replaced=String(url);}
 });
 assert.equal(replaced,'https://example.github.io/second-dawn/#entrar');
 assert.equal(result.kind,'confirm');
 assert.equal(result.failed,false);
});
test('recovery error does not leak an error fragment into navigation',()=>{
 let replaced;
 const result=takeEmailCallback({href:'https://example.github.io/second-dawn/?sd_flow=recovery#error=access_denied&error_description=test'},{
  replaceState(_a,_b,url){replaced=String(url);}
 });
 assert.equal(result.failed,true);
 assert.equal(replaced,'https://example.github.io/second-dawn/#entrar');
});
