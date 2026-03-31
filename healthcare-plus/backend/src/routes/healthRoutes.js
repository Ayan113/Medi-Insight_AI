const express = require('express');
const { asyncHandler } = require('../utils/asyncHandler');
const { getSystemStatus } = require('../controllers/systemController');
const { getHealthPlan } = require('../controllers/healthController');
const { getMentalHealthReply } = require('../controllers/mentalHealthController');
const { analyzeImagingStudy } = require('../controllers/imagingController');
const { upload } = require('../services/uploadService');

const healthRouter = express.Router();

healthRouter.get('/test', asyncHandler(getSystemStatus));
healthRouter.post('/health-plans', asyncHandler(getHealthPlan));
healthRouter.post('/HealthPlans', asyncHandler(getHealthPlan));
healthRouter.post('/mental-health-chat', asyncHandler(getMentalHealthReply));
healthRouter.post('/analyze-image', upload.single('file'), asyncHandler(analyzeImagingStudy));

module.exports = {
  healthRouter,
};
