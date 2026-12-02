import json
import sys
from pathlib import Path
import numpy as np
from PIL import Image, ImageFilter
root=Path(__file__).resolve().parents[1]
source=root.parent/'only-one-door-reverse/research/poki-live/third-sixth-door'
target=root/'tests/poki-third-sixth-door-fifth-pixel-cases.json'
route=json.loads((source/'poki3-sixth-door-fifth-native-r7-full-top.json').read_text())
def image(state):
    entry=next(i for i in route['images'] if i['state']==state)
    return entry,np.asarray(Image.open(source/entry['file']).convert('RGB'))
def bands(a,x,y,w,h):
    solid=np.all(a[y:y+h,x:x+w]==[153,70,38],axis=2)
    out=[]
    for row in range(h):
        xs=np.flatnonzero(solid[row])
        for part in np.split(xs,np.flatnonzero(np.diff(xs)>1)+1):
            if len(part): out.append([int(part[0]),row,int(len(part)),1])
    merged=[]
    for x0,y0,w0,h0 in out:
        previous=next((b for b in reversed(merged) if b[0]==x0 and b[2]==w0 and b[1]+b[3]==y0),None)
        if previous: previous[3]+=h0
        else: merged.append([x0,y0,w0,h0])
    return merged
if '--prepare' in sys.argv:
    _,entry=image('entry');_,lift=image('right-lift');_,mid=image('jump-land-1')
    _,left=image('left-button-pressed');_,leftRaised=image('left-approach')
    pixels=dict(spikes={
        'bottom-teeth':bands(entry,138,420,684,10),
        'first-teeth':bands(lift,318,240,36,10),
        'middle-teeth':bands(mid,462,348,36,10),
        'last-teeth':bands(lift,606,240,36,10)
    },sensors={
        'right-button':dict(raised=bands(entry,808,331,14,22),pressed=bands(lift,808,331,14,22)),
        'left-button':dict(raised=bands(leftRaised,138,223,12,22),pressed=bands(left,138,223,12,22))
    })
    asset=root/'outputs/js/part-three-sixth-door-fifth-pixels.js'
    asset.write_text("/* Measured from retained full canvas source r7. */\n(function(root){var pixels="+
        json.dumps(pixels,separators=(',',':'))+
        ";if(typeof module==='object'&&module.exports)module.exports=pixels;else root.partThreeSixthDoorFifthPixels=pixels;})(typeof globalThis!=='undefined'?globalThis:this);\n")
    rows=[('initial','entry',360),('middle-low','jump-land-1',360),
          ('right-before-shrink','right-button-pressed',360),('right-shrunk','frame-180',360),
          ('return-high','right-lift',252),('return-left','left-button-pressed',252),
          ('left-lifting','frame-432',206),('top-first','top-height',109),
          ('top-second-shrink','frame-576',109),('top-small','frame-702',109)]
    cases=[]
    for name,state,y in rows:
        entry,a=image(state);solid=np.all(a==[153,70,38],axis=2)
        # Floor is the horizontal rectangle on this row. Columns begin at250/358;
        # upper row109 and intermediate lift row206 contain no columns.
        row=y+15
        xs=np.flatnonzero(solid[row,138:822])+138
        parts=[z for z in np.split(xs,np.flatnonzero(np.diff(xs)>1)+1) if len(z)]
        if y in [360,252]:
            parts=[z for z in parts if len(z)>36]
        part=max(parts,key=len)
        x=int(part[0]);w=int(len(part))
        # Read top/bottom at a column-free floor point.
        probe=next(v for v in part if not any(c<=v<c+36 for c in [318,462,606]))
        ys=np.flatnonzero(solid[72:420,probe])+72
        sections=[z for z in np.split(ys,np.flatnonzero(np.diff(ys)>1)+1) if len(z) and row in z]
        section=sections[0]
        floor=[x,int(section[0]),w,int(len(section))]
        columns=[]
        for columnX in [318,462,606]:
            ys=np.flatnonzero(solid[72:430,columnX])+72
            bodies=[z for z in np.split(ys,np.flatnonzero(np.diff(ys)>1)+1) if len(z) and z[-1]==429]
            columns.append(int(len(bodies[0])) if bodies else 0)
        cases.append(dict(name=name,frame=entry['frame'],source=entry['file'],floor=floor,columns=columns,
            rightPressed=entry['frame']>=169,leftVisible=entry['frame']>=384,
            leftPressed=entry['frame']>=387))
    target.write_text(json.dumps(cases,indent=2)+'\n')
    print(json.dumps(cases,indent=2))
else:
    report=[]
    for c in json.loads(target.read_text()):
        a=np.asarray(Image.open(source/c['source']).convert('RGB'))
        b=np.asarray(Image.open(root/f"tests/3-6-5-controlled-{c['name']}.png").convert('RGB'))
        assert a.shape==b.shape==(540,960,3)
        mask=np.ones(a.shape[:2],dtype=bool)
        mask[:72,:150]=False;mask[:42,412:550]=False;mask[:66,798:]=False
        mask[68:114,818:864]=False
        for sample in [a,b]:
            actor=np.all(sample<25,axis=2)
            actor[:72,:150]=False;actor[:42,412:550]=False;actor[:66,798:]=False
            spread=np.asarray(Image.fromarray((actor*255).astype('uint8')).filter(ImageFilter.MaxFilter(25)))>0
            mask[spread]=False
        ys,xs=np.where(mask&np.any(a!=b,axis=2))
        report.append(dict(case=c['name'],compared=int(mask.sum()),different=len(xs),
            bounds=[int(xs.min()),int(ys.min()),int(xs.max()),int(ys.max())] if len(xs) else None,
            excluded='HUD, door sprite, actor plus12px margin',timingExact=False,referenceComplete=False))
    (root/'tests/poki-third-sixth-door-fifth-pixels.json').write_text(json.dumps(report,indent=2)+'\n')
    print(json.dumps(report,indent=2))
    assert all(item['different']==0 for item in report)
