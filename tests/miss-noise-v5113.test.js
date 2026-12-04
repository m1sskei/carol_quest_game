import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {questGuidance,stableQuestGuidance,analyzeMic,pitchMatch,carolFeedback,carolResultScore,gateOutcome,gateGrade,CAROL_SCORING,newGateEvidence,recordGate} from '../src/pitch.js';
import {exhibitGateDecision,canTakeHeart,collisionAllowed,isRestAt,overlapsRest,activeWindow,instrumentalCueAt} from '../src/arcade.js';
const code=fs.readFileSync(new URL('../src/game.js',import.meta.url),'utf8');
const art=fs.readFileSync(new URL('../src/art.js',import.meta.url),'utf8');
const ev=(state,err=null,frames=20)=>{const e=newGateEvidence();for(let i=0;i<frames;i++)recordGate(e,state,.05,err);return e;};
const gate={id:0,start:1,end:2,collision:2,appear:.8,clear:2.2,windowStart:.5,windowEnd:3};
const song={id:'test',duration:4,notes:[{id:0,start:.5,end:3,freq:440}],gates:[gate],activity:[{start:.5,end:3}],instrumentals:[]};
const fixture=(state='missing',err=null,visible=true)=>({mode:'demo',song,gateIndex:0,evidence:new Map([[0,ev(state,err)]]),renderedGates:new Set(visible?[0]:[]),feedback:state==='good'?'good':'bad',voiceState:state,lives:5,misses:0,dodges:0,safeDodges:0,gateDiagnostics:[],challenge:true,arcadePoints:0});
const nodes={};const $=id=>nodes[id]??=( {dataset:{}} );
let heartUpdates=0;
const judge=new Function('settings','keyRatio','isRestAt','overlapsRest','gateOutcome','gateGrade','CAROL_SCORING','canTakeHeart','collisionAllowed','performance','$','audio','updateHearts','finish','exhibitGateDecision',code.slice(code.indexOf('function judge('),code.indexOf('function drawLyricRail'))+';return judge;')({latency:0},()=>1,isRestAt,overlapsRest,gateOutcome,gateGrade,CAROL_SCORING,canTakeHeart,collisionAllowed,{now:()=>1000},$,{hit(){},success(){}},()=>heartUpdates++,()=>{},exhibitGateDecision);
test('miss at zero or low score always deducts exactly 20 and one heart, only once',()=>{
 for(const initial of [0,10,100])for(const [state,error] of [['missing',null],['bad',550],['bad',-550]]){
  const g=fixture(state,error);g.arcadePoints=initial;const before=heartUpdates;
  assert.equal(judge(g,2),true);assert.equal(g.arcadePoints,initial-20);assert.equal(g.lives,4);
  assert.equal(g.lastAward,'MISS -20');assert.equal(g.visual.kind,'hit');assert.equal(g.gateDiagnostics[0].grade,'MISS');
  assert.equal(nodes.gameScore.textContent,String(initial-20));assert.equal(heartUpdates,before+1);
  judge(g,2.05);assert.equal(g.lives,4);assert.equal(g.arcadePoints,initial-20);
 }
 assert.equal(carolResultScore(-20,[{grade:'MISS'}]).points,-20);
 assert.equal(carolResultScore(-20,[{grade:'MISS'}]).score,0);
});
test('unrendered obstacle, rest, expired collision or disconnected input cannot charge a miss',()=>{
 for(const g of [fixture('missing',null,false),{...fixture(),song:{...song,instrumentals:[{start:1.9,end:2.3}]}},{...fixture(),inputLostAt:900}]){
  judge(g,2);assert.equal(g.lives,5);assert.equal(g.arcadePoints,0);assert.equal(g.lastAward,undefined);
 }
 const late=fixture();judge(late,2.3);assert.equal(late.lives,5);assert.equal(late.lastAward,undefined);
 assert.match(art,/renderedGates\?\.add\(obstacle.id\)/);
});
test('quiet gaps are forgiven but a compact fully silent gate can miss',()=>{
 assert.equal(gateOutcome(ev('missing',null,7),false,true,.65),'safe');
 assert.equal(gateOutcome(ev('missing',null,13),false,true,.65),'hit');
 const g=fixture('good',350);judge(g,2);assert.equal(g.lastAward,'GOOD +40');assert.equal(g.visual.kind,'success');assert.equal(g.lives,5);
});
test('live warning never says MISS; top notification is tied to actual collision event',()=>{
 let f={feedback:'idle'};for(let i=0;i<20;i++)f=carolFeedback(f,'missing',.05);
 assert.equal(f.liveGrade,'SING NOW');assert.equal(f.feedback,'bad');
 for(let i=0;i<20;i++)f=carolFeedback(f,'bad',.05,550);
 assert.equal(f.liveGrade,'ADJUST PITCH');
 const draw=new Function('performance','instrumentalCueAt','isRestAt','activeNote','activeWindow','$','questGuidance','stableQuestGuidance',code.slice(code.indexOf('function drawPitchTrack('),code.indexOf('function judge('))+';return drawPitchTrack;')({now:()=>1000},instrumentalCueAt,isRestAt,(s,t)=>s.notes.find(n=>n.start<=t&&n.end>t),activeWindow,$,questGuidance,stableQuestGuidance);
 const g={...fixture(),inputLostAt:null,lastVoiceAt:1000,voiceState:'missing',feedback:'bad',badRun:1,badKind:'missing'};
 draw(g,1.5);assert.equal(nodes.rhythmStatus.textContent,'Sing now');
 g.guidance=null;g.voiceState='bad';g.badKind='off-key';draw(g,1.5);assert.equal(nodes.rhythmStatus.textContent,'Keep singing');
 g.guidance=null;g.voiceState='missing';g.badKind='missing';judge(g,2);draw(g,2);assert.equal(nodes.rhythmAward.textContent,'MISS -20 · -1 LIFE');
 assert.equal(nodes.rhythmStatus.textContent,'Sing now');
});
test('adaptive microphone rejects silence, rumble and random noise; accepts quiet and mixed pitched vocals',()=>{
 const rate=48000,n=4096;let seed=42;
 const noise=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/2**32-.5);
 const signal=fn=>Float32Array.from({length:n},(_,i)=>fn(i/rate));
 for(const samples of [signal(()=>0),signal(t=>.1*Math.sin(2*Math.PI*60*t)),signal(()=>.06*noise())]){
  const read=analyzeMic(samples,null,rate,.003);
  assert.equal(read.hz,0);assert.equal(read.silent,true);
  assert.ok(['missing','unknown'].includes(pitchMatch(song,1,read,450).state));
 }
 for(const samples of [signal(t=>.006*Math.sin(2*Math.PI*440*t)),signal(t=>.04*Math.sin(2*Math.PI*220*t)+.01*Math.sin(2*Math.PI*440*t)+.014*noise())]){
  const read=analyzeMic(samples,null,rate,.001);
  assert.ok(read.hz>0);assert.ok(read.confidence>=.82);assert.equal(read.silent,false);
 }
 const quiet=analyzeMic(signal(t=>.003*Math.sin(2*Math.PI*440*t)),null,rate,.008);assert.equal(quiet.hz,0);
});
