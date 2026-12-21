"""Stage the distinct OECD TiVA 2026 industry-origin slice. No publication."""
import argparse
import csv
import datetime as dt
import json
import math
from pathlib import Path
from tempfile import TemporaryDirectory
from urllib.request import Request, urlopen

from .common import digest, require, write
from .tiva import AREAS, ROOT

SECTORS = ["C20", "C21", "C24", "C26", "C27", "C29"]
FLOW = "DSD_TIVA_EXGRVA@DF_EXGRVA"
PUBLIC = Path("frontend/public/data/tiva/index.json")


def queries():
    countries = "+".join(AREAS)
    for i in range(0, len(SECTORS), 2):
        pair = SECTORS[i:i+2]
        key = f"EXGRVA.{countries}.{'+'.join(SECTORS)}.{countries}.{'+'.join(pair)}.USD.A"
        url = ROOT + f"data/OECD.STI.PIE,{FLOW},1.2/{key}?startPeriod=2024&endPeriod=2024&format=csvfilewithlabels"
        yield pair[0]+".csv", pair, url


def parse(row, pair, meta):
    require(None not in row and None not in row.values() and row["STRUCTURE"] == "DATAFLOW"
            and row["STRUCTURE_ID"] == f"OECD.STI.PIE:{FLOW}(1.2)" and row["MEASURE"] == "EXGRVA"
            and "2026 edition" in row["STRUCTURE_NAME"] and row["ACTION"] == "I", "Wrong OECD release")
    require([row[k] for k in ("TIME_PERIOD", "FREQ", "UNIT_MEASURE", "UNIT_MULT")]
            == ["2024", "A", "USD", "6"], "Year or units changed")
    src, dst = row["VALUE_ADDED_SOURCE_AREA"], row["EXPORTING_AREA"]
    a, b = row["VALUE_ADDED_SOURCE_ACTIVITY"], row["EXPORTING_ACTIVITY"]
    require(a in SECTORS and b in pair and src in AREAS and dst in AREAS, "Unexpected dimension")
    require(meta["areas"][src] == row["Value added origin area"]
            and meta["areas"][dst] == row["Exporting area"]
            and meta["activities"][a] == row["Value added origin activity"]
            and meta["activities"][b] == row["Exporting activity"], "Review OECD labels")
    v = float(row["OBS_VALUE"])
    require(math.isfinite(v), "Missing or invalid estimate")
    return dst, b, src, a, v


def build(raw, out, retrieved):
    meta = json.loads(PUBLIC.read_bytes())
    blocks = {d: {b: {} for b in SECTORS} for d in AREAS}
    sources = {}
    for filename, pair, url in queries():
        path = raw/filename
        sources[filename] = dict(url=url, sha256=digest(path))
        with path.open(encoding="utf-8-sig", newline="") as f:
            for r in csv.DictReader(f, strict=True):
                dst, b, src, a, v = parse(r, pair, meta)
                entry = blocks[dst][b].setdefault(src, {})
                require(a not in entry, "Duplicate industry origin")
                entry[a] = v
    out.mkdir()
    files = {}
    for d, block in blocks.items():
        for sources_by_area in block.values():
            require(set(sources_by_area) == set(AREAS) and
                    all(set(row) == set(SECTORS) for row in sources_by_area.values()), "Coverage loss")
            del sources_by_area[d]  # Only cross-border relationships
        f = out/(d+".json")
        write(f, block)
        files["industry/"+f.name] = digest(f)
    write(out/"index.json", dict(files=files, sources=sources, year=2024, edition=2026,
          retrieved=retrieved.isoformat(), unit="million current USD", measure="EXGRVA",
          industries=SECTORS, areas=AREAS, credit="OECD (2026), TiVA 2026, Origin of value added in gross exports, OECD Data Explorer. Nexus extract. Pass OECD acknowledgement on in all sublicences."))


if __name__ == "__main__":
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("target", type=Path)
    p.add_argument("--raw", type=Path)
    p.add_argument("--retrieved", type=dt.date.fromisoformat)
    args = p.parse_args()
    require(not args.target.exists() and bool(args.raw) == bool(args.retrieved), "Use fresh target and date for replay")
    with TemporaryDirectory(dir=args.target.parent) as tmp:
        stage = Path(tmp)/"stage"
        stage.mkdir()
        raw = args.raw or stage/"raw"
        if not args.raw:
            raw.mkdir()
            for filename, _, url in queries():
                req = Request(url, headers={"User-Agent": "SupplyChainNexus/0.1 (local research; Python urllib)", "Accept": "*/*"})
                with urlopen(req, timeout=120) as response:
                    (raw/filename).write_bytes(response.read())
        build(raw, stage/"industry", args.retrieved or dt.datetime.now(dt.UTC).date())
        print("Industry index SHA-256", digest(stage/"industry/index.json"))
        stage.rename(args.target)
