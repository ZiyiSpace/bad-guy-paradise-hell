import json
from pathlib import Path
from PIL import Image
import numpy as np

source=Image.open('/tmp/poki-twelfth3-raw/poki2-twelfth3-native-around-r3-0-entry.png').convert('RGB')
local=Image.open('/tmp/eleventh-local-raw/2-12-3-initial-corridor-browser-main.png').convert('RGB')
assert local.size==source.size==(960,540)
s=np.asarray(source);l=np.asarray(local);solid=np.array([78,13,105])
sm=(s==solid).all(2);lm=(l==solid).all(2)
mask=np.ones(sm.shape,dtype=bool);mask[:75]=False;mask[168:180]=False
mask[355:398,396:426]=False;mask[355:400,530:574]=False
diff=(sm!=lm)&mask
result={'source':'poki2-twelfth3-native-around-r3-0-entry.png',
  'local':'2-12-3-initial-corridor-browser-main.png',
  'method':'Visible source and browser canvas solid pixel masks; excludes HUD, actor, door and top teeth.',
  'compared_pixels':int(mask.sum()),'different_pixels':int(diff.sum()),
  'bounding_box':None if not diff.any() else
    [int(np.where(diff)[1].min()),int(np.where(diff)[0].min()),
     int(np.where(diff)[1].max()),int(np.where(diff)[0].max())],
  'ready_for_1_to_1':False}
Path('/tmp/eleventh-local-raw/geometry-twelfth-third.json').write_text(json.dumps(result,indent=2))
print(json.dumps(result))
