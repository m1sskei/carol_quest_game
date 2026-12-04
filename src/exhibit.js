
export function exhibitDay(at=Date.now()){const d=new Date(at);return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;}
export function exhibitToday(entries,at=Date.now()){return entries.filter(e=>Number.isFinite(e.date)&&exhibitDay(e.date)===exhibitDay(at));}
export function exhibitPowerStep(state,grade,lives,t){
 const p={clears:0,shield:false,bellsUntil:0,bonus:0,...state};let event='';
 if(grade==='SHIELDED'){p.shield=false;return {power:p,lives,event:'PAROL SHIELD · Protected!'};}
 if(!['PERFECT','GREAT','GOOD'].includes(grade))return {power:p,lives,event};
 p.clears++;
 if(t<p.bellsUntil)p.bonus+=15;
 if(p.clears%5===0){
  switch((p.clears/5-1)%4){
   case 0: if(!p.shield){p.shield=true;event='PAROL SHIELD · Ready';}else{p.bonus+=30;event='SURPRISE GIFT · +30 bonus';}break;
   case 1: if(lives<5){lives++;event='CHRISTMAS HEART · +1 life';}else{p.bonus+=30;event='CHRISTMAS HEART · +30 bonus';}break;
   case 2: p.bellsUntil=t+12;event='GOLDEN BELLS · 12 seconds';break;
   case 3: p.bonus+=50;event='SURPRISE GIFT · +50 bonus';break;
  }
 }
 return {power:p,lives,event};
}
export function exhibitCompletionScore(points,diagnostics,expected){
 // The leaderboard compares normalized performance across different song lengths.
 // Protected and unseen obstacles never grant points; completed-song coverage is visible.
 const judged=diagnostics.filter(x=>['PERFECT','GREAT','GOOD','MISS','SHIELDED'].includes(x.grade)).length;
 return {coverage:expected?Math.min(100,Math.round(judged/expected*100)):0,rankScore:expected?Math.max(0,Math.min(100,Math.round(points/(expected*100)*100))):0};
}
export function exhibitRank(rows){return [...rows].sort((a,b)=>(b.rankScore??b.score)-(a.rankScore??a.score)||(b.bestStreak||0)-(a.bestStreak||0)||b.lives-a.lives||a.date-b.date);}
export function exhibitBeat(t,beatTimes){
 if(!beatTimes?.length)return 0;
 let lo=0,hi=beatTimes.length;
 while(lo<hi){let m=(lo+hi)>>1;if(beatTimes[m]<=t)lo=m+1;else hi=m;}
 return lo?Math.max(0,1-(t-beatTimes[lo-1])/.24):0;
}

// Presentation-only scheduling: never modifies score, timing, obstacles or lives.
export const CQ_WORLD_EVENTS={
 pinoy:{title:'Barangay fireworks',kind:'fireworks',colors:['#ffd578','#ff9b89','#b7efc7']},
 snow:{title:'Snowfall sparkle',kind:'snow',colors:['#e7f7ff','#b2d7ff','#fff0cf']},
 workshop:{title:'Toy workshop parade',kind:'gifts',colors:['#ed8e83','#ffd578','#a8ecc0']},
 candy:{title:'Candy light parade',kind:'candy',colors:['#ff9db9','#fff1cf','#a7e9be']},
 city:{title:'City skyline lights',kind:'skyline',colors:['#ffd578','#91dbf5','#e7b9ff']},
 plaza:{title:'Simbang Gabi bells',kind:'bells',colors:['#ffe3a2','#b7eccc','#fff6d6']},
 coast:{title:'Lanterns by the sea',kind:'lanterns',colors:['#ffd578','#ff9b89','#9bead8']},
 forest:{title:'Enchanted fireflies',kind:'fireflies',colors:['#f9dc80','#b0efa8','#d1e7ff']},
 lanternfest:{title:'Giant parol festival',kind:'parols',colors:['#ffd578','#f7a8dc','#a0ebd3']},
 noche:{title:'Noche Buena celebration',kind:'confetti',colors:['#ffd578','#f5a59b','#afeab5']},
 baguio:{title:'Pine hill mist',kind:'mist',colors:['#e0f6e8','#b6d5d3','#f8e5b2']},
 wonderland:{title:'Christmas star shower',kind:'stars',colors:['#ffd578','#e5baff','#b6e7ff']}
};
export const CQ_CHARACTER_EFFECTS={
 santa:['gift','#ffaaa0','#ffd578'],rudolph:['star','#ff9d90','#ffdf95'],
 elf:['gift','#98ebaf','#ffe2a1'],frosty:['snow','#d5f3ff','#a8d9ff'],
 ginger:['candy','#ffd39b','#fff0c6'],nutcracker:['star','#ffd578','#f7a4ae'],
 tala:['parol','#ffe29a','#a6f3c5'],junjun:['note','#ade9be','#ffe29a'],
 belen:['confetti','#ffd59c','#ffa99b'],miguel:['note','#ffb1a1','#ffe29a'],
 ligaya:['parol','#ffe5a2','#b4edce'],stella:['sparkle','#ffe5a2','#f4b5e8'],
 noel:['rainbow','#ff9eab','#9de4ff'],lola:['confetti','#ffb2ca','#ffe29a'],
 santapinas:['gift','#ffa59b','#ffe29a'],gab:['note','#a0edc5','#ffe29a'],
 parolspirit:['parol','#ffe39a','#f8f3c4']
};
export function exhibitShowState(t,duration,mapId){
 if(!Number.isFinite(t)||t<0||!Number.isFinite(duration)||duration<=0||t>=duration)
  return {finale:false,event:null,phase:0,progress:0};
 const span=Math.min(15,duration);
 const finale=duration>=20&&t>=duration-span;
 if(finale)return {finale:true,event:null,finaleEvent:CQ_WORLD_EVENTS[mapId]||CQ_WORLD_EVENTS.pinoy,phase:0,progress:Math.max(0,Math.min(1,(t-duration+span)/span))};
 const phase=t>=9?(t-9)%24:-1;
 return {finale:false,event:phase>=0&&phase<6?(CQ_WORLD_EVENTS[mapId]||CQ_WORLD_EVENTS.pinoy):null,phase,progress:0};
}

// Cosmetic milestones, never used to determine score, life, or ranking.
export function cinematicMilestone(streak){
 return ({5:'NICE CAROL!',10:'CHRISTMAS FEVER!',20:'AMAZING PERFORMANCE!',30:'CHRISTMAS SUPERSTAR!',50:'LEGENDARY CAROLER!'})[streak]||'';
}
export function cinematicAward(r,stars){
 if(!r.completed)return 'Christmas Spirit Award';
 if(stars===5)return 'Christmas Superstar';
 if(r.bestStreak>=20)return 'Combo Royalty';
 if(r.lives===1)return 'The Survivor';
 if(r.comeback)return 'Christmas Comeback';
 if(r.grades?.PERFECT>=5&&r.grades.PERFECT>=.65*(r.judged||1))return 'Golden Caroler';
 return 'Spirit of Christmas';
}
export function cinematicObstacleKind(name){
 const n=String(name).toLowerCase();
 if(/gift|aguinaldo|crate|blocks/.test(n))return 'gift';
 if(/parol|crystal|tree/.test(n))return 'parol';
 if(/bell/.test(n))return 'bell';
 if(/candy|cupcake|gingerbread|gumdrop/.test(n))return 'candy';
 if(/bibingka|bumbong|lechon|basket|bayong/.test(n))return 'confetti';
 return 'star';
}

export function festiveAtmosphere(t,duration){
 if(!Number.isFinite(t)||!Number.isFinite(duration)||duration<=0)return 0;
 return Math.max(0,Math.min(1,t/duration))**1.65;
}
export function victoryStyle(id){
 const kind=CQ_CHARACTER_EFFECTS[id]?.[0]||'star';
 return ({gift:'bounce',star:'twirl',snow:'sway',candy:'hop',parol:'glow',note:'groove',confetti:'shuffle',sparkle:'diva',rainbow:'rainbow'})[kind]||'twirl';
}

export function finalePresentation(t,duration,mapId,hasInstrumental=false){
 const show=exhibitShowState(t,duration,mapId);
 return {show,hideInstrumental:show.finale,label:show.finale?'GRAND FINALE · '+Math.max(1,Math.ceil(duration-t))+'s':show.event?.title||'',visible:show.finale||(!hasInstrumental&&!!show.event)};
}
