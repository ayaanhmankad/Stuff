const taskForm = document.getElementById('task-form');
const titleInput = document.getElementById('title');
const descriptionInput = document.getElementById('description');
const dueDateInput = document.getElementById('due-date');
const priorityInput = document.getElementById('priority');
const taskList = document.getElementById('task-list');
const filterSelect = document.getElementById('filter');
const sortSelect = document.getElementById('sort');
const clearForm = document.getElementById('clear-form');

const STORAGE_KEY = 'task-tracker-tasks';
let tasks = [];

function getToday() {
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  return now;
}

function loadTasks() {
  const stored = localStorage.getItem(STORAGE_KEY);
  tasks = stored ? JSON.parse(stored) : [];
}

function saveTasks() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

function formatDate(value) {
  return new Date(value).toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

function getBadgeClass(priority) {
  if (priority === 'High') return 'badge-high';
  if (priority === 'Medium') return 'badge-medium';
  return 'badge-low';
}

function isOverdue(task) {
  const due = new Date(task.dueDate);
  due.setHours(0, 0, 0, 0);
  return !task.completed && due < getToday();
}

function renderTasks() {
  const filterValue = filterSelect.value;
  const sortValue = sortSelect.value;

  let visibleTasks = tasks.slice();

  if (filterValue === 'today') {
    const today = getToday().getTime();
    visibleTasks = visibleTasks.filter((task) => {
      const due = new Date(task.dueDate);
      due.setHours(0, 0, 0, 0);
      return due.getTime() === today;
    });
  } else if (filterValue === 'overdue') {
    visibleTasks = visibleTasks.filter(isOverdue);
  } else if (filterValue === 'completed') {
    visibleTasks = visibleTasks.filter((task) => task.completed);
  }

  visibleTasks.sort((a, b) => {
    if (sortValue === 'dueDateDesc') {
      return new Date(b.dueDate) - new Date(a.dueDate);
    }
    if (sortValue === 'priority') {
      const order = { High: 1, Medium: 2, Low: 3 };
      return order[a.priority] - order[b.priority];
    }
    return new Date(a.dueDate) - new Date(b.dueDate);
  });

  taskList.innerHTML = '';

  if (visibleTasks.length === 0) {
    taskList.innerHTML = '<p class="empty-state">No tasks match your current view.</p>';
    return;
  }

  visibleTasks.forEach((task) => {
    const card = document.createElement('article');
    card.className = `task-card ${task.completed ? 'completed' : ''}`;
    card.innerHTML = `
      <header>
        <div>
          <h3>${task.title}</h3>
          <p class="task-meta">${task.description || 'No description provided.'}</p>
        </div>
        <span class="badge ${getBadgeClass(task.priority)}">${task.priority}</span>
      </header>
      <div class="task-meta">
        <span>Due: ${formatDate(task.dueDate)}</span>
        <span>Status: ${task.completed ? 'Completed' : isOverdue(task) ? 'Overdue' : 'Pending'}</span>
      </div>
      <div class="task-actions">
        <button class="complete-btn">${task.completed ? 'Mark Incomplete' : 'Mark Complete'}</button>
        <button class="delete-btn">Delete</button>
      </div>
    `;

    const [completeButton, deleteButton] = card.querySelectorAll('button');

    completeButton.addEventListener('click', () => {
      task.completed = !task.completed;
      saveTasks();
      renderTasks();
    });

    deleteButton.addEventListener('click', () => {
      tasks = tasks.filter((item) => item.id !== task.id);
      saveTasks();
      renderTasks();
    });

    taskList.appendChild(card);
  });
}

function resetForm() {
  taskForm.reset();
  priorityInput.value = 'Medium';
}

taskForm.addEventListener('submit', (event) => {
  event.preventDefault();

  const title = titleInput.value.trim();
  const description = descriptionInput.value.trim();
  const dueDate = dueDateInput.value;
  const priority = priorityInput.value;

  if (!title || !dueDate) return;

  const newTask = {
    id: Date.now().toString(),
    title,
    description,
    dueDate,
    priority,
    completed: false,
    createdAt: new Date().toISOString(),
  };

  tasks.push(newTask);
  saveTasks();
  renderTasks();
  resetForm();
});

clearForm.addEventListener('click', resetForm);
filterSelect.addEventListener('change', renderTasks);
sortSelect.addEventListener('change', renderTasks);

loadTasks();
renderTasks();
