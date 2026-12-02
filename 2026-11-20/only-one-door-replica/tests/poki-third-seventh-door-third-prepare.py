from pathlib import Path
import json
import numpy as np
from PIL import Image

root = Path(__file__).resolve().parents[1]
source = root.parent / 'only-one-door-reverse/research/poki-live/third-seventh-door'
rgb = np.asarray(Image.open(source / 'poki3-seventh-door-third-source-entry-0-entry.png').convert('RGB'))
solid = np.all(rgb == [161, 49, 27], axis=2)
closed = np.all(np.asarray(Image.open(source / 'poki3-seventh-door-third-native-r10-bait-retreat-5-phase-2-603.png').convert('RGB')) == [161, 49, 27], axis=2)

def bands(mask):
    out = []
    for y, row in enumerate(mask):
        edges = np.flatnonzero(np.diff(np.r_[False, row, False].astype(np.int8)))
        for left, right in zip(edges[::2], edges[1::2]):
            out.append([int(left), y, int(right-left), 1])
    return out

yy, xx = np.indices(solid.shape)
left_limit = np.where(xx <= 138, 216 + xx, 488 - xx)
right_limit = np.where(xx <= 822, xx - 476, 1174 - xx)
left = solid & (xx < 414) & (yy < left_limit + 16)
right = solid & (xx >= 549) & (yy < right_limit + 16)
left |= (xx >= 414) & (xx < 488) & (yy < 488-xx)
right |= (xx >= 476) & (xx < 549) & (yy < xx-476)
for x in range(414, 451):
    left[:72, x] = closed[72:144, x]
for x in range(513, 549):
    right[:72, x] = closed[72:144, x]
left[72:90, 414:488] = solid[72:90, 414:488]
right[72:90, 476:549] = solid[72:90, 476:549]
left[:64, :130] = True
left[:32, 130:414] = True
right[:32, 549:] = True
up = solid & (xx >= 138) & (xx < 426) & (yy >= 570-xx-2) & (yy < 432)
down = solid & (xx >= 534) & (xx < 822) & (yy >= xx-390-2) & (yy < 432)
pixels = {'spikes': {'left-ceiling': bands(left), 'right-ceiling': bands(right)},
          'ramps': {'up-slope': bands(up), 'down-slope': bands(down)}}
asset = root / 'outputs/js/part-three-seventh-door-third-pixels.js'
asset.write_text("/* Retained visible source ceiling and slope raster. */\n(function(root){var pixels=" +
                 json.dumps(pixels, separators=(',', ':')) +
                 ";if(typeof module==='object'&&module.exports)module.exports=pixels;else root.partThreeSeventhDoorThirdPixels=pixels;})(typeof globalThis!=='undefined'?globalThis:this);\n")
print(asset)
