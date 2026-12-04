import {test} from 'node:test';
import assert from 'node:assert/strict';
import {exhibitDay,exhibitToday,exhibitPowerStep,exhibitCompletionScore,exhibitRank,exhibitBeat} from '../src/exhibit.js';
import {characterSVG,characters} from '../src/art.js';
test('all accepted grades earn powerups; misses and uncertain input do not',()=>{
 let p={},lives=4;
 for(const grade of ['GOOD','GREAT','PERFECT','GOOD','GREAT'])({power:p,lives}=exhibitPowerStep(p,grade,lives,1));
 assert.equal(p.shield,true);assert.equal(p.clears,5);
 ({power:p,lives}=exhibitPowerStep(p,'SHIELDED',lives,2));assert.equal(p.shield,false);assert.equal(lives,4);
 ({power:p,lives}=exhibitPowerStep(p,'MISS',lives,3));assert.equal(p.clears,5);
 for(let i=0;i<5;i++)({power:p,lives}=exhibitPowerStep(p,'GOOD',lives,4));
 assert.equal(lives,5);
 for(let i=0;i<5;i++)({power:p,lives}=exhibitPowerStep(p,'GOOD',lives,5));
 assert.equal(p.bellsUntil,17);
 ({power:p,lives}=exhibitPowerStep(p,'GOOD',lives,6));assert.equal(p.bonus,15);
});
test('heart capped, bonus does not change rank score',()=>{
 const r=exhibitPowerStep({clears:9},'GOOD',5,2);assert.equal(r.lives,5);assert.equal(r.power.bonus,30);
 assert.deepEqual(exhibitCompletionScore(175,[{grade:'PERFECT'},{grade:'GREAT'},{grade:'SHIELDED'}],4),{coverage:75,rankScore:44});
});
test('daily leaderboard uses local calendar day and normalized score',()=>{
 const today=new Date(2026,11,4,1).getTime(),yesterday=new Date(2026,11,3,23).getTime();
 assert.equal(exhibitDay(today),'2026-12-04');
 assert.deepEqual(exhibitToday([{date:today},{date:yesterday}],today),[{date:today}]);
 assert.equal(exhibitRank([{rankScore:90,points:100},{rankScore:80,points:500}])[0].rankScore,90);
});
test('chart onset pulse and all character poses',()=>{
 assert.equal(exhibitBeat(.5,[1,2]),0);assert.equal(exhibitBeat(1,[1,2]),1);assert.equal(exhibitBeat(1.4,[1,2]),0);
 for(const c of characters){const poses=['idle','runA','runB','anticipate','jump','land','victory'].map(p=>characterSVG(c.id,p,true).replace(/cq-mascot-\d+/g,'ID'));assert.notEqual(poses[1],poses[2]);assert.notEqual(poses[0],poses[4]);assert.notEqual(poses[0],poses[6]);}
});

import fs from 'node:fs';
import {gateOutcome,gateGrade,CAROL_SCORING,newGateEvidence,recordGate,carolResultScore} from '../src/pitch.js';
import {exhibitGateDecision} from '../src/arcade.js';
test('actual obstacle judge consumes shield once without MISS or life loss',()=>{
 const gameCode=fs.readFileSync(new URL('../src/game.js',import.meta.url),'utf8');
 const nodes={},$=id=>nodes[id]??={dataset:{}};
 const judge=new Function('settings','keyRatio','gateOutcome','gateGrade','CAROL_SCORING','exhibitGateDecision','performance','$','audio','updateHearts','finish','cqFeverStep',gameCode.slice(gameCode.indexOf('function judge('),gameCode.indexOf('function drawLyricRail'))+';return judge;')({latency:0},()=>1,gateOutcome,gateGrade,CAROL_SCORING,exhibitGateDecision,{now:()=>1000},$,{hit(){},success(){}},()=>{},()=>{},s=>s);
 const gate={id:0,start:1,end:2.8,appear:.5,collision:3,clear:3.22,windowStart:0,windowEnd:5};
 const e=newGateEvidence();for(let i=0;i<22;i++)recordGate(e,'missing',.05);
 const g={mode:'demo',song:{id:'test',duration:5,notes:[{start:0,end:5}],instrumentals:[],gates:[gate]},gateIndex:0,renderedGates:new Set([0]),evidence:new Map([[0,e]]),feedback:'bad',voiceState:'missing',lives:3,misses:0,dodges:0,safeDodges:0,gateDiagnostics:[],challenge:true,arcadePoints:0,power:{shield:true},fever:{}};
 g.onGrade=(grade,t)=>{const next=exhibitPowerStep(g.power,grade,g.lives,t);g.power=next.power;g.lives=next.lives;};
 judge(g,2.52);assert.equal(g.power.shield,true);judge(g,3);assert.equal(g.power.shield,false);assert.equal(g.lives,3);assert.equal(g.arcadePoints,0);assert.equal(g.gateDiagnostics[0].grade,'SHIELDED');assert.equal(g.lastAward,'SHIELDED · 0');judge(g,3.1);assert.equal(g.gateDiagnostics.length,1);
 assert.equal(carolResultScore(100,[{grade:'PERFECT'},{grade:'SHIELDED'}]).score,50);
});
