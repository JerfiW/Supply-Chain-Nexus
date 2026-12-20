# Handover · 20 December 2026

Phase 4 is working locally on codex/phase-4, based on the Phase 3 checkpoint 9a07715. The [roadmap](ROADMAP.md) records the tested scope. No push, visibility change, hosted run, deployment or expenditure. The [audit](AUDIT.md) describes the pre-Phase 3 release. See [architecture](ARCHITECTURE.md), [methods](METHODOLOGY.md), [sources](DATA_SOURCES.md) and the [coverage matrix](ECONOMY_COVERAGE.md).

## Explore

- Start with Germany in 2024 on the flat Equal Earth map. The MapLibre globe is optional. The original indicator controls, year differences, partner links and geography preview remain. The directory includes 177 map areas and 63 additional entries without a separate polygon. Five shapes have no linked economy. The S19 residual remains in totals without being assigned to Taiwan.
- Select an economy and choose **Full country profile**. Use the existing search to switch economies. Compare one other economy at a matching observation year, inspect a historical line with the pointer or keyboard, open the table or download CSV. The URL restores the primary selection, comparison economy and profile year. Back to map preserves the map year and view. Mapping a partner explicitly changes the map to the profile year and direction.
- World Bank WDI covers 1960–2025 with gaps. The profile has nine source series and four derived merchandise measures. The charts cover all 13 and both BACI partner HHIs. The national goods-and-services ratios are separate from the merchandise-only figures.
- CEPII BACI HS22 V202601 covers 2022–2024 only. **2024 is provisional.** Explore suppliers, export destinations, bilateral balances, reciprocal exposure, top 1/3/5/10 shares, effective partner counts and product mix. The 97 two-digit product groups aggregate all partners. The new product files add 1,069,967 bytes. The whole browser snapshot is 5,559,129 bytes. No API calls or new runtime dependencies.
- [Run and test locally](DEVELOPMENT.md) using the explicit Python 3.13 environment. Plain python selects 3.11 on this machine. The browser works from the Git snapshot alone.

## Evidence

- Replayed the existing provider inputs offline into ignored data/processed/phase4. Only the manifest and three new product partitions differ from the Phase 3 files. All 78 JSON files matched byte for byte between candidate, checked-in directory and dist. The local preview served all 77 manifest-listed hashes correctly.
- 35 regular Python tests passed. A separate 12-test candidate run (including six snapshot checks also in the regular suite) matched provider inputs, WDI cells, directed flows, research file aggregates and both sets of chapter totals against all 33,900,195 original BACI rows. Separate queries of the baseline Parquet confirmed provisional German 2024 chapter 85 imports of USD 200,350,623,756 and chapter 87 exports of USD 276,830,465,255.
- 11 frontend unit tests, the production build and all 22 Edge browser tests passed. The preview used /Supply-Chain-Nexus/ on localhost. Checks included 1440 and 375 px layouts, axe A/AA checks, real comparisons, keyboard interaction, partner direction, products, graph gaps, four CSV downloads, failed downloads and retry, map selection and globe return. The optional globe bundle still triggers a size advisory.
- Direct provider CSV checks and browser tests covered 2024 trade openness in Germany (79.05%), France (68.30%) and Kosovo (113.79%, with merchandise exports missing). Channel Islands (CHI) has no separate polygon and 168,126 people in 2024 with GDP unavailable. Tuvalu’s 2025 merchandise exports and German 2024 growth are reported zeros.

## Limits and next work

Two-economy profiles use source keys and names, without flag artwork. Bilateral exports divided by GDP remain deferred until customs and national reporting coverage can be justified. No WDI and BACI totals are combined in ratios. Broader bloc analysis, historical boundaries, physical phone testing, other browsers and full accessibility verification remain outside the tested scope.

Phase 2 items 2.2 ([World Bank downstream terms and country metadata](../DATA_LICENSES.md)) and 2.18 (hosted Actions execution) remain open. CSV exports are for local research. No public redistribution clearance is claimed.

Next when requested, continue Phase 5 with reviewed strategic classifications, selective six-digit product-by-partner data, maps and supplier analysis. The current product totals cannot answer who supplies a particular commodity. All original product records stay in local research files. No founder action is needed for local use.
