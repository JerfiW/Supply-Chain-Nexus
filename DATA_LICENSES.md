# Data rights

The repository's MIT licence covers Nexus code. Each dataset retains its own terms. Keep attribution and update dates with any redistributed extracts or derived visualisations. No provider endorses Nexus.

## World Bank

World Bank, World Development Indicators, updated 16 December 2026. The [nine listed indicators](docs/DATA_SOURCES.md) each display [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), permitting sharing and adaptation with attribution, licence link and indication of modifications. The [dataset terms](https://www.worldbank.org/ext/en/legal/terms-conditions/datasets) expressly cover API access and derived outputs, prevail in a conflict with general terms and add mandatory dispute resolution and downstream attribution conditions. Pass this terms URL, credits, licence and modification notice to recipients. Preserve the same acknowledgement requirement downstream. The indicator metadata governs third-party exceptions. The [WTO imports page](https://data.worldbank.org/indicator/TM.VAL.MRCH.CD.WT?locations=1W) also identifies CC BY 4.0. Recheck all metadata before releasing a changed snapshot.

Credit the WTO for merchandise series. National statistical agencies, central banks, OECD and World Bank staff supply national accounts. Population sources include UN Population Division, national statistical offices, Eurostat and UN Statistics Division. See the [series credits](frontend/public/data/manifest.json) for individual providers. Nexus excludes regional aggregates, aligns annual observations, normalises identifiers and derives merchandise ratios and balances.

### Automation and publication review

The [Indicators API](https://datahelpdesk.worldbank.org/knowledgebase/articles/889392-about-the-indicators-api-documentation) supports programmatic requests without an API key. Nexus uses v2, ten sequential World Bank requests per collection absent retries, and local static files for visitors. The downloader stops on access denials, rate limits and explicit HTTP backoff responses. No provider API is proxied. Keep volume reasonable. The [general API provisions](https://www.worldbank.org/ext/en/legal/terms-conditions) also address commercial use and binding agreements with downstream users.

For public distribution use the [WDI bulk release](https://datatopics.worldbank.org/world-development-indicators/) from [DataBank](https://databank.worldbank.org/data/download/WDI_CSV.zip), including its own economy table. The [December 2026 release](https://datatopics.worldbank.org/world-development-indicators/release-note/dec-2026.html) includes CC BY-4.0 in WDISeries for every selected series, including the WTO series. No contrary notices were identified for the selected fields. Use only the country codes, display names and non-aggregate membership needed from the same dataset. Keep dataset terms, provider credits and attribution obligations with the outputs.

The public files are derived independently from that archive. No World Bank API country response, region field or API series download is distributed. The separate API candidate serves internal comparison only. This avoids relying on an interpretation of the API agreement clause for anonymous public downloads.

## CEPII

CEPII, [BACI](https://www.cepii.fr/CEPII/en/bdd_modele/bdd_modele_item.asp?id=37), HS22 V202601, updated 30 January 2026. [Etalab Open Licence 2.0](https://github.com/etalab/licence-ouverte/blob/master/open-licence.md) permits reuse, adaptation and redistribution with source and latest update date. Nexus converts units, groups products into directed partner totals and calculates concentration.

The [BACI documentation and FAQ](https://www.cepii.fr/DATA_DOWNLOAD/baci/doc/baci_webpage.html) explicitly describes downloadable archives and reuse with credit. It gives 22 January 2026 as the archive release date. The catalogue shows 30 January as the update. Both dates are recorded in the manifest. CEPII cautions that 2024 is provisional. The [French licence text](https://www.data.gouv.fr/pages/legal/licences/etalab-2-0) requires accurate attribution and date. The [site crawler directives](https://www.cepii.fr/robots.txt) reviewed on 19 December did not exclude these paths. They are separate from the reuse licence. No specific automated download quota or guaranteed service was identified. Limit collection to the catalogue and one archive per scheduled check, reuse validated local copies and respect any future limits.

Gaulier, G. and Zignago, S. (2010). *BACI: International Trade Database at the Product-Level. The 1994–2007 Version.* CEPII Working Paper 2010-23.

## Geography

[Natural Earth geography](https://www.naturalearthdata.com/about/terms-of-use/) is public domain. The bundled world-atlas distribution carries the [ISC notice](frontend/public/atlas-license.txt), copied into the build. Python uses pycountry at build time to check identifiers. No Python library code is bundled into the browser data.


The optional globe uses locally bundled [MapLibre GL JS](https://github.com/maplibre/maplibre-gl-js) under its [BSD notice](frontend/public/maplibre-license.txt). Both projections use the same existing world-atlas geography. No commercial base map service is used.

## Phase 5 merchandise records

The six-digit partitions use the same CEPII, BACI HS22 V202601 source and 30 January 2026 update above. Nexus packs directed whole-dollar values and omits physical quantities. The [research groups](docs/STRATEGIC_PRODUCTS.md) and derived statistics are Nexus selections. Keep the source, update date and credit with downloads. No new CEPII download is needed to pack an existing candidate.

## OECD

OECD (2026), Trade in Value Added (TiVA) 2026 edition, Principal Indicators, levels and shares, and Origin of value added in gross exports, OECD Data Explorer, [OECD TiVA](https://www.oecd.org/en/topics/sub-issues/trade-in-value-added.html) (accessed 20 December 2026). Nexus selects economies, activities, measures and years, repacks the observations, omits residual origins and withholds ratios when published gross exports are zero. See [exact queries](frontend/public/data/tiva/index.json).

[OECD terms §3](https://www.oecd.org/en/about/terms-conditions.html) generally permit extraction, adaptation, embedding and redistribution of data with credit, subject to dataset-specific restrictions and third-party rights. Require the same OECD acknowledgement in every sublicense and require subsequent recipients to pass that obligation on. The MIT code licence does not replace these conditions. Follow the [API limits](https://www.oecd.org/en/data/insights/data-explainers/2024/11/Api-best-practices-and-recommendations.html).

### Industry origins and visual material

The 2024 industry selection uses OECD (2026), Trade in Value Added 2026, Origin of value added in gross exports, [OECD Data Explorer](https://www.oecd.org/en/topics/sub-issues/trade-in-value-added.html), accessed 21 December 2026. Nexus selects six origin and exporting industries and 83 individual economies, removes domestic entries and ranks estimates. [Exact SDMX requests](frontend/public/data/industry/index.json) use the same EXGRVA flow reviewed below. The OECD acknowledgement and sublicensing requirements above apply. No additional restriction was identified for this selection in the flow metadata. [OECD (2026), OECD Inter-Country Input-Output Tables](https://oe.cd/icio) informed the research. No direct ICIO table is redistributed.

Project screenshots show the Nexus interface with the attributed provider data. Retain this notice and the relevant credits when reusing them. The map screenshot shows World Bank WDI 2024 trade openness and Natural Earth geography. Code licensing does not relicense the underlying datasets.

### Dataflow status review · 20 December 2026

The [official edition](https://www.oecd.org/en/topics/sub-issues/trade-in-value-added.html) links to the [OECD Data Explorer](https://data-explorer.oecd.org/?bp=true&pg=0&snb=2+&tm=%22(TIVA)+2026+edition%22). Its three published selections correspond to OECD.STI.PIE version 1.2 MAINLV, MAINSH and EXGRVA in the pinned queries. All three structures contain both `isFinal=true` and `NonProductionDataflow=true`. The [.Stat Suite](https://siscc.org/stat-suite/) maintainers describe this annotation as having no meaning in the suite in [issue 555, item 7, SDMXRI-2702](https://gitlab.com/sis-cc/.stat-suite/dotstatsuite-core-sdmxri-nsi-ws/-/issues/555). [Issue 547](https://gitlab.com/sis-cc/.stat-suite/dotstatsuite-core-sdmxri-nsi-ws/-/issues/547) documents service-added annotations.

We interpret the flag as a technical artefact in these listings. The basis for redistribution is §3 above. Neither endpoint access nor finality grants a licence. Review of the selected structures and official listings identified no separate restriction or third-party exclusion for these indicators. Preserve OECD credits, date, source links, modification notices and downstream obligations. Recheck each refresh and hold any data with conflicting terms. This is a documented source assessment, without legal assurance.

## Phase 7 update policy

The [source checks](docs/UPDATES.md) use public endpoints. The terms above support the selected attributed outputs, with source-specific limits. Automatic retrieval alone cannot decide whether future licence changes, third-party exceptions or attribution changes permit a new release. Recheck provider pages and metadata before requesting a public patch. The GitHub artifact can itself redistribute data. Exclude raw files and unknown licences. No unreviewed provider observations are uploaded by the workflow.

- World Bank uses [source metadata](https://api.worldbank.org/v2/sources/2?format=json) for internal identity and date checks and [bulk WDI](https://databank.worldbank.org/data/download/WDI_CSV.zip) for publication. Require the reviewed provider credit and CC BY-4.0 in each selected series. Verify any newly dated release against the official notes before approval.
- CEPII checks the [catalogue](https://www.cepii.fr/CEPII/en/bdd_modele/bdd_modele_item.asp?id=37) weekly. Keep full downloads monthly or for a specifically requested release. Inspect the version, actual years, date, provisional status, attribution and terms before adoption.
- OECD checks use seven sequential requests per run including one [latest-version probe](https://sdmx.oecd.org/sti-public/rest/dataflow/OECD.STI.PIE/DSD_TIVA_MAINLV@DF_MAINLV/latest?references=none). The [API guidance](https://www.oecd.org/en/data/insights/data-explainers/2024/11/Api-best-practices-and-recommendations.html) sets 60 downloads per hour, restricts VPN and anonymised access and warns of challenges. Avoid repeated dispatches and overlapping downloads. No fallback identities or retries on refusal. Review the [data terms](https://www.oecd.org/en/about/terms-conditions.html) and source notices for each edition. A hosted runner may be blocked even after a successful local run.

## Briefings

Reports carry the selected providers' credits, update or access dates, adjustment notices and downstream terms in print and CSV. Keep them with copies. Native browser printing adds no PDF library or separate licensing requirement. Analytics does not receive report content. See [privacy](docs/PRIVACY.md).
