# Development

How the site is put together, and how to change it.

## Setting up

```sh
make setup      # once: installs the gems into vendor/bundle
make serve      # http://127.0.0.1:4000/, rebuilt on every change
```

`make serve HOST=0.0.0.0 PORT=3000` makes the preview reachable from other
machines. `make` lists every task; the [README](../README.md) has the short
list.

The "Docs" links point to `/book/`, which only exists after `make book`. It
fetches the book from `asterinas/asterinas` the first time (into
`.asterinas/`), or builds from your own checkout with `ASTERINAS=path`.

## How a page is made

- **Two languages.** English pages are at the root, Chinese pages mirror
  them under `/zh/`. Each page is a small file (`index.html`,
  `zh/index.html`, ...) that names a layout; the layout reads the page's
  language and takes its text from `_data/`.
- **`_includes/lang.html`** sets the variables every template uses: `t` (the
  shared strings for this language, from `_data/i18n.yml`), `pre` (the URL
  prefix, `""` or `"/zh"`), and `alt` (the same page in the other language).
- **Layouts** (`_layouts/`): `default` (the frame: head, navigation, footer),
  `home`, `community`, `blog`, `post`, `redirect`.
- **Data** (`_data/`): `home.yml` (landing-page copy and figure labels),
  `community.yml` (Community page copy), `i18n.yml` (shared strings),
  `sponsors.yml`, `board.yml`. Every copy file has an `en` and a `zh` half.
- **Links** always go through `relative_url` (`{{ '/assets/x.png' |
  relative_url }}`), including in blog posts, so the site also works from a
  subfolder, as on a GitHub project page. `make check` catches a link that
  doesn't.

## JavaScript

The pages work without it; each script only adds to them.

| Script | Adds |
|---|---|
| `site.js` | The live GitHub star count (the page already carries the count from its last build, `_data/github.yml`), the phone menu, closing the language menu on a click elsewhere or Escape, the theme button (light or dark, remembered, and passed on to the book), copy buttons on code blocks. |
| `gallery.js` | The hero's screenshot wheel: thumbnails, arrows, keys and swipes bring another screenshot to the front. Without it, the first stays in front. |
| `innovations.js` | The innovation tabs. Without it, all three innovations show one after another. |
| `thanks.js` | The Community page's contributor tables, from `assets/data/thank-you.json`. |

## Common changes

- **Landing-page text:** edit `_data/home.yml`, in both halves.
- **The tagline or the hero's paragraph:** also update `title:`,
  `description:` and `image:` in `index.html` and `zh/index.html` (the browser
  tab, search results and link previews). If the tagline changed, run
  `make share-image` to redraw the preview pictures.
- **A blog post:** add `_posts/YYYY-MM-DD-slug.md` with `title:` and
  `author:` front matter (and `summary:` for the blog list, if the first
  paragraph doesn't serve). The URL is `/YYYY/MM/DD/slug.html`, as on the old
  site. Posts are in English. Old posts are historical: fix their links,
  not their wording.
- **A sponsor:** add an entry to `_data/sponsors.yml` (the file explains the
  fields) and its logo to `assets/sponsors/`.
- **A board member:** add an entry to `_data/board.yml`, then a portrait:
  generate it with the prompt in `tools/portraits/README.md` and run
  `make portrait SRC=drawing.png NAME=first-last`.
- **An organization in the contributor tables:** add an `[[org]]` block to
  `tools/thank-you/config.toml` and run `make thank-you-build`. How the
  analyzer works: `tools/thank-you/README.md`.
- **An innovation figure:** edit `_includes/fig-*.html` and its labels under
  `fig:` in `_data/home.yml`. Keep the rules in [design.md](design.md#figures).
- **An icon:** add `assets/icons/NAME.svg` and the same drawing as a
  `<symbol id="NAME">` in `assets/icons/sprite.svg`.

## Checking a change

- `make check` builds the site and fails on any broken internal link.
- Look at the change in both languages, in light and dark mode (the button
  beside the language menu, or `?theme=dark`), and at a phone width (390px)
  as well as a desktop one. The innovation section is the most sensitive
  to width: check it at 1161–1440px, where its text must fill the column
  without overflowing it, in Chinese too.
- If a change touches the design system, consider updating the style guide
  (`make serve-guide`).

## The Asterinas Book

The documentation is not in this repository. It is `book/` in
`asterinas/asterinas`, built with mdBook. This repository provides its theme
(`book-theme/`) and builds it with that theme for the published site; see
`book-theme/README.md` for installing the theme in the asterinas repository
itself.
