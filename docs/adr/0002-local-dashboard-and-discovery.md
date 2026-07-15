# Add local Discovery and a local web dashboard

ADR-0001 kept the pipeline entirely Cursor-native and explicitly ruled out a standalone web application. We are now adding two capabilities that extend, but do not replace, that pipeline: **Discovery** (a `search:` skill that scrapes public job boards and records recommended jobs) and a **Dashboard** (a local Bun web app for viewing recommended and applied jobs and marking their status). The shared state lives in a plain, inspectable repo file, `data/jobs.json`, that both the agent and the Dashboard read and write; the agent still owns evaluation, drafting, and document generation via `apply:`. This supersedes ADR-0001's "no web app" stance because the candidate wants a visual, persistent tracker that survives across sessions and lets the agent deduplicate future searches against what has already been applied to or dismissed.

## Consequences

- A local server process (Bun) now exists; the project is no longer purely chat-driven, though it remains local and file-based with no hosted infrastructure.
- `data/jobs.json` is the single source of truth for job status. Browser `localStorage` may cache it but is never authoritative, because the agent cannot read `localStorage` and must be able to deduplicate during `search:`.
- Discovery uses LinkedIn's public `jobs-guest` endpoints, whose automated access is against LinkedIn's Terms of Service; it is personal-use-only and kept low-volume. freehire.dev's public API carries no such restriction.
