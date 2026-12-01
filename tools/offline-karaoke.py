
import cv2,numpy as np,subprocess,sys,pathlib
cv2.setNumThreads(1)
f=pathlib.Path(sys.argv[1]); id=f.stem
w,h=640,360
dec=subprocess.Popen(['ffmpeg','-v','error','-threads','1','-i',str(f),'-an','-vf',f'fps=15,scale={w}:{h}','-f','rawvideo','-pix_fmt','bgr24','-'],stdout=subprocess.PIPE)
out=f.with_suffix('.webm')
enc=subprocess.Popen(['ffmpeg','-y','-v','error','-f','rawvideo','-pix_fmt','bgra','-s',f'{w}x{h}','-r','15','-i','-','-an','-c:v','libvpx-vp9','-pix_fmt','yuva420p','-auto-alt-ref','0','-deadline','realtime','-cpu-used','8','-threads','2','-crf','28','-b:v','0',str(out)],stdin=subprocess.PIPE)
n=0
while True:
 raw=dec.stdout.read(w*h*3)
 if len(raw)!=w*h*3:break
 a=np.frombuffer(raw,np.uint8).reshape(h,w,3)
 b,g,r=[a[:,:,i].astype(np.int16) for i in range(3)]
 hi=np.maximum(np.maximum(r,g),b);lo=np.minimum(np.minimum(r,g),b)
 if id=='twelve': mask=(np.minimum(g,b)-r>7)&(hi>35); lit=hi>135
 elif id=='jingle': mask=(np.minimum(r,g)-b>9)&(hi>40);lit=hi>145
 elif id=='joy': mask=(r-g>4)&(b-g>0)&(hi>42);lit=hi>140
 elif id=='sana':mask=(g-np.maximum(r,b)>7)&(g>28);lit=g>125
 else:
  if id in ('silent','star'):lit=(b-r>15)&(b>60)
  elif id=='pasko':lit=(g-r>18)&(g>65)
  else:lit=(r-g>18)&(r-b>15)&(r>60)
  mask=((hi-lo<65)&(hi>55))|lit
 if id in ('star','pasko','bahay'):
  mask[:int(h*.17)]=False;mask[int(h*.83):]=False
  # reject isolated background specks, preserve connected letter strokes
  count,labels,stats,_=cv2.connectedComponentsWithStats(mask.astype(np.uint8),8)
  keep=(stats[:,4]>= (12 if id=='pasko' else 5))&(stats[:,3]>= (5 if id=='pasko' else 3));keep[0]=False;mask=keep[labels]
 else:
  mask[:int(h*.04)]=False;mask[int(h*.97):]=False
  mask[:int(h*.13),:int(w*.20)]=False
  mask[int(h*.83):,:int(w*(.065 if id=='twelve' else .13))]=False
 rgba=np.empty((h,w,4),np.uint8);rgba[:,:,0]=np.where(lit,70,238);rgba[:,:,1]=np.where(lit,205,250);rgba[:,:,2]=255;rgba[:,:,3]=mask.astype(np.uint8)*255
 enc.stdin.write(rgba.tobytes());n+=1
enc.stdin.close();rc=enc.wait();dec.wait()
print(id,n,rc,flush=True)
