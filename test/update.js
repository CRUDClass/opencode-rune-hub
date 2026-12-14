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
	}
	release(dir, "0.1.0");
	release(src, "9.9.9");
	execFileSync("tar", ["-czf", pkg, "-C", home, "package"]);
	const integrity = "sha512-" + createHash("sha512").update(fs.readFileSync(pkg)).digest("base64");
	fs.writeFileSync(path.join(home, "curl"), `#!/bin/sh
case "$*" in *registry.npmjs.org*) exit 28;; esac
while [ "$1" != -o ]; do shift; done
cp "$HOME/release.tgz" "$2"
`, { mode: 0o755 });
	function verify(spec) {
		const env = { PATH: home + ":" + process.env.PATH, HOME: home, XDG_DATA_HOME: home };
		const run = () => spawnSync(spec.program, spec.args, { env, encoding: "utf8", timeout: 10000 });
		const icon = () => fs.readFileSync(path.join(dir, "icons/hub.svg"), "utf8");
		fs.appendFileSync(pkg, "bad");
		const bad = run();
		assert.notEqual(bad.status, 0, "corrupt package installed");
		assert.match(bad.stderr, /checksum mismatch/);
		assert.equal(icon(), "0.1.0");
		fs.truncateSync(pkg, fs.statSync(pkg).size - 3);
		const ok = run();
		assert.equal(ok.status, 0, ok.stderr);
		assert.equal(icon(), "9.9.9");
		assert.match(run().stdout, /already/);
	}
	return { integrity, verify };
};
