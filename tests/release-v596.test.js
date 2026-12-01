import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { pitchMatch } from '../src/pitch.js';

test('song judging allows a wider natural pitch tolerance without requiring exact cents',()=>{
 const song={notes:[{id:0,start:0,end:2,freq:440,midi:69}],instrumentals:[]};
 const reading={hz:440*Math.pow(2,90/1200),confidence:.95};
 assert.equal(pitchMatch(song,.5,reading,100,true).state,'good');
});
test('karaoke uses offline video and original source on decoder error',()=>{
 const source=fs.readFileSync(new URL('../src/audio.js',import.meta.url),'utf8');
 assert.match(source,/video.dataset.offline='1'/);
 assert.match(source,/video.dataset.offline='0';video.src=song.videoUrl/);
});
test('song picker centers the selected logo and title while preserving adjacent navigation',()=>{
 const css=fs.readFileSync(new URL('../src/style.css',import.meta.url),'utf8');
 assert.match(css,/\.song-wheel \.wheel-slot\.active/);
 assert.match(css,/\.song-wheel \.wheel-slot \.slot-name/);
 assert.doesNotMatch(css,/\.song-wheel \.wheel-slot\{\s*display:none/);
});
