#!/bin/sh
# Copy this checkout, or the published npm package, into a Rune plugins directory.
#
# Only the files below are published; everything else in the target directory is removed,
# so an installed plugin is always exactly what this checkout (or the npm tarball)
# produces - a git clone keeps .git and the docs, which the plugin never reads.
#
#   ./install.sh                 # this checkout
#   ./install.sh /path/to/dir    # this checkout, elsewhere
#   ./install.sh --npm           # the version published on npm
#   ./install.sh --npm /path/to/dir
set -eu

root=$(cd "$(dirname "$0")" && pwd)
mode=local
if [ "${1:-}" = "--npm" ]; then
  mode=npm
  shift
fi

if [ -n "${1:-}" ]; then
  target=$1
else
  case "$(uname -s)" in
    Linux) target="$HOME/.local/share/rune-opencode/plugins/opencode-hub" ;;
    *) target="$HOME/Library/Application Support/rune-opencode/plugins/opencode-hub" ;;
  esac
fi
payload="init.js plugin.toml icons"

case "$target" in
  */opencode-hub) ;;
  *) echo "refusing: target must end with /opencode-hub (got $target)" >&2; exit 1 ;;
esac

stage=$(mktemp -d)
trap 'rm -rf "$stage"' EXIT
mkdir -p "$stage/payload"

src=$root
if [ "$mode" = npm ]; then
  command -v npm >/dev/null 2>&1 || { echo 'refusing: npm is not on PATH' >&2; exit 1; }
  ( cd "$stage" && npm pack opencode-rune-hub --silent >/dev/null )
  tarball=$(ls "$stage"/opencode-rune-hub-*.tgz 2>/dev/null | head -n 1)
  [ -n "$tarball" ] || { echo "refusing: npm pack wrote no tarball" >&2; exit 1; }
  tar -xzf "$tarball" -C "$stage"
  rm -f "$tarball"
  src="$stage/package"
fi

for item in $payload; do cp -R "$src/$item" "$stage/payload/"; done

if [ -L "$target" ]; then echo "refusing: symlink target" >&2; exit 1; fi
mkdir -p "$target"
if [ -n "$(ls -A "$target")" ]; then
  manifest="$target/plugin.toml"
  if [ -L "$manifest" ] || [ ! -f "$manifest" ] || ! grep -Fxq 'id = "opencode-hub"' "$manifest"; then
    echo "refusing: nonempty target is not an OpenCode Hub installation" >&2
    exit 1
  fi
fi
rsync -a --delete --exclude .DS_Store "$stage/payload/" "$target/"

version=$(awk -F'"' '/^version = /{print $2; exit}' "$target/plugin.toml")
echo "installed $target"
echo "  $mode${version:+ - version $version}"
for item in $payload; do echo "  $item"; done
md5 -q "$target/init.js" 2>/dev/null || md5sum "$target/init.js"
echo "reload in Settings › Extensions › Plugins; a changed content hash asks for trust again"
