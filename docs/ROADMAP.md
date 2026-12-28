## PART VI — COMPLETE DEVELOPMENT ROADMAP
The following is the agreed development roadmap. Preserve every phase in the repository.

Work incrementally and ensure each meaningful milestone produces a functional, tested improvement.
### Phase 0 — Development environment
Status — JerfiW access and administrator permissions verified.
- [x] 0.1 Verify GitHub account and repository access.
- [x] 0.2 Verify GitHub Desktop setup where accessible.
- [x] 0.3 Verify Visual Studio Code setup where accessible.
- [x] 0.4 Verify Python 3.13 and pip.
- [x] 0.5 Verify Node.js and npm.
- [x] 0.6 Verify Git installation.
- [x] 0.7 Verify local project workspace.
- [x] 0.8 Verify repository cloning.
- [x] 0.9 Verify Git status and remote configuration.
- [x] 0.10 Resolve any remaining environment problems.
Previously successful Windows Command Prompt tests included Python 3.13.17, pip 26.2.2 and a basic Python calculation.

A previous VS Code PowerShell session failed to recognise Python, npm and Git. Determine whether this remains a problem if operating on my local computer.

Do not unnecessarily reinstall working software.
### Phase 1 — Project architecture
Objective: Create the complete technical and organisational foundation for Nexus.
- [x] 1.1 Inspect existing files and development environment.
- [x] 1.2 Establish the official project specification.
- [x] 1.3 Create permanent agent instructions.
- [x] 1.4 Create the complete roadmap and progress tracking documents.
- [x] 1.5 Establish the repository directory structure.
- [x] 1.6 Configure .gitignore.
- [x] 1.7 Protect credentials, temporary files and raw datasets.
- [x] 1.8 Configure an isolated Python development environment.
- [x] 1.9 Establish Python dependency management.
- [x] 1.10 Create the React, TypeScript and Vite application.
- [x] 1.11 Configure compatible frontend dependencies.
- [x] 1.12 Establish the initial application navigation and layouts.
- [x] 1.13 Establish the initial Nexus design system.
- [x] 1.14 Configure development commands.
- [x] 1.15 Establish testing infrastructure.
- [x] 1.16 Run initial Python and frontend tests.
- [x] 1.17 Verify the application successfully starts and builds.
- [x] 1.18 Document the development environment.
- [x] 1.19 Update progress and prepare the initial Git checkpoint.
Expected result: A working, locally runnable application foundation with professional repository organisation, documentation and a complete development plan.
### Phase 2 — Economic data infrastructure
Objective: Establish reproducible access to credible economic statistics.
- [x] 2.1 Research and evaluate primary data providers.
- [x] 2.2 Review redistribution of the selected bulk WDI, BACI and TiVA files. See [terms and scope](../DATA_LICENSES.md).
- [x] 2.3 Establish the common country reference table.
- [x] 2.4 Establish data schemas.
- [x] 2.5 Connect to the World Bank API.
- [x] 2.6 Retrieve macroeconomic indicators.
- [x] 2.7 Retrieve historical merchandise trade data.
- [x] 2.8 Evaluate and integrate BACI. Verified for HS22 V202601, 2022–2024.
- [x] 2.9 Standardise country identifiers.
- [x] 2.10 Standardise product classifications. Six-digit HS22 only. No cross-revision harmonisation.
- [x] 2.11 Implement cleaning and transformation.
- [x] 2.12 Implement missing data handling.
- [x] 2.13 Implement source metadata.
- [x] 2.14 Calculate initial dependence indicators.
- [x] 2.15 Generate optimised frontend datasets.
- [x] 2.16 Test statistical accuracy.
- [x] 2.17 Test pipeline reproducibility. Clean checkout passed with current sources. Archived inputs required if providers revise the vintage.
- [x] 2.18 Introduce basic scheduled data collection. [Hosted manual run passed](STATUS.md). First cron execution still pending.
- [x] 2.19 Document source limitations.
Expected result: Validated, reproducible economic data ready for application integration. See the [Phase 1 and 2 audit](AUDIT.md) for evidence and boundaries.
### Phase 3 — Interactive global map
Objective: Build the central geographical visualisation.
- [x] 3.1 Finalise the initial visual identity.
- [x] 3.2 Create the primary navigation.
- [x] 3.3 Implement the full-screen map layout.
- [x] 3.4 Integrate MapLibre.
- [x] 3.5 Integrate appropriate geographical boundaries.
- [x] 3.6 Connect actual economic statistics.
- [x] 3.7 Implement selectable economic indicators.
- [x] 3.8 Implement choropleth colour scales.
- [x] 3.9 Implement legends.
- [x] 3.10 Implement country hover information.
- [x] 3.11 Implement country selection.
- [x] 3.12 Implement country search.
- [x] 3.13 Implement year selection.
- [x] 3.14 Implement historical comparison.
- [x] 3.15 Implement trade direction filters.
- [x] 3.16 Implement bilateral flow visualisation.
- [x] 3.17 Implement source and freshness information.
- [x] 3.18 Optimise geographical rendering.
- [x] 3.19 Test responsiveness and accessibility.
Expected result: A functional interactive world map displaying real economic indicators.

Verified locally on codex/phase-3 with an Equal Earth map and optional MapLibre globe. Tests cover the 2024 WDI and BACI examples, 1960 and 2025 coverage, changes, map interactions, a production subpath preview, and automated accessibility checks in desktop and mobile-width Edge. See [status](STATUS.md) for limitations. Physical-device and additional browser checks remain part of Phase 8. See Phase 5 for product-specific layers.
### Phase 4 — Country intelligence
Objective: Develop comprehensive country-level analytical profiles.
- [x] 4.1 Create the country information sidebar.
- [x] 4.2 Create expanded country pages.
- [x] 4.3 Implement macroeconomic profiles.
- [x] 4.4 Implement major import supplier charts.
- [x] 4.5 Implement major export destination charts.
- [x] 4.6 Implement product composition visualisations.
- [x] 4.7 Calculate supplier HHI.
- [x] 4.8 Calculate export-market HHI.
- [x] 4.9 Calculate concentration ratios.
- [x] 4.10 Implement historical trend charts.
- [x] 4.11 Implement economic exposure indicators.
- [x] 4.12 Implement country comparison.
- [x] 4.13 Implement downloadable analytical tables.
- [x] 4.14 Validate calculations against source data.
- [x] 4.15 Document limitations.
Expected result: Detailed economic intelligence profiles for countries with sufficient data coverage.

Local verification on codex/phase-4 covers two economies at a time and the available annual series. Step 4.6 covers all recorded imports and exports grouped by two-digit HS22 prefix, across partners, for 2022–2024. Step 4.11 covers national gross trade relative to GDP within WDI and reciprocal partner exposure within BACI. The additional bilateral export-to-GDP measure in specification §14.11 remains deferred pending reconciliation of customs and national accounting areas. No strategic classification, bloc analysis, six-digit trade browser or product-specific bilateral exposure is claimed here. See [methods](METHODOLOGY.md) and [evidence](STATUS.md).

### Phase 5 — Strategic supply chain intelligence
Objective: Investigate product-specific international economic vulnerabilities.
- [x] 5.1 Define strategic commodity categories.
- [x] 5.2 Document relevant HS product codes.
- [x] 5.3 Integrate product-level bilateral trade.
- [x] 5.4 Create commodity selection controls.
- [x] 5.5 Implement commodity-specific maps.
- [x] 5.6 Implement commodity-specific country profiles.
- [x] 5.7 Calculate bilateral dependency.
- [x] 5.8 Calculate global export concentration.
- [x] 5.9 Calculate bilateral asymmetry.
- [x] 5.10 Calculate revealed comparative advantage.
- [x] 5.11 Implement vulnerability rankings.
- [x] 5.12 Implement the bilateral relationship explorer.
- [x] 5.13 Develop alternative supplier identification.
- [x] 5.14 Implement trade network visualisations.
- [x] 5.15 Validate commodity classifications and calculations.
- [x] 5.16 Document all methods.
Expected result: A substantive economic security application capable of examining strategic commodity dependencies.

Verified locally on codex/phase-5. See the [classification](STRATEGIC_PRODUCTS.md), [calculations](METHODOLOGY.md), [source coverage](DATA_SOURCES.md) and [test record](STATUS.md). The supply-chain view includes all observed HS22 product values for 2022–2024, 12 versioned selections and links to the country profiles. A separate OECD TiVA 2026 view adds annual estimates for 1995–2024 and named origins for 2024.

Step 5.11 ranks economies by supplier or destination concentration as a single exposure indicator. Step 5.13 screens recorded exporters without assuming replacement capacity. Step 5.14 shows the selected economy’s network of leading trade relationships with mapped endpoints. No composite risk model, physical routing or scenario estimates are claimed. See [release evidence](STATUS.md).

### Phase 6 — Geopolitical scenario laboratory
Objective: Build the interactive economic disruption simulator.
- [x] 6.1 Establish model assumptions and formulas.
- [x] 6.2 Implement direct export restriction scenarios.
- [x] 6.3 Implement reduced foreign demand scenarios.
- [x] 6.4 Implement product-specific disruptions.
- [x] 6.5 Implement multiple-country scenarios.
- [x] 6.6 Implement severity controls.
- [x] 6.7 Implement duration controls.
- [x] 6.8 Implement substitution and recovery assumptions.
- [x] 6.9 Implement dynamic result recalculation.
- [x] 6.10 Implement baseline comparisons.
- [x] 6.11 Visualise affected countries on the map.
- [x] 6.12 Implement affected-economy rankings.
- [x] 6.13 Implement product exposure breakdowns.
- [x] 6.14 Implement scenario comparison.
- [x] 6.15 Implement scenario result downloads.
- [x] 6.16 Implement mathematical validation tests.
- [x] 6.17 Implement boundary and sensitivity tests.
- [x] 6.18 Document interpretation and limitations.
Expected result: An interactive simulator grounded in real trade data and transparent calculations.

Verified locally on codex/phase-6. [Model and evidence](METHODOLOGY.md#scenario-laboratory--direct-accounting-model-1) · [Test and release status](STATUS.md). Steps 6.2–6.5 cover product-specific restrictions, reduced demand and one-way or two-way bilateral shocks, with custom lists or all reporters. Duration is limited to 1–12 months at a uniform rate. Recovery is hypothetical. Maps, rankings, product and partner tables, two-case comparisons, reproducible links and CSV operate on the existing BACI snapshot. Neither supplier capacity nor indirect losses are inferred. Publication authorised after founder review.

### Phase 7 — Automated economic intelligence
Objective: Allow routine updates without manual intervention.

See [operating guide](UPDATES.md) and [verification record](STATUS.md) for local and hosted evidence. Manual GitHub checks verified WDI and TiVA source access and reconciliation, BACI release detection and a synthetic approval artifact. See [hosted evidence](UPDATES.md#hosted-checks-in-december-2026). A real receipt deployment, unattended schedules and sustained free capacity require separate verification. Provider changes require human review. Incremental delivery uses changed files, with full source scans. New BACI editions require review and a coordinated rebuild.
- [x] 7.1 Configure scheduled GitHub Actions.
- [x] 7.2 Establish automated release detection for the current WDI, HS22 and TiVA source identifiers.
- [ ] 7.3 Integrate recent monthly aggregate trade data.
- [ ] 7.4 Integrate recent commodity-level statistics where possible.
- [ ] 7.5 Implement incremental updates. Reviewed patches are incremental. Source processing still scans the full selection.
- [x] 7.6 Detect revised observations.
- [x] 7.7 Automate data transformation.
- [x] 7.8 Automate statistical recalculation.
- [x] 7.9 Implement automated data validation.
- [x] 7.10 Implement protection against incomplete releases.
- [x] 7.11 Display data freshness.
- [x] 7.12 Implement workflow failure diagnostics.
- [x] 7.13 Implement manual recovery procedures. Local replay and patch checks tested. Hosted rollback pending.
- [ ] 7.14 Verify unattended execution.
- [ ] 7.15 Validate free infrastructure usage.
Expected result: An application capable of automatically incorporating new economic data while retaining verified historical releases.
### Phase 8 — Testing and public launch

See [release checks](STATUS.md) and [deployment](DEPLOYMENT.md). Verified the deployed 3e5c17c release on 21 December 2026 in desktop Edge and Chrome at 1440 and 375 CSS pixels. Mobile coverage uses viewport emulation. Physical phones, other browser engines and full accessibility certification remain unverified. The licence review covers the selected extracts only.
Objective: Make Nexus professionally presentable and publicly accessible.
- [x] 8.1 Conduct comprehensive functional testing.
- [x] 8.2 Conduct statistical accuracy testing.
- [x] 8.3 Verify source attribution.
- [x] 8.4 Verify licensing compliance.
- [x] 8.5 Test data integrity.
- [x] 8.6 Test multiple browsers where available.
- [x] 8.7 Test desktop layouts.
- [x] 8.8 Test mobile layouts.
- [x] 8.9 Improve accessibility. Keyboard home link and mobile control bounds checked. Full certification outside this scope.
- [x] 8.10 Improve loading performance. Defer country-specific data at the unselected home. The optional globe remains lazy-loaded.
- [x] 8.11 Review application design. Desktop and narrow navigation inspected.
- [x] 8.12 Finalise methodological documentation.
- [x] 8.13 Finalise installation documentation.
- [x] 8.14 Prepare professional screenshots.
- [x] 8.15 Prepare GitHub Pages deployment.
- [x] 8.16 Obtain publication authorization.
- [x] 8.17 Publish the website.
- [x] 8.18 Verify the live application.
- [x] 8.19 Prepare the first official release.
- [x] 8.20 Prepare [portfolio summary, reproducible links and screenshots](PORTFOLIO.md).
Expected result: A public, functional and professionally documented open-source geopolitical intelligence website.
### Phase 9 — Advanced geopolitical intelligence
Objective: Expand Nexus into a sophisticated quantitative international political economy research platform.
- [x] 9.1 Investigate OECD input-output data. [Regular and extended ICIO 2026, access and rights](DATA_SOURCES.md#industry-links-and-icio--2026-edition).
- [x] 9.2 Integrate international industry relationships. The verified first scope is 2024 OECD TiVA industry-to-industry origins for 83 economies and six manufacturing industries. The regular ICIO archive returned HTTP 403. Direct intermediate purchases remain a separate open extension, without any claim to have integrated the Z matrix.
- [x] 9.3 Model indirect economic exposure. [2024 TiVA accounting view](METHODOLOGY.md#foreign-exposure-in-exports--2024) compares foreign value embodied in exports across 83 economies and six industries, including indirect contributions. Separating only indirect paths, measuring direct purchases and modelling losses remain outside this verified scope.
  - [Published on Pages](https://github.com/JerfiW/Supply-Chain-Nexus/actions/runs/50739208976) and verified on the public site in Chrome and Edge. See [current checks](STATUS.md) for release and repository maintenance evidence.
- [ ] 9.4 Develop cascading economic disruption models.
- [x] 9.5 First scope · [Recovery sensitivity](METHODOLOGY.md#recovery-sensitivity) under fixed historical assumptions. Wider uncertainty analysis, calibrated ranges and probabilities remain open.
- [ ] 9.6 Investigate Monte Carlo simulation.
- [ ] 9.7 Develop trade diversion models.
- [ ] 9.8 Introduce tariff elasticity modelling.
- [x] 9.9 Develop custom economic blocs. [Verified first scope](METHODOLOGY.md#economic-blocs) uses recorded 2022–2024 BACI merchandise trade, five fixed rosters and custom groups, internal flows, external partner shares and HHI, two-group comparisons, maps, links and CSV. Year-varying rosters and bloc simulations remain outside scope. Selected before 9.4 by the founder.
- [ ] 9.10 Develop historical geopolitical replay.
- [ ] 9.11 Introduce statistical anomaly detection.
- [x] 9.12 [Country briefings](METHODOLOGY.md#country-briefings) · single economy with optional sections, print / browser PDF, CSV and replay link. Multi-country reports remain outside scope.
- [ ] 9.13 Investigate a validated Strategic Dependency Index.
- [ ] 9.14 Develop reproducible academic case studies.
- [ ] 9.15 Publish policy research supported by Nexus.
These are long-term research objectives. Evaluate feasibility and methodological validity before committing to each implementation.

Interface maintenance · The separate paid agent link and motion preferences do not change the scope of the research milestones above.

[Interface and performance review](INTERFACE-AUDIT.md) · Annual data validation and map coverage are maintenance work on 7.9 and 8.9. See [current verification](STATUS.md). Physical device testing remains open. No modelling milestone changed.
