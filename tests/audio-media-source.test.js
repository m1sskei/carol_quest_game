import {test} from 'node:test';
import assert from 'node:assert/strict';
import {AudioEngine} from '../src/audio.js';

test('the same karaoke video element reuses its MediaElementSource on retries',()=>{
  const previousDocument=globalThis.document;
  const previousLocation=globalThis.location;
  const previousWindow=globalThis.window;
  let createCount=0,connectCount=0;
  const media={
    preload:'',src:'',muted:false,currentTime:0,volume:1,playbackRate:1,defaultPlaybackRate:1,
    paused:true,readyState:4,
    play(){this.paused=false;return Promise.resolve();},
    pause(){this.paused=true;},
    removeAttribute(){this.src='';},
    load(){},
  };
  const ctx={
    destination:{},
    createMediaElementSource(){
      createCount++;
      if(createCount>1)throw new Error('Media element already has a source node');
      return {connect(){connectCount++;},disconnect(){}};
    },
    createAnalyser(){return {fftSize:0,connect(){},disconnect(){}};}
  };
  globalThis.document={getElementById:(id)=>id==='karaokeVideo'?media:null};
  globalThis.location={protocol:'http:'};
  globalThis.window={};
  try{
    const engine=new AudioEngine({master:100,music:100,effects:100});
    engine.ctx=ctx;
    engine.song({mediaUrl:'./one.mp4',videoUrl:'./one.mp4',keyOffset:0},3.15,false);
    engine.stopSong();
    engine.song({mediaUrl:'./two.mp4',videoUrl:'./two.mp4',keyOffset:0},3.15,false);
    assert.equal(createCount,1,'createMediaElementSource must only run once per media element');
    assert.equal(connectCount,2,'cached source must reconnect to the new analyser');
    assert.equal(engine.songMedia,media);
  } finally {
    if(previousDocument===undefined)delete globalThis.document;else globalThis.document=previousDocument;
    if(previousLocation===undefined)delete globalThis.location;else globalThis.location=previousLocation;
    if(previousWindow===undefined)delete globalThis.window;else globalThis.window=previousWindow;
  }
});
