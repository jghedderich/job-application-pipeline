# Evaluation Framework

Evaluate only from the pasted job post, `profile.md`, and `target.md`. Do not infer unstated candidate experience.

## Scoring

Score each dimension from 0 to 10, then compute the weighted overall match score to one decimal place.

| Dimension | Weight | Question |
|---|---:|---|
| Required capability | 35% | How many explicit must-have skills and qualifications are supported by profile evidence? |
| Relevant experience | 25% | How closely do verified responsibilities, domain experience, and seniority match the actual work? |
| Target alignment | 20% | Does the role move toward the candidate's desired work and career direction? |
| Practical compatibility | 15% | Do location, work model, authorization, contract, and compensation fit known constraints? |
| Preferred capability | 5% | How many nice-to-have capabilities are supported by profile evidence? |

`overall = required × 0.35 + experience × 0.25 + target × 0.20 + practical × 0.15 + preferred × 0.05`

## Evidence confidence

Label the evaluation confidence:

- **High**: the post and profile provide enough detail for every major dimension.
- **Medium**: one important dimension is ambiguous.
- **Low**: multiple important requirements or practical constraints are missing.

Do not compensate for missing information with optimistic assumptions. State what is unknown.

## Red flags

A red flag is candidate-specific and must cite the job requirement or target constraint that creates it:

- A required skill or qualification is absent from `profile.md`.
- The role's primary responsibilities substantially diverge from `target.md`.
- Required seniority or leadership scope is unsupported.
- Location, work model, authorization, contract, or compensation conflicts with a stated constraint.
- A gate-critical deal-breaker is present.

Do not report generic employer-reputation or job-ad-quality concerns as red flags.

Classify each red flag:

- **Critical**: confirmed deal-breaker or core must-have gap that likely prevents success.
- **Major**: meaningful gap or misalignment that weakens candidacy.
- **Minor**: preferred-skill gap or manageable ambiguity.

## Gate

- **Pass**: overall match score is at least 7.0.
- **Stop**: overall match score is below 7.0.
- On stop, present the evaluation and create no application folder or documents.
- The candidate may explicitly override a stop by saying `generate anyway`.
- On pass, present the evaluation and ask whether to proceed before creating files.

## Evaluation output

Report:

1. Overall match score and gate result
2. Dimension scores with concise evidence
3. Red flags by severity
4. Strongest verified matches
5. Important unknowns
6. Recommendation
