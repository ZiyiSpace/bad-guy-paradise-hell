import json
from pathlib import Path
import numpy as np
from PIL import Image,ImageFilter

root = Path(__file__).resolve().parents[1]
source = root.parent / 'only-one-door-reverse/research/poki-live/third-fourth-door'
record = json.loads((source/'poki3-fourth-door-fifth-native-r4-full-route.json').read_text())
motion = json.loads((root/'tests/poki-third-fourth-door-fifth-source-motion.json').read_text())
cases = [
    ('initial',record['images'][0]['file'],'start'),
    ('bottom',next(i['file'] for i in record['images'] if i['state']=='landing-2'),'room-bottom'),
    ('raised',next(i['file'] for i in motion if i['frame']>=240 and i['floor']==72),'room-final')
]
report = []
for name,original,local in cases:
    a = np.asarray(Image.open(source/original).convert('RGB'))
    b = np.asarray(Image.open(root/f'tests/3-4-5-measured-native-{local}.png').convert('RGB'))
    assert a.shape == b.shape == (540,960,3)
    mask = np.ones(a.shape[:2],dtype=bool)
    mask[:75,:150] = False; mask[:42,412:550] = False
    mask[18:61,802:942] = False; mask[68:113,854:899] = False
    for image in [a,b]:
        actor = np.all(image < 25,axis=2)
        actor[:40] = False; actor[:75,:150] = False
        actor[:42,412:550] = False; actor[18:61,802:942] = False
        spread = np.asarray(Image.fromarray((actor*255).astype('uint8')).filter(
            ImageFilter.MaxFilter(25))) > 0
        mask[spread] = False
    equal = np.all(a == b,axis=2)
    ys,xs = np.where(mask & ~equal)
    difference = np.zeros_like(a); difference[mask & ~equal] = [255,0,120]
    Image.fromarray(difference).save(root/f'tests/3-4-5-{name}-pixel-difference.png')
    report.append({'case':name,'source':original,'compared':int(mask.sum()),
        'exact':int((mask & equal).sum()),'different':int((mask & ~equal).sum()),
        'bounds':[int(xs.min()),int(ys.min()),int(xs.max()),int(ys.max())] if len(xs) else None,
        'excluded':'HUD, doorway sprite, actor plus12px margin',
        'scope':'all walls, ceiling, pit sides, floor heights, bottom and overhead spike silhouettes',
        'referenceComplete':False})
(root/'tests/poki-third-fourth-door-fifth-pixels.json').write_text(json.dumps(report,indent=2)+'\n')
print(json.dumps(report,indent=2))
assert all(item['different'] == 0 for item in report)
