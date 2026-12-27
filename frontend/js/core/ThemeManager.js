// @ts-check

const STORAGE_KEY = "portfolio-theme";

/**
 * Manages dark/light theme state with localStorage persistence and
 * prefers-color-scheme synchronization across every page.
 */
export class ThemeManager {
  /** @returns {"light" | "dark"} */
  static getPreferred() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved === "light" || saved === "dark") return saved;
    } catch {
      // Storage may be unavailable in restricted contexts
    }
    return window.matchMedia?.("(prefers-color-scheme: light)").matches ? "light" : "dark";
  }

  /** @returns {"light" | "dark"} */
  static getCurrent() {
    return document.documentElement.dataset.theme === "light" ? "light" : "dark";
  }

  /**
   * @param {"light" | "dark"} theme
   * @param {Element | null} [toggleButton]
   */
  static apply(theme, toggleButton = document.querySelector(".theme-toggle")) {
    document.documentElement.dataset.theme = theme;
    document.documentElement.style.colorScheme = theme;
    const themeMeta = document.querySelector('meta[name="theme-color"]');
    if (themeMeta) {
      themeMeta.setAttribute("content", theme === "light" ? "#f5f7f2" : "#07080c");
    }
    if (toggleButton) {
      const icon = toggleButton.querySelector(".theme-icon");
      if (icon) icon.textContent = theme === "dark" ? "☀" : "☾";
      const label = theme === "dark" ? "Switch to light mode" : "Switch to dark mode";
      toggleButton.setAttribute("aria-label", label);
      toggleButton.setAttribute("title", label);
      toggleButton.setAttribute("aria-pressed", String(theme === "light"));
    }
  }

  /**
   * Binds a toggle button and listens for OS theme changes when no user override exists.
   * @param {Element | null} [toggleButton]
   * @returns {() => void}
   */
  static bind(toggleButton = document.querySelector(".theme-toggle")) {
    this.apply(this.getPreferred(), toggleButton);

    const handleToggle = () => {
      const next = this.getCurrent() === "dark" ? "light" : "dark";
      this.apply(next, toggleButton);
      try {
        localStorage.setItem(STORAGE_KEY, next);
      } catch {
        // Ignore storage write errors
      }
    };

    toggleButton?.addEventListener("click", handleToggle);

    const media = window.matchMedia?.("(prefers-color-scheme: light)");
    /** @param {MediaQueryListEvent} event */
    const handleMediaChange = event => {
      let saved = null;
      try {
        saved = localStorage.getItem(STORAGE_KEY);
      } catch {
        // Ignore storage read errors
      }
      if (!saved) {
        this.apply(event.matches ? "light" : "dark", toggleButton);
      }
    };

    media?.addEventListener?.("change", handleMediaChange);

    return () => {
      toggleButton?.removeEventListener("click", handleToggle);
      media?.removeEventListener?.("change", handleMediaChange);
    };
  }
}
