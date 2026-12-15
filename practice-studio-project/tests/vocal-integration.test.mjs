import test from'node:test';import assert from'node:assert/strict';import{JSDOM}from'jsdom';import{setupVocal}from'../src/vocal.mjs';
test('vocal workflow analyzes a complete local solo-voice recording with real pitch detection and can save its observed range',async()=>{
 const dom=new JSDOM('<button id="openVocal"></button><body></body>',{url:'https://studio.example'});
 const keys=['window','document','localStorage','navigator','Option','cancelAnimationFrame','requestAnimationFrame','devicePixelRatio','confirm'];const old=Object.fromEntries(keys.map(k=>[k,Object.getOwnPropertyDescriptor(globalThis,k)]));
 Object.assign(dom.window.HTMLCanvasElement.prototype,{getContext:()=>null});
 for(const [key,value]of Object.entries({window:dom.window,document:dom.window.document,localStorage:dom.window.localStorage,navigator:dom.window.navigator,Option:dom.window.Option,cancelAnimationFrame:()=>{},requestAnimationFrame:()=>0,devicePixelRatio:1,confirm:()=>true}))Object.defineProperty(globalThis,key,{value,writable:true,configurable:true});
 const rate=44100,notes=[48,55,60,67],samples=Float32Array.from({length:rate*6},(_,i)=>.3*Math.sin(2*Math.PI*440*2**((notes[Math.min(3,Math.floor(i/rate/1.5))]-69)/12)*i/rate));
 class Context{state='suspended';async decodeAudioData(){return{sampleRate:rate,duration:6,length:samples.length,numberOfChannels:1,getChannelData:()=>samples};}async close(){this.state='closed';}}
 dom.window.AudioContext=Context;
 try{const api=setupVocal();const result=await api.analyzeFile({size:100,arrayBuffer:async()=>new ArrayBuffer(2)});assert.deepEqual(result,{low:48,high:67});assert.match(document.getElementById('vocal-answer').textContent,/C3/);assert.match(document.getElementById('vocal-answer').textContent,/G4/);document.getElementById('vocal-save').click();assert.equal(JSON.parse(localStorage.getItem('schneider-vocal-history-v1'))[0].low,48);api.stop();}
 finally{dom.window.close();for(const key of keys){if(old[key])Object.defineProperty(globalThis,key,old[key]);else delete globalThis[key];}}
});
