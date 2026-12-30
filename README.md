# OpenCode Hub

A slim status bar, a side panel and a few quiet extras for [OpenCode Dev](https://github.com/anomalyco/opencode), showing the routed session at a glance: status, model, context, cost, turn time, child agents, every request you have sent, a live trace of the current turn, uncommitted changes, the todo list and what each turn cost.

One window plugin, four surfaces, one snapshot — the bar, the panel, the assistant footer and the title chip always show the same numbers.

## Host

This plugin runs in **OpenCode Dev**, the desktop client developed in [anomalyco/opencode](https://github.com/anomalyco/opencode). The older standalone client, [anomalyco/opencode-rune](https://github.com/anomalyco/opencode-rune), is archived; OpenCode Dev still keeps the `rune-opencode` data directory, so the install paths below are unchanged.

## Features

- **Bottom bar** — always visible under the window: status dot, model, context gauge, tokens per second, cost, a changes chip (`3 files +12 −4`) when the working tree differs, and the turn clock (`this turn 12.4s` while busy, `last turn 18.2s` when idle). Figures have a fixed width and tabular digits, so the row does not jitter as numbers change. Click the changes chip to open the diff.
- **Workspace activity** — the folder between status and model in the bar shows the number of sessions needing attention (errors, permission requests and questions), or the running count when none need attention. Hover for the breakdown. The animated `icons/workspace-pulse.svg` respects reduced motion. Open the chip to see the main checkout and its worktrees, with activity counts including subagents. Counts are hidden while checking folders; `?` means unavailable, not idle. Open the dialog to retry. Session deletion events refresh the list and counts without polling.
- **Find a session** — expand a folder to see top-level sessions, with attention first, then running sessions and up to three recent idle sessions. Search workspace names, paths or session titles (not message bodies) to find older sessions. Results are limited to 30 folders and 50 sessions per folder, without truncating the counts. Click a session to highlight its latest available user turn. Hub opens a different session first and waits up to five seconds for its user turns. Without an anchor it leaves the session open and notifies you; if the tab cannot open, it falls back to its workspace. Enter selects the first match, using the workspace action for a matching folder.
- **Workspace tree** — candidates come from sessions and tabs on the current server. Hub uses `/api/location` to verify the canonical checkout, not a potentially stale project ID. Missing folders are hidden and counted. Selecting a folder asks before focusing its tab or starting a draft. The icon buttons identify the main and current workspaces and let you copy the path or reveal the folder. **Delete** on a non-main worktree still requires confirmation and removes the directory. Expanding a folder or choosing a session does not run this action.
- **Side panel** — per-session tab that follows the routed session:
  - a fixed header with status, model, title, working directory, the context gauge and the turn clock; the new-version badge sits here too
  - **Last step** — a quiet three-part bar for cache, fresh input and output, with percentages
  - **Workflow** — the current turn as a live trace: the latest step is the home card, the latest steps sit on a compact tick strip, the three most recent steps stay readable inline, and earlier steps fold into a quiet count. Nothing is selected by default: click any step (card, tick or row) to inspect it, then click it again to clear. The trace deliberately does not jump: OpenCode Dev can anchor the assistant message but not a tool part inside it, and an approximate jump would be worse than none. **Open whole turn** expands every step on a thin spine, with parallel calls, skill/MCP labels, failures and diffs inline. Idle shows the last turn’s elapsed time.
  - child sessions (agents), at most three rows plus a count
  - **Changes** — the first five files added, modified, deleted or renamed, with fixed `+` / `−` columns; the list scrolls inside its own section when there are more, while its header and **Show all** stay put. Click a row or the header to open the diff viewer
  - **Todos** — the latest todo list of the turn, with a done/total progress line; the whole list scrolls inside its section, and completed items stay faint
  - turns directory — the latest requests, newest first, in its own scroll area. The panel itself never scrolls, so the workflow, changes and directory heading stay put while you move through the list; rows inside the latest 30 requests carry a receipt (`↳ 4 tools · 18.2k tok · 43s`); click a request to jump back to it, and the active one gets a 2 px rail and a block cursor
  - **Directory hamster** — a little pixel pet below the turns directory. It keeps running while the session is busy, blinks when it needs your reply, and breathes softly while it naps. Click the habitat to watch it nibble a seed. The habitat follows the wall clock — stars and fireflies at night, sun and clouds by day — rains while a turn has failed, and grows a sunflower one stage for every finished turn. Hide it in Hub settings under **Directory hamster**.
- **Assistant footer** — the same receipt under the latest 30 assistant messages: tool count, tokens and wall time for that turn. Older replies are outside the fetch window and show none.
- **Workflow trace** — the current turn, read from the local session API and drawn natively. The latest step is the home card (2 px status rail, verb, target, duration, progress while it runs); the latest steps sit on a tick strip, then three recent steps inline, then a quiet “+N earlier steps” line. Nothing is selected until you click a step; the selected step gets a surface fill and a status rail, and clicking it again clears the selection. Tools that run through `execute` show their nested shell, skill and MCP calls by name, so a step reads as `npm run build · guizang-ppt-skill · agentmemory__memory_recall` rather than “3 nested calls”. `Open whole turn` swaps that for a spine of every step: index, verb, target, status, duration, parallel calls, failures and `+a −r` diffs. The trace grows with its content (156–360 px) and scrolls inside its own frame when expanded, pinned to the newest step; there is no canvas, no pan or zoom, and no React Flow. Busy, idle, failed and waiting-for-permission states each have their own label.
- **Title chip** — while the routed session is busy, the title bar shows its context percentage and token rate; click it to open the panel.
- **Bilingual UI** — 中文 / English, follows the app language by default.
- **Feedback** — a notification when a turn finishes while the window is in the background, a two-tone chime synthesised in the plugin (no audio asset), and a keep-awake lock while the session is busy. Each has its own switch.
- **Configurable** — accent / warning / danger colours, warning and danger thresholds, monospace mode, text size and motion (full / quiet / off). Motion follows the app’s reduce-motion setting; quiet keeps only layout transitions.
  - **Live** — refreshes on session and route changes; a 5 s ticker keeps the busy panel moving and a 30 s sweep re-reads changes, todos and receipts. No polling of the model.
- **No telemetry** — the optional update check contacts npm. Installing an update downloads the release from npm or its mirror. Every status number comes from OpenCode Dev's local session API, settings live in the host's plugin store.

## Requirements

- OpenCode Dev desktop with plugin contract **1.20** or newer.
- No build step: the plugin is a single native `init.js`.
- **Capabilities** — `plugin.toml` declares `server-write` (the session messages behind the trace, receipts, todos and turns directory), `network` (the npm version check), `process` (the updater) and `power` (keep awake). Third-party plugins are default-deny: an undeclared privileged call fails closed, so on a host that does not read these the panel loads and stays empty.

## Install

Clone the repository anywhere, then publish it into the OpenCode Dev plugins directory with the bundled script (the target folder must be named `opencode-hub` to match the manifest id):

```sh
git clone https://github.com/CRUDClass/opencode-rune-hub.git ~/Develop/opencode-rune-hub
~/Develop/opencode-rune-hub/install.sh
```

The same repository is mirrored on GitCode, which is faster to reach from mainland China — either URL works:

```sh
git clone https://gitcode.com/CRUDClass/opencode-rune-hub.git ~/Develop/opencode-rune-hub
```

| Platform | Path |
| --- | --- |
| macOS | `~/Library/Application Support/rune-opencode/plugins/opencode-hub` |
| Linux | `~/.local/share/rune-opencode/plugins/opencode-hub` |
| Windows | `%APPDATA%\rune-opencode\plugins\opencode-hub` |

`install.sh` refuses symlink targets and nonempty folders without a matching plugin manifest. It copies `init.js`, `plugin.toml` and `icons/`, and deletes anything else in the target — the installed folder holds only what the plugin reads, never `.git` or the docs. With no argument it picks the Linux or macOS path above from `uname`; pass a path as the first argument to override. On Windows copy those three entries by hand.

No clone? Install the published package instead — `npm pack opencode-rune-hub`, `tar -xzf opencode-rune-hub-<version>.tgz`, then `./package/install.sh`. Pass a target as the first argument to install somewhere else.

From a clone you can also install straight from the registry: `~/Develop/opencode-rune-hub/install.sh --npm`, which packs `opencode-rune-hub` from npm and unpacks it into the plugins directory.

Then reload: **Settings › Extensions › Plugins › Reload**, or restart OpenCode Dev.

The first run asks *Enable plugin "OpenCode Hub"?* and lists the four capabilities above; the answer is remembered by the SHA-256 of the plugin's files, so any edit asks again. Folder plugins are trusted by content hash; edit `init.js` and reload to pick up changes. The trace is native, so no part of it needs a full restart.

## Settings

**Settings › Hub**:

- Language (中文 / English)
- Bottom bar, auto-open panel
- Monospace font, text size (small / normal / large)
- Agents, turns directory, changes, todos, receipts
- Motion (full / quiet / off)
- Notification, chime, keep awake, title chip
- Accent, warning and danger colours
- Warning / danger thresholds (context %)
- Check for updates, install updates automatically (and the version row that runs either)

## Commands

- `Hub: Open panel`
- `Hub: Toggle bar`
- `Hub: Changes`
- `Hub: Settings`

## Updates

The plugin ships its own version number (a folder plugin cannot read its own `plugin.toml`), so it can tell you when npm has a newer release.

- On startup it asks the npm registry for the latest published version, once, and draws a **new version** badge in the panel header when there is one. Turn the lookup off in **Settings › Hub › Check for updates**.
- With **Install updates automatically** on (the default) it then installs that release by itself: the running window keeps its copy, and OpenCode Dev loads the new files at the next start. The install is one supervised `/bin/sh` run that finds the plugin folder by `plugin.toml`, downloads the tarball from npm (npmmirror as fallback), checks the version written inside it, parses it with `node --check` when node is on `PATH`, then replaces `init.js`, `plugin.toml` and `icons/`. Updates require OpenSSL to verify npm’s SHA-512 digest. The updater stages a complete folder beside the plugin, prevents overlapping installs and restores the previous folder if the swap fails. If a forced shutdown interrupts the swap, check the sibling `.opencode-hub-update/old` backup before retrying.
- **Settings › Hub › Version** shows the running version, the last check, and either **Install** (runs the same install on demand), **Check** (re-runs the lookup) or **Installed** with a reminder to restart. The row also carries the last install error.
- **Open npm** (badge) opens the package page.

Each upgrade rewrites files, and OpenCode Dev trusts folder plugins by content hash: after the restart that loads an upgrade, the plugin asks to be enabled again. Auto-install needs a host with the `Process` service plus `curl` and `tar` (both ship with macOS and Linux).

### Updating from 0.8.1 or 0.9.0

Those releases did not declare the host capabilities required by the updater in `plugin.toml`. On a host that enforces plugin capabilities, `Http` and `Process` are unavailable, so **Check for updates** returns immediately without showing an error: the panel keeps showing the old version (for example `0.8.1`) and nothing appears to happen. The plugin cannot grant itself capabilities, so one manual upgrade is required.

Install `0.9.1` or newer (this release is `0.9.2`) using the [Install](#install) steps (or `npm pack opencode-rune-hub@0.9.2`), reload the plugin, and approve the capabilities it requests. Starting with `0.9.1`, `plugin.toml` declares the updater's `network` and `process` capabilities, and automatic updates work normally.

## Notes

- **Context** is the size of the last step (input + output + reasoning + cache), divided by the model's context limit. It is not a cumulative token count. The **Last step** bar breaks the same figures into cache, fresh input and output.
- **Cost** is the session's cumulative cost, as reported by the host.
- **Changes** come from the host's Diff service (`Summary` and `Files`), scoped to the routed session; when the session reports a custom source, the viewer opens the git source instead. The dialog uses the host's own `ui.diffView`, so the file tree, modes and rendering are OpenCode Dev's.
- **Todos** are read from the todo tool call in the latest turn. OpenCode Dev exposes no separate task store, so a list written outside that tool will not appear.
- **Receipts** aggregate assistant messages by `parentID`: tool count, token usage and wall time of that turn. Turns with no assistant message yet show none.
- **Workflow** shows the current turn’s tool calls, read from the local session API. Each assistant message is one step; calls inside it may overlap in time. It is a turn timeline, not a dependency graph, because the host does not expose tool parentage. Durations are tool start → completion. The collapsed trace keeps the newest eight steps and folds older ones into “+N earlier steps”; **Open whole turn** renders every step and stays pinned to the newest one. Everything is native UI, so a plugin reload is enough.
  - Calls nested inside an `execute` result are shown by name, but OpenCode Dev’s timeline API can only scroll to the assistant message, not to a tool part inside it. The workflow therefore drops the jump for steps: clicking a step only selects it for inspection, and no attempt is made to land on the shell, skill or MCP call. `Timeline.ScrollToMessage(sessionId, messageId, { highlight })` is the only anchor the plugin API exposes, and is used by the turns directory and the workspace picker.
  - **Turns** lists the latest requests of the routed session, newest first (up to 30), each in the directory’s own scroll area. Clicking one jumps to that request; the active rail covers recent requests in the loaded window, older ones only while their prompt is active.
- Rate limits are not shown because the OpenCode Dev plugin API does not expose them.
- Checked against OpenCode Dev 0.0.0-dev-1466 (host contract 1.21) on macOS: every service, method, `ui.*` node and slot the plugin uses exists there. Windows and Linux should work but are untested.

## Releasing

`plugin.toml` is the single source of truth for the version; the script copies it into `package.json` and into the `VERSION` constant the plugin reads at runtime.

```sh
# 1. bump "version" in plugin.toml
npm run version:sync   # writes package.json + init.js
npm run version:check  # exits 1 if the three disagree
# 2. commit and push the version bump to main, then push the matching tag
git tag vX.Y.Z
git push origin vX.Y.Z
```

Pushing a `v*` tag runs `.github/workflows/publish.yml`: it checks the tag against `plugin.toml`, runs the same checks as CI, then runs `npm publish` through npm Trusted Publishing (OIDC). It needs no `NPM_TOKEN`.

One-time setup (requires npm 2FA):

```sh
npm trust github opencode-rune-hub --file publish.yml --repository CRUDClass/opencode-rune-hub --allow-publish --registry=https://registry.npmjs.org
```

Do not run `npm publish` by hand for the tag: the workflow publishes it.

## Checks

```sh
node --check init.js    # syntax
npm test                # mock-host harness, no OpenCode Dev install needed
npm run version:check   # plugin.toml, package.json and init.js agree
```

## Acknowledgements

Ideas and UI conventions were inspired by these projects; this is an independent implementation and no source files were vendored.

- [claude-hud](https://github.com/jarrodwatts/claude-hud) — always-on status line with model, context and cost.
- [dsh-better-sidebar](https://github.com/omdsh-dev/dsh-better-sidebar) — sidebar workbench layout.
- [Signal](https://github.com/anak1n-twelf/rune-signal) — window-plugin structure, formatting and settings patterns.

## License

MIT — see [LICENSE](LICENSE).