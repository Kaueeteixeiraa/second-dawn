import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {initializeTestEnvironment,assertFails,assertSucceeds} from '@firebase/rules-unit-testing';
import {doc,getDoc,setDoc,writeBatch,serverTimestamp,updateDoc} from 'firebase/firestore';
test('enforces canonical unique claims and verified ownership against Firestore emulator',async()=>{
 const env=await initializeTestEnvironment({projectId:'demo-second-dawn',firestore:{rules:readFileSync('firestore.rules','utf8')}});
 try{
  await env.clearFirestore();
  const a=env.authenticatedContext('alice',{email_verified:false}).firestore(),
    aVerified=env.authenticatedContext('alice',{email_verified:true}).firestore(),
    b=env.authenticatedContext('bob',{email_verified:true}).firestore(),
    anon=env.unauthenticatedContext().firestore();
  function reserve(db,uid,name,lower=name.toLowerCase()){
   const batch=writeBatch(db);
   batch.set(doc(db,'users',uid),{username:name,usernameLower:lower,createdAt:serverTimestamp(),updatedAt:serverTimestamp()});
   batch.set(doc(db,'usernameClaims',lower),{uid,username:name});
   return batch.commit();
  }
  await assertFails(reserve(a,'alice','Alice','mixed-case'));
  await assertFails(setDoc(doc(a,'usernameClaims','rogue'),{uid:'alice',username:'rogue'}));
  const c=env.authenticatedContext('carol').firestore(),d=env.authenticatedContext('davi').firestore();
  const competing=await Promise.allSettled([reserve(c,'carol','Concorrente'),reserve(d,'davi','CONCORRENTE')]);
  assert.equal(competing.filter(result=>result.status==='fulfilled').length,1);
  await assertSucceeds(reserve(a,'alice','Aurora'));
  await assertFails(reserve(b,'bob','AURORA'));
  await assertSucceeds(reserve(b,'bob','Beatriz'));
  await assertFails(getDoc(doc(anon,'users','alice')));
  await assertFails(getDoc(doc(b,'users','alice')));
  await assertFails(getDoc(doc(b,'usernameClaims','aurora')));
  const row={slotNumber:1,storyName:'Capítulo',characterName:'Aurora',chapterId:'ep1',sceneId:'sc1',
   gameState:{chapterTitle:'Primeiro',appearance:{},choices:{},relationships:{},inventory:{},progress:{}},
   thumbnailUrl:null,createdAt:serverTimestamp(),updatedAt:serverTimestamp(),revision:1};
  await assertFails(setDoc(doc(a,'users/alice/saves/save-01'),row));
  await assertFails(setDoc(doc(aVerified,'users/alice/saves/save-11'),{...row,slotNumber:11}));
  await assertFails(setDoc(doc(aVerified,'users/alice/saves/save-02'),row));
  await assertFails(setDoc(doc(aVerified,'users/alice/saves/save-01'),{...row,userId:'bob'}));
  await assertSucceeds(setDoc(doc(aVerified,'users/alice/saves/save-01'),row));
  await assertSucceeds(setDoc(doc(aVerified,'users/alice/saves/save-02'),{...row,slotNumber:2,storyName:'Outra história'}));
  await assertFails(getDoc(doc(b,'users/alice/saves/save-01')));
  await assertFails(getDoc(doc(anon,'users/alice/saves/save-01')));
  await assertFails(updateDoc(doc(b,'users/alice/saves/save-01'),{storyName:'Outra'}));
  await assertSucceeds(updateDoc(doc(aVerified,'users/alice/saves/save-01'),{storyName:'Nova',updatedAt:serverTimestamp(),revision:2}));
  assert.equal((await getDoc(doc(aVerified,'users/alice/saves/save-02'))).data().storyName,'Outra história');
 }finally{await env.cleanup();}
});
