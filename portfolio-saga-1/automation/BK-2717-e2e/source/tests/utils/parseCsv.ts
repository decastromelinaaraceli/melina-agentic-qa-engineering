export function parseCsv(source: string): string[][] {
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
