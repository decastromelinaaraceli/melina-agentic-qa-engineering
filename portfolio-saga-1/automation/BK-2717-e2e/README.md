# Parallel E2E suite for BK-2717

Two Playwright E2E cases passed in Bunkai staging on December 13, 2026.

| KATA case | Browser behavior | Worker index | Result |
| --- | --- | ---: | --- |
| [BK-2949](source/tests/e2e/project-runs/export-all-matching-runs.test.ts) | The first report page exports all 120 matching runs in order | 2 | PASS |
| [BK-2966](source/tests/e2e/project-runs/export-multibyte-runs.test.ts) | A single CSV contains all 5,000 multibyte runs and exceeds 4.5 MB | 3 | PASS |

The scenarios started at the same timestamp and overlapped for 9.139 seconds. Both passed on their first attempt. BK-2966 verified 5,320,089 bytes, 5,000 logical rows, a UTF-8 BOM, the exact header, intact multibyte text, unique Run IDs and the database snapshot order.

## Review the implementation and evidence

- [Page Object](source/tests/components/ui/ProjectRunsPage.ts) contains both `@atc` methods and the shared download action.
- [UI fixture](source/tests/components/UiFixture.ts) injects the Page Object. The Playwright fixture registration below shows where each scenario receives its test-scoped instance.
- [Shared CSV parser](source/tests/utils/parseCsv.ts) parses logical records for both specs.
- [Parallel execution evidence](parallel-run.json) contains the worker indices, timings, KATA verdicts and aggregate CSV measurement from the actual run.

```ts
  ui: async ({ page, request }, use) => {
    const uiFixture = new UiFixture({ page, request });
    await use(uiFixture);
  },
```

## Run in the configured QA workspace

```powershell
bun run test:e2e tests/e2e/project-runs --workers=2
```

The files here are review copies of the executed QA sources. Running the command requires the QA workspace's KATA framework and authenticated staging access to the two synthetic projects. The test-level browser contexts are isolated and both scenarios read existing fixtures. The public evidence contains aggregate results only.

[Jira story BK-2717](https://upexguild1.atlassian.net/browse/BK-2717) · [Jira test BK-2949](https://upexguild1.atlassian.net/browse/BK-2949) · [Jira test BK-2966](https://upexguild1.atlassian.net/browse/BK-2966)
