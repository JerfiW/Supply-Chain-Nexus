"""CEPII BACI HS22. Preserve directed trade and the provider's own codebook."""
import re
import shutil
from collections import defaultdict
from tempfile import TemporaryDirectory
from pathlib import Path
from zipfile import ZipFile

import duckdb

from models.concentration import hhi
from .common import digest, reference, require, rows, write

ARCHIVE = "BACI_HS22_V202601.zip"
URL = "https://www.cepii.fr/DATA_DOWNLOAD/baci/data/" + ARCHIVE
PAGE = "https://www.cepii.fr/CEPII/en/bdd_modele/bdd_modele_item.asp?id=37"
SHA256 = "376f9b4cda53710a580f347b9bae69c5fb16911d0ae19b50896c109bd5dfb1f7"
YEARS = (2022, 2023, 2024)


def codebooks(archive, refs, version="V202601"):
    header, *countries = rows(archive, "country_codes_"+version)
    require(header == ["country_code", "country_name", "country_iso2", "country_iso3"],
            "Unexpected BACI country table")
    mapping = {}
    for number, name, _, key in countries:
        if "(..." in name or number in {"697", "849"}:
            continue  # historical entities and unused codes never alias active ones
        item = reference(key, name)
        require(item["iso3"] or (number, key) == ("490", "S19"), f"Review BACI code {key}")
        entry = refs.setdefault(key, item)
        require(int(number) not in mapping and "baci" not in entry, f"Duplicate {key}")
        entry.update(baci=int(number), baciName=name)
        mapping[int(number)] = key
    header, *products = rows(archive, "product_codes_HS22_"+version)
    require(header == ["code", "description"], "Unexpected HS22 schema")
    lookup = {}
    for code, name in products:
        require(re.fullmatch("[0-9]{6}", code) and code not in lookup and name.strip(),
                f"Invalid HS22 product {code}")
        lookup[code] = name
    return mapping, lookup


def aggregate(db, source, year, mapping, products, parquet):
    with source.open("rb") as f:
        require(f.readline().strip() == b"t,i,j,k,v,q", "Unexpected BACI fields")
    db.execute("""
        CREATE OR REPLACE TABLE flows AS
        SELECT t AS year, i AS exporter, j AS importer, k AS hs22,
               v * 1000 AS dollars, q AS tonnes
        FROM read_csv(?, header=true, columns={
            't':'INTEGER','i':'INTEGER','j':'INTEGER','k':'VARCHAR','v':'DOUBLE','q':'DOUBLE'})
    """, [str(source)])
    total, invalid, unique = db.execute("""
        SELECT count(*), count(*) FILTER (WHERE
            year IS DISTINCT FROM ? OR exporter IS NULL OR importer IS NULL OR exporter=importer
            OR hs22 IS NULL OR dollars IS NULL OR NOT isfinite(dollars) OR dollars<=0
            OR abs(dollars-round(dollars))>0.0001 OR round(dollars)<1
            OR (tonnes IS NOT NULL AND (NOT isfinite(tonnes) OR tonnes<0))),
            count(DISTINCT (exporter, importer, hs22))
        FROM flows
    """, [year]).fetchone()
    require(total and not invalid and total == unique, f"{year}: {invalid} invalid, {total-unique} duplicate flows")
    unknown = {r[0] for r in db.execute("SELECT DISTINCT hs22 FROM flows").fetchall()} - products.keys()
    require(not unknown, f"Unmapped HS22 codes {sorted(unknown)[:5]}")
    pairs = db.execute("""
        SELECT exporter, importer, sum(round(dollars)::BIGINT)
        FROM flows GROUP BY exporter, importer ORDER BY exporter, importer
    """).fetchall()
    edges = {}
    for i, j, usd in pairs:
        require(i in mapping and j in mapping, f"Unmapped BACI endpoint {i} to {j}")
        edges.setdefault(mapping[i], {})[mapping[j]] = usd
    db.execute("""
        COPY (SELECT year, exporter, importer, hs22, round(dollars)::BIGINT AS usd, tonnes
              FROM flows) TO ? (FORMAT PARQUET, COMPRESSION ZSTD)
    """, [str(parquet)])
    return total, edges


def composition(db, mapping, products, edges):
    chapters = sorted({code[:2] for code in products})
    result = {"chapters": chapters}
    for side, field in (("imports", "importer"), ("exports", "exporter")):
        totals = defaultdict(int)
        for seller, buyers in edges.items():
            for buyer, usd in buyers.items():
                totals[buyer if side == "imports" else seller] += usd
        # Positive records only. An absent chapter has no observed value.
        values = {key: [None] * len(chapters) for key in totals}
        for number, chapter, usd in db.execute(f"""
            SELECT {field}, left(hs22, 2), sum(round(dollars)::BIGINT)
            FROM flows GROUP BY 1, 2
        """).fetchall():
            values[mapping[number]][chapters.index(chapter)] = usd
        for key, row in values.items():
            require(sum(filter(None, row)) == totals[key], f"Chapter mismatch: {key} {side}")
        result[side] = values
    return result


def concentration(edges):
    incoming = defaultdict(dict)
    for seller, buyers in edges.items():
        for buyer, value in buyers.items():
            incoming[buyer][seller] = value
    return {key: {"supplierHhi": hhi(list(incoming.get(key, {}).values())),
                  "marketHhi": hhi(list(edges.get(key, {}).values()))}
            for key in incoming.keys() | edges.keys()}


def validate_edition(archive):
    """Only one reviewed HS edition and one file per observed year."""
    names = archive.namelist()
    flows = [n for n in names if n.startswith("BACI_")]
    expected = [f"BACI_HS22_Y{y}_V202601.csv" for y in YEARS]
    require(len(set(names)) == len(names) and sorted(flows) == expected, "Review BACI years or edition")
    note = archive.read("Readme.txt").decode("utf8")
    for text in ("Version: 202601", "Release Date: 2026 01 22", "Values in thousand USD"):
        require(text in note, "Review BACI release or units")


def build(raw, out, refs):
    path = raw / ARCHIVE
    require(digest(path) == SHA256, "Unexpected BACI archive. Check the release before updating.")
    stats = {}
    with ZipFile(path) as archive, duckdb.connect(config={"threads": 3, "memory_limit": "2GB"}) as db:
        validate_edition(archive)
        mapping, products = codebooks(archive, refs)
        write(out / "hs22.json", products)
        for year in YEARS:
            print(f"Validating HS22 {year}", flush=True)
            with TemporaryDirectory(dir=out.parent) as folder:
                source = Path(folder) / "flows.csv"
                with archive.open(f"BACI_HS22_Y{year}_V202601.csv") as stream, source.open("wb") as f:
                    shutil.copyfileobj(stream, f)
                total, edges = aggregate(db, source, year, mapping, products,
                                         out.parent / f"hs22-{year}.parquet")
            summaries = concentration(edges)
            absent = sorted(set(mapping.values()) - summaries.keys())
            require(absent == ["MYT"] and total > 9_000_000, f"Review {year} coverage: {absent}")
            stats[str(year)] = {"flows": total, "pairs": sum(map(len, edges.values())),
                                "absent": absent, "usd": sum(sum(b.values()) for b in edges.values())}
            write(out / f"flows-{year}.json", edges)
            write(out / f"hhi-{year}.json", summaries)
            write(out / f"chapters-{year}.json", composition(db, mapping, products, edges))
    return {"years": stats, "classification": "HS22", "products": len(products),
            "economies": len(mapping), "updated": "2026-01-30", "url": PAGE,
            "released": "2026-01-22", "provisionalYears": [2024],
            "residualAreas": ["S19"],
            "attribution": "CEPII BACI V202601, Gaulier and Zignago (2010), CEPII WP 2010-23. "
                           "Nexus aggregated product flows in current USD and calculated partner HHI.",
            "license": "https://www.data.gouv.fr/pages/legal/licences/etalab-2-0"}
