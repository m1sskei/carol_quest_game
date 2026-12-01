import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
const root=process.cwd();
const game=fs.readFileSync(path.join(root,'src/game.js'),'utf8');
const css=fs.readFileSync(path.join(root,'src/style.css'),'utf8');

test('Get Ready uses the compact arcade mic cluster and removes tiny diagnostic clutter',()=>{
  assert.match(game,/class="ready-mic"/);
  assert.match(game,/class="primary ready-connect"/);
  assert.doesNotMatch(game,/class="pitch-labels"/);
  assert.doesNotMatch(game,/data-action="practice-tone"/);
  assert.match(css,/ready-mic-main/);
  assert.match(css,/font-size:clamp\(25px,4vh,38px\)/);
});

test('song finish waits for decoded recording end, not provisional chart duration',()=>{
  assert.match(game,/const mediaDuration=media&&Number\.isFinite\(media\.duration\)/);
  assert.match(game,/\?media\.duration:g\.song\.duration/);
  assert.match(game,/if\(media\?\.ended&&!g\.recovering/);
  assert.match(game,/if\(t>=mediaDuration-\.18\)/);
  assert.match(game,/media\.currentTime=Math\.max\(0,t-\.06\)/);
  assert.match(game,/recoverPlayback\(g\)/);
});
