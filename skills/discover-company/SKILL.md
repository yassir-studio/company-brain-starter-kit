---
name: "discover-company"
description: "Discover company knowledge and tacit expertise through targeted interviews and approved sources. Use during initialization, expansion to a business domain, or discovery of missing expertise for a use case."
---

# Discover company intelligence

Read the shared contract in `docs/agent-workflow.md`, the current manifest and relevant domain discovery module under `.starter-kit/templates/business-domains/`.

## Method
1. Restate the first business task and its acceptance criteria. Ask which documents, people and systems are authoritative for the essential facts. Establish permitted source material, classification and owner.
2. Inventory sources with title, type, safe reference, owner, captured date, relevant locator and authority scope. Record status: available, requested, conflicting or withheld. Raw evidence stays in the user's selected location.
3. Start with existing evidence. Ask one question at a time for gaps that affect the use case. Use concrete incident questions for expertise: describe a recent case; which cues changed the decision; what alternatives were considered; what exceptions apply; who can approve; what outcome occurred?
4. Separate supported facts, historical events, procedures, proposed interpretations and open questions. Identify live values to retrieve from the original system rather than copying them into durable Knowledge.
5. Build a small plan listing proposed record type, title, domain, owner, classification, source locators, dependencies, and priority. Ask the owner to confirm the plan before drafting.

## Output
Return a source inventory, first-use knowledge plan, authority/conflict table and unresolved questions. Register actual approved source references through `extract-knowledge` and `review-intelligence`. Proceed progressively; defer unrelated domains until demanded by work.
