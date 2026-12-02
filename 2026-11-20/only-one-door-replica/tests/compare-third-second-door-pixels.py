import json
from pathlib import Path
import numpy as np
from PIL import Image

root = Path(__file__).parents[1]
research = root.parent / 'only-one-door-reverse/research/poki-live/third-second-door'
cases = [
    ('3-2-1', 'entry', 'poki3-second-door-first-native-r8-center-wait-0-entry.png', 'start'),
    ('3-2-1', 'four-shafts', 'poki3-second-door-first-native-r8-center-wait-14-center-door-visible.png',
     'center-ready'),
    ('3-2-2', 'entry', 'poki3-second-door-second-native-r3-0-entry.png', 'start'),
    ('3-2-2', 'columns-removed', 'poki3-second-door-second-native-r3-exit-0-entry.png',
     'room-final')
]
results = []
for id, name, original, local in cases:
    source_path = research / original
    actual_path = root / ('tests/' + id + '-measured-native-' + local + '.png')
    source = np.asarray(Image.open(source_path).convert('RGB'))
    actual = np.asarray(Image.open(actual_path).convert('RGB'))
    mask = np.ones((540,960), dtype=bool)
    mask[:72] = False
    for x in [174,462,750]:
        mask[312:364,x-8:x+44] = False
    for image in [source,actual]:
        ys,xs = np.where(np.all(image < 30, axis=2))
        for y,x in zip(ys,xs):
            mask[max(0,y-4):min(540,y+5),max(0,x-4):min(960,x+5)] = False
    same = np.all(source == actual, axis=2)
    ys,xs = np.where(mask & ~same)
    results.append({'id':id,'state':name,'source':str(source_path),'actual':str(actual_path),
                    'compared':int(mask.sum()),'exact':int((mask & same).sum()),
                    'agreement':float((mask & same).sum()/mask.sum()),
                    'excluded':'HUD, three door shapes and actor with four-pixel boundary',
                    'mismatches':[{'x':int(x),'y':int(y),'source':source[y,x].tolist(),
                                    'actual':actual[y,x].tolist()}
                                   for x,y in list(zip(xs,ys))[:20]],
                    'referenceComplete':False})
(root/'tests/poki-third-second-door-pixels.json').write_text(json.dumps(results,indent=2))
print(json.dumps(results,indent=2))
