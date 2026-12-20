"""Independent decimal check of the two browser examples against original BACI rows."""
import os
from decimal import Decimal
from pathlib import Path
from zipfile import ZipFile

import pytest


@pytest.mark.parametrize("year,product,seller,buyer,demand,flow,total,fraction,expected", [
    (2024, b"850760", b"156", b"276", False, 12523659470, 22894031789, "0.35", "4383280814.50"),
    (2023, b"870380", b"276", b"826", True, 5278558904, 41563657760, "0.15", "791783835.60"),
])
def test_original_product_flow(year, product, seller, buyer, demand, flow, total, fraction, expected):
    raw = Path(os.environ.get("NEXUS_RAW", "data/raw"))
    edge = book = Decimal(0)
    with ZipFile(raw / "BACI_HS22_V202601.zip") as archive:
        pattern = b"," + product + b","
        with archive.open(f"BACI_HS22_Y{year}_V202601.csv") as rows:
            for row in rows:
                if pattern not in row:
                    continue
                _, i, j, k, v, _ = row.split(b",")
                if k != product:
                    continue
                usd = Decimal(v.decode()) * 1000
                if i == seller and j == buyer:
                    edge += usd
                if (i == seller if demand else j == buyer):
                    book += usd
    # Mirror tiny source representation noise only at the comparison boundary.
    assert abs(edge - flow) < Decimal("0.0001")
    assert abs(book - total) < Decimal("0.0001")
    assert (edge * Decimal(fraction)).quantize(Decimal("0.01")) == Decimal(expected)
