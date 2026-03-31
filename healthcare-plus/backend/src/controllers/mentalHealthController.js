const { env } = require('../config/env');
const { createTextCompletion } = require('../services/groqService');
const { HttpError } = require('../utils/httpError');

const conversationHistory = [
  {
    role: 'system',
    content:
      'You are a helpful mental wellness assistant. Offer empathetic, supportive, non-judgmental guidance, encourage professional help when risk is elevated, and avoid pretending to be a licensed clinician.',
  },
];

async function getMentalHealthReply(request, response) {
  const userMessage = request.body?.message?.trim();

  if (!userMessage) {
    throw new HttpError(400, 'A non-empty message is required.');
  }

  conversationHistory.push({ role: 'user', content: userMessage });

  const assistantReply = await createTextCompletion(conversationHistory, {
    temperature: 0.6,
    maxCompletionTokens: 700,
  });

  conversationHistory.push({ role: 'assistant', content: assistantReply });

  if (conversationHistory.length > env.maxConversationMessages + 1) {
    const systemMessage = conversationHistory[0];
    const recentMessages = conversationHistory.slice(-env.maxConversationMessages);
    conversationHistory.length = 0;
    conversationHistory.push(systemMessage, ...recentMessages);
  }

  response.json({ response: assistantReply });
}

module.exports = {
  getMentalHealthReply,
};
