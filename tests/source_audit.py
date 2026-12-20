"""Explicit integration checks for a downloaded candidate. See docs/DEVELOPMENT.md."""
import csv
from collections import defaultdict
from decimal import Decimal
import hashlib
import io
import json
import os
from pathlib import Path
from zipfile import ZipFile

import duckdb
import pytest

DATA = Path(os.environ["NEXUS_DATA"])
RAW = Path(os.environ.get("NEXUS_RAW", DATA.parent / "raw"))
MANIFEST = json.loads((DATA / "manifest.json").read_bytes())


def test_source_hashes():
    for name, metadata in MANIFEST["inputs"].items():
        with (RAW / name).open("rb") as file:
            assert hashlib.file_digest(file, "sha256").hexdigest() == metadata["sha256"]


def test_provider_crosswalk_and_products():
    refs = json.loads((DATA / "economies.json").read_bytes())
    _, countries = json.loads((RAW / "country.json").read_bytes())
    assert {k: v["name"] for k, v in refs.items() if "wdi" in v} == {
        c["id"]: c["name"] for c in countries if c["region"]["id"] != "NA"}
    with ZipFile(RAW / "BACI_HS22_V202601.zip") as archive:
        with io.TextIOWrapper(archive.open("country_codes_V202601.csv"), encoding="utf8") as f:
            areas = {int(r["country_code"]): r for r in csv.DictReader(f)}
        with io.TextIOWrapper(archive.open("product_codes_HS22_V202601.csv"), encoding="utf8") as f:
            products = {r["code"]: r["description"] for r in csv.DictReader(f)}
    for key, ref in refs.items():
        if "baci" in ref:
            area = areas[ref["baci"]]
            assert area["country_iso3"] == key and area["country_name"] == ref["baciName"]
    assert products == json.loads((DATA / "hs22.json").read_bytes())


def test_wdi_cells():
    # Bind codes independently of the pipeline's ordering and field definitions.
    codes = ("NY.GDP.MKTP.CD", "SP.POP.TOTL", "NY.GDP.PCAP.CD", "NY.GDP.MKTP.KD.ZG",
             "NE.EXP.GNFS.ZS", "NE.IMP.GNFS.ZS", "NE.TRD.GNFS.ZS",
             "TX.VAL.MRCH.CD.WT", "TM.VAL.MRCH.CD.WT")
    years = {year: json.loads((DATA / f"wdi-{year}.json").read_bytes())
             for year in MANIFEST["wdi"]["coverage"]}
    for index, code in enumerate(codes):
        with ZipFile(RAW / (code + ".zip")) as archive:
            name, = [n for n in archive.namelist() if n.startswith("API_")]
            with io.TextIOWrapper(archive.open(name), encoding="utf-8-sig") as f:
                for _ in range(4):
                    next(f)
                by_code = {r["Country Code"]: r for r in csv.DictReader(f)}
        for year, records in years.items():
            for key, values in records.items():
                row = by_code[key]
                assert row["Indicator Code"] == code
                raw = row[year]
                assert values[index] == (float(raw) if raw else None), (code, year, key)


@pytest.mark.parametrize("year", [2022, 2023, 2024])
def test_baci_directions_and_totals(year):
    # Re-read every original product row outside DuckDB and sum decimal thousands
    # by ordered pair before converting units. Preserve 490 in all denominators.
    refs = json.loads((DATA / "economies.json").read_bytes())
    numbers = {k: r["baci"] for k, r in refs.items() if "baci" in r}
    flows = json.loads((DATA / f"flows-{year}.json").read_bytes())
    expected = {(numbers[i], numbers[j]): usd for i, buyers in flows.items()
                for j, usd in buyers.items()}
    sums = defaultdict(Decimal)
    chapters = {"imports": defaultdict(Decimal), "exports": defaultdict(Decimal)}
    with ZipFile(RAW / "BACI_HS22_V202601.zip") as archive:
        with archive.open(f"BACI_HS22_Y{year}_V202601.csv") as f:
            assert next(f).strip() == b"t,i,j,k,v,q"
            for count, line in enumerate(f, 1):
                _, i, j, k, value, _ = line.split(b",")
                amount = Decimal(value.decode("ascii"))
                sums[i, j] += amount
                chapters["imports"][j, k[:2]] += amount
                chapters["exports"][i, k[:2]] += amount
    assert count == MANIFEST["baci"]["years"][str(year)]["flows"]
    assert {(int(i), int(j)): round(total * 1000) for (i, j), total in sums.items()} == expected
    parquet = DATA.parent / f"hs22-{year}.parquet"
    pairs = duckdb.execute("""
        SELECT exporter, importer, sum(usd), count(*) FROM read_parquet(?)
        WHERE year=? AND length(hs22)=6 GROUP BY exporter, importer
    """, [str(parquet), year]).fetchall()
    assert sum(n for _, _, _, n in pairs) == count
    assert {(i, j): usd for i, j, usd, _ in pairs} == expected
    published = json.loads((DATA / f"chapters-{year}.json").read_bytes())
    for direction, groups in chapters.items():
        assert {(int(i), k.decode("ascii")): round(v * 1000) for (i, k), v in groups.items()} == {
            (numbers[area], chapter): value for area, row in published[direction].items()
            for chapter, value in zip(published["chapters"], row, strict=True) if value is not None
        }
