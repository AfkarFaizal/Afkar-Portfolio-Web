/**
 * Synchronous theme initializer loaded in <head> to prevent FOUC
 * across index.html, resume.html, admin.html, and dashboard.html.
 */
(function initTheme() {
  try {
    var saved = localStorage.getItem("portfolio-theme");
    var prefersLight =
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-color-scheme: light)").matches;
    var theme = saved === "light" || saved === "dark" ? saved : prefersLight ? "light" : "dark";
    document.documentElement.dataset.theme = theme;
    document.documentElement.style.colorScheme = theme;
  } catch {
    document.documentElement.dataset.theme = "dark";
    document.documentElement.style.colorScheme = "dark";
  }
})();
