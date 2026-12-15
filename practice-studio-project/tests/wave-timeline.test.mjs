import test from 'node:test';import assert from 'node:assert/strict';import {JSDOM} from 'jsdom';
import {setupWaveTimeline} from '../src/wave-timeline.mjs';
test('Ctrl-drag saves precise chord timing once, cancellation rolls back and markers move independently',()=>{
 const dom=new JSDOM('<div id="dropzone"><canvas tabindex="0"></canvas></div>');const old=globalThis.document;globalThis.document=dom.window.document;
 try{
 const canvas=document.querySelector('canvas');let captured=false,saves=0;
 canvas.setPointerCapture=()=>captured=true;canvas.hasPointerCapture=()=>captured;canvas.releasePointerCapture=()=>captured=false;
 canvas.getBoundingClientRect=()=>({width:100});
 let node={kind:'chord',index:1,at:5},track={id:'a',duration:10,analysis:{status:'ready',chords:[{start:0,end:5,chord:'C'},{start:5,end:10,chord:'G'}]}},s={marks:[{id:'m',at:2,name:'Verso'}]};
 const editor=setupWaveTimeline({wave:{canvas,zoom:1,hitNode:()=>node},current:()=>track,settings:()=>s,duration:()=>10,trial:false,pause(){},seek(){},save:()=>saves++,draw(){},marksChanged(){}});
 function fire(type,x){const e=new dom.window.Event(type,{bubbles:true,cancelable:true});Object.assign(e,{clientX:x,clientY:7,pointerId:1,button:0,ctrlKey:true});canvas.dispatchEvent(e);}
 fire('pointerdown',50);fire('pointermove',60);fire('pointerup',60);
 assert.equal(track.analysis.chords[1].start,5.1);assert.equal(saves,1);
 node={kind:'chord',index:1,at:5.1};fire('pointerdown',50);fire('pointermove',70);fire('pointercancel',70);
 assert.equal(track.analysis.chords[1].start,5.1);assert.equal(saves,1);
 node={kind:'mark',id:'m',at:2};fire('pointerdown',50);fire('pointermove',60);fire('pointerup',60);
 assert.equal(s.marks[0].at,2.1);assert.equal(track.analysis.chords[1].start,5.1);assert.equal(saves,2);
 const input=document.querySelector('.timeline-adjust input');input.value='2.345';input.dispatchEvent(new dom.window.Event('change'));assert.equal(s.marks[0].at,2.345);
 node={kind:'chord',index:1,at:5.1};fire('pointerdown',50);fire('pointerup',50);track.analysis.chords=[...track.analysis.chords];editor.refresh();assert.equal(input.disabled,true);
 }finally{dom.window.close();if(old===undefined)delete globalThis.document;else globalThis.document=old;}
});

test('empty studio initializes timing tools safely before any audio is selected',()=>{
 const dom=new JSDOM('<div id="dropzone"><canvas></canvas></div>');const old=globalThis.document;globalThis.document=dom.window.document;
 try{setupWaveTimeline({wave:{canvas:document.querySelector('canvas')},current:()=>null,settings:()=>({marks:[]})});assert.equal(document.querySelector('.timeline-adjust input').disabled,true);}
 finally{dom.window.close();if(old===undefined)delete globalThis.document;else globalThis.document=old;}
});
