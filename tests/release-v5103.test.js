import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {newGateEvidence,recordGate,gateOutcome} from '../src/pitch.js';
const game=fs.readFileSync(new URL('../src/game.js',import.meta.url),'utf8');
test('karaoke source remains visible before extraction',()=>{
 const code=game.slice(game.indexOf('function drawLyricRail'),game.indexOf('function recoverPlayback'));
 const nodes={karaokeVideo:{readyState:0,classList:{remove(){}}},lyricCanvas:{},lyricFallback:{}};
 const draw=new Function('$',code+';return drawLyricRail')(id=>nodes[id]);
 draw({song:{videoUrl:'song.mp4'}},10,null);
 assert.equal(nodes.karaokeVideo.hidden,false);assert.equal(nodes.lyricFallback.hidden,true);
});
test('sustained silence across short chart gaps is penalized, brief breath and matching singing are safe',()=>{
 const e=newGateEvidence();
 for(let i=0;i<8;i++)recordGate(e,'missing',.05);
 recordGate(e,'rest',0);
 for(let i=0;i<3;i++)recordGate(e,'missing',.05);
 assert.equal(gateOutcome(e,true,true),'hit');
 const b=newGateEvidence();for(let i=0;i<4;i++)recordGate(b,'missing',.05);for(let i=0;i<12;i++)recordGate(b,'good',.05);
 assert.notEqual(gateOutcome(b,true,true),'hit');
});
test('deck transitions use previous card positions and respect reduced motion',()=>{
 assert.match(game,/getBoundingClientRect/);assert.match(game,/el.animate/);assert.match(game,/prefers-reduced-motion/);
});
