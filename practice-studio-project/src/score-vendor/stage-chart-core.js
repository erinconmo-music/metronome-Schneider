(function(root){
  'use strict';
  const tables=['songs','events','members','messages','folders','files'];
  const uid=()=>globalThis.crypto?.randomUUID?.()||Date.now().toString(36)+'-'+Math.random().toString(36).slice(2);
  const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const notes=['C','C#','D','D#','E','F','F#','G','G#','A','A#','B'];
  const flats={'Db':'C#','Eb':'D#','Gb':'F#','Ab':'G#','Bb':'A#','Cb':'B','Fb':'E','E#':'F','B#':'C'};
  function transposeChord(chord,steps,targetKey){return String(chord).replace(/(^|\/)([A-G](?:#|b)?)/g,(_,sep,n)=>{const i=notes.indexOf(flats[n]||n);return sep+(i<0?n:spellNote(((i+steps)%12+12)%12,targetKey));});}
  function transpose(text,steps,targetKey){return String(text).replace(/\[([^\]]+)\]/g,(_,c)=>'['+transposeChord(c,steps,targetKey)+']');}
  // An explicit **syllable** wins over the ordinary Spanish spelling estimate.
  // The explicit form also handles names, other languages and sung syllable choices.
  function firstSyllable(word){
    const lower=word.toLowerCase();
    const vowel=i=>/[aeiouáéíóúü]/.test(lower[i]||'')&&!(lower[i]==='u'&&i>0&&/[qg]/.test(lower[i-1])&&/[eiéí]/.test(lower[i+1]||''));
    const base=c=>c.normalize('NFD').replace(/[\u0300-\u036f]/g,'');
    const hiatus=(a,b)=>/[íú]/.test(a+b)||base(a)===base(b)||(/[aeo]/.test(base(a))&&/[aeo]/.test(base(b)));
    let first=0;while(first<lower.length&&!vowel(first))first++;
    if(first===lower.length)return word;
    let end=first+1,last=lower[first];
    while(end<lower.length){
      let next=end;
      if(lower[next]==='h'&&vowel(next+1))next++;
      if(!vowel(next))break;
      if(hiatus(last,lower[next]))return word.slice(0,end);
      last=lower[next];end=next+1;
    }
    let nextVowel=end;while(nextVowel<lower.length&&!vowel(nextVowel))nextVowel++;
    if(nextVowel===lower.length)return word;
    const consonants=lower.slice(end,nextVowel);
    // A silent u belongs to the following qu/gu onset.
    const group=consonants.replace(/u$/,'');
    const paired=/^(?:ch|ll|rr|[pbtdckgf]r|[pbckgf]l|tl)$/.test(group.slice(-2));
    const onsetLength=group.length===1?1:paired?2:1;
    return word.slice(0,end+Math.max(0,group.length-onsetLength));
  }
  function anchoredText(text){
    const explicit=text.match(/^\*\*([^*]+)\*\*/u);
    if(explicit)return {before:'',syllable:explicit[1],after:text.slice(explicit[0].length)};
    const word=text.match(/[A-Za-zÁÉÍÓÚÜÑáéíóúüñ]+/u);
    if(!word)return {before:'',syllable:'',after:text};
    const syllable=firstSyllable(word[0]);
    return {before:text.slice(0,word.index),syllable,after:text.slice(word.index+syllable.length)};
  }
  function parseChordLine(line,steps=0,targetKey){
    const tokens=String(line).match(/\[[^\]\n]+\]|\s+|[^\s[]+|\[/g)||[];
    const result=[];let word='';
    function flush(){
      if(!word)return;
      const parts=[];let cursor=0;
      const matches=[...word.matchAll(/\[([^\]]+)\]/g)];
      for(let i=0;i<matches.length;i++){
        const m=matches[i];
        if(m.index>cursor)parts.push({text:word.slice(cursor,m.index),chord:null,emphasis:false});
        const start=m.index+m[0].length,stop=matches[i+1]?.index??word.length;
        const following=anchoredText(word.slice(start,stop));
        if(following.before)parts.push({text:following.before,chord:null,emphasis:false});
        parts.push({text:following.syllable,chord:transposeChord(m[1],steps,targetKey),emphasis:!!following.syllable});
        if(following.after)parts.push({text:following.after,chord:null,emphasis:false});
        cursor=stop;
      }
      if(!matches.length)parts.push({text:word,chord:null,emphasis:false});
      result.push({type:'word',parts});word='';
    }
    for(const token of tokens){if(/^\s+$/.test(token)){flush();result.push({type:'space',text:token});}else word+=token;}
    flush();return result;
  }
  function chordHTML(text,steps=0,targetKey){
    return String(text).split('\n').map(line=>'<div class="lyric-line">'+parseChordLine(line,steps,targetKey).map(token=>{
      if(token.type==='space')return esc(token.text);
      return '<span class="lyric-word">'+token.parts.map(part=>'<span class="lyric-piece">'+(part.chord===null?'<span class="chord-space" aria-hidden="true"></span>':'<span class="chord">'+esc(part.chord)+'</span>')+(part.emphasis?'<strong class="lyric-text lyric-syllable">'+esc(part.text)+'</strong>':'<span class="lyric-text">'+esc(part.text)+'</span>')+'</span>').join('')+'</span>';
    }).join('')+'</div>').join('');
  }
  function insertSyllableChord(text,start,end,chord){
    let selected=text.slice(start,end);
    if(/^\*\*[^*]+\*\*$/.test(selected))selected=selected.slice(2,-2);
    else if(text.slice(0,start).endsWith('**')&&text.slice(end).startsWith('**')){start-=2;end+=2;}
    if(!selected||!/^\p{L}[\p{L}\p{M}]*$/u.test(selected))throw Error('Selecciona solamente la sílaba, sin espacios ni signos.');
    chord=String(chord).trim();
    if(!/^[A-G](?:#|b)?[A-Za-z0-9#b+()°ø/−-]*$/.test(chord))throw Error('Escribe un acorde como G, Em, Cmaj7 o D/F#.');
    const existing=text.slice(0,start).match(/\[[^\]\n]+\]$/);
    if(existing)start-=existing[0].length;
    const insertion='['+chord+']**'+selected+'**';
    return {text:text.slice(0,start)+insertion+text.slice(end),selectionStart:start+insertion.length};
  }

  const keyNames=['C','Db','D','Eb','E','F','F#','G','Ab','A','Bb','B'];
  const naturalPC={C:0,D:2,E:4,F:5,G:7,A:9,B:11};
  const allKeys=['C','C#','Db','D','Eb','E','F','F#','Gb','G','Ab','A','Bb','B','Cb'];
  function keyInfo(key){const m=String(key).trim().match(/^([A-G])([#b]?)(m?)$/);if(!m)throw Error('Tonalidad no válida: '+key);return {name:m[1]+m[2]+m[3],step:m[1],alter:m[2]==='#'?1:m[2]==='b'?-1:0,minor:!!m[3],pc:(naturalPC[m[1]]+(m[2]==='#'?1:m[2]==='b'?-1:0)+12)%12};}
  function transposeKey(key,steps){const k=keyInfo(key);if(steps%12===0)return k.name;return keyNames[(k.pc+steps%12+12)%12]+(k.minor?'m':'');}
  function keyDistance(from,to){const a=keyInfo(from),b=keyInfo(to);if(a.minor!==b.minor)throw Error('La transposición conserva el modo mayor o menor.');let n=(b.pc-a.pc+12)%12;return n>6?n-12:n;}
  function spellNote(pc,key){
    if(!key)return notes[pc];
    const k=keyInfo(key),letters='CDEFGAB',start=letters.indexOf(k.step),scale=k.minor?[0,2,3,5,7,8,10]:[0,2,4,5,7,9,11];
    for(let i=0;i<7;i++)if((k.pc+scale[i])%12===pc){const letter=letters[(start+i)%7];let alt=(pc-naturalPC[letter]+12)%12;if(alt>6)alt-=12;return letter+(alt>0?'#'.repeat(alt):'b'.repeat(-alt));}
    const flatKeys=['F','Bb','Eb','Ab','Db','Gb','Cb','Dm','Gm','Cm','Fm','Bbm','Ebm','Abm'];
    return flatKeys.includes(k.name)?['C','Db','D','Eb','E','F','Gb','G','Ab','A','Bb','B'][pc]:notes[pc];
  }
  function effectiveKey(s){return s.targetKey||transposeKey(s.key,s.transpose||0);}
  function songBlocks(s){return Array.isArray(s.blocks)&&s.blocks.length?s.blocks:[{id:'legacy-text',type:'text',title:'',content:s.content||''}];}
  function blockText(blocks){return blocks.filter(b=>b.type==='text').map(b=>(b.title?'{comment: '+b.title+'}\n':'')+(b.content||'')).join('\n\n');}
  function validateBlocks(blocks){
    if(!Array.isArray(blocks)||!blocks.length)throw Error('Añade al menos un bloque de texto o partitura.');
    const ids=new Set();
    for(const b of blocks){
      if(!b||typeof b.id!=='string'||ids.has(b.id)||typeof b.title!=='string')throw Error('Bloque no válido.');ids.add(b.id);
      if(b.type==='text'){if(typeof b.content!=='string')throw Error('Bloque de texto no válido.');}
      else if(b.type==='score'){if(typeof b.xml!=='string'||!b.xml.trim()||!Number.isInteger(b.fromMeasure)||!Number.isInteger(b.toMeasure)||b.fromMeasure<1||b.toMeasure<b.fromMeasure)throw Error('Importa una partitura y revisa su rango de compases.');}
      else throw Error('Tipo de bloque no válido.');
    }
    return blocks;
  }


root.StageCore={notes,keyInfo,transposeKey,spellNote,transposeChord,firstSyllable,parseChordLine,chordHTML,insertSyllableChord};
})(window);
