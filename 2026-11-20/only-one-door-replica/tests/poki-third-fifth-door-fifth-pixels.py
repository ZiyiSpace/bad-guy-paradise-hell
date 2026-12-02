import json
from pathlib import Path
import numpy as np
from PIL import Image,ImageFilter
root=Path(__file__).resolve().parents[1]
source=root.parent/'only-one-door-reverse/research/poki-live/third-fifth-door'
cases=json.loads((root/'tests/poki-third-fifth-door-fifth-pixel-cases.json').read_text())
report=[]
for c in cases:
    a=np.asarray(Image.open(source/c['source']).convert('RGB'))
    b=np.asarray(Image.open(root/f"tests/3-5-5-controlled-{c['name']}.png").convert('RGB'))
    assert a.shape==b.shape==(540,960,3)
    mask=np.ones(a.shape[:2],dtype=bool)
    mask[:75,:150]=False;mask[:42,412:550]=False
    mask[18:61,802:942]=False;mask[318:366,850:902]=False
    for image in [a,b]:
        actor=np.all(image<25,axis=2)
        actor[:75,:150]=False;actor[:42,412:550]=False;actor[18:61,802:942]=False
        spread=np.asarray(Image.fromarray((actor*255).astype('uint8')).filter(ImageFilter.MaxFilter(25)))>0
        mask[spread]=False
    equal=np.all(a==b,axis=2);ys,xs=np.where(mask&~equal)
    diff=np.zeros_like(a);diff[mask&~equal]=[255,0,120]
    Image.fromarray(diff).save(root/f"tests/3-5-5-{c['name']}-pixel-difference.png")
    report.append({'case':c['name'],'source':c['source'],'compared':int(mask.sum()),
        'different':len(xs),'bounds':[int(xs.min()),int(ys.min()),int(xs.max()),int(ys.max())] if len(xs) else None,
        'excluded':'HUD, door sprite, actor plus12px margin',
        'scope':'floor, ceiling, all bumps and columns, measured low spikes',
        'timingExact':False,'referenceComplete':False})
(root/'tests/poki-third-fifth-door-fifth-pixels.json').write_text(json.dumps(report,indent=2)+'\n')
print(json.dumps(report,indent=2))
assert all(item['different']==0 for item in report)
