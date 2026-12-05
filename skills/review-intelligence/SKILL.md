---
name: "review-intelligence"
description: "Prepare exact, evidence-grounded human review of a proposed Knowledge, guidance, Skill, source or Memory record. Use before canonical promotion and when verifying a revised artifact."
---

# Review intelligence

Read `docs/agent-workflow.md` and `docs/tooling.md`. Use the current proposal ID, intended record, source locators and prior revision.

## Review steps
1. Verify intended scope, classification and accountable owner. Check the proposal snapshot and base digest in `review/proposals/<id>/proposal.json`. Read the actual candidate and prior canonical record when present. Never modify the snapshot.
2. Check claim support, source authority, effective dates, retention/review dates, unresolved contradictions, references, dependencies, and any change to instructions or business commitments. For Skills, inspect every included resource and ensure the procedure reserves actions and exceptions for appropriate humans.
3. Present a concise summary: proposed change, evidence, uncertainties, risks, exact proposal ID and what the reviewer should inspect. Provide this human-run command: `node .starter-kit/brain.mjs review --proposal <id> --reviewer "<reviewer>"`. The terminal displays prior/candidate bytes and a digest-bound approval token. The human types it after review. The assistant leaves this terminal action to the human.
4. When the owner declines or requests changes, preserve the existing canonical state and prepare a new draft/proposal. Stale base revisions require a new proposal based on the latest canonical record.
5. After the human confirms completion, run `validate` and `index`. Verify the new record, revision and receipt digest. Report any warnings and remaining evidence gaps.

Local receipts are self-reported review evidence and change detection. They do not authenticate identity, confer permissions or establish factual truth. Cervo will require its native review separately.
