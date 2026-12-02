import json
from pathlib import Path
import numpy as np
from PIL import Image

root = Path(__file__).resolve().parents[1]
source = root.parent / 'only-one-door-reverse/research/poki-live/third-third-door'
initial = np.asarray(Image.open(source / 'poki3-fourth-door-first-native-r16-full-route-0-entry.png').convert('RGB'))
final = np.asarray(Image.open(source / 'poki3-fourth-door-first-native-r16-full-route-65-safe-landing-8.png').convert('RGB'))
color = [169, 103, 68]

def bands(image, x, y, w, h):
    mask = np.all(image[y:y+h, x:x+w] == color, axis=2)
    rows = []
    for dy, row in enumerate(mask):
        edges = np.diff(np.r_[False, row, False].astype(int))
        runs = list(zip(np.where(edges == 1)[0], np.where(edges == -1)[0]))
        for a, b in runs:
            if rows and rows[-1][0] == int(a) and rows[-1][2] == int(b-a) and rows[-1][1]+rows[-1][3] == dy:
                rows[-1][3] += 1
            else:
                rows.append([int(a), dy, int(b-a), 1])
    return rows

platforms = {name: bands(initial, *rect) for name, rect in {
    'room-floor': (0, 288, 960, 252),
    'spawn-ledge': (66, 252, 36, 36),
    'first-stair': (606, 252, 36, 36),
    'second-stair': (642, 216, 36, 72),
    'third-stair': (678, 180, 36, 108),
    'door-pillar': (858, 252, 36, 36)
}.items()}
platforms['moving-bump'] = {'shiftAtX': 462,
    'initial': bands(initial, 426, 252, 36, 36),
    'shifted': bands(final, 462, 252, 36, 36)}
spikes = {name: bands(initial, *rect) for name, rect in {
    'safe-teeth-0': (102, 276, 72, 12),
    'safe-teeth-1': (210, 276, 36, 12),
    'safe-teeth-2': (282, 276, 36, 12),
    'safe-teeth-3': (354, 276, 72, 12),
    'safe-teeth-4': (498, 276, 72, 12),
    'bump-teeth': (426, 240, 36, 12),
    'first-stair-teeth': (606, 240, 36, 12),
    'second-stair-teeth': (642, 204, 36, 12),
    'third-stair-teeth': (678, 168, 36, 12),
    'last-real-teeth': (786, 276, 36, 12)
}.items()}
spikes['bump-teeth'] = {'shiftAtX': 462,
    'initial': bands(initial, 426, 240, 36, 12),
    'shifted': bands(final, 462, 240, 36, 12)}
data = json.dumps({'platforms': platforms, 'spikes': spikes}, separators=(',', ':'))
output = root / 'outputs/js/part-three-fourth-door-pixels.js'
output.write_text("/* Fixed terrain and teeth measured from native source r16 pixels. */\n"
    "(function(root){var pixels=" + data + ";if(typeof module==='object'&&module.exports)"
    "module.exports=pixels;else root.partThreeFourthDoorPixels=pixels;})(typeof globalThis!=='undefined'?globalThis:this);\n")
print({'output': str(output), 'platforms': len(platforms), 'spikes': len(spikes)})
