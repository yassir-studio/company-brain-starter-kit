# Troubleshooting

| Symptom | Action |
|---|---|
| Missing `brain.yaml` | Open the extracted workspace root and run `init` with actual values. A draft guidance warning is expected. |
| Invalid metadata | Use one `key: JSON value` per line, double-quote strings, inline JSON arrays, UTF-8 LF. Replace all template placeholders. |
| Missing source or relationship | Register/review the referenced record first; stage a new proposal. Confirm the stable ID. |
| Receipt mismatch | Stop regular use of the affected record. Restore the exact reviewed bytes from a private backup or review history, then create a new proposal with the next revision. Do not edit receipts. |
| Stale proposal | Re-read canonical version, regenerate the draft with next revision and create a fresh proposal. |
| Review says terminal required | Run the command yourself in a terminal with interactive stdin/stdout; do not pipe approval. |
| Apply lock remains | A process may be active or interrupted. Ensure it is stopped. Back up the entire workspace including `review/`. Inspect lock proposal ID, `review/apply-<id>/`, history, canonical target and receipt. Restore the last verified consistent snapshot or seek engineering help. Remove the lock only after restoring and checking consistency. No automatic crash recovery is claimed. |
| Export classification conflict | Inspect the dependency closure. Choose an authorized scope, or obtain an appropriate reviewed redaction/separate record. Restricted records stay out of v1 exports. |
| Portable URL rejected | Replace protected or parameterized links with an opaque local locator. Ordinary HTTP(S) document links may use only the navigation parameters listed in the privacy guide. Never weaken the check or paste the rejected value into support channels. |
| Export checksum failure | Recreate from current validated workspace and compare exact files. Do not edit manifest to bypass checks. |
| Symlink or hardlink rejected | Copy to a real private directory using regular files. Use an actual resolved path (some operating systems alias temp directories). |
| Client misses Skills | Explicitly instruct the client to read `AGENTS.md` and the chosen `.starter-kit/skills/<name>/SKILL.md`. |
| Wrong AI answer despite validation | Check task date, source authority, relevant records, dependency access and rubric. Record observed failure and propose a correction. |

If reporting an issue, start with the `summary` output, toolkit version, command, OS and a synthetic reproduction. Do not share detailed reports, terminal captures, company data, real locators or actual private paths. Review the [privacy guide](privacy-and-security.md).
