import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const read=p=>readFileSync(path.join(root,p),'utf8');
test('karaoke uses preprocessed video without runtime glyph extraction',()=>{
 const game=read('src/game.js');
 assert.match(game,/video.hidden=!g.song.videoUrl/);
 assert.doesNotMatch(game,/extractLyricGlyphs\(frame.data/);
});
test('song logos and titles are centered on the same axis',()=>{
 const css=read('src/style.css');
 assert.match(css,/song-select \.wheel\.carousel \.wheel-slot \.wheel-art[\s\S]*?place-items:center!important/);
 assert.match(css,/song-select \.wheel\.carousel \.wheel-slot \.slot-copy[\s\S]*?align-items:center!important/);
 assert.match(css,/song-select \.wheel\.carousel \.wheel-slot \.slot-name[\s\S]*?text-align:center!important/);
});
