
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
export function scheduleArcade(song,delay=.13){
 const active=singingWindows(song.duration,song.activity);
 const gates=[];const notes=song.notes;
 // Fixed lead and trailing animation, with room for microphone latency.
 const lead=1.7, tail=.65;
 for(const r of active){
  let last=-Infinity;
  const ns=notes.filter(n=>n.start>=r.start+.10&&n.end<=r.end-.12);
  for(const endNote of ns){
   const end=endNote.end, collision=end+delay;
   if(collision-lead<r.start+.04||collision+tail>r.end-.04||end-last<3.1)continue;
   const group=ns.filter(n=>n.end<=end+.00001&&n.start>=Math.max(r.start+.10,end-2.4,last+.02));
   if(group.length<2||group.reduce((a,n)=>a+n.end-n.start,0)<.70)continue;
   gates.push({id:gates.length,start:group[0].start,end,ids:group.map(n=>n.id),appear:collision-lead,collision,clear:collision+tail,windowStart:r.start,windowEnd:r.end});
   last=end;
  }
 }
 return {...song,activity:active,instrumentals:restWindows(song.duration,active),gates};
}
export function visibleGate(gate,t){return !!gate&&t>=gate.appear&&t<gate.clear&&t>=gate.windowStart&&t<gate.windowEnd;}
export function playerName(value){return String(value||'').replace(/[\u0000-\u001f\u007f]/g,'').trim().slice(0,18)||'PLAYER';}
export function rankEntries(entries){return [...entries].sort((a,b)=>Number(b.completed)-Number(a.completed)||b.score-a.score||b.accuracy-a.accuracy||b.lives-a.lives||b.date-a.date);}
export function saveEntry(entries,entry){
 return [entry,...entries.filter(x=>x.id!==entry.id)].sort((a,b)=>b.date-a.date).slice(0,500);
}
