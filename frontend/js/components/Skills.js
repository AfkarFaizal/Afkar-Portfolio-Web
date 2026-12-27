// @ts-check
import { BaseComponent } from "../core/BaseComponent.js";
import { escapeHtml } from "../core/sanitize.js";

/**
 * Skills section cleanly grouped (Languages, Frameworks, Databases, Tools, etc.).
 * Non-interactive tags intentionally remain out of the keyboard tab order.
 */
export class Skills extends BaseComponent {
  onMounted() {
    const skills = /** @type {any} */ (this.props.data);
    if (!skills || !this.root) return;

    this.root.innerHTML = `
      <div class="section-label reveal">${escapeHtml(skills.sectionLabel)}</div>
      <div class="toolbox-header reveal">
        <h2 id="skills-heading">${escapeHtml(skills.headlineStart)} <span>${escapeHtml(skills.headlineAccent)}</span></h2>
        <p>${escapeHtml(skills.subtitle)}</p>
      </div>
      <div class="toolbox-grid">
        ${skills.groups
          .map(
            (/** @type {{ number: string, title: string, items: string[] }} */ group, /** @type {number} */ index) => `
          <article class="toolbox-card reveal ${index % 3 === 1 ? "delay-1" : index % 3 === 2 ? "delay-2" : ""}">
            <span class="category-number" aria-hidden="true">${escapeHtml(group.number)}</span>
            <h3>${escapeHtml(group.title)}</h3>
            <ul class="skill-list" aria-label="${escapeHtml(group.title)} technologies">
              ${group.items.map((/** @type {string} */ item) => `<li class="skill-tag">${escapeHtml(item)}</li>`).join("")}
            </ul>
          </article>`
          )
          .join("")}
      </div>
    `;
  }
}
