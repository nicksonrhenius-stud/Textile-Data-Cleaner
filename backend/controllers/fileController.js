const { parseFile, toCsv, toXlsx } = require('../utils/files');
const analyze = require('../utils/analyze');

exports.upload = async (req, res, next) => {
  try {
    if (!req.file) throw new Error('No file selected');
    const data = await parseFile(req.file);
    res.json({ ...data, issues: analyze(data.columns, data.rows) });
  } catch (e) { next(e); }
};

exports.exportFile = async (req, res, next) => {
  try {
    const { columns, rows, format } = req.body;
    if (!Array.isArray(columns) || !Array.isArray(rows)) throw new Error('Invalid data');
    if (format === 'csv') return res.type('text/csv').send(toCsv(columns, rows));
    res.type('application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.send(Buffer.from(await toXlsx(columns, rows)));
  } catch (e) { next(e); }
};
