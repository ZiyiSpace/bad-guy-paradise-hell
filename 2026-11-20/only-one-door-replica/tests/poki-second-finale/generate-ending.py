"""Reconstruct flat shapes from displayed video frames; no source game assets."""
from pathlib import Path
import json,hashlib
import numpy as np
from PIL import Image,ImageDraw
from scipy import ndimage

root=Path(__file__).resolve().parents[2]
capture=Path("/Users/bytedance/.trae-cn/task-checkpoints/only-one-door-calibration-20261128")
def image(path):
    return np.asarray(Image.open(path).convert("RGB").crop((0,5,960,535)).resize((960,540),Image.Resampling.NEAREST)).astype(int)
def bands(mask):
    result=[]
    for y,row in enumerate(mask):
        edge=np.diff(np.pad(row.astype(np.int8),(1,1)))
        runs=[[int(x),int(w)] for x,w in zip(np.flatnonzero(edge==1),np.flatnonzero(edge==-1))]
        if not runs:continue
        if result and result[-1][1]==y and result[-1][2]==runs:result[-1][1]+=1
        else:result.append([y,y+1,runs])
    return result
source=capture/"second-finale-post-door-confirmed/guide-1502.png"
a=image(source)
palette=np.array([[39,184,217],[113,156,35],[20,7,44],[88,244,174],
    [255,255,255],[4,132,87],[138,95,67]])
dist=np.sum((a[:,:,None,:]-palette[None,None,:,:])**2,axis=3)
classes=np.argmin(dist,axis=2)
classes=ndimage.median_filter(classes,size=3)
layers=[]
for i in [1,3,6,5,2]:
    mask=classes==i
    if i in [3,5,6]:mask[:190]=False
    if i==2:mask[:80,:140]=True # Flat wall under the separately reconstructed HUD.
    lab,n=ndimage.label(mask)
    keep=np.flatnonzero(np.bincount(lab.ravel())>=80);keep=keep[keep!=0]
    mask=np.isin(lab,keep)
    layers.append({"color":"#"+"".join(f"{v:02x}" for v in palette[i]),"bands":bands(mask)})
white=classes==4
lab,n=ndimage.label(white)
clouds=[]
for i,b in enumerate(ndimage.find_objects(lab),1):
    if b is None:continue
    y,x=b;w,h=x.stop-x.start,y.stop-y.start
    if w<30 or h<10 or x.start>650 and y.start<70:continue
    mask=lab[b]==i
    velocity=next((v for sy,v in [(37,18),(72,7.2),(109,-7.2),(145,36),(199,10.8)]
        if abs(y.start-sy)<=2),None)
    if velocity is None:continue
    clouds.append({"x":x.start,"y":y.start,"velocityX":velocity,"bands":bands(mask)})
clouds.append({"x":872,"y":36,"velocityX":-7.2,
    "bands":[[0,18,[[0,72]]],[18,36,[[54,126]]]]})

eyes_source=capture/"second-finale-post-door-confirmed/guide-1501.png"
eye=image(eyes_source)
mask=(eye[:,:,0]>90)&(eye[:,:,1]<100)&(eye[:,:,2]>180)
mask[:70,650:]=False;mask[300:]=False
eyes=bands(mask)
# Jagged edge contours taken from a mid-opening frame, normalized around y270.
shutter_source=capture/"second-finale-post-door-dense/guide-1501.1833.png"
shutter=image(shutter_source)
purple=(shutter[:,:,0]<150)&(shutter[:,:,1]<85)&(shutter[:,:,2]>80)
top=[];bottom=[]
for x in range(0,960,3):
    topY=next((y for y in range(269,-1,-1) if purple[y,x]),0)
    bottomY=next((y for y in range(270,540) if purple[y,x]),540)
    top.append([x,topY]);bottom.append([x,bottomY])
# The median motion is separated from the fixed teeth shape.
topMedian=float(np.median([p[1] for p in top]))
bottomMedian=float(np.median([p[1] for p in bottom]))
top=[[x,round(y-topMedian,2)] for x,y in top]
bottom=[[x,round(y-bottomMedian,2)] for x,y in bottom]
data={"sourceTime":1502,"sky":"#27b8d9","eyeBackground":"#330d6e","eyeColor":"#833ef2",
    "layers":layers,"clouds":clouds,"eyes":eyes,"shutter":{"top":top,"bottom":bottom},
    "motion":{"initialSpeed":225.73866232407713,"distanceSlope":.3043966649452165,"originX":50},
    "opening":{"initialSpeed":520.3158904143801,"growth":9.375947783195084},
    "timeline":{"closeDuration":.25,"fadeStart":1.75,"fadeEnd":2.15,"blackEnd":2.7333,
        "openStart":2.8396802683025535,"openEnd":3.1,"finish":10.0833}}
output=root/"outputs/js/part-two-finale-ending-pixels.js"
output.write_text("/* Flat reference shapes measured from presented video pixels. */\n"
    "(function(root,factory){if(typeof module==='object'&&module.exports)module.exports=factory();"
    "else root.OODSecondFinaleEndingPixels=factory();})(typeof globalThis!=='undefined'?globalThis:this,"
    "function(){return "+json.dumps(data,separators=(",",":"))+";});\n")
manifest={"method":"Palette grouping, connected components and jagged edge contours from displayed video; "
    "runtime motion is a spatial slowdown hypothesis fitted against independent times, not original input equivalence.",
    "sources":[{"path":str(p),"sha256":hashlib.sha256(p.read_bytes()).hexdigest()}
        for p in [source,eyes_source,shutter_source]],"output":str(output)}
(root/"tests/poki-second-finale/ending-source.json").write_text(json.dumps(manifest,indent=2))
print(output,{"layers":len(layers),"clouds":len(clouds),"eyesBands":len(eyes)})
