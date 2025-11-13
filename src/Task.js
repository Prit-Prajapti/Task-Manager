// src/Task.js
export class Task {
  constructor(id, title, done = false) {
    this.id = String(id);
    this.title = String(title).trim();
    this.done = Boolean(done);
  }

  toggle() {
    this.done = !this.done;
  }

  toJSON() {
    // Control how JSON.stringify serializes Task
    return { id: this.id, title: this.title, done: this.done };
  }

  static from(obj) {
    if (!obj) return null;
    // Check if it's a TimedTask (has 'due' field)
    if (obj.due) {
      return TimedTask.from(obj);
    }
    return new Task(obj.id, obj.title, obj.done);
  }
}

/**
 * TimedTask extends Task with a due date and overdue detection.
 */
export class TimedTask extends Task {
  constructor(id, title, done = false, due = null) {
    super(id, title, done);
    // due is an ISO date string (e.g., "2025-11-15")
    this.due = due ? String(due) : null;
  }

  /**
   * Check if the task is overdue (today or earlier, and not completed).
   * @returns {boolean}
   */
  isOverdue() {
    if (this.done || !this.due) return false;
    const dueDate = new Date(this.due);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return dueDate < today;
  }

  toJSON() {
    return { id: this.id, title: this.title, done: this.done, due: this.due };
  }

  static from(obj) {
    if (!obj) return null;
    return new TimedTask(obj.id, obj.title, obj.done, obj.due);
  }
}

