"""Measure retained visible source pixels; no source engine access."""
import json
from pathlib import Path
import numpy as np
from PIL import Image

root = Path(__file__).resolve().parents[1]
source = root.parent / "only-one-door-reverse/research/poki-live/third-seventh-door"
rgb = [161, 49, 27]
initial = np.asarray(Image.open(source / "poki3-seventh-door-first-source-entry-0-entry.png").convert("RGB"))
base = np.all(initial == rgb, axis=2)
observations = []
for tag in ["r1-ramp", "r2-middle-wait", "r6-early-retreat"]:
    route = json.loads((source / f"poki3-seventh-door-first-native-{tag}.json").read_text())
    frames = {r["frame"]: r for r in route["records"]}
    for entry in route["images"]:
        a = np.asarray(Image.open(source / entry["file"]).convert("RGB"))
        mask = np.all(a == rgb, axis=2) & ~base
        mask[:72, :150] = False
        mask[:42, 410:550] = False
        points = set(zip(*np.where(mask)))
        circles = []
        while points:
            start = points.pop()
            todo, component = [start], [start]
            while todo:
                y, x = todo.pop()
                for p in [(y-1, x), (y+1, x), (y, x-1), (y, x+1)]:
                    if p in points:
                        points.remove(p); todo.append(p); component.append(p)
            ys, xs = np.array(component).T
            if len(xs) < 350 or xs.max()-xs.min() < 25:
                continue
            circles.append(dict(x=(int(xs.min()) + int(xs.max()) + 1)/2,
                y=int(ys.min())+36, pixels=len(xs),
                bounds=[int(xs.min()), int(ys.min()), int(xs.max())+1, int(ys.max())+1]))
        if circles:
            observations.append(dict(route=tag, frame=entry["frame"], source=entry["file"],
                player=frames.get(entry["frame"], {}).get("player"), circles=circles))
out = root / "tests/poki-third-seventh-door-first-observed.json"
out.write_text(json.dumps(observations, indent=2) + "\n")
for row in observations:
    print(row["route"], row["frame"], row["player"], row["circles"])
