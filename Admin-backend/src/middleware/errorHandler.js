function notFound(req, res) {
  res.status(404).json({ success: false, message: `Route not found: ${req.method} ${req.originalUrl}` });
}

function errorHandler(error, _req, res, _next) {
  console.error(error);
  if (error.code === 11000) {
    return res.status(409).json({ success: false, message: 'A record with that value already exists.' });
  }
  if (error.name === 'ValidationError') {
    return res.status(400).json({ success: false, message: error.message });
  }
  if (error.name === 'CastError') {
    return res.status(400).json({ success: false, message: 'Invalid identifier supplied.' });
  }
  if (error.name === 'MulterError' || /only jpg|png|webp|gif|svg/i.test(error.message || '')) {
    return res.status(400).json({ success: false, message: error.message || 'File upload failed.' });
  }
  return res.status(500).json({ success: false, message: 'Internal server error.' });
}

module.exports = { notFound, errorHandler };
