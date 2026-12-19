# Architecture
frontend/src/geography.ts converts bundled topology into projected SVG paths. main.tsx manages the explorer and research view. style.css defines responsive colours and layout. Vite compiles frontend/dist for the repository subpath. No API server or external tiles are needed.

models holds pure calculations tested in tests. Phase 2 adds pipeline stages for ingestion, cleaning, transformation, validation and publication. Keep downloads and intermediate files under ignored data/raw and data/interim. Track reviewed crosswalks and release metadata under data/reference and data/metadata. Export compact summaries and lazy country/year partitions. Future GitHub Actions should validate before replacing the last good release. Pages deployment requires founder approval.
