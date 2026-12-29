/**
 * Export tabular data to a UTF-8 BOM CSV file (compatible with Microsoft Excel).
 */
export function exportToCsv(filename, headers, rows) {
  const escapeCell = (val) => {
    const str = String(val ?? '');
    if (/[",\n\r]/.test(str)) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };

  const lines = [
    headers.map(escapeCell).join(','),
    ...rows.map((row) => row.map(escapeCell).join(',')),
  ];

  const blob = new Blob(['\uFEFF' + lines.join('\r\n')], {
    type: 'text/csv;charset=utf-8;',
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename.endsWith('.csv') ? filename : `${filename}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

/**
 * Open a clean print-ready PDF view for tabular reports.
 */
export function exportToPdf(title, subtitle, headers, rows) {
  const win = window.open('', '_blank', 'width=960,height=720');
  if (!win) return;

  const esc = (s) =>
    String(s ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');

  const headHtml = headers.map((h) => `<th>${esc(h)}</th>`).join('');
  const bodyHtml = rows
    .map((r) => `<tr>${r.map((c) => `<td>${esc(c)}</td>`).join('')}</tr>`)
    .join('');

  win.document.write(`<!doctype html>
<html>
<head>
  <meta charset="utf-8" />
  <title>${esc(title)}</title>
  <style>
    body { font-family: Inter, -apple-system, sans-serif; color: #111827; padding: 24px; }
    h1 { font-size: 20px; margin: 0 0 4px; color: #172554; }
    p { font-size: 12px; color: #4B5563; margin: 0 0 16px; }
    table { width: 100%; border-collapse: collapse; font-size: 12px; }
    th { text-align: left; background: #F5F7FB; color: #4B5563; padding: 8px 10px; border-bottom: 1px solid #E5E7EB; }
    td { padding: 8px 10px; border-bottom: 1px solid #E5E7EB; font-variant-numeric: tabular-nums; }
  </style>
</head>
<body>
  <h1>${esc(title)}</h1>
  <p>${esc(subtitle)}</p>
  <table>
    <thead><tr>${headHtml}</tr></thead>
    <tbody>${bodyHtml}</tbody>
  </table>
  <script>window.onload = () => { window.print(); };</script>
</body>
</html>`);
  win.document.close();
}
