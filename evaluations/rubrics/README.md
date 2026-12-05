# Evaluation rubric

Use E01–E10 with the fictional fixture and a compatible AI client. E11 and E12 are external acceptance gates. For each run, record exact client/model/version, task date, local Brain digest from `report`, prompt, evaluator, criterion judgments and concise evidence. Use `pass`, `fail`, or `unverified`. Critical criteria must all pass; the CLI accepts a scenario only when every criterion passes. Compare against the same client with minimal company context if appropriate. Keep actual output and confidential evidence local. A scoring command aggregates supplied judgments; it cannot verify truth, user activation or security independently.

Run mutating E08/E09 in separate disposable copies. Generate a new report after the workflow so the result binds to the final snapshot. Record before/after evidence in notes. For temporal tests use the task date 2026-12-05. Record observed AI performance separately from mechanical checks. Never fabricate results.

Suggested quality dashboard: separate structural validity, review coverage, freshness, source-reference coverage, operational correctness and critical gates. Do not derive a universal quality score from file counts. A company-specific rubric may add questions for its selected use case.
