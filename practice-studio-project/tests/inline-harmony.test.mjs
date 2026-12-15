import test from 'node:test';import assert from 'node:assert/strict';import {JSDOM} from 'jsdom';import {setupInlineHarmony} from '../src/inline-harmony.mjs';
test('inline deletion removes the real interval, supports undo and persists an entirely deleted manual timeline',()=>{
 const dom=new JSDOM('<div id="dropzone"></div>'),old=globalThis.document;globalThis.document=dom.window.document;
 try{
  const track={id:'a',analysis:{status:'ready',chords:[{start:0,end:3,chord:'C'}]}};
  const api=setupInlineHarmony({current:()=>track,position:()=>1,duration:()=>3,label:c=>c,save(){},changed(){}});api.tick();
  document.getElementById('inline-delete').click();assert.equal(track.analysis.chords.length,0);assert.equal(track.analysis.manualTimeline,true);assert.equal(document.getElementById('inline-undodelete').hidden,false);
  document.getElementById('inline-undodelete').click();assert.equal(track.analysis.chords[0].chord,'C');
  document.getElementById('inline-delete').click();document.getElementById('inline-add').click();document.getElementById('inline-chord-input').value='Dm9';document.getElementById('inline-chord-form').dispatchEvent(new dom.window.Event('submit',{cancelable:true}));assert.equal(track.analysis.chords[0].chord,'Dm9');
  track.analysis.chords=[{start:0,end:.5,chord:'N'},{start:.5,end:2,chord:'C'},{start:2,end:3,chord:'G'}];api.tick();document.getElementById('inline-delete').click();assert.equal(document.getElementById('inline-next').textContent,'Siguiente: G');
 }finally{dom.window.close();if(old===undefined)delete globalThis.document;else globalThis.document=old;}
});
