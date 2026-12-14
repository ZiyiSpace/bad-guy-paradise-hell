# V4.3 Pilot 10 — Alpha.10

Scope: rooms 76–80 (1-16-1 through 1-16-5); 80 original rooms, 142 baseline rooms. Independent hell repository only.

## Evidence

- Candidate `07257e860bf085a7f752dbb765d350f31b1ee264`: [Chromium verification](https://github.com/ZiyiSpace/bad-guy-paradise-hell/actions/runs/49254997430), completed successfully. [Evidence artifact](https://github.com/ZiyiSpace/bad-guy-paradise-hell/actions/runs/49254997430/artifacts/16736175142).
- Earlier engine candidate `dfe20dc4c7e3f1b28dfbfc9a97d6f3e852384f4c`: [CI](https://github.com/ZiyiSpace/bad-guy-paradise-hell/actions/runs/49247708728); 513/513 positive combined perturbations; full regression and build passed.
- Reference 60 Hz route durations (seconds): 76: 2.32; 77: 2.19; 78: 2.40; 79: 2.47; 80: 3.24.
- Browser test exercises actual room 80 victory, post-finale portal, saved completion, chapter two unlock and selectable entry. Automated canvas checks and screenshots are evidence, not manual visual approval.

## Review

Room 77 is 0.13 s shorter than 76 in deterministic replay. This does not establish cognitive difficulty inversion. Preserve the mechanic rather than artificially lengthening the route. Human blind-play difficulty, physical-device input feel, audio and manual screenshot review remain unverified.

## Release gate

Version 4.3.0-alpha.10 adds time prototype verification to npm test. Re-run all gates on the final sealed candidate before integration and deployment. Public release identity must be verified separately. No room 81 redesign in this pilot; do not modify the original repository or door.ziyi.pp.ua.
