"""Compare decoded source PNGs with actual current-browser renderings."""
import json
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
RAW = ROOT.parent/"only-one-door-reverse/research/poki-live/part-two-eighth-door-raw"
RGB = (40,75,140)
cases = [
    ("2-8-4-initial","poki2-eighth4-shifting-last-row-1-spawn.png",
     "2-8-4-initial-bounce-browser-main.png",(0,0,960,540),
     [(0,0,130,70),(420,0,120,32),(790,0,170,70),(454,390,52,48)]),
    ("2-8-5-initial","poki2-eighth5-earlier-third-long-cross-1-spawn.png",
     "2-8-5-initial-bounce-browser-main.png",(0,0,960,540),
     [(0,0,130,70),(420,0,120,32),(790,0,170,70),(852,390,48,48)]),
    ("2-8-4-shifted-row","poki2-eighth4-shifting-last-row-23-seventh-low-left-exit.png",
     "2-8-4-phase-7-bounce-browser-continuous.png",(246,324,714,330),[]),
    ("2-8-5-shifted-ceiling","poki2-eighth5-earlier-third-long-cross-15-frame-120.png",
     "2-8-5-phase-8-bounce-browser-main.png",(30,72,930,108),[]),
    ("2-8-5-open-central-floor","poki2-eighth5-earlier-third-long-cross-18-frame-144.png",
     "2-8-5-phase-9-bounce-browser-main.png",(30,432,930,540),[]),
]
results=[]
for name,source,local,region,exclusions in cases:
    a=Image.open(RAW/source).convert("RGB")
    b=Image.open(ROOT/"tests"/local).convert("RGB")
    different=[]
    for y in range(region[1],region[3]):
        for x in range(region[0],region[2]):
            if any(ex<=x<ex+ew and ey<=y<ey+eh for ex,ey,ew,eh in exclusions):
                continue
            if (a.getpixel((x,y))==RGB)!=(b.getpixel((x,y))==RGB):
                different.append([x,y])
    results.append({"case":name,"source":source,"local":local,"region":region,
                    "excluded_hud_and_door":exclusions,
                    "solid_mask_differences":len(different),"sample":different[:12]})
out={"method":"Exact blue masks from independently decoded frozen original PNGs and current browser PNGs.",
     "results":results,"exact_1_to_1":False,
     "limits":"Geometry strips only; no timing, collision, native RGB, HUD, door or phone equivalence claim."}
(ROOT/"tests/poki-part-two-bounce-last-two-comparison.json").write_text(json.dumps(out,indent=2)+"\n")
print(json.dumps(out,indent=2))
assert all(r["solid_mask_differences"]==0 for r in results)
