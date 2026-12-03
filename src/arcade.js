// v3.9: independent, source-video rest exclusions. Explicit cue overrides every inferred note/highlight.
export const sourceRestBlocks = {"silent":[[0,23.8],[66.4,71.6],[113.6,119.4],[161.6,167.2],[209.8,9999]],"twelve":[[0,15.6],[253.6,9999]],"jingle":[[0,18],[54.4,59.4],[102.4,9999]],"wish":[[0,14.4],[108.2,9999]],"joy":[[0,13.2],[101.6,9999]],"feliz":[[0,22.2],[188.4,9999]],"pasko":[[0,11.4],[43.8,45.8],[60.6,61.6],[101.2,9999]],"bahay":[[0,14.2],[73.2,9999]],"all-i-want":[[0,20.6],[251.2,9999]],"star":[[0,51],[122.2,132.8],[317,9999]],"sana":[[0,35],[101.5,111.5],[208.8,222.0],[230.2,9999]]};
export function protectedRests(song){
 return (sourceRestBlocks[song.id]||[]).map(([start,end])=>({start,end:Math.min(song.duration,end)})).filter(r=>r.start<r.end);
}
export function overlapsRest(song,start,end){
 return (sourceRestBlocks[song.id]||[]).some(([a,b])=>start<Math.min(song.duration,b)&&end>a);
}
export function isProtectedRest(song,t){
 return t<0||(sourceRestBlocks[song.id]||[]).some(([a,b])=>t>=a&&t<Math.min(song.duration,b));
}
function subtractRests(windows,rests){
 let out=windows;
 for(const r of rests)out=out.flatMap(w=>{
  if(w.end<=r.start||w.start>=r.end)return [w];
  return [{start:w.start,end:Math.min(w.end,r.start)},{start:Math.max(w.start,r.end),end:w.end}].filter(x=>x.end-x.start>=.30);
 });
 return out;
}
export function isRestAt(song,t){
 return isProtectedRest(song,t)||(song.instrumentals||[]).some(r=>t>=r.start&&t<r.end);
}
export function obstacleVisible(song,gate,t){
 return !isRestAt(song,t)&&visibleGate(gate,t)&&!overlapsRest(song,gate.appear,gate.clear);
}

// The karaoke recording's highlight timeline is the conservative scoring boundary.
// No gate may enter, collide, or leave the screen outside an active window.
export function singingWindows(duration, intervals){
 const valid=(intervals||[]).filter(r=>Number.isFinite(r.start)&&Number.isFinite(r.end))
  .map(r=>({start:Math.max(0,r.start),end:Math.min(duration,r.end)}))
  .filter(r=>r.end-r.start>=.30).sort((a,b)=>a.start-b.start);
 const out=[];
 for(const r of valid){const last=out.at(-1);if(last&&r.start<=last.end)last.end=Math.max(last.end,r.end);else out.push({...r});}
 return out;
}
export function restWindows(duration,active){
 let at=0;const rests=[];
 for(const r of active){if(r.start>at)rests.push({start:at,end:r.start,label:at===0?'Intro':'Instrumental break'});at=r.end;}
 if(at<duration)rests.push({start:at,end:duration,label:'Outro'});return rests;
}
export function activeWindow(song,t){return song.activity?.find(r=>t>=r.start&&t<r.end);}
// Intersect actual moving lyric highlights with the candidate vocal-note envelope.
// Short articulations may bridge up to 0.24 s; longer breaks are always protected.
export function vocalWindows(song){
 const highlights=singingWindows(song.duration,song.activity);
 const noteRuns=[];
 for(const n of song.notes){
  const r=noteRuns.at(-1);
  if(r&&n.start-r.end<=.24)r.end=Math.max(r.end,n.end);
  else noteRuns.push({start:n.start,end:n.end});
 }
 const out=[];
 for(const h of highlights)for(const r of noteRuns){
  const start=Math.max(h.start,r.start),end=Math.min(h.end,r.end);
  if(end-start>=.30)out.push({start,end});
 }
 return singingWindows(song.duration,subtractRests(out,protectedRests(song)));
}
// Do not spawn at the opening of a phrase. Short or ambiguous passages are
// intentionally not obstacle challenges. Times are in source-media seconds.
export const leadRules = {settle:1.0, approach:.90, tail:.12, resumed:.30};
export function scheduleArcade(song,delay=.13){
 const active=vocalWindows(song),gates=[],notes=song.notes;
 const rate=2**((song.keyOffset||0)/12);
 const settle=leadRules.settle*rate, approach=leadRules.approach*rate, tail=leadRules.tail*rate;
 let last=-Infinity;
 for(const r of active){
  for(const n of notes){
   if(n.end<=r.start||n.start>=r.end)continue;
   const collision=Math.min(n.end-.10,r.end-tail-.22*rate);
   const lyric=song.activity?.find(h=>r.start>=h.start-1e-6&&r.start<h.end);
   let appear=Math.max(r.start+leadRules.resumed*rate,(lyric?.start??r.start)+settle,collision-2.55*rate);
   const clear=collision+.22*rate;
   const events=song.highlightEvents;
   if(events?.length){
    const advancingAt=t=>events.some(x=>x>=t-.32&&x<=t)&&events.some(x=>x>=t&&x<=t+.32);
    if(!advancingAt(appear)){
     appear=events.find(x=>x>=appear&&x<=collision-approach&&advancingAt(x))??Infinity;
    }
   }
   if(overlapsRest(song,appear,clear)||collision-appear<approach||collision-last<2.8*rate||collision<n.start+.05||clear>r.end-tail+1e-8)continue;
   // A static highlighted lyric is not enough: need actual observed advancing
   // highlight near collision, before and after it, where available.
   if(events?.length&&(!events.some(t=>t>=collision-.48&&t<=collision+.32)||
       !events.some(t=>t>=collision-.68&&t<=collision)||
       !events.some(t=>t>=collision&&t<=collision+.48)))continue;
   // Do not permit a long static-highlight pause anywhere along the approach.
   if(events?.length){
    const during=[appear,...events.filter(t=>t>appear&&t<clear),clear];
    if(during.some((x,i)=>i>0&&x-during[i-1]>.61))continue;
   }
   const end=collision-delay-.05*rate,start=Math.max(r.start+leadRules.resumed*rate,appear,end-1.85*rate);
   const group=notes.filter(x=>x.end>start&&x.start<end);
   const coverage=group.reduce((sum,x)=>sum+Math.max(0,Math.min(end,x.end)-Math.max(start,x.start)),0);
   if(end-start<.60*rate||coverage<.50*rate||coverage/(end-start)<.72)continue;
   gates.push({id:gates.length,start,end,ids:group.map(x=>x.id),appear,collision,clear,windowStart:r.start,windowEnd:r.end,phraseStart:lyric?.start??r.start});
   last=collision;
  }
 }
 return {...song,activity:active,instrumentals:restWindows(song.duration,active),gates};
}
// A delayed frame, a breath, or a note ending before the collision cannot cost a life.
export function collisionAllowed(song,gate,t){
 const c=gate.collision??t;
 if(isRestAt(song,t)||isRestAt(song,c)||overlapsRest(song,gate.appear??gate.start,gate.clear??c+.001))return false;
 const live=at=>song.notes.some(n=>at>=n.start&&at<n.end)&&!song.instrumentals.some(r=>at>=r.start&&at<r.end);
 return t>=c&&t-c<=.20&&live(c)&&live(t)&&(!Number.isFinite(gate.clear)||t<gate.clear)&&
  (!Number.isFinite(gate.windowStart)||t>=gate.windowStart&&t<gate.windowEnd);
}
export function canTakeHeart(song,gate,t,{outcome,challenge=true,feedback='idle',recovered=false,stale=false,evidenceAuthoritative=false}={}){
 return outcome==='hit'&&challenge&&!stale&&(evidenceAuthoritative||feedback!=='good')&&!recovered&&collisionAllowed(song,gate,t)&&
  !song.instrumentals.some(r=>gate.start<r.end&&gate.end>r.start);
}
export function visibleGate(gate,t){return !!gate&&t>=gate.appear&&t<gate.clear&&t>=gate.windowStart&&t<gate.windowEnd;}
export function playerName(value){return String(value||'').replace(/[\u0000-\u001f\u007f]/g,'').trim().slice(0,18)||'PLAYER';}
export function rankEntries(entries){return [...entries].sort((a,b)=>Number(b.completed)-Number(a.completed)||b.score-a.score||b.accuracy-a.accuracy||b.lives-a.lives||b.date-a.date);}
export function saveEntry(entries,entry){
 return [entry,...entries.filter(x=>x.id!==entry.id)].sort((a,b)=>b.date-a.date).slice(0,500);
}

// Presentation only: conservative source-video instrumental spans, never the
// complementary restWindows() used for pitch/obstacle safety.
export function instrumentalCueAt(song,t){
 if(t<0)return null;
 const authored=(song.explicitInstrumentals||[]).filter(r=>Number.isFinite(r.start)&&Number.isFinite(r.end));
 const spans=[...protectedRests(song),...authored];
 const r=spans.find(r=>t>=r.start&&t<r.end&&(r.end-r.start>=3||r.explicit===true));
 if(!r)return null;
 return {...r,label:r.start<=.05?'Intro':r.end>=song.duration-.05?'Outro':'Instrumental break'};
}

// Resolve once at the scheduled contact time, not the next animation frame.
// A displayed challenge must have a visible response, even with uncertain input.
export function resolveVisibleGate(song,gate,t,{shown=false,outcome='safe',stale=false,recovered=false,evidence=null,challenge=true}={}){
 const contact=gate.collision??t;
 if(!shown||!Number.isFinite(contact)||t<contact)return 'skip';
 if(isRestAt(song,contact)||overlapsRest(song,gate.appear??gate.start,gate.clear??contact+.001)||
    (song.instrumentals||[]).some(r=>(gate.appear??gate.start)<r.end&&(gate.clear??contact+.001)>r.start))return 'protected';
 if(outcome==='success')return 'success';
 if(recovered&&!stale)return 'success';
 if(outcome==='hit'&&challenge&&!stale&&t-contact<=.20&&(evidence?.good||0)<.12&&!(evidence?.runGood>0))return 'hit';
 return 'protected';
}
export function festiveStars(score,completed,judged){
 if(!judged)return 0;
 const s=Math.max(0,Math.min(100,Number(score)||0));
 const count=[10,25,40,60,80].filter(v=>s>=v).length;
 return completed?Math.max(1,count):Math.min(3,count);
}

// Source-media time; real-world 480ms lead at every playback key.
export function exhibitGateDecision(song,gate,t,{shown=false,outcome='safe',stale=false,recovered=false,evidence=null,challenge=true,feedback='idle',voiceState=null,rate=1,contactTime=null}={}){
 const contact=gate.collision??contactTime??t, lead=.48*rate;
 if(!shown||t<contact-lead)return 'wait';
 if(t<contact){
  if(isRestAt(song,t)||isRestAt(song,contact)||overlapsRest(song,gate.appear??gate.start,gate.clear??contact+.001)||(song.instrumentals||[]).some(r=>(gate.appear??gate.start)<r.end&&(gate.clear??contact+.001)>r.start))return 'wait';
  if(outcome==='success'||recovered)return 'success';
  // Uncertain input can dodge early, but confirmed silence or severe
  // off-key evidence must wait for contact and a final re-check.
  if(stale||((evidence?.unknown||0)>=.20&&(evidence?.runMissing||0)<.20&&(evidence?.runSevere||0)<.20))return 'protected';
  return 'wait';
 }
 if(feedback==='good'||voiceState==='good'||(evidence?.runGood||0)>0){
  return outcome==='success'||(evidence?.good||0)>=.12?'success':'protected';
 }
 if(['unknown','unavailable','transition','rest'].includes(voiceState)&&outcome==='hit')return 'protected';
 return resolveVisibleGate(song,{...gate,collision:contact},t,{shown,outcome,stale,recovered,evidence,challenge});
}
