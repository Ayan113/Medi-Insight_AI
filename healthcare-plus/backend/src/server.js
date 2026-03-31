const { createApp } = require('./config/createApp');
const { env } = require('./config/env');

function startServer() {
  const app = createApp();

  app.listen(env.port, () => {
    console.log(`MediInsight AI backend listening on port ${env.port}`);
  });
}

module.exports = {
  startServer,
};
