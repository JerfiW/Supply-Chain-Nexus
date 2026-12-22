# Supply Chain Nexus

Explore international trade dependencies and test transparent scenarios using historical trade data.

**[Open Supply Chain Nexus](https://jerfiw.github.io/Supply-Chain-Nexus/)** · [User guide](https://github.com/JerfiW/Supply-Chain-Nexus/wiki) · [Documentation](docs/PORTFOLIO.md) · [Data sources](docs/DATA_SOURCES.md) · [Methodology](docs/METHODOLOGY.md) · [MIT licence](LICENSE) · [Data rights](DATA_LICENSES.md) · [Security](SECURITY.md)

[![Global explorer showing World Bank trade openness in 2024](docs/explorer.png)](https://jerfiw.github.io/Supply-Chain-Nexus/)

## Why Supply Chain Nexus?

Where does Germany buy lithium-ion batteries? How much of its supply comes from a single partner? What if those purchases fall by half? Nexus brings the country profile, product records and a [worked scenario](https://jerfiw.github.io/Supply-Chain-Nexus/?view=lab) together so you can check the figures behind each answer.

For a different perspective, explore how industries in one economy contribute value to another economy’s exports. Keep these OECD estimates separate from goods crossing borders and from hypothetical scenarios.

Created by **Jerfi Wigley**. The open-source explorer serves a reviewed snapshot. Economic data updates require human approval.

## Explore the data

The home page opens on a world map with no economy selected. Select an economy on the map or search by name or three-letter code. The Nexus logo returns to the clean map. **Global explorer** keeps your current selection.

The explorer maps World Bank indicators (1960–2025) and CEPII BACI merchandise relationships (2022–2024). Compare years, inspect concentration and map a supplier's or market's share of each economy's trade. The panel covers 177 map areas and 63 additional directory entries without separate polygons. Observation coverage varies. BACI 2024 is provisional.

Choose **Full country profile** in the sidebar. Compare two economies, inspect historical charts and download analytical CSV tables. Trading partners shows both perspectives on the same merchandise flow. Product mix groups all recorded imports or exports by two-digit HS22 chapter for 2022–2024. The [methods](docs/METHODOLOGY.md) explain the denominators and gaps.

![Germany and France with matching 2024 indicators and trade openness trends](docs/country-profile.png)

Sources include The World Bank, World Development Indicators and its [listed providers](frontend/public/data/manifest.json), CEPII BACI HS22 V202601 (catalogue updated 30 January 2026) and Natural Earth. Nexus calculates ratios, aggregates trade and draws relationships. [World Bank dataset terms](https://www.worldbank.org/ext/en/legal/terms-conditions/datasets) and [data rights](DATA_LICENSES.md) apply. Reusers must retain provider credits and downstream conditions.

Open [Economic blocs](https://jerfiw.github.io/Supply-Chain-Nexus/?view=blocs&bloc=eu27&against=g7&sy=2024&side=imports) to compare two groups or build your own from 225 economies and territories. Explore internal trade, external suppliers and export markets on the map. Choose all merchandise, a product or strategic groups for 2022–2024. Inspect the sales behind the totals, share the URL or download a CSV. The [five preset rosters](docs/DATA_SOURCES.md#bloc-membership-v1) stay fixed across years. [External partner shares](docs/METHODOLOGY.md#economic-blocs) exclude trade between members.

Choose **Supply chains** to investigate a product such as 850760 (lithium-ion accumulators), combine [strategic groups](docs/STRATEGIC_PRODUCTS.md), map partner shares, compare bilateral flows, screen potential suppliers and download tables. All 5,606 observed HS22 products are searchable. Only the required headings load.

Choose **Trade in Value Added** for [OECD TiVA 2026](https://www.oecd.org/en/topics/sub-issues/trade-in-value-added.html) estimates across 83 economies and ten activity selections, 1995–2024, with origins for 2024. OECD Data Explorer, accessed 20 December 2026. Keep OECD acknowledgement downstream. These industry estimates are separate from direct merchandise flows. See [coverage](docs/DATA_SOURCES.md) and the [verification report](docs/STATUS.md).

Within [Trade in Value Added](https://jerfiw.github.io/Supply-Chain-Nexus/?view=tiva&area=Germany), choose **Industry links · 2024**. Compare six manufacturing industries across 83 economies. This separate OECD TiVA selection (accessed 21 December 2026) traces the origin of value embodied in exports. It includes indirect contributions. Direct industry purchases and cascading disruption effects cannot be inferred.

Try [Foreign exposure · 2024](https://jerfiw.github.io/Supply-Chain-Nexus/?view=tiva&area=Germany&lens=exposure&exportIndustry=C29&origin=CHN&originIndustry=C26) under **Trade in Value Added**. Choose an exporting economy and industry to see how much export value came from abroad. Compare up to 82 foreign economies, select one to inspect six industries, and download a CSV with definitions. Percentages use the exporting industry's total gross exports. Each economy's all-industry value already includes its six detailed contributions. These estimates include indirect contributions and cannot tell you how much trade would be lost. [Worked example](docs/METHODOLOGY.md#foreign-exposure-in-exports--2024).

Open **Scenario Laboratory** or select **Simulate this trade** in Supply chains. Try a supplier restriction, reduced foreign demand or a bilateral disruption. Set severity, recovery and duration, inspect the map, pin a comparison or download the results. These [hypothetical calculations](docs/METHODOLOGY.md#scenario-laboratory--direct-accounting-model-1) use historical BACI merchandise values and hold other trade relationships fixed.

![Direct exposure illustration using China’s 2024 sales of lithium-ion accumulators to Germany](docs/scenario-lab.png)

Shortfall equals the affected annual flow multiplied by months divided by 12, the disruption rate and the fraction assumed unrecovered. Shorter periods assume uniform monthly trade. The user sets recovery. The result measures direct gross trade exposure. It cannot predict production, prices, GDP or welfare losses.

## Data and review

The [update process](docs/UPDATES.md) checks World Bank bulk data monthly, the BACI catalogue weekly, the full BACI archive monthly and the original OECD TiVA indicators quarterly. The industry links extract has a separate manual review cycle. A successful check can find no change, report revisions or flag a new edition for review. The workflow cannot commit data. Publishing a revision requires human review, a verified patch or coordinated edition update, and a reviewed merge. Open **Methodology** for source dates, coverage and attribution. Gaps remain unavailable. Current-dollar values include price changes, and recorded exports do not establish replacement capacity.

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

## Briefings, sensitivity and privacy

Open a **Full country profile → Create briefing** or [try Germany in 2024](https://jerfiw.github.io/Supply-Chain-Nexus/?area=Germany&profile=1&observation=2024&brief=1). Choose sections and **Print / Save PDF**, CSV or a link. For a hypothetical case open the affected profile from Scenario Laboratory and tick Lab scenario.

In [Scenario Laboratory](https://jerfiw.github.io/Supply-Chain-Nexus/?view=lab), expand **Recovery sensitivity** to compare hypothetical rates and download the table. All other settings stay fixed. These are accounting examples. [Methods](docs/METHODOLOGY.md) · [Privacy and optional analytics](docs/PRIVACY.md).
