// @ts-check
import { portfolioData } from "./data/portfolioData.js";
import { Router } from "./core/Router.js";
import { Navbar } from "./components/Navbar.js";
import { Hero } from "./components/Hero.js";
import { About } from "./components/About.js";
import { Skills } from "./components/Skills.js";
import { Projects } from "./components/Projects.js";
import { Experience } from "./components/Experience.js";
import { Contact } from "./components/Contact.js";
import { Footer } from "./components/Footer.js";

new Navbar(document.querySelector(".navbar"), { data: portfolioData }).mount();
new Hero(document.querySelector("#home"), { data: portfolioData }).mount();
new About(document.querySelector("#about"), { data: portfolioData.about }).mount();
new Skills(document.querySelector("#skills"), { data: portfolioData.skills }).mount();
new Projects(document.querySelector("#projects"), { data: portfolioData.projects }).mount();
new Experience(document.querySelector("#experience"), { data: portfolioData.experience }).mount();
new Contact(document.querySelector("#contact"), { data: portfolioData }).mount();
new Footer(document.querySelector("footer"), { data: portfolioData }).mount();
new Router().mount();

const prefersReducedMotion = Boolean(
  window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
);
const revealElements = document.querySelectorAll(".reveal:not(.visible)");

if (prefersReducedMotion || !("IntersectionObserver" in window)) {
  revealElements.forEach(el => el.classList.add("visible"));
} else {
  const revealObserver = new IntersectionObserver(
    entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("visible");
        revealObserver.unobserve(entry.target);
      });
    },
    { threshold: 0.08, rootMargin: "0px 0px -40px 0px" }
  );
  revealElements.forEach(el => revealObserver.observe(el));
}
