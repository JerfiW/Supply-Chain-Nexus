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

def test_2024_exposure_source_denominators():
    """Cross-check the real worked example with decimal arithmetic on provider CSVs."""
    from decimal import Decimal

    raw = Path(os.environ.get("TIVA_RAW", "data/raw/phase5"))
    sectors = Path(os.environ.get("NEXUS_INDUSTRY_RAW", "data/raw/icio9"))

    def observation(path, **key):
        with path.open(encoding="utf-8-sig", newline="") as f:
            rows = [r for r in csv.DictReader(f) if r["TIME_PERIOD"] == "2024" and
                    all(r[column] == value for column, value in key.items())]
        assert len(rows) == 1
        r = rows[0]
        assert r["FREQ"] == "A" and "2026 edition" in r["STRUCTURE_NAME"]
        assert (r["UNIT_MEASURE"], r["UNIT_MULT"]) == (
            ("PT_EXGR", "0") if path.name == "MAINSH.csv" else ("USD", "6"))
        return Decimal(r["OBS_VALUE"])

    world = dict(REF_AREA="DEU", ACTIVITY="C29", COUNTERPART_AREA="W")
    origin = dict(EXPORTING_AREA="DEU", EXPORTING_ACTIVITY="C29",
                  VALUE_ADDED_SOURCE_AREA="CHN", MEASURE="EXGRVA")
    gross = observation(raw/"MAINLV.csv", **world, MEASURE="EXGR")
    assert gross == Decimal("192002.779")
    assert observation(raw/"MAINLV.csv", **world, MEASURE="EXGR_FVA") == Decimal("43997.971")
    assert observation(raw/"MAINSH.csv", **world, MEASURE="EXGR_FVA") == Decimal("22.915")
    total = observation(raw/"EXGRVA.csv", **origin, VALUE_ADDED_SOURCE_ACTIVITY="_T")
    part = observation(sectors/"C27.csv", **origin, VALUE_ADDED_SOURCE_ACTIVITY="C26")
    assert (total, part) == (Decimal("4811.433"), Decimal("356.852"))
    assert round(100 * total / gross, 3) == Decimal("2.506")
    assert round(100 * part / gross, 3) == Decimal("0.186")
    assert observation(raw/"MAINLV.csv", REF_AREA="BRN", ACTIVITY="C29",
                       COUNTERPART_AREA="W", MEASURE="EXGR") == 0
    assert observation(sectors/"C27.csv", EXPORTING_AREA="FRA", EXPORTING_ACTIVITY="C29",
                       VALUE_ADDED_SOURCE_AREA="ISL", VALUE_ADDED_SOURCE_ACTIVITY="C20",
                       MEASURE="EXGRVA") == Decimal("-0.002")
