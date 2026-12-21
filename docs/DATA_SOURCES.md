# Economic source register

Nexus retrieved BACI on 19 December 2026 and the public WDI bulk and TiVA inputs on 20 December 2026. Observation years, release dates and retrieval dates have different meanings. [The manifest](../frontend/public/data/manifest.json) records URLs, input and output SHA-256 digests, upstream credits, units in labels and coverage by year. See [data rights](../DATA_LICENSES.md) and [methods](METHODOLOGY.md).

## World Development Indicators

For the public release use [WDI](https://datacatalog.worldbank.org/search/dataset/0037712/world-development-indicators) via the [bulk ZIP](https://databank.worldbank.org/data/download/WDI_CSV.zip). WDICountry supplies codes and table names for entries with a region. WDISeries supplies provider and licence fields. WDICSV supplies annual observations. The separate candidate checker uses the country and indicator APIs. Across 128,898 source cells the missing positions matched exactly and all numbers agreed within 1e-10 relative or 1e-8 absolute tolerance. The bulk release retains extra precision. Source update 16 December 2026. The annual grid spans 1960–2025 with 100,120 nonmissing source observations across 217 economies and territories. Individual series and countries have gaps. Recheck monthly because earlier observations can change.

| Nexus field | Series and definition | Unit |
|---|---|---|
| gdpUsd | [GDP](https://data.worldbank.org/indicator/NY.GDP.MKTP.CD) | current USD |
| population | [Total population](https://data.worldbank.org/indicator/SP.POP.TOTL) | persons |
| gdpPerCapitaUsd | [GDP per person](https://data.worldbank.org/indicator/NY.GDP.PCAP.CD) | current USD per person |
| growthPct | [Real GDP growth](https://data.worldbank.org/indicator/NY.GDP.MKTP.KD.ZG) | annual % |
| exportsPct | [Goods and services exports](https://data.worldbank.org/indicator/NE.EXP.GNFS.ZS) | % of GDP |
| importsPct | [Goods and services imports](https://data.worldbank.org/indicator/NE.IMP.GNFS.ZS) | % of GDP |
| tradePct | [Goods and services trade](https://data.worldbank.org/indicator/NE.TRD.GNFS.ZS) | % of GDP |
| goodsExportsUsd | [WTO merchandise exports](https://data.worldbank.org/indicator/TX.VAL.MRCH.CD.WT) | current USD |
| goodsImportsUsd | [WTO merchandise imports](https://data.worldbank.org/indicator/TM.VAL.MRCH.CD.WT) | current USD |

WDI is appropriate for national context and longer histories. It cannot identify bilateral suppliers from these series. In 2025, 162 economies report the broad trade ratio and 194 have the inputs for merchandise openness. Compare a common sample across years.

## CEPII BACI

[CEPII catalogue](https://www.cepii.fr/CEPII/en/bdd_modele/bdd_modele_item.asp?id=37) · [January release notes](https://www.cepii.fr/DATA_DOWNLOAD/baci/doc/release_notes_202601.pdf) · [HS22 archive](https://www.cepii.fr/DATA_DOWNLOAD/baci/data/BACI_HS22_V202601.zip)

Latest version listed at retrieval was V202601. The archive readme dates the release to 22 January 2026. CEPII lists the update on 30 January. Check the annual release during monthly collection. The HS22 edition covers 2022–2024 with 5,609 product dictionary entries. The separate HS92 edition covers 1995–2024 and is a future historical extension. Never append overlapping editions as additional observations.

| Year | Directed product rows | Exporter–importer pairs | Total current USD |
|---|---:|---:|---:|
| 2022 | 11,007,862 | 27,594 | 24,238,481,089,816 |
| 2023 | 11,641,922 | 30,121 | 22,954,965,564,348 |
| 2024 | 11,250,411 | 28,909 | 22,944,492,970,774 |

BACI reconciles mirror reports from UN Comtrade. Reporter coverage and revisions can affect recent results. The [BACI FAQ](https://www.cepii.fr/DATA_DOWNLOAD/baci/doc/baci_webpage.html) cautions that 2024 is provisional and documents that the archive records positive flows only. It describes 490 as a possible proxy for Taiwan. Nexus keeps that area as S19 without assigning it to Taiwan, because its scope can include other trade. The panels describe recorded trade, including residual categories. See [all 236 keys](ECONOMY_COVERAGE.md). They cannot independently establish physical transport routes, value added or substitutability.

### Country product composition

The same [HS22 V202601 archive](https://www.cepii.fr/DATA_DOWNLOAD/baci/data/BACI_HS22_V202601.zip) supplies the three annual transaction files and product_codes_HS22_V202601.csv. The [local dictionary](../frontend/public/data/hs22.json) preserves all 5,609 six-digit codes. The browser groups by the first two digits in 2022, 2023 and 2024. There are 97 distinct prefixes, 01 through 76, 78 through 97 and 99. The last includes 999999 for unspecified commodities. [Short labels](../frontend/src/chapters.ts) are Nexus summaries for navigation. Codes determine the groups.

Both directions cover the 226 observed BACI areas per year, including S19 in aggregation. This leaves 225 areas available as profile subjects with flows. Mayotte is absent. The same [coverage matrix](ECONOMY_COVERAGE.md) applies. [Methods](METHODOLOGY.md) explain why omitted positive-only records cannot be assumed to represent zero. The chapter view aggregates all partners. Use Supply chains to inspect six-digit products by partner for those three years.

## Geography and later sources

[world-atlas 2.0.2](https://github.com/topojson/world-atlas) supplies Natural Earth 1:110m polygons. Review this static snapshot on upgrade. Generalisation omits small areas. Names are display labels only. Boundaries imply no position on disputed status.

UN Comtrade, IMF and Eurostat remain candidates for more recent monitoring. Check each dataset's terms, rate limits, credentials and coverage before integration. Do not merge unadjusted monthly reports with reconciled BACI flows.

## Six-digit BACI trade

Rechecked the [CEPII catalogue](https://www.cepii.fr/CEPII/en/bdd_modele/bdd_modele_item.asp?id=37) and [FAQ](https://www.cepii.fr/DATA_DOWNLOAD/baci/doc/baci_webpage.html) on 20 December 2026. The pinned HS22 V202601 archive still covers 2022–2024. The latest year's figures can be revised. Nexus marks 2024 provisional. The new product partitions preserve all 33,900,195 positive seller–buyer–product–year USD observations. Each year has the same 5,606 observed codes. The [classification](STRATEGIC_PRODUCTS.md) documents the missing codes, overlaps and selected research groups. Quantities stay in local research files. The product layer uses the same economy keys and residual handling as annual BACI.

## OECD TiVA 2026

OECD (2026), Trade in Value Added (TiVA) 2026 edition, Principal Indicators (levels and shares) and Origin of value added in gross exports, OECD Data Explorer, [edition page](https://www.oecd.org/en/topics/sub-issues/trade-in-value-added.html), accessed 20 December 2026. See the [official indicators guide](https://webfs-sti.oecd.org/files/STI-PIE/TIVA/2026/TiVA_2026_Indicators_Guide.pdf), [exact query URLs, hashes, economies and labels](../frontend/public/data/tiva/index.json) and [rights and dataflow review](../DATA_LICENSES.md#oecd).

The edition covers 1995–2024 and 83 individual economies, with 50 activities plus aggregates and 13 residual regions. The local selection keeps all 83 individual economies and ten overlapping ISIC Rev. 4 selections. These are all activities (`_T`), agriculture, forestry and fishing (A), mining and quarrying (B), manufacturing (C), chemicals (C20), pharmaceuticals (C21), basic metals (C24), computers, electronics and optics (C26), electrical equipment (C27) and motor vehicles, trailers and semi-trailers (C29). Chinese Taipei (TWN) uses numeric geography 158 in this layer only. It is independent of BACI S19. Economies outside the OECD selection have no estimate here.

OECD.STI.PIE SDMX dataflows, version 1.2, annual frequency A. MAINLV and MAINSH use MEASURE, REF_AREA, ACTIVITY, COUNTERPART_AREA (W, world), UNIT_MEASURE and FREQ in key order. Time is filtered separately. USD with multiplier 6 means millions of current US dollars.

| Dataflow | Measure | Interpretation and unit |
|---|---|---|
| DSD_TIVA_MAINLV@DF_MAINLV | EXGR | Gross exports of the selected activity, USD millions |
| Same | EXGR_DVA | Domestic value added in those exports, USD millions |
| Same | EXGR_FVA | Foreign value added in those exports, USD millions |
| Same | FFD_DVA | Domestic value added produced by the activity reaching foreign final demand, USD millions |
| DSD_TIVA_MAINSH@DF_MAINSH | EXGR_FVA | Published foreign value added as a percentage of gross exports, PT_EXGR, multiplier 0 |
| DSD_TIVA_EXGRVA@DF_EXGRVA | EXGRVA | Origin of value added in gross exports, USD millions, 2024 selection only |

EXGRVA uses MEASURE, VALUE_ADDED_SOURCE_AREA, VALUE_ADDED_SOURCE_ACTIVITY (all activities), EXPORTING_AREA, EXPORTING_ACTIVITY, UNIT_MEASURE and FREQ. See guide §7.1 on the underlying origin decomposition. The 83 origins include domestic content and exclude regional residuals. The five annual series give 124,500 values and the origins add 68,890. See [interpretation and validation](METHODOLOGY.md#oecd-value-added-estimates).

Access was tested through the [OECD SDMX service](https://sdmx.oecd.org/sti-public/rest/) with a descriptive user agent and no credentials. Some generic endpoint probes returned 403 or 500. The six targeted requests succeeded. The collector requests metadata and labelled CSV sequentially, with explicit selections and periods. It does not issue a query per visitor. Respect the [OECD API instructions](https://www.oecd.org/en/data/insights/data-explainers/2024/09/api.html), [60-download hourly limit and network restrictions](https://www.oecd.org/en/data/insights/data-explainers/2024/11/Api-best-practices-and-recommendations.html) and [restricted parameters](https://www.oecd.org/en/data/insights/data-explainers/2026/03/Restricted-API-parameter.html). No rate-limit stress test was attempted.

## Scenario baselines

The simulator reuses the verified HS22 V202601 product layer above, without additional provider downloads. Its historical amounts follow the recorded seller and buyer. The [scenario methodology](METHODOLOGY.md#scenario-laboratory--direct-accounting-model-1) explains the period conversion, partner union and references. User rates, period allocations, recovery and shortfalls are Nexus calculations. No monthly, live, physical quantity, national accounts or OECD estimates enter these results. Source attribution follows [the CEPII notes](../DATA_LICENSES.md#cepii).

## Phase 7 source checks

The [reviewed site](https://jerfiw.github.io/Supply-Chain-Nexus/) identifies source editions and dates under Methodology. Its map opens without a reporting economy. Choose one before reading bilateral denominators. The initial Scenario Laboratory example uses Germany and China when there is no selected reporter.

See [source audit, schedules and approvals](UPDATES.md). The [World Bank source record](https://api.worldbank.org/v2/sources/2?format=json) is a date and identity check before and after downloading DataBank. The public WDI layer retains only the independently derived bulk values and the reviewed source date. The [BACI catalogue](https://www.cepii.fr/CEPII/en/bdd_modele/bdd_modele_item.asp?id=37) supplies the versioned HS22 link. Annual ZIP members determine actual years. The [OECD latest MAINLV metadata](https://sdmx.oecd.org/sti-public/rest/dataflow/OECD.STI.PIE/DSD_TIVA_MAINLV@DF_MAINLV/latest?references=none) supplements the existing versioned checks. Identifier changes and new series outside these selections require manual review.

## Contemporary trade options · assessment only

| Option | Value, frequency and delay | Access, volume and conditions |
|---|---|---|
| [IMF IMTS](https://data.imf.org/datasets/IMF.STA%3AIMTS) | Monthly partner totals for a broader current picture. Reporting lags differ and data may be estimated. No six-digit decomposition. | [SDMX](https://data.imf.org/en/Resource-Pages/IMF-API) 2.1 and 3.0. Confirm current endpoint authentication, numeric quotas, revisions and flags before scheduling. [IMF data terms](https://www.imf.org/en/About/copyright-and-terms) require accuracy, source links, disclosure of transformation and downstream conditions. Check third parties. |
| [Eurostat Comext](https://ec.europa.eu/eurostat/web/international-trade-in-goods/database) | Monthly EU trade by reporter, partner and product. The [manual](https://ec.europa.eu/eurostat/documents/3859598/23178546/KS-01-26-012-EN-N.pdf) describes updates around 46 days after month end with exceptions. Regional coverage and classification revisions limit comparison. | [Public API and monthly files](https://ec.europa.eu/eurostat/web/user-guides/data-browser/api-data-access/api-getting-started/comext-database). No paid key identified for public filtered access. Full large datasets require filtering. Numeric request throughput unverified. [Reuse conditions](https://ec.europa.eu/eurostat/help/copyright-notice) require credit and checking exceptions, particularly for non-EU material. |
| [UN Comtrade](https://comtrade.un.org/en/data-availability) | Annual and monthly reported flows, detailed goods globally. Arrival varies by reporter. Missing reporters and mirror discrepancies can distort rankings. | [Free registration](https://comtradeplus.un.org/) advertises 100,000 records per call and 500 calls daily with a key. [Internal-use policy](https://uncomtrade.org/docs/policy-on-comtrade-data-use/) and [limited dissemination exception](https://uncomtrade.org/docs/re-dissemination-of-data/) do not establish general redistribution permission for a public bulk explorer. |

None was added. An illustrative 200 reporters × 199 partners × 2 directions × 12 months gives 955,200 potential annual records even before products. This is a planning estimate, not an observed download. The strongest small pilot would be a filtered monthly Comext view with dated EU-reporter coverage, separate product mappings, explicit valuation and revision flags. Keep it separate from reconciled annual BACI totals and model baselines. Verify licences, call limits, units, coverage and actual size before integration.

## Industry links and ICIO · 2026 edition

[OECD (2026), Inter-Country Input-Output Tables](https://oe.cd/icio) · [release page](https://www.oecd.org/en/data/datasets/inter-country-input-output-tables.html) · [October annex](https://webfs-sti.oecd.org/files/STI-PIE/ICIO/2026/ICIO2026annex.pdf) · [regular workbook](https://webfs-sti.oecd.org/files/STI-PIE/ICIO/2026/ReadMe_ICIO_small.xlsx). Reviewed 21 December 2026. OECD publishes annual CSV tables in five-year packages from 1995 through 2024. Regular ICIO has 83 individual economies, 12 further regions and residual ROW. At 50 industries per area, its intermediate-use matrix Z has 4,800 supplying rows by 4,800 using columns. Entries are millions of current USD at basic prices. Six final demand categories per area, output, taxes less subsidies and value added sit outside Z. Keep unavailable entries missing. Extended ICIO separates production types in China and Mexico and underlies OECD’s value-chain indicators. Do not stack the two versions.

The workbook downloaded (SHA-256 2808e636bcf94390f379e4d55db954aaf900d6231dac76814d5e715614e8608f). The [2020–24 regular archive](https://webfs-sti.oecd.org/files/STI-PIE/ICIO/2026/2020-2024_SML.zip) returned HTTP 403. A historical package header also indicated a browser challenge. No workaround was attempted. Direct Z cells remain unavailable here. For future direct coverage use an authorised OECD download or request the tables from OECD as described on the release page. Recheck workbook, attribution, dimensions and source restrictions for each edition.

The deployed alternative is OECD (2026), [Trade in Value Added, 2026 edition](https://www.oecd.org/en/topics/sub-issues/trade-in-value-added.html), Origin of value added in gross exports, OECD Data Explorer, accessed 21 December 2026. OECD.STI.PIE DSD_TIVA_EXGRVA@DF_EXGRVA 1.2. Unlike the earlier all-activity origin selection, both source and exporting activity are specified. Annual 2024, USD multiplier 6. The [index](../frontend/public/data/industry/index.json) lists the three SDMX queries, checksums and exact economy identifiers. The [TiVA dictionary](../frontend/public/data/tiva/index.json) gives their names. All 83 individual economies can play either role. Each has 82 foreign counterparts. Both sides use ISIC Rev. 4 C20 chemicals, C21 pharmaceuticals, C24 basic metals, C26 computers/electronics/optics, C27 electrical equipment and C29 motor vehicles/trailers. This yields 245,016 foreign cells. Regional and domestic entries do not enter rankings.

### Reproduce industry links

After [setup](DEVELOPMENT.md), from the repository root with new output names run

```powershell
.venv\Scripts\python -m pipeline.industry data/processed/industry-check
.venv\Scripts\python -m pipeline.industry data/processed/industry-replay --raw data/processed/industry-check/raw --retrieved 2026-12-21
.venv\Scripts\python -m pytest tests/test_industry.py tests/test_release.py
```

Use the actual UTC retrieval date of the inputs for replay. The example date applies to this release. The first command issues three sequential requests of two exporting industries each. Stop on access errors. Keep raw CSVs locally. Compare the staged index digest, source hashes and partition bytes with the reviewed release. The tests above check the committed snapshot. To audit the public selection against the original three CSVs, set NEXUS_INDUSTRY_RAW to their directory and TIVA_RAW to the original principal/origin capture directory, then run `.venv\Scripts\python -m pytest tests/industry_audit.py`. Check candidate figures separately against the labelled CSVs before promotion. Historical byte reproduction requires the original captures when a provider revises a file.

## Phase 9.3 source verification · 21 December 2026

The [foreign exposure calculation](METHODOLOGY.md#foreign-exposure-in-exports--2024) reuses the published TiVA 2026 files unchanged. Matched the six 20 December SDMX files and three 21 December industry CSVs to their recorded SHA-256 digests. OECD's [2026 indicators guide](https://webfs-sti.oecd.org/files/STI-PIE/TIVA/2026/TiVA_2026_Indicators_Guide.pdf#page=38) §7.1 and the EXGRVA dataflow metadata describe the same four roles. MAINLV and MAINSH use the exporting economy and industry with world counterpart. Industry and all-activity origin levels use the same current USD million scale. Preserve the [OECD credits and downstream requirements](../DATA_LICENSES.md#oecd) in all exports.

Alternative access check. The [OECD ICIO catalogue](https://www.oecd.org/en/data/datasets/inter-country-input-output-tables.html) offers an earlier layout and RData on request via ICIO-TiVA.Contact@oecd.org. No contact or access workaround was attempted. The [OECD.STI.PIE catalogue](https://sdmx.oecd.org/sti-public/rest/dataflow/OECD.STI.PIE/all/latest) returned 15 latest flows, including EXGRVA and emissions indicators, without a full intermediate-use matrix. [Harmonised national tables](https://www.oecd.org/en/data/datasets/input-output-tables.html) do not give the required bilateral industry detail. No full ICIO table was obtained. The prior archive refusal remains unresolved.

## Bloc membership v1

Fixed research definitions verified 21 December 2026. Apply unchanged to 2022, 2023 and provisional 2024. These selections describe the named cohorts, without reconstructing accession dates, current membership or customs union borders. Editing any preset creates a custom set. Preserve v1 keys in [the roster definitions](../frontend/src/blocs.ts) when adding future versions.

| Preset and source | Included BACI crosswalk keys | Scope |
| --- | --- | --- |
| [EU 27](https://european-union.europa.eu/principles-countries-history/eu-countries_en) | AUT BEL BGR HRV CYP CZE DNK EST FIN FRA DEU GRC HUN IRL ITA LVA LTU LUX MLT NLD POL PRT ROU SVK SVN ESP SWE | The 27 member states |
| [G7](https://www.consilium.europa.eu/en/meetings/international-summit/2022/06/26-28/) | CAN FRA DEU ITA JPN GBR USA | Seven economies. EU institutional participation adds no extra trade. |
| [BRICS five](https://brics.br/en/about-the-brics) | BRA RUS IND CHN ZAF | Five-country grouping before the 2024 expansion |
| [ASEAN 2023](https://asean.org/wp-content/uploads/2023/07/NEW-FINAL-ASEAN-Annual-Report-2022-2023.pdf) | BRN KHM IDN LAO MYS MMR PHL SGP THA VNM | Ten members in the 2022–23 annual report |
| [Mercosur founders](https://www.mercosur.int/acerca-del-mercosur/paises) | ARG BRA PRY URY | Four signatories of the founding treaty |

All listed members have annual BACI records in both directions for each year. Each annual file has 226 trading areas. Users can select 225, including territories without polygons. S19 is reserved for residual trade. Mayotte and economies outside BACI coverage cannot be selected. Use the [crosswalk](ECONOMY_COVERAGE.md) as published. Do not add other territorial keys automatically. Product-level coverage can vary. The 5,606 codes with observations and the 12 Nexus baskets use existing verified files. See [methods](METHODOLOGY.md#economic-blocs) and [reuse terms](../DATA_LICENSES.md).
