"""Independent product-level reconciliation. Set NEXUS_DATA as for source_audit."""
import gzip
import json
import os
from collections import defaultdict
from decimal import Decimal
from pathlib import Path
from zipfile import ZipFile

import duckdb

DATA = Path(os.environ["NEXUS_DATA"])
RAW = Path(os.environ.get("NEXUS_RAW", DATA.parent / "raw"))


def test_every_edge_against_parquet():
    index = json.loads((DATA / "products/index.json").read_bytes())
    refs = json.loads((DATA / "economies.json").read_bytes())
    ids = [refs[c]["baci"] for c in index["areas"]]
    with duckdb.connect(config={"threads": 3, "memory_limit": "2GB"}) as db:
        # Iterate independently in product order. Verify every seller, buyer, year and dollar.
        db.execute("""SELECT hs22, year, exporter, importer, usd FROM read_parquet(?)
                      ORDER BY hs22, year, exporter, importer""", [str(DATA.parent / 'hs22-*.parquet')])
        def stream():
            while batch := db.fetchmany(50000):
                yield from batch
        source = stream()
        for h in sorted(index["files"]):
            block = gzip.decompress((DATA / "products" / (h + ".bin")).read_bytes())
            n = len(block) // 8
            pos = 0
            for code, counts in sorted(index["counts"].items()):
                if code[:4] != h:
                    continue
                for year, count in zip([2022, 2023, 2024], counts, strict=True):
                    for j in range(pos, pos + count):
                        actual = code, year, ids[block[j]], ids[block[n+j]], int.from_bytes(block[2*n+j::n], "little")
                        if next(source) != actual:
                            raise AssertionError(actual)
                    pos += count
            assert pos * 8 == len(block)
        assert next(source, None) is None


def test_raw_battery_example():
    # Separate scan without any application parser, joins or parquet.
    incoming = defaultdict(Decimal)
    outgoing = defaultdict(Decimal)
    with ZipFile(RAW / "BACI_HS22_V202601.zip") as archive:
        with archive.open("BACI_HS22_Y2024_V202601.csv") as f:
            for line in f:
                if b",850760," in line:
                    year, i, j, hs, value, _ = line.split(b",")
                    if hs == b"850760":
                        amount = Decimal(value.decode()) * 1000
                        if j == b"276":
                            incoming[i] += amount
                        if i == b"276":
                            outgoing[j] += amount
    assert incoming[b"156"] == 12523659470
    assert outgoing[b"156"] == 372998615
    # Original CSV has sub-microdollar representation noise after conversion.
    assert abs(sum(incoming.values()) - 22894031789) < Decimal("0.0001")
    assert abs(sum(outgoing.values()) - 4793654529) < Decimal("0.0001")
