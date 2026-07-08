const { hashPassword, comparePassword } = require('../utils/password');
const { signToken } = require('../utils/jwt');
const { createUser, findByEmail } = require('../models/userModel');
const { addToDenylist } = require('../models/tokenDenylistModel');

async function register(req, res) {
  const email = req.body.email.toLowerCase().trim();
  const { password } = req.body;

  const existing = await findByEmail(email);
  if (existing) {
    return res.status(409).json({ error: 'An account with this email already exists' });
  }

  const passwordHash = await hashPassword(password);
  const user = await createUser(email, passwordHash);

  res.status(201).json({ id: user.id, email: user.email });
}

async function login(req, res) {
  const email = req.body.email.toLowerCase().trim();
  const { password } = req.body;

  const user = await findByEmail(email);
  const genericError = { error: 'Invalid email or password' };

  if (!user) {
    return res.status(401).json(genericError);
  }

  const valid = await comparePassword(password, user.password_hash);
  if (!valid) {
    return res.status(401).json(genericError);
  }

  const { token } = signToken(user.id);
  res.status(200).json({ token, user: { id: user.id, email: user.email } });
}

async function logout(req, res) {
  const { jti, exp } = req.tokenPayload;
  const expiresAt = new Date(exp * 1000);
  await addToDenylist(jti, expiresAt);
  res.status(200).json({ message: 'Logged out successfully' });
}

module.exports = { register, login, logout };
