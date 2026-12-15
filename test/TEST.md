# v0.8.1 regression checks

Run `npm test` from the repository root. Tests use temporary directories and a local download fixture.

| Regression | Failing test commit | Fix |
| --- | --- | --- |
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
