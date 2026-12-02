from pathlib import Path
import json
import numpy as np
from PIL import Image
root=Path(__file__).resolve().parents[1]
source=root.parent/'only-one-door-reverse/research/poki-live/third-seventh-door'
def solid(name):
    return np.all(np.asarray(Image.open(source/name).convert('RGB'))==[161,49,27],axis=2)
def rgb(name):
    return np.asarray(Image.open(source/name).convert('RGB'))
initial_rgb=rgb('poki3-seventh-door-fourth-source-entry-0-entry.png')
grown_rgb=rgb('poki3-seventh-door-fourth-native-r5-final-slope-0-entry.png')
initial=solid('poki3-seventh-door-fourth-source-entry-0-entry.png')
grown=solid('poki3-seventh-door-fourth-native-r5-final-slope-0-entry.png')
first=solid('poki3-seventh-door-fourth-native-r2-first-jump-2-phase-end-1.png')
second=solid('poki3-seventh-door-fourth-native-r3-second-jump-4-target-2.png')
yy,xx=np.indices(initial.shape)
def bands(mask,dx=0,dy=0):
    out=[]
    for y,row in enumerate(mask):
        edges=np.flatnonzero(np.diff(np.r_[False,row,False].astype(np.int8)))
        for a,b in zip(edges[::2],edges[1::2]):
            out.append([int(a)+dx,y+dy,int(b-a),1])
    return out
def colored(image,mask,dy=0):
    eligible=mask & np.any(image!=[199,206,110],axis=2)
    eligible &= (image[:,:,0]>=161)&(image[:,:,0]<=199)&(image[:,:,1]>=49)&(image[:,:,1]<=206)&(image[:,:,2]>=27)&(image[:,:,2]<=110)
    out=[]
    for y,row in enumerate(eligible):
        x=0
        while x<960:
            if not row[x]:x+=1;continue
            a=x;color=image[y,x].tolist();x+=1
            while x<960 and row[x] and image[y,x].tolist()==color:x+=1
            band=[a,y+dy,x-a,1]
            if color!=[161,49,27]:band.append('#'+''.join(f'{v:02x}' for v in color))
            out.append(band)
    return out
ramps={}
for side,a,b in [(0,239,301),(1,301,363)]:
    visible=(xx>=(a-1 if side==0 else a))&(xx<(b if side==0 else b+1))&(yy>=189)&(yy<252)
    whole=(xx>=(41 if side==0 else 301))&(xx<(301 if side==0 else 561))&(yy>=54)&(yy<252)
    whole &= yy >= (294-xx-2 if side==0 else xx-307-2)
    ramps[f'hill-0-{side}']=colored(initial_rgb,visible,dy=-198)+colored(grown_rgb,whole)
for hill,base in [(1,421),(2,601),(3,781)]:
    for side in [0,1]:
        a,b=base+side*60,base+(side+1)*60
        region=(xx>=(a-1 if side==0 else a))&(xx<(b if side==0 else b+1))&(yy>=189)&(yy<252)
        ramps[f'hill-{hill}-{side}']=colored(initial_rgb,region)
spikes={
    'first-teeth':bands(first&(xx>=787)&(xx<819)&(yy>=240)&(yy<252),dx=-787,dy=-240),
    'second-teeth':bands(second&(xx>=610)&(xx<682)&(yy>=240)&(yy<252),dx=-610,dy=-240)
}
asset=root/'outputs/js/part-three-seventh-door-fourth-pixels.js'
asset.write_text("/* Retained visible source hill and teeth rasters. */\n(function(root){var pixels="+
    json.dumps({'ramps':ramps,'spikes':spikes},separators=(',',':'))+
    ";if(typeof module==='object'&&module.exports)module.exports=pixels;else root.partThreeSeventhDoorFourthPixels=pixels;})(typeof globalThis!=='undefined'?globalThis:this);\n")
print(asset)
