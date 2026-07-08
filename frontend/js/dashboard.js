function formatDate(dateStr) {
  if (!dateStr) return null;
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return dateStr;
  return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
}

function renderTasks(tasks) {
  const list = document.getElementById('taskList');
  const emptyState = document.getElementById('emptyState');
  list.innerHTML = '';

  emptyState.classList.toggle('hidden', tasks.length !== 0);

  const template = document.getElementById('taskItemTemplate');

  tasks.forEach((task) => {
    const node = template.content.cloneNode(true);
    const li = node.querySelector('.task-item');
    li.dataset.id = task.id;

    node.querySelector('.task-priority').classList.add(task.priority);
    const titleEl = node.querySelector('.task-title');
    titleEl.textContent = task.title;
    titleEl.classList.toggle('done', task.status === 'done');

    const descEl = node.querySelector('.task-description');
    if (task.description) {
      descEl.textContent = task.description;
    } else {
      descEl.remove();
    }

    const metaParts = [`Priority: ${task.priority}`];
    if (task.due_date) metaParts.push(`Due: ${formatDate(task.due_date)}`);
    node.querySelector('.task-meta').textContent = metaParts.join(' · ');

    const statusSelect = node.querySelector('.task-status-select');
    statusSelect.value = task.status;
    statusSelect.addEventListener('change', async () => {
      try {
        await api.updateTask(task.id, { status: statusSelect.value });
        loadTasks();
      } catch (err) {
        alertInline(err.message);
      }
    });

    node.querySelector('.edit-btn').addEventListener('click', () => openEditPrompt(task));
    node.querySelector('.delete-btn').addEventListener('click', async () => {
      if (!confirm(`Delete "${task.title}"?`)) return;
      try {
        await api.deleteTask(task.id);
        loadTasks();
      } catch (err) {
        alertInline(err.message);
      }
    });

    list.appendChild(node);
  });
}

function alertInline(message) {
  const el = document.getElementById('taskFormMessage');
  el.textContent = message;
  el.className = 'form-message error';
}

async function openEditPrompt(task) {
  const newTitle = prompt('Title', task.title);
  if (newTitle === null) return;
  const newDescription = prompt('Description', task.description || '');
  if (newDescription === null) return;
  const newPriority = prompt('Priority (low / medium / high)', task.priority);
  if (newPriority === null) return;

  try {
    await api.updateTask(task.id, {
      title: newTitle,
      description: newDescription,
      priority: newPriority,
    });
    loadTasks();
  } catch (err) {
    alertInline(err.message);
  }
}

async function loadTasks() {
  const status = document.getElementById('filterStatus').value;
  const priority = document.getElementById('filterPriority').value;
  try {
    const tasks = await api.listTasks({ status, priority });
    renderTasks(tasks);
  } catch (err) {
    alertInline(err.message);
  }
}

function initDashboard() {
  document.getElementById('taskForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const title = document.getElementById('taskTitle').value.trim();
    const description = document.getElementById('taskDescription').value.trim();
    const priority = document.getElementById('taskPriority').value;
    const due_date = document.getElementById('taskDueDate').value || undefined;

    try {
      await api.createTask({ title, description: description || undefined, priority, due_date });
      document.getElementById('taskForm').reset();
      document.getElementById('taskPriority').value = 'medium';
      document.getElementById('taskFormMessage').textContent = '';
      loadTasks();
    } catch (err) {
      alertInline(err.message);
    }
  });

  document.getElementById('filterStatus').addEventListener('change', loadTasks);
  document.getElementById('filterPriority').addEventListener('change', loadTasks);

  loadTasks();
}
