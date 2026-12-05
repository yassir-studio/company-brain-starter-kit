# Company Brain Starter Kit

### Build a Company Brain for your AI assistants.

An open-source, local-first implementation kit for founders, operators and AI-active teams. Organize your company's knowledge, decisions, procedures and source evidence into structured intelligence that your existing AI assistants can use and help maintain.

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Version: v1.0.0](https://img.shields.io/badge/Release-v1.0.0-1D2D50)](https://github.com/yassir-studio/company-brain-starter-kit/releases/tag/v1.0.0)
[![Node.js 22+](https://img.shields.io/badge/Node.js-22%2B-339933)](https://nodejs.org/)
[![Repository verification](https://github.com/yassir-studio/company-brain-starter-kit/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/yassir-studio/company-brain-starter-kit/actions)
![Local-first](https://img.shields.io/badge/Architecture-Local--First-164FC3)

**[Download Starter Kit](https://github.com/yassir-studio/company-brain-starter-kit/releases/download/v1.0.0/company-brain-starter-kit-v1.0.0.zip)** · **[Explore Example](https://github.com/yassir-studio/company-brain-starter-kit/releases/download/v1.0.0/company-brain-example-v1.0.0.zip)** · **[Getting Started](docs/getting-started.md)** · **[Community](https://github.com/yassir-studio/company-brain-starter-kit/discussions)**

Free to use under MIT. User-managed storage, Markdown and structured metadata, with a bundled offline Node.js utility.

## Downloads

| Package | Contents |
|---|---|
| [Starter Kit v1.0.0](https://github.com/yassir-studio/company-brain-starter-kit/releases/download/v1.0.0/company-brain-starter-kit-v1.0.0.zip) | Clean workspace to build your own Company Brain |
| [Northstar Loom example](https://github.com/yassir-studio/company-brain-starter-kit/releases/download/v1.0.0/company-brain-example-v1.0.0.zip) | Complete fictional implementation for learning and evaluation |
| [Source repository archive](https://github.com/yassir-studio/company-brain-starter-kit/releases/download/v1.0.0/company-brain-starter-kit-source-v1.0.0.zip) | Engineering source for development and contributions |
| [SHA-256 checksums](https://github.com/yassir-studio/company-brain-starter-kit/releases/download/v1.0.0/checksums.sha256) | Verify the integrity of the three archives |

See the [latest stable release](https://github.com/yassir-studio/company-brain-starter-kit/releases/latest) and [all releases](https://github.com/yassir-studio/company-brain-starter-kit/releases). Start with the fictional example to explore the workflow safely.

## What is a Company Brain?

A Company Brain organizes company intelligence so that people and AI assistants can retrieve relevant business context for a task. It contains reviewed facts and policies, reusable procedures, operating guidance, historical decisions, lessons and references to original evidence.

For example, an assistant preparing a commercial proposal can consult the applicable pricing policy, reviewed product capabilities and the company's proposal preparation Skill. The same intelligence can support customer onboarding, content drafting, internal operations and other authorized business tasks.

```mermaid
flowchart TD
    A[Company documents and human expertise] --> B[AI-assisted discovery and extraction]
    B --> C[Structured intelligence proposals]
    C --> D[Human review]
    D --> E[Private Company Brain]
    E --> F[Task-specific context and Skills]
    F --> G[Business task]
    G --> H[Decisions, observations and lessons]
    H --> C
    E --> I[Portable intelligence export]
```

Your chosen AI assistant supports interviews, drafting and task execution. The local CLI manages proposals, review receipts, structural validation, context navigation and portable exports. Each accepted task creates an opportunity to review and improve the intelligence.

## Quickstart

The initial setup takes a few commands. Complete the implementation around one meaningful business task, at a pace suited to your company and source material.

### 1. Prepare your workspace

Install [Node.js 22 or later](https://nodejs.org/), download the clean Starter Kit ZIP and compare its SHA-256 hash with `checksums.sha256`. Extract it into a private, authorized folder on your device. Check folder permissions, backup and synchronization settings, and the data handling policy of your file-capable AI assistant before introducing company information.

Open a terminal in the extracted workspace:

```sh
node --version
node .starter-kit/brain.mjs version
```

The bundled CLI runs offline using Node.js built-in modules. Git is optional, and your chosen AI service may have its own subscription or usage costs.

### 2. Initialize your Company Brain

Replace the illustrative values with your intended company scope:

```sh
node .starter-kit/brain.mjs init --name "Your Company" --owner "Founder" --purpose "Reliable company intelligence for business work" --use-case "Prepare commercial proposals"
```

### 3. Start the guided implementation

Open the extracted folder in your authorized AI assistant and provide this instruction:

```text
Help me build my Company Brain.
Read AGENTS.md and .starter-kit/skills/initialize-brain/SKILL.md.
Begin with one meaningful business use case. Guide me through company discovery,
source selection, structured intelligence proposals, human review, business
Skill creation and evaluation. Help me complete my first useful business task.
Leave approval, activation and final export confirmation for my own terminal.
```

The assistant can prepare drafts and proposals using the included Skills. Inspect the evidence and exact proposed content before approving each change in your terminal. The [Getting Started guide](docs/getting-started.md) walks through the review and activation commands.

### 4. Validate and maintain your Brain

```sh
node .starter-kit/brain.mjs validate
node .starter-kit/brain.mjs health
node .starter-kit/brain.mjs index
node .starter-kit/brain.mjs help
```

A draft Brain may report missing guidance while you prepare its first reviewed intelligence. Keep detailed diagnostics local. Use `node .starter-kit/brain.mjs summary` for a minimized structural support summary, and inspect it before sharing.

## What you build

| Component | Purpose | Example |
|---|---|---|
| Guidance | Company-wide operating instructions and boundaries | Communication and approval policies |
| Knowledge | Reviewed business facts and policies | Product capabilities, pricing and customer segments |
| Skills | Reusable company-specific procedures | Preparing a proposal or onboarding a customer |
| Memory | Decisions, observations and lessons | A pricing decision and its rationale |
| Sources | Traceable references to original evidence | Documents, interviews and meeting records |
| Relationships | Dependencies, provenance and supersession between records | A new policy superseding a previous one |

An initialized workspace has the following structure (selected paths):

```text
company-brain-workspace/
├── AGENTS.md
├── CLAUDE.md
├── brain/
│   ├── brain.yaml
│   ├── guidance.md         # created through review
│   ├── knowledge/
│   ├── skills/
│   ├── memory/
│   │   ├── decisions/
│   │   ├── observations/
│   │   └── lessons/
│   └── sources/
├── review/
│   ├── drafts/
│   ├── proposals/
│   ├── receipts/
│   └── history/
├── evaluations/
├── exports/
├── outputs/
├── reports/
├── docs/
└── .starter-kit/
    ├── brain.mjs
    ├── version.json
    ├── schemas/
    ├── skills/
    └── templates/
```

Company intelligence stays separate from the toolkit. Records use human-readable Markdown, structured metadata and stable identifiers. Review receipts bind approved records to exact content digests; effective dates and explicit relationships support navigation through current and historical information.

Read the [Architecture](docs/architecture.md) and [Intelligence Model](docs/intelligence-model.md) for the full contract.

## What's included

### Nine implementation Skills

| Skill | Purpose |
|---|---|
| [Initialize Brain](skills/initialize-brain/SKILL.md) | Establish the scope and first business task |
| [Discover Company](skills/discover-company/SKILL.md) | Guide focused company discovery |
| [Extract Knowledge](skills/extract-knowledge/SKILL.md) | Turn authorized evidence into structured proposals |
| [Review Intelligence](skills/review-intelligence/SKILL.md) | Guide source-based human review |
| [Create Business Skill](skills/create-business-skill/SKILL.md) | Prepare reusable company-specific procedures |
| [Capture Memory](skills/capture-memory/SKILL.md) | Retain decisions, observations and lessons |
| [Maintain Brain](skills/maintain-brain/SKILL.md) | Assess freshness and prepare updates |
| [Evaluate Brain](skills/evaluate-brain/SKILL.md) | Evaluate intelligence and practical task results |
| [Prepare Cervo Migration](skills/prepare-cervo-migration/SKILL.md) | Prepare a local portable package for future integration |

### Business-domain modules and intelligence schemas

Twelve [discovery modules](templates/business-domains/) cover company, product, market, sales, marketing, customer success, operations, people, engineering, finance, legal and technology. Select the domains relevant to your first use case and expand as needed.

The eleven [schemas](schemas/) define Brain manifests, intelligence records, proposals, review receipts, evaluation scenarios and results, and portable exports. Authoring patterns and two business Skill templates help create consistent records.

### Local CLI

| Command | Function |
|---|---|
| `init`, `uuid` | Initialize a Brain and generate identifiers |
| `propose`, `review` | Prepare version-bound proposals and review exact content |
| `validate`, `health` | Check structure, references, integrity and freshness |
| `index`, `context` | Generate navigation and select applicable context |
| `activate` | Record owner acceptance of the first task and maintenance setup |
| `report`, `summary` | Produce detailed local reports and minimized structural summaries |
| `score-evaluation` | Check recorded evaluation criteria |
| `export`, `verify-export` | Prepare and verify scoped portable packages |
| `version`, `help` | Inspect versions and command syntax |

See the [CLI reference](docs/tooling.md) for the exact syntax and approval workflow.

### Evaluation and portability

The [evaluation suite](evaluations/README.md) includes twelve scenarios: ten practical assessments and two external acceptance gates. Scenarios cover company knowledge, pricing, decisions, business Skills, revisions, learning, untrusted source instructions and cross-client consistency. Expected results support human evaluation of actual assistant outputs.

Portable exports include selected reviewed records, required dependencies, the Brain manifest, review receipts and file checksums. Inspect the export preview and metadata disclosure before confirming. The [export contract](docs/export-contract.md) defines the package format. Native Cervo migration is planned and remains pending verification; the local kit operates independently.

## Explore Northstar Loom

Northstar Loom is a fictional software company used to demonstrate a complete Company Brain. It contains 21 synthetic intelligence records, six original fictional source documents, two business Skills and generated review receipts.

| Intelligence | Records |
|---|---:|
| Guidance | 1 |
| Knowledge | 9 |
| Skills | 2 |
| Memory | 3 |
| Sources | 6 |
| **Total** | **21** |

The example includes three dated pricing policies. A proposal for a new customer in December 2026 uses the applicable USD 99 monthly policy. The previous policy was USD 79, and the January 2027 policy is USD 119. Existing contracts govern customer-specific terms.

[Download the example](https://github.com/yassir-studio/company-brain-starter-kit/releases/download/v1.0.0/company-brain-example-v1.0.0.zip), extract it and run the following from the extracted folder:

```sh
node .starter-kit/brain.mjs validate --as-of 2026-12-05
node .starter-kit/brain.mjs context --domain sales --as-of 2026-12-05
```

Ask your AI assistant to use the selected context and the `prepare-proposal` Skill to draft a proposal as of 5 December 2026, citing the applicable records and identifying missing information. Assess the result with E03 and E07 in the evaluation suite. Keep expected answers with the evaluator when testing blind.

Every company detail and review receipt in Northstar Loom is synthetic. Explore the [fictional company source](examples/fictional-company/README.md) for additional instructions.

## AI-client compatibility and verification

The toolkit uses portable files and explicit instruction paths. Codex and Claude Code are the primary client environments. Compatibility depends on the installed client version, model, permissions, operating system and instruction handling.

| Environment | Approach | Status |
|---|---|---|
| Codex | `AGENTS.md` and explicitly selected Skills | Maintainer-confirmed guided acceptance |
| Claude Code | `CLAUDE.md`, canonical instructions and selected Skills | Maintainer-confirmed guided acceptance |
| Other file-capable assistants | Explicitly authorize workspace access and load relevant Skills | Individual compatibility testing required |
| Upload-only chats | Manually transfer approved excerpts and draft records | Limited workflow; unverified |

See [AI-client compatibility](docs/supported-ai-clients.md) for test scope and configuration guidance.

### Engineering evidence

| Verification | Evidence |
|---|---|
| Stable release preparation | 36/36 regression tests passed on Linux CI, before and after rebuilding the CLI |
| Historical RC1 verification | 29/29 remote tests passed |
| Build dependencies | Locked development dependencies; zero known vulnerabilities reported by the dated CI audit |
| Build consistency | TypeScript compilation and generated JavaScript parity passed |
| Distribution | Release inventory, checksums and extracted archive smoke tests passed |
| Schema and Skill checks | Eleven schemas and nine implementation Skill entrypoints checked |
| Fictional workspace | 21 synthetic records; 20 permitted records in the export fixture |
| Live implementation | Maintainer-confirmed guided Codex and Claude Code acceptance and independent operator pilot |
| Cervo native import | Pending verification |

Mechanical tests establish local software behavior. Human review, source authority, client configuration and observed task outcomes remain necessary for assessing the usefulness of actual company intelligence.

[GitHub Actions](https://github.com/yassir-studio/company-brain-starter-kit/actions) · [Engineering verification](docs/engineering-verification.md) · [Dependency review](docs/dependency-review.md) · [v1.0.0 release notes](docs/release-notes-v1.0.0.md)

## Documentation

| Guide | Purpose |
|---|---|
| [Getting Started](docs/getting-started.md) | Setup and first implementation |
| [Implementation Guide](docs/implementation-guide.md) | Discovery, review and first useful task |
| [AI Agent Workflow](docs/agent-workflow.md) | Assistant responsibilities and approval boundaries |
| [Maintenance Guide](docs/maintenance-guide.md) | Review freshness and update intelligence |
| [Troubleshooting](docs/troubleshooting.md) | Recovery and support |
| [Architecture](docs/architecture.md) | System and workspace boundaries |
| [Intelligence Model](docs/intelligence-model.md) | Record structures, dates and relationships |
| [CLI Reference](docs/tooling.md) | Local commands and examples |
| [Privacy and Security](docs/privacy-and-security.md) | Data handling and trust boundaries |
| [AI-client Compatibility](docs/supported-ai-clients.md) | Configuration and evaluation |
| [Export Contract](docs/export-contract.md) | Package structure and hashing |
| [Evaluations](evaluations/README.md) | Scenarios, rubrics and expected results |
| [Cervo Migration](docs/cervo-migration.md) | Planned managed interoperability |
| [Engineering Verification](docs/engineering-verification.md) | Observed test evidence and limits |
| [Dependency Review](docs/dependency-review.md) | Development dependency versions and licenses |
| [Release Process](docs/release-process.md) | Build, acceptance and publication |
| [Release Notes](docs/release-notes-v1.0.0.md) | Version 1.0.0 capabilities and boundaries |
| [Research Basis](docs/research-basis.md) | Selected scientific and engineering references |
| [Glossary](docs/glossary.md) | Company Brain terminology |

For engineering and contributions, the repository organizes source under `cli/`, implementation instructions under `skills/`, schemas under `schemas/`, authoring patterns under `templates/`, synthetic material under `examples/`, evaluations under `evaluations/`, packaging under `scripts/` and interoperability material under `interoperability/`.

From the source repository, developers can run:

```sh
node --test cli/tests/*.test.mjs
```

Follow the [release process](docs/release-process.md) for locked builds and Linux archive smoke tests.

## Community and contributions

Use [GitHub Discussions](https://github.com/yassir-studio/company-brain-starter-kit/discussions) for implementation questions, use cases, architectural conversations and improvement ideas. Use [GitHub Issues](https://github.com/yassir-studio/company-brain-starter-kit/issues) for reproducible defects and actionable requirements. The [milestones](https://github.com/yassir-studio/company-brain-starter-kit/milestones) track planned work.

Contributions from founders, operators, engineers and researchers are welcome. Read [CONTRIBUTING.md](CONTRIBUTING.md), follow the engineering instructions in [AGENTS.md](AGENTS.md), and use synthetic examples in public submissions. A star helps others discover the project.

## Privacy, security and license

The CLI runs locally and has zero third-party runtime dependencies. Your chosen AI assistant may process selected information remotely according to its provider settings and terms. Review company policy, storage permissions, backup access and the assistant's data handling before use.

Classification labels, local receipts, path controls and credential-pattern checks are workflow protections. Use authorized storage and provider controls for access enforcement. The toolkit assumes a trusted single local writer; independent identity verification, cryptographic approval signatures, hosted access control and factual assurance remain outside its scope.

Use opaque source locators for protected links, review all proposed intelligence, and inspect every byte intended for export. Keep company-specific drafts, reports, outputs and evaluation notes private. Store only authorized evidence, and use synthetic reproductions in support requests. The heuristic checks can miss sensitive material.

Read [Privacy and Security](docs/privacy-and-security.md) before introducing company information. Report vulnerabilities privately using [SECURITY.md](SECURITY.md).

The core Starter Kit is free under the [MIT License](LICENSE), which permits use, modification and redistribution, including commercial use, subject to its terms and required notices.

## About the author

Created and maintained by [Yassir Haouati](https://www.yassir.studio/), an operator-engineer working across AI infrastructure, organizational intelligence and business systems. The project brings research on knowledge representation, organizational memory, context engineering and intelligence governance into a practical implementation framework.

For research or publications, use the project's [citation metadata](CITATION.cff).

**[Official website](https://www.yassir.studio/)** · **[GitHub profile](https://github.com/yassir-studio)** · **[Releases](https://github.com/yassir-studio/company-brain-starter-kit/releases)** · **[Community](https://github.com/yassir-studio/company-brain-starter-kit/discussions)**

Copyright © 2026 Yassir Haouati. MIT License.
