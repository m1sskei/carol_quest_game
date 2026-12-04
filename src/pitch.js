// YIN-style cumulative mean normalized difference; pitch depends on periodicity,
// not amplitude. RMS only rejects silence / noise below a small signal floor.
export function detectPitch(input, sampleRate){
 const stride=Math.max(1,Math.floor(sampleRate/12000)), rate=sampleRate/stride;
 const n=Math.floor(input.length/stride), data=new Float32Array(n);
 let mean=0;
 for(let i=0;i<n;i++){let s=0;for(let j=0;j<stride;j++)s+=input[i*stride+j];data[i]=s/stride;mean+=data[i];}
 mean/=n;let power=0;for(let i=0;i<n;i++){data[i]-=mean;power+=data[i]*data[i];}
 if(Math.sqrt(power/n)<.0008)return {hz:0,confidence:0};
 const min=Math.max(2,Math.floor(rate/1000)), max=Math.min(Math.floor(rate/65),Math.floor(n/2)-2);
 if(max<=min)return {hz:0,confidence:0};
 const diff=new Float32Array(max+2);let sum=0,chosen=0,best=1,bestLag=0;
 for(let lag=1;lag<=max;lag++){
   let v=0;for(let j=0;j<n-max;j++){const delta=data[j]-data[j+lag];v+=delta*delta;}
   sum+=v;diff[lag]=sum? v*lag/sum:1;
   if(lag>=min&&diff[lag]<best){best=diff[lag];bestLag=lag;}
 }
 for(let lag=min;lag<max;lag++){if(diff[lag]<.16){while(lag<max-1&&diff[lag+1]<diff[lag])lag++;chosen=lag;break;}}
 if(!chosen&&best<.25)chosen=bestLag;
 if(!chosen)return {hz:0,confidence:0};
 const a=diff[chosen-1],b=diff[chosen],c=diff[chosen+1],den=a-2*b+c;
 const refined=chosen+(chosen>1&&chosen<max&&Math.abs(den)>1e-8?Math.max(-.5,Math.min(.5,(a-c)/(2*den))):0);
 return {hz:rate/refined,confidence:1-b};
}
// Reject a time-aligned copy of the backing track before pitch estimation.
export function removePlaybackEcho(input, reference, rate) {
 if(!reference || reference.length<input.length || !rate) return {signal:input,echo:false,correlation:0};
 const n=input.length,stride=8,end=reference.length-n,first=Math.max(0,end-Math.round(rate*.32));
 const signal=Float32Array.from(input);const count=Math.ceil(n/stride);
 const energy=v=>{let p=0;for(let i=0;i<n;i++)p+=v[i]*v[i];return Math.sqrt(p/n);};
 const original=energy(signal);if(original<.0008)return {signal,echo:false,correlation:0};
 let peak=0;const taps=[];
 // Repeated least-squares subtraction handles several delayed reflections.
 for(let pass=0;pass<5;pass++){
  let power=0,mean=0;for(let i=0;i<n;i+=stride)mean+=signal[i];mean/=count;
  for(let i=0;i<n;i+=stride)power+=(signal[i]-mean)**2;
  if(power<1e-7)break;
  let best=0,at=-1,gain=0,refMean=0;
  function compare(k){let xy=0,yy=0,ym=0;
   for(let i=0;i<n;i+=stride){const y=reference[k+i];ym+=y;xy+=(signal[i]-mean)*y;yy+=y*y;}
   yy-=ym*ym/count;ym/=count;
   const corr=yy>1e-8?Math.abs(xy)/Math.sqrt(power*yy):0;
   if(corr>best){best=corr;at=k;gain=xy/yy;refMean=ym;}
  }
  for(let k=first;k<=end;k+=4)compare(k);
  const coarse=at;if(at<0)break;
  for(let k=Math.max(first,coarse-stride);k<=Math.min(end,coarse+stride);k++)compare(k);
  peak=Math.max(peak,best);
  if(best<(pass===0?.48:.30))break;
  if(taps.some(t=>Math.abs(t.at-at)<3))break;
  taps.push({at,gain,mean:refMean});
  // Refit all chosen paths together, using the original signal, not only the
  // current residual. A room can have multiple delayed copies of the same song.
  let inputMean=0;for(let i=0;i<n;i+=stride)inputMean+=input[i];inputMean/=count;
  const m=taps.length,mat=Array.from({length:m},()=>new Float64Array(m+1));
  for(let i=0;i<n;i+=stride){const ys=taps.map(t=>reference[t.at+i]-t.mean);
   for(let j=0;j<m;j++){mat[j][m]+=ys[j]*(input[i]-inputMean);for(let k=0;k<m;k++)mat[j][k]+=ys[j]*ys[k];}}
  for(let j=0;j<m;j++)mat[j][j]+=1e-7;
  for(let j=0;j<m;j++){let p=j;for(let k=j+1;k<m;k++)if(Math.abs(mat[k][j])>Math.abs(mat[p][j]))p=k;
   [mat[p],mat[j]]=[mat[j],mat[p]];const d=mat[j][j];if(Math.abs(d)<1e-10)continue;
   for(let k=j;k<=m;k++)mat[j][k]/=d;
   for(let k=0;k<m;k++)if(k!==j){const w=mat[k][j];for(let z=j;z<=m;z++)mat[k][z]-=w*mat[j][z];}}
  for(let j=0;j<m;j++)taps[j].gain=mat[j][m];
  for(let i=0;i<n;i++){let v=input[i]-inputMean;for(const tap of taps)v-=tap.gain*(reference[tap.at+i]-tap.mean);signal[i]=v;}
  if(energy(signal)<.0015)break;
 }
 const rms=energy(signal);
 const echo=peak>=.48&&rms<.0018;
 return {signal,echo,correlation:peak};
}
// Keep the expensive echo correlation and YIN calculation off the animation thread.
export function analyzeMic(input,reference,rate,noiseFloor=0){
 const cleaned=removePlaybackEcho(input,reference,rate);
 // High-pass rumble / mains hum and low-pass hiss before periodicity detection.
 const filtered=new Float32Array(cleaned.signal.length);
 const hp=Math.exp(-2*Math.PI*75/rate),lp=1-Math.exp(-2*Math.PI*3200/rate);
 let prev=0,high=0,low=0,power=0;
 for(let i=0;i<filtered.length;i++){
  const v=cleaned.signal[i];high=hp*(high+v-prev);prev=v;low+=lp*(high-low);
  filtered[i]=low;power+=low*low;
 }
 const rms=Math.sqrt(power/Math.max(1,filtered.length));
 const floor=Math.max(.0015,Math.min(.008,noiseFloor*1.65));
 const pitch=detectPitch(filtered,rate);
 const voiced=!cleaned.echo&&rms>=floor&&pitch.hz>=75&&pitch.hz<=1000&&pitch.confidence>=.82;
 // Nonperiodic noise is not singing; it cannot earn a score or hide silence.
 return {hz:voiced?pitch.hz:0,confidence:voiced?pitch.confidence:0,rms,echo:cleaned.echo,
  silent:!voiced,noise:!voiced&&!cleaned.echo&&rms>=.0015,
  noiseSample:!cleaned.echo&&(!pitch.hz||pitch.confidence<.65),correlation:cleaned.correlation??0};
}
export class BrowserMic{
 constructor(){this.stream=null;this.analyser=null;this.device='';this.noiseFloor=0;}
 async connect(ctx,device=''){
   this.stop();
   if(!navigator.mediaDevices?.getUserMedia)throw Error('Microphone needs localhost or HTTPS.');
   this.stream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,autoGainControl:false,...(device?{deviceId:{exact:device}}:{})}});
   const track=this.stream.getAudioTracks()[0];
    if(/stereo mix|what u hear|wave out mix|loopback|monitor of/i.test(track?.label||'')){this.stop();throw Error('Select a real microphone, not system audio / Stereo Mix.');}
    this.device=device;this.label=track?.label||'Microphone';this.echoCancellation=track?.getSettings?.().echoCancellation;
    this.source=ctx.createMediaStreamSource(this.stream);this.analyser=ctx.createAnalyser();this.analyser.fftSize=4096;this.buffer=new Float32Array(4096);this.source.connect(this.analyser);this.rate=ctx.sampleRate;
 }
 read(reference=null){
  if(!this.analyser||!this.stream?.getAudioTracks().some(t=>t.readyState==='live'&&!t.muted))return {hz:0,confidence:0,unavailable:true};
  this.analyser.getFloatTimeDomainData(this.buffer);
  return this.acceptNoise(analyzeMic(this.buffer,reference,this.rate,this.noiseFloor));
 }
 async calibrate(duration=1000){
  const samples=[],source=this.stream,deadline=performance.now()+duration;
  while(this.stream===source&&this.analyser&&performance.now()<deadline){
   const reading=this.read();if(reading.noiseSample&&Number.isFinite(reading.rms))samples.push(reading.rms);
   await new Promise(resolve=>setTimeout(resolve,80));
  }
  if(this.stream!==source||!this.analyser)return false;
  if(samples.length<3)return false;
  samples.sort((a,b)=>a-b);this.noiseFloor=Math.min(.012,samples[Math.floor(samples.length*.6)]);return true;
 }
 acceptNoise(reading){
  if(reading.noiseSample&&Number.isFinite(reading.rms))this.noiseFloor=.90*this.noiseFloor+.10*Math.min(.012,reading.rms);
  return reading;
 }
 readAsync(reference=null){
  if(!this.analyser||!this.stream?.getAudioTracks().some(t=>t.readyState==='live'&&!t.muted))return {hz:0,confidence:0,unavailable:true};
  if(this.workerFailed||typeof Worker!=='function')return this.read(reference);
  if(!this.worker){
   try{
    const code=[detectPitch,removePlaybackEcho,analyzeMic].map(fn=>fn.toString()).join('\n')+'\nself.onmessage=({data:m})=>{self.postMessage({...analyzeMic(m.input,m.reference,m.rate,m.noiseFloor),captured:m.captured});};';
    const url=URL.createObjectURL(new Blob([code],{type:'text/javascript'}));
    this.worker=new Worker(url);this.workerUrl=url;
    this.worker.onmessage=({data})=>{if(this.workerUrl){URL.revokeObjectURL(this.workerUrl);this.workerUrl=null;}this.pending=false;this.latest=this.acceptNoise(data);};
    this.worker.onerror=()=>{if(this.workerUrl){URL.revokeObjectURL(this.workerUrl);this.workerUrl=null;}this.worker?.terminate();this.worker=null;this.pending=false;this.workerFailed=true;};
   }catch{this.workerFailed=true;return this.read(reference);}
  }
  const result=this.latest;this.latest=null;
  if(!this.pending){
   this.analyser.getFloatTimeDomainData(this.buffer);
   const input=this.buffer.slice(),ref=reference?.slice()??null;
   this.pending=true;this.worker.postMessage({input,reference:ref,rate:this.rate,noiseFloor:this.noiseFloor,captured:performance.now()},ref?[input.buffer,ref.buffer]:[input.buffer]);
  }
  return result;
 }

 stop(){this.noiseFloor=0;if(this.workerUrl){URL.revokeObjectURL(this.workerUrl);this.workerUrl=null;}this.worker?.terminate();this.worker=null;this.pending=false;this.latest=null;this.workerFailed=false;this.stream?.getTracks().forEach(t=>t.stop());this.source?.disconnect();this.stream=null;this.analyser=null;}
}
export class EspInput{
 constructor(){this.port=null;this.reader=null;this.latest={hz:0,confidence:0};this.at=0;this.ready=false;this.generation=0;this.onButton=null;}
 async connect(){
   if(!navigator.serial)throw Error('Use Chrome or Edge on localhost for ESP USB serial.');
   if(this.port)await this.close();const token=++this.generation;
   this.port=await navigator.serial.requestPort();
   await this.port.open({baudRate:115200});this.ready=false;
   this.reader=this.port.readable.getReader();this.loop(token,this.reader);
 }
 async loop(token,reader){
   const decoder=new TextDecoder();let buffer='';
   try{while(token===this.generation){const {value,done}=await reader.read();if(done)break;buffer+=decoder.decode(value,{stream:true});
   let newline;while((newline=buffer.indexOf('\n'))>=0){const line=buffer.slice(0,newline);buffer=buffer.slice(newline+1);try{const msg=JSON.parse(line);if(msg.type==='button'&&['UP','DOWN','OK'].includes(msg.key))this.onButton?.(msg.key);if(msg.type==='pitch'&&Number.isFinite(msg.hz)&&Number.isFinite(msg.confidence)&&msg.hz>=0&&msg.hz<=2000&&msg.confidence>=0&&msg.confidence<=1){this.ready=true;this.latest={hz:msg.hz,confidence:msg.confidence};this.at=performance.now();}}catch{}}if(buffer.length>8192)buffer='';}}
   catch{}finally{try{reader.releaseLock();}catch{}if(token===this.generation){this.ready=false;this.reader=null;try{await this.port?.close();}catch{}this.port=null;}}
 }
 read(){return this.ready&&performance.now()-this.at<400?this.latest:{hz:0,confidence:0,unavailable:true};}
 async send(event){if(!this.port?.writable||this.port.writable.locked)return;const writer=this.port.writable.getWriter();try{await writer.write(new TextEncoder().encode(event+'\n'));}catch{}finally{writer.releaseLock();}}
 async close(){++this.generation;this.ready=false;this.at=0;if(this.reader){try{await this.reader.cancel();}catch{}this.reader=null;}if(this.port){try{await this.port.close();}catch{}this.port=null;}}
}

/* Octave-aware judging; rest and unavailable inputs are distinct from missing vocals. */
export function pitchMatch(song,t,reading,tolerance,octave=true,window=.13){
 const primary=song.notes.find(n=>t>=n.start&&t<n.end);
 if(!primary||song.instrumentals.some(r=>t>=r.start&&t<r.end))return {state:'rest',note:null,error:null};
 if(reading.unavailable)return {state:'unavailable',note:primary,error:null};
 if(reading.echo)return {state:'missing',note:primary,error:null};
 if(reading.silent)return {state:reading.noise?'unknown':'missing',note:primary,error:null};
 if(!Number.isFinite(reading.hz)||reading.hz<=0){
  return {state:reading.silent===false||reading.rms>=.0015?'unknown':'missing',note:primary,error:null};
 }
 if(!Number.isFinite(reading.confidence)||reading.confidence<.48)return {state:'unknown',note:primary,error:null};
 const error=n=>{let e=1200*Math.log2(reading.hz/n.freq);return octave?((e+600)%1200+1200)%1200-600:e;};
 const active=song.activity?.find(r=>t>=r.start&&t<r.end);
 const candidates=[primary,...song.notes.filter(n=>n!==primary&&n.start<t+window&&n.end>t-window&&
  (active ? n.start<active.end&&n.end>active.start : !song.instrumentals.some(r=>n.start<r.end&&n.end>r.start)))];
 let note=primary,err=error(primary);
 // Only forgive the neighbouring note at a transition, not throughout a phrase.
 for(const n of candidates.slice(1)){const e=error(n);if(Math.abs(e)<Math.abs(err)){note=n;err=e;}}
 return {state:Math.abs(err)<=tolerance+1e-7?'good':'bad',note,error:err,primary};
}
// Keep chart uncertainty separate from actual absence of singing. A single
// guessed note or a brief microphone dropout must not cost a heart.
// Shared scoring policy for microphone, ESP32 and demo mode.
// Cents are hundredths of a semitone. The wide GOOD tier is intentionally forgiving.
export const CAROL_SCORING=Object.freeze({perfect:50,great:200,good:450,sustain:.80,minGood:.12,points:{PERFECT:100,GREAT:75,GOOD:40,MISS:0},penalty:20});
export function pitchGrade(error){
 if(!Number.isFinite(error))return 'MISS';
 const cents=Math.abs(error)-1e-7;
 return cents<=CAROL_SCORING.perfect?'PERFECT':cents<=CAROL_SCORING.great?'GREAT':cents<=CAROL_SCORING.good?'GOOD':'MISS';
}
export function gateOutcome(e, provisional=false, requireVoice=false, expectedSeconds=null){
 if(!e)return 'safe';
 const total=e.good+e.bad+e.missing+e.unknown;
 if(total<.40-1e-6)return e.good>=CAROL_SCORING.minGood-1e-6?'success':'safe';
 const threshold=CAROL_SCORING.sustain-1e-6;
 // Accepted singing has priority over older bad frames. Never punish a
 // gate that already has a meaningful accepted run.
 if(e.good>=CAROL_SCORING.minGood-1e-6)return 'success';
 // Only a sustained, current run is punitive; historical peaks and noisy
 // frames cannot independently cost a heart.
 const compact=Number.isFinite(expectedSeconds)&&expectedSeconds<.90&&total>=Math.max(.48,expectedSeconds*.72);
 const silent=(e.runMissing>=threshold&&e.missing/total>=.65)||
  (e.missing>=threshold&&e.missing/total>=.85&&e.runMissing>=.25)||
  (compact&&e.runMissing>=.48&&e.missing/total>=.90);
 const severe=(e.runSevere>=threshold&&e.severe/total>=.65)||
  (e.severe>=threshold&&e.severe/total>=.85&&e.runSevere>=.35)||
  (compact&&e.runSevere>=.48&&e.severe/total>=.90);
 if(silent||severe)return 'hit';
 return 'safe';
}
export function gateGrade(e){
 if(!e||e.good<=0)return 'GOOD';
 const perfect=e.perfectTime||0,great=e.greatTime||0;
 if(perfect/e.good>=.75)return 'PERFECT';
 if((perfect+great)/e.good>=.55)return 'GREAT';
 return 'GOOD';
}
export function newGateEvidence(){
 return {good:0,bad:0,unknown:0,missing:0,runGood:0,runBad:0,runMissing:0,bestGood:0,bestBad:0,bestMissing:0,severe:0,runSevere:0,bestSevere:0,perfectTime:0,greatTime:0,goodTime:0};
}
export function recordGate(e,state,dt,error=null){
 dt=Math.max(0,Math.min(.12,dt));
 // Use the same grade boundaries even when a caller supplies a stricter pitchMatch tolerance.
 if((state==='good'||state==='bad')&&Number.isFinite(error))state=pitchGrade(error)==='MISS'?'bad':'good';
 if(!['good','bad','unknown','missing'].includes(state)){
  e.runGood=e.runBad=e.runMissing=e.runSevere=0;return e;
 }
 e[state]+=dt;
 if(state==='good'){
  const grade=Number.isFinite(error)?pitchGrade(error):'PERFECT';
  if(grade==='PERFECT')e.perfectTime+=dt;
  else if(grade==='GREAT')e.greatTime+=dt;
  else e.goodTime+=dt;
 }
 const severe=state==='bad';
 e.severe+=severe?dt:0;
 e.runSevere=severe?e.runSevere+dt:0;
 e.bestSevere=Math.max(e.bestSevere,e.runSevere);
 e.runGood=state==='good'?e.runGood+dt:0;
 e.runBad=state==='bad'?e.runBad+dt:0;
 e.runMissing=state==='missing'?e.runMissing+dt:0;
 e.bestGood=Math.max(e.bestGood,e.runGood);e.bestBad=Math.max(e.bestBad,e.runBad);
 e.bestMissing=Math.max(e.bestMissing,e.runMissing);return e;
}
// A short crack, breath or uncertain sample cannot turn the lights red.
export function carolFeedback(previous,state,dt,error=null){
 const next={...previous};
 if(state==='good'){
  next.goodRun=(next.goodRun||0)+dt;next.badRun=0;next.neutralRun=0;next.badKind=null;
  next.feedback='good';next.liveGrade=pitchGrade(error);
 }else if(state==='bad'||state==='missing'){
  const kind=state==='missing'?'missing':'off-key';
  next.badRun=(next.badKind===kind?next.badRun||0:0)+dt;
  next.badKind=kind;next.goodRun=0;next.neutralRun=0;
  next.feedback=next.badRun>=CAROL_SCORING.sustain-1e-6?'bad':kind==='off-key'?'good':next.feedback==='good'?'good':'idle';
  next.liveGrade=kind==='missing'?'SING NOW':next.feedback==='bad'?'ADJUST PITCH':'KEEP SINGING';
 }else{
  next.goodRun=0;next.badRun=0;next.badKind=null;
  next.neutralRun=(next.neutralRun||0)+dt;
  if(state==='rest'||state==='unavailable'||next.neutralRun>=CAROL_SCORING.sustain){
   next.feedback='idle';next.liveGrade=null;
  }else if(next.feedback==='bad'){
   next.feedback='idle';next.liveGrade=null;
  }
 }
 return next;
}
export function performanceScore(e){
 const voiced=e.good+e.bad,known=voiced+e.missing,total=known+e.unknown;
 const pct=(n,d)=>d>0?Math.round(Math.min(1,n/d)*100):0;
 const perfect=e.perfectTime||0,great=e.greatTime||0;
 const good=Math.max(0,e.good-perfect-great);
 const earned=perfect+great*CAROL_SCORING.points.GREAT/100+good*CAROL_SCORING.points.GOOD/100;
 return {score:pct(earned,known),accuracy:pct(earned,voiced),participation:pct(voiced,total),certainty:pct(known,total),seconds:total};
}

// The HUD and results share the exact awarded gate points. Protected gaps never add a grade.
export function carolResultScore(points, gates){
 const grades={PERFECT:0,GREAT:0,GOOD:0,MISS:0};
 if((gates||[]).some(gate=>gate.grade==='SHIELDED'))grades.SHIELDED=0;
 for(const gate of gates||[])if(Object.hasOwn(grades,gate.grade))grades[gate.grade]++;
 const judged=Object.values(grades).reduce((sum,n)=>sum+n,0);
 const net=Number.isFinite(Number(points))?Number(points):0;
 return {points:net,grades,judged,score:judged?Math.max(0,Math.min(100,Math.round(net/(judged*CAROL_SCORING.points.PERFECT)*100))):0};
}

// v5.11.4: presentation only. The award is a real obstacle event, never a live pitch grade.
export function questGuidance({ready=false,rest=false,pause=false,inputLost=false,voiceState,feedback,badKind,badRun=0,preVocal=false,voiced=false}={}){
 if(inputLost||voiceState==='unavailable')return {state:'input',label:'Mic disconnected',prompt:'Reconnect microphone'};
 if(ready||preVocal)return {state:'ready',label:'Get ready',prompt:'Sing when the lyrics begin'};
 if(rest||pause)return {state:'rest',label:'Music playing',prompt:'Wait for the next lyric'};
 if(voiceState==='good'||voiceState==='bad'||voiced){
  return {state:feedback==='bad'&&badKind==='off-key'&&badRun>=CAROL_SCORING.sustain?'bad':'good',label:'Keep singing',prompt:'Voice detected'};
 }
 if(voiceState==='missing'||badKind==='missing')return {state:badKind==='missing'&&badRun>=CAROL_SCORING.sustain?'bad':'listen',label:'Sing now',prompt:'No singing detected'};
 return {state:'listen',label:'Sing now',prompt:'Waiting for clear singing'};
}
export function stableQuestGuidance(previous,next,now){
 // Countdown and hardware states are immediate. Hold ambiguous voice transitions
 // briefly; a confirmed voice returning after silence is shown promptly.
 if(!previous||['ready','rest','input'].includes(next.state)||['ready','rest','input'].includes(previous.value.state))
  return {value:next,since:now,pending:null};
 if(previous.value.label===next.label)return {...previous,value:next,pending:null};
 const pending=previous.pending?.value.label===next.label?{...previous.pending,value:next}:{value:next,since:now};
 const delay=next.label==='Sing now'?240:80;
 return now-pending.since>=delay?{value:next,since:now,pending:null}:{...previous,pending};
}
