from pathlib import Path
import json
import numpy as np
from PIL import Image, ImageFilter

root=Path(__file__).resolve().parents[1]
source=root.parent/'only-one-door-reverse/research/poki-live/third-seventh-door'
report=[]
cases=json.loads((root/'tests/poki-third-seventh-door-fifth-pixel-cases.json').read_text())
for case in cases:
    a=np.asarray(Image.open(source/case['source']).convert('RGB'))
    b=np.asarray(Image.open(root/f"tests/3-7-5-controlled-{case['name']}.png").convert('RGB'))
    mask=np.ones((540,960),dtype=bool)
    mask[:72,:150]=False
    mask[:72,798:]=False
    mask[:42,412:550]=False
    for x in [30,894]:
        mask[320:365,x-4:x+40]=False
    for image in [a,b]:
        actor=np.all(image<25,axis=2)
        actor[:72,:150]=False
        actor[:42,412:550]=False
        spread=np.asarray(Image.fromarray((actor*255).astype('uint8')).filter(ImageFilter.MaxFilter(25)))>0
        mask[spread]=False
    different=mask&np.any(a!=b,axis=2)
    ys,xs=np.where(different)
    report.append(dict(case=case['name'],offset=case['offset'],compared=int(mask.sum()),
        different=len(xs),bounds=[int(xs.min()),int(ys.min()),int(xs.max()),int(ys.max())] if len(xs) else None,
        excluded='HUD, both door positions and actor; moving ceiling included',
        exactMotionVerified=False))
    diff=np.zeros_like(a)
    diff[different]=[255,40,100]
    Image.fromarray(diff).save(root/f"tests/3-7-5-{case['name']}-pixel-difference.png")
(root/'tests/poki-third-seventh-door-fifth-pixels.json').write_text(json.dumps(report,indent=2)+'\n')
print(json.dumps(report,indent=2))
assert all(c['different']==0 for c in report),'fifth stage world pixels differ'
