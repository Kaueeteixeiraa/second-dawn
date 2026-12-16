import test from 'node:test';
import assert from 'node:assert/strict';
import { ACCESSORY_COUNT, OPTION_LIMITS, colorPattern, decodeAppearance, defaultAppearance, encodeAppearance, nameCount, normalizeName, randomAppearance, toggleAccessory, validName } from '../src/creator/model.ts';
import { CharacterConflict, createSessionSaveRepository, assembleSlots } from '../src/saves/repository.ts';

const groups=['orelhas','rosto','pescoço','cabeça','cintura','peito','orelhas','rosto','cabeça','pescoço'];
test('names allow accented letters, hyphens and apostrophes without accepting markup',()=>{
  assert.equal(normalizeName('  Éva  D’Ávila  '),'Éva D’Ávila');
  assert.equal(nameCount(' Éva '),3);
  for(const n of ['Éva D’Ávila','Ana-Maria','O\'Neil','João da Silva'])assert.equal(validName(n),true);
  for(const n of ['A','-Luna','Caio2','<svg>','A'.repeat(21)])assert.equal(validName(n),false);
  assert.equal(validName('',true),true);
});
test('appearance round-trips with independent colors, explicit empty choices and schema version',()=>{
  const a={...defaultAppearance(),nose:9,eyes:6,horns:0,tail:0,hairColor:'#119944',skin:'#cbc0f0',accessories:{1:'#ffaaaa',2:'#af331d'}};
  assert.deepEqual(decodeAppearance(encodeAppearance(a)),a);
  assert.equal(decodeAppearance({...encodeAppearance(a),version:2}),null);
  assert.equal(decodeAppearance({...encodeAppearance(a),pose:10}),null);
  assert.equal(decodeAppearance({...encodeAppearance(a),main:'red'}),null);
});
test('same-area accessories replace one another; other layers are untouched by the choice',()=>{
 let a=defaultAppearance();a=toggleAccessory(a,0,groups);a=toggleAccessory(a,5,groups);a=toggleAccessory(a,6,groups);
 assert.equal(a.accessories[0],undefined);
 assert.ok(a.accessories[6]&&a.accessories[5]&&a.accessories[2]);
 a=toggleAccessory(a,5,groups);
 assert.equal(a.accessories[5],undefined);
 assert.equal(a.hair,defaultAppearance().hair);
});
test('random combinations stay within limits and accessories never overlap their own group',()=>{
 let seed=15477;
 const roll=()=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/2**32;};
 for(let i=0;i<500;i++){
  const a=randomAppearance(groups,roll);
  for(const [key,count] of Object.entries(OPTION_LIMITS))assert.ok(a[key]>=0&&a[key]<count);
  const selected=Object.keys(a.accessories).map(Number);
  assert.ok(selected.every(n=>n>=0&&n<ACCESSORY_COUNT&&colorPattern.test(a.accessories[n])));
  assert.equal(new Set(selected.map(n=>groups[n])).size,selected.length);
  assert.deepEqual(decodeAppearance(encodeAppearance(a)),a);
 }
});
test('draft and confirmation share one slot; concurrent or occupied writes fail',async()=>{
 const repo=createSessionSaveRepository();
 const input={status:'draft',name:'Éva D’Ávila',appearance:encodeAppearance(defaultAppearance())};
 const draft=await repo.saveCharacter('save-08',null,input);
 assert.equal(draft.creatorStatus,'draft');
 assert.deepEqual(await repo.load('save-08'),draft);
 await assert.rejects(()=>repo.saveCharacter('save-08',null,input),CharacterConflict);
 await assert.rejects(()=>repo.saveCharacter('save-08',{...draft,revision:0},input),CharacterConflict);
 const ready=await repo.saveCharacter('save-08',draft,{...input,status:'ready'});
 assert.equal(ready.creatorStatus,'ready');
 assert.equal(ready.revision,2);
 assert.equal(ready.chapter.title,'História não iniciada');
 assert.equal(assembleSlots(await repo.list()).filter(row=>row.campaign).length,1);
 await assert.rejects(()=>repo.saveCharacter('save-08',ready,{...input,status:'ready'}),CharacterConflict);
});
