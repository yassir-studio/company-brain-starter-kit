---
name: "capture-memory"
description: "Capture useful business decisions, observations and lessons as reviewed organizational Memory. Use after meetings, corrections, completed tasks, decisions or recurring debriefs."
---

# Capture organizational Memory

Read `docs/agent-workflow.md` and the Memory patterns. Ask which event is worth retaining, its intended audience, retention period, evidence and owner. Review relevant existing Memory to detect duplicates by event, source ID, participants and date.

1. Select one type: decision (choice, alternatives, rationale, review conditions); observation (bounded event, evidence, uncertainty); lesson (reviewed learning, intended application, limitations). Split mixed events into linked records where needed.
2. Register or reuse an authorized source record. Preserve the occurred date separately from recorded time. Keep sensitive detail minimal. Set `retention_review_after` and appropriate classification; use stable IDs and relationships.
3. Draft the record under `review/drafts/`. Distinguish statements from verified facts, and observations from general conclusions. A material decision change uses a new record and explicit `supersedes` relationship; preserve prior evidence.
4. Propose to the matching `brain/memory/decisions/`, `observations/` or `lessons/` path. Hand off to `review-intelligence`.
5. If the reviewed Memory suggests a durable Knowledge, Guidance or Skill change, prepare a separate proposal grounded in the reviewed record. Seek the relevant authority's approval. Do not automatically promote learning or store entire conversations.

## Done when
A useful, source-linked Memory proposal exists and its review state is explicit. Report duplicate candidates, next review date, any separate improvement proposal, and what the user should apply on their next task.
