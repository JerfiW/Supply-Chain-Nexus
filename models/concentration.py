from math import fsum, isfinite


def hhi(values: list[float | None]) -> float | None:
    """Compute concentration from complete, nonnegative partner totals."""
    if any(v is None for v in values):
        return None
    amounts = [v for v in values if v is not None]
    if any(not isfinite(v) or v < 0 for v in amounts):
        raise ValueError("Expected finite nonnegative amounts")
    total = fsum(amounts)
    return fsum((v / total) ** 2 for v in amounts) if total else None
