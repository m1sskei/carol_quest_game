# Optional development tool; requires ffmpeg, numpy, scipy. Not needed to play.

import subprocess, pathlib, json, numpy as np, scipy.ndimage as nd, concurrent.futures
root=pathlib.Path(__file__).resolve().parents[1]/'public/songs'
def run(f):
 id=f.stem; W,H=480,270; fps=5
 # get changes in actual highlighted letters, not backing-track audio
 raw=subprocess.check_output(['ffmpeg','-v','error','-threads','2','-i',str(f),'-vf',f'fps={fps},scale={W}:{H}', '-an','-pix_fmt','rgb24','-f','rawvideo','-'])
 a=np.frombuffer(raw,np.uint8).reshape(-1,H,W,3)
 y0,y1=(.30,.69) if id in ['star','pasko'] else (.23,.78) if id=='bahay' else (.075,.92)
 a=a[:,int(H*y0):int(H*y1),int(W*.035):int(W*.99),:]
 if id not in ['star','pasko','bahay']:
  a=a.copy(); a[:,int(a.shape[1]*.83):,:int(W*.13),:]=0
 cnt=[]; changes=[]; prev=None
 for frame in a:
  r,g,b=frame.astype(np.int16).transpose(2,0,1)
  if id in ['all-i-want','feliz','wish','bahay']: mask=(r>125)&(r-g>55)&(r-b>40)
  elif id in ['silent','star']: mask=(b>130)&(b-r>45)&(g-r>5)
  elif id=='jingle': mask=(g>165)&(r>135)&(g-b>75)
  elif id=='joy': mask=(r>155)&(b>115)&(r-g>12)&(r-b<100)
  elif id=='twelve': mask=(b>160)&(g>125)&(b-r>65)
  elif id=='sana': mask=(g>155)&(g-r>65)&(g-b>60)
  else: mask=(g>125)&(g-r>70)&(b-r>35)
  # remove isolated specks and require a horizontal concentration
  mask &= (nd.convolve(mask.astype('uint8'),np.ones((3,3),dtype='uint8'))>=3)
  rows=mask.sum(1); keep=nd.maximum_filter1d(rows,9)>=5; mask &= keep[:,None]
  n=int(mask.sum());cnt.append(n)
  changes.append(int((mask&~prev).sum()) if prev is not None else 0)
  prev=mask
 cnt=np.array(cnt); changes=np.array(changes)
 # Dynamic highlights advancing within lyrics. Exclude sudden full-screen/title changes.
 valid=(changes>=4)&(changes<=np.maximum(40,cnt*.7))&(cnt>=12)
 # keep runs of highlight activity, allowing sustained notes and syllable transitions
 inds=np.flatnonzero(valid)
 segments=[]
 if len(inds):
  groups=np.split(inds,np.where(np.diff(inds)>fps*.6)[0]+1)
  for z in groups:
   if len(z)<2 or z[-1]-z[0]<1:continue
   segments.append({'start':round(max(0,z[0]/fps),3),'end':round(min(len(a)/fps,(z[-1]+1)/fps),3)})
 # intersect older broad activity envelope to exclude decorative intro/outro
 base=json.loads((root/f'{id}-activity.json').read_text())['intervals']
 ints=[]
 for x in segments:
  for b in base:
   lo=max(x['start'],b['start']);hi=min(x['end'],b['end'])
   if hi-lo>=.35:ints.append({'start':round(lo,3),'end':round(hi,3)})
 (root/f'{id}-precise.json').write_text(json.dumps({'status':'estimated from actual moving highlight pixels; conservative, not manually verified','fps':fps,'intervals':ints,'samples':len(a)}))
 return id,len(a),len(ints),round(sum(i['end']-i['start'] for i in ints),1),ints[:5]
with concurrent.futures.ThreadPoolExecutor(max_workers=1) as ex:
 for r in ex.map(run,[f for f in sorted(root.glob('*.mp4')) if not (root/f'{f.stem}-precise.json').exists()]):print(r,flush=True)
