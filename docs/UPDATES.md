# Reviewing economic updates

The [public site](https://jerfiw.github.io/Supply-Chain-Nexus/) serves an approved snapshot. Use [status](STATUS.md) to distinguish local and hosted evidence.

## Hosted checks in December 2026

The rollout checks in this section ran manually at 3e5c17c. The [WDI bulk](https://github.com/JerfiW/Supply-Chain-Nexus/actions/runs/50682489731) and [OECD SDMX](https://github.com/JerfiW/Supply-Chain-Nexus/actions/runs/50682494011) checks found no selected revisions and passed independent reconciliation. The [BACI catalogue](https://github.com/JerfiW/Supply-Chain-Nexus/actions/runs/50682498039) matched HS22 V202601. The [approval rehearsal](https://github.com/JerfiW/Supply-Chain-Nexus/actions/runs/50682501988) exercised a synthetic change and rejected a stale fingerprint in isolation. Its temporary report artifact was uploaded, downloaded and inspected. No provider revision or deployment receipt was published.

On 20 December at 21:30:33 UTC, the [full collection](https://github.com/JerfiW/Supply-Chain-Nexus/actions/runs/50682485787) stopped on HTTP 403 at the [CEPII catalogue](https://www.cepii.fr/CEPII/en/bdd_modele/bdd_modele_item.asp?id=37), before any ZIP request. The separate catalogue check succeeded seconds later. The response did not establish the reason for refusal. The [BACI documentation](https://www.cepii.fr/DATA_DOWNLOAD/baci/doc/baci_webpage.html) and [crawler guidance](https://www.cepii.fr/robots.txt) supplied no explanation for this request. Crawler directives alone do not grant access.

After reviewing provider guidance and waiting over six hours, one [ordinary manual retry](https://github.com/JerfiW/Supply-Chain-Nexus/actions/runs/50727744829) ran from 04:23:37 to 04:28:51 UTC on 21 December. The unchanged workflow fetched BACI_HS22_V202601.zip and passed 66 regular tests, 12 candidate reconciliation checks and two detailed product audits. No access restriction was bypassed. This confirms access on that run only. If refusals recur, stop, keep the verified snapshot and seek provider guidance before a further attempt. The collection has read-only permissions and cannot publish.

## Pre-rollout audit on 20 December 2026

GitHub main was aeac41d. Both workflow blobs matched the release. All three listed runs were manual. [Candidate validation](https://github.com/JerfiW/Supply-Chain-Nexus/actions/runs/50677895733) on 49466e8 downloaded ten World Bank inputs and the CEPII archive, then passed 42 regular, 12 source/snapshot and two product checks. [Final Pages deployment](https://github.com/JerfiW/Supply-Chain-Nexus/actions/runs/50678379241) succeeded on aeac41d. There was no unattended run in the history. No scheduled job could commit, deploy or check public WDI bulk or TiVA.

## Current schedules and review

| Source in public snapshot | Observation and retrieval dates | Before rollout | Active checks in UTC | How changes reach users |
|---|---|---|---|---|
| [World Bank WDI bulk](DATA_SOURCES.md), updated 16 Dec 2026 | 1960–2025, 217 economies, retrieved 20 Dec | Monthly API comparison on fifth at 06:23. These inputs differ from the public archive. | Monthly API comparison continues. Sixth at 07:17, bulk and source date, all selected cells including revisions, recalculate four derived measures | Same grid and credits only. Reviewer requests patch, reviews and merges separately. |
| [CEPII BACI HS22 V202601](DATA_SOURCES.md), released 22 Jan and updated 30 Jan 2026 | 2022–2024, last year provisional, retrieved 19 Dec | Same monthly job downloads the pinned ZIP, validates and builds country, partner, chapter and product files | HS22 catalogue Tuesdays 07:43. Full check on the fifth at 06:23 detects byte changes under the existing name. | New edition held for manual codebook, rights, years and application review. Rebuild together, then manually dispatch Pages. |
| [OECD TiVA 2026](DATA_SOURCES.md#oecd-tiva-2026), SDMX 1.2 | Estimates 1995–2024, origins 2024, retrieved 20 Dec. No precise issue day asserted. | Separate local six-request capture only | Seventh of Jan, Apr, Jul and Oct at 07:31. Latest MAINLV metadata then three structures and three CSVs | Same edition, dimensions and coverage only. Review and patch as for WDI. Hold new versions for manual mapping. |

Schedules describe polling. WDI can revise prior years between releases, BACI normally has an annual edition, and TiVA is edition-based without an assumed fixed refresh interval. An OECD series under a different dataset identifier will require checking the [official catalogue](https://www.oecd.org/en/topics/sub-issues/trade-in-value-added.html). Access to the SDMX service succeeded locally and by manual GitHub dispatch. A separate automated request for the topic webpage returned 403 and was stopped. Do not bypass restrictions.

## Check without publishing

From the project root after [setup](DEVELOPMENT.md), use unused names in PowerShell. Each source is independent.

```powershell
.venv\Scripts\python -m pipeline.refresh wdi --name world1
.venv\Scripts\python -m pipeline.refresh baci --name catalogue1
.venv\Scripts\python -m pipeline.refresh tiva --name oecd1
$env:NEXUS_BULK = 'data/processed/world1'
$env:TIVA_RAW = 'data/processed/oecd1/raw'
$env:TIVA_DATA = 'data/processed/oecd1/data/tiva'
try {
    .venv\Scripts\python -m pytest -q tests/bulk_audit.py tests/tiva_audit.py
} finally {
    Remove-Item Env:NEXUS_BULK, Env:TIVA_RAW, Env:TIVA_DATA
}
```

Read report.json in each ignored data/processed folder. WDI and OECD also produce changes.json, a list of economy, observation year, field or activity/measure, previous value, new value and review flag. The Actions summary gives counts, affected years and field counts without sharing the unreviewed observations. Use the overall job conclusion including independent checks. A successful job can still report a revision awaiting review. The static site links to run history and makes no claim to know current provider availability.

- **unchanged** means no selected observation changed. Volatile envelope timestamps are insufficient to warrant publication. A WDI date-only change is labelled release-only. Neither produces a patch.
- **review** means examine the change log, coverage and outliers, review provider release notes, [rights](../DATA_LICENSES.md), attribution and changes to source definitions. Reproduce locally if details are needed. Verify affected examples independently. Stop for any unexplained change. The review fingerprint binds the source, previous snapshot, and candidate outputs. For WDI this includes the archive digest. For TiVA it includes the selected series, country file hashes and flow definitions, excluding request timestamps and the retrieval date.
- **catalogue matches** confirms only the archive name. For a changed catalogue inspect the exact official version after checking terms. For example, `.venv\Scripts\python -m pipeline.inspect_baci V202601 --name inspect1` downloads the listed HS22 ZIP into quarantine. Add `--raw data/raw` for offline replay. Inspect inventory.json for release, SHA-256, actual years, annual digests and codebook differences. An unknown version has no presumed provisional year. This inventory checks structure and headers, without certifying every transaction. A checksum computed on first receipt identifies bytes and is not independent authentication. Validate the provider release and revise the pinned archive, digest, edition, years, credits, provisional flags, coverage and tests together. Then follow [full reconciliation and product packing](DEVELOPMENT.md), preserving bulk WDI and independent TiVA. Never stack successive editions or sum multiple HS classifications.
- **failed** means the prior release remains active. Investigate the failing step, missing columns, validation error or HTTP response. A timeout or incomplete transfer can be retried with a new name. Ordinary WDI/BACI transient failures allow three attempts with backoff. Refusals, Retry-After and rate limits stop the run. OECD uses single attempts. For 429 wait for the provider window. For 403 or challenges stop and review access. If the hosted network is ineligible use the same approved local process from an eligible connection. Do not weaken validation or rotate addresses to obtain access.

For offline replay use `--raw data/processed/world1/raw --retrieved YYYY-MM-DD` or the equivalent TiVA folder and original UTC retrieval date. For the catalogue use its original run folder. Raw files stay local. Exact replay of a past source depends on keeping its inputs. A Git checkout suffices to rebuild the reviewed website.

## Rehearse without publishing

Dispatch **Check public economic sources** with source **rehearsal** and blank approval. It exercises the real patch and receipt functions against a fictitious row in a temporary Git repository. It checks that the frontend tree stayed unchanged. Download synthetic-review-evidence and check rehearsal.txt against the run SHA. The artifact contains only the test report. No candidate data, deployment credentials or deployment trigger are involved. This exercise cannot prove production receipt deployment or provider access.

## Approve a same-grid update

1. Start with current main. Run **Check public economic sources** with the source and blank approval. Check the independently validated result. Compare with a local check when reviewing individual revisions. The developer and reviewer must have checked attribution and terms before issuing a patch because a public repository artifact can be downloaded. Never approve from a hash alone.
2. After review dispatch the same workflow for WDI or TiVA with the exact 64-character fingerprint. It fetches again, rejects stale or empty changes, applies a candidate patch in an ephemeral checkout, reruns tests and the build, and returns only review.patch for one day. Source archives, research files and unapproved data are excluded. No write token or external credential is needed. Alternatively use the local CLI with a fresh name and `--approve FINGERPRINT` on the reviewed inputs. Run all the same checks locally.
3. After authorisation, download the reviewed artifact from the matching workflow run. Start a dedicated branch at the unchanged main SHA. Inspect `git apply --stat review.patch`, then `git apply --check --index review.patch` and `git apply --index review.patch`. Keep the patch outside tracked paths. Inspect the staged diff including the source stamp, receipt, dates and hashes. Run [tests and preview](DEVELOPMENT.md). Commit the staged data alone, run `python -m pipeline.receipt BASE_SHA` with the previous main commit, and seek review of that branch. Use the normal merge process after approval. A fingerprint is a consistency check. Human review and repository permissions provide authorisation.
4. The Pages workflow also runs on a main push touching releases/approved/*.json. It checks a single receipt against the previous main, limits its diff to that source, verifies integrity, tests and builds before deployment. A superseded run stops before deploying. Merge one data change at a time. Concurrent or stale changes require a new check against main. There is no commit loop. A code-only push contains no receipt and will not deploy the UI. A separately approved manual Pages run remains available for code, new editions, rollback and initial activation.
5. Verify workflow SHA, URL, public data and examples using [deployment steps](DEPLOYMENT.md). A failed build leaves Pages unchanged even if main has advanced. On failure inspect the logs and correct the reviewed change. To roll back, restore the entire known-good release in a new reviewed commit, including pins, data, receipt state, source labels and relevant code. After review dispatch Pages manually and verify the resulting SHA. Do not force-push or disable integrity checks.

## Limits and cost

Use only public standard Linux runners. [GitHub runner specifications](https://docs.github.com/en/actions/reference/runners/github-hosted-runners) and [billing](https://docs.github.com/en/actions/concepts/billing-and-usage) support the zero additional cost assumption. No paid runner, server, AI, external key or persistent raw cache is required. Check storage before requesting artifacts. The data patch expires in one day. Only produce one when reviewed. [Scheduled workflows](https://docs.github.com/en/actions/how-tos/manage-workflow-runs/disable-and-enable-workflows) may be disabled after 60 days of inactivity on a public repository. Monitor Actions and re-enable if necessary. Schedules can be delayed.

[Pages limits](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits) include a 1 GB site limit, recommended 1 GB source repository and soft 100 GB monthly bandwidth. Recheck history growth before each BACI edition. On-demand heading downloads reduce page traffic, but large combined selections and repeated data releases still cost bandwidth and Git storage. Review actual usage before expansion. See [measurements and pending hosted checks](STATUS.md).
