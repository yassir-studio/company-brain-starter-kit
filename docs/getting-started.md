# Getting started

## Requirements and safe location

Use the clean workspace ZIP from the release candidate; the source repository is for maintainers. Extract into a private folder on an authorized device. Use a file-capable AI assistant with permission to read the folder and draft files. Node.js 22+ runs the bundled dependency-free CLI; the tested environment is Node 22.16.0 on Linux. Other OS/client versions require testing. Git is optional. You may explore the Markdown manually, but canonical review and deterministic validation in this release require the CLI.

Keep original source material outside `brain/`; authorize only needed excerpts. Avoid adding secrets, signed links, personal data and restricted material to a broadly accessible workspace. The AI provider may process selected files remotely. Review the provider's settings and terms. Start with fictional data if uncertain.

## Initialize and use the assistant

Open a terminal in the extracted workspace. Run:

```sh
node --version
node .starter-kit/brain.mjs version
node .starter-kit/brain.mjs init --name "Your company" --owner "Founder" --purpose "Reliable context for business work" --use-case "Draft a proposal"
node .starter-kit/brain.mjs validate
```

Replace the values with your actual scope. A draft Brain with a missing-guidance warning is expected. The command creates `brain/brain.yaml` and private directories. Open this workspace with your authorized assistant and ask it to read `AGENTS.md` and `.starter-kit/skills/initialize-brain/SKILL.md`, then guide you through one first use case. If a client does not discover Skills automatically, explicitly provide those file paths. Client compatibility remains a live-test gate.

## Review and first value

The assistant should create source reference drafts first, then proposed guidance and Knowledge, followed by a useful business Skill if appropriate. When it provides a proposal ID, run the exact review command in your own terminal:

```sh
node .starter-kit/brain.mjs review --proposal YOUR-PROPOSAL-UUID --reviewer "Your role"
```

Inspect the current/candidate content, source evidence, classification and full token. Type the displayed approval token only when you accept the exact change. Exit without approval to request revisions. The tool writes the reviewed version and receipt and preserves the prior version. Run `validate` and `index` after review. Work with the approved context, record a real test output, and capture a meaningful Memory proposal. Once you accept one business task and the maintenance plan, run `node .starter-kit/brain.mjs activate` yourself and type `ACTIVATE`.

## Explore the fictional example

Extract the separate example ZIP and inspect `brain/`, `example-evidence/` and synthetic review receipts. Run `validate --as-of 2026-12-05` and `context --domain sales --as-of 2026-12-05`. Read the `prepare-proposal` Skill and E03/E07 scenarios. Make a disposable copy before editing. Every record, person and price is fictional; receipts are synthetic fixtures and expected results are unobserved until you run and review them.

See [tooling](tooling.md), [implementation guide](implementation-guide.md), [maintenance](maintenance-guide.md), [privacy](privacy-and-security.md) and [evaluation instructions](../evaluations/README.md).
