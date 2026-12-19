#!/usr/bin/env python3
"""Asterinas Thank-you analyzer.

Counts contributions to the Asterinas repositories from their Git history,
matches commit emails to GitHub accounts and to organizations, and writes the
dataset that the website's Thank-you page reads. The design and every rule are
explained in README.md, next to this file.

Standard library only (Python 3.11+). Commands:

    thank_you.py update    fetch the repositories, scan new commits, resolve
                           new emails to GitHub accounts, rebuild the dataset
    thank_you.py build     rebuild the dataset from the saved state only
    thank_you.py domains   list email domains by contribution, to help
                           maintain the organization list in config.toml
"""

from __future__ import annotations

import argparse
import csv
import datetime as dt
import fnmatch
import hashlib
import json
import os
import re
import subprocess
import sys
import tomllib
import urllib.error
import urllib.request
from collections import defaultdict
from pathlib import Path

HERE = Path(__file__).resolve().parent
SITE_ROOT = HERE.parent.parent
STATE = HERE / "state"
DEFAULT_CACHE = HERE / ".cache"
DEFAULT_OUT = SITE_ROOT / "assets" / "data" / "thank-you.json"
COMMIT_FIELDS = ["repo", "sha", "date", "email", "domain", "lines"]
NOREPLY = re.compile(r"^(?:(\d+)\+)?([A-Za-z0-9-]+)@users\.noreply\.github\.com$")
PERIODS = [("all", None), ("year", 365), ("6m", 182), ("3m", 91), ("1m", 30)]


def log(*args):
    print(*args, file=sys.stderr)


# ── Configuration ──────────────────────────────────────────────

def load_config(path: Path) -> dict:
    with open(path, "rb") as f:
        cfg = tomllib.load(f)
    cfg.setdefault("source", {})
    cfg.setdefault("score", {})
    cfg.setdefault("exclude", {})
    cfg.setdefault("org", [])
    cfg.setdefault("aliases", {})
    cfg["score"].setdefault("points_per_commit", 1)
    cfg["score"].setdefault("lines_per_point", 100)
    ids = [o["id"] for o in cfg["org"]]
    if len(ids) != len(set(ids)):
        sys.exit("config: organization ids must be unique")
    return cfg


def domain_index(cfg: dict) -> dict[str, str]:
    """Maps an email domain to an organization id."""
    index = {}
    for org in cfg["org"]:
        for d in org.get("domains", []):
            index[d.lower()] = org["id"]
    return index


def org_of(domain: str, index: dict[str, str]) -> str | None:
    """A domain belongs to an organization if it equals one of the
    organization's domains or is a subdomain of one (stu.pku.edu.cn)."""
    parts = domain.split(".")
    for i in range(len(parts) - 1):
        hit = index.get(".".join(parts[i:]))
        if hit:
            return hit
    return None


# ── State ──────────────────────────────────────────────────────

def email_key(email: str) -> str:
    """Emails are never stored; a short hash identifies them instead."""
    return hashlib.sha256(email.strip().lower().encode()).hexdigest()[:16]


def read_json(path: Path, default):
    if path.exists():
        with open(path, encoding="utf-8") as f:
            return json.load(f)
    return default


def write_json(path: Path, data, compact=False):
    path.parent.mkdir(parents=True, exist_ok=True)
    tmp = path.with_suffix(path.suffix + ".tmp")
    with open(tmp, "w", encoding="utf-8") as f:
        if compact:
            json.dump(data, f, ensure_ascii=False, separators=(",", ":"), sort_keys=False)
        else:
            json.dump(data, f, ensure_ascii=False, indent=1, sort_keys=True)
        f.write("\n")
    tmp.replace(path)


def read_commits() -> list[dict]:
    path = STATE / "commits.csv"
    if not path.exists():
        return []
    with open(path, newline="", encoding="utf-8") as f:
        rows = list(csv.DictReader(f))
    for r in rows:
        r["lines"] = int(r["lines"])
    return rows


def write_commits(rows: list[dict]):
    STATE.mkdir(parents=True, exist_ok=True)
    rows.sort(key=lambda r: (r["repo"], r["date"], r["sha"]))
    tmp = STATE / "commits.csv.tmp"
    with open(tmp, "w", newline="", encoding="utf-8") as f:
        w = csv.DictWriter(f, fieldnames=COMMIT_FIELDS, lineterminator="\n")
        w.writeheader()
        w.writerows(rows)
    tmp.replace(STATE / "commits.csv")


# ── GitHub API ─────────────────────────────────────────────────

class RateLimited(Exception):
    pass


class GitHub:
    def __init__(self, token: str | None, budget: int):
        self.token = token
        self.budget = budget
        self.used = 0

    def get(self, url: str):
        if self.used >= self.budget:
            raise RateLimited(f"request budget of {self.budget} spent")
        self.used += 1
        req = urllib.request.Request(url, headers={
            "Accept": "application/vnd.github+json",
            "User-Agent": "asterinas-thank-you-analyzer",
            "X-GitHub-Api-Version": "2022-11-28",
        })
        if self.token:
            req.add_header("Authorization", f"Bearer {self.token}")
        try:
            with urllib.request.urlopen(req, timeout=30) as resp:
                return json.load(resp), resp.headers
        except urllib.error.HTTPError as e:
            if e.code in (403, 429) and e.headers.get("X-RateLimit-Remaining") == "0":
                raise RateLimited("GitHub API rate limit reached") from e
            if e.code in (404, 409, 422):
                return None, e.headers
            raise

    def paged(self, url: str):
        while url:
            data, headers = self.get(url)
            if data is None:
                return
            yield from data
            url = None
            for part in (headers.get("Link") or "").split(","):
                if 'rel="next"' in part:
                    url = part[part.index("<") + 1:part.index(">")]


def discover_repos(cfg: dict, gh: GitHub | None) -> list[str]:
    src = cfg["source"]
    repos = set(src.get("include", []))
    org = src.get("org")
    if org and gh:
        try:
            for r in gh.paged(f"https://api.github.com/orgs/{org}/repos?type=public&per_page=100"):
                if not r.get("fork") and not r.get("archived") and not r.get("private"):
                    repos.add(r["full_name"])
        except (RateLimited, urllib.error.URLError) as e:
            log(f"note: could not list the repositories of {org} ({e}); using config and saved state")
    repos.update(read_json(STATE / "repos.json", {}).keys())
    exclude = set(src.get("exclude", []))
    return sorted(r for r in repos if r not in exclude)


# ── Git ────────────────────────────────────────────────────────

def git(gitdir: Path, *args: str, check=True) -> str:
    out = subprocess.run(["git", "-C", str(gitdir), *args], capture_output=True, text=True,
                         encoding="utf-8", errors="replace")
    if check and out.returncode != 0:
        raise RuntimeError(f"git {' '.join(args)} failed in {gitdir}: {out.stderr.strip()}")
    return out.stdout


def ensure_clone(repo: str, cache: Path, local: dict[str, tuple[Path, str]]) -> tuple[Path, str]:
    """Returns (git directory, ref to count). Uses a local clone when one is
    given with --repo-path, otherwise keeps a bare mirror in the cache."""
    if repo in local:
        return local[repo]
    path = cache / (repo.replace("/", "__") + ".git")
    url = f"https://github.com/{repo}.git"
    if path.exists():
        git(path, "fetch", "--quiet", "--prune", "--force", "origin", "+refs/heads/*:refs/heads/*")
    else:
        cache.mkdir(parents=True, exist_ok=True)
        subprocess.run(["git", "clone", "--quiet", "--bare", url, str(path)], check=True)
    ref = git(path, "symbolic-ref", "HEAD").strip()  # the default branch
    return path, ref


def renamed_to(path: str) -> str:
    """The new path of a rename in --numstat output: "a/{b => c}/d" or "a => b"."""
    if " => " not in path:
        return path
    if "{" in path:
        pre, rest = path.split("{", 1)
        mid, post = rest.split("}", 1)
        new = mid.split(" => ", 1)[1]
        return (pre + new + post).replace("//", "/")
    return path.split(" => ", 1)[1]


def scan(gitdir: Path, ref: str, since: str | None, exclude_paths: list[str]):
    """Yields (sha, date, email, name, lines) for every non-merge commit
    reachable from `ref` and not from `since`. Returns the head and whether
    the history had to be rescanned from the start."""
    head = git(gitdir, "rev-parse", ref).strip()
    full = True
    rng = head
    if since:
        if since == head:
            return head, False, []
        ok = subprocess.run(["git", "-C", str(gitdir), "merge-base", "--is-ancestor", since, head]).returncode == 0
        if ok:
            rng, full = f"{since}..{head}", False
    # -M: a moved file counts only the lines that changed, not the whole file twice.
    out = git(gitdir, "log", "--no-merges", "-M", "--format=%x00%H%x1f%ae%x1f%an%x1f%cI", "--numstat", rng)
    commits = []
    for chunk in out.split("\x00")[1:]:
        head_line, _, body = chunk.partition("\n")
        sha, email, name, date = head_line.split("\x1f")
        lines = 0
        for row in body.splitlines():
            parts = row.split("\t")
            if len(parts) != 3:
                continue
            added, deleted, path = parts
            path = renamed_to(path)
            if added == "-" or any(fnmatch.fnmatch(path, p) for p in exclude_paths):
                continue
            lines += int(added) + int(deleted)
        day = dt.datetime.fromisoformat(date).astimezone(dt.timezone.utc).date().isoformat()
        commits.append((sha, day, email, name, lines))
    return head, full, commits


# ── Update ─────────────────────────────────────────────────────

def update(args, cfg):
    token = os.environ.get("GITHUB_TOKEN") or None
    gh = None if args.no_api else GitHub(token, args.api_budget)
    local = {}
    for spec in args.repo_path or []:
        name, _, rest = spec.partition("=")
        path, _, ref = rest.partition("@")
        local[name] = (Path(path).resolve(), ref or "HEAD")

    repos_state = {} if args.rebuild else read_json(STATE / "repos.json", {})
    rows = [] if args.rebuild else read_commits()
    idents = read_json(STATE / "identities.json", {})
    exclude_paths = cfg["exclude"].get("paths", [])

    for repo in discover_repos(cfg, gh):
        try:
            gitdir, ref = ensure_clone(repo, Path(args.cache), local)
        except (subprocess.CalledProcessError, RuntimeError) as e:
            log(f"skip {repo}: {e}")
            continue
        since = repos_state.get(repo, {}).get("head")
        head, full, commits = scan(gitdir, ref, since, exclude_paths)
        if full:
            rows = [r for r in rows if r["repo"] != repo]
        known = {(r["repo"], r["sha"]) for r in rows} if not full else set()
        added = 0
        for sha, day, email, name, lines in commits:
            if (repo, sha) in known:
                continue
            key = email_key(email)
            domain = email.rsplit("@", 1)[-1].strip().lower()
            rows.append({"repo": repo, "sha": sha, "date": day, "email": key, "domain": domain, "lines": lines})
            added += 1
            ident = idents.setdefault(key, {"name": name, "seen": day, "sample": f"{repo}@{sha}", "gh": None, "checked": None})
            if day >= ident.get("seen", ""):
                ident.update(name=name, seen=day, sample=f"{repo}@{sha}")
            m = NOREPLY.match(email.strip())
            if m and not ident.get("gh"):
                ident["gh"] = {"id": int(m.group(1)) if m.group(1) else None, "login": m.group(2)}
                ident["checked"] = day
        repos_state[repo] = {"head": head}
        log(f"{repo}: {added} new commits{' (full rescan)' if full else ''}")

    if gh:
        resolve(gh, idents, args.recheck_days)
    write_commits(rows)
    write_json(STATE / "repos.json", repos_state)
    write_json(STATE / "identities.json", idents)
    build(args, cfg)


def resolve(gh: GitHub, idents: dict, recheck_days: int):
    """Matches each new email to a GitHub account through one of its commits.
    Emails with no account are checked again after `recheck_days`, since a
    person may add the email to their account later."""
    today = dt.date.today()
    todo = []
    for key, ident in idents.items():
        if ident.get("gh") and ident["gh"].get("id"):
            continue
        checked = ident.get("checked")
        if checked and (today - dt.date.fromisoformat(checked)).days < recheck_days and not ident.get("gh"):
            continue
        todo.append(key)
    done = 0
    for key in todo:
        ident = idents[key]
        repo, _, sha = ident["sample"].partition("@")
        try:
            data, _ = gh.get(f"https://api.github.com/repos/{repo}/commits/{sha}")
        except RateLimited as e:
            log(f"note: {e}; {len(todo) - done} emails left for the next run")
            break
        except urllib.error.URLError as e:
            log(f"note: GitHub API unreachable ({e}); emails left for the next run")
            break
        author = (data or {}).get("author")
        ident["gh"] = {"id": author["id"], "login": author["login"]} if author else ident.get("gh")
        ident["checked"] = today.isoformat()
        done += 1
    log(f"identities: {done} resolved or checked, {gh.used} API requests")


# ── Build the dataset ──────────────────────────────────────────

def person_of(ident: dict, key: str, aliases: dict, login_ids: dict) -> tuple[str, dict]:
    """Picks the person behind an email: its GitHub account if known (or the
    account named for it under [aliases] in config.toml), else the email."""
    gh = ident.get("gh") or {}
    login = aliases.get(key) or gh.get("login")
    uid = gh.get("id") if not aliases.get(key) else None
    uid = uid or (login_ids.get(login.lower()) if login else None)
    if uid:
        return f"u{uid}", {"login": login, "id": uid}
    if login:
        return f"@{login.lower()}", {"login": login, "id": None}
    return f"h{key}", {"login": None, "id": None}


def build(args, cfg):
    rows = read_commits()
    idents = read_json(STATE / "identities.json", {})
    index = domain_index(cfg)
    ppc = cfg["score"]["points_per_commit"]
    lpp = cfg["score"]["lines_per_point"]
    excluded = {x.lower() for x in cfg["exclude"].get("authors", [])}
    aliases = cfg.get("aliases", {})
    now = dt.date.fromisoformat(args.now) if getattr(args, "now", None) else dt.date.today()

    login_ids = {}
    for ident in idents.values():
        gh = ident.get("gh") or {}
        if gh.get("login") and gh.get("id"):
            login_ids[gh["login"].lower()] = gh["id"]

    # One record per commit, keyed by person.
    people: dict[str, dict] = {}
    commits = []
    for r in rows:
        ident = idents.get(r["email"], {"name": "Unknown"})
        pkey, info = person_of(ident, r["email"], aliases, login_ids)
        # Rule: only work tied to a GitHub account is counted. The page shows
        # every contributor by their GitHub name and avatar, and an email with
        # no account can't be told apart from a stray or throwaway identity.
        if pkey.startswith("h"):
            continue
        login = (info.get("login") or "").lower()
        name = ident.get("name") or info.get("login") or "Unknown"
        if login in excluded or login.endswith("[bot]") or name.lower().endswith("[bot]") or name.lower() in excluded:
            continue
        p = people.setdefault(pkey, {"login": info.get("login"), "id": info.get("id"), "name": name, "seen": ""})
        if info.get("id") and not p["id"]:
            p["id"] = info["id"]
        if info.get("login") and not p["login"]:
            p["login"] = info["login"]
        if ident.get("seen", "") >= p["seen"]:
            p["name"], p["seen"] = name, ident.get("seen", "")
        commits.append((pkey, r["date"], int(r["date"][:4]), org_of(r["domain"], index), r["lines"]))

    # The organizations a person worked for, year by year (by commit email).
    orgs_in_year: dict[tuple[str, int], set] = defaultdict(set)
    for pkey, _, year, org, _ in commits:
        if org:
            orgs_in_year[(pkey, year)].add(org)

    periods = {}
    for pid, days in PERIODS:
        start = (now - dt.timedelta(days=days)).isoformat() if days else ""
        window = [c for c in commits if c[1] > start] if days else commits
        stats = defaultdict(lambda: {"commits": 0, "lines": 0, "last_year": 0})
        org_score = defaultdict(float)
        org_people = defaultdict(lambda: defaultdict(float))
        for pkey, day, year, _, lines in window:
            s = stats[pkey]
            s["commits"] += 1
            s["lines"] += lines
            s["last_year"] = max(s["last_year"], year)
            points = ppc + lines / lpp
            orgs = sorted(orgs_in_year.get((pkey, year), ())) or [None]
            for o in orgs:
                org_score[o] += points / len(orgs)
                org_people[o][pkey] += points / len(orgs)
        ranked = []
        for pkey, s in stats.items():
            score = s["commits"] * ppc + s["lines"] // lpp
            orgs = sorted(orgs_in_year.get((pkey, s["last_year"]), ()))
            ranked.append({"p": pkey, "score": score, "commits": s["commits"], "lines": s["lines"], "orgs": orgs})
        ranked.sort(key=lambda x: (-x["score"], -x["commits"], people[x["p"]]["name"].lower()))
        org_rows = []
        for o, score in org_score.items():
            members = sorted(org_people[o].items(), key=lambda kv: -kv[1])
            org_rows.append({"id": o, "score": round(score), "people": len(members), "members": [k for k, _ in members]})
        org_rows.sort(key=lambda x: (x["id"] is None, -x["score"]))
        periods[pid] = {"since": start or None, "contributors": len(ranked), "people": ranked, "orgs": org_rows}

    used = {x["p"] for per in periods.values() for x in per["people"]}
    data = {
        "generated": now.isoformat(),
        "score": {"points_per_commit": ppc, "lines_per_point": lpp},
        "repos": sorted(read_json(STATE / "repos.json", {}).keys()),
        "orgs": {o["id"]: {k: o[k] for k in ("name", "name_zh", "url") if k in o} for o in cfg["org"]},
        "people": {k: {"name": v["name"], "login": v["login"], "id": v["id"]} for k, v in people.items() if k in used},
        "periods": periods,
    }
    out = Path(getattr(args, "out", None) or DEFAULT_OUT)
    write_json(out, data, compact=True)
    total = periods["all"]
    log(f"dataset: {total['contributors']} contributors, {len(total['orgs'])} organization rows -> {out}")


def domains(args, cfg):
    rows = read_commits()
    index = domain_index(cfg)
    lpp = cfg["score"]["lines_per_point"]
    ppc = cfg["score"]["points_per_commit"]
    agg = defaultdict(lambda: [0, 0.0, set()])
    for r in rows:
        a = agg[r["domain"]]
        a[0] += 1
        a[1] += ppc + r["lines"] / lpp
        a[2].add(r["email"])
    print(f"{'domain':32} {'org':12} {'emails':>6} {'commits':>8} {'points':>9}")
    for d, (n, pts, emails) in sorted(agg.items(), key=lambda kv: -kv[1][1]):
        print(f"{d:32} {org_of(d, index) or '-':12} {len(emails):>6} {n:>8} {round(pts):>9}")


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--config", default=str(HERE / "config.toml"))
    sub = ap.add_subparsers(dest="cmd", required=True)
    up = sub.add_parser("update", help="fetch, scan, resolve and build")
    up.add_argument("--cache", default=os.environ.get("THANK_YOU_CACHE", str(DEFAULT_CACHE)),
                    help="where bare clones are kept (default: tools/thank-you/.cache)")
    up.add_argument("--repo-path", action="append", metavar="OWNER/NAME=PATH[@REF]",
                    help="use an existing local clone instead of fetching (repeatable)")
    up.add_argument("--no-api", action="store_true", help="do not call the GitHub API")
    up.add_argument("--api-budget", type=int, default=1500, help="most GitHub API requests per run")
    up.add_argument("--recheck-days", type=int, default=30, help="recheck emails without an account after this many days")
    up.add_argument("--rebuild", action="store_true", help="forget the scanned commits and rescan every repository")
    for p in (up, sub.add_parser("build", help="rebuild the dataset from the saved state")):
        p.add_argument("--out", default=str(DEFAULT_OUT))
        p.add_argument("--now", help="date the periods end on, YYYY-MM-DD (default: today)")
    sub.add_parser("domains", help="list email domains by contribution")
    args = ap.parse_args()
    cfg = load_config(Path(args.config))
    {"update": update, "build": build, "domains": domains}[args.cmd](args, cfg)


if __name__ == "__main__":
    main()
