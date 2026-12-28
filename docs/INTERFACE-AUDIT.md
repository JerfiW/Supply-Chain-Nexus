# Nexus interface review · 28 December 2026

Local Windows Edge production preview under /Supply-Chain-Nexus/. Baseline fc5d19a. No remote publication or economic data changes.

## Findings addressed

Paths relative to frontend/src. The primary visual remains the map. The existing system font, tabular figures, navy background (#091421), panel (#101e2e), teal (#63eedb), amber (#ffc47e) and text (#f1f6fb) keep data and assumptions distinct.

- main.tsx:44 — Initial bundle included country, scenario, supply and value-added tools. Split these into on-demand modules with an explicit reload action on failure.
- main.tsx:336 — Direct research links requested the explorer's background observations. Gate those requests by view. Keep the manifest, hash checks, bounded request cache and globe state.
- main.tsx:369 and Globe.tsx:101 — Repeated layer generation on unrelated updates. Reuse the directory, choropleth and arcs and separate globe land and link updates.
- economics.ts:83 and Laboratory.tsx:116 — Repeated numeric formatting setup and country menus on slider changes. Reuse formatters and menu options. Open the product picker on demand.
- main.tsx:569 and laboratory.css:348 — Missing navigation bypass, cramped rows and layout-changing underline. Add skip control, responsive spacing and a transform-only underline. Keep static feedback with reduced motion and cap placeholder animation at four seconds.
- Search.tsx:40 and style.css:860 — Improve search focus, touch input sizing and footer wrapping. Choosing an economy from the agent page now returns to the map.
- profile.css:438 and History.tsx:48 — Group country actions into two mobile columns. Match the chart's solid and dashed lines to the readout and explain year inspection.
- Laboratory.tsx:424 and ScenarioResults.tsx:80 — On small screens the result was below the assumptions. Repeat the shortfall above the sliders, with only the full result announced. Label each bar segment by its rounded share of all relevant period trade. The recovery slider instead measures recovery of disrupted trade. No change to model or CSV.

## Measurements

Three fresh contexts per width in one Edge process, local Vite preview. Medians. Desktop 1440 × 850, touch emulation 375 × 850. The initial and revised runs used the same interaction sequence with first-run screenshots. The revised run preceded the last search and focus CSS adjustments.

| Measure | Desktop before → revised | Mobile width before → revised |
|---|---:|---:|
| Navigation to map coverage text, ms | 599 → 647 | 640 → 626 |
| Globe click to ready flag, ms | 1,006 → 973 | 983 → 990 |
| Slider update, ms | 33.9 → 12.9 | 32.9 → 12.5 |
| Home resource bytes, excluding HTML | 212,589 → 190,149 | 212,589 → 190,149 |

Home entry JS 510.61 → 430.00 kB, gzip 172.56 → 149.66 kB. Final resource count 190,170 bytes. Globe JS 995.62 kB (263.61 gzip) and worker 505.96 kB are optional. Vite still flags the large globe bundle. First desktop globe activation took 2,814 ms in the revised run. Keep the flat map as default.

Reproduce with `npm.cmd run build` then `node measure-ui.mjs` in frontend. The saved measurement script omits screenshots. Its separate final run gave median map 383/377 ms, globe 927/909 ms and slider 5.6/5.6 ms. Each slider trial uses 30 synthetic input events (10 through 39% disruption) on the Germany example and reads layout after the input microtask. This excludes paint and is not INP. Readiness includes Playwright polling. Machine load, graphics warm-up and local caching vary. No consistent map or globe speedup established.

## Verification and follow-up

71 Python and 40 frontend tests passed. 62 Edge journeys passed, including keyboard, emulated touch, axe checks, reduced motion, real map/globe switches, failed chunk recovery, comparison charts, deep links, privacy and exports. Checked header fit from 320 to 1920 CSS pixels. No accessibility certification, physical-device testing or live deployment. Next review should include a screen reader, real mobile touch and constrained-network globe startup. The first visit to an optional tool still needs a successful module download.

## Annual validation follow-up

- frontend/src/main.tsx:354 — Use the active layer for map failures. A damaged WDI file previously produced a misleading zero coverage count. A broken secondary layer can still leave valid map data.
- frontend/src/main.tsx:850 — Announce failed files and keep the retry target clear of mobile controls. Preserve the year, economy and valid comparison side.
- frontend/src/main.tsx:879 — Separate mapped and search-only coverage inside the existing keyboard and touch guide. Count in the memoized colour pass. For 2024 trade openness, 152 mapped plus 22 search-only economies give 174. No new animation.

Local Edge production preview against 0de2478, three fresh contexts per width per build. Reproduce using the command above. Investigate a slowdown over 20% that exceeds repeat variation. Entries are ranges across the three trials.

| Measurement | Desktop 1440 before → after | Emulated 375 before → after |
|---|---|---|
| Navigation to coverage text, ms | 599–703 → 630–956 | 637–661 → 622–626 |
| Globe request to ready flag, ms | 967–3020 → 961–3480 | 958–1005 → 967–1015 |
| Median of 30 synthetic slider updates, ms | 12.3–13.0 → 11.0–11.2 | 11.8–12.7 → 11.4–11.4 |
| Home resource bytes excluding HTML | 190170 → 191711 | 190170 → 191711 |

All trials reached the globe, Germany profile history and lab readout. Initial JS increased from 149.66 to 151.25 kB gzip. Validation runs on cache fill, outside the slider input path. First desktop globe activation dominated its range. These small samples include polling and local machine effects. No consistent regression above the investigation threshold and no speedup claim. See [current checks](STATUS.md).
