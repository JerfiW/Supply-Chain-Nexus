# Measurement and validation

Use [annual observations and credits](DATA_SOURCES.md) for the same reporting economy and calendar year. Null means unavailable. A reported zero remains zero. No interpolation, backfilling, mirroring or adjustment for inflation is applied.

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
