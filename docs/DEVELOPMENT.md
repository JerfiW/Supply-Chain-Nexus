# Windows setup
From the project folder in PowerShell, run each line separately. Skip creation if .venv already exists.

```powershell
py -3.13 -m venv .venv
.venv\Scripts\python -m pip install -r requirements-dev.txt
.venv\Scripts\python -m pytest
cd frontend
npm.cmd ci
npm.cmd test
npm.cmd run build
npm.cmd run e2e
npm.cmd run dev
```

The tests check the Python model, map geometry and Edge interactions. Close any server occupying port 5174 before browser tests. The final command starts the site. Open the displayed address including /Supply-Chain-Nexus/ and stop with Ctrl+C. For later starts only run the last command inside frontend.

Use Node 26 and installed Microsoft Edge. If commands disappear, reopen VS Code and run py -0p, node -v, npm.cmd -v and git --version. Plain python may select 3.11. Choose .venv/Scripts/python.exe in VS Code. npm.cmd avoids PowerShell script restrictions.

See [architecture](ARCHITECTURE.md) for folder roles. Geography is pinned in package-lock.json. Review boundary changes, licence and coverage before upgrading world-atlas and rerun all tests.

## Refresh economic data

Start with [Phase 7 checks and approvals](UPDATES.md) for public WDI and TiVA. The API candidate below is for comparison and BACI research. Never deploy its World Bank files.

The app builds with the checked-in release. Rebuilding economic files is optional. Run the following from the repository root after installing Python dependencies. Use a new run name each time. Reserve a few GB of free space for the 301 MB archive, temporary annual CSV, DuckDB processing and local Parquet output.

```powershell
.venv\Scripts\python -m pipeline --fetch --name review1
.venv\Scripts\python -m pipeline --raw data/processed/review1/raw --name replay1
.venv\Scripts\python -m pytest -q
```

The first command collects and validates a candidate. The second replays its inputs offline. With the founder's existing data/raw cache, run `.venv\Scripts\python -m pipeline --name replay2` to reproduce the initial API candidate without the network. Compare the two manifest.json files in the respective data subdirectories with Get-FileHash. Identical digests verify matching source checksums, metadata and browser partitions. Parquet binary layout may vary. Exact historical replay requires the captured inputs because provider URLs can change.

The pipeline prints changes against frontend/public/data. Inspect any revisions, licences, year coverage, unusual jumps and reference changes before promoting a candidate in a separate local Git change. Never promote the API candidate as a whole. Use the [public release procedure](DEPLOYMENT.md) for WDI, including the economy table. Preserve independent layers. Never copy raw inputs or Parquet into the site. Review removed files and update source notes and validation fixtures. Re-run tests and the build before committing.

A coverage loss over 5% relative to any previously populated field-year, older release, changed BACI archive, inconsistent World Bank dates or malformed rows stops processing. Check the provider release and retry under a new name after transient failures. Investigate definition changes before adjusting validation. Existing releases remain untouched. The GitHub workflow collects and compares on the fifth of each month at 06:23 UTC or by manual dispatch. It cannot publish.


## Check the downloaded candidate against its sources

From the root after the review1 fetch, run the following in PowerShell. The explicit audit scans all BACI product rows and compares provider data to the new candidate. Normal pytest discovery checks the Git snapshot without a download.

```powershell
$env:NEXUS_DATA = 'data/processed/review1/data'
try {
    .venv\Scripts\python -m pytest -q tests/test_snapshot.py tests/source_audit.py
} finally {
    Remove-Item Env:NEXUS_DATA
}
```

Use NEXUS_RAW only if the inputs are outside the candidate's adjacent raw directory. Use a clean checkout of the reviewed release. Install dependencies there and use --fetch first. Do not copy caches into a clean-checkout test. The workflow follows the same sequence and cannot automatically publish or preserve historical input archives.


## Verify the explorer under the repository subpath

The local route starts with /Supply-Chain-Nexus/. Use the URL printed by Vite. The committed annual data is sufficient for the browser. To run the Edge suite against the production output, open PowerShell inside frontend and run

```powershell
npm.cmd test
npm.cmd run build
$env:NEXUS_PREVIEW = '1'
try {
    npm.cmd run e2e
} finally {
    Remove-Item Env:NEXUS_PREVIEW
}
```

For a release check in a fresh PowerShell window inside frontend, set `$env:NEXUS_LIVE = '1'` and run `npm.cmd run e2e`. This runs the release, guidance and exposure journeys against the public site. Deliberate file corruption is local only. Set `$env:NEXUS_CHROME = '1'` for Chrome. Close that shell before local tests. The release journeys exercise the unselected root, saved links, keyboard home navigation, layout, attribution and downloads without writing to the site.

The test server uses 127.0.0.1 port 5174. Leave that port free. The globe test needs WebGL in Edge. The app can fall back to the flat map on unsupported machines. Vite reports a size advisory for the optional MapLibre bundle, which is lazy-loaded. The accessibility checks exercise selected WCAG A/AA rules with axe at two widths. This is not a full conformance assessment.

For a quick manual check, select Germany on the unselected home map in 2024. Trade openness is 79.05%. Under Trading partners select China. The Imports view shows 11.11% of German merchandise imports and Exports shows 5.81% of German merchandise exports. Switch to a World Bank metric for years outside 2022–2024. Select Geography only to hide the statistics.

Open **Full country profile**. Compare Germany with France in 2024 and check 79.05% versus 68.30% openness. Switch to Product mix and check German imports under HS 85 (14.89%). Select the Channel Islands by code CHI. The 2024 CSV reports 168,126 people, with GDP blank. The profile tests include these cases, downloads, gap handling, map return and axe checks. The test preview can serve the same built files alongside a separate local preview on port 5173. Port 5174 remains exclusive to the tests.

The candidate audit also reconciles both directions of all chapter totals with the ZIP. For an offline replay named phase4, set NEXUS_DATA to data/processed/phase4/data and NEXUS_RAW to data/raw for that invocation. Clear both variables before testing the checked-in snapshot. The source audit takes several minutes.

## Verify Phase 5 candidates

Use the repository root. The browser build requires only the Git snapshot. To rebuild detailed trade after the review1 source audit above, run the following once per candidate. The packer refuses to overwrite an existing products directory.

```powershell
.venv\Scripts\python -m pipeline.products data/processed/review1
$env:NEXUS_DATA = 'data/processed/review1/data'
try {
    .venv\Scripts\python -m pytest -q tests/product_audit.py
} finally {
    Remove-Item Env:NEXUS_DATA
}
```

The audit compares every decoded product row with Parquet and independently reads the original 2024 ZIP for HS 850760 in both directions. Use NEXUS_RAW as above for non-adjacent inputs. The scheduled workflow includes this step and has no TiVA step.

Collect TiVA separately after reviewing [OECD access and coverage](DATA_SOURCES.md#oecd-tiva-2026). Use an existing parent directory and an unused candidate name. The six requests are sequential. Stop on refusal or a changed dataset and inspect the response before further requests.

```powershell
.venv\Scripts\python -m pipeline.tiva data/processed/tiva1 --fetch
$env:TIVA_RAW = 'data/processed/tiva1/raw'
$env:TIVA_DATA = 'data/processed/tiva1/tiva'
try {
    .venv\Scripts\python -m pytest -q tests/tiva_audit.py
} finally {
    Remove-Item Env:TIVA_RAW, Env:TIVA_DATA
}
```

For offline replay supply the original retrieval date and the folder containing MAINLV, MAINSH and EXGRVA, each in .xml and .csv. For this local capture run `.venv\Scripts\python -m pipeline.tiva data/processed/replay5 --raw data/raw/phase5 --retrieved 2026-12-20`. To audit the installed release against those inputs, set TIVA_RAW to data/raw/phase5 and leave TIVA_DATA unset. Raw captures are ignored. A future fetch may differ. Failed validation leaves the installed release untouched.

After successful audits, compare candidate and installed files. For a reviewed replacement copy only data/products or tiva into the corresponding frontend/public/data subdirectory and update the SHA-256 index pins in frontend/src/snapshot.json. Keep the product archive, dictionary and economy keys consistent with the main manifest. Use Get-FileHash on each index and preserve LF endings. Rerun the regular suites and the production preview. Check the build against the intended candidates before a local checkpoint.

In the preview open **Supply chains** for Germany, HS 850760, 2024. Verify the China share (54.70%), change the year and direction, and check both bilateral flows. Switch to **Trade in Value Added** and check 19.674% foreign content in 2024 across all activities. Browser tests also cover 375 px keyboard table scrolling, industry selection, CSV missing values, non-polygon search and damaged responses.

## Run and verify the scenario laboratory

Start the application using the Windows instructions above. Open **Scenario Laboratory** on the Germany example. The initial historical selection is lithium-ion accumulators (850760) from China in provisional 2024. With 50% severity, 30% assumed recovery and 12 months, check the USD 4,383,280,814.50 shortfall and 19.15% share. Try the following checks.

1. Pin for comparison. Change duration to six months. Both reference and shortfall halve, leaving the share unchanged. Change recovery to 100%. The simulated shortfall becomes zero. Swap cases or clear the comparison.
2. Change product or add a group. The product rows use each six-digit code once. Open the seller → buyer details, choose a mapped economy or use Inspect economy for smaller territories. Open Possible suppliers and use Scenario Laboratory to return.
3. Copy the link and open it on the same preview, or reload. Both cases should return. Clipboard access can require localhost or HTTPS. If it fails, copy the address bar. Opening another view changes its URL, so copy the lab URL first.
4. Download CSV. Filter by Case and Scope before analysis. The same trade can appear in totals, economy rows, individual links and product rows. Other economies in the global comparison are labelled separately. Keep codes as text to preserve leading zeroes, and leave unavailable cells blank.

Use the complete test and production preview commands above. The extra raw-data test is optional on a checkout without provider inputs. It reads the original ZIP without using the application parser. From the repository root with the archive in data/raw run

```powershell
.venv\Scripts\python -m pytest -q tests/scenario_audit.py
```

For the review1 download set NEXUS_RAW to data/processed/review1/raw for that test and clear it afterward. A fresh checkout can run the app and the regular suites without the raw archive. In case of a failed product request, retry. For a persistent digest mismatch check the release pins and directory, then rebuild. Do not disable verification or replace missing flows with zeros.

### Verify exposure against retained OECD records

Set TIVA_RAW to the original MAINLV, MAINSH and EXGRVA capture directory and NEXUS_INDUSTRY_RAW to the separate three industry CSVs. The explicit industry audit now requires both captures. From the root run

```powershell
$env:TIVA_RAW = 'data/raw/phase5'
$env:NEXUS_INDUSTRY_RAW = 'data/raw/icio9'
.venv\Scripts\python -m pytest -q tests/tiva_audit.py tests/industry_audit.py
```

These independent checks include decimal calculations on the provider CSVs. Regular tests run offline without the captures. See frontend/src/exposure.test.js for derived shares and invalid inputs and frontend/exposure.spec.ts for browser checks.
