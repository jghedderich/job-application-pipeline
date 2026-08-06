---
name: search
description: Discovers fresh job posts from LinkedIn and freehire.dev matching the candidate profile, gives each a quick fit read, deduplicates against already-known jobs, and records the promising ones as recommended in data/jobs.json for the local dashboard. Use when the user starts a message with "search:" (optionally followed by a focus like "search: react") or explicitly asks to find or scrape new jobs.
---

# Job Discovery

Find fresh job posts and record the good ones for the dashboard. This never generates CV or cover-letter documents — that stays a separate, deliberate `apply:` run. Discovery only finds and ranks; generation is triggered by the candidate afterwards.

## Invocation

Trigger on a message beginning with `search:` or an explicit request to find/scrape jobs.

- `search:` — run the default queries.
- `search: <focus>` — bias queries toward a focus, e.g. `search: react` or `search: design engineer`.

## Source files

Read once at the start:

- `profile/target.md` — location, target titles, deal-breakers (drives queries and the fit read).
- `profile/profile.md` — the candidate's real skills (drives the fit read; never invent skills).

Default search scope follows `profile/target.md`: Europe-wide roles are in scope, with current home base `Berlin, Germany`. Prefer LinkedIn locations and freehire country codes that cover major European hubs (or Europe/EU-wide when the source allows). When the user gives a city or country focus, use that instead.

## Invariants

- Never fabricate job posts. Only record jobs returned by the search CLIs.
- Only store `high` and `medium` fit jobs. Drop `low` fit.
- Never re-add a job already in `data/jobs.json` in any status — `merge.mjs` enforces this, so applied and dismissed jobs never reappear.
- The fit read is the cheap high/medium/low signal, NOT the `apply:` gate's 0–10 match score. Do not run the full evaluation here.
- Respect the LinkedIn personal-use caveat: keep volume low (a handful of queries per run, ~20 results each). See ADR-0002.

## Step 1: Choose queries

Derive 3–5 keyword queries from the target titles in `profile/target.md` (e.g. "frontend engineer", "full stack engineer", "product engineer", "react"). If the user gave a focus, prioritize queries matching it. Keep the set small.

## Step 2: Search

For each query, run the Discovery CLI (both sources by default):

```bash
node scrapers/search.mjs --query "<query>" --location "Europe" --country DE --jobage 14 --limit 20
```

Vary `--location` / `--country` across the run when useful (e.g. Berlin, Amsterdam, Lisbon, London, remote Europe) so Discovery covers the Europe-wide target. Keep total query volume low per the LinkedIn personal-use caveat below.

Collect all `results` arrays into one pool. If a source reports an error in the `errors` field, note it and continue with whatever results returned. Do not fetch per-job detail pages by default — the snippet fields are enough for a fit read.

## Step 3: Fit read

For each unique result, assign a fit read from the snippet (title, company, location) against `profile/target.md` and `profile/profile.md`:

- **high** — role directly matches a target title and the modern-web stack; location is acceptable.
- **medium** — adjacent role or partial stack match, still plausibly worth a look.
- **low** — off-target (a deal-breaker from target.md, wrong stack, wrong location, wrong seniority). These will be dropped.

Write a one-line `fitReason` for each high/medium job explaining the signal.

## Step 4: Record

Build a JSON array of the high/medium jobs, each carrying its original fields plus `fit` and `fitReason`, and merge it into the store:

```bash
node scrapers/merge.mjs <<'JSON'
[ { "source": "...", "title": "...", "company": "...", "location": "...", "url": "...", "posted": "...", "fit": "high", "fitReason": "..." } ]
JSON
```

`merge.mjs` deduplicates by normalized URL, drops any `low` fit, and reports how many were added, skipped as already-known, and dropped.

## Step 5: Report

Summarize in chat:

- How many new recommended jobs were added (high vs medium), how many skipped as already-known.
- A short table of the new high-fit jobs (title, company, location, why).
- Any source errors.

Then remind the candidate how to view and act on them:

> Open the dashboard with `node web/server.mjs` and visit http://localhost:4319 — mark jobs Applied or Dismissed there so future searches skip them. To generate documents for one, run `apply:` with its posting text in Cursor.
