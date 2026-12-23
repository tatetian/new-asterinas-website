# The Asterinas website

The website of [Asterinas](https://github.com/asterinas/asterinas), a
memory-safe, Linux-compatible OS kernel in Rust. It has a landing page, a
Thank-you page, a blog and the Asterinas Book, in English (`/`) and Chinese
(`/zh/`). The site is built with [Jekyll](https://jekyllrb.com/), the book with
[mdBook](https://rust-lang.github.io/mdBook/), and both are published with
GitHub Pages.

## Quick start

You need Ruby 3.2 or later with Bundler, and Python 3.11 or later.

```sh
make setup    # install the gems (once)
make serve    # preview at http://127.0.0.1:4000/
```

## Tasks

| Command | Does |
|---|---|
| `make serve` | Preview the site, rebuilt on every change. `HOST=0.0.0.0 PORT=3000` to change where. |
| `make serve-guide` | The same, with the style guide at `/style-guide/`. |
| `make build` | Build the site into `_site/`. `BASEURL=/path` to serve it from a subfolder. |
| `make book` | Build the Asterinas Book into `_site/book/` with this site's theme. Fetches `asterinas/asterinas` the first time; `ASTERINAS=path` uses your checkout. Needs mdbook 0.5.2 and mdbook-mermaid 0.17.0. |
| `make site` | Build the site, then the book: what CI publishes. |
| `make check` | Build the site and check its internal links. |
| `make thank-you` | Update the Thank-you page's data from Git (set `GITHUB_TOKEN`). |
| `make thank-you-build` | Rebuild that data from the saved state, offline. |
| `make portrait SRC=… NAME=…` | Turn a generated board portrait into `assets/portraits/NAME.webp`. |
| `make share-image` | Redraw the link-preview pictures from the tagline. Needs Playwright for Python. |
| `make clean` | Remove what the other tasks built or fetched. |

## What's where

| Path | What it is |
|---|---|
| `index.html`, `thank-you.html`, `blog.html`, `zh/` | The pages, in English and Chinese. Their text is in `_data/`. |
| `_data/` | The copy (`home.yml`, `thanks.yml`, shared strings in `i18n.yml`), sponsors and the board. |
| `_layouts/`, `_includes/` | Templates, including the innovation figures (`_includes/fig-*.html`). |
| `_posts/` | Blog posts. |
| `assets/` | CSS, scripts, fonts, icons, logos, portraits, screenshots, images. |
| `book-theme/` | The Asterinas Book's theme, and the script that builds the book with it. |
| `style-guide/` | The visual style guide (not published; `make serve-guide`). |
| `tools/` | The Thank-you analyzer, the portrait export, the link checker. |
| `redirects/` | Old URLs that forward to new ones. |
| `docs/` | Notes about the website: narrative, design, development, deployment. |

## Publishing

Every push to `main` publishes the site (`.github/workflows/pages.yml`), and
a nightly job refreshes the Thank-you data
(`.github/workflows/thank-you.yml`). See
[docs/deployment.md](docs/deployment.md).

## More

The [docs](docs/README.md) explain the site's narrative, design and
structure, and list its open questions.
