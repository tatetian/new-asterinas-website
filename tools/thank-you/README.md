# The Thank-you analyzer

This tool produces the data behind the "Thank you" part of the website's
Community page (`/community/` and `/zh/community/`). It reads the Git history
of the Asterinas repositories, works out who contributed how much, credits
that work to organizations where it can, and writes one JSON file that the
page renders.

It replaces the old [thank-you-dataset](https://github.com/asterinas/thank-you-dataset)
repository. It counts the same repositories with the same scoring rule, and
adds two things: organizations, and incremental updates.

## Quick start

```sh
# Everything: fetch the repositories, scan new commits, look up new emails
# on GitHub, and rebuild assets/data/thank-you.json.
GITHUB_TOKEN=... python3 tools/thank-you/thank_you.py update

# Rebuild the dataset from the saved state only (no network). Use this after
# editing config.toml, for example to add an organization.
python3 tools/thank-you/thank_you.py build

# List email domains by how much they contributed, and which organization
# each one maps to ("-" means none yet).
python3 tools/thank-you/thank_you.py domains
```

It needs Python 3.11 or later and Git, and nothing else. `GITHUB_TOKEN` is
optional, but without one GitHub allows only 60 API requests an hour. In CI
the workflow's built-in token is enough.

To reuse a clone you already have instead of fetching one, pass
`--repo-path asterinas/asterinas=/path/to/asterinas@origin/main`.

## How it works

Each nightly run does four steps.

1. **Fetch.** It keeps a bare clone of every counted repository in
   `tools/thank-you/.cache/`, which CI caches between runs, and fetches the
   new commits.
2. **Scan.** For each repository it reads the commits added to the default
   branch since the last run (`git log <last head>..<new head>`), skipping
   merge commits. For each commit it records the date it landed (the commit
   date, in UTC), a hash of the author's email, the email's domain, and the
   number of lines changed. If the branch was rewritten so that the last
   head is gone, the repository is rescanned from the start.
3. **Identify.** Each new email address is matched to a GitHub account by
   asking the GitHub API who authored one of its commits. An email can
   belong to only one account, and one account can own many emails, so a
   person who commits from several addresses is counted once.
   `users.noreply.github.com` addresses are matched without asking.
   **Commits from an address with no GitHub account are not counted.** Such
   an address is asked about again after 30 days, because people add
   addresses to their accounts later; once it is matched, its past commits
   count too.
4. **Build.** It computes the scores for five periods (all time and the past
   year, 6 months, 3 months and month) and writes
   `assets/data/thank-you.json`.

### Scoring

A person earns **one point per commit** and **one point per 50 lines
changed** (lines added plus lines deleted), summed over all counted
repositories. (The old dataset gave a point per 100 lines.) Two details keep
line counts honest:

- A moved or renamed file counts only for the lines that changed in it, not
  for the whole file deleted and added again.
- Lines in files matching `exclude.paths` in `config.toml` (lock files,
  generated assets) earn nothing. The commit itself still earns its point.

Accounts listed in `exclude.authors`, and every login ending in `[bot]`, are
not counted.

### Organizations

An email address belongs to an organization when its domain is one of the
organization's `domains` in `config.toml`, or a subdomain of one
(`stu.pku.edu.cn` belongs to `pku.edu.cn`).

Affiliations change, so organizations are credited **year by year**: a
person's work in a calendar year counts for every organization whose address
they committed with in that year. If there are several, the credit is split
evenly. Work in years where a person used no organization address goes to
"Independent or unknown". A commit from a personal address therefore still
counts for the person's organization, as long as they also committed with
that organization's address in the same year.

An organization's score is the sum of the credit it received, where each
commit is worth `1 + lines / 50` points, rounded at the end. A person's
score rounds down the line points over the whole period instead, as the old
dataset did. So the organization totals can differ slightly from the sum of
their members' scores.

Next to each person, the page shows the organizations of the latest year
they contributed in during the selected period.

To add an organization, add an `[[org]]` block to `config.toml` and run
`thank_you.py build`. Run `thank_you.py domains` to find domains that
aren't mapped yet. Public email providers (gmail.com, qq.com, outlook.com…)
should never be mapped.

### Manual fixes

Commits from an address with no GitHub account are left out (see
*Identify* above). If someone committed from an address that isn't on their
GitHub account and wants it counted, the best fix is for them to add the
address to their account. Otherwise,
find the address's hash in `state/identities.json` (the `name` field helps)
and map it to their login under `[aliases]` in `config.toml`:

```toml
[aliases]
"3f2a9c0e1b7d4e55" = "their-github-login"
```

## Files

| Path | What it holds | In Git? |
|---|---|---|
| `thank_you.py` | The tool | yes |
| `config.toml` | Repositories, scoring, exclusions, organizations, aliases | yes |
| `state/repos.json` | The last scanned head of each repository | yes |
| `state/commits.csv` | One row per counted commit: repository, SHA, date, email hash, email domain, lines changed | yes |
| `state/identities.json` | One entry per email hash: the latest author name, a sample commit, the GitHub account (or `null`), and when it was last checked | yes |
| `.cache/` | Bare clones of the repositories | no (cached in CI) |
| `../../assets/data/thank-you.json` | The dataset the page reads | yes |

The state files are committed so that each nightly run only does new work,
and so that every change to the numbers can be reviewed in Git history.
Email addresses themselves are never stored, only a 16-character SHA-256
prefix of each.

### The dataset

`assets/data/thank-you.json` has this shape (abridged):

```json
{
  "generated": "2026-12-19",
  "score": { "points_per_commit": 1, "lines_per_point": 50 },
  "repos": ["asterinas/asterinas", "..."],
  "orgs": { "pku": { "name": "Peking University", "name_zh": "北京大学", "url": "..." } },
  "people": { "u12345": { "name": "Jane Doe", "login": "janedoe", "id": 12345 } },
  "periods": {
    "all": {
      "since": null,
      "contributors": 131,
      "people": [ { "p": "u12345", "score": 420, "commits": 120, "lines": 30000, "orgs": ["pku"] } ],
      "orgs": [ { "id": "pku", "score": 4255, "people": 11, "members": ["u12345", "..."] },
                { "id": null, "score": 2213, "people": 96, "members": ["..."] } ]
    },
    "year": { "since": "2025-12-19", "...": "..." }
  }
}
```

People keys are `u<GitHub id>`, `@<login>` (an account known only by
login), or `h<email hash>` (no account). `orgs` rows are sorted by score,
with `null` ("Independent or unknown") last.

## Automation

`.github/workflows/thank-you.yml` runs `update` every night and on demand.
If the state or the dataset changed, it commits them to the default branch,
and the site deploy workflow (`.github/workflows/pages.yml`) then
republishes the site.
