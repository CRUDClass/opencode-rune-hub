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
# A symlink to a genuine installation must still be refused: the manifest guard alone
# would pass it, and rsync --delete would write through the link and erase the target.
mkdir "$work/real"
printf 'id = "opencode-hub"\n' > "$work/real/plugin.toml"
touch "$work/real/keep"
ln -s "$work/real" "$target"
if ./install.sh "$target"; then echo 'FAIL: accepted symlink to a real installation'; exit 1; fi
test -f "$work/real/keep"
test ! -e "$work/real/init.js"
unlink "$target"
mv "$work/other" "$target"
if ./install.sh "$target"; then echo 'FAIL: accepted unrelated directory'; exit 1; fi
test -f "$target/important"
rm "$target/important"
./install.sh "$target"
./install.sh "$target"
cmp init.js "$target/init.js"
echo 'installer checks passed'
