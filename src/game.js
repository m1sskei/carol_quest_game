// CQ_FORGIVING_SCORING
import {extractLyricGlyphs} from './lyrics.js';
import {songs,songCatalog,makeImportedSong,activeNote,centsError,scoreNotes,noteName,bundledTracks,parseTimedLyrics,normalizeLyrics,lyricAt,transposeSong,keyRatio} from './songs.js';
import {bundledCharts} from './charts.js';
import {scheduleArcade,activeWindow,collisionAllowed,canTakeHeart,resolveVisibleGate,exhibitGateDecision,festiveStars,isRestAt,overlapsRest,protectedRests,instrumentalCueAt,playerName,rankEntries,saveEntry} from './arcade.js';
import {highlightWindows,highlightEvents} from './highlight.js';
import {BrowserMic,EspInput,pitchMatch,gateOutcome,recordGate,newGateEvidence,performanceScore,carolResultScore,pitchGrade,gateGrade,CAROL_SCORING,carolFeedback,questGuidance,stableQuestGuidance} from './pitch.js';
import {AudioEngine} from './audio.js';
import {characters,characterSVG,landscapeSVG,loadSprite,drawStage,drawExhibitWorldEvent,drawEndingScene} from './art.js';
import {questMaps,mapPreview} from './maps.js';
import {CQ_ACHIEVEMENTS,cqProgress,cqRecordProgress,cqFeverStep} from './progression.js';
import {exhibitToday,exhibitPowerStep,exhibitCompletionScore,exhibitRank,exhibitBeat,exhibitShowState,finalePresentation,cinematicMilestone,cinematicAward,festiveAtmosphere,victoryStyle,CQ_WORLD_EVENTS} from './exhibit.js';
const $=id=>document.getElementById(id), app=$('app');
const defaults={master:100,music:65,karaoke:100,effects:75,voice:90,guide:false,octave:true,latency:110,keyOffset:0,betaChallenge:true};
function load(key,fallback){try{return JSON.parse(localStorage.getItem(key))??fallback;}catch{return fallback;}}
function store(key,value){try{localStorage.setItem(key,JSON.stringify(value));}catch{}}
let progress=cqProgress(load('cq-progress-v1',{}));
let leaderboard=load('cq-leaderboard-v3',[]);if(!Array.isArray(leaderboard))leaderboard=[];
let menuIndex=0, boardSong='all', nameChar=0, nameDraft='';
const nameChoices='ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789 -'.split('').concat(['⌫','DONE']);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const settings={...defaults,...load('cq-settings',{}),guide:false}, high=load('cq-high-v3',{}), audio=new AudioEngine(settings), mic=new BrowserMic(), esp=new EspInput();
let selectedMap=questMaps[0];
let character=characters.find(c=>c.id==='tala')||characters[0], song=songCatalog[0], mode='mic', screen='home', session=null, raf=0, micTimer=0, micReady=false, micDevice='', inputBusy=false, result=null;
const modes={mic:'Built-in mic',esp:'ESP32 mic',demo:'Demo mode'};
function badge(){const el=$('sourceBadge');if(el)el.textContent=modes[mode];}
let exhibitIdleTimer=0,exhibitDemoFrame=0,tutorialStep=0;
function armExhibitIdle(){
 clearTimeout(exhibitIdleTimer);
 if(screen==='home'||screen==='result')exhibitIdleTimer=setTimeout(()=>{
  if($('settings').open||document.hidden){armExhibitIdle();return;}
  if(screen==='home')showAttract();
  else if(screen==='result'){if(result?.entryId&&$('playerName'))savePlayer($('playerName').value);home();}
 },screen==='home'?30000:60000);
}
for(const event of ['pointerdown','keydown','input'])document.addEventListener(event,armExhibitIdle,{passive:true});
function showAttract(){
 if(screen!=='home')return;
 page('attract',`<section class="cq-attract panel"><small>CAROL QUEST · EXHIBIT DEMONSTRATION</small><h1>Christmas comes alive with your voice</h1><canvas id="attractCanvas" aria-label="Animated gameplay demonstration"></canvas><p id="attractCaption">Sing · Jump · Celebrate</p><button class="primary" data-action="characters">Start quest</button><button class="secondary" data-action="home">Main menu</button></section>`);
 const ctx=$('attractCanvas').getContext('2d'),started=performance.now();
 const demo={map:questMaps[0],character:characters[0],sprite:loadSprite(characters[0].id),feedback:'good',visual:{},gateIndex:0,renderedGates:new Set(),song:{id:'exhibit-preview',duration:1e9,gates:[],instrumentals:[],notes:[]}};
 let last=-Infinity,cycle=-1;
 function frame(now){
  if(screen!=='attract')return;
  if(now-last>=33){
   last=now;const t=(now-started)/1000, k=Math.floor(t/6);
   if(k!==cycle){cycle=k;demo.map=questMaps[k%questMaps.length];demo.character=characters[k%characters.length];demo.sprite=loadSprite(demo.character.id);$('attractCaption').textContent=demo.map.name+' · '+demo.character.name+' · DEMO ONLY';}
   const contact=Math.floor(t/3)*3+2,gate={id:Math.floor(t/3),start:contact-1.5,end:contact,collision:contact,appear:contact-1.6,clear:contact+.5,windowStart:0,windowEnd:1e9};
   demo.song.gates=[gate];demo.gateIndex=t>=contact-.48?1:0;
   demo.visual=demo.gateIndex?{kind:'success',award:'GREAT +75',at:now/1000,launchedAt:contact-.48,atSong:contact,rate:1,gate}:{};
   demo.feverActive=k%3===2;demo.streak=6;demo.beatPulse=Math.max(0,1-(t%1)/.24);drawStage(ctx,t,demo);
  }exhibitDemoFrame=requestAnimationFrame(frame);
 }exhibitDemoFrame=requestAnimationFrame(frame);
}
let endingFrame=0;
function page(name,html){
 cancelAnimationFrame(endingFrame);endingFrame=0;
 clearTimeout(exhibitIdleTimer);cancelAnimationFrame(exhibitDemoFrame);
 cancelAnimationFrame(mapPreviewFrame);
 const previousScreen=screen;
 const deck=name===screen&&['characters','songs','maps'].includes(name);
 const old=new Map(deck?[...app.querySelectorAll('.wheel-slot')].map(el=>[el.dataset.id,el.getBoundingClientRect()]):[]);
 clearInterval(micTimer);micTimer=0;screen=name;document.body.dataset.screen=name;app.innerHTML=html;armExhibitIdle();
 if(previousScreen!==name&&!window.matchMedia('(prefers-reduced-motion: reduce)').matches){
  app.animate([{opacity:.72},{opacity:1}],{duration:220,easing:'ease-out'});
  if(name!=='game'){const sweep=document.createElement('div');sweep.className='cq-light-sweep';app.append(sweep);sweep.addEventListener('animationend',()=>sweep.remove(),{once:true});setTimeout(()=>sweep.remove(),650);}
 }
 if(deck&&!window.matchMedia('(prefers-reduced-motion: reduce)').matches){
  for(const el of app.querySelectorAll('.wheel-slot')){
   const before=old.get(el.dataset.id),after=el.getBoundingClientRect();
   if(!after.width||!after.height)continue;
   const dx=before?before.left-after.left:el.classList.contains('previous')?-after.width*.75:after.width*.75;
   const dy=before?before.top-after.top:0;
   el.animate([{translate:`${dx}px ${dy}px`,scale:before?`${before.width/after.width} ${before.height/after.height}`:'0.85',opacity:before?1:0},{translate:'0px 0px',scale:'1 1',opacity:1}],{duration:260,easing:'cubic-bezier(.22,.7,.22,1)'});
  }
 }
}
function steps(n){return `<div class="steps">${['Character','Map','Song','Microphone','Sing!'].map((s,i)=>i===n?`<b>${i+1}. ${s}</b>`:`<span>${i+1}. ${s}</span>`).join(' <span>›</span> ')}</div>`;}
function stopInputs(){mic.stop();micReady=false;}
let previewAudio=null,previewTimer=0,previewGeneration=0;
function stopPreview(){previewGeneration++;clearTimeout(previewTimer);if(previewAudio){previewAudio.pause();previewAudio.removeAttribute('src');previewAudio.load();previewAudio=null;}}
function stopSession(){if(session?.lyricWorkerUrl)URL.revokeObjectURL(session.lyricWorkerUrl);session?.lyricWorker?.terminate();stopPreview();cancelAnimationFrame(raf);raf=0;session=null;audio.stopSong();stopInputs();}
function menuAudio(){audio.stopSong();audio.menu();}
function schedulePreview(entry){
 stopPreview();audio.stopSong();audio.stopMenu();
 const status=$('previewStatus');
 if(status){status.classList.remove('is-playing');status.innerHTML='<i></i> Preview';}
 if(entry.source==='imported'&&entry.audioBuffer){
  const token=previewGeneration;
  audio.unlock().then(()=>{
   if(token!==previewGeneration||screen!=='songs'||song!==entry)return;
   audio.song(entry,audio.ctx.currentTime+.03,true);
   if(status){status.classList.add('is-playing');status.innerHTML='<i></i> Preview playing';}
  }).catch(()=>{if(status)status.textContent='Preview unavailable';});
  return;
 }
 if(!entry.recording){audio.menu();if(status)status.textContent='No preview';return;}
 const token=previewGeneration,el=new Audio('./public/songs/'+entry.id+'.mp3');
 previewAudio=el;el.preload='auto';el.volume=settings.master*settings.music/10000;
 let triedVideoFallback=false;
 const failed=()=>{
  if(token!==previewGeneration||previewAudio!==el||screen!=='songs')return;
  if(!triedVideoFallback){
   triedVideoFallback=true;el.pause();el.removeAttribute('src');el.load();
   const video=new Audio('./public/songs/'+entry.id+'.mp4');
   previewAudio=video;video.preload='auto';video.volume=settings.master*settings.music/10000;
   video.addEventListener('error',()=>{
    if(token!==previewGeneration||previewAudio!==video||screen!=='songs')return;
    previewAudio=null;video.pause();
    if(status){status.classList.remove('is-playing');status.innerHTML='<i></i> Preview unavailable';}
    audio.menu();
   },{once:true});
   video.play().then(()=>{
    if(token!==previewGeneration||previewAudio!==video||screen!=='songs'){video.pause();return;}
    if(status){status.classList.add('is-playing');status.innerHTML='<i></i> Preview playing';}
    video.addEventListener('ended',()=>{if(previewAudio===video){previewAudio=null;if(status){status.classList.remove('is-playing');status.innerHTML='<i></i> Preview';}audio.menu();}},{once:true});
   }).catch(()=>{
    if(token!==previewGeneration||previewAudio!==video)return;
    previewAudio=null;video.pause();
    if(status){status.classList.remove('is-playing');status.innerHTML='<i></i> Preview unavailable';}
    audio.menu();
   });
   return;
  }
  previewAudio=null;el.pause();
  if(status){status.classList.remove('is-playing');status.innerHTML='<i></i> Preview unavailable';}
  audio.menu();
 };
 el.addEventListener('error',failed,{once:true});
 const attempt=el.play();
 if(attempt?.then)attempt.then(()=>{
  if(token!==previewGeneration||previewAudio!==el||screen!=='songs'){el.pause();return;}
  if(status){status.classList.add('is-playing');status.innerHTML='<i></i> Preview playing';}
  const finish=()=>{
   if(token!==previewGeneration||previewAudio!==el||screen!=='songs')return;
   el.pause();previewAudio=null;
   if(status){status.classList.remove('is-playing');status.innerHTML='<i></i> Preview';}
   audio.menu();
  };
  el.addEventListener('ended',finish,{once:true});previewTimer=setTimeout(finish,12000);
 }).catch(failed);
}
function home(){result=null;mode='mic';badge();changeKey(0);selectedMap=questMaps[0];character=characters.find(c=>c.id==='tala')||characters[0];song=songCatalog[0];stopSession();window.speechSynthesis?.cancel();menuAudio();page('home',`<section class="hero cq-home">${landscapeSVG()}<div class="cq-home-top"><span>★ CAROL QUEST</span><span>CHRISTMAS ARCADE</span></div><div class="hero-content"><div class="cq-home-emblem" aria-hidden="true">★</div><div class="title-kicker">A PASKONG PINOY ADVENTURE</div><h1 class="cq-light-title" aria-label="Carol Quest">${['CAROL','QUEST'].map((word,w)=>`<span class="cq-light-word">${[...word].map((letter,i)=>`<i aria-hidden="true" style="--bulb:${i+w*5}">${letter}</i>`).join('')}</span>`).join(' ')}</h1><div class="title-sub">Awit. Iwas. Panalo.</div><div class="hero-roster">${['miguel','stella','ligaya'].map(c=>characterSVG(c)).join('')}</div><button class="primary large home-choice" data-action="characters"><span class="cq-start-label">Start quest</span><span class="cq-start-arrow" aria-hidden="true">→</span></button><div class="row cq-home-links"><button class="secondary home-choice" data-action="leaderboard">Leaderboard</button><button class="secondary home-choice" data-action="how">How to play</button><button class="secondary home-choice" data-action="settings">Settings</button><button class="secondary home-choice" data-action="achievements">Achievements</button></div><div class="press-start">↑ ↓ Move · Enter Select · Demo after 30s</div></div><div class="cq-home-bottom">SING THE CAROLS <span>★</span> CLEAR THE QUEST</div></section>`);menuIndex=0;markHome();}
function markHome(){document.querySelectorAll('.home-choice').forEach((b,i)=>b.classList.toggle('arcade-focus',i===menuIndex));}
function duration(s){const n=Math.ceil(s.duration);return `${Math.floor(n/60)}:${String(n%60).padStart(2,'0')}`;}

let songArtSerial=0;
function songLogoSVG(id){
 const uid=`cq-song-${++songArtSerial}`;
 const palettes={
  silent:['#142b4a','#284e70','#f4d88b'],twelve:['#174238','#2d7358','#e7c46d'],
  jingle:['#17394d','#31647a','#f3c86c'],wish:['#153d36','#286b50','#e9c779'],
  joy:['#32244e','#59447d','#f5d57e'],feliz:['#174a3c','#34765a','#f2d17b'],
  'all-i-want':['#4b293c','#81445a','#f5a1a0'],star:['#15394b','#28657a','#f5d16f'],
  sana:['#302746','#58456b','#f1bd78'],pasko:['#17453d','#2e765d','#f1cb72'],
  bahay:['#49313a','#80515a','#f0c77b']
 };
 const motifs={
  silent:`<path d="M91 36A31 31 0 1 0 119 85A26 26 0 0 1 91 36Z" fill="#fff0c5"/><path d="M126 42l4 10 10 4-10 4-4 10-4-10-10-4 10-4Z" fill="#ffe8a4"/><circle cx="55" cy="54" r="3" fill="#fff0c5"/>`,
  twelve:`<g stroke="#ffe8b1" stroke-width="4" stroke-linejoin="round"><rect x="38" y="76" width="39" height="36" rx="4" fill="#d85b55"/><path d="M57 76v36M38 89h39" fill="none"/><rect x="81" y="62" width="42" height="50" rx="4" fill="#e6b95d"/><path d="M102 62v50M81 80h42" fill="none"/><path d="M48 76q-8-20 8-15q9 3 1 15M66 76q8-20-8-15" fill="none"/><path d="M92 62q-8-20 8-15q9 3 1 15M111 62q8-20-8-15" fill="none"/></g>`,
  jingle:`<g fill="#edc66d" stroke="#fff0bd" stroke-width="3"><path d="M45 95q4-12 7-18v-9q0-15 13-15t13 15v9q3 6 7 18q-18 12-40 0Z"/><path d="M88 92q4-12 7-18v-9q0-15 13-15t13 15v9q3 6 7 18q-18 12-40 0Z"/></g><path d="M58 51q7-12 14 0M101 48q7-12 14 0" fill="none" stroke="#fff0bd" stroke-width="4" stroke-linecap="round"/><circle cx="65" cy="101" r="4" fill="#fff0bd"/><circle cx="108" cy="98" r="4" fill="#fff0bd"/>`,
  wish:`<path d="M80 33L57 69h14L48 91h23l-17 23h52L89 91h23L92 69h14Z" fill="#2b9a6b" stroke="#d8f0c9" stroke-width="3" stroke-linejoin="round"/><path d="M80 21l6 13 14 2-10 9 2 14-12-7-12 7 2-14-10-9 14-2Z" fill="#f8d77d" stroke="#fff0bd" stroke-width="2"/><circle cx="68" cy="76" r="4" fill="#e75e58"/><circle cx="92" cy="88" r="4" fill="#eac15d"/><circle cx="74" cy="101" r="4" fill="#e75e58"/>`,
  joy:`<path d="M80 24l13 32 34 4-26 22 8 34-29-18-29 18 8-34-26-22 34-4Z" fill="#f4d171" stroke="#fff1be" stroke-width="4" stroke-linejoin="round"/><circle cx="80" cy="78" r="11" fill="#fff7d8"/><path d="M80 10v12M80 132v12M21 78h13M126 78h13" stroke="#f8e6ae" stroke-width="3" stroke-linecap="round"/>`,
  feliz:`<circle cx="80" cy="80" r="39" fill="none" stroke="#5dbb81" stroke-width="12"/><g fill="#e75f58"><circle cx="48" cy="65" r="5"/><circle cx="111" cy="57" r="5"/><circle cx="117" cy="96" r="5"/><circle cx="64" cy="116" r="5"/></g><path d="M70 118q-20 20-31 2q-2-18 18-14M90 118q20 20 31 2q2-18-18-14" fill="none" stroke="#e6c36e" stroke-width="6" stroke-linecap="round"/><path d="M80 45q-22-24-30-4q-3 15 30 27q33-12 30-27q-8-20-30 4Z" fill="#e4bb65" stroke="#fff0bd" stroke-width="3"/>`,
  'all-i-want':`<path d="M80 116S35 89 35 61q0-23 24-23q14 0 21 15q7-15 21-15q24 0 24 23q0 28-45 55Z" fill="#e96f79" stroke="#ffd5c5" stroke-width="4"/><path d="M80 53q-13-19-24-9M80 53q13-19 24-9" fill="none" stroke="#ffe5bd" stroke-width="5" stroke-linecap="round"/><path d="M80 31v-9M46 44l-7-7M114 44l7-7" stroke="#f7d27d" stroke-width="4" stroke-linecap="round"/>`,
  star:`<path d="M80 24l14 23 27 3-19 20 5 28-27-13-27 13 5-28-19-20 27-3Z" fill="#f2cf72" stroke="#fff0bb" stroke-width="3" stroke-linejoin="round"/><path d="M80 24v-12M80 98v22M39 47L25 38M121 47l14-9M48 83l-18 8M112 83l18 8" stroke="#f6dc91" stroke-width="4" stroke-linecap="round"/><circle cx="80" cy="65" r="10" fill="#fff4ce"/>`,
  sana:`<path d="M80 27q-21 23-8 38q-18 5-15 24q3 23 23 23q27 0 25-25q-1-13-13-24q4 18-8 20q7-25-4-56Z" fill="#f3b85e" stroke="#ffe8b4" stroke-width="3"/><rect x="58" y="98" width="44" height="20" rx="5" fill="#e7d6b1" stroke="#fff0c8" stroke-width="3"/><path d="M53 120h54" stroke="#e9c36f" stroke-width="6" stroke-linecap="round"/>`,
  pasko:`<path d="M80 22l13 22 27 5-19 19 4 28-25-13-25 13 4-28-19-19 27-5Z" fill="#e9c66d" stroke="#fff0bd" stroke-width="3"/><path d="M80 22v101M29 68h102M45 34l70 70M115 34L45 104" stroke="#fff1c2" stroke-width="2.5" opacity=".8"/><circle cx="80" cy="68" r="10" fill="#fff5d6"/>`,
  bahay:`<path d="M38 76L80 40l42 36v42H38Z" fill="#d85d55" stroke="#ffe7b7" stroke-width="4" stroke-linejoin="round"/><path d="M30 78L80 34l50 44" fill="none" stroke="#f2c66f" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/><rect x="70" y="88" width="22" height="30" rx="3" fill="#244b50"/><rect x="48" y="87" width="13" height="13" fill="#ffe7a8"/><rect x="99" y="87" width="13" height="13" fill="#ffe7a8"/><path d="M80 25l4 9 10 2-8 7 2 10-8-5-8 5 2-10-8-7 10-2Z" fill="#fff0b9"/>`
 };
 const [dark,mid,accent]=palettes[id]||palettes.silent;
 return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 160" role="img" aria-label="${esc(id)} Christmas artwork" preserveAspectRatio="xMidYMid meet">
 <defs><linearGradient id="${uid}-bg" x1="0" y1="0" x2="1" y2="1"><stop stop-color="${dark}"/><stop offset="1" stop-color="${mid}"/></linearGradient><radialGradient id="${uid}-glow"><stop stop-color="${accent}" stop-opacity=".48"/><stop offset="1" stop-color="${accent}" stop-opacity="0"/></radialGradient></defs>
 <rect x="3" y="3" width="154" height="154" rx="28" fill="url(#${uid}-bg)" stroke="${accent}" stroke-opacity=".72" stroke-width="2"/>
 <circle cx="80" cy="76" r="62" fill="url(#${uid}-glow)"/>
 <path d="M18 38q62-38 124 0M18 126q62 28 124 0" fill="none" stroke="${accent}" stroke-opacity=".28" stroke-width="2"/>
 <circle cx="28" cy="24" r="2.4" fill="#fff2c7"/><circle cx="132" cy="31" r="2" fill="#fff2c7"/><circle cx="132" cy="130" r="2.4" fill="#fff2c7"/><circle cx="27" cy="127" r="1.8" fill="#fff2c7"/>
 <g>${motifs[id]||motifs.silent}</g>
 <path d="M53 139h54" stroke="${accent}" stroke-opacity=".6" stroke-width="2" stroke-linecap="round"/>
 </svg>`;
}

const mapStillCache=new Map();
function mapStill(id){if(!mapStillCache.has(id))mapStillCache.set(id,'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(id==='pinoy'?landscapeSVG():mapPreview(id)));return mapStillCache.get(id);}
function wheel(items,selected,type){
 const i=items.indexOf(selected),isChar=type==='character',isMap=type==='map',isSong=type==='song';
 const slots=[-1,0,1].map(offset=>{
  const j=(i+offset+items.length)%items.length,item=items[j],active=offset===0;
  const art=isChar
   ? characterSVG(item.id)
   : isMap
    ? `<div class="map-feature-art" data-map="${item.id}"><img class="map-still" alt="" src="${mapStill(item.id)}">${active?'<canvas class="map-live" aria-hidden="true"></canvas>':''}</div>`
    : `<div class="song-art">${songLogoSVG(item.id)}</div>`;
  const detail=isChar
   ? item.title
   : isMap
    ? item.title
    : (item.language||'Christmas');
  const preview=isSong&&active
   ? '<span id="previewStatus" class="preview-status"><i></i> Preview</span>'
   : '';
  return `<button class="wheel-slot ${active?'active':offset<0?'previous':'following'} ${isChar?'hero-slot':isMap?'world-slot':'carol-slot'}" data-action="pick-${type}" data-id="${item.id}" aria-pressed="${active}" aria-label="${esc(item.name||item.title)}">
   <div class="wheel-art">${art}</div>
   <div class="slot-copy"><span class="slot-name">${esc(item.name||item.title)}</span>${detail?`<span class="slot-detail">${esc(detail)}</span>`:''}${preview}</div>
   ${active?'<span class="selected-marker" aria-hidden="true">★</span>':''}</button>`;
 }).join('');
 return `<div class="cq-deck-stage"><button class="cq-deck-arrow" data-action="wheel-prev" aria-label="Previous ${type}">‹</button><div class="wheel ${type}-wheel cq-deck">${slots}</div><button class="cq-deck-arrow" data-action="wheel-next" aria-label="Next ${type}">›</button></div><div class="cq-deck-nav"><span>← → Browse</span><div class="cq-dots" aria-hidden="true">${items.map((_,k)=>`<i class="${k===i?'on':''}"></i>`).join('')}</div><b>${String(i+1).padStart(2,'0')} / ${String(items.length).padStart(2,'0')}</b></div>`;
}
function selectShell(type,content){
 return `<section class="select-screen cq-selection ${type}-select">${landscapeSVG()}<div class="select-inner">${content}</div></section>`;
}
function selectHeading(type,title){
 const labels=['Carolers','Worlds','Songs'],current=['character','map','song'].indexOf(type);
 return `<div class="select-heading cq-select-heading"><div class="cq-stepper">${labels.map((label,i)=>`<span class="${i===current?'current':i<current?'done':''}">${String(i+1).padStart(2,'0')} ${label}</span>`).join('')}</div><h2>${title}</h2></div>`;
}
function chooseCharacters(){stopSession();window.speechSynthesis?.cancel();menuAudio();page('characters',selectShell('character',`${selectHeading('character','Choose your caroler')}${wheel(characters,character,'character')}<div class="select-actions"><button class="secondary" data-action="home">Back</button><button class="primary" data-action="maps" >Choose a world</button></div>`));}
function chooseMaps(){stopSession();menuAudio();page('maps',selectShell('map',`${selectHeading('map','Choose your world')}${wheel(questMaps,selectedMap,'map')}<div class="select-actions"><button class="secondary" data-action="characters">Back</button><button class="primary" data-action="songs" >Choose a song</button></div>`));startMapPreview();}
// Live world preview: the same renderer as gameplay, so the card shows exactly what the quest looks like.
let mapPreviewFrame=0;
function startMapPreview(){
 cancelAnimationFrame(mapPreviewFrame);
 const canvas=document.querySelector('.map-live');if(!canvas)return;
 const ctx=canvas.getContext('2d');if(!ctx)return;
 const still=window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
 const preview={map:selectedMap,character,sprite:loadSprite(character.id),feedback:'idle',visual:{},gateIndex:0,
  song:{id:'world-preview',duration:1e9,gates:[],instrumentals:[],notes:[]}};
 const began=performance.now();let lastPaint=-Infinity;
 const frame=now=>{
  if(screen!=='maps'||!canvas.isConnected)return;
  const t=still?4:4+(now-began)/1000;
  if((now-began>=260&&now-lastPaint>=40)||still){lastPaint=now;try{drawStage(ctx,t,preview);canvas.classList.add('ready');}catch(err){console.warn('Map preview',err);}}
  if(!still)mapPreviewFrame=requestAnimationFrame(frame);
 };
 mapPreviewFrame=requestAnimationFrame(frame);
}
let importMessage='';
const externalIds=new Set(Object.keys(bundledTracks));
async function probeLocalMedia(url,kind){
 const probe=document.createElement(kind);probe.preload='metadata';probe.muted=true;
 return await new Promise((resolve,reject)=>{
  const cleanup=()=>{clearTimeout(timeout);probe.onloadedmetadata=null;probe.onerror=null;probe.removeAttribute('src');probe.load();};
  const timeout=setTimeout(()=>{cleanup();reject(Error('Timed out while opening the local track.'));},12000);
  probe.onloadedmetadata=()=>{const duration=probe.duration;cleanup();if(Number.isFinite(duration)&&duration>0)resolve(duration);else reject(Error('Track duration is invalid.'));};
  probe.onerror=()=>{cleanup();reject(Error('Could not open '+url));};
  probe.src=url;
 });
}
async function localTrack(){
 if(inputBusy)return;inputBusy=true;
 stopPreview();audio.stopMenu();const entry=song,msg=$('trackMessage');
 try{
  if(msg)msg.textContent='Loading song…';
  const base='./public/songs/'+entry.id;
  // Use the MP3 as the primary audio clock (more reliable across browsers),
  // while keeping the matching MP4 alive as the visible, synchronized karaoke source.
  let mediaUrl=base+'.mp3',videoUrl=base+'.mp4',length;
  try{length=await probeLocalMedia(mediaUrl,'audio');}
  catch(audioError){
   mediaUrl=base+'.mp4';videoUrl=mediaUrl;
   length=await probeLocalMedia(mediaUrl,'video');
   if(msg)msg.textContent='Using video audio fallback · karaoke remains visible';
  }
  if(mediaUrl.endsWith('.mp3')){
   try{await probeLocalMedia(videoUrl,'video');}
   catch(videoError){videoUrl=null;if(msg)msg.textContent='Audio loaded · karaoke video unavailable on this device';}
  }
  if(screen!=='songs'||song!==entry)return;
  const local=load('cq-chart-'+entry.id,null);let chart=local||bundledCharts[entry.id],timedLyrics=normalizeLyrics(load('cq-lyrics-'+entry.id,[]),length);
  if(location.protocol!=='file:'){
   if(!chart){try{const r=await fetch(base+'.json');if(r.ok)chart=await r.json();}catch{}}
   if(!timedLyrics.length)for(const extension of ['-lyrics.json','.lrc','.srt']){try{const r=await fetch(base+extension);if(r.ok){timedLyrics=parseTimedLyrics(await r.text(),length);if(timedLyrics.length)break;}}catch{}}
  }
  if(screen!=='songs'||song!==entry)return;
  if(chart?.lines?.length){
   try{
    song={...makeImportedSong(entry,chart,{duration:length}),audioBuffer:null,mediaUrl,videoUrl,timedLyrics,
     provisional:chart.status==='provisional',activity:chart.status==='provisional'?(highlightWindows[entry.id]||[]):[],highlightEvents:chart.status==='provisional'?(highlightEvents[entry.id]||[]):[],keyOffset:0};
    if(chart.status==='provisional'){
     song=scheduleArcade({...song,activity:highlightWindows[entry.id]||[]},mode==='demo'?.02:settings.latency/1000*keyRatio(song.keyOffset)+.02);
     song.tolerance=Math.min(85,Math.max(65,song.tolerance));song.pass=.60;
    }else{
     const active=chart.activity?.length?chart.activity:song.lines.map(l=>({start:l.start,end:l.end}));
     song.activity=active;
    }
   }catch(err){if(msg)msg.textContent='Chart invalid: '+err.message;return;}
  }else{
   song={...entry,ready:true,source:'free',mediaUrl,videoUrl,duration:length,notes:[],lines:[],gates:[],instrumentals:[],timedLyrics,tolerance:65,pass:.57};
  }
  inputPage();
 }catch(e){if(screen==='songs'&&song===entry&&msg)msg.textContent='Could not load this song: '+e.message;}
 finally{inputBusy=false;}
}
function chooseSongs(){

 if(!songCatalog.includes(song))song=songCatalog.find(x=>x.id===song.id)||songCatalog[0];
 stopSession();audio.stopMenu();
 page('songs',selectShell('song',`${selectHeading('song','Choose a carol')}${wheel(songCatalog,song,'song')}<p id="trackMessage" class="track-message" role="status" aria-live="polite">${esc(importMessage)}</p><div class="select-actions"><button class="secondary" data-action="maps">Back</button><button class="primary" data-action="input">Sing</button></div>`));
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
function inputPage(){stopSession();menuAudio();page('input',`<section class="ready-screen">${landscapeSVG()}<div class="ready-card cq-ready"><div class="cq-stepper"><span class="done">01 Carolers</span><span class="done">02 Worlds</span><span class="done">03 Songs</span><span class="current">04 Ready</span></div><h2>Get ready</h2><p class="ready-song">${song.title}${song.source==='free'?' · PRACTICE':song.provisional?' · BETA CHART':''}</p><div class="key-select"><button class="secondary" data-action="key-down" aria-label="Lower song key">−</button><span>KEY <b id="keyValue">${settings.keyOffset>0?'+':''}${settings.keyOffset}</b></span><button class="secondary" data-action="key-up" aria-label="Raise song key">+</button></div><div class="modes">${Object.entries(modes).map(([id,label])=>`<button class="mode ${mode===id?'selected':''}" data-action="pick-mode" data-id="${id}" aria-pressed="${mode===id}"><strong>${label}</strong></button>`).join('')}</div><section class="ready-mic"><div class="ready-mic-main"><div class="mic-read" id="micRead">MIC READY</div><button class="primary ready-connect" data-action="connect">${mode==='esp'?'CONNECT USB':mode==='mic'?'CONNECT MIC':'DEMO MODE'}</button></div><div id="deviceRow" ${mode==='mic'?'':'hidden'}><select aria-label="Microphone device" id="devices"><option value="">System default</option></select></div><p id="practiceStatus" class="ready-hint">Sing a note to check your microphone</p><p class="status" id="micStatus">${mode==='demo'?'HOLD SPACE TO SING':mode==='esp'&&esp.ready?'USB CONNECTED':'MICROPHONE NOT CONNECTED'}</p><div class="meter" hidden><div id="micMeter"></div></div><div hidden><div class="pitch-gauge"><div class="pitch-zone"></div><div class="needle" id="practiceNeedle"></div></div></div></section><div class="actions"><button class="secondary" data-action="songs">Back</button><button class="primary" id="startBtn" data-action="start" >Start</button></div></div></section>`);
 if(mode==='esp'&&esp.ready)watchInput();if(mode==='demo')watchInput();
 if(mode==='mic')listDevices();}
async function listDevices(){try{const devices=await navigator.mediaDevices.enumerateDevices();const sel=$('devices');if(!sel)return;for(const d of devices.filter(x=>x.kind==='audioinput'&&x.deviceId)){const opt=document.createElement('option');opt.value=d.deviceId;opt.textContent=d.label||`Microphone ${sel.length}`;sel.append(opt);}sel.value=micDevice;sel.onchange=()=>{micDevice=sel.value;connectInput();};}catch{}}
function watchInput(){clearInterval(micTimer);micTimer=setInterval(()=>{if(screen!=='input')return;const reading=mode==='mic'?mic.read():mode==='esp'?esp.read():{hz:440,confidence:1};$('micRead').textContent=reading.hz&&reading.confidence>.65?`${reading.hz.toFixed(1)} Hz · ${noteName(Math.round(69+12*Math.log2(reading.hz/440)))}`:'— Hz · sing a steady note';$('micMeter').style.width=`${Math.round(reading.confidence*100)}%`;const pe=reading.confidence>=.60?centsError(reading.hz,440,settings.octave):null;const pn=$('practiceNeedle');pn.hidden=pe===null;if(pe!==null)pn.style.left=`${50+Math.max(-50,Math.min(50,pe/4))}%`;$('practiceStatus').textContent=pe===null?'No pitch':Math.abs(pe)<=170?`IN TUNE · ${Math.round(pe)} cents`: `${pe<0?'FLAT · sing higher':'SHARP · sing lower'} · ${Math.round(pe)} cents`;if(mode==='esp'){$('startBtn').disabled=!esp.ready||performance.now()-esp.at>400;$('micStatus').textContent=$('startBtn').disabled?'Waiting for ESP32 pitch packets. Check firmware and USB.':'ESP32 is streaming pitch data.';}},100);}
async function connectInput(){if(inputBusy)return;inputBusy=true;audio.stopMenu();audio.stopSong();const status=$('micStatus');try{
 if(mode==='demo'){watchInput();$('startBtn').disabled=false;return;}
 if(mode==='mic'){if(location.protocol==='file:')throw Error('Open START_CAROL_QUEST.bat to launch the local server for microphone scoring.');const ctx=await audio.unlock();await mic.connect(ctx,micDevice);if(screen!=='input'||mode!=='mic'){mic.stop();return;}status.textContent='Calibrating microphone · stay quiet for 1 second';
 $('startBtn').disabled=true;const calibrated=await mic.calibrate(1000);
 if(screen!=='input'||mode!=='mic'||!mic.stream){return;}
 micReady=true;status.textContent=`${mic.label} ready · ${calibrated?'noise calibrated · ':''}${mic.echoCancellation===true?'echo cancellation on · ':''}use headphones to prevent music pickup`;$('startBtn').disabled=false;await listDevices();watchInput();}
 else{if(!esp.port)await esp.connect();if(screen!=='input'||mode!=='esp')return;status.textContent='USB connected. Waiting for pitch packets…';watchInput();}
 }catch(e){if(screen==='input'&&status)status.textContent=`Could not connect: ${e.message}`;}finally{inputBusy=false;if(screen==='input'&&$('startBtn'))$('startBtn').disabled=false;}}
function how(reset=true){
 stopSession();menuAudio();if(reset)tutorialStep=0;
 const cards=[['01 · Choose','Pick any caroler, world and song. Everything is available immediately.','★'],['02 · Sing','Connect the mic, stay quiet for calibration, then sing the karaoke lyrics.','♫'],['03 · Jump','PERFECT +100 · GREAT +75 · GOOD +40. Every accepted grade jumps before contact.','↑'],['04 · Celebrate','Collect stars and power-ups. A confirmed MISS costs 20 points and a heart unless a Parol Shield protects you.','♥']];
 const c=cards[tutorialStep];
 page('how',`<section class="panel cq-tutorial"><small>HOW TO PLAY · ${tutorialStep+1} / ${cards.length}</small><div class="cq-tutorial-art">${characterSVG(characters[tutorialStep].id,tutorialStep===2?'jump':'idle')}<b>${c[2]}</b></div><h2>${c[0]}</h2><p>${c[1]}</p><div class="cq-tutorial-dots">${cards.map((_,i)=>`<i class="${i===tutorialStep?'active':''}"></i>`).join('')}</div><div class="actions"><button class="secondary" data-action="${tutorialStep?'tutorial-prev':'home'}">Back</button><button class="primary" data-action="${tutorialStep===cards.length-1?'characters':'tutorial-next'}">${tutorialStep===cards.length-1?'Start quest':'Next'}</button></div><button class="secondary" data-action="characters">Skip tutorial</button></section>`);
}
// One shared input path for the laptop and the three ESP32 buttons.
function navigation(key){
 if($('settings').open||screen==='game')return false;
 if(screen==='attract'&&key==='OK'){chooseCharacters();return true;}
 if(screen==='how'&&key==='OK'){if(tutorialStep<3){tutorialStep++;how(false);}else chooseCharacters();return true;}
 if(screen==='maps'){
   if(key==='OK'){chooseSongs();return true;}
   if(['LEFT','RIGHT','UP','DOWN'].includes(key)){selectedMap=questMaps[(questMaps.indexOf(selectedMap)+(key==='LEFT'||key==='UP'?-1:1)+questMaps.length)%questMaps.length];chooseMaps();return true;}
 }
 if(screen==='characters'||screen==='songs'){
   const isCharacter=screen==='characters',items=isCharacter?characters:songCatalog;
   if(key==='OK'){(isCharacter?chooseMaps:selectSongConfirm)();return true;}
   if(['LEFT','RIGHT','UP','DOWN'].includes(key)){
     if(!isCharacter&&inputBusy)return true;
     const current=items.indexOf(isCharacter?character:song);
     const chosen=items[(current+(key==='LEFT'||key==='UP'?-1:1)+items.length)%items.length];
     if(isCharacter){character=chosen;chooseCharacters();}else{song=chosen;importMessage='';chooseSongs();}
     return true;
   }
 }
 if(screen==='home'){
   if(key==='UP'||key==='DOWN'){menuIndex=(menuIndex+(key==='UP'?-1:1)+5)%5;markHome();return true;}
   if(key==='OK'){document.querySelectorAll('.home-choice')[menuIndex]?.click();return true;}
 }
 if(screen==='achievements'&&key==='OK'){home();return true;}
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
 if(key==='OK'&&screen==='result'){if(result?.entryId&&$('playerName'))savePlayer($('playerName').value);home();return true;}
 return false;
}
function hardwareNavigation(key){if(navigation(key)){audio.unlock().then(()=>{audio.click();if(!['game','input','result','songs'].includes(screen))audio.menu();}).catch(()=>{});}}
esp.onButton=hardwareNavigation;
window.addEventListener('keydown',e=>{
 const key={ArrowUp:'UP',ArrowDown:'DOWN',ArrowLeft:'LEFT',ArrowRight:'RIGHT',Enter:'OK'}[e.key];
 if(!key||e.repeat||e.target.matches('input,textarea,select')||$('settings').open)return;
 if(navigation(key)){e.preventDefault();audio.unlock().then(()=>{audio.click();if(!['game','input','result','songs'].includes(screen))audio.menu();}).catch(()=>{});}
});
function setDemo(on){if(session&&mode==='demo')session.demoHeld=on;}
window.addEventListener('keydown',e=>{if(screen==='game'&&mode==='demo'&&e.code==='Space'&&!e.target.matches('input,textarea,select')){e.preventDefault();setDemo(true);}});
window.addEventListener('keyup',e=>{if(e.code==='Space')setDemo(false);});window.addEventListener('blur',()=>setDemo(false));
let beginPending=false;
async function begin(){
 if(beginPending||inputBusy||session)return;
 beginPending=true;try{await beginQuest();}finally{beginPending=false;}
}
async function beginQuest(){
 if(inputBusy||session)return;

 if(!song.ready){const status=$('micStatus');if(status)status.textContent='Song is still loading. Please choose Sing again.';return;}
 if(mode==='mic'&&!micReady){const status=$('micStatus');if(status)status.textContent='Connecting microphone…';await connectInput();if(!micReady)return;}
 if(mode==='esp'&&(!esp.ready||performance.now()-esp.at>400)){const status=$('micStatus');if(status)status.textContent='Connect the ESP32 and wait for pitch packets.';if(!esp.port)await connectInput();if(!esp.ready||performance.now()-esp.at>400)return;}
 clearInterval(micTimer);audio.stopMenu();audio.stopSong();
 try{await audio.unlock();}catch(err){const status=$('micStatus');if(status)status.textContent='Audio could not initialize in this browser. Reload and try again.';return;}
 if(screen!=='input'&&screen!=='songs'&&screen!=='home')return;
 let playSong=transposeSong(song,settings.keyOffset);
 if(playSong.activity?.length||playSong.provisional)playSong=scheduleArcade({...playSong,activity:playSong.provisional?(highlightWindows[playSong.id]||[]):playSong.activity},mode==='demo'?.02:settings.latency/1000*keyRatio(playSong.keyOffset)+.02);
 // Leave enough room for the jump, landing and next obstacle; no stacked obstacles.
 let lastGate=-Infinity;
 playSong.gates=playSong.gates.filter(gate=>{if(gate.end-lastGate<2.35)return false;lastGate=gate.end;return true;});
 playSong.tolerance=CAROL_SCORING.good;

 const g={character,map:selectedMap,song:playSong,mode,lives:5,arcadePoints:0,performance:newGateEvidence(),inputLostAt:null,challenge:true,stats:playSong.notes.map(()=>({total:0,points:0,hits:0})),gateIndex:0,dodges:0,misses:0,start:audio.ctx.currentTime+3.15,lastSample:-Infinity,pitchHistory:[],visual:null,demoHeld:false,sprite:loadSprite(character.id),lastLyric:-1,evidence:new Map(),renderedGates:new Set(),lastJudged:null,feedback:'idle',badRun:0,goodRun:0,neutralRun:0,safeDodges:0,diagnostics:[],gateDiagnostics:[],lastDiagnostic:-Infinity,mediaStarted:false};
 g.fever={meter:0,until:0,bonus:0,collectibles:0,fevers:0,bestStreak:0,streak:0};g.power={clears:0,shield:false,bellsUntil:0,bonus:0};g.beatTimes=[...new Set(playSong.notes.map(n=>n.start))].sort((a,b)=>a-b);
 g.onGrade=(grade,t)=>{if(grade==='MISS')g.lastMissStreak=g.streak||0;
 if(['PERFECT','GREAT','GOOD'].includes(grade)){
  if(g.misses>0&&g.streak>=5)g.comeback=true;
  const milestone=cinematicMilestone(g.streak);if(milestone){g.milestone=milestone;g.milestoneUntil=performance.now()+1800;}
  if(g.mode!=='mic'&&milestone)audio.cinematicCue('milestone');
 }
 g.fever=cqFeverStep(g.fever,grade,t);const next=exhibitPowerStep(g.power,grade,g.lives,t);g.power=next.power;g.lives=next.lives;if(next.event){g.powerMessage=next.event;g.powerNoticeUntil=performance.now()+2500;if(g.mode!=='mic')audio.cinematicCue('power');}};for(const pose of ['jump','runA','runB','anticipate','land','victory','runA:sing','runB:sing','runA:blink','runB:blink','jump:smile','idle:hit'])loadSprite(character.id,pose);g.goldenTrail=true;g.festiveOutfit=false;g.goldenMic=false;session=g;page('game',`<div class="hud arcade-hud"><div class="lives-group"><small>LIVES</small><div id="hearts" class="hearts" aria-label="5 of 5 lives"></div></div><div class="arcade-song"><small>NOW PLAYING</small><b>${song.title}</b></div><div class="arcade-points"><small>CAROL SCORE</small><strong id="gameScore">0</strong></div><div class="stat arcade-streak"><small>STREAK</small><strong id="streakCount">0</strong></div><div class="stat cq-fever-hud"><small id="feverLabel">CHRISTMAS SPIRIT</small><div class="cq-fever-meter"><i id="feverFill"></i></div><span id="feverExtra">★ 0 · Bonus 0</span><span id="powerState">Power-ups ready</span></div><div class="stat arcade-clock"><small>TIME</small><strong id="gameTime">0:00</strong></div><button class="secondary quest-quit" data-action="quit">✕ End Quest</button></div><div class="vocal-strip rhythm-strip" id="rhythmStrip" data-rhythm="ready"><div class="rhythm-cue"><div class="rhythm-medal" aria-hidden="true"><svg viewBox="0 0 48 48" fill="none"><path d="M24 3L29.8 16.1 44 17.7 33.4 27.4 36.3 42 24 34.5 11.7 42 14.6 27.4 4 17.7 18.2 16.1Z" fill="currentColor" stroke="#fff2c4" stroke-width="1.5" stroke-linejoin="round"/></svg></div><div class="rhythm-copy"><span class="rhythm-kicker">MIC STATUS</span><strong id="rhythmStatus" role="status">Get ready</strong><span id="rhythmPrompt">Sing when the music starts.</span></div></div><div class="cq-award" id="rhythmAwardBox" data-award="idle"><span>OBSTACLE RESULT</span><strong id="rhythmAward" role="status" aria-live="polite">—</strong></div><div class="rhythm-lane" hidden aria-hidden="true"><canvas class="note-track" id="noteTrack" width="1000" height="100" aria-label="Follow the glowing melody notes with your voice"></canvas><span class="rhythm-legend" aria-hidden="true"><i></i> Follow the gold trail</span></div><div hidden id="pitchPanel" data-state="idle" aria-hidden="true"><span id="target"></span><span id="targetHz"></span><span id="pitchStatus">WAIT</span><span id="pitchZone"></span><span id="needle" hidden></span><span id="pitchError"></span><span id="actual"></span><span id="actualHz"></span></div></div><div class="stage"><div class="quest-world" id="questWorld" data-pitch="idle"><div class="christmas-feedback" aria-hidden="true"><svg viewBox="0 0 1000 48" preserveAspectRatio="none"><path d="M0 5 Q125 42 250 5 T500 5 T750 5 T1000 5" fill="none" stroke="#102a26" stroke-width="3"/></svg>${Array.from({length:20},(_,i)=>`<i style="--x:${(i+.5)*5}%;--bulb-i:${i};--drop:${Math.round(4+16*Math.sin(Math.PI*((i+.5)%5)/5))}px"></i>`).join('')}</div><canvas id="stage" width="900" height="370" aria-label="Animated Filipino Christmas barangay"></canvas><div id="showRibbon" class="cq-show-ribbon" hidden aria-hidden="true"></div><div id="comboMilestone" class="cq-combo-milestone" hidden aria-hidden="true"></div><div id="cqLoading" class="cq-loading" hidden role="status"><span aria-hidden="true">★</span><b>Preparing your Christmas quest</b><small>Loading song and scenery…</small><i></i></div><div id="carolerEntrance" class="cq-entrance" hidden><div class="cq-entrance-portrait">${characterSVG(character.id,'victory')}</div><div class="cq-entrance-copy"><small>YOUR CAROLER</small><b>${esc(character.name)}</b><span>${esc(character.title)}</span><span id="entranceCountdown" class="cq-entrance-countdown">GET READY · 3</span></div></div><div class="stage-banner" id="banner"><small id="bannerSmall">Get ready</small><strong id="bannerBig">3</strong><span id="bannerText"></span></div></div></div><div class="lyrics karaoke-rail"><video id="karaokeVideo" class="karaoke-display" playsinline muted preload="auto" aria-label="Karaoke video"></video><canvas id="lyricCanvas" width="1000" height="132" aria-label="Synchronized karaoke lyrics extracted from the source recording"></canvas><div class="lyrics-fallback" id="lyricFallback" hidden><div class="lyrics-line" id="lyricLine"></div></div></div><div class="meter" style="margin-top:10px"><div id="progress"></div></div><div class="game-controls">${mode==='demo'?'<button class="primary" id="demoHold">Hold to sing (Space)</button>':'<span class="eyebrow">LIVE PITCH DETECTION</span>'}<span id="liveHint" class="stat"></span><span id="powerNotice" role="status"></span><button class="secondary" id="reconnectMic" data-action="reconnect-mic" hidden>Reconnect microphone</button></div><dialog id="questExit" class="quest-exit"><h2>End Quest?</h2><p>Are you sure you want to end this quest?</p><p class="exit-warning">Your current score and progress will not be saved.</p><div class="exit-actions"><button class="secondary" data-action="quit-cancel">Keep Playing</button><button class="primary" data-action="quit-confirm">End Quest</button></div></dialog>`);
 const hold=$('demoHold');if(hold){hold.addEventListener('pointerdown',e=>{hold.setPointerCapture(e.pointerId);setDemo(true);});for(const type of ['pointerup','pointercancel','lostpointercapture'])hold.addEventListener(type,()=>setDemo(false));hold.addEventListener('keydown',e=>{if(e.code==='Space'){e.preventDefault();setDemo(true);}});}
 g.ctx=$('stage').getContext('2d');g.loadingStarted=performance.now();g.waitingForMedia=!!g.song.mediaUrl;const zone=$('pitchZone');zone.style.left='0%';zone.style.width='100%';audio.song(g.song,g.start);audio.cinematicCue('entrance');if(mode==='esp')esp.send('START');updateHearts();raf=requestAnimationFrame(loop);}
function updateHearts(){if(!$('hearts')||!session)return;$('hearts').innerHTML=Array.from({length:5},(_,i)=>`<span class="${i<session.lives?'':'heart-empty'}">♥</span>`).join('');$('hearts').setAttribute('aria-label',`${session.lives} of 5 lives`);}
function getReading(g,n){if(g.mode==='demo')return g.demoHeld&&n?{hz:n.freq,confidence:1}:{hz:0,confidence:0};if(g.mode==='esp')return esp.read();
 // Missing playback reference must not disconnect a working microphone.
 return mic.readAsync(mic.pending?null:audio.reference());}
function sample(g,t){
 const delay=g.mode==='demo'?0:settings.latency/1000*keyRatio(g.song.keyOffset);
 let judged=t-delay;
 const reading=getReading(g,activeNote(g.song,judged));
 if(!reading){if(g.lastVoiceAt==null||performance.now()-g.lastVoiceAt>160){g.feedback='idle';g.voiceDetected=false;g.voiceState='unknown';g.badRun=0;g.badKind=null;$('questWorld').dataset.pitch='idle';$('pitchPanel').dataset.state='idle';$('actual').textContent='—';$('actualHz').textContent='— Hz';$('pitchStatus').textContent='LISTENING';}return;}
  if(reading.captured!=null){const age=(performance.now()-reading.captured)/1000;if(age>.25){g.lastFrameStall=performance.now();g.feedback='idle';g.voiceDetected=false;g.voiceState='unknown';g.badRun=0;g.badKind=null;$('questWorld').dataset.pitch='idle';$('pitchPanel').dataset.state='idle';$('pitchStatus').textContent='LISTENING';$('actual').textContent='—';$('actualHz').textContent='— Hz';return;}judged-=Math.max(0,age)*keyRatio(g.song.keyOffset);}
 g.lastVoiceAt=reading.captured??performance.now();
 g.voiceDetected=!reading.unavailable&&!reading.silent&&!reading.echo&&Number.isFinite(reading.hz)&&reading.hz>0&&reading.confidence>=.48;
 if(g.lastJudged!==null&&judged<=g.lastJudged)return;
 const primary=activeNote(g.song,judged);
 // The singer is instructed to stay quiet in the intro. If periodic audio
 // still reaches the mic, do not silently turn that into a ranked performance.
 const introEnd=g.song.activity?.[0]?.start??0;
 if(g.mode==='mic'&&t>=.8&&t<introEnd-.4&&!reading.unavailable){
  const voice=!reading.echo&&!reading.silent&&reading.hz>0&&reading.confidence>=.80;
  g.introLeak=(g.introLeak||0)+(voice?.05:0);
  if(g.introLeak>=1.0){g.introWarning=true;}
 }
 if(g.mode!=='demo'&&reading.unavailable){g.inputLostAt??=performance.now();}else g.inputLostAt=null;
 // Score against the exact same target note shown by the pitch guide. Do not auto-transpose
 // the microphone signal: that can make a singer look off-key while following the guide.
 const judgedReading=reading;
 const match=pitchMatch(g.song,judged,judgedReading,CAROL_SCORING.good,settings.octave,(g.song.provisional?.38:.20)*keyRatio(g.song.keyOffset));
 let state=match.state;
 if(isRestAt(g.song,judged)||isRestAt(g.song,t))state='rest';
 if(g.mode==='demo'&&primary&&!g.demoHeld&&state!=='rest')state='missing';
 const elapsed=g.lastJudged===null?.045:(judged-g.lastJudged)/keyRatio(g.song.keyOffset);
 if(elapsed>.22){for(const e of g.evidence.values())recordGate(e,'transition',0);g.goodRun=0;g.badRun=0;g.badKind=null;g.neutralRun=0;}
 const dt=Math.min(.10,Math.max(0,elapsed));
 g.lastJudged=judged;
 // Exclude note onset/release from punitive evidence when the voice is uncertain.
 const margin=primary?Math.min(g.song.provisional?.08:.055,(primary.end-primary.start)*.20):0;
 // Ignore uncertain articulation at the edges of notes, not a whole silent phrase.
  const edge=primary&&(judged<primary.start+margin||judged>primary.end-margin);
  if(edge&&state==='bad'&&g.mode!=='demo'&&Math.abs(match.error||0)<220)state='transition';
 if(primary&&judged-g.lastDiagnostic>=.10){g.lastDiagnostic=judged;g.diagnostics.push({time:+judged.toFixed(3),target:primary.midi,matched:match.note?.midi??null,hz:+(reading.hz||0).toFixed(2),confidence:+(reading.confidence||0).toFixed(3),rms:reading.rms??null,echo:!!reading.echo,state,error:match.error===null?null:Math.round(match.error)});}
 if(!primary||['rest','unavailable','transition'].includes(state)){for(const e of g.evidence.values())recordGate(e,state,0);recordGate(g.performance,state,0);}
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
 Object.assign(g,carolFeedback({feedback:g.feedback,liveGrade:g.liveGrade,goodRun:g.goodRun,badRun:g.badRun,neutralRun:g.neutralRun,badKind:g.badKind},state,dt,match.error));
 const rest=isRestAt(g.song,t)||!activeNote(g.song,t);
 if(rest||t<0)g.feedback='idle';
 g.voiceState=state;
 const actual=!reading.echo&&!reading.silent&&reading.confidence>=.62&&Number.isFinite(reading.hz)&&reading.hz>0?reading.hz:0;
 const n=match.note||primary,err=match.error;
 $('questWorld').dataset.pitch=g.feedback;$('pitchPanel').dataset.state=g.feedback;
 $('target').textContent=n&&!rest?noteName(n.midi):'—';
 $('targetHz').textContent=n&&!rest?`${n.freq.toFixed(1)} Hz`:'— Hz';
 $('actual').textContent=actual?noteName(Math.round(69+12*Math.log2(actual/440))):'—';
 $('actualHz').textContent=actual?`${actual.toFixed(1)} Hz`:'— Hz';
 $('needle').hidden=err===null||rest;
 if(err!==null)$('needle').style.left=`${50+Math.max(-50,Math.min(50,err/(CAROL_SCORING.good/50)))}%`;
 $('pitchStatus').textContent=rest||state==='rest'?'REST':g.feedback==='good'?(g.liveGrade||'GOOD'):g.feedback==='bad'?(err===null?'SING NOW':err<0?'FLAT ↑':'SHARP ↓'):'LISTENING';
 $('pitchError').textContent=rest||state==='rest'?'Safe zone':state==='unavailable'?'Microphone disconnected':state==='missing'?'No voice · sing now':state==='unknown'?'No clear singing · sing now':err===null?'Sing the note':`${err>0?'+':''}${Math.round(err)}¢`;
 if(n&&err!==null&&!rest)g.pitchHistory.push({t:judged,midi:n.midi+err/100,good:state==='good'});
 else g.pitchHistory.push({t:judged,midi:null,good:false});
 while(g.pitchHistory.length&&g.pitchHistory[0].t<t-4)g.pitchHistory.shift();
}
// v4.0: a visual rhythm lane. The actual pitch judge and song clock stay unchanged.
function drawPitchTrack(g,t){
 const ready=t<0;
 const instrument=!ready&&instrumentalCueAt(g.song,t);
 const firstVocal=g.song.activity?.[0]?.start??g.song.notes[0]?.start??0;
 const preVocal=!ready&&firstVocal>t&&firstVocal-t<=3;
 const rest=!ready&&!!instrument;
 const pause=!ready&&!rest&&g.song.source!=='free'&&!activeWindow(g.song,t)&&!g.song.activity?.some(w=>w.start<=t+.60&&w.end>=t-.60);
 const nowMs=performance.now();
 const fresh=g.lastVoiceAt!=null&&nowMs-g.lastVoiceAt<=350;
 const voiceState=fresh?g.voiceState:'unknown';
 if(!fresh||ready||rest)$('questWorld').dataset.pitch='idle';
 const next=questGuidance({ready,rest,pause,preVocal,inputLost:g.inputLostAt!=null,voiceState,feedback:fresh?g.feedback:'idle',badKind:fresh?g.badKind:null,badRun:fresh?g.badRun:0,voiced:fresh&&g.voiceDetected});
 g.guidance=stableQuestGuidance(g.guidance,next,nowMs);
 const guide=g.guidance.value;
 const award=g.awardUntil>nowMs?g.lastAward:g.safeNoticeUntil>nowMs?'SAFE JUMP':null;
 const awardLabel=award?.startsWith('MISS')?award+' · -1 LIFE':award||'—';
 const awardState=award?.startsWith('MISS')?'bad':(award==='SAFE JUMP'||award?.startsWith('SHIELDED'))?'safe':award?'good':'idle';
 if(g.rhythmLabel!==guide.label||g.rhythmState!==guide.state||g.rhythmPrompt!==guide.prompt){
  g.rhythmLabel=guide.label;g.rhythmState=guide.state;g.rhythmPrompt=guide.prompt;
  $('rhythmStrip').dataset.rhythm=guide.state;$('rhythmStatus').textContent=guide.label;$('rhythmPrompt').textContent=guide.prompt;
 }
 if(g.visibleAward!==awardLabel){g.visibleAward=awardLabel;$('rhythmAward').textContent=awardLabel;$('rhythmAwardBox').dataset.award=awardState;}
}
function judge(g,t){
 const delay=g.mode==='demo'?0:settings.latency/1000*keyRatio(g.song.keyOffset);
 while(g.gateIndex<g.song.gates.length){
  const gate=g.song.gates[g.gateIndex],rate=keyRatio(g.song.keyOffset),contact=gate.collision??gate.end+delay+.02;
  if(t<contact-.48*rate)break;
  const shown=g.renderedGates?.has(gate.id);
  if(!shown){if(t<contact)break;g.gateIndex++;g.evidence.delete(gate.id);continue;}
  const evidence=g.evidence.get(gate.id);
  const outcome=gateOutcome(evidence,g.song.provisional&&g.mode!=='demo',true,(gate.end-gate.start)/rate);
  const recovered=g.feedback==='good'&&(evidence?.good||0)>=.12;
  const stale=g.inputLostAt!=null||(g.lastFrameStall!=null&&performance.now()-g.lastFrameStall<250)||g.mode!=='demo'&&(g.lastJudged==null||t-delay-g.lastJudged>.30*rate);
  const resolution=exhibitGateDecision(g.song,gate,t,{shown,outcome,challenge:g.challenge,recovered,evidence,stale,feedback:g.feedback,voiceState:g.voiceState,rate,contactTime:contact});
  if(resolution==='wait')break;
  g.gateIndex++;g.renderedGates.delete(gate.id);g.evidence.delete(gate.id);
  if(resolution==='skip')continue;
  const shielded=resolution==='hit'&&g.power?.shield;
  const hit=resolution==='hit'&&!shielded;
  const diagnostic={gate:gate.id,start:gate.start,end:gate.end,outcome:shielded?'shielded':resolution,feedback:g.feedback,evidence:{...evidence}};g.gateDiagnostics.push(diagnostic);
  if(resolution==='success'){
    const grade=outcome==='success'?gateGrade(evidence):'GOOD';
    const points=CAROL_SCORING.points[grade];diagnostic.grade=grade;

    g.arcadePoints=(g.arcadePoints||0)+points;
    g.lastAward=grade+' +'+points;
    g.awardUntil=performance.now()+1400;
    g.dodges++;g.streak=(g.streak||0)+1;g.onGrade?.(grade,t);$('liveHint').textContent='';if(g.mode!=='mic')audio.success();}
  else if(hit){
    diagnostic.grade='MISS';
    g.arcadePoints=(g.arcadePoints||0)-CAROL_SCORING.penalty;
    g.lastAward='MISS -'+CAROL_SCORING.penalty;
    g.lastMissReason=(evidence?.missing||0)>(evidence?.bad||0)?'missing':'off-key';
    g.awardUntil=performance.now()+1400;
    g.lives=Math.max(0,g.lives-1);g.misses++;g.streak=0;g.onGrade?.('MISS',t);$('liveHint').textContent='';if(g.mode!=='mic')audio.hit();}
  else if(shielded){diagnostic.grade='SHIELDED';g.onGrade?.('SHIELDED',t);g.lastAward='SHIELDED · 0';g.awardUntil=performance.now()+1400;g.streak=0;g.fever=cqFeverStep(g.fever,'MISS',t);}
  else {g.safeDodges++;g.awardUntil=0;g.safeNoticeUntil=performance.now()+1400;$('liveHint').textContent='Input uncertain · no penalty';}
  if(resolution!=='skip')g.visual={kind:shielded||resolution==='protected'?'protected':hit?'hit':'success',award:shielded?'PAROL SHIELD':resolution==='protected'?'SAFE JUMP':g.lastAward,at:performance.now()/1000,atSong:contact,launchedAt:t,rate,gate};
   $('streakCount').textContent=String(g.streak||0);
   $('questWorld').dataset.event=shielded?'protected':resolution;
  if(g.mode==='esp')esp.send(hit?'HIT':resolution==='success'||resolution==='protected'?'DODGE':'NEUTRAL');
  updateHearts();
  $('gameScore').textContent=String(g.arcadePoints||0);
  if(g.lives===0){finish(false);return false;}
 }
 return true;
}

// The original karaoke video is the only visible lyric source when available.
function drawLyricRail(g,t,instrument){
 const video=$('karaokeVideo'),canvas=$('lyricCanvas'),fallback=$('lyricFallback');
 const hasVideo=!!g.song.videoUrl&&!video.error&&video.dataset.unavailable!=='1';
 fallback.hidden=hasVideo;canvas.hidden=true;
 video.classList.remove('mask-ready');video.hidden=!hasVideo;
 $('lyricLine').setAttribute('aria-hidden',String(hasVideo));
}
function recoverPlayback(g){
 const media=audio.songMedia;if(!media||session!==g||g.recovering||g.playbackFailed)return;
 if(g.song.videoUrl&&!g.combinedFallback&&media!==audio.lyricMedia){
  g.combinedFallback=true;g.recovering=true;
  const at=g.mediaStarted?Math.max(0,g.lastMediaTime||media.currentTime||0):0;
  media.pause();media.src=g.song.videoUrl;
  media.addEventListener('loadedmetadata',()=>{
   if(session!==g)return;
   try{media.currentTime=Math.min(at,Math.max(0,media.duration-.1));}catch{}
   media.play().then(()=>{g.recovering=false;g.mediaRecoveries=0;},()=>{g.recovering=false;playbackFailed(g);});
  },{once:true});
  media.load();setTimeout(()=>{if(session===g&&g.recovering)playbackFailed(g);},12000);return;
 }
 playbackFailed(g);
}
function playbackFailed(g){
 if(session!==g)return;
 g.recovering=false;g.playbackFailed=true;
 $('liveHint').textContent='Audio unavailable · press Quit to end';
}
function loop(){const g=session;if(!g)return;if(g.reconnecting){raf=requestAnimationFrame(loop);return;}const frameNow=performance.now();if(g.lastFrameWall!=null&&frameNow-g.lastFrameWall>250)g.lastFrameStall=performance.now();g.lastFrameWall=frameNow;let clock=audio.ctx.currentTime-g.start;const media=audio.songMedia,lyricMedia=audio.lyricMedia;if(media&&lyricMedia&&lyricMedia!==media&&media.readyState>=2&&lyricMedia.readyState>=2){
   if(Math.abs(lyricMedia.currentTime-media.currentTime)>.22){try{lyricMedia.currentTime=media.currentTime;}catch{}}
   if(!media.paused&&lyricMedia.paused)lyricMedia.play().catch(()=>{});
  }
 const loading=$('cqLoading');
 if(media&&!g.recovering&&!g.mediaStarted){
  const mediaReady=media.readyState>=2&&!media.paused;
  if(!mediaReady){
   g.waitingForMedia=true;g.start=audio.ctx.currentTime+3.15;clock=-3.15;
  }else if(g.waitingForMedia){
   g.waitingForMedia=false;g.start=audio.ctx.currentTime+3.15;clock=-3.15;
  }
  if(mediaReady&&clock>=0){try{media.currentTime=0;}catch{}media.muted=false;g.mediaStarted=true;}
 }
 if(loading){const showLoading=!!(g.waitingForMedia&&!g.mediaStarted&&!g.playbackFailed);if(loading.hidden===showLoading)loading.hidden=!showLoading;}

 const t=media?(g.mediaStarted?(g.recovering?g.lastMediaTime||0:media.currentTime):clock):clock;
 if(media&&!g.recovering&&g.mediaStarted)g.lastMediaTime=t;
 // The game has no intentional in-song pause. Recover a decoder pause/stall
 // instead of freezing the song clock and silently dropping the rest of the track.
 if(media&&!g.recovering&&g.mediaStarted&&!media.ended&&media.paused&&t<g.song.duration-.50){
  g.mediaPauseSince??=performance.now();
  if(performance.now()-g.mediaPauseSince>280&&((g.mediaRecoveries||0)<5)){
   g.mediaRecoveries=(g.mediaRecoveries||0)+1;g.mediaPauseSince=performance.now();
   media.play().catch(()=>{});
  }else if(g.mediaRecoveries>=5)recoverPlayback(g);
 }else g.mediaPauseSince=null;
 if((!media||clock<0||(!media.paused&&media.readyState>=2))&&t-g.lastSample>=.050){g.lastSample=t;sample(g,t);}
 if(g.introWarning&&!g.introWarningShown){g.introWarningShown=true;$('liveHint').textContent='Headphones recommended';}
 if(g.inputLostAt!==null){g.lastFrameStall=performance.now();}
 if(!judge(g,t))return;
 const feverActive=t<g.fever.until;g.feverActive=feverActive;
 const feverText=feverActive?'CHRISTMAS FEVER!':'CHRISTMAS SPIRIT';
 if($('feverLabel').textContent!==feverText){$('feverLabel').textContent=feverText;if(feverActive&&g.mode!=='mic')audio.success();}
 $('feverFill').style.width=(feverActive?Math.max(0,(g.fever.until-t)*10):g.fever.meter*10)+'%';
 const extra=`★ ${g.fever.collectibles} · Bonus ${g.fever.bonus+(g.power?.bonus||0)}`;if($('feverExtra').textContent!==extra)$('feverExtra').textContent=extra;
 const powerLabel=[g.power?.shield?'★ Shield ready':'',t<(g.power?.bellsUntil||0)?'♫ Golden bells':''].filter(Boolean).join(' · ')||'Power-up in '+(5-(g.power?.clears||0)%5)+' clears';
 $('powerNotice').textContent=g.powerNoticeUntil>frameNow?g.powerMessage:'';
 const milestoneNode=$('comboMilestone');if(milestoneNode){const msg=g.milestoneUntil>frameNow?g.milestone:'';milestoneNode.hidden=!msg;if(milestoneNode.textContent!==msg)milestoneNode.textContent=msg;}
 const entrance=$('carolerEntrance');if(entrance){entrance.hidden=!!g.waitingForMedia||!(t<0&&t>=-3.2);if(!entrance.hidden){const count='GET READY · '+Math.max(1,Math.ceil(-t));if($('entranceCountdown').textContent!==count)$('entranceCountdown').textContent=count;}}
 // Keep sounds out of microphone-based play, including landing and star cues.
 if(g.mode!=='mic'&&g.visual?.kind==='success'&&g.visual!==g.lastLanding&&t>=g.visual.launchedAt+1.05*(g.visual.rate||1)){g.lastLanding=g.visual;audio.cinematicCue('land');}
 $('reconnectMic').hidden=!(g.mode==='mic'&&g.inputLostAt!=null);
 g.beatPulse=exhibitBeat(t,g.beatTimes);
 $('questWorld').style.setProperty('--cq-beat',g.beatPulse.toFixed(2));
 $('questWorld').dataset.fever=feverActive?'on':'off';
 if(g.visual&&performance.now()/1000-g.visual.at>1.2)$('questWorld').dataset.event='idle';
 const n=activeNote(g.song,t);
 if(t>=0&&(!n||isRestAt(g.song,t)||!activeWindow(g.song,t))&&g.song.source!=='free'){
  g.feedback='idle';$('questWorld').dataset.pitch='idle';$('pitchPanel').dataset.state='idle';$('pitchStatus').textContent='REST';
 }
 const instrument=instrumentalCueAt(g.song,t);
 const showDuration=media&&Number.isFinite(media.duration)&&media.duration>0?media.duration:g.song.duration;
 const presentation=finalePresentation(t,showDuration,g.map?.id,!!instrument);
 g.show=presentation.show;g.atmosphere=festiveAtmosphere(t,showDuration);
 const banner=$('banner');banner.hidden=!!g.waitingForMedia||!(t<0||instrument)||!!(entrance&&!entrance.hidden)||presentation.hideInstrumental;
 if(t<0){$('bannerSmall').textContent='Get ready';$('bannerBig').textContent=Math.max(1,Math.ceil(-t));$('bannerText').textContent='';}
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
   }else if(cue){add(cue.text,'');}
   else if(chartLine?.lyric){add(chartLine.lyric,'');}
   else add('','');
    // No duplicate or upcoming lyric text in the karaoke panel.
 }
 const scoreText=g.song.source==='free'?'—':String(g.arcadePoints||0);if(g.lastScoreText!==scoreText){g.lastScoreText=scoreText;$('gameScore').textContent=scoreText;}
 const elapsed=Math.max(0,Math.floor(t));if(g.lastElapsed!==elapsed){g.lastElapsed=elapsed;$('gameTime').textContent=`${Math.floor(elapsed/60)}:${String(elapsed%60).padStart(2,'0')}`;}if(g.lastProgress==null||frameNow-g.lastProgress>=100){g.lastProgress=frameNow;$('progress').style.width=`${Math.max(0,Math.min(100,t/g.song.duration*100))}%`;}
 const ribbon=$('showRibbon'),showLabel=presentation.label;
 if(ribbon.textContent!==showLabel)ribbon.textContent=showLabel;
 ribbon.hidden=!!g.waitingForMedia||!presentation.visible||(!g.show.finale&&!banner.hidden);
 $('questWorld').dataset.finale=g.show.finale?'on':'off';
 if(g.lastRailPaint==null||frameNow-g.lastRailPaint>=200){g.lastRailPaint=frameNow;drawLyricRail(g,t,instrument);}if(g.lastTrackPaint==null||performance.now()-g.lastTrackPaint>=80){g.lastTrackPaint=performance.now();drawPitchTrack(g,t);}g.renderDelay=g.mode==='demo'?0:settings.latency/1000*keyRatio(g.song.keyOffset)+.02;const dtVisual=g.worldWall==null?0:Math.min(.05,Math.max(0,(frameNow-g.worldWall)/1000));g.worldWall=frameNow;g.worldTime=(g.worldTime||0)+((t>=0&&(!media||!media.paused&&media.readyState>=2))?dtVisual:0);drawStage(g.ctx,Math.max(0,t),g);const mediaDuration=media&&Number.isFinite(media.duration)&&media.duration>0
  ?media.duration:g.song.duration;
 // All bundled songs share this rule: only a real end of the recording
 // completes a run. Provisional chart timing is never a finish trigger.
 if(media?.ended&&!g.recovering&&!g.playbackFailed){
  if(t>=mediaDuration-.18){finish(true);return;}
  if((g.mediaEndRecoveries||0)<6){
   g.mediaEndRecoveries=(g.mediaEndRecoveries||0)+1;
   try{media.currentTime=Math.max(0,t-.06);media.play().catch(()=>{});}catch{}
  }else{
   recoverPlayback(g);
  }
 }
 if(!media&&t>=g.song.duration-.08){finish(true);return;}
 raf=requestAnimationFrame(loop);
}
async function exhibitReconnect(){
 const g=session;if(!g||g.mode!=='mic'||g.reconnecting)return;
 g.reconnecting=true;const media=audio.songMedia;const reconnectClock=audio.ctx.currentTime;
 // Pause only the primary source while the reconnect permission dialog is open.
 if(media&&!media.paused){g.reconnectPaused=true;media.pause();audio.lyricMedia?.pause();}
 try{mic.stop();await mic.connect(audio.ctx,micDevice);if(session!==g){mic.stop();return;}await mic.calibrate(1000);if(session!==g)return;g.inputLostAt=null;g.lastFrameStall=performance.now();g.lastJudged=null;g.lastSample=-Infinity;g.voiceState='unknown';g.feedback='idle';$('liveHint').textContent='Microphone reconnected';}
 catch(err){if(session===g)$('liveHint').textContent='Reconnect failed · try again';}
 finally{g.reconnecting=false;if(session===g&&!media)g.start+=audio.ctx.currentTime-reconnectClock;if(session===g&&g.reconnectPaused){g.reconnectPaused=false;media?.play().catch(()=>{});}}
}
function openQuestExit(){const d=$('questExit');if(d&&!d.open)d.showModal();}
function finish(completed){const g=session;if(!g)return;result={map:g.map,...performanceScore(g.performance),...carolResultScore(g.arcadePoints,g.gateDiagnostics),completed,comeback:!!g.comeback,bestStreak:g.fever.bestStreak,collectibles:g.fever.collectibles,bonus:g.fever.bonus+(g.power?.bonus||0),powerBonus:g.power?.bonus||0,expected:g.song.gates.length,fevers:g.fever.fevers,lives:g.lives,dodges:g.dodges,misses:g.misses,mode:g.mode,song:g.song,character:g.character,diagnostics:g.diagnostics,gateDiagnostics:g.gateDiagnostics,latency:settings.latency,octave:settings.octave};Object.assign(result,exhibitCompletionScore(g.arcadePoints,g.gateDiagnostics,g.song.gates.length));if(g.mode==='esp')esp.send('END');stopSession();
 if(result.song.source!=='free'&&!result.song.provisional&&result.mode!=='demo'&&result.points>(high[result.song.id]||0)){high[result.song.id]=result.points;store('cq-high-v3',high);}
 if(result.mode!=='demo'&&result.song.source!=='free'&&result.judged>0){
  const entry={id:Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,8),name:'PLAYER',song:result.song.id,title:result.song.title,character:result.character.name,map:result.map?.name||'Paskong Pinoy',score:result.score,points:result.points,grades:result.grades,accuracy:result.score,coverage:result.participation,certainty:result.certainty,rankScore:result.rankScore,judgedCoverage:result.coverage,bestStreak:result.bestStreak,stars:festiveStars(result.score,result.completed,result.judged),lives:result.lives,completed:result.completed,provisional:!!result.song.provisional,date:Date.now()};
  result.entryId=entry.id;leaderboard=saveEntry(leaderboard,entry);store('cq-leaderboard-v3',leaderboard);
 }
 const old=progress;if(result.mode!=='demo'){progress=cqRecordProgress(progress,result,festiveStars(result.score,result.completed,result.judged));store('cq-progress-v1',progress);}
 result.newAchievements=CQ_ACHIEVEMENTS.filter(x=>!x.test(old,Object.keys(bundledTracks))&&x.test(progress,Object.keys(bundledTracks))).map(x=>x.name);
 results();}
function results(){const r=result,s=r.score;if(r.song.source==='free'){page('result',`<section class="result-screen">${landscapeSVG()}<section class="panel result cq-result"><div class="result-badge"><div class="result-hero">${characterSVG(r.character.id)}</div></div><h2>Free sing complete</h2><div class="trophy">♫</div><p>${r.song.title}</p><p>No pitch score — reference chart not loaded.</p><button class="primary" data-action="retry">Play again</button><button class="secondary" data-action="songs">Change song</button></section></section>`);return;}const count=festiveStars(s,r.completed,r.judged);
 const messages=['Every carol starts with a little courage.','Your Christmas journey has begun!','Lovely effort — keep the spirit alive!','You brought the Christmas spirit!','A sparkling Christmas performance!','You are a Christmas superstar!'];
 const message=messages[count]+(r.lives===0?' Out of lives — try another quest!':'');
 const title=r.lives===0?'GAME OVER':r.completed?'CONGRATULATIONS!':'GREAT EFFORT!';
 page('result',`<section class="result-screen${r.completed?' celebrate':''}"><canvas id="endingCanvas" class="cq-ending-canvas" aria-hidden="true"></canvas><section class="panel result cq-result cq-exhibit-result" data-victory="${victoryStyle(r.character.id)}" style="--cq-dance-delay:${-(characters.findIndex(c=>c.id===r.character.id)%5)*.055}s"><div class="cq-result-head"><small>${r.completed?'Quest complete':'Quest ended'} · ${r.mode==='demo'?'DEMO / NOT SAVED':r.song.provisional?'PRACTICE CHART · LOCAL SCORE':'KARAOKE PERFORMANCE'}</small><div class="result-badge"><div class="result-hero">${characterSVG(r.character.id,r.completed?'victory':'idle')}</div><div class="trophy">${r.lives===0?'💔':count>=4?'🏆':'★'}</div></div><h2>${title}</h2><div class="stars cq-festive-stars" aria-label="${count} of 5 stars">${Array.from({length:5},(_,i)=>`<span class="${i<count?'earned':'unearned'}" style="--star-i:${i}">${i<count?'★':'☆'}</span>`).join('')}</div><div class="score arcade-score">${r.points.toLocaleString()}<span> pts</span></div><p>${message}</p><span class="cq-performance-award">★ ${cinematicAward(r,count)}</span>${r.completed?`<div class="cq-ending-title" style="--ending-color:${(CQ_WORLD_EVENTS[r.map?.id]||CQ_WORLD_EVENTS.pinoy).colors[0]}"><span aria-hidden="true">${endingSymbol((CQ_WORLD_EVENTS[r.map?.id]||CQ_WORLD_EVENTS.pinoy).kind)}</span>${esc((CQ_WORLD_EVENTS[r.map?.id]||CQ_WORLD_EVENTS.pinoy).title)}</div>`:''}<p>${r.character.name} · ${r.map?.name||'Paskong Pinoy'} · ${r.song.title}</p></div><div class="cq-result-details"><div class="result-stats"><div><b>${r.lives}/5</b>Lives left</div><div><b>${r.dodges}</b>Obstacles dodged</div><div><b>${r.misses}</b>Obstacles hit</div></div><div class="grade-breakdown">${Object.entries(r.grades).map(([grade,count])=>`<span class="${grade.toLowerCase()}"><b>${count}</b> ${grade}</span>`).join('')}</div><div class="cq-rewards"><span>★ ${r.collectibles||0} collected</span><span>Best streak ${r.bestStreak||0}</span><span>Fever bonus +${r.bonus||0}</span></div>${r.newAchievements?.length?`<div class="cq-unlock-result">★ ACHIEVEMENT: ${r.newAchievements.map(esc).join(' · ')}</div>`:''}<p class="status">${s}% of judged points${r.completed?'':' · Partial quest'}</p>${r.entryId?`<div class="score-saved"><label for="playerName">Player name</label><div class="cq-name-actions"><input id="playerName" maxlength="18" value="${esc(leaderboard.find(e=>e.id===r.entryId)?.name||'PLAYER')}" autocomplete="off"><button class="primary" data-action="save-name">Save name</button><button class="secondary" data-action="name-entry">Keyboard input</button></div><p id="saveStatus">Score saved locally. Edit your name above.</p></div>`:''}</div><div class="cq-result-actions"><button class="primary cq-next" data-action="home">Next player</button><button class="secondary" data-action="retry">Play again</button><button class="secondary" data-action="songs">Change song</button><button class="secondary" data-action="leaderboard">Leaderboard</button><button class="secondary cq-report" data-action="souvenir">Save souvenir</button></div></section></section>`);
 startEndingScene(r);
 if(r.announced)return;r.announced=true;audio.fanfare(count,r.completed);}


function endingSymbol(kind){return ({fireworks:'✶',snow:'❄',gifts:'🎁',candy:'🍬',skyline:'▥',bells:'🔔',lanterns:'🏮',fireflies:'✧',parols:'★',confetti:'✷',mist:'≋',stars:'★'})[kind]||'★';}
function startEndingScene(r){
 const canvas=$('endingCanvas');if(!canvas)return;
 const ctx=canvas.getContext('2d');if(!ctx)return;
 const start=performance.now(),reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const frame=now=>{
  if(screen!=='result'||!canvas.isConnected)return;
  const width=Math.max(1,Math.round(canvas.clientWidth)),height=Math.max(1,Math.round(canvas.clientHeight));
  if(canvas.width!==width||canvas.height!==height){canvas.width=width;canvas.height=height;}
  drawEndingScene(ctx,r.map?.id||'pinoy',reduced?2:(now-start)/1000,width,height,r.completed);
  if(!reduced&&r.completed)endingFrame=requestAnimationFrame(frame);
 };
 frame(start);
}
function savePlayer(value){
 const name=playerName(value);
 const entry=leaderboard.find(e=>e.id===result?.entryId);
 if(entry){leaderboard=saveEntry(leaderboard,{...entry,name});store('cq-leaderboard-v3',leaderboard);}
 if($('saveStatus'))$('saveStatus').textContent='Saved as '+name+'!';
}
function openName(){if(!result?.entryId)return;nameDraft='';nameChar=0;renderName();}
function renderName(){
 page('name',`<section class="panel arcade-board name-panel"><small>HIGH SCORE ENTRY</small><h2>ENTER YOUR NAME</h2><div class="name-preview">${esc(nameDraft||'___')}</div><div class="name-wheel"><button class="secondary" data-action="name-prev">▲</button><strong>${esc(nameChoices[nameChar])}</strong><button class="secondary" data-action="name-next">▼</button></div><button class="primary" data-action="name-confirm">${nameChoices[nameChar]==='DONE'?'Save name':'Select'}</button><button class="secondary" data-action="name-done">Done</button><p>↑ ↓ CHOOSE LETTER · ENTER SELECT</p></section>`);
}
function chooseNameChar(){
 const c=nameChoices[nameChar];if(c==='DONE'){savePlayer(nameDraft);results();return;}
 if(c==='⌫')nameDraft=nameDraft.slice(0,-1);else if(nameDraft.length<18)nameDraft+=c;
 renderName();
}
function showAchievements(){
 stopSession();menuAudio();const ids=Object.keys(bundledTracks);
 page('achievements',`<section class="panel cq-achievements"><small>CAROL QUEST · CHRISTMAS JOURNEY</small><h2>Achievements</h2><div class="cq-rewards"><span>★ ${progress.stars} total stars</span><span>${progress.songs.length} songs completed</span><span>${progress.starsCollected} stars collected</span></div><div class="cq-achievement-list">${CQ_ACHIEVEMENTS.map(x=>`<article class="${x.test(progress,ids)?'earned':''}"><b>${x.test(progress,ids)?'★':'☆'} ${x.name}</b><span>${x.goal}</span><small>${x.test(progress,ids)?'ACHIEVED':'IN PROGRESS'}</small></article>`).join('')}</div><button class="primary" data-action="home">Main menu</button></section>`);
}
function showLeaderboard(){
 stopSession();menuAudio();
 const today=exhibitToday(leaderboard);
 const rows=exhibitRank(today.filter(e=>boardSong==='all'||e.song===boardSong));
 const ranked=rows.filter(e=>e.completed&&e.certainty>=60&&(e.judgedCoverage??0)>=60&&Number.isFinite(e.rankScore));
 const line=(e,i)=>`<tr><td>${String(i+1).padStart(2,'0')}</td><td><b>${esc(e.name)}</b><small>${esc(e.title)} · ${'★'.repeat(Math.max(0,Math.min(5,e.stars||0)))}</small></td><td class="board-pct">${e.rankScore}%<small>${e.points.toLocaleString()} pts · ${e.bestStreak||0} streak</small></td><td>${e.lives}♥</td></tr>`;
 const bestCombo=ranked.reduce((best,e)=>Math.max(best,e.bestStreak||0),0);
 page('leaderboard',`<section class="panel arcade-board"><small>CAROL QUEST · TODAY'S HALL OF FAME</small><h2>Daily leaderboard</h2><div class="board-filter"><button class="secondary" data-action="board-prev">▲</button><strong>${esc(boardSong==='all'?'ALL SONGS':songCatalog.find(e=>e.id===boardSong)?.title||boardSong)}</strong><button class="secondary" data-action="board-next">▼</button></div><p class="board-note">Top 10 · normalized score across songs · Best streak: ${bestCombo}</p><div class="board-scroll"><table><thead><tr><th>RANK</th><th>PLAYER / SONG</th><th>SCORE</th><th>LIVES</th></tr></thead><tbody>${ranked.length?ranked.slice(0,10).map(line).join(''):'<tr><td colspan="4">No qualifying scores today. Start your quest!</td></tr>'}</tbody></table></div><p class="board-note">Completed songs with sufficient judged coverage · local device date · bonuses excluded</p><button class="primary" data-action="home">Main menu</button><p>↑ ↓ Change song · ENTER BACK</p></section>`);
}
function saveSouvenir(){
 const r=result;if(!r)return;
 if(r.entryId&&$('playerName'))savePlayer($('playerName').value);
 const name=leaderboard.find(e=>e.id===r.entryId)?.name||'Guest Caroler';
 const canvas=document.createElement('canvas');canvas.width=1000;canvas.height=680;
 const c=canvas.getContext('2d'),gradient=c.createLinearGradient(0,0,1000,680);gradient.addColorStop(0,'#092822');gradient.addColorStop(1,'#245749');c.fillStyle=gradient;c.fillRect(0,0,1000,680);
 c.strokeStyle='#eac878';c.lineWidth=5;c.strokeRect(30,30,940,620);c.textAlign='center';c.fillStyle='#eac878';c.font='bold 28px system-ui';c.fillText(r.mode==='demo'?'CAROL QUEST · DEMO PERFORMANCE':'CAROL QUEST · CHRISTMAS EXHIBIT',500,90,900);
 const stars=festiveStars(r.score,r.completed,r.judged);c.font='64px system-ui';c.fillText('★'.repeat(stars)+'☆'.repeat(5-stars),500,190);
 c.fillStyle='#fff0d1';c.font='bold 49px system-ui';c.fillText(r.completed?'CONGRATULATIONS!':'GREAT EFFORT!',500,258,910);
 c.font='bold 42px system-ui';c.fillText(name,500,325,860);c.font='24px system-ui';c.fillText(r.song.title+' · '+r.character.name,500,365,860);
 c.fillStyle='#eac878';c.font='bold 40px system-ui';c.fillText(r.points.toLocaleString()+' pts  ·  '+(r.bestStreak||0)+'× streak',500,450,870);
 c.fillStyle='#fff0d1';c.font='24px system-ui';c.fillText(cinematicAward(r,stars),500,545,870);c.fillText('Awit. Saya. Paskong Pinoy. · '+new Date().toLocaleDateString(),500,592,870);
 canvas.toBlob(blob=>{if(!blob)return;const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='carol-quest-souvenir.png';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);},'image/png');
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

function openSettings(){if(screen==='game')return;for(const key of ['master','music','karaoke','effects','voice']){$(key).value=settings[key];$(key+'Out').textContent=`${settings[key]}%`;}for(const key of ['guide','octave'])$(key).checked=settings[key];$('latency').value=settings.latency;$('keyOffset').value=settings.keyOffset;$('keyOffsetOut').textContent=(settings.keyOffset>0?'+':'')+settings.keyOffset;$('betaChallenge').checked=settings.betaChallenge;$('settings').showModal();}
for(const key of ['master','music','karaoke','effects','voice','guide','octave','latency'])$(key).addEventListener('input',()=>{settings[key]=['guide','octave'].includes(key)?$(key).checked:Math.max(0,Math.min(key==='latency'?300:100,Number($(key).value)||0));if($(key+'Out'))$(key+'Out').textContent=`${settings[key]}%`;store('cq-settings',settings);audio.apply();if(previewAudio)previewAudio.volume=settings.master*settings.music/10000;});
function changeKey(value){settings.keyOffset=Math.max(-5,Math.min(5,Math.round(Number(value)||0)));store('cq-settings',settings);
 if($('keyValue'))$('keyValue').textContent=(settings.keyOffset>0?'+':'')+settings.keyOffset;
 $('keyOffset').value=settings.keyOffset;$('keyOffsetOut').textContent=(settings.keyOffset>0?'+':'')+settings.keyOffset;}
$('keyOffset').addEventListener('input',()=>changeKey($('keyOffset').value));
$('betaChallenge').addEventListener('change',()=>{settings.betaChallenge=$('betaChallenge').checked;store('cq-settings',settings);});
document.addEventListener('click',async e=>{
 const button=e.target.closest('[data-action]');if(!button)return;const action=button.dataset.action,id=button.dataset.id;
 // requestPort must stay within a user gesture, so connect is invoked before awaiting sound.
 if(action==='connect'){connectInput();audio.click();return;}
 if(action==='start'){begin();return;}
 if(action==='songs'){chooseSongs();return;}
 if(action==='pick-song'){song=songCatalog.find(s=>s.id===id)||song;importMessage='';chooseSongs();return;}
 if(action==='import-track'){importTrack();audio.click();return;}if(action==='import-timing'){importTiming();audio.click();return;}
 if(action==='connect-buttons'){try{if(!esp.port)await esp.connect();$('espStatus').textContent='ESP32 USB connected. UP / DOWN / OK are active.';}catch(err){$('espStatus').textContent=err.message;}return;}
 try{await audio.unlock();}catch{}audio.click();
 if(screen==='game'&&action==='home'){openQuestExit();return;}
 if(screen==='game'&&action==='settings')return;
 if(screen==='result'&&result?.entryId&&$('playerName')&&['home','leaderboard','songs','retry'].includes(action))savePlayer($('playerName').value);
 switch(action){
 case 'tutorial-next':tutorialStep=Math.min(3,tutorialStep+1);how(false);break;
 case 'tutorial-prev':tutorialStep=Math.max(0,tutorialStep-1);how(false);break;
 case 'souvenir':saveSouvenir();break;
 case 'reconnect-mic':exhibitReconnect();break;
 case 'achievements':showAchievements();break;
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
 case 'pick-character':character=characters.find(c=>c.id===id)||character;chooseCharacters();break;
 case 'pick-song':if(inputBusy)break;song=songCatalog.find(s=>s.id===id)||song;importMessage='';chooseSongs();break;
 case 'key-down':changeKey(settings.keyOffset-1);break;case 'key-up':changeKey(settings.keyOffset+1);break;case 'practice-tone':audio.stopMenu();audio.tone(69,audio.ctx.currentTime+.03,1.2,.18,'sine','music',audio.songNodes);break;
 
 
 case 'import-track':importTrack();break;case 'input':selectSongConfirm();break;
 case 'pick-mode':if(inputBusy)break;mode=id;badge();inputPage();break;
 case 'start':await begin();break;case 'retry':window.speechSynthesis?.cancel();inputPage();break;
 case 'quit':openQuestExit();break;case 'quit-cancel':$('questExit')?.close();break;case 'quit-confirm':if(session?.mode==='esp')esp.send('END');home();break;
 case 'settings':openSettings();break;
 case 'fullscreen':try{if(!document.fullscreenElement)await document.documentElement.requestFullscreen();else await document.exitFullscreen();}catch{}break;
 case 'pitch-report':{if(!result)break;const report={version:'5.17.0',song:result.song.id,provisional:result.song.provisional,mode:result.mode,latency:result.latency,octave:result.octave,keyOffset:result.song.keyOffset,score:result.score,points:result.points,grades:result.grades,accuracy:result.accuracy,participation:result.participation,certainty:result.certainty,activity:result.song.activity,samples:result.diagnostics,gates:result.gateDiagnostics};const url=URL.createObjectURL(new Blob([JSON.stringify(report,null,2)],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download='carol-quest-'+result.song.id+'-pitch-report.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),2000);break;}
 case 'reset-scores':if(confirm('Delete all saved high scores?')){Object.keys(high).forEach(k=>delete high[k]);store('cq-high-v3',high);leaderboard=[];store('cq-leaderboard-v3',leaderboard);if(screen==='songs')chooseSongs();}break;
 }
});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&session){session.lastFrameStall=performance.now();}});
window.addEventListener('pagehide',()=>{mic.stop();esp.close();});
document.addEventListener('cq-playback-error',event=>{
 if(screen==='game'&&session&&(!event.detail||event.detail===audio.songMedia))recoverPlayback(session);
});
for(let i=0;i<42;i++){const f=document.createElement('i');f.className='flake';const size=2+Math.random()*4;f.style.cssText=`left:${Math.random()*100}%;width:${size}px;height:${size}px;animation-duration:${6+Math.random()*9}s;animation-delay:-${Math.random()*15}s`; $('snow').append(f);}
badge();home();
// Browser autoplay rules require the first genuine user interaction. No extra sound button.
function startSound(){if(audio.menuWanted&&!['game','result'].includes(screen))audio.menu();if(!audio.ctx||audio.ctx.state!=='running')audio.unlock().catch(()=>{});}
window.addEventListener('pointerdown',startSound,{capture:true});
window.addEventListener('keydown',startSound,{capture:true});

