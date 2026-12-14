# v0.7.2 regression checks

Run `bun run test` from the repository root. Tests use temporary directories and a local download fixture.

| Regression | Failing test commit | Fix |
| --- | --- | --- |
| Installer follows symlinks or accepts unrelated data | 879656f | 80941af |
| No route keeps the power lock | ad350f5 | b30d4f9 |
| Automatic update ignores SHA-512 | eecd336 | 4028de1 |
| Interrupted directory swap | 75c1501 | 8cab7b6 |
| Download budget exceeds timeout | d6c4108 | 5a9a07d |
| Swap loses unrelated files | c1e9450 | bccca11 |
