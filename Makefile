# Asterinas website · common development tasks. Run `make` to list them.
#
# Needs Ruby 3.2+ with Bundler (the site) and Python 3.11+ (the tools).
# `make book` also needs mdbook 0.5.2 and mdbook-mermaid 0.17.0, the versions
# the asterinas repository pins.

HOST      ?= 0.0.0.0
PORT      ?= 3000
BASEURL   ?=
ASTERINAS ?= .asterinas
SITE      := _site
JEKYLL    := bundle exec jekyll

.DEFAULT_GOAL := help
.PHONY: help setup serve serve-guide build book site check thank-you thank-you-build portrait share-image clean

help: ## List the tasks
	@echo "Usage: make TASK [VARIABLE=value ...]"
	@echo
	@awk 'BEGIN { FS = ":.*## " } /^[a-z-]+:.*## / { printf "  %-16s %s\n", $$1, $$2 }' $(MAKEFILE_LIST)
	@echo
	@echo "Variables: HOST=$(HOST) PORT=$(PORT) BASEURL=$(BASEURL) ASTERINAS=$(ASTERINAS)"

setup: ## Install the Ruby gems into vendor/bundle
	bundle config set --local path vendor/bundle
	bundle install

serve: ## Preview the site at HOST:PORT, rebuilding on every change
	$(JEKYLL) serve --host $(HOST) --port $(PORT) --config _config.yml

serve-guide: ## Preview the site with the style guide at /style-guide/
	$(JEKYLL) serve --host $(HOST) --port $(PORT) --config _config.yml,_config.style-guide.yml

build: ## Build the site into _site/ (BASEURL=/path to serve it from a subfolder)
	JEKYLL_ENV=production $(JEKYLL) build --baseurl "$(BASEURL)"

book: $(ASTERINAS)/book/book.toml ## Build the Asterinas Book into _site/book/, from ASTERINAS
	BOOK_SITE_URL="$(BASEURL)/book/" book-theme/build.sh $(ASTERINAS) $(SITE)/book

# Fetches the book (and the osdk/ files it includes) the first time.
$(ASTERINAS)/book/book.toml:
	git clone --depth 1 --filter=blob:none --sparse https://github.com/asterinas/asterinas.git $(ASTERINAS)
	git -C $(ASTERINAS) sparse-checkout set book osdk

site: ## Build everything CI publishes: the site, then the book
	$(MAKE) build
	$(MAKE) book

check: build ## Build the site and check its internal links
	python3 tools/check-links.py $(SITE) --baseurl "$(BASEURL)"

thank-you: ## Update the Thank-you data from the repositories (set GITHUB_TOKEN)
	python3 tools/thank-you/thank_you.py update

thank-you-build: ## Rebuild the Thank-you data from the saved state, offline
	python3 tools/thank-you/thank_you.py build

portrait: ## Export a generated portrait: make portrait SRC=drawing.png NAME=jane-doe
	@test -n "$(SRC)" -a -n "$(NAME)" || { echo "usage: make portrait SRC=drawing.png NAME=jane-doe"; exit 2; }
	python3 tools/portraits/export.py "$(SRC)" assets/portraits/$(NAME).webp

share-image: ## Redraw the link-preview pictures from the tagline (needs Playwright)
	python3 tools/share-image/share_image.py

clean: ## Remove the built site, caches and the fetched asterinas checkout
	rm -rf $(SITE) .jekyll-cache .jekyll-metadata .asterinas
