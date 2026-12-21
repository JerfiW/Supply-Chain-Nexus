"""Optional source reconciliation. Uses CEPII's original codes and values in thousands of USD."""
import csv
import hashlib
import os
from collections import defaultdict
from decimal import Decimal
from io import TextIOWrapper
from pathlib import Path
from zipfile import ZipFile


def test_eu_baci():
    archive = Path(os.environ.get("NEXUS_RAW", "data/raw")) / "BACI_HS22_V202601.zip"
    with archive.open("rb") as raw:
        assert hashlib.file_digest(raw, "sha256").hexdigest() == "376f9b4cda53710a580f347b9bae69c5fb16911d0ae19b50896c109bd5dfb1f7"
    eu = set("AUT BEL BGR HRV CYP CZE DNK EST FIN FRA DEU GRC HUN IRL ITA LVA LTU LUX MLT NLD POL PRT ROU SVK SVN ESP SWE".split())
    with ZipFile(archive) as z:
        with z.open("country_codes_V202601.csv") as f:
            codes = {r["country_iso3"]: r["country_code"].encode() for r in csv.DictReader(TextIOWrapper(f, "utf-8-sig"))
                     if "(..." not in r["country_name"]}
        group = {codes[k] for k in eu}
        assert len(group) == 27 and {b'56', b'276', b'251'} <= group
        imports = [defaultdict(Decimal), defaultdict(Decimal)]
        exports = [defaultdict(Decimal), defaultdict(Decimal)]
        internal = [Decimal(0), Decimal(0)]
        with z.open("BACI_HS22_Y2024_V202601.csv") as rows:
            assert next(rows).strip() == b"t,i,j,k,v,q"
            for row in rows:
                _, seller, buyer, hs, v, _ = row.split(b",")
                if seller not in group and buyer not in group:
                    continue
                usd = Decimal(v.decode()) * 1000
                for n in ([0, 1] if hs == b"850760" else [0]):
                    if buyer in group and seller in group:
                        internal[n] += usd
                    elif buyer in group:
                        imports[n][seller] += usd
                    else:
                        exports[n][buyer] += usd
    # Independent reference values also exercised in the live browser journey.
    for n, (inside, purchases, sales, china, hhi) in enumerate([
        (3774172205849, 2772488831078, 2651291149215, 611725505996, "0.08290043367435"),
        (18861393335, 28812978598, 6877685192, 24915345180, "0.75042823560604"),
    ]):
        total = sum(imports[n].values())
        for actual, expected in [(internal[n], inside), (total, purchases),
                                 (sum(exports[n].values()), sales), (imports[n][codes["CHN"]], china)]:
            assert abs(actual - expected) < Decimal("0.0001")
        assert abs(sum((v / total)**2 for v in imports[n].values()) - Decimal(hhi)) < Decimal("1e-13")
