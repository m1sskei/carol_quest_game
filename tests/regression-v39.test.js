import test from 'node:test';
import assert from 'node:assert/strict';
import {songCatalog,bundledTracks,makeImportedSong,transposeSong,keyRatio} from '../src/songs.js';
import {bundledCharts} from '../src/charts.js';
import {highlightWindows,highlightEvents} from '../src/highlight.js';
import {scheduleArcade,isRestAt,obstacleVisible,collisionAllowed,canTakeHeart,protectedRests} from '../src/arcade.js';

test('Sana source video displays (Instrumental) at 105–109 seconds: even deliberately false note and highlight data cannot override rest',()=>{
 const notes=Array.from({length:32},(_,id)=>({id,start:101+id*.35,end:101+(id+1)*.35,midi:60,freq:261.63}));
 const source={id:'sana',duration:240,notes,activity:[{start:101,end:113}],highlightEvents:Array.from({length:60},(_,i)=>101+i*.2)};
 const forged={id:999,appear:104,collision:106.38,clear:106.6,start:104,end:106.25,windowStart:101,windowEnd:113};
 const s=scheduleArcade(source,.13);
 for(let t=101.5;t<111.5;t+=.025){
  assert.equal(isRestAt(s,t),true);
  assert.equal(obstacleVisible({...source,instrumentals:[]},forged,t),false);
  assert.equal(canTakeHeart({...source,instrumentals:[]},forged,t,{outcome:'hit'}),false);
  assert.ok(!s.gates.some(g=>obstacleVisible(s,g,t)));
 }
 assert.equal(collisionAllowed({...source,instrumentals:[]},forged,106.38),false);
});
test('Across every song, key and latency, independent source rest blocks exclude complete obstacle lifetime and stale visual objects',()=>{
 for(const entry of songCatalog){
  const raw={...makeImportedSong(entry,bundledCharts[entry.id],{duration:bundledTracks[entry.id]}),activity:highlightWindows[entry.id],highlightEvents:highlightEvents[entry.id]};
  for(let key=-5;key<=5;key++)for(const latency of [0,.11,.30]){
   const s=scheduleArcade(transposeSong(raw,key),latency*keyRatio(key)+.02);
   for(const r of protectedRests(s)){
    const mid=(r.start+r.end)/2;
    assert.equal(isRestAt(s,mid),true,entry.id);
    const stale={appear:r.start-.5,collision:mid,clear:r.end+.5,start:r.start-.25,end:mid,windowStart:0,windowEnd:s.duration+1};
    assert.equal(obstacleVisible(s,stale,mid),false,entry.id);
    assert.equal(canTakeHeart(s,stale,mid,{outcome:'hit'}),false,entry.id);
    for(const g of s.gates)assert.ok(g.clear<=r.start||g.appear>=r.end,entry.id);
   }
  }
 }
});
test('All songs retain playable challenges, no gate crosses a static lyric-highlight pause >610 ms',()=>{
 for(const entry of songCatalog){
  const s=scheduleArcade({...makeImportedSong(entry,bundledCharts[entry.id],{duration:bundledTracks[entry.id]}),activity:highlightWindows[entry.id],highlightEvents:highlightEvents[entry.id]},.13);
  assert.ok(s.gates.length>=2,entry.id);
  for(const g of s.gates){
   const times=[g.appear,...s.highlightEvents.filter(t=>t>g.appear&&t<g.clear),g.clear];
   assert.ok(times.every((t,i)=>!i||t-times[i-1]<=.610001),entry.id);
  }
 }
});
