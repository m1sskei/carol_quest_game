import {test} from 'node:test';
import assert from 'node:assert/strict';
import {existsSync,readFileSync,statSync} from 'node:fs';
import {characters,characterSVG,landscapeSVG} from '../src/art.js';
test('nine unique heroes have artwork and bundled character voice clips',()=>{
 assert.equal(characters.length,9);assert.equal(new Set(characters.map(c=>c.id)).size,9);
 for(const c of characters){const svg=characterSVG(c.id);assert.ok(svg.includes(c.name));assert.ok(!svg.includes('undefined'));const voice=new URL('../public/voices/'+c.id+'.wav',import.meta.url);assert.ok(existsSync(voice));assert.equal(readFileSync(voice).toString('ascii',0,4),'RIFF');}
 for(const id of ['tala','junjun','belen'])assert.ok(characters.some(c=>c.id===id));
});
test('Pinoy scene includes local stores and animation hooks',()=>{
 const scene=landscapeSVG();for(const feature of ['SARI-SARI STORE','BIBINGKA','parol-sway','caroler-bob','pinoy-star'])assert.ok(scene.includes(feature));
});

import {questMaps,mapPreview} from '../src/maps.js';
test('default map is Filipino, with distinct alternative map art and obstacle sets',()=>{
 assert.equal(questMaps[0].id,'pinoy');assert.equal(questMaps.length,8);
 assert.equal(new Set(questMaps.flatMap(m=>m.obstacles)).size,questMaps.flatMap(m=>m.obstacles).length);
 for(const m of questMaps.slice(1)){const svg=mapPreview(m.id);assert.ok(svg.startsWith('<svg'));assert.ok(!svg.includes('undefined'));}
 assert.equal(new Set(questMaps.slice(1).map(m=>mapPreview(m.id))).size,7);
});
