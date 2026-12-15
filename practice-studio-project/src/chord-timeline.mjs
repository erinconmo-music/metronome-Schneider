// Editing uses seconds in the original audio, independent of playback rate.
export const MIN_CHORD_SPAN = 0.02;
export function moveChordStart(chords, index, value, duration) {
  if (!Number.isFinite(value) || !chords[index]) return chords;
  const old = chords[index], previous = chords[index - 1];
  const from = previous ? previous.start + MIN_CHORD_SPAN : 0;
  const to = Math.min(duration, old.end) - MIN_CHORD_SPAN;
  if (to < from) return chords;
  const at = Math.max(from, Math.min(to, value));
  if (Math.abs(at - old.start) < 1e-7) return chords;
  return chords.map((c, i) => {
    if (i === index) return {...c, start:at, timingEdited:true, originalStart:c.originalStart ?? c.start};
    if (i === index - 1 && (Math.abs(c.end - old.start) < 0.001 || at < c.end))
      return {...c, end:at, timingEdited:true, originalEnd:c.originalEnd ?? c.end};
    return c;
  });
}
export function insertChord(chords, value, chord, duration) {
  if (!Number.isFinite(value) || !Number.isFinite(duration) || duration <= 0 ||
      !/^(?:N|[A-G][#b]?[A-Za-z0-9#b+()°ø/−-]{0,24})$/.test(chord)) return chords;
  const at = Math.max(0, Math.min(duration - MIN_CHORD_SPAN, value));
  const index = chords.findIndex(c => at >= c.start && at < c.end);
  if (index >= 0) {
    const old = chords[index];
    if (at - old.start < MIN_CHORD_SPAN)
      return chords.map((c,i) => i === index ? {...c,chord,edited:true,manual:true,originalChord:c.originalChord||c.chord} : c);
    if (old.end - at < MIN_CHORD_SPAN) return chords;
    return [...chords.slice(0,index), {...old,end:at,timingEdited:true,originalEnd:old.originalEnd??old.end},
      {start:at,end:old.end,chord,edited:true,manual:true}, ...chords.slice(index+1)];
  }
  const next = chords.find(c => c.start > at), end = next?.start ?? duration;
  if (end - at < MIN_CHORD_SPAN) return chords;
  return [...chords,{start:at,end,chord,edited:true,manual:true}].sort((a,b)=>a.start-b.start);
}
export function dragTime(original, deltaPixels, span, width, fine = false) {
  return original + deltaPixels / Math.max(1,width) * span * (fine ? 0.1 : 1);
}

export function deleteChord(chords,index){
 if(!chords[index])return chords;
 // Leave an explicit time gap, never invent a neighbour's chord over the removed interval.
 return chords.filter((_,i)=>i!==index);
}
