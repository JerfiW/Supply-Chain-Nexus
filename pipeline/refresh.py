"""Check a public source in isolation. Only explicit review can generate a patch."""
import argparse
from collections import Counter
from datetime import date, datetime, timezone
from hashlib import sha256
import json
import os
from pathlib import Path
import re
import shutil
import subprocess
from tempfile import TemporaryDirectory
import time
from urllib.error import HTTPError
from urllib.request import Request
import xml.etree.ElementTree as ET

from . import baci, public_wdi, tiva
from .__main__ import download
from .common import digest, require, write

PUBLIC = public_wdi.BASE
STAMP = Path("frontend/src/snapshot.json")
SOURCE = "https://api.worldbank.org/v2/sources/2?format=json"
LATEST = tiva.ROOT + "dataflow/OECD.STI.PIE/DSD_TIVA_MAINLV@DF_MAINLV/latest?references=none"
WDI = "WDI_CSV.zip"


def load(path):
    return json.loads(path.read_bytes())


def fingerprint(value):
    return sha256(json.dumps(value, sort_keys=True, allow_nan=False).encode()).hexdigest()


def wdi_date(payload, today):
    header, rows = payload
    require(str(header["total"]) == "1" and len(rows) == 1 and rows[0]["id"] == "2"
            and rows[0]["code"] == "WDI" and rows[0]["name"] == "World Development Indicators",
            "Review WDI source identifier")
    updated = date.fromisoformat(rows[0]["lastupdated"])
    require(updated <= today, "Future WDI date")
    return updated


def check_catalogue(html):
    archives = sorted(set(re.findall(r'BACI_HS22_V[0-9]+\.zip', html)))
    require(archives == [baci.ARCHIVE], f"Review HS22 release list {archives[:6]} before fetching")
    return archives[0]


def latest_edition(path):
    flows = ET.parse(path).findall(".//{*}Dataflow")
    require(len(flows) == 1 and flows[0].get("agencyID") == "OECD.STI.PIE"
            and flows[0].get("id") == "DSD_TIVA_MAINLV@DF_MAINLV"
            and flows[0].get("version") == "1.2" and flows[0].get("isFinal") == "true"
            and "2026 edition" in flows[0].findtext("{*}Name", ""), "Review new TiVA version or edition")


def oecd(url, path):
    download(Request(url, headers={"User-Agent": "SupplyChainNexus/0.1 (research; Python urllib)",
                                   "Accept": "*/*"}), path, attempts=1)


class Changes:
    """Log withdrawals even when net coverage is flat."""
    def __init__(self):
        self.counts = Counter()
        self.rows = []

    def cell(self, area, period, field, old, new, points=False):
        if old == new:
            return
        kind = "added" if old is None else "withdrawn" if new is None else "revised"
        large = kind == "revised" and (abs(new-old) >= 10 if points else
                                       abs(new-old) >= 0.5 * abs(old))
        self.counts[kind] += 1
        self.counts["flagged"] += int(large)
        self.rows.append([area, period, field, old, new, bool(large)])


def compare_wdi(base, candidate):
    changes = Changes()
    meta = load(candidate/"manifest.json")["wdi"]
    require(load(candidate/"economies.json") == load(base/"economies.json"),
            "Review changed WDI crosswalk or economy names")
    for year in meta["coverage"]:
        name = f"wdi-{year}.json"
        old, new = load(base/name), load(candidate/name)
        require(old.keys() == new.keys(), "Review changed WDI coverage")
        for area in sorted(old):
            for i, field in enumerate(public_wdi.SERIES):
                changes.cell(area, year, field, old[area][i], new[area][i], field.endswith("Pct"))
    return changes


def compare_tiva(base, candidate):
    changes = Changes()
    old, new = load(base/"index.json"), load(candidate/"index.json")
    for key in ("edition", "measures", "start", "end", "areas", "activities"):
        require(old[key] == new[key], f"Review TiVA {key}")
    for area in sorted(old["areas"]):
        a, b = load(base/(area+".json")), load(candidate/(area+".json"))
        for act in tiva.ACT:
            for i, (before, after) in enumerate(zip(a["series"][act], b["series"][act], strict=True)):
                for k, x, y in zip(tiva.METRICS, before, after, strict=True):
                    changes.cell(area, i+1995, act+"/"+k, x, y, k.endswith("PT_EXGR"))
            for origin in tiva.AREAS:
                changes.cell(area, 2024, act+"/origin/"+origin, a["origins"][act][origin],
                             b["origins"][act][origin])
    return changes


def check_base(stamp):
    for key, expected in stamp["files"].items():
        require(digest(PUBLIC/key) == expected, f"Release pin mismatch: {key}")


def patch(folder, files, receipt):
    # Both sides are temporary trees. Even a failed patch cannot touch the checkout.
    with TemporaryDirectory(dir=folder) as temp:
        root = Path(temp)
        for dest, src in files.items():
            require(dest.is_file() and not dest.is_symlink(), "Review new file or symlink")
            for name, source in (("before", dest), ("after", src)):
                output = root/name/dest
                output.parent.mkdir(parents=True, exist_ok=True)
                shutil.copyfile(source, output)
        record = Path("releases/approved")/(receipt["fingerprint"]+".json")
        require(not record.exists(), "Already reviewed")
        (root/"after"/record.parent).mkdir(parents=True)
        write(root/"after"/record, receipt, pretty=True)
        result = subprocess.run(["git", "-c", "core.autocrlf=false", "diff", "--no-index",
                                 "--binary", "--no-prefix", "before", "after"], cwd=root,
                                stdout=subprocess.PIPE)
        require(result.returncode == 1 and result.stdout, "Candidate diff failed")
        subprocess.run(["git", "apply", "--check", "-"], input=result.stdout, check=True)
        (folder/"review.patch").write_bytes(result.stdout)


def review(source, folder, retrieved, approval=None):
    stamp = load(STAMP)
    check_base(stamp)
    data = folder/"data"
    if source == "wdi":
        changes = compare_wdi(PUBLIC, data)
        meta = load(data/"manifest.json")
        updated = meta["wdi"]["updated"]
        require(updated >= stamp[source]["updated"], "Older WDI release")
        # Bind approval to exact bulk bytes as well as outputs and the old release.
        identity = {"manifest": digest(data/"manifest.json")}
        stamp[source]["updated"] = updated
        pins = ["manifest.json"]
    else:
        changes = compare_tiva(PUBLIC/"tiva", data/"tiva")
        meta = load(data/"tiva/index.json")
        # SDMX XML envelopes include request timestamps. Bind the selected observations
        # and reviewed dataflow definitions, not the variable envelope or retrieval date.
        identity = {k: v for k, v in meta.items() if k not in ("retrieved", "sources")}
        identity["flows"] = {}
        for key in ("MAINLV", "MAINSH", "EXGRVA"):
            flow = "DSD_TIVA_"+key+"@DF_"+key
            xml = ET.parse(folder/"raw"/(key+".xml"))
            element = next(e for e in xml.findall(".//{*}Dataflow") if e.get("id") == flow)
            identity["flows"][key] = sha256(ET.tostring(element)).hexdigest()
        pins = ["tiva/index.json"]
    ticket = fingerprint([source, load(STAMP), identity])
    status = "review" if changes.rows else "unchanged"
    report = dict(source=source, status=status, fingerprint=ticket, counts=dict(changes.counts),
                  retrieved=retrieved.isoformat(), baseline=digest(STAMP))
    if source == "wdi":
        report["updated"] = updated
        if not changes.rows and updated != load(STAMP)[source]["updated"]:
            report["status"] = "release-only"
    write(folder/"changes.json", changes.rows)
    write(folder/"report.json", report, pretty=True)
    if changes.rows:
        report["years"] = sorted({row[1] for row in changes.rows})
        report["fields"] = dict(Counter(row[2].split("/")[0] for row in changes.rows))
    if approval:
        require(report["status"] == "review" and approval == ticket, "Stale approval or no revisions")
        require(retrieved.isoformat() >= stamp[source]["retrieved"], "Older retrieval")
        stamp[source]["retrieved"] = retrieved.isoformat()
        for key in pins:
            stamp["files"][key] = digest(data/key)
        stamp["approval"] = ticket
        write(folder/"snapshot.json", stamp, pretty=True)
        report["snapshot"] = digest(folder/"snapshot.json")
        files = {STAMP: folder/"snapshot.json"}
        for f in data.rglob("*.json"):
            dest = PUBLIC/f.relative_to(data)
            if digest(f) != digest(dest):
                files[dest] = f
        patch(folder, files, report)
    return report


def collect(source, folder, today, raw=None, approval=None):
    if source == "baci":
        require(not approval, "New BACI editions require a codebook and methods review")
        if raw is None:
            download(baci.PAGE, folder/"cepii.html")
        archive = check_catalogue(((raw or folder)/"cepii.html").read_text("latin1"))
        return dict(source=source, archive=archive, status="catalogue matches, archive not checked")
    inputs = folder/"raw"
    inputs.mkdir()
    if source == "wdi":
        if raw is None:
            download(SOURCE, inputs/"source.json")
            download(public_wdi.URL, inputs/WDI)
            download(SOURCE, inputs/"after.json")
            require(wdi_date(load(inputs/"after.json"), today) ==
                    wdi_date(load(inputs/"source.json"), today), "Release changed during download")
        else:
            for name in ("source.json", WDI):
                shutil.copyfile(raw/name, inputs/name)
        updated = wdi_date(load(inputs/"source.json"), today)
        public_wdi.stage(inputs/WDI, folder/"data", updated=updated)
    else:
        if raw is None:
            oecd(LATEST, inputs/"latest.xml")
        else:
            shutil.copyfile(raw/"latest.xml", inputs/"latest.xml")
        latest_edition(inputs/"latest.xml")
        for name, url in tiva.urls().items():
            if raw is None:
                oecd(url, inputs/name)
            else:
                shutil.copyfile(raw/name, inputs/name)
        (folder/"data").mkdir()
        tiva.build(inputs, folder/"data/tiva", today)
    return review(source, folder, today, approval)


def run(source, target, today, raw=None, approval=None):
    require(not target.exists(), "Use a new run name")
    target.parent.mkdir(parents=True, exist_ok=True)
    with TemporaryDirectory(dir=target.parent) as temp:
        folder = Path(temp)/"candidate"
        folder.mkdir()
        report = collect(source, folder, today, raw, approval)
        write(folder/"report.json", report, pretty=True)
        folder.rename(target)
    return report


def summary(message):
    print(message, flush=True)
    if os.getenv("GITHUB_STEP_SUMMARY"):
        with open(os.environ["GITHUB_STEP_SUMMARY"], "a", encoding="utf8") as stream:
            stream.write(message+"\n\n")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("source", choices=["wdi", "baci", "tiva"])
    parser.add_argument("--name", default="refresh")
    parser.add_argument("--approve")
    parser.add_argument("--raw", type=Path)
    parser.add_argument("--retrieved", type=date.fromisoformat)
    args = parser.parse_args()
    require(bool(args.raw) == bool(args.retrieved), "Replay requires --raw and --retrieved together")
    require(re.fullmatch("[A-Za-z0-9_-]+", args.name), "Invalid run name")
    today = datetime.now(timezone.utc).date()
    require(not args.retrieved or args.retrieved <= today, "Future retrieval")
    start = time.monotonic()
    target = Path("data/processed")/args.name
    report = run(args.source, target, args.retrieved or today, args.raw, args.approve)
    size = sum(p.stat().st_size for p in target.rglob("*") if p.is_file())
    summary(f"### {args.source} / {report['status']} / {time.monotonic()-start:.1f}s / {size} bytes")
    summary(json.dumps(report, sort_keys=True))
    if report["status"] in ("review", "release-only"):
        summary("Review required. Check release notes, terms, changed cells and regression fixtures.")


if __name__ == "__main__":
    try:
        main()
    except Exception as error:
        detail = (f"HTTP {error.code}" if isinstance(error, HTTPError) else
                  str(error) if isinstance(error, (RuntimeError, ValueError)) else type(error).__name__)
        summary("Check stopped. Published files unchanged. " + detail[:160].replace("\n", " "))
        raise SystemExit(1)
