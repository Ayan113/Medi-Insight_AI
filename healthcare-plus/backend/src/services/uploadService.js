const fs = require('fs');
const path = require('path');
const multer = require('multer');
const { env } = require('../config/env');

fs.mkdirSync(env.uploadDirectory, { recursive: true });
fs.mkdirSync(path.dirname(env.ragIndexPath), { recursive: true });

const diskStorage = multer.diskStorage({
  destination: (_request, _file, callback) => {
    callback(null, env.uploadDirectory);
  },
  filename: (_request, file, callback) => {
    callback(null, `${Date.now()}-${Math.round(Math.random() * 1e9)}${path.extname(file.originalname)}`);
  },
});

const upload = multer({
  storage: diskStorage,
  limits: {
    fileSize: 20 * 1024 * 1024,
  },
});

module.exports = {
  upload,
};
