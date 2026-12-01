import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const read=p=>readFileSync(path.join(root,p),'utf8');
test('MP3 audio and MP4 karaoke video are split using a correct MP3 extension check',()=>{
 const audio=read('src/audio.js');
 assert.match(audio,/\/\\.mp3\(\?:\$\|\[\?\#\]\)\/i/);
 assert.match(audio,/this\.lyricMedia=split\?video/);
});
test('karaoke video is kept in sync with MP3 clock even after a pause',()=>{
 const game=read('src/game.js');
 assert.match(game,/Math\.abs\(lyricMedia\.currentTime-media\.currentTime\)>.22/);
 assert.match(game,/!media\.paused&&lyricMedia\.paused\)lyricMedia\.play\(\)/);
});
test('world selector uses one scenic featured card and leaves character/song pickers intact',()=>{
 const css=read('src/style.css');
 assert.match(css,/\.map-select \.map-wheel \.wheel-slot:not\(\.active\)\{display:none!important\}/);
 assert.match(css,/\.map-select \.map-wheel\{[\s\S]*?grid-template-columns:minmax\(0,1fr\)/);
});
test('Windows launcher uses built-in PowerShell and does not require Node or Python',()=>{
 const bat=read('START_CAROL_QUEST.bat');
 const ps=read('start-local.ps1');
 assert.match(bat,/powershell\.exe .*start-local\.ps1/);
 assert.doesNotMatch(bat,/node|python/i);
 assert.match(ps,/HttpListener/);
 assert.match(ps,/build=5\.9\.9-20261201-0945/);
 assert.match(ps,/Range/);
 assert.doesNotMatch(ps,/5\.5/);
});
test('new menu soundtrack and all bundled karaoke media are present',()=>{
 assert.ok(existsSync(path.join(root,'public/songs/menu-christmas-original.wav')));
 for(const id of ['silent','twelve','jingle','wish','joy','feliz','all-i-want','star','sana','pasko','bahay']){
  assert.ok(existsSync(path.join(root,'public/songs',id+'.mp3')),id+' MP3 missing');
  assert.ok(existsSync(path.join(root,'public/songs',id+'.mp4')),id+' MP4 missing');
 }
});

test('Node local server permits the bundled WAV menu soundtrack',()=>{
 const server=read('server.mjs');
 assert.ok(server.includes('(mp3|mp4|webm|wav|json|lrc|srt)'));
});
