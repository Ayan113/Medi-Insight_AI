const path = require('path');
const os = require('os');

function parsePort(value, fallbackPort) {
  const parsedPort = Number(value);
  return Number.isFinite(parsedPort) && parsedPort > 0 ? parsedPort : fallbackPort;
}

const projectRoot = path.resolve(__dirname, '../../');
const runtimeRoot = process.env.VERCEL ? path.join(os.tmpdir(), 'mediinsight-ai') : projectRoot;

const env = {
  port: parsePort(process.env.PORT, 3001),
  groqApiKey: process.env.GROQ_API_KEY,
  groqTextModel: process.env.GROQ_TEXT_MODEL || 'llama-3.3-70b-versatile',
  groqVisionModel:
    process.env.GROQ_VISION_MODEL || 'meta-llama/llama-4-scout-17b-16e-instruct',
  uploadDirectory: path.join(runtimeRoot, 'uploads'),
  ragIndexPath: path.join(runtimeRoot, 'data', 'rag-index.json'),
  maxConversationMessages: 10,
  embeddingDimensions: 384,
  chunkSize: 900,
  chunkOverlap: 180,
  retrievalLimit: 4,
};

module.exports = {
  env,
};
