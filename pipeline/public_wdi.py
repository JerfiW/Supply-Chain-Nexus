"""Stage the public WDI layer from a reviewed DataBank bulk file, independent of the API."""
import argparse
import csv
import io
import json
import math
from pathlib import Path
from datetime import date
from zipfile import ZipFile

from .common import digest, reference, require, write
from .wdi import SERIES, amount, derive

URL = "https://databank.worldbank.org/data/download/WDI_CSV.zip"
BASE = Path("frontend/public/data")


def table(z, name):
    with z.open(name + ".csv") as stream:
        reader = csv.DictReader(io.TextIOWrapper(stream, encoding="utf-8-sig", newline=""), strict=True)
        require(reader.fieldnames and len(set(reader.fieldnames)) == len(reader.fieldnames),
                "Empty or duplicate WDI headers")
        yield from reader


def stage(source, target, *, updated=None):
    """Default is exact replay. Supply a verified source date for a review candidate."""
    reviewing = updated is not None
    manifest = json.loads((BASE / "manifest.json").read_bytes())
    expected = manifest["wdi"]
    if reviewing:
        require(date.fromisoformat(expected["updated"]) <= updated <= date.today(),
                "Older or future WDI release")
        expected["updated"] = updated.isoformat()
    years = list(expected["coverage"])
    current = {y: json.loads((BASE / f"wdi-{y}.json").read_bytes()) for y in years}
    metadata = {}
    codes = {code: field for field, (code, _) in SERIES.items()}
    refs = json.loads((BASE / "economies.json").read_bytes())
    with ZipFile(source) as z:
        require(len(set(z.namelist())) == len(z.namelist()) and
                sum(f.file_size for f in z.infolist()) < 1_500_000_000, "Review WDI archive")
        areas = {}
        for r in table(z, "WDICountry"):
            if r["Region"]:
                require(r["Country Code"] not in areas, "Duplicate WDI economy")
                areas[r["Country Code"]] = r["Table Name"]
        require(areas.keys() == {k for k, v in refs.items() if "wdi" in v}, "Area coverage changed")
        for code, name in areas.items():
            baci = {k: v for k, v in refs[code].items() if k.startswith("baci")}
            refs[code] = {**reference(code, name), "wdi": code, **baci}
        for r in table(z, "WDISeries"):
            code = r["Series Code"]
            if code in codes:
                field = codes[code]
                unit = "Unit" if field == "population" else "%" if field.endswith("Pct") else "current US$"
                require(field not in metadata and r["Unit of measure"] == unit and
                        r["Periodicity"] == "Annual", "Duplicate WDI series or changed units")
                require(r["License Type"] == "CC BY-4.0" and
                        r["Source"] == expected["series"][field]["source"], "Review rights or credit")
                metadata[field] = dict(code=code, label=SERIES[field][1], source=r["Source"],
                                       license=r["License Type"],
                                       url="https://data.worldbank.org/indicator/" + code)
        require(metadata.keys() == SERIES.keys(), "Missing credits")
        data = {}
        for r in table(z, "WDICSV"):
            code, key = r["Indicator Code"], r["Country Code"]
            if code in codes and key in areas:
                field = codes[code]
                require(list(r)[:4] == ["Country Name", "Country Code", "Indicator Name", "Indicator Code"]
                        and None not in r.values(), "Incomplete WDI row")
                require((key, field) not in data and r["Indicator Name"] == SERIES[field][1]
                        and list(r)[4:] == years, "Changed indicator or years")
                data[key, field] = [amount(field, r[y]) for y in years]
    require(len(data) == len(areas) * len(SERIES), "Missing WDI economy or series")
    output = {}
    for i, y in enumerate(years):
        annual = {}
        for key in areas:
            values = {field: data[key, field][i] for field in SERIES}
            x, m, t = (values[k] for k in ("exportsPct", "importsPct", "tradePct"))
            if None not in (x, m, t):
                require(math.isclose(x + m, t, abs_tol=1e-7), "WDI trade identity")
            if not reviewing:
                for a, b in zip(values.values(), current[y][key][:len(SERIES)], strict=True):
                    require(a == b or (a is not None and b is not None and
                            math.isclose(a, b, rel_tol=1e-10, abs_tol=1e-8)), "Review revised data")
            annual[key] = [*values.values(), *derive(values)]
        counts = [sum(v is not None for v in col) for col in zip(*annual.values(), strict=True)]
        for name, old, new in zip(expected["columns"], expected["coverage"][y], counts, strict=True):
            require(new >= old * 0.95, f"Coverage loss in {y} {name}: {old} to {new}")
        expected["coverage"][y] = counts
        output[f"wdi-{y}.json"] = annual
    output["economies.json"] = refs
    manifest["inputs"] = {k: v for k, v in manifest["inputs"].items() if k.startswith("BACI_")}
    manifest["inputs"]["WDI_CSV.zip"] = dict(url=URL, sha256=digest(source))
    expected["series"] = metadata
    target.mkdir()
    for name, content in output.items():
        write(target / name, content)
        manifest["files"][name] = digest(target / name)
    write(target / "manifest.json", manifest, pretty=True)
    print(len(areas), "economies,", len(data)*len(years), "series cells checked, including gaps")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("source", type=Path)
    parser.add_argument("target", type=Path)
    args = parser.parse_args()
    stage(args.source, args.target)
