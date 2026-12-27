// @ts-check
import { BaseComponent } from "../core/BaseComponent.js";
import { escapeHtml, safeUrl } from "../core/sanitize.js";

/**
 * Hero section with clear value proposition, CTAs, profile card, and
 * lightweight RAF-throttled ambient cursor glow (disabled on touch/reduced motion).
 */
export class Hero extends BaseComponent {
  onMounted() {
    const data = /** @type {any} */ (this.props.data);
    if (data && this.root) {
      const { meta, hero } = data;
      this.root.innerHTML = `
        <div class="hero-orb orb-1" aria-hidden="true"></div>
        <div class="hero-orb orb-2" aria-hidden="true"></div>
        <div class="hero-grid" aria-hidden="true"></div>

        <div class="hero-content reveal visible">
          <div class="eyebrow">
            <span class="pulse" aria-hidden="true"></span>
            ${escapeHtml(meta.availability)}
          </div>
          <p class="hero-kicker">${escapeHtml(hero.kicker)}</p>
          <h1>${escapeHtml(meta.firstName)} <span>${escapeHtml(meta.lastName)}</span></h1>
          <h2>${escapeHtml(meta.roleLine)}</h2>
          <p class="hero-copy">${escapeHtml(hero.valueProp)}</p>
          <div class="hero-actions">
            <a class="btn primary" href="${escapeHtml(safeUrl(hero.primaryCta.href))}">
              ${escapeHtml(hero.primaryCta.label)} <span aria-hidden="true">↗</span>
            </a>
            <a class="btn ghost" href="${escapeHtml(safeUrl(hero.secondaryCta.href))}">
              ${escapeHtml(hero.secondaryCta.label)} <span aria-hidden="true">↓</span>
            </a>
            <a class="btn subtle" href="${escapeHtml(safeUrl(hero.tertiaryCta.href))}">
              ${escapeHtml(hero.tertiaryCta.label)}
            </a>
          </div>
          <dl class="quick-stats">
            ${hero.stats
              .map(
                (/** @type {{ value: string, label: string }} */ stat) => `
              <div>
                <dt>${escapeHtml(stat.label)}</dt>
                <dd>${escapeHtml(stat.value)}</dd>
              </div>`
              )
              .join("")}
          </dl>
        </div>

        <div class="hero-visual reveal visible delay-1">
          <div class="profile-ring ring-a" aria-hidden="true"></div>
          <div class="profile-ring ring-b" aria-hidden="true"></div>
          <div class="profile-card">
            <div class="profile-top">
              <span>${escapeHtml(hero.card.topLeft)}</span>
              <span>${escapeHtml(hero.card.topRight)}</span>
            </div>
            <div class="avatar" aria-hidden="true">${escapeHtml(hero.card.initials)}</div>
            <pre class="code-lines" aria-label="Developer summary snippet"><code><b>const</b> developer = {
  focus: <em>"scalable full-stack"</em>,
  stack: <em>"Java · Spring · React"</em>,
  mindset: <em>"ship clean UX"</em>
};</code></pre>
            <div class="profile-bottom">
              <span>${escapeHtml(hero.card.affiliation)}</span>
              <span class="status-online">● ${escapeHtml(hero.card.status)}</span>
            </div>
          </div>
          ${hero.card.floatingTags
            .map(
              (/** @type {string} */ tag, /** @type {number} */ idx) =>
                `<span class="float-tag tag-${idx + 1}" aria-hidden="true">${escapeHtml(tag)}</span>`
            )
            .join("")}
        </div>

        <a class="scroll-indicator" href="#about">
          <span aria-hidden="true"></span> Scroll to explore
        </a>
      `;
    }

    const cursor = /** @type {HTMLElement | null} */ (document.querySelector(".cursor-glow"));
    if (!cursor) return;

    const prefersReduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    const isCoarsePointer = window.matchMedia?.("(pointer: coarse)").matches;
    if (prefersReduced || isCoarsePointer) {
      cursor.hidden = true;
      return;
    }

    let rafId = 0;
    let nextX = 0;
    let nextY = 0;
    /** @param {PointerEvent} event */
    const onPointerMove = event => {
      nextX = event.clientX;
      nextY = event.clientY;
      if (rafId) return;
      rafId = window.requestAnimationFrame(() => {
        cursor.style.transform = `translate3d(${nextX}px, ${nextY}px, 0) translate(-50%, -50%)`;
        rafId = 0;
      });
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    this.onCleanup(() => {
      window.removeEventListener("pointermove", onPointerMove);
      if (rafId) window.cancelAnimationFrame(rafId);
    });
  }
}
