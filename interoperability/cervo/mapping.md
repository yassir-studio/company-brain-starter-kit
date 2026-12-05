# Cervo adapter implementation reference (pending verification)

The Starter Kit portable schema/export contract 1.0 (release candidate) is authoritative input. This file describes proposed native behavior. No native Cervo implementation has been executed or certified in this repository.

| Artifact | Native destination | Transformation and acceptance |
|---|---|---|
| `brain.yaml` | Selected Company Brain identity/purpose | Human selects authorized target, reconcile name and owner, preserve portable Brain ID mapping |
| `guidance.md` | Global guidance proposal | Preserve bytes/metadata, require native exact review and version change |
| `knowledge/**/*.md` | Folder-organized Knowledge drafts | Preserve paths, stable IDs, dates, provenance, classification, body; publish natively after review |
| `skills/<name>/...` | Skill drafts and supporting resources | Validate all included text files, sidecar and exact digest; import package as one mapped unit |
| `memory/*/*.md` | Typed Memory proposals | Preserve type, occurrence, recorded and retention dates, source references and historical context |
| `sources/*.md` | Manual provenance/reference entities | Preserve source identity and locator, no implicit provider OAuth or fetch |
| `relationships` | Graph edges or portable retained metadata | Resolve IDs after entity import; map semantic equivalents only, report unsupported types |
| `review/receipts/*.json` | External review evidence | Verify exact digest; never grant native authority/publication automatically |
| `reports/*.json` | Optional import report | Treat as untrusted evidence; independently validate |
| `manifest.json` | Import inventory and idempotency | Verify actual size/hash, reject extra files and traversal, check schema versions |

Cervo should implement a versioned dry-run/apply plan, explicit workspace/Brain authorization and owner mapping, stable external IDs, repeat-import deduplication, conflict previews, bounded batches and resumable imports. Preserve current/historical/future distinctions and classify access through native server-enforced policy. Record unsupported fields and native transformation outcomes. Local labels and receipts are advisory. A source reference is not a live connection. Require separate native approval, publication and authorized MCP retrieval. For Cervo operations, inspect the actual latest source and the founder's separate MVP interoperability handoff. Use the synthetic `fixtures/fictional-export/` package for schema and mapping tests; test real integration only in an authorized development environment. Preserve release tag/hash in mapping evidence.
