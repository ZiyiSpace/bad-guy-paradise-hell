import json
from pathlib import Path
import numpy as np
from PIL import Image, ImageFilter

root = Path(__file__).resolve().parents[1]
source = root.parent / 'only-one-door-reverse/research/poki-live/third-fifth-door'
record = json.loads((source/'poki3-fifth-door-first-native-r5-final-left-wait.json').read_text())
cases = [
    ('initial','entry','start'),
    ('raised','frame-88','room-raised'),
    ('expanded','frame-280','room-expanded'),
    ('restored','gap-restored','room-final')
]
report = []
for name, state, local in cases:
    original = next(i['file'] for i in record['images'] if i['state'] == state)
    a = np.asarray(Image.open(source/original).convert('RGB'))
    b = np.asarray(Image.open(root/f'tests/3-5-1-measured-native-{local}.png').convert('RGB'))
    assert a.shape == b.shape == (540,960,3)
    mask = np.ones(a.shape[:2],dtype=bool)
    mask[:75,:150] = False
    mask[:42,412:550] = False
    mask[18:61,802:942] = False
    mask[318:363,854:899] = False
    for image in [a,b]:
        actor = np.all(image < 25,axis=2)
        actor[:40] = False
        actor[:75,:150] = False
        actor[:42,412:550] = False
        actor[18:61,802:942] = False
        actor[318:363,854:899] = False
        spread = np.asarray(Image.fromarray((actor*255).astype('uint8')).filter(
            ImageFilter.MaxFilter(25))) > 0
        mask[spread] = False
    equal = np.all(a == b,axis=2)
    ys,xs = np.where(mask & ~equal)
    difference = np.zeros_like(a)
    difference[mask & ~equal] = [255,0,120]
    Image.fromarray(difference).save(root/f'tests/3-5-1-{name}-pixel-difference.png')
    report.append({'case':name,'source':original,'compared':int(mask.sum()),
        'exact':int((mask & equal).sum()),'different':int((mask & ~equal).sum()),
        'bounds':[int(xs.min()),int(ys.min()),int(xs.max()),int(ys.max())] if len(xs) else None,
        'excluded':'HUD, doorway sprite, actor plus12px margin',
        'scope':'entire visible floor, both column positions and heights, original/expanded/restored gap',
        'referenceComplete':False})
(root/'tests/poki-third-fifth-door-first-pixels.json').write_text(json.dumps(report,indent=2)+'\n')
print(json.dumps(report,indent=2))
assert all(item['different'] == 0 for item in report)
