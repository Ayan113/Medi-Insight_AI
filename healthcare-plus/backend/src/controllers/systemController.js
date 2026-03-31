const { createTextCompletion } = require('../services/groqService');

async function getSystemStatus(_request, response) {
  const aiResponse = await createTextCompletion(
    [
      { role: 'system', content: 'You are a concise assistant.' },
      { role: 'user', content: 'Reply with a one-sentence backend health confirmation.' },
    ],
    { maxCompletionTokens: 80 }
  );

  response.json({
    message: 'Backend is working.',
    aiResponse,
  });
}

module.exports = {
  getSystemStatus,
};
