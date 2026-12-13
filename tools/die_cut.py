"""Turn a transparent PNG into a die-cut sticker: trimmed, white edge, WebP.

    python tools/die_cut.py <in.png> <out.webp> [--max 320] [--edge 0.028]

Needs Pillow. Every file in public/stickers and public/vuggies was made with it,
so new stickers match the old ones.
"""
import argparse

from PIL import Image, ImageChops, ImageFilter

SCALE = 2  # work at 2x so the edge comes out smooth


def die_cut(src: str, out: str, max_side: int, edge: float) -> tuple[int, int]:
    art = Image.open(src).convert("RGBA")
    art = art.crop(art.getchannel("A").point(lambda a: 255 if a > 24 else 0).getbbox())
    ratio = max_side * SCALE / max(art.size)
    art = art.resize((round(art.width * ratio), round(art.height * ratio)), Image.LANCZOS)

    px = max(2, round(max(art.size) * edge))
    pad = px + 4
    canvas = Image.new("RGBA", (art.width + pad * 2, art.height + pad * 2))
    canvas.paste(art, (pad, pad), art)

    # Grow the alpha channel outwards in small round-ish steps.
    mask = canvas.getchannel("A")
    for _ in range(px):
        mask = mask.filter(ImageFilter.MaxFilter(3))
    mask = mask.filter(ImageFilter.GaussianBlur(px * 0.6)).point(lambda a: min(255, max(0, (a - 96) * 5)))
    mask = ImageChops.lighter(mask, canvas.getchannel("A"))

    white = Image.new("RGBA", canvas.size, (255, 255, 255, 0))
    white.putalpha(mask)
    white.alpha_composite(canvas)
    final = white.resize((white.width // SCALE, white.height // SCALE), Image.LANCZOS)
    final.save(out, "WEBP", quality=86, method=6)
    return final.size


if __name__ == "__main__":
    p = argparse.ArgumentParser()
    p.add_argument("src")
    p.add_argument("out")
    p.add_argument("--max", type=int, default=320)
    p.add_argument("--edge", type=float, default=0.028)
    a = p.parse_args()
    print(a.out, *die_cut(a.src, a.out, a.max, a.edge))
