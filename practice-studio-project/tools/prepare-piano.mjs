import {readFile,writeFile,mkdir,cp}from'node:fs/promises';import{createHash}from'node:crypto';
export async function preparePiano(){
 const manifest=JSON.parse(await readFile('src/piano-assets.json','utf8'));await mkdir('.data/piano-assets',{recursive:true});await mkdir('dist/assets/piano',{recursive:true});
 const digest=b=>createHash('sha256').update(b).digest('hex');
 await Promise.all(manifest.samples.map(async sample=>{
  const path='.data/piano-assets/'+sample.file;let bytes;try{bytes=await readFile(path);}catch{}
  if(!bytes||digest(bytes)!==sample.sha256){const r=await fetch(sample.url,{signal:AbortSignal.timeout(60000)});if(!r.ok)throw Error('Piano download failed: '+r.status);bytes=Buffer.from(await r.arrayBuffer());if(digest(bytes)!==sample.sha256)throw Error('Piano integrity mismatch');await writeFile(path,bytes);}
  await cp(path,'dist/assets/piano/'+sample.file);
 }));
 await writeFile('dist/assets/piano/NOTICE.txt',`Salamander Grand Piano by Alexander Holm. CC BY 3.0. Source: https://github.com/Tonejs/audio/tree/${manifest.revision}/salamander . License: https://creativecommons.org/licenses/by/3.0/ . Original recordings unchanged; playback may repitch/envelope them.\n`);
}
