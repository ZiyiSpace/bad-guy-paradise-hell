import json
from pathlib import Path
import numpy as np
from PIL import Image

root = Path(__file__).parents[1]
research = root.parent / 'only-one-door-reverse/research/poki-live'
cases = [
    ('3-1-4', research / 'third-fourth/poki3-fourth-continuous-r13-0-entry.png',
     [[0,0,102,468],[858,0,102,468],[138,144,720,5],[246,144,36,36],
      [642,144,36,36],[174,432,180,36],[426,432,72,36],[570,432,180,36],
      [822,432,138,36]], [810,385,60,55]),
    ('3-1-5', research / 'third-fifth/poki3-fifth-native-r2-0-entry.png',
     [[67,252,35,36]], [846,205,60,60])
]
results = []
for id, reference, platforms, door in cases:
    source = np.asarray(Image.open(reference).convert('RGB'))
    actual_path = root / ('tests/' + id + '-measured-native-start.png')
    actual = np.asarray(Image.open(actual_path).convert('RGB'))
    terrain = np.zeros((540,960), dtype=bool)
    for x,y,w,h in platforms:
        terrain[y:y+h,x:x+w] = True
    mask = np.ones((540,960), dtype=bool)
    mask[:72] = False
    x,y,w,h = door
    mask[y:y+h,x:x+w] = False
    for image in [source,actual]:
        dynamic = (np.all(image == [171,125,80], axis=2) & ~terrain) | np.all(image < 30, axis=2)
        for y,x in zip(*np.where(dynamic)):
            mask[max(0,y-4):min(540,y+5),max(0,x-4):min(960,x+5)] = False
    same = np.all(source == actual, axis=2)
    ys,xs = np.where(mask & ~same)
    result = {'id': id, 'source': str(reference), 'actual': str(actual_path),
              'compared': int(mask.sum()), 'exact': int((mask & same).sum()),
              'agreement': float((mask & same).sum()/mask.sum()),
              'excluded': 'HUD, actor, doorway, star shapes and a four-pixel boundary around them',
              'mismatches': [{'x':int(x),'y':int(y),'source':source[y,x].tolist(),
                             'actual':actual[y,x].tolist()} for x,y in list(zip(xs,ys))[:20]],
              'referenceComplete': False}
    results.append(result)
out = root / 'tests/poki-third-fourth-fifth-pixels.json'
out.write_text(json.dumps(results, indent=2))
print(json.dumps(results, indent=2))
