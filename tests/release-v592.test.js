import {test} from 'node:test';
import assert from 'node:assert/strict';
import {existsSync,readFileSync} from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {songCatalog} from '../src/songs.js';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const read=p=>readFileSync(path.join(root,p),'utf8');
test('song picker lists exactly the eleven complete bundled MP3+MP4 songs',()=>{
 const ids=['silent','twelve','jingle','wish','joy','feliz','pasko','bahay','all-i-want','star','sana'];
 assert.deepEqual(songCatalog.map(s=>s.id).sort(),ids.slice().sort());
 for(const id of ids){
  assert.ok(existsSync(path.join(root,'public/songs',id+'.mp3')),id+' MP3 missing');
  assert.ok(existsSync(path.join(root,'public/songs',id+'.mp4')),id+' MP4 missing');
  assert.ok(songCatalog.find(s=>s.id===id),id+' absent from picker');
 }
});
test('selected caroler content is ordered as centered art, name and voice line',()=>{
 const css=read('src/style.css');
 assert.match(css,/\.character-select \.character-wheel \.wheel-slot\.active \.slot-copy[\s\S]*?align-items:center/);
 assert.match(css,/\.character-select \.character-wheel \.wheel-slot\.active \.slot-detail[\s\S]*?text-align:center/);
});
test('karaoke MP4 is anchored and cropped inside the bottom lyrics rail',()=>{
 const css=read('src/style.css');
 assert.match(css,/body\[data-screen=game\] \.karaoke-rail\{[\s\S]*?position:relative!important/);
 assert.match(css,/body\[data-screen=game\] #karaokeVideo\{[\s\S]*?object-fit:cover!important/);
 assert.match(css,/body\[data-screen=game\] #lyricFallback\[hidden\]\{display:none!important\}/);
});
test('MP3 failure retries with the matching MP4 audio/video instead of removing karaoke',()=>{
 const game=read('src/game.js');
 assert.match(game,/g.combinedFallback=true/);
 assert.ok(game.includes("media.src=g.song.videoUrl"));
});
