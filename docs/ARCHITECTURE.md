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
| hs22.json | Six-character product key to CEPII description |

The 236-key union includes economies, territories and source-specific areas. Membership is source-dependent. For ISO matches, join map IDs by zero-padded numeric string. CHI (Channel Islands), XKX (Kosovo) and S19 (Other Asia, nes) lack an ISO match in this table. Do not invent mappings for disputed polygons or relabel S19. Mayotte (MYT) is listed in the codebook but absent from all three BACI partitions. BACI numbers can differ from ISO, and customs areas may differ even when keys align. Never use names to join observations.

## Client and scheduling

frontend/src/geography.ts converts bundled topology into projected SVG paths. main.tsx manages the explorer and research view. style.css defines responsive colours and layout. The selector loads the local economy reference list, checks numeric IDs and keeps a reviewed Kosovo-to-XKX exception for world-atlas 2.0.2. Unmapped references stay selectable except S19. Missing reference files fall back to geography-only mode. Phase 3 will connect observations to the map.

.github/workflows/collect.yml defines manual and monthly candidate checks. It has read access only. It will run on a standard Linux runner for a public repository after an authorised push to the default branch and Actions enablement. [GitHub billing](https://docs.github.com/en/billing/concepts/product-billing/github-actions) covers this runner type. The job verifies the candidate against its input archives, logs differences and discards its workspace. There is no artifact storage, commit, deployment or paid fallback. Persistent automated release promotion belongs to Phase 7.
