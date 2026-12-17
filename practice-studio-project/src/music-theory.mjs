export const NOTES = [
  "C",
  "C#",
  "D",
  "D#",
  "E",
  "F",
  "F#",
  "G",
  "G#",
  "A",
  "A#",
  "B",
];
export const CHORD_TYPES = Object.freeze({
  major: { name: "Mayor", suffix: "", intervals: [0, 4, 7] },
  minor: { name: "Menor", suffix: "m", intervals: [0, 3, 7] },
  sus2: { name: "Suspendido 2", suffix: "sus2", intervals: [0, 2, 7] },
  sus4: { name: "Suspendido 4", suffix: "sus4", intervals: [0, 5, 7] },
  add9: { name: "Mayor añadido 9", suffix: "add9", intervals: [0, 4, 7, 14] },
  maj7: { name: "Séptima mayor", suffix: "maj7", intervals: [0, 4, 7, 11] },
  min7: { name: "Séptima menor", suffix: "m7", intervals: [0, 3, 7, 10] },
  dominant7: {
    name: "Séptima dominante",
    suffix: "7",
    intervals: [0, 4, 7, 10],
  },
  dim: { name: "Disminuido", suffix: "dim", intervals: [0, 3, 6] },
  aug: { name: "Aumentado", suffix: "aug", intervals: [0, 4, 8] },
  sixth: { name: "Sexta mayor", suffix: "6", intervals: [0, 4, 7, 9] },
  min9: { name: "Novena menor", suffix: "m9", intervals: [0, 3, 7, 10, 14] },
  halfDim7:{name:"Semidisminuido · m7♭5",suffix:"m7b5",intervals:[0,3,6,10]},
  dim7:{name:"Séptima disminuida",suffix:"dim7",intervals:[0,3,6,9]},
  minMaj7:{name:"Menor con séptima mayor",suffix:"m(maj7)",intervals:[0,3,7,11]},
  augMaj7:{name:"Aumentado con séptima mayor",suffix:"maj7#5",intervals:[0,4,8,11]},
  aug7:{name:"Dominante aumentado",suffix:"7#5",intervals:[0,4,8,10]},
  maj9:{name:"Novena mayor",suffix:"maj9",intervals:[0,4,7,11,14]},
  dominant9:{name:"Novena dominante",suffix:"9",intervals:[0,4,7,10,14]},
  min11:{name:"Oncena menor",suffix:"m11",intervals:[0,3,7,10,14,17]},
  dominant13:{name:"Trecena dominante · sin oncena",suffix:"13",intervals:[0,4,7,10,14,21]},
  dominant7flat9:{name:"Dominante con novena bemol",suffix:"7(b9)",intervals:[0,4,7,10,13]},
  dominant7sharp9:{name:"Dominante con novena sostenida",suffix:"7(#9)",intervals:[0,4,7,10,15]},
  maj7sharp11:{name:"Lidio · maj7(#11)",suffix:"maj7(#11)",intervals:[0,4,7,11,18]},
  dominant7sharp11:{name:"Lidio dominante · 7(#11)",suffix:"7(#11)",intervals:[0,4,7,10,18]},
  altered:{name:"Dominante alterado · ejemplo ♭9/♯9",suffix:"7alt",intervals:[0,4,10,13,15]},
});
export function chordNotes(root, type = "major", inversion = 0, octave = 4) {
  if (
    !Number.isInteger(root) ||
    root < 0 ||
    root > 11 ||
    !CHORD_TYPES[type] ||
    !Number.isInteger(inversion) ||
    inversion < 0 ||
    inversion >= CHORD_TYPES[type].intervals.length ||
    !Number.isInteger(octave) ||
    octave < 1 ||
    octave > 6
  )
    throw Error("Acorde inválido");
  const notes = CHORD_TYPES[type].intervals
    .map((n) => 12 * (octave + 1) + root + n)
    .sort((a, b) => a - b);
  for (let i = 0; i < inversion; i++) {
    let n = notes.shift() + 12;
    while (n <= notes.at(-1)) n += 12;
    notes.push(n);
  }
  return notes;
}
export function noteName(midi) {
  if (!Number.isInteger(midi) || midi < 0 || midi > 127)
    throw Error("Nota inválida");
  return NOTES[midi % 12] + (Math.floor(midi / 12) - 1);
}
export function chordName(root, type, inversion = 0) {
  const notes = chordNotes(root, type, inversion);
  return (
    NOTES[root] +
    CHORD_TYPES[type].suffix +
    (inversion ? "/" + NOTES[notes[0] % 12] : "")
  );
}

const rotate = (base,index) => Array.from({length:7},(_,i)=>(base[(index+i)%7]-base[index]+12)%12);
const major=[0,2,4,5,7,9,11],melodic=[0,2,3,5,7,9,11],harmonic=[0,2,3,5,7,8,11];
const groups=[
 [major,[['major','Jónico · mayor'],['dorian','Dórico'],['phrygian','Frigio'],['lydian','Lidio'],['mixolydian','Mixolidio'],['minor','Eólico · menor natural'],['locrian','Locrio']]],
 [melodic,[['melodicMinor','Menor melódica · jazz ascendente'],['dorianFlat2','Dórico ♭2'],['lydianAugmented','Lidio aumentado'],['lydianDominant','Lidio dominante'],['mixolydianFlat6','Mixolidio ♭6'],['locrianNatural2','Locrio ♮2'],['altered','Alterada · superlocria']]],
 [harmonic,[['harmonicMinor','Menor armónica'],['locrianNatural6','Locrio ♮6'],['ionianSharp5','Jónico ♯5'],['dorianSharp4','Dórico ♯4'],['phrygianDominant','Frigio dominante'],['lydianSharp2','Lidio ♯2'],['ultralocrian','Ultralocrio · superlocrio ♭♭7']]],
];
export const SCALE_MODES=Object.freeze(Object.fromEntries(groups.flatMap(([base,rows])=>rows.map(([id,name],index)=>[id,{name,intervals:rotate(base,index)}]))));
export function scaleNames(root,mode='major',spelling=NOTES[root]){
 const def=SCALE_MODES[mode];if(!def||!Number.isInteger(root)||root<0||root>11)throw Error('Modo inválido');
 const letters=['C','D','E','F','G','A','B'],pcs=[0,2,4,5,7,9,11],first=letters.indexOf(spelling[0]);
 return def.intervals.map((v,i)=>{const li=(first+(mode==='altered'&&i===3?2:i))%7,pc=(root+v)%12;let d=(pc-pcs[li]+12)%12;if(d>6)d-=12;return letters[li]+(d>0?'#'.repeat(d):'b'.repeat(-d));});
}
export function scaleChords(root, mode = false, harmony='triads', spelling=NOTES[root]) {
 mode=typeof mode==='boolean'?(mode?'minor':'major'):mode;
 const def=SCALE_MODES[mode];if(!def||!Number.isInteger(root)||root<0||root>11)throw Error('Tonalidad inválida');
 if(!['triads','sevenths'].includes(harmony))throw Error('Armonización inválida');
 const names=scaleNames(root,mode,spelling), size=harmony==='sevenths'?4:3;
 return def.intervals.map((offset,i)=>{
   const intervals=Array.from({length:size},(_,j)=>{const degree=i+j*2;return def.intervals[degree%7]+12*Math.floor(degree/7)-offset;});
   let type=Object.keys(CHORD_TYPES).find(k=>CHORD_TYPES[k].intervals.join(',')===intervals.join(','));
   if(mode==='altered'&&i===0&&harmony==='sevenths')type='altered';
   if(!type)throw Error('Armonización no disponible');
   const di=(mode==='altered'&&i===3?2:i),roman=['I','II','III','IV','V','VI','VII'][di],delta=offset-major[di],acc=delta>0?'#'.repeat(delta):'b'.repeat(-delta);
   const minor=intervals[1]===3;
   return {root:(root+offset)%12,type,degree:mode==='altered'&&i===0&&harmony==='sevenths'?'I7alt':acc+(minor?roman.toLowerCase():roman)+(intervals[2]===6?'°':intervals[2]===8?'+':''),name:names[i]+CHORD_TYPES[type].suffix};
 });
}
