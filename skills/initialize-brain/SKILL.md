---
name: "initialize-brain"
description: "Initialize a private Company Brain using the user’s existing file-capable AI assistant. Use at first setup, when resuming a partial setup, or when preparing one scoped business use case."
---

# Initialize the Brain

Read `docs/agent-workflow.md` and `docs/getting-started.md`. Confirm the workspace is a private copy, its intended owner, chosen AI environment, allowed source scope, and one recurring business task. Explain that remote AI clients may transmit selected content to their provider. Use a fictional example first when evaluating unfamiliar tools.

## Sequence
1. Inspect whether `brain/brain.yaml` exists. If absent, collect name, owner, purpose and use case. Ask the owner to run `node .starter-kit/brain.mjs init --name "Company" --owner "Founder" --purpose "Reliable company context" --use-case "Draft a proposal"` with their values. If initialized, preserve identity and summarize existing review status using `validate`.
2. Define one acceptance scenario: task, inputs, expected deliverable, critical facts, approval boundary, and source requirements. Store the draft plan in `evaluations/` outside canonical intelligence.
3. Invoke `discover-company` by reading its SKILL.md; choose source-first, interview-first or use-case-first discovery. Prioritize 3–6 essential topics. Record gaps rather than generating generic placeholder facts.
4. Invoke `extract-knowledge`; register permitted Sources first. Prepare a compact guidance proposal and one to several Knowledge proposals in dependency order. Route each to `review-intelligence`.
5. If the task is repeatable, invoke `create-business-skill`. Guide the owner through the first test using `evaluate-brain`. Capture a reviewed correction or decision where useful using `capture-memory`.
6. Ask the owner to run `node .starter-kit/brain.mjs activate` only after accepting a meaningful task output and agreeing to maintenance. Run `index`. Use `maintain-brain` to set the next review action.

## Resume and exit
Read the current manifest and report on every resumed session. If the owner has deferred a proposal, retain its status. The completion record lists current reviewed guidance/Knowledge, the accepted scenario, evidence, unresolved topics and next review. Activation is a local owner attestation; report independently observed results separately.
