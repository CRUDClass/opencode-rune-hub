# OpenCode Hub

A slim status bar and a side panel for [OpenCode (Rune)](https://opencode.ai), showing the routed session at a glance: status, model, context, cost, duration, child agents, every request you have sent and the current turn’s tool calls.

One window plugin, two surfaces, one snapshot — the bar and the panel always show the same numbers.

## Features

- **Bottom bar** — always visible under the window: status dot, model, context gauge, cost, agent count and duration.
- **Side panel** — per-session tab that follows the routed session:
  - status, model and working directory
  - context usage with a segment gauge and the model's context limit
  - cost, duration and message count
  - child sessions (agents), busy first
  - turns directory — every request, newest first, in a fixed-height scroll area; click a request to jump back to it, and the active one gets a longer dash
- **Workflow canvas** — the current turn’s tool calls under the OpenCode mark, on a React Flow canvas: drag to pan, pinch or Ctrl-scroll to zoom, plus zoom and fit controls. A branch carries a moving packet while its call runs and a dashed return line once it finishes; nodes are laid out in rows that fit the panel, and the canvas follows the app theme.
- **Bilingual UI** — 中文 / English, follows the app language by default.
- **Configurable** — accent / warning / danger colours, warning and danger thresholds, monospace mode and text size.
- **Live** — refreshes on session and route changes, plus a 30 s ticker for duration; no polling of the model.
- **Read-only** — no external network or file access; the request list comes from Rune's local session API. Settings are stored by the host's plugin store.

## Requirements

- OpenCode (Rune) desktop with plugin contract **1.15** or newer.
- No build step for the shipped plugin: `workflow-bundle.js` is prebuilt and self-contained.
- Optional rebuild of the workflow canvas: Bun and `bun install && bun run build` inside `workflow/`.

## Install

Clone the repository anywhere, then publish it into the Rune plugins directory with the bundled script (the target folder must be named `opencode-hub` to match the manifest id):

```sh
git clone https://github.com/CRUDClass/opencode-rune-hub.git ~/Develop/opencode-rune-hub
~/Develop/opencode-rune-hub/install.sh
```

| Platform | Path |
| --- | --- |
| macOS | `~/Library/Application Support/rune-opencode/plugins/opencode-hub` |
| Linux | `~/.local/share/rune-opencode/plugins/opencode-hub` |
| Windows | `%APPDATA%\rune-opencode\plugins\opencode-hub` |

`install.sh` copies `init.js`, `plugin.toml`, `workflow-bundle.js`, `WORKFLOW-LICENSES.txt` and `icons/`, and deletes anything else in the target — the installed folder holds only what the plugin reads, never `.git` or `workflow/`. Pass the platform path as the first argument on Linux or macOS; on Windows copy those five entries by hand.

Then reload: **Settings › Extensions › Plugins › Reload**, or restart Rune.

Folder plugins are trusted by content hash; edit `init.js` and reload to pick up changes.

## Settings

**Settings › Hub**:

- Language (中文 / English)
- Bottom bar, auto-open panel
- Monospace font, text size (small / normal / large)
- Agents, turns directory
- Accent, warning and danger colours
- Warning / danger thresholds (context %)

## Commands

- `Hub: Open panel`
- `Hub: Toggle bar`
- `Hub: Settings`

## Notes

- **Context** is the size of the last request (input + output + reasoning + cache), divided by the model's context limit. It is not a cumulative token count.
- **Cost** is the session's cumulative cost, as reported by the host.
- **Workflow** shows the tool calls of the latest turn, read from the local session API; it is a call timeline, not a dependency graph, because Rune does not expose tool parentage. Durations are tool start → completion. If the embedded canvas is unavailable, a static SVG preview of the same graph is shown.
- **Turns** lists every request of the routed session, paged from the local session API (50 per page). Clicking one jumps to that request; the active highlight covers recent requests in the loaded window, older ones only while their prompt is active.
- Git status, rate limits, tool names and todos are not shown because the Rune plugin API does not expose them.
- Tested on macOS with the Rune desktop app (contract 1.15). Windows and Linux should work but are untested.

## Acknowledgements

Ideas and UI conventions were inspired by these projects; this is an independent implementation and no source files were vendored. The workflow canvas is built with [React](https://react.dev) and [React Flow](https://github.com/xyflow/xyflow), whose MIT notices ship in `WORKFLOW-LICENSES.txt`.

- [claude-hud](https://github.com/jarrodwatts/claude-hud) — always-on status line with model, context and cost.
- [dsh-better-sidebar](https://github.com/omdsh-dev/dsh-better-sidebar) — sidebar workbench layout.
- [Signal](https://github.com/anak1n-twelf/rune-signal) — Rune window-plugin structure, formatting and settings patterns.

## License

MIT — see [LICENSE](LICENSE).
