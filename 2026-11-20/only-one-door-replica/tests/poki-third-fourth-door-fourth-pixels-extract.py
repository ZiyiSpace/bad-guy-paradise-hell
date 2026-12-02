import json
from pathlib import Path
import numpy as np
from PIL import Image

root = Path(__file__).resolve().parents[1]
source = root.parent / 'only-one-door-reverse/research/poki-live/third-fourth-door'
a = np.asarray(Image.open(source / 'poki3-fourth-door-fourth-r3-full-0-entry.png').convert('RGB'))
b = np.asarray(Image.open(source / 'poki3-fourth-door-fourth-r3-full-76-terrain-changed.png').convert('RGB'))
spikes = {}
for i,x in enumerate([246,390,534,678]):
    mask = np.all(a[204:216,x:x+36] == [169,103,68],axis=2)
    rows = []
    for y,row in enumerate(mask):
        edges = np.diff(np.r_[False,row,False].astype(int))
        for left,right in zip(np.where(edges == 1)[0],np.where(edges == -1)[0]):
            rows.append([int(left),y,int(right-left),1])
    spikes['floor-teeth-' + str(i)] = rows
mask = np.all(b[204:216,560:596] == [169,103,68],axis=2)
lower = []
for y,row in enumerate(mask):
    edges = np.diff(np.r_[False,row,False].astype(int))
    for left,right in zip(np.where(edges == 1)[0],np.where(edges == -1)[0]):
        lower.append([int(left),y,int(right-left),1])
spikes['floor-teeth-3'] = {'shiftAtX':650,'shifted':spikes['floor-teeth-3'],'initial':lower}
output = root / 'outputs/js/part-three-fourth-door-fourth-pixels.js'
output.write_text("/* Four fixed tooth fields measured from native source fourth-stage r3. */\n"
    "(function(root){var pixels=" + json.dumps({'spikes':spikes},separators=(',',':')) +
    ";if(typeof module==='object'&&module.exports)module.exports=pixels;"
    "else root.partThreeFourthDoorFourthPixels=pixels;})(typeof globalThis!=='undefined'?globalThis:this);\n")
print({'output':str(output),'fields':len(spikes)})
