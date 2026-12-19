"""Turn a generated board portrait into the file the website shows.

usage: python3 tools/portraits/export.py GENERATED.png assets/portraits/NAME.webp

The drawing is cropped to a square, resized to 512×512 (enough for the
largest portrait on the page at 2× pixel density) and its white paper made
transparent: each pixel keeps how much ink it holds as alpha, read from the
red channel, where Aster-blue ink and white paper differ most. The drawing
then sits straight on a light page, or on the light card a dark page gives it.

Needs Pillow: pip install pillow
"""
import sys

from PIL import Image

SIZE = 512
INK = (0x19, 0x37, 0xFF)   # Aster blue, the prompt's only ink color
PAPER_R, INK_R = 250, INK[0]


def export(src, out):
    im = Image.open(src).convert('RGB')
    w, h = im.size
    s = min(w, h)
    im = im.crop(((w - s) // 2, (h - s) // 2, (w + s) // 2, (h + s) // 2))
    im = im.resize((SIZE, SIZE), Image.LANCZOS)
    scale = 255 / (PAPER_R - INK_R)
    alpha = im.getchannel('R').point(lambda v: max(0, min(255, round((PAPER_R - v) * scale))))
    ink = Image.new('RGBA', (SIZE, SIZE), INK + (0,))
    ink.putalpha(alpha)
    ink.save(out, 'WEBP', quality=86, alpha_quality=70, method=6)


if __name__ == '__main__':
    if len(sys.argv) != 3:
        sys.exit(__doc__)
    export(sys.argv[1], sys.argv[2])
