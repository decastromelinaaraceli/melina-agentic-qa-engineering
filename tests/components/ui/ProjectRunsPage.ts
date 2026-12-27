import type { Download } from '@playwright/test';

import { expect } from '@playwright/test';
import { UiBase } from '@ui/UiBase';
import { atc } from '@utils/decorators';

const runRowPrefix = 'report-row-';

export class ProjectRunsPage extends UiBase {
  private get report() {
    return this.page.getByRole('main').getByTestId('project-runs-report-view');
  }

  private get rows() {
    return this.report.getByTestId('report-rows').getByRole('row');
  }

  private get loadOlder() {
    return this.report.getByTestId('report-load-older');
  }

  async selectWorkspace(workspaceName: string): Promise<void> {
    await this.page.goto('/projects');
    const sidebar = this.page.getByRole('complementary');
    const switcher = sidebar.getByRole('button').filter({ has: this.page.locator('svg.lucide-chevron-down') });
    const activeWorkspace = switcher.getByText(workspaceName, { exact: true });

    await expect(switcher).toBeVisible();
    if (!(await activeWorkspace.isVisible())) {
      await switcher.click();
      await sidebar.getByRole('button', { name: workspaceName, exact: true }).click();
      await expect(activeWorkspace).toBeVisible();
    }
  }

  async goto(projectSlug: string): Promise<void> {
    await this.page.goto(`/projects/${encodeURIComponent(projectSlug)}/runs`);
    await expect(this.report).toBeVisible();
  }

  async expectLoadedRunCount(count: number): Promise<void> {
    await expect(this.rows, `Staging fixture must have ${count} loaded runs`).toHaveCount(count);
  }

  async collectRunIds(pageSizes: readonly number[]): Promise<string[]> {
    for (const [index, count] of pageSizes.entries()) {
      if (index > 0) {
        await this.loadOlder.click();
      }
      await this.expectLoadedRunCount(count);
    }
    await expect(this.loadOlder, 'The fixture must end after the final expected page').toHaveCount(0);

    return this.rows.evaluateAll((rows, prefix) => rows.map((row) => {
      const testId = row.getAttribute('data-testid');
      if (!testId?.startsWith(prefix) || testId.length === prefix.length) {
        throw new Error('A report row is missing its Run ID');
      }
      return testId.slice(prefix.length);
    }), runRowPrefix);
  }

  async selectPassedAndFailedRuns(): Promise<void> {
    const statuses = this.report.getByRole('group', { name: 'Status', exact: true });
    for (const name of ['Passed', 'Failed']) {
      const status = statuses.getByRole('button', { name, exact: true });
      await status.click();
      await expect(status).toHaveAttribute('aria-pressed', 'true');
    }
  }

  @atc('BK-2949')
  async exportAllMatchingRuns(): Promise<Download> {
    return this.downloadRunsCsv();
  }

  @atc('BK-2966')
  async exportMultibyteRuns(): Promise<Download> {
    return this.downloadRunsCsv();
  }

  async recoverFromExportError(afterError: () => Promise<void>): Promise<Download> {
    const exportButton = this.report.getByRole('button', { name: 'Export CSV', exact: true });
    await expect(exportButton).toBeEnabled();
    let downloadCount = 0;
    const countDownload = () => { downloadCount++; };
    this.page.on('download', countDownload);

    try {
      const failedResponse = this.page.waitForResponse(response => response.url().includes('/runs/export') && response.status() === 422);
      await Promise.all([failedResponse, exportButton.click()]);
      await afterError();
      await expect(exportButton).toBeEnabled();
      const [download] = await Promise.all([
        this.page.waitForEvent('download'),
        exportButton.click(),
      ]);
      expect(await download.failure()).toBeNull();
      expect(downloadCount).toBe(1);
      return download;
    }
    finally {
      this.page.off('download', countDownload);
    }
  }

  private async downloadRunsCsv(): Promise<Download> {
    const exportButton = this.report.getByRole('button', { name: 'Export CSV', exact: true });
    const successToast = this.page.locator('[data-sonner-toast]').filter({
      has: this.page.getByText('Test Runs exported', { exact: true }),
    });
    await expect(exportButton).toBeEnabled();
    let downloadCount = 0;
    const countDownload = () => { downloadCount++; };
    this.page.on('download', countDownload);

    try {
      const [download] = await Promise.all([
        this.page.waitForEvent('download'),
        exportButton.click(),
      ]);
      expect(await download.failure(), 'The browser download must complete successfully').toBeNull();
      await expect(exportButton).toBeEnabled();
      await expect(successToast).toHaveCount(1);
      await expect(successToast).toBeVisible();
      await expect(successToast).toContainText(download.suggestedFilename());
      expect(downloadCount, 'One export click must trigger one browser download').toBe(1);
      return download;
    }
    finally {
      this.page.off('download', countDownload);
    }
  }
}
