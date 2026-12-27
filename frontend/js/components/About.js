// @ts-check
import { BaseComponent } from "../core/BaseComponent.js";
import { escapeHtml, safeUrl } from "../core/sanitize.js";

/**
 * About section rendered cleanly from centralized portfolioData.
 */
export class About extends BaseComponent {
  onMounted() {
    const about = /** @type {any} */ (this.props.data);
    if (!about || !this.root) return;

    this.root.innerHTML = `
      <div class="section-label reveal">${escapeHtml(about.sectionLabel)}</div>
      <div class="about-grid">
        <div class="about-title reveal">
          <p class="mini-title">${escapeHtml(about.miniTitle)}</p>
          <h2 id="about-heading">${escapeHtml(about.headlineStart)} <span>${escapeHtml(about.headlineAccent)}</span></h2>
        </div>
        <div class="about-copy reveal delay-1">
          ${about.paragraphs.map((/** @type {string} */ p) => `<p>${escapeHtml(p)}</p>`).join("")}
          <a class="text-link" href="${escapeHtml(safeUrl(about.cta.href))}">
            ${escapeHtml(about.cta.label)} <span aria-hidden="true">→</span>
          </a>
        </div>
      </div>
      <div class="about-cards">
        ${about.pillars
          .map(
            (/** @type {{ number: string, icon: string, title: string, description: string }} */ pillar, /** @type {number} */ index) => `
          <article class="info-card reveal ${index > 0 ? `delay-${Math.min(index, 2)}` : ""}">
            <span class="card-number" aria-hidden="true">${escapeHtml(pillar.number)}</span>
            <div class="icon" aria-hidden="true">${escapeHtml(pillar.icon)}</div>
            <h3>${escapeHtml(pillar.title)}</h3>
            <p>${escapeHtml(pillar.description)}</p>
          </article>`
          )
          .join("")}
      </div>
    `;
  }
}
