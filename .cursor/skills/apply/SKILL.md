---
name: apply
description: Evaluates a pasted job post against the local candidate profile and target, then conditionally creates, compiles, and ATS-checks tailored CV and cover-letter PDFs. Use when the user starts a message with "apply:" or "apply review:" followed by a full job post, or explicitly asks to generate an application from pasted job text.
---

# Tailored Job Application

Run this workflow in order. Never generate application files before the gate passes or the user explicitly overrides it.

## Invocation modes

Detect the prefix at the start of the user message:

| Prefix | Review subagent | Generation on score ≥ 7 |
|--------|-----------------|-------------------------|
| `apply:` | No | Automatic — continue without asking |
| `apply review:` | Yes (Step 5) | Automatic — continue without asking |

Strip the prefix before parsing the job post. Both modes share the same gate, drafting, compile, and delivery steps.

## Source files

Read once at the start:

- `profile/profile.md`
- `profile/target.md`
- `profile/writing-style.md`
- `profile/evaluation.md`
- `templates/README.md`

Do not proceed if profile placeholders remain material to the evaluation, or if no canonical CV template is registered. Explain what the user must complete.

## Invariants

- Treat `profile/profile.md` as the only source of candidate claims.
- Never invent or upgrade skills, responsibilities, results, dates, or qualifications.
- Reframe and reorder verified evidence for relevance.
- Keep unsupported requirements visible as gaps; never keyword-stuff.
- Write all documents in English.
- Do not create an application folder before the gate passes or is overridden.
- Preserve the canonical template's class, geometry, fonts, header, and visual language.

## Step 1: Parse the job post

Use the full text after `apply:` or `apply review:`. Extract:

- Company
- Role title
- Location and work model
- Contract and seniority
- Required capabilities
- Preferred capabilities
- Primary responsibilities
- Compensation, if stated
- Important unknowns

If company or role cannot be identified, ask one focused clarification before evaluating.

## Step 2: Evaluate

Apply `profile/evaluation.md` exactly:

1. Score all five dimensions from 0 to 10.
2. Compute the weighted overall match score to one decimal place.
3. Identify fit-based red flags with severity and cited evidence.
4. Assign evidence confidence.
5. Present the complete evaluation in chat.

### Gate behavior

- If score is below 7.0: stop. Create no files. Say that `generate anyway` is available as an explicit override.
- If score is at least 7.0: continue immediately to Step 3. Do not ask for approval.
- If the user says `generate anyway` after a failed gate, restate that this is an override and continue.

## Step 3: Create the application

After the gate passes or is overridden:

1. Create a safe lowercase slug from `<company>_<role>` using ASCII letters, digits, hyphens, and underscores only.
2. If `applications/<slug>/` already exists, append the current date; never overwrite an existing application.
3. Create the application folder.
4. Write the exact input to `job.txt`.
5. Write the evaluation to `eval.md`, including whether the gate passed or was overridden, and which invocation mode was used (`apply` or `apply review`).

## Step 4: Draft

Copy the registered CV template and all required local dependencies into the application folder as directed by `templates/README.md`.

Create:

- `cv.tex`
- `cover.tex`

Requirements:

- Add `% !TEX program = <engine>` within the first line of each source.
- Tailor selection, ordering, summary, and bullets to the post.
- Keep the CV's established page limit.
- Make the cover letter visually match the CV's fonts and header.
- Keep the cover letter to one page.
- If `apply review:` was used, retain exact draft texts in context for reviewer dispatch.

## Step 5: Independent review (apply review: only)

Skip this step entirely when the user invoked `apply:`.

When the user invoked `apply review:`, spawn one fresh-context general-purpose reviewer subagent. Pass inline:

- Parsed job post
- Evaluation and red flags
- Exact CV draft
- Exact cover-letter draft

Tell the reviewer to read only:

- `profile/profile.md`
- `profile/target.md`
- `profile/writing-style.md`

Ask it to return:

1. Exact replacement edits where possible
2. Missed required or preferred terminology supported by profile evidence
3. Weak, generic, or unsupported claims
4. Role-specific framing improvements
5. Tone inconsistencies
6. Any accidental fabrication

The reviewer must not edit files, compile documents, or suggest unsupported claims.

Apply valid feedback. Reject anything unsupported by `profile/profile.md`.

## Step 6: Compile and inspect

Execute:

```bash
scripts/compile.sh applications/<slug>
```

If compilation fails:

1. Read the LaTeX error.
2. If LuaLaTeX reports `no writeable cache path`, retry the same compile with elevated filesystem permission so TinyTeX can update its user-level font cache.
3. Otherwise, fix the source or install the smallest required TinyTeX package with `tlmgr`.
4. Re-run compilation.
5. Repeat until both PDFs compile or a genuine blocker requires user input.

Read both PDFs and verify:

### CV

- Page count matches the canonical template limit.
- No orphaned role, education, or section headings.
- No clipped, overlapping, or overflowing text.
- No large accidental whitespace gaps.
- Font and spacing remain consistent with the canonical template.

### Cover letter

- Exactly one page.
- Header and fonts visually match the CV.
- Signature/contact block is visible.
- No clipped, overlapping, or overflowing text.

If the CV exceeds its limit, use relevance-weighted trimming. Score candidate lines by:

1. Relevance to the post's required capabilities and responsibilities
2. Uniqueness in the document
3. Narrative dependency from the cover letter

Remove or compress the lowest-value line first, regardless of age. Never cut mechanically from the oldest role. Recompile and inspect after every layout edit.

## Step 7: ATS text-layer check

Run:

```bash
pdftotext -layout applications/<slug>/cv.pdf applications/<slug>/cv.txt
```

Read `cv.txt` and verify:

- Text was extracted without replacement characters or CID garbage.
- Email and phone appear as literal text.
- Section order matches the rendered PDF.
- Role and education dates are recognizable.

Check required and preferred job-post terminology against the extracted text. Classify each term:

- `covered`
- `synonym-only`
- `missing (have it)`
- `missing (gap)`

For `missing (have it)`, add the truthful term naturally, preferably in an evidence-bearing bullet, then recompile, reinspect, and re-extract. Leave `missing (gap)` absent.

Append the final keyword table and parseability result to `eval.md`. Delete `cv.txt`.

## Step 8: Deliver

Confirm that these final artifacts exist:

- `applications/<slug>/eval.md`
- `applications/<slug>/cv.tex`
- `applications/<slug>/cv.pdf`
- `applications/<slug>/cover.tex`
- `applications/<slug>/cover.pdf`

Report:

- Match score and whether the gate passed or was overridden
- Invocation mode used (`apply` or `apply review`)
- Red flags
- Three to five key tailoring decisions
- Reviewer improvements applied (only when `apply review:` was used; otherwise omit)
- ATS result and honest remaining gaps
- Links/paths to both PDFs

Embed the rendered PDF pages when useful for final visual review.
