// returns why a cell is wrong, or '' if it is fine
function problem(column, value) {
  const k = column.toLowerCase().replace(/[^a-z]/g, '');
  const v = value.trim();
  if (!v) return 'Missing value';
  if (/stock|quantity|qty/.test(k) && !/^\d+$/.test(v)) return 'Invalid stock';
  if (/price/.test(k) && !/^\d+(\.\d+)?$/.test(v)) return 'Invalid price';
  return '';
}

export default function EditTable({ columns, rows, ids, onEdit }) {
  let bad = 0;
  const codeCol = columns.findIndex(c => c.toLowerCase().replace(/[^a-z]/g, '') === 'productcode');
  const getCode = r => (r[codeCol] || '').trim().toLowerCase();
  const codes = {};
  rows.forEach(r => { codes[getCode(r)] = (codes[getCode(r)] || 0) + 1; });
  const sameCode = r => getCode(r) !== '' && codes[getCode(r)] > 1;
  const view = rows.map((r, i) => {
    const errors = r.map((v, j) => problem(columns[j], v));
    const count = errors.filter(Boolean).length;
    bad += count;
    return { r, errors, count, id: ids[i], i };
  });
  // show the first 100 rows, plus any later row that has a problem or was edited
  const shown = view.filter(x => x.i < 100 || x.count || x.r.edited);

  return (
    <>
      <p className={bad ? 'error' : 'ok'}>
        {bad ? `${bad} cell(s) need correction (red)` : 'No missing or invalid values'}
      </p>
      <div className="scroll"><table>
        <thead><tr>{columns.map(c => <th key={c}>{c}</th>)}</tr></thead>
        <tbody>{shown.map(({ r, errors, id }) =>
          <tr key={id}>{r.map((v, j) =>
            <td key={j} className={errors[j] ? 'bad' : ''} title={errors[j]}>
              <input className="cell" value={v}
                style={j === codeCol && sameCode(r) ? { color: '#d4a000', fontWeight: 700 } : undefined} aria-label={`${columns[j]} row ${id + 2}`}
                onChange={e => onEdit(id, j, e.target.value)} />
            </td>)}
          </tr>)}
        </tbody>
      </table></div>
    </>
  );
}
