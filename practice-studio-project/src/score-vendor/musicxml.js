(function(root){
  'use strict';
  const C=root.StageCore;
  const letters='CDEFGAB',natural={C:0,D:2,E:4,F:5,G:7,A:9,B:11};
  const fifthNames=['Cb','Gb','Db','Ab','Eb','Bb','F','C','G','D','A','E','B','F#','C#'];
  const minorNames=['Abm','Ebm','Bbm','Fm','Cm','Gm','Dm','Am','Em','Bm','F#m','C#m','G#m','D#m','A#m'];
  const children=n=>Array.from(n.childNodes||[]).filter(x=>x.nodeType===1);
  const name=n=>n.localName||n.nodeName;
  const child=(n,tag)=>children(n).find(x=>name(x)===tag);
  const descendants=(n,tag)=>Array.from(n.getElementsByTagName('*')).filter(x=>tag==='*'||name(x)===tag);
  const value=(n,tag,fallback='')=>child(n,tag)?.textContent??fallback;
  function setValue(n,tag,text,afterTag){
    let e=child(n,tag);
    if(!e){e=n.ownerDocument.createElementNS(n.namespaceURI||null,tag);const after=afterTag&&child(n,afterTag);if(after)n.insertBefore(e,after.nextSibling);else n.appendChild(e);}
    e.textContent=String(text);return e;
  }
  function parse(xml){
    if(typeof xml!=='string'||xml.length>8*1024*1024||!xml.trim())throw Error('El archivo MusicXML está vacío.');
    if(/<!ENTITY|<\s*script(?:\s|>)/i.test(xml))throw Error('El XML contiene elementos no admitidos para una partitura.');
    // A normal MusicXML public DTD is metadata; never resolve it over the network.
    xml=xml.replace(/<!DOCTYPE[^>]*(?:\[[\s\S]*?\]\s*)?>/gi,'');
    const doc=new root.DOMParser().parseFromString(xml,'application/xml');
    if(descendants(doc,'parsererror').length||!doc.documentElement)throw Error('El XML no está bien formado.');
    if(name(doc.documentElement)!=='score-partwise')throw Error('Importa MusicXML de partitura por partes (score-partwise), exportado desde tu editor musical.');
    const parts=children(doc.documentElement).filter(n=>name(n)==='part');
    if(!parts.length||!parts.some(p=>children(p).some(m=>name(m)==='measure')))throw Error('No se encontraron compases en la partitura.');
    for(const n of [...descendants(doc,'credit-image'),...descendants(doc,'image'),...descendants(doc,'link')])n.parentNode.removeChild(n);
    for(const n of descendants(doc,'*'))for(const a of Array.from(n.attributes||[]))if(/href|source/i.test(a.name)&&true)n.removeAttribute(a.name);
    return doc;
  }
  function keyName(key){const fifths=Number(value(key,'fifths','0'));const minor=value(key,'mode','major')==='minor';return (minor?minorNames:fifthNames)[fifths+7]||(minor?'Am':'C');}
  function info(xml){
    const doc=parse(xml),parts=children(doc.documentElement).filter(p=>name(p)==='part');
    const measures=children(parts[0]).filter(m=>name(m)==='measure');const key=descendants(parts[0],'key')[0];
    return {title:descendants(doc,'work-title')[0]?.textContent||descendants(doc,'movement-title')[0]?.textContent||'',measureCount:measures.length,partCount:parts.length,key:key?keyName(key):'C',pitchedNotes:descendants(doc,'pitch').length};
  }
  function serialize(doc){return new root.XMLSerializer().serializeToString(doc);}
  function fragment(xml,from=1,to){
    const doc=parse(xml),parts=children(doc.documentElement).filter(p=>name(p)==='part');
    const count=children(parts[0]).filter(m=>name(m)==='measure').length;to=to??count;
    if(!Number.isInteger(from)||!Number.isInteger(to)||from<1||to<from||to>count)throw Error('Elige un rango entre 1 y '+count+' compases.');
    for(const p of parts){
      const measures=children(p).filter(m=>name(m)==='measure'),inherited=new Map();
      for(const m of measures.slice(0,from-1))for(const a of children(child(m,'attributes')||{}))inherited.set(name(a)+'|'+(a.getAttribute('number')||''),a.cloneNode(true));
      const selected=measures.slice(from-1,to);
      if(!selected.length)throw Error('Una de las partes no contiene ese rango de compases.');
      let attrs=child(selected[0],'attributes');
      if(!attrs){attrs=doc.createElementNS(selected[0].namespaceURI||null,'attributes');selected[0].insertBefore(attrs,selected[0].firstChild);}
      const existing=new Set(children(attrs).map(a=>name(a)+'|'+(a.getAttribute('number')||'')));
      const order=['divisions','key','time','staves','part-symbol','instruments','clef','staff-details','transpose','directive','measure-style'];
      for(const [id,a]of inherited)if(!existing.has(id)){const pos=order.indexOf(name(a));const before=children(attrs).find(x=>order.indexOf(name(x))>pos);attrs.insertBefore(a,before||null);}
      for(let i=0;i<measures.length;i++)if(i<from-1||i>=to)p.removeChild(measures[i]);
      for(const m of selected)for(const print of children(m).filter(x=>name(x)==='print')){print.removeAttribute('new-page');print.removeAttribute('new-system');}
    }
    return serialize(doc);
  }
  function diatonicSteps(base,target,semitones){
    const a=C.keyInfo(base),b=C.keyInfo(target);let n=(letters.indexOf(b.step)-letters.indexOf(a.step)+7)%7;
    n+=7*Math.round((semitones*7/12-n)/7);return n;
  }
  function movedPitch(step,alter,octave,semitones,diatonic){
    if(!Number.isInteger(alter))throw Error('La transposición microtonal no está disponible.');
    const absolute=(octave*7+letters.indexOf(step))+diatonic;
    const targetOct=Math.floor(absolute/7),targetStep=letters[((absolute%7)+7)%7];
    const midi=octave*12+natural[step]+alter+semitones;
    let targetAlter=midi-(targetOct*12+natural[targetStep]);
    if(Math.abs(targetAlter)>2)throw Error('Ese intervalo requiere una alteración poco habitual. Prueba una tonalidad equivalente.');
    return {step:targetStep,alter:targetAlter,octave:targetOct};
  }
  function applyPitch(parent,stepTag,alterTag,octaveTag,semitones,diatonic){
    const s=value(parent,stepTag);if(!Object.hasOwn(natural,s))throw Error('La partitura contiene una nota no reconocida.');
    const moved=movedPitch(s,Number(value(parent,alterTag,'0')),octaveTag?Number(value(parent,octaveTag,'4')):4,semitones,diatonic);
    setValue(parent,stepTag,moved.step);
    const alt=child(parent,alterTag);
    if(moved.alter)setValue(parent,alterTag,moved.alter,stepTag);else if(alt)parent.removeChild(alt);
    if(octaveTag)setValue(parent,octaveTag,moved.octave);
  }
  function transposeXML(xml,semitones,baseKey,targetKey){
    if(!Number.isInteger(semitones)||Math.abs(semitones)>48)throw Error('Intervalo de transposición no válido.');
    const doc=parse(xml);if(!semitones&&baseKey===targetKey)return serialize(doc);
    targetKey=targetKey||C.transposeKey(baseKey,semitones);const shift=diatonicSteps(baseKey,targetKey,semitones);
    for(const pitch of descendants(doc,'pitch')){
      applyPitch(pitch,'step','alter','octave',semitones,shift);
      const note=pitch.parentNode;for(const stale of children(note).filter(x=>['accidental','accidental-text'].includes(name(x))))note.removeChild(stale);
    }
    for(const harmony of descendants(doc,'harmony')){
      const r=child(harmony,'root'),b=child(harmony,'bass');
      if(r)applyPitch(r,'root-step','root-alter',null,semitones,shift);
      if(b)applyPitch(b,'bass-step','bass-alter',null,semitones,shift);
    }
    for(const key of descendants(doc,'key')){
      if(!child(key,'fifths'))throw Error('Las armaduras no tradicionales aún no se pueden transponer.');
      const old=keyName(key),mode=C.keyInfo(old).minor;
      const k=C.keyInfo(old),moved=movedPitch(k.step,k.alter,4,semitones,shift);
      let spelled=moved.step+(moved.alter>0?'#'.repeat(moved.alter):'b'.repeat(-moved.alter))+(mode?'m':'');
      const names=mode?minorNames:fifthNames;
      let fifth=names.indexOf(spelled)-7;
      if(!names.includes(spelled)){
        const pc=(k.pc+semitones%12+12)%12;
        const candidates=names.map((v,i)=>({v,i})).filter(x=>C.keyInfo(x.v).pc===pc).sort((a,b)=>Math.abs(a.i-7)-Math.abs(b.i-7));
        if(!candidates.length)throw Error('No se pudo escribir la nueva armadura.');fifth=candidates[0].i-7;
      }
      setValue(key,'fifths',fifth);
      for(const cancel of children(key).filter(x=>name(x)==='cancel'))key.removeChild(cancel);
    }
    return serialize(doc);
  }
  async function importFile(file){
    if(/\.(pdf|png|jpe?g|webp)$/i.test(file.name))throw Error('Para ver notas y transponerlas, importa MusicXML (.xml, .musicxml o .mxl). Un PDF o una imagen no contienen las notas editables.');
    let xml;
    if(/\.mxl$/i.test(file.name)){
      if(file.size>8*1024*1024)throw Error('Máximo 8 MB por archivo MusicXML.'); const bytes=new Uint8Array(await file.arrayBuffer());
      let total=0;
      const zip=root.fflate.unzipSync(bytes,{filter:e=>{if(e.name.includes('..')||e.name.startsWith('/'))throw Error('Ruta MXL inválida.');total+=e.originalSize;if(total>64*1024*1024)throw Error('El MusicXML comprimido es demasiado grande para abrirlo en el teléfono.');return /\.(?:xml|musicxml)$/i.test(e.name);}});
      let path;
      if(zip['META-INF/container.xml']){
        const doc=new root.DOMParser().parseFromString(root.fflate.strFromU8(zip['META-INF/container.xml']),'application/xml');
        path=Array.from(doc.getElementsByTagName('rootfile'))[0]?.getAttribute('full-path');
      }
      if(!path)path=Object.keys(zip).find(k=>!k.startsWith('META-INF/')&&/\.(?:musicxml|xml)$/i.test(k));
      if(!path||!zip[path])throw Error('El MXL no contiene una partitura MusicXML.');
      xml=root.fflate.strFromU8(zip[path]);
    }else xml=await file.text();
    const doc=parse(xml);return {xml:serialize(doc),...info(xml),sourceName:file.name};
  }
  function blockXML(block,semitones,baseKey,targetKey){return transposeXML(fragment(block.xml,block.fromMeasure,block.toMeasure),semitones,baseKey,targetKey);}
  const api={parse,info,fragment,transposeXML,importFile,blockXML,diatonicSteps};
  root.ScoreModel=api;if(typeof module!=='undefined')module.exports=api;
})(typeof window!=='undefined'?window:globalThis);
