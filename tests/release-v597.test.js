import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { pitchMatch, gateOutcome, newGateEvidence, recordGate } from '../src/pitch.js';

test('selected song logo and title form a compact centered group without stretched artwork',()=>{
 const css=fs.readFileSync(new URL('../src/style.css',import.meta.url),'utf8');
 assert.match(css,/justify-content:center!important;[\s\S]*?gap:clamp\(12px,2\.2vh,22px\)!important/);
 assert.match(css,/object-fit:contain!important/);
 assert.match(css,/\.slot-copy\{[\s\S]*?align-items:center!important/);
});
test('pitch judging accepts ordinary pitch drift in a generous musical window',()=>{
 const song={notes:[{id:0,start:0,end:2,freq:440,midi:69}],instrumentals:[]};
 for(const cents of [-245,-220,-150,-90,0,90,150,220,245]){
  const reading={hz:440*Math.pow(2,cents/1200),confidence:.95};
  assert.equal(pitchMatch(song,.5,reading,250,true).state,'good',`expected ${cents} cents to pass`);
 }
});
test('life loss still requires sustained severe detuning or sustained silence',()=>{
 const mild=newGateEvidence();
 for(let i=0;i<20;i++)recordGate(mild,'bad',.05,170);
 assert.equal(gateOutcome(mild,false,true),'success');
 const severe=newGateEvidence();
 for(let i=0;i<20;i++)recordGate(severe,'bad',.05,520);
 assert.equal(gateOutcome(severe,false,true),'hit');
 const silent=newGateEvidence();
 for(let i=0;i<20;i++)recordGate(silent,'missing',.05);
 assert.equal(gateOutcome(silent,false,true),'hit');
});

test('scoring uses the exact guide pitch and does not silently transpose microphone input',()=>{
 const game=fs.readFileSync(new URL('../src/game.js',import.meta.url),'utf8');
 assert.match(game,/const judgedReading=reading;/);
 assert.doesNotMatch(game,/reading\.hz\/Math\.pow\(2,g\.keyOffsetCents/);
 assert.match(game,/pitchMatch\(g\.song,judged,judgedReading,360/);
});
test('side song previews keep SVG artwork proportional and constrained',()=>{
 const css=fs.readFileSync(new URL('../src/style.css',import.meta.url),'utf8');
 assert.match(css,/wheel-slot:not\(\.active\).*?max-width:min\(100%,190px\)!important/s);
 assert.match(css,/max-height:100%!important;[\s\S]*?object-fit:contain!important/);
});
test('leaderboard and get-ready use a unified type system and remove nested dashboard panels',()=>{
 const css=fs.readFileSync(new URL('../src/style.css',import.meta.url),'utf8');
 assert.match(css,/body,button,input,select,textarea,h1,h2,h3,p,small,strong,span,td,th,label/);
 assert.match(css,/body\[data-screen="leaderboard"\] \.arcade-board\{[\s\S]*?background:transparent!important;border:0!important/);
 assert.match(css,/body\[data-screen="input"\] \.input-check\{[\s\S]*?background:transparent!important;border:0!important/);
});
