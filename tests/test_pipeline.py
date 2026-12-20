"""Synthetic fixtures for validation and failure paths."""
import json
from urllib.error import HTTPError
from unittest.mock import patch
from pathlib import Path
from zipfile import ZipFile

import duckdb
import pytest
import yaml

from pipeline import baci, wdi
from pipeline.__main__ import download, guard
from pipeline.common import write


def test_missing_zero_and_reexports():
    def ratios(exports, imports, gdp):
        return wdi.derive(dict(goodsExportsUsd=exports, goodsImportsUsd=imports, gdpUsd=gdp))
    assert ratios(0, None, 100) == [0, None, None, None]
    assert ratios(120, 30, 100) == [120, 30, 150, 90]
    assert ratios(20, 60, 0) == [None, None, None, -40]
    assert ratios(20, 60, None) == [None, None, None, -40]
    assert wdi.amount("growthPct", "-3") == -3
    assert wdi.amount("population", "") is None
    for raw in ("NaN", "inf", "-1", "1.5"):
        with pytest.raises(ValueError):
            wdi.amount("population", raw)


def test_country_api():
    economy = {"id": "DEU", "name": "Germany", "region": {"id": "ECS"}}
    aggregate = {"id": "WLD", "region": {"id": "NA"}}
    header = {"pages": 1, "total": 2}
    refs, _ = wdi.economies([header, [economy, aggregate]])
    assert list(refs) == ["DEU"]
    with pytest.raises(ValueError, match="Incomplete"):
        wdi.economies([header, [economy]])
    with pytest.raises(ValueError, match="Bad country"):
        wdi.economies([header, [economy, economy]])


def test_coverage_guard():
    before = dict(columns=["population"], updated="2026-01-01", coverage={"2000": [100]})
    guard(before, before)
    for change in [dict(coverage={}), dict(coverage={"2000": [94]}),
                   dict(columns=["gdpUsd"]), dict(updated="2025-12-31")]:
        with pytest.raises(ValueError):
            guard(before | change, before)


@pytest.mark.parametrize("status,headers", [(403, {}), (429, {}), (503, {"Retry-After": "600"})])
def test_provider_backoff(tmp_path, status, headers):
    url = "https://example.org/data"
    with patch("pipeline.__main__.urlopen", side_effect=HTTPError(url, status, "", headers, None)) as get:
        with pytest.raises(HTTPError):
            download(url, tmp_path / "data")
    get.assert_called_once()


def test_baci_references(tmp_path):
    with ZipFile(tmp_path / "fixture.zip", "w") as archive:
        archive.writestr("country_codes_V202601.csv",
                         "country_code,country_name,country_iso2,country_iso3\n"
                         "251,France,FR,FRA\n280,Fed. Rep. of Germany (...1990),DE,DEU\n")
        archive.writestr("product_codes_HS22_V202601.csv", "code,description\n010121,Horses\n")
    refs = {}
    with ZipFile(tmp_path / "fixture.zip") as archive:
        mapping, products = baci.codebooks(archive, refs)
    assert mapping == {251: "FRA"}
    assert refs["FRA"]["numeric"] == "250"
    assert list(products) == ["010121"]


def convert(folder, records):
    source = folder / "flows.csv"
    source.write_text("t,i,j,k,v,q\n" + records, encoding="ascii")
    with duckdb.connect() as db:
        return baci.aggregate(db, source, 2024, {4: "AFG", 20: "AND"}, {"010121": "Horses"},
                              folder / "flows.parquet")


def test_direction_and_units(tmp_path):
    _, flows = convert(tmp_path, "2024,4,20,010121,0.412,\n2024,20,4,010121,1,3.2\n")
    assert flows == {"AFG": {"AND": 412}, "AND": {"AFG": 1000}}
    result = duckdb.execute("SELECT hs22, tonnes FROM read_parquet(?) WHERE usd=412",
                            [str(tmp_path / "flows.parquet")]).fetchone()
    assert result == ("010121", None)
    summary = baci.concentration({"A": {"B": 3}, "C": {"B": 1}})
    assert summary["B"] == {"supplierHhi": .625, "marketHhi": None}
    assert summary["A"] == {"supplierHhi": None, "marketHhi": 1}


@pytest.mark.parametrize("record", [
    "2024,4,20,010121,1,3\n2024,4,20,010121,2,4",
    "2023,4,20,010121,1,3", "2024,4,4,010121,1,3", "2024,4,20,10121,1,3",
    "2024,4,20,010121,0.0001,3", "2024,4,20,010121,1,-3", "2024,4,99,010121,1,3",
    "2024,4,20,010121,NaN,3", "2024,4,20,010121,,3",
])
def test_invalid_flow(tmp_path, record):
    with pytest.raises(ValueError):
        convert(tmp_path, record + "\n")


def test_stable_json(tmp_path):
    path = tmp_path / "out.json"
    write(path, {"b": None, "a": 0})
    first = path.read_bytes()
    write(path, {"a": 0, "b": None})
    assert path.read_bytes() == first
    assert json.loads(first) == {"a": 0, "b": None}


def test_monthly_collection_is_read_only():
    workflow = yaml.load(Path(".github/workflows/collect.yml").read_text(), Loader=yaml.BaseLoader)
    assert workflow["on"]["schedule"] == [{"cron": "23 6 5 * *"}]
    assert "workflow_dispatch" in workflow["on"]
    assert workflow["permissions"] == {"contents": "read"}
    job = workflow["jobs"]["collect"]
    assert job["if"] == "github.event.repository.visibility == 'public'"
    assert job["runs-on"] == "ubuntu-latest"
    fetch, audit, products = job["steps"][-3:]
    assert fetch["run"] == "python -m pipeline --fetch"
    assert audit["env"]["NEXUS_DATA"] == products["env"]["NEXUS_DATA"] == "data/processed/candidate/data"
    assert "tests/source_audit.py" in audit["run"]
    assert products["run"].splitlines() == [
        "python -m pipeline.products data/processed/candidate",
        "python -m pytest -q tests/product_audit.py"]


def test_changed_wdi_unit_rejected(tmp_path):
    path = tmp_path / "wdi.zip"
    with ZipFile(path, "w") as archive:
        archive.writestr("Metadata_Indicator_gdp.csv",
                         "INDICATOR_CODE,INDICATOR_NAME,SOURCE_NOTE,SOURCE_ORGANIZATION\n"
                         "NY.GDP.MKTP.CD,GDP (local currency),note,provider\n")
        archive.writestr("Metadata_Country_gdp.csv", "Country Code,Region\n")
        archive.writestr("API_gdp.csv", "Data Source,World Development Indicators\n")
    with pytest.raises(ValueError, match="Changed definition"):
        wdi.read_series(path, "gdpUsd", {}, {})
