# The design

The visual system: minimalist, solid, light-first with a dark theme, and one
brand color used with confidence. All of it is plain CSS in `assets/css/`:

| File | Holds |
|---|---|
| `tokens.css` | Every color, type size, space, radius and duration, as custom properties. Change a value here, not in a component. |
| `fonts.css` | The self-hosted fonts. |
| `components.css` | Shared components: type styles, buttons, bands, the navigation, the innovation tabs, the gallery, the board, the language menu, the theme button. |
| `figure.css` | The diagrams' classes (`f-*`). |
| `site.css` | Page layouts. |

The style guide (`style-guide/`) shows the system with live examples. It is
not published; see it with `make serve-guide`, at `/style-guide/` and
`/style-guide/zh/`. It predates the latest rounds of changes (the board, the
gallery arrows, the language menu, Graft), so where it and the site differ,
the site is right.

## Color

- **Aster blue `#1937FF`**, the logo's blue, is the brand. It fills
  primary buttons and marks key words (`<mark>` in headings and leads).
  Large fields (the hero band) use the darker `--aster-field`, `#1B2CA8`
  (`#16238C` in dark mode): the logo's blue glares when it fills a screen.
  `--aster-line` is the stroke version, lightened to `#5A72FF` in dark mode so
  it keeps 3:1 contrast.
- **Ember `#FF6A1A`** means unsafe code, and nothing else. In the figures,
  OSTD and other places where unsafe Rust may appear are ember; safe Rust is
  blue.
- **Neutrals** are `--paper`, `--ink` and their steps. Every color is written
  `light-dark(light, dark)`, so one property serves both themes. The theme
  follows the operating system until a reader picks the other one with the
  button beside the language menu.

## Type

- **Instrument Sans** for everything, **JetBrains Mono** for code, and
  **Instrument Serif** (italic) for set-piece quotes only. All self-hosted:
  Google Fonts is unreliable in mainland China.
- Chinese text uses the system's Chinese UI font (PingFang SC, Microsoft
  YaHei, Noto Sans CJK SC). "Instrument Sans ZH" is the same Latin font
  minus the punctuation Chinese sets full-width. Chinese display sizes step
  down a little, and headings never break inside a word
  (`word-break: keep-all`; mark break points with `<wbr>`).

## Layout and widths

Content is at most 1200px wide, prose 680px. The site is designed for every
width; these are the widths where layouts change:

| Width | What changes |
|---|---|
| ≥ 1161px | Innovation panels: text left, diagram right, both starting at the tab row's edge; the text column fills down to the diagram's bottom. |
| ≤ 1160px | Innovation text stacks above its diagram. |
| ≤ 960px | The four features go two by two. |
| ≤ 760px | The navigation collapses into the phone menu (a container query on the bar); the gallery shows one screenshot at a time, without arrows. |
| ≤ 700px | Roadmap steps and the contributor tables stack. |
| ≤ 600px | Innovation tabs split the row in thirds, icon above name; board entries become rows; body type is 16px and the bar 56px tall. |

## Components worth knowing

- **Innovation tabs** (`.inno`, `assets/js/innovations.js`). ARIA tabs with a
  sliding indicator, arrow-key navigation, and `#framekernel`, `#kernelets`,
  `#graft` links that select a tab. Without JavaScript every panel shows.
- **Screenshot gallery** (`.gallery`, `assets/js/gallery.js`). A wheel of
  Asterinas NixOS screenshots; the neighbors carry round arrows as a hint
  that they're clickable. One caption above says what the gallery shows;
  single screenshots have none, as they speak for themselves.
- **Language menu** (`.lang-menu`). A globe button that names no language
  (so it favors none); it opens a list of every language, each in its own
  name, the current one checked. A native `<details>`, so it works without
  JavaScript.
- **Board** (`_includes/board.html`). Co-chairs larger than members.
  Portraits are square and uncropped; in dark mode each sits on a light card.

## Figures

The three innovation diagrams are inline SVG templates,
`_includes/fig-framekernel.html`, `fig-kernelet.html` and `fig-graft.html`.
Their text comes from `_data/home.yml` (`fig:`), so they are translated
like the rest of the page.

- All three share one frame, 600 × 440, so they stand the same height.
- Layers stack in one order: applications on top, then the kernel, then
  hardware. The framekernel and Kernelets figures both show the Asterinas
  kernel above OSTD.
- Blue for safe Rust, ember for code that may be unsafe, gray for hardware.
- Each figure has a one-line key (`_includes/fig-key.html`), not a legend
  paragraph.
- On phones a figure keeps its size and scrolls sideways rather than
  shrinking its text.

## Icons

`assets/icons/`: one SVG per icon, plus `sprite.svg`, which holds them all as
`<symbol>`s; pages use the sprite (`{% include icon.html name="..." %}`). An
icon is a 24 × 24 outline, stroke 1.5, round caps and joins, drawn in
`currentColor`. Add a new icon to both the folder and the sprite.

## Portraits

Board portraits are pen-and-ink drawings, all in Aster blue on white,
generated from a photo with the prompt in `tools/portraits/README.md`, then
exported with `make portrait` (512 × 512, transparent WebP, about 46 KB).
Photos were rejected for a consistent, drawn look; portraits generated by
code were rejected as unattractive.
