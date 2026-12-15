import {insertChord} from './chord-timeline.mjs';
import {activeChordIndex} from './lv-chord-adapter.mjs';
export function setupInlineHarmony(ctx){
 const $=id=>document.getElementById(id),root=document.createElement('div');root.className='inline-harmony';root.setAttribute('aria-label','Acordes sobre el audio');
 root.innerHTML='<div class="inline-harmony-reading"><strong id="inline-chord">—</strong><span id="inline-next">Siguiente: —</span><button id="inline-add" type="button" disabled>Añadir acorde aquí</button><button id="inline-edit" type="button" disabled>Corregir acorde</button></div><form id="inline-chord-form" hidden><label>Acorde original<input id="inline-chord-input" maxlength="28" required placeholder="Cmaj7/E" /></label><button type="submit">Guardar</button><button id="inline-chord-cancel" type="button">Cancelar</button><p id="inline-chord-status" role="status"></p></form>';
 const wave=$('dropzone');wave.querySelector('.wave-heading')?.after(root);if(!root.parentNode)wave.prepend(root);
 let trackId=null,edit=null,last='';
 const rows=()=>ctx.current()?.analysis?.chords||[];
 function tick(){const track=ctx.current();if(track?.id!==trackId){trackId=track?.id;edit=null;$('inline-chord-form').hidden=true;}
 const chords=rows(),index=activeChordIndex(chords,ctx.position()),active=chords[index],next=chords[index+1],stamp=[trackId,active?.chord,next?.chord,ctx.label('C'),track?.analysis?.status].join('|');if(last===stamp)return;last=stamp;
 $('inline-chord').textContent=active?ctx.label(active.chord):track?.analysis?.status==='running'?'Analizando…':'—';$('inline-next').textContent='Siguiente: '+(next?ctx.label(next.chord):'—');$('inline-edit').disabled=!active||ctx.trial||track.analysis?.status==='running'; $('inline-add').disabled=!track||ctx.trial||track.analysis?.status==='running';
 }
 $('inline-add').onclick=()=>{edit={trackId,add:true,at:ctx.position()};$('inline-chord-input').value='';$('inline-chord-form').hidden=false;$('inline-chord-status').textContent='Nuevo acorde en el cursor. Cifrado original, antes de transportar.';$('inline-chord-input').focus();};
 $('inline-edit').onclick=()=>{const chords=rows(),chord=chords[activeChordIndex(chords,ctx.position())];if(!chord)return;edit={trackId,...chord};$('inline-chord-input').value=chord.chord;$('inline-chord-form').hidden=false;$('inline-chord-status').textContent='';$('inline-chord-input').focus();};
 $('inline-chord-cancel').onclick=()=>{$('inline-chord-form').hidden=true;edit=null;};
 $('inline-chord-form').onsubmit=e=>{e.preventDefault();const value=$('inline-chord-input').value.trim();if(!/^(?:N|[A-G][#b]?[A-Za-z0-9#b+()°ø/−-]{0,24})$/.test(value)){$('inline-chord-status').textContent='Usa un acorde como C, Am7, G/B o C7(b9).';return;}
 const track=ctx.current(),chords=rows();if(edit?.add&&track?.id===edit.trackId){const updated=insertChord(chords,edit.at,value,ctx.duration());if(updated===chords){$('inline-chord-status').textContent='Amplía la onda y elige un punto separado del siguiente cambio.';return;}track.analysis={...track.analysis,chords:updated,source:track.analysis?.source||'imported',status:track.analysis?.status||'pending'};ctx.save();$('inline-chord-form').hidden=true;edit=null;last='';tick();ctx.changed?.();return;}const index=chords.findIndex(c=>c.start===edit?.start&&c.end===edit?.end);if(!edit||track?.id!==edit.trackId||index<0){$('inline-chord-status').textContent='El análisis cambió. Selecciona de nuevo el acorde.';return;}
 track.analysis.chords=chords.map((c,i)=>i===index?{...c,chord:value,originalChord:c.originalChord||c.chord,edited:value!==(c.originalChord||c.chord)}:c);ctx.save();$('inline-chord-form').hidden=true;edit=null;last='';tick();ctx.changed?.();};
 return {tick};
}
export function waveformPeaks(buffer,bins=1800){
 if(!buffer)return[];const count=Math.min(buffer.length,bins),out=new Float32Array(count),step=buffer.length/count;
 for(let channel=0;channel<Math.min(2,buffer.numberOfChannels);channel++){const data=buffer.getChannelData(channel);for(let bin=0;bin<count;bin++){const end=Math.min(data.length,Math.floor((bin+1)*step));for(let i=Math.floor(bin*step);i<end;i+=Math.max(1,Math.floor(step/80)))out[bin]=Math.max(out[bin],Math.abs(data[i]));}}
 return out;
}
