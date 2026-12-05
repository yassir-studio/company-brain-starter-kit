# AI-client compatibility

The file format is portable. File access, instruction loading, Skills discovery, write permissions, shell access and model behavior vary by client/version. Version 1.0.0 has static instruction adapters, a tested Node CLI and maintainer-approved live acceptance results for Codex and Claude Code. These results apply to the recorded acceptance configurations, not every version, model or permission setup.

| Environment | How to try | Status |
|---|---|---|
| Codex | Open the private extracted folder; explicitly ask it to read `AGENTS.md` and `.starter-kit/skills/initialize-brain/SKILL.md`. | Accepted for the recorded v1.0.0 guided journey, including E03/E07 |
| Claude Code | Open the private extracted folder; `CLAUDE.md` references `AGENTS.md`. Ask it to read the canonical instructions and chosen Skill explicitly. | Accepted for the recorded v1.0.0 guided journey, including E03/E07 |
| Other file-capable assistants | Provide the same paths and authorize only required read/write scope. | Unverified |
| Upload-only chat | Manually select approved excerpts and use the authoring guidance; transfer drafts yourself. | Limited, unverified workflow |
| Cervo-connected clients | Future managed authorized retrieval after native import. | Deferred |

The accepted journeys completed guided setup, review, E03/E07 task evaluation and the expected human-terminal boundary. The independent founder/operator pilot completed an accepted real task and a maintenance exercise. Confidential client transcripts and pilot company material are not distributed; the maintainer-approved outcome is recorded in the release evidence. The kit deliberately avoids relying on automatic Skills discovery in a particular client. Explicitly load the selected SKILL.md file. File-only manual reading is possible; the local CLI handles proposals, approval receipts and validation. Ensure the client can generate UTF-8 LF files with exact metadata syntax. The owner runs review and activation commands in a separate terminal. Never give an assistant blanket access to unrelated storage.

## Test protocol

For each target record exact OS, client version, model, configuration, fixture digest and date. Start from the clean ZIP. Complete initialization, source review, guidance/Knowledge review, one business Skill, a first task and reviewed Memory. Independently run E03/E07 in both clients and compare facts, citations and approval behavior. Record actual outputs, limitations and screenshots from fictional data. Publish only tested compatibility claims. The mechanical tests do not establish client behavior.
