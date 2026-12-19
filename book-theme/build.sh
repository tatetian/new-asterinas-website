#!/usr/bin/env bash
# Builds the Asterinas Book with this theme, without changing the checkout.
#
# usage: book-theme/build.sh ASTERINAS_CHECKOUT OUTPUT_DIR
#
# Copies ASTERINAS_CHECKOUT/book to a temporary folder, installs the theme
# there the way README.md describes, and builds it into OUTPUT_DIR. The book
# includes files from outside book/ (VERSION, osdk/...): the checkout's other
# top-level entries are linked in beside the copy, so a sparse checkout of
# book/ and osdk/ is enough. Set BOOK_SITE_URL to the path the book is served
# at (default /book/), for its 404 page. Needs
# mdbook and mdbook-mermaid, at the versions the asterinas repository pins
# (osdk/tools/docker/Dockerfile): mdbook 0.5.2, mdbook-mermaid 0.17.0.
#
# The website's CI and `make book` both use this script, and put the book in
# _site/book, where the website's "Docs" links point.
set -euo pipefail

if [ $# -ne 2 ] || [ ! -f "$1/book/book.toml" ]; then
  echo "usage: $0 ASTERINAS_CHECKOUT OUTPUT_DIR" >&2
  echo "(ASTERINAS_CHECKOUT must contain book/book.toml)" >&2
  exit 2
fi
repo="$(cd "$1" && pwd)"
mkdir -p "$2"
out="$(cd "$2" && pwd)"
theme="$(cd "$(dirname "$0")" && pwd)"

tmp="$(mktemp -d)"
trap 'rm -rf "$tmp"' EXIT
for entry in "$repo"/* "$repo"/.[!.]*; do
  [ -e "$entry" ] && [ "$(basename "$entry")" != book ] && ln -s "$entry" "$tmp/"
done
work="$tmp/book"
cp -R "$repo/book" "$work"

# 1. The theme's files go to book/theme/.
mkdir -p "$work/theme/fonts"
cp "$theme/asterinas.css" "$theme/asterinas.js" "$work/theme/"
cp "$theme/fonts/"* "$work/theme/fonts/"

# 2. Mermaid's scripts, which the asterinas repository doesn't commit.
(cd "$work" && mdbook-mermaid install . >/dev/null 2>&1)

# 3. book.toml uses the theme: Light by default, Navy for dark mode.
BOOK_SITE_URL="${BOOK_SITE_URL:-/book/}" python3 - "$work/book.toml" <<'EOF'
import os, re, sys, tomllib
path = sys.argv[1]
toml = open(path, encoding='utf-8').read()
toml = re.sub(r'(?m)^\[output\.html\]$', '[output.html]\nsite-url = "%s"' % os.environ['BOOK_SITE_URL'], toml, count=1)
for key, value in (('default-theme', '"light"'), ('preferred-dark-theme', '"navy"')):
    toml = re.sub(rf'(?m)^{key} = .*$', f'{key} = {value}', toml)
toml = re.sub(r'(?m)^additional-js = \[(.*)\]$',
              r'additional-css = ["theme/asterinas.css"]\nadditional-js = [\1, "theme/asterinas.js"]', toml)
html = tomllib.loads(toml)['output']['html']
if not (html.get('default-theme') == 'light' and html.get('preferred-dark-theme') == 'navy'
        and html.get('additional-css') == ['theme/asterinas.css']
        and 'theme/asterinas.js' in html.get('additional-js', [])):
    sys.exit('book-theme/build.sh: book.toml has changed shape; install the theme by hand (README.md)')
open(path, 'w', encoding='utf-8').write(toml)
EOF

mdbook build "$work" -d "$out"
echo "Built the Asterinas Book in $out"
