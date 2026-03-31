const { loadEnvironment } = require('./src/config/loadEnvironment');

loadEnvironment();

const { startServer } = require('./src/server');

startServer();
