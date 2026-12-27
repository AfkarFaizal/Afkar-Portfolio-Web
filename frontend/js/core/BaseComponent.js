// @ts-check

/**
 * Base class for modular DOM components with root validation and lifecycle hooks.
 */
export class BaseComponent {
  /**
   * @param {Element | null} root
   * @param {Record<string, unknown>} [props]
   */
  constructor(root, props = {}) {
    this.root = root;
    this.props = props;
    /** @type {Array<() => void>} */
    this.cleanups = [];
  }

  /**
   * Register a cleanup callback (e.g. removing global event listeners).
   * @param {() => void} fn
   */
  onCleanup(fn) {
    this.cleanups.push(fn);
  }

  /** Override to render or bind interactions. */
  onMounted() {}

  /**
   * Mounts the component safely. Skips silently if the target root is absent.
   * @returns {this}
   */
  mount() {
    if (!this.root) return this;
    this.onMounted();
    return this;
  }

  /** Cleans up registered listeners/observers. */
  destroy() {
    while (this.cleanups.length) {
      const fn = this.cleanups.pop();
      fn?.();
    }
  }
}
