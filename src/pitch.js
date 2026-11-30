// YIN-style cumulative mean normalized difference; pitch depends on periodicity,
// not amplitude. RMS only rejects silence / noise below a small signal floor.
export function detectPitch(input, sampleRate){
 const stride=Math.max(1,Math.floor(sampleRate/12000)), rate=sampleRate/stride;
 const n=Math.floor(input.length/stride), data=new Float32Array(n);
 let mean=0;
 for(let i=0;i<n;i++){let s=0;for(let j=0;j<stride;j++)s+=input[i*stride+j];data[i]=s/stride;mean+=data[i];}
 mean/=n;let power=0;for(let i=0;i<n;i++){data[i]-=mean;power+=data[i]*data[i];}
 if(Math.sqrt(power/n)<.0015)return {hz:0,confidence:0};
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
 if(!reference || reference.length<input.length || !rate) return {signal:input,echo:false};
 const n=input.length, stride=8, end=reference.length-n;
 const first=Math.max(0,end-Math.round(rate*.32));
 let power=0,mean=0; for(let i=0;i<n;i+=stride)mean+=input[i];
 mean/=Math.ceil(n/stride);
 for(let i=0;i<n;i+=stride)power+=(input[i]-mean)**2;
 if(power<1e-7)return {signal:input,echo:false};
 let best=0,at=-1,gain=0,refMean=0;
 function compare(k){
  let xy=0,yy=0,ym=0;
  for(let i=0;i<n;i+=stride)ym+=reference[k+i];
  ym/=Math.ceil(n/stride);
  for(let i=0;i<n;i+=stride){const y=reference[k+i]-ym;xy+=(input[i]-mean)*y;yy+=y*y;}
  const corr=yy>1e-8?Math.abs(xy)/Math.sqrt(power*yy):0;
  if(corr>best){best=corr;at=k;gain=xy/yy;refMean=ym;}
 }
 for(let k=first;k<=end;k+=stride)compare(k);
 if(at<0)return {signal:input,echo:false};
 const coarse=at;
 for(let k=Math.max(first,coarse-stride);k<=Math.min(end,coarse+stride);k++)compare(k);
 if(best<.66)return {signal:input,echo:false};
 const signal=Float32Array.from(input,(v,i)=>v-mean-gain*(reference[at+i]-refMean));
 let residual=0;for(const v of signal)residual+=v*v;
 // An almost exact copy of the speaker audio is not a singer.
 const echo=best>.94&&Math.sqrt(residual/n)<Math.max(.003,Math.sqrt(power/Math.ceil(n/stride))*.34);
 return {signal,echo,correlation:best};
}
export class BrowserMic{
 constructor(){this.stream=null;this.analyser=null;this.device='';}
 async connect(ctx,device=''){
   this.stop();
   if(!navigator.mediaDevices?.getUserMedia)throw Error('Microphone needs localhost or HTTPS.');
   this.stream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:false,autoGainControl:false,...(device?{deviceId:{exact:device}}:{})}});
   const track=this.stream.getAudioTracks()[0];
    if(/stereo mix|what u hear|wave out mix|loopback|monitor of/i.test(track?.label||'')){this.stop();throw Error('Select a real microphone, not system audio / Stereo Mix.');}
    this.device=device;this.label=track?.label||'Microphone';this.echoCancellation=track?.getSettings?.().echoCancellation;
    this.source=ctx.createMediaStreamSource(this.stream);this.analyser=ctx.createAnalyser();this.analyser.fftSize=4096;this.buffer=new Float32Array(4096);this.source.connect(this.analyser);this.rate=ctx.sampleRate;
 }
 read(reference=null){
  if(!this.analyser||!this.stream?.getAudioTracks().some(t=>t.readyState==='live'&&!t.muted))return {hz:0,confidence:0,unavailable:true};
  this.analyser.getFloatTimeDomainData(this.buffer);
  const cleaned=removePlaybackEcho(this.buffer,reference,this.rate);
  let power=0;for(const v of cleaned.signal)power+=v*v;
  const rms=Math.sqrt(power/cleaned.signal.length);
  if(cleaned.echo||rms<.0015)return {hz:0,confidence:0,rms,echo:cleaned.echo,silent:true};
  return {...detectPitch(cleaned.signal,this.rate),rms,echo:false,silent:false,correlation:cleaned.correlation??0};
 }
 stop(){this.stream?.getTracks().forEach(t=>t.stop());this.source?.disconnect();this.stream=null;this.analyser=null;}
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
 if(reading.confidence<.62)return {state:'unknown',note:primary,error:null};
 const error=n=>{let e=1200*Math.log2(reading.hz/n.freq);return octave?((e+600)%1200+1200)%1200-600:e;};
 const candidates=[primary,...song.notes.filter(n=>n!==primary&&n.start<t+window&&n.end>t-window&&!song.instrumentals.some(r=>n.start<r.end&&n.end>r.start))];
 let note=primary,err=error(primary);
 // Only forgive the neighbouring note at a transition, not throughout a phrase.
 for(const n of candidates.slice(1)){const e=error(n);if(Math.abs(e)<Math.abs(err)){note=n;err=e;}}
 return {state:Math.abs(err)<=tolerance?'good':'bad',note,error:err,primary};
}
// Keep chart uncertainty separate from actual absence of singing. A single
// guessed note or a brief microphone dropout must not cost a heart.
export function gateOutcome(e,provisional=false){
 if(!e)return 'safe';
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
export function recordGate(e,state,dt){
 dt=Math.max(0,Math.min(.12,dt));if(!['good','bad','unknown','missing'].includes(state))return e;
 e[state]+=dt;
 e.runGood=state==='good'?e.runGood+dt:0;
 e.runBad=state==='bad'?e.runBad+dt:0;
 e.runMissing=state==='missing'?e.runMissing+dt:0;
 e.bestGood=Math.max(e.bestGood,e.runGood);e.bestBad=Math.max(e.bestBad,e.runBad);
 e.bestMissing=Math.max(e.bestMissing,e.runMissing);return e;
}
export function newGateEvidence(){return {good:0,bad:0,unknown:0,missing:0,runGood:0,runBad:0,runMissing:0,bestGood:0,bestBad:0,bestMissing:0};}
export function performanceScore(e){
 const voiced=e.good+e.bad, known=voiced+e.missing, total=known+e.unknown;
 const pct=(n,d)=>d>0?Math.round(Math.min(1,n/d)*100):0;
 // Unknown readings are not automatically counted as wrong notes.
 // Silence is included in the denominator; low certainty runs are not ranked.
 return {score:pct(e.good,known),accuracy:pct(e.good,voiced),participation:pct(voiced,total),certainty:pct(known,total),seconds:total};
}
