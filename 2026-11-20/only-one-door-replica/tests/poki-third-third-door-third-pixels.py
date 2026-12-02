from pathlib import Path
import json
import numpy as np
from PIL import Image, ImageFilter

root = Path(__file__).resolve().parents[1]
source = root.parent / 'only-one-door-reverse/research/poki-live/third-third-door'
cases = [
    ('initial', source / 'poki3-third-door-third-native-r6-double-drop-0-entry.png',
     root / 'tests/3-3-3-measured-native-start.png'),
    ('first-field', source / 'poki3-third-door-third-native-r6-double-drop-35-frame-120.png',
     root / 'tests/3-3-3-measured-native-room-final.png'),
]
report = []
for name, source_path, local_path in cases:
    a = np.asarray(Image.open(source_path).convert('RGB'))
    b = np.asarray(Image.open(local_path).convert('RGB'))
    assert a.shape == b.shape == (540, 960, 3)
    mask = np.ones((540, 960), dtype=bool)
    mask[:75, :144] = False
    mask[:42, 412:550] = False
    mask[18:61, 802:942] = False
    mask[428:472, 818:862] = False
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
    Image.fromarray(difference).save(root / f'tests/3-3-3-{name}-pixel-difference.png')
    report.append({'case': name, 'source': str(source_path), 'local': str(local_path),
        'compared': int(mask.sum()), 'exact': int((mask & equal).sum()),
        'different': int((mask & ~equal).sum()),
        'difference_bounds': [int(xs.min()), int(ys.min()), int(xs.max()), int(ys.max())]
        if len(xs) else None,
        'excluded': 'HUD, doorway, visible actor plus12px margin',
        'referenceComplete': False})
(root / 'tests/poki-third-third-door-third-pixels.json').write_text(
    json.dumps(report, indent=2) + '\n')
print(json.dumps(report, indent=2))
assert all(item['different'] == 0 for item in report)
