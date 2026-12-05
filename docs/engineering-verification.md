# Engineering verification — 1.0.0

Version 1.0.0 is the stable release prepared on 5 December 2026. The bundled JavaScript is compiled from TypeScript 5.8.3 with pinned development dependencies from `cli/package-lock.json`; the user runtime remains dependency-free. GitHub Actions installs with `npm ci --ignore-scripts`, rebuilds the CLI, runs the complete regression suite, builds the release archives and verifies their extracted contents on Linux.

Compatibility and product claims in this document are limited to the maintainer-approved acceptance record. That record reports 29 successful remote tests out of 29, successful live guided journeys in Codex and Claude Code including E03/E07, and a successful independent founder/operator pilot covering an accepted real task and a maintenance exercise. Confidential transcripts and real pilot company material are not part of this public repository.

The stable branch also includes a dated pre-publication security and privacy hardening pass: conservative portable-reference validation, explicit export metadata disclosure, owner-only POSIX directory defaults, share-safe diagnostics, private-output conventions, locked development dependencies, registry-backed advisory review, full-SHA GitHub Actions pins, generated-code parity and explicit inventory enforcement. These controls narrow accidental disclosure and build drift; they do not change the local-first architecture, schema/export 1.0 contracts, stable identifiers or receipt digests.

The stable release preparation passed 36 out of 36 regression tests on Linux GitHub Actions, both before and after rebuilding the bundled JavaScript. Locked dependency installation, the npm advisory audit, generated-code parity, the 253-file release inventory and all three distribution archive smoke tests passed.

## Observed results

| Verification | Result |
|---|---|
| Maintainer-approved remote acceptance | 29/29 tests successful |
| Security and privacy hardening regressions | Dedicated entry-point, metadata, storage, diagnostics, dependency, CI and documentation tests added; final stable CI result recorded in the release pull request |
| TypeScript compilation | Passed from the reviewed lockfile; bundled JavaScript rebuilt |
| Deterministic Node unit/integration suite | Passed locally and in the approved remote run |
| Independent JSON Schema Draft 2020-12 check | All 11 schemas valid; example manifest, 21 intelligence records, 21 receipts, 12 scenarios and export manifest validated |
| Agent Skills format check | All 9 implementation Skill entrypoints passed |
| Fictional workspace | 21 canonical reviewed synthetic records, 0 structural errors and 0 warnings at the fixture date |
| Temporal navigation | Correct December/January selection; historical and restricted records excluded from ordinary current context |
| Revision lifecycle | Wrong tokens, stale proposals, changed bytes and invalid direct edits rejected; prior revision preserved |
| Privacy and path controls | Traversal, symlinks, hard links, case collisions, unsupported Skill members, basic secret patterns and forbidden export dependencies rejected in tests |
| Export integrity | Scoped dependency closure, exact digests, changed-preview rejection, restricted-record exclusion, missing/extra member and tampering checks passed |
| Fictional interchange fixture | Verified 20 permitted records and 47 payload members; native Cervo status remains pending verification |
| Live Codex journey | Accepted for the recorded configuration; guided setup, human review boundary and E03/E07 completed successfully |
| Live Claude Code journey | Accepted for the recorded configuration; guided setup, human review boundary and E03/E07 completed successfully |
| Independent pilot | Founder/operator completed an accepted real task and a maintenance exercise |
| Distribution package smoke | Clean workspace, fictional example and source ZIPs extracted and verified with matching SHA-256 checksums on Linux CI |

The interactive archive smoke uses synthetic data and scripted terminal input to exercise the real owner-confirmation prompts. It demonstrates command behavior rather than approval authenticity. The live-client and pilot outcomes above come from the separately reviewed acceptance record, not the synthetic fixtures. Fictional receipts remain generated fixture evidence.

## Compatibility decision

The stable promotion does not change schema or hash contracts. Schema version stays `1.0`; export version stays `1.0`; stable intelligence UUIDs, revisions, review digests and receipts are preserved. Historical fixture content and the `1.0.0-rc.1` changelog entry remain intact. Only toolkit-version metadata and generated release artifacts advance to `1.0.0`.

The portable contract uses a constrained JSON-compatible YAML subset with a dependency-free TypeScript runtime. The validator implements the emitted JSON Schema keyword subset; it is not a general YAML or JSON Schema engine. The export remains a local directory with a manifest and checksums. Raw evidence, private working files and review history stay outside default exports; restricted content stays outside all v1 exports.

## Remaining limitations

- Live acceptance applies only to the recorded Codex and Claude Code configurations. Other clients, versions, models, permissions and operating systems remain unverified.
- The toolkit provides no hosted storage, live connectors, semantic search, agent runtime, automatic telemetry, access-control enforcement or independent factual verification.
- Local receipt hashes detect changed bytes but are not signatures. Classification is advisory; authorized storage and client controls enforce access.
- Crash-proof database transactions, hostile concurrent writers, broader platform certification, independent security assessment and formal OKF conformance remain outside the verified scope.
- Cervo native schema mapping, authorized import, conflict handling, publication and authorized retrieval remain `pending-verification`. The fictional interchange fixture verifies only the portable local contract.
- Secret and URL detection remains heuristic; private ACLs and recipient authorization remain host/user responsibilities. A share-safe summary minimizes identifiers but still requires inspection before external sharing.

Merging, tagging, GitHub release publication and repository visibility changes remain maintainer actions after review of the dedicated release pull request and exact CI-generated assets.
