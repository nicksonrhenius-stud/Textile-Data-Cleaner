const path = require('path');
const { DatabaseSync } = require('node:sqlite'); // built into Node
const router = require('express').Router();

const db = new DatabaseSync(path.join(__dirname, '..', 'data.db'));
db.exec(`CREATE TABLE IF NOT EXISTS saves (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  saved_at TEXT DEFAULT (datetime('now', 'localtime')),
  row_count INTEGER NOT NULL,
  columns TEXT NOT NULL,
  rows TEXT NOT NULL
)`);

router.post('/save', (req, res) => {
  const { columns, rows } = req.body;
  if (!Array.isArray(columns) || !Array.isArray(rows)) return res.status(400).json({ error: 'Invalid data' });
  const same = db.prepare('SELECT id FROM saves WHERE columns = ? AND rows = ?')
    .get(JSON.stringify(columns), JSON.stringify(rows));
  if (same) return res.json({ duplicate: true, id: same.id });
  const r = db.prepare('INSERT INTO saves (row_count, columns, rows) VALUES (?, ?, ?)')
    .run(rows.length, JSON.stringify(columns), JSON.stringify(rows));
  res.json({ id: Number(r.lastInsertRowid) });
});

module.exports = router;
