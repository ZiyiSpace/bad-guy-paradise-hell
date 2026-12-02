import json
from pathlib import Path
import numpy as np
from PIL import Image

root=Path(__file__).resolve().parents[1]
source=root.parent/'only-one-door-reverse/research/poki-live/third-seventh-door'
cases=[dict(name='initial',source='poki3-seventh-door-second-source-entry-0-entry.png',
    shifts=[0,0],sink=0,fanX=588,fanSpin=0)]
for frame in [84,120,156]:
    matches=list(source.glob(f'*second-native-r2*-frame-{frame}.png'))
    assert len(matches)==1
    image=np.asarray(Image.open(matches[0]).convert('RGB'))
    mask=np.all(image==[161,49,27],axis=2)
    peaks=[];tops=[]
    for left,right in [(150,588),(588,950)]:
        ys,xs=np.where(mask[144:210,left:right]);top=int(ys.min())+144
        row=np.flatnonzero(mask[top,left:right])+left
        peaks.append(round(float((row[0]+row[-1]+1)/2)/3)*3);tops.append(top)
    cases.append(dict(name=f'frame-{frame}',source=matches[0].name,
        shifts=[peaks[0]-588,peaks[1]-588],sink=0,measuredTops=tops,fanX=588,fanSpin=-2.5*frame/60))
cases.append(dict(name='sunk',source='poki3-seventh-door-second-native-r2-valley-jump-37-frame-210.png',
    shifts=[-216,216],sink=216,fanX=192,fanSpin=0))
(root/'tests/poki-third-seventh-door-second-pixel-cases.json').write_text(json.dumps(cases,indent=2)+'\n')
print(json.dumps(cases,indent=2))
