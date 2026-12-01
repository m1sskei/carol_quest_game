import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

const game=readFileSync(new URL('../src/game.js',import.meta.url),'utf8');
const css=readFileSync(new URL('../src/style.css',import.meta.url),'utf8');
const shell=readFileSync(new URL('../src/shell.html',import.meta.url),'utf8');

test('selection artwork and copy stay inside compact selectable cards',()=>{
  for(const marker of ['function songLogoSVG','heroLines[item.id]','data-map="${item.id}"','id="previewStatus"'])
    assert.ok(game.includes(marker),`Missing in-card selection feature: ${marker}`);
  assert.match(game,/Choose your world.*wheel\(questMaps,selectedMap,'map'\)/s);
  assert.match(game,/Choose a carol.*wheel\(songCatalog,song,'song'\)/s);
  assert.match(game,/const mapAttr=type==='map'/);
  assert.doesNotMatch(game,/characterDetails\(\)|mapDetails\(\)|songDetails\(\)/);
  assert.match(css,/\.map-thumb\[data-map="snow"\]:before/);
  assert.match(css,/\.song-select \.wheel\.vertical \.song-art svg/);
});

test('clean glow button system is hover-only, readable, and lives are prominent',()=>{
  assert.match(css,/button:not\(:disabled\):hover/);
  assert.match(css,/background-image:none!important/);
  assert.match(css,/\.hero-content \.primary\.large\.home-choice[\s\S]*?font-size:16px!important/);
  assert.match(css,/\.lives-group[\s\S]*?font:700 10px/);
  assert.match(game,/class="lives-group"/);
  assert.doesNotMatch(game,/build-stamp/);
  assert.match(css,/\.character-select \.character-wheel \.wheel-slot\.active \.slot-name[\s\S]*?text-align:center/);
  assert.match(shell,/Carol Quest v5\.9\.8 · Arcade UI & Pitch Guide Fix/);
});
