# Publishing the reviewed snapshot

See [status](STATUS.md) for actual runs. The site is static. The repository contains the app, tests, documentation, workflows and reviewed browser files. Local source archives, API responses, CSV, Parquet, tools, credentials and build outputs stay outside Git. Keep the original development branches local because their history contains superseded API extracts. Public milestone copies use bulk WDI data, corresponding manifests, snapshot precision checks and GitHub no-reply metadata. Earlier audit reports describe tests on the original development versions. Use the final release for reproduction.

## Phase 7 rollout

The [operating guide](UPDATES.md) includes the source audit, cold checks, manual fingerprint approval, patch and receipt, Pages trigger and rollback. Manual dispatch remains available and a main push with a reviewed receipt also enters the deployment pipeline. Ordinary code pushes do not trigger deployment.

## Release steps

1. Work from current public main. Review [data terms](../DATA_LICENSES.md), input changes, tests and [production preview](DEVELOPMENT.md). Preserve LF bytes and content digests. Check the staged diff, ignored files and outgoing history for sensitive information. Require release approval.
2. Use a regular fast-forward push or reviewed pull request. Never merge an original offline phase branch into public main. Use the public repository, standard GitHub-hosted Linux runners and GitHub Pages. Under Settings → Pages select GitHub Actions. Keep deployment restricted to main.
3. Under Actions → Publish reviewed Nexus snapshot → Run workflow select main. [The workflow](../.github/workflows/pages.yml) verifies Python tests, installs locked npm dependencies, tests and builds with Node 26, checks the output inventory and compares data bytes before uploading only frontend/dist. Only the deployment job can write Pages and request an OIDC token. No custom secret is needed. Check both jobs and the deployment URL against the reviewed SHA.
4. Open [the site](https://jerfiw.github.io/Supply-Chain-Nexus/) and reload [a direct link](https://jerfiw.github.io/Supply-Chain-Nexus/?view=lab). Verify assets, attributions, profile, product, TiVA and simulation figures against [known examples](DEVELOPMENT.md). Test mobile widths and inspect browser errors. If a deployment is faulty, restore the last reviewed files through a new commit, rerun validation and dispatch again. Never reset remote history.

## Updating data

[Candidate collection](../.github/workflows/collect.yml) is read-only, manual or scheduled on the fifth at 06:23 UTC. It compares WDI API and BACI candidates and tests detailed trade data. It cannot write to the repository or deploy. The runner discards raw inputs. Update frontend/src/snapshot.json dates and digests together for any approved manual source replacement. A failed retrieval leaves the published data intact. Inspect the failed step and provider notices, respect backoff and reproduce locally before retrying. No check commits economic updates. Reviewed receipt merges can trigger Pages.

- **WDI**. Download the [DataBank archive](https://databank.worldbank.org/data/download/WDI_CSV.zip) into ignored storage. For this release, with the source saved in data/raw, run `.venv\Scripts\python -m pipeline.public_wdi data/raw/WDI_CSV.zip data/interim/wdi-reviewed` from the repository root with an existing parent and unused target. Compare the input checksum to the release manifest and compare staged files byte for byte. The exact replay builder is pinned to the reviewed grid. Use pipeline.refresh for same-grid revisions. For revisions review the new release date, licence and credits for each series, change detection, coverage and crosswalks before updating pins and fixtures. Never publish the country API result or copy the API candidate over the public layer.
- **BACI**. Use the [candidate and product audits](DEVELOPMENT.md). For a new archive review the dictionary, area mapping, years and provisional status. Reconcile annual files, product partitions, BACI fields in economies and manifest, file hashes and index pins together.
- **TiVA**. Refresh separately using the documented six OECD requests and source audit. Review the edition, licences, industry labels, units, countries and observation flags before replacing the layer and its pin.

Use fresh staging directories. Exact replay of historical inputs requires the corresponding archives, since sources can revise the content at the same URL. A clean checkout can build the complete site without fetching them.

## Industry links

Publish the 2024 industry selection only with explicit review. The quarterly workflow covers the previous TiVA selection. It does not refresh these files. [Rebuild offline or fetch a candidate](DATA_SOURCES.md#reproduce-industry-links), inspect label and vintage compatibility with TiVA, attribution, exact coverage and signed values against source rows. Review related changes together when the edition changes. Stage the full industry directory and its index digest in frontend/src/snapshot.json. Run the release checks including guidance.spec.ts, build and compare public/data with dist/data. Use the manual Pages path. Roll back data and pin together through a reviewed commit. Never deploy a partial archive.

## Exposure release check

Before approving any TiVA change, check the year, measure order, multiplier, economy crosswalk, origin activities and mutual compatibility of both extracts. The existing quarterly check excludes the detailed origin files. Follow the [source audit](DEVELOPMENT.md#verify-exposure-against-retained-oecd-records), stage the paired index digests in frontend/src/exposure.ts only after the reconciliation, and run unit and production browser tests. A changed digest blocks the calculation. Treat this as a coordinated manual release when pairing changes, outside the single-source receipt route. Keep the prior verified pair available for rollback. No automatic economic data publication.

## Repository checks

The **Application checks** workflow runs on pull requests to main, relevant main pushes and manual dispatch. It runs pinned actions on a standard public runner, checks the Python pipeline and frontend, builds the site and compares the browser data with the reviewed files. It has read-only repository access, no deployment job, no configured secrets and no persistent checkout credentials. Checks are advisory. Review results before merging. A green build does not approve economic data.

GitHub manages CodeQL default setup separately for Actions, Python and JavaScript/TypeScript. Check the Security and quality tab for analysis results and the Actions tab for failures. Its weekly schedule is separate from [economic source checks](UPDATES.md). Dependabot alerts and security updates cover known issues with available fixes. There is no routine version-update schedule or automatic merge. Review every patch and compatibility change.

Keep GitHub Actions tokens read-only by default and keep PR approval by Actions disabled. Only the Pages deployment job in the repository workflows needs Pages and identity-token write access. Keep its environment scoped to main. Review the [security policy](../SECURITY.md) for private reports. Run actionlint after workflow edits.

The [public wiki](https://github.com/JerfiW/Supply-Chain-Nexus/wiki) has a separate Git history at `https://github.com/JerfiW/Supply-Chain-Nexus.wiki.git`. Keep its guides aligned with released features and link back to versioned methods here. Wiki edits cannot deploy the application.

## Optional analytics

Production enabled by manual dispatch on 22 December 2026. See [verification](STATUS.md). The overview counts eight distinct section views in the test. Realtime also attributes the separate recovery-table event to lab, so two lab activities can represent one page view. Use an ordinary browser because WebDriver is excluded. Check website Edit → Share for an empty list.

Leave the repository variable unset for disabled analytics. Complete the [privacy review](PRIVACY.md) first. The owner alone can create a free [Umami Cloud](https://cloud.umami.is/) Hobby account, add jerfiw.github.io under Websites, and copy the **Website ID** (public UUID). Use a personal website, no team, no share URL, no public boards. Verify the dashboard is inaccessible when signed out. Do not use a token, password, billing details or a trial.

In GitHub Settings → Secrets and variables → Actions → Variables add repository variable UMAMI_WEBSITE_ID. Dispatch Publish reviewed Nexus snapshot on verified main. This exposes only that public ID to the Vite build. To disable, remove the variable and dispatch again. Never deploy an unreviewed economic revision.

Visit the clean site in a normal browser. Inspect Network for zero gateway requests before consent. Opt in from the footer, visit each main tool, open Recovery sensitivity and stop. Confirm one synthetic path per view transition and one recovery-table event with no actual URL or referrer. Check dashboard date, visitor estimates, country and event receipt. No new events after withdrawal. Check quota periodically. A blocked gateway should leave the application functional.
Use a clean profile for first-run checks. Verify both choices survive reload. Stop in the footer and confirm a second tab and subsequent reloads stay off. A privacy signal or blocked storage must prevent sends. Change the preference key before any material change in scope.
