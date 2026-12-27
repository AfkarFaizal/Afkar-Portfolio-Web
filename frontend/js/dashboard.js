// @ts-check
import { DataService } from "./core/DataService.js";
import { ThemeManager } from "./core/ThemeManager.js";
import { escapeHtml } from "./core/sanitize.js";

ThemeManager.bind(document.querySelector(".theme-toggle"));

const api = new DataService();
const form = /** @type {HTMLFormElement} */ (document.querySelector("#task-form"));
const list = /** @type {HTMLElement} */ (document.querySelector("#task-list"));
const messagesList = /** @type {HTMLElement | null} */ (document.querySelector("#messages-list"));
const messagesCount = /** @type {HTMLElement | null} */ (document.querySelector("#messages-count"));
const statusMessage = /** @type {HTMLElement} */ (document.querySelector("#dashboard-status"));
const filter = /** @type {HTMLSelectElement} */ (document.querySelector("#task-filter"));

/**
 * @typedef {"TODO" | "IN_PROGRESS" | "DONE"} TaskStatus
 * @typedef {{ id: string, title: string, description?: string, status: TaskStatus, priority: string, dueDate?: string }} TaskItem
 * @typedef {{ id: string, name: string, email: string, message: string, createdAt?: string }} ContactMessage
 */

/** @type {TaskItem[]} */
let tasks = [];
/** @type {ContactMessage[]} */
let messages = [];

/**
 * @param {unknown} error
 * @returns {{ status?: number, message: string }}
 */
function normalizeError(error) {
  if (error instanceof Error) {
    const err = /** @type {Error & { status?: number }} */ (error);
    return { status: err.status, message: err.message || "Request failed." };
  }
  return { message: "Request failed." };
}

/**
 * @param {string} message
 * @param {boolean} [isError]
 */
function showMessage(message, isError = false) {
  statusMessage.textContent = message;
  statusMessage.classList.toggle("error", isError);
  statusMessage.classList.toggle("success", !isError && Boolean(message));
}

function resetTaskForm() {
  form.reset();
  const idInput = /** @type {HTMLInputElement | null} */ (form.elements.namedItem("id"));
  if (idInput) idInput.value = "";
  const heading = document.querySelector("#task-form-title");
  if (heading) heading.textContent = "Add a task";
}

async function load() {
  try {
    const currentUser = await api.get("/api/auth/me");
    if (currentUser.role !== "ADMIN") {
      window.location.replace("/admin.html");
      return;
    }
    const badge = document.querySelector("#user-badge");
    if (badge) badge.textContent = `${currentUser.name} · ${currentUser.role}`;

    const [loadedTasks, loadedMessages] = await Promise.all([
      api.get("/api/tasks"),
      api.get("/api/contact").catch(() => [])
    ]);
    tasks = Array.isArray(loadedTasks) ? loadedTasks : [];
    messages = Array.isArray(loadedMessages) ? loadedMessages : [];
    renderTasks();
    renderMessages();
  } catch (error) {
    const err = normalizeError(error);
    if (err.status === 401) {
      window.location.replace("/admin.html");
      return;
    }
    showMessage(err.message || "Unable to load dashboard.", true);
  }
}

function renderTasks() {
  const total = tasks.length;
  const done = tasks.filter(task => task.status === "DONE").length;
  const active = tasks.filter(task => task.status === "IN_PROGRESS").length;
  const progress = total ? Math.round((done / total) * 100) : 0;

  /**
   * @param {string} sel
   * @param {string | number} val
   */
  const setText = (sel, val) => {
    const el = document.querySelector(sel);
    if (el) el.textContent = String(val);
  };
  setText("#total-count", total);
  setText("#active-count", active);
  setText("#done-count", done);
  setText("#progress-value", `${progress}%`);

  const progressBar = /** @type {HTMLElement | null} */ (document.querySelector("#progress-bar"));
  if (progressBar) progressBar.style.width = `${progress}%`;

  const visible =
    filter.value === "ALL" ? tasks : tasks.filter(task => task.status === filter.value);

  /** @type {Record<TaskStatus, string>} */
  const statusLabels = { TODO: "TO DO", IN_PROGRESS: "IN PROGRESS", DONE: "DONE" };

  list.innerHTML = visible.length
    ? visible
        .map(
          task => `
      <article class="task-card">
        <div>
          <div class="task-title-row">
            <h3>${escapeHtml(task.title)}</h3>
            <span class="status-pill ${escapeHtml(task.status)}">${
              statusLabels[task.status] || "TO DO"
            }</span>
          </div>
          ${task.description ? `<p>${escapeHtml(task.description)}</p>` : ""}
          <div class="task-meta">
            <span class="priority-pill ${escapeHtml(task.priority)}">${escapeHtml(
              task.priority
            )} PRIORITY</span>
            ${task.dueDate ? `<span>Due ${escapeHtml(task.dueDate)}</span>` : ""}
          </div>
        </div>
        <div class="task-actions">
          <button type="button" data-edit="${escapeHtml(task.id)}">Edit</button>
          <button type="button" data-delete="${escapeHtml(task.id)}">Delete</button>
        </div>
      </article>`
        )
        .join("")
    : '<p class="empty-state">No tasks here yet. Add one to get started.</p>';

  list.querySelectorAll("[data-edit]").forEach(button => {
    button.addEventListener("click", () => editTask(button.getAttribute("data-edit") || ""));
  });
  list.querySelectorAll("[data-delete]").forEach(button => {
    button.addEventListener("click", () => deleteTask(button.getAttribute("data-delete") || ""));
  });
}

function renderMessages() {
  if (!messagesList) return;
  if (messagesCount) messagesCount.textContent = `${messages.length}`;

  if (!messages.length) {
    messagesList.innerHTML = '<p class="empty-state">No contact messages yet.</p>';
    return;
  }

  messagesList.innerHTML = messages
    .map(msg => {
      const date = msg.createdAt ? new Date(msg.createdAt).toLocaleString() : "";
      return `
      <article class="task-card message-card">
        <div>
          <div class="task-title-row">
            <h3>${escapeHtml(msg.name)}</h3>
            <span class="message-email">${escapeHtml(msg.email)}</span>
          </div>
          <p>${escapeHtml(msg.message)}</p>
          ${date ? `<div class="task-meta"><span>Received ${escapeHtml(date)}</span></div>` : ""}
        </div>
        <div class="task-actions">
          <button type="button" data-delete-message="${escapeHtml(msg.id)}">Delete</button>
        </div>
      </article>`;
    })
    .join("");

  messagesList.querySelectorAll("[data-delete-message]").forEach(btn => {
    btn.addEventListener("click", async () => {
      const id = btn.getAttribute("data-delete-message") || "";
      if (!window.confirm("Delete this message?")) return;
      try {
        await api.delete(`/api/contact/${encodeURIComponent(id)}`);
        messages = messages.filter(m => m.id !== id);
        renderMessages();
        showMessage("Message deleted.");
      } catch (error) {
        showMessage(normalizeError(error).message, true);
      }
    });
  });
}

/** @param {string} id */
function editTask(id) {
  const task = tasks.find(item => item.id === id);
  if (!task) return;
  const fields = form.elements;
  const idInput = /** @type {HTMLInputElement | null} */ (fields.namedItem("id"));
  const titleInput = /** @type {HTMLInputElement | null} */ (fields.namedItem("title"));
  const descriptionInput = /** @type {HTMLTextAreaElement | null} */ (
    fields.namedItem("description")
  );
  const statusInput = /** @type {HTMLSelectElement | null} */ (fields.namedItem("status"));
  const priorityInput = /** @type {HTMLSelectElement | null} */ (fields.namedItem("priority"));
  const dueDateInput = /** @type {HTMLInputElement | null} */ (fields.namedItem("dueDate"));

  if (idInput) idInput.value = task.id;
  if (titleInput) titleInput.value = task.title;
  if (descriptionInput) descriptionInput.value = task.description || "";
  if (statusInput) statusInput.value = task.status;
  if (priorityInput) priorityInput.value = task.priority;
  if (dueDateInput) dueDateInput.value = task.dueDate || "";

  const titleEl = document.querySelector("#task-form-title");
  if (titleEl) titleEl.textContent = "Update task";
  const prefersReduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
  form.scrollIntoView({ behavior: prefersReduced ? "auto" : "smooth", block: "center" });
}

/** @param {string} id */
async function deleteTask(id) {
  if (!window.confirm("Delete this task from the board?")) return;
  try {
    await api.delete(`/api/tasks/${encodeURIComponent(id)}`);
    tasks = tasks.filter(task => task.id !== id);
    renderTasks();
    showMessage("Task deleted.");
  } catch (error) {
    showMessage(normalizeError(error).message, true);
  }
}

form.addEventListener("submit", async event => {
  event.preventDefault();
  const submitBtn = /** @type {HTMLButtonElement | null} */ (
    form.querySelector('button[type="submit"]')
  );
  const data = new FormData(form);
  const id = String(data.get("id") || "");
  const payload = {
    title: String(data.get("title") || "").trim(),
    description: String(data.get("description") || "").trim(),
    status: String(data.get("status") || "TODO"),
    priority: String(data.get("priority") || "MEDIUM"),
    dueDate: String(data.get("dueDate") || "")
  };
  if (!payload.title) {
    showMessage("Task title is required.", true);
    return;
  }

  if (submitBtn) submitBtn.disabled = true;
  try {
    if (id) {
      const updated = await api.put(`/api/tasks/${encodeURIComponent(id)}`, payload);
      tasks = tasks.map(t => (t.id === id ? updated : t));
      showMessage("Task updated.");
    } else {
      const created = await api.post("/api/tasks", payload);
      tasks = [created, ...tasks];
      showMessage("Task added.");
    }
    resetTaskForm();
    renderTasks();
  } catch (error) {
    showMessage(normalizeError(error).message, true);
  } finally {
    if (submitBtn) submitBtn.disabled = false;
  }
});

document.querySelector("#clear-task")?.addEventListener("click", resetTaskForm);
filter.addEventListener("change", renderTasks);

document.querySelector("#logout-button")?.addEventListener("click", async event => {
  const button = /** @type {HTMLButtonElement} */ (event.currentTarget);
  button.disabled = true;
  try {
    await api.post("/api/auth/logout", {});
    window.location.replace("/admin.html");
  } catch (error) {
    showMessage(normalizeError(error).message, true);
    button.disabled = false;
  }
});

load();
