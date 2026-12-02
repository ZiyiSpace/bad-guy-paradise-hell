import json
import sys
from pathlib import Path
import numpy as np
from PIL import Image, ImageFilter
root=Path(__file__).resolve().parents[1]
source=root.parent/'only-one-door-reverse/research/poki-live/third-sixth-door'
target=root/'tests/poki-third-sixth-door-third-pixel-cases.json'
if '--prepare' in sys.argv:
    route=json.loads((source/'poki3-sixth-door-third-native-r6-block-exit.json').read_text())
    # Bounds measured from full-resolution visible rows, including raster rounding.
    rows=[
      ('initial',1,{'moving-floor':[0,324,174,36]}),
      ('moving',24,{'moving-floor':[6,324,216,36]}),
      ('front-raised',108,{'moving-floor':[177,324,180,36],'front-bump':[357,288,36,37]}),
      ('front-retreat',144,{'moving-floor':[256,324,179,36],'front-bump':[63,288,35,37]}),
      ('split',180,{'moving-floor':[330,324,71,36],'right-pad':[438,324,71,36]}),
      ('rear-raised',276,{'tail-pad':[566,324,36,36],'right-pad':[638,324,72,36],'rear-bump':[530,288,36,37]}),
      ('rear-rushing',300,{'tail-pad':[616,324,36,36],'right-pad':[688,324,72,36],'rear-bump':[789,288,36,37]}),
      ('final-fall',324,{'last-pad':[776,324,36,36],'right-pad':[734,346,37,36],'tail-pad':[647,403,36,35],
                       'exit-column':[895,324,36,36]})
    ]
    cases=[dict(name=name,frame=frame,source=next(i['file'] for i in route['images'] if i['frame']==frame),
                rects=rects) for name,frame,rects in rows]
    target.write_text(json.dumps(cases,indent=2)+'\n')
    print(json.dumps(cases,indent=2))
else:
    report=[]
    for c in json.loads(target.read_text()):
        a=np.asarray(Image.open(source/c['source']).convert('RGB'))
        b=np.asarray(Image.open(root/f"tests/3-6-3-controlled-{c['name']}.png").convert('RGB'))
        assert a.shape==b.shape==(540,960,3)
        mask=np.ones(a.shape[:2],dtype=bool)
        mask[:75,:150]=False;mask[:42,412:550]=False
        mask[18:61,802:942]=False;mask[282:330,887:936]=False
        for image in [a,b]:
            actor=np.all(image<25,axis=2)
            actor[:75,:150]=False;actor[:42,412:550]=False;actor[18:61,802:942]=False
            spread=np.asarray(Image.fromarray((actor*255).astype('uint8')).filter(ImageFilter.MaxFilter(25)))>0
            mask[spread]=False
        ys,xs=np.where(mask&np.any(a!=b,axis=2))
        report.append(dict(case=c['name'],compared=int(mask.sum()),different=len(xs),
            bounds=[int(xs.min()),int(ys.min()),int(xs.max()),int(ys.max())] if len(xs) else None,
            scope='platform growth, both push blocks, split pads and final falling pads',
            excluded='HUD, door sprite, actor plus12px margin',
            timingExact=False,referenceComplete=False))
    (root/'tests/poki-third-sixth-door-third-pixels.json').write_text(json.dumps(report,indent=2)+'\n')
    print(json.dumps(report,indent=2))
    assert all(item['different']==0 for item in report)
