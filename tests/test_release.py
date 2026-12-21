"""Protect the public release boundary separately from the monthly candidate job."""
import json
from pathlib import Path

import yaml

DATA = Path("frontend/public/data")


def test_public_source_boundary():
    meta = json.loads((DATA / "manifest.json").read_bytes())
    assert set(meta["inputs"]) == {"WDI_CSV.zip", "BACI_HS22_V202601.zip"}
    assert meta["inputs"]["WDI_CSV.zip"]["url"] == "https://databank.worldbank.org/data/download/WDI_CSV.zip"
    assert len(meta["wdi"]["series"]) == 9
    assert all(s["license"] == "CC BY-4.0" and s["source"] for s in meta["wdi"]["series"].values())
    assert all("region" not in x for x in json.loads((DATA/"economies.json").read_bytes()).values())
    products = json.loads((DATA / "products/index.json").read_bytes())
    tiva = json.loads((DATA / "tiva/index.json").read_bytes())
    files = {"manifest.json", *meta["files"], "products/index.json", "tiva/index.json"}
    files.update("products/" + h + ".bin" for h in products["files"])
    files.update("tiva/" + k + ".json" for k in tiva["files"])
    files.add("industry/index.json")
    files.update(json.loads((DATA/"industry/index.json").read_bytes())["files"])
    assert files == {p.relative_to(DATA).as_posix() for p in DATA.rglob("*") if p.is_file()}
    assert all(f.endswith((".json", ".bin")) for f in files)


def test_reviewed_pages_deployment():
    wf = yaml.load(Path(".github/workflows/pages.yml").read_text(), Loader=yaml.BaseLoader)
    assert set(wf["on"]) == {"workflow_dispatch", "push"}
    assert wf["on"]["push"] == {"branches": ["main"], "paths": ["releases/approved/*.json"]}
    assert wf["permissions"] == {"contents": "read"}
    build, deploy = wf["jobs"]["build"], wf["jobs"]["deploy"]
    assert "refs/heads/main" in build["if"] and "public" in build["if"]
    assert deploy["needs"] == "build"
    assert deploy["permissions"] == {"contents": "read", "pages": "write", "id-token": "write"}
    assert build["steps"][-1]["with"]["path"] == "frontend/dist"
    for job in [build, deploy]:
        for step in job["steps"]:
            if "uses" in step:
                assert len(step["uses"].split("@")[1]) == 40
