const ExcelJS = require('exceljs');
const Papa = require('papaparse');

const text = v => {
  if (v == null) return '';
  if (v instanceof Date) return v.toISOString().slice(0, 10);
  if (typeof v === 'object') {
    if (v.richText) return v.richText.map(t => t.text).join('');
    return text(v.result ?? v.text ?? '');
  }
  return String(v);
};

function shape(table) {
  if (table.length < 2) throw new Error('File has no data rows');
  const seen = {};
  const columns = Array.from(table[0], (h, i) => {
    const name = text(h).trim() || `Column ${i + 1}`;
    seen[name] = (seen[name] || 0) + 1;
    return seen[name] > 1 ? `${name} (${seen[name]})` : name;
  });
  const rows = table.slice(1).map(r => columns.map((_, i) => text(r[i])))
    .filter(r => r.some(v => v.trim()));
  return { columns, rows };
}

exports.parseFile = async file => {
  const name = file.originalname.toLowerCase();
  if (name.endsWith('.csv')) {
    const out = Papa.parse(file.buffer.toString('utf8').replace(/^\uFEFF/, ''), { skipEmptyLines: true });
    return shape(out.data);
  }
  if (name.endsWith('.xlsx')) {
    const wb = new ExcelJS.Workbook();
    await wb.xlsx.load(file.buffer);
    const table = [];
    wb.worksheets[0].eachRow(row => table.push(row.values.slice(1)));
    return shape(table);
  }
  throw new Error('Only .xlsx and .csv are supported (save .xls as .xlsx)');
};

exports.toCsv = (columns, rows) =>
  Papa.unparse({ fields: columns, data: rows }, { escapeFormulae: /^[=+@\t\r]|^-(?!\d)/ });

exports.toXlsx = (columns, rows) => {
  const wb = new ExcelJS.Workbook();
  const ws = wb.addWorksheet('Cleaned');
  ws.addRow(columns).font = { bold: true };
  const numeric = columns.map(c => /price|stock|qty|quantity/i.test(c));
  rows.forEach(r => ws.addRow(r.map((v, i) => numeric[i] && v !== '' && !isNaN(v) ? Number(v) : v)));
  ws.columns.forEach(c => (c.width = 18));
  return wb.xlsx.writeBuffer();
};
