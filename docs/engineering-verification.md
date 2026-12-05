# Engineering verification — 1.0.0-rc.1

This is a repository engineering release candidate dated 5 December 2026. Local test environment: Linux, Node.js 22.16.0, Python 3.13.5, TypeScript 5.8.3. The bundled JavaScript was compiled from TypeScript. User runtime is dependency-free. The package registry was unavailable; local installed type declarations were used for compilation. Maintainer CI and its declared npm dependency installation remain external checks.

Verification evidence is limited to deterministic local workflows, synthetic fixtures and archive smoke tests. Real user activation, live named AI-client behavior, cross-platform certification, security audit, website/PDF, public repository publication and Cervo native import remain separate release gates.

## Observed results

| Verification | Result |
|---|---|
| TypeScript compilation | Passed with local TypeScript 5.8.3 and installed Node declarations |
| Node deterministic unit/integration suite | 25 passed, 0 failed |
| Independent JSON Schema Draft 2020-12 check | All 11 schemas valid; example manifest, 21 intelligence records, 21 receipts, 12 scenarios and export manifest validated |
| Agent Skills format check | All 9 implementation Skill entrypoints passed |
| Fictional workspace | 21 canonical reviewed synthetic records, 0 structural errors, 0 warnings as of 2026-12-05 |
| Temporal navigation | Correct December/January selection; historical and restricted records excluded from ordinary current context |
| Revision lifecycle | Wrong tokens, stale proposals, changed bytes and invalid direct edits rejected; prior revision preserved |
| Privacy and path controls | Traversal, symlinks, hard links, case collisions, unsupported Skill members, basic secret patterns and forbidden export dependencies rejected in tests |
| Export integrity | Scoped dependency closure, exact digests, changed-preview rejection, restricted record exclusion, missing/extra member and tampering checks passed |
| Fictional interchange fixture | Verified 20 permitted records and 47 payload members; native Cervo status pending |
| Evaluation scoring | Exact scenario, criteria and snapshot validation tested; external gates rejected by local scorer |
| Relative documentation links | Passed static link check |
| Distribution package smoke | All 3 extracted ZIPs and SHA-256 checksums passed; initialized clean workspace; six simulated human-terminal approvals, revision retention, synthetic activation, local context and confirmed export/verification |

The interactive smoke used synthetic data and scripted terminal input to exercise the real owner confirmation prompts. It demonstrates command behavior rather than human approval authenticity or actual customer activation. The fictional review receipts are generated fixture evidence. The evaluation prompts and expected results have not been executed against live AI clients. The threat model assumes a trusted single local writer and backups; independent security assessment, full crash recovery, broader platforms and hostile concurrency remain unverified.

## Implementation decisions

- The portable contract uses a constrained JSON-compatible YAML subset (one JSON value per top-level key), with a dependency-free TypeScript runtime. The validator implements the emitted JSON Schema keyword subset; independent schema checks were also run with Python jsonschema. General YAML and full generic JSON Schema engines are outside this version's runtime.
- The local export is a directory with a manifest and checksums. It carries reviewed canonical records, dependencies and local receipts; raw sources, private working files and review history stay outside the default export. Restricted content stays outside all v1 exports; confidential content requires explicit scope. Cervo's future adapter must independently authorize and validate the package.
- Business Skill packages use instruction-only text resources, limited to 50 members and 1 MiB. Initial tooling covers one Company Brain, manual source references and deterministic context navigation. Live connectors, hosted storage, semantic search, agent runtime and automatic telemetry remain outside the independent product.
- MIT licensing and personal authorship are included in the proposed public package; final rights review and publication are maintainer gates. No third-party runtime dependency was included. CI uses pinned direct development dependencies; the registry was unavailable during this build, so a reviewed lockfile and remote CI remain pending.

## Next acceptance gates

1. Open the clean release in actual Codex and Claude Code environments; record named versions and complete independent setup, review and task scenarios.
2. Run a small founder/operator pilot, observe time to first value and capture maintenance feedback.
3. Complete release security, license and supported-environment review. Freeze the exact stable tag and release assets.
4. Produce the public PDF, screenshots/demo, personal website funnel and launch materials from observed behavior.
5. Later, implement and test Cervo's native adapter using the published portable contract and fictional interchange fixture. This is separate from independent Starter Kit release readiness.
