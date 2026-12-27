// @ts-check
import { BaseComponent } from "../core/BaseComponent.js";
import { ThemeManager } from "../core/ThemeManager.js";
import { escapeHtml, safeUrl } from "../core/sanitize.js";

/**
 * Sticky, accessible header navigation with mobile drawer and dark/light theme toggle.
 */
export class Navbar extends BaseComponent {
  onMounted() {
    const data = /** @type {any} */ (this.props.data);
    if (data && this.root) {
      this.root.innerHTML = `
        <a class="logo" href="#home" aria-label="${escapeHtml(data.meta.fullName)} home">
          ${escapeHtml(data.meta.brand)}<span>.</span>
        </a>
        <nav class="nav-links" id="primary-nav" aria-label="Primary navigation">
          ${data.nav
            .map(
              (/** @type {{ label: string, href: string }} */ item, /** @type {number} */ index) => `
            <a class="${index === 0 ? "active" : ""}" href="${escapeHtml(safeUrl(item.href))}"${
                index === 0 ? ' aria-current="true"' : ""
              }>${escapeHtml(item.label)}</a>`
            )
            .join("")}
        </nav>
        <div class="nav-controls">
          <button class="theme-toggle" type="button" aria-label="Switch theme" title="Switch theme">
            <span class="theme-icon" aria-hidden="true">☀</span>
          </button>
          <a class="admin-trigger" href="admin.html">Dashboard</a>
          <a class="nav-cta" href="#contact">Let's Talk <span aria-hidden="true">↗</span></a>
          <button
            class="menu-btn"
            type="button"
            aria-label="Open navigation menu"
            aria-expanded="false"
            aria-controls="primary-nav"
          >
            <span></span><span></span>
          </button>
        </div>
      `;
    }

    const navbar = this.root;
    const menuBtn = /** @type {HTMLButtonElement | null} */ (navbar?.querySelector(".menu-btn"));
    const navLinks = navbar?.querySelector(".nav-links");
    const themeToggle = /** @type {HTMLElement | null} */ (navbar?.querySelector(".theme-toggle"));

    /** @param {boolean} open */
    const setMenuOpen = open => {
      navLinks?.classList.toggle("open", open);
      menuBtn?.classList.toggle("open", open);
      menuBtn?.setAttribute("aria-expanded", String(open));
      menuBtn?.setAttribute("aria-label", open ? "Close navigation menu" : "Open navigation menu");
    };

    const handleScroll = () => {
      navbar?.classList.toggle("scrolled", window.scrollY > 24);
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();
    this.onCleanup(() => window.removeEventListener("scroll", handleScroll));

    menuBtn?.addEventListener("click", () => {
      setMenuOpen(!navLinks?.classList.contains("open"));
    });

    navLinks?.querySelectorAll("a").forEach(link => {
      link.addEventListener("click", () => setMenuOpen(false));
    });

    /** @param {KeyboardEvent} event */
    const handleEscape = event => {
      if (event.key === "Escape" && navLinks?.classList.contains("open")) {
        setMenuOpen(false);
        menuBtn?.focus();
      }
    };
    document.addEventListener("keydown", handleEscape);
    this.onCleanup(() => document.removeEventListener("keydown", handleEscape));

    /** @param {MouseEvent} event */
    const handleOutsideClick = event => {
      if (
        navLinks?.classList.contains("open") &&
        navbar &&
        !navbar.contains(/** @type {Node} */ (event.target))
      ) {
        setMenuOpen(false);
      }
    };
    document.addEventListener("click", handleOutsideClick);
    this.onCleanup(() => document.removeEventListener("click", handleOutsideClick));

    const unbindTheme = ThemeManager.bind(themeToggle);
    this.onCleanup(unbindTheme);
  }
}
