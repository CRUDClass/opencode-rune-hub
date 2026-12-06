# OpenCode Hub

A slim status bar and a side panel for [OpenCode (Rune)](https://opencode.ai), showing the routed session at a glance: status, model, context, cost, duration, child agents and every request you have sent.

One window plugin, two surfaces, one snapshot — the bar and the panel always show the same numbers.

## Features

- **Bottom bar** — always visible under the window: status dot, model, context gauge, cost, agent count and duration.
- **Side panel** — per-session tab that follows the routed session:
  - status, model and working directory
  - context usage with a segment gauge and the model's context limit
  - cost, duration and message count
  - child sessions (agents), busy first
  - turns directory — every request, newest first, in a fixed-height scroll area; click a request to jump back to it, and the active one gets a longer dash
- **Bilingual UI** — 中文 / English, follows the app language by default.
- **Configurable** — accent / warning / danger colours, warning and danger thresholds, monospace mode and text size.
- **Live** — refreshes on session and route changes, plus a 30 s ticker for duration; no polling of the model.
- **Read-only** — no external network or file access; the request list comes from Rune's local session API. Settings are stored by the host's plugin store.

## Requirements

- OpenCode (Rune) desktop with plugin contract **1.15** or newer.
- No build step, no dependencies.

## Install

Copy this folder into the Rune plugins directory so that the folder is named `opencode-hub` (it must match the manifest id):

| Platform | Path |
| --- | --- |
| macOS | `~/Library/Application Support/rune-opencode/plugins/opencode-hub` |
| Linux | `~/.local/share/rune-opencode/plugins/opencode-hub` |
| Windows | `%APPDATA%\rune-opencode\plugins\opencode-hub` |

```sh
git clone https://github.com/CRUDClass/opencode-rune-hub.git \
  "$HOME/Library/Application Support/rune-opencode/plugins/opencode-hub"
```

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
- **Turns** lists every request of the routed session, paged from the local session API (50 per page). Clicking one jumps to that request; the active highlight covers recent requests in the loaded window, older ones only while their prompt is active.
- Git status, rate limits, tool names and todos are not shown because the Rune plugin API does not expose them.
- Tested on macOS with Rune `0.0.0-dev-1402` (contract 1.15). Windows and Linux should work but are untested.

## Acknowledgements

Ideas and UI conventions were inspired by these projects; this is an independent implementation and no source files were vendored:

- [claude-hud](https://github.com/jarrodwatts/claude-hud) — always-on status line with model, context and cost.
- [dsh-better-sidebar](https://github.com/omdsh-dev/dsh-better-sidebar) — sidebar workbench layout.
- [Signal](https://github.com/anak1n-twelf/rune-signal) — Rune window-plugin structure, formatting and settings patterns.

## License

MIT — see [LICENSE](LICENSE).
