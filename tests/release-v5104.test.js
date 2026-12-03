import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {CAROL_SCORING} from '../src/pitch.js';
const source=fs.readFileSync(new URL('../src/game.js',import.meta.url),'utf8');
test('last obstacle hit ends session exactly once and stops the gameplay loop',()=>{
 const code=source.slice(source.indexOf('function judge('),source.indexOf('function drawLyricRail'));
 let ended=0;
 const node={dataset:{}};
 const judge=new Function('settings','keyRatio','isRestAt','overlapsRest','gateOutcome','canTakeHeart','collisionAllowed','performance','$','audio','updateHearts','finish','CAROL_SCORING',code+';return judge;')({latency:0},()=>1,()=>false,()=>false,()=> 'hit',()=>true,()=>true,{now:()=>1000},()=>node,{hit(){}},()=>{},completed=>{assert.equal(completed,false);ended++;},CAROL_SCORING);
 const gate={id:1,start:1,end:2,collision:2};
 const g={mode:'mic',song:{gates:[gate],instrumentals:[]},gateIndex:0,renderedGates:new Set([1]),lastJudged:2,evidence:new Map([[1,{good:0,bad:0,missing:1,unknown:0}]]),feedback:'bad',lives:1,misses:0,gateDiagnostics:[],challenge:true};
 assert.equal(judge(g,2),false);assert.equal(g.lives,0);assert.equal(ended,1);
});
