"""Verify a single reviewed data update against the previous main tree."""
import re
import subprocess
import sys
from hashlib import sha256
from pathlib import Path

from .common import digest, require
from .refresh import STAMP, check_base, load


def verify(before):
    require(re.fullmatch("[0-9a-f]{40}", before), "Missing previous release")
    stamp = load(STAMP)
    check_base(stamp)
    ticket = stamp.get("approval", "")
    require(re.fullmatch("[0-9a-f]{64}", ticket), "Missing review fingerprint")
    path = Path("releases/approved")/(ticket+".json")
    receipt = load(path)
    previous = subprocess.check_output(["git", "show", before+":"+STAMP.as_posix()])
    require(receipt["baseline"] == sha256(previous).hexdigest() and
            receipt["snapshot"] == digest(STAMP) and receipt["status"] == "review" and
            receipt["fingerprint"] == ticket, "Stale or mismatched receipt")
    source = receipt["source"]
    require(source in {"wdi", "tiva"} and stamp[source]["retrieved"] == receipt["retrieved"],
            "Invalid source or retrieval date")
    names = subprocess.check_output(["git", "diff", "--name-only", before, "HEAD"]).decode().splitlines()
    extras = set(names) - {path.as_posix(), STAMP.as_posix()}
    require(path.as_posix() in names and STAMP.as_posix() in names and extras, "Incomplete update")
    allowed = r"(manifest|wdi-[0-9]{4})" if source == "wdi" else r"tiva/(index|[A-Z]{3})"
    require(all(re.fullmatch("frontend/public/data/"+allowed+r"\.json", name) for name in extras),
            "Separate code, other sources and reviewed data commits")


if __name__ == "__main__":
    verify(sys.argv[1])
