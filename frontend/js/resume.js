// @ts-check
import { portfolioData } from "./data/portfolioData.js";
import { ThemeManager } from "./core/ThemeManager.js";
import { escapeHtml, safeUrl } from "./core/sanitize.js";

ThemeManager.bind(document.querySelector(".theme-toggle"));

const container = document.querySelector("#resume-content");
if (container) {
  const { meta, about, skills, projects, experience, socials } = portfolioData;
  container.innerHTML = `
    <header class="resume-head">
      <div>
        <h1>${escapeHtml(meta.fullName)}</h1>
        <p class="resume-role">${escapeHtml(meta.roleLine)}</p>
        <p class="resume-meta">
          <span>${escapeHtml(meta.location)}</span> ·
          <a href="mailto:${escapeHtml(meta.email)}">${escapeHtml(meta.email)}</a>
          ${socials
            .slice(0, 2)
            .map(
              s =>
                ` · <a href="${escapeHtml(safeUrl(s.href))}" target="_blank" rel="noopener noreferrer">${escapeHtml(
                  s.label
                )}</a>`
            )
            .join("")}
        </p>
      </div>
      <div class="resume-actions no-print">
        <button type="button" class="btn primary" id="print-resume">Save as PDF / Print</button>
        <a class="btn ghost" href="index.html">← Portfolio</a>
      </div>
    </header>

    <section class="resume-section">
      <h2>Summary</h2>
      ${about.paragraphs.map(p => `<p>${escapeHtml(p)}</p>`).join("")}
    </section>

    <section class="resume-section">
      <h2>Technical Skills</h2>
      <div class="resume-skills-grid">
        ${skills.groups
          .map(
            g => `
          <div>
            <h3>${escapeHtml(g.title)}</h3>
            <p>${escapeHtml(g.items.join(", "))}</p>
          </div>`
          )
          .join("")}
      </div>
    </section>

    <section class="resume-section">
      <h2>Selected Projects</h2>
      ${projects.items
        .map(
          project => `
        <article class="resume-item">
          <div class="resume-item-head">
            <h3>${escapeHtml(project.title)}</h3>
            <span>${escapeHtml(project.tags.join(" · "))}</span>
          </div>
          <p>${escapeHtml(project.summary)}</p>
          <ul>
            <li><strong>Problem:</strong> ${escapeHtml(project.problem)}</li>
            <li><strong>Solution:</strong> ${escapeHtml(project.solution)}</li>
          </ul>
        </article>`
        )
        .join("")}
    </section>

    <section class="resume-section">
      <h2>Experience &amp; Education</h2>
      ${experience.items
        .map(
          item => `
        <article class="resume-item">
          <div class="resume-item-head">
            <h3>${escapeHtml(item.title)}</h3>
            <span>${escapeHtml(item.period)}</span>
          </div>
          <p class="resume-org">${escapeHtml(item.organization)}</p>
          <p>${escapeHtml(item.summary)}</p>
        </article>`
        )
        .join("")}
    </section>
  `;

  document.querySelector("#print-resume")?.addEventListener("click", () => window.print());
}
