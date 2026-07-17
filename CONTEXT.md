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

## Discovery and tracking

**Discovery**:
The activity of finding fresh job posts on external job boards and recording the promising ones for later consideration.
_Avoid_: Scraping, crawling

**Search**:
One invocation of Discovery for a set of queries, producing recommended jobs.
_Avoid_: Scrape, crawl

**Fit read**:
The cheap high/medium/low relevance signal assigned to a job during Discovery from its snippet. Distinct from the Match score, which is the gate's full 0–10 evaluation.
_Avoid_: Fit score, rating

**Recommended job**:
A discovered job that passed the fit read and is presented as worth considering, but has not yet been applied to, dismissed, or closed.
_Avoid_: Lead, suggestion, hit

**Applied job**:
A job the candidate has marked as applied to. Applied jobs are excluded from future Discovery.
_Avoid_: Submitted job

**Dismissed job**:
A recommended job the candidate has rejected as uninteresting or a poor fit. Dismissed jobs are hidden and excluded from future Discovery.
_Avoid_: Skipped, ignored, archived

**Closed job**:
A recommended job whose posting is no longer open (filled, removed, or expired). Closed is a fact about the listing, not a judgment about fit. Closed jobs are hidden and excluded from future Discovery.
_Avoid_: Expired job, Unlisted job, Dead job

**Dashboard**:
The local web app that displays recommended and applied jobs and lets the candidate mark a job applied, dismissed, or closed.
_Avoid_: UI, tracker app, portal
