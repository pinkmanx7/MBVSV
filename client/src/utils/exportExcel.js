// Shared spreadsheet export helpers — no external dependencies.
//
// Exports are real OOXML workbooks (.xlsx, an ordinary ZIP package) instead of
// the HTML table that used to be saved with a .xls extension. The old approach
// made Excel show a "file format does not match the extension" warning and did
// not open at all on Android/iOS, Google Sheets, WPS Office or LibreOffice.
// A real .xlsx opens everywhere, keeps Tamil (UTF-8) text intact and never
// executes a cell as a formula.
//
// If a workbook cannot be built for any reason we fall back to a UTF-8 CSV
// (BOM + CRLF) which every spreadsheet app on every device can open.

/* -------------------------------------------------------------------------- */
/* Text hygiene                                                               */
/* -------------------------------------------------------------------------- */

/**
 * Removes characters that are illegal in XML 1.0 (and therefore break a
 * workbook download), including lone surrogates and control bytes.
 */
const cleanText = (value) => {
  const input = String(value ?? '');
  let out = '';
  for (let i = 0; i < input.length; i += 1) {
    const code = input.charCodeAt(i);
    if (code >= 0xd800 && code <= 0xdbff) {
      const next = input.charCodeAt(i + 1);
      if (next >= 0xdc00 && next <= 0xdfff) {
        out += input[i] + input[i + 1];
        i += 1;
      }
      continue;
    }
    if (code >= 0xdc00 && code <= 0xdfff) continue;
    if (code === 0x09 || code === 0x0a || code === 0x0d) {
      out += input[i];
      continue;
    }
    if (code < 0x20 || code === 0x7f || code === 0xfffe || code === 0xffff) continue;
    out += input[i];
  }
  return out;
};

const escapeXml = (value) =>
  cleanText(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');

/**
 * Escapes a value that is about to be interpolated into an HTML template
 * (print / PDF export windows). Keeps database text from becoming markup.
 */
export const escapeHtml = (value) =>
  cleanText(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

/**
 * Allows only harmless image/site URLs. Anything else (javascript:, data:text,
 * protocol-relative //host) collapses to an empty string.
 */
export const safeUrl = (value) => {
  const raw = String(value ?? '').trim();
  if (!raw) return '';
  const allowed =
    /^https?:\/\//i.test(raw) ||
    /^data:image\/(png|jpe?g|gif|webp|bmp);base64,/i.test(raw) ||
    /^blob:/i.test(raw) ||
    /^\/(?!\/)/.test(raw) ||
    /^uploads\//i.test(raw);
  if (!allowed) return '';
  return raw.replace(/["'<>`\s]/g, (char) => encodeURIComponent(char));
};

/* -------------------------------------------------------------------------- */
/* File names                                                                 */
/* -------------------------------------------------------------------------- */

const WINDOWS_RESERVED = /^(con|prn|aux|nul|com[1-9]|lpt[1-9])(\.|$)/i;

/**
 * Produces a file name that is valid on Windows, macOS, Linux, Android and iOS:
 * no path separators, no reserved device names, no trailing dots/spaces.
 */
export const sanitizeFileName = (name, fallback = 'export') => {
  const clean = (input) =>
    String(input ?? '')
      // eslint-disable-next-line no-control-regex -- control bytes are exactly what we strip
      .replace(/[\u0000-\u001f\u007f]/g, '')
      .replace(/[\\/:*?"<>|]/g, '-')
      .replace(/\s+/g, ' ')
      .trim()
      .replace(/^[.\s]+/, '')
      .replace(/[.\s]+$/, '');

  let base = clean(name);
  if (!base || WINDOWS_RESERVED.test(base)) base = clean(fallback);
  if (!base || WINDOWS_RESERVED.test(base)) base = 'export';
  if (base.length > 120) base = base.slice(0, 120).replace(/[.\s]+$/, '');
  return base || 'export';
};

// Excel rejects sheet names containing \ / ? * [ ] : and any leading/trailing
// apostrophe. A whitelist keeps every script (Tamil included) and drops the rest.
const sanitizeSheetName = (name) => {
  const clean = cleanText(name)
    // \p{M} keeps combining marks so Tamil / Devanagari names stay intact.
    .replace(/[^\p{L}\p{M}\p{N} _().&+-]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/^[.-]+/, '')
    .slice(0, 31)
    // Never leave a dangling combining mark after the length cap.
    .replace(/\p{M}+$/u, '')
    .replace(/[.\s]+$/, '');
  return clean || 'Sheet1';
};

/* -------------------------------------------------------------------------- */
/* ZIP writer (stored entries — a valid OOXML package needs no compression)   */
/* -------------------------------------------------------------------------- */

const CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let i = 0; i < 256; i += 1) {
    let c = i;
    for (let k = 0; k < 8; k += 1) {
      c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    table[i] = c >>> 0;
  }
  return table;
})();

const crc32 = (bytes) => {
  let crc = 0xffffffff;
  for (let i = 0; i < bytes.length; i += 1) {
    crc = CRC_TABLE[(crc ^ bytes[i]) & 0xff] ^ (crc >>> 8);
  }
  return (crc ^ 0xffffffff) >>> 0;
};

const buildZip = (entries, date = new Date()) => {
  const encoder = new TextEncoder();
  const localParts = [];
  const centralParts = [];
  let offset = 0;

  const dosTime =
    ((date.getHours() << 11) | (date.getMinutes() << 5) | Math.floor(date.getSeconds() / 2)) & 0xffff;
  const dosDate =
    (((date.getFullYear() - 1980) << 9) | ((date.getMonth() + 1) << 5) | date.getDate()) & 0xffff;

  entries.forEach(({ name, content }) => {
    const nameBytes = encoder.encode(name);
    const data = typeof content === 'string' ? encoder.encode(content) : content;
    const crc = crc32(data);

    const local = new Uint8Array(30 + nameBytes.length);
    const lv = new DataView(local.buffer);
    lv.setUint32(0, 0x04034b50, true);
    lv.setUint16(4, 20, true);
    lv.setUint16(6, 0x0800, true); // UTF-8 file names
    lv.setUint16(8, 0, true); // stored, no compression
    lv.setUint16(10, dosTime, true);
    lv.setUint16(12, dosDate, true);
    lv.setUint32(14, crc, true);
    lv.setUint32(18, data.length, true);
    lv.setUint32(22, data.length, true);
    lv.setUint16(26, nameBytes.length, true);
    lv.setUint16(28, 0, true);
    local.set(nameBytes, 30);

    const central = new Uint8Array(46 + nameBytes.length);
    const cv = new DataView(central.buffer);
    cv.setUint32(0, 0x02014b50, true);
    cv.setUint16(4, 20, true);
    cv.setUint16(6, 20, true);
    cv.setUint16(8, 0x0800, true);
    cv.setUint16(10, 0, true);
    cv.setUint16(12, dosTime, true);
    cv.setUint16(14, dosDate, true);
    cv.setUint32(16, crc, true);
    cv.setUint32(20, data.length, true);
    cv.setUint32(24, data.length, true);
    cv.setUint16(28, nameBytes.length, true);
    cv.setUint32(42, offset, true);
    central.set(nameBytes, 46);

    localParts.push(local, data);
    centralParts.push(central);
    offset += local.length + data.length;
  });

  const centralSize = centralParts.reduce((sum, part) => sum + part.length, 0);

  const end = new Uint8Array(22);
  const ev = new DataView(end.buffer);
  ev.setUint32(0, 0x06054b50, true);
  ev.setUint16(8, entries.length, true);
  ev.setUint16(10, entries.length, true);
  ev.setUint32(12, centralSize, true);
  ev.setUint32(16, offset, true);

  const out = new Uint8Array(offset + centralSize + end.length);
  let pointer = 0;
  [...localParts, ...centralParts, end].forEach((part) => {
    out.set(part, pointer);
    pointer += part.length;
  });
  return out;
};

/* -------------------------------------------------------------------------- */
/* Worksheet XML                                                              */
/* -------------------------------------------------------------------------- */

const STYLE = {
  default: 0,
  header: 1,
  text: 2,
  body: 3,
  title: 4,
  number: 5
};

const STYLES_XML =
  '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
  '<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">' +
  '<fonts count="3">' +
  '<font><sz val="11"/><color theme="1"/><name val="Calibri"/><family val="2"/></font>' +
  '<font><b/><sz val="11"/><color rgb="FFFFFFFF"/><name val="Calibri"/><family val="2"/></font>' +
  '<font><b/><sz val="12"/><color rgb="FF0D2C6C"/><name val="Calibri"/><family val="2"/></font>' +
  '</fonts>' +
  '<fills count="3">' +
  '<fill><patternFill patternType="none"/></fill>' +
  '<fill><patternFill patternType="gray125"/></fill>' +
  '<fill><patternFill patternType="solid"><fgColor rgb="FF0D2C6C"/><bgColor indexed="64"/></patternFill></fill>' +
  '</fills>' +
  '<borders count="2">' +
  '<border><left/><right/><top/><bottom/><diagonal/></border>' +
  '<border><left style="thin"><color rgb="FFBFC8D2"/></left>' +
  '<right style="thin"><color rgb="FFBFC8D2"/></right>' +
  '<top style="thin"><color rgb="FFBFC8D2"/></top>' +
  '<bottom style="thin"><color rgb="FFBFC8D2"/></bottom><diagonal/></border>' +
  '</borders>' +
  '<cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>' +
  '<cellXfs count="6">' +
  '<xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/>' +
  '<xf numFmtId="0" fontId="1" fillId="2" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1">' +
  '<alignment horizontal="center" vertical="center" wrapText="1"/></xf>' +
  '<xf numFmtId="49" fontId="0" fillId="0" borderId="1" xfId="0" applyNumberFormat="1" applyBorder="1" applyAlignment="1">' +
  '<alignment vertical="top" wrapText="1"/></xf>' +
  '<xf numFmtId="0" fontId="0" fillId="0" borderId="1" xfId="0" applyBorder="1" applyAlignment="1">' +
  '<alignment vertical="top" wrapText="1"/></xf>' +
  '<xf numFmtId="0" fontId="2" fillId="0" borderId="0" xfId="0" applyFont="1"/>' +
  '<xf numFmtId="0" fontId="0" fillId="0" borderId="1" xfId="0" applyBorder="1" applyAlignment="1">' +
  '<alignment horizontal="right" vertical="top"/></xf>' +
  '</cellXfs>' +
  '<cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles>' +
  '<dxfs count="0"/>' +
  '<tableStyles count="0" defaultTableStyle="TableStyleMedium2" defaultPivotStyle="PivotStyleLight16"/>' +
  '</styleSheet>';

const columnLetter = (index) => {
  let n = index + 1;
  let letters = '';
  while (n > 0) {
    const rem = (n - 1) % 26;
    letters = String.fromCharCode(65 + rem) + letters;
    n = Math.floor((n - 1) / 26);
  }
  return letters;
};

const cellXml = (ref, rawValue, styleId, forceText) => {
  if (rawValue === null || rawValue === undefined || rawValue === '') {
    return `<c r="${ref}" s="${styleId}"/>`;
  }
  // Numbers stay numeric unless the column is marked as text (IDs, phones,
  // dates, PIN codes, ...). Text is written as an inline string, never as a
  // formula, so a value starting with "=" cannot execute in the workbook.
  if (!forceText && typeof rawValue === 'number' && Number.isFinite(rawValue)) {
    return `<c r="${ref}" s="${STYLE.number}"><v>${rawValue}</v></c>`;
  }
  const text = escapeXml(rawValue);
  if (!text) return `<c r="${ref}" s="${styleId}"/>`;
  return `<c r="${ref}" s="${styleId}" t="inlineStr"><is><t xml:space="preserve">${text}</t></is></c>`;
};

const displayWidth = (value) => cleanText(value).length;

const columnWidths = (headers, rows) => {
  const widths = headers.map((header) => displayWidth(header));
  rows.forEach((row) => {
    row.forEach((cell, index) => {
      const width = displayWidth(cell);
      if (width > (widths[index] ?? 0)) widths[index] = width;
    });
  });
  return widths.map((width) => Math.min(Math.max(width + 2, 9), 60));
};

const buildSheetXml = ({ title, headers, rows, textColumns }) => {
  const textCols = new Set(textColumns);
  const headerRowNumber = title ? 3 : 1;
  const firstDataRow = headerRowNumber + 1;
  const lastRow = Math.max(rows.length ? firstDataRow + rows.length - 1 : headerRowNumber, headerRowNumber);
  const lastCol = Math.max(headers.length - 1, 0);
  const dimension = `A1:${columnLetter(lastCol)}${lastRow}`;

  const widths = columnWidths(headers, rows);
  const cols = widths
    .map((width, index) => `<col min="${index + 1}" max="${index + 1}" width="${width}" customWidth="1"/>`)
    .join('');

  let body = '';

  if (title) {
    body += `<row r="1" ht="20" customHeight="1">${cellXml('A1', title, STYLE.title, true)}</row>`;
    body += '<row r="2"/>';
  }

  body += `<row r="${headerRowNumber}" ht="22" customHeight="1">`;
  headers.forEach((header, index) => {
    body += cellXml(`${columnLetter(index)}${headerRowNumber}`, header, STYLE.header, true);
  });
  body += '</row>';

  rows.forEach((row, rowIndex) => {
    const rowNumber = firstDataRow + rowIndex;
    body += `<row r="${rowNumber}">`;
    for (let index = 0; index < headers.length; index += 1) {
      const styleId = textCols.has(index) ? STYLE.text : STYLE.body;
      body += cellXml(`${columnLetter(index)}${rowNumber}`, row[index], styleId, textCols.has(index));
    }
    body += '</row>';
  });

  const filterRef = `A${headerRowNumber}:${columnLetter(lastCol)}${lastRow}`;

  return (
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
    '<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">' +
    `<dimension ref="${dimension}"/>` +
    '<sheetViews><sheetView workbookViewId="0">' +
    `<pane ySplit="${headerRowNumber}" topLeftCell="A${firstDataRow}" activePane="bottomLeft" state="frozen"/>` +
    '</sheetView></sheetViews>' +
    '<sheetFormatPr defaultRowHeight="15"/>' +
    (cols ? `<cols>${cols}</cols>` : '') +
    `<sheetData>${body}</sheetData>` +
    (rows.length ? `<autoFilter ref="${filterRef}"/>` : '') +
    '<pageMargins left="0.4" right="0.4" top="0.5" bottom="0.5" header="0.3" footer="0.3"/>' +
    '<pageSetup orientation="landscape" paperSize="9" fitToWidth="1" fitToHeight="0"/>' +
    '</worksheet>'
  );
};

/* -------------------------------------------------------------------------- */
/* Workbook builder                                                           */
/* -------------------------------------------------------------------------- */

/**
 * Builds a complete .xlsx package in memory.
 * @returns {Uint8Array}
 */
export const buildXlsx = ({ sheetName, title, headers, rows, textColumns = [] }) => {
  const safeSheetName = sanitizeSheetName(sheetName);
  const safeHeaders = headers.map((header) => cleanText(header));
  const safeRows = rows.map((row) =>
    (Array.isArray(row) ? row : [row]).map((cell) => (cell === null || cell === undefined ? '' : cell))
  );

  const timestamp = new Date().toISOString().replace(/\.\d+Z$/, 'Z');

  const contentTypes =
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
    '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">' +
    '<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>' +
    '<Default Extension="xml" ContentType="application/xml"/>' +
    '<Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>' +
    '<Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>' +
    '<Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>' +
    '<Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/>' +
    '<Override PartName="/docProps/app.xml" ContentType="application/vnd.openxmlformats-officedocument.extended-properties+xml"/>' +
    '</Types>';

  const rootRels =
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
    '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' +
    '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>' +
    '<Relationship Id="rId2" Type="http://schemas.openxmlformats.org/package/2006/relationships/metadata/core-properties" Target="docProps/core.xml"/>' +
    '<Relationship Id="rId3" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/extended-properties" Target="docProps/app.xml"/>' +
    '</Relationships>';

  const workbook =
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
    '<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" ' +
    'xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">' +
    `<sheets><sheet name="${escapeXml(safeSheetName)}" sheetId="1" r:id="rId1"/></sheets>` +
    '<calcPr calcId="191029" fullCalcOnLoad="1"/>' +
    '</workbook>';

  const workbookRels =
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
    '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' +
    '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/>' +
    '<Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>' +
    '</Relationships>';

  const core =
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
    '<cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties" ' +
    'xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:dcterms="http://purl.org/dc/terms/" ' +
    'xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance">' +
    `<dc:title>${escapeXml(title || safeSheetName)}</dc:title>` +
    '<dc:creator>SANGAM</dc:creator>' +
    `<dcterms:created xsi:type="dcterms:W3CDTF">${timestamp}</dcterms:created>` +
    `<dcterms:modified xsi:type="dcterms:W3CDTF">${timestamp}</dcterms:modified>` +
    '</cp:coreProperties>';

  const app =
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
    '<Properties xmlns="http://schemas.openxmlformats.org/officeDocument/2006/extended-properties" ' +
    'xmlns:vt="http://schemas.openxmlformats.org/officeDocument/2006/docPropsVTypes">' +
    '<Application>SANGAM</Application>' +
    '</Properties>';

  return buildZip([
    { name: '[Content_Types].xml', content: contentTypes },
    { name: '_rels/.rels', content: rootRels },
    { name: 'docProps/core.xml', content: core },
    { name: 'docProps/app.xml', content: app },
    { name: 'xl/workbook.xml', content: workbook },
    { name: 'xl/_rels/workbook.xml.rels', content: workbookRels },
    { name: 'xl/styles.xml', content: STYLES_XML },
    {
      name: 'xl/worksheets/sheet1.xml',
      content: buildSheetXml({ title, headers: safeHeaders, rows: safeRows, textColumns })
    }
  ]);
};

/* -------------------------------------------------------------------------- */
/* Saving                                                                      */
/* -------------------------------------------------------------------------- */

export const MIME_XLSX = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
export const MIME_CSV = 'text/csv;charset=utf-8';

const triggerDownload = (data, fileName, mimeType) => {
  const blob = data instanceof Blob ? data : new Blob([data], { type: mimeType });

  // Legacy Edge / IE
  if (typeof navigator !== 'undefined' && typeof navigator.msSaveOrOpenBlob === 'function') {
    navigator.msSaveOrOpenBlob(blob, fileName);
    return;
  }

  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  link.rel = 'noopener';
  link.style.display = 'none';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  // Revoking immediately breaks the download on some Android / Safari builds.
  setTimeout(() => URL.revokeObjectURL(url), 30000);
};

/* -------------------------------------------------------------------------- */
/* CSV                                                                         */
/* -------------------------------------------------------------------------- */

// Values that a spreadsheet would treat as a formula (CSV injection).
const FORMULA_TRIGGER = /^[=@\t\r\n]/;
const NUMBER_LIKE = /^[+-]?(\d+([.,]\d+)?|[.,]\d+)$/;

const csvCell = (value, guardFormula = true) => {
  let text = cleanText(value);
  if (guardFormula) {
    if (FORMULA_TRIGGER.test(text)) {
      text = `'${text}`;
    } else if (/^[+-]/.test(text) && !NUMBER_LIKE.test(text)) {
      // "+91 98765 43210" is data, "+cmd|calc" is an attack.
      text = `'${text}`;
    }
  }
  return `"${text.replace(/\r\n|\r|\n/g, ' ').replace(/"/g, '""')}"`;
};

/**
 * Downloads a UTF-8 CSV that opens in every spreadsheet app on every device.
 */
export const downloadCsv = ({
  fileName,
  headers = [],
  rows = [],
  delimiter = ',',
  guardFormula = true
}) => {
  const lines = [];
  if (headers.length) {
    lines.push(headers.map((header) => csvCell(header, false)).join(delimiter));
  }
  rows.forEach((row) => {
    const cells = Array.isArray(row) ? row : [row];
    lines.push(cells.map((cell) => csvCell(cell, guardFormula)).join(delimiter));
  });

  // BOM + CRLF: Excel on Windows needs both to read Tamil text correctly.
  const csv = `\uFEFF${lines.join('\r\n')}\r\n`;
  triggerDownload(csv, `${sanitizeFileName(fileName)}.csv`, MIME_CSV);
};

/* -------------------------------------------------------------------------- */
/* Excel                                                                       */
/* -------------------------------------------------------------------------- */

/**
 * Downloads a real Excel workbook (.xlsx).
 *
 * @param {Object}   options
 * @param {string}   options.fileName     Download file name (without extension).
 * @param {string}   [options.sheetName]  Worksheet tab name.
 * @param {string}   [options.title]      Optional heading printed above the table.
 * @param {string[]} options.headers      Column headers.
 * @param {Array[]}  options.rows         Row values (array per row).
 * @param {number[]} [options.textColumns] Column indexes (0-based) forced to text.
 * @param {'xlsx'|'csv'} [options.format] Output format (default 'xlsx').
 */
export const downloadExcel = ({
  fileName,
  sheetName = 'Sheet1',
  title,
  headers = [],
  rows = [],
  textColumns = [],
  format = 'xlsx'
}) => {
  const safeBase = sanitizeFileName(fileName, sheetName);

  if (format === 'csv') {
    const csvHeaders = title ? [title, ...headers] : headers;
    downloadCsv({ fileName: safeBase, headers: csvHeaders, rows });
    return;
  }

  try {
    const bytes = buildXlsx({ sheetName, title, headers, rows, textColumns });
    triggerDownload(bytes, `${safeBase}.xlsx`, MIME_XLSX);
  } catch (error) {
    // Never leave the user without a file: fall back to CSV.
    console.error('Excel export failed, falling back to CSV:', error);
    downloadCsv({ fileName: safeBase, headers, rows });
  }
};

export default downloadExcel;
