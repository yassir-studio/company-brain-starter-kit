# Intelligence model and canonical contract

## Record types

| Type | Location | Purpose |
|---|---|---|
| Brain manifest | `brain/brain.yaml` | Identity, purpose, owner, language and first use case |
| Guidance | `brain/guidance.md` | Reviewed company-wide instructions |
| Knowledge | `brain/knowledge/<domain>/<slug>.md` | Durable facts, definitions, policies and scope |
| Skill | `brain/skills/<skill-name>/SKILL.md` + `skill.json` | Reusable instructions and text resources |
| Memory | `brain/memory/{decisions,observations,lessons}/<slug>.md` | Historical events, decisions and retained learning |
| Source | `brain/sources/<slug>.md` | Origin, safe locator, authority and evidence scope |
| Index | `brain/index.md` | Derived navigation; never canonical intelligence |

All portable records except the Brain manifest use common metadata: `schema_version`, `id`, `type`, `title`, `domain`, `owner`, `classification`, `revision`, `lifecycle`, `recorded_at`, `source_refs`, `relationships`. Guidance and source types allow empty source refs; Knowledge and Memory require at least one. Every type has an authoritative JSON Schema in `.starter-kit/schemas/` (public repository `schemas/`). Use exact permitted fields. Unknown fields fail validation. Company-specific structure uses body sections and documented relationships rather than arbitrary metadata. Use `node .starter-kit/brain.mjs uuid` to generate IDs. UUID persists across file rename; normal document hashes are path independent. Skill name/directory remain consistent, and a renamed Skill needs a reviewed package change. Review receipt corresponds to exact record ID, revision and content digest. The manifest is created by explicit owner initialization and may be edited by the owner with stable ID preserved; approval receipts cover Guidance and intelligence records, not manifest edits.

## Metadata syntax

Use a strict, portable YAML subset: top-level lowercase keys, `key: <JSON value>` on a single line; JSON double-quoted strings, numbers, booleans, arrays and objects; optional blank lines and full-line comments. Use LF line endings, UTF-8, no BOM, control characters, YAML anchors/tags, block scalars, nested indented YAML or duplicate keys. This design avoids external runtime dependencies and ambiguous parsing. Dates are quoted `YYYY-MM-DD`; timestamps are quoted UTC `YYYY-MM-DDTHH:mm:ssZ` (milliseconds accepted). `brain.yaml` has no delimiters. Markdown records begin with `---`, metadata, `---`, then a nonempty body. SKILL.md has only `name` and `description` metadata; `skill.json` holds the company record fields.

```yaml
source_refs: [{"key":"founder-interview","source_id":"52fbaefd-63dd-4d0a-911f-95c5aab79c55","locator":"Section 2, approved customer definition"}]
relationships: [{"type":"related_to","target_id":"12bf68f8-894f-4a8d-b553-330614c84833"}]
```

Use the actual generated IDs. Link claims in the body to source keys and precise locators. Store original evidence in user-controlled storage and authorize access separately. A source record is a reference, not a live connector or permission grant. An owner-confirmed assertion can be documented as an interview or manual-observation Source. Factual verification depends on reviewing evidence.

## Identity, dates and lifecycle

`revision` starts at 1 and increases by one for updates. Each reviewed new revision retains the ID and previous bytes under `review/history/<id>/r<revision>`; the receipt remains in `review/receipts`. For distinct historical policy versions or decisions, create new IDs and use `supersedes` plus accurate effective dates. `lifecycle` is `active`, `superseded` or `archived`; applicability is independent: `effective_from` inclusive, `effective_until` exclusive. `recorded_at` is the record timestamp, `review_after` is the review due date, Memory adds `occurred_at` and `retention_review_after`. Source adds `source_type`, `origin.system`, `origin.reference`, `captured_at` and optional `source_modified_at`.

`context --as-of DATE` uses applicable intervals, Memory occurrence dates and current local receipts; an applicable active superseding record hides its target. This supports effective-date selection over retained canonical records, not full bitemporal reconstruction of what the system knew on a historical day. Record retired policy lifecycles/effective end dates explicitly to avoid accidental revival when later policies change. Historical material can be read intentionally with user authorization. Stale dates produce warnings rather than proving falsehood. For critical decisions verify stale information with the owner before use.

## Relationship and domain semantics

Types: `related_to`, `depends_on`, `derived_from`, `governs`, `supersedes`, `supports`, `contradicts`. All target IDs must exist locally, self-links, duplicate edges and supersession cycles are rejected; supersession connects same record type. Relationships express reviewed assertions, not inferred truth. Register Sources first, then Knowledge/Memory, then Skills; add forward relationships as a later reviewed revision when targets exist. `required_context` references existing non-Skill records. Domains are lowercase hyphenated slugs; available discovery modules cover company, product, market, sales, marketing, customer-success, operations, people, engineering, finance, legal, technology. Add only needed domains. The CLI builds a navigation index by domain plus company and dependency closure; it is not a semantic retriever.

## Skill packages

`SKILL.md` contains required lowercase hyphenated name/description matching directory and `skill_name`; `skill.json` is the validated metadata. Optional `references/` and `assets/` accept bounded text (`.md`, `.txt`, `.json`, `.csv`, `.yaml`, `.yml`) with portable filenames. Executable scripts and binary assets are outside this version's business Skill contract. All included members are bound to one review digest. Body instructions specify trigger, required context, inputs, decisions, exceptions, human approval, output and acceptance. The assistant executes within user-authorized capabilities.

## Information handling

Classification values are `public`, `internal`, `confidential`, `restricted`. Ordinary indexes include current public/internal records; confidential selection is explicit; restricted records never enter exports in this version. Source references and classification do not enforce ACLs. Guidance is active and public/internal. Separate sensitive contexts into genuinely access-isolated environments. Data minimization, source authority and approval are business responsibilities.
