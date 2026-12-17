import test from 'node:test';
import assert from 'node:assert/strict';
import {chordLabel,keyNotes,transposeKey,KEY_ROOTS} from '../src/chart-format.mjs';
import {documentChords,documentLyrics,normalizeDocument} from '../src/rich-document.mjs';
import {clickEvents} from '../src/click.mjs';
import {settings} from '../src/core.mjs';
import {scaleNames,scaleChords} from '../src/music-theory.mjs';
test('G minor spells Bb/Eb and raised leading tone F#; inversions and jazz alterations survive',()=>{
 assert.deepEqual(keyNotes('Gm'),['G','A','Bb','C','D','Eb','F']);
 assert.equal(chordLabel('A#maj7/D#',{key:'Gm'}),'Bbmaj7/Eb');
 assert.equal(chordLabel('D7(b9)/F#',{key:'Gm'}),'D7(b9)/F#');
 assert.equal(chordLabel('A#7(#9)',{key:'Gm',shift:2}),'C7(#9)');
 assert.equal(transposeKey('Bb',0),'Bb');
 assert.equal(chordLabel('A#',{key:'Gm',notation:'solfege'}),'Si♭');
 for(const key of ['Bb','Eb','Ab','Db','Gb'])assert.ok(KEY_ROOTS.includes(key));
 assert.deepEqual(scaleNames(10,'major','Bb'),['Bb','C','D','Eb','F','G','A']);
 assert.equal(scaleChords(3,'major','sevenths','Eb')[0].name,'Ebmaj7');
 assert.deepEqual(keyNotes('F#'),['F#','G#','A#','B','C#','D#','E#']);
});
test('lyric and harmony projections omit imported timestamp labels, retain repetitions and never mutate the source',()=>{
 const doc=[[{runs:[{text:'0:01 · ',size:10},{text:' ',chord:'A#'}]},{runs:[{text:'0:03 · ',size:10},{text:' ',chord:'D#'}]},{runs:[{text:'Comisio'},{text:'na',chord:'D#',bold:true},{text:'dos'}]},{runs:[{text:'Comisio'},{text:'na',chord:'D#',bold:true},{text:'dos'}]}]];
 const original=JSON.stringify(doc),clean=normalizeDocument(doc);
 assert.equal(clean[0][0].runs.length,2,'instrumental rows use the page width');
 assert.equal(documentLyrics(doc),'Comisionados\nComisionados');
 assert.deepEqual(documentChords(doc,{key:'Gm'}),['Bb','Eb','Eb','Eb']);
 assert.equal(JSON.stringify(doc),original);
});
test('first strong beat anchors accent and phase without inventing BPM, survives movement and backup normalization',()=>{
 const beats=Array.from({length:22},(_,i)=>i*.5);
 const marks=settings({marks:[{id:'one',name:'Tiempo 1',at:1.12,kind:'downbeat'}]},10).marks;
 assert.equal(marks[0].kind,'downbeat');
 const events=clickEvents(beats,10,1,0,4,marks[0].at);
 assert.ok(events.some(e=>Math.abs(e.at-1.12)<1e-8&&e.accent));
 assert.ok(events.some(e=>Math.abs(e.at-3.12)<1e-8&&e.accent));
 assert.ok(events.every((e,i)=>i===0||Math.abs(e.at-events[i-1].at-.5)<1e-8));
 const doubled=clickEvents(beats,10,2,0,4,1.12);
 assert.ok(doubled.some(e=>Math.abs(e.at-3.12)<1e-8&&e.accent));
 assert.ok(!doubled.find(e=>Math.abs(e.at-2.12)<1e-8)?.accent,'subdivision does not shorten the bar');
});
