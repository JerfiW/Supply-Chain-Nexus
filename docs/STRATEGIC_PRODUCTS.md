# Strategic products · Nexus classification 1.0.0

The **Supply chains** view supports individual HS22 products and 12 research groups. The groups are selected examples for comparing trade exposures. They do not define an official list of critical goods. A broad group can hide very different dependencies. Start with a single code when a research question concerns a particular item.

The classification uses the [World Customs Organization HS 2022 edition](https://www.wcoomd.org/en/topics/nomenclature/instrument-and-tools/hs-nomenclature-2022-edition.aspx) as its nomenclature reference. Exact membership and display descriptions follow CEPII’s product_codes_HS22_V202601.csv in the [HS22 release](https://www.cepii.fr/DATA_DOWNLOAD/baci/data/BACI_HS22_V202601.zip). See the [complete codebook](../frontend/public/data/hs22.json) and [versioned definitions](../frontend/src/commodities.ts). The scope and stage judgements below are Nexus choices. No WCO or CEPII endorsement is implied.

| Group | Exact HS22 codes | Inclusion and stage | Key exclusions and limits |
|---|---|---|---|
| Energy & fuels | 270112 270900 271111 271121 | Raw bituminous coal, crude oils, liquefied and gaseous natural gas | Excludes refined fuels and other coal. Physical route cannot be inferred. |
| Minerals & metals | 260300 260400 260500 283691 282520 284690 750210 810520 | Copper, nickel and cobalt ores or concentrates, processed lithium carbonate, lithium oxide or hydroxide, selected rare-earth compounds, unwrought nickel and cobalt intermediates | Excludes cells and many metal forms. 284690 includes yttrium and scandium compounds, excludes cerium compounds and cannot identify each element. No battery-grade purity claim. |
| Chips & fabrication equipment | 854231 854232 854233 854239 848610 848620 | Integrated circuit components and semiconductor fabrication capital equipment | Excludes packaged computers, most parts and much supporting equipment. No chip architecture, node or performance inference. |
| Food & farm staples | 100199 100590 100630 120190 | Non-seed wheat and meslin excluding durum, maize and soybeans, plus processed milled rice | Excludes other rice forms and identified seed classes. Feed and human use are unresolved. |
| Fertilisers | 310210 310420 310530 310520 | Processed urea, potassium chloride, diammonium phosphate and NPK | Excludes organic inputs and other blends. Dollar shares do not measure nutrient supply. |
| Medicines & medical supplies | 294110 300241 300490 901831 | Penicillin inputs, human vaccines, residual packaged medicines and finished syringes | Excludes most active ingredients and devices. 300490 cannot isolate individual drugs. |
| Batteries & parts | 850650 850760 850790 | Primary lithium cells, lithium-ion accumulators and residual parts | Excludes other complete battery chemistries. Parts can span chemistries. 850760 cannot separate cells, packs or vehicle use. |
| Clean energy equipment | 854142 854143 850231 850760 | Photovoltaic cells and modules, wind generating sets and lithium-ion storage | Excludes inverters and many wind components. Storage use is not uniquely identified. |
| Industrial inputs | 720712 760110 750210 290121 280700 | One semi-finished steel class, unwrought unalloyed aluminium and nickel, ethylene, sulphuric acid and oleum | Excludes finished articles. No inference of industrial end use. |
| Automotive products | 870380 870323 870840 870850 | Electric and one spark-ignition passenger vehicle class, gearboxes and drive axles | Excludes hybrids, trucks and separate batteries. Parts may serve multiple vehicles. |
| Digital & telecom equipment | 851713 851762 847130 847150 | Smartphones, network equipment, portable computers and processing units | Excludes base stations and individual chips. No reliable isolation of servers or AI equipment. |
| Aerospace products | 880230 880240 880730 841112 | Selected larger aircraft, aircraft parts and turbojets above 25 kN | Excludes smaller aircraft and complete drones. Parts may include drone components. Civil and military uses are unresolved. |

## Overlap and coverage

54 memberships span 52 distinct codes. The exact intersections are **850760** for batteries and clean energy, and **750210** for minerals and industrial inputs. The interface allows one selection plus one group. It forms a set union before summing any bilateral amounts. Within a union, shares, ranks and concentration use the aggregated seller–buyer values. A code included by both contributes once. The overlap test fails if these intersections change. Review definitions, increment the version, update this table and test any revision. Distinct codes can still represent upstream and downstream production, so a dollar sum is gross trade and can count value at multiple stages.

The dictionary contains 5,609 entries. The 5,606 codes with records in each of 2022–2024 are searchable. 710820, 711890 and 999999 have no recorded edges in this release. All observed edges, including those with residual trading areas, are included. No specific product is guaranteed to have trade in every economy. Search results show up to 150 individual codes until a chapter is selected. Within a chapter all matches are listed. Select a group and expand its definition to open any member.

For interpretation, see [methods](METHODOLOGY.md). For the storage contract, see [architecture](ARCHITECTURE.md).
