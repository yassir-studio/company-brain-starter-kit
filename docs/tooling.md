# Local CLI

Run from the private workspace root: `node .starter-kit/brain.mjs COMMAND [options]`. Append `--brain PATH` to select another workspace. In the maintainer repository use `node cli/dist/brain.mjs COMMAND --brain examples/fictional-company`. The runtime uses Node built-ins only. `help`, `version`, `uuid` print usage, versions and a fresh ID. Validation errors return exit code 1; warnings return 0. Commands print JSON except help, UUID, context and interactive review. Tooling never calls a network service.

| Command | Usage |
|---|---|
| init | `init --name "Acme" --owner "Founder" --purpose "Company context" --use-case "Proposal drafting"` (optional `--language en`, `--industry "Software"`) |
| validate | `validate [--as-of YYYY-MM-DD]` |
| health / report | `health`, `report` (same detailed structural report, includes `brain_digest` when clean) |
| summary | `summary [--as-of YYYY-MM-DD]` (share-safe counts and generic finding categories; no paths, record IDs or digests) |
| context | `context [--domain sales] [--as-of YYYY-MM-DD] [--include-confidential]` |
| index | `index` regenerates `brain/index.md` for the current UTC day; optional `--as-of` is for explicit snapshot exploration |
| propose | `propose --from review/drafts/my-record.md --to brain/knowledge/company/my-record.md` |
| review | `review --proposal UUID --reviewer "Reviewer role"` (human interactive terminal) |
| activate | `activate` (human attests task acceptance and maintenance) |
| export | `export --all` or `export --select UUID,UUID` (preview); add `--confirm DIGEST --out exports/my-export` after inspection in an interactive human terminal; optional `--allow-confidential` |
| verify-export | `verify-export --package exports/my-export` |
| score-evaluation | `score-evaluation --scenario evaluations/scenarios/E03.json --result evaluations/results/E03.json` |

Use your actual paths and IDs. The `--brain` argument is the workspace root, not its `brain/` child. The CLI expects portable relative paths using `/` separators for drafts, canonical targets and export outputs. Absolute workspace/package paths are accepted when real path components contain no symlinks. Use real directories on systems with symlinked temp locations.

## Example new source and Knowledge

Copy the source authoring pattern from `.starter-kit/templates/records/source.md` to `review/drafts/source.md`. Replace all placeholders, quote text and set a safe reference, owner and dates. Generate its ID with `uuid`. Run `propose --from review/drafts/source.md --to brain/sources/founder-interview.md`, then review the returned proposal ID yourself. Copy the Knowledge pattern, set a new ID and link the reviewed source ID. Propose and review it. Use the guidance pattern in the same manner; propose guidance to `brain/guidance.md`. The CLI supports revisions by targeting the existing path and stable ID with revision incremented by one. Re-read the current bytes before preparing a revision. Inspect and approve exact content in the terminal. After successful review, `index` regenerates navigation.

A proposal snapshots the candidate. It records the target, base digest, candidate digest, stable ID and revision. The review command displays the full previous and proposed text, and asks for `APPROVE <token>` where the token binds the proposal ID, target, record ID, revision, kind, base digest and candidate digest. The human supplies this token. The CLI rejects a stale base, changed snapshot or wrong token. A write lock and staging directory support a single writer; on ordinary errors the old revision is restored. A process crash requires manual backup/recovery inspection. Keep private backups. Receipts bind exact bytes but are not signatures and do not authenticate a reviewer.

## Reports and warnings

Structural checks cover schemas, duplicate IDs, source references, typed relationships, supersession cycles, memory locations, dates, required Skill context, review receipts, size limits, credential patterns, portable URL policy, symlinks and unsafe paths. The `brain_digest` identifies the manifest plus record ID/revision/digest set. Detailed `validate`, `health` and `report` output exposes file paths and IDs; keep it local under ignored `reports/` if saved. Use `summary` for support sharing, then still inspect it before sending. Put generated deliverables in ignored `outputs/` and keep custom evaluation scenarios private. Warnings include review and retention dates reached or missing guidance in draft mode. Factual correctness, contradictions, approval authority, secrecy and AI output quality need human judgment. For read-only work `context` selects public/internal current records by domain plus dependencies, with warnings for unavailable dependencies. Check explicit task date. Rebuild index after review; treat a stale index as navigation only.

## Limits

Canonical files: 256 KiB each; Skill packages: at most 50 members and 1 MiB; bounded collection of 1,000 files and 20 MiB; UTF-8 LF text. The export manifest has a 2 MiB limit and packages include bounded review evidence. The validator's own JSON complexity and directory nesting limits apply. Use compact company intelligence and preserve larger original evidence externally. Source metadata and text secret detection is heuristic. See [privacy](privacy-and-security.md), [export](export-contract.md), [troubleshooting](troubleshooting.md).
