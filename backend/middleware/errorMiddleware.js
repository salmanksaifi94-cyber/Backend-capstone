export function errorMiddleware(error, _req, res, _next) {
  const status = error.status || (error.code === 11000 ? 409 : ['ValidationError', 'CastError'].includes(error.name) ? 400 : 500);
  const message = error.name === 'ValidationError'
    ? Object.values(error.errors).map((item) => item.message).join(', ')
    : error.name === 'CastError' ? 'Invalid value provided'
    : error.code === 11000 ? 'This record already exists' : error.message || 'Internal server error';
  if (status >= 500) console.error(error);
  res.status(status).json({ message });
}

export function asyncHandler(handler) {
  return (req, res, next) => Promise.resolve(handler(req, res, next)).catch(next);
}
