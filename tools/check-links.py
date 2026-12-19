"""Check the built site for broken internal links.

usage: python3 tools/check-links.py [SITE_DIR] [--baseurl /PATH]

Reads every page of the built site (default _site/) except the Asterinas
Book, and checks that each link, image, script, stylesheet and srcset that
stays on the site points to a file that exists. A link must also carry the
site's base path, so that the site still works when it is served from a
subfolder (a GitHub project page, /new-asterinas-website/): a link written as
/assets/... instead of through `relative_url` fails here. Links into /book/
are checked only when the book was built (`make book`).

Standard library only. Exits with status 1 if any link is broken.
"""
import argparse
import os
import sys
from html.parser import HTMLParser
from urllib.parse import unquote, urljoin, urlsplit

ATTRS = {'href', 'src', 'poster', 'srcset', 'data-src'}


class Links(HTMLParser):
    def __init__(self):
        super().__init__()
        self.links = []

    def handle_starttag(self, tag, attrs):
        for name, value in attrs:
            if name not in ATTRS or not value:
                continue
            if tag == 'link' and name == 'href' and ('alternate' in dict(attrs).get('rel', '')):
                continue    # rel=alternate links name absolute URLs on purpose
            values = [v.strip().split(' ')[0] for v in value.split(',')] if name == 'srcset' else [value]
            self.links += [(tag, v) for v in values if v]


def target_file(site, path):
    """The file a URL path is served from, or None."""
    local = os.path.join(site, unquote(path).lstrip('/'))
    for candidate in (local, os.path.join(local, 'index.html'), local + '.html'):
        if os.path.isfile(candidate):
            return candidate
    return None


def main():
    ap = argparse.ArgumentParser(description=__doc__.split('\n\n')[0])
    ap.add_argument('site', nargs='?', default='_site')
    ap.add_argument('--baseurl', default='', help='the base path the site was built with, e.g. /new-asterinas-website')
    args = ap.parse_args()
    site, base = args.site.rstrip('/'), args.baseurl.rstrip('/')
    has_book = os.path.isdir(os.path.join(site, 'book'))

    broken, pages, checked = [], 0, 0
    for root, dirs, files in os.walk(site):
        if os.path.relpath(root, site) == '.':
            dirs[:] = [d for d in dirs if d != 'book']
        for name in files:
            if not name.endswith('.html'):
                continue
            file = os.path.join(root, name)
            page_url = base + '/' + os.path.relpath(file, site).replace(os.sep, '/')
            parser = Links()
            parser.feed(open(file, encoding='utf-8').read())
            pages += 1
            for tag, link in parser.links:
                url = urlsplit(link)
                if url.scheme or url.netloc or link.startswith(('#', 'mailto:', 'javascript:', 'data:')):
                    continue
                path = urlsplit(urljoin(page_url, link)).path
                checked += 1
                if base and not (path == base or path.startswith(base + '/')):
                    broken.append((file, link, 'is missing the base path ' + base))
                    continue
                rest = path[len(base):] or '/'
                if rest.startswith('/book/') and not has_book:
                    continue
                if not target_file(site, rest):
                    broken.append((file, link, 'points to nothing'))

    for file, link, why in broken:
        print(f'{os.path.relpath(file, site)}: {link} {why}')
    print(f'{pages} pages, {checked} internal links, {len(broken)} broken'
          + ('' if has_book else ' (links into /book/ not checked: the book was not built)'))
    sys.exit(1 if broken else 0)


if __name__ == '__main__':
    main()
