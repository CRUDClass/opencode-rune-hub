#!/usr/bin/env node
// One version, three places that must agree: plugin.toml is the manifest Rune reads, package.json
// is what npm publishes, and init.js bakes the number in because a plugin cannot read its own
// manifest. Run with --sync to copy plugin.toml into the other two.
const fs = require("fs");
const path = require("path");

const root = path.join(__dirname, "..");
const tomlPath = path.join(root, "plugin.toml");
const pkgPath = path.join(root, "package.json");
const initPath = path.join(root, "init.js");

function fail(message) {
	console.error("version-check: " + message);
	process.exit(1);
}

const toml = fs.readFileSync(tomlPath, "utf8");
const manifest = toml.match(/^version = "([^"]+)"/m);
if (!manifest) fail("no version line in plugin.toml");
const version = manifest[1];

const pkgText = fs.readFileSync(pkgPath, "utf8");
const pkgVersion = JSON.parse(pkgText).version;

const initText = fs.readFileSync(initPath, "utf8");
const initMatch = initText.match(/^const VERSION = "([^"]+)";/m);
if (!initMatch) fail("no VERSION constant in init.js");

if (process.argv.includes("--sync")) {
	if (pkgVersion !== version) {
		const next = pkgText.replace(/"version": "[^"]+"/, '"version": "' + version + '"');
		fs.writeFileSync(pkgPath, next);
	}
	if (initMatch[1] !== version) {
		fs.writeFileSync(initPath, initText.replace(initMatch[0], 'const VERSION = "' + version + '";'));
	}
	console.log("version-check: synced to " + version);
	process.exit(0);
}

const problems = [];
if (pkgVersion !== version) problems.push("package.json is " + pkgVersion + ", plugin.toml is " + version);
if (initMatch[1] !== version) problems.push("init.js VERSION is " + initMatch[1] + ", plugin.toml is " + version);
if (problems.length) fail(problems.join("; ") + " (run npm run version:sync)");
console.log("version-check: " + version + " agrees in plugin.toml, package.json and init.js");
