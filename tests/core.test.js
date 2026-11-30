import test from 'node:test';
import assert from 'node:assert/strict';
import {songs,centsError,hz,activeNote,scoreNotes,songCatalog,bundledTracks,parseTimedLyrics,lyricAt,makeImportedSong} from '../src/songs.js';
import {detectPitch} from '../src/pitch.js';
test('each carol has three safe instrumental sections and no overlapping gates',()=>{
 for(const s of songs){assert.equal(s.instrumentals.length,3);assert.ok(s.notes.length>20);assert.equal(s.gates.length,s.lines.length);
 for(const r of s.instrumentals){assert.ok(!activeNote(s,(r.start+r.end)/2));for(const g of s.gates)assert.ok(g.end<=r.start+1e-8||g.start>=r.end-1e-8);}
 for(const n of s.notes){assert.equal(activeNote(s,(n.start+n.end)/2).id,n.id);assert.ok(n.end>n.start);}
 }
});
test('octave flexibility, pitch not loudness',()=>{
 assert.ok(Math.abs(centsError(880,440))<1e-8);assert.equal(centsError(880,440,false),1200);assert.equal(centsError(0,440),null);assert.ok(Math.abs(centsError(hz(70),440)-100)<.001);
});
test('YIN detects varied pitches at two amplitudes and common sample rates',()=>{
 for(const rate of [44100,48000])for(const f of [82.41,110,220,329.63,440,659.25])for(const amplitude of [.025,.5]){
 const buf=Float32Array.from({length:4096},(_,i)=>amplitude*Math.sin(2*Math.PI*f*i/rate));const result=detectPitch(buf,rate);assert.ok(result.confidence>.8,`${f} confidence ${result.confidence}`);assert.ok(Math.abs(centsError(result.hz,f,false))<15,`${f} detected ${result.hz}`);
 }
 assert.equal(detectPitch(new Float32Array(4096),48000).hz,0);
});
test('score accounts for missed and unplayed notes',()=>{
 assert.equal(scoreNotes([{total:5,points:5},{total:0,points:0}]),50);
 assert.equal(scoreNotes([{total:5,points:5},{total:2,points:2}]),100);
});

test('catalog contains only 11 bundled karaoke MP3s',()=>{
 assert.equal(songCatalog.length,11);assert.deepEqual(new Set(songCatalog.map(s=>s.id)),new Set(Object.keys(bundledTracks)));
 for(const s of songCatalog)assert.equal(s.ready,false);
});
test('timed LRC and SRT follow the playback time and leave instrumental gaps',()=>{
 const l=parseTimedLyrics('[00:02.00]First\n[00:04.00]\n[00:07.00]Second\n[00:09.00]',12);
 assert.equal(lyricAt(l,3).text,'First');assert.equal(lyricAt(l,5),undefined);assert.equal(lyricAt(l,8).text,'Second');assert.equal(lyricAt(l,10),undefined);
 const s=parseTimedLyrics('1\n00:00:02,000 --> 00:00:04,000\nFirst\n\n2\n00:00:07,000 --> 00:00:09,000\nSecond',12);
 assert.equal(lyricAt(s,8).text,'Second');assert.equal(lyricAt(s,5),undefined);
});
test('imported pitch charts create phrase obstacles, never spanning instrumental breaks',()=>{
 const g=makeImportedSong(songCatalog[0],{lines:[{lyric:'Test phrase',notes:[{start:2,end:3,midi:69,word:'Test'},{start:3.1,end:4,midi:71,word:'phrase'},{start:7,end:8,midi:69,word:'Test'}]}]},{duration:10});
 assert.equal(g.gates.length,2);assert.equal(g.instrumentals.length,3);
 for(const r of g.instrumentals)for(const gate of g.gates)assert.ok(gate.end<=r.start||gate.start>=r.end);
 assert.ok(!activeNote(g,5));assert.equal(activeNote(g,7.5).freq,440);
});

import {bundledCharts} from '../src/charts.js';
import {transposeSong,keyRatio} from '../src/songs.js';
test('11 provisional charts load with notes, obstacle groups and nonoverlapping estimated rest intervals',()=>{
 for(const entry of songCatalog){
  const chart=bundledCharts[entry.id];
  assert.equal(chart.status,'provisional');
  const s=makeImportedSong(entry,chart,{duration:bundledTracks[entry.id]+.05});
  assert.ok(s.notes.length>20,entry.id);
  assert.ok(s.lines.length>0);
  for(const line of s.lines)for(const r of chart.instrumentals)
   assert.ok(line.end<=r.start+.05||line.start>=r.end-.05,entry.id);
 }
});
test('octave flexibility plus fixed key change transposes expected pitch and leaves media timestamps intact',()=>{
 const source=songs[0], s=transposeSong(source,-3);
 assert.equal(s.notes[0].midi,source.notes[0].midi-3);
 assert.equal(s.notes[0].start,source.notes[0].start);
 assert.ok(Math.abs(s.notes[0].freq/source.notes[0].freq-keyRatio(-3))<1e-9);
 assert.ok(Math.abs(centsError(s.notes[0].freq/2,s.notes[0].freq,true))<1e-7);
 assert.ok(Math.abs(centsError(s.notes[0].freq*2,s.notes[0].freq,true))<1e-7);
 assert.ok(Math.abs(centsError(s.notes[0].freq*keyRatio(1),s.notes[0].freq,true)-100)<1e-7);
});

import {pitchMatch,newGateEvidence,recordGate,gateOutcome} from '../src/pitch.js';
const testSong={notes:[{id:0,start:1,end:2,freq:440},{id:1,start:2,end:3,freq:493.883}],instrumentals:[{start:3,end:5}]};
test('pitch match accepts both octaves and neighbouring note only near transitions',()=>{
 for(const hz of [220,440,880])assert.equal(pitchMatch(testSong,1.5,{hz,confidence:.99},60).state,'good');
 assert.equal(pitchMatch(testSong,1.5,{hz:493.883,confidence:.99},60).state,'bad');
 assert.equal(pitchMatch(testSong,1.94,{hz:493.883,confidence:.99},60).state,'good');
 assert.equal(pitchMatch(testSong,3.1,{hz:440,confidence:.99},60).state,'rest');
 assert.equal(pitchMatch(testSong,1.5,{hz:440,confidence:.2},60).state,'unknown');
});
test('recovered pitch is safe; sustained off-key ending or confirmed silence still hits',()=>{
 const e=newGateEvidence();for(let i=0;i<20;i++)recordGate(e,'bad',.05);
 for(let i=0;i<8;i++)recordGate(e,'good',.05);
 assert.equal(gateOutcome(e,true),'safe');
 const wrong=newGateEvidence();for(let i=0;i<4;i++)recordGate(wrong,'good',.05);
 for(let i=0;i<32;i++)recordGate(wrong,'bad',.05);
 assert.equal(gateOutcome(wrong,true),'hit');
 const silence=newGateEvidence();for(let i=0;i<40;i++)recordGate(silence,'missing',.05);
 assert.equal(gateOutcome(silence,true),'hit');
 const mixed=newGateEvidence();for(let i=0;i<20;i++){recordGate(mixed,'bad',.05);recordGate(mixed,'unknown',.05);}
 assert.equal(gateOutcome(mixed,true),'safe');
});
test('sustained confident wrong notes can cause a collision; short errors cannot',()=>{
 const short=newGateEvidence();for(let i=0;i<5;i++)recordGate(short,'bad',.05);
 assert.equal(gateOutcome(short,true),'safe');
 const wrong=newGateEvidence();for(let i=0;i<24;i++)recordGate(wrong,'bad',.05);
 assert.equal(gateOutcome(wrong,true),'hit');
});


import {removePlaybackEcho,performanceScore} from '../src/pitch.js';
test('silence, missing input and instrumentals are distinct',()=>{
 assert.equal(pitchMatch(testSong,1.5,{hz:0,confidence:0,silent:true},65).state,'missing');
 assert.equal(pitchMatch(testSong,1.5,{hz:0,confidence:0,unavailable:true},65).state,'unavailable');
 assert.equal(pitchMatch(testSong,3.5,{hz:0,confidence:0,silent:true},65).state,'rest');
});
test('perfect pitch time is 100, silence is zero, mixed score is proportional',()=>{
 const e=newGateEvidence();for(let i=0;i<100;i++)recordGate(e,'good',.05);
 assert.equal(performanceScore(e).score,100);
 assert.equal(performanceScore(e).accuracy,100);
 for(let i=0;i<100;i++)recordGate(e,'missing',.05);
 assert.equal(performanceScore(e).score,50);
 assert.equal(performanceScore(e).accuracy,100);
 assert.equal(performanceScore(e).participation,50);
 const quiet=newGateEvidence();for(let i=0;i<50;i++)recordGate(quiet,'missing',.05);
 assert.equal(performanceScore(quiet).score,0);
 assert.equal(gateOutcome(quiet,true),'hit');
});
test('backing-track-only delayed signal is rejected; independent quiet pitch survives',()=>{
 const rate=48000,n=4096,ref=Float32Array.from({length:32768},(_,i)=>.17*Math.sin(2*Math.PI*197*i/rate)+.12*Math.sin(2*Math.PI*307*i/rate)+.09*Math.sin(2*Math.PI*523*i/rate));
 const at=ref.length-n-3456;
 const leak=Float32Array.from({length:n},(_,i)=>.4*ref[at+i]);
 const clean=removePlaybackEcho(leak,ref,rate);
 assert.ok(clean.echo);
 assert.equal(detectPitch(clean.signal,rate).hz,0);
 const singer=Float32Array.from({length:n},(_,i)=>leak[i]+.042*Math.sin(2*Math.PI*440*i/rate));
 const result=removePlaybackEcho(singer,ref,rate);
 assert.equal(result.echo,false);
 assert.ok(Math.abs(centsError(detectPitch(result.signal,rate).hz,440,false))<25);
 const voiceOnly=Float32Array.from({length:n},(_,i)=>.014*Math.sin(2*Math.PI*220*i/rate));
 const quiet=removePlaybackEcho(voiceOnly,ref,rate);
 assert.equal(quiet.echo,false);assert.ok(Math.abs(centsError(detectPitch(quiet.signal,rate).hz,220,false))<15);
});
test('all eleven candidate charts produce 100 for matching notes and at least five silent gate hits',()=>{
 for(const entry of songCatalog){
  const chart=bundledCharts[entry.id];
  const song=makeImportedSong(entry,chart,{duration:bundledTracks[entry.id]+.05});
  song.instrumentals=chart.instrumentals;
  let last=-Infinity;const gates=song.gates.filter(g=>{if(g.end-last<2.35)return false;last=g.end;return true;});
  const perfect=newGateEvidence(), silent=newGateEvidence(), ev=new Map();
  for(let t=.025;t<song.duration;t+=.05){
   const n=activeNote(song,t);if(!n)continue;
   const ok=pitchMatch(song,t,{hz:n.freq/2,confidence:1},Math.max(60,song.tolerance),true);
   const no=pitchMatch(song,t,{hz:0,confidence:0,silent:true},Math.max(60,song.tolerance),true);
   if(ok.state==='rest')continue;
   recordGate(perfect,ok.state,.05);recordGate(silent,no.state,.05);
   for(const g of gates)if(t>=g.start&&t<g.end&&g.ids.includes(n.id)){if(!ev.has(g.id))ev.set(g.id,newGateEvidence());recordGate(ev.get(g.id),no.state,.05);}
  }
  assert.equal(performanceScore(perfect).score,100,entry.id);
  assert.equal(performanceScore(silent).score,0,entry.id);
  const hits=gates.filter(g=>!song.instrumentals.some(r=>g.start<r.end&&g.end>r.start)&&gateOutcome(ev.get(g.id),true)==='hit').length;
  assert.ok(hits>=5,entry.id+' only '+hits+' silent hits');
 }
});

test('unclear non-silent mic input is not classified as silence',()=>{
 assert.equal(pitchMatch(testSong,1.5,{hz:0,confidence:0,rms:.01,silent:false},85).state,'unknown');
 assert.equal(pitchMatch(testSong,1.5,{hz:0,confidence:0,rms:0,silent:true},85).state,'missing');
 const e=newGateEvidence();for(let i=0;i<50;i++)recordGate(e,'unknown',.05);
 assert.equal(gateOutcome(e,true),'safe');assert.equal(performanceScore(e).score,0);
});
test('provisional chart: allow timing mismatch at a note boundary but reject a sustained semitone error',()=>{
 assert.equal(pitchMatch(testSong,1.77,{hz:493.883,confidence:.9},85,true,.26).state,'good');
 assert.equal(pitchMatch(testSong,1.5,{hz:440*2**(1/12),confidence:.9},85,true,.26).state,'bad');
 const e=newGateEvidence();for(let i=0;i<12;i++)recordGate(e,'good',.05);
 for(let i=0;i<4;i++)recordGate(e,'unknown',.05);
 for(let i=0;i<5;i++)recordGate(e,'bad',.05);
 assert.notEqual(gateOutcome(e,true),'hit');
});
test('very quiet periodic voice is detected at a lower noise floor',()=>{
 const rate=48000;
 const buf=Float32Array.from({length:4096},(_,i)=>.003*Math.sin(2*Math.PI*220*i/rate));
 assert.ok(Math.abs(centsError(detectPitch(buf,rate).hz,220,false))<15);
});
