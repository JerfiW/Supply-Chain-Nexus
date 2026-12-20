"""Local contract checks for the detailed product and OECD layers."""
import gzip
import json
from pathlib import Path

import pytest

from pipeline.common import digest
from pipeline.tiva import AREAS, ACT, METRICS, urls, validate

ROOT = Path("frontend/public/data")


def test_product_index_and_sizes():
    root = ROOT / "products"
    index = json.loads((root / "index.json").read_bytes())
    assert index["dictionary"] == digest(ROOT / "hs22.json")
    assert index["years"] == [2022, 2023, 2024]
    assert set(index["counts"]) == set(json.loads((ROOT/"hs22.json").read_bytes()))
    expected = json.loads((ROOT/"manifest.json").read_bytes())
    assert index["archive"] == expected["inputs"]["BACI_HS22_V202601.zip"]["sha256"]
    assert index["areas"] == sorted(k for k, v in json.loads((ROOT/"economies.json").read_bytes()).items()
                                    if "baci" in v)
    sizes = {}
    for code, counts in index["counts"].items():
        if sum(counts):
            sizes[code[:4]] = sizes.get(code[:4], 0) + sum(counts)
    assert set(sizes) == set(index["files"])
    for h, sha in index["files"].items():
        path = root / (h+".bin")
        assert sha == digest(path)
        assert len(gzip.decompress(path.read_bytes())) == 8 * sizes[h]
    for i, yr in enumerate(index["years"]):
        assert sum(v[i] for v in index["counts"].values()) == expected["baci"]["years"][str(yr)]["flows"]
        assert sum(v[i] > 0 for v in index["counts"].values()) == 5606


def test_oecd_grid():
    root = ROOT / "tiva"
    meta = json.loads((root / "index.json").read_bytes())
    assert set(meta["areas"]) == set(AREAS) == set(meta["files"])
    assert set(meta["activities"]) == set(ACT)
    assert len(AREAS) == 83 and len(ACT) == 10
    assert meta["measures"] == METRICS
    assert (meta["edition"], meta["start"], meta["end"]) == (2026, 1995, 2024)
    assert {k: v["url"] for k,v in meta["sources"].items()} == urls()
    for c in AREAS:
        path = root / (c+".json")
        assert digest(path) == meta["files"][c]
        doc = json.loads(path.read_bytes())
        for a in ACT:
            rows = doc["series"][a]
            assert len(rows) == 30
            for row in rows:
                validate(row)
            assert set(doc["origins"][a]) == set(AREAS)
            assert doc["origins"][a][c] == rows[29][1]
    deu = json.loads((root/"DEU.json").read_bytes())
    assert deu["series"]["_T"][-1] == [1592204.726,1278953.233,313251.655,1240097.282,19.674]
    assert deu["origins"]["C26"]["CHN"] == 3017.348


@pytest.mark.parametrize("row", [[1,2,1,4,100],[10,5,5,0,0.5],[1,None,1,0,100]])
def test_oecd_rejects_broken_identity_or_unit(row):
    with pytest.raises(ValueError):
        validate(row)
