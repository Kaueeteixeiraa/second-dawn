import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {initializeTestEnvironment,assertFails,assertSucceeds} from '@firebase/rules-unit-testing';
import {doc,getDoc,deleteDoc,setDoc,writeBatch,serverTimestamp,updateDoc} from 'firebase/firestore';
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
  const target='users/alice/saves/save-01';
  await assertSucceeds(setDoc(doc(b,'users/bob/saves/save-01'),{...row,storyName:'História do Bob'}));
  await assertFails(deleteDoc(doc(b,target)));
  await assertFails(deleteDoc(doc(a,target)));
  await assertFails(deleteDoc(doc(anon,target)));
  await assertFails(deleteDoc(doc(aVerified,'users/alice')));
  await assertFails(deleteDoc(doc(aVerified,'users/alice/saves/save-11')));
  await assertSucceeds(deleteDoc(doc(aVerified,target)));
  assert.equal((await getDoc(doc(aVerified,target))).exists(),false);
  assert.equal((await getDoc(doc(aVerified,'users/alice/saves/save-02'))).data().storyName,'Outra história');
  assert.equal((await getDoc(doc(b,'users/bob/saves/save-01'))).data().storyName,'História do Bob');
  assert.equal((await getDoc(doc(aVerified,'users/alice'))).exists(),true);

  const appearance={
    version:1,body:1,pose:2,hair:0,eyes:3,nose:0,mouth:1,horns:2,tail:2,outfit:6,pupils:0,
    skin:'#f6c3b8',hairColor:'#ffc6d4',eyeColor:'#ffc052',hornColor:'#98223e',tailColor:'#a81e38',main:'#641129',trim:'#eac078',
    a0:null,a1:null,a2:'#e9bb73',a3:null,a4:null,a5:null,a6:null,a7:null,a8:null,a9:null,
  };
  const characterState={chapterTitle:'História não iniciada',appearance,choices:{},relationships:{},inventory:{},progress:{}};
  const draft={...row,slotNumber:8,characterName:'',chapterId:'antes-da-historia',sceneId:'protagonista',gameState:characterState,creatorStatus:'draft'};
  const draftPath='users/alice/saves/save-08', draftRef=doc(aVerified,draftPath);
  await assertFails(setDoc(doc(b,draftPath),draft));
  await assertFails(setDoc(draftRef,{...draft,gameState:{...characterState,appearance:{...appearance,pose:10}}}));
  await assertFails(setDoc(draftRef,{...draft,gameState:{...characterState,appearance:{...appearance,a9:'#ffffff'}}}));
  await assertSucceeds(setDoc(draftRef,draft));
  await assertFails(updateDoc(draftRef,{creatorStatus:'ready',characterName:'A',revision:2,updatedAt:serverTimestamp()}));
  await assertFails(updateDoc(draftRef,{creatorStatus:'ready',characterName:'<svg>',revision:2,updatedAt:serverTimestamp()}));
  await assertFails(updateDoc(doc(b,draftPath),{creatorStatus:'ready',characterName:'Luna',revision:2,updatedAt:serverTimestamp()}));
  await assertSucceeds(updateDoc(draftRef,{creatorStatus:'ready',characterName:'Éva D’Ávila',revision:2,updatedAt:serverTimestamp()}));
  await assertFails(updateDoc(draftRef,{creatorStatus:'draft',revision:3,updatedAt:serverTimestamp()}));
  await assertFails(updateDoc(draftRef,{characterName:'Outra',revision:3,updatedAt:serverTimestamp()}));
  await assertFails(updateDoc(draftRef,{'gameState.appearance.hair':7,revision:3,updatedAt:serverTimestamp()}));
  assert.equal((await getDoc(draftRef)).data().characterName,'Éva D’Ávila');
 }finally{await env.cleanup();}
});
