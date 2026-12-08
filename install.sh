#!/bin/sh
# Copy this checkout into a Rune plugins directory.
#
# Only the files below are published; everything else in the target directory is
# removed, so an installed plugin is always exactly what this checkout produces
# (a git clone in place keeps .git, workflow/ and the docs, which the plugin never
# reads). The canonical notices file travels with the bundle it describes.
set -eu

root=$(cd "$(dirname "$0")" && pwd)
target=${1:-"$HOME/Library/Application Support/rune-opencode/plugins/opencode-hub"}
payload="init.js plugin.toml workflow-bundle.js WORKFLOW-LICENSES.txt icons"

case "$target" in
  */opencode-hub) ;;
  *) echo "refusing: target must end with /opencode-hub (got $target)" >&2; exit 1 ;;
esac

stage=$(mktemp -d)
trap 'rm -rf "$stage"' EXIT
for item in $payload; do cp -R "$root/$item" "$stage/"; done

mkdir -p "$target"
rsync -a --delete --exclude .DS_Store "$stage/" "$target/"

echo "installed $target"
for item in $payload; do echo "  $item"; done
md5 -q "$target/init.js" "$target/workflow-bundle.js" 2>/dev/null || md5sum "$target/init.js" "$target/workflow-bundle.js"
echo "reload in Settings › Extensions › Plugins; a changed content hash asks for trust again"
