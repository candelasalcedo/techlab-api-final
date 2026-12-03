export function errorHandler(error, req, res, next) {
  if (res.headersSent) return next(error);
  if (error.status && error.status >= 400 && error.status < 500) {
    return res.status(error.status).json({ error: error.message });
  }
  if (error.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'JSON mal formado.' });
  }
  if (error.code === 5 || error.code === 'not-found') {
    return res.status(404).json({ error: 'Producto no encontrado.' });
  }
  console.error('Error interno:', error);
  return res.status(500).json({ error: 'Error interno o servicio de datos no disponible.' });
}
