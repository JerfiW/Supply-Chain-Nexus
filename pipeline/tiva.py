"""Collect a separate TiVA candidate or replay a captured OECD SDMX export."""
import argparse
import csv
import datetime as dt
import math
import xml.etree.ElementTree as ET
from pathlib import Path
from tempfile import TemporaryDirectory
from urllib.request import Request, urlopen

from .common import digest, require, write

AREAS = """AGO ARE ARG AUS AUT BEL BGD BGR BLR BRA BRN CAN CHE CHL CHN CIV CMR COD COL CRI CYP CZE
DEU DNK EGY ESP EST FIN FRA GBR GRC HKG HRV HUN IDN IND IRL ISL ISR ITA JOR JPN KAZ KEN KHM KOR LAO
LTU LUX LVA MAR MEX MLT MMR MUS MYS NGA NLD NOR NZL PAK PER PHL POL PRT ROU RUS SAU SEN SGP STP SVK
SVN SWE THA TUN TUR TWN UKR USA VNM ZAF ZMB""".split()
ACT = "_T A B C C20 C21 C24 C26 C27 C29".split()
METRICS = ["EXGR", "EXGR_DVA", "EXGR_FVA", "FFD_DVA", "EXGR_FVA@PT_EXGR"]
ROOT = "https://sdmx.oecd.org/sti-public/rest/"
BASE = ["MEASURE", "REF_AREA", "ACTIVITY", "COUNTERPART_AREA", "UNIT_MEASURE", "FREQ"]
ORIGIN = ["MEASURE", "VALUE_ADDED_SOURCE_AREA", "VALUE_ADDED_SOURCE_ACTIVITY", "EXPORTING_AREA",
          "EXPORTING_ACTIVITY", "UNIT_MEASURE", "FREQ"]


def urls():
    areas = "+".join(AREAS)
    act = "+".join(ACT)
    keys = {
        "MAINLV": f"EXGR+EXGR_DVA+EXGR_FVA+FFD_DVA.{areas}.{act}.W.USD.A",
        "MAINSH": f"EXGR_FVA.{areas}.{act}.W.PT_EXGR.A",
        "EXGRVA": f"EXGRVA.{areas}._T.{areas}.{act}.USD.A",
    }
    result = {}
    for key, selection in keys.items():
        flow = f"DSD_TIVA_{key}@DF_{key}"
        start = 2024 if key == "EXGRVA" else 1995
        result[key+".xml"] = ROOT + f"dataflow/OECD.STI.PIE/{flow}/1.2?references=all"
        result[key+".csv"] = (ROOT + f"data/OECD.STI.PIE,{flow},1.2/{selection}"
                             f"?startPeriod={start}&endPeriod=2024&format=csvfilewithlabels")
    return result


def validate(row):
    require(len(row) == 5 and all(v is not None and math.isfinite(v) for v in row), "Incomplete TiVA")
    gross, domestic, foreign, _, share = row
    tolerance = 0.002 + 0.0001 * gross
    require(gross >= 0 and abs(gross-domestic-foreign) <= tolerance, "TiVA components")
    # Compare in USD millions. Small published gross values can round to zero.
    require(abs(gross * share / 100 - foreign) <= tolerance, "TiVA share")


def build(raw, out, date):
    records = {c: {a: [[None]*5 for _ in range(30)] for a in ACT} for c in AREAS}
    origins = {c: {a: {} for a in ACT} for c in AREAS}
    labels = {}
    names = {}
    for key in ("MAINLV", "MAINSH", "EXGRVA"):
        structure = ET.parse(raw / (key+".xml"))
        flow = f"DSD_TIVA_{key}@DF_{key}"
        matches = [e for e in structure.findall(".//{*}Dataflow") if e.get("id") == flow]
        require(len(matches) == 1 and matches[0].get("agencyID") == "OECD.STI.PIE"
                and matches[0].get("isFinal") == "true", "Review TiVA agency or status")
        ref = matches[0]
        require(ref.get("version") == "1.2" and ref.get("id") == flow and
                "2026 edition" in ref.findtext("{*}Name"), "TiVA edition changed")
        dims = [e.get("id") for e in structure.findall(".//{*}Dimension")]
        require(dims == (ORIGIN if key == "EXGRVA" else BASE), "TiVA dimensions changed")
        with (raw / (key+".csv")).open(encoding="utf-8-sig", newline="") as f:
            for r in csv.DictReader(f, strict=True):
                require(None not in r and None not in r.values() and r["ACTION"] == "I"
                        and r["STRUCTURE"] == "DATAFLOW", "Incomplete or changed TiVA export")
                require(r["STRUCTURE_ID"] == f"OECD.STI.PIE:{flow}(1.2)" and
                        "2026 edition" in r["STRUCTURE_NAME"] and r["FREQ"] == "A", "Wrong flow")
                unit = ("PT_EXGR", "0") if key == "MAINSH" else ("USD", "6")
                require((r["UNIT_MEASURE"], r["UNIT_MULT"]) == unit, "Unexpected TiVA unit")
                value = float(r["OBS_VALUE"])
                year = int(r["TIME_PERIOD"])
                require(math.isfinite(value) and 1995 <= year <= 2024, "Invalid TiVA cell")
                if key == "EXGRVA":
                    dest = origins[r["EXPORTING_AREA"]][r["EXPORTING_ACTIVITY"]]
                    origin = r["VALUE_ADDED_SOURCE_AREA"]
                    require(year == 2024 and origin in records and origin not in dest and
                            r["VALUE_ADDED_SOURCE_ACTIVITY"] == "_T" and r["MEASURE"] == key,
                            "Review origins")
                    dest[origin] = value
                else:
                    code, act = r["REF_AREA"], r["ACTIVITY"]
                    require(code in AREAS and act in ACT and
                            names.get(code, r["Reference area"]) == r["Reference area"] and
                            labels.get(act, r["Economic activity"]) == r["Economic activity"],
                            "Review TiVA crosswalk")
                    names[code] = r["Reference area"]
                    labels[act] = r["Economic activity"]
                    row = records[code][act][year - 1995]
                    measure = r["MEASURE"]
                    require(r["COUNTERPART_AREA"] == "W" and
                            measure in (["EXGR_FVA"] if key == "MAINSH" else METRICS[:4]), "Wrong series")
                    index = 4 if key == "MAINSH" else METRICS.index(measure)
                    require(row[index] is None, "Duplicate TiVA value")
                    row[index] = value
    out.mkdir()
    files = {}
    for code, sector in records.items():
        for act, rows in sector.items():
            for row in rows:
                validate(row)
            parts = origins[code][act]
            require(parts.keys() == records.keys() and parts[code] == rows[-1][1], "Origin mismatch")
        path = out / (code+".json")
        write(path, dict(series=sector, origins=origins[code]))
        files[code] = digest(path)
    write(out/"index.json", dict(edition=2026, start=1995, end=2024, retrieved=date.isoformat(),
          measures=METRICS, areas=names, activities=labels, files=files,
          sources={k: dict(url=u, sha256=digest(raw/k)) for k, u in urls().items()}))


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("target", type=Path)
    mode = parser.add_mutually_exclusive_group(required=True)
    mode.add_argument("--fetch", action="store_true")
    mode.add_argument("--raw", type=Path)
    parser.add_argument("--retrieved", type=dt.date.fromisoformat)
    args = parser.parse_args()
    require(not args.target.exists(), "Use a new candidate folder")
    require(args.fetch or args.retrieved, "Record original retrieval date")
    with TemporaryDirectory(dir=args.target.parent) as temp:
        folder = Path(temp) / "candidate"
        folder.mkdir()
        raw = args.raw
        if args.fetch:
            raw = folder / "raw"
            raw.mkdir()
            for name, url in urls().items():
                req = Request(url, headers={"User-Agent": "SupplyChainNexus/0.1 (local research; Python urllib)",
                                            "Accept": "*/*"})
                with urlopen(req, timeout=100) as response:
                    (raw/name).write_bytes(response.read())
        build(raw, folder/"tiva", dt.date.today() if args.fetch else args.retrieved)
        folder.rename(args.target)
