# Release engineering and acceptance gates

Version `1.0.0` is the stable release payload prepared for maintainer publication. The dedicated release pull request must be reviewed before merge; tagging, GitHub release publication and repository visibility changes remain explicit maintainer actions. The maintainer should inspect the exact archives and checksums and confirm private reporting and issue/discussion settings. The repository contains no private Cervo source, real company data or internal research archive.

## Build and test

Node.js 22+ and Python 3 are required for packaging; users need only Node for the bundled CLI. TypeScript and Node type declarations are development-only, pinned direct dependencies in the reviewed `cli/package-lock.json`. Run `cd cli && npm ci --ignore-scripts --no-audit --no-fund && npm run build`, then `node --test cli/tests/*.test.mjs` from repo root. The generated `cli/dist/brain.mjs` is checked in so release users need no registry. `python3 scripts/package_release.py` creates deterministic ZIPs under `dist/`, with a clean workspace, full synthetic example, source repository and checksums. `python3 scripts/smoke_release.py` extracts and tests these exact ZIPs with Python's standard library and Node. The Linux pseudo-terminal smoke exercises actual owner-confirmation boundaries with synthetic input; do not treat fixtures as authentic human approval.

The GitHub workflow pins official Actions to reviewed full commit SHAs, disables persisted checkout credentials, uses `npm ci` with lifecycle scripts disabled, runs a separate registry-backed advisory check, rebuilds the CLI, rejects generated-code drift, enforces the exact tracked release inventory, reruns regression tests, creates all three release archives and verifies the extracted artifacts on Linux. It has read-only contents permission and does not publish a release. The maintainer-approved acceptance record reports 29/29 successful remote tests before the hardening additions; the final release branch must pass its expanded suite. Approve the final commit and exact assets manually; the workflow must remain green after any release-review change.

## Gate table

| Gate | Required evidence |
|---|---|
| Portable data model | Schemas, reference integrity, temporal selection, exact review hashes and migration fixtures pass |
| Local lifecycle | Clean archive initialized, actual interactive review, revision history, validation and export demonstrated |
| Security and privacy | Unsafe path, symlink/hardlink, secret patterns, tampered manifest and restricted dependency tests; human review of threat model |
| Client experience | Actual named Codex and Claude Code versions, guided setup and independent E03/E07 tests |
| User activation | Independent founder/operator completes a real accepted task and maintenance exercise |
| Public claims | Release-specific features and evidence, actual known limitations, verified links |
| Editorial/website | Version-aligned documentation, video demonstration, screenshots, landing page, resource delivery, consent, accessibility, SEO and distribution readiness |
| Cervo (separate) | Native authorized import, publication, idempotency and retrieval tests only for Cervo compatibility claims |

Fix failed critical gates or narrow supported claims, then retest. Keep actual test output distinct from expected scenarios. Record platform, versions, artifact hashes, acceptance results and remaining blockers. Stable release files should use the approved version and remain aligned with the repository documentation, video demonstration and resource delivery configuration. Keep prior stable files accessible for rollback.
