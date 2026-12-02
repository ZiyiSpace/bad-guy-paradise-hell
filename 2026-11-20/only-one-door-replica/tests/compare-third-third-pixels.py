import json
from pathlib import Path

import numpy as np
from PIL import Image

root = Path(__file__).parents[1]
reference = root.parent / "only-one-door-reverse/research/poki-live/third-third/poki3-third-continuous-r3-0-entry.png"
actual_path = root / "tests/3-1-3-measured-native-start.png"
source = np.asarray(Image.open(reference).convert("RGB"))
actual = np.asarray(Image.open(actual_path).convert("RGB").resize((960, 540)))
terrain = np.zeros((540, 960), dtype=bool)
terrain[252:288] = True
mask = np.ones((540, 960), dtype=bool)
mask[:72] = False
mask[205:258, 812:865] = False
for image in [source, actual]:
    stars = np.all(image == [171, 125, 80], axis=2) & ~terrain
    actors = np.all(image < 30, axis=2)
    for y, x in zip(*np.where(stars | actors)):
        mask[max(0, y-4):min(540, y+5), max(0, x-4):min(960, x+5)] = False
same = np.all(source == actual, axis=2)
ys, xs = np.where(mask & ~same)
result = {
    "source": str(reference), "actual": str(actual_path),
    "compared": int(mask.sum()), "exact": int((mask & same).sum()),
    "agreement": float((mask & same).sum()/mask.sum()),
    "excluded": "HUD, actor, doorway and moving star shapes",
    "mismatches": [{"x": int(x), "y": int(y), "source": source[y,x].tolist(),
                    "actual": actual[y,x].tolist()} for x,y in list(zip(xs,ys))[:20]],
    "referenceComplete": False
}
(root / "tests/poki-third-third-pixels.json").write_text(json.dumps(result, indent=2))
print(json.dumps(result, indent=2))
