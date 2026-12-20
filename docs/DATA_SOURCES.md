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
