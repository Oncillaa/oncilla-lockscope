# Why LockScope is separate from the existing Oncilla tools

Research snapshot: 26 Dec 2026, MSK.

Oncilla's portfolio already has ReleaseProof (artifact manifest and ZIP structure review), RepoGuard (single-repository read-only hygiene checks), EnvCompass (runtime declarations), PatchDeck (unified-diff review), TraceLens (log investigation) and SchemaDelta (SQLite schema changes). None of these is a dedicated two-snapshot npm installation-record/lockfile workbench. LockScope deliberately does not duplicate their core roles.

## Observable problem

- [npm package-lock.json documentation](https://docs.npmjs.com/files/package-lock.json/) describes a lockfile as a concrete installation tree; the packages records include entries such as version, resolved, integrity and the install-script flag. A semantic review should treat the package records as structured data rather than only changed lines.
- [npm/cli issue #2635](https://github.com/npm/cli/issues/2635): a user reported ordering churn that obscured substantive lockfile changes.
- [npm/cli issue #6301](https://github.com/npm/cli/issues/6301): a reported npm-install case involved removed integrity/resolved metadata. These changes do not by themselves prove tampering.
- [npm/cli issue #8674](https://github.com/npm/cli/issues/8674): one reported update produced a lockfile that npm ci rejected as inconsistent. LockScope does not diagnose package.json/lock synchronization, but makes changes visible before that separate CI check.
- [GitHub dependency review](https://docs.github.com/en/code-security/concepts/supply-chain-security/dependency-review) addresses direct and transitive dependency changes within a PR. LockScope serves the smaller offline/pre-commit case: two arbitrary local snapshots, no repo integration, no account, no network or remote vulnerability database required.

These references establish actual reported workflow problems and existing interest in dependency changes. They do not prove demand for this specific tool, future stars, downloads or revenue.

## Files and provenance

The comparison implementation, CLI, UI, illustration, visual demo and test code are original. No third-party code or screenshot was copied into the app. A separate set of four real synthetic npm lockfiles is generated locally by npm. Readable UI screenshots are from the locally built version running in Chromium.
