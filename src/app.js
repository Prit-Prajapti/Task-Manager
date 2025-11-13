// src/app.js
import { Task, TimedTask } from './Task.js';
import { loadTasks, saveTasks } from './store.js';
import { renderTasks, updateCounts, applyFilterStyles } from './view.js';
import { uid } from './utils.js';

let tasks = loadTasks();
let filter = 'all';
let searchTerm = '';

const els = {
  form: document.getElementById('taskForm'),
  input: document.getElementById('taskInput'),
  dueInput: document.getElementById('dueInput'),
  list: document.getElementById('taskList'),
  counts: document.getElementById('counts'),
  filterGroup: document.getElementById('filterGroup'),
  searchInput: document.getElementById('searchInput'),
  clearCompleted: document.getElementById('clearCompleted')
};

function render() {
  const visible = renderTasks(els.list, tasks, filter, searchTerm);
  updateCounts(els.counts, tasks, visible);
  applyFilterStyles(els.filterGroup, filter);
  els.clearCompleted.disabled = !tasks.some(t => t.done);
}

function addTask(title, due = null) {
  const t = due ? new TimedTask(uid(), title, false, due) : new Task(uid(), title, false);
  tasks.push(t);
  saveTasks(tasks);
  render();
}

function toggleTaskById(id) {
  const t = tasks.find(x => x.id === id);
  if (t) {
    t.toggle();
    saveTasks(tasks);
    render();
  }
}

function deleteTaskById(id) {
  tasks = tasks.filter(x => x.id !== id);
  saveTasks(tasks);
  render();
}

function clearCompleted() {
  tasks = tasks.filter(x => !x.done);
  saveTasks(tasks);
  render();
}

// Initial render on DOM ready
document.addEventListener('DOMContentLoaded', () => {
  render();
  els.input.focus();
});

// Add task
els.form.addEventListener('submit', (e) => {
  e.preventDefault();
  const title = els.input.value.trim();
  const due = els.dueInput.value || null;
  if (!title) return;
  addTask(title, due);
  els.form.reset();
  els.input.focus();
});

// Live search
if (els.searchInput) {
  els.searchInput.addEventListener('input', (e) => {
    searchTerm = e.target.value || '';
    render();
  });
}

// Delegated events on list
els.list.addEventListener('change', (e) => {
  const li = e.target.closest('li.task');
  if (!li) return;
  if (e.target.matches('input[type="checkbox"]')) {
    toggleTaskById(li.dataset.id);
  }
});

els.list.addEventListener('click', (e) => {
  const li = e.target.closest('li.task');
  if (!li) return;
  if (e.target.matches('button.delete')) {
    deleteTaskById(li.dataset.id);
  }
});

// Filters
els.filterGroup.addEventListener('click', (e) => {
  const btn = e.target.closest('button[data-filter]');
  if (!btn) return;
  // Clear highlight from all buttons when switching tabs
  els.filterGroup.querySelectorAll('button[data-filter]').forEach(b => {
    b.classList.remove('highlight');
  });
  filter = btn.dataset.filter;
  render();
});

// Double-click toggles a persistent highlight on a filter button
els.filterGroup.addEventListener('dblclick', (e) => {
  const btn = e.target.closest('button[data-filter]');
  if (!btn) return;
  btn.classList.toggle('highlight');
});

// Clear completed
els.clearCompleted.addEventListener('click', clearCompleted);
