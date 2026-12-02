import json
from pathlib import Path
import numpy as np
from PIL import Image,ImageFilter
root=Path(__file__).resolve().parents[1]
source=root.parent/'only-one-door-reverse/research/poki-live/third-fifth-door'
record=json.loads((source/'poki3-fifth-door-third-native-r13-fast-door-turn.json').read_text())
cases=[('initial',1),('first-hidden',144),('second-hidden',264),('door-shifted',360)]
report=[]
for name,frame in cases:
    original=next(i['file'] for i in record['images'] if i['frame']==frame and
                  (i['state']=='entry' or i['state'].startswith('frame-')))
    a=np.asarray(Image.open(source/original).convert('RGB'))
    b=np.asarray(Image.open(root/f'tests/3-5-3-controlled-{name}.png').convert('RGB'))
    assert a.shape==b.shape==(540,960,3)
    mask=np.ones(a.shape[:2],dtype=bool)
    mask[:75,:150]=False
    mask[:42,412:550]=False
    mask[18:61,802:942]=False
    mask[280:332,58:110]=False
    mask[280:332,130:182]=False
    for image in [a,b]:
        actor=np.all(image<25,axis=2)
        actor[:75,:150]=False;actor[:42,412:550]=False;actor[18:61,802:942]=False
        spread=np.asarray(Image.fromarray((actor*255).astype('uint8')).filter(ImageFilter.MaxFilter(25)))>0
        mask[spread]=False
    equal=np.all(a==b,axis=2);ys,xs=np.where(mask&~equal)
    difference=np.zeros_like(a);difference[mask&~equal]=[255,0,120]
    Image.fromarray(difference).save(root/f'tests/3-5-3-{name}-pixel-difference.png')
    report.append({'case':name,'source':original,'compared':int(mask.sum()),
      'exact':int((mask&equal).sum()),'different':int((mask&~equal).sum()),
      'bounds':[int(xs.min()),int(ys.min()),int(xs.max()),int(ys.max())] if len(xs) else None,
      'excluded':'HUD, both door positions, actor plus12px margin',
      'scope':'current renderer geometry, including the visual base and emerging bump',
      'timingExact':False,'referenceComplete':False})
(root/'tests/poki-third-fifth-door-third-pixels.json').write_text(json.dumps(report,indent=2)+'\n')
print(json.dumps(report,indent=2))
assert all(item['different']==0 for item in report)
