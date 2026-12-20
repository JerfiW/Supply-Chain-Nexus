"""Collect a new candidate or replay captured archives. Never replace the live snapshot."""
import argparse
import json
import re
import shutil
import time
from http.client import HTTPException
from pathlib import Path
from tempfile import TemporaryDirectory
from urllib.error import HTTPError
from urllib.request import urlopen

from . import baci, wdi
from .common import digest, require, write

LIVE = Path("frontend/public/data")
RAW = Path("data/raw")
SOURCES = {**wdi.URLS, baci.ARCHIVE: baci.URL}


def download(url, destination, *, attempts=3):
    for attempt in range(attempts):
        try:
            with urlopen(url, timeout=90) as response, destination.open("wb") as f:
                require(response.url.startswith("https://"), "Insecure redirect")
                expected = response.headers.get("Content-Length")
                while chunk := response.read(1024 * 1024):
                    require(f.tell() + len(chunk) <= 700_000_000, "Review download size")
                    f.write(chunk)
                if not f.tell() or (expected and f.tell() != int(expected)):
                    raise OSError("Incomplete download")
            return
        except (OSError, HTTPException) as error:
            if isinstance(error, HTTPError):
                # Defer to a later run on rate limits and explicit provider backoff.
                if error.code < 500 or error.headers.get("Retry-After"):
                    raise
            if attempt + 1 == attempts:
                raise RuntimeError(f"Incomplete download or timeout for {destination.name}") from error
            time.sleep(2 ** attempt)


def collect(raw):
    download(baci.PAGE, raw / "cepii.html")
    releases = re.findall(r"BACI_HS22_V[0-9]+\.zip", (raw / "cepii.html").read_text("latin1"))
    require(set(releases) == {baci.ARCHIVE}, f"Review BACI release list: {releases}")
    for name, url in SOURCES.items():
        cached = RAW / baci.ARCHIVE
        if name == baci.ARCHIVE and cached.exists() and digest(cached) == baci.SHA256:
            shutil.copyfile(cached, raw / name)
        else:
            print("Fetching", name, flush=True)
            download(url, raw / name)


def guard(current, previous):
    require(current["columns"] == previous["columns"], "Review schema changes")
    require(current["updated"] >= previous["updated"], "Older WDI release")
    for year, counts in previous["coverage"].items():
        new = current["coverage"].get(year, [])
        require(len(new) == len(counts), f"Missing WDI partition {year}")
        for field, before, after in zip(current["columns"], counts, new):
            require(after >= 0.95 * before, f"Coverage loss in {year} {field}: {before} to {after}")


def build(raw, out):
    out.mkdir()
    refs, world = wdi.build(raw, out)
    baseline = LIVE / "manifest.json"
    if baseline.exists():
        guard(world, json.loads(baseline.read_bytes())["wdi"])
    trade = baci.build(raw, out, refs)
    write(out / "economies.json", refs)
    manifest = {
        "schema": 1, "wdi": world, "baci": trade,
        "inputs": {name: {"url": url, "sha256": digest(raw / name)} for name, url in SOURCES.items()},
        "files": {p.name: digest(p) for p in out.glob("*.json")},
    }
    write(out / "manifest.json", manifest, pretty=True)
    return manifest


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    group = parser.add_mutually_exclusive_group()
    group.add_argument("--fetch", action="store_true", help="Download a new snapshot")
    group.add_argument("--raw", type=Path, default=RAW, help="Replay this input folder offline")
    parser.add_argument("--name", default="candidate", help="New folder inside data/processed")
    args = parser.parse_args()
    require(re.fullmatch("[a-zA-Z0-9_-]+", args.name), "Use a simple new run name")
    target = Path("data/processed") / args.name
    require(not target.exists(), f"{target} already exists. Choose another --name.")
    target.parent.mkdir(parents=True, exist_ok=True)
    with TemporaryDirectory(dir=target.parent) as folder:
        staging = Path(folder) / "run"
        staging.mkdir()
        raw = args.raw
        if args.fetch:
            raw = staging / "raw"
            raw.mkdir()
            collect(raw)
        manifest = build(raw, staging / "data")
        for key in ("wdi", "baci"):
            print(key, manifest[key]["updated"], manifest[key]["economies"], "reference entries")
        if (LIVE / "manifest.json").exists():
            previous = json.loads((LIVE / "manifest.json").read_bytes())
            changed = sorted(k for k, v in manifest["files"].items() if previous["files"].get(k) != v)
            # The public WDI source has different precision and metadata.
            print("Changed BACI browser partitions:",
                  [k for k in changed if not k.startswith("wdi-") and k != "economies.json"])
            print("For WDI revisions compare bulk to bulk with python -m pipeline.refresh wdi.")
        staging.rename(target)
    print("Validated candidate:", target)


if __name__ == "__main__":
    main()
