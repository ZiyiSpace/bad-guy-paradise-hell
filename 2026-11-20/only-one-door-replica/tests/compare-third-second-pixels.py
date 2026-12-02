import json
from pathlib import Path

import numpy as np
from PIL import Image

root = Path(__file__).parents[1]
reference = root.parent / "only-one-door-reverse/research/poki-live/third-second/poki3-second-continuous-r19-0-entry.png"
source = np.asarray(Image.open(reference).convert("RGB"))
actual_name = "3-1-2-measured-pixel-round2.png"
actual = np.asarray(Image.open(root / "tests" / actual_name).convert("RGB").resize((960, 540)))
terrain = np.zeros((540, 960), dtype=bool)
for x, y, w, h in [(66, 0, 36, 432), (858, 0, 36, 432), (138, 108, 720, 36),
                   (174, 144, 36, 144), (102, 324, 756, 108),
                   (102, 180, 36, 4), (138, 216, 36, 4),
                   (102, 252, 36, 4), (138, 288, 36, 4)]:
    terrain[y:y+h, x:x+w] = True
mask = np.ones((540, 960), dtype=bool)
mask[:72] = False
mask[72:112, 820:854] = False
mask[280:332, 776:832] = False
colors = [[171, 125, 80], [194, 138, 79]]
for image in [source, actual]:
    movable = np.any([np.all(image == color, axis=2) for color in colors], axis=0) & ~terrain
    for y, x in zip(*np.where(movable)):
        mask[max(0, y-3):min(540, y+4), max(0, x-3):min(960, x+4)] = False
same = np.all(source == actual, axis=2)
ys, xs = np.where(mask & ~same)
result = {"source": str(reference), "actual": actual_name,
          "compared": int(mask.sum()), "exact": int((mask & same).sum()),
          "agreement": float((mask & same).sum()/mask.sum()),
          "excluded": "HUD, actor, door and moving stars",
          "mismatches": [{"x": int(x), "y": int(y), "source": source[y,x].tolist(),
                          "actual": actual[y,x].tolist()} for x,y in list(zip(xs,ys))[:20]],
          "referenceComplete": False}
path = root / "tests/poki-third-second-pixels.json"
path.write_text(json.dumps(result, indent=2))
print(json.dumps(result, indent=2))
