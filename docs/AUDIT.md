# Phase 1 and 2 audit · 19 December 2026

## Git and fresh checkout

Git ancestry, the branch graph and the file diff confirm that 0aff1b4 (Phase 1) is the parent of 22d44ee (Phase 2). No Phase 1 file was removed. The founder's local clone stores commits in .git/objects and branch pointers under refs/heads in .git, potentially packed. The current audit advances codex/phase-2. The read-only remote branch query returned only main at 699c23b. A GitHub clone of main cannot reproduce either development phase.

An isolated Git clone of codex/phase-2 at 22d44ee started without a data directory. In a new Python 3.13 environment all pinned packages installed without the pip cache, 29 original tests passed and --fetch downloaded ten World Bank inputs plus the CEPII catalogue and the 301,386,611-byte BACI archive. No local dataset, API key or provider account was used. All 75 original browser files matched. A fresh npm ci, frontend test, build and both original Edge tests passed. This was a clean checkout on the same Windows computer.

The original and freshly built research files differ in physical Parquet layout. A full outer join by year, exporter, importer and HS22 product found no differing USD or nullable tonne values in 33,900,195 rows. The audit rebuilt the browser files from the clean inputs after correcting metadata. Only manifest.json changed. The current release is 4,488,880 bytes, previously 4,488,663. All 75 files in the production build matched the corrected snapshot.

The [instructions](DEVELOPMENT.md) support another machine with access to this branch and the public sources. Git keeps the browser files. The API URLs are mutable, hashes only identify bytes, and the BACI catalogue and archive are pinned to a reviewed release. If the providers revise or remove inputs, reproducing the original release from source requires the original downloads or a matching archive. The workflow stops for a new BACI release. It does not automatically migrate classifications.

## Contents and interpretation

See the [complete economy table](ECONOMY_COVERAGE.md), [indicator register](DATA_SOURCES.md), [schema](ARCHITECTURE.md) and [rights review](../DATA_LICENSES.md).

| Browser files | Contents |
|---|---|
| 66 annual WDI files | 1960–2025, each with 217 rows. Of 128,898 source cells, 100,120 are populated, including 127 reported zeros. Derived columns have independent missingness. |
| 3 annual bilateral files | 2022–2024, 226 sellers and 226 buyers each year, with 27,594, 30,121 and 28,909 positive ordered pairs respectively. Each value sums all recorded products in current USD. |
| 3 annual concentration files | 226 incoming supplier and outgoing market HHI pairs each year. |
| 3 reference files | 236 area keys, 5,609 HS22 codes and descriptions, one provenance and coverage manifest. |

WDI provides nominal GDP, population, GDP per capita, real growth, goods-and-services export, import and trade ratios to GDP, plus merchandise exports and imports. Nexus adds merchandise exports, imports and combined trade as percentages of GDP and the merchandise balance in USD. BACI product values and tonnes stay in local annual Parquet. Neither product-level bilateral flows nor precomputed bilateral percentage shares are shipped. Use the annual flow matrix for shares. The preview loads the directory only.

Of 236 keys, 208 have both WDI membership and observed BACI flows, nine have WDI only, 18 have BACI flows only and Mayotte is reference-only. These are source areas, not a count of sovereign states. The original 177-polygon selector dropped IDs and omitted small economies. The corrected directory matches 171 polygons by ISO numeric ID and Kosovo by a reviewed XKX exception. Five shapes have no source link (Antarctica, Northern Cyprus, Somaliland, Taiwan and Western Sahara). Another 63 selectable references have no separate polygon. The selector therefore has 240 entries. The S19 residual remains in totals and has no selectable or geographic proxy. A geometric match cannot prove identical historical borders or customs coverage.

## Verification and open items

The original tests checked browser hashes, annual coverage, the trade identity, concentration against the directed matrix, one China-to-Germany value, synthetic invalid inputs, map geometry and basic navigation. They did not independently recompute all merchandise ratios or compare every candidate to source rows. The workflow tested only the previous snapshot before collecting new files.

The revised tests check each ratio against its numerator and GDP, null propagation, importer and exporter orientation, residual inclusion, backoff, directory fallback and source-specific IDs. Explicit source tests compare all nine series to the CSVs, check provider dictionaries, sum raw product records with decimal arithmetic by directed pair and compare both the browser matrix and research Parquet aggregates. HHI is checked as sum of squared partner dollar totals divided by the square of the same economy's corresponding BACI direction total. For Germany in 2024 incoming trade totals USD 1,345,366,379,845 and outgoing trade USD 1,553,266,741,115. Supplier HHI is 0.0465792 and market HHI 0.0434632. These checks verify processing, not the completeness of provider reporting.

The monthly [workflow](../.github/workflows/collect.yml) has no custom secret or data cache dependency. It uses read-only checkout credentials supplied by GitHub, pinned actions and ordinary public downloads. The Linux package distributions and action references were checked. Its candidate validation now follows collection. Only logs survive. No hosted run occurred. Public visibility, Actions policy, default-branch installation, runner networking, filesystem capacity, timeout and actual scheduled execution still require hosted verification. [GitHub's schedule rules](https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows#schedule) include possible delays and disabling after 60 days without public repository activity.

Phase 1 is verified within the foundation scope. Phase 2 steps 2.2 and 2.18 remain open for publication terms review and a hosted collection run respectively. Steps 2.8 and 2.10 cover a single HS22 revision. Step 2.17 verifies present-day rebuilds and captured-input replay, without promising permanent source availability. Phase 3 has not started.
