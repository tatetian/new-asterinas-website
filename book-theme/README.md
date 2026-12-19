# The Asterinas Book theme

The documentation at `asterinas.github.io/book/` is built by the
`asterinas/asterinas` repository, from `book/` with mdBook, and published to
the `asterinas/book` repository (`.github/workflows/publish_website.yml`).
This folder holds a theme that makes the book match the website: the same
typefaces, colors, code blocks and logo, plus a link back to the website in
the menu bar. This website's own CI also builds the book with the theme, so
its preview has working docs (`build.sh`, below).

It restyles two of mdBook's built-in themes, **Light** (the new default) and
**Navy** (the dark one). The other built-in themes are left as they are.
It was made for mdBook 0.5.2, the version the repository's Docker image
installs.

## Installing it in `asterinas/asterinas`

1. Copy this folder's files into `book/theme/`:

   ```
   book/theme/asterinas.css
   book/theme/asterinas.js
   book/theme/fonts/fonts.css
   book/theme/fonts/*.woff2
   book/theme/fonts/OFL-*.txt
   ```

   mdBook treats `theme/fonts/fonts.css` as a replacement for its own fonts
   (Open Sans and Source Code Pro), so the book stops loading those.

2. In `book/book.toml`, change `[output.html]` to:

   ```toml
   [output.html]
   default-theme = "light"
   preferred-dark-theme = "navy"
   additional-css = ["theme/asterinas.css"]
   additional-js = ["mermaid.min.js", "mermaid-init.js", "theme/asterinas.js"]
   ```

   Readers whose system is set to dark mode get Navy, as before; everyone
   else now gets Light.

3. Build as usual (`cd book && make`) and check a few pages.

## Notes

- `fonts/fonts.css` uses mdBook's `{{ resource "..." }}` helper. mdBook 0.5
  adds a content hash to the font file names, and the helper writes the
  hashed names into the CSS. A plain `url(...)` would point to files that
  don't exist.
- The fonts are the website's self-hosted ones, Latin only. Chinese text
  falls back to the system's UI font, as on the website.
- The logo mark in the menu bar is an inline SVG in `asterinas.css`, so the
  theme needs no image files.
- The menu bar's "Website" link goes to the site the book is served under:
  the folder above `/book/` (so `asterinas.github.io/book/` links to
  `asterinas.github.io/`). Served anywhere else, as by `mdbook serve`, it
  links to `https://asterinas.github.io/`.
- `build.sh` builds the book with this theme without touching the asterinas
  checkout: `book-theme/build.sh ASTERINAS_CHECKOUT OUTPUT_DIR`. This
  website's CI and `make book` use it to put the book in `_site/book`, which
  `_config.yml` keeps across Jekyll rebuilds (`keep_files`).
- mdbook-mermaid 0.17.0's `mermaid-init.js` looks for mdBook's theme buttons
  by their old ids and logs an error with mdBook 0.5; the diagrams still
  render. This is upstream, not the theme.
