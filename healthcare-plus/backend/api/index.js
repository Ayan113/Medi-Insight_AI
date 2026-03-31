const { loadEnvironment } = require('../src/config/loadEnvironment');

loadEnvironment();

const { createApp } = require('../src/config/createApp');

module.exports = createApp();
