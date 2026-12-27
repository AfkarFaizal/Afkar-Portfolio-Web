// @ts-check

/**
 * Handles accessible in-page smooth scrolling (respecting prefers-reduced-motion)
 * and active navigation section highlighting via IntersectionObserver.
 */
export class Router {
  constructor() {
    this.sections = /** @type {HTMLElement[]} */ ([
      ...document.querySelectorAll("main section[id]")
    ]);
  }

  mount() {
    const prefersReducedMotion = () =>
      Boolean(window.matchMedia?.("(prefers-reduced-motion: reduce)").matches);

    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
      anchor.addEventListener("click", event => {
        const href = anchor.getAttribute("href");
        if (!href || href === "#") {
          event.preventDefault();
          return;
        }
        const target = document.querySelector(href);
        if (!target) return;
        event.preventDefault();
        target.scrollIntoView({
          behavior: prefersReducedMotion() ? "auto" : "smooth",
          block: "start"
        });
        if (history.replaceState) {
          history.replaceState(null, "", href);
        }
      });
    });

    const links = /** @type {HTMLAnchorElement[]} */ ([
      ...document.querySelectorAll(".nav-links a")
    ]);
    if (!links.length || !this.sections.length || !("IntersectionObserver" in window)) return;

    const observer = new IntersectionObserver(
      entries => {
        entries.forEach(entry => {
          if (!entry.isIntersecting) return;
          const activeHref = `#${entry.target.id}`;
          links.forEach(link => {
            const isActive = link.getAttribute("href") === activeHref;
            link.classList.toggle("active", isActive);
            if (isActive) {
              link.setAttribute("aria-current", "true");
            } else {
              link.removeAttribute("aria-current");
            }
          });
        });
      },
      { rootMargin: "-30% 0px -55% 0px" }
    );

    this.sections.forEach(section => observer.observe(section));
  }
}
