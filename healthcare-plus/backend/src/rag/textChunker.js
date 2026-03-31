const { env } = require('../config/env');

function chunkText(text, metadata) {
  const normalizedText = text.replace(/\r/g, '').replace(/\n{3,}/g, '\n\n').trim();

  if (!normalizedText) {
    return [];
  }

  const chunks = [];
  let cursor = 0;
  let chunkIndex = 0;

  while (cursor < normalizedText.length) {
    const maxCursor = Math.min(cursor + env.chunkSize, normalizedText.length);
    const windowText = normalizedText.slice(cursor, maxCursor);
    let boundary = windowText.lastIndexOf('\n\n');

    if (boundary < env.chunkSize * 0.4) {
      boundary = windowText.lastIndexOf('. ');
    }

    if (boundary < env.chunkSize * 0.25) {
      boundary = windowText.length;
    }

    const chunkTextValue = normalizedText.slice(cursor, cursor + boundary).trim();

    if (chunkTextValue) {
      chunks.push({
        id: `${metadata.documentId}-chunk-${chunkIndex + 1}`,
        documentId: metadata.documentId,
        fileName: metadata.fileName,
        text: chunkTextValue,
        chunkIndex,
      });
    }

    if (maxCursor >= normalizedText.length) {
      break;
    }

    const nextCursor = cursor + boundary - env.chunkOverlap;
    cursor = Math.max(nextCursor, cursor + 1);
    chunkIndex += 1;
  }

  return chunks;
}

module.exports = {
  chunkText,
};
