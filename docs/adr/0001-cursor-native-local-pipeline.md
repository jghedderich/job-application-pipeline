# Use a Cursor-native local pipeline

The workflow will be orchestrated by a Cursor skill rather than a standalone model client or hosted web application. Candidate data, templates, evaluations, and generated documents remain local and inspectable; small shell scripts own deterministic compilation while Cursor owns evaluation, drafting, review, and visual inspection. This minimizes new infrastructure and model-provider code while using the agent environment the candidate already has.

## Consequences

Runs begin in Cursor chat and require an active Cursor Agent session. The document compiler remains independently runnable, but the complete workflow is not a standalone CLI.
