export const hz = midi => 440 * 2 ** ((midi - 69) / 12);
export const noteName = midi => ['C','C♯','D','D♯','E','F','F♯','G','G♯','A','A♯','B'][((midi%12)+12)%12] + (Math.floor(midi/12)-1);
const defs = [
 {id:'jingle',title:'Jingle Bells',difficulty:'Easy',bpm:112,tolerance:90,pass:.48,key:60,icon:'🔔',
 lines:[
 ['Jin-gle bells, jin-gle bells,',[[64,1,'Jin-'],[64,1,'gle'],[64,2,'bells,'],[64,1,'jin-'],[64,1,'gle'],[64,2,'bells,']]],
 ['Jin-gle all the way!',[[64,1,'Jin-'],[67,1,'gle'],[60,1.5,'all'],[62,.5,'the'],[64,4,'way!']]],
 ['Oh what fun it is to ride',[[65,1,'Oh'],[65,1,'what'],[65,1,'fun'],[65,1,'it'],[65,1,'is'],[64,1,'to'],[64,2,'ride']]],
 ['In a one-horse open sleigh, hey!',[[64,.5,'in'],[64,.5,'a'],[64,1,'one-'],[62,1,'horse'],[62,1,'o-'],[64,1,'pen'],[62,2,'sleigh,'],[67,1,'hey!']]],
 ['Jin-gle bells, jin-gle bells,',[[64,1,'Jin-'],[64,1,'gle'],[64,2,'bells,'],[64,1,'jin-'],[64,1,'gle'],[64,2,'bells,']]],
 ['Jin-gle all the way!',[[64,1,'Jin-'],[67,1,'gle'],[60,1.5,'all'],[62,.5,'the'],[64,4,'way!']]],
 ['Oh what fun it is to ride',[[65,1,'Oh'],[65,1,'what'],[65,1,'fun'],[65,1,'it'],[65,1,'is'],[64,1,'to'],[64,2,'ride']]],
 ['In a one-horse open sleigh!',[[64,.5,'in'],[64,.5,'a'],[67,1,'one-'],[67,1,'horse'],[65,1,'o-'],[62,1,'pen'],[60,3,'sleigh!']]]]},
 {id:'silent',title:'Silent Night',difficulty:'Medium',bpm:84,tolerance:65,pass:.57,key:60,icon:'🌟',
 lines:[
 ['Silent night, holy night',[[67,1.5,'Si-'],[69,.5,'lent'],[67,1,''],[64,3,'night,'],[67,1.5,'ho-'],[69,.5,'ly'],[67,1,''],[64,3,'night']]],
 ['All is calm, all is bright',[[74,2,'All'],[74,1,'is'],[71,3,'calm,'],[72,2,'all'],[72,1,'is'],[67,3,'bright']]],
 ['Round yon virgin, mother and child',[[69,2,'Round'],[69,1,'yon'],[72,1.5,'vir-'],[71,.5,'gin,'],[69,1,''],[67,1.5,'moth-'],[69,.5,'er'],[67,1,'and'],[64,3,'child']]],
 ['Holy infant, so tender and mild',[[69,2,'Ho-'],[69,1,'ly'],[72,1.5,'in-'],[71,.5,'fant,'],[69,1,''],[67,1.5,'so'],[69,.5,'ten-'],[67,1,'der and'],[64,3,'mild']]],
 ['Sleep in heavenly peace',[[74,2,'Sleep'],[74,1,'in'],[77,1.5,'heav-'],[74,.5,'en-'],[71,1,'ly'],[72,3,'peace'],[76,3,'']]],
 ['Sleep in heavenly peace',[[72,1.5,'Sleep'],[67,.5,'in'],[64,1,'heav-'],[67,1.5,'en-'],[65,.5,'ly'],[62,1,''],[60,6,'peace']]]]},
 {id:'wish',title:'We Wish You a Merry Christmas',difficulty:'Hard',bpm:138,tolerance:45,pass:.65,key:67,icon:'🎁',
 lines:[
 ['We wish you a merry Christmas',[[62,1,'We'],[67,1,'wish'],[67,.5,'you'],[69,.5,'a'],[67,.5,'mer-'],[66,.5,'ry'],[64,1,'Christ-'],[64,1,'mas']]],
 ['We wish you a merry Christmas',[[64,1,'We'],[69,1,'wish'],[69,.5,'you'],[71,.5,'a'],[69,.5,'mer-'],[67,.5,'ry'],[66,1,'Christ-'],[62,1,'mas']]],
 ['We wish you a merry Christmas',[[62,1,'We'],[71,1,'wish'],[71,.5,'you'],[72,.5,'a'],[71,.5,'mer-'],[69,.5,'ry'],[67,1,'Christ-'],[64,1,'mas']]],
 ['And a happy New Year!',[[62,.5,'And'],[62,.5,'a'],[64,1,'hap-'],[69,1,'py'],[66,1,'New'],[67,2,'Year!']]],
 ['Good tidings we bring',[[62,1,'Good'],[67,1,'ti-'],[67,1,'dings'],[67,1,'we'],[66,2,'bring']]],
 ['To you and your kin',[[66,1,'To'],[67,1,'you'],[66,1,'and'],[64,1,'your'],[62,2,'kin']]],
 ['Good tidings for Christmas',[[69,1,'Good'],[71,1,'ti-'],[69,1,'dings'],[67,1,'for'],[74,1,'Christ-'],[62,1,'mas']]],
 ['And a happy New Year!',[[62,.5,'And'],[62,.5,'a'],[64,1,'hap-'],[69,1,'py'],[66,1,'New'],[67,2,'Year!']]]]}
];
function compile(d){
 const beat=60/d.bpm, notes=[], lines=[], gates=[], instrumentals=[];
 let time=0;
 const rest=(beats,label)=>{instrumentals.push({start:time,end:time+beats*beat,label});time+=beats*beat;};
 rest(8,'Intro');
 d.lines.forEach(([lyric,items],lineIndex)=>{
   if(lineIndex===Math.floor(d.lines.length/2)) rest(8,'Instrumental break');
   const start=time, ids=[];
   for(const [midi,duration,word] of items){
     const n={id:notes.length,line:lineIndex,midi,freq:hz(midi),word,start:time,end:time+duration*beat};
     notes.push(n);ids.push(n.id);time=n.end;
   }
   lines.push({lyric,start,end:time,ids});
   // One obstacle per lyric phrase. Every note contributes to that obstacle.
   gates.push({id:gates.length,start,end:time,ids});
 });
 rest(6,'Outro');
 return {...d,beat,notes,lines,gates,instrumentals,duration:time};
}
export const songs=defs.map(compile);
export function activeNote(song,t){return song.notes.find(n=>t>=n.start&&t<n.end);}
export function centsError(actual,target,octave=true){
 if(!Number.isFinite(actual)||actual<=0||!Number.isFinite(target)||target<=0)return null;
 let cents=1200*Math.log2(actual/target);
 if(octave)cents=((cents+600)%1200+1200)%1200-600;
 return cents;
}
export function scoreNotes(stats){return Math.round(100*stats.reduce((sum,s)=>sum+(s.total?s.points/s.total:0),0)/Math.max(1,stats.length));}

const bundledMediaIds = new Set(['silent','twelve','jingle','wish','joy','feliz','pasko','bahay','all-i-want','star','sana']);
export const songCatalog = [
  {
    "id": "silent",
    "title": "Silent Night",
    "difficulty": "Easy",
    "language": "English",
    "artist": ""
  },
  {
    "id": "twelve",
    "title": "The Twelve Days of Christmas",
    "difficulty": "Medium",
    "language": "English",
    "artist": ""
  },
  {
    "id": "jingle",
    "title": "Jingle Bells",
    "difficulty": "Easy",
    "language": "English",
    "artist": ""
  },
  {
    "id": "wish",
    "title": "We Wish You a Merry Christmas",
    "difficulty": "Medium",
    "language": "English",
    "artist": ""
  },
  {
    "id": "joy",
    "title": "Joy to the World",
    "difficulty": "Medium",
    "language": "English",
    "artist": ""
  },
  {
    "id": "deck",
    "title": "Deck the Halls",
    "difficulty": "Medium",
    "language": "English",
    "artist": ""
  },
  {
    "id": "holy",
    "title": "O Holy Night",
    "difficulty": "Hard",
    "language": "English",
    "artist": ""
  },
  {
    "id": "feliz",
    "title": "Feliz Navidad",
    "difficulty": "Easy",
    "language": "English",
    "artist": ""
  },
  {
    "id": "rudolph",
    "title": "Rudolph the Red-Nosed Reindeer",
    "difficulty": "Medium",
    "language": "English",
    "artist": ""
  },
  {
    "id": "santa-town",
    "title": "Santa Claus Is Coming to Town",
    "difficulty": "Medium",
    "language": "English",
    "artist": ""
  },
  {
    "id": "rock",
    "title": "Jingle Bell Rock",
    "difficulty": "Hard",
    "language": "English",
    "artist": ""
  },
  {
    "id": "frosty",
    "title": "Frosty the Snowman",
    "difficulty": "Medium",
    "language": "English",
    "artist": ""
  },
  {
    "id": "hark",
    "title": "Hark! The Herald Angels Sing",
    "difficulty": "Hard",
    "language": "English",
    "artist": ""
  },
  {
    "id": "faithful",
    "title": "O Come, All Ye Faithful",
    "difficulty": "Medium",
    "language": "English",
    "artist": ""
  },
  {
    "id": "noel",
    "title": "The First Noel",
    "difficulty": "Medium",
    "language": "English",
    "artist": ""
  },
  {
    "id": "manger",
    "title": "Away in a Manger",
    "difficulty": "Easy",
    "language": "English",
    "artist": ""
  },
  {
    "id": "drummer",
    "title": "Little Drummer Boy",
    "difficulty": "Medium",
    "language": "English",
    "artist": ""
  },
  {
    "id": "winter",
    "title": "Winter Wonderland",
    "difficulty": "Hard",
    "language": "English",
    "artist": ""
  },
  {
    "id": "housetop",
    "title": "Up on the Housetop",
    "difficulty": "Easy",
    "language": "English",
    "artist": ""
  },
  {
    "id": "here-santa",
    "title": "Here Comes Santa Claus",
    "difficulty": "Medium",
    "language": "English",
    "artist": ""
  },
  {
    "id": "bethlehem",
    "title": "O Little Town of Bethlehem",
    "difficulty": "Medium",
    "language": "English",
    "artist": ""
  },
  {
    "id": "angels",
    "title": "Angels We Have Heard on High",
    "difficulty": "Hard",
    "language": "English",
    "artist": ""
  },
  {
    "id": "pasko",
    "title": "Ang Pasko Ay Sumapit",
    "difficulty": "Medium",
    "language": "Filipino",
    "artist": ""
  },
  {
    "id": "bahay",
    "title": "Sa May Bahay ang Aming Bati",
    "difficulty": "Easy",
    "language": "Filipino",
    "artist": ""
  },
  {
    "id": "naman",
    "title": "Pasko Na Naman",
    "difficulty": "Medium",
    "language": "Filipino",
    "artist": ""
  },
  {
    "id": "noche",
    "title": "Noche Buena",
    "difficulty": "Medium",
    "language": "Filipino",
    "artist": ""
  },
  {
    "id": "himig",
    "title": "Himig ng Pasko",
    "difficulty": "Medium",
    "language": "Filipino",
    "artist": ""
  },
  {
    "id": "kutitap",
    "title": "Kumukutikutitap",
    "difficulty": "Hard",
    "language": "Filipino",
    "artist": ""
  },
  {
    "id": "payapa",
    "title": "Payapang Daigdig",
    "difficulty": "Hard",
    "language": "Filipino",
    "artist": ""
  },
  {
    "id": "hearts",
    "title": "Christmas in Our Hearts",
    "difficulty": "Hard",
    "language": "Filipino",
    "artist": "Jose Mari Chan"
  }
  ,{"id":"all-i-want","title":"All I Want for Christmas Is You","difficulty":"Hard","language":"English","artist":"Mariah Carey"},
  {"id":"star","title":"Star ng Pasko","difficulty":"Hard","language":"Filipino","artist":"ABS-CBN"},
  {"id":"sana","title":"Sana Ngayong Pasko","difficulty":"Medium","language":"Filipino","artist":"Ariel Rivera"}
].filter(entry=>bundledMediaIds.has(entry.id)).map(entry=>{
 const built=songs.find(s=>s.id===entry.id);
 return {...entry,...(built||{}),ready:!!built,source:built?'demo':'pending'};
});
// Imported charts must match the exact recording, including key and vocal timing.
export function makeImportedSong(entry,chart,audioBuffer){
 const length=audioBuffer.duration;
 if(!Number.isFinite(length)||length<=0||length>1200||!Array.isArray(chart.lines)||!chart.lines.length)throw Error('Chart must contain lyric lines; audio must be 20 minutes or less.');
 const difficulty=entry.difficulty, rules={Easy:[90,.48],Medium:[65,.57],Hard:[45,.65]};
 const [tolerance,pass]=rules[difficulty]||rules.Medium;
 const notes=[],lines=[],gates=[],instrumentals=[];
 let end=0;
 const addRest=(a,b,label)=>{if(b-a>.55)instrumentals.push({start:a,end:b,label});};
 for(const line of chart.lines){
  if(!Array.isArray(line.notes)||!line.notes.length)throw Error('Each lyric line needs timed melody notes.');
  const ids=[];
  let first;
  for(const item of line.notes){
   const {start, end:stop,midi}=item;
   if(![start,stop,midi].every(Number.isFinite)||start<end-.00001||stop<=start||stop>length+.02||!Number.isInteger(midi)||midi<36||midi>96)throw Error('Notes must be chronological, non-overlapping, within the audio duration, and MIDI 36–96.');
   if(first===undefined){first=start;addRest(end,start,notes.length?'Instrumental break':'Intro');}
   else addRest(end,start,'Instrumental break');
   const id=notes.length;notes.push({id,line:lines.length,start,end:stop,midi,freq:hz(midi),word:String(item.word??'').slice(0,100)});ids.push(id);end=stop;
  }
  const lyric=String(line.lyric??'').slice(0,400);
  lines.push({lyric,start:first,end,ids});
  // Split obstacle gates at significant breaks so gates never span an instrumental.
  let group=[];
  for(const id of ids){if(group.length&&notes[id].start-notes[group.at(-1)].end>.55){gates.push({id:gates.length,start:notes[group[0]].start,end:notes[group.at(-1)].end,ids:group});group=[];}group.push(id);}
  if(group.length)gates.push({id:gates.length,start:notes[group[0]].start,end:notes[group.at(-1)].end,ids:group});
 }
 addRest(end,length,'Outro');
 return {...entry,ready:true,source:'imported',audioBuffer,notes,lines,gates,instrumentals,duration:length,tolerance,pass,bpm:Number(chart.bpm)||120};
}

export const bundledTracks={"silent": 229.669, "twelve": 270.768, "jingle": 118.584, "wish": 125.295, "joy": 124.157, "feliz": 205.473, "all-i-want": 271.163, "star": 329.259, "sana": 239.282, "pasko": 124.947, "bahay": 95.388};
for(let i=songCatalog.length-1;i>=0;i--){
 const entry=songCatalog[i];
 if(!bundledTracks[entry.id])songCatalog.splice(i,1);
 else songCatalog[i]={id:entry.id,title:entry.title,difficulty:entry.difficulty,language:entry.language,artist:entry.artist,recording:true,recordingDuration:bundledTracks[entry.id],ready:false,source:'pending'};
}
export function parseTimedLyrics(text,duration){
 const rows=[],clean=s=>s.replace(/<[^>]+>/g,'').trim();
 const time=s=>{const p=s.replace(',','.').split(':').map(Number);return p.reduce((a,b)=>a*60+b,0)};
 if(text.trim().startsWith('[')&&!/^\s*\[\d+:/.test(text)){
  try{const a=JSON.parse(text);if(Array.isArray(a))return normalizeLyrics(a,duration);}catch{}
 }
 const srt=/([\d:. ,]+)\s*-->\s*([\d:. ,]+)[^\n]*\n([\s\S]*?)(?=\n\s*\n|$)/g;
 for(const m of text.replace(/\r/g,'').matchAll(srt)){rows.push({start:time(m[1].trim()),end:time(m[2].trim()),text:clean(m[3].replace(/\n/g,' '))});}
 if(rows.length)return normalizeLyrics(rows,duration);
 for(const line of text.split(/\r?\n/)){
  const marks=[...line.matchAll(/\[(\d+):(\d+(?:\.\d+)?)\]/g)];
  const lyric=clean(line.replace(/\[[^\]]*\]/g,''));
  for(const m of marks)rows.push({start:Number(m[1])*60+Number(m[2]),text:lyric});
 }
 return normalizeLyrics(rows,duration);
}
export function normalizeLyrics(rows,duration){
 const valid=rows.filter(x=>Number.isFinite(x.start)&&x.start>=0&&x.start<duration&&typeof x.text==='string').sort((a,b)=>a.start-b.start);
 return valid.map((x,i)=>({start:x.start,end:Math.min(duration,valid[i+1]?.start??duration,Number.isFinite(x.end)?x.end:valid[i+1]?.start??duration),text:x.text.trim()})).filter(x=>x.end>x.start&&x.text);
}
export function lyricAt(rows,t){return rows?.find(x=>t>=x.start&&t<x.end);}


// Octave-equivalent pitch matching and optional semitone transposition.
export function keyRatio(semitones=0){return 2**(Math.max(-5,Math.min(5,Number(semitones)||0))/12);}
export function transposeSong(song,semitones=0){
 const offset=Math.max(-5,Math.min(5,Math.round(Number(semitones)||0)));
 return {...song,keyOffset:offset,notes:song.notes.map(n=>({...n,midi:n.midi+offset,freq:hz(n.midi+offset)}))};
}
