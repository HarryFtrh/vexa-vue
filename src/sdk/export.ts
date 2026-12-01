import Papa from 'papaparse';

export interface ExportColumn<T> {
  key: keyof T;
  label: string;
}

function escapeCsvCell(value: unknown): string {
  const str = value === null || value === undefined ? '' : String(value);
  if (/[",\r\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

function escapeXml(value: unknown): string {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function resolveColumns<T extends object>(rows: T[], columns?: ExportColumn<T>[]): ExportColumn<T>[] {
  if (columns && columns.length > 0) return columns;
  if (rows.length === 0) return [];
  return Object.keys(rows[0]).map((key) => ({
    key: key as keyof T,
    label: key
  }));
}

function triggerDownload(blob: Blob, filename: string): void {
  if (typeof document === 'undefined' || typeof URL === 'undefined') return;
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

/** Build a UTF-8 BOM CSV string (opens cleanly with Unicode in Microsoft Excel). */
export function buildCsvContent<T extends object>(rows: T[], columns?: ExportColumn<T>[]): string {
  const cols = resolveColumns(rows, columns);
  const header = cols.map((c) => escapeCsvCell(c.label)).join(',');
  const body = rows.map((row) => cols.map((c) => escapeCsvCell(row[c.key])).join(',')).join('\r\n');
  return `\uFEFF${header}\r\n${body}`;
}

/** Export rows to a downloadable `.csv` file with UTF-8 BOM. */
export function exportToCsv<T extends object>(
  filename: string,
  rows: T[],
  columns?: ExportColumn<T>[]
): void {
  const name = filename.endsWith('.csv') ? filename : `${filename}.csv`;
  const csv = buildCsvContent(rows, columns);
  triggerDownload(new Blob([csv], { type: 'text/csv;charset=utf-8;' }), name);
}

/** Build an Excel-compatible SpreadsheetML workbook string (zero dependencies). */
export function buildExcelXml<T extends object>(
  rows: T[],
  sheetName = 'Sheet1',
  columns?: ExportColumn<T>[]
): string {
  const cols = resolveColumns(rows, columns);
  const safeSheet = escapeXml(sheetName.slice(0, 31) || 'Sheet1');
  const headerXml = cols
    .map((c) => `<Cell ss:StyleID="Header"><Data ss:Type="String">${escapeXml(c.label)}</Data></Cell>`)
    .join('');
  const rowsXml = rows
    .map((row) => {
      const cells = cols
        .map((c) => {
          const val = row[c.key];
          const isNum = typeof val === 'number' && Number.isFinite(val);
          return `<Cell><Data ss:Type="${isNum ? 'Number' : 'String'}">${escapeXml(val)}</Data></Cell>`;
        })
        .join('');
      return `<Row>${cells}</Row>`;
    })
    .join('');

  return `<?xml version="1.0" encoding="UTF-8"?>
<?mso-application progid="Excel.Sheet"?>
<Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet"
  xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet">
  <Styles>
    <Style ss:ID="Header">
      <Font ss:Bold="1"/>
      <Interior ss:Color="#EEF2FF" ss:Pattern="Solid"/>
    </Style>
  </Styles>
  <Worksheet ss:Name="${safeSheet}">
    <Table>
      <Row>${headerXml}</Row>
      ${rowsXml}
    </Table>
  </Worksheet>
</Workbook>`;
}

/** Export rows to a downloadable `.xls` workbook that opens natively in Excel & LibreOffice Calc. */
export function exportToExcel<T extends object>(
  filename: string,
  rows: T[],
  sheetName = 'Data',
  columns?: ExportColumn<T>[]
): void {
  const name = filename.endsWith('.xls') ? filename : `${filename.replace(/\.xlsx?$/i, '')}.xls`;
  const xml = buildExcelXml(rows, sheetName, columns);
  triggerDownload(new Blob([xml], { type: 'application/vnd.ms-excel;charset=utf-8;' }), name);
}

/** Trigger clean browser Print / Save-as-PDF with an optional temporary document title. */
export function printCurrentPage(title?: string): void {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;
  const prevTitle = document.title;
  if (title) document.title = title;
  window.print();
  if (title) document.title = prevTitle;
}

/** Parse RFC 4180 CSV text (e.g. Settlement reports, Bank statements, Accurate exports) via PapaParse. */
export function parseCsvText<T extends Record<string, string>>(csvText: string): T[] {
  const result = Papa.parse<T>(csvText.trim(), {
    header: true,
    skipEmptyLines: true
  });
  return result.data;
}

/** Serialize structured rows into RFC 4180 CSV text via PapaParse. */
export function unparseCsvRows<T extends object>(rows: T[]): string {
  return Papa.unparse(rows);
}
