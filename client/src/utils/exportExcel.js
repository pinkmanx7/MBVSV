// Shared Excel (.xls) export helper.
// Generates an HTML table workbook that Excel / LibreOffice open natively,
// preserving Tamil (UTF-8) text and keeping ID / phone / date columns as text.

const escapeHtml = (value) =>
  String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

/**
 * @param {Object}   options
 * @param {string}   options.fileName     Download file name (without extension).
 * @param {string}   [options.sheetName]  Worksheet tab name.
 * @param {string}   [options.title]      Optional heading printed above the table.
 * @param {string[]} options.headers      Column headers.
 * @param {Array[]}  options.rows         Row values (array per row).
 * @param {number[]} [options.textColumns] Column indexes (0-based) forced to text format.
 */
export const downloadExcel = ({
  fileName,
  sheetName = 'Sheet1',
  title,
  headers,
  rows,
  textColumns = []
}) => {
  let html =
    '<html xmlns:o="urn:schemas-microsoft-com:office:office" ' +
    'xmlns:x="urn:schemas-microsoft-com:office:excel" ' +
    'xmlns="http://www.w3.org/TR/REC-html40">';
  html +=
    '<head><meta charset="UTF-8">' +
    '<!--[if gte mso 9]><xml><x:ExcelWorkbook><x:ExcelWorksheets><x:ExcelWorksheet>' +
    `<x:Name>${escapeHtml(sheetName)}</x:Name>` +
    '<x:WorksheetOptions><x:DisplayGridlines/></x:WorksheetOptions>' +
    '</x:ExcelWorksheet></x:ExcelWorksheets></x:ExcelWorkbook></xml><![endif]-->' +
    '</head>';

  html += '<body>';
  if (title) {
    html += `<h3 style="margin:0 0 8px 0;color:#0d2c6c;">${escapeHtml(title)}</h3>`;
  }

  html += '<table border="1" style="border-collapse:collapse;font-family:Arial,sans-serif;font-size:10pt;">';
  html +=
    '<thead><tr style="background-color:#0d2c6c;color:#ffffff;font-weight:bold;">' +
    headers.map((h) => `<th style="padding:6px;border:1px solid #000;">${escapeHtml(h)}</th>`).join('') +
    '</tr></thead><tbody>';

  rows.forEach((row, rowIndex) => {
    const bg = rowIndex % 2 === 1 ? '#f5f7fa' : '#ffffff';
    html += `<tr style="background-color:${bg};">`;
    row.forEach((cell, cellIndex) => {
      const asText = textColumns.includes(cellIndex);
      const textStyle = asText ? "mso-number-format:'\\@';" : '';
      html += `<td style="${textStyle}padding:5px;border:1px solid #999;vertical-align:top;">${escapeHtml(cell)}</td>`;
    });
    html += '</tr>';
  });

  html += '</tbody></table></body></html>';

  // BOM keeps Tamil / Unicode characters intact when Excel opens the file.
  const blob = new Blob(['\uFEFF' + html], {
    type: 'application/vnd.ms-excel;charset=utf-8;'
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', `${fileName}.xls`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};

export default downloadExcel;
