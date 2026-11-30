import {isRestAt,obstacleVisible} from './arcade.js';
import {drawAlternateMap,drawMapObstacle,questMaps} from './maps.js';
export const characters=[
 {id:'santa',name:'Santa Claus',title:'The Christmas Hero',color:'#d64349',emoji:'🎅'},
 {id:'rudolph',name:'Rudolph',title:'The Merry Runner',color:'#bc8352',emoji:'🦌'},
 {id:'elf',name:'Jingle Elf',title:'The Little Helper',color:'#4aab80',emoji:'🧝'},
 {id:'frosty',name:'Frosty',title:'The Snow Guardian',color:'#d7edf6',emoji:'⛄'},
 {id:'ginger',name:'Ginger',title:'The Cookie Runner',color:'#c98951',emoji:'🍪'},
 {id:'nutcracker',name:'Nutcracker',title:'The Festive Knight',color:'#a83e59',emoji:'💂'},
 {id:'tala',name:'Tala',title:'Ang Gumagawa ng Parol',color:'#e7b752',emoji:'⭐'},
 {id:'junjun',name:'Junjun',title:'Ang Batang Caroler',color:'#4aab80',emoji:'🎶'},
 {id:'belen',name:'Aling Belen',title:'Ang Reyna ng Bibingka',color:'#cf7350',emoji:'🧺'}
];
const pixelSprites={"santa": ["........RRRR........", ".......RRRRRR.......", "......RRRRRRRR.W....", ".....RRRRRRRRRWW....", ".....WWWWWWWWW......", ".....WSSSSSSSW......", ".....WSKSSKSSW......", ".....WWSSSSWWW......", "......WWWWWWWW......", "....RRRWWWWRRRR.....", "...RRRRRWWRRRRRR....", "...RRRRRRRRRRRRR....", "...WRRRRRRRRRRRW....", "....RRKKYYKKRRR.....", ".....RRRRRRRRR......", ".....RRRRRRRRR......", ".....KKK...KKK......", "....KKKK...KKKK....."], "rudolph": ["....Y.Y.....Y.Y.....", "....YYY.....YYY.....", ".....Y.......Y......", ".....Y.......Y......", "...BBB.......BBB....", "...BBBBBBBBBBBBB....", ".....BBBBBBBBB......", ".....BSKBBKSBB......", ".....BSSSSSSBB......", "......SSRRSSB.......", ".......SSSSB........", ".....GGGGGGG........", "....BBBBYBBBBB......", "...BBBBBBBBBBBB.....", "...BBBBBBBBBBBB.....", "....BB.....BB.......", "....KK.....KK.......", "...KKK.....KKK......"], "elf": [".........Y..........", "........GGG.........", ".......GGGGG........", "......GGGGGGG.......", ".....GGGGGGGGG......", "....RRRRRRRRRRR.....", "..SSSSSSSSSSSSSS....", "...SSKSSSSKSSS......", "....SSSSSSSSS.......", ".....SSKKSSS........", "....GGGWWGGGG.......", "...GGGGGGGGGGG......", "...SGGGGGGGGGS......", "....GGKKYYKGG.......", ".....GGGGGGG........", ".....RR...RR........", ".....RR...RR........", "...KKKK...KKKK......"], "frosty": ["......KKKKKKK.......", "......KKKKKKK.......", "......KKKKKKK.......", "......RRRRRRR.......", "....KKKKKKKKKKK.....", ".....WWWWWWWWW......", "....WWWKWWKWWWW.....", "....WWWWWWYYYWW.....", ".....WWKKKKWWW......", "......WWWWWWW.......", "...Y..RRRRRRR..Y....", "....YWWRRWWWWYY.....", ".....WWRRKWWWW......", "....WWWWRKWWWWW.....", "....WWWWWWWWWWW.....", "....WWWWWKWWWWW.....", ".....WWWWWWWWW......", "......WWWWWWW......."], "ginger": [".......BBBBB........", ".....BBBBBBBBB......", "....BBWWWWWBBBB.....", "....BBBBBBBBBBB.....", "....BBKBBBBKBBB.....", "....BBBBBBBBBBB.....", ".....BBWKWBBB.......", "......BBBBBB........", "...BBBBGGGBBBBB.....", "..BBBBBGBGBBBBBB....", "..WBBBBBBBBBBBBW....", "...WBBBBRBBBBBW.....", ".....BBBBBBBB.......", ".....BBBRBBBB.......", ".....BBBBBBBB.......", ".....BBB.BBBB.......", ".....BWB.BWBB.......", "....BBBB.BBBBB......"], "nutcracker": ["......KKKKKKK.......", "......KKKYKKK.......", "......KKYYYKK.......", "......KKKYKKK.......", "......YYYYYYY.......", ".....KKKKKKKKK......", ".....SSSSSSSSS......", ".....SKSSSKSSS......", ".....WWKSSKWWW......", ".....SSKKKKSSS......", "....RYRRRRRYRRR.....", "...RRRYYYYYRRRR.....", "...RRRRRRRRRRRR.....", "...KRRYYYYYRRRK.....", ".....KKKKKKKK.......", ".....KKK..KKK.......", ".....KKK..KKK.......", "....KKKK..KKKK......"]};
Object.assign(pixelSprites,{"tala": [".......KKKKK........", "......KKKKKKK.......", ".....KKKKKKKKK......", ".....KMMMMMMMK......", ".....KMKMMKMKK......", ".....KMMMMMMKK......", ".....KKMWWMKKK..Y...", "....KKKKMMKKKK.YYY..", "....K..GGGG..KYYYYY.", ".......GWWG...YYYYY.", "......GGWWGG.M.YYY..", ".....MGGWWGGMM..Y...", ".....M.GGGG.....Y...", ".......GGGG.........", "......GGGGGG........", "......KK..KK........", "......MM..MM........", ".....BBB..BBB......."], "junjun": [".......KKKKK........", "......KKKKKKKK......", ".....KKKKKKKKK......", ".....KMMMMMMMK......", ".....MMKMMKMMM......", ".....MMMMMMMMM......", "......MMWWMM........", ".......MMMM.........", "......RRRRRR........", "...YY.RRWWRRR.......", "..YWWYRRWWRRRM......", "..YWWYMRRRRRRM......", "...YY..RRRRR........", "......DDDDDD........", "......DDD.DDD.......", "......MM...MM.......", "......MM...MM.......", ".....BBB...BBB......"], "belen": ["........KKKK........", ".......KKKKKK.......", "......KKKKKKKK......", ".....KKKKKKKKKK.....", ".....KMMMMMMMK......", ".....KMKMMKMK.......", ".....KMMMMMMK.......", "......MMWWMM........", "......RRRRRR........", ".....RRWWWWRR.......", "....MRRWWWWRRM......", "...MMWWWWWWWWMM.....", "...BBBBBBBBBBBBB....", "...BGYYGYYGYYGBB....", "....BBBBBBBBBBB.....", "......RRRRRR........", "......KK..KK........", ".....BBB..BBB......."]});
const pixelColors={"R": "#e34841", "W": "#fff0d3", "S": "#e8a473", "K": "#25253d", "Y": "#ffd05b", "G": "#3f9a70", "B": "#b96d47","M":"#b87950","D":"#57748d"};
export function characterSVG(id){
 const c=characters.find(x=>x.id===id)||characters[0], grid=pixelSprites[c.id];
 let blocks='';
 grid.forEach((line,y)=>[...line].forEach((ch,x)=>{if(ch!=='.')blocks+=`<rect x="${x}" y="${y}" width="1" height="1" fill="${pixelColors[ch]}"/>`;}));
 return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" shape-rendering="crispEdges" role="img" aria-label="${c.name}"><g>${blocks}</g></svg>`;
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
function drawPinoyStage(ctx,t,W,H,feedback){
 const a=pinoyImages(),motion=typeof matchMedia==='function'&&!matchMedia('(prefers-reduced-motion: reduce)').matches, now=motion?performance.now()/1000:0,scroll=Math.max(0,t);
 const ready=im=>im?.complete&&im.naturalWidth;
 const g=ctx.createLinearGradient(0,0,0,H);g.addColorStop(0,'#171f3d');g.addColorStop(1,'#b77b61');ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
 if(ready(a.sky))ctx.drawImage(a.sky,0,0,W,H);
 const tile=(im,w,speed)=>{if(!ready(im))return;const off=(scroll*speed)%w;for(let x=-off;x<W;x+=w)ctx.drawImage(im,x,0,w,H);};
 tile(a.far,480,8);const villageOffset=scroll*28,first=Math.floor(villageOffset/840);for(let j=-1;j<=Math.ceil(W/840);j++){const im=a.village[((first+j)%3+3)%3];if(ready(im))ctx.drawImage(im,j*840-villageOffset%840,0,840,H);}
 ctx.fillStyle='#665e5c';ctx.fillRect(0,280,W,10);ctx.fillStyle='#bd9d79';ctx.fillRect(0,288,W,3);
 ctx.fillStyle='#41414b';ctx.fillRect(0,291,W,79);ctx.fillStyle='#56515a';ctx.fillRect(0,291,W,12);
 ctx.fillStyle='#88796b';for(let x=-(scroll*75%94);x<W;x+=94)ctx.fillRect(x,341,37,2);
 // Festive background life stays on the sidewalk, behind the playable lane.
 const origin=Math.floor(scroll*28/285);
 for(let j=-1;j<Math.ceil(W/285)+1;j++){
  const i=origin+j,x=j*285-(scroll*28%285);
  if(ready(a.flags))ctx.drawImage(a.flags,x,81,240,42);
  const lan=a.lanterns[((i%3)+3)%3];
  if(ready(lan)){ctx.save();if(feedback==='good'||feedback==='bad'){const glow=ctx.createRadialGradient(x+60,136,4,x+60,136,37);glow.addColorStop(0,feedback==='good'?'#7ff3a64d':'#ff77704d');glow.addColorStop(1,'#ffffff00');ctx.fillStyle=glow;ctx.fillRect(x+23,99,74,74);}ctx.translate(x+60,96);ctx.rotate(Math.sin(now*1.4+i)*.065);ctx.drawImage(lan,-30,0,60,92);ctx.restore();}
  if(i%3===0)for(let k=0;k<3;k++){const im=a.kids[k];if(ready(im))ctx.drawImage(im,x+101+k*23,226+Math.sin(now*5+k*1.9)*(feedback==='good'?3.5:1.8),32,56);}
  if(((i%3)+3)%3===1){const im=a.family[motion?Math.floor(now*2)%2:0];if(ready(im))ctx.drawImage(im,x+87,197,164,92);}
 }
 // Warm firefly-like festive sparkles, not snowfall.
 for(let i=0;i<26;i++){let x=(i*137+now*3)%W,y=34+(i*83)%225;ctx.globalAlpha=.18+.22*(1+Math.sin(now*1.7+i));ctx.fillStyle='#ffd88b';ctx.fillRect(x,y,i%5===0?2:1,i%5===0?2:1);}ctx.globalAlpha=1;
}

export function loadSprite(id){const img=new Image();img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(characterSVG(id));return img;}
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
export function drawStage(ctx,t,game){
 const canvas=ctx.canvas, wall=performance.now();if(!game.stageRect||wall-(game.stageRectAt||0)>250){game.stageRect=canvas.getBoundingClientRect();game.stageRectAt=wall;}const rect=game.stageRect,dpr=Math.min(1,window.devicePixelRatio||1);
 const pw=Math.max(1,Math.round(rect.width*dpr)),ph=Math.max(1,Math.round(rect.height*dpr));
 if(canvas.width!==pw||canvas.height!==ph){canvas.width=pw;canvas.height=ph;}
 const H=370,scale=ph/H,W=pw/scale;ctx.setTransform(scale,0,0,scale,0,0);
 const mapId=game.map?.id||'pinoy';
 const sceneryTime=game.worldTime??t;
 if(mapId==='pinoy')drawPinoyStage(ctx,sceneryTime,W,H,game.feedback);else drawAlternateMap(ctx,sceneryTime,W,H,mapId,game.feedback);
 const drawObstacle=(x,y,id)=>{const map=questMaps.find(m=>m.id===mapId)||questMaps[0],index=id%map.obstacles.length,key=mapId+':'+index;let image=obstacleRaster.get(key);if(!image){image=document.createElement('canvas');image.width=192;image.height=176;const c=image.getContext('2d');if(mapId==='pinoy')obstacleArt(c,96,150,index);else drawMapObstacle(c,96,150,mapId,index);obstacleRaster.set(key,image);}ctx.drawImage(image,x-96,y-150);};
 const visual=game.visual||{},phase=performance.now()/1000;
 const heroX=Math.max(86,Math.min(151,W*.19)),ground=290,delay=game.renderDelay||0;
 const rest=isRestAt(game.song,t);
 const gate=game.song.gates[game.gateIndex];
 const until=gate?gate.end+delay-t:Infinity;
 // One continuous arc per resolved obstacle, independent of flickering pitch.
 const elapsed=phase-(visual.at||0);
 const flight=!rest&&visual.kind==='success';
 const u=Math.max(0,Math.min(1,elapsed/.62));
 const jump=flight?Math.sin(Math.PI*u)*101:0;
 const hit=!rest&&visual.kind==='hit'&&elapsed<.65,bob=jump>0?0:Math.sin(sceneryTime*14)*2.5;
 ctx.fillStyle='#292938';ctx.beginPath();ctx.ellipse(heroX,ground+3,29-jump*.15,5,0,0,7);ctx.fill();
 // Obstacles travel at a constant rate instead of piling up at the screen edge.
 const approach=Math.min(3.3,Math.max(1.2,(W-heroX-38)/165));
 if(!rest)for(let gi=game.gateIndex;gi<game.song.gates.length;gi++){const obstacle=game.song.gates[gi];if(obstacle.appear!=null&&t<obstacle.appear)break;
  const delta=(obstacle.collision??obstacle.end+delay)-t;
  if(obstacle.appear!=null?(!obstacleVisible(game.song,obstacle,t)||t>=obstacle.collision):(delta>approach||delta<-.07))continue;
  const span=obstacle.appear!=null?obstacle.collision-obstacle.appear:approach;
  const x=heroX+Math.max(0,delta)/span*(W-heroX-72);
  // Amber ground marker separates the challenge from the busy barangay scenery.
  ctx.save();ctx.fillStyle='#ffd374';ctx.globalAlpha=.8;ctx.beginPath();ctx.ellipse(x,ground+5,43,5,0,0,7);ctx.fill();ctx.restore();
  drawObstacle(x,ground,obstacle.id);
  // A high-contrast, anchored warning stays visible from the first appearance.
  const wx=Math.min(W-90,Math.max(85,x)), wy=ground-125;
  ctx.save();ctx.fillStyle='#202438';ctx.strokeStyle='#ffcf70';ctx.lineWidth=2;ctx.beginPath();ctx.roundRect(wx-71,wy-19,142,24,6);ctx.fill();ctx.stroke();
  ctx.fillStyle='#ffda85';ctx.font='bold 12px system-ui';ctx.textAlign='center';
  const names=(questMaps.find(m=>m.id===mapId)||questMaps[0]).obstacles;
  ctx.fillText('! '+names[obstacle.id%names.length].toUpperCase(),wx,wy-3);
  ctx.fillStyle='#ffcf70';ctx.beginPath();ctx.moveTo(wx-6,wy+6);ctx.lineTo(wx+6,wy+6);ctx.lineTo(wx,wy+13);ctx.fill();
  ctx.restore();
 }
 if(!rest&&visual.atSong!=null&&elapsed<.58){const prior=visual.gate||game.song.gates[game.gateIndex-1];if(prior&&(prior.appear!=null?obstacleVisible(game.song,prior,t):true))drawObstacle(heroX-Math.max(0,elapsed)*165,ground,prior.id);}
 // Player is always rendered above the obstacle art.
 if(!hit||Math.floor(phase*13)%2){
  if(game.sprite?.complete&&game.sprite.naturalWidth){ctx.imageSmoothingEnabled=true;ctx.drawImage(game.sprite,heroX-47,ground-94-jump+bob,94,94);}
  else{ctx.font='58px sans-serif';ctx.fillText(game.character.emoji,heroX-35,ground-9-jump);}
 }
 if(!rest&&visual.kind&&elapsed<.9){
  const message=visual.kind==='success'?'NICE DODGE!':visual.kind==='safe'?'NOT SCORED':'−1 LIFE';
  ctx.save();ctx.font='bold 21px system-ui';ctx.textAlign='center';ctx.lineWidth=4;ctx.strokeStyle='#173448';
  ctx.strokeText(message,heroX,ground-118-jump);ctx.fillStyle=visual.kind==='hit'?'#ffb1a3':visual.kind==='success'?'#aaf5b9':'#ffe4a6';ctx.fillText(message,heroX,ground-118-jump);ctx.restore();
 }

}
