"""Convert the rendered shot PNGs into small JPEGs for screenshots/."""
import os
import sys
from PIL import Image

TMP = os.path.join(os.environ.get("TEMP", "/tmp"))
OUT = os.path.join(os.path.dirname(__file__), "..", "screenshots")
SHOTS = [
    ("cover", "01-cover-catch.jpg"),
    ("fight", "02-fight-mid-run.jpg"),
    ("market", "03-market-ledger.jpg"),
    ("journal", "04-journal-boss-map.jpg"),
]
LIMIT = 256 * 1024

os.makedirs(OUT, exist_ok=True)
for src, name in SHOTS:
    img = Image.open(os.path.join(TMP, f"{src}.png")).convert("RGB")
    for quality in (86, 82, 78, 74, 70, 66, 60):
        path = os.path.join(OUT, name)
        img.save(path, "JPEG", quality=quality, optimize=True, progressive=True)
        size = os.path.getsize(path)
        if size <= LIMIT:
            print(f"{name} q{quality} {size // 1024} KiB {img.width}x{img.height}")
            break
    else:
        print(f"{name} still {size // 1024} KiB at q60", file=sys.stderr)
        sys.exit(1)
