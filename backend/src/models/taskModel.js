const pool = require('../config/db');

const WRITABLE_FIELDS = ['title', 'description', 'due_date', 'priority', 'status'];

async function createTask(userId, data) {
  const { title, description = null, due_date = null, priority = 'medium', status = 'todo' } = data;
  const [result] = await pool.query(
    `INSERT INTO tasks (user_id, title, description, due_date, priority, status)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [userId, title, description, due_date, priority, status]
  );
  return findById(result.insertId);
}

async function findAllByUser(userId, filters = {}) {
  let sql = 'SELECT * FROM tasks WHERE user_id = ?';
  const params = [userId];

  if (filters.status) {
    sql += ' AND status = ?';
    params.push(filters.status);
  }
  if (filters.priority) {
    sql += ' AND priority = ?';
    params.push(filters.priority);
  }
  sql += ' ORDER BY created_at DESC';

  const [rows] = await pool.query(sql, params);
  return rows;
}

async function findById(id) {
  const [rows] = await pool.query('SELECT * FROM tasks WHERE id = ?', [id]);
  return rows[0] || null;
}

async function updateTask(id, data) {
  const fields = Object.keys(data).filter((key) => WRITABLE_FIELDS.includes(key));
  if (fields.length === 0) return findById(id);

  const setClause = fields.map((f) => `${f} = ?`).join(', ');
  const values = fields.map((f) => data[f]);
  values.push(id);

  await pool.query(`UPDATE tasks SET ${setClause} WHERE id = ?`, values);
  return findById(id);
}

async function deleteTask(id) {
  await pool.query('DELETE FROM tasks WHERE id = ?', [id]);
}

module.exports = { createTask, findAllByUser, findById, updateTask, deleteTask };
