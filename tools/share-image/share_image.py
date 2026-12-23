#!/usr/bin/env python3
"""Draw the pictures that link previews show: the logo and the tagline on the
hero's blue, 1200 x 630, one per language. The tagline comes from
_data/home.yml. Run it from anywhere: `make share-image`.

Needs Playwright for Python with Chromium, and a Chinese font."""

import re
from pathlib import Path

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[2]
LOGOS = {"en": "asterinas-wordmark-white.svg", "zh": "asterinas-wordmark-zh-white.svg"}

PAGE = """<!doctype html><html lang="{lang}" data-theme="light"><meta charset="utf-8">
<link rel="stylesheet" href="{css}/fonts.css"><link rel="stylesheet" href="{css}/tokens.css">
<link rel="stylesheet" href="{css}/components.css">
<style>
  body {{ display: flex; flex-direction: column; justify-content: space-between; width: 1200px; height: 630px;
         padding: 72px 80px 76px; background: var(--aster-field); color: var(--on-aster); }}
  img {{ width: 300px; align-self: flex-start; }}
  h1 {{ font-size: {size}px; }}
</style><img src="{logo}" alt=""><h1 class="t-display">{title}</h1></html>"""


def main():
    copy = (ROOT / "_data/home.yml").read_text(encoding="utf-8")
    titles = dict(re.findall(r'^(en|zh):\n  title: "(.*)"$', copy, re.M))
    assets = (ROOT / "assets").as_uri()
    with sync_playwright() as p:
        browser = p.chromium.launch()
        for lang, logo in LOGOS.items():
            source = ROOT / f"tools/share-image/.{lang}.html"
            out = ROOT / f"assets/images/share-{lang}.png"
            source.write_text(PAGE.format(
                lang="zh-CN" if lang == "zh" else lang, css=f"{assets}/css", logo=f"{assets}/logos/{logo}",
                title=titles[lang], size=88 if lang == "zh" else 96), encoding="utf-8")
            try:
                page = browser.new_page(viewport={"width": 1200, "height": 630})
                page.goto(source.as_uri())
                page.evaluate("document.fonts.ready")
                page.screenshot(path=out)
            finally:
                source.unlink()
            print(out.relative_to(ROOT))
        browser.close()


if __name__ == "__main__":
    main()
