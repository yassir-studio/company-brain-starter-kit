# Getting started

## Requirements and safe location

Use the clean `company-brain-starter-kit-v1.0.0.zip` workspace from the stable GitHub release; the source repository archive is for maintainers and audit. Verify its SHA-256 checksum, then extract it into a private folder on an authorized device. Archive extraction does not establish private host permissions: on Windows inspect Properties → Security and inherited ACLs; on POSIX use a private parent and verify owner-only access (for example `chmod 700` on a dedicated workspace you own). Review synchronization, backups and AI-client folder scope. The CLI requests owner-only modes for new private directories but never rewrites an existing directory's access policy. Use a file-capable AI assistant with permission to read the folder and draft files. Node.js 22+ runs the bundled dependency-free CLI; release packaging and archive verification run on Linux CI. Other operating systems and unrecorded client versions require testing. Git is optional. You may explore the Markdown manually, but canonical review and deterministic validation require the CLI.

Keep original source material outside `brain/`; authorize only needed excerpts. Avoid adding secrets, signed links, personal data and restricted material to a broadly accessible workspace. The AI provider may process selected files remotely. Review the provider's settings and terms. Start with fictional data if uncertain.

## Initialize and use the assistant

Open a terminal in the extracted workspace. Run:

```sh
node --version
node .starter-kit/brain.mjs version
node .starter-kit/brain.mjs init --name "Your company" --owner "Founder" --purpose "Reliable context for business work" --use-case "Draft a proposal"
node .starter-kit/brain.mjs validate
```

Replace the values with your actual scope. A draft Brain with a missing-guidance warning is expected. The command creates `brain/brain.yaml` and private directories. Open this workspace with your authorized assistant and ask it to read `AGENTS.md` and `.starter-kit/skills/initialize-brain/SKILL.md`, then guide you through one first use case. If a client does not discover Skills automatically, explicitly provide those file paths. Maintainer-approved Codex and Claude Code journeys passed the stable acceptance protocol; other clients and configurations remain unverified.

## Review and first value

The assistant should create source reference drafts first, then proposed guidance and Knowledge, followed by a useful business Skill if appropriate. When it provides a proposal ID, run the exact review command in your own terminal:

```sh
node .starter-kit/brain.mjs review --proposal YOUR-PROPOSAL-UUID --reviewer "Your role"
```

Inspect the current/candidate content, source evidence, classification and full token. Type the displayed approval token only when you accept the exact change. Exit without approval to request revisions. The tool writes the reviewed version and receipt and preserves the prior version. Run `validate` and `index` after review. Work with the approved context, record a real test output, and capture a meaningful Memory proposal. Once you accept one business task and the maintenance plan, run `node .starter-kit/brain.mjs activate` yourself and type `ACTIVATE`.

## Explore the fictional example

Extract the separate example ZIP and inspect `brain/`, `example-evidence/` and synthetic review receipts. Run `validate --as-of 2026-12-05` and `context --domain sales --as-of 2026-12-05`. Read the `prepare-proposal` Skill and E03/E07 scenarios. Make a disposable copy before editing. Every record, person and price is fictional; receipts are synthetic fixtures and expected results are unobserved until you run and review them.

See [tooling](tooling.md), [implementation guide](implementation-guide.md), [maintenance](maintenance-guide.md), [privacy](privacy-and-security.md) and [evaluation instructions](../evaluations/README.md).
