import {hz,keyRatio} from './songs.js';
export class AudioEngine{
 constructor(settings){this.settings=settings;this.ctx=null;this.mediaSources=new WeakMap();this.songNodes=[];this.menuNodes=[];this.menuTimer=null;this.previewTimer=null;this.menuWanted=false;this.menuPending=null;}
 async unlock(){if(!this.ctx){this.ctx=new (window.AudioContext||window.webkitAudioContext)();this.musicGain=this.ctx.createGain();this.fxGain=this.ctx.createGain();this.master=this.ctx.createGain();this.musicGain.connect(this.master);this.fxGain.connect(this.master);this.master.connect(this.ctx.destination);this.apply();}
 if(this.ctx.state!=='running')await this.ctx.resume();return this.ctx;}
 apply(){if(this.menuTrack)this.menuTrack.volume=this.settings.master*this.settings.music/10000*.98;if(!this.ctx)return;this.master.gain.value=this.settings.master/100;this.musicGain.gain.value=this.settings.music/100;this.fxGain.gain.value=this.settings.effects/100;if(this.menuTrack)this.menuTrack.volume=this.settings.master*this.settings.music/10000*.98;if(this.songMedia)this.songMedia.volume=this.settings.master*this.settings.music/10000;}
 tone(midi,start,dur,vol=.12,type='sine',bus='music',list=null){
 if(!this.ctx)return;const o=this.ctx.createOscillator(),g=this.ctx.createGain();o.type=type;o.frequency.value=hz(midi);g.gain.setValueAtTime(.0001,start);g.gain.exponentialRampToValueAtTime(Math.max(.0002,vol),start+.012);g.gain.exponentialRampToValueAtTime(.0001,start+Math.max(.03,dur));o.connect(g);g.connect(bus==='music'?this.musicGain:this.fxGain);o.start(start);o.stop(start+Math.max(.04,dur)+.02);o.onended=()=>{o.disconnect();g.disconnect();};if(list)list.push(o);}
 bell(midi,start,dur,vol,list=null){this.tone(midi,start,dur,vol,'sine','music',list);this.tone(midi+12,start,dur*.65,vol*.25,'sine','music',list);}
 click(){if(this.ctx){const t=this.ctx.currentTime;this.tone(84,t,.09,.12,'sine','fx');this.tone(88,t+.045,.12,.08,'sine','fx');}}
 hit(){if(this.ctx){const t=this.ctx.currentTime;this.tone(45,t,.20,.15,'triangle','fx');this.tone(38,t+.08,.20,.12,'triangle','fx');}}
 success(){if(this.ctx){const t=this.ctx.currentTime;[76,79,84].forEach((n,i)=>this.tone(n,t+i*.055,.20,.085,'sine','fx'));}}
 cancel(list){for(const n of list){try{n.stop();}catch{}}list.length=0;}
 stopMenu(){this.menuWanted=false;clearInterval(this.menuTimer);this.menuTimer=null;this.cancel(this.menuNodes);if(this.menuTrack){this.menuTrack.pause();this.menuTrack.currentTime=0;}}
 menu(){
 this.menuWanted=true;
 if(!this.menuTrack){this.menuTrack=new Audio('./public/songs/menu-festive-jingle.wav');this.menuTrack.loop=true;this.menuTrack.preload='auto';this.menuTrack.playbackRate=1;}
 this.menuTrack.volume=this.settings.master*this.settings.music/10000*.98;
 // Invoke play during the genuine key/pointer gesture, without waiting for AudioContext.
 // Retry on later gestures after autoplay denial; don't restart an already playing track.
 if(this.menuTrack.paused&&!this.menuPending){
  const attempt=this.menuTrack.play();
  if(attempt?.then)this.menuPending=attempt.then(()=>{if(!this.menuWanted)this.menuTrack.pause();},()=>{}).finally(()=>{this.menuPending=null;});
 }
 }
 stopSong(){this.cancel(this.songNodes);if(this.referenceSource){try{this.referenceSource.disconnect();this.referenceAnalyser.disconnect();}catch{}this.referenceSource=null;this.referenceAnalyser=null;this.referenceBuffer=null;}clearTimeout(this.previewTimer);clearTimeout(this.mediaTimer);const media=this.songMedia,video=this.lyricMedia;if(media){media.pause();media.removeAttribute('src');media.load();}if(video&&video!==media){video.pause();video.removeAttribute('src');video.load();}this.songMedia=null;this.lyricMedia=null;}
 song(song,start,preview=false){
 this.stopSong();
 if(song.mediaUrl){
  const video=document.getElementById('karaokeVideo');
  const split=!!(video&&song.videoUrl&&/\.mp3(?:$|[?#])/i.test(song.mediaUrl));
  const media=split?new Audio():(song.videoUrl&&video||new Audio());
  this.songMedia=media;
  this.lyricMedia=split?video:(media===video?video:null);
  media.preload='auto';media.loop=false;media.onerror=()=>{if(this.songMedia===media)document.dispatchEvent(new CustomEvent('cq-playback-error',{detail:media}));};media.src=song.mediaUrl;
  media.preservesPitch=false;media.defaultPlaybackRate=keyRatio(song.keyOffset);media.playbackRate=keyRatio(song.keyOffset);
  media.volume=this.settings.master*this.settings.music/10000;
  if(split){
   video.preload='auto';video.loop=false;video.muted=true;video.playsInline=true;
   video.onerror=()=>{if(this.lyricMedia===video&&video.dataset.offline==='1'){video.dataset.offline='0';video.src=song.videoUrl;video.play().catch(()=>{});}};
   video.dataset.offline='1';video.src=song.videoUrl.replace(/\.mp4(?=$|[?#])/i,'.webm');video.currentTime=0;video.playbackRate=media.playbackRate;
   video.play().catch(()=>{video.dataset.unavailable='1';});
  }
  if(!preview&&location.protocol!=='file:'){
   try{
    let source=this.mediaSources.get(media);
    if(!source){source=this.ctx.createMediaElementSource(media);this.mediaSources.set(media,source);}
    this.referenceSource=source;
    this.referenceAnalyser=this.ctx.createAnalyser();this.referenceAnalyser.fftSize=32768;
    this.referenceBuffer=new Float32Array(32768);
    this.referenceSource.connect(this.referenceAnalyser);this.referenceAnalyser.connect(this.ctx.destination);
   }catch(e){if(this.referenceSource){try{this.referenceSource.connect(this.ctx.destination);}catch{}}this.referenceAnalyser=null;this.referenceBuffer=null;}
  }
  if(preview){media.play().catch(()=>document.dispatchEvent(new CustomEvent('cq-playback-error',{detail:media})));}
  else{media.muted=true;media.currentTime=0;media.play().catch(()=>document.dispatchEvent(new CustomEvent('cq-playback-error',{detail:media})));}
  return;
 }
 if(song.audioBuffer){
  const source=this.ctx.createBufferSource();source.buffer=song.audioBuffer;source.connect(this.musicGain);source.start(start,0,preview?Math.min(12,song.duration):song.duration);this.songNodes.push(source);
  if(preview)this.previewTimer=setTimeout(()=>{this.stopSong();this.menu();},(Math.min(12,song.duration)+.2)*1000);
  return;
 }
 const end=preview?Math.min(song.duration, song.notes[0].start+9):song.duration;
 for(let b=0;b*song.beat<end;b++){const t=b*song.beat;const actual=start+t;const active=song.notes.find(n=>t>=n.start&&t<n.end);const roots=song.key===67?[55,48,50,55]:[48,53,55,48];let bass=roots[Math.floor(b/4)%4];const chords=[bass,bass+7,bass+12];if(b%2===0)this.tone(bass,actual,song.beat*1.55,.075,'triangle','music',this.songNodes);this.bell(chords[b%3]+12,actual,song.beat*.72,.036,this.songNodes);if(b%4===0)this.bell(chords[1]+12,actual,song.beat*1.5,.025,this.songNodes);if(!active&&b%2===0)this.bell(song.key+[0,4,7,12][Math.floor(b/2)%4],actual,song.beat*1.15,.07,this.songNodes);}
 if(this.settings.guide||preview)for(const n of song.notes){if(n.start>=end)break;this.bell(n.midi,start+n.start,(n.end-n.start)*.92,.12,this.songNodes);}
 if(preview)this.previewTimer=setTimeout(()=>{this.stopSong();this.menu();},(end+.2)*1000);
 }
 reference(){if(!this.referenceAnalyser||!this.referenceBuffer||!this.songMedia||this.songMedia.paused)return null;this.referenceAnalyser.getFloatTimeDomainData(this.referenceBuffer);return this.referenceBuffer;}
 fanfare(stars,completed=true){
 if(!this.ctx)return;const t=this.ctx.currentTime+.04,level=Math.max(0,Math.min(5,Number(stars)||0));
 const arr=completed?[67,72,76,79,84,88,91].slice(0,3+Math.max(1,level)): [67,72,76,72];
 const fx=(n,at,dur,vol,type='sine')=>this.tone(n,at,dur,vol,type,'fx',this.songNodes);
 arr.forEach((n,i)=>{fx(n,t+i*.105,.40,.10);fx(n+12,t+i*.105,.25,.025);});
 const final=t+arr.length*.105;
 [60,64,67,72,76].forEach((n,i)=>fx(n,final,.80+level*.10,.045,i<2?'triangle':'sine'));
 if(completed&&level>=3)[84,88,91,96].forEach((n,i)=>fx(n,final+.16+i*.07,.37,.045));
 if(completed&&level>=5)[48,55,60].forEach(n=>fx(n,final,.95,.042,'triangle'));
 if(completed){const end=final+.38;[79,84,88,91].slice(0,Math.max(2,level)).forEach((n,i)=>fx(n,end+i*.09,.42,.032));[60,67,72,76].forEach((n,i)=>fx(n,end+.45,1.15,.035,i<2?'triangle':'sine'));}
 }
 // Human recordings only. Results use the fanfare and on-screen message.
}
