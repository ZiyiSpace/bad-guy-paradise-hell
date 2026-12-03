# V4.1 Alpha — quality pilot 02

Base: 5137cec50edc90e9d180aab1f5b8aa84bdcf6e3f (Pilot 01 full CI passed). Only three room configurations change; no global physics, renderer, save format or deployment changes.

| Room | Mechanic | 60Hz local jump windows |
|---|---|---|
| 1-4-2 | True key behind spawn, identical-type false key ahead; door remains locked without true key | 18/25, 22/25 |
| 1-6-3 | Descending lift, low beam, ascending lift; premature departure fails tested routes | 25/25, 19/25, 25/25 |
| 1-6-5 | Horizontal ferry closes an otherwise excessive gap, then withdraws | 17/25, 17/25, 17/25 |

## Pre-commit evidence
- Actual runtime + existing open-scenery pass, all 30 original room configs: 90/90 winning reference replays at 30/60/120Hz input and 120Hz physics.
- New rooms: 9 winning replays, 24 negative probes (rush, skipped key, wrong key after real key, skip descending/ascending wait, skip ferry wait).
- Eight jump-window scans, 25 positions each, +/-60 units at 5-unit intervals; not human success probability.
- Full repository CI (222 routes, older regressions, HD, browser touch layout) is required. The new pilot regression runs as part of npm test.
- Real human playtest and visual inspection of the new low beam/ferry are still required. Do not publish automatically.
- 1-3-5 and 1-5-5 are not changed: the first chase-return candidate failed its replay and was rejected; avoid repeating the existing fake-exit return mechanic without a distinct design.
