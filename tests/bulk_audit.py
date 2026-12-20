"""Independent check of a staged public WDI candidate against its actual bulk input."""
import csv
import io
import json
import os
from pathlib import Path
from zipfile import ZipFile

from pipeline.common import digest


def test_bulk_candidate():
    folder = Path(os.environ.get("NEXUS_BULK", "data/processed/refresh"))
    data = folder / "data"
    manifest = json.loads((data/"manifest.json").read_bytes())
    raw = folder/"raw"/"WDI_CSV.zip"
    assert digest(raw) == manifest["inputs"][raw.name]["sha256"]
    keys = ["NY.GDP.MKTP.CD", "SP.POP.TOTL", "NY.GDP.PCAP.CD", "NY.GDP.MKTP.KD.ZG",
            "NE.EXP.GNFS.ZS", "NE.IMP.GNFS.ZS", "NE.TRD.GNFS.ZS", "TX.VAL.MRCH.CD.WT",
            "TM.VAL.MRCH.CD.WT"]
    years = {}
    for p in data.glob("*.json"):
        if p.name != "manifest.json":
            assert digest(p) == manifest["files"][p.name]
        if p.name.startswith("wdi-"):
            years[p.stem[4:]] = json.loads(p.read_bytes())
    assert set(years) == {str(y) for y in range(1960, 2026)}
    with ZipFile(raw) as z:
        with io.TextIOWrapper(z.open("WDICountry.csv"), encoding="utf-8-sig") as f:
            areas = {r["Country Code"]: r["Table Name"] for r in csv.DictReader(f) if r["Region"]}
        refs = json.loads((data/"economies.json").read_bytes())
        assert areas == {k: v["name"] for k,v in refs.items() if "wdi" in v}
        seen = set()
        with io.TextIOWrapper(z.open("WDICSV.csv"), encoding="utf-8-sig") as f:
            for row in csv.DictReader(f):
                area, key = row["Country Code"], row["Indicator Code"]
                if area in areas and key in keys:
                    assert (area,key) not in seen
                    seen.add((area,key))
                    for year, values in years.items():
                        assert values[area][keys.index(key)] == (float(row[year]) if row[year] else None)
        assert len(seen) == len(areas)*len(keys)
