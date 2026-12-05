# Portable export contract 1.0

The public schemas and this document define the exchange format. The CLI exports a directory, which the user may archive separately using their own safe tooling. No upload or live import takes place. Schema and export versions are `1.0`; toolkit version is `1.0.0`; Cervo compatibility is `pending-verification`.

## Layout

```text
manifest.json
brain.yaml
guidance.md
knowledge/...
skills/<skill-name>/SKILL.md
skills/<skill-name>/skill.json
skills/<skill-name>/references/... (optional)
skills/<skill-name>/assets/... (optional)
memory/{decisions,observations,lessons}/...
sources/...
review/receipts/<record-id>-r<revision>.json
reports/validation.json
reports/compatibility.json
```

Brain manifest and current reviewed guidance accompany the package. Selected records include their source-reference targets, all explicit relationship targets, and required Skill context recursively. This may include archived, superseded or future-effective records; preserve lifecycle and applicability metadata. Active Brain exports require at least one current Knowledge record. `--all` means all allowed records, not every file in the workspace. Public/internal records are eligible; `--allow-confidential` enables confidential selection after inspection; restricted records remain excluded. A dependency outside the allowed scope blocks export rather than silently dropping a relationship. The preview lists actual member paths, record IDs, classifications, hashes, sizes and omission count, plus a local-only disclosure of manifest identity fields, reviewer metadata, source locators and noncurrent records. Every byte requires authorization for the intended recipient. If metadata is unsuitable, create a separately reviewed redacted revision or source record; silent post-review edits would invalidate exact digests and receipts. Changes invalidate confirmation. Export contains current canonical revisions and their receipts; historical revisions stored under `review/history` do not travel by default. Historical canonical policy records may travel. Raw evidence, live credentials, drafts, tooling, private evaluation outputs and caches remain outside the package.

## Exact digest algorithm

All payloads are UTF-8 LF text; hash the exact bytes. For a single Markdown record, the unit member name is the literal `record`. For a Skill, use relative POSIX package member paths. For each member compute lowercase SHA-256 hex and byte length. Sort member names by ascending code-unit lexical order (portable ASCII paths). Serialize an array of `[member_path, sha256, size]` using JavaScript `JSON.stringify` compact JSON, UTF-8, without trailing newline. SHA-256 of these bytes is the unit `digest`. Rename of a normal Markdown file preserves digest; Skill member changes affect it. Receipt `record_id`, `revision`, `digest` must match. The review token hashes compact JSON array `[proposal_id, target, record_id, revision, kind, base_digest_or_null, candidate_digest]` and requires human typing. This is a change-binding convention, not a signature.

The `selection_digest` uses the same array algorithm with full package-relative paths for manifest-excluded content, including current receipts and `brain.yaml`, and excluding generated `reports/`. The actual exported `manifest.json` lists every other member, including reports, with path, SHA-256 and bytes. Manifest does not hash itself. The report documents local structural checks and pending compatibility; report content and review evidence are untrusted assertions until independently validated. `manifest.records` maps each stable ID, type, revision, digest, classification, path and receipt path. `created_at` anchors the effective-date checks for package verification. `verify-export` rejects extra/missing members, checksum discrepancies, traversal, unsupported fields/types, missing receipt/record/reference, invalid metadata and restricted records. Checksums do not prove origin, authenticity, authority or truth.

## Commands

```sh
node .starter-kit/brain.mjs export --all
# Inspect the exact preview. Replace DIGEST with its selection_digest.
node .starter-kit/brain.mjs export --all --confirm DIGEST --out exports/company-brain
node .starter-kit/brain.mjs verify-export --package exports/company-brain
```

For a narrower selection use `--select UUID,UUID` with exact IDs; repeat the same flags when confirming. Run final confirmation yourself in an interactive terminal after inspecting the full local-only disclosure and destination controls. Output directory must be new and under `exports/`. Use the preview again after any change. The schema version is pinned; future metadata-classification or redacted-receipt representations require an explicit compatibility decision rather than mutation of the 1.0 contract.

## Cervo integration boundary

Cervo must validate actual bytes, schemas, inventory, paths, review evidence and native mappings independently, establish authorized target Brain and human approvals, and make imported content available only through native policy. IDs support idempotent mapping but Cervo implementation is deferred. No claim of working native import or MCP retrieval is made by this export.
