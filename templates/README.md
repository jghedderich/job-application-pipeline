# Template Registry

## Status

The canonical CV and matching cover-letter templates are registered.

The template layout is:

```text
templates/
├── cv/
│   ├── template.tex
│   └── juan-photo-000.jpg
└── cover/
    └── template.tex
```

The CV uses marker comments to identify sections that may be tailored:

- `[HEADER]`
- `[SUMMARY]`
- `[SKILLS]`
- `[PROJECTS]`
- `[EXPERIENCE]`
- `[EDUCATION]`
- `[INTERESTS]`

The cover letter uses equivalent marker comments plus visible bracketed placeholders for recipient and role data. Replace all visible placeholders during a run.

When creating an application:

1. Copy `templates/cv/template.tex` to the application folder as `cv.tex`.
2. Copy `templates/cv/juan-photo-000.jpg` beside it.
3. Copy `templates/cover/template.tex` to the same folder as `cover.tex`.
4. Tailor only content and relevance unless a verified layout problem requires a structural change.
5. Preserve US Letter paper, the blue `0284c7` accent, margins, typography, and one-page limits.

## Registered template

- CV source: `templates/cv/template.tex`
- CV engine: `pdflatex`
- CV page limit: 1 page
- Cover source: `templates/cover/template.tex`
- Cover engine: `pdflatex`
- Shared dependencies: TeX Live packages `babel`, `babel-english`, `enumitem`, `fontawesome5`, `geometry`, `graphicx`, `hyperref`, `lmodern`, `titlesec`, and `xcolor`
- Shared design: US Letter, Computer Modern/EC typography, blue `0284c7` accent, compact spacing
- Photo source: extracted losslessly from `Juan_Hedderich_CV_With_Foto-22.pdf`
