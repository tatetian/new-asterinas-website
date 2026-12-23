# Deployment

The site is built and published by GitHub Actions, with GitHub Pages.

## Workflows

**`.github/workflows/pages.yml` — Deploy the website.** Runs on every push
to `main`, on demand (*Actions › Deploy the website › Run workflow*), and
after each nightly Thank-you update. It:

1. looks up the kernel repository's star count and writes it to
   `_data/github.yml`, so the GitHub buttons are right even for visitors
   whose browser can't reach GitHub's API (rate-limited or blocked); the
   count is refreshed at least nightly, by the deploy that follows the
   Thank-you update;
2. builds the site with Jekyll (`make build`), with the base path GitHub
   Pages reports: empty for a user site such as `asterinas.github.io`,
   `/<repository>` for a project site;
3. checks out `book/` and `osdk/` from the latest `asterinas/asterinas`, and
   builds the Asterinas Book with this repository's theme into `_site/book`
   (`make book`, with mdbook 0.5.2 and mdbook-mermaid 0.17.0, the versions
   the asterinas repository pins);
4. checks every internal link (`tools/check-links.py`), and stops if one is
   broken;
5. publishes `_site`.

**`.github/workflows/thank-you.yml` — Thank-you data.** Runs every night at
02:17 Beijing time. It updates the contribution data
(`python3 tools/thank-you/thank_you.py update`), commits it to `main` if it
changed, and the deploy workflow then republishes the site. A commit made
with the workflow's own token can't trigger a push workflow, hence the
deploy workflow's `workflow_run` trigger.

## Repository settings

One setting is needed: *Settings › Pages › Build and deployment › Source:
GitHub Actions*. The workflows declare the permissions they need, so the
default workflow permissions can stay read-only. If Pages wasn't enabled
when a workflow ran, its deploy fails at "configure-pages"; enable Pages,
then re-run the workflow.

## Where it is published

- **Now:** `tatetian/new-asterinas-website`, a project site at
  `https://tatetian.github.io/new-asterinas-website/`, while the design is
  reviewed.
- **Later:** to replace `asterinas.github.io`, the repository's content
  moves to (or replaces) the `asterinas/asterinas.github.io` repository,
  whose Pages source is also set to GitHub Actions. In the site,
  only `links.source` in `_config.yml` (this repository's address) needs to
  change; the base path becomes empty.

  Today `asterinas.github.io/book/` is served by a separate repository,
  `asterinas/book`, which the asterinas repository's CI publishes to. When
  this site moves, choose one source for `/book/`:
  - keep `asterinas/book` and drop the book steps from `pages.yml` (both
    would otherwise claim `/book/`), and install the theme in the asterinas
    repository instead (`book-theme/README.md`); or
  - keep building the book here and retire `asterinas/book`.

## Old URLs

Blog posts keep their old URLs (`/YYYY/MM/DD/slug.html`). Other old
pages forward to their new ones (`redirects/`): `/blog.html`, and
`/contributors.html` and `/thank-you/`, both now part of `/community/`.
