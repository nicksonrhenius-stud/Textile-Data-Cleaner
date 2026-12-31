const router = require('express').Router();
const multer = require('multer');
const c = require('../controllers/fileController');
// memory storage: original file is never modified
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 5 * 1024 * 1024 } });
router.post('/upload', upload.single('file'), c.upload);
router.post('/export', c.exportFile);
module.exports = router;
