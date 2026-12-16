import test from 'node:test';
import assert from 'node:assert/strict';
import {SLOT_IDS,assembleSlots,createSessionSaveRepository} from '../src/saves/repository.ts';
const campaign=(storyName,choice,affinity)=>({
 storyName,character:{name:storyName,appearance:{hair:'preto'}},
 chapter:{id:'cap-1',title:'Capítulo 1',sceneId:'scene-1'},
 choices:{door:choice},relationships:{eve:{status:'conhecida',affinity}},
 inventory:{key:1},progress:{introduced:true},updatedAt:'2027-01-01T12:00:00.000Z'
});
test('ten permanent empty slots, no fabricated campaigns',()=>{
 const slots=assembleSlots([]);
 assert.equal(slots.length,10);
 assert.equal(new Set(SLOT_IDS).size,10);
 assert.deepEqual(slots.map(s=>s.id),Array.from({length:10},(_,i)=>'save-'+String(i+1).padStart(2,'0')));
 assert.ok(slots.every(s=>s.campaign===null));
});
test('new and existing campaigns stay independent, including nested data and revisions',async()=>{
 const saves=createSessionSaveRepository();
 await saves.create('save-01',campaign('A','abrir',4));
 await saves.create('save-02',campaign('B','esperar',1));
 await assert.rejects(()=>saves.create('save-01',campaign('C','sair',0)),/já contém/);
 const copied=await saves.load('save-01');
 copied.character.appearance.hair='branco';
 copied.choices.door='sair';
 copied.relationships.eve.affinity=8;
 copied.inventory.key=20;
 assert.equal((await saves.load('save-01')).choices.door,'abrir');
 await saves.update('save-01',copied.revision,copied);
 await assert.rejects(()=>saves.update('save-01',copied.revision,copied),/alterado/);
 const second=await saves.load('save-02');
 assert.equal(second.character.appearance.hair,'preto');
 assert.equal(second.choices.door,'esperar');
 assert.equal(second.relationships.eve.affinity,1);
 assert.equal(second.inventory.key,1);
 assert.equal(second.revision,1);
 assert.equal((await createSessionSaveRepository().list()).length,0);
});
test('removing a save leaves the other nine and does not remove a changed revision',async()=>{
 const saves=createSessionSaveRepository();
 for(const id of SLOT_IDS)await saves.create(id,campaign(id,'abrir',4));
 const expected=await saves.load('save-04');
 const next=await saves.update('save-04',expected.revision,campaign('alterado','sair',2));
 await assert.rejects(()=>saves.remove('save-04',expected),/alterado/);
 await assert.rejects(()=>saves.remove('save-11',next),/inválido/);
 await saves.remove('save-04',next);
 await saves.remove('save-04',next);
 assert.equal(await saves.load('save-04'),null);
 assert.deepEqual((await saves.list()).map(r=>r.slotId),SLOT_IDS.filter(id=>id!=='save-04'));
});
