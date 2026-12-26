const STORAGE_KEY = "taskflow-tasks-v1";
const form = document.getElementById("task-form");
const input = document.getElementById("task-input");
const list = document.getElementById("task-list");
const template = document.getElementById("task-template");
const emptyState = document.getElementById("empty-state");
const errorMessage = document.getElementById("input-error");
const filterButtons = document.querySelectorAll(".filter");
let tasks = loadTasks();
let currentFilter = "all";

function loadTasks() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return Array.isArray(saved) ? saved : [];
  } catch { return []; }
}
function saveTasks() { localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks)); }

function addTask(value) {
  const text = value.trim();
  if (!text) {
    errorMessage.textContent = "Veuillez saisir une tâche avant de l'ajouter.";
    input.focus();
    return;
  }
  tasks.unshift({id: Date.now().toString() + Math.random().toString(16).slice(2), text, completed:false});
  saveTasks(); renderTasks(); input.value = ""; errorMessage.textContent = ""; input.focus();
}
function visibleTasks() {
  if (currentFilter === "active") return tasks.filter(t => !t.completed);
  if (currentFilter === "completed") return tasks.filter(t => t.completed);
  return tasks;
}
function renderTasks() {
  list.innerHTML = "";
  const shown = visibleTasks();
  shown.forEach(task => {
    const fragment = template.content.cloneNode(true);
    const item = fragment.querySelector(".task");
    const checkbox = fragment.querySelector(".complete-checkbox");
    item.classList.toggle("completed", task.completed);
    checkbox.checked = task.completed;
    checkbox.addEventListener("change", () => {
      task.completed = checkbox.checked; saveTasks(); renderTasks();
    });
    fragment.querySelector(".task-text").textContent = task.text;
    fragment.querySelector(".edit").addEventListener("click", () => {
      const updated = prompt("Modifier votre tâche :", task.text);
      if (updated === null) return;
      if (!updated.trim()) { alert("Une tâche ne peut pas être vide."); return; }
      task.text = updated.trim(); saveTasks(); renderTasks();
    });
    fragment.querySelector(".delete").addEventListener("click", () => {
      tasks = tasks.filter(t => t.id !== task.id); saveTasks(); renderTasks();
    });
    list.appendChild(fragment);
  });
  document.getElementById("remaining-count").textContent = tasks.filter(t => !t.completed).length;
  document.getElementById("completed-count").textContent = tasks.filter(t => t.completed).length;
  document.getElementById("total-count").textContent = tasks.length;
  emptyState.hidden = shown.length > 0;
  if (tasks.length && !shown.length) {
    emptyState.querySelector("h3").textContent = "Aucune tâche dans ce filtre";
    emptyState.querySelector("p").textContent = "Essayez un autre filtre.";
  } else {
    emptyState.querySelector("h3").textContent = "Aucune tâche pour le moment";
    emptyState.querySelector("p").textContent = "Ajoutez votre première tâche pour commencer.";
  }
}
form.addEventListener("submit", event => { event.preventDefault(); addTask(input.value); });
filterButtons.forEach(button => button.addEventListener("click", () => {
  currentFilter = button.dataset.filter;
  filterButtons.forEach(b => b.classList.toggle("active", b === button));
  renderTasks();
}));
document.getElementById("clear-completed").addEventListener("click", () => {
  tasks = tasks.filter(t => !t.completed); saveTasks(); renderTasks();
});
const now = new Date();
document.getElementById("today").textContent = now.toLocaleDateString("fr-FR", {weekday:"long",day:"numeric",month:"long"});
document.getElementById("year").textContent = now.getFullYear();
renderTasks();
