# Economic source register

Nexus retrieved these snapshots on 19 December 2026. Observation years, release dates and retrieval dates have different meanings. [The manifest](../frontend/public/data/manifest.json) records URLs, input and output SHA-256 digests, upstream credits, units in labels and coverage by year. See [data rights](../DATA_LICENSES.md) and [methods](METHODOLOGY.md).

## World Development Indicators

The [economy API](https://api.worldbank.org/v2/country?format=json&per_page=400) supplies names and region membership. Each annual series comes from the English World Bank v2 indicator CSV download, with metadata. These public requests worked without credentials. Source update 16 December 2026. The annual grid spans 1960–2025 with 100,120 nonmissing source observations across 217 economies and territories. Individual series and countries have gaps. Recheck monthly because earlier observations can change.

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

Both directions cover the 226 observed BACI areas per year, including S19 in aggregation. This leaves 225 areas available as profile subjects with flows. Mayotte is absent. The same [coverage matrix](ECONOMY_COVERAGE.md) applies. [Methods](METHODOLOGY.md) explain why omitted positive-only records cannot be assumed to represent zero. No earlier BACI history or partner breakdown within a chapter is included.

## Geography and later sources

[world-atlas 2.0.2](https://github.com/topojson/world-atlas) supplies Natural Earth 1:110m polygons. Review this static snapshot on upgrade. Generalisation omits small areas. Names are display labels only. Boundaries imply no position on disputed status.

UN Comtrade, IMF and Eurostat remain candidates for more recent monitoring. Check each dataset's terms, rate limits, credentials and coverage before integration. Do not merge unadjusted monthly reports with reconciled BACI flows.
