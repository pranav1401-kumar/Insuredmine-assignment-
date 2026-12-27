const path = require('path');
const multer = require('multer');

module.exports = multer({
  dest: path.join(__dirname, '../../uploads'),
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (['.csv', '.xlsx'].includes(path.extname(file.originalname).toLowerCase())) return cb(null, true);
    cb(Object.assign(new Error('Only CSV and XLSX files are allowed'), { status: 400 }));
  }
}).single('file');
