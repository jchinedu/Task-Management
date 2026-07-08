const {
  createTask, findAllByUser, findById, updateTask, deleteTask,
} = require('../models/taskModel');

async function listTasks(req, res) {
  const { status, priority } = req.query;
  const tasks = await findAllByUser(req.user.id, { status, priority });
  res.status(200).json(tasks);
}

async function getTask(req, res) {
  const task = await findById(req.params.id);
  if (!task) return res.status(404).json({ error: 'Task not found' });
  if (task.user_id !== req.user.id) return res.status(403).json({ error: 'Forbidden' });
  res.status(200).json(task);
}

async function createTaskHandler(req, res) {
  const task = await createTask(req.user.id, req.body);
  res.status(201).json(task);
}

async function updateTaskHandler(req, res) {
  const existing = await findById(req.params.id);
  if (!existing) return res.status(404).json({ error: 'Task not found' });
  if (existing.user_id !== req.user.id) return res.status(403).json({ error: 'Forbidden' });

  const updated = await updateTask(req.params.id, req.body);
  res.status(200).json(updated);
}

async function deleteTaskHandler(req, res) {
  const existing = await findById(req.params.id);
  if (!existing) return res.status(404).json({ error: 'Task not found' });
  if (existing.user_id !== req.user.id) return res.status(403).json({ error: 'Forbidden' });

  await deleteTask(req.params.id);
  res.status(200).json({ message: 'Task deleted' });
}

module.exports = {
  listTasks, getTask, createTaskHandler, updateTaskHandler, deleteTaskHandler,
};
