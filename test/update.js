const fs = require("node:fs");
const path = require("node:path");
const { execFileSync, spawnSync } = require("node:child_process");
const { createHash } = require("node:crypto");
const assert = require("node:assert/strict");

module.exports = function fixture() {
	const home = fs.mkdtempSync(path.join(require("node:os").tmpdir(), "hub-update-"));
	process.on("exit", () => fs.rmSync(home, { recursive: true, force: true }));
	const dir = path.join(home, "rune-opencode/plugins/opencode-hub");
	const src = path.join(home, "package");
	const pkg = path.join(home, "release.tgz");
	function release(dest, version) {
		fs.mkdirSync(path.join(dest, "icons"), { recursive: true });
		fs.writeFileSync(path.join(dest, "init.js"), `const VERSION = "${version}";\n`);
		fs.writeFileSync(path.join(dest, "plugin.toml"), `id = "opencode-hub"\nversion = "${version}"\n`);
		fs.writeFileSync(path.join(dest, "icons/hub.svg"), version);
		fs.writeFileSync(path.join(dest, "icons/workspace-pulse.svg"), version);
		for (const name of ["line-md-home", "line-md-check", "line-md-clipboard", "line-md-folder", "line-md-close"]) fs.writeFileSync(path.join(dest, "icons/" + name + ".svg"), version);
	}
	release(dir, "0.1.0");
	release(src, "9.9.9");
	execFileSync("tar", ["-czf", pkg, "-C", home, "package/init.js", "package/plugin.toml", "package/icons/hub.svg", "package/icons/workspace-pulse.svg", "package/icons/line-md-home.svg", "package/icons/line-md-check.svg", "package/icons/line-md-clipboard.svg", "package/icons/line-md-folder.svg", "package/icons/line-md-close.svg"]);
	const integrity = "sha512-" + createHash("sha512").update(fs.readFileSync(pkg)).digest("base64");
	fs.writeFileSync(path.join(home, "curl"), `#!/bin/sh
case "$*" in *registry.npmjs.org*) exit 28;; esac
if [ -f "$HOME/window" ]; then
  mv "$HOME/window" "$HOME/second"
  /bin/sh "$HOME/second" 2>"$HOME/second.log"
  echo "$?" > "$HOME/second.status"
fi
while [ "$1" != -o ]; do shift; done
cp "$HOME/release.tgz" "$2"
`, { mode: 0o755 });
	function verify(spec) {
		const script = spec.args[1];
		const flag = (name) => Number(script.match(new RegExp("--" + name + " ([0-9]+)"))[1]);
		const retries = flag("retry");
		const perSource = flag("max-time") * (1 + retries) + retries * flag("retry-delay");
		assert.ok(2 * perSource + 30 <= spec.timeout, "both downloads must fit the host timeout");
		const env = { PATH: home + ":" + process.env.PATH, HOME: home, XDG_DATA_HOME: home };
		const run = () => spawnSync(spec.program, spec.args, { env, encoding: "utf8", timeout: 10000 });
		const icon = () => fs.readFileSync(path.join(dir, "icons/hub.svg"), "utf8");
		const pulse = () => fs.readFileSync(path.join(dir, "icons/workspace-pulse.svg"), "utf8");
		const lineIcon = () => fs.readFileSync(path.join(dir, "icons/line-md-clipboard.svg"), "utf8");
		fs.appendFileSync(pkg, "bad");
		const bad = run();
		assert.notEqual(bad.status, 0, "corrupt package installed");
		assert.match(bad.stderr, /checksum mismatch/);
		assert.equal(icon(), "0.1.0");
		fs.truncateSync(pkg, fs.statSync(pkg).size - 3);
		// Fail the final rename once, but allow the backup to be restored.
		const mv = path.join(home, "mv");
		fs.writeFileSync(mv, `#!/bin/sh
if [ "$2" = "$XDG_DATA_HOME/rune-opencode/plugins/opencode-hub" ] && [ ! -e "$HOME/failed" ]; then
  touch "$HOME/failed"
  exit 1
fi
exec /bin/mv "$@"
`, { mode: 0o755 });
		assert.notEqual(run().status, 0, "reported success after interrupted swap");
		assert.equal(icon(), "0.1.0");
		assert.match(fs.readFileSync(path.join(dir, "init.js"), "utf8"), /0\.1\.0/);
		fs.unlinkSync(mv);
		const note = path.join(dir, "local-note");
		fs.writeFileSync(note, "preserve");
		fs.writeFileSync(path.join(home, "window"), script);
		const ok = run();
		assert.equal(fs.readFileSync(path.join(home, "second.status"), "utf8").trim(), "7");
		assert.equal(ok.status, 0, ok.stderr);
		assert.equal(icon(), "9.9.9");
		assert.equal(pulse(), "9.9.9");
		assert.equal(lineIcon(), "9.9.9");
		assert.ok(fs.existsSync(note), "removed unrelated files");
		fs.unlinkSync(path.join(dir, "icons/hub.svg"));
		assert.equal(run().status, 0);
		assert.equal(icon(), "9.9.9");
		assert.match(run().stdout, /already/);
	}
	return { integrity, verify };
};
