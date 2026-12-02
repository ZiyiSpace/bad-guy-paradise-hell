"""Independent decoded PNG geometry comparison, excluding unverified HUD/door."""
import json
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
RAW = ROOT.parent / "only-one-door-reverse/research/poki-live/part-two-ninth-door-raw"
RGB = (34, 50, 159)
sources = [
    "poki2-ninth1-low-return-progress-guard-1-spawn.png",
    "poki2-ninth2-independent-entry-native.png",
    "poki2-ninth3-right-aligned-top-2-stable-spawn.png",
    "poki2-ninth4-return-hurdle-route-1-stable-spawn.png",
    "poki2-ninth5-edge-saw-jump-2-stable-spawn.png",
]
doors = [(60,318,48,48),(852,390,48,48),(888,246,48,48),
         (888,354,48,48),(456,66,48,48)]
cases = [
    (f"2-9-{i}-initial", source, f"2-9-{i}-initial-stair-browser-main.png",
     (0,0,960,540), [(0,0,130,70),(420,0,120,35),doors[i-1]])
    for i,source in enumerate(sources,1)
]
cases += [
    ("2-9-1-left-teeth","poki2-ninth1-low-return-progress-guard-29-descend-land-4.png",
     "2-9-1-phase-25-stair-browser-main.png",(138,72,150,288),[]),
    ("2-9-2-top-teeth","poki2-ninth2-middle-gap-route-21-column-2-bottom.png",
     "2-9-2-phase-42-stair-browser-main.png",(210,96,282,108),[]),
    ("2-9-2-right-teeth","poki2-ninth2-middle-gap-route-21-column-2-bottom.png",
     "2-9-2-phase-42-stair-browser-main.png",(642,96,714,108),[]),
    ("2-9-2-moved-low-tooth","poki2-ninth2-middle-gap-route-21-column-2-bottom.png",
     "2-9-2-phase-42-stair-browser-main.png",(402,420,414,432),[]),
    ("2-9-1-roof-gap","poki2-ninth1-low-return-progress-guard-17-central-gap-left-landing.png",
     "2-9-1-phase-21-stair-browser-main.png",(246,72,714,108),[]),
    ("2-9-3-shifted-top","poki2-ninth3-right-aligned-top-18-moved-top-land.png",
     "2-9-3-phase-19-stair-browser-main.png",(300,108,546,114),[]),
    ("2-9-4-raised-hurdle","poki2-ninth4-return-hurdle-route-39-raised-return-block-cleared.png",
     "2-9-4-phase-43-stair-browser-main.png",(750,72,786,108),[]),
    ("2-9-4-left-wall","poki2-ninth4-return-hurdle-route-39-raised-return-block-cleared.png",
     "2-9-4-phase-43-stair-browser-main.png",(0,144,438,396),[]),
]
results=[]
for name,source,local,region,exclusions in cases:
    a=Image.open(RAW/source).convert("RGB")
    native_size=a.size
    if a.size!=(960,540):
        a=a.resize((960,540),Image.Resampling.NEAREST)
    b=Image.open(ROOT/"tests"/local).convert("RGB")
    different=[]
    for y in range(region[1],region[3]):
        for x in range(region[0],region[2]):
            if any(ex<=x<ex+ew and ey<=y<ey+eh for ex,ey,ew,eh in exclusions):
                continue
            if (a.getpixel((x,y))==RGB)!=(b.getpixel((x,y))==RGB):
                different.append([x,y])
    results.append({"case":name,"source":source,"source_size":native_size,
        "local":local,"region":region,"exclusions":exclusions,
        "solid_mask_differences":len(different),"sample":different[:15]})
out={"method":"Independently decoded frozen PNG blue masks vs current browser PNGs; native PNG nearest-resampled where indicated.",
     "results":results,"exact_1_to_1":False,
     "limits":"Selected geometry only; no exact collision, trap time, native full RGB, HUD/door/actor or phone claim."}
(ROOT/"tests/poki-part-two-stair-comparison.json").write_text(json.dumps(out,indent=2)+"\n")
print(json.dumps(out,indent=2))
assert all(r["solid_mask_differences"]==0 for r in results)
