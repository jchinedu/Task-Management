const jwt = require('jsonwebtoken');
const { v4: uuidv4 } = require('uuid');
const env = require('../config/env');

function signToken(userId) {
  const jti = uuidv4();
  const token = jwt.sign({ sub: userId, jti }, env.jwt.secret, {
    expiresIn: env.jwt.expiresIn,
  });
  return { token, jti };
}

function verifyToken(token) {
  // Throws if invalid/expired — caller (middleware) handles the error.
  return jwt.verify(token, env.jwt.secret);
}

module.exports = { signToken, verifyToken };
