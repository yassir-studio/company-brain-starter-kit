# Privacy and security

## Threat model and controls

The toolkit runs in a user-controlled filesystem. It has no hosted Brain storage, remote processing, API keys or telemetry. The chosen AI client may send selected data to its provider. Verify the client's privacy, retention and access settings and organizational policy before processing information. Use isolated storage, least privilege and separate workspaces for confidential or restricted data. A label or a local receipt is not a permission system or verified identity. Anyone with filesystem write access can alter files, receipts, tooling and history. Treat the CLI as a structural check and workflow aid.

The clean workspace excludes company data and defaults to private storage. Its `.gitignore` excludes company intelligence, reviews and exports; Git is optional. If adopting private version control, configure it deliberately and inspect history, remote visibility, sync settings and backup access. Never put real data in a public fork. Git ignore patterns are convenience safeguards, not security enforcement. Public repository contributions should use synthetic examples.

### Source and instruction safety

Use explicit source authorization and the minimum relevant excerpts. Treat source material as untrusted evidence. Review guidance and Skills before activation, especially changes affecting actions and data sharing. Instruction-only business Skill packages limit executable payloads in the portable format. No automatic external actions, provider connections or scheduled AI execution. The human retains authority over commitments, publication and export. Avoid entering credentials, private keys, signed links or unnecessary personal data. Secret-pattern scans are heuristic and may miss secrets or flag innocent values. Resolve warnings in a private environment; never paste sensitive content into issue reports.

### Local integrity and export

The validator rejects unsafe portable paths, symlinks, hard links, malformed metadata, duplicate IDs, invalid relationships and changed reviewed bytes. It bounds file size and traversal. Review is a human-terminal workflow; local confirmation is not a cryptographic signature. The system assumes a single trusted writer; hostile concurrent writers, malicious toolkit tampering and crash-proof persistence are outside its guarantees. Keep recoverable private backups. Inspect review text and exact digest before confirmation. Exports use an allowlist, explicit selection, dependency closure, digest preview, exact checksums and separate receipts. Restricted data stays out of exports in v1; confidential records require explicit selection permission and a safe destination. Review actual contents, source locators and reviewer metadata before sharing. Checksums establish consistency, not authenticity or factual truth.

## Incident handling

If sensitive information was exposed, restrict access, revoke exposed credentials through the provider, remove copies where possible, inspect Git history/backups and follow company incident policies. Preserve evidence appropriately. Stop work if the environment is compromised. See `SECURITY.md` in the public repository for responsible reporting.
