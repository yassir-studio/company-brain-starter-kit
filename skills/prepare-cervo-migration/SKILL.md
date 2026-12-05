---
name: "prepare-cervo-migration"
description: "Prepare a portable Company Brain export for future Cervo interoperability or independent transfer. Use when a user requests migration readiness, selected export or compatibility assessment."
---

# Prepare a portable export

Read `docs/agent-workflow.md`, `docs/export-contract.md` and `docs/cervo-migration.md`. Explain that Cervo native import is a deferred external gate; the current utility prepares a local portable package.

1. Run `validate`; resolve errors and review relevant warnings. Confirm the purpose, exact destination, user-selected record IDs and information classifications. Review the manifest identity and guidance, which accompany every export.
2. Preview `node .starter-kit/brain.mjs export --select <comma-separated-UUIDs>` or `export --all` for all eligible public/internal records. Dependency closure includes source references, relationship targets and required Skill context. Review the complete record/file list and the local-only metadata disclosure: package identity, historical/future records, source locators, reviewer metadata and text assets. Restricted records are excluded; confidential records require explicit `--allow-confidential` and a controlled destination. A forbidden dependency blocks the package.
3. Present the exact preview digest, scope and authorization notice. The human runs the same selection command with `--confirm <digest> --out exports/<new-folder>` only after authorizing every byte for the intended recipient. If metadata is unsuitable, create a new reviewed redacted revision or separate reviewed source record; never edit receipts or approved bytes in place. If content changes, generate a new preview. Leave transfer/upload and approval to the user.
4. Run `verify-export --package exports/<folder>`. Inspect its manifest, validation report and pending compatibility status. Retain local checksums and share through an authorized channel only after user approval.
5. For future Cervo use, provide `interoperability/cervo/mapping.md` (maintainer repository) and the release schema/export contract. Native mapping, authorization, deduplication, review, publication and retrieval require Cervo-side implementation and validation. Never claim successful import until tested.

## Output
Report selected/omitted records, dependencies, checksums, verification result and unresolved mapping questions. Keep raw sources, working drafts, credentials, tooling and history out of the default export.
