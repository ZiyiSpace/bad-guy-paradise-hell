import json
from pathlib import Path
import numpy as np
from PIL import Image

root = Path(__file__).resolve().parents[1]
source = root.parent / 'only-one-door-reverse/research/poki-live/third-fourth-door'
record = json.loads((source / 'poki3-fourth-door-fifth-native-r4-full-route.json').read_text())
solid = np.array([169, 103, 68])
samples = []
for image in record['images']:
    pixels = np.asarray(Image.open(source / image['file']).convert('RGB'))
    matches = np.all(pixels == solid, axis=2)
    rows = np.where(matches[50:, 500])[0]
    floor = int(rows[0] + 50) if len(rows) else None
    samples.append({'frame': image['frame'], 'name': image['state'], 'floor': floor,
        'file': image['file']})
print(json.dumps(samples, indent=2))

def bands(file, x, y, w, h):
    pixels = np.asarray(Image.open(source / file).convert('RGB'))
    mask = np.all(pixels[y:y+h, x:x+w] == solid, axis=2)
    result = []
    for row_y, row in enumerate(mask):
        edges = np.diff(np.r_[False, row, False].astype(int))
        for left, right in zip(np.where(edges == 1)[0], np.where(edges == -1)[0]):
            result.append([int(left), row_y, int(right-left), 1])
    return result

initial = record['images'][0]['file']
bottom = next(s['file'] for s in samples if s['name'] == 'landing-2')
raised = next(s['file'] for s in samples if s['floor'] == 72)
spikes = {'entrance-teeth': bands(initial, 246, 96, 36, 12)}
for i, (x, w) in enumerate([(282,108),(462,36),(534,36),(606,36),(678,36),(750,36)]):
    spikes['bottom-teeth-' + str(i)] = bands(bottom, x, 420, w, 12)
raised = next(s['file'] for s in samples if s['frame'] >= 240 and s['floor'] == 72)
spikes['ceiling-teeth'] = bands(raised, 642, 36, 288, 12)
output = root / 'outputs/js/part-three-fourth-door-fifth-pixels.js'
output.write_text("/* Native source fifth-room fixed spike silhouettes. */\n"
    "(function(root){var pixels=" + json.dumps({'spikes':spikes},separators=(',',':')) +
    ";if(typeof module==='object'&&module.exports)module.exports=pixels;"
    "else root.partThreeFourthDoorFifthPixels=pixels;})(typeof globalThis!=='undefined'?globalThis:this);\n")
(root / 'tests/poki-third-fourth-door-fifth-source-motion.json').write_text(json.dumps(samples,indent=2)+'\n')
print({'output': str(output), 'raised': raised})
