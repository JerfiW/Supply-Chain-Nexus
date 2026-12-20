# Architecture

## Offline pipeline

From the repository root, Python 3.13 runs pipeline/__main__.py. The downloader uses HTTPS, timeouts, retries, content length checks and an isolated staging directory. A verified local copy of the pinned BACI archive can be reused. A change in the catalogue's HS22 version requires review. A failed run never replaces an existing snapshot.

- pipeline/wdi.py validates the country API and nine CSV archives. It checks series identity, units in labels, dates, release consistency, country membership, uniqueness, sign and coverage. It checks the national accounts trade identity before writing annual partitions.
- pipeline/baci.py streams one ZIP member at a time into a temporary CSV. DuckDB checks unique product keys, codebook membership, direction, year, units and numeric ranges. It creates local Parquet partitions for research and JSON for browsers. models/concentration.py computes HHI.
- pipeline/common.py handles identifiers, archive metadata, canonical UTF-8 JSON and checksums. Tests run against synthetic failures and the checked-in release.

Raw archives stay in ignored data/raw or inside an ignored run folder. data/processed/baseline contains the original local research partitions. Each candidate has a data subdirectory with the browser release. Product Parquet files stay outside this subdirectory. For each year their columns are year, exporter and importer (BACI integers), hs22 (six-character text), usd (integer) and tonnes (nullable number).

## Browser contract, schema 1

The checked-in snapshot lives in frontend/public/data. Vite copies it to dist/data. Request files relative to import.meta.env.BASE_URL for the Pages subpath. Load only the years and layers the user requests. No API key or provider call belongs in the browser.

| File | Shape |
|---|---|
| manifest.json | Source URLs and hashes, provider releases, credits, output hashes, ordered WDI columns, yearly non-null counts in the same order, BACI totals and exclusions |
| economies.json | Nexus key to name, ISO alpha-3 and three-digit numeric strings where available, optional WDI key and region, optional BACI integer and name |
| wdi-YYYY.json | Nexus key to an array of numbers or nulls ordered by manifest.wdi.columns |
| flows-YYYY.json | Seller key to buyer key to current USD, aggregated across HS22 |
| hhi-YYYY.json | Key to supplierHhi and marketHhi, calculated over recorded flows |
| chapters-YYYY.json | Sorted two-character chapters array, plus imports and exports objects keyed by Nexus code. Each row follows that array, with current USD or null. |
| hs22.json | Six-character product key to CEPII description |

The 236-key union includes economies, territories and source-specific areas. Membership is source-dependent. For ISO matches, join map IDs by zero-padded numeric string. CHI (Channel Islands), XKX (Kosovo) and S19 (Other Asia, nes) lack an ISO match in this table. Do not invent mappings for disputed polygons or relabel S19. Mayotte (MYT) is listed in the codebook but absent from all three BACI partitions. BACI numbers can differ from ISO, and customs areas may differ even when keys align. Never use names to join observations.

## Client and scheduling

frontend/src/geography.ts converts bundled topology into projected SVG paths. main.tsx manages the explorer and research view. style.css defines responsive colours and layout. The selector loads the local economy reference list, checks numeric IDs and keeps a reviewed Kosovo-to-XKX exception for world-atlas 2.0.2. Unmapped references stay selectable except S19. Missing reference files fall back to geography-only mode. No map tile or statistics service is contacted at runtime.

### Explorer

- data.ts fetches the manifest relative to Vite's BASE_URL and reads only the required year partitions. It checks SHA-256 against the manifest where Web Crypto is available (including localhost and HTTPS). This detects a mixed or damaged snapshot, not deliberate replacement of the manifest. Failed requests are evicted for retry. A bounded 16-entry in-memory cache shares pending downloads. Result keys prevent a slow response for an earlier year from populating the current view.
- economics.ts indexes columns by manifest field name. It builds incoming and outgoing books in one pass over each requested flow matrix. The map and panel share calculation, missingness and formatting functions. Comparison loads only the baseline layer required by the indicator. The selected profile can also request current-year WDI, HHI and flow files for context. No product-level records are sent to the client.
- main.tsx stores analytical controls in the URL. Zoom, projection and panel scroll position are local display preferences. Search.tsx accepts names and codes, with a separate native selector. Panel.tsx exposes exact bilateral values and denominators, annual context and the full list of recorded partners.
- World.tsx renders precomputed Equal Earth paths and graticules. Zoom and pan change the SVG viewport. Hover movement reuses the map component. Globe.tsx lazily loads MapLibre GL JS and its bundled worker with the same local geometry and colours. D3 splits non-polar date-line crossings for MapLibre. The flat map remains available if WebGL or the globe module fails. MapLibre's optional chunk exceeds Vite's 500 kB warning threshold. It stays out of the initial download.

### Expanded profiles

The sidebar opens Country.tsx. The explorer stays mounted and hidden to keep zoom, globe and indicator state. The same directory and search select the primary area. The URL adds profile=1, observation (profile year) and optional vs (second economy key). Reload opens the overview. Direction changes inside a profile, selected tab, inspected rows and trend controls are local. Mapping a partner explicitly sets the map year, direction and partner and clears the difference view.

History.tsx loads the selected annual WDI window or the three HHI years. Trade.tsx requests the three flow matrices for partners or the three chapter files for products. The series loader shares checked responses with the map and limits each series to four concurrent reads. It drops superseded results, preserves the year order and offers a retry on failure. History paths restart at the next observed year after a gap. A keyboard slider and the annual table expose values without depending on colour or hover.

profile.ts computes concentration ratios, effective counts, reciprocal exposures and chapter shares. CSV creation runs locally. Overview and history exports keep blank numeric cells for missing observations. Partner and product exports list all recorded rows in the chosen direction across all three years, independent of the display limit. A missing row carries no zero claim.

The additional chapter files occupy 1,069,967 bytes before compression. The complete data directory is 5,559,129 bytes including the manifest. The sidebar alone requests no chapter files. The raw ZIP and six-digit flow Parquet stay out of Git and the production build.

### Candidate collection

.github/workflows/collect.yml defines manual and monthly candidate checks. It has read access only. It will run on a standard Linux runner for a public repository after an authorised push to the default branch and Actions enablement. [GitHub billing](https://docs.github.com/en/billing/concepts/product-billing/github-actions) covers this runner type. The job verifies the candidate against its input archives, logs differences and discards its workspace. There is no artifact storage, commit, deployment or paid fallback. Persistent automated release promotion belongs to Phase 7.
