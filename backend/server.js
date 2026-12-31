const express = require('express');
const app = express();
app.use(express.json({ limit: '25mb' }));
app.use('/api', require('./routes/files'));
app.use('/api', require('./routes/db'));
app.use((err, req, res, next) => res.status(400).json({ error: err.message }));
app.listen(4000, '127.0.0.1', () => console.log('Backend: http://localhost:4000'));
