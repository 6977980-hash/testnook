# Phase 35 handoff: wrong results (ChatGPT audit, phase 2 of 3)

Date: 25 Dec 2026. From the cross-check of ChatGPT's audit
(https://claude.ai/artifact/MkwPbk5cL9RuqVLE7ZS1PH), approved by Ali on
25 Dec 2026. `TN_VERSION` **0.8.3**. No URL, title, H1, canonical, FAQ or formula changed.
Totals unchanged: 120 tools, 44 guides, 185 URLs.

## What changed

| Id | Change |
|---|---|
| H3 speed test verdicts | `callVerdict()` and `gameVerdict()` in `internet-speed-test.js` return state and text together, checking download, upload, ping, then jitter. Thresholds are unchanged. A missing upload shows "Upload not measured" with a neutral dash for calls, gaming and big uploads (it showed a green tick before). |
| H4 bufferbloat | "Not measured" when both loaded pings are missing, "(download only)" or "(upload only)" when one is. If every loaded ping failed, that direction is not measured instead of 3000 ms and F. A single lost ping still counts as 3000 ms in the median, as before, so losing many of them lowers the grade. |
| M4 battery drain | Connecting the charger ends the run, keeps the last estimate and asks for a new run. The estimate also no longer waits for a third percent because of floating point rounding. |
| M1 aspect ratio | Both target fields and the result are checked: above 0, up to 32,768, and not rounding to 0. The other field is cleared and `#ar-msg` says why. Swap now keeps the side you typed. |
| M2 PPI ratio | `ratioLabel()`: exact ratio first in the right orientation: "4:5", "8:5 (16:10)", "683:384 (close to 16:9)". 21:9 counts as close up to 3%, because it is a sales name for 64:27, 43:18 and 12:5. |
| M3 PPI pixels | Whole pixels from 1 to 32,768 only. |
| M7 eDPI | Numbers below 1 show at least 3 significant digits (JS and PHP). Sensitivity must be 0.0001 to 10,000. Yaw values unchanged. |

## Tested (local WordPress)

- `/mnt/project-files/testnook/audit/2026-12-25/evidence/phase-2-tests/p2.js` (env `B` = site URL): the report's cases, a threshold grid for the verdicts, all 16 loaded ping combinations, a blocked upload, every game pair, all 12 PPI presets, the battery run with a simulated battery and clock.
- `bin/check.sh` lint and the page gate on all 185 URLs at 375 px and 1366 px.
- Speed test transfers, pings and the battery were simulated, not a real slow line or a real laptop.

## Seen, not changed

- `/screen-ratio/` says "exactly 16:9" for sizes that are only close, such as 1366 x 768 (`screen-info.js`, `ratio-near`). It fits phase 36 (M5 wording).

## Next

Phase 3 (repo phase 36): `/mnt/project-files/testnook/audit/2026-12-25/handoff/phase-3-wording-search.md`.
