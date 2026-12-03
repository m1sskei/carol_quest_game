import test from 'node:test';
import assert from 'node:assert/strict';
import {analyzeMic,gateOutcome,newGateEvidence,recordGate,performanceScore,pitchMatch} from '../src/pitch.js';
import {songCatalog,bundledTracks,makeImportedSong} from '../src/songs.js';
import {bundledCharts} from '../src/charts.js';
import {highlightWindows,highlightEvents} from '../src/highlight.js';
import {scheduleArcade,visibleGate} from '../src/arcade.js';
test('three delayed backing paths cannot earn singing points in the synthetic fixture',()=>{
 const rate=48000,n=4096;
 let state=17;
 const ref=Float32Array.from({length:32768},(_,i)=>{state=(state*1664525+1013904223)>>>0;return .16*Math.sin(2*Math.PI*197*i/rate)+.10*Math.sin(2*Math.PI*307*i/rate)+.04*(state/2**32-.5);});
 const echo=Float32Array.from({length:n},(_,i)=>.4*ref[ref.length-n-1800+i]+.12*ref[ref.length-n-3600+i]+.06*ref[ref.length-n-6100+i]);
 const a=analyzeMic(echo,ref,rate);
 assert.equal(a.hz,0);
 const quiet=analyzeMic(new Float32Array(n),ref,rate);assert.equal(quiet.silent,true);
 const voice=analyzeMic(Float32Array.from({length:n},(_,i)=>.006*Math.sin(2*Math.PI*440*i/rate)),new Float32Array(ref.length),rate);
 assert.ok(Math.abs(voice.hz-440)<4);assert.equal(voice.silent,false);
});
test('all 11 default tracks now have more than one obstacle; safe windows retained',()=>{
 for(const e of songCatalog){
  const s=scheduleArcade({...makeImportedSong(e,bundledCharts[e.id],{duration:bundledTracks[e.id]}),activity:highlightWindows[e.id],highlightEvents:highlightEvents[e.id]},.13);
  assert.ok(s.gates.length>=2,e.id);
  for(const g of s.gates){assert.ok(g.appear-g.phraseStart>=1-1e-8);assert.ok(g.collision-g.appear>=.90-1e-8);assert.ok(visibleGate(g,(g.appear+g.collision)/2));}
 }
});
test('compact challenge: sustained silence is a miss, a short breath or no confirmed pitch is not a successful dodge',()=>{
 const make=(type,seconds)=>{const e=newGateEvidence();for(let i=0;i<Math.round(seconds/.05);i++)recordGate(e,type,.05,type==='good'?0:null);return e;};
 assert.equal(gateOutcome(make('missing',.65),true,true,.65),'hit');
 assert.equal(gateOutcome(make('missing',.3),true,true),'safe');
 assert.equal(gateOutcome(make('unknown',1.2),true,true),'safe');
 assert.equal(performanceScore(make('missing',1)).score,0);
 assert.equal(performanceScore(make('unknown',1)).score,0);
 assert.equal(gateOutcome(make('good',1),true,true),'success');
});
