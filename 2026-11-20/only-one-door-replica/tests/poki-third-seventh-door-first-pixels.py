import json
from pathlib import Path
import numpy as np
from PIL import Image,ImageFilter
root=Path(__file__).resolve().parents[1]
source=root.parent/'only-one-door-reverse/research/poki-live/third-seventh-door'
report=[]
for c in json.loads((root/'tests/poki-third-seventh-door-first-pixel-cases.json').read_text()):
    a=np.asarray(Image.open(source/c['source']).convert('RGB'))
    b=np.asarray(Image.open(root/f"tests/3-7-1-controlled-{c['name']}.png").convert('RGB'))
    mask=np.ones((540,960),dtype=bool)
    mask[:72,:150]=False;mask[:72,798:]=False
    mask[:42,412:550]=False;mask[104:148,854:898]=False
    for image in [a,b]:
        actor=np.all(image<25,axis=2)
        actor[:72,:150]=False;actor[:42,412:550]=False
        spread=np.asarray(Image.fromarray((actor*255).astype('uint8')).filter(ImageFilter.MaxFilter(25)))>0
        mask[spread]=False
    different=mask&np.any(a!=b,axis=2)
    world=mask.copy()
    for circle in c['circles']:
        x,y=circle['x'],circle['y']
        yy,xx=np.mgrid[:540,:960]
        world[(xx-x)**2+(yy-y)**2<42**2]=False
    ys,xs=np.where(different)
    report.append(dict(case=c['name'],compared=int(mask.sum()),different=len(xs),
        worldDifferent=int((different&world).sum()),
        bounds=[int(xs.min()),int(ys.min()),int(xs.max()),int(ys.max())] if len(xs) else None,
        excluded='HUD, door and actor; balls retained in main count',
        timingExact=False,referenceComplete=False))
    diff=np.zeros_like(a);diff[different]=[255,40,100]
    Image.fromarray(diff).save(root/f"tests/3-7-1-{c['name']}-pixel-difference.png")
(root/'tests/poki-third-seventh-door-first-pixels.json').write_text(json.dumps(report,indent=2)+'\n')
print(json.dumps(report,indent=2))
assert all(c['worldDifferent']==0 for c in report), 'static room or slope differs'
assert all(c['different']==0 for c in report), 'ball raster remains different'
