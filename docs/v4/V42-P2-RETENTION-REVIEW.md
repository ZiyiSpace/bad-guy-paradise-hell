# V4.2 P2 final retention review
Released baseline 928d593b81215d7e1e40d5ae986c5cf67d9b852e; Verify Hell Alpha 47287311051 and Pages deploy 47287340272 both successful. This is an evaluation-only commit; no playable level changes and no new release pin.

## Decision
- Retain 1-1-1 (opening contract: ordinary ground lies; broad windows), 1-1-3 (moving pit/expanding landing pit distinct from stationary holes), 1-4-1 (poison reward teaching before later reversals). Five periodic-jump successes in 1-1-3 all executed all events, so keep legitimate timing solutions. 1-4-1's last wait is optional; not a required mechanic, do not force it.
- Retain core mechanics but recommend focused readability/forgiveness patch in 1-2-1 and 1-3-3 before freezing this stage. Do not replace with new mechanics. Base position-only scans pass; richer mixed position/wait scans reveal real sensitivities.
- 1-2-1: at 30 Hz, shifted second stop threshold 475 results in player left x 486.7 after braking; launch from there hits fallen gear (center x530,y335) before sufficient height. Candidate stop at 445 rather than 465 achieves 243/243 at each rate, with original first threshold 247. This demonstrates a safe approach band exists, not that released player-facing design is fixed. Provide a readable safe takeoff area and test tolerance at/around the original stop, rather than merely change the reference route.
- 1-3-3: stopping at x250 on 120 Hz gives center below event 264 even after braking; waiting finishes before crusher activation. Then walking triggers the crusher too late and dies. Candidate first threshold 270 (second 540) achieves 243/243 each rate. Recommend make trigger boundary readable or widen safe activation/wait zone, verify original failed paths. Do not silently substitute candidate reference path.
- Both timed rooms support one extra second of waiting; skipping either required wait fails. No evidence of a forced finite timing window from these probes. No claim of exhaustive softlock coverage.

## Measured
Front 30 standard audit: 90/90 reference; 1992/1998 joint (previous baseline 2033/2349; route dimensions differ, not paired player probabilities). 37/1320 periodic jump successes across 10 rooms vs 41 previously. Two successes skipping an event both in 1-1-2: early jump condition not pressed in window x215–280, intentionally avoided punishment, not a bypass. Zero straight-run wins. 23/30 known solution times <3s (previous 25), five explicit left-input routes (previous four). All 21 fixed wait perturbations in standard audit pass.
P2 mixed-position/wait samples 1620/1863; positions ±10, neutral waits ±0.08 sec, Cartesian product at 30/60/120Hz, physics 120Hz. Counts are diagnostic, not player rates. Candidate sweeps separately reported.

| Room | 30 Hz | 60 Hz | 120 Hz | Decision |
|---|---:|---:|---:|---|
| 1-1-1 | 27/27 | 27/27 | 27/27 | retain |
| 1-1-3 | 27/27 | 27/27 | 27/27 | retain |
| 1-2-1 | 162/243 | 162/243 | 243/243 | retain + targeted polish |
| 1-3-3 | 243/243 | 243/243 | 162/243 | retain + targeted polish |
| 1-4-1 | 81/81 | 81/81 | 81/81 | retain |

## Chapter progression (design judgment, not human measured difficulty)
1: simple pit/spike expectation, early-jump trap, moving floor, chase, false exit. Preserve first room and chase room spacing; first 4 are short, climax return length 3.63s.
2: vertical gear timing, limited jump, precision rest, safe hazard reversal, linked spike bank. Gear readability is priority. Climax still short 2.13s; judge by decision and surprise, not length alone.
3: height exchange, departure-generated path, crusher waits, local freeze, chase opens gate. Consecutive timing rooms can feel slow; retain crusher as contrast and trim avoidable confusion.
4: poison reward, true key behind, refund, true falling reward, reactive pursuit. Stronger learning/reversal sequence than old repeated poisonous collectibles.
5: input inversion, power jump, release, head-bump bridge, gravity routing. Distinct actions; 1-5-5 and 1-1-2/4/5 have relatively narrow extreme single-point windows (8/25 at 30Hz), but near-reference combined samples mostly pass. Monitor rather than reopen every room.
6: stop on landing, summon, elevator, switch rails, reverse ferry. Platform agency builds, but moving-platform motifs must not dominate 31+.

25 rooms changed; all 30 have now been evaluated. Three P2 rooms retained as-is; two small fixes proposed; no need to rewrite all 30. Recommend transition to authored 31–35 after targeted fixes and acceptance, treating human playtest as outstanding gate for final quality certification. Continue research, design, prototype, counterfactuals, visual/interaction and full regression for new batch. 192 legacy rooms remain. No human play, independent manual screenshot review, audio listening or physical mobile performance tests performed here; engineering success is not proof of fun. Preview remains Alpha.3.

## Reproducibility
node scripts/audit-v41-beta1.cjs
node scripts/audit-v42-p2.cjs
Raw snapshots in this commit. Diagnostics are not new release hard gates, cumulative CI remains unchanged.
