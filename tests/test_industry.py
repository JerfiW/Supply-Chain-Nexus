"""Check the separate 2024 industry origin release, including signed estimates."""
import json
import math
from pathlib import Path

import pytest

from pipeline.common import digest
from pipeline.industry import AREAS, SECTORS, parse, queries

ROOT = Path("frontend/public/data")
META = json.loads((ROOT/"tiva/index.json").read_bytes())


def test_industry_snapshot():
    index = json.loads((ROOT/"industry/index.json").read_bytes())
    assert index["areas"] == AREAS and index["industries"] == SECTORS
    assert set(META["areas"]) == set(AREAS) and len(AREAS) == 83
    assert (index["measure"], index["edition"], index["year"], index["unit"]) == (
        "EXGRVA", 2026, 2024, "million current USD")
    assert {k: source["url"] for k, source in index["sources"].items()} == {
        k: url for k, _, url in queries()}
    assert len(index["files"]) == 83
    for exporter in AREAS:
        file = f"industry/{exporter}.json"
        assert digest(ROOT/file) == index["files"][file]
        block = json.loads((ROOT/file).read_bytes())
        assert set(block) == set(SECTORS)
        for origins in block.values():
            assert set(origins) == set(AREAS) - {exporter}
            for amounts in origins.values():
                assert set(amounts) == set(SECTORS) and all(map(math.isfinite, amounts.values()))
        if exporter == "DEU":
            assert block["C29"]["CHN"]["C26"] == 356.852
        if exporter == "CHN":
            assert block["C26"]["DEU"]["C29"] == 168.956
        if exporter == "FRA":
            assert block["C29"]["ISL"]["C20"] < 0


def test_industry_dimensions():
    row = dict(STRUCTURE="DATAFLOW", STRUCTURE_ID="OECD.STI.PIE:DSD_TIVA_EXGRVA@DF_EXGRVA(1.2)",
               MEASURE="EXGRVA", STRUCTURE_NAME="TiVA 2026 edition", ACTION="I", TIME_PERIOD="2024",
               FREQ="A", UNIT_MEASURE="USD", UNIT_MULT="6", VALUE_ADDED_SOURCE_AREA="CHN",
               VALUE_ADDED_SOURCE_ACTIVITY="C26", EXPORTING_AREA="DEU", EXPORTING_ACTIVITY="C29",
               OBS_VALUE="0")
    row.update({"Value added origin area": META["areas"]["CHN"], "Exporting area": META["areas"]["DEU"],
                "Value added origin activity": META["activities"]["C26"],
                "Exporting activity": META["activities"]["C29"]})
    assert parse(row, ["C27", "C29"], META) == ("DEU", "C29", "CHN", "C26", 0)
    for k, v in [("OBS_VALUE", ""), ("OBS_VALUE", "nan"), ("UNIT_MULT", "0"), ("MEASURE", "EXGR"),
                 ("TIME_PERIOD", "2023"), ("VALUE_ADDED_SOURCE_AREA", "W"), ("EXPORTING_AREA", "CHN"),
                 ("VALUE_ADDED_SOURCE_ACTIVITY", "_T"), ("EXPORTING_ACTIVITY", "C21")]:
        with pytest.raises(ValueError):
            parse({**row, k: v}, ["C27", "C29"], META)
