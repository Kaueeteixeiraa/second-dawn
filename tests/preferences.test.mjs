import test from 'node:test';
import assert from 'node:assert/strict';
import { DEFAULT_PREFERENCES,PREFERENCES_KEY,readPreferences,savePreferences,normalizePreferences,getVisualPreferences,getMixGain,getDialoguePreferences } from '../src/settings/preferences.ts';
test('saved settings use their own key and never write stories or authentication',()=>{
 const data=new Map([['save-01','story A'],['save-10','story B'],['second-dawn:login:identifier:v1','test']]);
 const store={getItem:k=>data.get(k),setItem:(k,v)=>data.set(k,v)};
 const next={...DEFAULT_PREFERENCES,music:32,lightMode:true};
 assert.equal(savePreferences(store,next),true);
 assert.deepEqual(readPreferences(store),next);
 assert.equal(data.get('save-01'),'story A');
 assert.equal(data.get('save-10'),'story B');
 assert.equal(data.get('second-dawn:login:identifier:v1'),'test');
 assert.equal(data.size,4);
 assert.ok(data.has(PREFERENCES_KEY));
});
test('invalid or unavailable preference data is handled safely',()=>{
 const bad=normalizePreferences({display:'borderless',resolution:1920,music:999,voices:-2,textSpeed:8,clouds:'yes',particles:false});
 assert.equal(bad.display,'window');assert.equal(bad.resolution,'1920');assert.equal(bad.music,100);
 assert.equal(bad.voices,0);assert.equal(bad.textSpeed,4);assert.equal(bad.clouds,true);assert.equal(bad.particles,false);
 assert.deepEqual(readPreferences({getItem:()=>'{'}),DEFAULT_PREFERENCES);
 assert.equal(savePreferences({setItem(){throw new Error('blocked');}},bad),false);
});
test('light, reduced motion and quality affect graphics without changing narration or audio',()=>{
 const light={...DEFAULT_PREFERENCES,lightMode:true,music:70,master:50,dialogueColor:'purple',textSpeed:4};
 const v=getVisualPreferences(light);
 assert.equal(v.light,true);assert.equal(v.particles,false);assert.equal(v.glow,false);assert.equal(v.clouds,true);
 assert.equal(getVisualPreferences({...light,reduceMotion:true}).clouds,false);
 assert.equal(getVisualPreferences({...light,noEffects:true}).minimal,true);
 assert.equal(getVisualPreferences({...DEFAULT_PREFERENCES,fps:'30'}).particles,false);
 assert.ok(getVisualPreferences({...light,resolution:'1280'}).density<1);
 assert.ok(Math.abs(getMixGain(light,'music')-.35)<.001);
 assert.equal(getDialoguePreferences(light).color,'purple');assert.equal(getDialoguePreferences(light).speed,4);
});
