"""Helpers shared by the two annual sources."""
import csv
import hashlib
import io
import json
import re
from pathlib import Path

import pycountry


def require(condition, message):
    if not condition:
        raise ValueError(message)


def digest(path: Path):
    with path.open("rb") as stream:
        return hashlib.file_digest(stream, "sha256").hexdigest()


def write(path: Path, value, pretty=False):
    options = {"indent": 2} if pretty else {"separators": (",", ":")}
    body = json.dumps(value, sort_keys=True, allow_nan=False, ensure_ascii=False, **options)
    path.write_bytes((body + "\n").encode())


def rows(archive, prefix):
    matches = [n for n in archive.namelist() if n.startswith(prefix) and n.endswith(".csv")]
    require(len(matches) == 1, f"Expected one {prefix} table")
    with archive.open(matches[0]) as stream:
        return list(csv.reader(io.TextIOWrapper(stream, encoding="utf-8-sig", newline=""), strict=True))


def reference(code, name):
    require(re.fullmatch("[A-Z0-9]{3}", code) and name.strip(), f"Invalid economy {code}")
    iso = pycountry.countries.get(alpha_3=code)
    return {"name": name, "iso3": iso.alpha_3 if iso else None,
            "numeric": iso.numeric if iso else None}
