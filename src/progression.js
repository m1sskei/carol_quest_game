
export const CQ_ACHIEVEMENTS=[
 {id:'first',name:'First Carol',goal:'Complete your first song',test:p=>p.completed>0},
 {id:'ten',name:'Christmas Cast',goal:'Earn 10 total stars',test:p=>p.stars>=10},
 {id:'twenty',name:'Wonderland Explorer',goal:'Earn 20 total stars',test:p=>p.stars>=20},
 {id:'combo',name:'Golden Trail',goal:'Clear 10 consecutive obstacles',test:p=>p.bestStreak>=10},
 {id:'five',name:'Festive Wardrobe',goal:'Complete 5 different songs',test:p=>p.songs.length>=5},
 {id:'perfect',name:'Golden Microphone',goal:'Earn 5 stars in one song',test:p=>p.bestStars>=5},
 {id:'champion',name:'Christmas Champion',goal:'Complete every bundled song',test:(p,ids)=>ids.length>0&&ids.every(id=>p.songs.includes(id))}
];
export function cqProgress(raw={}){
 const n=x=>Math.max(0,Math.floor(Number(x)||0));
 return {completed:n(raw?.completed),stars:n(raw?.stars),songs:[...new Set(Array.isArray(raw?.songs)?raw.songs.filter(x=>typeof x==='string'):[])],bestStreak:n(raw?.bestStreak),bestStars:Math.min(5,n(raw?.bestStars)),starsCollected:n(raw?.starsCollected),fevers:n(raw?.fevers)};
}
export function cqRecordProgress(previous,run,stars){
 const p=cqProgress(previous);
 if(run.mode==='demo'||run.song.source==='free'||!run.judged)return p;
 p.bestStreak=Math.max(p.bestStreak,run.bestStreak||0);
 p.starsCollected+=run.collectibles||0;p.fevers+=run.fevers||0;
 if(run.completed){p.completed++;p.stars+=stars;p.bestStars=Math.max(p.bestStars,stars);if(!p.songs.includes(run.song.id))p.songs.push(run.song.id);}
 return p;
}
export function cqUnlocked(item,p){return true;}
export function cqFeverStep(state,grade,now){
 let {meter=0,until=0,bonus=0,collectibles=0,fevers=0,bestStreak=0,streak=0}=state;
 const active=now<until;
 if(grade==='MISS'){meter=0;streak=0;}
 else if(['PERFECT','GREAT','GOOD'].includes(grade)){
  streak++;bestStreak=Math.max(bestStreak,streak);collectibles++;
  if(active)bonus+=25;
  else if(++meter>=10){meter=0;until=now+10;fevers++;}
 }
 return {meter,until,bonus,collectibles,fevers,bestStreak,streak};
}
