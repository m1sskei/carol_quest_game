
import pathlib,subprocess,json,numpy as np,cv2,concurrent.futures
root=pathlib.Path(__file__).resolve().parents[1]/'public/songs'
FPS=5;W=320;H=180
def audit(f):
 id=f.stem
 raw=subprocess.check_output(['ffmpeg','-v','error','-threads','2','-i',str(f),'-vf',f'fps={FPS},scale={W}:{H}','-an','-pix_fmt','rgb24','-f','rawvideo','-'])
 arr=np.frombuffer(raw,np.uint8).reshape(-1,H,W,3)
 y0,y1=(.30,.70) if id in ('pasko','star') else (.24,.78) if id=='bahay' else (.10,.90) if id=='all-i-want' else (.08,.90)
 bounds={'sana':(35,230.2),'star':(51,317),'pasko':(11.4,101.2),'bahay':(14,73.2),'joy':(13.2,103.0),'silent':(23.8,209.8),'jingle':(17.8,102.6),'wish':(14.4,108.2),'twelve':(15.6,253.6),'feliz':(22,188.4),'all-i-want':(20,251.2)}
 lo,hi=bounds[id]
 evidence=[]; prev=None; prevbase=None
 ker=np.ones((3,3),np.uint8)
 for i,fm in enumerate(arr):
  a=fm[int(H*y0):int(H*y1),5:W-5].astype(np.int16)
  r,g,b=a.transpose(2,0,1);v=np.maximum(np.maximum(r,g),b)
  if id in ('all-i-want','feliz','wish','bahay'):
   lit=(r>120)&(r-g>45)&(r-b>30);base=(v>45)
  elif id in ('silent','star'):
   lit=(b>125)&(b-r>35)&(g-r>2);base=(v>42)
  elif id=='jingle':
   lit=(g>145)&(r>120)&(g-b>65);base=(g>48)&(g-b>17)
  elif id=='joy':
   lit=(r>145)&(b>95)&(r-g>10)&(r-b<100);base=(r>48)&(b>32)&(r-g>5)
  elif id=='twelve':
   lit=(b>145)&(g>100)&(b-r>50);base=(b>48)&(g>32)&(b-r>12)
  elif id=='sana':
   lit=(g>145)&(g-r>60)&(g-b>55);base=(g>24)&(g-r>8)
  else:
   lit=(g>115)&(g-r>60)&(b-r>28);base=v>45
  if id in ('pasko','bahay'):
   # Ignore isolated decorative particles before comparing text stability.
   def glyphs(m):
    num, labels, stats, _=cv2.connectedComponentsWithStats(m.astype(np.uint8),8)
    keep=np.zeros(num,dtype=bool)
    if num>1:
     z=stats[1:];keep[1:]=(z[:,cv2.CC_STAT_AREA]>=4)&(z[:,cv2.CC_STAT_HEIGHT]>=3)&(z[:,cv2.CC_STAT_HEIGHT]<=24)&(z[:,cv2.CC_STAT_WIDTH]<=int(W*.9))
    return keep[labels]
   base=glyphs(base & (v>70))
   lit=glyphs(lit)
  if id not in ('star','pasko','bahay'):
   lit[int(lit.shape[0]*.82):,:int(W*.15)]=False;base[int(base.shape[0]*.82):,:int(W*.15)]=False
  # Positive colour change at the location of previously visible unlit glyphs.
  # Reject whole-screen/page changes and background sparkles.
  lit &= cv2.filter2D(lit.astype(np.uint8),-1,ker)>=3
  if prev is not None and lo<=i/FPS<=hi:
   near=cv2.dilate(prevbase.astype(np.uint8),ker)>0
   new=lit&~prev&near
   rows=new.sum(1)
   supported=cv2.dilate((rows>=2).astype(np.uint8)[:,None],np.ones((5,1),np.uint8)).ravel()>0
   n=int((new&supported[:,None]).sum());total=int(lit.sum())
   # Colour sweep should be a relatively small change, not a freshly loaded page.
   if 3<=n<=max(45,total*.48) and total>=10 and int((base^prevbase).sum())<max(80,int(base.sum()*(.55 if id in ('pasko','bahay') else .35))):
    evidence.append(i/FPS)
  prev=lit;prevbase=base
 # Only nearby advancing highlights can form a potential singing run.
 groups=[]
 for t in evidence:
  if not groups or t-groups[-1][-1]>.81:groups.append([t])
  else:groups[-1].append(t)
 intervals=[{'start':round(g[0],3),'end':round(g[-1]+.2,3)} for g in groups if len(g)>=3 and g[-1]-g[0]>=.6]
 (root/f'{id}-motion-audit.json').write_text(json.dumps({'fps':FPS,'method':'positive highlight change on previously visible glyphs; sampled estimate, not verified vocal timing','intervals':intervals,'events':evidence}))
 return id,len(arr),len(intervals),round(sum(x['end']-x['start'] for x in intervals),1),intervals[:3]
if __name__=='__main__':
 with concurrent.futures.ThreadPoolExecutor(max_workers=4) as ex:
  for a in ex.map(audit,sorted(root.glob('*.mp4'))):print(a,flush=True)
