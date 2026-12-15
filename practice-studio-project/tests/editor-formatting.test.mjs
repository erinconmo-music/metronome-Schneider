import test from'node:test';import assert from'node:assert/strict';import{normalizeDocument,documentXML}from'../src/rich-document.mjs';
test('text size, italic, colors and chromatic highlights survive normalization and Word export with single spacing',()=>{
 const doc=normalizeDocument([[{align:'right',runs:[{text:'Mi canción',size:20,color:'#246D82',highlight:'#ffe8a3',bold:true,underline:true,italic:true}]}]]);
 assert.equal(doc[0][0].runs[0].size,20);assert.equal(doc[0][0].runs[0].color,'#246d82');assert.equal(doc[0][0].runs[0].highlight,'#ffe8a3');const xml=documentXML(doc);
 assert.match(xml,/w:sz w:val="40"/);assert.match(xml,/w:color w:val="246d82"/);assert.match(xml,/w:shd w:fill="ffe8a3"/);assert.match(xml,/w:line="240"/);assert.match(xml,/<w:i\/>/);assert.match(xml,/w:jc w:val="right"/);
 const unsafe=normalizeDocument([[{runs:[{text:'Texto',size:1000,color:'url(javascript:alert(1))',highlight:'red;position:fixed'}]}]]);
 assert.equal(unsafe[0][0].runs[0].size,undefined);assert.equal(unsafe[0][0].runs[0].color,undefined);assert.equal(unsafe[0][0].runs[0].highlight,undefined);
});
