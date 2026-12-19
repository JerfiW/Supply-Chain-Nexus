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
