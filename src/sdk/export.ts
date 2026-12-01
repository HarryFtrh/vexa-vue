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

/**
 * Export structured rows to a native `.xlsx` workbook via `write-excel-file/browser`.
 * Lazy-loaded so it adds 0 kB to the initial application bundle.
 */
export async function exportToXlsx<T extends object>(
  filename: string,
  rows: T[],
  sheetName = 'Data',
  columns?: ExportColumn<T>[]
): Promise<void> {
  const { default: writeXlsxFile } = await import('write-excel-file/browser');
  const cols = resolveColumns(rows, columns);
  const safeName = filename.endsWith('.xlsx') ? filename : `${filename.replace(/\.xlsx?$/i, '')}.xlsx`;

  const headerRow = cols.map((c) => ({
    value: c.label,
    fontWeight: 'bold' as const,
    backgroundColor: '#EEF2FF'
  }));

  const dataRows = rows.map((row) =>
    cols.map((c) => {
      const val = row[c.key];
      if (typeof val === 'number' && Number.isFinite(val)) {
        return { type: Number, value: val };
      }
      if (typeof val === 'boolean') {
        return { type: Boolean, value: val };
      }
      if (val instanceof Date) {
        return { type: Date, value: val, format: 'yyyy-mm-dd' };
      }
      return { type: String, value: val === null || val === undefined ? '' : String(val) };
    })
  );

  await writeXlsxFile([headerRow, ...dataRows], {
    sheet: sheetName.slice(0, 31) || 'Data'
  }).toFile(safeName);
}

export interface ParsedXlsxResult {
  headers: string[];
  rows: Record<string, string | number | boolean | Date | null>[];
}

/**
 * Parse a native `.xlsx` file in the browser via `read-excel-file/browser`
 * (e.g. Accurate migration sheets, Marketplace settlements, Contract price lists).
 * Lazy-loaded so it adds 0 kB to the initial application bundle.
 */
export async function parseXlsxFile(
  file: File | Blob | ArrayBuffer,
  sheet?: string | number
): Promise<ParsedXlsxResult> {
  const { readSheet } = await import('read-excel-file/browser');
  const rawRows = await readSheet(file, sheet);
  if (rawRows.length === 0) return { headers: [], rows: [] };

  const headers = rawRows[0].map((cell, idx) => {
    const label = cell === null || cell === undefined ? '' : String(cell).trim();
    return label || `Column_${idx + 1}`;
  });

  const rows = rawRows.slice(1).map((row) => {
    const record: Record<string, string | number | boolean | Date | null> = {};
    headers.forEach((header, idx) => {
      const val = row[idx];
      if (
        val === null ||
        val === undefined ||
        typeof val === 'string' ||
        typeof val === 'number' ||
        typeof val === 'boolean' ||
        val instanceof Date
      ) {
        record[header] = val ?? null;
      } else {
        record[header] = String(val);
      }
    });
    return record;
  });

  return { headers, rows };
}
