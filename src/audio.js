import {hz,keyRatio} from './songs.js';
export class AudioEngine{
 constructor(settings){this.settings=settings;this.ctx=null;this.songNodes=[];this.menuNodes=[];this.menuTimer=null;this.previewTimer=null;}
 async unlock(){if(!this.ctx){this.ctx=new (window.AudioContext||window.webkitAudioContext)();this.musicGain=this.ctx.createGain();this.fxGain=this.ctx.createGain();this.master=this.ctx.createGain();this.musicGain.connect(this.master);this.fxGain.connect(this.master);this.master.connect(this.ctx.destination);this.apply();}
 if(this.ctx.state!=='running')await this.ctx.resume();return this.ctx;}
 apply(){if(!this.ctx)return;this.master.gain.value=this.settings.master/100;this.musicGain.gain.value=this.settings.music/100;this.fxGain.gain.value=this.settings.effects/100;if(this.menuTrack)this.menuTrack.volume=this.settings.master*this.settings.music/10000*.8;if(this.songMedia)this.songMedia.volume=this.settings.master*this.settings.music/10000;}
 tone(midi,start,dur,vol=.12,type='sine',bus='music',list=null){
 if(!this.ctx)return;const o=this.ctx.createOscillator(),g=this.ctx.createGain();o.type=type;o.frequency.value=hz(midi);g.gain.setValueAtTime(.0001,start);g.gain.exponentialRampToValueAtTime(Math.max(.0002,vol),start+.012);g.gain.exponentialRampToValueAtTime(.0001,start+Math.max(.03,dur));o.connect(g);g.connect(bus==='music'?this.musicGain:this.fxGain);o.start(start);o.stop(start+Math.max(.04,dur)+.02);o.onended=()=>{o.disconnect();g.disconnect();};if(list)list.push(o);}
 bell(midi,start,dur,vol,list=null){this.tone(midi,start,dur,vol,'sine','music',list);this.tone(midi+12,start,dur*.65,vol*.25,'sine','music',list);}
 click(){if(this.ctx){const t=this.ctx.currentTime;this.tone(84,t,.09,.12,'sine','fx');this.tone(88,t+.045,.12,.08,'sine','fx');}}
 hit(){if(this.ctx){const t=this.ctx.currentTime;this.tone(45,t,.20,.15,'triangle','fx');this.tone(38,t+.08,.20,.12,'triangle','fx');}}
 success(){if(this.ctx){const t=this.ctx.currentTime;[76,79,84].forEach((n,i)=>this.tone(n,t+i*.055,.20,.085,'sine','fx'));}}
 cancel(list){for(const n of list){try{n.stop();}catch{}}list.length=0;}
 stopMenu(){clearInterval(this.menuTimer);this.menuTimer=null;this.cancel(this.menuNodes);if(this.menuTrack){this.menuTrack.pause();this.menuTrack.currentTime=0;}}
 menu(){if(!this.ctx)return;if(!this.menuTrack){this.menuTrack=new Audio('./public/songs/menu-christmas.mp3');this.menuTrack.loop=true;}this.menuTrack.volume=this.settings.master*this.settings.music/10000*.8;if(this.menuTrack.paused)this.menuTrack.play().catch(()=>{});}
 stopSong(){this.cancel(this.songNodes);if(this.referenceSource){try{this.referenceSource.disconnect();this.referenceAnalyser.disconnect();}catch{}this.referenceSource=null;this.referenceAnalyser=null;this.referenceBuffer=null;}clearTimeout(this.previewTimer);clearTimeout(this.mediaTimer);if(this.songMedia){this.songMedia.pause();this.songMedia.removeAttribute('src');this.songMedia.load();this.songMedia=null;}}
 song(song,start,preview=false){
 this.stopSong();
 if(song.mediaUrl){
  const media=song.videoUrl&&document.getElementById('karaokeVideo')||new Audio();this.songMedia=media;
  media.preload='auto';media.src=song.videoUrl||song.mediaUrl;
  media.preservesPitch=false;media.defaultPlaybackRate=keyRatio(song.keyOffset);media.playbackRate=keyRatio(song.keyOffset);
  media.volume=this.settings.master*this.settings.music/10000;
   // Local HTTP media can be routed through a reference analyser without changing the playback clock.
   // File mode deliberately keeps the native audio path (file URLs may be CORS restricted).
   if(!preview&&location.protocol!=='file:'){
    try{this.referenceSource=this.ctx.createMediaElementSource(media);
     this.referenceAnalyser=this.ctx.createAnalyser();this.referenceAnalyser.fftSize=32768;
     this.referenceBuffer=new Float32Array(32768);
     this.referenceSource.connect(this.referenceAnalyser);this.referenceAnalyser.connect(this.ctx.destination);
    }catch(e){if(this.referenceSource){try{this.referenceSource.connect(this.ctx.destination);}catch{}}this.referenceAnalyser=null;this.referenceBuffer=null;}
   }
   this.mediaTimer=setTimeout(()=>{if(this.songMedia!==media)return;media.play().catch(()=>{document.dispatchEvent(new CustomEvent('cq-playback-error'));});},Math.max(0,(start-this.ctx.currentTime)*1000));
  return;
 }
 if(song.audioBuffer){
  const source=this.ctx.createBufferSource();source.buffer=song.audioBuffer;source.connect(this.musicGain);source.start(start,0,preview?Math.min(12,song.duration):song.duration);this.songNodes.push(source);
  if(preview)this.previewTimer=setTimeout(()=>{this.stopSong();this.menu();},(Math.min(12,song.duration)+.2)*1000);
  return;
 }
 const end=preview?Math.min(song.duration, song.notes[0].start+9):song.duration;
 for(let b=0;b*song.beat<end;b++){const t=b*song.beat;const actual=start+t;const active=song.notes.find(n=>t>=n.start&&t<n.end);const pc=(active?.midi??song.key)%12;const roots=song.key===67?[55,48,50,55]:[48,53,55,48];let bass=roots[Math.floor(b/4)%4];const chords=[bass,bass+7,bass+12];if(b%2===0)this.tone(bass,actual,song.beat*1.55,.075,'triangle','music',this.songNodes);this.bell(chords[b%3]+12,actual,song.beat*.72,.036,this.songNodes);if(b%4===0)this.bell(chords[1]+12,actual,song.beat*1.5,.025,this.songNodes);if(!active&&b%2===0)this.bell(song.key+[0,4,7,12][Math.floor(b/2)%4],actual,song.beat*1.15,.07,this.songNodes);}
 if(this.settings.guide||preview)for(const n of song.notes){if(n.start>=end)break;this.bell(n.midi,start+n.start,(n.end-n.start)*.92,.12,this.songNodes);}
 if(preview)this.previewTimer=setTimeout(()=>{this.stopSong();this.menu();},(end+.2)*1000);
 }
 reference(){if(!this.referenceAnalyser||!this.referenceBuffer||!this.songMedia||this.songMedia.paused)return null;this.referenceAnalyser.getFloatTimeDomainData(this.referenceBuffer);return this.referenceBuffer;}
 fanfare(good){if(!this.ctx)return;const t=this.ctx.currentTime+.04;const arr=good?[60,64,67,72,76,79,84]:[67,64,62,60];arr.forEach((n,i)=>{this.bell(n,t+i*.15,.6,.12,this.songNodes);});}
 speak(message){if(!('speechSynthesis'in window)||!this.settings.voice||!this.settings.master)return;window.speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(message);const voice=window.speechSynthesis.getVoices().find(v=>v.localService&&v.lang.startsWith('en'));if(!voice)return;u.voice=voice;u.lang='en-US';u.rate=.9;u.pitch=1.05;u.volume=this.settings.voice*this.settings.master/10000;window.speechSynthesis.speak(u);}
}
