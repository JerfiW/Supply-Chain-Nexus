# Supply Chain Nexus

[Open the live explorer](https://jerfiw.github.io/Supply-Chain-Nexus/) · [Try a scenario](https://jerfiw.github.io/Supply-Chain-Nexus/?view=lab)

Created by **Jerfi Wigley**, Nexus is an open-source research tool for exploring trade dependencies. Use historical data to compare economies and simulate direct exposure to trade disruptions. The site serves a reviewed snapshot. Updates require manual approval.

The home page opens on a world map with no economy selected. Select an economy on the map or search by name or three-letter code. The Nexus logo returns to the clean map. **Global explorer** keeps your current selection.

The explorer maps World Bank indicators (1960–2025) and CEPII BACI merchandise relationships (2022–2024). Compare years, inspect concentration and map a supplier's or market's share of each economy's trade. The panel covers 177 map areas and 63 additional directory entries without separate polygons. Observation coverage varies. BACI 2024 is provisional.

![World map of 2024 trade openness with no economy selected](docs/explorer.png)

Choose **Full country profile** in the sidebar. Compare two economies, inspect historical charts and download analytical CSV tables. Trading partners shows both perspectives on the same merchandise flow. Product mix groups all recorded imports or exports by two-digit HS22 chapter for 2022–2024. The [methods](docs/METHODOLOGY.md) explain the denominators and gaps.

![Germany and France with matching 2024 indicators and trade openness trends](docs/country-profile.png)

Sources include The World Bank, World Development Indicators and its [listed providers](frontend/public/data/manifest.json), CEPII BACI HS22 V202601 (catalogue updated 30 January 2026) and Natural Earth. Nexus calculates ratios, aggregates trade and draws relationships. [World Bank dataset terms](https://www.worldbank.org/ext/en/legal/terms-conditions/datasets) and [data rights](DATA_LICENSES.md) apply. Reusers must retain provider credits and downstream conditions.

Choose **Supply chains** to investigate a product such as 850760 (lithium-ion accumulators), combine [strategic groups](docs/STRATEGIC_PRODUCTS.md), map partner shares, compare bilateral flows, screen potential suppliers and download tables. All 5,606 observed HS22 products are searchable. Only the required headings load.

Choose **Trade in Value Added** for [OECD TiVA 2026](https://www.oecd.org/en/topics/sub-issues/trade-in-value-added.html) estimates across 83 economies and ten activity selections, 1995–2024, with origins for 2024. OECD Data Explorer, accessed 20 December 2026. Keep OECD acknowledgement downstream. These industry estimates are separate from direct merchandise flows. See [coverage](docs/DATA_SOURCES.md) and the [verification report](docs/STATUS.md).

Open **Scenario Laboratory** or select **Simulate this trade** in Supply chains. Try a supplier restriction, reduced foreign demand or a bilateral disruption. Set severity, recovery and duration, inspect the map, pin a comparison or download the results. These [hypothetical calculations](docs/METHODOLOGY.md#scenario-laboratory--direct-accounting-model-1) use historical BACI merchandise values and hold other trade relationships fixed.

![Direct exposure illustration using China’s 2024 sales of lithium-ion accumulators to Germany](docs/scenario-lab.png)

Shortfall equals the affected annual flow multiplied by months divided by 12, the disruption rate and the fraction assumed unrecovered. Shorter periods assume uniform monthly trade. The user sets recovery. The result measures direct gross trade exposure. It cannot predict production, prices, GDP or welfare losses.

## Data and review

The [update process](docs/UPDATES.md) checks World Bank bulk data monthly, the BACI catalogue weekly, the full BACI archive monthly and OECD TiVA quarterly. A successful check can find no change, report revisions or flag a new edition for review. The workflow cannot commit data. Publishing a revision requires human review, a verified patch or coordinated edition update, and a reviewed merge. Open **Methodology** for source dates, coverage and attribution. Gaps remain unavailable. Current-dollar values include price changes, and recorded exports do not establish replacement capacity.

[Project overview and examples](docs/PORTFOLIO.md) · [Verification and limitations](docs/STATUS.md)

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
