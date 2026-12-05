# Technical architecture — release candidate 1

The public toolkit and private intelligence are distinct. The user-owned workspace is created by extracting the clean release. `brain/` contains a single Company Brain manifest, reviewed guidance, Knowledge, business Skills, typed Memory, source references and generated navigation. `review/` contains private drafts, proposal snapshots, review receipts and previous revisions. `evaluations/` stores scenarios and private results. `.starter-kit/` contains versioned implementation Skills, schemas, authoring templates and bundled CLI. `exports/` contains explicitly confirmed packages.

```text
Private workspace
  brain/brain.yaml    identity, scope and owner
  brain/guidance.md   reviewed operating instructions
  brain/knowledge/   domain folders, canonical reviewed documents
  brain/skills/      company-specific instruction packages
  brain/memory/      decisions, observations, lessons
  brain/sources/     safe references and provenance
  brain/index.md     derived current public/internal navigation
  review/            drafts, proposal snapshots, receipts, history
  evaluations/       scenarios and local observed results
  .starter-kit/      portable tools and implementation methodology
  exports/           explicit local packages
```

Use Markdown and a strict JSON-compatible subset of YAML for metadata, stable UUIDs for identity, explicit relationship IDs, date-aware navigation, exact-byte hashes for reviews, JSON Schema contracts and a deterministic TypeScript CLI. The runtime has no external packages, network, paid API, telemetry or hosted processing. `cli/src/brain.mts` is the source; `cli/dist/brain.mjs` is the compiled release artifact. The schema evaluator supports the actual schema keyword subset in this release and fails on unknown assertions. It is not a general JSON Schema implementation. Formal OKF conformance remains unverified; Agent Skills-compatible instructions use `SKILL.md` name and description plus company sidecar metadata.

Lifecycle: source inventory → draft → proposal snapshot → owner review → canonical revision → current-context navigation → business work → reviewed Memory and improvements. Local approval receipts detect changed bytes; local filesystem authority can bypass them. Classification is advisory. Storage and client controls enforce actual access. Concurrent hostile local writers and crash-proof database transactions are outside the design; use a single writer and backups. `review/apply.lock` prevents normal CLI operations during interrupted apply. Original source evidence remains outside the portable bundle; no live provider sync is implemented.

The exported directory is a versioned interchange contract. Cervo adapts later using its own authorized import and publication workflow. This release does not depend on a live Cervo service.
