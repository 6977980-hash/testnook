# Phase 34 handoff: safety and privacy fixes (ChatGPT audit, phase 1 of 3)

Date: 25 Dec 2026. From the cross-check of ChatGPT's audit
(https://claude.ai/artifact/MkwPbk5cL9RuqVLE7ZS1PH), approved by Ali on
25 Dec 2026. `TN_VERSION` **0.8.2**. No URL, title, H1 or canonical changed; one description and some FAQ answers were reworded.
Totals unchanged: 120 tools, 44 guides, 185 URLs.

## What changed

| Id | Change |
|---|---|
| M6 calibration | `screen-cal.js` now stores the pixel ratio, screen size and window/page width ratio in `tn-ruler-ppi-env`, next to the old `tn-ruler-ppi`. The online ruler loads `screen-cal.js` and uses the same code. API: `valid()`, `checkText()`, `screenPpi()`, `set()`, `reset()`, `refresh()`, `zoomed()`. |
| H1 eye test | Start needs `TNScreenCal.valid()`. Otherwise it opens the calibration box and gives no score. The chart stays as a labeled preview. A run stops if the calibration changes or the window moves to another screen. Scores with a calibrated screen are unchanged. |
| H2 stuck pixel fixer | Box slider ends at 140 px (19,600 px², limit 21,824). Whole screen and Gentle change color every 250 ms, at most 2 flashes in any second. Claims without a source are softened here and in the screen hub, the dead pixel test and the dead vs stuck pixel guide. |
| H2 torch | Slider ends at 3 Hz (it was 10). The strobe waits half a period after the LED has switched, so it never runs faster than asked. Warning and disclaimer added. |
| X6 frame skipping | Starts on a button, with a flicker warning. Same Hz and missed frame counting. |
| X1 zoom test | Start is disabled while permission is pending; a stream that arrives late is stopped. |
| M8 opt-out | `stats.js` checks sharing again just before the score is posted. |
| X3 embed count | `site.js` sends the host name only. `tn_rest_embed` accepts a host name or, from old cached scripts, a full address. The privacy policy describes the count. |

## How a changed screen is judged

| Now compared with the saved calibration | Result |
|---|---|
| Rotated | Unchanged |
| Same screen size, pixel ratio and window/page ratio changed by the same factor (Chrome, Edge zoom) | Rescaled, valid |
| Firefox: same physical pixels, other ratio (zoom) | Rescaled, valid |
| Other browsers: same physical pixels, other ratio (display scaling, or a second monitor) | Rescaled, recheck |
| Anything else | Kept, recheck |
| Saved before this phase | Kept for the ruler and screen size, one recheck before a scored eye test |

The typed diagonal is refused while the page is zoomed in Chrome, because
`screen.width` ignores zoom there and the result would be off by the zoom factor.

## Limits

- Two monitors with the same resolution and scaling look identical to a browser. The pages say so.
- Firefox zoom and a display scaling change look the same, so Firefox does not ask for a recheck after a scaling change.
- Safari does not appear to report zoom in the pixel ratio (from general knowledge, not tested), so the copy asks Safari users to keep zoom at 100%.
- Inside an embed the window ratio is not available, so a zoom there asks for a recheck.
- Frame skipping test: whether it meets the WCAG 2.3.1 area limit is **not proven**. Two cells change per frame (about 12,900 px² at 1366 px), but all cells within a second cover more. It needs a flash analysis tool such as PEAT.
- Firefox, display scaling and second monitors were tested with simulated screen values. Chrome zoom was tested with real browser zoom. The torch was tested with a simulated LED, not a phone.

## Tested (local WordPress)

- `bin/check.sh` lint; page gate 185/185 at 375 px, and the 12 changed pages also at 1366 px.
- Eye test: 20 scores (2 eyes, 5 distances, 2 stop lines) identical before and after.
- Calibration: 13 screen changes, old saves, reset in a run, full screen, real Chrome zoom at 80, 100, 125 and 150%.
- Flashes counted per second in each fixer mode at 60 Hz, and whole screen at a simulated 144 Hz; drag, Esc, auto stop. Torch at 1 to 3 Hz with instant and slow LEDs, and SOS.
- Zoom test: double and triple click, restart, device change while pending, denied, leaving: 2 live tracks, 0 after leaving (it was 4).
- Opt-out before, during and after the ticket; sharing and the leaderboard form still work. Embed count per domain with new and old scripts.

## Next

Phase 2 (repo phase 35): `/mnt/project-files/testnook/audit/2026-12-25/handoff/phase-2-wrong-results.md`.
