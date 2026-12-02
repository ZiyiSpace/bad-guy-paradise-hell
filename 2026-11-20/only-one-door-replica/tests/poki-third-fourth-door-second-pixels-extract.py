import json
from pathlib import Path

import numpy as np
from PIL import Image

root = Path(__file__).resolve().parents[1]
source = root.parent / 'only-one-door-reverse/research/poki-live/third-fourth-door'
initial = np.asarray(Image.open(source / 'poki3-fourth-door-second-native-r25-block-push-jump-0-entry.png').convert('RGB'))
final = np.asarray(Image.open(source / 'poki3-fourth-door-second-native-r25-block-push-jump-67-frame-486.png').convert('RGB'))
color = [169, 103, 68]


def bands(image, x, y, w, h):
    mask = np.all(image[y:y + h, x:x + w] == color, axis=2)
    result = []
    for dy, row in enumerate(mask):
        edges = np.diff(np.r_[False, row, False].astype(int))
        for a, b in zip(np.where(edges == 1)[0], np.where(edges == -1)[0]):
            if result and result[-1][0] == int(a) and result[-1][2] == int(b - a) and result[-1][1] + result[-1][3] == dy:
                result[-1][3] += 1
            else:
                result.append([int(a), dy, int(b - a), 1])
    return result


platforms = {name: bands(initial, *rect) for name, rect in {
    'bottom-right-stub': (714, 396, 36, 36),
    'fourth-left-stub': (210, 324, 36, 36),
    'third-right-stub': (714, 252, 36, 36),
    'second-left-stub': (210, 180, 36, 36)
}.items()}
platforms['moving-upper-block'] = [[0, 0, 36, 36]]
spikes = {name: bands(final, *rect) for name, rect in {
    'bottom-floor-teeth': (210, 420, 504, 12),
    'bottom-stub-teeth': (714, 384, 36, 12),
    'fourth-floor-teeth': (246, 348, 432, 12),
    'fourth-stub-teeth': (210, 312, 36, 12),
    'third-floor-teeth': (282, 276, 432, 12),
    'third-stub-teeth': (714, 240, 36, 12),
    'second-floor-teeth': (246, 204, 432, 12)
}.items()}
spikes['second-stub-teeth'] = spikes['fourth-stub-teeth']
sensors = {'wave-button': {'raised': bands(initial, 288, 346, 24, 14), 'pressed': []}}
data = json.dumps({'platforms': platforms, 'spikes': spikes, 'sensors': sensors}, separators=(',', ':'))
output = root / 'outputs/js/part-three-fourth-door-second-pixels.js'
output.write_text("/* Source r25 fixed stubs, button and late floor teeth; last stub motif remains reconstructed. */\n"
                  "(function(root){var pixels=" + data + ";if(typeof module==='object'&&module.exports)"
                  "module.exports=pixels;else root.partThreeFourthDoorSecondPixels=pixels;})(typeof globalThis!=='undefined'?globalThis:this);\n")
print({'output': str(output), 'platforms': len(platforms), 'spikes': len(spikes)})
