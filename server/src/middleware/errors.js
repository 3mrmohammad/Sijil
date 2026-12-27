export function notFound(_req, res) { res.status(404).json({ error: 'Endpoint not found.' }); }

export function errorHandler(error, _req, res, _next) {
  console.error(error);
  if (error.name === 'ValidationError' || error.name === 'CastError') {
    return res.status(400).json({ error: error.message });
  }
  if (error.code === 11000) return res.status(409).json({ error: 'That category already exists.' });
  res.status(error.status || 500).json({ error: error.message || 'Something went wrong.' });
}
