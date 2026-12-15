import test from 'node:test';
import assert from 'node:assert/strict';
import {moveChordStart,insertChord,dragTime} from '../src/chord-timeline.mjs';
import {analysisData} from '../src/validation.mjs';
import {preserveCorrections} from '../src/lv-chord-adapter.mjs';
const original=()=>[{start:0,end:5,chord:'C'},{start:5,end:8,chord:'G7'},{start:8,end:10,chord:'Am'}];
test('fine timing moves a boundary and adjacent end without overlap, crossing or mutating input',()=>{
 const rows=original(),moved=moveChordStart(rows,1,5.137,10);
 assert.equal(moved[1].start,5.137);assert.equal(moved[0].end,5.137);assert.equal(rows[0].end,5);
 assert.equal(moveChordStart(rows,1,-50,10)[1].start,.02);
 assert.equal(moveChordStart(rows,1,50,10)[1].start,7.98);
 assert.equal(dragTime(5,10,10,100,true),5.1);assert.equal(dragTime(5,10,10,100,false),6);
});
test('inserted chord splits audio interval, can fill a gap and retains surrounding original labels',()=>{
 const rows=original(),added=insertChord(rows,6,'G7(b9)',10);
 assert.deepEqual(added.map(c=>[c.start,c.end,c.chord]),[[0,5,'C'],[5,6,'G7'],[6,8,'G7(b9)'],[8,10,'Am']]);
 assert.equal(added[2].manual,true);assert.equal(rows.length,3);
 assert.equal(insertChord(rows,8,'Fmaj7',10)[2].chord,'Fmaj7');
 assert.deepEqual(insertChord([],2,'C/E',10).map(c=>[c.start,c.end]),[[2,10]]);
 assert.equal(insertChord(rows,6,'<script>',10),rows);
});
test('timing and manually inserted chords survive validated backups and reanalysis',()=>{
 const moved=moveChordStart(original(),1,5.25,10),loaded=analysisData({source:'lv-chordia-v1',status:'ready',chords:moved},10);
 assert.equal(loaded.chords[1].timingEdited,true);assert.equal(loaded.chords[1].originalStart,5);
 assert.equal(preserveCorrections(loaded,{chords:original()}).chords[1].start,5.25);
 const added=analysisData({chords:insertChord(original(),6,'G9',10)},10);
 assert.equal(added.chords[2].manual,true);
});
