import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const read=p=>fs.readFileSync(new URL('../'+p,import.meta.url),'utf8');
test('arcade title screen fills the viewport with readable cabinet-style buttons',()=>{
 const css=read('src/style.css');
 assert.match(css,/body\[data-screen="home"\] \.hero\{[\s\S]*?min-height:calc\(100dvh - 28px\)!important/);
 assert.match(css,/body\[data-screen="home"\] \.home-choice\{[\s\S]*?font-size:clamp\(19px/);
});
test('song and caroler decks reserve button space and animate neighboring cards',()=>{
 const css=read('src/style.css');
 assert.match(css,/wheel\{[\s\S]*?height:clamp\(340px,62vh,570px\)!important/);
 assert.match(css,/@keyframes carousel-left-in/);
 assert.match(css,/@keyframes carousel-right-in/);
 assert.match(css,/wheel-slot:not\(\.active\)[\s\S]*?width:min\(100%,190px\)!important/);
});
test('Get Ready uses arcade marquee styling and larger mode controls',()=>{
 const css=read('src/style.css');
 assert.match(css,/body\[data-screen="input"\] \.ready-card\{[\s\S]*?border:3px solid/);
 assert.match(css,/\.modes \.mode\.selected\{[\s\S]*?min-height:58px!important/);
});
test('pitch guide lane is hidden while Christmas lights remain as the pitch indicator',()=>{
 const css=read('src/style.css');
 assert.match(css,/body\[data-screen="game"\] \.rhythm-lane\{display:none!important\}/);
 assert.match(css,/\.christmas-feedback i\{[\s\S]*?box-shadow:0 0 5px/);
 assert.match(css,/#questWorld\[data-pitch="good"\] \.christmas-feedback i/);
 assert.match(css,/\.arcade-points strong\{font-size:clamp\(34px/);
});
test('pitch judge is forgiving, partial credit is limited to near misses, and severe silence remains penalized',()=>{
 const game=read('src/game.js'),pitch=read('src/pitch.js');
 assert.match(game,/pitchMatch\(g\.song,judged,judgedReading,360/);
 assert.match(pitch,/Math\.abs\(error\)<=480/);
 assert.match(pitch,/e\.nearBad/);
 assert.match(pitch,/Math\.abs\(error\)>=340/);
});
test('unexpected audio pauses and premature ended events get bounded recovery attempts',()=>{
 const game=read('src/game.js');
 assert.match(game,/g\.mediaPauseSince/);
 assert.match(game,/g\.mediaRecoveries\|\|0\)<5/);
 assert.match(game,/g\.mediaEndRecoveries\|\|0\)<6/);
});
