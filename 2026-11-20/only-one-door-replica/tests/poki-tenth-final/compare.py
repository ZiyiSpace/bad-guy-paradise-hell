import json
from pathlib import Path
from PIL import Image, ImageChops, ImageDraw

source=Path("/Users/bytedance/Desktop/card sum/card1/2026-11-20/only-one-door-reverse/research/poki-live/part-two-tenth-door-raw")
local=Path("/tmp/tenth-local-raw")
names={
    1:"poki2-tenth1-single-r3-1-reset-entry.png",
    2:"poki2-tenth1-single-r3-independent-successor-960.png",
    3:"poki2-tenth3-visible-saw-row-3-reset-entry.png",
    4:"poki2-tenth4-hold-final-jump-31-entry.png",
    5:"poki2-tenth5-wait-right-portal-20-stable-spawn.png",
}
# Resolve the actual independently frozen room-2 image name.
record=json.loads((source.parent.parent/"poki-part-two-tenth-1-source-pass.json").read_text())
for item in record["files"]:
    if "independent-successor-960" in item["file"] and "single-r3" in item["file"]:
        names[2]=Path(item["file"]).name
results=[]
for stage,name in names.items():
    a=Image.open(source/name).convert("RGB").resize((960,540),Image.Resampling.NEAREST)
    b=Image.open(local/f"2-10-{stage}-initial-tenth-browser-continuous.png").convert("RGB")
    solid=(58,12,149)
    mask_a=a.point(lambda _:0)
    ma=Image.new("L",a.size); mb=Image.new("L",a.size)
    ma.putdata([255 if p==solid else 0 for p in a.getdata()])
    mb.putdata([255 if p==solid else 0 for p in b.getdata()])
    # HUD/ad prompts are outside the gameplay geometry check.
    d=ImageDraw.Draw(ma); e=ImageDraw.Draw(mb)
    d.rectangle((0,0,959,65),fill=0); e.rectangle((0,0,959,65),fill=0)
    diff=ImageChops.difference(ma,mb)
    pixels=sum(v!=0 for v in diff.getdata())
    board=Image.new("RGB",(1920,588),"#222222")
    board.paste(a,(0,48));board.paste(b,(960,48))
    draw=ImageDraw.Draw(board)
    draw.text((16,15),f"Original room {stage}: frozen visible capture",fill="white")
    draw.text((976,15),"Current replica: live browser initial frame",fill="white")
    path=local/f"2-10-{stage}-source-local-comparison.png";board.save(path)
    results.append({"id":f"2-10-{stage}","source":name,"comparison":path.name,
        "solid_mask_difference_pixels":pixels,"solid_mask_difference_bbox":diff.getbbox(),
        "method":"Visible terrain RGB mask, excluding top 66px; dynamic saws, doors and trigger state remain differences; not exactness approval."})
(local/"source-local-comparison.json").write_text(json.dumps(results,indent=2)+"\n")
print(json.dumps(results,indent=2))
