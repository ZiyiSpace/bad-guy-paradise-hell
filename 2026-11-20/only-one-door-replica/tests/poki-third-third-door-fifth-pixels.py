import json
from pathlib import Path
import numpy as np
from PIL import Image, ImageFilter

root = Path(__file__).resolve().parents[1]
source = root.parent / 'only-one-door-reverse/research/poki-live/third-third-door'
cases = [
    ('initial', 'poki3-third-door-fifth-native-r3-neutral-0-entry.png', 'start'),
    ('lift-at-top', 'poki3-third-door-fifth-native-r3-neutral-209-frame-336.png', 'room-final'),
]
report = []
for name, original, local in cases:
    a = np.asarray(Image.open(source / original).convert('RGB'))
    b = np.asarray(Image.open(root / f'tests/3-3-5-measured-native-{local}.png').convert('RGB'))
    assert a.shape == b.shape == (540, 960, 3)
    mask = np.ones(a.shape[:2], dtype=bool)
    mask[:75, :150] = False
    mask[:42, 412:550] = False
    mask[18:61, 802:942] = False
    mask[104:149, 458:828] = False
    if name != 'initial':
        mask[284:402, 637:754] = False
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
    Image.fromarray(difference).save(root / f'tests/3-3-5-{name}-pixel-difference.png')
    report.append({'case': name, 'compared': int(mask.sum()),
        'exact': int((mask & equal).sum()), 'different': int((mask & ~equal).sum()),
        'bounds': [int(xs.min()), int(ys.min()), int(xs.max()), int(ys.max())] if len(xs) else None,
        'excluded': 'HUD, moving doorway region, actor plus 12px margin, rotating wheel silhouette',
        'scope': 'fixed walls, boards, button, column barbs and visible lower teeth',
        'referenceComplete': False})
(root / 'tests/poki-third-third-door-fifth-pixels.json').write_text(json.dumps(report, indent=2) + '\n')
print(json.dumps(report, indent=2))
assert all(item['different'] == 0 for item in report)
