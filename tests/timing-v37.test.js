import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {songCatalog,bundledTracks,makeImportedSong,transposeSong,keyRatio,activeNote} from '../src/songs.js';
import {bundledCharts} from '../src/charts.js';
import {highlightWindows,highlightEvents} from '../src/highlight.js';
import {scheduleArcade,visibleGate,collisionAllowed,canTakeHeart,leadRules} from '../src/arcade.js';
import {pitchMatch,recordGate,newGateEvidence,gateOutcome,performanceScore} from '../src/pitch.js';
const base=entry=>({...makeImportedSong(entry,bundledCharts[entry.id],{duration:bundledTracks[entry.id]}),activity:highlightWindows[entry.id],highlightEvents:highlightEvents[entry.id]});
test('All eleven source MP4 audits, all 11 keys and three mic delays: no obstacle during an audited break, and entry grace plus travel time',()=>{
 for(const entry of songCatalog){
  const source=JSON.parse(readFileSync(new URL(`../public/songs/${entry.id}-motion-audit.json`,import.meta.url),'utf8'));
  assert.ok(source.events.length>0);
  for(let k=-5;k<=5;k++)for(const latency of [0,.11,.30]){
   const rate=keyRatio(k),s=scheduleArcade(transposeSong(base(entry),k),latency*rate+.02);
   if(k===0&&latency===.11)assert.ok(s.gates.length>0,entry.id);
   for(const gate of s.gates){
    assert.ok(gate.appear-gate.phraseStart>=leadRules.settle*rate-1e-6&&gate.appear-gate.windowStart>=leadRules.resumed*rate-1e-6,entry.id);
    assert.ok(gate.collision-gate.appear>=leadRules.approach*rate-1e-6,entry.id);
    assert.ok(gate.clear<=gate.windowEnd-leadRules.tail*rate+1e-6,entry.id);
    assert.ok(source.intervals.some(r=>gate.appear>=r.start&&gate.clear<=r.end),entry.id);
    assert.ok(source.events.some(t=>t>=gate.appear-.32&&t<=gate.appear),entry.id);
    assert.ok(source.events.some(t=>t>=gate.appear&&t<=gate.appear+.32),entry.id);
    assert.ok(source.events.some(t=>t>=gate.collision-.48&&t<=gate.collision+.32),entry.id);
    assert.ok(source.events.some(t=>t>=gate.collision&&t<=gate.collision+.48),entry.id);
    assert.ok(activeNote(s,gate.collision));
    assert.equal(visibleGate(gate,gate.appear-.001),false);
    assert.equal(visibleGate(gate,gate.clear),false);
    for(const rest of s.instrumentals)assert.ok(gate.clear<=rest.start||gate.appear>=rest.end,entry.id);
    assert.equal(canTakeHeart(s,gate,gate.collision,{outcome:'hit',feedback:'good'}),false);
    assert.equal(canTakeHeart(s,gate,gate.collision,{outcome:'hit',stale:true}),false);
    assert.equal(canTakeHeart(s,gate,gate.collision+.21,{outcome:'hit'}),false);
   }
   for(const rest of s.instrumentals){
    for(const gate of s.gates){
     const at=(rest.start+rest.end)/2;
     assert.equal(visibleGate(gate,at),false);
     assert.equal(canTakeHeart(s,gate,at,{outcome:'hit'}),false);
    }
   }
  }
 }
});
test('Sana Ngayong Pasko: no obstacle in visible but unhighlighted intro, or initial phrase lead-in',()=>{
 const entry=songCatalog.find(e=>e.id==='sana'),s=scheduleArcade(base(entry),.13);
 assert.ok(s.gates.length);
 assert.ok(s.gates[0].appear>=36);
 for(let t=0;t<36;t+=.1)assert.ok(!s.gates.some(g=>visibleGate(g,t)));
});
const evidence=(parts)=>{const e=newGateEvidence();for(const [state,duration,error] of parts){if(state==='rest'){recordGate(e,'rest',0);continue;}for(let t=0;t<duration-.001;t+=.05)recordGate(e,state,.05,error);}return e;};
test('Mild flat/sharp, brief voice cracks, breaths, uncertain readings and recovered pitch never take hearts',()=>{
 for(const cents of [-210,-160,160,210])assert.equal(gateOutcome(evidence([['bad',1.4,cents]]),true,true),'safe');
 assert.equal(gateOutcome(evidence([['bad',.35,350],['unknown',.15,null],['bad',.35,350]]),true,true),'safe');
 assert.equal(gateOutcome(evidence([['bad',.35,350],['rest',0,null],['bad',.35,350]]),true,true),'safe');
 assert.equal(gateOutcome(evidence([['missing',.35,null],['good',.40,0]]),true,true),'safe');
 assert.notEqual(gateOutcome(evidence([['bad',1.1,-300],['good',.15,0]]),true,true),'hit');
 assert.equal(gateOutcome(evidence([['bad',1.15,260]]),true,true),'hit');
 assert.equal(gateOutcome(evidence([['missing',1.1,null]]),true,true),'hit');
 assert.equal(gateOutcome(evidence([['unknown',1.1,null]]),true,true),'safe');
});
test('Actual matching notes at +/-140 cents and either octave score 100% on all eleven candidate charts',()=>{
 for(const entry of songCatalog){
  const s=scheduleArcade(base(entry),.13);
  for(const offset of [-140,140])for(const octave of [.5,2]){
   const e=newGateEvidence();
   for(let t=.025;t<s.duration;t+=.05){const n=activeNote(s,t);if(!n)continue;
    const m=pitchMatch(s,t,{hz:n.freq*octave*2**(offset/1200),confidence:.95},145,true,.38);recordGate(e,m.state,.05,m.error);
   }
   assert.equal(performanceScore(e).score,100,entry.id);
  }
 }
});

test('All eleven default schedules: at least one real confirmed-silence penalty and no matching-voice damage',()=>{
 for(const entry of songCatalog){
  const s=scheduleArcade(base(entry),.13);
  let hits=0;
  for(const gate of s.gates){
   const yes=newGateEvidence(),no=newGateEvidence();
   for(let t=gate.start+.025;t<gate.end;t+=.05){
    const n=activeNote(s,t);
    if(!n||!gate.ids.includes(n.id)){recordGate(yes,'rest',0);recordGate(no,'rest',0);continue;}
    const a=pitchMatch(s,t,{hz:n.freq*.5,confidence:1},145,true,.38);
    recordGate(yes,a.state,.05,a.error);
    const b=pitchMatch(s,t,{hz:0,confidence:0,silent:true},145,true,.38);
    recordGate(no,b.state,.05,b.error);
   }
   assert.equal(canTakeHeart(s,gate,gate.collision,{outcome:gateOutcome(yes,true,true),feedback:'good'}),false,entry.id);
   if(canTakeHeart(s,gate,gate.collision,{outcome:gateOutcome(no,true,true),feedback:'bad'}))hits++;
  }
  assert.ok(hits>0,entry.id);
 }
});
