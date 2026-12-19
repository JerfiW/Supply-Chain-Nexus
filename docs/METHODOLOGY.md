# Partner concentration
For one reporting economy, year, direction, product scope and currency valuation, aggregate once per partner. Exclude overlapping totals and mirror duplicates. With complete nonnegative amounts x and positive sum T, HHI = Σ(x/T)². A monopoly gives 1 and four equal partners give 0.25. This describes concentration alone. It cannot establish political leverage.

models/concentration.py rejects negative or nonfinite inputs and returns None for empty, missing or zero-total series. Callers must verify coverage because absent rows cannot be inferred. Tests use synthetic amounts. No observed estimates are displayed.
