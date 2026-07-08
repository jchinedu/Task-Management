const { verifyToken } = require('../utils/jwt');
const { isDenied } = require('../models/tokenDenylistModel');

async function authenticate(req, res, next) {
  const header = req.headers.authorization || '';
  const [scheme, token] = header.split(' ');

  if (scheme !== 'Bearer' || !token) {
    return res.status(401).json({ error: 'Missing or malformed Authorization header' });
  }

  let payload;
  try {
    payload = verifyToken(token);
  } catch (err) {
    return res.status(401).json({ error: 'Invalid or expired token' });
  }

  const denied = await isDenied(payload.jti);
  if (denied) {
    return res.status(401).json({ error: 'Token has been invalidated. Please log in again.' });
  }

  req.user = { id: payload.sub };
  req.tokenPayload = payload;
  next();
}

module.exports = authenticate;
