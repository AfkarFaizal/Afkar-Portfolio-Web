// @ts-check
import { BaseComponent } from "../core/BaseComponent.js";
import { escapeHtml, safeUrl } from "../core/sanitize.js";

/**
 * Filterable Projects showcase with lazy-loaded preview images (explicit width/height),
 * problem/solution summaries, live/repo links, and an accessible architecture detail modal.
 */
export class Projects extends BaseComponent {
  /**
   * @param {Element | null} root
   * @param {{ data: any }} props
   */
  constructor(root, props) {
    super(root, props);
    this.activeFilter = "All";
    /** @type {HTMLElement | null} */
    this.lastFocused = null;
    /** @type {Element | null} */
    this.listEl = null;
    /** @type {Element | null} */
    this.countEl = null;
    /** @type {HTMLDialogElement | null} */
    this.modal = null;
    /** @type {Element | null} */
    this.modalBody = null;
  }

  onMounted() {
    const projectsData = /** @type {any} */ (this.props.data);
    if (!projectsData || !this.root) return;

    /** @type {string[]} */
    const categories = [
      "All",
      ...new Set(projectsData.items.map((/** @type {any} */ item) => String(item.category)))
    ];
    /** @type {string[]} */
    const techSet = [
      ...new Set(projectsData.items.flatMap((/** @type {any} */ item) => item.tags))
    ].slice(0, 6);
    /** @type {string[]} */
    const filters = [
      ...categories,
      ...techSet.filter(t => !categories.includes(t))
    ];

    this.root.innerHTML = `
      <div class="section-label reveal">${escapeHtml(projectsData.sectionLabel)}</div>
      <div class="projects-heading">
        <div class="reveal">
          <h2 id="projects-heading">${escapeHtml(projectsData.headlineStart)} <span>${escapeHtml(projectsData.headlineAccent)}</span></h2>
        </div>
        <p class="reveal delay-1">${escapeHtml(projectsData.subtitle)}</p>
      </div>
      <div class="project-filters reveal" role="group" aria-label="Filter projects by category or technology">
        ${filters
          .map(
            filter => `
          <button
            type="button"
            class="filter-chip ${filter === this.activeFilter ? "active" : ""}"
            data-filter="${escapeHtml(filter)}"
            aria-pressed="${filter === this.activeFilter}"
          >${escapeHtml(filter)}</button>`
          )
          .join("")}
      </div>
      <p class="sr-only" id="projects-count" aria-live="polite"></p>
      <div class="project-list"></div>
      <dialog class="project-modal" aria-labelledby="modal-title" aria-modal="true">
        <div class="modal-inner">
          <button type="button" class="modal-close" aria-label="Close project details">✕</button>
          <div class="modal-body"></div>
        </div>
      </dialog>
    `;

    this.listEl = this.root.querySelector(".project-list");
    this.countEl = this.root.querySelector("#projects-count");
    this.modal = /** @type {HTMLDialogElement | null} */ (this.root.querySelector(".project-modal"));
    this.modalBody = this.root.querySelector(".modal-body");

    this.root.querySelectorAll("[data-filter]").forEach(btn => {
      btn.addEventListener("click", () => {
        this.activeFilter = btn.getAttribute("data-filter") || "All";
        this.root?.querySelectorAll("[data-filter]").forEach(el => {
          const active = el.getAttribute("data-filter") === this.activeFilter;
          el.classList.toggle("active", active);
          el.setAttribute("aria-pressed", String(active));
        });
        this.renderList();
      });
    });

    this.modal?.querySelector(".modal-close")?.addEventListener("click", () => this.closeModal());
    this.modal?.addEventListener("click", event => {
      if (event.target === this.modal) this.closeModal();
    });
    this.modal?.addEventListener("close", () => {
      this.lastFocused?.focus();
    });

    this.renderList();
  }

  getFilteredItems() {
    const items = /** @type {any[]} */ (/** @type {any} */ (this.props.data)?.items || []);
    if (this.activeFilter === "All") return items;
    return items.filter(
      (/** @type {any} */ item) =>
        item.category === this.activeFilter ||
        item.tags.some((/** @type {string} */ tag) => tag.toLowerCase() === this.activeFilter.toLowerCase())
    );
  }

  renderList() {
    if (!this.listEl) return;
    const filtered = this.getFilteredItems();

    if (this.countEl) {
      this.countEl.textContent = `Showing ${filtered.length} project${filtered.length === 1 ? "" : "s"}.`;
    }

    if (!filtered.length) {
      this.listEl.innerHTML = `<p class="empty-projects">No projects match "${escapeHtml(this.activeFilter)}" yet.</p>`;
      return;
    }

    this.listEl.innerHTML = filtered
      .map((project, index) => {
        const isFeatured = this.activeFilter === "All" && index === 0;
        const liveHref = safeUrl(project.liveUrl);
        const repoHref = safeUrl(project.repoUrl);
        const isExternalLive = /^https?:/i.test(liveHref);
        const isExternalRepo = /^https?:/i.test(repoHref);
        return `
        <article class="project ${isFeatured ? "featured-project" : ""}">
          <div class="project-visual">
            <span class="project-index" aria-hidden="true">${String(index + 1).padStart(2, "0")}</span>
            <img
              src="${escapeHtml(safeUrl(project.image))}"
              alt="${escapeHtml(project.imageAlt)}"
              width="${Number(project.width) || 800}"
              height="${Number(project.height) || 500}"
              loading="lazy"
              decoding="async"
            >
          </div>
          <div class="project-info">
            <span class="project-type">${escapeHtml(project.type)}</span>
            <h3>${escapeHtml(project.title)}</h3>
            <p>${escapeHtml(project.summary)}</p>
            <div class="problem-solution">
              <p><strong>Problem:</strong> ${escapeHtml(project.problem)}</p>
              <p><strong>Solution:</strong> ${escapeHtml(project.solution)}</p>
            </div>
            <ul class="tags" aria-label="${escapeHtml(project.title)} tech stack">
              ${project.tags.map((/** @type {string} */ tag) => `<li>${escapeHtml(tag)}</li>`).join("")}
            </ul>
            <div class="project-actions">
              <button
                type="button"
                class="project-btn primary-link"
                data-open-project="${escapeHtml(project.id)}"
              >
                Architecture <span aria-hidden="true">↗</span>
              </button>
              <a
                href="${escapeHtml(liveHref)}"
                class="project-link"
                ${isExternalLive ? 'target="_blank" rel="noopener noreferrer"' : ""}
              >Live Demo <span aria-hidden="true">↗</span></a>
              <a
                href="${escapeHtml(repoHref)}"
                class="project-link"
                ${isExternalRepo ? 'target="_blank" rel="noopener noreferrer"' : ""}
              >GitHub <span aria-hidden="true">↗</span></a>
            </div>
          </div>
        </article>`;
      })
      .join("");

    this.listEl.querySelectorAll("[data-open-project]").forEach(btn => {
      btn.addEventListener("click", () => {
        const id = btn.getAttribute("data-open-project");
        const project = (/** @type {any} */ (this.props.data)?.items || []).find(
          (/** @type {any} */ item) => item.id === id
        );
        if (project) this.openModal(project, /** @type {HTMLElement} */ (btn));
      });
    });
  }

  /**
   * @param {any} project
   * @param {HTMLElement} trigger
   */
  openModal(project, trigger) {
    if (!this.modal || !this.modalBody) return;
    this.lastFocused = trigger;

    const liveHref = safeUrl(project.liveUrl);
    const repoHref = safeUrl(project.repoUrl);
    const isExternalLive = /^https?:/i.test(liveHref);
    const isExternalRepo = /^https?:/i.test(repoHref);

    this.modalBody.innerHTML = `
      <span class="project-type">${escapeHtml(project.type)}</span>
      <h3 id="modal-title">${escapeHtml(project.title)}</h3>
      <div class="modal-media">
        <img
          src="${escapeHtml(safeUrl(project.image))}"
          alt="${escapeHtml(project.imageAlt)}"
          width="${Number(project.width) || 800}"
          height="${Number(project.height) || 500}"
          decoding="async"
        >
      </div>
      <div class="modal-section">
        <h4>Problem</h4>
        <p>${escapeHtml(project.problem)}</p>
      </div>
      <div class="modal-section">
        <h4>Solution</h4>
        <p>${escapeHtml(project.solution)}</p>
      </div>
      <div class="modal-section">
        <h4>Architecture Highlights</h4>
        <ul class="arch-list">
          ${project.architecture.map((/** @type {string} */ point) => `<li>${escapeHtml(point)}</li>`).join("")}
        </ul>
      </div>
      <ul class="tags">
        ${project.tags.map((/** @type {string} */ tag) => `<li>${escapeHtml(tag)}</li>`).join("")}
      </ul>
      <div class="modal-actions">
        <a
          class="btn primary"
          href="${escapeHtml(liveHref)}"
          ${isExternalLive ? 'target="_blank" rel="noopener noreferrer"' : ""}
        >Live Demo <span aria-hidden="true">↗</span></a>
        <a
          class="btn ghost"
          href="${escapeHtml(repoHref)}"
          ${isExternalRepo ? 'target="_blank" rel="noopener noreferrer"' : ""}
        >View on GitHub <span aria-hidden="true">↗</span></a>
      </div>
    `;

    if (typeof this.modal.showModal === "function") {
      this.modal.showModal();
    } else {
      this.modal.setAttribute("open", "");
    }
  }

  closeModal() {
    if (!this.modal) return;
    if (typeof this.modal.close === "function" && this.modal.open) {
      this.modal.close();
    } else {
      this.modal.removeAttribute("open");
      this.lastFocused?.focus();
    }
  }
}
