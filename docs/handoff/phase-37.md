# Phase 37 handoff: homepage Device Check

Date: 25 Dec 2026. Plan: https://claude.ai/artifact/XWJb4HELRnipqLgRJxC9wt, approved by Ali on
25 Dec 2026. `TN_VERSION` **0.8.5**. No new URL. Totals unchanged: 120 tools, 44 guides, 185 URLs.
The 120 tools were not touched.

## What was built

A guided check in the homepage hero, above the search. The visitor picks Laptop or PC / Phone or
tablet (a guess is preselected) and Quick check / Buying or selling.

| Device | Checks |
|---|---|
| Laptop or PC (6) | Keyboard (46 main keys), touchpad or mouse, screen colors, speakers left/right, mic, webcam |
| Phone or tablet (7) | Touch grid, multi-touch, screen colors, speaker, mic, front camera, back camera |
| Buying or selling | Adds a checklist by hand: battery, drive (laptop), accounts and locks, ports, body |

The plan had one step for both phone cameras. They are two steps, so each has its own result.

| File | Role |
|---|---|
| `templates/parts/device-check.php` | The card, plus the script addresses in `data-src` |
| `assets/js/check/start.js` | The only script on first load: choices, guess, Start / Continue / Show my report |
| `assets/js/check/run.js` | Steps, results, report, copy, print. Owns every camera and mic stream |
| `assets/js/check/{keys,pointer,touch,screen,sound,media}.js` | The checks, each loaded when its step opens. The interface is in the header of `run.js` |
| `assets/css/tools/device-check.css` | Inlined on the homepage only; includes the print styles |
| `TN_DEVICE_CHECK` in `inc/config.php` | Off switch: removes the card, CSS, script, schema and its text |

## Rules it follows

- Results: Passed (measured), Looks fine (you checked), Problem, Permission blocked, Not supported, Not tested. Screen and speakers are never "measured". A missing or busy camera or mic is Not tested, not a fault. No score.
- Mic passes after 0.3 s of sound louder than -45 dB and 12 dB above the quietest moment, so steady noise does not pass. A camera passes when frames arrive and the picture is not blank.
- Results are in `sessionStorage` (`tn-check`) only. Nothing goes to the server or GA4.
- Colors change only by hand, at most every 400 ms. Tab always leaves the keyboard area.
- Streams stop on next, back, skip, finish, a hidden page and leaving; one that arrives late is stopped at once.
- `/?q=` leaves the card out, so search results stay at the top.

## Homepage SEO

- Title, H1, description and intro changed as planned. Google's status page showed no update running on 25 Dec 2026 (December core update finished 18 Dec; a January 2027 core update is announced, so a move in January may be that).
- New sections: what the check looks at, how to read the report, what a browser cannot check. Two new FAQs. "Supported by ads" is gone (ads are off). `WebApplication` schema added. Every link that was on the homepage is still there.
- Baseline 28 Oct to 23 Dec 2026: 0 clicks, 111 impressions, position 46.1. Recheck in GSC around 22 Jan 2027. If the homepage takes queries from a tool page, change the homepage text.

## Tested

Scripts: `/mnt/project-files/testnook/audit/2026-12-25/evidence/phase-4-tests/` (env `B` = site URL).

- `check.js`, Chromium, 81 checks: full laptop and phone runs, every result type, permission denied / no device / busy / no API, late streams, rapid clicks, refresh, copied and printed report equal to the screen, no POST; layout at 320, 375, 768 and 1366 px, light and dark.
- `firefox.js` (Firefox 162) and `webkit.py` (WebKitGTK 2.52): full laptop run.
- Page gate: 185 URLs at 375 and 1366 px. Lighthouse mobile, homepage, local: 99, accessibility 100, CLS 0.

## Limits

- Camera and mic were simulated. No real laptop, Android or iPhone was used. WebKitGTK is the Safari engine, not Safari on iPhone.
- iPhone has no element full screen, so the touch grid covers the page area, not the strip under Safari's bars.
- The keyboard check leaves out function keys, the number pad and special keys.

## Left for later

Touchpad page (if GSC queries grow), used laptop guide (after backlinks), before/after comparison, gaming mode.
