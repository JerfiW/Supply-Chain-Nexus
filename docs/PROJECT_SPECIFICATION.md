# Supply Chain Nexus founding specification

The founder leads research and product decisions. Development agents own engineering, design, validation and handover. Keep the project independent, open source under MIT and free to run. Support a public research portfolio and reproducible policy analysis while helping a programming beginner learn. The following founding brief is historical. See ROADMAP.md for live checkboxes and STATUS.md for the current assignment.

## PART I — THE APPLICATION
3. The fundamental concept
Nexus is intended to be a comprehensive, interactive geopolitical intelligence application examining the structure, evolution and vulnerability of international economic relationships.

The central research question is:

Who depends on whom, for what, to what extent, and what happens when those economic relationships are disrupted?

The application should allow a user to explore international trade relationships geographically, quantitatively and historically, while providing tools for investigating hypothetical geopolitical and economic disruptions.

The principal interface should be an interactive world map connected to a comprehensive database of international economic statistics.

A user should be able to open the website, select any available country and immediately investigate:
- How dependent its economy is on international trade.
- How dependent it is on exports.
- How dependent it is on imports.
- Which foreign economies purchase its products.
- Which foreign economies supply its imports.
- What products constitute those relationships.
- How concentrated its trading relationships are.
- Which strategic resources it relies on.
- Which countries depend on its exports.
- How these relationships have changed historically.
- How vulnerable it is to particular economic disruptions.
- Which alternative suppliers or markets might be available.
The application should subsequently allow users to simulate economic and geopolitical scenarios using actual historical trade statistics and transparent mathematical calculations.

The long-term objective is to combine the accessibility of an interactive economic atlas with the analytical capabilities of an economic security research platform.
Intended users
- Geopolitical analysts
- Economic security researchers
- International organisations
- Government departments
- Policy advisers
- Think tanks
- Academic researchers
- Journalists
- University students
- Businesses investigating international trade exposure
- Members of the public interested in international affairs
The website should be sufficiently accessible for an ordinary user while maintaining the methodological transparency necessary for professional research.
4. Existing platforms and research inspiration
Several existing platforms were identified during the original conceptualisation of Nexus.

Investigate their functionality, methodologies, strengths and limitations when developing the relevant components.
Established platforms
Platform	Relevant functionality
Harvard Atlas of Economic Complexity	Country profiles, international trade visualisation, product composition and historical exploration
Observatory of Economic Complexity	Accessible economic statistics and bilateral trade relationships
Trade Dependency Atlas	Strategic dependency identification and quantitative vulnerability analysis
Chatham House Resource Trade Earth	Geographical commodity flows and natural resource dependencies
European Commission Supply Chain Analytics	Strategic dependencies and supply chain resilience methodology
IMF PortWatch	Maritime trade and transportation disruption monitoring
GlobalTraffic.Earth	Geographical visualisation of international trade
Potential GitHub references
Investigate the following repositories when relevant:
- https://github.com/solankivedant/WorldTradeWeb
- https://github.com/philippmerz/comflow
- https://github.com/fatemeh-studio/eu-trade-network
- https://github.com/jandersen12/supply-chain-mapping-hys
- https://github.com/MinMin-Wang/Global-Trade-Network-Cascade-Simulation-Engine
- https://github.com/grsilva9/world-trade-simulator
- https://github.com/richnguyen/world-trade-currents
- https://github.com/cid-harvard/atlas-economic-complexity
- https://github.com/maplibre/maplibre-gl-js
These are research leads from the original project discussion. Independently verify their availability, functionality, maintenance status and licensing before relying on them.

Learn from existing approaches while developing an original application. Do not copy entire websites, proprietary designs, protected assets or code without appropriate permission.
Intended contribution of Nexus
The distinguishing contribution of Nexus should be the integration of:
1. Interactive geographical trade visualisation.
2. Import and export dependency analysis.
3. Strategic commodity vulnerability assessment.
4. Bilateral economic asymmetry.
5. Historical geopolitical economic analysis.
6. User-defined disruption simulations.
7. Alternative trading partner identification.
8. Automatically updated economic statistics.
9. Transparent, reproducible quantitative research.
10. Free and open-source public access.
## PART II — APPLICATION DESIGN AND FUNCTIONALITY
5. Visual identity and user experience
Nexus should look like a professionally developed economic intelligence application.

The design should communicate analytical credibility, precision and accessibility.
General design direction
- Sophisticated dark theme.
- Deep navy and charcoal backgrounds.
- Teal and cyan accents.
- Restrained use of red, amber and orange for vulnerabilities and disruptions.
- Highly readable typography.
- Professional statistical charts.
- Clear visual hierarchy.
- Smooth map transitions.
- Carefully aligned interface components.
- Responsive layouts.
- Accessible colour scales.
- Minimal unnecessary animation.
- Consistent spacing.
- Clear definitions and explanatory tooltips.
Suggested initial colour palette:
Purpose	Colour
Primary background	#111D2B
Secondary background	#1C2A3A
Elevated panels	#233545
Primary accent	#5EEAD4
Secondary accent	#60A5FA
Main text	#F1F5F9
Secondary text	#94A3B8
Moderate vulnerability	#F59E0B
High vulnerability	#EF4444
These colours are a starting point. Improve them where appropriate.

Avoid making the application resemble a generic administrative dashboard containing numerous disconnected statistic cards.

The world map should dominate the main interface.
Proposed navigation
The application should eventually contain these principal sections:
1. Global Explorer
2. Country Intelligence
3. Bilateral Dependencies
4. Strategic Commodities
5. Scenario Laboratory
6. Diversification Engine
7. Trade Monitor
8. Research and Methodology
The architecture should accommodate all these sections while initially implementing a manageable number of functional features.
Main interface layout
The desktop application should ideally contain:
- A compact navigation bar or collapsible sidebar.
- Nexus branding.
- A prominent interactive world map.
- Country and commodity search.
- Trade direction selection.
- Indicator selection.
- Historical year selector.
- A corresponding map legend.
- A collapsible analytical information panel.
- Data freshness information.
- Clear access to methodologies and sources.
When a country is selected, its information panel should appear without unnecessarily obscuring the world map.

The user should subsequently be able to expand this into a comprehensive country intelligence page.

Mobile users should receive a functional layout adapted to their screen size.
6. Module One — Global Dependency Map
This is the centrepiece of Nexus and should receive particular attention.

The initial interface should allow users to explore economic dependencies through an interactive geographical map of the world.

Every available country should be selectable.
Map interaction
Users should be able to:
- Pan and zoom.
- Hover over countries to see basic statistics.
- Click countries to open detailed information.
- Search for countries directly.
- Select economic indicators.
- Change historical observation periods.
- Filter by commodity or sector.
- Switch between import and export relationships.
- Display bilateral trade connections.
- Compare countries.
- Reset the map.
- View the statistical source and observation period.
- Share selected views through reproducible URLs where feasible.
Required map modes
Mode A — Overall export dependence
Countries are coloured according to gross exports relative to GDP.

This should allow users to identify economies with extensive international export activity.

Clearly distinguish merchandise exports from exports of goods and services.

Explain why small, highly integrated trading economies may record exports exceeding 100% of GDP.
Mode B — Overall import dependence
Countries are coloured according to imports relative to GDP.

Users should be able to investigate economies with particularly substantial foreign purchasing relationships.
Mode C — Trade openness
Display total exports and imports relative to GDP.
Mode D — Supplier concentration
Display the concentration of each country's foreign suppliers using the Herfindahl–Hirschman Index.

A country receiving most imports from a small number of suppliers should be distinguishable from a country with diversified relationships.
Mode E — Export-market concentration
Display the concentration of each country's foreign customers.

This identifies economies vulnerable to reductions in demand from particular markets.
Mode F — Bilateral import dependency
The user selects a supplier country.

All other countries are coloured according to the proportion of their imports originating from that supplier.

For example, selecting China should reveal how heavily individual countries rely on Chinese imports.
Mode G — Bilateral export dependency
The user selects a destination country.

All other countries are coloured according to the proportion of their exports sold to that destination.

For example, selecting the United States should reveal which economies rely most heavily on American demand.
Mode H — Strategic commodity dependency
The user selects a product or commodity category.

Map colours represent supplier concentration, selected-source import reliance or another clearly defined commodity exposure measure.
Mode I — Historical change
Users select two observation periods.

The map displays how a selected indicator changed between those years.

Examples include:
- Changes in European energy dependence since 2010.
- Changes in Chinese export relationships since 2000.
- Changes in dependence on a particular foreign market following a geopolitical event.
Mode J — Simulated economic disruption
Following a user-defined scenario, affected countries are coloured according to the calculated magnitude of their exposure.
Trade flow visualisation
When a country is selected, users should be able to display trade connections between it and its principal trading partners.

Potential controls include:
- Top five trading partners.
- Top ten trading partners.
- Top twenty trading partners.
- Imports.
- Exports.
- Both directions.
- Product-specific relationships.
Line thickness should reflect trade value or share, depending on the chosen measurement.

Use geographical arcs or other appropriate visualisations while avoiding excessive visual clutter and misleading route interpretations.

Trade flow lines should represent economic relationships. They should not be labelled as actual shipping routes without supporting transportation data.
Geographical considerations
- Maintain consistent country identifiers.
- Handle small countries and territories appropriately.
- Support country search even where geographical selection is difficult.
- Explicitly address disputed territories.
- Distinguish missing data from zero trade.
- Avoid presenting unavailable observations as economic independence.
- Use appropriate geographical attribution.
7. Module Two — Country Intelligence
Every economy should have a standardised analytical profile.

The profile should be available through both a map sidebar and a dedicated expanded view.
Section A — Economic overview
Include, where available:
- Country name and flag.
- Population.
- Nominal GDP.
- GDP per capita.
- Annual economic growth.
- Total merchandise exports.
- Total merchandise imports.
- Trade balance.
- Export-to-GDP ratio.
- Import-to-GDP ratio.
- Trade openness.
- Available observation years.
Section B — Trading relationships
Display:
- Largest import suppliers.
- Largest export destinations.
- Proportion of imports attributed to each supplier.
- Proportion of exports attributed to each destination.
- Bilateral trade values.
- Bilateral trade balances.
- Combined share of the largest three, five and ten trading partners.
- Changes in trading relationships over time.
Use horizontal bar charts, ranked tables and interactive geographical links.
Section C — Product composition
Display:
- Principal imported products.
- Principal exported products.
- Sectoral composition.
- Individual commodity values.
- Product shares.
- Strategic commodity exposure.
- Historical changes in product composition.
Consider interactive treemaps similar in analytical function to those employed by established economic complexity platforms.
Section D — Vulnerability assessment
Include:
- Import supplier concentration.
- Export-market concentration.
- Product concentration.
- Effective number of suppliers.
- Dependence on the largest supplier.
- Dependence on the largest foreign buyer.
- Strategic commodity concentration.
- Exposure to selected trading blocs.
Every metric should include an explanation of what it means and how it is calculated.
Section E — Economic influence
Identify:
- Economies particularly reliant on the selected country's exports.
- Foreign markets where it is an important supplier.
- Products where it accounts for substantial global export shares.
- Asymmetric trading relationships.
- Potential diversification limitations.
Avoid assuming that economic exposure automatically establishes political influence or coercive power.
Section F — Historical analysis
Include historical charts for:
- Imports.
- Exports.
- Trade balance.
- Supplier concentration.
- Export-market concentration.
- Trading partner shares.
- Strategic commodity dependence.
- Trade openness.
Users should be able to change the time range and compare observations.
Section G — Country comparisons
Allow users to compare multiple economies through standardised tables and charts.

Examples:
- Netherlands, Germany and France.
- China and the United States.
- Türkiye and alternative European manufacturing suppliers.
- New Zealand and Australia.
- EU members and non-EU economies.
Use compatible observation years and consistent definitions.
8. Module Three — Bilateral Dependency Explorer
This module examines relationships between individual economies.

A user should be able to select Country A and Country B and investigate both directions of their economic relationship.

For example, Germany and China.

The application should calculate:
- German exports to China.
- German imports from China.
- China's share of German imports.
- China's share of German exports.
- Germany's share of Chinese imports.
- Germany's share of Chinese exports.
- Relative trade exposure.
- Bilateral trade balance.
- Principal traded commodities.
- Historical changes.
- Product-specific concentration.
- Potentially asymmetric relationships.
Include interactive charts and side-by-side comparisons.

It is essential that the direction of dependence remains clear.

A country can be highly dependent on another country as a supplier while having comparatively little dependence on it as an export market.
9. Module Four — Strategic Commodity Intelligence
While the application should cover general merchandise trade, it should also provide specialised analytical categories for commodities of geopolitical importance.
Priority commodity groups
Category	Examples
Energy	Petroleum, natural gas, coal
Critical minerals	Lithium, cobalt, nickel, rare earths
Semiconductors	Integrated circuits and related equipment
Food security	Wheat, rice, maize and other staples
Agricultural inputs	Fertilisers and essential agricultural inputs
Healthcare	Medicines, pharmaceutical inputs and medical supplies
Automotive	Vehicles, components and batteries
Clean technology	Solar equipment, turbines and batteries
Industrial inputs	Steel, aluminium, chemicals and machinery
Digital infrastructure	Telecommunications equipment and servers
Aerospace	Aircraft and aerospace components
Each commodity category should have a documented product classification using appropriate Harmonized System codes.
Functionality
When users select a commodity, they should be able to examine:
- Largest global exporters.
- Largest global importers.
- Principal bilateral trade flows.
- Import concentration by country.
- Export concentration by country.
- Global supply concentration.
- Potential alternative suppliers.
- Changes in market structure over time.
- Exposure to interruptions from specific exporters.
Distinguish raw materials, processed materials and finished products where classification permits.

Be transparent about the limitations of HS codes. Some strategically important materials and technologies cannot be accurately isolated using standard trade classifications.

Avoid double-counting when product groups overlap.
10. Module Five — Scenario Laboratory
This is one of the most important distinguishing features of Nexus.

The application should allow users to construct hypothetical economic disruptions using actual observed economic statistics and transparent assumptions.

Users should be able to adjust parameters interactively and immediately see recalculated results.
Scenario configuration
Parameter	Possible selection
Origin economy	China
Affected economy or group	European Union
Commodity	Critical minerals
Disruption type	Export restriction
Severity	0–100%
Duration	Selected months
Recovery or substitution	0–100% or evidence-based estimates
Reference period	Selected historical observation
Geographic scope	Individual country, group or global
Initial disruption scenarios
1. Foreign supplier reduces exports.
2. Foreign customer reduces purchases.
3. Bilateral trade suspension.
4. Commodity-specific shortage.
5. Simultaneous reduction in supply from multiple countries.
6. Reduction in demand across multiple markets.
7. Partial recovery through alternative trading partners.
8. Regional economic disruption.
Interactive controls
The simulator should eventually provide:
- Country selection.
- Commodity selection.
- Severity sliders.
- Duration controls.
- Recovery and substitution sliders.
- Scenario comparison.
- Baseline and simulated figures.
- Graphical representations of exposure.
- Rankings of most affected economies.
- Downloadable analytical results.
- Clearly displayed assumptions.
Illustrative example
Suppose a country imports €100 billion of a commodity annually.

Its largest supplier provides €40 billion.

The user simulates a 50% reduction in supply from that source.

The immediate gross exposure is €20 billion, representing 20% of baseline annual commodity imports.

If the user assumes that 30% of disrupted supply can be replaced, the remaining shortfall is €14 billion, or 14% of baseline annual imports.

The interface should recalculate these values dynamically when the user moves the sliders.

This example is illustrative. Production calculations should use verified underlying statistics.
Advanced scenario modelling
Subsequent releases should investigate:
- International input-output models.
- Indirect economic exposure.
- Industry-level production dependencies.
- Trade diversion.
- Substitution elasticities.
- Inventory assumptions.
- Adjustment periods.
- Uncertainty and sensitivity analysis.
- Monte Carlo simulation.
These features require additional methodological work. They should only be introduced when their assumptions can be documented and tested.

Do not present direct trade exposure as a predicted GDP loss, welfare loss, employment loss or inflation forecast.
11. Module Six — Alternative Supplier Finder
This module should investigate potential opportunities for trade diversification.

For example, a European policymaker could select a particular strategic commodity and investigate alternative suppliers capable of reducing reliance on a concentrated trading relationship.

Potential candidate criteria include:
- Existing export volumes.
- Global export market share.
- Existing trade relationships.
- Historical export growth.
- Revealed comparative advantage.
- Geographical distance.
- Existing commercial integration.
- Export diversification.
- Available production data.
- Existing trade barriers where reliable data exists.
The application should rank potential alternatives and explain their ranking.

Do not assume that existing export volume represents spare production capacity or an immediately available replacement for restricted supply.

Distinguish between:
- Existing suppliers.
- Potential alternative suppliers.
- Suppliers with evidence of relevant production capacity.
- Suppliers with demonstrated spare capacity, where credible data exists.
Any weighting system must be documented and subject to sensitivity analysis.
12. Module Seven — Contemporary Trade Monitor
Nexus should remain relevant after its initial release.

I want the data to update automatically without requiring me to manually download Excel spreadsheets or periodically rewrite code.

This module should incorporate the latest available economic releases from approved public sources.

Potential indicators include:
- Significant increases or decreases in bilateral trade.
- Changes in supplier concentration.
- Emerging reliance on particular foreign markets.
- Shifts in strategic commodity sourcing.
- Changes in reported commodity unit values.
- Sudden reductions in recorded import volumes.
- Changes in the importance of alternative suppliers.
Develop statistically appropriate anomaly-detection methods and compare equivalent reporting periods.

Account for seasonality, incomplete reporting, data revisions, low-value observations and normal volatility.

An anomaly should be presented as a development worth investigating. It should not automatically be described as a geopolitical crisis.
Data freshness
Every data-driven module should ideally display:
- Data provider.
- Observation period.
- Publication or release date where available.
- Last successful retrieval.
- Coverage completeness.
- Whether data is provisional.
- Whether statistics are observed, estimated or simulated.
The website should automatically refresh as new underlying economic information becomes available.

Never advertise genuinely real-time global trade statistics when official reports are published with delays.
13. Module Eight — Additional long-term functionality
The application should eventually accommodate the following features.
Historical replay
An interactive timeline allowing users to observe the evolution of global economic dependencies over several decades.
Custom trade blocs
Allow users to analyse groups such as:
- European Union.
- G7.
- G20.
- BRICS.
- ASEAN.
- Mercosur.
- OECD.
- Custom combinations of economies.
Implement historically appropriate or explicitly fixed group membership.

When analysing a bloc as one economy, exclude internal transactions from external dependency calculations where appropriate.
Country briefings
Generate downloadable, data-driven country reports containing:
- Economic profiles.
- Trading partner relationships.
- Vulnerability indicators.
- Strategic commodities.
- Historical charts.
- Scenario results.
- Methodological notes.
- Sources.
Use deterministic, programmed text templates so that generating reports does not require a paid AI API.
Research centre
Provide comprehensive documentation of:
- Data sources.
- Mathematical formulas.
- Classification systems.
- Data cleaning.
- Model assumptions.
- Statistical limitations.
- Validation.
- Dataset revisions.
- Reproducibility.
Eventually publish original research and policy articles supported by interactive Nexus analyses.
## PART III — QUANTITATIVE METHODOLOGY
14. Scientific and methodological standards
The credibility of the quantitative analysis is as important as the visual quality of the application.

Nexus should be suitable for serious analytical and policy research.

Use established economic and statistical methods wherever possible.

Every indicator should have:
- A clear name.
- An intuitive definition.
- A mathematical formula.
- An explanation of the numerator and denominator.
- Explicit units.
- A data source.
- An observation period.
- Known limitations.
- Validation tests.
Core indicators
Use the following notation.
- Xᵢ = total exports of country i.
- Mᵢ = total imports of country i.
- Xᵢⱼ = exports from country i to country j.
- Mᵢⱼ = imports by country i from country j.
- GDPᵢ = gross domestic product of country i.
- k = product or commodity category.
14.1 Export-to-GDP ratio
Export dependence = (Xᵢ / GDPᵢ) × 100

Measures gross export activity relative to domestic economic output.

Explain its limitations, particularly for economies with substantial re-exports and imported intermediate inputs.
14.2 Import-to-GDP ratio
Import dependence = (Mᵢ / GDPᵢ) × 100
14.3 Trade openness
Trade openness = ((Xᵢ + Mᵢ) / GDPᵢ) × 100
14.4 Bilateral import dependency
Import dependency on j = (Mᵢⱼ / Mᵢ) × 100
14.5 Bilateral export dependency
Export dependency on j = (Xᵢⱼ / Xᵢ) × 100
14.6 Product-specific import dependency
Product dependency = imports of product k from j divided by total imports of product k.

This should be available at different levels of product aggregation.
14.7 Herfindahl–Hirschman Index
HHI = sum of squared partner shares.

Calculate supplier concentration using import shares and market concentration using export shares.

Use the zero-to-one formulation internally and document any alternative display scale.
14.8 Effective number of suppliers
Effective suppliers = 1 / HHI

This provides an intuitive representation of concentration.
14.9 Concentration ratios
Calculate the combined share attributed to:
- Largest supplier.
- Three largest suppliers.
- Five largest suppliers.
- Ten largest suppliers.
Calculate equivalent export-market measures.
14.10 Global export market share
Global export share = country exports of product k divided by total world exports of product k.

Ensure consistent reporter coverage and avoid double-counting.
14.11 Bilateral trade exposure relative to GDP
Bilateral export exposure = (Xᵢⱼ / GDPᵢ) × 100

This distinguishes reliance on an individual destination from its importance relative to overall economic activity.
14.12 Trade dependency asymmetry
Develop transparent measures comparing relative trade exposure between two economies.

Present both underlying dependency values alongside any difference or ratio.

Do not automatically interpret asymmetric trade dependence as diplomatic or political leverage.
14.13 Revealed comparative advantage
Use an established Balassa-style RCA measure where appropriate.

RCA = a product's share of a country's exports divided by that product's share of world exports.

Explain its limitations as an indicator of potential alternative sourcing.
14.14 Network analysis
Investigate:
- Weighted degree centrality.
- Import and export network structure.
- Betweenness centrality.
- Eigenvector centrality where appropriate.
- Community detection.
- Structural concentration.
Define edge direction, weighting and interpretation carefully.
14.15 Strategic Dependency Index
A possible long-term feature is an original composite index combining:
- Supplier concentration.
- Import reliance.
- Global supply concentration.
- Domestic production limitations.
- Product substitutability.
- Diversification potential.
Do not introduce arbitrary weights simply to display an attractive score.

Develop a composite indicator only after reviewing credible academic and institutional methodologies, documenting weighting decisions and performing robustness checks.

Until then, prioritise separate interpretable indicators.
15. Direct disruption model
The first functional simulator should use a transparent accounting-based model.

For a selected product and supplier:

Baseline affected trade = observed bilateral trade.

Gross disruption = baseline affected trade × disruption severity.

Recovered trade = gross disruption × recovery assumption.

Net disruption = gross disruption − recovered trade.

Relative shortfall = net disruption divided by total relevant baseline imports or exports.

Where percentages are entered through the interface, convert them into proportions before calculation.

For scenarios involving multiple partners, prevent overlapping trade flows from being counted twice.

A duration parameter should only translate annual flows into shorter periods using a documented assumption, or preferably actual monthly observations where available.
Illustrative test case
- Total relevant imports = 100.
- Imports from selected supplier = 40.
- Disruption severity = 50%.
- Recovery assumption = 30%.
Expected results:
- Gross disruption = 20.
- Recovered supply = 6.
- Net disruption = 14.
- Relative shortfall = 14%.
Use this as one of the automated mathematical tests.

The basic model should explicitly state that it holds other economic relationships constant and does not independently estimate price changes, inventory depletion, production responses or macroeconomic consequences.
## PART IV — DATA AND AUTOMATION
16. Data architecture
The original project concept recommended combining several data sources because no single free dataset adequately captures comprehensive historical trade, recent observations and indirect economic relationships.

Use a layered approach.
Layer One — Harmonised historical merchandise trade
Primary candidate: CEPII BACI.

Investigate:
- Bilateral merchandise trade.
- HS product classifications.
- Historical coverage beginning around 1995.
- Annual data releases.
- Harmonisation of importer and exporter reports.
- Trade values and quantities.
- Licensing and attribution.
Official source:

https://www.cepii.fr/CEPII/en/bdd_modele/bdd_modele_item.asp?id=37

Verify the latest actual release at implementation time.
Layer Two — Contemporary international trade
Potential sources:

UN Comtrade

https://comtrade.un.org/
- Recent merchandise trade.
- Monthly observations.
- Product-specific statistics.
- Country-level reporting.
- API access where available.
International Monetary Fund

https://data.imf.org/
- Aggregate bilateral merchandise trade.
- Monthly or quarterly observations.
- Contemporary trade monitoring.
Eurostat

https://ec.europa.eu/eurostat/
- European merchandise trade.
- Industrial production.
- Detailed regional analysis.
Verify account requirements, API limits, redistribution conditions and reporting completeness before integration.
Layer Three — Macroeconomic context
Primary candidate: World Bank Open Data.

https://data.worldbank.org/

Relevant indicator candidates include:
Indicator	Candidate World Bank code
GDP, current US dollars	NY.GDP.MKTP.CD
Population	SP.POP.TOTL
GDP per capita	NY.GDP.PCAP.CD
GDP growth	NY.GDP.MKTP.KD.ZG
Exports of goods and services as percentage of GDP	NE.EXP.GNFS.ZS
Imports of goods and services as percentage of GDP	NE.IMP.GNFS.ZS
Trade as percentage of GDP	NE.TRD.GNFS.ZS
Merchandise exports	TX.VAL.MRCH.CD.WT
Merchandise imports	TM.VAL.MRCH.CD.WT
Verify all indicator definitions and codes during implementation.
Layer Four — Advanced economic modelling
Potential future sources:
- OECD Inter-Country Input-Output tables.
- OECD Trade in Value Added.
- FAOSTAT.
- USGS mineral production statistics.
- UNCTAD.
- WTO statistics.
- CEPII Gravity.
- IMF PortWatch.
Evaluate each source separately.

Do not automatically combine incompatible series.
17. Data processing requirements
Develop reproducible Python programs capable of:
1. Identifying the latest available source releases.
2. Downloading data.
3. Validating file integrity.
4. Reading source metadata.
5. Standardising country identifiers.
6. Harmonising product classifications where appropriate.
7. Standardising currency units.
8. Handling missing observations.
9. Identifying duplicates.
10. Calculating indicators.
11. Generating optimised analytical datasets.
12. Saving release metadata.
13. Publishing website-ready files.
14. Recording validation results.
Important methodological requirements
- Maintain ISO country identifiers and source-specific crosswalks.
- Distinguish economies, territories and geographical aggregates.
- Preserve the distinction between zero and missing observations.
- Account for different HS classification revisions.
- Document FOB and CIF valuation differences.
- Account for the distinction between nominal values and physical quantities.
- Avoid mixing overlapping product categories.
- Avoid double-counting mirror trade reports.
- Use comparable denominators.
- Identify incomplete reporting years.
- Avoid ranking countries using incompatible periods without disclosure.
- Preserve appropriate numerical precision.
Suggested dataset organisation
Maintain separate analytical datasets for:
- Country metadata.
- Annual country economic statistics.
- Bilateral trade relationships.
- Product-level trade.
- Strategic product classifications.
- Country dependency indicators.
- Summary rankings.
- Map geometries.
- Historical series.
- Dataset freshness.
- Source metadata.
The exact technical organisation may evolve based on storage and performance testing.
18. Automated data updates
Automatic updating is a fundamental project requirement.

I do not want a website that becomes obsolete because I forget to download new statistics.

The proposed system is:
1. GitHub Actions initiates a scheduled workflow.
2. Python scripts check for new releases.
3. New or revised observations are retrieved.
4. The pipeline processes and standardises the data.
5. Automated tests validate the results.
6. Updated statistical indicators are calculated.
7. Optimised website datasets are generated.
8. Successful updates are published through the deployment workflow.
9. The website displays its latest available observations.
Proposed schedule
Operation	Target frequency
Check for new releases	Daily or weekly
Recent bilateral trade updates	Weekly
Recent strategic commodity data	Weekly
World Bank updates	Monthly
BACI release detection	Weekly
Recalculate affected indicators	When source data changes
Validate data integrity	Every update
Redeploy website	Following successful changes
Record update failures	Every failed run
Adjust frequencies based on actual source publication schedules, API limitations and infrastructure capacity.
Reliability requirements
- Preserve the last verified dataset if an update fails.
- Prevent incomplete updates from replacing functional releases.
- Implement appropriate retries and timeouts.
- Check schema changes.
- Respect API rate limits.
- Record data provenance.
- Detect significant unexpected data losses.
- Support manually triggered workflows.
- Avoid unnecessary repeated downloads.
- Detect data revisions where possible.
- Provide clear failure diagnostics.
The public application must remain functional when an external data provider is temporarily unavailable.

Routine operation should not depend on my laptop remaining switched on.
## PART V — TECHNICAL ARCHITECTURE
19. Zero-cost infrastructure
The entire project should be designed around zero additional expenditure.

I do not want to purchase:
- Hosting subscriptions.
- Private servers.
- Paid economic databases.
- Commercial mapping services.
- AI API credits.
- Additional coding subscriptions.
- Commercial software licences.
- Custom domains.
- Paid databases.
Do not initiate trials that automatically become paid subscriptions.

Do not enter payment information or incur charges.

If a proposed feature cannot be implemented within these constraints, investigate alternative free approaches and explain any genuine remaining limitations.
Preferred technology stack
Technology	Purpose
Python 3.13	Data processing and modelling
Pandas	Data manipulation
DuckDB	Efficient analytical processing
PyArrow / Parquet	Efficient dataset storage where appropriate
React	Application interface
TypeScript	Application logic and type safety
Vite	Frontend development and compilation
MapLibre GL JS	Interactive mapping
Natural Earth	Geographic boundaries
Apache ECharts	Statistical visualisations
Pytest	Python testing
Vitest	Frontend calculation and component testing where appropriate
Playwright	Browser-based testing where feasible
Git	Version control
GitHub Actions	Automated data processing and testing
GitHub Pages	Public website hosting
Verify current compatibility, licensing and free-tier limitations before installation.

Choose mature, compatible dependency versions and preserve dependency lockfiles.

The technical stack can be adjusted if there is a strong reason, particularly where performance, compatibility or zero-cost operation requires it.
20. Website architecture
The preferred architecture is a static, client-side analytical application with an automated data preparation pipeline.

The browser should handle:
- Map interaction.
- Country selection.
- Display filters.
- Charts.
- Comparison tools.
- Lightweight scenario calculations.
- Report generation where feasible.
Python should handle:
- Data retrieval.
- Large-scale processing.
- Harmonisation.
- Precomputation.
- Statistical validation.
- Computationally expensive models.
GitHub Actions should eventually handle routine execution of the data-processing pipeline.
Performance considerations
Comprehensive international trade databases contain very large numbers of observations.

Do not attempt to load the entire historical global product-level dataset into each visitor's browser.

Investigate:
- Precomputed summary statistics.
- Lazy loading.
- Country-specific partitions.
- Year-specific partitions.
- Commodity-specific partitions.
- Compressed JSON.
- Parquet where technically suitable.
- Browser caching.
- Progressive loading.
- Lightweight geographic boundaries.
- Efficient chart rendering.
Measure actual dataset sizes and performance.

Avoid committing enormous raw economic datasets into the repository.

Do not rely on unavailable free map tiles. Use an appropriate self-hosted or freely licensed geographical solution.

The published website must work under the GitHub Pages repository subpath.
21. Repository organisation
Establish a professional and maintainable repository structure.

Suggested initial structure:
Supply-Chain-Nexus/
│
├── AGENTS.md
├── README.md
├── LICENSE
├── DATA_LICENSES.md
├── CONTRIBUTING.md
├── CHANGELOG.md
├── .gitignore
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── maps/
│   │   ├── charts/
│   │   ├── services/
│   │   ├── models/
│   │   ├── utils/
│   │   ├── types/
│   │   └── styles/
│   ├── package.json
│   └── package-lock.json
│
├── pipeline/
│   ├── ingestion/
│   ├── cleaning/
│   ├── transformation/
│   ├── validation/
│   └── publication/
│
├── models/
│   ├── dependency/
│   ├── concentration/
│   ├── diversification/
│   ├── networks/
│   └── simulation/
│
├── data/
│   ├── raw/
│   ├── interim/
│   ├── processed/
│   ├── reference/
│   └── metadata/
│
├── research/
│   ├── notebooks/
│   └── policy_briefs/
│
├── docs/
│   ├── PROJECT_SPECIFICATION.md
│   ├── ROADMAP.md
│   ├── STATUS.md
│   ├── ARCHITECTURE.md
│   ├── METHODOLOGY.md
│   ├── DATA_SOURCES.md
│   ├── DECISIONS.md
│   └── DEVELOPMENT.md
│
├── tests/
│   ├── unit/
│   ├── integration/
│   └── fixtures/
│
├── scripts/
│
└── .github/
    └── workflows/

Adapt the structure where appropriate.

Do not create unnecessary empty abstractions or nonfunctional placeholder modules simply to populate the repository.

Make sure documentation explains where future functionality belongs.
22. Permanent project memory
This is particularly important because development will occur across multiple Codex conversations, and I have limited usage availability.

Create and maintain the following documents.
AGENTS.md
A concise, persistent instruction file for future coding agents.

Include:
- Project identity.
- Purpose.
- Technology stack.
- Zero-cost requirement.
- User's programming experience.
- Rules for autonomous development.
- Important commands.
- Testing requirements.
- Data integrity standards.
- Documentation requirements.
- Publication restrictions.
- Locations of the full specification and roadmap.
- Instructions to preserve existing work.
- Instructions to provide concise responses.
Future coding sessions should be able to orient themselves quickly using this file.
docs/PROJECT_SPECIFICATION.md
Preserve the substantive project vision contained in this master prompt.

Include all important modules, design principles, functionality, analytical requirements, data objectives and long-term ambitions.

Do not reduce the original vision to a short generic description.
docs/ROADMAP.md
Preserve the complete development roadmap below, including every phase and individual step.

Use Markdown checkboxes where appropriate.

Mark tasks complete only after they have actually been implemented and verified.
docs/STATUS.md
Maintain a concise and current development handover.

Include:
- Current phase.
- Current step.
- Last completed milestone.
- Implemented functionality.
- Current blockers.
- Latest test results.
- Known limitations.
- Next recommended task.
- Any actions required from me.
Update this file after meaningful development work.
docs/ARCHITECTURE.md
Document the technical architecture, data pipeline, frontend structure, storage strategy and deployment process.
docs/METHODOLOGY.md
Document the mathematical definitions, indicator calculations, assumptions, limitations and validation.
docs/DATA_SOURCES.md
Record each provider, dataset, source URL, methodology, observation period, licensing, update frequency and integration status.
docs/DECISIONS.md
Record important architectural and methodological decisions so that future sessions understand their rationale.
docs/DEVELOPMENT.md
Provide beginner-friendly instructions for:
- Starting the application.
- Running tests.
- Installing dependencies.
- Updating datasets.
- Troubleshooting development issues.
- Understanding the repository structure.
README.md
Maintain a professional public-facing introduction with:
- Project description.
- Current implementation status.
- Features.
- Application screenshots when available.
- Website link after deployment.
- Installation instructions.
- Data sources.
- Methodological references.
- Contribution information.
- Licence information.
Avoid making public claims about features that have not yet been implemented.
## PART VI — COMPLETE DEVELOPMENT ROADMAP
The following is the agreed development roadmap. Preserve every phase in the repository.

Work incrementally and ensure each meaningful milestone produces a functional, tested improvement.
### Phase 0 — Development environment
Status: Largely completed, pending final verification.
- [ ] 0.1 Verify GitHub account and repository access.
- [ ] 0.2 Verify GitHub Desktop setup where accessible.
- [ ] 0.3 Verify Visual Studio Code setup where accessible.
- [ ] 0.4 Verify Python 3.13 and pip.
- [ ] 0.5 Verify Node.js and npm.
- [ ] 0.6 Verify Git installation.
- [ ] 0.7 Verify local project workspace.
- [ ] 0.8 Verify repository cloning.
- [ ] 0.9 Verify Git status and remote configuration.
- [ ] 0.10 Resolve any remaining environment problems.
Previously successful Windows Command Prompt tests included Python 3.13.17, pip 26.2.2 and a basic Python calculation.

A previous VS Code PowerShell session failed to recognise Python, npm and Git. Determine whether this remains a problem if operating on my local computer.

Do not unnecessarily reinstall working software.
### Phase 1 — Project architecture
Objective: Create the complete technical and organisational foundation for Nexus.
- [ ] 1.1 Inspect existing files and development environment.
- [ ] 1.2 Establish the official project specification.
- [ ] 1.3 Create permanent agent instructions.
- [ ] 1.4 Create the complete roadmap and progress tracking documents.
- [ ] 1.5 Establish the repository directory structure.
- [ ] 1.6 Configure .gitignore.
- [ ] 1.7 Protect credentials, temporary files and raw datasets.
- [ ] 1.8 Configure an isolated Python development environment.
- [ ] 1.9 Establish Python dependency management.
- [ ] 1.10 Create the React, TypeScript and Vite application.
- [ ] 1.11 Configure compatible frontend dependencies.
- [ ] 1.12 Establish the initial application navigation and layouts.
- [ ] 1.13 Establish the initial Nexus design system.
- [ ] 1.14 Configure development commands.
- [ ] 1.15 Establish testing infrastructure.
- [ ] 1.16 Run initial Python and frontend tests.
- [ ] 1.17 Verify the application successfully starts and builds.
- [ ] 1.18 Document the development environment.
- [ ] 1.19 Update progress and prepare the initial Git checkpoint.
Expected result: A working, locally runnable application foundation with professional repository organisation, documentation and a complete development plan.
### Phase 2 — Economic data infrastructure
Objective: Establish reproducible access to credible economic statistics.
- [ ] 2.1 Research and evaluate primary data providers.
- [ ] 2.2 Verify data licensing and redistribution permissions.
- [ ] 2.3 Establish the common country reference table.
- [ ] 2.4 Establish data schemas.
- [ ] 2.5 Connect to the World Bank API.
- [ ] 2.6 Retrieve macroeconomic indicators.
- [ ] 2.7 Retrieve historical merchandise trade data.
- [ ] 2.8 Evaluate and integrate BACI.
- [ ] 2.9 Standardise country identifiers.
- [ ] 2.10 Standardise product classifications.
- [ ] 2.11 Implement cleaning and transformation.
- [ ] 2.12 Implement missing data handling.
- [ ] 2.13 Implement source metadata.
- [ ] 2.14 Calculate initial dependence indicators.
- [ ] 2.15 Generate optimised frontend datasets.
- [ ] 2.16 Test statistical accuracy.
- [ ] 2.17 Test pipeline reproducibility.
- [ ] 2.18 Introduce basic scheduled data collection.
- [ ] 2.19 Document source limitations.
Expected result: Validated, reproducible economic data ready for application integration.
### Phase 3 — Interactive global map
Objective: Build the central geographical visualisation.
- [ ] 3.1 Finalise the initial visual identity.
- [ ] 3.2 Create the primary navigation.
- [ ] 3.3 Implement the full-screen map layout.
- [ ] 3.4 Integrate MapLibre.
- [ ] 3.5 Integrate appropriate geographical boundaries.
- [ ] 3.6 Connect actual economic statistics.
- [ ] 3.7 Implement selectable economic indicators.
- [ ] 3.8 Implement choropleth colour scales.
- [ ] 3.9 Implement legends.
- [ ] 3.10 Implement country hover information.
- [ ] 3.11 Implement country selection.
- [ ] 3.12 Implement country search.
- [ ] 3.13 Implement year selection.
- [ ] 3.14 Implement historical comparison.
- [ ] 3.15 Implement trade direction filters.
- [ ] 3.16 Implement bilateral flow visualisation.
- [ ] 3.17 Implement source and freshness information.
- [ ] 3.18 Optimise geographical rendering.
- [ ] 3.19 Test responsiveness and accessibility.
Expected result: A functional interactive world map displaying real economic indicators.
### Phase 4 — Country intelligence
Objective: Develop comprehensive country-level analytical profiles.
- [ ] 4.1 Create the country information sidebar.
- [ ] 4.2 Create expanded country pages.
- [ ] 4.3 Implement macroeconomic profiles.
- [ ] 4.4 Implement major import supplier charts.
- [ ] 4.5 Implement major export destination charts.
- [ ] 4.6 Implement product composition visualisations.
- [ ] 4.7 Calculate supplier HHI.
- [ ] 4.8 Calculate export-market HHI.
- [ ] 4.9 Calculate concentration ratios.
- [ ] 4.10 Implement historical trend charts.
- [ ] 4.11 Implement economic exposure indicators.
- [ ] 4.12 Implement country comparison.
- [ ] 4.13 Implement downloadable analytical tables.
- [ ] 4.14 Validate calculations against source data.
- [ ] 4.15 Document limitations.
Expected result: Detailed economic intelligence profiles for countries with sufficient data coverage.
### Phase 5 — Strategic supply chain intelligence
Objective: Investigate product-specific international economic vulnerabilities.
- [ ] 5.1 Define strategic commodity categories.
- [ ] 5.2 Document relevant HS product codes.
- [ ] 5.3 Integrate product-level bilateral trade.
- [ ] 5.4 Create commodity selection controls.
- [ ] 5.5 Implement commodity-specific maps.
- [ ] 5.6 Implement commodity-specific country profiles.
- [ ] 5.7 Calculate bilateral dependency.
- [ ] 5.8 Calculate global export concentration.
- [ ] 5.9 Calculate bilateral asymmetry.
- [ ] 5.10 Calculate revealed comparative advantage.
- [ ] 5.11 Implement vulnerability rankings.
- [ ] 5.12 Implement the bilateral relationship explorer.
- [ ] 5.13 Develop alternative supplier identification.
- [ ] 5.14 Implement trade network visualisations.
- [ ] 5.15 Validate commodity classifications and calculations.
- [ ] 5.16 Document all methods.
Expected result: A substantive economic security application capable of examining strategic commodity dependencies.
### Phase 6 — Geopolitical scenario laboratory
Objective: Build the interactive economic disruption simulator.
- [ ] 6.1 Establish model assumptions and formulas.
- [ ] 6.2 Implement direct export restriction scenarios.
- [ ] 6.3 Implement reduced foreign demand scenarios.
- [ ] 6.4 Implement product-specific disruptions.
- [ ] 6.5 Implement multiple-country scenarios.
- [ ] 6.6 Implement severity controls.
- [ ] 6.7 Implement duration controls.
- [ ] 6.8 Implement substitution and recovery assumptions.
- [ ] 6.9 Implement dynamic result recalculation.
- [ ] 6.10 Implement baseline comparisons.
- [ ] 6.11 Visualise affected countries on the map.
- [ ] 6.12 Implement affected-economy rankings.
- [ ] 6.13 Implement product exposure breakdowns.
- [ ] 6.14 Implement scenario comparison.
- [ ] 6.15 Implement scenario result downloads.
- [ ] 6.16 Implement mathematical validation tests.
- [ ] 6.17 Implement boundary and sensitivity tests.
- [ ] 6.18 Document interpretation and limitations.
Expected result: An interactive simulator grounded in real trade data and transparent calculations.
### Phase 7 — Automated economic intelligence
Objective: Allow routine updates without manual intervention.
- [ ] 7.1 Configure scheduled GitHub Actions.
- [ ] 7.2 Establish automated release detection.
- [ ] 7.3 Integrate recent monthly aggregate trade data.
- [ ] 7.4 Integrate recent commodity-level statistics where possible.
- [ ] 7.5 Implement incremental updates.
- [ ] 7.6 Detect revised observations.
- [ ] 7.7 Automate data transformation.
- [ ] 7.8 Automate statistical recalculation.
- [ ] 7.9 Implement automated data validation.
- [ ] 7.10 Implement protection against incomplete releases.
- [ ] 7.11 Display data freshness.
- [ ] 7.12 Implement workflow failure diagnostics.
- [ ] 7.13 Implement manual recovery procedures.
- [ ] 7.14 Verify unattended execution.
- [ ] 7.15 Validate free infrastructure usage.
Expected result: An application capable of automatically incorporating new economic data while retaining verified historical releases.
### Phase 8 — Testing and public launch
Objective: Make Nexus professionally presentable and publicly accessible.
- [ ] 8.1 Conduct comprehensive functional testing.
- [ ] 8.2 Conduct statistical accuracy testing.
- [ ] 8.3 Verify source attribution.
- [ ] 8.4 Verify licensing compliance.
- [ ] 8.5 Test data integrity.
- [ ] 8.6 Test multiple browsers where available.
- [ ] 8.7 Test desktop layouts.
- [ ] 8.8 Test mobile layouts.
- [ ] 8.9 Improve accessibility.
- [ ] 8.10 Improve loading performance.
- [ ] 8.11 Review application design.
- [ ] 8.12 Finalise methodological documentation.
- [ ] 8.13 Finalise installation documentation.
- [ ] 8.14 Prepare professional screenshots.
- [ ] 8.15 Prepare GitHub Pages deployment.
- [ ] 8.16 Obtain publication authorization.
- [ ] 8.17 Publish the website.
- [ ] 8.18 Verify the live application.
- [ ] 8.19 Prepare the first official release.
- [ ] 8.20 Prepare portfolio and professional materials.
Expected result: A public, functional and professionally documented open-source geopolitical intelligence website.
### Phase 9 — Advanced geopolitical intelligence
Objective: Expand Nexus into a sophisticated quantitative international political economy research platform.
- [ ] 9.1 Investigate OECD input-output data.
- [ ] 9.2 Integrate international industry relationships.
- [ ] 9.3 Model indirect economic exposure.
- [ ] 9.4 Develop cascading economic disruption models.
- [ ] 9.5 Introduce uncertainty analysis.
- [ ] 9.6 Investigate Monte Carlo simulation.
- [ ] 9.7 Develop trade diversion models.
- [ ] 9.8 Introduce tariff elasticity modelling.
- [ ] 9.9 Develop custom economic blocs.
- [ ] 9.10 Develop historical geopolitical replay.
- [ ] 9.11 Introduce statistical anomaly detection.
- [ ] 9.12 Develop automated country reports.
- [ ] 9.13 Investigate a validated Strategic Dependency Index.
- [ ] 9.14 Develop reproducible academic case studies.
- [ ] 9.15 Publish policy research supported by Nexus.
These are long-term research objectives. Evaluate feasibility and methodological validity before committing to each implementation.
## PART VII — PROFESSIONAL AND RESEARCH OBJECTIVES
23. Longer-term research potential
Nexus should eventually support original research questions such as:
- Has the European Union reduced its strategic economic dependence on China?
- Which European economies are most vulnerable to international economic fragmentation?
- Does trade diversification reduce exposure to geopolitical disruptions?
- Has friend-shoring reduced dependencies or redistributed them?
- Which economies possess structurally important positions in international trade networks?
- How have global economic relationships changed since China's accession to the WTO?
- Which developing economies could benefit from international supply chain diversification?
- How dependent are European economies on imported critical raw materials?
- Could alternative suppliers improve European supply chain resilience?
- How do the economic dependencies of smaller open economies differ from those of major powers?
Potential eventual publications include:
- The Geography of Economic Coercion.
- Friend-Shoring or Dependency Redistribution?
- The Economic Limits of European Strategic Autonomy.
- The Global South in an Era of Geoeconomic Fragmentation.
- Mapping Critical Commodity Dependencies Across European Economies.
The application should eventually allow published research results to be reproduced from documented datasets and calculations.
## PART VIII — QUALITY ASSURANCE AND OPERATING INSTRUCTIONS
24. Testing standards
Implement automated tests wherever practical.

These should include:
- Mathematical unit tests.
- Data schema validation.
- Source integration tests.
- Missing observation tests.
- Duplicate detection.
- Currency and unit validation.
- Country mapping validation.
- Commodity classification validation.
- Single-supplier concentration tests.
- Zero-denominator handling.
- Scenario boundary tests.
- Frontend compilation tests.
- Component tests.
- Browser-based interaction tests.
- Production build verification.
Examples of expected mathematical properties:
- A single supplier produces an HHI of 1.
- Four equally sized suppliers produce an HHI of 0.25.
- Four equally sized suppliers have an effective supplier count of 4.
- A zero-disruption scenario produces no loss.
- A 100% recovery assumption produces no remaining direct shortfall.
- A zero denominator produces an appropriate unavailable result.
- Consistent partner shares should sum to approximately 100%, accounting for rounding and coverage.
Run relevant tests after implementation.

Never mark a milestone as verified when tests have not been run successfully.
25. Security and repository management
Follow recognised development practices.
- Never publish credentials.
- Keep local environment files excluded from Git.
- Use GitHub Secrets for credentials when necessary.
- Do not include personal documents in the repository.
- Verify dependencies before introducing them.
- Prefer established open-source libraries.
- Preserve existing user changes.
- Avoid destructive Git operations.
- Avoid unnecessary global installation of packages.
- Use isolated project environments.
- Document external services.
- Avoid committing virtual environments.
- Avoid committing node_modules.
- Avoid committing oversized raw datasets.
- Avoid committing unnecessary generated files.
You may create files, edit project code, install necessary free project dependencies, execute local development commands, run tests and prepare local Git checkpoints as part of development.

Do not push to GitHub, publish the application, change repository visibility or incur expenditure without my authorization.
26. Usage efficiency and continuity
I have limited ChatGPT/Codex usage availability.

Therefore:
- Minimise unnecessary explanations.
- Avoid repeatedly reproducing the entire roadmap in chat.
- Maintain the roadmap in repository files.
- Read existing documentation before asking me for background information.
- Avoid asking me to perform tasks you can complete independently.
- Use direct filesystem and terminal operations where available.
- Use browser interaction when it adds meaningful verification.
- Avoid unnecessary repeated research.
- Prefer reliable automated scripts for recurring tasks.
- Avoid repeatedly rebuilding working components.
- Keep progress summaries concise.
- Record incomplete work before ending a session.
- Make it possible for a fresh Codex chat to resume development.
Once the repository documentation has been established, future sessions should be able to begin with an instruction as simple as:

"Read AGENTS.md and docs/STATUS.md, consult the roadmap and relevant specification sections, and continue with the next unfinished milestone."
27. Definition of completion for each milestone
Before considering a milestone complete:
1. Implement the required functionality.
2. Run the relevant tests.
3. Investigate and resolve failures.
4. Verify the resulting application where appropriate.
5. Update permanent documentation.
6. Update the roadmap checkboxes.
7. Update STATUS.md.
8. Record important decisions and limitations.
9. Prepare a logical Git checkpoint.
10. Provide a concise progress report.
The progress report should ordinarily contain:
- Completed work.
- Tests performed.
- Remaining limitations.
- Next milestone.
- Any action genuinely required from me.
Do not generate long technical tutorials unless I request them.
## PART IX — YOUR FIRST ASSIGNMENT
28. Begin development now
You have the complete context of Supply Chain Nexus.

Your immediate assignment is to complete Phase 1, including the remaining Phase 0 verification, as far as your available permissions and technical environment permit.

Begin by determining whether you have access to the correct local repository.

Inspect:
- Current working directory.
- Existing repository files.
- Git status.
- Git remote.
- Installed Python versions.
- Installed Node.js version.
- npm availability.
- Git availability.
- Existing configuration.
- Any existing project instructions.
If you are operating in an unrelated temporary workspace, disclose that before claiming to have modified my local repository.

Then proceed with the following work:
1. Resolve any remaining development environment problems you can address.
2. Preserve existing repository files and useful changes.
3. Create AGENTS.md.
4. Create the complete permanent project specification.
5. Create the comprehensive development roadmap containing all phases and individual steps described above.
6. Create the project progress document.
7. Establish the technical documentation.
8. Establish the repository architecture.
9. Configure .gitignore.
10. Configure Python dependency management.
11. Configure the React, TypeScript and Vite frontend.
12. Create an initial professionally designed Nexus application framework.
13. Establish the initial navigation and design system.
14. Configure the testing infrastructure.
15. Run and validate the development environment.
16. Verify the frontend production build.
17. Resolve any identifiable errors.
18. Update the documentation and progress tracker.
19. Prepare the initial Git checkpoint.
You may implement useful foundations for subsequent phases where technically necessary, but keep the first assignment focused on completing Phase 1.

Do not attempt to implement every advanced feature simultaneously.

If temporary demonstration data is required for interface development, isolate and explicitly label it. Do not present it as observed economic data.

Do not push changes or publish the application without my authorization.

I want you to undertake the actual development work directly. I am not asking for another explanation of how to develop the application.

Once Phase 1 has been completed or you encounter a genuine blocker requiring my intervention, provide a concise summary of your progress and the next action.

The long-term objective is to develop an independent, academically credible and professionally designed open-source geopolitical intelligence platform that remains useful and automatically updated over time, without additional financial expenditure.

Begin by inspecting the repository.
