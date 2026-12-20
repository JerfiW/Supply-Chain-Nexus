"""Synthetic revisions and local Git checks. No network or checkout writes."""
from datetime import date
from io import BytesIO
from tempfile import TemporaryDirectory
from pathlib import Path
import re
import shutil
import subprocess
from unittest.mock import patch
from urllib.error import HTTPError
from zipfile import ZipFile

import pytest
import yaml

from pipeline import baci, refresh as r, receipt, tiva
from pipeline.common import digest, write

DAY = date(2026, 12, 20)


def test_source_stamp():
    s = r.load(r.STAMP)
    r.check_base(s)
    m = r.load(r.PUBLIC/"manifest.json")
    for source in ("wdi", "baci"):
        assert s[source]["updated"] == m[source]["updated"] <= s[source]["retrieved"]
    assert s["tiva"]["retrieved"] == r.load(r.PUBLIC/"tiva/index.json")["retrieved"]
    assert s["baci"]["updated"] == "2026-01-30"
    assert m["wdi"]["columns"][:9] == list(r.public_wdi.SERIES)


def test_revision_thresholds_and_missingness():
    c = r.Changes()
    for a,b in [(None,0),(0,None),(0,0),(100,149),(100,150),(0,1)]:
        c.cell("AAA", 2024, "test", a, b)
    c.cell("AAA", 2024, "pct", 1, 10, True)
    c.cell("AAA", 2024, "pct", 1, 11, True)
    assert c.counts == dict(added=1, withdrawn=1, revised=5, flagged=3)


def test_wdi_release_metadata():
    payload = [{"total":"1"}, [dict(id="2", code="WDI", name="World Development Indicators",
                                  lastupdated="2026-12-17")]]
    assert r.wdi_date(payload, DAY) == date(2026, 12, 17)
    for k,v in (("lastupdated","2028-01-01"),("id","3"),("code","WDB")):
        with pytest.raises(ValueError):
            r.wdi_date([payload[0], [{**payload[1][0], k:v}]], DAY)


@pytest.mark.parametrize("failure", ["timeout","short","rate"])
def test_failed_retrieval_cannot_publish(tmp_path, failure):
    class Response(BytesIO):
        url = "https://example.org/"
        headers = {"Content-Length": "24"}

    def fail(*args, **kwargs):
        if failure == "timeout":
            raise TimeoutError()
        if failure == "rate":
            raise HTTPError(Response.url, 429, "defer", {}, None)
        return Response(b"truncated")

    initial = digest(r.STAMP)
    with patch("pipeline.__main__.urlopen", side_effect=fail) as fetch, patch("time.sleep"):
        with pytest.raises((HTTPError,RuntimeError)):
            r.run("wdi", tmp_path/"trial", DAY)
        assert fetch.call_count == (1 if failure == "rate" else 3)
    assert not list(tmp_path.iterdir())
    assert digest(r.STAMP) == initial
    r.check_base(r.load(r.STAMP))


def test_oecd_access_denial_is_not_retried(tmp_path):
    with patch("pipeline.__main__.urlopen", side_effect=HTTPError(r.LATEST,403,"",{},None)) as get:
        with pytest.raises(HTTPError):
            r.run("tiva", tmp_path/"trial", DAY)
        assert get.call_count == 1
    assert not list(tmp_path.iterdir())


def test_new_archive_requires_review():
    assert r.check_catalogue("BACI_HS17_V202701.zip "+baci.ARCHIVE) == baci.ARCHIVE
    for archive in ["BACI_HS17_V202601.zip", "BACI_HS22_V202701.zip",
                    baci.ARCHIVE+" BACI_HS22_V202701.zip"]:
        with pytest.raises(ValueError):
            r.check_catalogue(archive)


def test_baci_never_stacks_editions(tmp_path):
    with ZipFile(tmp_path/"mixed.zip","w") as z:
        for y in baci.YEARS:
            z.writestr(f"BACI_HS22_Y{y}_V202601.csv","")
        z.writestr("BACI_HS17_Y2024_V202601.csv","")
        with pytest.raises(ValueError, match="edition"):
            baci.validate_edition(z)


@pytest.mark.parametrize("failure", ["version","agency","dimension","unit","measure"])
def test_tiva_schema(tmp_path, failure):
    key = "DSD_TIVA_MAINLV@DF_MAINLV"
    dims = "".join(f'<Dimension id="{x}"/>' for x in tiva.BASE)
    xml = (f'<Root><Dataflow id="{key}" agencyID="OECD.STI.PIE" version="1.2" isFinal="true">'
           f'<Name>2026 edition</Name></Dataflow>{dims}</Root>')
    if failure == "version":
        xml = xml.replace("1.2","1.3")
    if failure == "agency":
        xml = xml.replace("OECD.STI.PIE","other")
    if failure == "dimension":
        xml = xml.replace("REF_AREA","other")
    (tmp_path/"MAINLV.xml").write_text(xml)
    row = ("STRUCTURE,ACTION,STRUCTURE_ID,STRUCTURE_NAME,MEASURE,REF_AREA,Reference area,"
           "ACTIVITY,Economic activity,COUNTERPART_AREA,UNIT_MEASURE,FREQ,TIME_PERIOD,OBS_VALUE,UNIT_MULT\n"
           f"DATAFLOW,I,OECD.STI.PIE:{key}(1.2),2026 edition,EXGR,DEU,Germany,A,Test,W,USD,A,2024,1,6\n")
    if failure == "unit":
        row = row.replace(",USD,",",EUR,")
    if failure == "measure":
        row = row.replace(",EXGR,",",FAKE,")
    (tmp_path/"MAINLV.csv").write_text(row)
    with pytest.raises(ValueError):
        tiva.build(tmp_path,tmp_path/"out",DAY)
    assert not (tmp_path/"out").exists()


def test_schedules_and_privileges():
    workflow = yaml.load(Path(".github/workflows/refresh.yml").read_text(), Loader=yaml.BaseLoader)
    assert set(workflow["on"]) == {"workflow_dispatch","schedule"}
    assert {row["cron"] for row in workflow["on"]["schedule"]} == {
        "17 7 6 * *", "31 7 7 1,4,7,10 *", "43 7 * * 2"}
    assert workflow["permissions"] == {"contents":"read"}
    rehearsal = workflow["jobs"]["rehearsal"]
    assert "workflow_dispatch" in rehearsal["if"] and "permissions" not in rehearsal
    assert rehearsal["steps"][-1]["with"]["path"] == "rehearsal.txt"
    check = workflow["jobs"]["check"]
    assert "inputs.source != 'rehearsal'" in check["if"]
    assert "refs/heads/main" in check["if"] and "public" in check["if"]
    assert "permissions" not in check
    steps = check["steps"]
    for step in steps:
        if "uses" in step:
            assert re.fullmatch(r"actions/[^@]+@[a-f0-9]{40}", step["uses"])
        assert "git push" not in step.get("run","")
    assert steps[-1]["if"] == "success() && inputs.approval != ''"
    assert steps[-1]["with"]["path"] == "data/processed/refresh/review.patch"
    assert steps[-1]["with"]["retention-days"] == "1"


@pytest.fixture
def short_repo():
    # Deep Windows temp paths can exceed MAX_PATH with hashed receipt names.
    parent = Path("data/interim").resolve()
    parent.mkdir(parents=True, exist_ok=True)
    with TemporaryDirectory(dir=parent) as folder:
        yield Path(folder)


def test_replay_revision_approval_and_receipt(short_repo, monkeypatch):
    """Exercise a real git patch in a disposable repo with synthetic observations."""
    tmp_path = short_repo
    monkeypatch.chdir(tmp_path)
    def git(*args):
        return subprocess.check_output(["git","-c","user.name=Test","-c","user.email=test@example.invalid",
                                        "-c","core.autocrlf=false","-c","commit.gpgsign=false",*args])
    git("init","-q")
    r.PUBLIC.mkdir(parents=True)
    r.STAMP.parent.mkdir()
    (tmp_path/".gitattributes").write_text("*.json text eol=lf\n")
    row = {"AAA":[100, 1, 100, None, None, None, None, 0, 5, 0, 5, 5, -5]}
    write(r.PUBLIC/"wdi-2024.json",row)
    write(r.PUBLIC/"economies.json",{"AAA":{"wdi":"AAA"}})
    manifest = {"wdi":{"coverage":{"2024":[]},"updated":"2026-12-16"},
                "files":{"wdi-2024.json":digest(r.PUBLIC/"wdi-2024.json")}}
    write(r.PUBLIC/"manifest.json",manifest)
    stamp = {"wdi":{"retrieved":DAY.isoformat(),"updated":"2026-12-16"},
             "files":{"manifest.json":digest(r.PUBLIC/"manifest.json")}}
    write(r.STAMP, stamp)
    git("add",".")
    git("commit","-qm","Synthetic baseline")
    previous = git("rev-parse","HEAD").decode().strip()
    folder = tmp_path/"work"
    out = folder/"data"
    shutil.copytree(r.PUBLIC,out)
    first = r.review("wdi",folder,DAY)
    assert first["status"] == "unchanged" and first == r.review("wdi",folder,DAY)
    with pytest.raises(ValueError,match="no revisions"):
        r.review("wdi",folder,DAY,first["fingerprint"])
    row["AAA"][3] = 0
    write(out/"wdi-2024.json",row)
    manifest["files"]["wdi-2024.json"] = digest(out/"wdi-2024.json")
    write(out/"manifest.json",manifest)
    revised = r.review("wdi",folder,DAY)
    assert revised["status"] == "review" and revised["counts"]["added"] == 1
    with pytest.raises(ValueError,match="Stale"):
        r.review("wdi",folder,DAY,first["fingerprint"])
    assert not (folder/"review.patch").exists()
    r.review("wdi",folder,DAY,revised["fingerprint"])
    assert not git("diff","HEAD")
    git("apply","--index","work/review.patch")
    git("commit","-qm","Synthetic review")
    receipt.verify(previous)
    with pytest.raises(ValueError):
        receipt.verify(git("rev-parse","HEAD").decode().strip())
    assert r.load(r.PUBLIC/"wdi-2024.json") == row

@pytest.mark.parametrize("case", ["new","rights","loss","short","duplicate","units","wrongYear"])
def test_public_bulk_revision_rules(case,tmp_path,monkeypatch):
    """One fictitious economy, one observation year and the real nine-series schema."""
    from pipeline import public_wdi as wb, wdi
    monkeypatch.setattr(wb,"BASE",tmp_path)
    write(tmp_path/"economies.json",{"AAA":{"wdi":"AAA","name":"Test"}})
    write(tmp_path/"wdi-2024.json",{"AAA":[1]*13})
    meta = {"coverage":{"2024":[1]*13}, "updated":"2026-12-16", "columns":wdi.COLUMNS,
            "series":{key:{"source":"Test"} for key in wdi.SERIES}}
    write(tmp_path/"manifest.json",dict(wdi=meta,inputs={},files={}))
    headers = ["Series Code,License Type,Source,Periodicity,Unit of measure"]
    source = ["Country Name,Country Code,Indicator Name,Indicator Code,2024"]
    for key,(code,name) in wdi.SERIES.items():
        unit = "Unit" if key=="population" else "%" if key.endswith("Pct") else "current US$"
        if case=="units":
            unit="tonnes"
        license_type = "restricted" if case=="rights" else "CC BY-4.0"
        headers.append(f"{code},{license_type},Test,Annual,{unit}")
        amount = 2 if key=="tradePct" else 1
        if key=="population":
            amount = "" if case=="loss" else 0
        source.append(f'Test,AAA,"{name}",{code},{amount}')
    if case=="duplicate":
        source.append(source[-1])
    if case=="short":
        source.pop()
    if case=="wrongYear":
        source[0]=source[0].replace("2024","2023")
    archive = tmp_path/"source.zip"
    with ZipFile(archive,"w") as z:
        z.writestr("WDICountry.csv","Country Code,Table Name,Region\nAAA,Test,Test")
        z.writestr("WDISeries.csv","\n".join(headers))
        z.writestr("WDICSV.csv","\n".join(source))
    out = tmp_path/"result"
    if case=="new":
        wb.stage(archive,out,updated=DAY)
        assert r.load(out/"manifest.json")["wdi"]["updated"] == DAY.isoformat()
        assert r.load(out/"wdi-2024.json")["AAA"][1] == 0
    else:
        with pytest.raises(ValueError):
            wb.stage(archive,out,updated=DAY)
        assert not out.exists()


def test_unreviewed_baci_version_is_quarantined(tmp_path):
    from pipeline.inspect_baci import inventory
    source = tmp_path/"BACI_HS22_V202602.zip"
    with ZipFile(source,"w") as z:
        z.writestr("Readme.txt","Version: 202602\nRelease Date: 2026 02 01\n"
                   "Values in thousand USD and quantities in metric tons")
        z.writestr("country_codes_V202602.csv","country_code,country_name,country_iso2,country_iso3\n4,Afghanistan,AF,AFG")
        z.writestr("product_codes_HS22_V202602.csv","code,description\n010121,Test")
        for year in [2022,2023]:
            z.writestr(f"BACI_HS22_Y{year}_V202602.csv",f"t,i,j,k,v,q\n{year},4,20,010121,1,1")
    report = inventory(source,"V202602")
    assert sorted(report["annual"]) == ["2022","2023"]
    assert report["provisionalYears"] is None
    assert report["changedAreas"] and report["changedProducts"]
