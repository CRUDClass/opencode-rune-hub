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

The chip uses official host APIs only: `Sessions.List`, `Tabs.List`, `ctx.CreateEditor`, `ui.field` / `ui.listbox` / `ui.option`, `ui.dialogHeader` / `ui.pill`, `ctx.AddDialog` / `Dialog.Open` / `Dialog.Close` / `Dialog.ConfirmAsync`, `System.CopyText` / `Reveal`, `Layout.OpenDraft` and `Composer.Directory`. The picker starts from same-server folders named by sessions and tabs. On open it calls the host `GET /api/location?location[directory]=…` for the current folder and each candidate, and groups by the returned `project.canonical` rather than the session's stored `projectId` (which can be stale or shared by clones). Only folders whose canonical matches the current checkout are kept; a 404 feeds the missing count. That canonical folder is always shown first as the root node (synthesized if no session names it); the other permitted folders follow as connected nodes. The plugin deletes nothing.

The dialog is a large file-tree: a dialog header, a search field, a `Main repo` root node card, and an indented worktree branch. Each child row has an 18pt gutter: a full-height left-border frame for non-last children, and for the last child a 50%-height frame plus a 14pt stub so no line runs below the last node. Rows use py7 and the listbox gap10; the rail is border-strong (accent when the active checkout is a child). `ui.option` uses `direction: "row"`; the four controls (Main repo, Current workspace, Copy path, Open containing folder) are small icon-only `ui.iconButton` controls with hover help in one centered row, using line-md animated SVGs (home, check, clipboard, folder). Clicking a node calls `Dialog.ConfirmAsync` (`Open session?`) before closing the tree and opening; confirming focuses its open tab or starts a new session there, cancelling keeps the tree open. Non-main nodes also have a `line-md-close` delete icon button: it confirms destructively, then calls `DELETE /api/worktree` with `{projectID, directory, force: true}` to remove the directory; cancelling keeps it. The edit/new-session icon is gone. Enter asks to open the first filter match; the empty state offers Clear filter; the old add-workspace path is gone. The chip starts with a centered 16×16 icon box for the self-drawn `workspace-pulse` SVG (16 viewBox, currentColor; host blink loop plus SMIL opacity/r pulse, static under reduced motion). Tests cover root-first ordering, the file-tree rail/stub, confirmation/cancel, canonical filtering, missing folders, and the SVG asset; the mock stubs `Dialog.ConfirmAsync`, `Tabs`, `Composer`, `CreateEditor` and `/api/location`, and the updater validates and extracts the icons. None of this has been run against the live host.
