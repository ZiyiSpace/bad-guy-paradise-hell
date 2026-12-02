import json
from pathlib import Path
from PIL import Image
import numpy as np

root=Path('/Users/bytedance/Desktop/card sum/card1/2026-11-20')
source=Image.open(root/'only-one-door-reverse/research/poki-live/twelfth-second/poki2-twelfth2-native-dynamic-r11-0-entry.png').convert('RGB')
local=Image.open('/tmp/eleventh-local-raw/2-12-2-initial-corridor-browser-main.png').convert('RGB')
assert local.size==source.size==(960,540)
s=np.asarray(source);l=np.asarray(local)
solid=np.array([78,13,105])
sm=(s==solid).all(axis=2);lm=(l==solid).all(axis=2)
mask=np.ones(sm.shape,dtype=bool)
mask[:75]=False
mask[420:]=False
mask[140:185,72:100]=False
mask[138:185,890:932]=False
diff=(sm!=lm)&mask
result={'source':str(source.filename) if hasattr(source,'filename') else 'frozen source entry',
  'local':'2-12-2-initial-corridor-browser-main.png',
  'method':'Visible source and browser canvas solid pixel masks; excludes HUD, actor, door and bottom teeth.',
  'compared_pixels':int(mask.sum()),'different_pixels':int(diff.sum()),
  'bounding_box':None if not diff.any() else
    [int(np.where(diff)[1].min()),int(np.where(diff)[0].min()),
     int(np.where(diff)[1].max()),int(np.where(diff)[0].max())],
  'ready_for_1_to_1':False}
Path('/tmp/eleventh-local-raw/geometry-twelfth-second.json').write_text(json.dumps(result,indent=2))
print(json.dumps(result))
