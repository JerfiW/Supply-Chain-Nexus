"""Explicit independent comparison with retained, labelled provider downloads."""
import csv
import hashlib
import json
import os
from pathlib import Path


def test_provider_industry_rows():
    raw = Path(os.environ.get("NEXUS_INDUSTRY_RAW", "data/raw/icio9"))
    root = Path("frontend/public/data/industry")
    meta = json.loads((root/"index.json").read_bytes())
    exports = {k: json.loads((root/(k+".json")).read_bytes()) for k in meta["areas"]}
    seen = set()
    for filename, src in meta["sources"].items():
        file = raw/filename
        assert hashlib.sha256(file.read_bytes()).hexdigest() == src["sha256"]
        with file.open(encoding="utf-8-sig", newline="") as stream:
            rows = csv.reader(stream, strict=True)
            headers = next(rows)
            assert headers[6:15:2] == ["VALUE_ADDED_SOURCE_AREA", "VALUE_ADDED_SOURCE_ACTIVITY",
                                      "EXPORTING_AREA", "EXPORTING_ACTIVITY", "UNIT_MEASURE"]
            for r in rows:
                assert r[1] == "OECD.STI.PIE:DSD_TIVA_EXGRVA@DF_EXGRVA(1.2)"
                assert (r[4], r[14], r[16], r[18], r[22]) == ("EXGRVA", "USD", "A", "2024", "6")
                if r[6] != r[10]:
                    key = r[10], r[12], r[6], r[8]
                    assert key not in seen
                    assert float(r[20]) == exports[r[10]][r[12]][r[6]][r[8]]
                    seen.add(key)
    assert len(seen) == 83 * 82 * 6 * 6
