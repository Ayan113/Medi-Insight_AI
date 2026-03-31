const fs = require('fs');
const path = require('path');
const { groqClient, ensureGroqConfiguration } = require('./groqClient');
const { env } = require('../config/env');
const { HttpError } = require('../utils/httpError');

function getAssistantMessage(completion) {
  const assistantMessage = completion?.choices?.[0]?.message?.content;

  if (!assistantMessage) {
    throw new HttpError(502, 'Groq returned an unexpected response shape.');
  }

  return assistantMessage;
}

async function createTextCompletion(messages, options = {}) {
  ensureGroqConfiguration();

  const completion = await groqClient.chat.completions.create({
    model: options.model || env.groqTextModel,
    temperature: options.temperature ?? 0.3,
    max_completion_tokens: options.maxCompletionTokens ?? 900,
    response_format: options.responseFormat,
    messages,
  });

  return getAssistantMessage(completion);
}

async function createVisionCompletion(imageFilePath, instructions) {
  ensureGroqConfiguration();

  const imageBuffer = fs.readFileSync(imageFilePath);
  const mimeType = getMimeType(imageFilePath);
  const imageDataUrl = `data:${mimeType};base64,${imageBuffer.toString('base64')}`;

  const completion = await groqClient.chat.completions.create({
    model: env.groqVisionModel,
    temperature: 0.2,
    max_completion_tokens: 900,
    messages: [
      {
        role: 'system',
        content:
          'You are an expert radiology support assistant. Summarize the visual findings clearly, identify likely diagnosis, estimate confidence, list additional findings, and recommend next actions. Do not claim certainty when the image is ambiguous.',
      },
      {
        role: 'user',
        content: [
          {
            type: 'text',
            text: instructions,
          },
          {
            type: 'image_url',
            image_url: {
              url: imageDataUrl,
            },
          },
        ],
      },
    ],
  });

  return getAssistantMessage(completion);
}

function getMimeType(filePath) {
  const extension = path.extname(filePath).toLowerCase();

  if (extension === '.png') {
    return 'image/png';
  }

  if (extension === '.jpg' || extension === '.jpeg') {
    return 'image/jpeg';
  }

  throw new HttpError(400, 'Unsupported image format for vision analysis.');
}

module.exports = {
  createTextCompletion,
  createVisionCompletion,
};
