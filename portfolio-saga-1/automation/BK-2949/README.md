# KATA automation for BK-2949

[Candidate test BK-2949](https://upexgalaxy74.atlassian.net/browse/BK-2949) covers the CSV export in [story BK-2717](https://upexgalaxy74.atlassian.net/browse/BK-2717).

- [KATA method](ProjectRunsPage.ts#L63-L89) contains `@atc('BK-2949')` and `exportAllMatchingRuns()`.
- [Playwright spec](export-all-matching-runs.test.ts#L33-L62) collects Run IDs across three report pages, returns to the first page and checks the downloaded CSV against the full list.
- [Staging result](staging-result.json) records the final passing Playwright spec and KATA method from the same run.

A single click produced one download and a success notification naming the CSV. The file contained all 120 unique Run IDs in report order. The fixture had zero Runs in the Running state.

These are the TypeScript sources from the QA workspace. Running them requires that workspace's Playwright/KATA framework, the `UiFixture.projectRuns` registration, and a staging test account with access to the fixture. Scoped TypeScript, ESLint and the KATA manifest check passed. Unrelated TypeScript errors prevented the workspace-wide check from passing.
