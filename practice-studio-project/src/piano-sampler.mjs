// Actual Salamander acoustic-piano recordings; author/license retained in the build.
export class PianoSampler {
  constructor() { this.buffers=new WeakMap(); }
  async createVoice(ctx,midi) {
    this.manifest ||= fetch(new URL('./piano-assets.json',import.meta.url)).then(r=>{if(!r.ok)throw Error('No se pudo cargar el piano. Recarga e inténtalo otra vez.');return r.json();});
    const {samples}=await this.manifest;
    const sample=samples.reduce((a,b)=>Math.abs(b.midi-midi)<Math.abs(a.midi-midi)?b:a);
    let cache=this.buffers.get(ctx);if(!cache){cache=new Map();this.buffers.set(ctx,cache);}
    if(!cache.has(sample.file))cache.set(sample.file,(async()=>{
      const r=await fetch(new URL('./assets/piano/'+sample.file,import.meta.url));if(!r.ok)throw Error('No se pudo cargar el sonido de piano. Reintenta.');
      const bytes=await r.arrayBuffer();
      const digest=[...new Uint8Array(await crypto.subtle.digest('SHA-256',bytes))].map(n=>n.toString(16).padStart(2,'0')).join('');
      if(digest!==sample.sha256)throw Error('Archivo de piano dañado. Recarga la página.');
      return ctx.decodeAudioData(bytes);
    })().catch(error=>{cache.delete(sample.file);throw error;}));
    const buffer=await cache.get(sample.file),source=ctx.createBufferSource();
    source.buffer=buffer;source.playbackRate.value=2**((midi-sample.midi)/12);return source;
  }
}
