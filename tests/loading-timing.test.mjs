import test from 'node:test';
import assert from 'node:assert/strict';
import {LOADING_DURATION_MS,startLoadingWindow} from '../src/loading/timing.ts';

test('completion has a five-second minimum and the callback fires only once',()=>{
  let scheduled, wait, calls=0;
  const clock={set(cb,ms){scheduled=cb;wait=ms;return 1;},clear(){}};
  startLoadingWindow(()=>calls++,clock);
  assert.equal(wait,5000);
  assert.equal(LOADING_DURATION_MS,5000);
  assert.equal(calls,0);
  scheduled();scheduled();
  assert.equal(calls,1);
});
test('unmount cancels the scheduled completion',()=>{
  let task,cancelled,calls=0;
  const clock={set(cb){task=cb;return 42;},clear(id){cancelled=id;}};
  const dispose=startLoadingWindow(()=>calls++,clock);
  dispose();task();
  assert.equal(cancelled,42);
  assert.equal(calls,0);
});
