import {MIN_CHORD_SPAN} from './chord-timeline.mjs';
// Energy attacks are hints, not evidence of harmonic changes. No PCM leaves this device.
export function audioAttacks(buffer) {
 if(!buffer?.length)return [];
 const hop=Math.max(1,Math.round(buffer.sampleRate*.01)),frames=Math.ceil(buffer.length/hop),energy=new Float32Array(frames);
 for(let c=0;c<Math.min(2,buffer.numberOfChannels);c++){
  const data=buffer.getChannelData(c);
  for(let k=0;k<frames;k++){let sum=0,n=0;for(let i=k*hop;i<Math.min(data.length,(k+1)*hop);i+=Math.max(1,Math.floor(hop/160))){sum+=data[i]*data[i];n++;}energy[k]=Math.max(energy[k],Math.sqrt(sum/Math.max(1,n)));}
 }
 let maximum=0;for(const v of energy)maximum=Math.max(maximum,v);
 if(maximum<.0001)return [];
 const novelty=Array.from(energy,(v,i)=>Math.max(0,v-(energy[i-1]||0))),positive=novelty.filter(v=>v>maximum*.01).sort((a,b)=>a-b);
 const threshold=Math.max(maximum*.04,positive[Math.floor(positive.length*.55)]||0),out=[];
 for(let i=1;i<frames-1;i++)if(novelty[i]>=threshold&&novelty[i]>=novelty[i-1]&&novelty[i]>novelty[i+1]&&energy[i]>maximum*.03){
  const at=i*hop/buffer.sampleRate;if(!out.length||at-out.at(-1)>.04)out.push(at);
 }
 return out;
}
export function alignChordsForward(chords,duration,{delay=.25,attacks=null,window=.5}={}){
 if(!chords.length||!Number.isFinite(duration)||duration<=0)return chords;
 delay=Math.max(0,Math.min(2,Number(delay)||0));window=Math.max(.01,Math.min(2,Number(window)||.5));
 const times=new Array(chords.length);let upper=duration;
 for(let i=chords.length-1;i>=0;i--){
  const c=chords[i],minimum=Math.min(MIN_CHORD_SPAN,c.end-c.start),limit=Math.max(c.start,upper-minimum);
  let target=c.start+delay;
  if(attacks){let lo=0,hi=attacks.length;while(lo<hi){const mid=(lo+hi)>>1;if(attacks[mid]<=c.start+.001)lo=mid+1;else hi=mid;}
   const candidate=attacks[lo];target=Number.isFinite(candidate)&&candidate<=c.start+window&&candidate<=limit?candidate:c.start;
  }
  times[i]=Math.max(c.start,Math.min(target,limit));upper=times[i];
 }
 return chords.map((c,i)=>{
  const start=times[i],next=chords[i+1],contiguous=next&&Math.abs(c.end-next.start)<.001;
  const end=contiguous?times[i+1]:Math.min(duration,next?times[i+1]:duration,c.end+(start-c.start));
  return start===c.start&&end===c.end?c:{...c,start,end,timingEdited:true,originalStart:c.originalStart??c.start,originalEnd:c.originalEnd??c.end};
 });
}
export function setupChordAlignment(ctx,host){
 const details=document.createElement('details');details.className='chord-alignment';details.innerHTML='<summary>Sincronizar acordes</summary><p>Retrasa todos los inicios o busca el siguiente ataque de la onda. Los ataques pueden corresponder a otros instrumentos; escucha antes de aplicar.</p><label>Método<select data-method><option value="delay">Retrasar todos · 250 ms</option><option value="attacks">Siguiente ataque de la onda</option></select></label><label data-delay-label>Retraso (ms)<input data-delay type="number" value="250" min="0" max="2000" step="10"></label><label data-window-label hidden>Buscar hasta (ms)<input data-window type="number" value="500" min="10" max="2000" step="10"></label><button type="button" data-preview>Vista previa</button><button type="button" data-apply disabled>Aplicar ajuste</button><button type="button" data-undo disabled>Deshacer ajuste</button><p data-status role="status"></p>';
 host.append(details);const $=q=>details.querySelector(q),method=$('[data-method]'),status=$('[data-status]');let preview=null,undo=null,peakBuffer=null,attacks=[];
 function update(){const track=ctx.current();$('[data-preview]').disabled=!track?.analysis?.chords?.length||track.analysis.status==='running'||!ctx.buffer()||ctx.trial;
  $('[data-apply]').disabled=!preview||preview.track!==track||track.analysis?.chords!==preview.before||ctx.trial;
  $('[data-undo]').disabled=!undo||undo.track!==track||track.analysis?.chords!==undo.after||ctx.trial;
 }
 function invalidate(){preview=null;$('[data-apply]').disabled=true;status.textContent='Pulsa Vista previa para revisar el ajuste.';}
 method.onchange=()=>{$('[data-delay-label]').hidden=method.value!=='delay';$('[data-window-label]').hidden=method.value!=='attacks';invalidate();};
 for(const input of details.querySelectorAll('input'))input.oninput=invalidate;
 $('[data-preview]').onclick=()=>{const track=ctx.current(),before=track?.analysis?.chords;if(!before?.length||ctx.trial||track.analysis.status==='running')return;
  const buffer=ctx.buffer();if(method.value==='attacks'&&!buffer){status.textContent='Carga el audio para encontrar ataques.';return;}
  if(method.value==='attacks'&&peakBuffer!==buffer){peakBuffer=buffer;attacks=audioAttacks(buffer);}
  const after=alignChordsForward(before,ctx.duration(),method.value==='attacks'?{attacks,window:Number($('[data-window]').value)/1000}:{delay:Number($('[data-delay]').value)/1000});
  preview={track,before,after};const changed=after.filter((c,i)=>c.start!==before[i].start).length;
  status.textContent=`${changed} de ${before.length} inicios se moverán hacia adelante. `+after.slice(0,4).map((c,i)=>`${before[i].start.toFixed(3)} → ${c.start.toFixed(3)} s`).join(' · ');update();
 };
 $('[data-apply]').onclick=()=>{if(!preview||preview.track!==ctx.current()||preview.track.analysis.chords!==preview.before||ctx.trial)return;undo=preview;preview.track.analysis.chords=preview.after;preview=null;ctx.save();ctx.changed();status.textContent='Ajuste aplicado. Escucha los cambios; puedes deshacerlo mientras no hagas otras correcciones.';update();};
 $('[data-undo]').onclick=()=>{if(!undo||undo.track!==ctx.current()||undo.track.analysis.chords!==undo.after||ctx.trial)return;undo.track.analysis.chords=undo.before;undo=null;ctx.save();ctx.changed();status.textContent='Se recuperaron los tiempos anteriores.';update();};
 update();return {update};
}
