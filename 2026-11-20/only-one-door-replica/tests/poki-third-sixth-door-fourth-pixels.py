import json
import sys
from pathlib import Path
import numpy as np
from PIL import Image, ImageFilter
root=Path(__file__).resolve().parents[1]
source=root.parent/'only-one-door-reverse/research/poki-live/third-sixth-door'
target=root/'tests/poki-third-sixth-door-fourth-pixel-cases.json'
if '--prepare' in sys.argv:
    route=json.loads((source/'poki3-sixth-door-fourth-native-r4-full-exit.json').read_text())
    rows=[('initial',1),('sinking',18),('moving',90),('first-roof-down',144),
          ('middle-roof-down',324),('gap-open',468),('gap-closing',486),
          ('exit-rising',576),('exit-ready',607)]
    cases=[]
    for name,frame in rows:
        file=next(i['file'] for i in route['images'] if i['frame']==frame)
        a=np.asarray(Image.open(source/file).convert('RGB'))
        solid=np.all(a==[153,70,38],axis=2)
        region=np.zeros((540,960),dtype=bool)
        if frame<=18: region[140:230,30:138]=True
        elif frame>=576: region[140:290,678:786]=True
        else: region[230:400,:]=True
        ys,xs=np.where(solid&region)
        floor=[int(xs.min()),int(ys.min()),int(xs.max()-xs.min()+1),int(ys.max()-ys.min()+1)]
        gap=False
        if frame in [468,486]:
            missing=np.flatnonzero(~solid[floor[1],606:642])+606
            if len(missing): gap=[int(missing.min()),int(missing.max()+1)]
        cases.append(dict(name=name,frame=frame,source=file,floor=floor,
                          firstY=180 if frame==144 else 144,
                          middleY=180 if frame==324 else 144,
                          gap=gap))
    target.write_text(json.dumps(cases,indent=2)+'\n')
    print(json.dumps(cases,indent=2))
else:
    report=[]
    for c in json.loads(target.read_text()):
        a=np.asarray(Image.open(source/c['source']).convert('RGB'))
        b=np.asarray(Image.open(root/f"tests/3-6-4-controlled-{c['name']}.png").convert('RGB'))
        assert a.shape==b.shape==(540,960,3)
        mask=np.ones(a.shape[:2],dtype=bool)
        mask[:75,:150]=False;mask[:42,412:550]=False
        mask[102:151,816:864]=False
        for image in [a,b]:
            actor=np.all(image<25,axis=2)
            actor[:75,:150]=False;actor[:42,412:550]=False
            spread=np.asarray(Image.fromarray((actor*255).astype('uint8')).filter(ImageFilter.MaxFilter(25)))>0
            mask[spread]=False
        ys,xs=np.where(mask&np.any(a!=b,axis=2))
        report.append(dict(case=c['name'],compared=int(mask.sum()),different=len(xs),
            bounds=[int(xs.min()),int(ys.min()),int(xs.max()),int(ys.max())] if len(xs) else None,
            excluded='HUD, door sprite, actor plus12px margin',
            timingExact=False,referenceComplete=False))
    (root/'tests/poki-third-sixth-door-fourth-pixels.json').write_text(json.dumps(report,indent=2)+'\n')
    print(json.dumps(report,indent=2))
    assert all(item['different']==0 for item in report)
