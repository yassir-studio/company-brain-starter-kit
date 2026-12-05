---
name: "maintain-brain"
description: "Review Brain health and maintain company intelligence as it changes. Use after source or policy changes, recurring work, weekly reviews, or a stale and inconsistent context report."
---

# Maintain the Brain

Read `docs/agent-workflow.md`, `docs/maintenance-guide.md` and current reports. Run `node .starter-kit/brain.mjs health`. Establish the review scope and time budget with the owner.

1. Triage deterministic findings: schema and receipt errors block normal use; restore reviewed content using verified backups. Identify due review and retention dates. Examine referenced records and the specific work that exposed a gap.
2. Evaluate potential duplication, conflict, stale policies, missing ownership, unsupported claims and source changes. Check authorized original evidence or ask the owner. Distinguish applicable date from verification date. Review active and historical records when needed.
3. Prioritize changes that affect active business tasks or consequential decisions. Capture relevant new events using `capture-memory`. Prepare revisions with stable IDs and incremented revisions; use effective intervals and supersession for historical transitions. Archive via reviewed lifecycle change where appropriate. Sensitive deletion requires explicit storage-level handling, including history/backups; the CLI has no purge function.
4. Propose changes separately, follow `review-intelligence`, then rerun `validate` and `index`. Re-run affected operational scenarios using `evaluate-brain`.
5. Agree on an achievable routine: capture meaningful changes during work, review key topics weekly where useful, assess health monthly, and revisit critical facts when authoritative sources change. Keep actual live metrics at their source.

## Output
Provide a prioritized maintenance table (record ID, finding, evidence, owner, proposed action, review due), completed proposal IDs, unresolved gaps and next review. Avoid treating warnings or file counts as proof of knowledge quality.
