# Handover · 19 December 2026

Phase 1 verified. Phase 2 works locally with two open checks. Read the [audit](AUDIT.md), [coverage table](ECONOMY_COVERAGE.md) and [roadmap](ROADMAP.md). Phase 3 has not begun.

- Branch codex/phase-2 contains codex/phase-1. The remote only had main at the initial commit when checked. No publication or push. Keep development local.
- Clean Windows clone at 22d44ee fetched all inputs without local caches or secrets and reproduced 75 browser files. Audit corrections changed only the data manifest within that release. The corrected snapshot is 4,488,880 bytes. WDI covers 1960–2025 with gaps. BACI HS22 covers 2022–2024 with provisional 2024 values. See [source details](DATA_SOURCES.md).
- Tests passed locally with 32 ordinary Python checks, 9 candidate checks (including 3 shared snapshot tests), 2 Vitest tests, the production build and 3 Edge tests. The directory includes small areas without shapes. No trade values are displayed.
- 2.2 remains open for the [World Bank downstream terms question](../DATA_LICENSES.md) before public distribution. 2.18 remains open until the read-only workflow is actually hosted and exercised. Neither blocks local work. No GitHub action is authorised.
- Inputs in data/raw and research tables under data/processed/baseline are local conveniences. Follow [development instructions](DEVELOPMENT.md) for a clean build. Exact vintage replay depends on preserving original downloads.
- When requested, begin 3.1 and keep residuals, partial coverage, unavailable observations and non-geographic selection distinct. No founder intervention required for local development.

Use the Python 3.13 environment explicitly because plain python selects 3.11. Earlier setup verified pip 26.2.2, Node 26.13.1, npm 11.20.0, Git 2.56.1, VS Code 1.148 and GitHub Desktop executable presence. Account sign-in remains unverified.
