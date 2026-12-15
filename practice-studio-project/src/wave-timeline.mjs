import {moveChordStart,dragTime} from './chord-timeline.mjs';

export function setupWaveTimeline(ctx) {
  const canvas=ctx.wave.canvas, panel=document.createElement('div');
  panel.className='timeline-adjust';
  panel.innerHTML='<span>Arrastra un nodo · Ctrl: ajuste fino</span><button type="button" data-prev aria-label="Seleccionar punto anterior">‹</button><button type="button" data-next aria-label="Seleccionar punto siguiente">›</button><label>Inicio (s)<input type="number" min="0" step="0.001" disabled aria-label="Tiempo del punto seleccionado en segundos"></label><button type="button" data-minus disabled aria-label="Adelantar punto 10 milisegundos">−10 ms</button><button type="button" data-plus disabled aria-label="Retrasar punto 10 milisegundos">+10 ms</button><output role="status" aria-live="polite">Selecciona un nodo</output>';
  canvas.closest('#dropzone').append(panel);
  const input=panel.querySelector('input'),out=panel.querySelector('output');
  let selected=null,drag=null;
  const current=()=>ctx.current(), chords=()=>current()?.analysis?.chords||[];
  let observedChords=chords();
  function editable(){return current()&&current().analysis?.status!=='running'&&!ctx.trial;}
  function points(){return [...chords().map((c,index)=>({kind:'chord',index,at:c.start})),...ctx.settings().marks.map(m=>({kind:'mark',id:m.id,at:m.at}))].sort((a,b)=>a.at-b.at);}
  function active(){if(!selected||selected.trackId!==current()?.id)return null;return selected.kind==='chord'?chords()[selected.index]?.start:ctx.settings().marks.find(m=>m.id===selected.id)?.at;}
  function refresh(){
    if(chords()!==observedChords){selected=null;observedChords=chords();}
    const at=active(); if(at==null)selected=null;
    input.disabled=!selected||!editable();
    for(const b of panel.querySelectorAll('[data-minus],[data-plus]'))b.disabled=input.disabled;
    for(const b of panel.querySelectorAll('[data-prev],[data-next]'))b.disabled=!editable()||!(chords().length+ctx.settings().marks.length);
    if(document.activeElement!==input)input.value=at==null?'':at.toFixed(3);
    if(!selected&&out.textContent!=='Selecciona un nodo')out.textContent='Selecciona un nodo';
  }
  function select(node){selected={...node,trackId:current()?.id};out.textContent=node.kind==='mark'?'Marcador seleccionado':'Inicio de acorde seleccionado';refresh();}
  function change(value,original=null){
    if(!editable()||!selected||!Number.isFinite(value)||selected.trackId!==current()?.id)return;
    if(selected.kind==='chord'){
      current().analysis.chords=moveChordStart(original?.chords||chords(),selected.index,value,ctx.duration());
    }else{
      const at=Math.max(0,Math.min(ctx.duration(),value));
      ctx.settings().marks=ctx.settings().marks.map(m=>m.id===selected.id?{...m,at}:m);
    }
    observedChords=chords();refresh();ctx.draw();
  }
  function commit(){if(!selected||selected.trackId!==current()?.id)return;ctx.save();ctx.marksChanged();const at=active();if(at!=null){out.textContent=`${selected.kind==='mark'?'Marcador':'Acorde'}: ${at.toFixed(3)} s`;input.value=at.toFixed(3);}}
  function finish(cancel=false){
    if(!drag)return;
    const old=drag;drag=null;
    if(cancel&&selected?.trackId===current()?.id){current().analysis&&(current().analysis.chords=old.chords);ctx.settings().marks=old.marks;observedChords=chords();ctx.draw();}
    if(canvas.hasPointerCapture(old.pointerId))canvas.releasePointerCapture(old.pointerId);
    canvas.style.cursor=''; if(!cancel)commit();else refresh();
  }
  canvas.addEventListener('pointerdown',e=>{
    const node=ctx.wave.hitNode(e.clientX,e.clientY);if(!node){selected=null;refresh();return;}if(!editable()||(e.button!==0&&!e.ctrlKey))return;
    e.preventDefault();e.stopImmediatePropagation();ctx.pause();select(node);
    const rect=canvas.getBoundingClientRect();
    drag={pointerId:e.pointerId,x:e.clientX,time:node.at,span:ctx.duration()/ctx.wave.zoom,width:rect.width,fine:e.ctrlKey||e.metaKey,chords:chords(),marks:ctx.settings().marks};
    canvas.setPointerCapture(e.pointerId);canvas.focus();canvas.style.cursor='grabbing';
  },true);
  canvas.addEventListener('pointermove',e=>{
    if(!drag){canvas.style.cursor=ctx.wave.hitNode(e.clientX,e.clientY)?'ew-resize':'';return;}
    e.preventDefault();e.stopImmediatePropagation();
    change(dragTime(drag.time,e.clientX-drag.x,drag.span,drag.width,drag.fine||e.ctrlKey||e.metaKey),drag);
  },true);
  canvas.addEventListener('pointerup',e=>{if(drag){e.preventDefault();e.stopImmediatePropagation();finish();}},true);
  canvas.addEventListener('pointercancel',()=>finish(true));
  canvas.addEventListener('lostpointercapture',()=>finish(true));
  canvas.addEventListener('contextmenu',e=>{if(ctx.wave.hitNode(e.clientX,e.clientY))e.preventDefault();});
  canvas.addEventListener('keydown',e=>{
    if(e.key==='Escape'&&drag){e.preventDefault();e.stopImmediatePropagation();finish(true);return;}
    if(selected&&['ArrowLeft','ArrowRight'].includes(e.key)){
      e.preventDefault();e.stopImmediatePropagation();change(active()+(e.key==='ArrowLeft'?-1:1)*(e.ctrlKey||e.metaKey?0.01:0.1));commit();
    }
  },true);
  input.onchange=()=>{if(input.value.trim()&&!input.validity.badInput){change(Number(input.value));commit();}};
  panel.querySelector('[data-minus]').onclick=()=>{change(active()-0.01);commit();};
  panel.querySelector('[data-plus]').onclick=()=>{change(active()+0.01);commit();};
  for(const [key,direction]of [['prev',-1],['next',1]])panel.querySelector(`[data-${key}]`).onclick=()=>{
    const list=points();if(!list.length)return;
    let index=list.findIndex(p=>selected?.kind===p.kind&&(p.kind==='chord'?p.index===selected.index:p.id===selected.id));
    index=index<0?(direction>0?0:list.length-1):(index+direction+list.length)%list.length;
    ctx.pause();select(list[index]);ctx.seek(list[index].at);canvas.focus();
  };
  refresh();return {refresh};
}
