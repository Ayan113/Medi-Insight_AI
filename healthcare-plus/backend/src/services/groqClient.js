const Groq = require('groq-sdk');
const { env } = require('../config/env');
const { HttpError } = require('../utils/httpError');

function ensureGroqConfiguration() {
  if (!env.groqApiKey) {
    throw new HttpError(500, 'GROQ_API_KEY must be configured before starting the backend.');
  }
}

const groqClient = new Groq({
  apiKey: env.groqApiKey,
});

module.exports = {
  groqClient,
  ensureGroqConfiguration,
};
