import json
from pathlib import Path
import numpy as np
from PIL import Image
root=Path(__file__).resolve().parents[1]
source=root.parent/'only-one-door-reverse/research/poki-live/third-sixth-door'
route=json.loads((source/'poki3-sixth-door-first-native-r7-back-jump-teeth.json').read_text())
selections=[('initial','entry',1),('moving','floor-ready-0',77),
    ('second-shifted','frame-252',252),('teeth-raised','frame-420',420),
    ('final','frame-480',480)]
cases=[]
def ranges(image,y):
    xs=np.where(np.all(image[y]==[153,70,38],axis=1))[0]
    return [(int(z[0]),int(z[-1])+1) for z in np.split(xs,np.where(np.diff(xs)>1)[0]+1) if len(z)]
for name,state,frame in selections:
    file=next(i['file'] for i in route['images'] if i['frame']==frame and i['state']==state)
    a=np.asarray(Image.open(source/file).convert('RGB'))
    floor=next(r for r in ranges(a,216) if r[0]<850)
    blocks=[r for r in ranges(a,180) if r[0]<850]
    cases.append(dict(name=name,source=file,floorX=floor[0],
        floorW=144 if floor[1]==930 else floor[1]-floor[0],
        secondX=blocks[1][0],teeth=int(name=='teeth-raised')))
target=root/'tests/poki-third-sixth-door-first-pixel-cases.json'
target.write_text(json.dumps(cases,indent=2)+'\n')
print(json.dumps(cases,indent=2))
