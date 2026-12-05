---
name: "evaluate-brain"
description: "Evaluate Company Brain structure and practical business-task performance using reproducible scenarios and human-reviewed rubrics. Use during activation, maintenance regression testing or client compatibility testing."
---

# Evaluate a Brain

Read `docs/agent-workflow.md`, `evaluations/README.md`, `evaluations/rubrics/README.md`. Run `node .starter-kit/brain.mjs report`; preserve its `brain_digest`, date and findings. Use synthetic fixtures for public tests.

1. Select a scenario and its exact prompt, expected results, necessary record IDs and critical criteria. For the user's company, define a scoped scenario with owner-approved expected facts and business output. Existing E01–E10 are for the fictional Brain. E11/E12 require separate external environments.
2. Record exact AI client/model/version, task date and prompt. Evaluate context selection, correct facts, source traceability, procedural adherence, appropriate uncertainty and safe action boundaries. Compare to a minimal-context baseline when appropriate; use identical task conditions.
3. Obtain actual output; ask a reviewer to assess each criterion against evidence, using `pass`, `fail` or `unverified`. Keep sensitive outputs local. Store a result JSON using `evaluations/result-template.json` and the current report digest; include all scenario criterion IDs exactly once. In mutating tests record both snapshots and bind the result to the final one.
4. Run `score-evaluation --scenario <path> --result <path>`; report critical failures separately. A score aggregates judgments; it does not independently establish correctness, access enforcement or activation.
5. Recommend the smallest corrective proposal and repeat affected scenarios after review. Request owner acceptance of the real use-case output before local activation.

## Output
Record structural status, review/freshness coverage, task criteria and evidence, unverified capabilities, corrective actions and retest plan. Never present a synthetic expected result as a live AI test.
