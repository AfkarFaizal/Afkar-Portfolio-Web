// @ts-check
import { BaseComponent } from "../core/BaseComponent.js";
import { DataService } from "../core/DataService.js";
import { escapeHtml, isValidEmail, safeUrl, sanitizeText } from "../core/sanitize.js";

/**
 * Accessible Contact section featuring:
 * - Client-side validation & control-character sanitization
 * - Honeypot spam protection
 * - Loading state & clear success/error feedback
 * - Backend submission to POST /api/contact with clean mailto fallback
 * - One-click copy-to-clipboard email button
 */
export class Contact extends BaseComponent {
  /**
   * @param {Element | null} root
   * @param {Record<string, unknown>} props
   */
  constructor(root, props) {
    super(root, props);
    this.api = new DataService();
  }

  onMounted() {
    const data = /** @type {any} */ (this.props.data);
    const contact = data?.contact;
    const socials = /** @type {any[]} */ (data?.socials || []);
    if (!contact || !this.root) return;

    this.root.innerHTML = `
      <div class="contact-glow" aria-hidden="true"></div>
      <div class="contact-inner reveal">
        <div class="section-label">${escapeHtml(contact.sectionLabel)}</div>
        <p class="mini-title">${escapeHtml(contact.miniTitle)}</p>
        <h2 id="contact-heading">${escapeHtml(contact.headlineStart)}<br><span>${escapeHtml(contact.headlineAccent)}</span></h2>
        <p class="contact-copy">${escapeHtml(contact.copy)}</p>

        <form class="contact-form" id="contact-form" novalidate>
          <div class="hp-field" aria-hidden="true">
            <label for="contact-website">Leave this field empty</label>
            <input id="contact-website" type="text" name="website" tabindex="-1" autocomplete="off">
          </div>
          <div class="form-row">
            <label for="contact-name">
              <span>Name <span class="req" aria-hidden="true">*</span></span>
              <input
                id="contact-name"
                type="text"
                name="name"
                placeholder="Your name"
                autocomplete="name"
                maxlength="100"
                required
              >
              <span class="field-error" data-error-for="name" role="alert"></span>
            </label>
            <label for="contact-email">
              <span>Email <span class="req" aria-hidden="true">*</span></span>
              <input
                id="contact-email"
                type="email"
                name="email"
                placeholder="you@example.com"
                autocomplete="email"
                maxlength="254"
                required
              >
              <span class="field-error" data-error-for="email" role="alert"></span>
            </label>
          </div>
          <label for="contact-message">
            <span>Message <span class="req" aria-hidden="true">*</span></span>
            <textarea
              id="contact-message"
              name="message"
              rows="5"
              placeholder="Tell me about your project, role, or timeline..."
              maxlength="2000"
              required
            ></textarea>
            <span class="field-error" data-error-for="message" role="alert"></span>
          </label>
          <div class="form-submit-row">
            <button class="btn primary" type="submit" id="contact-submit">
              <span class="btn-label">${escapeHtml(contact.submitLabel)}</span>
              <span aria-hidden="true">↗</span>
            </button>
            <p class="form-hint">Sanitized &amp; spam-protected. Expect a reply within 24–48 hours.</p>
          </div>
          <div class="form-status" id="contact-status" role="status" aria-live="polite"></div>
        </form>

        <div class="direct-email-row">
          <a class="big-email" href="mailto:${escapeHtml(contact.email)}">
            ${escapeHtml(contact.email)} <span aria-hidden="true">↗</span>
          </a>
          <button
            type="button"
            class="copy-email-btn"
            id="copy-email-btn"
            data-email="${escapeHtml(contact.email)}"
            aria-label="Copy email address ${escapeHtml(contact.email)}"
          >Copy email</button>
        </div>

        <ul class="socials" aria-label="Social profiles">
          ${socials
            .map(
              social => `
            <li>
              <a
                href="${escapeHtml(safeUrl(social.href))}"
                aria-label="${escapeHtml(social.ariaLabel || social.label)}"
                target="_blank"
                rel="noopener noreferrer"
              >${escapeHtml(social.label)}</a>
            </li>`
            )
            .join("")}
        </ul>
      </div>
    `;

    this.bindForm(contact);
    this.bindCopyEmail();
  }

  /** @param {any} contact */
  bindForm(contact) {
    const form = /** @type {HTMLFormElement | null} */ (this.root?.querySelector("#contact-form"));
    const submitBtn = /** @type {HTMLButtonElement | null} */ (
      this.root?.querySelector("#contact-submit")
    );
    const submitLabel = submitBtn?.querySelector(".btn-label");
    const status = /** @type {HTMLElement | null} */ (this.root?.querySelector("#contact-status"));
    if (!form || !submitBtn || !status) return;

    /**
     * @param {string} field
     * @param {string} message
     */
    const setFieldError = (field, message) => {
      const errorEl = form.querySelector(`[data-error-for="${field}"]`);
      const input = form.elements.namedItem(field);
      if (errorEl) errorEl.textContent = message;
      if (input instanceof HTMLElement) {
        input.setAttribute("aria-invalid", message ? "true" : "false");
      }
    };

    /**
     * @param {string} message
     * @param {string} [kind]
     */
    const setStatus = (message, kind = "") => {
      status.textContent = message;
      status.className = `form-status${kind ? ` ${kind}` : ""}`;
    };

    const clearErrors = () => {
      ["name", "email", "message"].forEach(field => setFieldError(field, ""));
    };

    form.addEventListener("input", event => {
      const target = event.target;
      if (target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement) {
        if (["name", "email", "message"].includes(target.name)) {
          setFieldError(target.name, "");
        }
      }
    });

    form.addEventListener("submit", async event => {
      event.preventDefault();
      clearErrors();
      setStatus("");

      const data = new FormData(form);
      const honeypot = sanitizeText(data.get("website"), { maxLength: 200 });
      if (honeypot) {
        // Silently pretend success for automated bots
        form.reset();
        setStatus("Thanks! Your message has been received.", "success");
        return;
      }

      const name = sanitizeText(data.get("name"), { maxLength: 100 });
      const email = sanitizeText(data.get("email"), { maxLength: 254 });
      const message = sanitizeText(data.get("message"), {
        maxLength: 2000,
        allowNewlines: true
      });

      let valid = true;
      if (name.length < 2) {
        setFieldError("name", "Please enter at least 2 characters.");
        valid = false;
      }
      if (!isValidEmail(email)) {
        setFieldError("email", "Please enter a valid email address.");
        valid = false;
      }
      if (message.length < 10) {
        setFieldError("message", "Please share at least 10 characters about your message.");
        valid = false;
      }
      if (!valid) {
        setStatus("Please fix the highlighted fields before sending.", "error");
        return;
      }

      submitBtn.disabled = true;
      if (submitLabel) submitLabel.textContent = "Sending...";
      setStatus("Sending your message...");

      try {
        await this.api.post(contact.endpoint || "/api/contact", {
          name,
          email,
          message,
          website: ""
        });
        form.reset();
        setStatus("Message sent! Thanks for reaching out — I'll get back to you soon.", "success");
      } catch (error) {
        const subject = encodeURIComponent(`Portfolio contact from ${name}`);
        const body = encodeURIComponent(`Name: ${name}\nEmail: ${email}\n\n${message}`);
        const mailtoHref = `mailto:${contact.email}?subject=${subject}&body=${body}`;
        const statusCode =
          error instanceof Error
            ? /** @type {Error & { status?: number }} */ (error).status
            : undefined;
        const messageText =
          statusCode === 429
            ? "Too many messages sent recently. Please try again in a few minutes or email me directly."
            : "Couldn't reach the message server right now. ";

        status.className = "form-status error";
        status.innerHTML = `${escapeHtml(messageText)}<a class="inline-fallback" href="${escapeHtml(
          mailtoHref
        )}">Open your email app ↗</a>`;
      } finally {
        submitBtn.disabled = false;
        if (submitLabel) submitLabel.textContent = contact.submitLabel;
      }
    });
  }

  bindCopyEmail() {
    const copyBtn = /** @type {HTMLButtonElement | null} */ (
      this.root?.querySelector("#copy-email-btn")
    );
    if (!copyBtn) return;

    let timeoutId = 0;
    copyBtn.addEventListener("click", async () => {
      const email = copyBtn.dataset.email || "";
      try {
        if (navigator.clipboard?.writeText) {
          await navigator.clipboard.writeText(email);
        } else {
          const temp = document.createElement("textarea");
          temp.value = email;
          temp.setAttribute("readonly", "");
          temp.style.position = "absolute";
          temp.style.left = "-9999px";
          document.body.appendChild(temp);
          temp.select();
          document.execCommand("copy");
          temp.remove();
        }
        copyBtn.textContent = "Copied ✓";
        copyBtn.classList.add("copied");
      } catch {
        copyBtn.textContent = "Copy failed";
      }
      window.clearTimeout(timeoutId);
      timeoutId = window.setTimeout(() => {
        copyBtn.textContent = "Copy email";
        copyBtn.classList.remove("copied");
      }, 2400);
    });
  }
}
