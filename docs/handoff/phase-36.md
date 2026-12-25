# Phase 36 handoff: wording, sources, sitemap dates, embeds (ChatGPT audit, phase 3 of 3)

Date: 25 Dec 2026. From the cross-check of ChatGPT's audit
(https://claude.ai/artifact/MkwPbk5cL9RuqVLE7ZS1PH), approved by Ali on
25 Dec 2026. `TN_VERSION` **0.8.4**. No URL, title, H1, canonical, formula or
FAQ markup changed. Totals unchanged: 120 tools, 44 guides, 185 URLs.

## What changed

| Id | Change |
|---|---|
| X2 sitemap dates | `inc/setup.php` sets `lastmod` to the content file's `updated` date, the one the page shows. Home and Contact have no `updated` date and are as before. IndexNow does not read `lastmod`; it still pings only changed content files. |
| X5 sources | Three sources each on the eye, astigmatism, color vision, red-green, dog whistle and tone generator pages. Claims that did not match them were corrected (below). |
| M5 resolution | "The resolution your browser reports" instead of real, native or physical pixels on screen resolution, size, ratio, PPI, device info and ruler, the copied text, the screen hub and the catalog blurb. The screen resolution page says when it differs from the panel. |
| M5 screen ratio | "exactly" only when the ratio is exact: 1366 x 768 is now "close to 16:9". The browser window ratio follows the same rule. |
| X4 embeds | `tn_embed_allow()` in `inc/helpers.php` builds the `allow` list per script; the embed box reads it from `data-embed-allow`. Existing embeds keep their old code and keep working. `autoplay` is gone (every sound starts with a click). `clipboard-write` and `screen-wake-lock` are new where the script uses them. |

## Claims corrected (X5)

- Astigmatism FAQ said the darkest lines point to the axis. In minus cylinder notation they are at right angles to it. The tool's own "rule of 30" was already right.
- Astigmatism: "one in three adults" is now the 40% pooled estimate (Hashemi 2018); "football" vs "rugby ball" now reads clearly in US English.
- Eye test: exam intervals now follow the American Optometric Association (every two years from 18 to 64, yearly from 65 and for school-age children).
- Red-green: the claim that tinted lenses never help on a plate test had no source and is gone.
- Color vision: Farnsworth D-15 pass rates added (Birch 2008); inherited tritan is "fewer than 1 in 10,000".
- Dog whistle and tone generator: hearing by age now comes from one 2021 study of 162 adults; cats hear up to 85 kHz (Heffner 1985), not 64.

## Limits

- Birch 2008, Heffner 1985, Hashemi 2018 and Machado 2009 were checked by abstract only, not full text.
- The "rule of 30" was confirmed from a search excerpt of the American Academy of Ophthalmology's course. That page would not open, so it is not listed as a source.
- Embeds were tested in Chromium with a simulated camera, microphone and location. Motion sensors and controllers were tested for permission only, not with real hardware. Safari and Firefox were not tested.

## Tested

Scripts: `/mnt/project-files/testnook/audit/2026-12-25/evidence/phase-3-tests/` (env `B` = site URL).

- `x2.py`: 185 URLs listed; `lastmod` equals the page date on all 183 dated pages.
- `embed.js`: 32 embeds from another origin with the real embed code, one or more per permission set, including sound tools without `autoplay`. `neg.js`: a CPS embed cannot open the camera.
- `wording.js`: 8 screen sizes for the ratio text, plus the copied text and labels.
- `bin/check.sh` lint, and the page gate on all 185 URLs at 375 px and 1366 px.

## Seen, not changed

- `/astigmatism-explained/` still uses the "football" and "rugby ball" comparison, which is unclear in US English.
- `/vision-test/` says yearly exams for "people over 60"; the eye test now says 65, as the AOA does.

## Next

Homepage Device Check (repo phase 37): `/mnt/project-files/testnook/audit/2026-12-25/handoff/phase-4-homepage-device-check.md`.
