import sys
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parents[2] / "assets"
EYES = {
    "aren": [(60, 54, 62, 56, 55), (68, 54, 70, 56, 55)],
    "brann": [],
    "mira": [(58, 57, 62, 60, 59), (67, 57, 71, 60, 59)],
    "kael": [(60, 55, 63, 57, 56), (69, 55, 71, 57, 56)],
    "tova": [(59, 51, 62, 53, 52), (67, 51, 70, 53, 52)],
    "lyra": [(58, 56, 61, 59, 58), (67, 56, 71, 59, 58)],
    "sef": [(58, 56, 61, 59, 58), (67, 56, 69, 59, 58)],
}
SKIN = {"aren": (65, 57), "mira": (65, 58), "kael": (66, 58), "tova": (64, 53), "lyra": (64, 59), "sef": (64, 59)}

for name, eyes in EYES.items():
    im = Image.open(ROOT / "walk128" / f"{name}.png").convert("RGBA").crop((0, 0, 128, 128))
    if eyes:
        skin = im.getpixel(SKIN[name])
        lid = tuple(int(c * 0.42) for c in skin[:3]) + (255,)
        for x0, y0, x1, y1, ly in eyes:
            for y in range(y0, y1 + 1):
                for x in range(x0, x1 + 1):
                    im.putpixel((x, y), skin)
            for x in range(x0, x1 + 1):
                im.putpixel((x, ly + (1 if x0 < x < x1 else 0)), lid)
    im.save(ROOT / "battle128" / name / "caido.png")
