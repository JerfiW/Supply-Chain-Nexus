# Supply Chain Nexus

Created by Jerfi Wigley · [Live application](https://jerfiw.github.io/Supply-Chain-Nexus/) · [Source code](https://github.com/JerfiW/Supply-Chain-Nexus)

How much does an economy rely on one trading partner for a particular product? Nexus lets researchers move from a global indicator to a specific bilateral flow, inspect its denominator and test a disruption assumption.

## Three ways to explore

- [Compare Germany and France](https://jerfiw.github.io/Supply-Chain-Nexus/?area=Germany&profile=1&vs=FRA&observation=2024) at the same observation year. The charts distinguish national trade in goods and services from customs merchandise data.
- [Explore lithium-ion accumulators](https://jerfiw.github.io/Supply-Chain-Nexus/?area=Germany&view=supply&hs=850760&sy=2024). In provisional 2024 BACI data, German imports from China were USD 12.52 billion out of USD 22.89 billion in German imports from all suppliers. Other exporters are research leads. Their sales do not establish spare capacity.
- [Test a hypothetical restriction](https://jerfiw.github.io/Supply-Chain-Nexus/?view=lab). At 50% severity, 30% assumed recovery and twelve months, the example yields USD 4.38 billion of direct shortfall. It does not estimate GDP or welfare losses.

![The global trade map](explorer.png)

## Approach

Python and DuckDB reconcile and package annual data. React and TypeScript render the map, optional globe and analytical tools. Product details load by HS heading on demand. Separate OECD estimates trace value added by industry. GitHub Actions checks candidate updates, with human review before publication.

[Country comparison](country-profile.png) · [Scenario Laboratory](scenario-lab.png) · [Methodology](METHODOLOGY.md) · [Source credits and terms](../DATA_LICENSES.md)

Sources include World Bank World Development Indicators, CEPII BACI HS22 V202601 updated 30 January 2026 (Gaulier and Zignago, 2010), OECD TiVA 2026 via Data Explorer accessed 20 December 2026, and Natural Earth. Nexus filters and aggregates data and calculates scenarios. Retain provider acknowledgements and pass these conditions downstream.
