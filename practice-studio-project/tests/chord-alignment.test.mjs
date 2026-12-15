import test from 'node:test';import assert from 'node:assert/strict';
import {alignChordsForward,audioAttacks} from '../src/chord-alignment.mjs';
import {deleteChord} from '../src/chord-timeline.mjs';
import {analysisData} from '../src/validation.mjs';import {preserveCorrections} from '../src/lv-chord-adapter.mjs';
const rows=[{start:0,end:1,chord:'C'},{start:1,end:2,chord:'F'},{start:2,end:3,chord:'G'}];
test('global250ms delay moves every start forward, keeps adjacent ends together and clips the final tail',()=>{
 const a=alignChordsForward(rows,3);assert.deepEqual(a.map(c=>c.start),[.25,1.25,2.25]);assert.deepEqual(a.map(c=>c.end),[1.25,2.25,3]);assert.equal(rows[0].start,0);assert.equal(a[1].timingEdited,true);
});
test('attack alignment only moves forwards within the search window, without crossing close boundaries',()=>{
 const a=alignChordsForward(rows,3,{attacks:[.2,.9,1.2,1.8,2.6],window:.4});assert.deepEqual(a.map(c=>c.start),[.2,1.2,2]);assert.deepEqual(a.map(c=>c.end),[1.2,2,3]);
 const tight=[{start:0,end:.02,chord:'C'},{start:.02,end:.04,chord:'F'}];
 const b=alignChordsForward(tight,.04);assert.ok(b[0].start>=0&&b[0].end<=b[1].start&&b[1].start>=.02&&b[1].end<=.04);
});
test('real energy attack extraction handles silence and finds a forward onset instead of a stationary tone maximum',()=>{
 const sr=10000,data=new Float32Array(sr);for(let i=2030;i<3200;i++)data[i]=.8;
 const attacks=audioAttacks({length:data.length,sampleRate:sr,numberOfChannels:1,getChannelData:()=>data});assert.ok(attacks.some(t=>t>=.19&&t<=.22));
 assert.deepEqual(audioAttacks({length:sr,sampleRate:sr,numberOfChannels:1,getChannelData:()=>new Float32Array(sr)}),[]);
});
test('deletion removes its interval without falsely extending adjacent chords and can preserve an empty manual timeline',()=>{
 const a=deleteChord(rows,1);assert.deepEqual(a.map(c=>[c.start,c.end,c.chord]),[[0,1,'C'],[2,3,'G']]);assert.equal(rows.length,3);
 const manual=analysisData({chords:[],manualTimeline:true},3);assert.equal(manual.manualTimeline,true);assert.deepEqual(preserveCorrections(manual,{chords:rows}).chords,[]);
});

test('alignment preview does not mutate audio timeline; apply and undo preserve later manual edits',async()=>{
 const {JSDOM}=await import('jsdom'),{setupChordAlignment}=await import('../src/chord-alignment.mjs');
 const dom=new JSDOM('<main></main>'),old=globalThis.document;globalThis.document=dom.window.document;
 try{
  const track={analysis:{status:'ready',chords:rows}},host=document.querySelector('main');let saved=0;
  setupChordAlignment({current:()=>track,buffer:()=>({duration:3}),duration:()=>3,trial:false,save:()=>saved++,changed(){}},host);
  host.querySelector('[data-preview]').click();assert.equal(track.analysis.chords,rows);host.querySelector('[data-apply]').click();assert.equal(track.analysis.chords[0].start,.25);assert.equal(saved,1);
  host.querySelector('[data-undo]').click();assert.equal(track.analysis.chords,rows);
  host.querySelector('[data-preview]').click();const manual=[...rows];track.analysis.chords=manual;host.querySelector('[data-apply]').click();assert.equal(track.analysis.chords,manual);
 }finally{dom.window.close();if(old===undefined)delete globalThis.document;else globalThis.document=old;}
});
