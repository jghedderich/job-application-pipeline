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

## Local requirements

- Cursor Agent
- TinyTeX with the template's required packages
- `pdftotext` from Poppler for ATS text-layer checks

The compile script is invoked as:

```bash
scripts/compile.sh applications/<company>_<role>
```

It reads the engine hints at the top of `cv.tex` and `cover.tex`, compiles each document, and removes intermediate build files after success.

## Privacy

The project is intended to stay local. Candidate profile files and generated applications may contain sensitive personal information. Review what is staged before committing, and do not publish the repository.
