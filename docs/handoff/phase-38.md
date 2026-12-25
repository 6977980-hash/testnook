# Phase 38 handoff: Device Check report and touch fixes

Date: 25 Dec 2026. Spec: https://claude.ai/artifact/SApr8HY8oJ92vQe6ZCHhj4 (audit of 0.8.5), approved by
Ali on 25 Dec 2026. `TN_VERSION` **0.8.6**. No new URL. Title, H1, description, canonical, links and
schema types are unchanged.

## What changed

| Id | Change | File |
|---|---|---|
| A1 | New result **Partly tested** for an incomplete keyboard, pointer or touch step, in the badge, count, verdict, copy and print. Skip, Back, Stop here and a refresh keep what was tried | `check/run.js`, `keys.js`, `pointer.js`, `touch.js` |
| A2 | Only a square with a real touch report turns green. Squares under a jump of more than one square are striped and need a slower pass. Same rule in the full touch screen test | `check/touch.js`, `tools/touch-screen-test.js` |
| N1 | The finger's number comes from the main event, not from the coalesced ones (wrong on Safari, iOS 18.2) | `check/touch.js` |
| N3 | Turning or resizing the screen clears the grid and says why (under 24 px is ignored) | `check/touch.js` |
| B1 | A camera, mic or tone that becomes ready on a hidden page is stopped, with a message | `run.js`, `sound.js` |
| B2 | The wrong side is refused for both phone cameras; if the browser names no side, the result says so | `media.js` |
| B3 | **Not on this device** in the manual list and on speakers, webcam and phone cameras; left out of the verdict | `run.js` |
| B4 | A refresh during a single retest stays a single retest (`single` is saved) | `run.js` |
| B5 | "Screen size in the browser: ..., pixel ratio ... (includes browser zoom and system scaling)" | `run.js` |
| N2 | A blank camera picture no longer enables Looks fine | `media.js` |
| N4 | Ctrl + left click is a right click on a Mac only, and is labeled | `pointer.js` |
| N5 | Tab stays inside the full-screen layer; focus returns to the start button or status line | `run.js`, `media.js` |
| N6 | A retest that could not run keeps the earlier result and adds "Last retest: ..." | `run.js` |
| N7 | Another purpose keeps the results; another device asks before deleting them | `start.js` |
| N8 | On phones the speaker question no longer asks about sides | `sound.js` |
| B6, N9 | Homepage `updated` date is its sitemap lastmod; "all 46 main keys"; Partly tested row; two FAQs | `content/home.php`, `inc/setup.php` |

## Rules to keep

- Move `updated` in `content/home.php` with every real change to the homepage, never without one.
- Difference from the spec (A2): it allowed gaps of up to one square to be filled in green. A diagonal line that only clips the corner of a dead square would then have marked it green, so nothing is filled in. A clipped square just stays empty until it is touched.
- `st` in sessionStorage is still version 1. New optional fields: `single`, and `n` (retest note) in a result. Older saved reports open.

## Tested

Scripts: `/mnt/project-files/testnook/audit/2026-12-25/evidence/phase-5-tests/` (env `B` = site URL).

- `run.sh` (`p38.js`), Chromium, 114 checks: every item above, with old saved reports, slow and refused permissions, hidden pages, dead bands, one dead square, 300 to 4,500 px/s at 60 and 120 reports a second, two fingers.
- `check.js`, the 81 checks of phase 37. One expectation changed on purpose: the full-grid sweep now moves in steps, because two jumps across the screen no longer pass (A2).
- `firefox.js` (Firefox 162) and `webkit.py` (WebKitGTK 2.52): full laptop run.
- Page gate: 185 URLs at two widths. 185 sitemap dates; only `/` and `/touch-screen-test/` changed.

## Limits and open items

- No real phone, camera or mic was used. N1 (iPhone on iOS 18.2 and newer), B2 and N8 still need Ali's phones, and so does B1: a permission prompt that hides the page is assumed to return before the answer.
- A dead spot smaller than a square can be missed; the page says so. On iPhone the strip under Safari's bars is not covered.
- Very fast swipes (3,000 px/s and more on a 60 Hz panel) leave striped squares on a healthy screen; a slower pass clears them.
- Recheck homepage queries in GSC around 22 Jan 2027.
