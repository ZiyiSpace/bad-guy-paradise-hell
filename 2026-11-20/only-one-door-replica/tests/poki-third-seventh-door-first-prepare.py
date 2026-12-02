"""Retain the measured stair raster of the original long slope."""
import json
from pathlib import Path
import numpy as np
from PIL import Image
root=Path(__file__).resolve().parents[1]
path=root.parent/'only-one-door-reverse/research/poki-live/third-seventh-door/poki3-seventh-door-first-source-entry-0-entry.png'
a=np.asarray(Image.open(path).convert('RGB'))
mask=np.all(a==[161,49,27],axis=2)
bands=[]
for y in range(144,360):
    xs=np.flatnonzero(mask[y,120:822])+120
    if not len(xs):continue
    x=int(xs.min());width=822-x
    if bands and bands[-1][0]==x and bands[-1][1]+bands[-1][3]==y:bands[-1][3]+=1
    else:bands.append([x,y,width,1])
bands.append([120,360,702,180])
asset=root/'outputs/js/part-three-seventh-door-first-pixels.js'
asset.write_text("/* Retained visible source slope raster. */\n(function(root){var pixels="+
    json.dumps({'long-slope':bands},separators=(',',':'))+
    ";if(typeof module==='object'&&module.exports)module.exports=pixels;else root.partThreeSeventhDoorFirstPixels=pixels;})(typeof globalThis!=='undefined'?globalThis:this);\n")
print({'asset':str(asset),'bands':len(bands)})
