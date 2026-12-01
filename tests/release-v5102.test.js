import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const game=fs.readFileSync(new URL('../src/game.js',import.meta.url),'utf8');
test('intro and microphone interruptions never navigate out of gameplay',()=>{
 const loop=game.slice(game.indexOf('function loop()'),game.indexOf('function finish('));
 assert.doesNotMatch(loop,/inputPage\(|stopSession\(/);
 assert.match(game,/if\(g.introLeak>=1.0\)\{g.introWarning=true;/);
 assert.match(game,/if\(g.lives===0\)\{finish\(false\);return false;/);
});
test('fallback preserves session and resumes existing media at previous position',async()=>{
 const g={song:{videoUrl:'fallback.mp4'},mediaStarted:true,lastMediaTime:17};
 let callback,played=0;
 const media={currentTime:17,duration:95,pause(){},load(){},addEventListener(type,fn){callback=fn;},play(){played++;return Promise.resolve();}};
 const audio={songMedia:media,lyricMedia:{}};
 const session=g;
 const code=game.slice(game.indexOf('function recoverPlayback'),game.indexOf('function loop()'));
 const recover=new Function('audio','session','$','setTimeout',code+';return recoverPlayback;')(audio,session,()=>({}),()=>{});
 recover(g);assert.equal(media.src,'fallback.mp4');callback();await Promise.resolve();
 assert.equal(media.currentTime,17);assert.equal(played,1);assert.equal(g.recovering,false);
});
