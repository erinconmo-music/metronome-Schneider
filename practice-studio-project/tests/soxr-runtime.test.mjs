import test from 'node:test';import assert from 'node:assert/strict';import{createHash}from'node:crypto';import{readFile}from'node:fs/promises';
import factory from'../src/vendor/wls-soxr/soxr-factory.mjs';import{WASM_BASE64,SHA256}from'../src/vendor/wls-soxr/wasm-base64.mjs';import{SOXR_SHA256}from'../src/vendor/wls-soxr/identity.mjs';import{createSoxr}from'../src/vendor/lv-chordia/soxr.js';
test('rebuilt libsoxr has verified identity and matches independent original-runtime impulse/noise fixtures',async()=>{
 const binary=Buffer.from(WASM_BASE64,'base64');assert.equal(createHash('sha256').update(binary).digest('hex'),SHA256);assert.equal(SHA256,SOXR_SHA256);
 const resample=await createSoxr(async options=>{const m=await factory(options);m.AsciiToString=m.UTF8ToString;return m;},binary,{expectedSha256:SHA256});
 const reference=JSON.parse(await readFile(new URL('./fixtures/soxr-reference.json',import.meta.url),'utf8'));
 for(const entry of reference.results.filter(x=>['impulse','noise'].includes(x.type))){let seed=17;const input=Float32Array.from({length:entry.length},(_,i)=>{if(entry.type==='impulse')return i===0?1:0;seed=(1664525*seed+1013904223)>>>0;return seed/4294967296-.5;});const output=resample(input);assert.equal(output.length,entry.output);assert.equal(createHash('sha256').update(new Uint8Array(output.buffer)).digest('hex'),entry.sha256);}
});
