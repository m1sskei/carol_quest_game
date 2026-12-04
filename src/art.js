import {isRestAt,obstacleVisible} from './arcade.js';
import {drawAlternateMap,drawMapObstacle,questMaps} from './maps.js';
import {CQ_CHARACTER_EFFECTS,cinematicObstacleKind,CQ_WORLD_EVENTS} from './exhibit.js';
export const characters=[
 {id:'santa',name:'Santa Claus',title:'The Christmas Hero',color:'#d64349',emoji:'🎅',prop:'gift',skin:'#d99d78',hair:'#f5e9d6',cut:'beard'},
 {id:'rudolph',name:'Rudolph',title:'The Merry Runner',color:'#bc8352',emoji:'🦌',prop:'scarf',skin:'#bd875c',hair:'#69452f',cut:'short'},
 {id:'elf',name:'Jingle Elf',title:'The Little Helper',color:'#4aab80',emoji:'🧝',prop:'gift',skin:'#cd916c',hair:'#583e32',cut:'crop'},
 {id:'frosty',name:'Frosty',title:'The Snow Guardian',color:'#d7edf6',emoji:'⛄',prop:'scarf',skin:'#e9f5fa',hair:'#d9eaf1',cut:'short'},
 {id:'ginger',name:'Ginger',title:'The Cookie Runner',color:'#c98951',emoji:'🍪',prop:'scarf',skin:'#c9874e',hair:'#965a34',cut:'short'},
 {id:'nutcracker',name:'Nutcracker',title:'The Festive Knight',color:'#a83e59',emoji:'💂',prop:'gift',skin:'#d4a07c',hair:'#4e3530',cut:'short'},
 {id:'tala',name:'Tala',title:'Ang Gumagawa ng Parol',color:'#e7b752',emoji:'⭐',prop:'parol',skin:'#c98561',hair:'#241d2c',cut:'long'},
 {id:'junjun',name:'Junjun',title:'Ang Batang Caroler',color:'#4aab80',emoji:'🎶',prop:'tambourine',skin:'#c98561',hair:'#242331',cut:'crop'},
 {id:'belen',name:'Aling Belen',title:'Ang Reyna ng Bibingka',color:'#cf7350',emoji:'🧺',prop:'basket',skin:'#b87a59',hair:'#30252b',cut:'bun'},
 {"id": "miguel", "name": "Miguel", "title": "The Classic Caroler", "color": "#b83e44", "emoji": "🎶", "prop": "tambourine", "skin": "#b77a50", "hair": "#29252d", "cut": "short"},
 {"id": "ligaya", "name": "Ligaya", "title": "The Parol Keeper", "color": "#d8b66d", "emoji": "⭐", "prop": "parol", "skin": "#b9805e", "hair": "#292127", "cut": "long"},
 {"id": "stella", "name": "Stella", "title": "The Christmas Diva · Drag artist", "color": "#23886f", "emoji": "🎤", "prop": "mic", "skin": "#a66649", "hair": "#47243b", "cut": "waves"},
 {"id": "noel", "name": "Noel", "title": "The Rainbow Caroler · Nonbinary", "color": "#596ea0", "emoji": "🌈", "prop": "scarf", "skin": "#d19a72", "hair": "#2b2333", "cut": "crop"},
 {"id": "lola", "name": "Lola Puring", "title": "The Christmas Legend", "color": "#a95064", "emoji": "🎄", "prop": "basket", "skin": "#bd8965", "hair": "#b9b2a9", "cut": "bun"},
 {"id": "santapinas", "name": "Santa Pinas", "title": "The Gift Giver", "color": "#ae4143", "emoji": "🎁", "prop": "gift", "skin": "#b57c56", "hair": "#ebe5d6", "cut": "beard"},
 {"id": "gab", "name": "Gab", "title": "The Christmas Guitarist", "color": "#2f7764", "emoji": "🎸", "prop": "guitar", "skin": "#a86b48", "hair": "#27242b", "cut": "short"},
 {"id": "parolspirit", "name": "Hiraya", "title": "Spirit of the Parol", "color": "#d9a746", "emoji": "⭐", "prop": "parol", "skin": "#c78e5c", "hair": "#443047", "cut": "waves"}
];
const pixelSprites={"santa": ["........RRRR........", ".......RRRRRR.......", "......RRRRRRRR.W....", ".....RRRRRRRRRWW....", ".....WWWWWWWWW......", ".....WSSSSSSSW......", ".....WSKSSKSSW......", ".....WWSSSSWWW......", "......WWWWWWWW......", "....RRRWWWWRRRR.....", "...RRRRRWWRRRRRR....", "...RRRRRRRRRRRRR....", "...WRRRRRRRRRRRW....", "....RRKKYYKKRRR.....", ".....RRRRRRRRR......", ".....RRRRRRRRR......", ".....KKK...KKK......", "....KKKK...KKKK....."], "rudolph": ["....Y.Y.....Y.Y.....", "....YYY.....YYY.....", ".....Y.......Y......", ".....Y.......Y......", "...BBB.......BBB....", "...BBBBBBBBBBBBB....", ".....BBBBBBBBB......", ".....BSKBBKSBB......", ".....BSSSSSSBB......", "......SSRRSSB.......", ".......SSSSB........", ".....GGGGGGG........", "....BBBBYBBBBB......", "...BBBBBBBBBBBB.....", "...BBBBBBBBBBBB.....", "....BB.....BB.......", "....KK.....KK.......", "...KKK.....KKK......"], "elf": [".........Y..........", "........GGG.........", ".......GGGGG........", "......GGGGGGG.......", ".....GGGGGGGGG......", "....RRRRRRRRRRR.....", "..SSSSSSSSSSSSSS....", "...SSKSSSSKSSS......", "....SSSSSSSSS.......", ".....SSKKSSS........", "....GGGWWGGGG.......", "...GGGGGGGGGGG......", "...SGGGGGGGGGS......", "....GGKKYYKGG.......", ".....GGGGGGG........", ".....RR...RR........", ".....RR...RR........", "...KKKK...KKKK......"], "frosty": ["......KKKKKKK.......", "......KKKKKKK.......", "......KKKKKKK.......", "......RRRRRRR.......", "....KKKKKKKKKKK.....", ".....WWWWWWWWW......", "....WWWKWWKWWWW.....", "....WWWWWWYYYWW.....", ".....WWKKKKWWW......", "......WWWWWWW.......", "...Y..RRRRRRR..Y....", "....YWWRRWWWWYY.....", ".....WWRRKWWWW......", "....WWWWRKWWWWW.....", "....WWWWWWWWWWW.....", "....WWWWWKWWWWW.....", ".....WWWWWWWWW......", "......WWWWWWW......."], "ginger": [".......BBBBB........", ".....BBBBBBBBB......", "....BBWWWWWBBBB.....", "....BBBBBBBBBBB.....", "....BBKBBBBKBBB.....", "....BBBBBBBBBBB.....", ".....BBWKWBBB.......", "......BBBBBB........", "...BBBBGGGBBBBB.....", "..BBBBBGBGBBBBBB....", "..WBBBBBBBBBBBBW....", "...WBBBBRBBBBBW.....", ".....BBBBBBBB.......", ".....BBBRBBBB.......", ".....BBBBBBBB.......", ".....BBB.BBBB.......", ".....BWB.BWBB.......", "....BBBB.BBBBB......"], "nutcracker": ["......KKKKKKK.......", "......KKKYKKK.......", "......KKYYYKK.......", "......KKKYKKK.......", "......YYYYYYY.......", ".....KKKKKKKKK......", ".....SSSSSSSSS......", ".....SKSSSKSSS......", ".....WWKSSKWWW......", ".....SSKKKKSSS......", "....RYRRRRRYRRR.....", "...RRRYYYYYRRRR.....", "...RRRRRRRRRRRR.....", "...KRRYYYYYRRRK.....", ".....KKKKKKKK.......", ".....KKK..KKK.......", ".....KKK..KKK.......", "....KKKK..KKKK......"]};
Object.assign(pixelSprites,{"tala": [".......KKKKK........", "......KKKKKKK.......", ".....KKKKKKKKK......", ".....KMMMMMMMK......", ".....KMKMMKMKK......", ".....KMMMMMMKK......", ".....KKMWWMKKK..Y...", "....KKKKMMKKKK.YYY..", "....K..GGGG..KYYYYY.", ".......GWWG...YYYYY.", "......GGWWGG.M.YYY..", ".....MGGWWGGMM..Y...", ".....M.GGGG.....Y...", ".......GGGG.........", "......GGGGGG........", "......KK..KK........", "......MM..MM........", ".....BBB..BBB......."], "junjun": [".......KKKKK........", "......KKKKKKKK......", ".....KKKKKKKKK......", ".....KMMMMMMMK......", ".....MMKMMKMMM......", ".....MMMMMMMMM......", "......MMWWMM........", ".......MMMM.........", "......RRRRRR........", "...YY.RRWWRRR.......", "..YWWYRRWWRRRM......", "..YWWYMRRRRRRM......", "...YY..RRRRR........", "......DDDDDD........", "......DDD.DDD.......", "......MM...MM.......", "......MM...MM.......", ".....BBB...BBB......"], "belen": ["........KKKK........", ".......KKKKKK.......", "......KKKKKKKK......", ".....KKKKKKKKKK.....", ".....KMMMMMMMK......", ".....KMKMMKMK.......", ".....KMMMMMMK.......", "......MMWWMM........", "......RRRRRR........", ".....RRWWWWRR.......", "....MRRWWWWRRM......", "...MMWWWWWWWWMM.....", "...BBBBBBBBBBBBB....", "...BGYYGYYGYYGBB....", "....BBBBBBBBBBB.....", "......RRRRRR........", "......KK..KK........", ".....BBB..BBB......."]});
const pixelColors={"R": "#e34841", "W": "#fff0d3", "S": "#e8a473", "K": "#25253d", "Y": "#ffd05b", "G": "#3f9a70", "B": "#b96d47","M":"#b87950","D":"#57748d"};

let mascotSerial=0;

function cqNewCharacter(c,uid,pose="idle",stage=false){
 const [base,face="normal"]=pose.split(":");pose=base;
 const {color,skin,hair,cut,prop}=c;
 const star=(x,y,r)=>Array.from({length:10},(_,i)=>{let a=i*Math.PI/5-Math.PI/2,k=i%2?r*.44:r;return `${x+Math.cos(a)*k},${y+Math.sin(a)*k}`}).join(' ');
 const back=['long','waves'].includes(cut)?`<path d="M68 47Q46 75 57 124L77 132 132 127Q154 86 135 51Z" fill="${hair}"/>`:cut==='bun'?`<circle cx="101" cy="36" r="19" fill="${hair}"/>`:'';
 const hairTop=cut==='beard'?`<path d="M71 62Q70 31 100 28Q131 29 138 63L123 54 78 62Z" fill="${hair}"/><path d="M69 89Q77 120 100 125Q124 119 132 89L115 105Q100 100 84 105Z" fill="${hair}"/>`:cut==='waves'?`<path d="M66 72Q49 44 76 37Q78 17 104 30Q129 20 142 43Q155 62 132 80L130 56Q100 64 83 51Z" fill="${hair}"/>`:`<path d="M67 70Q59 34 100 31Q137 30 137 70L125 52Q111 62 80 54Z" fill="${hair}"/>`;
 const coat=prop==='parol'&&c.id==='ligaya'?`<path d="M73 108Q48 101 48 122Q51 138 72 139M127 108Q151 101 153 122Q149 137 129 139" fill="#f1d9ad" stroke="#cda86c" stroke-width="2"/>`:prop==='mic'?`<path d="M69 111L100 130 131 111 122 169H78Z" fill="#16604e" stroke="#ecc875" stroke-width="2"/><path d="M76 117L100 142 124 117" fill="none" stroke="#f3d58c" stroke-width="4"/>`:`<path d="M77 109L100 126 123 109" fill="none" stroke="#f1d198" stroke-width="5"/>`;
 const scarf=prop==='scarf'?`<path d="M78 105H123L117 119 126 148H113L106 119H78Z" fill="#e7b5bc"/>${['#e98079','#efbb6c','#e5da82','#86be9e','#8195cf','#b99bc9'].map((v,i)=>`<path d="M79 ${106+i*2}H122" stroke="${v}" stroke-width="2"/>`).join('')}`:'';
 const items={tambourine:`<ellipse cx="147" cy="153" rx="20" ry="25" fill="#855639" stroke="#f4cd80" stroke-width="6"/>${Array.from({length:7},(_,i)=>`<circle cx="${147+Math.cos(i*.9)*21}" cy="${153+Math.sin(i*.9)*25}" r="4" fill="#e5e1ce" stroke="#745e42"/>`).join('')}`,parol:`<path d="M147 137V180" stroke="#b48d54" stroke-width="2"/><polygon points="${star(148,139,29)}" fill="#f6d772" stroke="#a8623e" stroke-width="2"/><polygon points="${star(148,139,17)}" fill="#e26d65" stroke="#fff3bd" stroke-width="2"/><circle cx="148" cy="139" r="5" fill="#fff8d0"/><path d="M139 165v13m18-13v13" stroke="#e6b777" stroke-width="3"/>`,mic:`<g transform="rotate(24 146 130)"><rect x="142" y="113" width="8" height="35" rx="3" fill="#d2ad70"/><ellipse cx="146" cy="111" rx="9" ry="11" fill="#343748" stroke="#e4cf9b" stroke-width="2"/><path d="M139 109h14m-13 4h12" stroke="#94929b"/></g>`,scarf:`<polygon points="${star(140,145,11)}" fill="#ecca7e"/>`,basket:`<path d="M127 144q20-33 36 0" fill="none" stroke="#b98a55" stroke-width="5"/><path d="M122 143h46l-6 26h-34Z" fill="#c29a65" stroke="#805739" stroke-width="2"/><path d="M128 150h35m-33 6h31m-28 6h25" stroke="#8d653f" stroke-width="2"/>`,gift:`<rect x="125" y="133" width="42" height="39" rx="4" fill="#477d66" stroke="#e4bd76" stroke-width="2"/><path d="M146 133v39m-21-22h42" stroke="#f0d083" stroke-width="6"/>`,guitar:`<g transform="rotate(38 111 150)"><path d="M102 126Q81 120 82 139Q63 153 80 171Q101 184 117 164Q131 151 115 140Q119 125 102 126Z" fill="#bd8954" stroke="#70472d" stroke-width="3"/><rect x="96" y="93" width="10" height="55" fill="#70472d"/><rect x="93" y="83" width="16" height="14" rx="3" fill="#9e7046"/><circle cx="101" cy="151" r="8" fill="#4b362e"/><path d="M97 91v69m4-69v69m4-69v69" stroke="#f1d39b" stroke-width=".7"/></g>`};
 const special={
  santa:`<path d="M66 53Q72 10 111 18L145 41 131 51Q105 39 66 63Z" fill="#b93f46" stroke="#84323e" stroke-width="2"/><path d="M65 57Q99 42 135 54" fill="none" stroke="#fff0d1" stroke-width="10" stroke-linecap="round"/><circle cx="145" cy="41" r="8" fill="#fff0d1"/>`,
  santapinas:`<path d="M67 53Q72 17 105 21L145 42 131 51Q104 39 67 63Z" fill="#b93f46"/><path d="M66 57Q99 43 135 54" fill="none" stroke="#fff0d1" stroke-width="9" stroke-linecap="round"/><circle cx="145" cy="42" r="7" fill="#fff0d1"/>`,
  rudolph:`<path d="M82 44L75 25 61 18M75 25l2-17M68 22l-9-8M118 44l9-19 14-7m-14 7-2-17m9 14 9-8" fill="none" stroke="#8a5a37" stroke-width="6" stroke-linecap="round"/><ellipse cx="65" cy="53" rx="12" ry="7" transform="rotate(28 65 53)" fill="#a46d47"/><ellipse cx="136" cy="53" rx="12" ry="7" transform="rotate(-28 136 53)" fill="#a46d47"/><ellipse cx="101" cy="86" rx="9" ry="6" fill="#dd4d54"/><circle cx="98" cy="84" r="2.5" fill="#ffb4a3"/>`,
  elf:`<path d="M65 57L86 19Q108 9 143 35L130 57Z" fill="#36855e" stroke="#245942" stroke-width="2"/><path d="M65 56Q100 45 132 56" stroke="#e8c57e" stroke-width="8" fill="none"/><circle cx="143" cy="35" r="7" fill="#f7d990"/><path d="M70 77L57 67 66 87M132 77l13-10-8 20" fill="#d7a17b" stroke="#96664b"/>`,
  frosty:`<path d="M77 50V22H123V50" fill="#344453" stroke="#24323d" stroke-width="2"/><path d="M66 53H135" stroke="#344453" stroke-width="9" stroke-linecap="round"/><path d="M77 45h46" stroke="#b94b55" stroke-width="6"/><path d="M100 83l24 6-24 5Z" fill="#ec9552" stroke="#af6a36"/><circle cx="101" cy="138" r="4" fill="#344453"/><circle cx="101" cy="151" r="4" fill="#344453"/>`,
  ginger:`<path d="M76 55q24-17 48 0M78 101q23 12 44 0M76 158q7-6 14 0t14 0 14 0" fill="none" stroke="#fff0d1" stroke-width="3" stroke-linecap="round"/><circle cx="100" cy="133" r="5" fill="#d34f58" stroke="#fff0d1"/><circle cx="100" cy="148" r="5" fill="#78b895" stroke="#fff0d1"/>`,
  nutcracker:`<path d="M71 57V19H131V57Z" fill="#303347" stroke="#d9b878" stroke-width="2"/><path d="M72 43h58" stroke="#ddbc75" stroke-width="5"/><polygon points="${star(101,33,10)}" fill="#f6d783"/><path d="M72 59H132" stroke="#292c39" stroke-width="7"/><path d="M89 91q6-7 12 0 6-7 12 0" fill="none" stroke="#473033" stroke-width="4"/>`
 }[c.id]||'';
 const backdrop=stage?'':`<circle cx="100" cy="107" r="96" fill="url(#${uid}h)"/><circle cx="100" cy="107" r="78" fill="none" stroke="#e6c77d" stroke-opacity=".4"/><ellipse cx="101" cy="211" rx="43" ry="5" fill="#142e2c" opacity=".3"/>`;
 return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 220" role="img" aria-label="${c.name}"><defs><radialGradient id="${uid}h"><stop stop-color="${color}" stop-opacity=".36"/><stop offset="1" stop-color="${color}" stop-opacity="0"/></radialGradient><linearGradient id="${uid}s"><stop stop-color="${skin}"/><stop offset=".55" stop-color="${skin}"/><stop offset="1" stop-color="${c.id==='frosty'?'#9abdcf':'#7f4e40'}"/></linearGradient><linearGradient id="${uid}c" x2="1" y2="1"><stop stop-color="${color}"/><stop offset="1" stop-color="#243a3a"/></linearGradient></defs>${backdrop}${back}<path d="${pose==="jump"?"M78 163L63 183 76 190 100 169 122 182 137 170 124 163":pose==="runA"?"M78 163L59 188 72 195 101 169 122 190 136 181 124 163":pose==="runB"?"M78 163L70 182 84 193 101 169 139 191 143 179 124 163":pose==="anticipate"||pose==="land"?"M78 163L65 187 83 195 101 171 123 195 139 186 124 163":"M78 163L75 200 91 200 101 169 112 200 127 200 124 163"}" fill="#344453" stroke="#26323d" stroke-width="2"/><path d="${pose==="jump"?"M63 182Q53 182 49 190L75 199 81 190ZM127 174L136 164Q147 164 147 173L133 184Z":pose==="runA"?"M59 187Q48 190 50 199L76 203 78 193ZM126 181Q139 174 144 184L135 196 122 191Z":pose==="runB"?"M71 181Q60 185 65 195L88 201 89 193ZM137 179Q149 176 153 186L142 200 132 192Z":pose==="anticipate"||pose==="land"?"M65 187L56 199H87V190M125 190v9h28l-14-12":"M74 198Q67 200 63 210H92V199M113 199v11h30q-4-10-16-12"}" fill="#302b31" stroke="#8b7b6a" stroke-width="1.5"/><path d="${pose==="jump"||pose==="victory"?"M75 112Q59 110 48 94L39 79Q31 76 30 85L41 113Q57 139 82 134M125 113Q140 116 147 137L151 150Q145 160 137 153L120 135":pose==="runA"?"M75 112Q61 114 55 133L39 137Q36 148 49 150L78 139M125 113Q142 110 153 91L162 88Q170 96 158 111L132 137":pose==="runB"?"M75 112Q61 110 48 94L42 97Q36 110 53 122L78 139M125 113Q143 120 149 141L164 147Q168 159 155 160L120 135":"M75 112Q60 115 55 144L50 160Q55 170 64 165L82 134M125 113Q140 116 147 137L151 150Q145 160 137 153L120 135"}" fill="url(#${uid}s)" stroke="#85503e" stroke-width="1.3"/><path d="M76 104Q100 97 124 104L137 164Q102 177 63 164Z" fill="url(#${uid}c)" stroke="#e1bd79" stroke-opacity=".6" stroke-width="1.7"/>${coat}<path d="M83 137L79 157M121 137l4 20" stroke="#152e2b" stroke-opacity=".25" stroke-width="2"/><path d="M91 92v15q9 8 18 0V92" fill="url(#${uid}s)"/><ellipse cx="69" cy="78" rx="5" ry="9" fill="url(#${uid}s)"/><ellipse cx="132" cy="78" rx="5" ry="9" fill="url(#${uid}s)"/><path d="M72 54Q100 39 130 54L130 84Q124 105 101 109Q77 104 71 84Z" fill="url(#${uid}s)" stroke="#89563d" stroke-width="1.2"/>${hairTop}<path d="M80 68q7-5 14-1m13 0q8-4 14 1" fill="none" stroke="${hair}" stroke-width="2.4" stroke-linecap="round"/>${face==='blink'?'<path d="M80 76q6 4 13 0m14 0q6 4 13 0" fill="none" stroke="#392d2d" stroke-width="2.1" stroke-linecap="round"/>':`<path d="M80 76q6-5 13 0m14 0q6-5 13 0" fill="none" stroke="#392d2d" stroke-width="1.7"/><ellipse cx="87" cy="76" rx="2.7" ry="3.5" fill="#30262c"/><ellipse cx="114" cy="76" rx="2.7" ry="3.5" fill="#30262c"/><circle cx="86" cy="75" r=".8" fill="#fff4d4"/><circle cx="113" cy="75" r=".8" fill="#fff4d4"/>`}<path d="M101 77l-3 9 5 1" fill="none" stroke="#985d47" stroke-width="1.6" stroke-linecap="round"/>${face==='sing'?'<ellipse cx="101" cy="94" rx="7" ry="5.5" fill="#743b3e"/><path d="M97 97q4-3 8 0" stroke="#e99989" stroke-width="1.5" fill="none"/>':face==='hit'?'<path d="M94 97q7-7 14 0" fill="none" stroke="#8b4344" stroke-width="2.6" stroke-linecap="round"/>':face==='smile'||pose==='victory'?'<path d="M91 91q10 4 20 0q-3 12-10 12q-7 0-10-12Z" fill="#8b4344"/><path d="M94 93h14" stroke="#fff4dc" stroke-width="2"/>':'<path d="M91 94q9 6 19 0" fill="none" stroke="#8b4344" stroke-width="2.6" stroke-linecap="round"/>'}${cut==='bun'?'<g fill="none" stroke="#6a5146" stroke-width="1.8"><rect x="77" y="70" width="19" height="13" rx="5"/><rect x="105" y="70" width="19" height="13" rx="5"/><path d="M96 76h9"/></g>':''}${prop==='mic'?`<polygon points="${star(70,89,6)}" fill="#f8d97e"/><polygon points="${star(132,89,6)}" fill="#f8d97e"/>`:''}${scarf}${items[prop]||''}${special}<polygon points="${star(37,55,5)}" fill="#f8d78b"/><polygon points="${star(166,56,7)}" fill="#f8d78b"/></svg>`;
}

export function characterSVG(id,pose='idle',stage=false){
 const c=characters.find(x=>x.id===id)||characters[0], uid=`cq-mascot-${++mascotSerial}`;
 return cqNewCharacter(c,uid,pose,stage);
}

// Paskong Pinoy: original offline vector scenery, built in layers.
const pinoyPalette=['#bf7050','#d29a63','#749087','#a45c59'];
function parolSVG(x,y,r=15,c='#e95a43',animated=false){
 const variant=parseInt(c.slice(1,3),16)%3, tips=variant===1?8:5; const pts=Array.from({length:tips*2},(_,i)=>{const a=-Math.PI/2+i*Math.PI/tips,k=i%2?r*(variant===2?.61:.43):r;return `${Math.cos(a)*k},${Math.sin(a)*k}`}).join(' ');
 return `<g transform="translate(${x} ${y})"><g class="${animated?'parol-sway':''}" style="--delay:${-x%7/2}s"><path d="M0 ${-r-15}V${-r}" stroke="#b99a6b" stroke-width="1.4"/><circle r="${r*1.15}" fill="#ffbc5b" opacity=".10"/>${variant!==0?`<circle r="${r*1.01}" fill="none" stroke="#ffce7b" stroke-width="2"/><circle r="${r*.78}" fill="none" stroke="#f2b967" stroke-width="1" stroke-dasharray="3 2"/>`:``}<polygon points="${pts}" fill="${c}" stroke="#ffda82" stroke-width="1.5" stroke-linejoin="round"/>${Array.from({length:tips},(_,i)=>{let a=-Math.PI/2+i*Math.PI*2/tips;return `<path d="M0 0L${Math.cos(a)*r} ${Math.sin(a)*r}" stroke="#ffe7a1" stroke-width=".8" opacity=".8"/>`}).join('')}<circle r="${r*.27}" fill="#fff2b9"/>${variant===2?`<circle r="${r*.44}" fill="none" stroke="#fff1c2" stroke-width="1.5"/>`:``}<path d="M${-r*.42} ${r*.52}v${r*.75}m${r*.84} ${-r*.75}v${r*.75}" stroke="#e9b353" stroke-width="1.5"/><path d="M${-r*.42-3} ${r*1.1}l3 ${r*.5} 3 ${-r*.5}m${r*.84-6} 0l3 ${r*.5} 3 ${-r*.5}" fill="#db5b46" stroke="#ef9a54" stroke-width=".6"/></g></g>`;
}
function palmSVG(x,y,flip=1){
 return `<g transform="translate(${x} ${y}) scale(${flip} 1)"><path d="M-7 0Q-6 -53 9 -93L15 -93Q3 -48 4 0Z" fill="#554847"/><path d="M-2 -16L4 -16M0 -33L8 -33M3 -51L10 -51M7 -70L13 -70" stroke="#9a7054" opacity=".6" stroke-width="2"/><g fill="#254a49"><path d="M12 -92Q-20 -126 -56 -95Q-13 -106 12 -92Q-35 -96 -48 -65Q-14 -86 12 -92Q-5 -62 -21 -48Q-9 -83 12 -92Q26 -129 53 -113Q28 -112 12 -92Q56 -111 76 -76Q44 -94 12 -92Q49 -82 55 -52Q35 -77 12 -92Z"/><path d="M12 -92Q5 -132 -16 -131Q0 -115 12 -92" fill="#38605a"/></g></g>`;
}
function churchSVG(x,y){
 return `<g transform="translate(${x} ${y})"><path d="M-72 0V-70H-49V-95L-26 -117 -3 -95V-76H16V-126L35 -146 54 -126V-70H70V0Z" fill="#6e6266"/><path d="M-51 -96L-26 -121 -1 -96M14 -126L35 -150 56 -126" fill="none" stroke="#af8c73" stroke-width="4"/><path d="M35 -151v-18m-8 7h16" stroke="#dfbb7e" stroke-width="3"/><path d="M-26 -122v-12m-6 5h12" stroke="#bfa47d" stroke-width="2"/><rect x="-67" y="-66" width="132" height="66" fill="#82716e"/><path d="M-68 -67L-2 -106 63 -67Z" fill="#ad8773"/><path d="M-20 0V-35A18 18 0 0 1 16 -35V0Z" fill="#e4af67"/><path d="M-47 -30v-19a7 7 0 0 1 14 0v19zm81 0v-19a7 7 0 0 1 14 0v19zM28 -89v-21a7 7 0 0 1 14 0v21z" fill="#f5cf86"/><circle cx="-2" cy="-65" r="9" fill="#ffe3a0"/><path d="M-2 -73v16m-8 -8h16" stroke="#a37855" stroke-width="1.5"/><path d="M-78 0H77" stroke="#5b535a" stroke-width="5"/></g>`;
}
function capizWindow(x,y,w=35,h=33){
 let panes='';for(let i=1;i<4;i++)panes+=`<path d="M${x+i*w/4} ${y}v${h}" />`;for(let i=1;i<4;i++)panes+=`<path d="M${x} ${y+i*h/4}h${w}"/>`;
 return `<rect x="${x-3}" y="${y-3}" width="${w+6}" height="${h+6}" fill="#503d3d"/><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#f2c67c"/><g stroke="#9a774d" stroke-width="1">${panes}</g><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="none" stroke="#e7b67b" stroke-width="1"/>`;
}
function houseSVG(x,ground,w,h,i){
 const roof= i%2?'#75464b':'#78594b',wall=pinoyPalette[i%4], y=ground-h;
 return `<g transform="translate(${x} ${y})"><rect width="${w}" height="${h}" fill="${wall}"/><rect y="${h*.56}" width="${w}" height="${h*.44}" fill="#4d5150"/><path d="M-9 0L${w*.46} ${-h*.36} ${w+10} 0Z" fill="${roof}" stroke="#473c42" stroke-width="3"/><path d="M-7 -1H${w+8}" stroke="#d19669" stroke-width="3"/><path d="M${w*.46} ${-h*.36}L${w*.28} 0M${w*.46} ${-h*.36}L${w*.72} 0M${w*.46} ${-h*.36}L${w*.92} 0" stroke="#a67662" opacity=".65" stroke-width="1.5"/><path d="M0 ${h*.56}H${w}M0 6H${w}" stroke="#f0b97b" opacity=".55" stroke-width="2"/>${capizWindow(10,15,w*.32,h*.29)}${capizWindow(w*.57,15,w*.32,h*.29)}<rect x="${w*.4}" y="${h*.65}" width="${w*.25}" height="${h*.35}" fill="#322f3d"/><path d="M4 ${h*.63}v${h*.32}m8 ${-h*.32}v${h*.32}m${w-24} ${-h*.32}v${h*.32}m8 ${-h*.32}v${h*.32}" stroke="#8a7a68" stroke-width="2"/><path d="M0 ${h*.95}H${w}" stroke="#443d42" stroke-width="4"/></g>`;
}
function sariSVG(x,y){
 return `<g transform="translate(${x} ${y})"><rect x="0" y="-74" width="115" height="74" fill="#b37854"/><path d="M-5 -77H119L108 -96H5Z" fill="#5f7466"/><rect x="5" y="-69" width="105" height="15" rx="1" fill="#f5d18a"/><text x="57" y="-58" text-anchor="middle" font-family="monospace" font-weight="bold" font-size="9" fill="#653b35">SARI-SARI STORE</text><rect x="7" y="-50" width="100" height="38" fill="#3f3539"/><rect x="7" y="-25" width="100" height="4" fill="#d5a367"/>${Array.from({length:11},(_,i)=>`<rect x="${12+i*8}" y="${-46+i%3*3}" width="5" height="${12+i%3*3}" fill="${['#d98a4e','#a2a87a','#e2be70','#9a655c'][i%4]}"/>`).join('')}<path d="M7 -13H107" stroke="#f3bc74" stroke-width="3"/></g>`;
}
function bibingkaSVG(x,y){
 return `<g transform="translate(${x} ${y})"><rect x="4" y="-70" width="104" height="70" fill="#a76c4c"/><rect x="10" y="-62" width="92" height="35" fill="#503939"/><path d="M-6 -73H118L104 -91H8Z" fill="#8e493e" stroke="#5b3d3c" stroke-width="2"/>${Array.from({length:6},(_,i)=>`<path d="M${i*20-5} -73h20v7q-10 6 -20 0z" fill="${i%2?'#e9c078':'#bb5145'}"/>`).join('')}<rect x="6" y="-25" width="105" height="8" fill="#e2ab6c"/><path d="M12 -17V0M103 -17V0" stroke="#593e38" stroke-width="5"/><rect x="22" y="-55" width="70" height="13" rx="1" fill="#f3d390"/><text x="57" y="-45" text-anchor="middle" font-family="monospace" font-weight="bold" font-size="8" fill="#704334">BIBINGKA</text>${Array.from({length:3},(_,i)=>`<ellipse cx="${26+i*30}" cy="-27" rx="12" ry="4" fill="#476849"/><ellipse cx="${26+i*30}" cy="-30" rx="9" ry="4" fill="#e4b55f"/><path d="M${25+i*30} -36q-5 -5 1 -9" fill="none" stroke="#ffe7b0" stroke-width="1" opacity=".65"/>`).join('')}<path d="M16 -7H99" stroke="#f0b77a" stroke-width="2"/></g>`;
}
function putoSVG(x,y){
 return `<g transform="translate(${x} ${y})"><rect x="0" y="-69" width="110" height="69" fill="#82536a"/><rect x="7" y="-60" width="96" height="35" fill="#423542"/><path d="M-5 -72H115L102 -91H8Z" fill="#66465c" stroke="#3a3343" stroke-width="2"/>${Array.from({length:6},(_,i)=>`<path d="M${i*20-5} -72h20v7q-10 6 -20 0z" fill="${i%2?'#ebd2a1':'#a36c99'}"/>`).join('')}<rect x="4" y="-25" width="102" height="7" fill="#d0a16e"/><rect x="10" y="-56" width="90" height="13" rx="2" fill="#f1d29b"/><text x="55" y="-46" font-family="monospace" font-size="9" font-weight="bold" text-anchor="middle" fill="#673c59">PUTO BUMBONG</text><rect x="14" y="-31" width="29" height="8" rx="2" fill="#a09b8b"/><path d="M20 -32l-3 -12m12 12 -3 -13m12 13 -3 -13" stroke="#b7b77a" stroke-width="4"/><path d="M20 -47q-7 -6 1 -12m12 12q-6 -6 1 -11" stroke="#ffedcf" opacity=".75" fill="none"/><ellipse cx="76" cy="-28" rx="20" ry="5" fill="#507446"/>${[62,72,82].map(x=>`<rect x="${x}" y="-35" width="8" height="8" rx="3" fill="#b56cce"/>`).join('')}<path d="M9 -17V0M100 -17V0" stroke="#563947" stroke-width="5"/></g>`;
}
function buntingSVG(x,y,w){
 const n=Math.max(4,Math.floor(w/36)), gap=w/(n+1);
 return `<g transform="translate(${x} ${y})"><path d="M0 0Q${w/2} 29 ${w} 0" stroke="#a59476" stroke-width="1.2" fill="none"/>${Array.from({length:n},(_,i)=>{const xx=(i+1)*gap, u=xx/w, yy=58*u*(1-u), half=Math.min(7,gap*.22);return `<g class="flag-sway" style="--delay:${-i*.37}s" transform="translate(${xx} ${yy})"><path d="M${-half} 0H${half}L0 15Z" fill="${['#d9564c','#e7b95e','#4f9473','#d18a6b'][i%4]}" stroke="#4b3943" stroke-width=".5"/><path d="M${-half+1} 1H${half-1}" stroke="#fff0b6" opacity=".6" stroke-width=".65"/></g>`}).join('')}</g>`;
}
function familySVG(x,y,animated=false,phase=0){
 // A small Noche Buena gathering at the roadside veranda, well behind the running lane.
 const person=(px,py,scale,shirt,hair,skin,kind,wave=false)=>`<g transform="translate(${px} ${py}) scale(${scale})"><g class="${animated?'family-bob':''}" style="--delay:${-px/40}s">
 <ellipse cx="0" cy="1" rx="10" ry="2.5" fill="#332f3b" opacity=".55"/>
 <path d="M-5 -12L-6 0M5 -12L6 0" stroke="#34323c" stroke-width="5" stroke-linecap="round"/>
 <path d="M-10 -30Q0 -35 10 -30L12 -12H-12Z" fill="${shirt}" stroke="#443a42" stroke-width="1.1"/>
 <path d="M-8 -28L-15 -19 -10 -16M8 -28L${wave?'15 -32 17 -'+(phase?45:39):'15 -20 10 -17'}" fill="none" stroke="${skin}" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>
 ${kind==='lola'?'<circle cx="0" cy="-51" r="6" fill="#b7a6a0"/>':''}
 <circle cy="-41" r="10" fill="${skin}"/>
 <path d="M-10 -40Q-13 -54 0 -53Q12 -54 11 -40L5 -46 -7 -46Z" fill="${hair}"/>
 ${kind==='nanay'?`<path d="M-10 -47Q-15 -37 -10 -31L-7 -36M10 -47Q15 -37 10 -31L7 -36" fill="${hair}"/>`:''}
 <path d="M-6 -41q2 -2 4 0m4 0q2 -2 4 0" stroke="#493138" stroke-width="1.2" stroke-linecap="round" fill="none"/>
 <path d="M-3 -36q3 4 6 0" fill="#7e4240" stroke="#7e4240" stroke-width="1.1" stroke-linecap="round"/>
 ${kind==='lola'?'<g stroke="#704e48" fill="none" stroke-width=".8"><circle cx="-4" cy="-41" r="3.1"/><circle cx="4" cy="-41" r="3.1"/><path d="M-1 -41H1"/></g>':''}
 </g></g>`;
 return `<g transform="translate(${x} ${y})"><ellipse cx="0" cy="2" rx="77" ry="6" fill="#383340" opacity=".35"/>
 ${person(-43,-2,1.04,'#b44d47','#352f37','#cb946a','tatay',true)}
 ${person(39,-2,1.04,'#548e74','#392e36','#bc805a','nanay')}
 ${person(0,-7,.98,'#a36c98','#aea5a0','#c78e65','lola')}
 <g><path d="M-39 -22H39L34 -17H-34Z" fill="#d9b07a" stroke="#644638" stroke-width="1.1"/>
 <path d="M-32 -17V0M32 -17V0" stroke="#6b4b3a" stroke-width="3"/>
 <path d="M-28 -18H28L23 -3H-23Z" fill="#a54445" stroke="#e0b569" stroke-width=".8"/>
 <ellipse cx="-15" cy="-23" rx="13" ry="4" fill="#536f43"/><ellipse cx="-15" cy="-25" rx="10" ry="3.2" fill="#e8ad5d"/>
 <ellipse cx="13" cy="-23" rx="12" ry="4" fill="#53734a"/><path d="M6 -24h15m-13 -3h11" stroke="#b66ec6" stroke-width="3.5" stroke-linecap="round"/>
 <rect x="-2" y="-31" width="5" height="9" rx="1" fill="#f3c478"/>
 <circle cx=".5" cy="-32" r="2" fill="#fff0bc"/></g>
 ${person(-61,3,.72,'#e2b45b','#392e35','#d29b70','bata')}
 ${person(60,3,.74,'#7196a0','#393039','#c48a61','bata',true)}
 <g class="${animated?'family-spark':''}" fill="#ffdda0" opacity=".9"><path d="M-55 -70v8m-4 -4h8M51 -66v6m-3 -3h6" stroke="#ffe3ac" stroke-width="1.1" stroke-linecap="round"/></g>
 </g>`;
}
function childSVG(x,y,i,animated=false){
 const colors=['#c95f43','#e4b65f','#549388'];
 return `<g transform="translate(${x} ${y})"><g class="${animated?'caroler-bob':''}" style="--delay:${-i*.21}s"><ellipse cy="1" rx="12" ry="3" fill="#29283a" opacity=".5"/><path d="M-6 -13L-7 -1M6 -13L7 -1" stroke="#38333c" stroke-width="5" stroke-linecap="round"/><path d="M-10 -33Q0 -38 10 -33L12 -13H-12Z" fill="${colors[i%3]}" stroke="#443c40" stroke-width="1.2"/><path d="M-9 -29L-15 -19 -7 -23M9 -29L15 -20 7 -23" fill="none" stroke="#bd805a" stroke-width="4" stroke-linecap="round"/><circle cy="-44" r="10" fill="#cb9269"/><path d="M-10 -43Q-13 -57 0 -56Q12 -57 11 -43L5 -49 -7 -48Z" fill="#382e35"/><circle cx="-3.5" cy="-43" r="1" fill="#46323a"/><circle cx="4" cy="-43" r="1" fill="#46323a"/><ellipse cy="-38" rx="2.6" ry="2" fill="#783d3c" class="caroler-mouth"/>${i%3===0?'<circle cx="-12" cy="-23" r="7" fill="#e8c680" stroke="#9c6e43" stroke-width="2"/><circle cx="-12" cy="-23" r="4" fill="#77584d"/>':i%3===1?'<path d="M-8 -26L0 -23 8 -26V-17L0 -14 -8 -17Z" fill="#f4ddad" stroke="#876c57" stroke-width="1"/>':'<path d="M9 -26v-29" stroke="#bc8f58" stroke-width="2"/><path d="M9 -62l2 5 6 0 -5 4 2 6 -5 -3 -5 3 2 -6 -5 -4 6 0Z" fill="#ffcb68" stroke="#9e7049" stroke-width="1"/>'}</g></g>`;
}
function svgDoc(w,h,content,cls=''){
 return `<svg xmlns="http://www.w3.org/2000/svg" class="${cls}" viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMid slice">${content}</svg>`;
}
function skySVG(w=960,h=370){
 return `<defs><linearGradient id="pinoySky" x2="0" y2="1"><stop stop-color="#151e3b"/><stop offset=".66" stop-color="#51445a"/><stop offset="1" stop-color="#b87d60"/></linearGradient><radialGradient id="moonHalo"><stop stop-color="#f8cc8c" stop-opacity=".22"/><stop offset="1" stop-color="#f8cc8c" stop-opacity="0"/></radialGradient></defs><rect width="${w}" height="${h}" fill="url(#pinoySky)"/>${Array.from({length:67},(_,i)=>`<circle class="pinoy-star" style="--delay:${-(i%9)/2}s" cx="${(i*137+31)%w}" cy="${(i*73+12)%145}" r="${i%8===0?1.5:.65}" fill="#ffe6ae" opacity="${.35+i%5*.12}"/>`).join('')}<circle cx="${w*.78}" cy="75" r="70" fill="url(#moonHalo)"/><circle cx="${w*.78}" cy="75" r="27" fill="#ffe0a1"/><path d="M0 220Q${w*.14} 151 ${w*.28} 203T${w*.55} 193T${w*.8} 195T${w} 220V370H0Z" fill="#484e59"/>`;
}
function distantTile(){
 return `${`<g transform="translate(190 255) scale(1.30)">${churchSVG(0,0)}</g>`}${palmSVG(67,269)}${palmSVG(354,270,-1)}<path d="M0 268Q80 248 150 267T310 263T480 268V300H0Z" fill="#3b5050"/>`;
}
function villageTile(variant=0){
 const sets=[
  `${houseSVG(8,280,120,99,0)}${houseSVG(148,280,126,117,1)}${sariSVG(289,280)}${houseSVG(420,280,125,103,2)}${bibingkaSVG(570,280)}${putoSVG(708,280)}`,
  `${houseSVG(8,280,138,114,2)}${bibingkaSVG(165,280)}${houseSVG(306,280,148,124,1)}${putoSVG(476,280)}${sariSVG(618,280)}${palmSVG(785,275)}`,
  `${sariSVG(12,280)}${houseSVG(150,280,126,110,0)}${putoSVG(291,280)}${houseSVG(430,280,150,125,2)}${bibingkaSVG(603,280)}${palmSVG(792,275,-1)}`
 ];
 return sets[variant%3]+`<path d="M0 280H840V291H0Z" fill="#716e65"/><path d="M0 284H840" stroke="#b79a79" stroke-width="2"/>`;
}
export function landscapeSVG(){
 return svgDoc(960,370,`${skySVG()}<g opacity=".78">${distantTile()}<g transform="translate(480 0)">${distantTile()}</g></g><g transform="translate(-15 0)">${villageTile()}<g transform="translate(840 0)">${villageTile()}</g></g><rect y="291" width="960" height="79" fill="#454550"/><path d="M0 299H960" stroke="#8b7a72" stroke-width="4"/><path d="M0 345H960" stroke="#b49b79" stroke-width="2" stroke-dasharray="35 29"/>${buntingSVG(0,94,288)}${buntingSVG(671,94,289)}${parolSVG(74,130,34,'#d95b4b',true)}${parolSVG(192,153,22,'#4f9b70',true)}${parolSVG(767,148,25,'#e69b45',true)}${parolSVG(896,117,36,'#d95848',true)}${childSVG(166,310,0,true)}${childSVG(200,310,1,true)}${childSVG(234,310,2,true)}${familySVG(777,287,true)}`,'landscape pinoy-landscape');
}
let pinoyAssets=null;
function pinoyImages(){
 if(pinoyAssets)return pinoyAssets;
 const img=(w,h,content)=>{const im=new Image();im.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svgDoc(w,h,content).replace(' viewBox=',` width="${w}" height="${h}" viewBox=`));return im;};
 pinoyAssets={sky:img(960,370,skySVG()),far:img(480,370,distantTile()),village:[0,1,2].map(i=>img(840,370,villageTile(i))),flags:img(240,42,buntingSVG(0,3,240)),lanterns:['#d75b48','#55a477','#df9f49'].map(c=>img(60,92,parolSVG(30,40,20,c))),kids:[0,1,2].map(i=>img(40,75,childSVG(20,68,i))),family:[0,1].map(i=>img(164,92,familySVG(82,85,false,i)))};
 return pinoyAssets;
}
function drawPinoyStage(ctx,t,W,H,feedback,mapId='pinoy'){
 const a=pinoyImages(),motion=typeof matchMedia==='function'&&!matchMedia('(prefers-reduced-motion: reduce)').matches, now=motion?performance.now()/1000:0,scroll=Math.max(0,t);
 const ready=im=>im?.complete&&im.naturalWidth;
 const g=ctx.createLinearGradient(0,0,0,H);g.addColorStop(0,'#171f3d');g.addColorStop(1,'#b77b61');ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
 if(ready(a.sky))ctx.drawImage(a.sky,0,0,W,H);
 const skyTint={snow:'#8abbe0',workshop:'#b08ab0',candy:'#e6a4bb',city:'#6b86bf',plaza:'#e4b57c',coast:'#67b3c0',forest:'#6ca18a'}[mapId];
 if(skyTint){ctx.save();ctx.globalAlpha=.20;ctx.fillStyle=skyTint;ctx.fillRect(0,0,W,250);ctx.restore();}
 const tile=(im,w,speed)=>{if(!ready(im))return;const off=(scroll*speed)%w;for(let x=-off;x<W;x+=w)ctx.drawImage(im,x,0,w,H);};
 tile(a.far,480,15);const villageOffset=scroll*48,first=Math.floor(villageOffset/840);for(let j=-1;j<=Math.ceil(W/840);j++){const im=a.village[((first+j)%3+3)%3];if(ready(im))ctx.drawImage(im,j*840-villageOffset%840,0,840,H);}
 ctx.fillStyle='#665e5c';ctx.fillRect(0,280,W,10);ctx.fillStyle='#bd9d79';ctx.fillRect(0,288,W,3);
 ctx.fillStyle='#41414b';ctx.fillRect(0,291,W,79);ctx.fillStyle='#56515a';ctx.fillRect(0,291,W,12);
 ctx.fillStyle='#88796b';for(let x=-(scroll*75%94);x<W;x+=94)ctx.fillRect(x,341,37,2);
 // Festive background life stays on the sidewalk, behind the playable lane.
 const origin=Math.floor(scroll*48/285);
 for(let j=-1;j<Math.ceil(W/285)+1;j++){
  const i=origin+j,x=j*285-(scroll*48%285);
  if(ready(a.flags))ctx.drawImage(a.flags,x,81,240,42);
  const lan=a.lanterns[((i%3)+3)%3];
  if(ready(lan)){ctx.save();if(feedback==='good'||feedback==='bad'){const glow=ctx.createRadialGradient(x+60,136,4,x+60,136,37);glow.addColorStop(0,feedback==='good'?'#7ff3a64d':'#ff77704d');glow.addColorStop(1,'#ffffff00');ctx.fillStyle=glow;ctx.fillRect(x+23,99,74,74);}ctx.translate(x+60,96);ctx.rotate(Math.sin(now*1.4+i)*.065);ctx.drawImage(lan,-30,0,60,92);ctx.restore();}
  if(i%3===0)for(let k=0;k<3;k++){const im=a.kids[k];if(ready(im))ctx.drawImage(im,x+101+k*23,226+Math.sin(now*5+k*1.9)*(feedback==='good'?3.5:1.8),32,56);}
  if(((i%3)+3)%3===1){const im=a.family[motion?Math.floor(now*2)%2:0];if(ready(im))ctx.drawImage(im,x+87,197,164,92);}
 }
 // Warm firefly-like festive sparkles, not snowfall.
 for(let i=0;i<26;i++){let x=(i*137+now*3)%W,y=34+(i*83)%225;ctx.globalAlpha=.18+.22*(1+Math.sin(now*1.7+i));ctx.fillStyle='#ffd88b';ctx.fillRect(x,y,i%5===0?2:1,i%5===0?2:1);}ctx.globalAlpha=1;
}

const cqSpriteCache=new Map();
export function loadSprite(id,pose='idle'){const key=id+':'+pose;if(!cqSpriteCache.has(key)){const img=new Image();img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(characterSVG(id,pose,true).replace(' viewBox=', ' width="200" height="220" viewBox='));cqSpriteCache.set(key,img);}return cqSpriteCache.get(key);}
// Obstacle art uses layered silhouettes, gradients, highlights and ground shadows.
function obstacleArt(ctx,x,y,style){
 ctx.save();ctx.translate(x,y);ctx.scale(1.42,1.42);
 ctx.shadowColor='#0b1524';ctx.shadowBlur=4;ctx.shadowOffsetY=1;
 ctx.fillStyle='#173b5350';ctx.beginPath();ctx.ellipse(0,3,30,7,0,0,Math.PI*2);ctx.fill();
 const round=(x,y,w,h,r,fill,stroke)=>{ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fillStyle=fill;ctx.fill();if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=1.8;ctx.stroke();}};
 const grad=(x,y,X,Y,stops)=>{const g=ctx.createLinearGradient(x,y,X,Y);stops.forEach(([p,c])=>g.addColorStop(p,c));return g;};
 if(style===0){
  // Lechon on a banana-leaf serving tray.
  ctx.fillStyle='#506b38';ctx.beginPath();ctx.ellipse(0,-4,40,9,0,0,7);ctx.fill();
  round(-39,-7,78,6,3,'#a87a43','#62442f');
  const skin=grad(-30,-40,28,-7,[[0,'#f6ba69'],[.4,'#ca7739'],[1,'#8d3f28']]);
  ctx.fillStyle=skin;ctx.strokeStyle='#713f2b';ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(-6,-25,28,17,0,0,7);ctx.fill();ctx.stroke();
  round(-24,-15,13,11,5,'#ac5f33');round(12,-15,13,11,5,'#ac5f33');
  ctx.fillStyle='#d88a46';ctx.beginPath();ctx.ellipse(24,-25,15,13,-.13,0,7);ctx.fill();ctx.stroke();
  ctx.beginPath();ctx.moveTo(19,-34);ctx.lineTo(17,-47);ctx.lineTo(29,-38);ctx.closePath();ctx.fillStyle='#e9a156';ctx.fill();ctx.stroke();
  round(32,-29,11,9,4,'#d98d52','#794329');ctx.fillStyle='#60362b';ctx.fillRect(38,-26,2,2);ctx.beginPath();ctx.arc(27,-28,1.6,0,7);ctx.fill();
  ctx.strokeStyle='#ad633c';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(-32,-27);ctx.quadraticCurveTo(-44,-43,-41,-32);ctx.stroke();
  ctx.strokeStyle='#ffd294';ctx.lineWidth=3;ctx.beginPath();ctx.ellipse(-8,-28,18,8,-.15,3.5,5.2);ctx.stroke();
 }else if(style===1){
  // Woven bayong, with a sturdy arched handle.
  ctx.strokeStyle='#b58a57';ctx.lineWidth=6;ctx.beginPath();ctx.ellipse(0,-36,15,20,0,Math.PI,Math.PI*2);ctx.stroke();
  round(-28,-39,56,39,7,grad(-28,-40,28,0,[[0,'#e9c48a'],[1,'#94613b']]),'#67462f');
  ctx.save();ctx.beginPath();ctx.roundRect(-26,-37,52,35,5);ctx.clip();
  for(let i=-60;i<65;i+=8){ctx.strokeStyle='#8f613e';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(i,-40);ctx.lineTo(i+40,0);ctx.stroke();ctx.strokeStyle='#f4d199';ctx.beginPath();ctx.moveTo(i,-40);ctx.lineTo(i-40,0);ctx.stroke();}ctx.restore();
  round(-28,-35,56,6,1,'#b4493d'); 
 }else if(style===2){
  // Bilao of bibingka wrapped in banana leaves.
  ctx.fillStyle='#b58a51';ctx.beginPath();ctx.ellipse(0,-15,37,14,0,0,7);ctx.fill();ctx.strokeStyle='#68482f';ctx.lineWidth=3;ctx.stroke();
  ctx.fillStyle='#466840';ctx.beginPath();ctx.ellipse(0,-19,31,10,0,0,7);ctx.fill();
  for(const x of [-18,0,18]){ctx.fillStyle='#345a39';ctx.beginPath();ctx.ellipse(x,-22,12,7,0,0,7);ctx.fill();ctx.fillStyle='#ecc079';ctx.beginPath();ctx.ellipse(x,-25,10,5,0,0,7);ctx.fill();ctx.fillStyle='#a46a3e';ctx.fillRect(x-4,-27,8,2);}
 }else if(style===3){
  // Bamboo puto bumbong steamer with banana-leaf plate.
  round(-25,-24,50,24,5,'#958477','#564f4e');round(-29,-30,58,8,3,'#d4b3a0','#78695e');
  for(const x of [-17,-2,13]){ctx.save();ctx.translate(x,-25);ctx.rotate(.16);round(-5,-34,10,35,3,'#a6a66a','#526443');round(-6,-34,12,5,2,'#d8c18d');ctx.restore();}
  ctx.fillStyle='#567744';ctx.beginPath();ctx.ellipse(21,-6,18,5,0,0,7);ctx.fill();
  for(let i=0;i<3;i++)round(9+i*7,-13,7,8,3,'#a85cc1','#6d387e');
 }else{
  // Stack of Christmas aguinaldo parcels with woven ribbon.
  round(-28,-29,56,29,4,'#b64f43','#753b32');round(-23,-53,46,24,4,'#52866b','#315747');
  round(-5,-53,10,53,1,'#f3ca7b');round(-29,-21,58,7,2,'#f5d395');
  ctx.strokeStyle='#f8d78b';ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(0,-53);ctx.bezierCurveTo(-24,-74,-28,-50,0,-53);ctx.bezierCurveTo(24,-74,28,-50,0,-53);ctx.stroke();
 }
 ctx.restore();
}
const obstacleRaster=new Map();
// A committed success always completes its visible arc, even when the next beat is a rest.
export function carolerJumpHeight(visual,now){
 if(!['success','protected'].includes(visual?.kind)||!Number.isFinite(visual.at))return 0;
 const elapsed=now-visual.at;
 const duration=visual.launchedAt!=null?1.10:.82;
 if(elapsed<0||elapsed>=duration)return 0;
 const u=elapsed/duration;
 return 142*Math.sin(Math.PI*u)**.75;
}
export function drawStage(ctx,t,game){
 const canvas=ctx.canvas, wall=performance.now();if(!game.stageRect||wall-(game.stageRectAt||0)>250){game.stageRect=canvas.getBoundingClientRect();game.stageRectAt=wall;}const rect=game.stageRect,dpr=Math.min(1,window.devicePixelRatio||1);
 const pw=Math.max(1,Math.round(rect.width*dpr)),ph=Math.max(1,Math.round(rect.height*dpr));
 if(canvas.width!==pw||canvas.height!==ph){canvas.width=pw;canvas.height=ph;}
 const H=370,scale=ph/H,W=pw/scale;ctx.setTransform(scale,0,0,scale,0,0);
 const mapId=game.map?.id||'pinoy',map=questMaps.find(m=>m.id===mapId)||questMaps[0];
 const sceneryTime=game.worldTime??t;
 if(mapId==='pinoy')drawPinoyStage(ctx,sceneryTime,W,H,game.feedback,mapId);else drawAlternateMap(ctx,sceneryTime,W,H,mapId,game.feedback);
 drawCinematicStreet(ctx,sceneryTime,W,mapId,game.streak||0);
  const atmosphere=game.atmosphere||0;
  if(atmosphere>0){ctx.save();ctx.globalAlpha=atmosphere*.20;ctx.fillStyle=game.show?.finale?'#ffce79':'#f5dba2';ctx.fillRect(0,0,W,Math.min(158,H*.45));ctx.restore();}
 const drawObstacle=(x,y,id)=>{const index=id%map.obstacles.length,key=mapId+':'+index;let image=obstacleRaster.get(key);if(!image){image=document.createElement('canvas');image.width=192;image.height=176;const c=image.getContext('2d');if(mapId==='pinoy')obstacleArt(c,96,150,index);else drawMapObstacle(c,96,150,mapId,index);obstacleRaster.set(key,image);}ctx.drawImage(image,x-96,y-150);};
 const visual=game.visual||{},phase=performance.now()/1000;
 const heroX=Math.max(86,Math.min(151,W*.19)),ground=290,delay=game.renderDelay||0;
 const rest=isRestAt(game.song,t);
 const gate=game.song.gates[game.gateIndex];
 const until=gate?gate.end+delay-t:Infinity;
 // One continuous arc per resolved obstacle, independent of flickering pitch.
 const elapsed=visual.launchedAt!=null?(t-visual.launchedAt)/(visual.rate||1):phase-(visual.at||0);
 const jump=visual.award==='PAROL SHIELD'?0:carolerJumpHeight(visual,(visual.at||0)+elapsed);
 const hit=visual.kind==='hit'&&elapsed<.65,bob=jump>0?0:Math.sin(sceneryTime*14)*2.5;
 ctx.fillStyle='#292938';ctx.beginPath();ctx.ellipse(heroX,ground+3,Math.max(8,29-jump*.15),5,0,0,7);ctx.fill();
 // Obstacles travel at a constant rate instead of piling up at the screen edge.
 const approach=Math.min(3.3,Math.max(1.2,(W-heroX-38)/165));
 const obstacleX=obstacle=>{const contact=obstacle.collision??obstacle.end+delay,span=Math.max(.15,obstacle.appear!=null?contact-obstacle.appear:approach),delta=contact-t;
  const distance=Math.max(8,W-heroX-50-58),speed=Math.max(250,distance/span);
  return heroX+50+(delta>=0?delta/span*distance:delta*speed);
 };
 if(!rest)for(let gi=game.gateIndex;gi<game.song.gates.length;gi++){const obstacle=game.song.gates[gi];if(obstacle.appear!=null&&t<obstacle.appear)break;
  const delta=(obstacle.collision??obstacle.end+delay)-t;
  if(obstacle.appear!=null?(!obstacleVisible(game.song,obstacle,t)||t>=obstacle.collision):(delta>approach||delta<-.07))continue;
  const span=obstacle.appear!=null?obstacle.collision-obstacle.appear:approach;
  const contactGap=50;
  const x=obstacleX(obstacle);
  // Amber ground marker separates the challenge from the busy barangay scenery.
  ctx.save();ctx.fillStyle='#ffd374';ctx.globalAlpha=.8;ctx.beginPath();ctx.ellipse(x,ground+5,43,5,0,0,7);ctx.fill();ctx.restore();
  drawObstacle(x,ground,obstacle.id);
  ctx.save();ctx.translate(x,ground-148+Math.sin(phase*4+obstacle.id)*4);ctx.fillStyle='#ffe39a';ctx.strokeStyle='#a87339';ctx.lineWidth=1.5;ctx.beginPath();for(let j=0;j<10;j++){const angle=-Math.PI/2+j*Math.PI/5,r=j%2?5:12;j?ctx.lineTo(Math.cos(angle)*r,Math.sin(angle)*r):ctx.moveTo(Math.cos(angle)*r,Math.sin(angle)*r);}ctx.closePath();ctx.fill();ctx.stroke();ctx.restore();
  game.renderedGates?.add(obstacle.id);
  // A high-contrast, anchored warning stays visible from the first appearance.
  const wx=Math.min(W-90,Math.max(85,x)), wy=ground-125;
  ctx.save();ctx.fillStyle='#202438';ctx.strokeStyle='#ffcf70';ctx.lineWidth=2;ctx.beginPath();ctx.roundRect(wx-71,wy-19,142,24,6);ctx.fill();ctx.stroke();
  ctx.fillStyle='#ffda85';ctx.font='bold 12px system-ui';ctx.textAlign='center';
  const names=map.obstacles;
  ctx.fillText('! '+names[obstacle.id%names.length].toUpperCase(),wx,wy-3);
  ctx.fillStyle='#ffcf70';ctx.beginPath();ctx.moveTo(wx-6,wy+6);ctx.lineTo(wx+6,wy+6);ctx.lineTo(wx,wy+13);ctx.fill();
  ctx.restore();
 }
 if(visual.atSong!=null&&elapsed>=0&&elapsed<1.7){
  const prior=visual.gate||game.song.gates[game.gateIndex-1];
  const gap=50;
  if(prior){const x=obstacleX(prior);if(x>-100&&x<W+100){
    drawObstacle(x,ground,prior.id);
    if(visual.kind==='success'&&t>=visual.atSong&&!(typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches)){
     const names=map.obstacles;
     drawCinematicObstacle(ctx,cinematicObstacleKind(names[prior.id%names.length]),x,ground,(t-visual.atSong)/(visual.rate||1));
    }
   }}
 }
 // Festive ground trail and sparkling response to the actual collision, not live pitch.
 const reduced=typeof window.matchMedia==='function'&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
 if(!reduced){
  ctx.save();
  if(game.feverActive){const glow=ctx.createLinearGradient(0,0,0,H);glow.addColorStop(0,'#f8cc6433');glow.addColorStop(.5,'#f8cc6400');glow.addColorStop(1,'#f8cc6433');ctx.fillStyle=glow;ctx.fillRect(0,0,W,H);}
  if(game.goldenTrail||game.feverActive){for(let i=0;i<12;i++){ctx.globalAlpha=(1-i/12)*.55;ctx.fillStyle=i%2?'#ffdf89':'#c2f4ac';ctx.beginPath();ctx.arc(heroX-i*8,ground-36-jump*.7+Math.sin(phase*8+i)*8,2+(12-i)*.24,0,Math.PI*2);ctx.fill();}ctx.globalAlpha=1;}
  for(let i=0;i<22;i++){
   const x=((i*137.3-sceneryTime*(12+i%3*5))%W+W)%W,y=38+(i*53)%192+Math.sin(sceneryTime*1.7+i)*6;
   ctx.globalAlpha=.18+.18*(1+Math.sin(sceneryTime*2+i))/2;ctx.fillStyle=i%3?'#ffe1a0':'#b9ead8';ctx.beginPath();ctx.arc(x,y,1.2+i%3*.4,0,Math.PI*2);ctx.fill();
  }
  if(visual.kind==='success'&&elapsed>=0&&elapsed<.9){
   for(let i=0;i<16;i++){
    const angle=i*Math.PI*2/16,dist=20+elapsed*102,xx=heroX+Math.cos(angle)*dist,yy=ground-68-jump*.5+Math.sin(angle)*dist*.58;
    ctx.globalAlpha=Math.max(0,1-elapsed/.9);ctx.fillStyle=i%2?'#f9d478':'#9af2b6';ctx.beginPath();ctx.arc(xx,yy,2.5+(i%3),0,Math.PI*2);ctx.fill();
   }
  }
  if(visual.award==='PAROL SHIELD'&&elapsed>=0&&elapsed<.85){ctx.globalAlpha=.6*(1-elapsed/.85);ctx.strokeStyle='#ffe3a1';ctx.lineWidth=5;ctx.beginPath();ctx.arc(heroX,ground-52,64+elapsed*12,0,Math.PI*2);ctx.stroke();}
  if(hit){ctx.globalAlpha=.22*(1-elapsed/.65);ctx.fillStyle='#ff6666';ctx.beginPath();ctx.arc(heroX,ground-42,65,0,Math.PI*2);ctx.fill();}
  ctx.restore();
 }
 // Reactive, chart-onset synchronized ambience (not a physical hardware effect).
 if(!reduced){
  const pulse=game.beatPulse||0,energy=game.feverActive?1:Math.min(1,(game.streak||0)/10);
  ctx.save();
  const colors=mapId==='lanternfest'?['#ffbb65','#e996ff','#88eac5']:mapId==='wonderland'?['#b6c5ff','#f7d89f','#f6b5e4']:['#ffdc8b','#b3ebc1','#ffaca1'];
  for(let i=0;i<Math.min(14,Math.ceil(W/72));i++){
   const x=(i+.5)*W/Math.min(14,Math.ceil(W/72)),y=29+Math.sin(i*1.8+sceneryTime*.9)*8;
   ctx.globalAlpha=.12+pulse*.25+energy*.17;ctx.fillStyle=colors[i%3];ctx.beginPath();ctx.arc(x,y,9+energy*5+pulse*5,0,Math.PI*2);ctx.fill();
   ctx.globalAlpha=.75;ctx.beginPath();ctx.arc(x,y,3+pulse*1.4,0,Math.PI*2);ctx.fill();
  }
  // Background audience silhouettes wave in response to successful singing.
  for(let i=0;i<4;i++){const x=(W*.43+i*W*.16+Math.sin(sceneryTime*.4+i)*9)%W,y=ground-34;
   ctx.globalAlpha=.30+energy*.24;ctx.strokeStyle=colors[i%3];ctx.fillStyle=colors[i%3];ctx.lineWidth=3;ctx.lineCap='round';ctx.beginPath();ctx.arc(x,y-13,4,0,Math.PI*2);ctx.fill();ctx.beginPath();ctx.moveTo(x,y-7);ctx.lineTo(x,y+5);ctx.moveTo(x,y-4);ctx.lineTo(x-8,y-4-energy*8*Math.sin(sceneryTime*4+i));ctx.moveTo(x,y-4);ctx.lineTo(x+8,y-4-energy*8*Math.cos(sceneryTime*4+i));ctx.stroke();
  }
  ctx.restore();
 }
 // Special effects use the background band, clear of the hero, obstacle and lyrics.
 if(!reduced){
  drawExhibitWorldEvent(ctx,game.show,sceneryTime,W,H);
  if(visual.kind==='success'&&elapsed>=0&&elapsed<.85)drawExhibitSignature(ctx,game.character.id,heroX,ground,jump,elapsed);
 }
 // Player is always rendered above the obstacle art.
 {
  if(game.sprite?.complete&&game.sprite.naturalWidth){
   const airborne=jump>18,landing=elapsed>=.92&&elapsed<1.16&&['success','protected'].includes(visual.kind);
   const anticipation=!reduced&&gate&&until>0&&until<.65&&game.feedback==='good'&&!airborne&&!landing;
   const poseName=airborne?'jump':landing?'land':anticipation?'anticipate':hit?'idle':!reduced&&game.worldTime!=null?(Math.floor(sceneryTime*7)%2?'runA':'runB'):'idle';
   const singing=game.voiceDetected&&game.lastVoiceAt!=null&&wall-game.lastVoiceAt<350;
    const face=hit?'hit':!reduced&&(phase+characters.indexOf(game.character)*.19)%4.7<.14?'blink':singing&&Math.floor(phase*6)%2===0?'sing':airborne?'smile':'normal';
    const pose=loadSprite(game.character.id,poseName+(face==='normal'?'':':'+face));
   const im=pose.complete&&pose.naturalWidth?pose:game.sprite;
   const personality=characters.indexOf(game.character)%3;
   ctx.save();ctx.translate(heroX,ground-jump+bob);if(!reduced){ctx.rotate(hit?-.10:airborne?Math.sin(Math.PI*Math.min(1,elapsed/1.1))*(personality===0?-.13:personality===1?.10:-.06):0);ctx.scale(landing||anticipation?1.10:1,landing||anticipation?.88:1);}
   ctx.imageSmoothingEnabled=true;ctx.drawImage(im,-53,-116,106,116);ctx.restore();
  }
  else{ctx.font='58px sans-serif';ctx.fillText(game.character.emoji,heroX-35,ground-9-jump);}
 }
 if(game.festiveOutfit){ctx.save();ctx.fillStyle='#e6b866';ctx.strokeStyle='#9b7137';ctx.lineWidth=1;ctx.beginPath();ctx.roundRect(heroX-13,ground-62-jump+bob,27,7,3);ctx.fill();ctx.stroke();ctx.beginPath();ctx.roundRect(heroX+6,ground-57-jump+bob,7,19,2);ctx.fill();ctx.stroke();ctx.fillStyle='#fff0c5';ctx.fillRect(heroX+6,ground-45-jump+bob,7,3);ctx.restore();}
 if(game.goldenMic){ctx.save();ctx.fillStyle='#ffda80';ctx.fillRect(heroX+26,ground-63-jump+bob,4,14);ctx.beginPath();ctx.ellipse(heroX+28,ground-65-jump+bob,5,6,0,0,7);ctx.fill();ctx.restore();}
 if(visual.kind==='success'&&elapsed>=0&&elapsed<.82){ctx.save();ctx.fillStyle='#ffe9aa';ctx.font='bold 20px system-ui';ctx.textAlign='center';ctx.fillText('★ +1',heroX+35,Math.max(40,ground-133-jump-elapsed*22));ctx.restore();}
 if(['success','hit','protected'].includes(visual.kind)&&elapsed>=0&&elapsed<1.2){
  const message=visual.kind==='protected'?(visual.award||'SAFE JUMP'):visual.kind==='success'?(visual.award||'NICE DODGE!'):(visual.award||'MISS -20')+' · -1 LIFE';
  ctx.save();ctx.font='bold 21px system-ui';ctx.textAlign='center';ctx.lineWidth=4;ctx.strokeStyle='#173448';
  const messageY=Math.max(62,ground-108-jump);ctx.strokeText(message,heroX,messageY);ctx.fillStyle=visual.kind==='hit'?'#ffb1a3':visual.kind==='success'?'#aaf5b9':'#ffe4a6';ctx.fillText(message,heroX,messageY);ctx.restore();
 }

}

// Lightweight canvas motifs; all effects cosmetic and bounded.
function exhibitMotif(ctx,kind,x,y,r,rotation=0){
 ctx.save();ctx.translate(x,y);ctx.rotate(rotation);
 if(['star','parol','sparkle'].includes(kind)){
  ctx.beginPath();for(let i=0;i<10;i++){const angle=-Math.PI/2+i*Math.PI/5,rad=i%2?r*.43:r;i?ctx.lineTo(Math.cos(angle)*rad,Math.sin(angle)*rad):ctx.moveTo(Math.cos(angle)*rad,Math.sin(angle)*rad);}ctx.closePath();ctx.fill();
  if(kind==='parol'){ctx.stroke();ctx.beginPath();ctx.moveTo(-r*.22,r*.65);ctx.lineTo(-r*.35,r*1.18);ctx.moveTo(r*.22,r*.65);ctx.lineTo(r*.35,r*1.18);ctx.stroke();}
 }else if(kind==='gift'){
  ctx.fillRect(-r*.75,-r*.5,r*1.5,r*1.15);ctx.strokeRect(-r*.75,-r*.5,r*1.5,r*1.15);ctx.beginPath();ctx.moveTo(0,-r*.5);ctx.lineTo(0,r*.65);ctx.moveTo(-r*.75,-r*.12);ctx.lineTo(r*.75,-r*.12);ctx.stroke();
 }else if(kind==='note'){
  ctx.beginPath();ctx.ellipse(-r*.15,r*.35,r*.4,r*.28,-.3,0,Math.PI*2);ctx.fill();ctx.beginPath();ctx.moveTo(r*.2,r*.35);ctx.lineTo(r*.2,-r*.8);ctx.lineTo(r*.78,-r*.5);ctx.stroke();
 }else if(kind==='snow'){
  ctx.beginPath();for(let j=0;j<3;j++){const angle=j*Math.PI/3;ctx.moveTo(-Math.cos(angle)*r,-Math.sin(angle)*r);ctx.lineTo(Math.cos(angle)*r,Math.sin(angle)*r);}ctx.stroke();
 }else if(kind==='candy'){
  ctx.beginPath();ctx.arc(0,-r*.2,r*.45,Math.PI,Math.PI*2);ctx.lineTo(r*.45,r*.75);ctx.stroke();
 }else if(kind==='bell'){
  ctx.beginPath();ctx.moveTo(-r*.65,r*.35);ctx.quadraticCurveTo(-r*.45,r*.2,-r*.42,-r*.28);ctx.quadraticCurveTo(0,-r,r*.42,-r*.28);ctx.quadraticCurveTo(r*.45,r*.2,r*.65,r*.35);ctx.closePath();ctx.fill();ctx.beginPath();ctx.arc(0,r*.55,r*.16,0,Math.PI*2);ctx.fill();
 }else if(kind==='lantern'){
  ctx.beginPath();ctx.roundRect(-r*.48,-r*.7,r*.96,r*1.4,r*.2);ctx.fill();ctx.stroke();ctx.fillRect(-r*.23,-r*.92,r*.46,r*.18);
 }else if(kind==='confetti'){ctx.fillRect(-r*.32,-r*.66,r*.64,r*1.32);}
 else{ctx.beginPath();ctx.arc(0,0,r*.55,0,Math.PI*2);ctx.fill();}
 ctx.restore();
}
function drawExhibitSignature(ctx,id,x,ground,jump,elapsed){
 const [kind,c1,c2]=CQ_CHARACTER_EFFECTS[id]||['star','#ffe29a','#a6edc5'];
 const rainbow=['#ff9eab','#ffce83','#ffe79c','#a5ecac','#9de4ff','#d3b5ff'];
 ctx.save();ctx.lineWidth=1.5;ctx.lineCap='round';ctx.strokeStyle='#fff1c7';
 for(let i=0;i<9;i++){
  const life=elapsed-i*.035;if(life<0)continue;
  ctx.globalAlpha=Math.max(0,1-life/.85)*.88;
  ctx.fillStyle=kind==='rainbow'?rainbow[i%rainbow.length]:i%2?c1:c2;
  const px=x-17-i*8-life*30,py=ground-47-jump*.65+Math.sin(i*.9+elapsed*6)*12;
  exhibitMotif(ctx,kind==='rainbow'?'star':kind,px,py,3.5+i%3,elapsed+i*.2);
 }
 ctx.restore();
}
export function drawExhibitWorldEvent(ctx,show,t,W,H){
 if(!show||(!show.finale&&!show.event))return;
 ctx.save();ctx.beginPath();ctx.rect(0,0,W,Math.min(show.finale?210:150,H*(show.finale?.56:.4)));ctx.clip();
 const event=show.event,kind=show.finale?(show.finaleEvent?.kind||'fireworks'):event.kind,
 colors=show.finale?(show.finaleEvent?.colors||['#ffe09a','#b9edc9','#f4a6a2']):event.colors,
 fade=show.finale?.65+show.progress*.25:Math.max(0,Math.min(1,show.phase/.5,(6-show.phase)/.7));
 ctx.lineCap='round';ctx.lineWidth=1.6;
 if(kind==='fireworks'){
  for(let b=0;b<(show.finale?4:3);b++){
   const age=(t*.7+b*.31)%1,xx=W*(.19+b*.21),yy=43+(b%2)*29,rad=12+age*(show.finale?68:43);
   ctx.globalAlpha=(1-age)*fade*.85;ctx.strokeStyle=colors[b%3];
   for(let i=0;i<12;i++){const ang=i*Math.PI/6;ctx.beginPath();ctx.moveTo(xx+Math.cos(ang)*rad*.64,yy+Math.sin(ang)*rad*.64);ctx.lineTo(xx+Math.cos(ang)*rad,yy+Math.sin(ang)*rad);ctx.stroke();}
  }
 }else if(kind==='skyline'){
  for(let i=0;i<12;i++){const x=(i+.5)*W/12;ctx.globalAlpha=fade*(.2+.55*(1+Math.sin(t*2+i))/2);ctx.fillStyle=colors[i%3];ctx.fillRect(x-2,37+(i%3)*16,4,32);}
 }else if(kind==='mist'){
  for(let i=0;i<4;i++){const x=((t*18+i*W/4)% (W+180))-90;const gradient=ctx.createRadialGradient(x,98,1,x,98,100);gradient.addColorStop(0,'#dff7e52d');gradient.addColorStop(1,'#dff7e500');ctx.globalAlpha=fade;ctx.fillStyle=gradient;ctx.fillRect(x-100,0,200,150);}
 }else{
  const motif={snow:'snow',gifts:'gift',candy:'candy',bells:'bell',lanterns:'lantern',fireflies:'dot',parols:'parol',confetti:'confetti',stars:'star'}[kind]||'star';
  const n=kind==='parols'?6:kind==='bells'?7:kind==='lanterns'?9:18;
  for(let i=0;i<n;i++){
   const drift=kind==='lanterns'||kind==='gifts'||kind==='candy';
   const x=drift?((i*W/n+t*19)%(W+30))-15:(i+.5)*W/n+Math.sin(t*.8+i)*9;
   const y=kind==='parols'||kind==='bells'?53+Math.sin(t*1.5+i)*8:24+((i*47+t*(kind==='stars'||kind==='snow'?18:7))%104);
   const r=(kind==='parols'?15:kind==='bells'||kind==='lanterns'?10:3+i%5)*(show.finale?1.35:1);
   ctx.globalAlpha=fade*(.5+(i%3)*.13);ctx.fillStyle=colors[i%3];ctx.strokeStyle='#fff1ce';
   exhibitMotif(ctx,motif,x,y,r,Math.sin(t+i)*.24);
  }
 }
 ctx.restore();
}

// Detailed moving street vignette behind gameplay actors; no collision geometry.
function drawCinematicStreet(ctx,t,W,id,streak){
 const reduced=typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches;
 const time=reduced?0:t, local=['pinoy','plaza','noche','baguio','lanternfest','coast'].includes(id);
 ctx.save();ctx.beginPath();ctx.rect(0,150,W,128);ctx.clip();
 const spacing=650,offset=(time*32)%spacing;
 for(let k=-1;k<=Math.ceil(W/spacing);k++){
  const x=k*spacing-offset+220,y=266;ctx.save();ctx.translate(x,y);
  if(local){
   // Warm market stall with woven counter, signage, steaming treats and bunting.
   ctx.fillStyle='#322e35';ctx.fillRect(-45,-70,90,70);
   ctx.fillStyle='#a37a50';ctx.fillRect(-43,-42,86,35);
   ctx.fillStyle='#d7ae75';ctx.fillRect(-43,-43,86,6);
   for(let j=-4;j<=4;j++){ctx.fillStyle=j%2?'#ba5750':'#e8c889';ctx.beginPath();ctx.moveTo(j*10-5,-78);ctx.lineTo(j*10+5,-78);ctx.lineTo(j*10+10,-60);ctx.lineTo(j*10-10,-60);ctx.closePath();ctx.fill();}
   ctx.fillStyle='#f4d9a2';ctx.fillRect(-33,-57,66,13);ctx.fillStyle='#47342c';ctx.font='700 9px system-ui';ctx.textAlign='center';ctx.fillText(id==='coast'?'PASKO SA BAYBAY':id==='lanternfest'?'PAROL':'BIBINGKA',0,-47);
   for(let j=0;j<4;j++){ctx.fillStyle='#66834e';ctx.beginPath();ctx.ellipse(-29+j*19,-32,8,3,0,0,7);ctx.fill();ctx.fillStyle='#e1af62';ctx.beginPath();ctx.ellipse(-29+j*19,-34,5,2,0,0,7);ctx.fill();}
   if(!reduced){ctx.strokeStyle='#ffe9c477';ctx.lineWidth=2;for(let j=0;j<3;j++){ctx.beginPath();ctx.moveTo(-23+j*20,-40);ctx.quadraticCurveTo(-32+j*20+Math.sin(time*2+j)*5,-49,-23+j*20,-56);ctx.stroke();}}
   ctx.fillStyle='#d79d72';ctx.beginPath();ctx.arc(30,-27,5,0,7);ctx.fill();
  }else{
   // Lit shop window and miniature seasonal display with independent movement.
   ctx.fillStyle='#3d5050';ctx.fillRect(-41,-65,82,65);ctx.fillStyle='#ecc582';ctx.fillRect(-31,-54,62,34);ctx.strokeStyle='#7d6d58';ctx.lineWidth=3;ctx.strokeRect(-31,-54,62,34);ctx.beginPath();ctx.moveTo(0,-54);ctx.lineTo(0,-20);ctx.stroke();
   for(let j=0;j<3;j++){ctx.fillStyle=['#b85c5c','#508a77','#be8a4c'][j];ctx.fillRect(-24+j*19,-34,13,13);ctx.fillStyle='#f8dd9d';ctx.fillRect(-19+j*19,-34,3,13);}
   ctx.fillStyle='#e5d0a2';ctx.fillRect(-43,-15,86,6);
  }
  ctx.restore();
 }
 if(id==='pinoy'||id==='city'||id==='baguio'){
  const x=((time*36+120)%(W+220))-100,y=262;
  ctx.save();ctx.translate(x,y);ctx.scale(.65,.65);
  for(const wx of [-26,30]){ctx.fillStyle='#283a42';ctx.beginPath();ctx.arc(wx,0,12,0,7);ctx.fill();ctx.strokeStyle='#bfc9b9';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(wx-7*Math.cos(time*5),-7*Math.sin(time*5));ctx.lineTo(wx+7*Math.cos(time*5),7*Math.sin(time*5));ctx.stroke();}
  ctx.fillStyle='#3e8171';ctx.beginPath();ctx.roundRect(-40,-36,57,29,5);ctx.fill();ctx.fillStyle='#d6a36a';ctx.beginPath();ctx.roundRect(-42,-47,61,13,5);ctx.fill();ctx.strokeStyle='#e3c58b';ctx.lineWidth=3;ctx.strokeRect(-35,-33,24,18);ctx.fillStyle='#c78c66';ctx.beginPath();ctx.arc(27,-27,7,0,7);ctx.fill();ctx.strokeStyle='#384b4c';ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(27,-19);ctx.lineTo(24,-8);ctx.lineTo(34,-5);ctx.stroke();ctx.fillStyle='#ffda8a';ctx.fillRect(36,-16,8,5);ctx.restore();
 }
 ctx.restore();
}
function drawCinematicObstacle(ctx,kind,x,ground,age){
 if(age<0||age>.65)return;
 const fade=1-age/.65;
 ctx.save();ctx.globalAlpha=fade;ctx.lineWidth=1.5;ctx.strokeStyle='#fff0cb';
 const colors=kind==='candy'?['#ff9db9','#b8eac6','#ffd780']:['#ffdc87','#a9ecc2','#fff0cb'];
 if(kind==='gift'){
  // A separate opening lid effect, after contact (not a changed hitbox).
  ctx.save();ctx.translate(x,ground-65-age*48);ctx.rotate(-age*1.7);
  ctx.fillStyle='#a7474b';ctx.beginPath();ctx.roundRect(-27,-5,54,10,3);ctx.fill();ctx.fillStyle='#f7d690';ctx.fillRect(-4,-5,8,10);ctx.restore();
 }
 if(kind==='parol'){ctx.strokeStyle='#ffe5a0';ctx.beginPath();ctx.arc(x,ground-50,18+age*52,0,7);ctx.stroke();}
 for(let i=0;i<9;i++){const angle=Math.PI+i*Math.PI/8;const rad=12+age*82;
  ctx.fillStyle=colors[i%3];exhibitMotif(ctx,kind==='gift'?'star':kind==='bell'?'note':kind==='candy'?'candy':kind,x+Math.cos(angle)*rad,ground-44+Math.sin(angle)*rad,3+i%4,age*(i%2?2:-2));}
 ctx.restore();
}

 // Result-stage animation uses the selected world, not the gameplay or score clock.
export function drawEndingScene(ctx,mapId,t,width,height,completed){
 const H=370,scale=height/H,W=width/scale;
 ctx.setTransform(scale,0,0,scale,0,0);ctx.clearRect(0,0,W,H);
 if(mapId==='pinoy')drawPinoyStage(ctx,t*.45,W,H,'idle',mapId);else drawAlternateMap(ctx,t*.45,W,H,mapId,'idle');
 ctx.fillStyle='rgba(5,25,20,.25)';ctx.fillRect(0,0,W,H);
 if(!completed)return;
 const event=CQ_WORLD_EVENTS[mapId]||CQ_WORLD_EVENTS.pinoy;
 const show={finale:true,finaleEvent:event,progress:1};
 drawExhibitWorldEvent(ctx,show,t,W,H);
 // Repeat the themed effects on the lower side margins, where the results card does not obscure them.
 ctx.save();ctx.translate(0,H*.53);drawExhibitWorldEvent(ctx,show,t+1.7,W,H);ctx.restore();
 // Decorative side spotlights, with world-specific color.
 ctx.save();ctx.globalAlpha=.25;ctx.fillStyle=event.colors[0];
 for(const side of [0,W]){const grad=ctx.createRadialGradient(side,H*.52,0,side,H*.52,Math.max(60,W*.21));grad.addColorStop(0,event.colors[0]);grad.addColorStop(1,'transparent');ctx.fillStyle=grad;ctx.fillRect(side===0?0:W*.75,0,W*.25,H);}
 ctx.restore();
}
