"""Compare current browser drawing against independently decoded original PNGs."""
import hashlib
import json
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
RESEARCH = ROOT.parent / "only-one-door-reverse/research"
RAW = RESEARCH / "poki-live/part-two-eighth-door-raw"
RGB = (40,75,140)
names = [
    "poki2-eighth1-pretrigger-bounce-0-initial.png",
    "poki2-eighth2-independent-entry-0-released-entry.png",
    "poki2-eighth3-middle-return-0-initial.png",
]
results = []
for stage,name in enumerate(names,1):
    source = Image.open(RAW/name).convert("RGB")
    local = ROOT/f"tests/2-8-{stage}-initial-bounce-browser-main.png"
    current = Image.open(local).convert("RGB")
    exclusions = [(0,0,130,70),(420,0,120,32)] + {
        1:[(850,316,52,50)],2:[(454,26,52,52)],3:[(24,354,48,48)]
    }[stage]
    differences = []
    for y in range(540):
        for x in range(960):
            if any(ex<=x<ex+ew and ey<=y<ey+eh for ex,ey,ew,eh in exclusions):
                continue
            if (source.getpixel((x,y))==RGB)!=(current.getpixel((x,y))==RGB):
                differences.append((x,y))
    results.append({"id":f"2-8-{stage}","source":name,"local":str(local),
                    "region":[0,0,960,540],"excluded_hud_and_door":exclusions,
                    "solid_mask_differences":len(differences),
                    "difference_sample":differences[:20]})
    manifest=json.loads((RESEARCH/f"poki-part-two-eighth-{stage}-source.json").read_text())
    for item in manifest["files"]:
        assert hashlib.sha256((RESEARCH/item["file"]).read_bytes()).hexdigest()==item["sha256"]
output={"method":"Independent exact blue drawing-mask comparison of retained original and current browser PNGs.",
        "results":results,"ready_for_1_to_1":False,
        "limits":"Initial solid pixels only; door/player contours, HUD, dynamic pixels and collision remain unverified."}
(ROOT/"tests/poki-part-two-bounce-comparison.json").write_text(json.dumps(output,indent=2)+"\n")
print(json.dumps(output,indent=2))
assert all(r["solid_mask_differences"]==0 for r in results)
