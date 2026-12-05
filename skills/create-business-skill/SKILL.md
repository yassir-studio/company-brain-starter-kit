---
name: "create-business-skill"
description: "Capture a repeatable company procedure as a portable Agent Skills-compatible instruction package. Use when codifying expert workflows, playbooks or business task acceptance criteria."
---

# Create a business Skill

Read the shared contract, `docs/intelligence-model.md` and the `SKILL.md` / `skill.json` authoring patterns. Use one specific business task, approved Knowledge and an accountable process owner.

1. Interview the owner about a real work example: trigger, inputs, expected outcome, steps, decision cues, exceptions, escalation, approval gates and acceptance. Ask for evidence and reusable examples.
2. Resolve required current Knowledge/Memory IDs. If an essential prerequisite is missing, build and review it before the Skill. Keep variable operational data in its source system.
3. Create `review/drafts/<skill-name>/SKILL.md` with YAML `name` and `description` only, and Markdown instructions. Describe activation in the description. Add `skill.json` with company metadata, unique ID, revision, owner, classification, `required_context`, source references and relationships. The package directory and `skill_name` match the lowercase hyphenated name.
4. Add only necessary text files under `references/` or `assets/`. Version 1 accepts bounded text resources and instruction-only Skills. Specify the references to read, procedure, exceptions, human approval, expected output and acceptance criteria. Preserve user authority over external actions.
5. Propose the entire package with `propose --from review/drafts/<skill-name> --to brain/skills/<skill-name>`. Review all members through `review-intelligence`.
6. Test on a fictional or authorized case and compare with the agreed acceptance criteria. Store observed outputs separately. Propose refinements when evidence warrants them.

## Output
Return the Skill ID, package path, prerequisites, review state and observed test results. A Skill is a reusable instruction package; execution belongs to the compatible assistant.
