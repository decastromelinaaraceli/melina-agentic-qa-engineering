import { createHash } from 'node:crypto';
import { buffer } from 'node:stream/consumers';
import { expect, test } from '@TestFixture';
import { parseCsv } from '@utils/parseCsv';

const expectedHeader = [
  'Run ID',
  'Test',
  'Branch',
  'Module',
  'Environment',
  'Executor',
  'Mode',
  'Outcome',
  'Ran (UTC)',
  'Finished (UTC)',
];
const expectedRowCount = 5_000;
const bufferedResponseLimit = 4_500_000;
const expectedModule = '界'.repeat(80);
// Staging fixture snapshot from DBHub: SHA-256 of Run IDs joined by LF,
// ordered by started_at DESC, id DESC on the Passed and Failed selection.
const expectedOrderedIdsDigest = '83d408facf97c410554d7f172ff9e3f0cadf7335ff447219a8a2bf35ffcfe3da';

test('BK-2966: should stream a complete CSV for 5,000 valid multibyte runs', async ({ ui }, testInfo) => {
  const report = ui.projectRuns;
  await report.selectWorkspace('QA BK-2717 Volume');
  await report.goto('bk-2717-volume-fixture');
  await report.selectPassedAndFailedRuns();

  const download = await report.exportMultibyteRuns();
  try {
    const bytes = await buffer(await download.createReadStream());
    expect(bytes.length, 'CSV must exceed the buffered response limit').toBeGreaterThan(bufferedResponseLimit);
    expect(bytes.subarray(0, 3).toString('hex'), 'CSV must start with a UTF-8 BOM').toBe('efbbbf');

    const csv = new TextDecoder('utf-8', { fatal: true }).decode(bytes);
    const [header, ...rows] = parseCsv(csv);
    expect(header, 'CSV header').toEqual(expectedHeader);
    expect(rows.length, 'Logical CSV record count').toBe(expectedRowCount);
    expect(rows.findIndex(row => row.length !== expectedHeader.length), 'First malformed CSV record').toBe(-1);

    const runIds = rows.map(row => row[0]);
    expect(runIds.findIndex(id => id.trim().length === 0), 'First blank Run ID').toBe(-1);
    expect(new Set(runIds).size, 'Distinct Run ID count').toBe(expectedRowCount);
    const orderedIdsDigest = createHash('sha256').update(runIds.join('\n')).digest('hex');
    expect(orderedIdsDigest, 'Exported Run IDs and order must match the database snapshot').toBe(expectedOrderedIdsDigest);
    const moduleColumn = expectedHeader.indexOf('Module');
    expect(rows.findIndex(row => row[moduleColumn] !== expectedModule), 'First changed multibyte module label').toBe(-1);

    testInfo.annotations.push({ type: 'CSV verification', description: `${bytes.length} bytes, ${rows.length} logical rows` });
  }
  finally {
    await download.delete();
  }
});
