const multer = require('multer');

module.exports = (err, req, res, next) => {
  const status = err instanceof multer.MulterError ? 400 : err.status || 500;
  if (status >= 500) console.error(err);
  res.status(status).json({ message: err.message || 'Something went wrong' });
};
