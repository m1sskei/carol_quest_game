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
export function analyzeMic(input,reference,rate){
 const cleaned=removePlaybackEcho(input,reference,rate);
 let power=0;for(const v of cleaned.signal)power+=v*v;
 const rms=Math.sqrt(power/cleaned.signal.length);
 if(cleaned.echo||rms<.0008)return {hz:0,confidence:0,rms,echo:cleaned.echo,silent:true};
 const pitch=detectPitch(cleaned.signal,rate);
 // No periodic voice is not a matching note. A residual correlated with the backing track is not a singer.
 return {...pitch,rms,echo:false,silent:!pitch.hz&&rms<.0025,correlation:cleaned.correlation??0};
}
export class BrowserMic{
 constructor(){this.stream=null;this.analyser=null;this.device='';}
 async connect(ctx,device=''){
   this.stop();
   if(!navigator.mediaDevices?.getUserMedia)throw Error('Microphone needs localhost or HTTPS.');
   this.stream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,autoGainControl:true,...(device?{deviceId:{exact:device}}:{})}});
   const track=this.stream.getAudioTracks()[0];
    if(/stereo mix|what u hear|wave out mix|loopback|monitor of/i.test(track?.label||'')){this.stop();throw Error('Select a real microphone, not system audio / Stereo Mix.');}
    this.device=device;this.label=track?.label||'Microphone';this.echoCancellation=track?.getSettings?.().echoCancellation;
    this.source=ctx.createMediaStreamSource(this.stream);this.analyser=ctx.createAnalyser();this.analyser.fftSize=4096;this.buffer=new Float32Array(4096);this.source.connect(this.analyser);this.rate=ctx.sampleRate;
 }
 read(reference=null){
  if(!this.analyser||!this.stream?.getAudioTracks().some(t=>t.readyState==='live'&&!t.muted))return {hz:0,confidence:0,unavailable:true};
  this.analyser.getFloatTimeDomainData(this.buffer);
  return analyzeMic(this.buffer,reference,this.rate);
 }
 readAsync(reference=null){
  if(!this.analyser||!this.stream?.getAudioTracks().some(t=>t.readyState==='live'&&!t.muted))return {hz:0,confidence:0,unavailable:true};
  if(this.workerFailed||typeof Worker!=='function')return this.read(reference);
  if(!this.worker){
   try{
    const code=[detectPitch,removePlaybackEcho,analyzeMic].map(fn=>fn.toString()).join('\n')+'\nself.onmessage=({data:m})=>{self.postMessage({...analyzeMic(m.input,m.reference,m.rate),captured:m.captured});};';
    const url=URL.createObjectURL(new Blob([code],{type:'text/javascript'}));
    this.worker=new Worker(url);this.workerUrl=url;
    this.worker.onmessage=({data})=>{if(this.workerUrl){URL.revokeObjectURL(this.workerUrl);this.workerUrl=null;}this.pending=false;this.latest=data;};
    this.worker.onerror=()=>{if(this.workerUrl){URL.revokeObjectURL(this.workerUrl);this.workerUrl=null;}this.worker?.terminate();this.worker=null;this.pending=false;this.workerFailed=true;};
   }catch{this.workerFailed=true;return this.read(reference);}
  }
  const result=this.latest;this.latest=null;
  if(!this.pending){
   this.analyser.getFloatTimeDomainData(this.buffer);
   const input=this.buffer.slice(),ref=reference?.slice()??null;
   this.pending=true;this.worker.postMessage({input,reference:ref,rate:this.rate,captured:performance.now()},ref?[input.buffer,ref.buffer]:[input.buffer]);
  }
  return result;
 }

 stop(){if(this.workerUrl){URL.revokeObjectURL(this.workerUrl);this.workerUrl=null;}this.worker?.terminate();this.worker=null;this.pending=false;this.latest=null;this.workerFailed=false;this.stream?.getTracks().forEach(t=>t.stop());this.source?.disconnect();this.stream=null;this.analyser=null;}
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
 if(reading.silent||reading.echo)return {state:'missing',note:primary,error:null};
 if(!Number.isFinite(reading.hz)||reading.hz<=0){
  return {state:reading.silent===false||reading.rms>=.0015?'unknown':'missing',note:primary,error:null};
 }
 if(reading.confidence<.48)return {state:'unknown',note:primary,error:null};
 const error=n=>{let e=1200*Math.log2(reading.hz/n.freq);return octave?((e+600)%1200+1200)%1200-600:e;};
 const active=song.activity?.find(r=>t>=r.start&&t<r.end);
 const candidates=[primary,...song.notes.filter(n=>n!==primary&&n.start<t+window&&n.end>t-window&&
  (active ? n.start<active.end&&n.end>active.start : !song.instrumentals.some(r=>n.start<r.end&&n.end>r.start)))];
 let note=primary,err=error(primary);
 // Only forgive the neighbouring note at a transition, not throughout a phrase.
 for(const n of candidates.slice(1)){const e=error(n);if(Math.abs(e)<Math.abs(err)){note=n;err=e;}}
 return {state:Math.abs(err)<=tolerance?'good':'bad',note,error:err,primary};
}
// Keep chart uncertainty separate from actual absence of singing. A single
// guessed note or a brief microphone dropout must not cost a heart.
export function gateOutcome(e,provisional=false,requireVoice=false){
 if(!e)return 'safe';
 if(requireVoice){
  const voiced=e.good+e.bad, total=voiced+e.missing+e.unknown;
  // Missing packets and low-confidence notes are NOT evidence of silence.
  if(total<.40)return 'safe';
  if(e.good/total>=.60)return 'success';
  // A genuine matched note or recovery overrides questionable earlier data.
  if(e.runGood>=.12||e.bestGood>=.22||e.good/Math.max(voiced,.001)>=.28)return 'safe';
  // Only a sustained, confidently silent phrase or major sustained detuning
  // can take a life. Uncertain frames break the continuous-error run.
  if(e.missing>=.45&&e.bestMissing>=.30&&e.missing/total>=.78)return 'hit';
  // A completely silent challenge can contain brief chart gaps; do not reward
  // it just because the final sample was a protected breath.
  if(e.missing>=.85&&e.bestMissing>=.40&&e.missing/total>=.95&&voiced<=.05)return 'hit';
  const severe=e.severe||0,longest=e.bestSevere||0;
  if(voiced>=.65&&severe>=.65&&longest>=.40&&
     severe/Math.max(voiced,.001)>=.78&&severe/total>=.65)return 'hit';
  return 'safe';
 }

 const voiced=e.good+e.bad, total=voiced+e.missing+e.unknown;
 if(total<.22)return 'safe';
 const known=voiced+e.missing;
 if(e.good/total>=.60)return 'success';
 // Genuine sustained silence is still a miss, not a free pass.
 if(e.missing>=.30&&e.missing/total>=.55&&e.bestMissing>=.25)return 'hit';
 if(provisional){
  // Protect a recovered in-tune phrase; require substantial, reliable mismatch.
  if(e.runGood>=.15||e.good/Math.max(voiced,.001)>=.40)return 'safe';
  if(e.bad>=.40&&e.bad/total>=.60&&e.bad/Math.max(voiced,.001)>=.75
    &&e.bestBad>=.25&&e.runBad>=.15)return 'hit';
 }else{
  if(e.runGood>=.15)return 'safe';
  if(e.bad>=.28&&e.bad/total>=.50&&e.bestBad>=.15&&e.runBad>=.10)return 'hit';
 }
 return 'safe';
}
export function recordGate(e,state,dt,error=null){
 dt=Math.max(0,Math.min(.12,dt));
 if(!['good','bad','unknown','missing'].includes(state)){
  e.runGood=e.runBad=e.runMissing=e.runSevere=0;return e;
 }
 e[state]+=dt;
 if(state==='bad'&&Number.isFinite(error)&&Math.abs(error)<=480)e.nearBad=(e.nearBad||0)+dt;
 const severe=state==='bad'&&Number.isFinite(error)&&Math.abs(error)>=340;
 e.severe=(e.severe||0)+(severe?dt:0);
 e.runSevere=severe?(e.runSevere||0)+dt:0;
 e.bestSevere=Math.max(e.bestSevere||0,e.runSevere);
 e.runGood=state==='good'?e.runGood+dt:0;
 e.runBad=state==='bad'?e.runBad+dt:0;
 e.runMissing=state==='missing'?e.runMissing+dt:0;
 e.bestGood=Math.max(e.bestGood,e.runGood);e.bestBad=Math.max(e.bestBad,e.runBad);
 e.bestMissing=Math.max(e.bestMissing,e.runMissing);return e;
}
export function newGateEvidence(){return {good:0,bad:0,unknown:0,missing:0,runGood:0,runBad:0,runMissing:0,bestGood:0,bestBad:0,bestMissing:0,severe:0,runSevere:0,bestSevere:0};}
export function performanceScore(e){
 const voiced=e.good+e.bad, known=voiced+e.missing, total=known+e.unknown;
 const pct=(n,d)=>d>0?Math.round(Math.min(1,n/d)*100):0;
 // Unknown readings are not automatically counted as wrong notes.
 // Silence is included in the denominator; low certainty runs are not ranked.
 // A sung near-match earns partial credit; only a genuinely far-off note
 // or sustained silence should keep the score low. Unknown mic frames remain neutral.
 const nearCredit=Math.min(e.bad,e.nearBad||0)*0.60;
 const earned=e.good+nearCredit;
 return {score:pct(earned,known),accuracy:pct(earned,voiced),participation:pct(voiced,total),certainty:pct(known,total),seconds:total};
}
