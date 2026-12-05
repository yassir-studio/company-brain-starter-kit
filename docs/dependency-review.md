# Locked development dependency review — 1.0.0

Review date: 5 December 2026. User runtime dependencies: none. The bundled CLI imports only Node.js built-ins; development packages are used solely to compile TypeScript and are not copied into release workspaces or exports.

| Package | Locked version | Source | License | Disposition |
|---|---:|---|---|---|
| TypeScript | 5.8.3 | npm registry tarball with SHA-512 integrity in `cli/package-lock.json` | Apache-2.0 | Approved development compiler; not redistributed as runtime code |
| @types/node | 22.15.3 | npm registry tarball with SHA-512 integrity in `cli/package-lock.json` | MIT | Approved development declarations; not redistributed as runtime code |
| undici-types | 6.21.0 | Locked transitive dependency of @types/node with SHA-512 integrity | MIT | Approved development declarations; not redistributed as runtime code |

The maintainer installation uses `npm ci --ignore-scripts --no-audit --no-fund`. A separate registry-backed `npm audit --ignore-scripts --audit-level=high` is required locally and in CI so security review is visible rather than suppressed during installation. On 5 December 2026, Node 22.15.0 and npm 11.19.0 resolved the three locked development package nodes and reported zero known vulnerabilities at every severity. `npm query` confirmed the licenses above. Exact origins, versions and integrity values remain authoritative in the lockfile; Dependabot proposes future npm and GitHub Actions updates for review.

No third-party package files are vendored into the source inventory or distribution archives. The project-authored runtime remains MIT licensed; development-tool licenses do not replace the repository license. Re-run the locked install, advisory review, license review, compilation, generated-code parity check and full regression suite after any dependency change.
