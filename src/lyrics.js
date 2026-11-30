// Per-recording masks. Preserve actual glyph timing without displaying the video.
export function extractLyricGlyphs(data,W,H,id){
 const dim=['jingle','joy','twelve','sana'].includes(id), stars=['star','pasko','bahay'].includes(id);
 const y0=Math.floor(H*(id==='pasko'?.29:id==='star'?.27:id==='bahay'?.22:.055));
 const y1=Math.ceil(H*(id==='pasko'?.70:id==='star'?.73:id==='bahay'?.80:.93));
 const N=W*H, mask=new Uint8Array(N), clean=new Uint8Array(N), lit=new Uint8Array(N);
 for(let y=y0;y<y1;y++)for(let x=8;x<W-8;x++){
  if(!stars&&y>H*.77&&x<W*.13)continue;
  if(id==='all-i-want'&&y<H*.09&&x<W*.22)continue;
  const i=y*W+x,k=i*4,r=data[k],g=data[k+1],b=data[k+2],hi=Math.max(r,g,b),lo=Math.min(r,g,b),sat=hi-lo;
  let ok=id==='joy'?(r>48&&r-g>6&&b>35):id==='jingle'?(g>48&&g-b>14&&r>35):id==='twelve'?(b>48&&g>35&&b-r>12):id==='sana'?(g>26&&g-r>8):stars?hi>(id==='pasko'?58:35):hi>(id==='wish'?19:28);
  if(!ok)continue;
  mask[i]=1;
  lit[i]=id==='joy'?r>162&&r-g>13:id==='jingle'?g>165&&g-b>70:id==='twelve'?b>160&&b-r>60:id==='sana'?g>155&&g-r>60:id==='silent'||id==='star'?b>130&&b-r>45&&g-r>5:id==='pasko'?g>125&&g-r>70&&b-r>35:r>125&&r-g>55&&r-b>40;
 }
 const rows=new Uint16Array(H),seen=new Uint8Array(N),stack=new Int32Array(N);
 for(let y=y0+1;y<y1-1;y++)for(let x=9;x<W-9;x++){
  const i=y*W+x;if(!mask[i]||seen[i])continue;
  let len=1,at=0,minX=x,maxX=x,minY=y,maxY=y,brightCount=0;stack[0]=i;seen[i]=1;
  while(at<len){
   const k=stack[at++],xx=k%W,yy=Math.floor(k/W);
   minX=Math.min(minX,xx);maxX=Math.max(maxX,xx);minY=Math.min(minY,yy);maxY=Math.max(maxY,yy);brightCount+=lit[k];
   for(const dy of [-1,0,1])for(const dx of [-1,0,1]){
    if(!dx&&!dy)continue;const nx=xx+dx,ny=yy+dy,n=k+dy*W+dx;
    if(nx<8||nx>=W-8||ny<y0||ny>=y1||seen[n]||!mask[n])continue;
    seen[n]=1;stack[len++]=n;
   }
  }
  const hh=maxY-minY+1,ww=maxX-minX+1;
  if(len<(stars?Math.max(12,H*.028):3)||hh<(id==='pasko'||id==='star'?Math.max(7,H*.014):stars?4:2)||ww<(stars?2:1)||hh>H*.16||ww>W*.85)continue;
  const gold=brightCount/len>.40;
  for(let j=0;j<len;j++){const k=stack[j];clean[k]=1;lit[k]=gold?1:0;}
 }
 for(let y=y0;y<y1;y++)for(let x=8;x<W-8;x++)rows[y]+=clean[y*W+x];
 const bands=[];let a=-1,last=-1;
 for(let y=y0;y<y1;y++){
  if(rows[y]>=Math.max(5,W*(id==='pasko'?.045:stars?.018:.009))){if(a<0)a=y;last=y;}
  else if(a>=0&&y-last>Math.ceil(H*.011)){if(last-a>=Math.max(3,H*.008))bands.push([a,last+1]);a=-1;last=-1;}
 }
 if(a>=0&&last-a>=Math.max(3,H*.008))bands.push([a,last+1]);
 const valid=[];
 for(const [a,b] of bands){
  let left=W,right=0,count=0;const cols=new Uint16Array(W);
  for(let y=a;y<b;y++)for(let x=8;x<W-8;x++)if(clean[y*W+x])cols[x]++;
  for(let x=8;x<W-8;x++)if(cols[x]>=Math.max(1,(b-a)*.07)){left=Math.min(left,x);right=Math.max(right,x);count+=cols[x];}
  if(stars&&count){
    // Ignore detached sparkle fragments; keep the strongest contiguous text cluster.
    const chunks=[];let first=-1,prev=-1,weight=0;
    for(let x=left;x<=right;x++)if(cols[x]>=Math.max(1,(b-a)*.09)){
      if(first>=0&&x-prev>W*.065){chunks.push({left:first,right:prev,count:weight});first=-1;weight=0;}
      if(first<0)first=x;prev=x;weight+=cols[x];
    }
    if(first>=0)chunks.push({left:first,right:prev,count:weight});
    const main=chunks.sort((a,b)=>b.count-a.count)[0];
    if(main&&main.count>count*.62){left=main.left;right=main.right;count=main.count;}
  }
  if(right-left>=W*.055&&count>=W*.055&&b-a<H*.17)valid.push({a,b,left,right,count});
 }
 const lines=valid.sort((a,b)=>b.count-a.count).slice(0,4).sort((a,b)=>a.a-b.a);
 for(let i=0;i<N;i++){
  const k=i*4;
  if(!clean[i]){data[k+3]=0;continue;}
  const chroma=Math.max(data[k],data[k+1],data[k+2])-Math.min(data[k],data[k+1],data[k+2]);
  data[k]=255;data[k+1]=lit[i]?205:250;data[k+2]=lit[i]?70:238;data[k+3]=255;
 }
 return lines;
}
