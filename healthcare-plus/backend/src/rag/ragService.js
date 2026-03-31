const fs = require('fs');
const crypto = require('crypto');
const { parseDocument } = require('./documentParser');
const { chunkText } = require('./textChunker');
const { embedText } = require('./localEmbeddingService');
const { vectorStore } = require('./vectorStore');
const { createTextCompletion } = require('../services/groqService');
const { HttpError } = require('../utils/httpError');

async function ingestDocument(file) {
  const parsedDocument = await parseDocument(file);
  const documentId = crypto.randomUUID();

  if (!parsedDocument.text.trim()) {
    throw new HttpError(400, 'The uploaded document did not contain extractable text.');
  }

  const chunkRecords = chunkText(parsedDocument.text, {
    documentId,
    fileName: parsedDocument.fileName,
  }).map((chunk) => ({
    ...chunk,
    embedding: embedText(chunk.text),
  }));

  if (!chunkRecords.length) {
    throw new HttpError(400, 'The uploaded document could not be chunked into searchable content.');
  }

  vectorStore.upsertDocument(
    {
      id: documentId,
      fileName: parsedDocument.fileName,
      uploadedAt: new Date().toISOString(),
    },
    chunkRecords
  );

  if (fs.existsSync(file.path)) {
    fs.unlinkSync(file.path);
  }

  return {
    documentId,
    fileName: parsedDocument.fileName,
    chunkCount: chunkRecords.length,
    storeStats: vectorStore.getStats(),
  };
}

async function answerQuestion(question) {
  const normalizedQuestion = question?.trim();

  if (!normalizedQuestion) {
    throw new HttpError(400, 'A question is required.');
  }

  const queryEmbedding = embedText(normalizedQuestion);
  const retrievedChunks = vectorStore.search(queryEmbedding);

  if (!retrievedChunks.length) {
    throw new HttpError(
      400,
      'No indexed documents are available yet. Upload a PDF or TXT document before asking a question.'
    );
  }

  const contextBlock = retrievedChunks
    .map(
      (chunk, index) =>
        `[Source ${index + 1}] File: ${chunk.fileName} | Chunk ID: ${chunk.id}\n${chunk.text}`
    )
    .join('\n\n');

  const rawAnswer = await createTextCompletion(
    [
      {
        role: 'system',
        content:
          'You are a retrieval-augmented healthcare document assistant. Answer only from the provided context. If the answer is not supported by the context, say so clearly. Include a short "Answer" section and a short "Evidence" section.',
      },
      {
        role: 'user',
        content: `Context:\n${contextBlock}\n\nQuestion: ${normalizedQuestion}`,
      },
    ],
    {
      temperature: 0.1,
      maxCompletionTokens: 900,
    }
  );

  return {
    answer: rawAnswer,
    citations: retrievedChunks.map((chunk) => ({
      id: chunk.id,
      fileName: chunk.fileName,
      chunkIndex: chunk.chunkIndex,
      score: Number(chunk.score.toFixed(4)),
      excerpt: chunk.text.slice(0, 220).trim(),
    })),
  };
}

module.exports = {
  ingestDocument,
  answerQuestion,
};
