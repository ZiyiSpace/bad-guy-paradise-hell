import json
import sys
from pathlib import Path
import numpy as np
from PIL import Image, ImageFilter
root = Path(__file__).resolve().parents[1]
source = root.parent/'only-one-door-reverse/research/poki-live/third-sixth-door'
target = root/'tests/poki-third-sixth-door-second-pixel-cases.json'

def ranges(a, y):
    xs = np.where(np.all(a[y] == [153, 70, 38], axis=1))[0]
    return [(int(z[0]), int(z[-1])+1)
            for z in np.split(xs, np.where(np.diff(xs)>1)[0]+1) if len(z)]

if '--prepare' in sys.argv:
    route = json.loads((source/'poki3-sixth-door-second-native-r4-follow-exit-floor.json').read_text())
    cases = []
    for name, frame in [('initial',1),('before-reset',144),('hold',180),
                        ('gap-open',370),('column-shortened',393),('exit-carry',468)]:
        file = next(i['file'] for i in route['images'] if i['frame'] == frame)
        a = np.asarray(Image.open(source/file).convert('RGB'))
        base = ranges(a,324)[-1]
        cases.append(dict(name=name, source=file, floorX=base[0], floorW=108,
                          gap=frame>=370, firstH=144 if frame>=393 else 180))
    target.write_text(json.dumps(cases,indent=2)+'\n')
    print(json.dumps(cases,indent=2))
else:
    report = []
    for c in json.loads(target.read_text()):
        a = np.asarray(Image.open(source/c['source']).convert('RGB'))
        b = np.asarray(Image.open(root/f"tests/3-6-2-controlled-{c['name']}.png").convert('RGB'))
        assert a.shape == b.shape == (540,960,3)
        mask = np.ones(a.shape[:2],dtype=bool)
        mask[:75,:150] = False
        mask[:42,412:550] = False
        mask[18:61,802:942] = False
        mask[282:330,24:73] = False
        for image in [a,b]:
            actor = np.all(image<25,axis=2)
            actor[:75,:150] = False
            actor[:42,412:550] = False
            actor[18:61,802:942] = False
            spread = np.asarray(Image.fromarray((actor*255).astype('uint8'))
                                .filter(ImageFilter.MaxFilter(25)))>0
            mask[spread] = False
        ys,xs = np.where(mask & np.any(a!=b,axis=2))
        diff = np.zeros_like(a)
        diff[mask & np.any(a!=b,axis=2)] = [255,0,120]
        Image.fromarray(diff).save(root/f"tests/3-6-2-{c['name']}-pixel-difference.png")
        report.append(dict(case=c['name'],source=c['source'],compared=int(mask.sum()),
                           different=len(xs),bounds=[int(xs.min()),int(ys.min()),int(xs.max()),int(ys.max())] if len(xs) else None,
                           excluded='HUD, door sprite, actor plus12px margin',
                           scope='both staircase corridors, moving floor, gap and shortened column',
                           timingExact=False,referenceComplete=False))
    (root/'tests/poki-third-sixth-door-second-pixels.json').write_text(json.dumps(report,indent=2)+'\n')
    print(json.dumps(report,indent=2))
    assert all(item['different']==0 for item in report)
