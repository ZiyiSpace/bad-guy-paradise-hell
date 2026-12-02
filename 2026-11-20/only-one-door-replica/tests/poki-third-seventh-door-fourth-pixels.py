from pathlib import Path
import json
import numpy as np
from PIL import Image,ImageFilter
root=Path(__file__).resolve().parents[1]
source=root.parent/'only-one-door-reverse/research/poki-live/third-seventh-door'
report=[]
for name,filename in [
    ('initial','poki3-seventh-door-fourth-source-entry-0-entry.png'),
    ('first-shifted','poki3-seventh-door-fourth-native-r2-first-jump-2-phase-end-1.png'),
    ('grown','poki3-seventh-door-fourth-native-r5-final-slope-0-entry.png')]:
    a=np.asarray(Image.open(source/filename).convert('RGB'))
    b=np.asarray(Image.open(root/f'tests/3-7-4-controlled-{name}.png').convert('RGB'))
    mask=np.ones((540,960),dtype=bool)
    mask[:72,:150]=False;mask[:72,798:]=False;mask[:42,412:550]=False
    mask[212:256,26:70]=False
    for image in [a,b]:
        actor=np.all(image<25,axis=2);actor[:30]=False;actor[:72,:150]=False
        spread=np.asarray(Image.fromarray((actor*255).astype('uint8')).filter(ImageFilter.MaxFilter(25)))>0
        mask[spread]=False
    different=mask&np.any(a!=b,axis=2);ys,xs=np.where(different)
    report.append({'case':name,'compared':int(mask.sum()),'different':len(xs),
        'bounds':[int(xs.min()),int(ys.min()),int(xs.max()),int(ys.max())] if len(xs) else None,
        'excluded':'HUD, door and actor','exactMotionVerified':False})
    diff=np.zeros_like(a);diff[different]=[255,40,100]
    Image.fromarray(diff).save(root/f'tests/3-7-4-{name}-pixel-difference.png')
(root/'tests/poki-third-seventh-door-fourth-pixels.json').write_text(json.dumps(report,indent=2)+'\n')
print(json.dumps(report,indent=2))
assert all(c['different']==0 for c in report),'hill world pixels differ'
