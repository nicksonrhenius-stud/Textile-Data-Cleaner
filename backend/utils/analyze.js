const SIZES = { s: 'S', small: 'S', m: 'M', medium: 'M', l: 'L', large: 'L', xl: 'XL', xlarge: 'XL',
  extralarge: 'XL', xxl: 'XXL', '2xl': 'XXL', doublexl: 'XXL' };
const title = v => v.toLowerCase().replace(/\b[a-z]/g, c => c.toUpperCase());

module.exports = function analyze(columns, rows) {
  const keys = columns.map(c => c.toLowerCase().replace(/[^a-z]/g, ''));
  const issues = [];
  const add = (row, col, type, newValue = null) =>
    issues.push({ id: issues.length, row, col, type, oldValue: col < 0 ? '' : rows[row][col], newValue });
  const seen = new Map(), likely = new Map();

  rows.forEach((r, i) => {
    const clean = r.map(v => v.trim().replace(/\s+/g, ' '));
    keys.forEach((k, j) => {
      let v = clean[j], type = 'Extra spaces';
      const required = /^(productcode|productname|size|colou?r|purchaseprice|sellingprice|price|stockquantity|stock)$/.test(k);
      if (!v) { if (required) add(i, j, 'Missing value'); return; }
      if (k === 'size') {
        const s = SIZES[v.toLowerCase().replace(/[^a-z0-9]/g, '')];
        if (s && s !== v) { v = s; type = 'Size label'; }
      }
      if (/^colou?r$/.test(k) && title(v) !== v) { v = title(v); type = 'Colour name'; }
      clean[j] = v;
      if (v !== r[j]) add(i, j, type, v);
      if (/stock|quantity|qty/.test(k) && !/^\d+$/.test(v)) add(i, j, 'Invalid stock');
      if (/price/.test(k) && !/^\d+(\.\d+)?$/.test(v)) add(i, j, 'Invalid price');
    });
    const full = JSON.stringify(clean.map(v => v.toLowerCase()));
    const id = ['productcode', 'size', 'colour', 'color'].map(k => keys.indexOf(k))
      .filter(j => j >= 0).map(j => clean[j].toLowerCase());
    const code = keys.indexOf('productcode');
    const part = code >= 0 && clean[code] ? JSON.stringify(id) : null;
    if (seen.has(full)) add(i, -1, `Duplicate of row ${seen.get(full) + 2}`);
    else if (part && likely.has(part)) add(i, -1, `Likely duplicate of row ${likely.get(part) + 2}`);
    if (!seen.has(full)) seen.set(full, i);
    if (part && !likely.has(part)) likely.set(part, i);
  });
  return issues;
};
