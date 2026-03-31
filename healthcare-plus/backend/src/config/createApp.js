const express = require('express');
const cors = require('cors');
const { apiRouter } = require('../routes');
const { errorHandler, notFoundHandler } = require('../middleware/errorHandlers');

function createApp() {
  const app = express();

  app.use(cors());
  app.use(express.json({ limit: '2mb' }));
  app.use('/api', apiRouter);
  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}

module.exports = {
  createApp,
};
