import { text } from 'node:stream/consumers';
import { expect, test } from '@TestFixture';
import { parseCsv } from '@utils/parseCsv';

test('BK-2965: should recover from an export error and download the CSV on retry', async ({ test: context }) => {
  expect(await context.api.projectRuns.getProjectIdBySlug('QA BK-2717', 'bk-2717-csv-export-fixture')).toBeTruthy();

  const [errorResponse, error] = await context.api.projectRuns.rejectPagedExport({ pagination: { limit: 1 } });
  const report = context.ui.projectRuns;
  const endpoint = /\/api\/v1\/projects\/[^/]+\/runs\/export(?:\?.*)?$/;
  try {
    await report.selectWorkspace('QA BK-2717');
    await report.goto('bk-2717-csv-export-fixture');
    await context.page.route(endpoint, async (route) => {
      if (route.request().method() !== 'GET') {
        await route.continue();
        return;
      }
      await route.fulfill({ status: 422, contentType: 'application/json', body: JSON.stringify(error) });
      await context.page.unroute(endpoint);
    });
    const download = await report.recoverFromExportError(async () => context.page.unroute(endpoint));
    try {
      const [, ...rows] = parseCsv(await text(await download.createReadStream()));
      expect(rows).toHaveLength(120);
    }
    finally {
      await download.delete();
    }
  }
  finally {
    await errorResponse.dispose();
    await context.page.unroute(endpoint);
  }
});
