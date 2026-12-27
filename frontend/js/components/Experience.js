// @ts-check
import { BaseComponent } from "../core/BaseComponent.js";
import { escapeHtml } from "../core/sanitize.js";

/**
 * Chronological timeline for education, internships, and project experience.
 */
export class Experience extends BaseComponent {
  onMounted() {
    const experience = /** @type {any} */ (this.props.data);
    if (!experience || !this.root) return;

    this.root.innerHTML = `
      <div class="section-label reveal">${escapeHtml(experience.sectionLabel)}</div>
      <div class="journey-grid">
        <div class="reveal">
          <p class="mini-title">${escapeHtml(experience.miniTitle)}</p>
          <h2 id="experience-heading">${escapeHtml(experience.headlineStart)} <span>${escapeHtml(experience.headlineAccent)}</span></h2>
          <p class="journey-subtitle">${escapeHtml(experience.subtitle)}</p>
        </div>
        <ol class="timeline" aria-label="Experience and education timeline">
          ${experience.items
            .map(
              (/** @type {{ period: string, kind: string, title: string, organization: string, summary: string }} */ item, /** @type {number} */ index) => `
            <li class="timeline-item reveal ${index > 0 ? `delay-${Math.min(index, 2)}` : ""}">
              <span class="year">${escapeHtml(item.period)}</span>
              <div>
                <span class="timeline-tag">${escapeHtml(item.kind)}</span>
                <h3>${escapeHtml(item.title)}</h3>
                <p class="timeline-org">${escapeHtml(item.organization)}</p>
                <p class="timeline-summary">${escapeHtml(item.summary)}</p>
              </div>
            </li>`
            )
            .join("")}
        </ol>
      </div>
    `;
  }
}
