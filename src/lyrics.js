// Preserve source-frame lyric pixels, including dim unsung letters.
export function extractLyricGlyphs(data,W,H,id){
 const N=W*H, mask=new Uint8Array(N),lit=new Uint8Array(N),rows=new Uint32Array(H);
 const stars=['star','pasko','bahay'].includes(id);
 const y0=Math.floor(H*(id==='pasko'?.30:stars?.20:.06)),y1=Math.ceil(H*(id==='pasko'?.70:stars?.78:.94));
 for(let y=y0;y<y1;y++)for(let x=2;x<W-2;x++){
  if(!stars&&y>H*.76&&x<W*.14)continue;
  const i=y*W+x,k=i*4,r=data[k],g=data[k+1],b=data[k+2],hi=Math.max(r,g,b),lo=Math.min(r,g,b);
  const white=lo>65&&hi-lo<55;
  let ok=false,on=false;
  switch(id){
   case 'twelve':ok=g>30&&b>30&&Math.min(g,b)-r>12;on=hi>160;break;
   case 'jingle':ok=Math.min(r,g)>48&&Math.min(r,g)-b>20;on=hi>175;break;
   case 'joy':ok=r>42&&r-g>5&&b>35;on=hi>165;break;
   case 'sana':ok=g>38&&g-r>15&&g-b>15;on=g>150;break;
   case 'silent':case 'star':on=b>70&&b-r>25;ok=white||on;break;
   case 'pasko':on=g>65&&g-r>25;ok=white||on;break;
   default:on=r>65&&r-g>25&&r-b>20;ok=white||on;
  }
  if(ok){mask[i]=1;lit[i]=on?1:0;}
 }
 for(let y=y0+1;y<y1-1;y++)for(let x=3;x<W-3;x++){
  const i=y*W+x;if(!mask[i])continue;
  if(stars&&mask[i-1]+mask[i+1]+mask[i-W]+mask[i+W]<2){mask[i]=0;continue;}
  rows[y]++;
 }
 const lines=[];let a=-1,last=-1;
 function add(){
  if(a<0||last-a<Math.max(2,H*.005))return;
  let left=W,right=0,count=0;
  for(let y=a;y<=last;y++)for(let x=2;x<W-2;x++)if(mask[y*W+x]){left=Math.min(left,x);right=Math.max(right,x);count++;}
  if(right-left>W*.025&&count>W*.025)lines.push({a,b:last+1,left,right,count});
 }
 for(let y=y0;y<y1;y++){
  if(rows[y]>=Math.max(3,W*(id==='pasko'?.035:stars?.012:.002))){if(a<0)a=y;last=y;}
  else if(a>=0&&y-last>H*.012){add();a=-1;}
 }
 add();
 for(let i=0;i<N;i++){
  const k=i*4;if(!mask[i]){data[k+3]=0;continue;}
  data[k]=255;data[k+1]=lit[i]?205:250;data[k+2]=lit[i]?70:238;data[k+3]=255;
 }
 return lines;
}
