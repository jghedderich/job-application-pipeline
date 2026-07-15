# Job Application Pipeline

This context describes the language used by a local, Cursor-driven workflow that evaluates job posts and produces tailored application documents.

## Language

**Job post**:
The complete pasted text of one advertised role and the sole input to a run.
_Avoid_: Job, listing

**Run**:
One invocation of the pipeline for a job post.
_Avoid_: Session, request

**Evaluation**:
The structured comparison of a job post with the candidate profile and target, resulting in a match score and red flags.
_Avoid_: Screening, assessment

**Match score**:
The overall fit rating from 0 to 10. A score of 7 or higher passes the gate.
_Avoid_: ATS score, compatibility percentage

**Red flag**:
A candidate-specific fit risk, such as a required skill gap, target-role divergence, seniority mismatch, or location constraint.
_Avoid_: Company warning, general concern

**Gate**:
The rule that prevents document generation when the match score is below 7 unless the candidate explicitly overrides it.
_Avoid_: Filter, cutoff

**Override**:
An explicit candidate instruction to generate documents for a run that did not pass the gate.
_Avoid_: Exception

**Application**:
The durable folder containing a job post, evaluation, tailored sources, and final PDFs for one company and role.
_Avoid_: Run output, package

**Profile**:
The candidate's verified experience, skills, education, projects, preferences, and writing constraints stored in Markdown.
_Avoid_: Resume, prompt context

**Drafter**:
The agent role that creates and revises tailored application documents from verified profile evidence.
_Avoid_: Writer

**Reviewer**:
A fresh-context agent role that critiques drafts for targeting, evidence, omissions, and tone without inventing candidate claims.
_Avoid_: Editor, critic
