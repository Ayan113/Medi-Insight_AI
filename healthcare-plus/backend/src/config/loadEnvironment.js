const fs = require('fs');
const path = require('path');
const dotenv = require('dotenv');

function loadEnvironment() {
  const candidatePaths = [
    path.resolve(process.cwd(), '.env'),
    path.resolve(__dirname, '../../.env'),
    path.resolve(__dirname, '../../../../.env'),
  ];

  candidatePaths.forEach((candidatePath) => {
    if (fs.existsSync(candidatePath)) {
      dotenv.config({ path: candidatePath, override: false });
    }
  });
}

module.exports = {
  loadEnvironment,
};
