from pathlib import Path
from PIL import Image
import numpy as np
import json
from scipy import ndimage
root=Path(__file__).parent
guide=root.parent.parent/'only-one-door-reverse/research/poki-live/third-sixteenth'
levels=json.loads((root/'poki-third-sixteenth-static-platforms.json').read_text())
evidence=[]
for stage,time in [(1,1404),(2,1430),(3,1464)]:
    a=np.asarray(Image.open(guide/f'detail-{time}.png').convert('RGB').resize((960,540),Image.Resampling.NEAREST))
    source=ndimage.median_filter(np.max(np.abs(a.astype(int)-[43,5,2]),axis=2)<12,size=3)
    local=np.zeros((540,960),bool)
    for p in levels[stage-1]['platforms']:
        if p.get('alive') is False:continue
        x,y,w,h=[int(p[k]) for k in ['x','y','w','h']]
        if p.get('kind')=='hatch':
            for tile in range(0,w,36):
                for dash in range(3):
                    lo=x+tile+3+dash*11
                    local[max(0,y):min(540,y+4),max(0,lo):min(960,lo+8)]=True
        else:local[max(0,y):min(540,y+h),max(0,x):min(960,x+w)]=True
    valid=np.ones_like(local)
    valid[:76,:138]=False;valid[:50]=False;valid[445:]=False
    union=((source|local)&valid).sum()
    difference=(source^local)&valid
    row=dict(stage=stage,sourceTime=time,solidIoU=float(((source&local)&valid).sum()/union),
        differentPixels=int(difference.sum()),scope='Initial static solids only; actor, door, UI and timing excluded.')
    evidence.append(row);print(row)
    overlay=np.full((540,960,3),[103,89,90],dtype=np.uint8)
    overlay[source&local]=[43,5,2]
    overlay[difference&source]=[240,80,60];overlay[difference&local]=[50,180,250]
    Image.fromarray(overlay).save(root/f'poki-third-sixteenth-{stage}-static-difference.png')
(root/'poki-third-sixteenth-static-pixels.json').write_text(json.dumps(evidence,indent=2))
