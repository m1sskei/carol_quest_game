import test from 'node:test';
import assert from 'node:assert/strict';
import {songCatalog,bundledTracks,makeImportedSong,transposeSong,keyRatio} from '../src/songs.js';
import {bundledCharts} from '../src/charts.js';
import {highlightWindows,highlightEvents} from '../src/highlight.js';
import {scheduleArcade,isRestAt,instrumentalCueAt,protectedRests} from '../src/arcade.js';
import {AudioEngine} from '../src/audio.js';

test('All eleven song charts: inferred gaps never produce an instrumental cue',()=>{
 let inferred=0,explicit=0;
 for(const entry of songCatalog){
  const raw={...makeImportedSong(entry,bundledCharts[entry.id],{duration:bundledTracks[entry.id]}),activity:highlightWindows[entry.id],highlightEvents:highlightEvents[entry.id]};
  for(const key of [-5,0,5]){
   const s=scheduleArcade(transposeSong(raw,key),.11*keyRatio(key)+.02);
   const approved=protectedRests(s).filter(r=>r.end-r.start>=3);
   for(const r of s.instrumentals){
    for(let t=r.start+.025;t<r.end;t+=.05){
     const allowed=approved.some(x=>t>=x.start&&t<x.end);
     assert.equal(!!instrumentalCueAt(s,t),allowed,entry.id+' @ '+t);
     assert.equal(isRestAt(s,t),true);
     if(allowed)explicit++;else inferred++;
    }
   }
   for(const r of approved)assert.ok(instrumentalCueAt(s,(r.start+r.end)/2),entry.id);
  }
 }
 assert.ok(inferred>0&&explicit>0);
});
test('Short breath stays protected but does not display Take a break',()=>{
 const s={id:'pasko',duration:120,instrumentals:[{start:32,end:32.5},{start:60.6,end:61.6}]};
 for(const t of [32.2,61]){assert.equal(isRestAt(s,t),true);assert.equal(instrumentalCueAt(s,t),null);}
 assert.equal(instrumentalCueAt(s,5).label,'Intro');
});
test('Long inferred missing-note gap is not a verified instrumental',()=>{
 const s={id:'demo',duration:120,instrumentals:[{start:20,end:45}]};
 assert.equal(isRestAt(s,30),true);assert.equal(instrumentalCueAt(s,30),null);
});
test('Menu audio does not depend on Web Audio and retries autoplay rejection',async()=>{
 const previous=globalThis.Audio;let calls=0;
 globalThis.Audio=class {constructor(src){this.src=src;this.paused=true;this.currentTime=0;}play(){calls++;if(calls===1)return Promise.reject(Error('autoplay blocked'));this.paused=false;return Promise.resolve();}pause(){this.paused=true;}};
 try{
  const a=new AudioEngine({master:80,music:65,effects:75});
  a.menu();await a.menuPending;assert.equal(a.ctx,null);assert.equal(a.menuWanted,true);assert.equal(a.menuTrack.paused,true);
  a.menu();await a.menuPending;assert.equal(a.menuTrack.paused,false);assert.equal(a.menuTrack.loop,true);
  assert.ok(a.menuTrack.src.endsWith('menu-christmas-original.wav'));assert.equal(calls,2);
  a.menu();assert.equal(calls,2);a.stopMenu();assert.equal(a.menuWanted,false);assert.equal(a.menuTrack.paused,true);
 }finally{globalThis.Audio=previous;}
});
