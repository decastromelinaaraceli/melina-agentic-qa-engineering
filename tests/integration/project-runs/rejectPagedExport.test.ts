import { expect, test } from '@TestFixture';

test('BK-2965: should reject paged export requests without CSV content', async ({ api }) => {
  expect(await api.projectRuns.getProjectIdBySlug('QA BK-2717', 'bk-2717-csv-export-fixture')).toBeTruthy();

  for (const pagination of [{ limit: 1 }, { cursor: 'unsupported-cursor' }] as const) {
    const [response] = await api.projectRuns.rejectPagedExport({ pagination });
    await response.dispose();
  }
});
