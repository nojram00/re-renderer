class Renderer {
  /**
   * @param {Element} element
   */
  constructor(element) {
    this.element = element;
    this.state = {};
    this.bindings = {};
  }

  /**
   * Update reactive state
   */
  setState(key, value) {
    this.state[key] = value;

    if (this.bindings[key]) {
      this.bindings[key].forEach(node => {
        if (
          node.tagName === "INPUT" ||
          node.tagName === "TEXTAREA" ||
          node.tagName === "SELECT"
        ) {
          node.value = value;
        } else {
          node.textContent = value;
        }
      });
    }
  }

  /**
   * @param {() => {
   *  html : () => string;
   *  state?: Record<string, any>;
   *  callbacks?: Record<string, Function>;
   * }} target
   */
  render(target) {
    var _target = target();

    this.element.innerHTML = _target.html();

    this.state = _target.state || {};
    this.bindings = {};

    /**
     * EVENT BINDING
     */
    this.element.querySelectorAll("[data-event]").forEach(node => {
      var event = node.dataset.event
        .split(":")
        .map(e => e.trim());

      var callback = _target.callbacks?.[event[1]];

      if (typeof callback === "function") {
        node.addEventListener(event[0], () => {
          callback(this);
        });
      }
    });

    /**
     * DATA BINDING
     */
    this.element.querySelectorAll("[data-bind]").forEach(node => {
      const key = node.dataset.bind;

      if (!this.bindings[key]) {
        this.bindings[key] = [];
      }

      this.bindings[key].push(node);

      node.textContent = this.state[key] ?? "";
    });

    /**
     * TWO-WAY BINDING
     */
    this.element.querySelectorAll("[data-model]").forEach(node => {
      const key = node.dataset.model;

      if (!this.bindings[key]) {
        this.bindings[key] = [];
      }

      this.bindings[key].push(node);

      node.value = this.state[key] ?? "";

      node.addEventListener("input", e => {
        this.setState(key, e.target.value);
      });
    });
  }

  static init(id) {
    window.renderer = new Renderer(
      document.getElementById(id)
    );
  }
}

window.renderer = new Renderer(
  document.getElementById("main")
);