import json
from pathlib import Path
import numpy as np
from PIL import Image, ImageFilter

root = Path(__file__).resolve().parents[1]
source = root.parent / 'only-one-door-reverse/research/poki-live/third-third-door'
cases = [
    ('initial', 'poki3-fourth-door-first-native-r16-full-route-0-entry.png', 'start'),
    ('bump-shifted', 'poki3-fourth-door-first-native-r16-full-route-65-safe-landing-8.png', 'room-final')
]
report = []
for name, original, local in cases:
    a = np.asarray(Image.open(source / original).convert('RGB'))
    b = np.asarray(Image.open(root / f'tests/3-4-1-measured-native-{local}.png').convert('RGB'))
    assert a.shape == b.shape == (540, 960, 3)
    mask = np.ones(a.shape[:2], dtype=bool)
    mask[:75, :150] = False
    mask[:42, 412:550] = False
    mask[18:61, 802:942] = False
    mask[212:255, 854:898] = False
    for image in [a, b]:
        actor = np.all(image < 25, axis=2)
        actor[:75] = False
        spread = np.asarray(Image.fromarray((actor * 255).astype('uint8')).filter(
            ImageFilter.MaxFilter(25))) > 0
        mask[spread] = False
    equal = np.all(a == b, axis=2)
    ys, xs = np.where(mask & ~equal)
    difference = np.zeros_like(a)
    difference[mask & ~equal] = [255, 0, 120]
    Image.fromarray(difference).save(root / f'tests/3-4-1-{name}-pixel-difference.png')
    report.append({'case': name, 'compared': int(mask.sum()),
        'exact': int((mask & equal).sum()), 'different': int((mask & ~equal).sum()),
        'bounds': [int(xs.min()), int(ys.min()), int(xs.max()), int(ys.max())] if len(xs) else None,
        'excluded': 'HUD, doorway sprite, actor plus 12px margin',
        'scope': 'fixed floor, all steps, bump before/after movement, safe and lethal visible teeth',
        'referenceComplete': False})
(root / 'tests/poki-third-fourth-door-first-pixels.json').write_text(json.dumps(report, indent=2) + '\n')
print(json.dumps(report, indent=2))
assert all(item['different'] == 0 for item in report)
