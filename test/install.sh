#!/bin/sh
set -eu
work=$(mktemp -d)
trap 'rm -rf "$work"' EXIT
target="$work/opencode-hub"
mkdir "$work/other"
touch "$work/other/important"
ln -s "$work/other" "$target"
if ./install.sh "$target"; then echo 'FAIL: accepted symlink'; exit 1; fi
test -f "$work/other/important"
unlink "$target"
mv "$work/other" "$target"
if ./install.sh "$target"; then echo 'FAIL: accepted unrelated directory'; exit 1; fi
test -f "$target/important"
rm "$target/important"
./install.sh "$target"
./install.sh "$target"
cmp init.js "$target/init.js"
echo 'installer checks passed'
