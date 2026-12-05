# Release engineering and acceptance gates

Release candidate `1.0.0-rc.1` is an engineering artifact, separate from a stable public tag. The maintainer should inspect the exact archive, choose the repository owner, configure private reporting and issue/discussion settings, and approve licensing before publication. The repository contains no private Cervo source or internal research archive.

## Build and test

Node.js 22+ and Python 3 are required for packaging; users need only Node for the bundled CLI. TypeScript and Node type declarations are development-only, pinned direct dependencies. An online maintainer environment can run `cd cli && npm install --ignore-scripts && npm run build`; use a reviewed lockfile before reproducible stable-release builds. Then run `node --test cli/tests/*.test.mjs` from repo root. The generated `cli/dist/brain.mjs` is checked in so release users need no registry. `python3 scripts/package_release.py` creates deterministic ZIPs under `dist/`, with a clean workspace, full synthetic example, source package and checksums. `python3 scripts/smoke_release.py` extracts and tests these exact ZIPs with Python's standard library and Node. The optional Linux interactive test uses a pseudo-terminal and exercises actual owner confirmation; do not bypass review via fixtures for a user workflow.

The GitHub workflow runs mechanical tests and packages preview artifacts. It has read-only contents permission and does not publish a release. Approve final version and assets manually after all independent acceptance gates pass. GitHub Actions execution itself is unverified until run remotely.

## Gate table

| Gate | Required evidence |
|---|---|
| Portable data model | Schemas, reference integrity, temporal selection, exact review hashes and migration fixtures pass |
| Local lifecycle | Clean archive initialized, actual interactive review, revision history, validation and export demonstrated |
| Security and privacy | Unsafe path, symlink/hardlink, secret patterns, tampered manifest and restricted dependency tests; human review of threat model |
| Client experience | Actual named Codex and Claude Code versions, guided setup and independent E03/E07 tests |
| User activation | Independent founder/operator completes a real accepted task and maintenance exercise |
| Public claims | Release-specific features and evidence, actual known limitations, verified links |
| Editorial/website | Version-matched PDF and screenshots, landing page, delivery, consent, accessibility, SEO and distribution readiness |
| Cervo (separate) | Native authorized import, publication, idempotency and retrieval tests only for Cervo compatibility claims |

Fix failed critical gates or narrow supported claims, then retest. Keep actual test output distinct from expected scenarios. Record platform, versions, artifact hashes, acceptance results and remaining blockers. Stable release files should use the approved version and match the PDF and delivery configuration. Keep prior stable files accessible for rollback.
