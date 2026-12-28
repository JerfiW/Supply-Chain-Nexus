# Architecture

## Release boundary

Pages builds only the reviewed Git snapshot. The scheduled job validates isolated API and BACI candidates. Public WDI observations, economy names and credits come from DataBank bulk CSV via pipeline/public_wdi.py. Exact replay checks equality. Phase 7 also accepts revised observations against the same reviewed schema and stages an isolated replacement. A bundled frontend/src/snapshot.json pins the manifest and the product, TiVA and industry indexes. The client verifies SHA-256 with Web Crypto when available. The source dates in the freshness panel describe collection of the included release. No live requests to GitHub or data providers are required. The browser uses static relative URLs, with no provider credentials or runtime data calls to providers. See [deployment and refresh](DEPLOYMENT.md).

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

A bare repository URL opens the global map without a selection. Default parameters are omitted in that state. Historical URLs preserve explicit area names, comparison settings, products and scenario cases. Earlier profile and research links that omit the economy still open the original Germany example. The brand is a normal link to Vite's project base. It clears query state and the browser Back action can restore the previous deep link. Global explorer returns within the app, retaining the selection. The unselected home defers bilateral and concentration requests until needed.

frontend/src/geography.ts converts bundled topology into projected SVG paths. main.tsx manages the explorer and research view. style.css defines responsive colours and layout. The selector loads the local economy reference list, checks numeric IDs and keeps a reviewed Kosovo-to-XKX exception for world-atlas 2.0.2. Unmapped references stay selectable except S19. Missing reference files fall back to geography-only mode. No map tile or statistics service is contacted at runtime.

### Explorer

- data.ts fetches the manifest relative to Vite's BASE_URL and reads only the required year partitions. It checks SHA-256 against the manifest where Web Crypto is available (including localhost and HTTPS). This detects a mixed or damaged snapshot, not deliberate replacement of the manifest. Failed requests are evicted for retry. A bounded 16-entry in-memory cache shares pending downloads. Result keys prevent a slow response for an earlier year from populating the current view.
- [Annual file readers](../frontend/src/validation.ts) validate the manifest and economy crosswalk, then apply the same checks at cache fill for single periods and history. Rejected files never become usable results. A failed request can only evict its own cache entry. A failed comparison year suppresses the change, while a failed secondary layer leaves valid map values visible.
- The explorer, country profiles, historical charts, annual trade partners, bloc totals and briefing exports share this boundary. HS6 partitions, OECD files and scenario calculations keep their own readers. The [release test](../frontend/src/validation.test.js) joins the packaged annual tables offline, so checking concentration does not require downloading the bilateral matrix on every map visit. A new classification, schema, rounding convention or residual area requires review alongside the reader and its tests.
- economics.ts indexes columns by manifest field name. It builds incoming and outgoing books in one pass over each requested flow matrix. The map and panel share calculation, missingness and formatting functions. Comparison loads only the baseline layer required by the indicator. The selected profile can also request current-year WDI, HHI and flow files for context. The global explorer alone requests no six-digit records.
- main.tsx stores analytical controls in the URL. Zoom, projection and panel scroll position are local display preferences. Search.tsx accepts names and codes, with a separate native selector. Panel.tsx exposes exact bilateral values and denominators, annual context and the full list of recorded partners.
- World.tsx renders precomputed Equal Earth paths and graticules. Zoom and pan change the SVG viewport. Hover movement reuses the map component. Globe.tsx lazily loads MapLibre GL JS and its bundled worker with the same local geometry and colours. D3 splits non-polar date-line crossings for MapLibre. The flat map remains available if WebGL or the globe module fails. MapLibre's optional chunk exceeds Vite's 500 kB warning threshold. It stays out of the initial download.

### Expanded profiles

The sidebar opens Country.tsx. The explorer stays mounted and hidden to keep zoom, globe and indicator state. The same directory and search select the primary area. The URL adds profile=1, observation (profile year) and optional vs (second economy key). Reload opens the overview. Direction changes inside a profile, selected tab, inspected rows and trend controls are local. Mapping a partner explicitly sets the map year, direction and partner and clears the difference view.

History.tsx loads the selected annual WDI window or the three HHI years. Trade.tsx requests the three flow matrices for partners or the three chapter files for products. The series loader shares checked responses with the map and limits each series to four concurrent reads. It drops superseded results, preserves the year order and offers a retry on failure. History paths restart at the next observed year after a gap. A keyboard slider and the annual table expose values without depending on colour or hover.

profile.ts computes concentration ratios, effective counts, reciprocal exposures and chapter shares. CSV creation runs locally. Overview and history exports keep blank numeric cells for missing observations. Partner and product exports list all recorded rows in the chosen direction across all three years, independent of the display limit. A missing row carries no zero claim.

The additional chapter files occupy 1,069,967 bytes before compression. The original Phase 4 data layer is 5,559,129 bytes including the manifest. The sidebar alone requests no chapter files. The raw ZIP and six-digit flow Parquet stay out of Git and the production build.

### Candidate collection

The read-only collect.yml checks WDI API and BACI candidates. The separate refresh.yml workflow checks the public bulk source, BACI catalogue and OECD independently. Python builds in a temporary directory then renames it only after validation. The workflow separately reconciles the staged files against provider inputs. Changes to WDI and TiVA use source-specific fingerprints and a one-day reviewed patch. Only changed files, the release stamp and a receipt travel in that patch. Full source processing remains necessary to identify historical revisions. The browser keeps its existing partitions and lazy loading. See [review and deployment flow](UPDATES.md).

## Phase 5 data delivery

Two independently checked subdirectories extend the 78-file base release. The application pins the manifest and both index SHA-256 digests in [snapshot.json](../frontend/src/snapshot.json). Each index identifies its files by digest. Verification uses Web Crypto where available, including HTTPS and localhost. Use the repository base path for every request. Damaged responses are retried only on request. No provider API, new runtime dependency or paid service is required.

### Products

[pipeline.products](../pipeline/products.py) sorts the three annual Parquet partitions by HS22 code, year, exporter and importer, using DuckDB with three threads and a 2 GB memory setting. Packing took 56.1 seconds locally after the original pipeline. It checks counts and dollars against each annual total and writes a new candidate directory. The read-only collection job now packs and independently reconciles these files after checking the original inputs. No hosted run has been verified.

- products/index.json holds schema 1, the archive and dictionary digests, years, area keys, row counts by code and year, and file digests. The area byte is the zero-based position in this index, never an ISO code.
- Each four-digit heading has one binary file containing **all three years**. For each record store an exporter byte, an importer byte and six little-endian bytes of whole current USD. Store the first byte of every row together, then the second and so on across eight blocks. Compress once with gzip level 5 and mtime 0. Serve as ordinary .bin bytes without declaring the inner gzip as HTTP content encoding.
- [Strategy](../frontend/src/Strategy.tsx) loads the dictionary and index on entry. [products.ts](../frontend/src/products.ts) requests up to four distinct headings concurrently, decompresses with the browser’s DecompressionStream and locates selected rows by lexicographically sorted six-character code and chronological count offsets. It accumulates each unique code once per seller and buyer. Market totals, ranks, ratios and maps are computed locally. The world ranking additionally uses the selected year’s all-merchandise matrix for RCA.
- The current selection’s decoded markets serve changes of year, reporter, direction and partner. Changing products can fetch fresh headings. Group selections may require several downloads. A modern browser with gzip stream support is required for product analysis. Neither physical quantities nor raw CSV and Parquet are included.
- Supply-chain URLs store view=supply, hs, optional union, sy, side, peer and tab alongside the explorer state. Map shading, link limits and supplier filters are local display settings. The flat map and globe reuse World.tsx. Distinct SVG identifiers keep the original map and the product overlay independent.

### Value added

[pipeline.tiva](../pipeline/tiva.py) collects or replays six OECD resources into a fresh candidate, validating identity, dimensions, units, grid completeness, components and domestic origins before promotion. The quarterly workflow first checks the latest principal dataflow and then calls this builder. TiVA stays independent of monthly BACI validation. tiva/index.json holds source URLs and hashes, edition, retrieval date, the area and industry dictionaries, year span, measure order and per-economy hashes. Each economy file has annual rows by activity ordered from 1995, and a separate 2024 origin dictionary per activity. [ValueAdded](../frontend/src/ValueAdded.tsx) loads the index and one economy. Industry and year switches are local. A link with view=tiva restores the economy, with total activity and 2024 as defaults.

### Local size and latency

| Layer | Files | Bytes on disk |
|---|---:|---:|
| Existing explorer and profile data | 78 | 5,559,129 |
| Product index and 1,228 headings | 1,229 | 99,793,804 |
| TiVA index and 83 economies | 84 | 1,916,335 |
| All data | 1,391 | 107,269,268 |
| Entire production build | 1,399 | 109,315,018 |

The new data adds 101,710,139 bytes. The product index is 231,717 bytes. The largest heading is 6204 at 879,703 bytes. TiVA country files are at most 25,681 bytes. In one local Edge production preview after opening the explorer, the first battery map appeared in 561 ms. Encoded bodies were 111,892 bytes for the dictionary, 102,870 for the product index and 262,795 for 8507.bin. The subsequent German TiVA request used 5,474 bytes for its index and 11,878 for DEU. Browser tests verify a single heading download across year and direction changes. These figures are local observations. Remote latency, caching, concurrency and slower devices can differ.

This build fits the current [GitHub Pages site-size limit](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits). Monitor repository history as compressed releases change, as well as bandwidth and build duration. Hosting, billing eligibility and deployment have not been tested.

## Phase 6 · Scenario laboratory

The lab adds no dataset, network service or dependency. The top-level application retains the current and pinned scenario when opening another view. The Scenarios tab returns to that work. Simulate this trade in Supply chains explicitly starts an editable case using that view’s product, partner, direction, reporter and year. Map and ranking inspection is independent of the case. Opening a profile or supplier research view carries over the inspected economy and year. A multi-partner case links to the first distinct relevant partner in the single-partner explorer.

- [Laboratory.tsx](../frontend/src/Laboratory.tsx) shares the product picker with Strategy. It checks the pinned product index, dictionary digest, year availability, codes and economy membership before simulation. The same all-year heading reader can now optionally retain the per-code matrices during one decode. The Phase 5 explorer keeps its aggregate-only path.
- [useScenario.ts](../frontend/src/useScenario.ts) shares pending and decoded data for up to two recent unique sets of codes. Changing assumptions, year or partners reuses the same decoded product data. A key and effect cleanup isolate late responses. Failed promises leave the cache. Failed cases cannot produce stale comparisons or downloads. Retry requests a verified baseline again.
- [scenarios.ts](../frontend/src/scenarios.ts) uses the existing graph of incoming and outgoing amounts. It computes reported amounts and hypothetical results separately, checks that individual codes reconcile to the aggregate numerator and denominator, and constructs CSV rows. [ScenarioResults.tsx](../frontend/src/ScenarioResults.tsx) renders the comparison, numerical tables, linked map and rankings. The map uses the existing Equal Earth and MapLibre views. No route or transmission network is inferred.
- The query string uses view=lab, case and optional pin. Each tilde-separated v1 value contains mode, year, product, optional group, comma-separated partner and reporter keys, all-reporters flag, bilateral direction, severity, recovery and months. Canonical parsing rejects malformed or out-of-range fields. The links contain no account or uploaded data. They reproduce calculations against the same release. The projection, inspected row, ranking limit and other display choices are temporary. Preserve the source release and CSV for long-term comparisons. Copying a localhost link does not make the site public.
- Large groups can fetch several headings. The two active cases may require separate sets. The exporter builds a local CSV in memory and excludes no selected links except self-links. Very large custom lists cost more memory and produce longer URLs. Only the first 25 link rows render initially, with an option to reveal more.

### Phase 6 local measurements

The final TypeScript and Vite build is 109,347,409 bytes, up 32,391 bytes from Phase 5. The 1,391 data files (107,269,268 bytes) matched the Phase 5 Git objects byte for byte. In a local Edge preview under /Supply-Chain-Nexus/ the first 850760 result appeared 419 ms after opening Scenarios from the explorer. The dictionary, product index and 8507.bin had 477,557 encoded body bytes combined. Changing assumptions and year did not request another heading. A follow-up switch to batteries and then a union with clean energy took 338 ms across both changes on this machine. Changing the code set can request the same heading again. The union involved four distinct headings. These timings do not measure remote performance.

## Reading guides and industry links

Five contextual guides use native modal dialogs with a visible close control and keyboard focus return. They introduce the existing measures and leave the analytical state untouched.

The Industry links tab in Trade in Value Added mounts a separate view. It fetches the hash-pinned industry/index.json and one exporter JSON via useFile. Keys run from exporting activity to foreign origin economy to origin activity. Changing the source or either activity reads the same file. Changing exporter loads a new partition. Shared TiVA names are verified during generation. Industry data is excluded from scenario calculations, BACI partitions and the automatic TiVA candidate process. No browser requests go to OECD. The total is 3,102,971 bytes for 84 files. The largest exporter file is 39,326 bytes.

## Foreign exposure

The TiVA page shares the economy, industry pair and origin with Industry links. URL parameters lens=exposure, exportIndustry, origin, originIndustry, rankBy and origins restore the view. The year is fixed at 2024 regardless of the map or historical selection. When entering from the historical tab, a supported industry carries over. Otherwise the controls show the previous detailed industry or the initial C29 example.

[Exposure calculations](../frontend/src/exposure.ts) combine the two separately verified TiVA extracts by exact exporter, activity and period. The browser loads the two small indexes and the current exporter's two files on demand. It validates the paired release digests and uses the existing file cache and retry controls. A changed index disables the combined calculation until reviewed. Tests use original signed cells. [The view](../frontend/src/ExposureView.tsx) and CSV use the same calculation. Rows keyed by origin and source activity occur once in the download even if both tables show them. The all-activity and industry rows remain distinct and overlapping. No BACI or scenario calculations consume this output.

## Economic blocs

The lazy BlocView uses the existing directory, World map and globe, annual graph, checked product loader and CSV encoder. The annual seller and buyer keys establish eligibility independent of product observations. All merchandise uses flows-YYYY.json directly. Product mode loads the checked dictionary, index and chosen four-digit partitions, pools a set of codes and selects the same year for both groups. Results are keyed to the selection and retry number. Invalid or missing files block calculations. No new economic files, storage service or workflow permissions are needed.

[blocs.ts](../frontend/src/blocs.ts) pools both directions separately and collects internal sales only from exporters. [Methods](METHODOLOGY.md#economic-blocs) describe the denominators. The query uses view=blocs, bloc and optional against (fixed keys or custom: followed by comma-separated economy codes), sy, side, optional hs and union and focus=b for the second map. The area field selects a map feature independently of membership. Returning within the app preserves both rosters. The URL carries public selections only. Preserve the CSV to retain a result across future data releases.

## Country reports and usage

Briefing.tsx is lazy loaded from the profile. briefModel.ts produces a single ordered set of rows for the preview, browser print and CSV. The brief query encodes section flags, peer, HS selection, optional second group, activity and scenario opt-in. The case parameter is included only for an opted-in scenario. Index hashes and selected year guard the product, TiVA and scenario inputs. Failed inputs block exports until resolved. Native browser printing adds no dependency.

usage.tsx counts changes to allowlisted React view labels and recovery table openings after opt-in. No history interception or third-party script. See [privacy](PRIVACY.md).
