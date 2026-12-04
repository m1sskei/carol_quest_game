import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {CAROL_SCORING, pitchMatch,pitchGrade,gateGrade,gateOutcome,recordGate,newGateEvidence,performanceScore,carolFeedback} from '../src/pitch.js';
import {carolerJumpHeight} from '../src/art.js';
import {exhibitGateDecision,canTakeHeart,collisionAllowed,isRestAt,overlapsRest} from '../src/arcade.js';
const ev=(state,error,frames=20)=>{const e=newGateEvidence();for(let i=0;i<frames;i++)recordGate(e,state,.05,error);return e;};
test('all three tiers award matching gate grades and proportional result score',()=>{
 for(const [err,grade,points] of [[0,'PERFECT',100],[-50,'PERFECT',100],[120,'GREAT',75],[-200,'GREAT',75],[250,'GOOD',40],[-450,'GOOD',40]]){
  const e=ev('good',err);
  assert.equal(pitchGrade(err),grade);assert.equal(gateGrade(e),grade);
  assert.equal(gateOutcome(e),'success');assert.equal(performanceScore(e).score,points);
 }
});
test('live lights are green for accepted pitch and short cracks, red only for sustained errors or silence',()=>{
 for(const [state,error] of [['bad',510],['bad',-510],['missing',null]]){
  let f={feedback:'idle'};
  f=carolFeedback(f,'good',.05,300);assert.equal(f.feedback,'good');
  for(let i=0;i<15;i++){f=carolFeedback(f,state,.05,error);assert.equal(f.feedback,'good');}
  f=carolFeedback(f,state,.05,error);assert.equal(f.feedback,'bad');
  f=carolFeedback(f,'good',.05,-350);assert.equal(f.feedback,'good');
  f=carolFeedback(f,'rest',0);assert.equal(f.feedback,'idle');
 }
});
test('brief pitch slips and mic uncertainty do not cause a hit; sustained sharp, flat and silence do',()=>{
 for(const error of [-510,510]){
  assert.equal(gateOutcome(ev('bad',error)),'hit');
  const e=ev('bad',error,6);for(let i=0;i<8;i++)recordGate(e,'good',.05,350);
  assert.equal(gateOutcome(e),'success');assert.equal(gateGrade(e),'GOOD');
 }
 assert.equal(gateOutcome(ev('missing',null)),'hit');
 assert.equal(gateOutcome(ev('missing',null,7)),'safe');
 assert.equal(gateOutcome(ev('unknown',null)),'safe');
 assert.equal(gateOutcome(ev('good',350,3)),'success');
});
test('pitchMatch uses same forgiving tier boundaries in both sharp and flat directions',()=>{
 const song={notes:[{id:0,start:0,end:3,freq:440}],instrumentals:[]};
 for(const error of [-451,-450,-200,0,200,450,451]){
  const r=pitchMatch(song,1,{hz:440*2**(error/1200),confidence:1},CAROL_SCORING.good,false);
  assert.equal(r.state,Math.abs(error)<=450?'good':'bad');
 }
});
test('actual game collision awards points and starts full jump for each grade; sustained miss stays grounded',()=>{
 const source=fs.readFileSync(new URL('../src/game.js',import.meta.url),'utf8');
 const code=source.slice(source.indexOf('function judge('),source.indexOf('function drawLyricRail'));
 const node={dataset:{}};
 const judge=new Function('settings','keyRatio','isRestAt','overlapsRest','gateOutcome','gateGrade','CAROL_SCORING','canTakeHeart','collisionAllowed','performance','$','audio','updateHearts','finish','exhibitGateDecision',code+';return judge;')({latency:0},()=>1,isRestAt,overlapsRest,gateOutcome,gateGrade,CAROL_SCORING,canTakeHeart,collisionAllowed,{now:()=>1000},()=>node,{hit(){},success(){}},()=>{},()=>{},exhibitGateDecision);
 const gate={id:0,start:1,end:2,collision:2,appear:.8,clear:2.2,windowStart:.5,windowEnd:3};
 for(const [state,error,grade,points] of [['good',0,'PERFECT',100],['good',140,'GREAT',75],['good',350,'GOOD',40],['bad',510,'MISS',-20],['missing',null,'MISS',-20]]){
  const g={mode:'demo',song:{id:'test',duration:4,notes:[{start:.5,end:3}],gates:[gate],instrumentals:[]},gateIndex:0,renderedGates:new Set([0]),evidence:new Map([[0,ev(state,error)]]),feedback:state==='good'?'good':'bad',lives:5,misses:0,dodges:0,gateDiagnostics:[],challenge:true,arcadePoints:100};
  assert.equal(judge(g,2),true);assert.equal(g.arcadePoints,100+points);
  assert.equal(g.visual.kind,points>0?'success':'hit');
  assert.equal(g.lives,points>0?5:4);
  if(points>0){assert.equal(g.visual.award,grade+' +'+points);assert.ok(carolerJumpHeight(g.visual,1.41)>120);assert.ok(carolerJumpHeight(g.visual,1.70)>40);assert.equal(carolerJumpHeight(g.visual,2.11),0);}
  else assert.equal(carolerJumpHeight(g.visual,1.41),0);
 }
 assert.doesNotMatch(source,/playHeroVoice|heroLines|stopHeroVoice/);
});
