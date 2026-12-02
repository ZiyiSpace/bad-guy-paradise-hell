import json
from pathlib import Path
import numpy as np
from PIL import Image

root = Path(__file__).resolve().parents[1]
source = root.parent / 'only-one-door-reverse/research/poki-live/third-fourth-door'
initial = np.asarray(Image.open(source / 'poki3-fourth-door-third-r6-rush-exit-0-entry.png').convert('RGB'))
mask = np.all(initial[276:288, 822:858] == [169,103,68], axis=2)
rows = []
for y, row in enumerate(mask):
    edges = np.diff(np.r_[False, row, False].astype(int))
    for a, b in zip(np.where(edges == 1)[0], np.where(edges == -1)[0]):
        rows.append([int(a),y,int(b-a),1])
data = {'platforms': {'ceiling-0': [[0,0,67,36]]},
        'spikes': {'stream-teeth-' + str(i): rows for i in range(3)}}
output = root / 'outputs/js/part-three-fourth-door-third-pixels.js'
output.write_text("/* Fixed ceiling edge and tooth silhouette measured from native source r6. */\n"
    "(function(root){var pixels=" + json.dumps(data, separators=(',', ':')) +
    ";if(typeof module==='object'&&module.exports)module.exports=pixels;"
    "else root.partThreeFourthDoorThirdPixels=pixels;})(typeof globalThis!=='undefined'?globalThis:this);\n")
print({'output': str(output), 'toothBands': len(rows)})
