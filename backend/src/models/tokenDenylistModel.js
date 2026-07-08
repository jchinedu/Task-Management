const pool = require('../config/db');

async function addToDenylist(jti, expiresAt) {
  await pool.query(
    'INSERT INTO token_denylist (jti, expires_at) VALUES (?, ?)',
    [jti, expiresAt]
  );
}

async function isDenied(jti) {
  const [rows] = await pool.query(
    'SELECT 1 FROM token_denylist WHERE jti = ? AND expires_at > NOW()',
    [jti]
  );
  return rows.length > 0;
}

module.exports = { addToDenylist, isDenied };
