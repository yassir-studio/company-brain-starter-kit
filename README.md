# Company Brain Starter Kit

**Build your company's intelligence foundation for AI.**

An open-source, local-first implementation kit by [Yassir Haouati](https://www.yassir.studio/) for founders, operators and AI-active teams. Turn existing documents and expertise into reviewed company Knowledge, reusable Skills, retained Memory, Guidance and source-linked context. Use your existing file-capable AI assistant to build and maintain the Brain in your own environment.

**Stable release:** `v1.0.0` · Free and open source under MIT · Markdown + structured metadata · Offline Node tooling. Maintainer-approved release acceptance recorded 29/29 successful remote tests, successful Codex and Claude Code journeys, and a successful independent founder/operator pilot. Cervo native import remains pending verification.

**Download:** [Starter Kit v1.0.0](https://github.com/yassir-studio/company-brain-starter-kit/releases/download/v1.0.0/company-brain-starter-kit-v1.0.0.zip) · [Fictional example v1.0.0](https://github.com/yassir-studio/company-brain-starter-kit/releases/download/v1.0.0/company-brain-example-v1.0.0.zip) · [All GitHub releases](https://github.com/yassir-studio/company-brain-starter-kit/releases)

```mermaid
flowchart LR
    A[Selected evidence and expert interviews] --> B[AI-assisted proposals]
    B --> C[Human review]
    C --> D[Private Company Brain]
    D --> E[Task-specific AI context]
    E --> F[Reviewed decisions and lessons]
    F --> B
    D --> G[Portable export]
```

## Quickstart

1. Download the clean workspace archive (`company-brain-starter-kit-v1.0.0.zip`) from the stable release. The separate fictional example archive is useful for safe exploration. Verify the matching SHA-256 value in `checksums.sha256` before extraction.
2. Extract into a private authorized folder. Install/use Node.js 22+; the bundled CLI runs offline with zero external runtime packages. Read the [Getting started guide](docs/getting-started.md) and [privacy guidance](docs/privacy-and-security.md).
3. Open the extracted workspace in your existing file-capable assistant. Provide this instruction:

> Help me build my Company Brain. Read AGENTS.md and .starter-kit/skills/initialize-brain/SKILL.md. Start with one real business task, then guide me through discovery, source extraction, human review and evaluation.

4. Initialize and review from your own terminal, following the assistant's instructions. Use `node .starter-kit/brain.mjs help` to see commands. The private Brain starts with your actual company context; the authoring templates are separate from canonical intelligence.

## What you build

| Intelligence | Purpose |
|---|---|
| Guidance | Company-wide operating instructions and boundaries |
| Knowledge | Reviewed current and historical business facts and policies |
| Skills | Reusable company-specific procedures and resources |
| Memory | Decisions, observations and lessons |
| Sources | Traceable evidence references |
| Relationships | Explicit dependencies, provenance and supersession |

The method follows discover → extract → structure → review → use → learn → maintain. One meaningful business task is the activation objective. Expand only into domains that support real work.

## What's included

- Nine implementation Skills, twelve business-domain discovery modules and two reusable business Skill patterns.
- An isolated private workspace template, typed Markdown/JSON schemas, explicit proposal and review workflows, temporal navigation and local validation.
- Northstar Loom, a fully fictional company with 21 synthetic reviewed records, two business Skills, original fictional evidence and dated pricing policies.
- Twelve evaluation scenarios, including ten practical scenarios and two external acceptance gates. Expected results are test oracles, not observed model results.
- Versioned export manifest, review evidence, exact content checksums and a fictional Cervo interoperability fixture. Cervo adaptation and real import remain deferred.

## Explore the example from the source tree

```sh
node cli/dist/brain.mjs validate --brain examples/fictional-company --as-of 2026-12-05
node cli/dist/brain.mjs context --brain examples/fictional-company --domain sales --as-of 2026-12-05
node cli/dist/brain.mjs export --brain examples/fictional-company --all
node --test cli/tests/*.test.mjs
```

The export command above previews a package. Confirm in your own terminal only after inspecting it. Learn from the [fictional company](examples/fictional-company/README.md) and [evaluation suite](evaluations/README.md). Use disposable copies for mutating tests.

## Documentation

| Guide | Purpose |
|---|---|
| [Architecture](docs/architecture.md) | System boundaries and private workspace |
| [Getting started](docs/getting-started.md) | First setup and use |
| [Implementation methodology](docs/implementation-guide.md) | Discovery, review, first value |
| [Intelligence model](docs/intelligence-model.md) | Record schemas, dates and relationships |
| [CLI](docs/tooling.md) | Commands and local review |
| [Maintenance](docs/maintenance-guide.md) | Continuous learning and knowledge health |
| [Privacy and security](docs/privacy-and-security.md) | Actual trust boundaries |
| [AI clients](docs/supported-ai-clients.md) | Manual invocation and live-test requirements |
| [Export contract](docs/export-contract.md) | Manifest and exact hash algorithms |
| [Cervo migration](docs/cervo-migration.md) | Deferred native integration |
| [Troubleshooting](docs/troubleshooting.md) | Recovery and safe support |
| [Evaluation](evaluations/README.md) | Task scenarios and grading |
| [Release process](docs/release-process.md) | Engineering and launch gates |
| [v1.0.0 release notes](docs/release-notes-v1.0.0.md) | Stable assets, evidence and limitations |
| [Research basis](docs/research-basis.md) | Selected scientific and engineering references |

## Requirements and boundaries

Node 22+ is the runtime target, tested on Node 22.16.0/Linux. You supply the AI assistant and authorized storage; your chosen provider may process selected content remotely. The kit has no hosted Brain processing, automatic telemetry, live connectors or agent runtime. Local review receipts detect changed bytes and record self-reported review. They are not signatures, access controls or independent factual verification. Classification describes handling; use access-isolated storage for sensitive data. Protect original evidence and verify outputs with responsible humans.

## Open source

Licensed under [MIT](LICENSE). Contributions and reproducible synthetic issue reports are welcome; see [CONTRIBUTING.md](CONTRIBUTING.md), [SECURITY.md](SECURITY.md), [CHANGELOG.md](CHANGELOG.md) and [CITATION.cff](CITATION.cff). The public implementation PDF, demo and website funnel are separate editorial and launch assets to be finalized against the tested release. The project is independent of Cervo's production launch.
