"""Generate placeholder picture-book pages from storyboard.json.

Placeholder only: proves the assembly half of the pipeline without a GPU.
They are written to out/placeholders and stamped as placeholders, so a page
still is never confused with a real one. build.py uses them only when
out/pages/page-NN.png does not exist.
"""

from __future__ import annotations

import json
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parent
PAPER = (247, 241, 227)
INK = (43, 94, 163)
SKY = (198, 224, 245)
SUN = (255, 200, 72)
CORAL = (240, 111, 96)
MUTED = (120, 134, 156)

FONT_CANDIDATES = [
    "/System/Library/Fonts/PingFang.ttc",
    "/System/Library/Fonts/STHeiti Medium.ttc",
    "/System/Library/Fonts/Hiragino Sans GB.ttc",
]


def load_font(size: int) -> ImageFont.FreeTypeFont:
    for path in FONT_CANDIDATES:
        if Path(path).exists():
            return ImageFont.truetype(path, size)
    return ImageFont.load_default()


def draw_scene(draw: ImageDraw.ImageDraw, w: int, h: int, page: int) -> None:
    """Deterministic, page-varying shapes so pan/zoom motion is visible."""
    draw.rectangle([0, 0, w, h], fill=PAPER)
    draw.rectangle([0, 0, w, int(h * 0.62)], fill=SKY)

    # horizon
    draw.line([(0, int(h * 0.62)), (w, int(h * 0.62))], fill=INK, width=4)

    # sun / moon disc, drifting per page
    cx = int(w * (0.16 + 0.09 * page))
    cy = int(h * 0.24)
    r = 70 if page % 2 else 54
    draw.ellipse([cx - r, cy - r, cx + r, cy + r], fill=SUN if page % 3 else CORAL)

    # ground blocks, alternate coral / ink
    for i in range(4):
        x0 = int(w * (0.06 + 0.24 * i))
        bh = int(h * (0.10 + 0.05 * ((page + i) % 3)))
        color = CORAL if (page + i) % 2 else INK
        draw.rectangle([x0, int(h * 0.62) - bh, x0 + int(w * 0.14), int(h * 0.62)], fill=color)

    # rain / light strokes
    for i in range(10):
        x = int(w * (0.05 + 0.095 * i))
        y0 = int(h * 0.06 + 26 * ((page + i) % 4))
        draw.line([(x, y0), (x - 18, y0 + 64)], fill=MUTED, width=3)


def main() -> None:
    storyboard = json.loads((ROOT / "storyboard.json").read_text(encoding="utf-8"))
    w = storyboard["pageWidth"]
    h = storyboard["pageHeight"]
    pages_dir = ROOT / "out" / "placeholders"
    pages_dir.mkdir(parents=True, exist_ok=True)

    caption_font = load_font(40)
    number_font = load_font(64)
    label_font = load_font(24)

    for entry in storyboard["pages"]:
        img = Image.new("RGB", (w, h), PAPER)
        draw = ImageDraw.Draw(img)
        draw_scene(draw, w, h, entry["page"])

        # caption strip
        bar_top = int(h * 0.78)
        draw.rectangle([0, bar_top, w, h], fill=PAPER)
        draw.line([(0, bar_top), (w, bar_top)], fill=INK, width=4)
        draw.text((60, bar_top + 48), entry["caption"], font=caption_font, fill=INK)

        # page number + placeholder marker
        draw.text((60, 40), f"{entry['page']:02d}", font=number_font, fill=INK)
        label = "placeholder"
        bbox = draw.textbbox((0, 0), label, font=label_font)
        lw = bbox[2] - bbox[0]
        draw.rectangle([w - lw - 76, 44, w - 44, 96], fill=(255, 255, 255))
        draw.text((w - lw - 60, 52), label, font=label_font, fill=MUTED)

        out_path = ROOT / entry["image"]
        out_path.parent.mkdir(parents=True, exist_ok=True)
        img.save(out_path)
        print(f"wrote {out_path.relative_to(ROOT)}")


if __name__ == "__main__":
    main()
