"""Retain mountain raster and reconstruct the exposed blade outline from pixels."""
import json
from collections import defaultdict
from pathlib import Path
import numpy as np
from PIL import Image

root = Path(__file__).resolve().parents[1]
source = root.parent / 'only-one-door-reverse/research/poki-live/third-seventh-door'
a = np.asarray(Image.open(source / 'poki3-seventh-door-second-source-entry-0-entry.png').convert('RGB'))
mask = np.all(a == [161, 49, 27], axis=2)
bands = [[], []]
for y in range(156, 360):
    xs = np.flatnonzero(mask[y, 384:792]) + 384
    if not len(xs):
        continue
    for side, (left, right) in enumerate([(int(xs.min()), 588), (588, int(xs.max()) + 1)]):
        if right <= left:
            continue
        b = bands[side]
        if b and b[-1][0] == left and b[-1][2] == right-left and b[-1][1] + b[-1][3] == y:
            b[-1][3] += 1
        else:
            b.append([left, y, right-left, 1])
for side in range(2):
    bands[side].append([384 + side*204, 360, 204, 180])

# Preserve the actual curved silhouette rather than filling radial gaps.
# The hidden lower half is reconstructed by a half turn; the rotation center
# and motion remain unconfirmed.
a = np.asarray(Image.open(source / 'poki3-seventh-door-second-native-r2-valley-jump-37-frame-210.png').convert('RGB'))
mask = np.all(a == [161, 49, 27], axis=2)
silhouette=np.zeros((300,300),dtype=bool)
silhouette[:150]=mask[210:360,42:342]
silhouette[150:]=silhouette[:150][::-1,::-1]
edges=defaultdict(list)
for y,x in zip(*np.where(silhouette)):
    x=int(x);y=int(y)
    if y==0 or not silhouette[y-1,x]:edges[(x,y)].append((x+1,y))
    if x==299 or not silhouette[y,x+1]:edges[(x+1,y)].append((x+1,y+1))
    if y==299 or not silhouette[y+1,x]:edges[(x+1,y+1)].append((x,y+1))
    if x==0 or not silhouette[y,x-1]:edges[(x,y+1)].append((x,y))
loops=[]
while edges:
    start=next(iter(edges));current=start;loop=[]
    while True:
        loop.append(current);next_point=edges[current].pop()
        if not edges[current]:del edges[current]
        current=next_point
        if current==start:break
        assert current in edges,'open source silhouette boundary'
    reduced=[]
    for i,p in enumerate(loop):
        a=loop[i-1];b=loop[(i+1)%len(loop)]
        if (p[0]-a[0])*(b[1]-p[1]) != (p[1]-a[1])*(b[0]-p[0]):
            reduced.append([p[0]-150,p[1]-150])
    if len(reduced)>=3:loops.append(reduced)
def area(loop):
    return abs(sum(a[0]*b[1]-a[1]*b[0] for a,b in zip(loop,loop[1:]+loop[:1])))
loops.sort(key=area,reverse=True)
vertices=loops[0]
pixels = {f'mountain-{group}-{side}': bands[side] for group in ['left', 'right'] for side in range(2)}
data = {'ramps': pixels, 'bladeVertices': vertices,'bladeContours':loops}
asset = root / 'outputs/js/part-three-seventh-door-second-pixels.js'
asset.write_text("/* Source mountain raster; reconstructed rotating blade outline. */\n"
    "(function(root){var data=" + json.dumps(data, separators=(',', ':')) +
    ";if(typeof module==='object'&&module.exports)module.exports=data;else root.partThreeSeventhDoorSecondPixels=data;})(typeof globalThis!=='undefined'?globalThis:this);\n")
print(json.dumps({'asset':str(asset),'bands':[len(b) for b in bands],'bladeVertices':len(vertices),
    'bladeContours':len(loops),'exactMotionVerified':False}))
