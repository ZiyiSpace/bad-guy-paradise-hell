import json
from pathlib import Path
import numpy as np
from PIL import Image

root = Path(__file__).parent
source_path = root.parent.parent / "only-one-door-reverse/research/poki-live/third-first/source-entry.png"
source = np.asarray(Image.open(source_path).convert("RGB"))
current = np.asarray(Image.open(root / "3-1-1-measured-start.png").convert("RGB"))
roi = np.ones((540, 960), dtype=bool)
roi[:70] = False
roi[70:396, 300:660] = False  # moving gears; phase comparison is separate
roi[70:108, 140:185] = False  # animated character
roi[350:400, 775:835] = False  # doorway sprite
matching = np.all(source == current, axis=2)
bad = np.argwhere(roi & ~matching)
baseline_solid = np.zeros((540, 960), dtype=bool)
baseline_solid[450:] = True
source_solid = np.all(source == [171, 125, 80], axis=2)
current_solid = np.all(current == [171, 125, 80], axis=2)
result = {
    "method": "Original screenshot versus actual browser render; fixed room pixels only.",
    "source": str(source_path), "current": str(root / "3-1-1-measured-start.png"),
    "compared_pixels": int(np.sum(roi)), "different_pixels": len(bad),
    "terrain_agreement_current": float(np.mean((source_solid == current_solid)[roi])),
    "terrain_agreement_before_flat_floor": float(np.mean((source_solid == baseline_solid)[roi])),
    "first_differences": bad[:10].tolist(), "full_visual_fidelity": False
}
(root / "poki-third-first-pixels.json").write_text(json.dumps(result, indent=2))
print(json.dumps(result, indent=2))
assert not len(bad), "Measured fixed room pixels must match the original"
