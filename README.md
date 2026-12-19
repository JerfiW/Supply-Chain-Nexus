# Supply Chain Nexus

An open-source geopolitical intelligence project exploring who depends on whom in international trade. The long-term goal is to measure economic vulnerability and simulate supply chain disruptions.

The local preview lets you select 177 map areas and 63 additional directory entries without separate polygons, zoom, reset the view and read the methodology. The map currently shows geography only. The offline pipeline prepares World Bank annual indicators for 1960–2025 and CEPII BACI bilateral merchandise totals and concentration for 2022–2024. Observation coverage varies. Map integration and disruption scenarios are planned.

## Run on Windows
With Node 26 and npm installed, open PowerShell in the repository and run

```powershell
cd frontend
npm.cmd ci
npm.cmd run dev
```

Open the local URL Vite prints. See [development](docs/DEVELOPMENT.md) for Python setup and tests.

[Audit and coverage](docs/AUDIT.md) · [Roadmap](docs/ROADMAP.md) · [Sources and coverage](docs/DATA_SOURCES.md) · [Methods](docs/METHODOLOGY.md) · [Contributing](CONTRIBUTING.md)

Code is [MIT licensed](LICENSE). See [data terms](DATA_LICENSES.md).
