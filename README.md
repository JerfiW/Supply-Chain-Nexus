# Supply Chain Nexus

[Open the live explorer](https://jerfiw.github.io/Supply-Chain-Nexus/) · [Try a scenario](https://jerfiw.github.io/Supply-Chain-Nexus/?view=lab)

An open-source geopolitical intelligence project exploring who depends on whom in international trade. Use historical data to compare economies and simulate direct exposure to trade disruptions. The site serves a reviewed snapshot. Updates require manual approval.

The explorer maps World Bank indicators (1960–2025) and CEPII BACI merchandise relationships (2022–2024). Search by name or three-letter code, compare years, inspect concentration and map a supplier's or market's share of each economy's trade. The panel covers 177 map areas and 63 additional directory entries without separate polygons. Observation coverage varies. BACI 2024 is provisional.

![Germany in the 2024 trade openness view with its five leading import suppliers](docs/explorer.png)

Choose **Full country profile** in the sidebar. Compare two economies, inspect historical charts and download analytical CSV tables. Trading partners shows both perspectives on the same merchandise flow. Product mix groups all recorded imports or exports by two-digit HS22 chapter for 2022–2024. The [methods](docs/METHODOLOGY.md) explain the denominators and gaps.

![Germany and France with matching 2024 indicators and trade openness trends](docs/country-profile.png)

Sources include The World Bank, World Development Indicators and its [listed providers](frontend/public/data/manifest.json), CEPII BACI HS22 V202601 (catalogue updated 30 January 2026) and Natural Earth. Nexus calculates ratios, aggregates trade and draws relationships. [World Bank dataset terms](https://www.worldbank.org/ext/en/legal/terms-conditions/datasets) and [data rights](DATA_LICENSES.md) apply. Reusers must retain provider credits and downstream conditions.

Choose **Supply chains** to investigate a product such as 850760 (lithium-ion accumulators), combine [strategic groups](docs/STRATEGIC_PRODUCTS.md), map partner shares, compare bilateral flows, screen potential suppliers and download tables. All 5,606 observed HS22 products are searchable. Only the required headings load.

Choose **Value added** for [OECD TiVA 2026](https://www.oecd.org/en/topics/sub-issues/trade-in-value-added.html) estimates across 83 economies and ten activity selections, 1995–2024, with origins for 2024. OECD Data Explorer, accessed 20 December 2026. Keep OECD acknowledgement downstream. These industry estimates are separate from direct merchandise flows. See [coverage](docs/DATA_SOURCES.md) and the [verification report](docs/STATUS.md).

Open **Scenarios** or select **Simulate this trade** in Supply chains. Try a supplier restriction, reduced foreign demand or a bilateral disruption. Set severity, recovery and duration, inspect the map, pin a comparison or download the results. These [hypothetical calculations](docs/METHODOLOGY.md#scenario-laboratory--direct-accounting-model-1) use historical BACI merchandise values and hold other trade relationships fixed.

![Direct exposure illustration using China’s 2024 sales of lithium-ion accumulators to Germany](docs/scenario-lab.png)

## Run on Windows
With Node 26 and npm installed, open PowerShell in the repository and run

```powershell
cd frontend
npm.cmd ci
npm.cmd run dev
```

Open the local URL Vite prints. See [development](docs/DEVELOPMENT.md) for Python setup and tests.

[Data update process](docs/UPDATES.md) · [Deployment](docs/DEPLOYMENT.md) · [Audit and coverage](docs/AUDIT.md) · [Roadmap](docs/ROADMAP.md) · [Sources and coverage](docs/DATA_SOURCES.md) · [Methods](docs/METHODOLOGY.md) · [Contributing](CONTRIBUTING.md)

Code is [MIT licensed](LICENSE). See [data terms](DATA_LICENSES.md).
