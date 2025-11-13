// src/view.js
import { escapeHTML } from './utils.js';

/**
 * Render the tasks into the provided <ul> element.
 * @param {HTMLUListElement} listEl
 * @param {Array} tasks
 * @param {'all'|'active'|'completed'} filter
 */
export function renderTasks(listEl, tasks, filter, searchTerm = '') {
  const lower = String(searchTerm || '').toLowerCase();
  const data = tasks.filter(t => {
    if (filter === 'active') return !t.done;
    if (filter === 'completed') return t.done;
    if (lower && !String(t.title).toLowerCase().includes(lower)) return false;
    return true;
  });

  listEl.innerHTML = data.map(t => {
    const isOverdue = t.isOverdue && t.isOverdue();
    const hasDueDate = t.due ? 'has-due-date' : '';
    const overduClass = isOverdue ? 'overdue' : '';
    const dueText = t.due ? ` (Due: ${t.due})` : '';
    
    return `
    <li class="task ${t.done ? 'done' : ''} ${hasDueDate} ${overduClass}" data-id="${escapeHTML(t.id)}">
      <div class="left">
        <input type="checkbox" ${t.done ? 'checked' : ''} aria-label="Mark ${escapeHTML(t.title)} as ${t.done ? 'incomplete' : 'complete'}">
        <span class="title">${escapeHTML(t.title)}<span class="due-date">${escapeHTML(dueText)}</span></span>
      </div>
      <button class="delete" title="Delete task" aria-label="Delete task">✕</button>
    </li>
  `;
  }).join('');

  // return the number of items currently rendered (for match counts)
  return data.length;
}

/**
 * Update counts text content.
 * @param {HTMLElement} countsEl
 * @param {Array} tasks
 */
export function updateCounts(countsEl, tasks, visibleCount) {
  const total = tasks.length;
  const active = tasks.filter(t => !t.done).length;
  const completed = tasks.filter(t => t.done).length;
  if (typeof visibleCount === 'number') {
    countsEl.textContent = `${visibleCount} matching — ${total} total, ${active} active, ${completed} completed`;
  } else {
    countsEl.textContent = `${total} total, ${active} active, ${completed} completed`;
  }
}

/**
 * Highlight the active filter button.
 * @param {HTMLElement} groupEl
 * @param {'all'|'active'|'completed'} filter
 */
export function applyFilterStyles(groupEl, filter) {
  const buttons = Array.from(groupEl.querySelectorAll('button[data-filter]'));
  buttons.forEach(btn => {
    const isActive = btn.dataset.filter === filter;
    btn.classList.toggle('active', isActive);
    btn.setAttribute('aria-selected', String(isActive));
  });
}
