from pathlib import Path
import json
import numpy as np
from PIL import Image

root = Path(__file__).resolve().parents[1]
source = root.parent / 'only-one-door-reverse/research/poki-live/third-third-door'
initial = np.asarray(Image.open(source / 'poki3-third-door-third-native-r6-double-drop-0-entry.png').convert('RGB'))
terrain = np.asarray(Image.open(source / 'poki3-third-door-third-native-r6-double-drop-35-frame-120.png').convert('RGB'))
solid = np.array([200, 131, 93])

def bands(image, x, y, w, h):
    mask = np.all(image[y:y+h, x:x+w] == solid, axis=2)
    active, result = {}, []
    for row in range(h + 1):
        runs, start = [], None
        for column in range(w + 1):
            yes = row < h and column < w and mask[row, column]
            if yes and start is None:
                start = column
            if not yes and start is not None:
                runs.append((start, column - start))
                start = None
        for run in list(active):
            if run not in runs:
                top = active.pop(run)
                result.append([run[0], top, run[1], row - top])
        for run in runs:
            if run not in active:
                active[run] = row
    return result

data = {
    'platforms': {
        'ceiling-bump': bands(initial, 144, 36, 24, 14),
        'right-bump': bands(initial, 864, 94, 24, 14),
    },
    'spikes': {
        'first-left-teeth': bands(terrain, 498, 168, 216, 12),
        'first-right-teeth': bands(terrain, 750, 168, 143, 12),
        'second-left-teeth': bands(terrain, 498, 240, 72, 12),
        'second-right-teeth': bands(terrain, 606, 240, 287, 12),
        'third-left-teeth': bands(terrain, 498, 312, 108, 12),
        'third-moving-teeth': bands(terrain, 606, 312, 36, 12),
    },
    'source': 'Visible source canvas only; native r6 entry and frame120.'
}
output = root / 'outputs/js/part-three-third-door-pixels.js'
output.write_text(
    '(function(root){var pixels=' + json.dumps(data, separators=(',', ':')) +
    ';if(typeof module==="object"&&module.exports)module.exports=pixels;'
    'else root.partThreeThirdDoorPixels=pixels;})(typeof globalThis!=="undefined"?globalThis:this);\n'
)
print(json.dumps({'output': str(output), 'bands': {k: len(v) for k, v in data['spikes'].items()}}, indent=2))
