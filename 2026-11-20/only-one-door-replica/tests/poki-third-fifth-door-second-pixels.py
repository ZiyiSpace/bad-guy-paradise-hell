import json
from pathlib import Path
import numpy as np
from PIL import Image,ImageFilter

root = Path(__file__).resolve().parents[1]
source = root.parent / 'only-one-door-reverse/research/poki-live/third-fifth-door'
record = json.loads((source/'poki3-fifth-door-second-native-r2-braked-hops.json').read_text())
motion = json.loads((root/'tests/poki-third-fifth-door-second-source-motion.json').read_text())
cases = [
    ('initial',next(i['file'] for i in record['images'] if i['state']=='entry'),'start',None),
    ('raised',next(i['file'] for i in motion if i['bump']==[318,252,354]),'room-raised',None),
    ('shifted',next(i['file'] for i in motion if i['bump']==[174,252,210]),'room-shifted',None),
    ('lowered',next(i['file'] for i in motion if i['frame']>66 and i['bump'] is None and i['exit'] is None),'room-lowered',None),
    ('exit-column',next(i['file'] for i in motion if i['frame']==156),'room-exit-raised',[790,80,960,540])
]
report = []
for name,original,local,region in cases:
    a = np.asarray(Image.open(source/original).convert('RGB'))
    b = np.asarray(Image.open(root/f'tests/3-5-2-measured-native-{local}.png').convert('RGB'))
    assert a.shape == b.shape == (540,960,3)
    mask = np.ones(a.shape[:2],dtype=bool)
    if region:
        mask[:] = False
        x1,y1,x2,y2 = region
        mask[y1:y2,x1:x2] = True
    mask[:75,:150] = False
    mask[:42,412:550] = False
    mask[18:61,802:942] = False
    mask[252:290,892:933] = False
    for image in [a,b]:
        actor = np.all(image < 25,axis=2)
        actor[:40] = False
        actor[:75,:150] = False
        actor[:42,412:550] = False
        actor[18:61,802:942] = False
        actor[252:290,892:933] = False
        spread = np.asarray(Image.fromarray((actor*255).astype('uint8')).filter(
            ImageFilter.MaxFilter(25))) > 0
        mask[spread] = False
    equal = np.all(a == b,axis=2)
    ys,xs = np.where(mask & ~equal)
    difference = np.zeros_like(a)
    difference[mask & ~equal] = [255,0,120]
    Image.fromarray(difference).save(root/f'tests/3-5-2-{name}-pixel-difference.png')
    report.append({'case':name,'source':original,'compared':int(mask.sum()),
        'exact':int((mask & equal).sum()),'different':int((mask & ~equal).sum()),
        'bounds':[int(xs.min()),int(ys.min()),int(xs.max()),int(ys.max())] if len(xs) else None,
        'excluded':'HUD, doorway sprite, actor plus12px margin',
        'scope':'all floor and bumps' if not region else 'last platform and raised exit-column outside door/actor sprites',
        'referenceComplete':False})
(root/'tests/poki-third-fifth-door-second-pixels.json').write_text(json.dumps(report,indent=2)+'\n')
print(json.dumps(report,indent=2))
assert all(item['different'] == 0 for item in report)
