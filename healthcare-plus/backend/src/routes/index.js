const express = require('express');
const { healthRouter } = require('./healthRoutes');
const { ragRouter } = require('./ragRoutes');

const apiRouter = express.Router();

apiRouter.use(healthRouter);
apiRouter.use('/rag', ragRouter);

module.exports = {
  apiRouter,
};
