const fs = require('fs');
const path = require('path');
const pdfParse = require('pdf-parse');
const { HttpError } = require('../utils/httpError');

async function parseDocument(file) {
  if (!file) {
    throw new HttpError(400, 'A document file is required.');
  }

  const fileExtension = path.extname(file.originalname).toLowerCase();

  if (fileExtension === '.txt' || fileExtension === '.md') {
    return {
      fileName: file.originalname,
      text: fs.readFileSync(file.path, 'utf8'),
    };
  }

  if (fileExtension === '.pdf') {
    const fileBuffer = fs.readFileSync(file.path);
    const parsedPdf = await pdfParse(fileBuffer);

    return {
      fileName: file.originalname,
      text: parsedPdf.text,
    };
  }

  throw new HttpError(400, 'Unsupported document format. Please upload a PDF or TXT file.');
}

module.exports = {
  parseDocument,
};
