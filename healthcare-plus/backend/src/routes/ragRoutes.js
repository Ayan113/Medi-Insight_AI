const express = require('express');
const { asyncHandler } = require('../utils/asyncHandler');
const { upload } = require('../services/uploadService');
const { queryRag, uploadRagDocument } = require('../controllers/ragController');

const ragRouter = express.Router();

ragRouter.post('/upload', upload.single('file'), asyncHandler(uploadRagDocument));
ragRouter.post('/query', asyncHandler(queryRag));

module.exports = {
  ragRouter,
};
