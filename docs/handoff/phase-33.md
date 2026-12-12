# Phase 33 handoff: deepen pages that already rank (visibility phase)

Date: 12 Dec 2026. From the GSC + Bing visibility audit of 12 Dec 2026
(`/mnt/project-files/testnook/audit/2026-12-12/gsc-bing-visibility-2026-12-12.md`,
handoff `handoff/phase-1-ranking-pages.md`), approved by Ali. Content only, no
new JS/CSS, no new URLs. `TN_VERSION` bumped to **0.8.1** so the cache purge is
easy to spot. Totals unchanged: 120 tools, 44 guides, 185 URLs.

Google's December 2026 core update was still rolling out, so the scope stayed on
the pages that already get impressions. No site-wide template or title changes.

## What changed

| Page | Change |
|---|---|
| `/hearing-frequency-test/` | CTR: title now "Frequency Test: What Is the Highest Hz You Can Hear?" (52), new description (156) with "frequency test", headphones, each ear, 2 minutes, age. New section on low tones and equipment (links bass test, tone generator, headphone test). FAQs "What is a frequency test?" and "What frequency should I be able to hear at my age?" (same bands as the sourced table). Slug unchanged. |
| `/gps-test/` | New section "How to read your GPS test": what the Geolocation API gives (position, accuracy, altitude, speed, heading, time stamp) and what no website can see (satellite count, constellations, per-satellite signal; Android GNSS app, iOS gives none). FAQs on satellites/signal strength and good accuracy. Source: W3C Geolocation API. |
| `/blind-spot-test/` | New section "Find your blind spot with paper or on screen" (5 steps; paper dot 8 cm from the X at ~30 cm = 15 degrees). FAQ "How do I find the blind spot in my eye?". Sources: Armaly 1969 (Arch Ophthalmol), Hanover College ISLE blind spot page. |
| `/chimp-test/` | Score table relabeled as a rough guide: no published average exists for the untimed online version and Testnook does not store chimp scores (it has no stats board). Anchored on Miller 1956 (about 7) and Cowan 2001 (about 4 chunks). Bands now include 14-19 and 20+. "Is 16 a good chimp test score?" answered in the results and FAQ; FAQ "What is the average chimp test score?" says honestly that none is published. Link to the chimp score guide. Sources: Inoue & Matsuzawa 2007, Cook & Wilson 2010, Miller 1956, Cowan 2001. |
| `/what-is-a-good-chimp-test-score/` | Same honesty fix: "Average" wording replaced with "typical / rough guide", note on where the bands come from, FAQ "Is 16 a good chimp test score?", Miller and Cowan added to sources. Title unchanged (description/blurb wording only; OG image uses a fixed subtitle, so no regeneration). |
| `/mouse-latency-test/` | New section with a table of the latency chain (mouse, USB polling, OS/browser, frame wait, monitor) and which parts a browser can measure. FAQ "How do I test my mouse latency?". |
| `/oled-test/` | New section "OLED mura test: what mura is and how to spot it" (5 steps using the 5% gray, near-black and 20% gray patterns; warranty note). FAQs "How do I run an OLED mura test?" and "Is OLED mura normal?". |
| `/light-sensor-test/` | New section "Light sensor test on Android" (page check, `*#0*#` Samsung, `*#*#6484#*#*` Xiaomi CIT, sensor apps) with links to the proximity and phone sensor tests. FAQ "How do I test the light sensor on Android?". |
| `/proximity-sensor-test/` | Paragraph under the test-code table: Android check without a code, links to phone sensor and light sensor tests. FAQ "How do I test the proximity sensor on Android?". |
| Internal links | `phone-sensor-test` related now includes light + proximity; `how-to-test-a-used-phone` links GPS, light and proximity tests; `eye-test` FAQ links the blind spot test; `headphone-test` how-to links the hearing frequency test. Home and hubs already link every page with descriptive anchors (home lists all tools per hub; hubs have prose links), so no nav or home change. |
| `content/catalog.php` | Home search keywords: chimp (score, ayumu), blind spot (eye, optic disc), OLED (mura, amoled, burn in), light/proximity (android). |

All changed pages have `updated` = 2026-12-12. No titles that feed OG images
changed (OG uses catalog name + blurb), so `bin/make-og-images.py` was not needed.

## Tested (local WordPress, SQLite, phase-3 recipe)

- `bin/check.sh`: lint OK.
- `node bin/check-pages.js http://127.0.0.1:8080`: **185/185** page loads pass (375 px).
- `--wide` on the 13 changed pages: **26/26** pass.
- Playwright on the 9 main pages: titles 52-60 chars, descriptions 155-160, FAQ JSON-LD valid (7-8 questions), sources render, no stray `&amp;` or `\'` in text, no console errors or warnings.
- Every source URL resolves (DOIs redirect to the publisher; W3C and Hanover 200).

## Ali's steps after this merge

1. Purge the LiteSpeed/Hostinger cache so 0.8.1 loads.
2. GSC and Bing: Request indexing for `/hearing-frequency-test/`, `/gps-test/`,
   `/blind-spot-test/`, `/chimp-test/`, `/mouse-latency-test/`, `/oled-test/`,
   `/light-sensor-test/`, `/proximity-sensor-test/` (and optionally
   `/what-is-a-good-chimp-test-score/`).
3. Recheck GSC around 20 Dec (after the core update) and in early January:
   watch "frequency test" CTR and the chimp score queries on Bing.

## Notes for later

- Freeze on new tools/guides stays until real backlinks exist (audit 12 Dec).
- If a chimp test stats board is ever added, the rough-guide bands can be
  replaced by real Testnook numbers (needs at least the usual 25 results).
