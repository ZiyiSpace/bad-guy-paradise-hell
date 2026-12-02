"""Read frozen visible PNGs only; produce small reusable drawing masks."""
import json
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
RAW = ROOT.parent / "only-one-door-reverse/research/poki-live/part-two-seventh-door-raw"
RGB = (17, 87, 144)

def rectangles(image, bounds):
    x, y, w, h = bounds
    out = []
    for yy in range(y, y + h, 3):
        start = None
        for xx in range(x, x + w + 1):
            yes = xx < x + w and image.getpixel((xx, yy)) == RGB
            if yes and start is None:
                start = xx
            if not yes and start is not None:
                out.append([start - x, yy - y, xx - start, 3])
                start = None
    return out

def colored_rectangles(image, bounds):
    x,y,w,h = bounds
    out = []
    for yy in range(y,y+h,3):
        for xx in range(x,x+w,3):
            color = image.getpixel((xx,yy))
            if color != (219,195,108):
                out.append([xx-x,yy-y,3,3,"#%02x%02x%02x" % color])
    return out

data = {}
for stage, filename, crops in [
    (1, "poki2-seventh1-full-route2-0-initial.png",
     {"upper-gun": [858,216,36,36], "refuge": [174,216,72,6]}),
    (2, "poki2-seventh2-final-retreat-0-initial.png", {"lower-gun": [30,288,36,36]}),
    (3, "poki2-seventh3-door-return-0-initial.png",
     {"gun-1": [894,36,36,36], "gun-2": [30,108,36,36],
      "gun-3": [894,180,36,36], "gun-4": [30,252,36,36]}),
    (4, "poki2-seventh4-stair-route2-0-initial.png",
     {**{"dash-" + str(y): [174,y,684,6] for y in [72,108,144,180,216,252]},
      "button": [252,381,24,15]}),
    (5, "poki2-seventh5-three-button-door-0-initial.png", {"upper-gun": [30,108,36,36]})
]:
    image = Image.open(RAW / filename).convert("RGB")
    data[str(stage)] = {name: {"bounds": box, "pixels": rectangles(image, box)}
                        for name, box in crops.items()}
for stage, filename, pads in [
    (4, "poki2-seventh4-stair-route2-0-initial.png", [[786,390,6],[858,282,6],[678,318,6]]),
    (5, "poki2-seventh5-three-button-door-0-initial.png",
     [[66,426,6],[246,426,6],[462,426,6],[678,426,6],[858,426,6],
      [174,354,12],[750,354,12],[354,318,12],[570,318,12],
      [66,246,12],[246,246,12],[678,246,12],[858,246,12],[390,174,12],[534,174,12]])
]:
    image = Image.open(RAW / filename).convert("RGB")
    data[str(stage)]["launch-pads"] = [colored_rectangles(image,[x,y,36,h]) for x,y,h in pads]
destination = ROOT / "outputs/js/part-two-projectile-pixels.js"
destination.write_text("(function(root){var data=" + json.dumps(data, separators=(",",":")) +
                       ";if(typeof module==='object'&&module.exports)module.exports=data;"
                       "else root.partTwoProjectilePixels=data;})(globalThis);\n")
print(destination)
