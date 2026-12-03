# V4.1 Alpha — quality pilot 01

Base: a49ce64c9450e548defe6a3cd2d376a15d5f4dec (published Alpha.3). This branch is not a production deployment.

## Implemented
- 1-1-2: recovery space before the final hidden spike; near trigger retained. Local minimum 60Hz jump scan 4/25 → 7/25.
- 1-1-4: narrow moving spike and adjusted jump reference; pursuit retained. 6/25 → 9/25.
- 1-2-3: wider intermediate landing surfaces, preserving sequence and hidden exit spike. 5/25 → 8/25.
- 1-5-3: physical full-height shutter; only opens after 350ms uninterrupted grounded neutral input in the intended zone. Rush, skipped wait, short wait and interrupted wait fail to open it. Existing reversal and final spike remain.

## Evidence and limitations
- 30 original room configs, existing open-scenery pass, actual runtime: 90/90 reference-route replays at 30/60/120Hz input, 120Hz physics. Three retained negative probes and neutral-gate probes pass in isolated JS replay.
- Jump scan is a local reference-route sensitivity measure, not a human success probability. No global physics or art changes. All 222 IDs and save layout preserved.
- Repository CI is configured for full route, HD and browser touch regressions on this branch. Human playtesting, visual inspection of new shutter and full CI outcome still required before publication.
- Next pilots: 1-3-5, 1-4-2, 1-5-5, 1-6-3, 1-6-5. No forced release.
