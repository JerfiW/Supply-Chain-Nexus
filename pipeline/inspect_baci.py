"""Inspect an explicitly selected CEPII release in quarantine, never promote it."""
import argparse
from datetime import date, datetime, timezone
import hashlib
from pathlib import Path
import re
from tempfile import TemporaryDirectory
from zipfile import ZipFile

from . import baci
from .__main__ import download
from .common import digest, require, write
from .refresh import PUBLIC, load


def inventory(path, version):
    checksum = digest(path)
    if path.name == baci.ARCHIVE:
        require(checksum == baci.SHA256, "BACI fingerprint changed under the same name")
    with ZipFile(path) as z:
        names = z.namelist()
        require(len(set(names)) == len(names) and len(names) <= 50 and
                sum(f.file_size for f in z.infolist()) <= 6_000_000_000,
                "Review duplicate entries or archive size")
        require(z.getinfo("Readme.txt").file_size < 100_000, "Review release notes")
        note = z.read("Readme.txt").decode("utf8")
        released = re.search(r"Release Date:\s*(\d{4} \d\d \d\d)", note)
        require(released and f"Version: {version[1:]}" in note and
                "Values in thousand USD and quantities in metric tons" in note,
                "Review BACI release date, unit or version")
        release = datetime.strptime(released[1], "%Y %m %d").date()
        require(release <= date.today(), "Future BACI release")
        annual = {}
        for name in names:
            if not name.startswith("BACI_"):
                continue
            match = re.fullmatch(r"BACI_HS22_Y(\d{4})_"+version+r"\.csv", name)
            require(match and 2022 <= int(match[1]) <= release.year,
                    "Review HS edition, release or observation year")
            with z.open(name) as f:
                require(f.readline().strip() == b"t,i,j,k,v,q", "Changed BACI layout")
                require(f.readline().startswith(match[1].encode()+b","), "Unexpected first row year")
            with z.open(name) as f:
                annual[match[1]] = hashlib.file_digest(f, "sha256").hexdigest()
        require(annual and sorted(map(int, annual)) == list(range(2022, max(map(int, annual))+1)),
                "Missing annual BACI partition")
        refs = {}
        mapping, products = baci.codebooks(z, refs, version)
        known = {v["baci"]: k for k,v in load(PUBLIC/"economies.json").items() if "baci" in v}
        product_base = load(PUBLIC/"hs22.json")
        def changed(a,b):
            return sum(a.get(k) != b.get(k) for k in a.keys() | b.keys())
        return dict(edition="HS22", version=version, release=release.isoformat(), sha256=checksum,
                    annual=annual, changedAreas=changed(mapping,known),
                    changedProducts=changed(products,product_base),
                    provisionalYears=[2024] if path.name == baci.ARCHIVE else None,
                    status="inspection only, validate provisional status and audit all rows before use")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("version", help="Exact catalogue version such as V202601")
    parser.add_argument("--raw", type=Path, help="Replay catalogue and ZIP from this folder")
    parser.add_argument("--name", default="baci-review")
    args = parser.parse_args()
    require(re.fullmatch("V[0-9]{6}",args.version) and re.fullmatch("[A-Za-z0-9_-]+",args.name),
            "Use an explicit BACI version and simple run name")
    target = Path("data/processed")/args.name
    require(not target.exists(), "Use a new run folder")
    target.parent.mkdir(exist_ok=True, parents=True)
    with TemporaryDirectory(dir=target.parent) as temp:
        work = Path(temp)/"review"
        work.mkdir()
        raw = args.raw or work
        if not args.raw:
            download(baci.PAGE, raw/"cepii.html")
        name = "BACI_HS22_"+args.version+".zip"
        url = baci.URL.rsplit("/",1)[0]+"/"+name
        require(url in (raw/"cepii.html").read_text("latin1"), "Missing official HS22 link")
        if not args.raw:
            download(url, raw/name)
        report = inventory(raw/name, args.version)
        report.update(url=url, inspected=datetime.now(timezone.utc).date().isoformat())
        write(work/"inventory.json", report, pretty=True)
        work.rename(target)
        print(report)


if __name__ == "__main__":
    main()
