# Measurement and validation

Use [annual observations and credits](DATA_SOURCES.md) for the same reporting economy and calendar year. Null means unavailable. A reported zero remains zero. No interpolation, backfilling, mirroring or adjustment for inflation is applied.

For source dates open **Methodology** in the [explorer](https://jerfiw.github.io/Supply-Chain-Nexus/). Chart years refer to observations. A workflow run date does not indicate a new observation or a published revision.

## Map coverage and file checks

**How to read the map** counts selectable economies with a usable result for the chosen measure and period. Comparisons require both years. The two counts separate economies with a map shape from those available only through search or the economy selector. A zero counts as observed. Grey areas can lack a matching code or a usable observation. Residual trade stays in denominators and has no selectable map shape. A failed download or validation produces a retry alert, never evidence of zero coverage.

For each World Bank file the browser checks the economy count, column identities, values and per-column non-null counts. It repeats the [pipeline arithmetic](../pipeline/wdi.py) for merchandise exports, imports and their sum as percentages of GDP, and for exports minus imports in current USD. Missing inputs propagate to the affected result. Zero GDP gives no ratio. These checks leave the separately reported goods-and-services indicators intact.

For BACI HS22 the browser checks partner concentration bounds and row counts, bilateral pair counts and dollar totals, and the 97 distinct chapter codes and totals in each direction. Release tests also compare every economy's chapter sums and both concentration indices with its bilateral records, including residual areas. These consistency checks cannot establish that every source observation is accurate.

## Comparing releases

Compare the same source, identifiers, units and observation periods. A null becoming zero is an addition. A zero becoming null is a withdrawal. A changed number is a revision, including revisions to earlier years. The review log records source cells once. Derived WDI ratios and balances are recalculated from the new inputs. WDI coverage losses exceeding 5% relative to a previously populated field-year halt preparation, including derived fields. TiVA requires the complete selected grid. Changes to the selected crosswalk or observation span require a separate review.

Flag a revised percentage at an absolute change of 10 percentage points or more. For levels flag an absolute change of at least half the old absolute value, including a move away from zero. This intentionally catches small-base jumps. These thresholds prioritise review and do not establish errors or economic shocks. All revisions require review. Real reference observations used by tests may legitimately change. Reconcile them against provider records before updating any fixture separately. See [operating details](UPDATES.md).

## National indicators

The World Bank's exportsPct, importsPct and tradePct cover goods **and services**. Each measures gross flows relative to GDP in percentage points of GDP. Trade is the sum of both directions. Validate that identity wherever all three are available. Preserve reported growth and GDP per capita, even where historical source definitions or population denominators differ.

For merchandise alone, let X and M be WTO exports and imports through WDI and G be nominal GDP, all current USD.

| Output | Computation | Interpretation |
|---|---|---|
| goodsExportsPct | 100 X / G | gross merchandise exports relative to GDP |
| goodsImportsPct | 100 M / G | gross merchandise imports relative to GDP |
| goodsTradePct | 100 (X + M) / G | merchandise openness |
| goodsBalanceUsd | X − M | nominal merchandise surplus or deficit |

A missing input makes that result null. Division requires positive GDP. Balance requires both flows only. GDP measures value added, while gross trade can include imported intermediates and re-exports. Ratios can exceed 100%. They measure exposure and cannot establish the GDP loss from disruption.

## Bilateral trade

Use a single BACI edition for each comparison. Import reports often include cost, insurance and freight (CIF). CEPII estimates and removes these costs to reconcile them with free-on-board (FOB) export reports. Each record describes one seller, buyer, year and HS22 product. Count it once. Convert thousands of current USD to whole USD, rejecting differences above 0.0001 USD from an integer. Tonnes are separate, nullable quantities. Avoid summing tonnes across disparate goods.

For a seller i and buyer j, sum all recorded products to get F(i,j). Include 999999 (unspecified) and residual trading areas to preserve denominators. The import share for j sourced from i is 100 F(i,j) / Σs F(s,j). The export share for i sold to j is 100 F(i,j) / Σb F(i,b). Use only BACI totals for these shares. Valuation and coverage can differ from WDI. Missing edges imply no recorded flow in this extract. Do not infer independence.

## Partner concentration

Supplier HHI sums the squares of incoming partner shares expressed as fractions. Market HHI uses outgoing shares. Both range up to 1. One partner yields 1 and four equal partners yield 0.25. Missing or zero totals give null. The result describes recorded concentration. Incomplete reporting and residual groups can distort it. Concentration alone cannot measure political leverage.

## Checks on the first snapshot

All 9,029 complete goods-and-services triples reconcile within 0.0000001 percentage points. Separately queried World Bank JSON for Germany in 2024 confirmed GDP of USD 4,748,338,173,578.12 and merchandise imports of USD 1,414,153,000,000. With exports of USD 1,676,408,000,000 the merchandise openness ratio is 65.0872%, compared with 79.0493% including services. An independent sum of the 2024 BACI CSV for exporter 156 and importer 276 yielded USD 149,480,011,357. Tests recompute HHI from squared dollar totals and verify direction, crosswalks, coverage, duplicates, nulls and output checksums.

## Independent reconciliation

The [source audit](../tests/source_audit.py) checks raw provider identifiers and all WDI cells. It sums BACI decimal thousands by ordered seller and buyer directly from the ZIP, then converts each sum to dollars and compares it with the shipped edges and the grouped Parquet rows. Snapshot tests recompute each merchandise direction directly from its inputs and check concentration using sums of squared dollar values divided by squared direction totals. See [the audit](AUDIT.md) for checks and limitations.


## Phase 3 map

The initial selection is Germany in 2024, the latest shared observation year. Every entry's colour describes that economy. In bilateral mode a separate reference selector fixes a supplier or destination. The panel's Imports and Exports controls choose the perspective of the selected economy. The 2024 China share of German imports is 149,480,011,357 / 1,345,366,379,845 × 100 = 11.11%. The share of German exports sold to China is 90,179,531,116 / 1,553,266,741,115 × 100 = 5.81%. Neither uses the WTO numerator or denominator. S19 remains in partner totals and is excluded from the reference selector. Self-shares are undefined.

Colour thresholds are descriptive display choices. A value exactly on a threshold goes into the higher bin. Fixed ranges let readers compare the same indicator across years. These are not risk grades.

| Metric | Bin boundaries |
|---|---|
| Exports or imports / GDP, % | 10, 20, 30, 50, 80 |
| Openness, % | 25, 50, 75, 100, 150 |
| Bilateral shares, % | 1, 5, 10, 20, 40 |
| HHI | 0.05, 0.10, 0.15, 0.25, 0.50 |
| Change in a percentage, percentage points | −10, −2, 2, 10 |
| Change in HHI, index units | −0.05, −0.01, 0.01, 0.05 |

Change equals the selected year's unrounded value minus the comparison year's value. Both inputs must be observed. For example, Germany's merchandise openness fell from 77.19% in 2022 to 65.09% in 2024, a change of −12.10 percentage points. Colour and hover show differences. The profile retains levels for both years. Partner ranks, total trade and links always refer to the selected year. A count in the map heading includes selectable areas without polygons. Totals may vary across years due to reporting.

Trade links follow great-circle paths between approximate centres of the largest geographic parts, with a width of 1 + 0.65 × √(partner percentage) in display units. Their direction is seller to buyer. The lines are schematic economic relationships, not routes. The list can show every partner but the map caps the ranked overlay at 20, or one fixed reference in bilateral mode. Entries without two mapped endpoints remain in the table and denominator. A residual reporting area can have a bar but no line. Displayed dollars are current USD and may be abbreviated. The pair view gives the exact numerator and denominator.

## Country intelligence

Comparisons use the same field, year and provider for both economies. WDI growth is the reported annual real GDP growth rate. GDP levels, GDP per person and trade values use current USD. Exchange-rate changes and inflation can affect nominal trends. Select 5, 10 or 20 years ending at the observation year, or all years since 1960 up to that year. Windows stop at the dataset boundary. Charts retain gaps and isolated points. HHI, partner and chapter histories always label their fixed 2022–2024 window. BACI 2024 is provisional. The CSV retains unrounded numeric inputs, while the interface rounds for display.

### Direction and concentration

For each economy, year and direction, rank positive partner amounts from largest to smallest. Break equal amounts by code. CR1, CR3, CR5 and CR10 are 100 times the sum of the first 1, 3, 5 or 10 amounts divided by the full recorded total in that direction. If fewer partners are present, use all recorded partners. Keep residual areas in both the ranking and the denominator. The effective number of partners is 1 / HHI for a positive HHI. It gives the number of equally sized partners that would produce this concentration. It can be fractional.

From the reporting economy’s perspective, bilateral balance is exports to a partner minus imports from that partner. Require both directions. For the **same** shipment value from seller to buyer, reciprocal exposure compares its share of buyer imports with its share of seller exports. The second ranking orders partners by the share of their own opposite-direction total. It uses a 0–100% bar scale. The main ranking scales bars to the largest value. Large shares can reflect a small denominator, re-exports or incomplete reporting. They cannot establish political influence, ease of substitution or a forecast of economic losses.

For example, provisional 2024 Germany imports from China account for 11.11% of recorded German imports and 4.15% of recorded Chinese exports. Germany’s bilateral balance is USD −59,300,480,241. The three leading German suppliers account for 25.88% of imports. Supplier HHI corresponds to 21.47 equally sized partners. German exports to Austria of USD 73,615,248,241 account for 35.27% of Austria’s USD 208,697,739,913 of recorded imports. All these calculations use BACI exclusively. National GDP ratios use WDI exclusively. Identical identifiers alone cannot reconcile customs coverage with national accounts for a bilateral GDP ratio.

### Products

Each HS22 six-digit code contributes to one two-digit prefix, preserving leading zeros. For imports group by buyer, year and prefix across all sellers. For exports group by seller, year and prefix across all buyers. Chapter share equals 100 times the chapter amount divided by the sum across all recorded chapters in the same direction. That sum must match the annual partner book exactly. Chapter HHI sums squared fractional chapter shares. It depends on this grouping and cannot identify concentration in individual commodities or suppliers. Chapter 99 retains unspecified trade. There is no imputation for absent records.

In 2024 Germany recorded USD 200,350,623,756 of chapter 85 imports (14.89%) and USD 276,830,465,255 of chapter 87 exports (17.82%). The independent [source check](../tests/source_audit.py) sums decimal values from each original ZIP member by reporter, direction and two-digit prefix and compares every observed cell. Snapshot tests separately check totals and nulls against the annual directed matrices.

## Strategic dependencies

Choose a single HS22 code or a [reviewed group](STRATEGIC_PRODUCTS.md), optionally combined with one group. For a given year, sum the **unique** selected codes by seller and buyer before computing ratios. Count a shared product once. A group can contain several stages of the same production process. Its gross dollar value can therefore include the same underlying value added repeatedly. Keep missing links unavailable. A group result can contain some products even when other members have no record.

Apply the bilateral definitions above to these product totals. For each direction show the same numerator against both totals, the supplier rank among the buyer’s suppliers, and the destination rank among the seller’s markets. Asymmetry in percentage points equals the buyer’s import percentage minus the seller’s export percentage. Compute it separately for each direction. A positive gap means greater relative dependence on that flow for the buyer. No leverage or welfare effect follows. The reporter’s balance requires both directions.

**Worked example.** For provisional 2024 lithium-ion accumulators (850760), China sold Germany USD 12,523,659,470. This represents 54.70% of Germany’s USD 22,894,031,789 of imports and 18.43% of China’s USD 67,969,070,861 of exports. The reverse flow was USD 372,998,615. Germany’s supplier HHI was 0.3428, its top three accounted for 81.04%, and its denominator included USD 24,759,961 from S19. World exports were USD 117,241,841,058 with exporter HHI 0.3523. See the [raw ZIP check](../tests/product_audit.py) and [client calculations](../frontend/src/products.test.js).

- **Concentration.** HHI sums squared shares on a 0–1 scale across all partners, or across all exporters for global HHI. The top shares use the full book, even when the table is abbreviated. World rankings order by one selected measure. The exposure ranking uses descending supplier or destination HHI with no weights or minimum trade threshold. Small totals and reporting gaps can create extreme scores. An absent book has no score.
- **Specialisation.** Balassa RCA divides the product selection’s share of an economy’s exports by its share of world exports. Both denominators are all merchandise in the same BACI year, counting residuals. Missing exports yield no RCA. Above 1 means a larger export share than the world benchmark. Re-exports can matter.
- **Possible suppliers.** Start with all recorded exporters of the selection that year except the importer and S19. Order by worldwide exports, optionally separating existing suppliers from those without a recorded link. The world denominator retains all exporters. Historical amounts follow the selected candidates. A group match can involve different goods. This screen cannot establish spare capacity, willingness, logistics, political reliability or immediate substitutability.
- **Map and downloads.** Shading shows HHI or each economy’s share from or to the chosen partner. Lines separately show the selected reporter’s leading relationships using the width formula above, capped at 20 before removing unmapped endpoints. CSV exports cover all recorded rows across 2022–2024 regardless of display filters, both directions for a selected pair, or the selected year for world rankings. Blank numeric cells mean unavailable.

## OECD value-added estimates

[OECD TiVA 2026](DATA_SOURCES.md#oecd-tiva-2026) uses inter-country input-output tables to estimate where gross exports and foreign final demand generate value added. Industry-level exports include services. BACI measures direct gross merchandise flows in reconciled customs data. The two sources have different valuation, boundaries, years and classifications. Do not join an HS product to an industry by name, add their values, or apply an industry share to a particular shipment.

The levels of domestic and foreign content include all upstream activities contributing to the selected exporting activity. In contrast, domestic value added in foreign final demand follows the **source** activity through direct and indirect links to consumption or investment abroad. The 2024 origins view combines all source activities and includes the exporter’s own contribution. Omitted regional residuals prevent a complete decomposition. The industry selections overlap and must never be summed.

Use the published foreign share of gross exports. In 103 observations gross exports are zero at published precision, including 26 with a nonzero source share. Retain the source values in the snapshot but suppress this ratio in the table, chart and CSV. Preserve genuine zero levels, negative estimates and four shares above 100% with context. For example, Iceland C21 in 2021 has domestic content of −0.724 million USD and a foreign share of 181.835%. Components can differ from the gross series. The pipeline checks the component sum against gross exports and gross times the published share divided by 100 against foreign content. The review tolerance in millions of current USD is 0.002 + 0.0001 × gross exports, allowing limited reporting discrepancies. No balancing adjustment is made.

The [OECD guide, Annex A, p. 43](https://webfs-sti.oecd.org/files/STI-PIE/TIVA/2026/TiVA_2026_Indicators_Guide.pdf#page=43) cautions that recent years can depend on extrapolated national supply and use tables. The assumed similarity to earlier industry structures may be particularly unreliable during shocks.

These estimates do not identify individual firms, factories, transport routes or precise supply chains. They do not predict GDP, employment or disruption losses. Shock propagation would require a separately justified model.

## Scenario laboratory · direct accounting model 1

Start with positive CEPII BACI HS22 V202601 flows in **current USD** for a single historical year (2022, 2023 or provisional 2024). A link is a unique year, seller, buyer and six-digit code. Form the set union of the selected code or [research group](STRATEGIC_PRODUCTS.md) and any second group before adding values. Treat each economy list as a set. Keep self-links out. Hold all other relationships constant.

| Scenario | Annual affected amount F | Annual reference total T |
|---|---|---|
| Export restriction | Selected suppliers’ recorded sales to the selected importers | Those importers’ purchases of the selection from all sources |
| Reduced foreign demand | Selected destinations’ recorded purchases from the selected exporters | Those exporters’ sales of the selection to all destinations |
| Bilateral | A → B, B → A, or both, shown separately | Each affected buyer’s imports of the selection from all suppliers, once per buyer |

All denominators include residual trade such as S19. S19 can be a specified partner but has no country proxy. The all-economy scope covers the 225 selectable BACI reporters. Group totals sum recorded amounts and available denominators over the selected reporters. Missing links provide no positive amount to add. An entirely absent affected flow stays unavailable, even with a known reference total. Show missing reference totals separately. Gaps can reflect reporting and cannot establish independence. Cross-border transfers among selected economies may count, each in one direction exactly once. Group percentages are ratios of sums. Never add or average individual percentages.

For duration m whole months (1–12), severity s and recovery r (each 0–100 divided by 100), use:

- Period affected trade B = F × m / 12. Period reference D = T × m / 12.
- Gross disruption G = B × s.
- Assumed recovery R = G × r. This represents replacement supply or recaptured demand within the period.
- Remaining direct shortfall L = G − R. Remaining relevant trade = D − L.
- Relative shortfall = 100 × L / D, unavailable if D is missing or nonpositive. Show only comparable period units. Ranges must satisfy 0 ≤ L ≤ G ≤ B ≤ D and 0 ≤ R ≤ G.

A shorter period assumes uniform trade, severity and recovery throughout the selected fraction of the baseline year. Seasonality and timing can change actual flows. The percentage stays constant because both amounts scale together. This does not predict monthly trade or extend beyond one year. The illustrative annual case F = 40, T = 100, severity 50%, recovery 30% gives G = 20, R = 6, L = 14 and 14%.

Use the same rates for every affected link. Exporters listed as research leads have no automatic effect on recovery. This model makes no independent estimate of capacity, inventories, prices, production, employment, inflation, GDP or welfare. It excludes indirect propagation and trade diversion. No WDI or OECD TiVA series enters the arithmetic. Compare scenarios side by side with each case’s own scope, year, duration and denominator. Do not interpret differences across unlike baselines as the effect of changing a single parameter.

### Reading scenario results

For supply and demand cases the headline and breakdowns use the selected reporters. The map and ranking separately extend the same partner shock to every selectable reporter to answer a worldwide comparison question. Selecting an economy there inspects its amounts without changing the headline. Bilateral mode restricts the map to the affected buyer or buyers. Rank by period shortfall in current USD or percentage of each reporter’s period reference. With no positive link, the reporter has no ranked result. A known link with zero severity or full recovery has an actual simulated zero. A missing reference is a separate map state. The amount and percentage may rank differently.

Product rows use the individual code’s reference. Link rows reuse the relevant reporter’s full reference for the chosen selection. Do not sum repeated denominators, percentages or alternative breakdowns. If only one direction of a bilateral pair is recorded, only recorded amounts contribute and the other direction stays unavailable. A product group may be partly observed. Small denominators can magnify percentages. Calculations use unrounded inputs and browser floating-point arithmetic. Displayed amounts round to cents, percentages to two decimals, with small positive values marked below 0.01.

### Independent examples

The [archive check](../tests/scenario_audit.py) reads the original CEPII records with decimal arithmetic. The [client tests](../frontend/src/scenarios.test.js) independently reconstruct the examples from the compressed browser files. Rates and durations below are hypothetical.

| Measure | Export restriction | Reduced foreign demand |
|---|---:|---:|
| Product | 850760 lithium-ion accumulators | 870380 electric passenger vehicles |
| Seller → buyer | China → Germany | Germany → United Kingdom |
| Year | 2024 provisional | 2023 |
| Annual recorded flow, USD | 12,523,659,470 | 5,278,558,904 |
| Annual reference, USD | German imports 22,894,031,789 | German exports 41,563,657,760 |
| Severity / recovery / months | 50% / 30% / 12 | 40% / 25% / 6 |
| Period reference, USD | 22,894,031,789 | 20,781,828,880 |
| Gross disruption, USD | 6,261,829,735 | 1,055,711,780.80 |
| Assumed recovery, USD | 1,878,548,920.50 | 263,927,945.20 |
| Remaining shortfall, USD | 4,383,280,814.50 | 791,783,835.60 |
| Share of period reference | 19.15% | 3.81% |

## Industry links · 2024

Choose **Trade in Value Added → Industry links**. The destination of the arrow is an exporting industry, not the final customer. For example, in 2024 OECD attributed USD 356.852 million of the value in German motor vehicle exports to the Chinese computer, electronic and optical industry. Reversing both industries and economies gives USD 168.956 million. These are separate OECD EXGRVA estimates. They can include indirect contributions through other industries and countries.

For a fixed exporting economy, exporting industry and origin industry, order the 82 foreign origin economies by the published amount. Display the five largest and show the selected origin separately even outside the five. Positive bars divide by the largest positive estimate. Preserve signed entries and reported zeroes at published precision. A negative estimate does not reverse the direction. Unavailable observations cannot be treated as zero. Incomplete source grids fail validation.

The original TiVA origin series spans **all** activities at origin. The six manufacturing sectors here are a subset. Their sum cannot reproduce the whole. Value can recur in different economies’ exports. Never add these estimates to BACI merchandise trade, use them as direct input purchases or propagate a simulated shock through them. See [coverage and sources](DATA_SOURCES.md#industry-links-and-icio--2026-edition).

## Foreign exposure in exports · 2024

How much of the value of an industry's exports to the world was created abroad, and where? The unit is one exporting economy, one ISIC Rev. 4 industry and one calendar year. The [OECD TiVA 2026 guide](https://webfs-sti.oecd.org/files/STI-PIE/TIVA/2026/TiVA_2026_Indicators_Guide.pdf) describes foreign content in §§5.8–5.9 and the origin breakdown in §7.1 (EXGR_BSCI in the guide, EXGRVA in SDMX). Use the [pinned original and industry selections](DATA_SOURCES.md#industry-links-and-icio--2026-edition) from the same edition and year. Estimates include indirect contributions through intermediate producers. They cannot isolate only the indirect portion, identify direct intermediate purchases (the ICIO Z matrix) or predict what would disappear in a disruption.

| Question | 2024 numerator, million current USD | Percentage of gross exports |
|---|---|---|
| How much value came from all foreign sources? | MAINLV EXGR_FVA, world counterpart | OECD MAINSH EXGR_FVA in PT_EXGR, using the same industry's world gross exports (MAINLV EXGR). Use the published share to avoid rounding the inputs again. |
| How much came from one foreign economy across all its industries? | EXGRVA with source activity _T | Nexus calculates 100 × EXGRVA / EXGR. |
| How much came from one industry in that economy? | EXGRVA with that specific source activity | Same calculation, same EXGR. |

Every share uses the selected **exporting** industry's gross exports, including domestic content. Neither total foreign content nor the sum of visible origins is the denominator. The all-industry origin already contains its industry contributions. Never add the rows across views, add the same value across exporters, or combine them with BACI. The six industry choices cover only part of production. The 82 foreign origins exclude the exporter and regional residuals. Use OECD's published foreign total, which has broader coverage. Domestic content returning via another economy is still domestic by origin.

Display signed values without clipping. Zero can reflect rounding. Missing amounts remain unavailable. Suppress ratios with missing, zero or negative gross exports. Flag negative or above-total estimates for inspection. Rank available amounts from largest to smallest, breaking ties by code. Bars scale positive values to the largest in their own table. CSV blanks denote unavailable values. This accounting view models neither shock propagation nor substitution, inventories, geopolitical leverage or losses of output.

For German motor vehicle exports (C29), EXGR was 192,002.779 million USD. China across all source industries contributed 4,811.433 million (2.506%). Chinese electronics, computer and optical products (C26) contributed 356.852 million (0.186%), already included in that 2.506%.

## Economic blocs

How much merchandise moves between members, how much crosses the group boundary and which outside partners account for it? Choose one [fixed or custom roster](DATA_SOURCES.md#bloc-membership-v1), a year (2022–2024, provisional in 2024) and all merchandise or a [product selection](STRATEGIC_PRODUCTS.md). All amounts are recorded gross trade in current USD, CEPII BACI HS22 V202601. This view uses neither national accounts nor OECD estimates.

Use a set of members G. A directed sale goes from exporter to importer. Sum across selected HS22 codes once per distinct code, even when two baskets contain it. For all merchandise use the reviewed bilateral matrix. For a supplier p or destination q outside G:

| Result | Calculation |
| --- | --- |
| Internal | Sum sales from members to other members once. A sale in the reverse direction is a separate observation. A singleton has no internal international trade. |
| External imports from p | Sum sales by p to buyers in G. The denominator sums this amount over all outside suppliers. |
| External exports to q | Sum sales by sellers in G to q. The denominator sums this amount over all outside destinations. |
| Partner share | 100 × pooled partner amount / external total in that direction. |
| HHI and leading shares | Sum squared fractional partner shares (0–1 scale). Top one and top three sum the largest one or up to three shares. Rank by descending USD with ties ordered by code. |

Never add both sides of the internal sales ledger. Country percentages and HHI scores cannot be averaged to recover these group measures. Two groups share the same filters and are computed independently, including when one contains the other. Shared members are named. Do not add overlapping results. For example, an EU member outside the G7 can be an external supplier to the G7.

Verify annual coverage first. An unsupported member blocks results until removed. Inside the selected product scope, absent positive observations contribute no recorded amount. The interface identifies members missing a direction. A total with no observations and a ratio without a positive denominator are unavailable. Blank CSV amounts carry the same meaning. No record cannot establish independence. S19 remains an external residual partner including in HHI. The internal detail and external partner rows in the CSV are breakdowns of the totals.

### Independent 2024 check

For the EU 27, the original provisional BACI file gives USD 3,774,172,205,849 among members, USD 2,772,488,831,078 of external imports and USD 2,651,291,149,215 of external exports. China supplied USD 611,725,505,996, or 22.064% of external imports. Supplier HHI was 0.0829. For lithium-ion accumulators (850760), China's USD 24,915,345,180 divided by USD 28,812,978,598 gives 86.473%. This measures trade concentration. It cannot establish substitutability, cascading effects or economic losses.

With the original archive in data/raw, run `.venv\Scripts\python -m pytest tests/bloc_audit.py`. It checks the archive hash, excludes obsolete codebook rows (including historical Germany and Belgium-Luxembourg), reads the original export and import identifiers and converts thousands of USD with decimal arithmetic. Browser tests compare these reference figures to the displayed amounts and download.

## Recovery sensitivity

For the current scenario use the same affected annual amount, period reference, direction, product union, severity and duration as the main calculation. Repeat the direct model at 0%, 25%, 50%, 75%, 100% and the selected recovery, removing duplicates. Net = affected annual USD × months/12 × severity fraction × (1 − recovery fraction). The percentage divides by the same period reference. Unavailable flows remain unavailable even at full recovery. No probabilities, confidence intervals, forecasts or indirect effects. The separate CSV includes the encoded selected scenario and each tested rate.

## Country briefings

The selected profile year controls all sections. WDI covers 1960–2025 with gaps. History shows up to five years of goods-and-services openness. BACI 2022–2024 (2024 provisional) ranks the top three partners plus an optional named partner and computes HHI across all recorded partners including S19. The optional product or union shows the leading partner per direction with its own denominator. OECD TiVA 2026 covers 1995–2024 for 83 economies and ten activity choices. Use MAINLV exports and domestic and foreign content in current USD millions and MAINSH foreign content share only with positive gross exports. Keep model estimates separate from gross merchandise.

Opt into a current lab case only for a matching year and affected reporter. Show that country's row only, including the corresponding buyer row in bilateral cases. Include the original case in the shared link. UTC generation day is separate from observation dates. Missing amounts stay unavailable or blank. Links replay the selections against the then-current approved snapshot. Archive the PDF and CSV to retain figures. Browser settings affect pagination.
