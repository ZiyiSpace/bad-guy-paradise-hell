from pathlib import Path
import json
import numpy as np
from PIL import Image

root = Path(__file__).resolve().parents[1]
source = root.parent / 'only-one-door-reverse/research/poki-live/third-finale/source-entry.png'
rgb = np.asarray(Image.open(source).convert('RGB'))
solid = np.all(rgb == [152, 12, 11], axis=2)
yy, xx = np.indices(solid.shape)
ramp = solid & (xx >= 390) & (xx < 714) & (yy >= 72)
ramp &= (xx < 606) | (yy < 822 - xx)
star = solid[173:209, 670:708]

def bands(mask, offset_x=0, offset_y=0):
    result = []
    for y, row in enumerate(mask):
        edges = np.flatnonzero(np.diff(np.r_[False, row, False].astype(np.int8)))
        for left, right in zip(edges[::2], edges[1::2]):
            result.append([int(left + offset_x), int(y + offset_y),
                           int(right - left), 1])
    return result

star_bands = bands(star, -19, -18)
contours = [[[x, y], [x + w, y], [x + w, y + h], [x, y + h]]
            for x, y, w, h in star_bands]
pixels = {'ramp': bands(ramp), 'starContours': contours}
out = root / 'outputs/js/part-three-finale-pixels.js'
out.write_text(
    '/* Visible source ramp and star raster, source-entry.png. */\n'
    '(function(root){var pixels=' + json.dumps(pixels, separators=(',', ':')) +
    ";if(typeof module==='object'&&module.exports)module.exports=pixels;"
    "else root.partThreeFinalePixels=pixels;})(typeof globalThis!=='undefined'?globalThis:this);\n"
)
print(json.dumps({'path': str(out), 'ramp_pixels': int(ramp.sum()),
                  'star_pixels': int(star.sum())}))
