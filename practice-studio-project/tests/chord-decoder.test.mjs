import test from'node:test';import assert from'node:assert/strict';import{decodeRaw}from'../src/vendor/lv-chordia/decoder.js';import{decodeAdaptive}from'../src/chord-decoder.mjs';
test('default sensitivity is identical to the upstream decoder and stronger stability suppresses brief weak changes',()=>{
 const frames=30,shapes=[[frames,2],[frames,2],[frames,1],[frames,1],[frames,1],[frames,1]],template=[{name:'N',array:[0,-2,-1,-1,-1,-1]},{name:'C:maj',array:[1,-2,-1,-1,-1,-1]}];
 const probs=[Float32Array.from({length:frames*2},(_,i)=>{const t=i>>1,alternate=t>=10&&t<15;return i%2?(alternate?.99:.01):(alternate?.01:.99);}),new Float32Array(frames*2).fill(.5),...Array.from({length:4},()=>new Float32Array(frames).fill(1))];
 assert.deepEqual(decodeAdaptive(probs,shapes,template,30),decodeRaw(probs,shapes,template));
 const detailed=decodeAdaptive(probs,shapes,template,10),stable=decodeAdaptive(probs,shapes,template,60);assert.ok(detailed.length>stable.length);assert.throws(()=>decodeAdaptive(probs,shapes,template,0));
});
