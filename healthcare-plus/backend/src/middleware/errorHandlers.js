function notFoundHandler(_request, response) {
  response.status(404).json({ error: 'Endpoint not found.' });
}

function errorHandler(error, _request, response, _next) {
  const statusCode = error.statusCode || 500;

  if (statusCode >= 500) {
    console.error(error);
  }

  response.status(statusCode).json({
    error: error.message || 'Internal server error.',
    details: error.details || undefined,
  });
}

module.exports = {
  notFoundHandler,
  errorHandler,
};
