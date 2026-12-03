
import test from 'node:test';
import assert from 'node:assert/strict';
import {cqProgress,cqRecordProgress,cqUnlocked,cqFeverStep,CQ_ACHIEVEMENTS} from '../src/progression.js';
import {characters,characterSVG} from '../src/art.js';
import {questMaps,mapPreview} from '../src/maps.js';
const run={mode:'mic',song:{id:'jingle',source:'bundled'},judged:10,completed:true,bestStreak:10,collectibles:10,fevers:1};
test('all accepted grades charge spirit and collect stars; 10 clears activate fever, bonus is separate',()=>{
 let g={};for(let i=0;i<10;i++)g=cqFeverStep(g,['PERFECT','GREAT','GOOD'][i%3],i*2);
 assert.equal(g.fevers,1);assert.equal(g.collectibles,10);assert.equal(g.bestStreak,10);assert.equal(g.until,28);assert.equal(g.bonus,0);
 g=cqFeverStep(g,'GOOD',20);assert.equal(g.bonus,25);assert.equal(g.collectibles,11);
 g=cqFeverStep(g,'GOOD',29);assert.equal(g.meter,1);assert.equal(g.bonus,25);
});
test('miss resets meter and streak without collecting a star or gaining bonus',()=>{
 let g=cqFeverStep({},'GOOD',1);g=cqFeverStep(g,'MISS',2);assert.equal(g.meter,0);assert.equal(g.streak,0);assert.equal(g.bestStreak,1);assert.equal(g.collectibles,1);assert.equal(g.bonus,0);
});
test('protected input and nonjudged runs cannot earn points or unlocks',()=>{
 assert.equal(cqFeverStep({},'PROTECTED',1).collectibles,0);
 for(const r of [{...run,mode:'demo'},{...run,judged:0},{...run,song:{id:'free',source:'free'}}])assert.deepEqual(cqRecordProgress({},r,5),cqProgress());
});
test('completed quests persist cumulative stars and unlock at thresholds',()=>{
 let p=cqRecordProgress({},run,5);assert.equal(p.completed,1);assert.equal(p.stars,5);
 p=cqRecordProgress(p,run,5);assert.equal(p.stars,10);assert.deepEqual(p.songs,['jingle']);assert.equal(cqUnlocked(characters.find(x=>x.id==='lola'),p),true);
 const map=questMaps.find(x=>x.id==='wonderland');assert.equal(cqUnlocked(map,p),false);
 p=cqRecordProgress(cqRecordProgress(p,run,5),run,5);assert.equal(cqUnlocked(map,p),true);
});
test('partial quests do not count as completed, but can earn combo achievements',()=>{
 const p=cqRecordProgress({}, {...run,completed:false},3);
 assert.equal(p.stars,0);assert.equal(p.completed,0);assert.equal(p.bestStreak,10);
 assert.ok(CQ_ACHIEVEMENTS.find(x=>x.id==='combo').test(p,[]));
});
test('all 17 characters and 12 worlds have unique IDs and original SVG art',()=>{
 assert.equal(characters.length,17);assert.equal(new Set(characters.map(c=>c.id)).size,17);
 assert.equal(questMaps.length,12);assert.equal(new Set(questMaps.map(c=>c.id)).size,12);
 for(const c of characters){const svg=characterSVG(c.id);assert.match(svg,/<svg/);for(const [,id] of svg.matchAll(/url\(#([^)]*)\)/g))assert.ok(svg.includes('id="'+id+'"'));}
 for(const m of questMaps){assert.match(mapPreview(m.id),/<svg/);assert.ok(m.obstacles.length>=4);}
});
test('progress is resilient to missing fields and duplicate song IDs',()=>{assert.deepEqual(cqProgress({stars:-10,songs:['x','x',1]}).songs,['x']);assert.equal(cqProgress({stars:-1}).stars,0);});
