const fs = require('fs/promises');
const importFile = require('../services/importService');

exports.upload = async (req, res) => {
  if (!req.file) return res.status(400).json({ message: 'Attach a CSV or XLSX file in the "file" field' });
  try {
    const summary = await importFile(req.file);
    res.status(201).json({ message: 'File imported successfully', summary });
  } finally {
    await fs.unlink(req.file.path).catch(() => {});
  }
};
