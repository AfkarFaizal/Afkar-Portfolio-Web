// @ts-check
import { BaseComponent } from "../core/BaseComponent.js";
import { escapeHtml } from "../core/sanitize.js";

/**
 * Semantic footer rendered from centralized portfolioData.
 */
export class Footer extends BaseComponent {
  onMounted() {
    const data = /** @type {any} */ (this.props.data);
    if (!data || !this.root) return;

    this.root.innerHTML = `
      <span>© ${escapeHtml(data.meta.year)} ${escapeHtml(data.meta.fullName)}</span>
      <span>${escapeHtml(data.footer.note)}</span>
      <a href="#home">${escapeHtml(data.footer.backToTopLabel)}</a>
    `;
  }
}
