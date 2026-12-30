# v0.9.2 regression checks

Run `npm test` from the repository root. Tests use temporary directories and a local download fixture.

| Regression | Failing test commit | Fix |
| --- | --- | --- |
| Assistant without parentID loses its round receipt | d88e06e | a2a6505 |
| Oldest displayed request is beyond the first assistant page | 8803101 | 17b9179 |
| Oldest displayed request is beyond eight assistant pages | 04a82fb | ac2ce9c |
| Installer follows symlinks or accepts unrelated data | 879656f | 80941af |
| No route keeps the power lock | ad350f5 | b30d4f9 |
| Automatic update ignores SHA-512 | eecd336 | 4028de1 |
| Interrupted directory swap | 75c1501 | 8cab7b6 |
| Download budget exceeds timeout | d6c4108 | 5a9a07d |
| Swap loses unrelated files | c1e9450 | bccca11 |
| Workflow unavailable on a paged session | 6ad7aa3 | a25342e |
| Hamster pixel helper shadows the status dot | 6ab332e | 6ab332e |
| Directory paging sends order with cursor, keeps 30 rows | 6ab332e | 6ab332e |
| Startup loop reopens a panel the user closed | 6ab332e | 6ab332e |
| Busy ticker leaves the bar clock to the 30s sweep | 6ab332e | 6ab332e |
| Symlink rejection masked by the manifest guard | 6ab332e | 80941af |

The five 2026-12-14 review rows reference 6ab332e except the symlink row, whose rejection guard landed in 80941af; 6ab332e adds that test, and each test was checked by reverting the corresponding fix.

The paging contract (first page `order=desc`, later pages `cursor=<token>` only, never both) mirrors the workflow endpoint verified against the real host in a25342e. The mock applies the same contract to the user-message endpoint; that shared assumption has not been re-verified against the live API.

## Workspace chip

The chip uses official host APIs only: `Sessions.List`, `Tabs.List`, `ctx.CreateEditor`, `ui.field` / `ui.listbox` / `ui.option`, `ui.dialogHeader` / `ui.pill`, `ctx.AddDialog` / `Dialog.Open` / `Dialog.Close` / `Dialog.ConfirmAsync`, `System.CopyText` / `Reveal`, `Layout.OpenDraft` and `Composer.Directory`. The picker starts from same-server folders named by sessions and tabs. On open it calls the host `GET /api/location?location[directory]=…` for the current folder and each candidate, and groups by the returned `project.canonical` rather than the session's stored `projectId` (which can be stale or shared by clones). Only folders whose canonical matches the current checkout are kept; a 404 feeds the missing count. That canonical folder is always shown first as the root node (synthesized if no session names it); the other permitted folders follow as connected nodes.

The dialog is a large file-tree: a dialog header, a search field, a `Main repo` root node card, and an indented worktree branch. Each child row has an 18pt gutter: a full-height left-border frame for non-last children, and for the last child a 50%-height frame plus a 14pt stub so no line runs below the last node. Rows use py7 and the listbox gap10; the rail is border-strong (accent when the active checkout is a child). `ui.option` uses `direction: "row"`; the four controls (Main repo, Current workspace, Copy path, Open containing folder) are small icon-only `ui.iconButton` controls with hover help in one centered row, using line-md animated SVGs (home, check, clipboard, folder). Clicking a node calls `Dialog.ConfirmAsync` (`Open session?`) before closing the tree and opening; confirming focuses its open tab or starts a new session there, cancelling keeps the tree open. Non-main nodes also have a `line-md-close` delete icon button: it confirms destructively, then calls `DELETE /api/worktree` with `{projectID, directory, force: true}` to remove the directory; cancelling keeps it. The edit/new-session icon is gone. Enter selects the first matching folder or session; the empty state offers Clear filter; the old add-workspace path is gone. The chip starts with a centered 16×16 icon box for the self-drawn `workspace-pulse` SVG (16 viewBox, currentColor; host blink loop plus SMIL opacity/r pulse, static under reduced motion). Tests cover root-first ordering, the file-tree rail/stub, confirmation/cancel, canonical filtering, missing folders, and the SVG asset; the mock stubs `Dialog.ConfirmAsync`, `Tabs`, `Composer`, `CreateEditor` and `/api/location`, and the updater validates and extracts the icons.

### Workspace activity regression checks

`Sessions.List` is read on startup, on opening the picker and after session events. Same-scope events reuse verified locations; opening the picker, retrying and changing scope recheck them (four requests at a time per scan). Without a removal event the badge may be stale until the next refresh. There is no polling. The list keeps its host key across updates; the host does not expose pixel scroll restoration.

| Red → green | `node test/mock-host.js` behavior |
| --- | --- |
| `07cbeb3` → `6285637` | Withhold counts until verified; separate errors, waits and running sessions, count children and exclude foreign servers/checkouts. Ten changes coalesce into one read; removed sessions disappear. |
| `017ce49` → `ed4cd3f` | A failed read shows Retry, not zero. A late failure cannot replace a newer result. The simulated error is expected on stderr. |
| `cabb27f` → `f9323df` | Preserve expansion and query, hide child rows, find idle sessions past the first three and cap active rows at 50. |
| `615e542` → `ac7f30d` | Read ordered `Timeline.Turns` only on selection; close before `ScrollToMessage`. Duplicate clicks cannot navigate twice. Missing anchors and false returns get one fallback. |
| `582240a` → `f1802e9`, `59b96bf` → `b84584a` | Handle missing locations via HTTP 404, a rejected request or a status embedded in the error string. |
| `533768a` → `f2a8833` | When no anchor is available prefer `Tabs.Open` for the target session, not an empty draft. |
| `216ddd3` → `4b78e59` | Enter uses the first displayed title match, not insertion order. |
| `64b8893` → `39f1152` | Changing sessions in the same scope repeats no location requests. |
| `1dd8f36` → `5215ffa`, `ebbb6c8` → `3665637` | A `Server.OnEvent("session.deleted", { server: "*" })` notification invalidates counts without `Sessions.Changed`. Scope the new snapshot by routed server, not by the notification payload. |
| `9c98a56` → `956caca` | Open a non-current session before reading its turns. Ignore unrelated timeline updates and scroll exactly once after routing and loading. A missing anchor in the current session no longer opens a draft. |

**OpenCode Dev, 2026-12-30 (macOS Accessibility and screen capture, checkout `ec18baa`, CLI `v0.0.0-dev-1637`):** The original project showed one running session and 20 missing folders hidden. Searching by title narrowed the picker to one session; Enter switched sessions without reopening the picker. Follow-up tests used a disposable Git repository, one linked worktree and five sessions.

| Real host scenario | Observation |
| --- | --- |
| Concurrent runs | The main checkout and linked worktree each showed one running session, two in total. |
| Permission and question | With auto-accept disabled only for the test project, a pending `pwd` shell permission and an unanswered question showed distinct labels, one per workspace. Both the picker and bottom bar showed two waiting, zero errors and zero running. Interrupting the two requests reduced attention from 2 to 1 to 0. |
| Current session | Selecting the two-turn session highlighted user turn 2/2. At (950, 328) the background changed from `#25262F` to `#393647` and back; the first turn at (950, 172) stayed `#25262F`. |
| Cross-workspace navigation — partial | Both directions opened the correct session but showed the missing-anchor notice. Opening the tab is verified; **precise cross-session highlighting is not**. |
| Session deletion — stale row | An idle session still appeared in the open picker after the server returned 404. A temporary installed-copy probe counted a `Sessions.Changed` event on rename (0 → 1), but none for deletion: the target counter stayed at 1 and list reads at 9 over a 6.9 s observation. Two events for other sessions later raised reads to 11 and removed the stale row. This build did not subscribe to the server deletion event; see the recheck below. |
| Worktree removal | The picker's delete confirmation named the exact disposable worktree. After confirmation the count fell from 2 to 1, the directory was absent, and both `git worktree list` and the host inventory retained only the main checkout. |

Restored the project's default auto-accept setting and the original session. The installed plugin was reloaded without the probe and compared byte-for-byte with the checkout. All five disposable session IDs returned 404 after cleanup.

**Official API recheck (2026-12-30, same host, contract 1.20):** The deletion event reached the window with `type=session.deleted` and the deleted ID already absent from `Sessions.List`. With the final build (`3665637`), deleting a disposable session returned 404 on read-back and changed the still-open picker from one matching row to none without reopening it. No polling is used. The server event is a refresh trigger only.

For a different session on this checkout, the temporary probe opened the tab, confirmed the routed session, found a user turn and received `true` from `Timeline.ScrollToMessage` with `highlight: true`. After removing the probe, the installed build opened the correct session. This checks API acceptance, not the highlight pixels across worktrees. The original tab was restored and the disposable sessions removed.
