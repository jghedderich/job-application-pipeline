# Base CVs by role type

Reusable one-page CV variants framed for different posting titles. Pick the closest match when applying; still tailor further per job with `apply:` when you have a full posting.

| Folder | Use when the posting is mainly… |
|---|---|
| `frontend-developer/` | Frontend / UI engineer roles |
| `full-stack-developer/` | Full-stack / product engineer roles with API and delivery scope |
| `design-engineer/` | Design engineer / UI systems / product craft roles |

Each folder contains `cv.tex`, `cv.pdf`, and the photo asset. Contact and relocation lines match `profile/profile.md` and `profile/target.md` (Berlin base, open to relocate across Europe).

Compile a single CV with:

```bash
cd base-cvs/<variant>
pdflatex -interaction=nonstopmode -halt-on-error cv.tex
```
