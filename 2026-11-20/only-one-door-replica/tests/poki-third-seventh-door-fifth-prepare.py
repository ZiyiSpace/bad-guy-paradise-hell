from pathlib import Path
import json
import numpy as np
from PIL import Image

root = Path(__file__).resolve().parents[1]
source = root.parent / "only-one-door-reverse/research/poki-live/third-seventh-door"
rgb = np.asarray(Image.open(source / "poki3-seventh-door-fifth-source-entry-0-entry.png").convert("RGB"))
background = np.array([199,206,110])
solid = np.array([161,49,27])

def color_bands(image, mask):
    out = []
    for y, row in enumerate(mask):
        x = 0
        while x < 960:
            if not row[x]:
                x += 1
                continue
            a, color = x, image[y,x].tolist()
            x += 1
            while x < 960 and row[x] and image[y,x].tolist() == color:
                x += 1
            band = [a,y,x-a,1]
            if color != solid.tolist():
                band.append("#" + "".join(f"{v:02x}" for v in color))
            out.append(band)
    return out

points = [(0,360),(60,360),(120,300),(210,390),(300,300),(390,390),
          (480,300),(570,390),(660,300),(750,390),(840,300),(900,360),(960,360)]
floor = np.interp(np.arange(960),*[np.array(points)[:,i] for i in [0,1]])
yy,xx = np.indices((540,960))
eligible = np.all(rgb >= solid,axis=2) & np.all(rgb <= background,axis=2)
eligible &= np.any(rgb != background,axis=2)
lower = eligible & (yy >= floor[xx]-3) & (yy < 390)

# Central roof boundary comes from the visible canvas. Extend its hidden end
# slopes from the same three-pixel raster pattern under the stationary caps.
roof_image = np.tile(solid.astype(np.uint8),(540,960,1))
roof_mask = np.zeros((540,960),bool)
for x in range(960):
    sx = x if 150 <= x < 810 else 150+x%3 if x < 150 else 807+x%3
    dy = x-sx if x < 150 else sx-x if x >= 810 else 0
    col = eligible[:,sx] & (np.arange(540) < 295)
    for y in np.flatnonzero(col):
        if 0 <= y+dy < 540:
            roof_mask[y+dy,x] = True
            roof_image[y+dy,x] = rgb[y,sx]
    roof_mask[:max(0,180+dy),x] = True

ramps = {f"zigzag-{i}": [] for i in range(len(points)-3)}
ramps["zigzag-0"] = color_bands(rgb, lower)
roof = color_bands(roof_image, roof_mask)
collision = [b[:4] for b in roof if len(b) == 4]
data = {"ramps":ramps,"spikes":{"closing-roof":roof},"collision":collision}
path = root / "outputs/js/part-three-seventh-door-fifth-pixels.js"
path.write_text("/* Visible fifth stage floor and ceiling rasters; hidden roof ends extrapolated. */\n"
    "(function(root){var pixels="+json.dumps(data,separators=(",",":"))+
    ";if(typeof module==='object'&&module.exports)module.exports=pixels;"
    "else root.partThreeSeventhDoorFifthPixels=pixels;})(typeof globalThis!=='undefined'?globalThis:this);\n")
print(path)
