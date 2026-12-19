# Working on the Asterinas website

This repository is the website of Asterinas, a memory-safe, Linux-compatible
OS kernel in Rust: a Jekyll site (landing page, Thank-you page, blog) in
English and Chinese, plus the theme for the Asterinas Book (mdBook). Read
`README.md` for the layout and `docs/` for the reasoning behind it:
`docs/narrative.md` before changing copy, `docs/design.md` before changing
how anything looks.

## Commands

```sh
make setup            # install gems (once)
make serve            # preview at 127.0.0.1:4000; HOST=0.0.0.0 PORT=3000 to share it
make check            # build and check internal links: run before finishing
make book             # build the docs into _site/book (needs mdbook 0.5.2)
```

## Rules

**Copy**
- Every text change is made in both languages: each file in `_data/` has an
  `en` and a `zh` half. Chinese terms: Asterinas = 星绽, framekernel = 框内核,
  co-chair = 联合主席, member = 理事, board = 理事会.
- Asterinas is not production-ready: no download buttons, release badges or
  "get started" calls to action.
- Kernelets and Graft "will launch soon": no status badges, prototype links,
  paper links or performance figures for them.
- OSTD is "safe + unsafe Rust", never "unsafe Rust".
- Blog posts are historical: fix their links if needed, not their wording.

**Code**
- Every internal URL goes through `relative_url`, in templates and in posts:
  the site must work from a subfolder (it is published at
  `/new-asterinas-website/` today). `make check` enforces this.
- Colors, sizes and spacing come from `assets/css/tokens.css`. Write colors as
  `light-dark()` pairs. Aster blue is the brand; ember means unsafe code and
  nothing else.
- Pages must work without JavaScript; scripts only enhance them.
- The three innovation figures share a 600 × 440 frame and a one-line key,
  and stack applications › kernel › hardware. Their labels live in
  `_data/home.yml` under `fig:`.
- New icons go in `assets/icons/` and in `assets/icons/sprite.svg`.

**Checking**
- Look at every visual change in both languages, in light and dark mode,
  at phone (390px) and desktop widths. For the innovation tabs, also check
  1161–1440px, in Chinese, for overflow.
- The style guide (`style-guide/`, `make serve-guide`) is not published and
  lags the site. Update it only when asked.

**Repository**
- Never commit `idea.md`, `tmp.md` or `materials/`: local notes and
  unpublished papers (they are in `.gitignore`).
- `.claude/settings.json` turns off Claude Code's commit and PR attribution:
  commits carry no "Co-Authored-By" trailer.
