const { ingestDocument, answerQuestion } = require('../rag/ragService');
const { HttpError } = require('../utils/httpError');

async function uploadRagDocument(request, response) {
  if (!request.file) {
    throw new HttpError(400, 'A PDF or TXT file is required.');
  }

  const result = await ingestDocument(request.file);
  response.status(201).json({
    message: 'Document indexed successfully.',
    ...result,
  });
}

async function queryRag(request, response) {
  const result = await answerQuestion(request.body?.question);
  response.json(result);
}

module.exports = {
  uploadRagDocument,
  queryRag,
};
