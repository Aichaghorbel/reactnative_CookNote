const nodeCrypto = require('crypto');

module.exports = {
  pbkdf2Sync: nodeCrypto.pbkdf2Sync,
  randomBytes: nodeCrypto.randomBytes,
};
