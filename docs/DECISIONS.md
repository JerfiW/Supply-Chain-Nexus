# Phase 1 decisions
Use the explicit 3.13 launcher to avoid modifying Windows defaults. Pin local development dependencies. Defer analytical packages until ingestion requires them.

Use Equal Earth SVG with local world-atlas boundaries for a lightweight preview. Reassess MapLibre in Phase 3 for panning and detailed layers. Keep names separate from future verified economy identifiers. Preserve the substantive founding brief without personal biography or local account paths.

## Phase 2 decisions

Use the World Bank API's per-indicator CSV archives to keep provider metadata with the data and avoid paginated joins. Use the country API separately and exclude aggregates. Preserve original series beside calculated merchandise fields.

Start with BACI HS22 so the product vocabulary is consistent for recent bilateral analysis. HS92 includes 1995–2024 but uses a different revision and a much larger archive. Retain it as a separate future track. Bind downloads to a reviewed release and hash. Use DuckDB for disk-backed CSV aggregation and Parquet, pycountry for ISO checks and the standard library for smaller WDI tables.

Track a compact browser snapshot to make a clean clone work without provider access. Hold candidates outside the served directory. The 5% relative coverage gate flags potential data loss for review. It is an operational threshold, not a statistical test. Keep the first schedule read-only pending authorisation and Phase 7 validation.

## Audit decisions

Use zero-padded ISO numeric map identifiers, with one reviewed exception for the ID-less Kosovo feature in world-atlas 2.0.2. Treat Channel Islands as its own source group and retain BACI 490 in denominators without assigning it a polygon. Permit directory-only selection when shapes are absent. See [coverage](ECONOMY_COVERAGE.md).

Check fresh candidates independently after collection and leave activation and public distribution unverified pending the specific checks in [the audit](AUDIT.md). The latest BACI year carries a provisional flag.


## Phase 3 decisions

Keep the existing Equal Earth view as the default, including its geography-only mode. Offer a locally rendered globe for rotation and closer inspection. Both projections use the same audited 1:110m boundaries. No tokens, external tiles, hosted geocoding or paid services are needed.

Use 2024 to start the explorer because both providers cover it. Identify provisional BACI data. Do not borrow a neighbouring year for missing observations. Changing from a WDI-only year to a BACI indicator selects the visible 2024 default and clears an incompatible comparison. Partner filters apply to recorded merchandise only. Keep fixed bins to avoid changing the interpretation of colours year to year.

Product filtering belongs to Phase 5. The snapshot carries a dictionary, while the browser has no product-level flows. A local sizing experiment grouped the existing HS22 Parquet rows starting with 8542 by numeric exporter and importer, summed USD, sorted the pairs and encoded compact JSON triples. For 2022, 2023 and 2024 respectively the results were 133,298, 139,173 and 132,057 bytes, around 48–51 kB each compressed with gzip. These are estimates for one heading, without crosswalks or provenance. Selective, validated product-year partitions look feasible at zero cost. No new product data was published or bundled. Validate code lists, overlapping definitions and total storage before scaling.
