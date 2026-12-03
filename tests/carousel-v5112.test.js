import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {carolResultScore} from '../src/pitch.js';
const src=fs.readFileSync(new URL('../src/game.js',import.meta.url),'utf8');
const art=fs.readFileSync(new URL('../src/art.js',import.meta.url),'utf8');
const css=fs.readFileSync(new URL('../src/style.css',import.meta.url),'utf8');
test('final score matches awarded points with only four grades',()=>{
 const r=carolResultScore(195,[{grade:'PERFECT'},{grade:'GREAT'},{grade:'GOOD'},{grade:'MISS'},{outcome:'protected'}]);
 assert.deepEqual(r,{points:195,grades:{PERFECT:1,GREAT:1,GOOD:1,MISS:1},judged:4,score:49});
 assert.equal(carolResultScore(0,[]).score,0);
 assert.match(src,/carolResultScore\(g\.arcadePoints,g\.gateDiagnostics\)/);
});
test('protected gates do not display a fifth rating',()=>{
 assert.doesNotMatch(src+art,/NOT SCORED/i);
 assert.match(src,/diagnostic\.grade='MISS'/);
 assert.match(src,/diagnostic\.grade=grade/);
});
test('map carousel shows both neighbors and supports horizontal controls',()=>{
 assert.match(src,/\[-1,0,1\]\.map/);
 assert.match(src,/\['LEFT','RIGHT','UP','DOWN'\]/);
 assert.match(css,/map-wheel \.wheel-slot:not\(\.active\)\{display:grid!important/);
 assert.match(css,/map-stage>\.map-wheel\{display:grid!important;grid-template-columns:minmax\(0,1fr\) minmax\(0,1\.65fr\) minmax\(0,1fr\)/);
});
