#!/usr/bin/env sh
# Creates only new synthetic local npm packages in a temporary directory.
# No registry use, installation scripts or network; npm 11.21.3 used for the snapshots.
set -eu
OUT="$(CDPATH= cd -- "$(dirname -- "$0")" && pwd)"
TMP="$(mktemp -d)"
trap 'rm -rf "$TMP"' EXIT HUP INT TERM
export npm_config_cache="$TMP/cache" npm_config_registry=http://127.0.0.1:9
for STATE in before after; do
  P="$TMP/$STATE"
  mkdir -p "$P/pkg" "$P/project/vendor" "$P/project/packages/panel"
  if [ "$STATE" = before ]; then
    V=1.0.0
    SCRIPT=''
  else
    V=1.1.0
    SCRIPT=', "scripts": {"install": "node --version"}'
  fi
  printf '{"name":"@lockscope/demo", "version":"%s", "license":"MIT", "files":["index.js"]%s}\n' "$V" "$SCRIPT" > "$P/pkg/package.json"
  printf 'module.exports = %s;\n' 42 > "$P/pkg/index.js"
  (cd "$P/pkg"; npm pack --offline --ignore-scripts --pack-destination="$P/project/vendor" --json >/dev/null)
  TARBALL="$(basename "$P"/project/vendor/*.tgz)"
  printf '{"name":"synthetic-workshop", "version":"1.0.0", "private":true,"workspaces":["packages/*"], "dependencies":{"@lockscope/demo":"file:vendor/%s", "local-panel":"*"}}\n' "$TARBALL" > "$P/project/package.json"
  printf '{"name":"local-panel","version":"%s","license":"MIT"}\n' "$V" > "$P/project/packages/panel/package.json"
  (cd "$P/project"; npm install --package-lock-only --lockfile-version=3 --offline --ignore-scripts --no-audit --no-fund >/dev/null)
  cp "$P/project/package-lock.json" "$OUT/$STATE.json"
  rm "$P/project/package-lock.json"
  (cd "$P/project"; npm install --package-lock-only --lockfile-version=2 --offline --ignore-scripts --no-audit --no-fund >/dev/null)
  cp "$P/project/package-lock.json" "$OUT/$STATE-v2.json"
done
printf 'npm %s: four generated lockfiles, no external registry used.\n' "$(npm --version)"
