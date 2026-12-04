import test from 'node:test';
import assert from 'node:assert/strict';
import {questGuidance,stableQuestGuidance} from '../src/pitch.js';
import {readFileSync} from 'node:fs';
const good={feedback:'good',voiceState:'good',badRun:0};
test('accepted voice never displays a live grade or pitch warning',()=>{
 assert.equal(questGuidance(good).label,'Keep singing');
});
test('brief silence and pitch changes stay forgiving',()=>{
 assert.equal(questGuidance({feedback:'good',badKind:'missing',badRun:.4,voiceState:'missing'}).label,'Sing now');
 assert.equal(questGuidance({feedback:'good',badKind:'off-key',badRun:.4,voiceState:'bad'}).label,'Keep singing');
});
test('sustained missing and off-key guidance are distinct',()=>{
 assert.equal(questGuidance({feedback:'bad',badKind:'missing',badRun:.8}).label,'Sing now');
 assert.equal(questGuidance({feedback:'bad',badKind:'off-key',badRun:.8,voiceState:'bad'}).label,'Keep singing');
});
test('rest and input states supersede live guidance',()=>{
 assert.equal(questGuidance({...good,rest:true}).state,'rest');
 assert.equal(questGuidance({...good,inputLost:true}).state,'input');
});
test('unstable guidance does not flicker and quickly clears on recovery',()=>{
 let p=stableQuestGuidance(null,questGuidance(good),0);
 const warn=questGuidance({feedback:'bad',badKind:'missing',badRun:.8,voiceState:'missing'});
 p=stableQuestGuidance(p,warn,800);assert.equal(p.value.label,'Keep singing');
 p=stableQuestGuidance(p,warn,1050);assert.equal(p.value.label,'Sing now');
 p=stableQuestGuidance(p,questGuidance(good),1100);assert.equal(p.value.label,'Sing now');
 p=stableQuestGuidance(p,questGuidance(good),1200);assert.equal(p.value.label,'Keep singing');
});
test('separate obstacle result and guide nodes; award survives rest',()=>{
 const js=readFileSync(new URL('../src/game.js',import.meta.url),'utf8');
 assert.match(js,/id="rhythmAward"/);assert.match(js,/id="rhythmStatus"/);
 assert.match(js,/const award=g.awardUntil>nowMs\?g.lastAward:/);
});
