"""Builds the README banner (docs/images/banner.webp, 2060x660).

The devices come from devices-render.webp (the original 1600x900 product render). The script cuts
the devices out, widens the background to the left using the render's own colours, lays banner.html
over it and screenshots the result in headless Chrome.

    python3 promo/banner/build.py

Needs Pillow (with WebP support) and Google Chrome (set PRIVET_CHROME_PATH if Chrome is elsewhere).
The page loads DM Sans and Manrope from Google Fonts, so it needs a network connection.
"""
import os
import shutil
import subprocess
import tempfile
from pathlib import Path

from PIL import Image

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent.parent
OUT = ROOT / "docs" / "images" / "banner.webp"
CHROME = os.environ.get("PRIVET_CHROME_PATH", "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome")

W, H = 2060, 660
# The part of the render that holds the devices, and where it sits on the banner (right-aligned).
TOP, LEFT, RIGHT = 228, 140, 1480
FADE = 60  # px of soft left edge; it only covers empty background, never the robot (render x 240+)


def background(path: Path) -> None:
    src = Image.open(HERE / "devices-render.webp").convert("RGB")
    bg = Image.new("RGB", (W, H))
    # The render's background is a vertical gradient, so one column of it extends cleanly to the left.
    for y in range(H):
        bg.paste(src.getpixel((5, TOP + y)), (0, y, W, y + 1))
    crop = src.crop((LEFT, TOP, RIGHT, TOP + H))
    mask = Image.new("L", crop.size, 255)
    for x in range(FADE):
        mask.paste(int(255 * x / FADE), (x, 0, x + 1, H))
    bg.paste(crop, (W - crop.width, 0), mask)
    bg.save(path)


def main() -> None:
    with tempfile.TemporaryDirectory() as tmp:
        tmp = Path(tmp)
        background(tmp / "banner-bg.png")
        shutil.copy(HERE / "banner.html", tmp / "banner.html")
        shot = tmp / "banner.png"
        subprocess.run(
            [CHROME, "--headless=new", "--disable-gpu", "--hide-scrollbars", "--force-color-profile=srgb",
             f"--user-data-dir={tmp / 'chrome'}", f"--window-size={W},{H}", "--virtual-time-budget=5000",
             f"--screenshot={shot}", (tmp / "banner.html").as_uri()],
            check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL,
        )
        Image.open(shot).convert("RGB").save(OUT, "WEBP", quality=88, method=6)
    print(f"wrote {OUT.relative_to(ROOT)}")


if __name__ == "__main__":
    main()
