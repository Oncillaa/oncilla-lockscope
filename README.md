![LockScope · ONCILLA Night Lab](docs/brand/cover.jpg)

# LockScope

**Two npm lockfiles. One clear review.**

A small, local-first dependency change workbench for reviewing what moved between two npm lockfile snapshots. It separates changes to installation locations from root declarations and highlights evidence worth investigating before a release.

[Русский README](README.ru.md) · [Standalone HTML](dist/LockScope.html) · [QA notes](docs/QA.md) · [Why this exists](docs/DEMAND.md)

![LockScope in Chromium showing real interactive review of a synthetic npm lockfile](docs/desktop-review.png)

No server, account, API key, npm installation or external assets are needed to open the portable application. It runs from a local HTML file, even offline.

## Quick start

1. Download/extract the archive, then open **dist/LockScope.html** in a recent browser (or open the standalone HTML from the release).
2. The line marked **DEMO · SYNTHETIC DATA** uses fictional inputs. Replace both A and B using the file pickers, drag-and-drop or paste JSON.
3. Choose **Compare snapshots**. Search and filter the changes, then select an individual entry to see its source, flags, and evidence.
4. Save the complete report as JSON or Markdown. The default report omits package names and relative paths. Opt-in reports contain those identifiers: review either report before sharing. Raw resolved values, SRI values and raw dependency specs are never exported.

Compare reproducible snapshots from a project you already own. For example, on a Git repository, export the two revisions to separate files (run from its root):

~~~sh
git show HEAD~1:package-lock.json > before.json
git show HEAD:package-lock.json > after.json
~~~

Or use your own backups. Do not copy tokens or credentials into the input.

## What is tracked

| Area | Evidence shown |
|---|---|
| Installation records | Exact relative location additions, removals and changed versions; nested copies are separate. A moved location is an add/remove pair. |
| Root declarations | Changes to the root's dependencies, devDependencies, optionalDependencies and peerDependencies, separate from installation records. |
| Version | Numeric major/minor/patch, prerelease/build marker changes, downgrades; non-SemVer versions are identified but their raw values are hidden. |
| Sources / integrity | Source-category and origin differences, same-version resolved changes, integrity field changes and missing integrity on an added registry record. Raw URLs and hashes are hidden, including from both export modes. |
| Selected metadata | Install-script and link flags, flags for dependency types, deprecation, alias metadata, license metadata, Node/npm engines, OS/CPU/libc restrictions and declared dependency edges. |

The initial synthetic demo has 13 changed rows: 9 review-priority and 4 informational. Of the 13 rows, 4 are version changes, 1 added record, 1 removed record, 3 metadata changes and 4 root declaration changes. These are counts of the demonstration's data, not a real project's risk metrics.

![Mobile review and selected source-change evidence](docs/mobile-detail.png)

### Command-line use

Requires Node.js 18+; no package installation. The CLI uses the **same comparison core** as the browser.

~~~sh
node bin/lockscope.cjs examples/before.json examples/after.json
node bin/lockscope.cjs before.json after.json --format=json > report.json
node bin/lockscope.cjs before.json after.json --format=md --include-names > report.md
~~~

Optional CI gates (not a security scanner):

~~~sh
node bin/lockscope.cjs before.json after.json --check=review
node bin/lockscope.cjs before.json after.json --check=changed
~~~

Exit status **0** is a successfully computed report, even when it contains changes unless a gate was requested. **1** means the requested gate found a matching change. **2** means input/usage error. Input errors omit the user's file path and raw parser messages.

A gate can block expected changes, such as a package major version update. Treat it as a human review checkpoint, **not** a verdict about whether an installation or package is safe.

## Format and privacy

- Supports npm **package-lock.json** and **npm-shrinkwrap.json** with lockfileVersion 2 or 3, a root packages[""] record, and UTF-8 JSON. Older v1 and hidden node_modules/.package-lock.json files without a root are deliberately rejected. When v2 contains a legacy dependencies tree, the packages map determines the comparison.
- Max 8 MiB per file, 50,000 records beyond the root.
- A top-level install location matching a root declaration is labelled root direct. A nested install location matching a local workspace's declarations is labelled workspace direct. Hoisted workspace dependencies and other placements may appear as transitive/other. These are location heuristics, not a complete resolved dependency graph.
- Selected fields only: unknown fields are ignored; root project version/name and npm's legacy v2 tree are not compared. Object key ordering and OS/CPU/libc array ordering have no impact. Standard JSON parsing accepts the last value for duplicate keys.
- URL classification is conservative: official registry, another HTTPS origin, HTTP, Git, local/workspace or unknown. A mirror, Git or local dependency may be legitimate. Changed origin or integrity is not proof of tampering.
- No registry queries, vulnerability database, package install, lifecycle-script inspection, SRI calculation/verification, license-law analysis or check that the lockfile is synchronized with an external package.json. npm ci checks remain separate.
- Files stay in memory while the app is open. Clear or close to discard the app's in-memory snapshots. No activation of remote content, analytics, local-storage persistence or upload; a content-security-policy denies network connections. By default exported metadata omits names, paths, raw license/engine text, exact specs, URL values, and integrity hashes; aggregate information can still be sensitive.
- The opt-in export adds package names and relative locations only. A path or name can itself be confidential. Sharing remains your choice.

See [docs/QA.md](docs/QA.md) for what was actually tested and what remains unverified.

## Develop, build and test

~~~sh
node build.mjs
node --test test/core.test.js test/cli.test.js
~~~

Build concatenates the editable source into dist/LockScope.html, with no third-party runtime packages. Optional real-browser QA uses a separately installed Playwright and local Chromium:

~~~sh
CHROMIUM_PATH=/path/to/chromium node test/browser.cjs
~~~

The supplied examples/npm-generated snapshots were made by npm 11.21.3 in offline mode from synthetic local tarballs and one workspace. A POSIX recreation script is included. The separate visual demo under examples/before.json and examples/after.json contains fictitious integrity strings; do **not** install it as a project.

See [docs/browser-test-output.txt](docs/browser-test-output.txt) and [docs/core-test-output.txt](docs/core-test-output.txt) for recorded local runs.

## License

[MIT](LICENSE). Original JavaScript, HTML and CSS. No external runtime libraries or remote media.
