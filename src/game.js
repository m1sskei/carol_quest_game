import {extractLyricGlyphs} from './lyrics.js';
import {songs,songCatalog,makeImportedSong,activeNote,centsError,scoreNotes,noteName,bundledTracks,parseTimedLyrics,normalizeLyrics,lyricAt,transposeSong,keyRatio} from './songs.js';
import {bundledCharts} from './charts.js';
import {scheduleArcade,activeWindow,collisionAllowed,canTakeHeart,isRestAt,overlapsRest,protectedRests,playerName,rankEntries,saveEntry} from './arcade.js';
import {highlightWindows,highlightEvents} from './highlight.js';
import {BrowserMic,EspInput,pitchMatch,gateOutcome,recordGate,newGateEvidence,performanceScore} from './pitch.js';
import {AudioEngine} from './audio.js';
import {characters,characterSVG,landscapeSVG,loadSprite,drawStage} from './art.js';
import {questMaps,mapPreview} from './maps.js';
const $=id=>document.getElementById(id), app=$('app');
const defaults={master:80,music:65,effects:75,voice:90,guide:false,octave:true,latency:110,keyOffset:0,betaChallenge:true};
function load(key,fallback){try{return JSON.parse(localStorage.getItem(key))??fallback;}catch{return fallback;}}
function store(key,value){try{localStorage.setItem(key,JSON.stringify(value));}catch{}}
let leaderboard=load('cq-leaderboard-v1',[]);if(!Array.isArray(leaderboard))leaderboard=[];
let menuIndex=0, boardSong='all', nameChar=0, nameDraft='';
const nameChoices='ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789 -'.split('').concat(['⌫','DONE']);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const settings={...defaults,...load('cq-settings',{})}, high=load('cq-high',{}), audio=new AudioEngine(settings), mic=new BrowserMic(), esp=new EspInput();
let selectedMap=questMaps[0];
let character=characters.find(c=>c.id==='tala')||characters[0], song=songCatalog[0], mode='mic', screen='home', session=null, raf=0, micTimer=0, micReady=false, micDevice='', inputBusy=false, result=null;
const modes={mic:'🎙 Computer microphone',esp:'🔌 ESP32 microphone',demo:'🎮 Demo mode'};
function badge(){$('sourceBadge').textContent=modes[mode];}
function page(name,html){clearInterval(micTimer);micTimer=0;screen=name;document.body.dataset.screen=name;app.innerHTML=html;window.scrollTo(0,0);}
function steps(n){return `<div class="steps">${['Character','Map','Song','Microphone','Sing!'].map((s,i)=>i===n?`<b>${i+1}. ${s}</b>`:`<span>${i+1}. ${s}</span>`).join(' <span>›</span> ')}</div>`;}
function stopInputs(){mic.stop();micReady=false;}
const heroLines={santa:'Ho ho ho! Let the carols roll!',rudolph:'Red nose, ready to go!',elf:'Jingle power! Let us make some magic!',frosty:'Stay cool. Sing warm!',ginger:'Sweet beats! Catch me if you can!',nutcracker:'On my mark. March to the melody!',tala:'Maligayang Pasko! Tara na!',junjun:'Namamasko po! Salamat po!',belen:'Mainit na bibingka! Halina!'};
let heroVoice=null,heroVoiceTimer=0;
function stopHeroVoice(){clearTimeout(heroVoiceTimer);if(heroVoice){heroVoice.pause();heroVoice=null;}window.speechSynthesis?.cancel();}
function playHeroVoice(){stopHeroVoice();const id=character.id;heroVoiceTimer=setTimeout(()=>{if(screen!=='characters'||character.id!==id||!settings.voice)return;let recorded=null;try{recorded=localStorage.getItem('cq-voice-'+id);}catch{}
 // No machine voice fallback. User-supplied human recordings only.
 const voice=new Audio(recorded||'./public/voices/'+id+'.wav');heroVoice=voice;voice.volume=settings.master*settings.voice/10000;
 if(!recorded)voice.addEventListener('error',()=>{if(heroVoice!==voice||screen!=='characters'||character.id!==id)return;const mp3=new Audio('./public/voices/'+id+'.mp3');heroVoice=mp3;mp3.volume=voice.volume;mp3.play().catch(()=>{});},{once:true});
 voice.play().catch(()=>{});
 },160);}
let previewAudio=null,previewTimer=0,previewGeneration=0;
function stopPreview(){previewGeneration++;clearTimeout(previewTimer);if(previewAudio){previewAudio.pause();previewAudio.removeAttribute('src');previewAudio.load();previewAudio=null;}}
function stopSession(){if(session?.lyricWorkerUrl)URL.revokeObjectURL(session.lyricWorkerUrl);session?.lyricWorker?.terminate();stopHeroVoice();stopPreview();cancelAnimationFrame(raf);raf=0;session=null;audio.stopSong();stopInputs();}
function menuAudio(){audio.stopSong();audio.menu();}
function schedulePreview(entry){
 stopPreview();audio.stopSong();audio.stopMenu();
 if(!entry.recording && entry.source!=='imported'){audio.menu();return;}
 const token=previewGeneration;
 previewTimer=setTimeout(async()=>{
  if(screen!=='songs'||song!==entry||token!==previewGeneration)return;
  try{
   await audio.unlock();
   if(token!==previewGeneration||screen!=='songs'||song!==entry)return;
   if(entry.source==='imported'&&entry.audioBuffer){audio.song(entry,audio.ctx.currentTime+.03,true);return;}
   const el=new Audio('./public/songs/'+entry.id+'.mp4');previewAudio=el;
   el.volume=settings.master*settings.music/10000;
   await el.play();
   if(token!==previewGeneration||previewAudio!==el){el.pause();return;}
   previewTimer=setTimeout(()=>{if(previewAudio===el){el.pause();previewAudio=null;}},12000);
  }catch(e){if(token===previewGeneration&&screen==='songs'&&$('trackMessage'))$('trackMessage').textContent='Preview unavailable. Start the game launcher.';}
 },220);
}
function home(){selectedMap=questMaps[0];stopSession();window.speechSynthesis?.cancel();menuAudio();page('home',`<section class="hero">${landscapeSVG()}<div class="hero-content"><div class="title-kicker">PASKONG PINOY</div><h1><span>CAROL</span><br><span>QUEST</span></h1><div class="title-sub">ISANG PASKONG PUNÔ NG AWIT</div><div class="hero-roster">${['tala','junjun','belen'].map(c=>characterSVG(c)).join('')}</div><button class="primary large home-choice" data-action="characters">▶ START QUEST</button><div class="row"><button class="secondary home-choice" data-action="leaderboard">LEADERBOARD</button><button class="secondary home-choice" data-action="how">HOW TO PLAY</button><button class="secondary home-choice" data-action="settings">SETTINGS</button></div><div class="press-start">↑ ↓ SELECT · ENTER CONFIRM</div></div></section>`);menuIndex=0;markHome();}
function markHome(){document.querySelectorAll('.home-choice').forEach((b,i)=>b.classList.toggle('arcade-focus',i===menuIndex));}
function duration(s){const n=Math.ceil(s.duration);return `${Math.floor(n/60)}:${String(n%60).padStart(2,'0')}`;}
function wheel(items,selected,type){
 const i=items.indexOf(selected), isChar=type==='character',isMap=type==='map';
 const slots=[-1,0,1].map(offset=>{
  const j=(i+offset+items.length)%items.length,item=items[j];
  return `<button class="wheel-slot ${offset===0?'active':offset<0?'previous':'following'}" data-action="pick-${type}" data-id="${item.id}" aria-pressed="${offset===0}" aria-label="${item.name||item.title}">
   <span class="slot-number">${String(j+1).padStart(2,'0')}</span>
   <div class="wheel-art">${isChar?characterSVG(item.id):isMap?`<div class="map-thumb"><img alt="" src="data:image/svg+xml;charset=utf-8,${encodeURIComponent(item.id==='pinoy'?landscapeSVG():mapPreview(item.id))}"></div>`:`<div class="record ${item.id}"><div class="record-label"><span>♫</span></div></div>`}</div>
   <div class="slot-copy"><span class="slot-name">${item.name||item.title}</span><span class="slot-detail">${isChar?(offset===0?heroLines[item.id]:item.title):isMap?item.title:`${item.language} · ${item.recording?'KARAOKE TRACK':'TRACK REQUIRED'}`}</span>${isChar||isMap?'':`<span class="tag ${item.difficulty.toLowerCase()}">${item.difficulty}</span>`}</div>
   ${offset===0?'<span class="selected-marker">SELECTED</span>':''}</button>`;
 }).join('');
 return `<div class="wheel vertical"><button class="wheel-arrow up" data-action="wheel-prev" aria-label="Previous">▲</button>${slots}<button class="wheel-arrow down" data-action="wheel-next" aria-label="Next">▼</button></div>
 <div class="wheel-dots" aria-label="${i+1} of ${items.length}"><b>${String(i+1).padStart(2,'0')} / ${String(items.length).padStart(2,'0')}</b></div>`;
}
function selectShell(type,content){return `<section class="select-screen ${type}-select">${type!=='character'&&selectedMap.id!=='pinoy'?mapPreview(selectedMap.id):landscapeSVG()}<div class="select-inner">${content}</div></section>`;}
function chooseCharacters(){stopSession();window.speechSynthesis?.cancel();menuAudio();page('characters',selectShell('character',`<div class="select-heading"><small>STAGE 01 / 04</small><h2>CHOOSE YOUR HERO</h2></div>${wheel(characters,character,'character')}<div class="selection-info"><h3>${character.name}</h3><p class="hero-quote">“${heroLines[character.id]}”</p></div><div class="select-actions"><button class="secondary" data-action="home">BACK</button><button class="primary" data-action="maps">CONFIRM <span>↵</span></button></div><div class="arcade-hint"><kbd>↑</kbd> PREVIOUS <kbd>↓</kbd> NEXT <kbd>ENTER</kbd> CONFIRM</div>`));playHeroVoice();}
function chooseMaps(){stopSession();menuAudio();page('maps',selectShell('map',`<div class="select-heading"><small>STAGE 02 / 04</small><h2>CHOOSE YOUR MAP</h2></div>${wheel(questMaps,selectedMap,'map')}<div class="selection-info"><h3>${selectedMap.name}</h3><p>${selectedMap.id==='pinoy'?'DEFAULT MAP · ':''}${selectedMap.obstacles.join(' · ')}</p></div><div class="select-actions"><button class="secondary" data-action="characters">BACK</button><button class="primary" data-action="songs">CONFIRM ↵</button></div><div class="arcade-hint">↑ ↓ SELECT · ENTER CONFIRM</div>`));}
let importMessage='';
const externalIds=new Set(Object.keys(bundledTracks));
async function localTrack(){
 if(inputBusy)return; inputBusy=true;
 stopPreview();audio.stopMenu();const entry=song,msg=$('trackMessage');
 try{
  if(msg)msg.textContent='Loading…';
  await audio.unlock();
  const base='./public/songs/'+entry.id,mediaUrl=base+'.mp4';
  const probe=document.createElement('video');probe.preload='metadata';
  const length=await new Promise((resolve,reject)=>{const timeout=setTimeout(()=>reject(Error('Could not open local karaoke video. Run the game launcher.')),10000);probe.onloadedmetadata=()=>{clearTimeout(timeout);resolve(probe.duration);};probe.onerror=()=>{clearTimeout(timeout);reject(Error('Could not open the local karaoke video.'));};probe.src=mediaUrl;});
  probe.removeAttribute('src');probe.load();
  if(screen!=='songs'||song!==entry)return;
  const local=load('cq-chart-'+entry.id,null);let chart=local||bundledCharts[entry.id],timedLyrics=normalizeLyrics(load('cq-lyrics-'+entry.id,[]),length);
  if(location.protocol!=='file:'){
   if(!chart){try{const r=await fetch(base+'.json');if(r.ok)chart=await r.json();}catch{}}
   if(!timedLyrics.length)for(const extension of ['-lyrics.json','.lrc','.srt']){try{const r=await fetch(base+extension);if(r.ok){timedLyrics=parseTimedLyrics(await r.text(),length);if(timedLyrics.length)break;}}catch{}}
  }
  if(screen!=='songs'||song!==entry)return;
  if(chart?.lines?.length){
    try{
      song={...makeImportedSong(entry,chart,{duration:length}),audioBuffer:null,mediaUrl,videoUrl:mediaUrl,timedLyrics,
        provisional:chart.status==='provisional',activity:chart.status==='provisional'?(highlightWindows[entry.id]||[]):[],highlightEvents:chart.status==='provisional'?(highlightEvents[entry.id]||[]):[],keyOffset:0};
      if(chart.status==='provisional'){
        song=scheduleArcade(song,.13);
        song.tolerance=Math.min(85,Math.max(65,song.tolerance));song.pass=.60;
      }else{
        // A reviewed chart supplies its own vocal sections; otherwise derive them from its notes.
        const active=chart.activity?.length?chart.activity:song.lines.map(l=>({start:l.start,end:l.end}));
        song.activity=active;
      }
    }
    catch(err){if(msg)msg.textContent='Chart invalid: '+err.message;return;}
  }else{
    song={...entry,ready:true,source:'free',mediaUrl,videoUrl:mediaUrl,duration:length,notes:[],lines:[],gates:[],instrumentals:[],timedLyrics,tolerance:65,pass:.57};
  }
  inputPage();
 }catch(e){if(screen==='songs'&&song===entry&&msg)msg.textContent=e.message;}
 finally{inputBusy=false;}
}
function chooseSongs(){
 if(!songCatalog.includes(song))song=songCatalog.find(x=>x.id===song.id)||songCatalog[0];
 stopSession();audio.stopMenu();
 page('songs',selectShell('song',`<div class="select-heading"><h2>SELECT A CAROL</h2></div>${wheel(songCatalog,song,'song')}<div class="selection-info"><p>${duration({duration:song.recordingDuration})} · <span class="preview-label">♫ AUTO PREVIEW</span></p><p id="trackMessage">${importMessage}</p></div><div class="select-actions"><button class="secondary" data-action="maps">BACK</button><button class="primary" data-action="input">CONFIRM ↵</button></div><div class="arcade-hint">↑ ↓ SELECT &nbsp; · &nbsp; ENTER CONFIRM</div>`));
 schedulePreview(song);
}
function selectSongConfirm(){if(inputBusy)return;localTrack();}
function importTrack(){
 const entry=song, picker=document.createElement('input');picker.type='file';picker.multiple=true;picker.accept='audio/*,.mp3,.wav,.ogg,.m4a,.json';
 picker.onchange=async()=>{
  try{const files=Array.from(picker.files),chart=files.find(f=>f.name.toLowerCase().endsWith('.json')),track=files.find(f=>f!==chart);
   if(files.length!==2||!chart||!track)throw Error('Select one audio file and its matching JSON chart together.');
   await audio.unlock();const decoded=await audio.ctx.decodeAudioData(await track.arrayBuffer());
   const imported=makeImportedSong(entry,JSON.parse(await chart.text()),decoded);
   const index=songCatalog.indexOf(entry);songCatalog[index]=imported;if(song===entry)song=imported;
   importMessage='Karaoke track loaded for this session.';
  }catch(e){importMessage='Could not load: '+String(e.message).replace(/[<>&]/g,'');}
  if(screen==='songs')chooseSongs();
 };picker.click();
}
function inputPage(){stopSession();menuAudio();page('input',`<section class="ready-screen">${selectedMap.id==='pinoy'?landscapeSVG():mapPreview(selectedMap.id)}<div class="ready-card"><h2>GET READY</h2><p class="ready-song">${song.title}${song.source==='free'?' · PRACTICE':song.provisional?' · BETA CHART':''}</p><div class="key-select"><button class="secondary" data-action="key-down" aria-label="Lower song key">−</button><span>KEY <b id="keyValue">${settings.keyOffset>0?'+':''}${settings.keyOffset}</b></span><button class="secondary" data-action="key-up" aria-label="Raise song key">+</button></div><div class="modes">${Object.entries(modes).map(([id,label])=>`<button class="mode ${mode===id?'selected':''}" data-action="pick-mode" data-id="${id}" aria-pressed="${mode===id}"><strong>${label}</strong></button>`).join('')}</div><section class="panel input-check"><div class="split"><div class="mic-read" id="micRead">— Hz</div><button class="secondary" data-action="connect">${mode==='esp'?'CONNECT USB':mode==='mic'?'CONNECT MIC':'TEST DEMO'}</button></div><div id="deviceRow" ${mode==='mic'?'':'hidden'}><select aria-label="Microphone device" id="devices"><option value="">System default</option></select></div><div class="pitch-gauge"><div class="pitch-zone" style="left:35%;width:30%"></div><div class="needle" id="practiceNeedle" hidden></div></div><div class="pitch-labels"><span>FLAT</span><span>A4 · 440 Hz</span><span>SHARP</span></div><div class="split"><p id="practiceStatus">Sing A4</p><button class="text-action" data-action="practice-tone">♪ HEAR A4</button></div><div class="meter" hidden><div id="micMeter"></div></div><p class="status" id="micStatus">${mode==='demo'?'SPACE = sing':mode==='esp'&&esp.ready?'USB connected':'Connect microphone'}</p></section><div class="actions"><button class="secondary" data-action="songs">BACK</button><button class="primary" id="startBtn" data-action="start" ${mode==='demo'||(mode==='esp'&&esp.ready)?'':'disabled'}>START ↵</button></div></div></section>`);
 if(mode==='esp'&&esp.ready)watchInput();if(mode==='demo')watchInput();
 if(mode==='mic')listDevices();}
async function listDevices(){try{const devices=await navigator.mediaDevices.enumerateDevices();const sel=$('devices');if(!sel)return;for(const d of devices.filter(x=>x.kind==='audioinput'&&x.deviceId)){const opt=document.createElement('option');opt.value=d.deviceId;opt.textContent=d.label||`Microphone ${sel.length}`;sel.append(opt);}sel.value=micDevice;sel.onchange=()=>{micDevice=sel.value;connectInput();};}catch{}}
function watchInput(){clearInterval(micTimer);micTimer=setInterval(()=>{if(screen!=='input')return;const reading=mode==='mic'?mic.read():mode==='esp'?esp.read():{hz:440,confidence:1};$('micRead').textContent=reading.hz&&reading.confidence>.65?`${reading.hz.toFixed(1)} Hz · ${noteName(Math.round(69+12*Math.log2(reading.hz/440)))}`:'— Hz · sing a steady note';$('micMeter').style.width=`${Math.round(reading.confidence*100)}%`;const pe=reading.confidence>=.60?centsError(reading.hz,440,settings.octave):null;const pn=$('practiceNeedle');pn.hidden=pe===null;if(pe!==null)pn.style.left=`${50+Math.max(-50,Math.min(50,pe/4))}%`;$('practiceStatus').textContent=pe===null?'No pitch':Math.abs(pe)<=60?`IN TUNE · ${Math.round(pe)} cents`: `${pe<0?'FLAT · sing higher':'SHARP · sing lower'} · ${Math.round(pe)} cents`;if(mode==='esp'){$('startBtn').disabled=!esp.ready||performance.now()-esp.at>400;$('micStatus').textContent=$('startBtn').disabled?'Waiting for ESP32 pitch packets. Check firmware and USB.':'ESP32 is streaming pitch data.';}},100);}
async function connectInput(){if(inputBusy)return;inputBusy=true;audio.stopMenu();audio.stopSong();const status=$('micStatus');try{
 if(mode==='demo'){watchInput();$('startBtn').disabled=false;return;}
 if(mode==='mic'){if(location.protocol==='file:')throw Error('Open START_CAROL_QUEST.bat with Node.js installed for microphone scoring.');const ctx=await audio.unlock();await mic.connect(ctx,micDevice);if(screen!=='input'||mode!=='mic'){mic.stop();return;}micReady=true;status.textContent=`${mic.label} ready · ${mic.echoCancellation===true?'echo cancellation on · ':''}use headphones to prevent music pickup`;$('startBtn').disabled=false;await listDevices();watchInput();}
 else{if(!esp.port)await esp.connect();if(screen!=='input'||mode!=='esp')return;status.textContent='USB connected. Waiting for pitch packets…';watchInput();}
 }catch(e){if(screen==='input'&&status)status.textContent=`Could not connect: ${e.message}`;}finally{inputBusy=false;}}
function how(){stopSession();menuAudio();page('how',`<div class="heading"><small>Quest manual</small><h2>How to play</h2></div><section class="panel instructions"><p><b>1.</b> Use UP and DOWN to choose your character, map and song; press ENTER to confirm. Physical ESP32 buttons use the same controls. Easy, Medium and Hard have different pitch tolerances.</p><p><b>2.</b> Connect your computer microphone or ESP32 microphone. Use headphones to avoid backing-track leakage. The melody guide can be disabled in Settings.</p><p><b>3.</b> Sing the highlighted lyric in the correct note. The pitch meter shows whether you are flat or sharp. Octave flexibility is enabled by default.</p><p><b>4.</b> Each sung phrase has one obstacle. Enough accurate notes = dodge. Missing or off-key notes = lose one of five lives. No obstacles during instrumentals.</p><p><b>5.</b> Reach the outro or lose all five lives. Your score reflects detected in-tune singing time; silent notes earn zero. Headphones prevent speaker sound from reaching the microphone.</p><p><b>Demo:</b> Hold SPACE or the on-screen button while lyrics are active. Release to deliberately miss notes. Demo scores do not enter your high scores.</p></section><div class="actions"><button class="secondary" data-action="home">← Main menu</button><button class="primary" data-action="characters">PLAY GAME →</button></div>`);}
// One shared input path for the laptop and the three ESP32 buttons.
function navigation(key){
 if($('settings').open||screen==='game')return false;
 if(screen==='maps'){
   if(key==='OK'){chooseSongs();return true;}
   if(key==='UP'||key==='DOWN'){selectedMap=questMaps[(questMaps.indexOf(selectedMap)+(key==='UP'?-1:1)+questMaps.length)%questMaps.length];chooseMaps();return true;}
 }
 if(screen==='characters'||screen==='songs'){
   const isCharacter=screen==='characters',items=isCharacter?characters:songCatalog;
   if(key==='OK'){(isCharacter?chooseMaps:selectSongConfirm)();return true;}
   if(key==='UP'||key==='DOWN'){
     const current=items.indexOf(isCharacter?character:song);
     const chosen=items[(current+(key==='UP'?-1:1)+items.length)%items.length];
     if(isCharacter){character=chosen;chooseCharacters();}else{song=chosen;importMessage='';chooseSongs();}
     return true;
   }
 }
 if(screen==='home'){
   if(key==='UP'||key==='DOWN'){menuIndex=(menuIndex+(key==='UP'?-1:1)+4)%4;markHome();return true;}
   if(key==='OK'){document.querySelectorAll('.home-choice')[menuIndex]?.click();return true;}
 }
 if(screen==='leaderboard'){
  if(key==='UP'||key==='DOWN'){const options=['all',...songCatalog.map(x=>x.id)];boardSong=options[(options.indexOf(boardSong)+(key==='UP'?-1:1)+options.length)%options.length];showLeaderboard();return true;}
  if(key==='OK'){home();return true;}
 }
 if(screen==='name'){
   if(key==='UP'||key==='DOWN'){nameChar=(nameChar+(key==='UP'?-1:1)+nameChoices.length)%nameChoices.length;renderName();return true;}
   if(key==='OK'){chooseNameChar();return true;}
 }
 if(screen==='input'&&(key==='UP'||key==='DOWN')&&!inputBusy){
   const options=Object.keys(modes);mode=options[(options.indexOf(mode)+(key==='UP'?-1:1)+options.length)%options.length];badge();inputPage();return true;
 }
 if(key==='OK'&&screen==='input'){
   const start=$('startBtn');if(start&&!start.disabled)start.click();
   else document.querySelector('[data-action="connect"]')?.click();
   return true;
 }
 if(key==='OK'&&screen==='result'){if(result?.entryId)openName();else inputPage();return true;}
 return false;
}
function hardwareNavigation(key){if(navigation(key)){audio.unlock().then(()=>{audio.click();if(!['game','input','result','songs'].includes(screen))audio.menu();}).catch(()=>{});}}
esp.onButton=hardwareNavigation;
window.addEventListener('keydown',e=>{
 const key={ArrowUp:'UP',ArrowDown:'DOWN',Enter:'OK'}[e.key];
 if(!key||e.repeat||e.target.matches('input,textarea,select')||$('settings').open)return;
 if(navigation(key)){e.preventDefault();audio.unlock().then(()=>{audio.click();if(!['game','input','result','songs'].includes(screen))audio.menu();}).catch(()=>{});}
});
function setDemo(on){if(session&&mode==='demo')session.demoHeld=on;}
window.addEventListener('keydown',e=>{if(screen==='game'&&mode==='demo'&&e.code==='Space'&&!e.target.matches('input,textarea,select')){e.preventDefault();setDemo(true);}});
window.addEventListener('keyup',e=>{if(e.code==='Space')setDemo(false);});window.addEventListener('blur',()=>setDemo(false));
async function begin(){if(!song.ready)return;if(mode==='mic'&&!micReady||mode==='esp'&&(!esp.ready||performance.now()-esp.at>400))return;
 clearInterval(micTimer);audio.stopMenu();audio.stopSong();await audio.unlock();
 let playSong=transposeSong(song,settings.keyOffset);
 if(playSong.activity?.length||playSong.provisional)playSong=scheduleArcade({...playSong,activity:playSong.provisional?(highlightWindows[playSong.id]||[]):playSong.activity},mode==='demo'?.02:settings.latency/1000*keyRatio(playSong.keyOffset)+.02);
 // Leave enough room for the jump, landing and next obstacle; no stacked obstacles.
 let lastGate=-Infinity;
 playSong.gates=playSong.gates.filter(gate=>{if(gate.end-lastGate<2.35)return false;lastGate=gate.end;return true;});
 playSong.tolerance=playSong.provisional?Math.max(145,playSong.tolerance):Math.max(105,playSong.tolerance);

 const g={character,map:selectedMap,song:playSong,mode,lives:5,performance:newGateEvidence(),inputLostAt:null,challenge:true,stats:song.notes.map(()=>({total:0,points:0,hits:0})),gateIndex:0,dodges:0,misses:0,start:audio.ctx.currentTime+3.15,lastSample:-Infinity,pitchHistory:[],visual:null,demoHeld:false,sprite:loadSprite(character.id),lastLyric:-1,evidence:new Map(),lastJudged:null,feedback:'idle',badRun:0,goodRun:0,neutralRun:0,safeDodges:0,diagnostics:[],gateDiagnostics:[],lastDiagnostic:-Infinity};
 session=g;page('game',`<div class="hud"><div><small>Lives</small><div id="hearts" class="hearts"></div></div><div class="stat">${song.title}<strong id="gameScore">0%</strong></div><div class="stat">Time<strong id="gameTime">0:00</strong></div></div><div class="stage"><div class="quest-world" id="questWorld" data-pitch="idle"><div class="christmas-feedback" aria-hidden="true"><svg viewBox="0 0 1000 48" preserveAspectRatio="none"><path d="M0 5 Q125 42 250 5 T500 5 T750 5 T1000 5" fill="none" stroke="#102a26" stroke-width="3"/></svg>${Array.from({length:20},(_,i)=>`<i style="--x:${(i+.5)*5}%;--drop:${Math.round(4+16*Math.sin(Math.PI*((i+.5)%5)/5))}px"></i>`).join('')}</div><canvas id="stage" width="900" height="370" aria-label="Animated Filipino Christmas barangay"></canvas><div class="stage-banner" id="banner"><small id="bannerSmall">GET READY</small><strong id="bannerBig">3</strong><span id="bannerText"></span></div></div><video id="karaokeVideo" class="karaoke-source" playsinline preload="auto" aria-hidden="true" tabindex="-1"></video></div><div class="vocal-strip"><div class="pitch-panel" id="pitchPanel" data-state="idle"><div><small>Target note</small><strong id="target">—</strong><p id="targetHz">— Hz</p></div><div><small id="pitchStatus">WAIT</small><div class="pitch-gauge"><div class="pitch-zone" id="pitchZone"></div><div class="needle" id="needle" hidden></div></div><div class="pitch-labels"><span>FLAT −200¢</span><span>IN TUNE</span><span>SHARP +200¢</span></div><p id="pitchError">Waiting for your voice</p></div><div><small>Your note</small><strong id="actual">—</strong><p id="actualHz">— Hz</p></div></div><canvas class="note-track" id="noteTrack" width="1000" height="160" aria-label="Scrolling target melody and live microphone pitch"></canvas></div><div class="lyrics karaoke-rail"><canvas id="lyricCanvas" width="1000" height="132" aria-label="Synchronized karaoke lyrics extracted from the source recording"></canvas><div class="lyrics-fallback" id="lyricFallback"><div class="lyrics-line" id="lyricLine">Ready?</div><p id="nextLine"></p></div></div><div class="meter" style="margin-top:10px"><div id="progress"></div></div><div class="game-controls"><button class="secondary" data-action="quit">✕ End quest</button>${mode==='demo'?'<button class="primary" id="demoHold">HOLD TO SING (SPACE)</button>':'<span class="eyebrow">LIVE PITCH DETECTION</span>'}<span id="liveHint" class="stat"></span></div>`);
 const hold=$('demoHold');if(hold){hold.addEventListener('pointerdown',e=>{hold.setPointerCapture(e.pointerId);setDemo(true);});for(const type of ['pointerup','pointercancel','lostpointercapture'])hold.addEventListener(type,()=>setDemo(false));hold.addEventListener('keydown',e=>{if(e.code==='Space'){e.preventDefault();setDemo(true);}});}
 g.ctx=$('stage').getContext('2d');g.track=$('noteTrack').getContext('2d');const zone=$('pitchZone');zone.style.left=`${50-playSong.tolerance/4}%`;zone.style.width=`${playSong.tolerance/2}%`;audio.song(g.song,g.start);if(mode==='esp')esp.send('START');updateHearts();raf=requestAnimationFrame(loop);}
function updateHearts(){if(!$('hearts')||!session)return;$('hearts').innerHTML=Array.from({length:5},(_,i)=>`<span class="${i<session.lives?'':'heart-empty'}">♥</span>`).join('');$('hearts').setAttribute('aria-label',`${session.lives} of 5 lives`);}
function getReading(g,n){if(g.mode==='demo')return g.demoHeld&&n?{hz:n.freq,confidence:1}:{hz:0,confidence:0};if(g.mode==='esp')return esp.read();
 if(audio.songMedia&&!audio.songMedia.paused&&!audio.referenceAnalyser)return {hz:0,confidence:0,unavailable:true};
 return mic.readAsync(mic.pending?null:audio.reference());}
function sample(g,t){
 const delay=g.mode==='demo'?0:settings.latency/1000*keyRatio(g.song.keyOffset);
 let judged=t-delay;
 const reading=getReading(g,activeNote(g.song,judged));
 if(!reading){if(g.lastVoiceAt==null||performance.now()-g.lastVoiceAt>160){g.feedback='idle';$('questWorld').dataset.pitch='idle';$('pitchPanel').dataset.state='idle';$('actual').textContent='—';$('actualHz').textContent='— Hz';$('pitchStatus').textContent='LISTENING';}return;}
  if(reading.captured!=null){const age=(performance.now()-reading.captured)/1000;if(age>.25){g.hadFrameStall=true;g.feedback='idle';$('questWorld').dataset.pitch='idle';$('pitchPanel').dataset.state='idle';$('pitchStatus').textContent='LISTENING';$('actual').textContent='—';$('actualHz').textContent='— Hz';return;}judged-=Math.max(0,age)*keyRatio(g.song.keyOffset);}
 g.lastVoiceAt=performance.now();
 if(g.lastJudged!==null&&judged<=g.lastJudged)return;
 const primary=activeNote(g.song,judged);
 // The singer is instructed to stay quiet in the intro. If periodic audio
 // still reaches the mic, do not silently turn that into a ranked performance.
 const introEnd=g.song.activity?.[0]?.start??0;
 if(g.mode==='mic'&&t>=.8&&t<introEnd-.4&&!reading.unavailable){
  const voice=!reading.echo&&!reading.silent&&reading.hz>0&&reading.confidence>=.80;
  g.introLeak=(g.introLeak||0)+(voice?.05:0);
  if(g.introLeak>=1.0){g.leakDetected=true;return;}
 }
 if(g.mode!=='demo'&&reading.unavailable){g.inputLostAt??=performance.now();}else g.inputLostAt=null;
 const match=pitchMatch(g.song,judged,reading,g.song.tolerance,settings.octave,(g.song.provisional?.38:.20)*keyRatio(g.song.keyOffset));
 let state=match.state;
 if(isRestAt(g.song,judged)||isRestAt(g.song,t))state='rest';
 if(g.mode==='demo'&&primary&&!g.demoHeld&&state!=='rest')state='missing';
 const elapsed=g.lastJudged===null?.045:(judged-g.lastJudged)/keyRatio(g.song.keyOffset);
 if(elapsed>.22){for(const e of g.evidence.values())recordGate(e,'transition',0);g.goodRun=0;g.badRun=0;}
 const dt=Math.min(.10,Math.max(0,elapsed));
 g.lastJudged=judged;
 // Exclude note onset/release from punitive evidence when the voice is uncertain.
 const margin=primary?Math.min(g.song.provisional?.08:.055,(primary.end-primary.start)*.20):0;
 // Ignore uncertain articulation at the edges of notes, not a whole silent phrase.
  const edge=primary&&(judged<primary.start+margin||judged>primary.end-margin);
  if(edge&&state==='bad'&&g.mode!=='demo'&&Math.abs(match.error||0)<220)state='transition';
 if(primary&&judged-g.lastDiagnostic>=.10){g.lastDiagnostic=judged;g.diagnostics.push({time:+judged.toFixed(3),target:primary.midi,matched:match.note?.midi??null,hz:+(reading.hz||0).toFixed(2),confidence:+(reading.confidence||0).toFixed(3),rms:reading.rms??null,echo:!!reading.echo,state,error:match.error===null?null:Math.round(match.error)});}
 if(state==='rest'||state==='unavailable'||state==='transition'){for(const e of g.evidence.values())recordGate(e,state,0);}
 if(primary&&state!=='rest'){
  const st=g.stats[primary.id];
  if(!['transition','unavailable'].includes(state)){
   st.total+=dt;if(state==='good'){st.hits+=dt;st.points+=dt;}
   recordGate(g.performance,state,dt,match.error);
  }
  // Record exactly the same pitch evidence that drives the indicator.
  for(let i=g.gateIndex;i<g.song.gates.length;i++){
   const gate=g.song.gates[i];if(gate.start>judged)break;
   if(judged>=gate.start&&judged<gate.end&&gate.ids.includes(primary.id)){
    if(!g.evidence.has(gate.id))g.evidence.set(gate.id,newGateEvidence());
    recordGate(g.evidence.get(gate.id),state,dt,match.error);
   }
  }
 }
 if(state==='good'){g.goodRun+=dt;g.badRun=0;g.neutralRun=0;g.feedback='good';}
 else if(state==='bad'||state==='missing'){if(g.feedback==='good')g.feedback='idle';g.badRun+=dt;g.goodRun=0;g.neutralRun=0;if(state==='missing'&&g.badRun>=.35||state==='bad'&&g.badRun>=.35&&Math.abs(match.error||0)>=220)g.feedback='bad';else if(g.badRun>=.22)g.feedback='idle';}
 else if(state==='unknown'){g.feedback='idle';g.badRun=0;g.goodRun=0;g.neutralRun+=dt;if(g.neutralRun>=.22)g.feedback='idle';}
 else {g.goodRun=0;g.badRun=0;g.neutralRun+=dt;if(state==='rest'||state==='unavailable'||g.neutralRun>=.16)g.feedback='idle';}
 const rest=isRestAt(g.song,t)||!activeNote(g.song,t);
 if(rest||t<0)g.feedback='idle';
 const actual=!reading.echo&&!reading.silent&&reading.confidence>=.62&&Number.isFinite(reading.hz)&&reading.hz>0?reading.hz:0;
 const n=match.note||primary,err=match.error;
 $('questWorld').dataset.pitch=g.feedback;$('pitchPanel').dataset.state=g.feedback;
 $('target').textContent=n&&!rest?noteName(n.midi):'—';
 $('targetHz').textContent=n&&!rest?`${n.freq.toFixed(1)} Hz`:'— Hz';
 $('actual').textContent=actual?noteName(Math.round(69+12*Math.log2(actual/440))):'—';
 $('actualHz').textContent=actual?`${actual.toFixed(1)} Hz`:'— Hz';
 $('needle').hidden=err===null||rest;
 if(err!==null)$('needle').style.left=`${50+Math.max(-50,Math.min(50,err/4))}%`;
 $('pitchStatus').textContent=rest||state==='rest'?'REST':g.feedback==='good'?'IN TUNE':g.feedback==='bad'?(err===null?'SING NOW':err<0?'FLAT ↑':'SHARP ↓'):'LISTENING';
 $('pitchError').textContent=rest||state==='rest'?'Safe zone':state==='unavailable'?'Microphone disconnected':state==='missing'?'No voice · sing now':state==='unknown'?'No confirmed voice · no points':err===null?'Sing the note':`${err>0?'+':''}${Math.round(err)}¢`;
 if(n&&err!==null&&!rest)g.pitchHistory.push({t:judged,midi:n.midi+err/100,good:state==='good'});
 else g.pitchHistory.push({t:judged,midi:null,good:false});
 while(g.pitchHistory.length&&g.pitchHistory[0].t<t-4)g.pitchHistory.shift();
}
function drawPitchTrack(g,t){
 const c=g.track,rect=c.canvas.getBoundingClientRect(),dpr=Math.min(1.25,window.devicePixelRatio||1),pw=Math.max(1,Math.round(rect.width*dpr)),ph=Math.max(1,Math.round(rect.height*dpr));
 if(c.canvas.width!==pw||c.canvas.height!==ph){c.canvas.width=pw;c.canvas.height=ph;}
 c.setTransform(dpr,0,0,dpr,0,0);
 const W=pw/dpr,H=ph/dpr,now=W*.26,scale=W*.15,low=g.trackLow??=g.song.notes.length?Math.min(...g.song.notes.map(n=>n.midi))-2:45,high=g.trackHigh??=g.song.notes.length?Math.max(...g.song.notes.map(n=>n.midi))+2:81;
 const y=m=>Math.max(7,Math.min(H-13,7+(high-m)/(high-low)*(H-20))),x=time=>now+(time-t)*scale;
 c.clearRect(0,0,W,H);c.fillStyle='#111a30';c.fillRect(0,0,W,H);
 c.fillStyle='#20304a';c.fillRect(0,0,now,H);
 for(let m=low;m<=high;m++){c.strokeStyle=m%12===0?'#5e7089':'#26364d';c.beginPath();c.moveTo(0,y(m));c.lineTo(W,y(m));c.stroke();}
 for(const n of g.song.notes){const left=x(n.start),right=x(n.end);if(right<0)continue;if(left>W)break;if(g.song.activity?.length&&!g.song.activity.some(r=>n.start>=r.start&&n.end<=r.end))continue;const yy=y(n.midi);const band=Math.max(3,(g.song.tolerance/100)*(H-20)/(high-low));c.fillStyle='#447e6d';c.fillRect(left,yy-band,Math.max(2,right-left-2),band*2);c.fillStyle='#e6d192';c.fillRect(left,yy-2,Math.max(2,right-left-2),4);if(right-left>38){c.fillStyle='#fff2cf';c.font='bold 10px Arial';c.fillText(noteName(n.midi),left+3,Math.max(10,yy-5));}}
 let prev=null;
 for(const pt of g.pitchHistory){if(pt.midi===null){prev=null;continue;}const xx=x(pt.t),yy=y(pt.midi);if(xx<0){prev=pt;continue;}c.fillStyle=pt.good?'#91ffad':'#ff836d';c.strokeStyle=c.fillStyle;c.lineWidth=2.5;if(prev&&pt.t-prev.t<.15){c.beginPath();c.moveTo(x(prev.t),y(prev.midi));c.lineTo(xx,yy);c.stroke();}c.beginPath();c.arc(xx,yy,2.6,0,7);c.fill();prev=pt;}
 c.strokeStyle='#fff4cd';c.lineWidth=2;c.beginPath();c.moveTo(now,0);c.lineTo(now,H-12);c.stroke();
 c.fillStyle='#fff4cd';c.font='bold 10px Arial';c.fillText('NOW',now-11,H-2);c.fillStyle='#e6d192';c.fillText('TARGET',8,H-2);c.fillStyle='#91ffad';c.fillText('VOICE',Math.min(66,now-40),H-2);
}
function judge(g,t){
 const delay=g.mode==='demo'?0:settings.latency/1000*keyRatio(g.song.keyOffset);
 while(g.gateIndex<g.song.gates.length&&t>=(g.song.gates[g.gateIndex].collision??g.song.gates[g.gateIndex].end+delay+.02)){
  const gate=g.song.gates[g.gateIndex++];
  // Rest veto wins over every previously collected pitch result.
  if(isRestAt(g.song,t)||overlapsRest(g.song,gate.appear??gate.start,gate.clear??t+.001)){
   g.evidence.delete(gate.id);g.visual={};g.feedback='idle';continue;
  }
  const gateEvidence=g.evidence.get(gate.id);const sampled=gateEvidence?gateEvidence.good+gateEvidence.bad+gateEvidence.missing+gateEvidence.unknown:0;const stale=g.hadFrameStall||g.mode==='mic'&&g.lastJudged!=null&&t-delay-g.lastJudged>.30*keyRatio(g.song.keyOffset);
  const outcome=(sampled<.40||stale)?'safe':gateOutcome(gateEvidence,g.song.provisional&&g.mode!=='demo',true);
  const rest=g.song.instrumentals.some(r=>gate.start<r.end&&gate.end>r.start);
  const evidence=g.evidence.get(gate.id);
  // The current green indicator and a real recent matching run must agree with the collision.
  const recovered=g.feedback==='good'&&(evidence?.runGood||0)>=.22&&(evidence?.good||0)>=.24&&(evidence?.good||0)>=.25*((evidence?.good||0)+(evidence?.bad||0)+(evidence?.missing||0)+(evidence?.unknown||0));
  const liveRest=g.song.instrumentals.some(r=>t>=r.start&&t<r.end);
  const hit=canTakeHeart(g.song,gate,t,{outcome,challenge:g.challenge,feedback:g.feedback,recovered,stale:g.hadFrameStall});
  g.hadFrameStall=false;g.gateDiagnostics.push({gate:gate.id,start:gate.start,end:gate.end,outcome:hit?'hit':outcome==='success'?'success':'safe',feedback:g.feedback,evidence:{...evidence}});
  if(outcome==='success'){g.dodges++;$('liveHint').textContent='';if(g.mode!=='mic')audio.success();}
  else if(hit){g.lives--;g.misses++;g.feedback='bad';$('questWorld').dataset.pitch='bad';$('pitchPanel').dataset.state='bad';$('liveHint').textContent=(evidence?.missing||0)>(evidence?.bad||0)?'LAST HIT: NO VOICE':'LAST HIT: OFF-KEY';if(g.mode!=='mic')audio.hit();}
  else {g.safeDodges++;$('liveHint').textContent='NOT SCORED · KEEP SINGING';}
  if(!rest&&!liveRest&&collisionAllowed(g.song,gate,t))g.visual={kind:hit?'hit':outcome==='success'?'success':'safe',at:performance.now()/1000,atSong:gate.collision??gate.end+delay+.02,gate};
  if(g.mode==='esp')esp.send(hit?'HIT':outcome==='success'?'DODGE':'NEUTRAL');
  updateHearts();if(g.lives===0){finish(false);return false;}
 }
 return true;
}

// The original video is never painted directly onto the visible UI.
// Extract foreground glyphs from its live frame; recolor on an independent lyric rail.
// Timing is inherited from the exact same media element as the backing audio.
function drawLyricRail(g,t,instrument){
 const canvas=$('lyricCanvas'), fallback=$('lyricFallback'), video=audio.songMedia;
 if(!g.song.videoUrl||g.song.timedLyrics?.length||t<0||!video||video.readyState<2||!video.videoWidth){canvas.hidden=true;fallback.hidden=false;return;}
 if(g.lyricBusy||g.lyricFrameTime!=null&&Math.abs(t-g.lyricFrameTime)<.20)return;
 g.lyricFrameTime=t;
 const W=Math.min(960,video.videoWidth),H=Math.round(W*video.videoHeight/video.videoWidth);
 if(!g.lyricScratch){g.lyricScratch=document.createElement('canvas');g.lyricScratch.width=W;g.lyricScratch.height=H;g.lyricScratchCtx=g.lyricScratch.getContext('2d',{willReadFrequently:true});}
 const src=g.lyricScratchCtx;src.drawImage(video,0,0,W,H);
 let frame;try{frame=src.getImageData(0,0,W,H);}catch{canvas.hidden=true;fallback.hidden=false;return;}
 if(!g.lyricWorker&&!g.lyricWorkerFailed&&typeof Worker==='function'){
  try{
   const code=extractLyricGlyphs.toString()+'\nself.onmessage=({data:m})=>{const bytes=new Uint8ClampedArray(m.bytes);const lines=extractLyricGlyphs(bytes,m.W,m.H,m.id);self.postMessage({bytes:bytes.buffer,lines,t:m.t,W:m.W,H:m.H,instrument:m.instrument},[bytes.buffer]);};';
   const url=URL.createObjectURL(new Blob([code],{type:'text/javascript'}));g.lyricWorker=new Worker(url);g.lyricWorkerUrl=url;
   g.lyricWorker.onmessage=({data:m})=>{if(g.lyricWorkerUrl){URL.revokeObjectURL(g.lyricWorkerUrl);g.lyricWorkerUrl=null;}g.lyricBusy=false;if(session!==g)return;paintLyricRail(g,m.t,m.instrument,new ImageData(new Uint8ClampedArray(m.bytes),m.W,m.H),m.lines);};
   g.lyricWorker.onerror=()=>{if(g.lyricWorkerUrl){URL.revokeObjectURL(g.lyricWorkerUrl);g.lyricWorkerUrl=null;}g.lyricWorker?.terminate();g.lyricWorker=null;g.lyricBusy=false;g.lyricWorkerFailed=true;};
  }catch{g.lyricWorkerFailed=true;}
 }
 if(g.lyricWorker){g.lyricBusy=true;g.lyricWorker.postMessage({bytes:frame.data.buffer,W,H,id:g.song.id,t,instrument:!!instrument},[frame.data.buffer]);}
 else {const lines=extractLyricGlyphs(frame.data,W,H,g.song.id);paintLyricRail(g,t,instrument,frame,lines);}
}
function paintLyricRail(g,t,instrument,frame,lines){
 if(session!==g)return;const canvas=$('lyricCanvas'),fallback=$('lyricFallback');
 if(!lines.length){
  if(!instrument&&!canvas.hidden&&g.lastReadableLyric!=null&&t-g.lastReadableLyric<.35)return;
  canvas.hidden=true;fallback.hidden=false;return;
 }
 g.lastReadableLyric=t;
 g.lyricScratchCtx.putImageData(frame,0,0);
 const bounds=canvas.parentElement.getBoundingClientRect(),dpr=Math.min(1.25,window.devicePixelRatio||1);
 const cw=Math.max(1,Math.floor((bounds.width-24)*dpr)),ch=Math.max(1,Math.floor((bounds.height-4)*dpr));
 if(canvas.width!==cw||canvas.height!==ch){canvas.width=cw;canvas.height=ch;}
 const out=canvas.getContext('2d');
 out.clearRect(0,0,cw,ch);out.imageSmoothingEnabled=true;out.imageSmoothingQuality='medium';
 const slot=ch/lines.length,maxHeight=Math.min(64*dpr,slot-2*dpr);
 lines.forEach((l,i)=>{
   const sw=l.right-l.left+3,sh=l.b-l.a+2,scale=Math.min(maxHeight/sh,(cw-16*dpr)/sw);
   const dw=sw*scale,dh=sh*scale;
   // Thin strokes at downscaled resolutions need a subtle same-color outline, not blur.
   const dx=(cw-dw)/2,dy=i*slot+(slot-dh)/2;
   out.drawImage(g.lyricScratch,l.left-1,l.a-1,sw,sh,dx,dy,dw,dh);
   if(scale<.95){out.globalAlpha=.70;out.drawImage(g.lyricScratch,l.left-1,l.a-1,sw,sh,dx+.55*dpr,dy,dw,dh);out.globalAlpha=1;}

 });
 canvas.hidden=false;fallback.hidden=true;
}

function loop(){const g=session;if(!g)return;const frameNow=performance.now();if(g.lastFrameWall!=null&&frameNow-g.lastFrameWall>250)g.hadFrameStall=true;g.lastFrameWall=frameNow;const clock=audio.ctx.currentTime-g.start;const media=audio.songMedia;const t=media?(clock<0?clock:media.currentTime):clock;
 if((!media||clock<0||(!media.paused&&media.readyState>=2))&&t-g.lastSample>=.050){g.lastSample=t;sample(g,t);}
 if(g.leakDetected){stopSession();inputPage();$('micStatus').textContent='Music or voice picked up in quiet intro. Use headphones, reconnect the microphone, and stay quiet until the lyrics start.';return;}
 if(g.inputLostAt!==null&&performance.now()-g.inputLostAt>1200){stopSession();inputPage();$('micStatus').textContent='Input or playback reference disconnected. Reconnect before playing.';return;}
  if(g.inputLostAt===null&&!judge(g,t))return;
 const n=activeNote(g.song,t);
 if(t>=0&&(!n||isRestAt(g.song,t)||!activeWindow(g.song,t))&&g.song.source!=='free'){
  g.feedback='idle';$('questWorld').dataset.pitch='idle';$('pitchPanel').dataset.state='idle';$('pitchStatus').textContent='REST';
 }
 let instrument=g.song.instrumentals.find(r=>t>=r.start&&t<r.end)||protectedRests(g.song).find(r=>t>=r.start&&t<r.end);
 if(instrument&&!instrument.label)instrument={...instrument,label:instrument.start===0?'Intro':instrument.end>=g.song.duration?'Outro':'Instrumental break'};
 if(g.song.source==='free'&&g.song.timedLyrics?.length&&t>=0&&!lyricAt(g.song.timedLyrics,t)){
  const next=g.song.timedLyrics.find(l=>l.start>t),previous=g.song.timedLyrics.filter(l=>l.end<=t).at(-1);
  const gapStart=previous?.end??0,gapEnd=next?.start??g.song.duration;
  if(gapEnd-gapStart>.55)instrument={start:gapStart,end:gapEnd,label:next?previous?'Instrumental break':'Intro':'Outro'};
 }
 const banner=$('banner');banner.hidden=!(t<0||(instrument&&instrument.end-instrument.start>=1.25));
 if(t<0){$('bannerSmall').textContent='GET READY';$('bannerBig').textContent=Math.max(1,Math.ceil(-t));$('bannerText').textContent='';}
 else if(instrument){const outro=instrument.label==='Outro';const left=instrument.end-t;$('bannerSmall').textContent=instrument.label.toUpperCase();$('bannerBig').textContent=outro?'FINISHING!':left<=3?Math.max(1,Math.ceil(left)):'♫';$('bannerText').textContent=outro?'':instrument.label==='Intro'&&g.mode==='mic'&&left>3?'MIC CHECK · STAY QUIET':left<=3?'Ready?':'';}
 const chartLine=g.song.lines.find(l=>t>=l.start&&t<l.end),cue=lyricAt(g.song.timedLyrics,t);
 const useWords=chartLine&&chartLine.ids.some(id=>g.song.notes[id].word);
 const lyricKey=useWords?'note-'+(n?.id??chartLine.start):cue?'cue-'+cue.start:chartLine?'line-'+chartLine.start:t<0?'ready':instrument?'rest-'+instrument.start:'none';
 if(g.lastLyric!==lyricKey){
   g.lastLyric=lyricKey;
   const container=$('lyricLine');container.replaceChildren();
   const add=(value,cls)=>{const span=document.createElement('span');span.textContent=value;span.className=cls;container.append(span);};
   if(useWords){
     for(const id of chartLine.ids){const item=g.song.notes[id];if(item.word)add(item.word,item.start<=t&&t<item.end?'current':item.end<=t?'past':'');}
   }else if(cue){add(cue.text,'current');}
   else if(chartLine?.lyric){add(chartLine.lyric,'current');}
   else add(t<0?'Ready?':instrument?(instrument.end-instrument.start<1.25?'♪ Breathe ♪':'♫ Instrumental ♫'):g.song.timedLyrics?.length?'♫':g.song.source==='free'?'Lyrics not loaded':'♫','');
   const next=cue?g.song.timedLyrics.find(l=>l.start>cue.start):chartLine?g.song.lines.find(l=>l.start>chartLine.start):g.song.timedLyrics?.find(l=>l.start>t);
   $('nextLine').textContent=next?.text||next?.lyric||'';
 }
 const scoreText=g.song.source==='free'?'—':performanceScore(g.performance).score+'%';if(g.lastScoreText!==scoreText){g.lastScoreText=scoreText;$('gameScore').textContent=scoreText;}
 const elapsed=Math.max(0,Math.floor(t));if(g.lastElapsed!==elapsed){g.lastElapsed=elapsed;$('gameTime').textContent=`${Math.floor(elapsed/60)}:${String(elapsed%60).padStart(2,'0')}`;}if(g.lastProgress==null||frameNow-g.lastProgress>=100){g.lastProgress=frameNow;$('progress').style.width=`${Math.max(0,Math.min(100,t/g.song.duration*100))}%`;}
 drawLyricRail(g,t,instrument);if(g.lastTrackPaint==null||performance.now()-g.lastTrackPaint>=83){g.lastTrackPaint=performance.now();drawPitchTrack(g,t);}g.renderDelay=g.mode==='demo'?0:settings.latency/1000*keyRatio(g.song.keyOffset)+.02;const dtVisual=g.worldWall==null?0:Math.min(.05,Math.max(0,(frameNow-g.worldWall)/1000));g.worldWall=frameNow;g.worldTime=(g.worldTime||0)+((t>=0&&(!media||!media.paused&&media.readyState>=2))?dtVisual:0);drawStage(g.ctx,Math.max(0,t),g);if(media?.ended||t>=g.song.duration-.015){finish(true);return;}raf=requestAnimationFrame(loop);
}
function finish(completed){const g=session;if(!g)return;result={map:g.map,...performanceScore(g.performance),completed,lives:g.lives,dodges:g.dodges,misses:g.misses,mode:g.mode,song:g.song,character:g.character,diagnostics:g.diagnostics,gateDiagnostics:g.gateDiagnostics,latency:settings.latency,octave:settings.octave};if(g.mode==='esp')esp.send('END');stopSession();
 if(result.song.source!=='free'&&!result.song.provisional&&result.mode!=='demo'&&result.score>(high[result.song.id]||0)){high[result.song.id]=result.score;store('cq-high',high);}
 if(result.mode!=='demo'&&result.song.source!=='free'&&result.seconds>=.2){
  const entry={id:Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,8),name:playerName(load('cq-player-name','PLAYER')),song:result.song.id,title:result.song.title,character:result.character.name,map:result.map?.name||'Paskong Pinoy',score:result.score,accuracy:result.accuracy,coverage:result.participation,certainty:result.certainty,lives:result.lives,completed:result.completed,provisional:!!result.song.provisional,date:Date.now()};
  result.entryId=entry.id;leaderboard=saveEntry(leaderboard,entry);store('cq-leaderboard-v1',leaderboard);
 }
 results();}
function results(){const r=result,s=r.score;if(r.song.source==='free'){page('result',`<section class="panel result"><h2>FREE SING COMPLETE</h2><div class="trophy">♫</div><p>${r.song.title}</p><p>No pitch score — reference chart not loaded.</p><button class="primary" data-action="retry">PLAY AGAIN</button><button class="secondary" data-action="songs">CHANGE SONG</button></section>`);return;}const message=s>=95?'You are a Christmas superstar!':s>=85?'You’re a great singer!':s>=75?'Wonderful performance!':s>=60?'Keep practicing, you’re getting better!':'Don’t give up! Try again next time!';
 const title=s>=95?'SENSATIONAL!':s>=85?'AMAZING!':s>=75?'GREAT JOB!':s>=60?'KEEP SINGING!':'TRY AGAIN!';
 const count=[40,60,75,85,95].filter(v=>s>=v).length;page('result',`<section class="panel result"><small>${r.completed?'QUEST COMPLETE':'QUEST ENDED'} · ${r.mode==='demo'?'DEMO / NOT SAVED':r.song.provisional?'PRACTICE CHART · LOCAL SCORE':'KARAOKE PERFORMANCE'}</small><div class="trophy">${s>=75?'🏆':'🎄'}</div><h2>${title}</h2><div class="stars">${'★'.repeat(count)}${'☆'.repeat(5-count)}</div><div class="score arcade-score">${s}<span>%</span></div><p>${message}</p><p>${r.character.name} · ${r.map?.name||'Paskong Pinoy'} · ${r.song.title} · ${r.song.difficulty}</p><div class="result-stats"><div><b>${r.lives}/5</b>Lives left</div><div><b>${r.dodges}</b>Obstacles dodged</div><div><b>${r.misses}</b>Obstacles hit</div></div><p class="status">Pitch accuracy ${r.accuracy}% · Voice coverage ${r.participation}% · Reading certainty ${r.certainty}%${r.completed?'':' · Partial performance'}</p>${r.entryId?`<div class="score-saved"><label for="playerName">PLAYER NAME</label><div class="row"><input id="playerName" maxlength="18" value="${esc(leaderboard.find(e=>e.id===r.entryId)?.name||'PLAYER')}" autocomplete="off"><button class="primary" data-action="save-name">SAVE NAME</button><button class="secondary" data-action="name-entry">ARCADE INPUT</button></div><p id="saveStatus">Score saved locally. Edit your name above.</p></div>`:''}<div class="row"><button class="primary" data-action="retry">PLAY AGAIN</button><button class="secondary" data-action="leaderboard">LEADERBOARD</button><button class="secondary" data-action="songs">CHANGE SONG</button><button class="secondary" data-action="home">MAIN MENU</button></div><button class="secondary" data-action="pitch-report">SAVE PITCH REPORT</button></section>`);
 if(r.announced)return;r.announced=true;audio.fanfare(s>=75);if(s>=75){for(let i=0;i<45;i++){const el=document.createElement('i');el.className='confetti';el.style.left=`${Math.random()*100}vw`;el.style.background=['#f4d47d','#e95e70','#8ce0b5','#f5f8ff'][i%4];el.style.animationDelay=`${Math.random()*.9}s`;document.body.append(el);setTimeout(()=>el.remove(),3900);}}}

function savePlayer(value){
 const name=playerName(value);store('cq-player-name',name);
 const entry=leaderboard.find(e=>e.id===result?.entryId);
 if(entry){leaderboard=saveEntry(leaderboard,{...entry,name});store('cq-leaderboard-v1',leaderboard);}
 if($('saveStatus'))$('saveStatus').textContent='Saved as '+name+'!';
}
function openName(){if(!result?.entryId)return;nameDraft='';nameChar=0;renderName();}
function renderName(){
 page('name',`<section class="panel arcade-board name-panel"><small>HIGH SCORE ENTRY</small><h2>ENTER YOUR NAME</h2><div class="name-preview">${esc(nameDraft||'___')}</div><div class="name-wheel"><button class="secondary" data-action="name-prev">▲</button><strong>${esc(nameChoices[nameChar])}</strong><button class="secondary" data-action="name-next">▼</button></div><button class="primary" data-action="name-confirm">${nameChoices[nameChar]==='DONE'?'SAVE NAME':'SELECT ↵'}</button><button class="secondary" data-action="name-done">FINISH</button><p>↑ ↓ CHOOSE LETTER · ENTER SELECT</p></section>`);
}
function chooseNameChar(){
 const c=nameChoices[nameChar];if(c==='DONE'){savePlayer(nameDraft);results();return;}
 if(c==='⌫')nameDraft=nameDraft.slice(0,-1);else if(nameDraft.length<18)nameDraft+=c;
 renderName();
}
function showLeaderboard(){
 stopSession();menuAudio();
 const rows=rankEntries(leaderboard.filter(e=>boardSong==='all'||e.song===boardSong));
 const ranked=rows.filter(e=>e.completed&&e.certainty>=60),other=rows.filter(e=>!e.completed||e.certainty<60);
 const line=(e,i)=>`<tr><td>${String(i+1).padStart(2,'0')}</td><td><b>${esc(e.name)}</b><small>${esc(e.title)}${e.map?` · ${esc(e.map)}`:''}</small></td><td class="board-pct">${e.score}%</td><td>${e.lives}♥</td></tr>`;
 page('leaderboard',`<section class="panel arcade-board"><small>CAROL QUEST · HALL OF FAME</small><h2>LEADERBOARD</h2><div class="board-filter"><button class="secondary" data-action="board-prev">▲</button><strong>${esc(boardSong==='all'?'ALL SONGS':songCatalog.find(e=>e.id===boardSong)?.title||boardSong)}</strong><button class="secondary" data-action="board-next">▼</button></div><p class="board-note">Completed songs · highest percentage first</p><div class="board-scroll"><table><thead><tr><th>RANK</th><th>PLAYER / SONG</th><th>SCORE</th><th>LIVES</th></tr></thead><tbody>${ranked.length?ranked.slice(0,50).map(line).join(''):'<tr><td colspan="4">No completed scores yet. Start your quest!</td></tr>'}</tbody></table>${other.length?`<h3>RECENT UNRANKED RUNS</h3><p class="board-note">Ended early or unclear microphone input</p><table><tbody>${other.slice(0,20).map(line).join('')}</tbody></table>`:''}</div><p class="board-note">Local scores · provisional melody charts · no internet required</p><button class="primary" data-action="home">MAIN MENU ↵</button><p>↑ ↓ CHANGE SONG · ENTER BACK</p></section>`);
}
document.addEventListener('keydown',e=>{if(screen==='result'&&e.target.id==='playerName'&&e.key==='Enter'){e.preventDefault();savePlayer(e.target.value);}});

function importTiming(){
 const picker=document.createElement('input');picker.type='file';picker.accept='.json,.lrc,.srt';picker.multiple=true;
 picker.onchange=async()=>{
 const status=$('timingStatus');let count=0;
 try{
  for(const f of picker.files){
   const match=f.name.toLowerCase().match(/^([a-z0-9-]+?)(-lyrics)?\.(json|lrc|srt)$/);
   if(!match||!bundledTracks[match[1]])throw Error('Use the song ID in the filename, e.g. silent.lrc or silent.json.');
   const id=match[1],text=await f.text();
   if(match[3]==='json'&&!match[2]){
    const c=JSON.parse(text);
    if(c.lines){
     makeImportedSong(songCatalog.find(s=>s.id===id),c,{duration:bundledTracks[id]+.05});
     if(!confirm('Use this reviewed pitch chart for '+id+'?'))continue;
     store('cq-chart-'+id,c);count++;continue;
    }
   }
   const lyrics=parseTimedLyrics(text,bundledTracks[id]+.05);
   if(!lyrics.length)throw Error('No valid timestamps in '+f.name);
   store('cq-lyrics-'+id,lyrics);count++;
  }
  status.textContent=count+' file(s) imported. Reselect your song to apply.';
 }catch(err){status.textContent=err.message;}
 };
 picker.click();
}

function openSettings(){if(screen==='game')return;for(const key of ['master','music','effects','voice']){$(key).value=settings[key];$(key+'Out').textContent=`${settings[key]}%`;}for(const key of ['guide','octave'])$(key).checked=settings[key];$('latency').value=settings.latency;$('keyOffset').value=settings.keyOffset;$('keyOffsetOut').textContent=(settings.keyOffset>0?'+':'')+settings.keyOffset;$('betaChallenge').checked=settings.betaChallenge;$('settings').showModal();}
for(const key of ['master','music','effects','voice','guide','octave','latency'])$(key).addEventListener('input',()=>{settings[key]=['guide','octave'].includes(key)?$(key).checked:Math.max(0,Math.min(key==='latency'?300:100,Number($(key).value)||0));if($(key+'Out'))$(key+'Out').textContent=`${settings[key]}%`;store('cq-settings',settings);audio.apply();if(previewAudio)previewAudio.volume=settings.master*settings.music/10000;});
function changeKey(value){settings.keyOffset=Math.max(-5,Math.min(5,Math.round(Number(value)||0)));store('cq-settings',settings);
 if($('keyValue'))$('keyValue').textContent=(settings.keyOffset>0?'+':'')+settings.keyOffset;
 $('keyOffset').value=settings.keyOffset;$('keyOffsetOut').textContent=(settings.keyOffset>0?'+':'')+settings.keyOffset;}
$('keyOffset').addEventListener('input',()=>changeKey($('keyOffset').value));
$('betaChallenge').addEventListener('change',()=>{settings.betaChallenge=$('betaChallenge').checked;store('cq-settings',settings);});
document.addEventListener('click',async e=>{
 const button=e.target.closest('[data-action]');if(!button)return;const action=button.dataset.action,id=button.dataset.id;
 // requestPort must stay within a user gesture, so connect is invoked before awaiting sound.
 if(action==='connect'){connectInput();audio.click();return;}
 if(action==='import-track'){importTrack();audio.click();return;}if(action==='import-timing'){importTiming();audio.click();return;}
 if(action==='connect-buttons'){try{if(!esp.port)await esp.connect();$('espStatus').textContent='ESP32 USB connected. UP / DOWN / OK are active.';}catch(err){$('espStatus').textContent=err.message;}return;}
 try{await audio.unlock();}catch{}audio.click();
 if(screen==='game'&&action==='home'){if(!confirm('End the current quest?'))return;home();return;}
 if(screen==='game'&&action==='settings')return;
 if(screen==='result'&&result?.entryId&&$('playerName')&&['home','leaderboard','songs','retry'].includes(action))savePlayer($('playerName').value);
 switch(action){
 case 'leaderboard':boardSong='all';showLeaderboard();break;
 case 'board-prev':navigation('UP');break;case 'board-next':navigation('DOWN');break;
 case 'save-name':savePlayer($('playerName')?.value);break;
 case 'name-entry':openName();break;
 case 'name-prev':navigation('UP');break;case 'name-next':navigation('DOWN');break;
 case 'name-confirm':chooseNameChar();break;
 case 'name-done':savePlayer(nameDraft);results();break;
 case 'home':home();break;case 'characters':chooseCharacters();break;case 'maps':chooseMaps();break;case 'songs':chooseSongs();break;case 'how':how();break;
 case 'wheel-prev':navigation('UP');break;case 'wheel-next':navigation('DOWN');break;
 
 case 'pick-map':selectedMap=questMaps.find(m=>m.id===id)||questMaps[0];chooseMaps();break;
 case 'pick-character':character=characters.find(c=>c.id===id);chooseCharacters();break;
 case 'pick-song':song=songCatalog.find(s=>s.id===id);importMessage='';chooseSongs();break;
 case 'key-down':changeKey(settings.keyOffset-1);break;case 'key-up':changeKey(settings.keyOffset+1);break;case 'practice-tone':audio.stopMenu();audio.tone(69,audio.ctx.currentTime+.03,1.2,.18,'sine','music',audio.songNodes);break;
 
 
 case 'import-track':importTrack();break;case 'input':selectSongConfirm();break;
 case 'pick-mode':if(inputBusy)break;mode=id;badge();inputPage();break;
 case 'start':await begin();break;case 'retry':window.speechSynthesis?.cancel();inputPage();break;
 case 'quit':if(confirm('End quest and see your score?'))finish(false);break;
 case 'settings':openSettings();break;
 case 'fullscreen':try{if(!document.fullscreenElement)await document.documentElement.requestFullscreen();else await document.exitFullscreen();}catch{}break;
 case 'pitch-report':{if(!result)break;const report={version:'3.7',song:result.song.id,provisional:result.song.provisional,mode:result.mode,latency:result.latency,octave:result.octave,keyOffset:result.song.keyOffset,score:result.score,accuracy:result.accuracy,participation:result.participation,certainty:result.certainty,activity:result.song.activity,samples:result.diagnostics,gates:result.gateDiagnostics};const url=URL.createObjectURL(new Blob([JSON.stringify(report,null,2)],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download='carol-quest-'+result.song.id+'-pitch-report.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),2000);break;}
 case 'reset-scores':if(confirm('Delete all saved high scores?')){Object.keys(high).forEach(k=>delete high[k]);store('cq-high',high);leaderboard=[];store('cq-leaderboard-v1',leaderboard);if(screen==='songs')chooseSongs();}break;
 }
});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&session){if(session.mode==='esp')esp.send('END');stopSession();home();}});
window.addEventListener('pagehide',()=>{mic.stop();esp.close();});
document.addEventListener('cq-playback-error',()=>{if(screen==='game'){stopSession();chooseSongs();$('trackMessage').textContent='Audio could not start. Confirm the song again.';}});
for(let i=0;i<42;i++){const f=document.createElement('i');f.className='flake';const size=2+Math.random()*4;f.style.cssText=`left:${Math.random()*100}%;width:${size}px;height:${size}px;animation-duration:${6+Math.random()*9}s;animation-delay:-${Math.random()*15}s`; $('snow').append(f);}
badge();home();
// Browser autoplay rules require the first genuine user interaction. No extra sound button.
function startSound(){audio.unlock().then(()=>{if(!['game','result','songs','input'].includes(screen))audio.menu();}).catch(()=>{});}
window.addEventListener('pointerdown',startSound,{once:true,capture:true});
window.addEventListener('keydown',startSound,{once:true,capture:true});

