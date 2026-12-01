import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

const read=(name)=>readFileSync(new URL('../'+name,import.meta.url),'utf8');
const game=read('src/game.js');
const audio=read('src/audio.js');
const art=read('src/art.js');
const shell=read('src/shell.html');
const css=read('src/style.css');

test('song loading uses MP3 as the audio clock and paired MP4 for synchronized karaoke',()=>{
  assert.match(game,/new Audio\('\.\/public\/songs\/'\+entry\.id\+'\.mp3'\)/);
  assert.match(game,/if\(action==='songs'\)\{chooseSongs\(\);return;\}/);
  assert.match(game,/if\(action==='pick-song'\)\{song=songCatalog\.find/);
  assert.match(game,/let mediaUrl=base\+'\.mp3',videoUrl=base\+'\.mp4',length/);
  assert.match(game,/probeLocalMedia\(mediaUrl,'audio'\)/);
  assert.match(game,/probeLocalMedia\(videoUrl,'video'\)/);
  assert.match(audio,/this\.lyricMedia=split\?video/);
  assert.match(game,/timedLyrics/);
});

test('Start action initiates microphone connection instead of silently returning',()=>{
  assert.match(game,/if\(action==='start'\)\{begin\(\);return;\}/);
  assert.match(game,/Connecting microphone…/);
  assert.match(game,/await connectInput\(\);if\(!micReady\)return/);
  assert.match(game,/id="startBtn" data-action="start" >Start/);
});

test('karaoke media pre-rolls muted then starts from zero on the game clock',()=>{
  assert.match(audio,/media\.muted=true;media\.currentTime=0;media\.play\(\)/);
  assert.match(game,/mediaStarted:false/);
  assert.match(game,/media\.currentTime=0;\}catch\{\}media\.muted=false;g\.mediaStarted=true/);
});

test('selected world uses a large featured scenic card and gameplay renders selected map art',()=>{
  assert.match(game,/const backdrop=type==='map'\?'':landscapeSVG\(\)/);
  assert.match(game,/map-feature-art/);
  assert.match(game,/mapAttr=type==='map'\?` data-map="\$\{selectedMap\.id\}"`/);
  assert.match(art,/if\(mapId==='pinoy'\)drawPinoyStage\(ctx,sceneryTime,W,H,game\.feedback,mapId\);else drawAlternateMap\(ctx,sceneryTime,W,H,mapId,game\.feedback\)/);
});

test('redundant top microphone badge is removed and lives are contained',()=>{
  assert.doesNotMatch(shell,/<header>|sourceBadge/);
  assert.match(css,/header\{display:none!important\}/);
  assert.match(css,/\.lives-group\{[^}]*max-height:42px!important/);
  assert.match(css,/hearts span\{display:block!important;flex:0 0 auto!important;height:18px!important/);
});

test('Start has no decorative star and all buttons use hover/focus glow',()=>{
  assert.doesNotMatch(game,/>✦ Start<\/button>/);
  assert.match(css,/button:not\(:disabled\):hover,button:not\(:disabled\):focus-visible/);
  assert.match(css,/background:linear-gradient\(135deg,#276a52,#174c42\)!important/);
});
