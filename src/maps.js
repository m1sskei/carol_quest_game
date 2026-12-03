
export const questMaps=[
 {id:'pinoy',name:'Paskong Pinoy',title:'Barangay · Parol at Noche Buena',obstacles:['Lechon','Bayong','Bibingka','Puto bumbong','Aguinaldo']},
 {id:'snow',name:'Snowy Village',title:'Alpine village · Snowfall',obstacles:['Snowman','Snowdrift','Ice crystal','Sled']},
 {id:'workshop',name:'Santa’s Workshop',title:'Toy factory · North Pole',obstacles:['Toy train','Toy blocks','Rocking horse','Gift stack']},
 {id:'candy',name:'Candy Cane Lane',title:'Gingerbread village · Sweet treats',obstacles:['Candy cane','Cupcake','Gumdrop','Gingerbread']},
 {id:'city',name:'Christmas City',title:'Festive downtown · Midnight lights',obstacles:['Street barricade','Gift cart','Christmas tree','Delivery crate']},
 {id:'plaza',name:'Simbang Gabi Plaza',title:'Church courtyard · Dawn mass',obstacles:['Parol stand','Bamboo bench','Flower basket','Bibingka tray']},
 {id:'coast',name:'Paskong Baybayin',title:'Seaside barrio · Lanterns by the sea',obstacles:['Bangka','Coconut basket','Fishing net','Bamboo crate']},
 {id:'forest',name:'Enchanted Pine Forest',title:'Woodland trail · Golden starlight',obstacles:['Fallen log','Pinecone','Wooden sign','Forest gift']},
 {id:'lanternfest',name:'Festival of Lights',title:'Pampanga · Giant lanterns',obstacles:['Parol stand','Gift box','Golden bells','Mini tree']},
 {id:'noche',name:'Noche Buena',title:'Family feast · Christmas Eve',obstacles:['Christmas basket','Gift box','Golden bells','Mini tree']},
 {id:'baguio',name:'Christmas in Baguio',title:'Pine hills · Holiday market',obstacles:['Christmas basket','Gift box','Candy canes','Mini tree']},
 {id:'wonderland',name:'Christmas Wonderland',title:'Starlit fantasy · Magical parols',obstacles:['Parol stand','Gift box','Golden bells','Candy canes']}
];
const mapPal={
 lanternfest:['#211c48','#956b91','#e2bd8c','#a86d70','#4d426b'],
 noche:['#183b39','#ba8468','#c69e6d','#785f4c','#375a53'],
 baguio:['#183d4a','#83a4a3','#b5c5b0','#69887e','#355e5a'],
 wonderland:['#2f2459','#a17eaf','#e9c9e0','#937ca6','#54436d'],
 snow:['#152b55','#77b5df','#f0f7ff','#8ba9c7','#3d5d8d'],
 workshop:['#251e43','#9b5c76','#e0b978','#72506b','#3c3154'],
 candy:['#3e285c','#c46b91','#ffe0d5','#d98ca8','#704477'],
 city:['#111d3c','#4b6294','#e8c68a','#526487','#283958'],
 plaza:['#202852','#bd827d','#f5d5a2','#96758a','#51456c'],
 coast:['#0c3451','#5797aa','#f0c99a','#668c99','#2a6072'],
 forest:['#10333b','#638e83','#c5c18e','#5b805f','#294f4c']
};
const starShape=(x,y,r)=>Array.from({length:10},(_,i)=>{let a=i*Math.PI/5-Math.PI/2,rr=i%2?r*.42:r;return `${x+Math.cos(a)*rr},${y+Math.sin(a)*rr}`}).join(' ');
function mapTree(x,y,s=1){return `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-5" y="-12" width="10" height="16" fill="#835339"/><path d="M0 -101L-29 -51H-18L-38 -23H-23L-45 0H45L23 -23H38L18 -51H29Z" fill="#356b5b" stroke="#264d49" stroke-width="2"/><path d="M0 -101L-29 -51H-18L0 -63L18 -51H29Z M-18 -51L-38 -23L0 -31L38 -23L18 -51L0 -42Z" fill="#e0eef3"/><polygon points="${starShape(0,-101,8)}" fill="#ffd36f"/>${[-20,18,-8,25,0].map((v,i)=>`<circle cx="${v}" cy="${-12-i*12}" r="3" fill="${['#ffce62','#ef6f6e','#91deae'][i%3]}"/>`).join('')}</g>`;}
function mapHouse(x,y,w,h,kind,i){
 let body=kind==='candy'?['#bd6a67','#d99869','#ae7c9e'][i%3]:kind==='workshop'?['#9b5449','#4a7964','#9e7048'][i%3]:['#456c88','#8c6972','#517d75'][i%3];
 let roof=kind==='candy'?'#fff1eb':kind==='snow'?'#eff8ff':'#793f43';
 return `<g transform="translate(${x} ${y})"><rect x="0" y="${-h}" width="${w}" height="${h}" rx="2" fill="${body}" stroke="#282b42" stroke-width="2"/><path d="M-9 ${-h}L${w/2} ${-h-40}L${w+9} ${-h}Z" fill="${roof}" stroke="#57495c" stroke-width="2"/><rect x="${w*.41}" y="-45" width="${w*.20}" height="45" rx="4" fill="#594958"/><rect x="12" y="${-h+22}" width="25" height="30" rx="3" fill="#ffd88d" stroke="#fff0bb" stroke-width="3"/><path d="M24 ${-h+22}v30M12 ${-h+37}h25" stroke="#96684f" stroke-width="2"/><rect x="${w-37}" y="${-h+22}" width="25" height="30" rx="3" fill="#ffd88d" stroke="#fff0bb" stroke-width="3"/><path d="M${w-25} ${-h+22}v30M${w-37} ${-h+37}h25" stroke="#96684f" stroke-width="2"/>${Array.from({length:8},(_,k)=>`<circle cx="${k*w/7}" cy="${-h+4}" r="3" fill="${['#ffd17a','#ef786f','#8be2b2'][k%3]}"/>`).join('')}${kind==='workshop'?`<rect x="${w*.20}" y="${-h+59}" width="${w*.60}" height="14" rx="2" fill="#e6c387"/><text x="${w/2}" y="${-h+69}" text-anchor="middle" font-family="sans-serif" font-size="8" font-weight="bold" fill="#613d35">${['TOYS','GIFTS','POST'][i%3]}</text>`:''}</g>`;
}
function mapScene(id,layer='all'){
 const [top,bottom,ground,mid,far]=mapPal[id]||mapPal.snow;
 let sky=`<defs>
 <linearGradient id="sceneSky" x2="0" y2="1"><stop stop-color="${top}"/><stop offset="1" stop-color="${bottom}"/></linearGradient>
 <radialGradient id="sceneMoonGlow"><stop stop-color="#fff0c8" stop-opacity=".42"/><stop offset=".42" stop-color="#f6dca8" stop-opacity=".12"/><stop offset="1" stop-color="#f6dca8" stop-opacity="0"/></radialGradient>
 <linearGradient id="sceneHaze" x2="0" y2="1"><stop stop-color="#fff2d4" stop-opacity="0"/><stop offset="1" stop-color="#fff2d4" stop-opacity=".12"/></linearGradient>
 </defs><rect width="960" height="370" fill="url(#sceneSky)"/>
 <circle cx="740" cy="68" r="70" fill="url(#sceneMoonGlow)"/><circle cx="740" cy="68" r="29" fill="#ffedc1"/>
 <path d="M0 154Q180 126 360 154T720 154T1080 154V240H0Z" fill="url(#sceneHaze)"/>
 ${Array.from({length:47},(_,i)=>`<circle cx="${(i*137+37)%960}" cy="${(i*79+11)%143}" r="${i%7===0?1.8:.8}" fill="#fff5da" opacity="${i%5===0?.88:.58}"/>`).join('')}`;
 let distant=id==='city'?Array.from({length:12},(_,i)=>{let h=68+(i*37)%132;return `<rect x="${i*80}" y="${275-h}" width="72" height="${h}" fill="${i%2?far:mid}"/>${Array.from({length:8},(_,j)=>`<rect x="${i*80+12+(j%3)*17}" y="${275-h+14+Math.floor(j/3)*20}" width="7" height="10" fill="${j%3?'#e9c080':'#61778b'}"/>`).join('')}`}).join(''):`<path d="M0 249L100 130 205 232 309 105 440 242 567 139 675 231 802 119 960 249V290H0Z" fill="${far}"/><path d="M0 249L100 130 155 195 100 175 55 198Z M205 232L309 105 380 187 311 155 259 184Z M675 231L802 119 867 187 807 158 757 182Z" fill="${id==='snow'?'#c8e0ef':id==='candy'?'#f6d0df':'#d1a8a1'}" opacity=".7"/>`;
 if(id==='coast')distant=`<rect y="145" width="960" height="144" fill="#507b89"/><path d="M0 175Q120 158 240 175T480 175T720 175T960 175M0 212Q120 195 240 212T480 212T720 212T960 212" fill="none" stroke="#d9b99a" stroke-width="3" opacity=".6"/>`;
 if(id==='forest')distant=Array.from({length:18},(_,i)=>`<path d="M${i*57-30} 275l30 -${110+i*13%84} 30 ${110+i*13%84}Z" fill="${i%2?far:mid}" opacity=".8"/>`).join('');
 let town='';
 if(['lanternfest','noche','baguio','wonderland'].includes(id)){
  for(let i=0;i<6;i++){
   const x=i*160+12;
   if(id==='baguio'){town+=mapTree(x+20,282,1.35);town+=mapHouse(x+40,282,100,80,'coast',i);}
   else if(id==='noche'){town+=mapHouse(x,282,120,105,'coast',i);town+=`<g transform="translate(${x+30} 282)"><rect x="-13" y="-35" width="90" height="8" rx="3" fill="#e9c789"/><path d="M-6 -27v27m76-27v27" stroke="#81563c" stroke-width="6"/>${[0,20,40,60].map((v,j)=>`<ellipse cx="${v}" cy="-37" rx="10" ry="4" fill="${['#edc06b','#b55854','#5b936f'][j%3]}"/>`).join('')}</g>`;}
   else {if(id==='lanternfest')town+=mapHouse(x,282,125,89,'coast',i);else town+=mapTree(x+85,282,.95);const r=id==='lanternfest'?49:37,yy=id==='lanternfest'?155:125+(i%3)*20;town+=`<g transform="translate(${x+65} ${yy})"><circle r="${r+6}" fill="#e9b964" opacity=".16"/><polygon points="${starShape(0,0,r)}" fill="${['#e28a66','#e6c26d','#7fbdad'][i%3]}" stroke="#ffeac0" stroke-width="3"/><polygon points="${starShape(0,0,r*.63)}" fill="#624c83" stroke="#ffe5a2" stroke-width="2"/><polygon points="${starShape(0,0,r*.35)}" fill="#fff1bc"/><path d="M-10 ${r*.7}v20m20-20v20" stroke="#f5ce81" stroke-width="3"/></g>`;}
  }
 }else if(id==='plaza'){
  for(let i=0;i<2;i++){const x=65+i*480;town+=`<g transform="translate(${x} 282)"><rect x="0" y="-126" width="280" height="126" fill="#d7b28a" stroke="#71594b" stroke-width="3"/><path d="M65 -126L140 -194L215 -126Z" fill="#b37a61" stroke="#71594b" stroke-width="3"/><rect x="5" y="-190" width="48" height="190" fill="#b99176" stroke="#71594b" stroke-width="3"/><rect x="227" y="-190" width="48" height="190" fill="#b99176" stroke="#71594b" stroke-width="3"/><path d="M0 -190L29 -231L58 -190ZM222 -190L251 -231L280 -190Z" fill="#92645e"/><path d="M140 -216v26m-10 -16h20" stroke="#f6d79a" stroke-width="4"/><circle cx="140" cy="-142" r="22" fill="#f3d996" stroke="#9d7556" stroke-width="5"/><path d="M112 0V-47Q140 -80 168 -47V0Z" fill="#614d4c"/><path d="M22 -168v40h14v-40Q29 -183 22 -168M244 -168v40h14v-40Q251 -183 244 -168" fill="#fbe1a3"/><rect x="70" y="-85" width="22" height="47" rx="10" fill="#ffdc8f"/><rect x="188" y="-85" width="22" height="47" rx="10" fill="#ffdc8f"/><polygon points="${starShape(140,-101,14)}" fill="#ffda70"/></g>`;town+=mapTree(x+340,282,.8);}
 }else if(id==='coast'){
  for(let i=0;i<5;i++){const x=i*192+8;town+=`<g transform="translate(${x} 282)"><path d="M-12 0Q-1 -60 8 -116" stroke="#835e48" stroke-width="9" fill="none"/><path d="M8 -116Q-35 -146 -61 -108Q-16 -128 8 -116Q45 -149 72 -115Q31 -131 8 -116Q33 -103 43 -81Q15 -99 8 -116Q-17 -97 -30 -80Q-18 -112 8 -116" fill="#446e56"/><path d="M48 -35H128L114 -19H62Z" fill="#ab7358"/><path d="M88 -35v-45l32 40Z" fill="#ffdf9f"/><path d="M44 -15H135" stroke="#e7c08b" stroke-width="3"/><polygon points="${starShape(55,-92,15)}" fill="#f7cf75"/><path d="M55 -108v-18" stroke="#c9ab83" stroke-width="2"/></g>`;if(i%2===0)town+=mapHouse(x+74,282,100,75,'coast',i);}
 }else if(id==='forest'){
  for(let i=0;i<9;i++){town+=mapTree(i*116+35,282,1.1+(i%3)*.15);if(i%3===1)town+=`<g transform="translate(${i*116+5} 282)"><rect x="-3" y="-40" width="6" height="40" fill="#8e634a"/><rect x="-22" y="-54" width="44" height="23" rx="4" fill="#f1cd8a"/><path d="M-10 -42H11l-5 -6m5 6l-5 6" stroke="#77553f" stroke-width="3" fill="none"/></g>`;}
 }else if(id==='city'){
  for(let i=0;i<6;i++){let x=i*160; town+=`<g transform="translate(${x} 282)"><rect x="9" y="-146" width="130" height="146" fill="${['#546078','#735b65','#526a66'][i%3]}" stroke="#283044" stroke-width="3"/><rect x="20" y="-65" width="108" height="55" fill="#f1cd93" stroke="#454252" stroke-width="5"/><path d="M74 -65v55" stroke="#886b58" stroke-width="5"/><rect x="15" y="-82" width="118" height="18" fill="#b85250"/><text x="74" y="-69" font-size="11" font-family="sans-serif" text-anchor="middle" font-weight="bold" fill="#fff0d1">${['BAKERY','GIFTS','CAFÉ'][i%3]}</text>${[0,1,2].map(j=>`<rect x="${25+j*34}" y="-127" width="19" height="28" fill="#f7d395"/>`).join('')}</g>`; }
 } else {
  for(let i=0;i<6;i++){let x=i*160+10;town+=mapHouse(x,282,118,95+(i*17)%30,id,i);if(id==='snow'||id==='workshop')town+=mapTree(x+137,282,.72);}
  if(id==='candy')town+=Array.from({length:6},(_,i)=>`<g transform="translate(${i*160+146} 278)"><path d="M0 0V-63Q0 -82 -15 -82Q-30 -82 -30 -65" fill="none" stroke="#fff7eb" stroke-width="10"/><path d="M0 0V-63Q0 -82 -15 -82Q-30 -82 -30 -65" fill="none" stroke="#ce5672" stroke-width="10" stroke-dasharray="10 10"/></g>`).join('');
 }
 const lane=`<defs><linearGradient id="sceneGround" x2="0" y2="1"><stop stop-color="${ground}"/><stop offset="1" stop-color="${bottom}" stop-opacity=".72"/></linearGradient></defs>
 <rect y="282" width="960" height="88" fill="url(#sceneGround)"/>
 <rect y="282" width="960" height="8" fill="${mid}"/>
 <path d="M0 296Q240 289 480 296T960 296" fill="none" stroke="#fff2d4" stroke-opacity=".16" stroke-width="2"/>
 <path d="M0 340H960" stroke="${mid}" stroke-opacity=".72" stroke-width="2" stroke-dasharray="38 25"/>
 <path d="M0 367H960" stroke="#101a2a" stroke-opacity=".18" stroke-width="5"/>`;
 const lights=Array.from({length:4},(_,j)=>`<path d="M${j*240} 88Q${j*240+120} 135 ${j*240+240} 88" fill="none" stroke="#403e44" stroke-width="2"/>${Array.from({length:10},(_,i)=>{let x=i*24+12;return `<circle cx="${j*240+x}" cy="${88+94*(x/240)*(1-x/240)}" r="4" fill="${['#f8d477','#f08a84','#8ad7b0'][i%3]}"/>`}).join('')}`).join('');
 const parts=layer==='sky'?sky:layer==='far'?distant:layer==='town'?town:sky+distant+town+lane+lights;
 return `<svg xmlns="http://www.w3.org/2000/svg" width="960" height="370" viewBox="0 0 960 370" class="map-landscape" preserveAspectRatio="xMidYMid slice">${parts}</svg>`;
}
export function mapPreview(id){return mapScene(id);}
const mapCache=new Map();
function mapImages(id){if(!mapCache.has(id)){const imgs={};for(const layer of ['sky','far','town']){const im=new Image();im.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(mapScene(id,layer));imgs[layer]=im;}mapCache.set(id,imgs);}return mapCache.get(id);}
export function drawAlternateMap(ctx,t,W,H,id,feedback){
 const pal=mapPal[id]||mapPal.snow,ims=mapImages(id),motion=typeof matchMedia!=='function'||!matchMedia('(prefers-reduced-motion: reduce)').matches,time=motion?performance.now()/1000:0,scroll=Math.max(0,t);
 const gradient=ctx.createLinearGradient(0,0,0,H);gradient.addColorStop(0,pal[0]);gradient.addColorStop(1,pal[1]);ctx.fillStyle=gradient;ctx.fillRect(0,0,W,H);
 const ready=i=>i.complete&&i.naturalWidth;
 if(ready(ims.sky))ctx.drawImage(ims.sky,0,0,W,H);
 for(const [layer,speed] of [['far',16],['town',48]]){const im=ims[layer];if(ready(im)){const offset=scroll*speed%960;for(let x=-offset;x<W;x+=960)ctx.drawImage(im,x,0,960,H);}}

 if(['lanternfest','wonderland','noche','baguio'].includes(id)){
  ctx.save();
  for(let j=-1;j<W/160+2;j++){
   const x=j*160+77-scroll*30%160;
   if(id==='lanternfest'||id==='wonderland'){
    const y=id==='lanternfest'?155:145;
    const glow=ctx.createRadialGradient(x,y,5,x,y,65);
    glow.addColorStop(0,`rgba(255,222,142,${.10+.07*Math.sin(time*2.2+j)})`);glow.addColorStop(1,'rgba(255,222,142,0)');
    ctx.fillStyle=glow;ctx.fillRect(x-65,y-65,130,130);
   }else if(id==='noche'){
    const y=260;ctx.fillStyle='#bf8a62';ctx.beginPath();ctx.arc(x-30,y-33,8,0,Math.PI*2);ctx.fill();
    ctx.fillStyle=j%2?'#b95a56':'#4c8c71';ctx.beginPath();ctx.roundRect(x-39,y-24,18,24,4);ctx.fill();
    ctx.strokeStyle='#bf8a62';ctx.lineWidth=4;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(x-22,y-20);ctx.lineTo(x-12,y-26+Math.sin(time*3+j)*6);ctx.stroke();
   }else{
    ctx.fillStyle='#d6e6dc18';ctx.beginPath();ctx.ellipse(x+Math.sin(time*.3+j)*15,220+j%2*12,95,13,0,0,Math.PI*2);ctx.fill();
   }
  }ctx.restore();
 }
 // Independent moving foreground decorations and pedestrians; safely behind lane.
 for(let i=-1;i<W/210+2;i++){
  const x=i*210+105-scroll*48%210, y=99;
  ctx.save();ctx.translate(x,y);ctx.rotate(Math.sin(time*1.8+i)*.16);
  ctx.strokeStyle='#dbc18d';ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(0,-23);ctx.lineTo(0,0);ctx.stroke();
  ctx.fillStyle=['#e9bd66','#d96d73','#86d5b0'][((i%3)+3)%3];ctx.strokeStyle='#fff0b5';ctx.lineWidth=1.4;ctx.beginPath();
  for(let j=0;j<10;j++){const a=j*Math.PI/5-Math.PI/2,rr=j%2?8:19;j?ctx.lineTo(Math.cos(a)*rr,Math.sin(a)*rr):ctx.moveTo(Math.cos(a)*rr,Math.sin(a)*rr);}
  ctx.closePath();ctx.fill();ctx.stroke();ctx.fillStyle='#fff5c6';ctx.globalAlpha=.55+.4*Math.sin(time*2+i)**2;ctx.beginPath();ctx.arc(0,0,5,0,Math.PI*2);ctx.fill();ctx.restore();
 }
 for(let i=0;i<Math.ceil(W/230)+1;i++){
  const x=((i*230+time*(i%2?13:-11)-scroll*48)% (W+130)+W+130)%(W+130)-50;
  const y=270+Math.sin(time*5+i)*1.8,walk=Math.sin(time*7+i)*5;
  ctx.save();ctx.translate(x,y);ctx.lineCap='round';ctx.strokeStyle='#354b4c';ctx.lineWidth=4;
  ctx.beginPath();ctx.moveTo(-4,-12);ctx.lineTo(-4+walk,0);ctx.moveTo(4,-12);ctx.lineTo(4-walk,0);ctx.stroke();
  ctx.fillStyle=i%2?'#ca7868':'#528e77';ctx.beginPath();ctx.roundRect(-8,-31,16,20,5);ctx.fill();
  ctx.fillStyle='#c79472';ctx.beginPath();ctx.arc(0,-39,7,0,Math.PI*2);ctx.fill();ctx.strokeStyle='#c79472';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(-7,-26);ctx.lineTo(-12,-18+walk);ctx.moveTo(7,-26);ctx.lineTo(12,-18-walk);ctx.stroke();ctx.restore();
 }
 ctx.fillStyle=pal[2];ctx.fillRect(0,282,W,H-282);ctx.fillStyle=pal[3];ctx.fillRect(0,282,W,8);
 for(let x=-(scroll*90%85);x<W;x+=85)ctx.fillRect(x,341,38,2);
 const lightOrigin=Math.floor(scroll*24/240);for(let j=-1;j<W/240+1;j++){const x=j*240-scroll*24%240;ctx.strokeStyle='#333742';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(x,88);ctx.quadraticCurveTo(x+120,135,x+240,88);ctx.stroke();
 for(let i=0;i<10;i++){const q=(i+.5)/10,y=88+94*q*(1-q);ctx.fillStyle=feedback==='good'?'#9df7ac':feedback==='bad'?'#ff7974':['#f9d77a','#ef8c8b','#98d5b0'][i%3];ctx.globalAlpha=.7+.3*Math.sin(time*3+i+(lightOrigin+j)*.37)**2;ctx.beginPath();ctx.ellipse(x+q*240,y,3,5,0,0,7);ctx.fill();}ctx.globalAlpha=1;}
 for(let i=0;i<35;i++){const x=(i*149+time*(id==='snow'?9:4))%W,y=(i*83+time*(id==='snow'?12:-2)+10000)%250;ctx.fillStyle=id==='snow'?'#f5faff':'#ffe3a4';ctx.globalAlpha=.35+.3*Math.sin(time+i)**2;ctx.beginPath();ctx.arc(x,y,i%5===0?2.3:1.2,0,7);ctx.fill();}ctx.globalAlpha=1;
}
export function drawMapObstacle(ctx,x,y,id,index){
 const map=questMaps.find(m=>m.id===id)||questMaps[0],i=index%map.obstacles.length;
 ctx.save();ctx.translate(x,y);ctx.scale(1.5,1.5);ctx.lineJoin='round';ctx.lineCap='round';
 const fill=(c)=>{ctx.fillStyle=c;ctx.fill();ctx.strokeStyle='#302b40';ctx.lineWidth=2;ctx.stroke();};
 const rect=(x,y,w,h,c,r=4)=>{ctx.beginPath();ctx.roundRect(x,y,w,h,r);fill(c);};
 const ellipse=(x,y,rx,ry,c)=>{ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,7);fill(c);};
 const poly=(pts,c)=>{ctx.beginPath();pts.forEach(([a,b],j)=>j?ctx.lineTo(a,b):ctx.moveTo(a,b));ctx.closePath();fill(c);};
 const gift=(a,b,w,h,c)=>{rect(a,b,w,h,c);rect(a+w*.43,b,w*.14,h,'#ffcf72',1);rect(a,b+h*.38,w,h*.14,'#ffcf72',1);};
 const wheels=()=>{ellipse(-20,-3,8,8,'#4d4c5a');ellipse(20,-3,8,8,'#4d4c5a');};
 if(['lanternfest','noche','baguio','wonderland'].includes(id)){
  const name=map.obstacles[i];
  if(name==='Gift box'){gift(-28,-42,56,42,'#b84d58');}
  else if(name==='Parol stand'){rect(-4,-44,8,44,'#a77a49');poly(Array.from({length:10},(_,j)=>{const a=j*Math.PI/5-Math.PI/2,r=j%2?12:27;return [Math.cos(a)*r,-48+Math.sin(a)*r];}),'#ffd478');ellipse(0,-48,7,7,'#e97970');}
  else if(name==='Mini tree'){rect(-4,-13,8,13,'#8c5b43');poly([[0,-72],[-23,-38],[-12,-38],[-31,-10],[31,-10],[12,-38],[23,-38]],'#418a69');ellipse(0,-65,4,4,'#f7d57d');ellipse(-12,-26,4,4,'#e98175');ellipse(12,-35,4,4,'#f7d57d');}
  else if(name==='Golden bells'){for(const dx of [-15,15]){poly([[dx-17,-12],[dx-12,-44],[dx,-52],[dx+12,-44],[dx+17,-12]],'#e8b958');ellipse(dx,-12,17,5,'#a87132');ellipse(dx,-7,5,5,'#f5d27c');}}
  else if(name==='Candy canes'){ctx.strokeStyle='#fbe8d9';ctx.lineWidth=13;ctx.beginPath();ctx.moveTo(10,0);ctx.lineTo(10,-46);ctx.quadraticCurveTo(10,-70,-12,-60);ctx.stroke();ctx.strokeStyle='#d35663';ctx.setLineDash([8,9]);ctx.stroke();ctx.setLineDash([]);}
  else{rect(-30,-37,60,37,'#c09865');for(let j=-25;j<28;j+=9){ctx.strokeStyle='#8b6448';ctx.beginPath();ctx.moveTo(j,-35);ctx.lineTo(j+5,0);ctx.stroke();}ellipse(0,-39,22,9,'#b75652');}
 }else if(id==='snow'){
  if(i===0){ellipse(0,-17,19,17,'#f1f9ff');ellipse(0,-42,14,14,'#fff');rect(-15,-58,30,7,'#435369',2);rect(-10,-69,20,13,'#435369');rect(-13,-31,26,5,'#cf5156');poly([[1,-42],[19,-39],[1,-36]],'#fbb75c');ellipse(-5,-45,2,2,'#303b4c');ellipse(5,-45,2,2,'#303b4c');}
  else if(i===1){poly([[-38,0],[-32,-14],[-20,-24],[-6,-17],[8,-32],[27,-19],[38,0]],'#e7f5fc');}
  else if(i===2){poly([[-30,0],[-26,-30],[-13,-17],[0,-62],[12,-26],[24,-40],[33,0]],'#8ad6ee');poly([[0,-62],[6,-1],[-7,-1]],'#e5f8ff');}
  else{rect(-29,-20,58,13,'#b75d49');rect(-30,-8,63,6,'#b58a60');ctx.strokeStyle='#5b4e4b';ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(-30,0);ctx.lineTo(31,0);ctx.quadraticCurveTo(43,0,43,-13);ctx.stroke();}
 }else if(id==='workshop'){
  if(i===0){rect(-33,-28,62,24,'#3e8e78');rect(-27,-48,27,24,'#c75c51');rect(15,-42,10,19,'#f4c778');wheels();}
  else if(i===1){rect(-29,-28,28,28,'#d66960');rect(1,-28,28,28,'#59a78c');rect(-14,-57,28,28,'#e8be65');ctx.fillStyle='#fff1d4';ctx.font='bold 16px sans-serif';ctx.textAlign='center';ctx.fillText('A',0,-37);ctx.fillText('B',-15,-8);ctx.fillText('C',15,-8);}
  else if(i===2){ellipse(0,-23,22,12,'#b8794b');poly([[9,-24],[12,-48],[23,-55],[32,-42],[24,-30]],'#bb7e52');rect(-15,-18,7,16,'#8b533e');rect(12,-18,7,16,'#8b533e');ctx.strokeStyle='#d4a264';ctx.lineWidth=5;ctx.beginPath();ctx.arc(0,-22,29,.65,Math.PI-.65);ctx.stroke();}
  else{gift(-30,-30,60,30,'#c45459');gift(-22,-58,44,28,'#448d75');}
 }else if(id==='candy'){
  if(i===0){ctx.strokeStyle='#302b40';ctx.lineWidth=18;ctx.beginPath();ctx.moveTo(10,0);ctx.lineTo(10,-48);ctx.quadraticCurveTo(10,-75,-12,-67);ctx.quadraticCurveTo(-25,-63,-25,-49);ctx.stroke();ctx.strokeStyle='#fff4e8';ctx.lineWidth=14;ctx.stroke();ctx.strokeStyle='#d64f70';ctx.setLineDash([9,10]);ctx.stroke();ctx.setLineDash([]);}
  else if(i===1){poly([[-24,-23],[24,-23],[17,0],[-17,0]],'#d2a06e');ellipse(0,-25,29,13,'#f7b6cb');ellipse(0,-37,19,12,'#ffd8e3');ellipse(0,-51,5,5,'#ce5676');}
  else if(i===2){ctx.beginPath();ctx.moveTo(-30,0);ctx.quadraticCurveTo(-30,-48,0,-48);ctx.quadraticCurveTo(30,-48,30,0);ctx.closePath();fill('#e58da6');for(let j=0;j<10;j++){ctx.fillStyle='#fff4e7';ctx.fillRect((j*17)%42-21,-8-j*3,2,2);}}
  else{rect(-24,-49,48,49,'#bd8254');poly([[-32,-49],[0,-72],[32,-49]],'#fff1de');rect(-7,-24,14,24,'#844d45');ellipse(-13,-34,5,5,'#ffd0d6');ellipse(13,-34,5,5,'#ffd0d6');}
 }else if(id==='plaza'){
  if(i===0){rect(-5,-48,10,48,'#976b4a');poly([[0,-74],[9,-55],[30,-52],[15,-38],[18,-18],[0,-28],[-18,-18],[-15,-38],[-30,-52],[-9,-55]],'#ffd064');ellipse(0,-48,7,7,'#d56755');}
  else if(i===1){rect(-34,-31,68,11,'#b78652');rect(-29,-20,8,20,'#785a43');rect(21,-20,8,20,'#785a43');rect(-32,-49,64,10,'#c69c60');}
  else if(i===2){rect(-27,-30,54,30,'#b48652');for(let j=0;j<5;j++){ellipse(-20+j*10,-35-(j%2)*9,8,8,['#ec8175','#f9cb76','#f2e5b7'][j%3]);}}
  else{ellipse(0,-12,35,12,'#b58b58');for(let j=-1;j<=1;j++){ellipse(j*20,-18,12,7,'#5b8050');ellipse(j*20,-22,9,5,'#e8b571');}}
 }else if(id==='coast'){
  if(i===0){poly([[-37,-21],[37,-21],[24,0],[-24,0]],'#aa7250');rect(-3,-62,6,41,'#8c5e46');poly([[3,-58],[30,-24],[3,-24]],'#ffdd8f');}
  else if(i===1){rect(-28,-24,56,24,'#b28550');for(let j=-1;j<=1;j++)ellipse(j*17,-30,13,13,'#68935b');}
  else if(i===2){rect(-34,-38,68,38,'#b38d65');ctx.strokeStyle='#665843';ctx.lineWidth=2;for(let j=-25;j<=25;j+=10){ctx.beginPath();ctx.moveTo(j,-38);ctx.lineTo(j+7,0);ctx.stroke();}for(let j=-33;j<0;j+=10){ctx.beginPath();ctx.moveTo(-33,j);ctx.lineTo(33,j);ctx.stroke();}}
  else{rect(-30,-43,60,43,'#d7b676');for(let j=-20;j<30;j+=12)rect(j,-39,5,35,'#9f8650',1);}
 }else if(id==='forest'){
  if(i===0){rect(-32,-31,64,31,'#986947');ellipse(-31,-15,13,15,'#e0b479');ellipse(-31,-15,7,9,'#b88250');}
  else if(i===1){ellipse(0,-27,23,27,'#a47850');for(let j=0;j<4;j++)for(let k=-1;k<=1;k++)ellipse(k*12,-9-j*11,8,5,'#d0a16b');}
  else if(i===2){rect(-5,-49,10,49,'#956648');poly([[-29,-60],[19,-60],[34,-47],[19,-34],[-29,-34]],'#f1cd8a');}
  else{gift(-29,-45,58,45,'#568d73');gift(-15,-62,30,17,'#bb6656');}
 }else{
  if(i===0){rect(-30,-34,60,23,'#ffb65b');for(let j=-25;j<30;j+=14)poly([[j,-34],[j+7,-34],[j-3,-11],[j-10,-11]],'#fff1d9');rect(-25,-11,6,11,'#554c50');rect(19,-11,6,11,'#554c50');}
  else if(i===1){rect(-32,-24,64,21,'#648e86');gift(-24,-47,28,24,'#c55c5b');gift(5,-39,22,16,'#d5a652');wheels();}
  else if(i===2){rect(-6,-12,12,12,'#9b6546');poly([[0,-75],[-23,-40],[-13,-40],[-32,-10],[32,-10],[13,-40],[23,-40]],'#3c896a');for(let j=0;j<5;j++)ellipse((j%2?1:-1)*j*4,-15-j*9,3,3,'#ffd46d');}
  else{rect(-29,-42,58,42,'#b88b58');rect(-25,-38,50,34,'#d3a46f');ctx.strokeStyle='#8f633e';ctx.lineWidth=6;ctx.beginPath();ctx.moveTo(-25,-36);ctx.lineTo(25,-5);ctx.moveTo(25,-36);ctx.lineTo(-25,-5);ctx.stroke();}
 }
 ctx.restore();
}
