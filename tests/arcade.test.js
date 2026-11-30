
import test from 'node:test';
import assert from 'node:assert/strict';
import {songCatalog,bundledTracks,makeImportedSong,activeNote} from '../src/songs.js';
import {bundledCharts} from '../src/charts.js';
import {highlightWindows,highlightEvents} from '../src/highlight.js';
import {scheduleArcade,visibleGate,collisionAllowed,rankEntries,saveEntry,playerName} from '../src/arcade.js';
import {performanceScore,newGateEvidence,recordGate,gateOutcome,pitchMatch} from '../src/pitch.js';
test('11 recordings: entire visible obstacle lifetime and collision confined to active karaoke windows',()=>{
 for(const entry of songCatalog){
  const chart=bundledCharts[entry.id];
  const base=makeImportedSong(entry,chart,{duration:bundledTracks[entry.id]+.05});
  for(const delay of [.02,.13,.32]){
   const s=scheduleArcade({...base,activity:highlightWindows[entry.id],highlightEvents:highlightEvents[entry.id]},delay);
   assert.ok(s.gates.length>0,entry.id+' no gates');
   for(const g of s.gates){
    assert.ok(g.appear>=g.windowStart && g.clear<=g.windowEnd,entry.id);
    for(const r of s.instrumentals)assert.ok(g.clear<=r.start||g.appear>=r.end,entry.id);
    assert.equal(visibleGate(g,g.appear-.001),false);
    assert.equal(visibleGate(g,g.collision),true);
    assert.equal(visibleGate(g,g.clear),false);
   }
   for(const r of s.instrumentals)assert.equal(pitchMatch(s,(r.start+r.end)/2,{hz:440,confidence:1},85).state,'rest');
  }
 }
});
test('new schedule yields nonzero gates and valid simulated percent for all 11 tracks',()=>{
 for(const entry of songCatalog){
  const s=scheduleArcade({...makeImportedSong(entry,bundledCharts[entry.id],{duration:bundledTracks[entry.id]+.05}),activity:highlightWindows[entry.id],highlightEvents:highlightEvents[entry.id]},.13);
  const good=newGateEvidence(),missing=newGateEvidence();
  const evidence=new Map();
  for(let t=.025;t<s.duration;t+=.05){
   const n=activeNote(s,t);if(!n)continue;
   const ok=pitchMatch(s,t,{hz:n.freq/2,confidence:1},85),no=pitchMatch(s,t,{hz:0,confidence:0,silent:true},85);
   recordGate(good,ok.state,.05);recordGate(missing,no.state,.05);
   for(const g of s.gates)if(t>=g.start&&t<g.end&&g.ids.includes(n.id)){
    if(!evidence.has(g.id))evidence.set(g.id,newGateEvidence());recordGate(evidence.get(g.id),no.state,.05);
   }
  }
  assert.equal(performanceScore(good).score,100,entry.id);
  assert.equal(performanceScore(missing).score,0,entry.id);
  assert.ok(s.gates.some(g=>gateOutcome(evidence.get(g.id),true)==='hit'),entry.id);
 }
});
test('uncertain microphone frames do not reduce accuracy of confident singing, silence does',()=>{
 const e=newGateEvidence();
 for(let i=0;i<20;i++)recordGate(e,'good',.05);
 for(let i=0;i<10;i++)recordGate(e,'unknown',.05);
 assert.equal(performanceScore(e).score,100);assert.equal(performanceScore(e).certainty,67);
 for(let i=0;i<20;i++)recordGate(e,'missing',.05);
 assert.equal(performanceScore(e).score,50);
});
test('leaderboard replaces existing run by ID, ranks completed first and supports names',()=>{
 const a={id:'a',name:'TALA',completed:true,score:80,accuracy:80,lives:4,date:1};
 const b={id:'b',name:'JUAN',completed:true,score:95,accuracy:95,lives:5,date:2};
 const c={id:'c',name:'PLAYER',completed:false,score:100,accuracy:100,lives:5,date:3};
 let list=saveEntry(saveEntry(saveEntry([],a),b),c);
 assert.deepEqual(rankEntries(list).map(x=>x.id),['b','a','c']);
 list=saveEntry(list,{...a,name:'MARIA'});assert.equal(list.length,3);assert.equal(list.find(x=>x.id==='a').name,'MARIA');
 assert.equal(playerName('  Juan  '),'Juan');assert.equal(playerName(''),'PLAYER');
});

test('ranked gate penalizes sustained confirmed silence, not unobserved or unclear input',()=>{
 assert.equal(gateOutcome(undefined,true,true),'safe');
 for(const state of ['missing','unknown','bad']){
  const e=newGateEvidence();for(let i=0;i<24;i++)recordGate(e,state,.05,state==='bad'?260:null);
  assert.equal(gateOutcome(e,true,true),state==='unknown'?'safe':'hit',state);
  assert.equal(performanceScore(e).score,0);
 }
 const e=newGateEvidence();for(let i=0;i<24;i++)recordGate(e,'good',.05);
 assert.equal(gateOutcome(e,true,true),'success');
 const recovered=newGateEvidence();for(let i=0;i<10;i++)recordGate(recovered,'bad',.05);for(let i=0;i<10;i++)recordGate(recovered,'good',.05);
 assert.notEqual(gateOutcome(recovered,true,true),'hit');
});
test('all 11 default schedules preserve matching voices and penalize confirmed sustained silence only',()=>{
 for(const entry of songCatalog){
  const s=scheduleArcade({...makeImportedSong(entry,bundledCharts[entry.id],{duration:bundledTracks[entry.id]+.05}),activity:highlightWindows[entry.id],highlightEvents:highlightEvents[entry.id]},.13);
  assert.ok(s.gates.length>0,entry.id+' '+s.gates.length);
  for(const gate of s.gates){
   const yes=newGateEvidence(),no=newGateEvidence(),unknown=newGateEvidence();
   for(let t=gate.start+.025;t<gate.end;t+=.05){const n=activeNote(s,t);if(!n||!gate.ids.includes(n.id)){for(const e of [yes,no,unknown])recordGate(e,'rest',0);continue;}
    recordGate(yes,pitchMatch(s,t,{hz:n.freq/2,confidence:1},85).state,.05);
    recordGate(no,pitchMatch(s,t,{hz:0,confidence:0,silent:true},85).state,.05);
    recordGate(unknown,pitchMatch(s,t,{hz:0,confidence:0,rms:.01,silent:false},85).state,.05);
   }
   assert.equal(gateOutcome(yes,true,true),'success',entry.id);
   assert.equal(gateOutcome(no,true,true),((no.missing>=.45&&no.bestMissing>=.38&&no.runMissing>=.20)||(no.missing>=.85&&no.bestMissing>=.40))?'hit':'safe',entry.id);
   assert.equal(gateOutcome(unknown,true,true),'safe',entry.id);
   assert.ok(gate.collision-gate.appear>=.849);
  }
 }
});

test('forgiving ranked judge: small and moderate pitch deviations, brief crack and recovery do not cost hearts',()=>{
 const evidence=(parts)=>{const e=newGateEvidence();for(const [state,seconds,error] of parts)for(let t=0;t<seconds-.001;t+=.05)recordGate(e,state,.05,error);return e;};
 for(const error of [-145,125,155])assert.notEqual(gateOutcome(evidence([['bad',1.2,error]]),true,true),'hit');
 assert.notEqual(gateOutcome(evidence([['good',.40,0],['bad',.30,350],['good',.20,0]]),true,true),'hit');
 assert.equal(gateOutcome(evidence([['bad',1.1,-230]]),true,true),'hit');
 assert.equal(gateOutcome(evidence([['bad',1.1,240]]),true,true),'hit');
 assert.equal(gateOutcome(evidence([['missing',1.1,null]]),true,true),'hit');
 assert.equal(gateOutcome(evidence([['unknown',1.1,null]]),true,true),'safe');
});
test('all eleven recordings: moderate detuning in either octave is accepted by the widened tolerance',()=>{
 for(const entry of songCatalog){
  const s=scheduleArcade({...makeImportedSong(entry,bundledCharts[entry.id],{duration:bundledTracks[entry.id]+.05}),activity:highlightWindows[entry.id],highlightEvents:highlightEvents[entry.id]},.13);
  for(const factor of [2,.5])for(const cents of [-65,65,-100,100]){
   const e=newGateEvidence();
   for(let t=.025;t<s.duration;t+=.05){const n=activeNote(s,t);if(!n)continue;const m=pitchMatch(s,t,{hz:n.freq*factor*2**(cents/1200),confidence:.95},115,true,.27);recordGate(e,m.state,.05,m.error);}
   assert.equal(performanceScore(e).score,100,entry.id+' '+cents);
  }
 }
});

test('all eleven: each gate lands on a note, never spans a chart breath > 240 ms, and late frames cannot take hearts',()=>{
 for(const entry of songCatalog){
  const base=makeImportedSong(entry,bundledCharts[entry.id],{duration:bundledTracks[entry.id]+.05});
  for(const delay of [.02,.13,.32]){
   const s=scheduleArcade({...base,activity:highlightWindows[entry.id],highlightEvents:highlightEvents[entry.id]},delay);
   for(const g of s.gates){
    assert.ok(activeNote(s,g.collision),entry.id);
    assert.equal(collisionAllowed(s,g,g.collision),true,entry.id);
    assert.equal(collisionAllowed(s,g,g.collision+.21),false,entry.id);
    for(let i=1;i<s.notes.length;i++){
     const a=s.notes[i-1].end,b=s.notes[i].start;
     if(b-a>.240001)assert.ok(g.clear<=a+1e-6||g.appear>=b-1e-6,entry.id);
    }
   }
   for(const r of s.instrumentals)for(const g of s.gates)assert.equal(collisionAllowed(s,g,(r.start+r.end)/2),false);
  }
 }
});
test('short chart breath splits a previously broad lyric interval',()=>{
 const notes=[{id:0,start:1,end:2,midi:60},{id:1,start:2,end:3,midi:60},{id:2,start:3.36,end:4.8,midi:60},{id:3,start:4.8,end:6,midi:60}];
 const s=scheduleArcade({duration:8,notes,activity:[{start:1,end:6}]},.13);
 assert.ok(s.instrumentals.some(r=>r.start===3&&r.end===3.36));
 for(const g of s.gates)assert.ok(g.clear<=3||g.appear>=3.36);
});
