"""Verify the browser files without requiring network access or raw downloads."""
import json
import os
from collections import defaultdict
from pathlib import Path

import pytest

from pipeline.common import digest
from pipeline.wdi import COLUMNS

DATA = Path(os.environ.get("NEXUS_DATA", "frontend/public/data"))


def load(name):
    return json.loads((DATA / name).read_bytes())


def test_snapshot_integrity():
    manifest = load("manifest.json")
    assert manifest["schema"] == 1
    assert manifest["wdi"]["terms"].endswith("/terms-conditions/datasets")
    assert manifest["baci"]["residualAreas"] == ["S19"]
    assert manifest["baci"]["provisionalYears"] == [2024]
    assert manifest["files"] == {p.name: digest(p) for p in DATA.glob("*.json")
                                 if p.name != "manifest.json"}
    refs = load("economies.json")
    assert "WLD" not in refs and "EUU" not in refs
    assert refs["XKX"]["iso3"] is None and refs["S19"]["iso3"] is None
    assert refs["USA"]["numeric"] == "840" and refs["USA"]["baci"] == 842
    assert refs["S19"]["baci"] == 490 and "TWN" not in refs
    for field in ("numeric", "wdi", "baci"):
        codes = [entry[field] for entry in refs.values() if entry.get(field) is not None]
        assert len(codes) == len(set(codes))
    assert len(load("hs22.json")) == manifest["baci"]["products"]


def test_wdi_snapshot():
    metadata = load("manifest.json")["wdi"]
    assert metadata["columns"] == COLUMNS
    keys = {k for k, v in load("economies.json").items() if "wdi" in v}
    for year, coverage in metadata["coverage"].items():
        annual = load(f"wdi-{year}.json")
        assert annual.keys() == keys
        assert [sum(x is not None for x in col) for col in zip(*annual.values(), strict=True)] == coverage
        for row in annual.values():
            gdp, _, _, _, x, m, trade, ex, im, ex_share, im_share, openness, balance = row
            if None not in (x, m, trade):
                assert trade == pytest.approx(x + m)
            both = ex is not None and im is not None
            for numerator, result in ((ex, ex_share), (im, im_share),
                                      (ex + im if both else None, openness)):
                if gdp and numerator is not None:
                    assert result == pytest.approx(numerator / gdp * 100, rel=1e-12)
                else:
                    assert result is None
            if both:
                assert balance == pytest.approx(ex - im, rel=1e-12)
            else:
                assert balance is None
    if metadata["updated"] == "2026-12-16":
        germany = load("wdi-2024.json")["DEU"]
        assert germany[0] == (4748338173578.124 if "WDI_CSV.zip" in load("manifest.json")["inputs"] else 4748338173578.12)
        assert germany[8] == 1414153000000
        assert germany[11] == pytest.approx(65.0872134002)


def test_baci_snapshot():
    refs = {k for k, v in load("economies.json").items() if "baci" in v}
    for year, stats in load("manifest.json")["baci"]["years"].items():
        edges = load(f"flows-{year}.json")
        hhi = load(f"hhi-{year}.json")
        assert hhi.keys() == refs - set(stats["absent"])
        assert sum(map(len, edges.values())) == stats["pairs"]
        incoming = defaultdict(list)
        for exporter, buyers in edges.items():
            assert exporter in hhi and exporter not in buyers
            for buyer, usd in buyers.items():
                assert buyer in hhi and isinstance(usd, int) and usd > 0
                incoming[buyer].append(usd)
        assert sum(map(sum, incoming.values())) == stats["usd"]
        for code, values in hhi.items():
            for field, vals in [("supplierHhi", incoming[code]),
                                ("marketHhi", edges.get(code, {}).values())]:
                assert values[field] == pytest.approx(sum(v*v for v in vals) / sum(vals)**2, rel=1e-12)
    assert load("flows-2024.json")["CHN"]["DEU"] == 149480011357
    assert load("flows-2024.json")["DEU"]["CHN"] == 90179531116
