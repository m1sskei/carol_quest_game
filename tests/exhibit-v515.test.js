
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {cinematicMilestone,cinematicAward,cinematicObstacleKind} from '../src/exhibit.js';
import {questGuidance,newGateEvidence,recordGate,gateOutcome,gateGrade,CAROL_SCORING,pitchMatch} from '../src/pitch.js';
import {scheduleArcade,exhibitGateDecision,isRestAt} from '../src/arcade.js';
import {songCatalog,bundledTracks,makeImportedSong,activeNote,keyRatio} from '../src/songs.js';
import {bundledCharts} from '../src/charts.js';
import {highlightWindows,highlightEvents} from '../src/highlight.js';
import {questMaps} from '../src/maps.js';
test('rest prompts stay simple and silence prompts stay actionable',()=>{
 for(const opts of [{rest:true},{pause:true}])assert.equal(questGuidance(opts).label,'Music playing');
 assert.equal(questGuidance({voiceState:'good'}).label,'Keep singing');
 assert.equal(questGuidance({voiceState:'unknown'}).label,'Sing now');
 assert.equal(questGuidance({feedback:'bad',badKind:'missing',badRun:1}).label,'Sing now');
 assert.equal(questGuidance({rest:true,inputLost:true}).label,'Mic disconnected');
});
test('combo milestones exact and non-repeating at intervening clears',()=>{
 for(const n of [5,10,20,30,50])assert.ok(cinematicMilestone(n));
 for(const n of [0,4,6,11,19,21,51])assert.equal(cinematicMilestone(n),'');
});
test('performance awards recognize achievement and completed songs',()=>{
 const r={completed:true,lives:3,bestStreak:5,grades:{PERFECT:2},judged:6};
 assert.equal(cinematicAward(r,5),'Christmas Superstar');
 assert.equal(cinematicAward({...r,bestStreak:20},4),'Combo Royalty');
 assert.equal(cinematicAward({...r,lives:1},2),'The Survivor');
 assert.equal(cinematicAward({...r,comeback:true},2),'Christmas Comeback');
 assert.equal(cinematicAward({...r,grades:{PERFECT:5}},3),'Golden Caroler');
 assert.equal(cinematicAward(r,2),'Spirit of Christmas');
 assert.equal(cinematicAward({...r,completed:false},1),'Christmas Spirit Award');
});
test('all obstacle names have a cosmetic mapping',()=>{
 for(const m of questMaps)for(const n of m.obstacles)assert.ok(cinematicObstacleKind(n));
 for(const [name,kind] of [['Gift box','gift'],['Parol stand','parol'],['Golden bells','bell'],['Cupcake','candy']])assert.equal(cinematicObstacleKind(name),kind);
});
const code=fs.readFileSync(new URL('../src/game.js',import.meta.url),'utf8');
const nodes={};const $=id=>nodes[id]??={dataset:{}};
const judge=new Function('settings','keyRatio','gateOutcome','gateGrade','CAROL_SCORING','exhibitGateDecision','performance','$','audio','updateHearts','finish',code.slice(code.indexOf('function judge('),code.indexOf('function drawLyricRail'))+';return judge;')({latency:0},keyRatio,gateOutcome,gateGrade,CAROL_SCORING,exhibitGateDecision,{now:()=>1000},$,{hit(){},success(){}},()=>{},()=>{});
for(const entry of songCatalog){
 test('full chart synthetic matching and moderate singing: '+entry.id,()=>{
 const base=makeImportedSong(entry,bundledCharts[entry.id],{duration:bundledTracks[entry.id]+.05});
 const song=scheduleArcade({...base,activity:highlightWindows[entry.id],highlightEvents:highlightEvents[entry.id]},.02);
 let last=-Infinity;song.gates=song.gates.filter(g=>{if(g.end-last<2.35)return false;last=g.end;return true;});
 assert.ok(song.gates.length>0);
 for(const cents of [0,140,350]){
 const g={mode:'demo',song,gateIndex:0,renderedGates:new Set(),evidence:new Map(),feedback:'good',voiceState:'good',lives:5,misses:0,dodges:0,safeDodges:0,gateDiagnostics:[],challenge:true,arcadePoints:0};
 for(let t=0;t<=song.duration+.1;t+=.05){
 const n=activeNote(song,t);const state=n?pitchMatch(song,t,{hz:n.freq*2**(cents/1200),confidence:.99},CAROL_SCORING.good,true).state:'rest';
 g.voiceState=state;g.feedback=state==='good'?'good':'idle';
 for(let i=g.gateIndex;i<song.gates.length;i++){
 const gate=song.gates[i];if(gate.appear<=t&&t<gate.collision&&!isRestAt(song,t))g.renderedGates.add(gate.id);
 if(gate.start>t)break;
 if(n&&t>=gate.start&&t<gate.end&&gate.ids.includes(n.id)){
 if(!g.evidence.has(gate.id))g.evidence.set(gate.id,newGateEvidence());
 recordGate(g.evidence.get(gate.id),state,.05,state==='good'?cents:null);
 }
 }
 judge(g,t);
 }
 assert.equal(g.lives,5);assert.equal(g.misses,0);assert.ok(g.dodges>0);
 assert.equal(g.gateIndex,song.gates.length);
 }
 });
}

// v5.16 audit: no points from silence / ambiguity, no phantom damage from
// unrendered gates, and exact reconciliation of every scored event.
for(const entry of songCatalog){
 test('all-song no-voice and severe-pitch audit: '+entry.id,()=>{
 const base=makeImportedSong(entry,bundledCharts[entry.id],{duration:bundledTracks[entry.id]+.05});
 const song=scheduleArcade({...base,activity:highlightWindows[entry.id],highlightEvents:highlightEvents[entry.id]},.02);
 let last=-Infinity;song.gates=song.gates.filter(gate=>{if(gate.end-last<2.35)return false;last=gate.end;return true;});
 for(const kind of ['missing','bad','unknown']){
 const g={mode:'demo',song,gateIndex:0,renderedGates:new Set(),evidence:new Map(),feedback:'idle',voiceState:'unknown',lives:5,misses:0,dodges:0,safeDodges:0,gateDiagnostics:[],challenge:true,arcadePoints:0};
 for(let t=0;t<=song.duration+.1;t+=.05){
 const n=activeNote(song,t);const state=n&&!isRestAt(song,t)?kind:'rest';
 g.voiceState=state;g.feedback=state==='missing'||state==='bad'?'bad':'idle';
 for(let i=g.gateIndex;i<song.gates.length;i++){
 const gate=song.gates[i];if(gate.appear<=t&&t<gate.collision&&!isRestAt(song,t))g.renderedGates.add(gate.id);
 if(gate.start>t)break;
 if(n&&t>=gate.start&&t<gate.end&&gate.ids.includes(n.id)&&state!=='rest'){
 if(!g.evidence.has(gate.id))g.evidence.set(gate.id,newGateEvidence());
 recordGate(g.evidence.get(gate.id),state,.05,state==='bad'?560:null);
 }
 }
 if(!judge(g,t))break;
 }
 assert.equal(g.dodges,0);assert.equal(g.arcadePoints,g.misses?-20*g.misses:0);assert.equal(g.lives,5-g.misses);
 assert.equal(new Set(g.gateDiagnostics.map(x=>x.gate)).size,g.gateDiagnostics.length);
 if(kind==='unknown')assert.equal(g.misses,0);
 else assert.ok(g.misses>0,entry.id+' '+kind);
 }
 });
}
