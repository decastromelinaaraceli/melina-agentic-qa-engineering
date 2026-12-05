import { text } from 'node:stream/consumers';
import { expect, test } from '@TestFixture';

function parseCsv(source: string): string[][] {
  const csv = source.replace(/^\uFEFF/, '');
  // Match one complete field and its delimiter, including line breaks inside quotes.
  const fieldPattern = /(?:"((?:[^"]|"")*)"|([^",\r\n]*))(\r\n|[,\n\r]|$)/y;
  const records: string[][] = [];
  let record: string[] = [];
  let offset = 0;

  while (offset < csv.length) {
    const match = fieldPattern.exec(csv);
    if (!match) {
      throw new Error(`Invalid CSV in record ${records.length + 1}, field ${record.length + 1}`);
    }
    const [, quoted, unquoted, delimiter] = match;
    record.push(quoted?.replaceAll('""', '"') ?? unquoted);
    offset = fieldPattern.lastIndex;

    if (delimiter === ',') {
      continue;
    }
    records.push(record);
    record = [];
  }
  if (record.length > 0) {
    records.push([...record, '']);
  }
  return records;
}

test('BK-2949: should export all matching runs from the first report page', async ({ ui }) => {
  const workspace = 'QA BK-2717';
  const project = 'bk-2717-csv-export-fixture';
  const expectedPageTotals = [50, 100, 120] as const;
  const report = ui.projectRuns;

  await report.selectWorkspace(workspace);
  await report.goto(project);
  const expectedIds = await report.collectRunIds(expectedPageTotals);

  await report.goto(project);
  await report.expectLoadedRunCount(expectedPageTotals[0]);
  const download = await report.exportAllMatchingRuns();

  try {
    const [header, ...rows] = parseCsv(await text(await download.createReadStream()));
    const runIdColumn = header?.indexOf('Run ID') ?? -1;
    expect(runIdColumn, 'The CSV must include a Run ID column').toBeGreaterThanOrEqual(0);
    expect(rows.length, 'CSV data row count').toBe(expectedPageTotals[2]);
    expect(rows.findIndex(row => row.length !== header.length), 'Index of the first malformed CSV row').toBe(-1);

    const actualIds = rows.map(row => row[runIdColumn]);
    expect(actualIds.filter(id => id === '').length, 'Number of empty CSV Run IDs').toBe(0);
    expect(new Set(actualIds).size, 'Distinct CSV Run ID count').toBe(expectedPageTotals[2]);
    expect(actualIds.findIndex((id, index) => id !== expectedIds[index]), 'Index of the first Run ID order mismatch').toBe(-1);
  }
  finally {
    await download.delete();
  }
});
