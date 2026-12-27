import { expect, test } from '@TestFixture';
import { env } from '@variables';

test('Bunkai loads the read-only QA Project Test Runs report', { tag: '@critical' }, async ({ api }) => {
  const key = env.isStaging ? 'STAGING_QA_PROJECT_ID' : 'LOCAL_QA_PROJECT_ID';
  const projectId = process.env[key];
  if (!projectId || !/^[\da-f]{8}(?:-[\da-f]{4}){3}-[\da-f]{12}$/i.test(projectId)) {
    throw new Error(`Set ${key} to the UUID of the approved disposable QA Project.`);
  }

  const [response, report] = await api.projectRuns.getReport(projectId);
  expect(response.status()).toBe(200);
  expect(Array.isArray(report.items)).toBe(true);
  expect(report.totals).toEqual(expect.objectContaining({
    passed: expect.any(Number),
    failed: expect.any(Number),
  }));
});
