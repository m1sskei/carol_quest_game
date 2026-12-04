import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {questGuidance,stableQuestGuidance,carolFeedback,newGateEvidence,recordGate,gateOutcome,gateGrade,pitchMatch,CAROL_SCORING} from '../src/pitch.js';
import {cqFeverStep} from '../src/progression.js';
import {exhibitGateDecision} from '../src/arcade.js';
import {characters,characterSVG,carolerJumpHeight} from '../src/art.js';
import {questMaps} from '../src/maps.js';
import {exhibitShowState,festiveAtmosphere,victoryStyle} from '../src/exhibit.js';
test('guidance requires real voice, never claims silence is singing',()=>{
 for(const voiceState of ['missing','unknown','transition',undefined])assert.equal(questGuidance({voiceState,feedback:'good'}).label,'Sing now');
 for(const voiceState of ['good','bad'])assert.equal(questGuidance({voiceState}).label,'Keep singing');
 assert.equal(questGuidance({ready:true}).label,'Get ready');
 assert.equal(questGuidance({preVocal:true,rest:true}).label,'Get ready');
 assert.equal(questGuidance({rest:true}).label,'Music playing');
 assert.equal(questGuidance({ready:true,inputLost:true}).label,'Mic disconnected');
});
test('short voice dropout is debounced; persistent silence and resumed singing are displayed',()=>{
 const good=questGuidance({voiceState:'good'}),quiet=questGuidance({voiceState:'missing'});
 let s=stableQuestGuidance(null,good,0);
 s=stableQuestGuidance(s,quiet,100);assert.equal(s.value.label,'Keep singing');
 s=stableQuestGuidance(s,quiet,350);assert.equal(s.value.label,'Sing now');
 s=stableQuestGuidance(s,good,400);s=stableQuestGuidance(s,good,490);assert.equal(s.value.label,'Keep singing');
 s=stableQuestGuidance(s,questGuidance({ready:true}),500);assert.equal(s.value.label,'Get ready');
});
test('silence is not initially green; sustained silence and accepted note feedback',()=>{
 let x=carolFeedback({feedback:'idle'},'missing',.05);assert.equal(x.feedback,'idle');
 for(let i=0;i<18;i++)x=carolFeedback(x,'missing',.05);assert.equal(x.feedback,'bad');
 x=carolFeedback(x,'good',.05,140);assert.equal(x.feedback,'good');
});
const note={id:0,start:0,end:5,freq:440,midi:69};
const song={id:'test',duration:5,notes:[note],instrumentals:[],activity:[{start:0,end:5}]};
const gate={id:0,start:1,end:2.8,appear:.5,collision:3,clear:3.22,windowStart:0,windowEnd:5,ids:[0]};
test('noisy or ambiguous signals are never severe pitch evidence',()=>{
 for(const reading of [{hz:0,silent:true,noise:true},{hz:440,confidence:NaN},{hz:0,confidence:0,rms:.01}])assert.equal(pitchMatch(song,2,reading,450).state,'unknown');
 assert.equal(pitchMatch(song,2,{hz:0,silent:true,noise:false},450).state,'missing');
});
const ev=(state,seconds,error)=>{const e=newGateEvidence();for(let i=0;i<Math.round(seconds/.05);i++)recordGate(e,state,.05,error);return e;};
const code=fs.readFileSync(new URL('../src/game.js',import.meta.url),'utf8');
const nodes={};const $=id=>nodes[id]??={dataset:{}};
let ended=0;
const judge=new Function('settings','keyRatio','gateOutcome','gateGrade','CAROL_SCORING','exhibitGateDecision','performance','$','audio','updateHearts','finish','cqFeverStep',code.slice(code.indexOf('function judge('),code.indexOf('function drawLyricRail'))+';return judge;')({latency:0},()=>1,gateOutcome,gateGrade,CAROL_SCORING,exhibitGateDecision,{now:()=>1000},$,{hit(){},success(){}},()=>{},()=>ended++,cqFeverStep);
const fixture=(e,voiceState,feedback='good')=>({mode:'demo',song:{...song,gates:[gate]},gateIndex:0,renderedGates:new Set([0]),evidence:new Map([[0,e]]),feedback,voiceState,lives:5,misses:0,dodges:0,safeDodges:0,gateDiagnostics:[],challenge:true,arcadePoints:0,fever:{meter:0,until:0,bonus:0,collectibles:0,fevers:0,bestStreak:0,streak:0}});
test('real judge: accepted notes win over prior bad evidence and jump before contact, once only',()=>{
 for(const [cents,points] of [[0,100],[140,75],[350,40]]){
  let e=ev('bad',1,560);for(let i=0;i<6;i++)recordGate(e,'good',.05,cents);
  const g=fixture(e,'good');judge(g,2.52);assert.equal(g.lives,5);assert.equal(g.arcadePoints,points);assert.equal(g.visual.launchedAt,2.52);assert.ok(carolerJumpHeight(g.visual,g.visual.at+.48)>130);
  judge(g,3);assert.equal(g.arcadePoints,points);assert.equal(g.gateDiagnostics.length,1);
 }
});
test('real judge: confirmed silence / severe pitch, exactly one MISS and one heart',()=>{
 for(const [state,error] of [['missing',null],['bad',560]]){
  const g=fixture(ev(state,1.1,error),state,'bad');judge(g,2.52);assert.equal(g.lives,5);judge(g,3);judge(g,3.05);assert.equal(g.lives,4);assert.equal(g.arcadePoints,-20);assert.equal(g.lastAward,'MISS -20');assert.equal(g.gateDiagnostics.length,1);
 }
});
test('real judge: uncertain, invisible, stale, accepted-current and shielded obstacles do not lose hearts',()=>{
 const e=ev('missing',1.1);
 for(const opt of [{voiceState:'unknown'},{renderedGates:new Set()},{inputLostAt:0},{voiceState:'good'},{power:{shield:true}}]){
  const g=Object.assign(fixture(e,'missing','bad'),opt);judge(g,3);assert.equal(g.lives,5);assert.equal(g.arcadePoints,0);
 }
});
test('last heart ends once',()=>{
 const g=fixture(ev('missing',1.1),'missing','bad');g.lives=1;assert.equal(judge(g,3),false);assert.equal(g.lives,0);judge(g,3.05);assert.equal(ended,1);
});
test('all characters have mouth, blink, damage face and a victory style',()=>{
 for(const c of characters){assert.match(characterSVG(c.id,'runA:sing',true),/rx="7" ry="5.5"/);assert.match(characterSVG(c.id,'runA:blink',true),/M80 76q6 4 13 0/);assert.match(characterSVG(c.id,'idle:hit',true),/M94 97q7-7 14 0/);assert.ok(victoryStyle(c.id));}
});
test('map-specific finales have distinct themes and atmosphere rises without affecting scores',()=>{
 const kinds=new Set(questMaps.map(m=>exhibitShowState(95,100,m.id).finaleEvent.kind));assert.equal(kinds.size,12);assert.equal(festiveAtmosphere(-1,100),0);assert.equal(festiveAtmosphere(100,100),1);assert.ok(festiveAtmosphere(90,100)>festiveAtmosphere(20,100));
});
