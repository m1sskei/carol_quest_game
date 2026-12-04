import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {exhibitShowState,CQ_WORLD_EVENTS,CQ_CHARACTER_EFFECTS} from '../src/exhibit.js';
import {characters} from '../src/art.js';
import {questMaps} from '../src/maps.js';
test('finale uses actual supplied duration and is cosmetic',()=>{
 assert.equal(exhibitShowState(84.9,100,'pinoy').finale,false);
 assert.equal(exhibitShowState(85,100,'pinoy').finale,true);
 assert.equal(exhibitShowState(99,100,'pinoy').event,null);
 assert.equal(exhibitShowState(100,100,'pinoy').finale,false);
 assert.equal(exhibitShowState(-1,100,'pinoy').event,null);
 assert.equal(exhibitShowState(10,15,'pinoy').finale,false);
});
test('unique scheduled event in each world with quiet intervals',()=>{
 assert.equal(new Set(questMaps.map(m=>CQ_WORLD_EVENTS[m.id].kind)).size,12);
 for(const m of questMaps){assert.equal(exhibitShowState(10,100,m.id).event,CQ_WORLD_EVENTS[m.id]);assert.equal(exhibitShowState(16,100,m.id).event,null);}
});
test('all 17 carolers have signature effects',()=>{
 assert.equal(characters.length,17);
 for(const c of characters)assert.ok(CQ_CHARACTER_EFFECTS[c.id]);
 assert.equal(CQ_CHARACTER_EFFECTS.noel[0],'rainbow');
});
test('video rail never shows next cue or text fallback over a video',()=>{
 const code=fs.readFileSync(new URL('../src/game.js',import.meta.url),'utf8');
 const nodes={karaokeVideo:{dataset:{},classList:{remove(){} }},lyricCanvas:{},lyricFallback:{},lyricLine:{setAttribute(){}}};
 const fn=new Function('$',code.slice(code.indexOf('function drawLyricRail'),code.indexOf('function recoverPlayback'))+';return drawLyricRail;')(id=>nodes[id]);
 fn({song:{videoUrl:'test.mp4'}},0);assert.equal(nodes.karaokeVideo.hidden,false);assert.equal(nodes.lyricFallback.hidden,true);assert.equal(nodes.lyricCanvas.hidden,true);
 fn({song:{}},0);assert.equal(nodes.karaokeVideo.hidden,true);assert.equal(nodes.lyricFallback.hidden,false);
 nodes.karaokeVideo.error={};fn({song:{videoUrl:'test.mp4'}},0);assert.equal(nodes.lyricFallback.hidden,false);
 assert.ok(!code.includes('id="nextCue"'));assert.ok(!code.includes('id="nextLine"'));
});
