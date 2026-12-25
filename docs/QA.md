# LockScope QA — v1.0.0

Test time: 26 December 2026, MSK.

## Results

| Suite | Verified locally |
|---|---:|
| Node core and CLI tests | **71 / 71** |
| Real headless Chromium functional checks | **48 / 48** |
| Browser viewport sizes | 1440×1000, 390×844, 320×844 |
| External HTTP(S) requests in offline QA | **0** |
| JavaScript / browser errors in QA | **0** |

Tools: Node.js 24.24.0, npm 11.21.3, Chromium 158.0.8127.0. The optional Playwright QA was executed against the **standalone file://** entry point in offline browser contexts, including mobile emulation.

Recorded outputs: [Node core/CLI](core-test-output.txt), [Chromium checks](browser-test-output.txt).

Actual browser screenshots: [desktop start](desktop.png), [desktop review](desktop-review.png), [mobile start](mobile.png), [mobile review](mobile-review.png), [mobile evidence](mobile-detail.png).

## Coverage

- Reordering, additions/removals, nested/scoped package placements, distinct root declaration changes, workspace links and root/workspace direct heuristics.
- SemVer numeric and prerelease ordering, downgrades, non-SemVer values, metadata changes, source origin differences, install-script/engine/license/platform flags and integrity field changes.
- Invalid shapes/paths/UTF-8, strict byte and entry limits, standard parser own-property handling, unknown data kept out of reports.
- Actual generated npm v2/v3 snapshots from local tarball/workspace fixtures. npm pack and package-lock-only installation ran in offline mode; fixture install scripts were ignored.
- Real file pickers, paste, drop handler, clear, malformed input, prevention of stale results, all filter types, pagination, keyboard inspection, language toggle, actual JSON/Markdown downloads and privacy opt-in.
- Synthetic credential-like URL fields, source origin and integrity values do not leave the sanitized report; malicious-looking location text is inert in the browser. The app does not fetch package artifacts.
- CLI gate exit statuses, errors, byte limits, redaction and read-only reports.
- No horizontal overflow in either language at the tested sizes.

## Not verified

No physical Windows or Android device was available. Browser checks use Linux/Chromium emulation; do not claim device-specific performance. Other browsers were not exercised. The GitHub CI workflow is provided but has not been run on GitHub in this package. The app is a metadata diff only, not a vulnerability scanner, license evaluator, package validator or proof that dependency installation succeeds.

Recreate unit/CLI tests using Node 18 or newer:

~~~sh
node build.mjs
node --test test/core.test.js test/cli.test.js
~~~

Optional browser QA separately needs Playwright and a local Chromium binary:

~~~sh
CHROMIUM_PATH=/path/to/chromium QA_SCREENSHOTS=1 node test/browser.cjs
~~~

The source package is dependency-free at runtime; no external libraries are bundled.
