import { useState } from 'react';
import { uploadFile, exportFile } from '../services/api.js';
import Table from '../components/Table.jsx';
import IssueList from '../components/IssueList.jsx';
import EditTable from '../components/EditTable.jsx';

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [picked, setPicked] = useState(new Set());
  const [error, setError] = useState('');
  const [edits, setEdits] = useState({});
  const [page, setPage] = useState('issues');
  const [onlySelected, setOnlySelected] = useState(false);

  async function onFile(e) {
    const file = e.target.files[0];
    if (!file) return;
    setError(''); setData(null); setPicked(new Set()); setEdits({});
    setPage('issues'); setOnlySelected(false);
    try { setData(await uploadFile(file)); } catch (err) { setError(err.message); }
  }
  const toggle = id => setPicked(p => { const n = new Set(p); n.has(id) ? n.delete(id) : n.add(id); return n; });

  const onEdit = (row, col, value) => setEdits(p => ({ ...p, [`${row}-${col}`]: value }));

  let cleaned = [], ids = [];
  if (data) {
    const rows = data.rows.map(r => [...r]), removed = new Set();
    data.issues.filter(x => picked.has(x.id)).forEach(x => {
      if (x.col < 0) removed.add(x.row);
      else if (x.newValue !== null) rows[x.row][x.col] = x.newValue;
    });
    // manual edits are applied last, so they override suggested fixes
    Object.entries(edits).forEach(([key, value]) => {
      const [row, col] = key.split('-').map(Number);
      rows[row][col] = value;
      rows[row].edited = true;
    });
    ids = rows.map((_, i) => i).filter(i => !removed.has(i));
    cleaned = ids.map(i => rows[i]);
  }
  const counts = {};
  data?.issues.forEach(x => { const k = x.type.replace(/ of row \d+/, ''); counts[k] = (counts[k] || 0) + 1; });

  const goTo = name => { setPage(name); window.scrollTo(0, 0); };
  async function save() {
    setError('');
    try {
      const res = await fetch('/api/save', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ columns: data.columns, rows: cleaned }),
      });
      if (!res.ok) throw new Error('Save failed. Restart the backend and try again.');
      const { duplicate } = await res.json();
      window.alert(duplicate ? 'This file has already been stored in the database' : 'Saved successfully');
    } catch (e) { setError(e.message); }
  }
  const selectedRows = new Set(data?.issues.filter(x => picked.has(x.id)).map(x => x.row));
  const viewIds = onlySelected ? ids.filter(i => selectedRows.has(i)) : ids;
  const viewRows = cleaned.filter((_, n) => !onlySelected || selectedRows.has(ids[n]));

  if (data && page === 'preview') return (
    <main>
      <h1>Cleaned preview</h1>
      <button onClick={() => goTo('issues')}>← Back to issues</button>
      {error && <p className="error">{error}</p>}
      <p>Total rows after cleaning: {cleaned.length}</p>
      <label>
        <input type="checkbox" checked={onlySelected} onChange={e => setOnlySelected(e.target.checked)} />
        {' '}Show only selected rows
      </label>
      <EditTable columns={data.columns} rows={viewRows} ids={viewIds} onEdit={onEdit} />
      {['xlsx', 'csv'].map(f =>
        <button key={f} onClick={() => exportFile(data.columns, cleaned, f).catch(e => setError(e.message))}>Download {f.toUpperCase()}</button>)}
      <button onClick={save}>Save to database</button>
    </main>
  );

  return (
    <main>
      <h1>Textile Data Cleaner</h1>
      <input type="file" accept=".csv,.xlsx" onChange={onFile} />
      {error && <p className="error">{error}</p>}
      {data && <>
        <p className="ok">File loaded</p>
        <h2>Original preview ({data.rows.length} rows)</h2>
        <Table columns={data.columns} rows={data.rows} />
        <h2>Issues ({data.issues.length})</h2>
        <button onClick={() => setPicked(new Set(data.issues.map(x => x.id)))}>Select all</button>
        <button onClick={() => setPicked(new Set())}>Clear</button>
        <button onClick={() => {
          if (data.issues.length && !picked.size) return window.alert('Select at least one row before filtering');
          goTo('preview');
        }}>Filter ({picked.size} selected)</button>
        <IssueList issues={data.issues} columns={data.columns} picked={picked} toggle={toggle} />
        <h2>Cleaning report</h2>
        <ul>{Object.entries(counts).map(([k, n]) => <li key={k}>{k}: {n}</li>)}</ul>
      </>}
    </main>
  );
}
