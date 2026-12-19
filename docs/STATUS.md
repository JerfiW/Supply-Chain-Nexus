# Handover

Phase 2 implemented and tested locally on codex/phase-2. Next is Phase 3 step 3.1. Keep the geographic preview operational while connecting the year partitions, source attribution and unavailable state. No founder action is needed to continue locally.

- WDI 1960–2025, 217 economy rows per year, nine source series and four derived fields. Coverage varies. CEPII BACI HS22 2022–2024, 33,900,195 product records and 86,624 directed annual pairs. The browser snapshot is 4,488,663 bytes. See [schema](ARCHITECTURE.md), [methods](METHODOLOGY.md) and [sources](DATA_SOURCES.md).
- Local inputs in data/raw. Verified Parquet partitions in data/processed/baseline. Git tracks frontend/public/data and its manifest. With a fresh WDI fetch and verified BACI cache, all 74 output hashes and the entire manifest matched. See [commands](DEVELOPMENT.md).
- Passed 29 Python tests, dependency checks, one Vitest test, production build, 74 served file checksums under the Pages subpath and two Edge tests (1440 and 375 px). Monthly workflow YAML and local collection command tested. No hosted run, push or publication. GitHub account authentication remains unverified.
- Map still shows geography only. HS92 history and automatic promotion are deferred. Use the common 2022–2024 period for cross-layer views and show coverage differences. Read the source caveats before joining geographic IDs.

Environment verified with Python 3.13.17, pip 26.2.2, Node 26.13.1, npm 11.20.0, Git 2.56.1 and VS Code 1.148. GitHub Desktop executable present. Plain python resolves to 3.11 on the founder's computer. Use .venv.
