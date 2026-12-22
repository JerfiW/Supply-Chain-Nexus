"""Check the permissions and triggers of repository-managed automation."""
from pathlib import Path
import re

import yaml


WORKFLOWS = Path(".github/workflows")


def test_actions_pinned_and_write_permissions_isolated():
    for path in WORKFLOWS.glob("*.y*ml"):
        workflow = yaml.load(path.read_text(encoding="utf-8"), Loader=yaml.BaseLoader)
        assert workflow["permissions"] == {"contents": "read"}, path
        assert "pull_request_target" not in workflow["on"], path
        for name, job in workflow["jobs"].items():
            if (path.name, name) != ("pages.yml", "deploy"):
                assert job.get("permissions", workflow["permissions"]) == {"contents": "read"}
                assert "environment" not in job
            for step in job["steps"]:
                if "uses" in step:
                    assert re.fullmatch(r"[^@]+@[a-f0-9]{40}", step["uses"]), path
                    if step["uses"].startswith("actions/checkout@"):
                        assert step["with"]["persist-credentials"] == "false"


def test_quality_checks_cover_pull_requests_without_deployment():
    source = (WORKFLOWS / "quality.yml").read_text(encoding="utf-8")
    config = yaml.load(source, Loader=yaml.BaseLoader)
    assert config["on"]["pull_request"] == {"branches": ["main"]}
    assert config["on"]["push"]["branches"] == ["main"]
    assert {"frontend/**", "pipeline/**", ".github/workflows/**"} <= set(config["on"]["push"]["paths"])
    assert set(config["jobs"]) == {"test"}
    assert "secrets" not in source and "deploy-pages" not in source
    for check in ("python -m pytest", "npm test", "npm run build", "diff -qr public/data dist/data"):
        assert check in source

def test_public_build_restricts_scripts_and_credentials():
    for name in ("quality", "pages"):
        source = (WORKFLOWS / f"{name}.yml").read_text(encoding="utf-8")
        assert "npm ci --ignore-scripts" in source
        assert "secrets." not in source
    page = Path("frontend/index.html").read_text(encoding="utf-8")
    for policy in ("script-src 'self';", "base-uri 'none'", "object-src 'none'", "no-referrer"):
        assert policy in page
    assert '<script src="http' not in page
