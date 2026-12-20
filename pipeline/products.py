"""Pack annual HS22 USD edges by heading. Run after the BACI candidate checks."""
import argparse
import gzip
import json
import time
from pathlib import Path
from tempfile import TemporaryDirectory

import duckdb

from .baci import YEARS, ARCHIVE, SHA256
from .common import digest, require, write


def build(source, out):
    data = source / "data"
    meta = json.loads((data / "manifest.json").read_bytes())
    require(meta["inputs"][ARCHIVE]["sha256"] == SHA256, "Review BACI version")
    for name in ["economies.json", "hs22.json"]:
        require(digest(data / name) == meta["files"][name], "Source mismatch")
    refs = json.loads((data / "economies.json").read_bytes())
    areas = sorted(key for key, r in refs.items() if "baci" in r)
    ids = {refs[key]["baci"]: i for i, key in enumerate(areas)}
    require(len(ids) == len(areas) <= 256, "Check area indexing")
    codes = json.loads((data / "hs22.json").read_bytes())
    counts = {key: [0] * len(YEARS) for key in codes}
    totals = [0] * len(YEARS)
    files = {}
    paths = [str(source / f"hs22-{yr}.parquet") for yr in YEARS]

    def flush(heading, rows):
        # Transpose the eight byte lanes for compression. No rounding or float casts.
        block = b"".join(rows[k::8] for k in range(8))
        target = out / (heading + ".bin")
        target.write_bytes(gzip.compress(block, compresslevel=5, mtime=0))
        files[heading] = digest(target)

    with duckdb.connect(config={"threads": 3, "memory_limit": "2GB"}) as db:
        db.execute("""
            SELECT hs22, year, exporter, importer, usd
            FROM read_parquet(?) ORDER BY 1,2,3,4
        """, [paths])
        rows = bytearray()
        heading = None
        while batch := db.fetchmany(65536):
            for code, year, seller, buyer, usd in batch:
                if heading != code[:4]:
                    if heading:
                        flush(heading, rows)
                    rows = bytearray()
                    heading = code[:4]
                i = year - YEARS[0]
                if not 0 <= i < len(YEARS) or seller == buyer or usd <= 0:
                    raise ValueError("Invalid product record")
                counts[code][i] += 1
                totals[i] += usd
                rows.append(ids[seller])
                rows.append(ids[buyer])
                rows.extend(usd.to_bytes(6, 'little'))
        if heading:
            flush(heading, rows)
    for i, year in enumerate(YEARS):
        expected = meta["baci"]["years"][str(year)]
        require(totals[i] == expected["usd"] and
                sum(v[i] for v in counts.values()) == expected["flows"], "Annual totals differ")
    write(out / 'index.json', dict(schema=1, years=YEARS, areas=areas, counts=counts,
                                   files=files, archive=SHA256, dictionary=meta["files"]["hs22.json"]))
    print(len(files), "headings,", sum(p.stat().st_size for p in out.iterdir()), "bytes")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("source", type=Path, help="Candidate directory containing annual Parquet and data/")
    args = parser.parse_args()
    target = args.source / "data" / "products"
    require(not target.exists(), "Use a fresh candidate")
    start = time.monotonic()
    with TemporaryDirectory(dir=args.source) as tmp:
        staging = Path(tmp) / "products"
        staging.mkdir()
        build(args.source, staging)
        staging.rename(target)
    print(f"Packed in {time.monotonic()-start:.1f}s")
