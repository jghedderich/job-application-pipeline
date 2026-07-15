# Job Application Pipeline

A local Cursor workflow that evaluates a pasted job post and, when the match score is at least 7, automatically creates a tailored CV and cover letter as compiled, ATS-checked PDFs.

## Workflow

1. Populate the Markdown files in `profile/`.
2. Add the canonical CV template and its dependencies under `templates/`.
3. In Cursor Agent chat, write `apply:` followed by the full job post.
4. If the score is at least 7, CV and cover letter PDFs are generated automatically.
5. Use `apply review:` instead when you want an independent reviewer subagent before compilation.

| Invocation | Review subagent | Generates on score ≥ 7 |
|------------|-----------------|------------------------|
| `apply:` | No | Yes, automatically |
| `apply review:` | Yes | Yes, automatically |

Each generated application lives under `applications/<company>_<role>/` with:

- `job.txt`
- `eval.md`
- `cv.tex` and `cv.pdf`
- `cover.tex` and `cover.pdf`

Scores below 7 do not create application files unless you explicitly say `generate anyway`.

## Discovery and the dashboard

Beyond evaluating a single pasted post, the project can **find** jobs for you and **track** which ones you've handled, so you never re-see a job you already applied to or dismissed.

### Find jobs — `search:`

In Cursor Agent chat, write `search:` (optionally `search: react` to focus). The agent queries LinkedIn's public listings and freehire.dev for your target location, gives each hit a quick fit read, drops off-target ones, deduplicates against what you've already seen, and records the promising ones as **recommended** in `data/jobs.json`.

`search:` never writes CV or cover-letter files. Generating documents stays a deliberate `apply:` step you run on a job worth it.

### View and track — the dashboard

Start the local dashboard (no build step, no dependencies):

```bash
node web/server.mjs
# then open http://localhost:4319
```

It has two tabs, **Recommended** and **Applied**, plus a Dismissed view:

- **Apply →** opens the real job posting in a new tab and marks the job *applied*.
- **Dismiss** hides a recommendation you're not interested in.

Both actions write straight to `data/jobs.json`, so the next `search:` automatically skips anything you've applied to or dismissed. That shared file — not the browser — is the source of truth, which is exactly why the agent can deduplicate against it.

### Already applied before the dashboard?

If you submitted applications before this tracker existed:

```bash
# Pull in every applications/<company>_<role>/ folder
node scrapers/import-applied.mjs

# Also flip recommended jobs at companies you've already applied to
node scrapers/import-applied.mjs --match-companies
```

For companies without a generated folder, copy `data/applied-manual.json.example` to `data/applied-manual.json` and list `{ "company", "title", "appliedAt" }` entries, then re-run the import.

> Discovery uses LinkedIn's public `jobs-guest` endpoints. Automated access is against LinkedIn's Terms of Service, so it is **personal-use-only** — keep volume low. freehire.dev's public API has no such restriction. See `docs/adr/0002-local-dashboard-and-discovery.md`.

## Local requirements

- Cursor Agent
- Node 18+ (or Bun) for Discovery scrapers and the dashboard — no dependencies, no build step
- TinyTeX with the template's required packages
- `pdftotext` from Poppler for ATS text-layer checks

The compile script is invoked as:

```bash
scripts/compile.sh applications/<company>_<role>
```

It reads the engine hints at the top of `cv.tex` and `cover.tex`, compiles each document, and removes intermediate build files after success.

## Privacy

The project is intended to stay local. Candidate profile files and generated applications may contain sensitive personal information. Review what is staged before committing, and do not publish the repository.
