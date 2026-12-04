import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {finalePresentation,CQ_WORLD_EVENTS} from '../src/exhibit.js';
import {AudioEngine} from '../src/audio.js';
import {questMaps} from '../src/maps.js';
const durations={"star": 329.377959, "twelve": 270.759184, "feliz": 205.44, "jingle": 118.622041, "silent": 229.668571, "joy": 124.186122, "wish": 125.283265, "pasko": 124.995918, "all-i-want": 271.203265, "sana": 239.28, "bahay": 95.425306};
test('all 11 actual bundled audio durations trigger the finale exactly 15s before the end, including an outro',()=>{
 for(const duration of Object.values(durations)){
  assert.equal(finalePresentation(duration-15.001,duration,'pinoy',true).show.finale,false);
  const cue=finalePresentation(duration-15,duration,'pinoy',true);
  assert.equal(cue.show.finale,true);assert.equal(cue.visible,true);assert.equal(cue.hideInstrumental,true);
  assert.equal(cue.label,'GRAND FINALE · 15s');
  assert.equal(finalePresentation(duration-1,duration,'pinoy',true).label,'GRAND FINALE · 1s');
  assert.equal(finalePresentation(duration,duration,'pinoy',true).show.finale,false);
 }
});
test('every map receives its own finale event, even during a rest',()=>{
 const kinds=new Set();
 for(const map of questMaps){const p=finalePresentation(90,100,map.id,true);kinds.add(p.show.finaleEvent.kind);assert.equal(p.show.finaleEvent,CQ_WORLD_EVENTS[map.id]);assert.equal(p.visible,true);}
 assert.equal(kinds.size,12);
});
test('actual game loop gives finale priority over outro and renders the themed result scene',()=>{
 const source=fs.readFileSync(new URL('../src/game.js',import.meta.url),'utf8');
 assert.match(source,/banner.hidden=.*presentation.hideInstrumental/);
 assert.match(source,/ribbon.hidden=.*!presentation.visible/);
 assert.match(source,/drawEndingScene\(ctx,r.map\?\.id/);
 const buttons=source.match(/<div class="cq-result-actions">([^]*?)<\/div>/)[1];
 const order=[...buttons.matchAll(/data-action="([^"]+)"/g)].map(x=>x[1]);
 assert.deepEqual(order,['home','retry','songs','leaderboard','souvenir']);
});
test('karaoke volume is independent of menu music and respects mute and master',()=>{
 const engine=new AudioEngine({master:100,music:0,karaoke:100});
 engine.songMedia={volume:0};engine.applyKaraokeVolume();assert.equal(engine.songMedia.volume,1);
 engine.settings.master=70;engine.applyKaraokeVolume();assert.equal(engine.songMedia.volume,.7);
 engine.karaokeOutput={gain:{value:1}};engine.settings.karaoke=0;engine.applyKaraokeVolume();
 assert.equal(engine.songMedia.volume,1);assert.equal(engine.karaokeOutput.gain.value,0);
});
test('processed karaoke path connects compressor, boost, limiter, output and analyser in order; cleans up on stop',()=>{
 const previousDocument=globalThis.document,previousLocation=globalThis.location;
 const links=[],nodes={};
 const makeNode=name=>nodes[name]={name,connect(other){links.push([name,other.name]);},disconnect(){this.disconnected=true;}};
 const param=()=>({value:0});
 const media={name:'video',pause(){},load(){},play(){return Promise.resolve();},removeAttribute(){},volume:0};
 const ctx={destination:{name:'speaker'},createMediaElementSource:()=>makeNode('source'),createAnalyser:()=>makeNode('reference'),createDynamicsCompressor:()=>Object.assign(makeNode('compressor'),Object.fromEntries(['threshold','knee','ratio','attack','release'].map(k=>[k,param()]))),createGain:()=>Object.assign(makeNode(nodes.boost?'output':'boost'),{gain:param()}),createWaveShaper:()=>makeNode('limiter')};
 globalThis.document={getElementById:()=>media};globalThis.location={protocol:'http:'};
 try{
  const engine=new AudioEngine({master:100,music:65,karaoke:100});engine.ctx=ctx;
  engine.song({mediaUrl:'one.mp4',videoUrl:'one.mp4',keyOffset:0},0);
  assert.deepEqual(links,[['source','compressor'],['compressor','boost'],['boost','limiter'],['limiter','output'],['output','reference'],['reference','speaker']]);
  assert.equal(nodes.boost.gain.value,2);assert.equal(nodes.output.gain.value,1);
  assert.ok(Math.max(...nodes.limiter.curve)<=.98);
  engine.stopSong();assert.ok(nodes.source.disconnected&&nodes.reference.disconnected&&nodes.output.disconnected&&nodes.limiter.disconnected);
 }finally{if(previousDocument===undefined)delete globalThis.document;else globalThis.document=previousDocument;if(previousLocation===undefined)delete globalThis.location;else globalThis.location=previousLocation;}
});
