import {test} from 'node:test';
import assert from 'node:assert/strict';
import {existsSync,statSync} from 'node:fs';
import {characters,characterSVG,landscapeSVG} from '../src/art.js';
test('nine unique heroes have artwork and offline voice clips',()=>{
 assert.equal(characters.length,9);assert.equal(new Set(characters.map(c=>c.id)).size,9);
 for(const c of characters){const svg=characterSVG(c.id);assert.ok(svg.includes(c.name));assert.ok(!svg.includes('undefined'));assert.ok(statSync(new URL('../public/voices/'+c.id+'.wav',import.meta.url)).size>44);}
 for(const id of ['tala','junjun','belen'])assert.ok(characters.some(c=>c.id===id));
});
test('Pinoy scene includes local stores and animation hooks',()=>{
 const scene=landscapeSVG();for(const feature of ['SARI-SARI STORE','BIBINGKA','parol-sway','caroler-bob','pinoy-star'])assert.ok(scene.includes(feature));
});
