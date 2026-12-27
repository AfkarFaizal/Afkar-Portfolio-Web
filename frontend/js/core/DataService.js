// @ts-check

/**
 * Same-origin HTTP API client with CSRF token caching and single-retry handling.
 */
export class DataService {
  constructor() {
    /** @type {string | null} */
    this.csrfToken = null;
  }

  /**
   * @param {string} path
   * @param {RequestInit & { retryCsrf?: boolean }} [options]
   * @returns {Promise<any>}
   */
  async request(path, options = {}) {
    const { retryCsrf = true, ...fetchOptions } = options;
    const method = (fetchOptions.method || "GET").toUpperCase();
    /** @type {Record<string, string>} */
    const headers = {
      Accept: "application/json",
      .../** @type {Record<string, string>} */ (fetchOptions.headers || {})
    };
    if (fetchOptions.body) headers["Content-Type"] = "application/json";

    if (!["GET", "HEAD", "OPTIONS"].includes(method)) {
      if (!this.csrfToken) {
        this.csrfToken = await this.getCsrfToken();
      }
      headers["X-XSRF-TOKEN"] = this.csrfToken;
    }

    const response = await fetch(path, {
      ...fetchOptions,
      method,
      headers,
      credentials: "same-origin"
    });

    if (response.status === 403 && retryCsrf && !["GET", "HEAD", "OPTIONS"].includes(method)) {
      this.csrfToken = await this.getCsrfToken();
      return this.request(path, { ...fetchOptions, retryCsrf: false });
    }

    const text = await response.text();
    let data = null;
    if (text) {
      try {
        data = JSON.parse(text);
      } catch {
        data = { message: text };
      }
    }

    if (!response.ok) {
      const message =
        data?.detail || data?.message || data?.error || `Request failed (${response.status}).`;
      const error = /** @type {Error & { status?: number }} */ (new Error(message));
      error.status = response.status;
      throw error;
    }

    return data;
  }

  /** @returns {Promise<string>} */
  async getCsrfToken() {
    const response = await fetch("/api/auth/csrf", {
      credentials: "same-origin",
      cache: "no-store"
    });
    if (!response.ok) {
      const error = /** @type {Error & { status?: number }} */ (
        new Error("Unable to initialize secure session.")
      );
      error.status = response.status;
      throw error;
    }
    const data = await response.json();
    if (!data?.token) {
      throw new Error("Invalid CSRF token response.");
    }
    return String(data.token);
  }

  /** @param {string} path */
  get(path) {
    return this.request(path);
  }

  /**
   * @param {string} path
   * @param {unknown} body
   */
  post(path, body) {
    return this.request(path, { method: "POST", body: JSON.stringify(body) });
  }

  /**
   * @param {string} path
   * @param {unknown} body
   */
  put(path, body) {
    return this.request(path, { method: "PUT", body: JSON.stringify(body) });
  }

  /** @param {string} path */
  delete(path) {
    return this.request(path, { method: "DELETE" });
  }
}
