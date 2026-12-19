# Supply Chain Nexus

An open-source geopolitical intelligence project exploring who depends on whom in international trade. The long-term goal is to measure economic vulnerability and simulate supply chain disruptions.

The local explorer maps World Bank indicators (1960–2025) and CEPII BACI merchandise relationships (2022–2024). Search by name or three-letter code, compare years, inspect concentration and map a supplier's or market's share of each economy's trade. The panel covers 177 map areas and 63 additional directory entries without separate polygons. Observation coverage varies. BACI 2024 is provisional.

![Germany in the 2024 trade openness view with its five leading import suppliers](docs/explorer.png)

Sources include The World Bank, World Development Indicators and its [listed providers](frontend/public/data/manifest.json), CEPII BACI HS22 V202601 (catalogue updated 30 January 2026) and Natural Earth. Nexus calculates ratios, aggregates trade and draws relationships. [World Bank dataset terms](https://www.worldbank.org/ext/en/legal/terms-conditions/datasets) and [data rights](DATA_LICENSES.md) apply. Public distribution review is still open.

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
