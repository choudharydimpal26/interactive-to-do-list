const STORAGE_KEY = "dimpal_todo_tasks_v1";

const form = document.querySelector("#todo-form");
const input = document.querySelector("#todo-input");
const list = document.querySelector("#todo-list");
const remainingCount = document.querySelector("#remaining-count");
const filterButtons = document.querySelectorAll(".filter-btn");
const clearCompletedBtn = document.querySelector("#clear-completed");

let tasks = loadTasks();
let activeFilter = "all";

function loadTasks() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveTasks() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  } catch {
    // Ignore storage quota errors in restricted browsing modes
  }
}

function getFilteredTasks() {
  if (activeFilter === "active") {
    return tasks.filter((task) => !task.completed);
  }
  if (activeFilter === "completed") {
    return tasks.filter((task) => task.completed);
  }
  return tasks;
}

function render() {
  list.textContent = "";

  const visibleTasks = getFilteredTasks();
  for (const task of visibleTasks) {
    const item = document.createElement("li");
    item.className = task.completed ? "todo-item is-completed" : "todo-item";
    item.dataset.id = task.id;

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.checked = Boolean(task.completed);
    checkbox.className = "todo-toggle";
    checkbox.setAttribute("aria-label", `Mark "${task.text}" as completed`);

    const span = document.createElement("span");
    span.className = "todo-text";
    span.textContent = task.text;

    const deleteBtn = document.createElement("button");
    deleteBtn.type = "button";
    deleteBtn.className = "delete-btn";
    deleteBtn.textContent = "Delete";
    deleteBtn.setAttribute("aria-label", `Delete "${task.text}"`);

    item.append(checkbox, span, deleteBtn);
    list.append(item);
  }

  const remaining = tasks.filter((task) => !task.completed).length;
  remainingCount.textContent = `${remaining} ${remaining === 1 ? "task" : "tasks"} left`;
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const text = input.value.trim();
  if (!text) return;

  tasks.push({
    id: crypto.randomUUID ? crypto.randomUUID() : String(Date.now() + Math.random()),
    text,
    completed: false,
  });

  saveTasks();
  render();
  input.value = "";
  input.focus();
});

list.addEventListener("change", (event) => {
  if (!event.target.classList.contains("todo-toggle")) return;
  const item = event.target.closest(".todo-item");
  if (!item) return;

  const id = item.dataset.id;
  tasks = tasks.map((task) =>
    task.id === id ? { ...task, completed: event.target.checked } : task
  );

  saveTasks();
  render();
});

list.addEventListener("click", (event) => {
  if (!event.target.classList.contains("delete-btn")) return;
  const item = event.target.closest(".todo-item");
  if (!item) return;

  const id = item.dataset.id;
  tasks = tasks.filter((task) => task.id !== id);

  saveTasks();
  render();
});

for (const btn of filterButtons) {
  btn.addEventListener("click", () => {
    activeFilter = btn.dataset.filter;
    for (const other of filterButtons) {
      other.classList.toggle("is-active", other === btn);
    }
    render();
  });
}

clearCompletedBtn.addEventListener("click", () => {
  tasks = tasks.filter((task) => !task.completed);
  saveTasks();
  render();
});

render();