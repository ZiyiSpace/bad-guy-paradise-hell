import json
from pathlib import Path
import numpy as np
from PIL import Image, ImageFilter

root = Path(__file__).resolve().parents[1]
source = root.parent / 'only-one-door-reverse/research/poki-live/third-second-door'
cases = [
    ('initial', source / 'poki3-second-door-fourth-native-r13-column-jump-0-entry.png',
     root / 'tests/3-2-4-measured-native-start.png'),
    ('opened', source / 'poki3-second-door-fourth-native-r13-column-jump-78-result-start.png',
     root / 'tests/3-2-4-measured-native-room-final.png'),
]
report = []
for name, a_path, b_path in cases:
    a = np.asarray(Image.open(a_path).convert('RGB'))
    b = np.asarray(Image.open(b_path).convert('RGB'))
    assert a.shape == b.shape == (540, 960, 3)
    mask = np.ones(a.shape[:2], dtype=bool)
    mask[:75, :150] = False
    mask[:42, 412:550] = False
    mask[18:61, 802:942] = False
    mask[320:365, 890:935] = False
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
    Image.fromarray(difference).save(root / f'tests/3-2-4-{name}-pixel-difference.png')
    report.append({
        'case': name, 'source': str(a_path), 'local': str(b_path),
        'compared': int(mask.sum()), 'exact': int((mask & equal).sum()),
        'different': int((mask & ~equal).sum()),
        'difference_bounds': [int(xs.min()), int(ys.min()), int(xs.max()), int(ys.max())]
        if len(xs) else None,
        'excluded': 'HUD, doorway shape, visible actor plus 12px margin',
        'referenceComplete': False,
    })
(root / 'tests/poki-third-second-door-fourth-pixels.json').write_text(
    json.dumps(report, indent=2) + '\n')
print(json.dumps(report, indent=2))
assert all(item['different'] == 0 for item in report)
