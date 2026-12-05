# Contributing

Use fictional or sanitized reproduction data. Share exact toolkit version, OS, command, expected/actual behavior and minimal fixture. Prefer the CLI `summary` output; detailed reports may expose paths, identifiers and metadata. Keep private Brain content, raw source material, credentials, company-specific review receipts, terminal captures and actual evaluation results out of issues, forks and pull requests.

For changes to a Skill, specify its input/output, steps, human approval boundary and completion criteria. For schema and CLI changes, update the versioned contract, fixtures, tests, documentation and compatibility assessment together. Preserve stable IDs and documented hashing semantics. Test normal use and failure cases. Run `node --test cli/tests/*.test.mjs`, `python3 scripts/package_release.py`, and `python3 scripts/smoke_release.py`. Build the TypeScript source using the pinned development dependencies before submitting changes. The runtime ships as committed generated JavaScript. All new content and code must be suitable for distribution under the project's license and preserve third-party notices where applicable.

Security issues should use private reporting as described in SECURITY.md. Review comments and acceptance decisions should remain specific and evidence-based.
