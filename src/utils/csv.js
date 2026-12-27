// Cells starting with these run as formulas in Excel/Sheets (CSV injection)
const FORMULA_PREFIX = /^[=+\-@\t\r]/;

function formatCell(value) {
  if (value == null) return '';
  let text;
  if (value instanceof Date) text = isNaN(value) ? '' : value.toISOString();
  else if (typeof value === 'object') text = JSON.stringify(value);
  else text = String(value);
  if (typeof value === 'string' && FORMULA_PREFIX.test(text)) text = `'${text}`;
  return /[",\r\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

/**
 * Build CSV text from rows. `col.exportValue(value, row)` overrides the raw value;
 * columns with `exportable: false` are skipped.
 */
export function toCsv(rows, columns) {
  const cols = columns.filter((col) => col.exportable !== false);
  const header = cols.map((col) => formatCell(typeof col.title === 'string' ? col.title : col.key));
  const lines = rows.map((row) => cols.map((col) => {
    const raw = row?.[col.key];
    return formatCell(typeof col.exportValue === 'function' ? col.exportValue(raw, row) : raw);
  }).join(','));
  return [header.join(','), ...lines].join('\r\n');
}

/** Download rows as a CSV file (browser only). */
export function exportToCsv(rows, columns, filename = 'export.csv') {
  // BOM so Excel opens UTF-8 correctly
  const blob = new Blob(['\uFEFF' + toCsv(rows, columns)], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename.endsWith('.csv') ? filename : `${filename}.csv`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}
