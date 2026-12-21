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

## Phase 4 decisions

Use annual two-digit country aggregates for the first product charts. They add about 1.07 MB uncompressed to the static release, with no extra provider calls, service, storage account or runtime package. Keep the underlying 33,900,195 product records offline. Preserve Phase 5 for reviewed strategic lists, product-by-partner partitions, product maps, concentration of suppliers within products and alternative sourcing.

The profile compares two economies at a common year. It reuses the map directory, including non-polygon territories. Display names and source keys identify the selected area. No flag set has been added for territories, grouped or disputed areas. Keep the profile year independent so historical research does not change an existing map comparison. A user can explicitly map a profiled partner.

Measure national exposure within WDI and bilateral exposure within BACI. Avoid a cross-source bilateral export-to-GDP calculation until the respective reporting units have been reconciled. CSV files are created on the user’s machine for local research. The World Bank downstream review and hosted workflow verification remain open.

## Phase 5 decisions

Retain the Phase 4 chapter view. A separate compressed layer fits all recorded six-digit USD observations within the static budget. Partition by heading to share both directions and all three years in one request. Keep raw quantities offline. Use explicit, versioned code lists and a set union to avoid double-counting. Report concentration by one measure at a time. Order possible suppliers by global recorded exports without speculative weights.

Keep OECD TiVA independent from BACI, with manual candidate review, ten activity selections and named origins for 2024 only. Retain published levels even when components differ. Hide a share with a zero published denominator. Do not infer shock propagation, substitution capacity or political leverage. Release review includes OECD metadata status, World Bank downstream terms and a hosted test of the read-only workflow.

## Phase 6 decisions

Use direct accounting on one historical BACI product selection at a time. Scale both annual amounts for the same duration. Make recovery an editable percentage of the gross disruption. Treat bilateral directions as separate import exposures to avoid counting sales and purchases of the same flow twice. Show case-specific totals and a clearly labelled worldwide comparison. Give missing links, unavailable denominators and simulated zeroes different states.

Keep assumptions in the URL. Compute both cases locally and present them side by side without calculating a causal difference across incomparable periods. Preserve the supplier explorer for separate research. Defer monthly dynamics, automatic diversion, price and inventory models, elasticities, input-output propagation and macroeconomic forecasts. The next step is a separate founder review. No GitHub write or deployment was authorised.

## Publication · 20 December 2026

The founder subsequently authorised publication. Keep the original phase branches offline. Preserve milestone history on public main through reviewed copies using DataBank bulk WDI and GitHub no-reply attribution. All three economic sources are included under [their respective conditions](../DATA_LICENSES.md). Use manual deployment and separate read-only candidate checks. See [verified results](STATUS.md) and [operations](DEPLOYMENT.md).

## Phase 7 local decisions

Keep the scheduled checker read-only. Separate bulk WDI from API research, query OECD sequentially and quarantine new HS22 editions. Prefer narrowly scoped, reviewed patches over granting a collector write access. A reviewed data commit carries a receipt to trigger Pages. No approvals or hosted execution are implied by the local implementation. See [operating guide](UPDATES.md).

## Phase 9.9 · Fixed rosters and recorded merchandise

Use fixed cohorts and explicit member lists for comparable historical calculations. Keep the same roster identifier tied to the same membership. Use the published annual bilateral graph as the coverage reference for any product cut. Pool by external partner first and count the internal ledger from the export side only. Keep other datasets, hypothetical shocks and later ICIO work outside the calculation. See [methods](METHODOLOGY.md#economic-blocs).
