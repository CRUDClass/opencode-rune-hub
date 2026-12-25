# OpenCode Hub

## Desktop runtime

- OpenCode Dev loads `init.js` directly and supplies `@opencode/plugin` and `@opencode/ui`. Edit the `defineWindow` entrypoint in place. The host contract and privileged capabilities live in `plugin.toml`.
- To try checkout changes in the desktop app, run `./install.sh` again, then **Settings › Extensions › Plugins › Reload**. The installer copies the payload, and the host can ask for approval again when its contents change. The installed directory must be named `opencode-hub` even though the npm package is `opencode-rune-hub`.

## Verification

- From the repo root, run the CI checks in order: `node --check init.js && sh -n install.sh && npm run version:check && npm test && npm pack --dry-run`. CI uses Node 22 on macOS and Linux and skips dependency installation.
- For a focused check, run `node test/mock-host.js` for plugin behavior, `node test/mock-host.js --auto` to exercise the updater with its local fixture, or `sh test/install.sh` for installer guards. The harness loads the real `init.js` with stubbed host APIs. For changes to pagination, see the documented limits of the mock in [test/TEST.md](test/TEST.md).

## Packaging

- Bump `version` in `plugin.toml` first, then run `npm run version:sync`. It updates both `package.json` and the `VERSION` embedded in `init.js`, which the running plugin needs because it cannot read its own manifest.
- When adding a runtime asset, check all three delivery paths: the `files` list in `package.json`, the `payload` copied by `install.sh`, and the archive members explicitly extracted by the updater in `init.js`. A successful npm pack checks only the first of these.
