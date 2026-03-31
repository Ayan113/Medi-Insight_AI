const fs = require('fs');
const path = require('path');
const pdfParse = require('pdf-parse');
const { createTextCompletion, createVisionCompletion } = require('../services/groqService');
const { HttpError } = require('../utils/httpError');

const supportedImageExtensions = new Set(['.png', '.jpg', '.jpeg']);

async function analyzeImagingStudy(request, response) {
  if (!request.file) {
    throw new HttpError(400, 'A file upload is required.');
  }

  let analysisFilePath = request.file.path;
  const fileExtension = path.extname(request.file.originalname).toLowerCase();

  try {
    if (fileExtension === '.pdf') {
      const pdfBuffer = fs.readFileSync(analysisFilePath);
      const parsedPdf = await pdfParse(pdfBuffer);

      if (!parsedPdf.text.trim()) {
        throw new HttpError(
          400,
          'The uploaded PDF did not contain extractable text. Please upload an image file for vision analysis or a text-based PDF.'
        );
      }

      const aiAnalysis = await createTextCompletion(
        [
          {
            role: 'system',
            content:
              'You are a radiology support assistant. Review the extracted document text and summarize likely diagnosis, confidence, additional findings, and recommended actions. Make clear that the summary is based on extracted document text.',
          },
          {
            role: 'user',
            content: `Review the following extracted PDF text and respond with labeled sections for Diagnosis, Confidence, Additional Findings, and Recommended Actions.\n\n${parsedPdf.text}`,
          },
        ],
        {
          temperature: 0.2,
          maxCompletionTokens: 900,
        }
      );

      response.json({
        ...parseDiagnosisResponse(aiAnalysis),
        aiAnalysis,
      });

      return;
    } else if (!supportedImageExtensions.has(fileExtension)) {
      throw new HttpError(400, 'Unsupported file format. Please upload a PDF or image file.');
    }

    const aiAnalysis = await createVisionCompletion(
      analysisFilePath,
      'Analyze this medical image and respond with labeled sections for Diagnosis, Confidence, Additional Findings, and Recommended Actions.'
    );

    response.json({
      ...parseDiagnosisResponse(aiAnalysis),
      aiAnalysis,
    });
  } finally {
    if (fs.existsSync(analysisFilePath)) {
      fs.unlinkSync(analysisFilePath);
    }
  }
}

function parseDiagnosisResponse(analysisText = '') {
  const lines = analysisText.split('\n');

  return {
    primaryDiagnosis:
      lines.find((line) => line.toLowerCase().includes('diagnosis'))?.split(':')[1]?.trim() ||
      'Unspecified',
    confidenceLevel: parseInt(
      lines.find((line) => line.toLowerCase().includes('confidence'))?.match(/\d+/)?.[0] || '0',
      10
    ),
    additionalFindings:
      lines
        .find((line) => line.toLowerCase().includes('additional findings'))
        ?.split(':')[1]
        ?.split(',')
        .map((item) => item.trim())
        .filter(Boolean) || [],
    recommendedActions:
      lines
        .find((line) => line.toLowerCase().includes('recommended actions'))
        ?.split(':')[1]
        ?.trim() || 'Consult with a qualified clinician for further evaluation.',
  };
}

module.exports = {
  analyzeImagingStudy,
};
