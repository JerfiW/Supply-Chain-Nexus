"""Independent comparison with captured OECD records, including metadata and units."""
import csv
import json
import os
from pathlib import Path

from pipeline.common import digest


def test_oecd_source():
    raw = Path(os.environ["TIVA_RAW"])
    base = Path(os.environ.get("TIVA_DATA", "frontend/public/data/tiva"))
    index = json.loads((base/"index.json").read_bytes())
    for name, source in index["sources"].items():
        assert digest(raw/name) == source["sha256"]
    data = {c: json.loads((base/(c+".json")).read_bytes()) for c in index["areas"]}
    cells = set()
    for flow in ("MAINLV","MAINSH","EXGRVA"):
        with (raw/(flow+".csv")).open(encoding="utf-8-sig") as stream:
            for r in csv.DictReader(stream):
                assert r["STRUCTURE_ID"] == f"OECD.STI.PIE:DSD_TIVA_{flow}@DF_{flow}(1.2)"
                assert r["FREQ"] == "A" and "2026 edition" in r["STRUCTURE_NAME"]
                unit = ("PT_EXGR","0") if flow == "MAINSH" else ("USD","6")
                assert (r["UNIT_MEASURE"],r["UNIT_MULT"]) == unit
                year = int(r["TIME_PERIOD"])
                if flow == "EXGRVA":
                    c, act = r["EXPORTING_AREA"],r["EXPORTING_ACTIVITY"]
                    key = r["VALUE_ADDED_SOURCE_AREA"]
                    assert year == 2024 and r["VALUE_ADDED_SOURCE_ACTIVITY"] == "_T"
                    assert r["MEASURE"] == "EXGRVA"
                    assert data[c]["origins"][act][key] == float(r["OBS_VALUE"])
                else:
                    c,act = r["REF_AREA"],r["ACTIVITY"]
                    assert r["COUNTERPART_AREA"] == "W" and 1995 <= year <= 2024
                    assert index["activities"][act] == r["Economic activity"]
                    key = {"EXGR":0,"EXGR_DVA":1,"EXGR_FVA":2,"FFD_DVA":3}[r["MEASURE"]]
                    if flow == "MAINSH":
                        assert key == 2
                        key = 4
                    assert data[c]["series"][act][year-1995][key] == float(r["OBS_VALUE"])
                cells.add((c,act,year,key))
    assert len(cells) == 83 * 10 * (30 * 5 + 83)
