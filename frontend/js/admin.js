// @ts-check
import { DataService } from "./core/DataService.js";
import { ThemeManager } from "./core/ThemeManager.js";

ThemeManager.bind(document.querySelector(".theme-toggle"));

const api = new DataService();
const form = /** @type {HTMLFormElement | null} */ (document.querySelector("#auth-form"));
const status = /** @type {HTMLElement | null} */ (document.querySelector(".auth-status"));
const submit = /** @type {HTMLButtonElement | null} */ (document.querySelector(".auth-submit"));

/**
 * @param {unknown} error
 * @returns {{ status?: number, message: string }}
 */
function normalizeError(error) {
  if (error instanceof Error) {
    const err = /** @type {Error & { status?: number }} */ (error);
    return { status: err.status, message: err.message || "Request failed." };
  }
  return { message: "Request failed." };
}

/**
 * @param {string} message
 * @param {boolean} [isError]
 */
function showStatus(message, isError = false) {
  if (!status) return;
  status.textContent = message;
  status.classList.toggle("error", isError);
  status.classList.toggle("success", !isError && Boolean(message));
}

api
  .get("/api/auth/me")
  .then(account => {
    if (account.role === "ADMIN") {
      window.location.replace("/dashboard.html");
    } else {
      showStatus("This account does not have administrator access.", true);
    }
  })
  .catch(error => {
    const err = normalizeError(error);
    if (err.status !== 401) {
      showStatus(err.message || "Unable to verify session.", true);
    }
  });

form?.addEventListener("submit", async event => {
  event.preventDefault();
  if (!submit) return;

  const emailInput = /** @type {HTMLInputElement | null} */ (form.elements.namedItem("email"));
  const passwordInput = /** @type {HTMLInputElement | null} */ (form.elements.namedItem("password"));
  const email = emailInput?.value.trim() || "";
  const password = passwordInput?.value || "";

  if (!email || !password) {
    showStatus("Please enter both your email and password.", true);
    return;
  }

  submit.disabled = true;
  showStatus("Signing in...");
  try {
    const account = await api.post("/api/auth/login", { email, password });
    if (account.role !== "ADMIN") {
      showStatus("This account does not have administrator access.", true);
      return;
    }
    window.location.replace("/dashboard.html");
  } catch (error) {
    const err = normalizeError(error);
    showStatus(err.status === 401 ? "Incorrect email or password." : err.message, true);
  } finally {
    submit.disabled = false;
  }
});
