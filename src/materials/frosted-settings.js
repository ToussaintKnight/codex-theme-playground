/* Six glass controls, scoped persistence and reset. No dependencies or network.
   Load frosted-panel.js first. The host owns the entry button / disclosure. */
(() => {
  "use strict";
  const fields = Object.freeze([
    { key: "tint", label: "玻璃底色", hint: "只改变玻璃薄膜的颜色。" },
    { key: "transparency", label: "透明度", unit: "%", hint: "0% 雾面最浓 · 100% 玻璃隐去；前景保持清晰。" },
    { key: "blur", label: "雾化程度", hint: "向右拖，让玻璃背后的文字和硬边逐渐化开。" },
    { key: "grain", label: "颗粒强度", hint: "0 为无颗粒；向右增加表面微砂。" },
    { key: "grainSize", label: "颗粒粗细", hint: "从细微砂到较粗颗粒；颗粒强度为 0 时无可见变化。" },
    { key: "highlight", label: "表面高光", hint: "调整柔和反光与边缘亮度。" }
  ].map(Object.freeze));
  const keys = Object.freeze(fields.map(field => field.key));
  const mounts = new WeakMap();
  let sequence = 0;

  function mount(container, options = {}) {
    const renderer = window.FrostedPanel;
    if (!renderer) throw new Error("Load frosted-panel.js before frosted-settings.js.");
    if (!container?.append || !options.target?.style) throw new TypeError("A controls container and target panel are required.");
    if (typeof options.storageKey !== "string" || !options.storageKey.trim()) {
      throw new TypeError("Provide a stable project-and-panel storageKey.");
    }
    mounts.get(container)?.destroy();
    const doc = container.ownerDocument;
    const view = doc.defaultView;
    const target = options.target;
    const pick = value => Object.fromEntries(keys.map(key => [key, value[key]]));
    const normalize = (changes, previous) => pick(renderer.normalize(pick(changes || {}), previous));
    const baseline = normalize(options.defaults, renderer.defaults);
    // Pass the existing app profile as initial; defaults define the reset target.
    let settings = normalize(options.initial, baseline);
    let storage = null, initialStatus = "调整后自动保存", initialKind = "ready";
    try {
      storage = options.storage === undefined ? view.localStorage : options.storage;
      if (!storage) throw new Error("Storage unavailable");
      const raw = storage.getItem(options.storageKey);
      if (raw !== null) {
        const saved = JSON.parse(raw);
        if (saved?.version !== 1 || !saved.settings || typeof saved.settings !== "object" || Array.isArray(saved.settings)) {
          throw new SyntaxError("Unsupported glass settings record");
        }
        settings = normalize(saved.settings, settings);
        initialStatus = "已恢复本机玻璃设置";
      }
    } catch (error) {
      initialKind = "notice";
      initialStatus = error instanceof SyntaxError
        ? "保存记录无法读取，已用初始设置；调整后重新保存。"
        : "仅本次预览：本机保存当前不可用。";
    }
    let pending = null, destroyed = false;
    const controls = new Map(), swatches = [];
    const prefix = `fp-settings-${++sequence}`;
    const root = doc.createElement("fieldset");
    root.className = "fp-settings";
    const legend = doc.createElement("legend");
    legend.textContent = "玻璃外观";
    root.append(legend);
    const intro = doc.createElement("p");
    intro.className = "fp-settings-intro";
    intro.textContent = "即时预览，自动保存。文字和控件保持清晰。";
    root.append(intro);

    function status(message, kind = "ready") {
      statusLine.textContent = message;
      statusLine.dataset.state = kind;
    }
    function sync() {
      for (const field of fields) {
        const { input, output } = controls.get(field.key);
        input.value = String(settings[field.key]);
        output.textContent = `${settings[field.key]}${field.unit || ""}`;
      }
      for (const button of swatches) button.setAttribute("aria-pressed", String(button.dataset.tint === settings.tint));
    }
    function render() {
      renderer.apply(target, settings); // Six keys only; renderer retains host geometry.
      sync();
    }
    function save() {
      if (pending !== null) view.clearTimeout(pending);
      pending = null;
      try {
        if (!storage) throw new Error("Storage unavailable");
        storage.setItem(options.storageKey, JSON.stringify({ version: 1, settings }));
        status("已保存在本机");
      } catch {
        status("仅本次预览：无法保存，重开可能丢失。", "notice");
      }
    }
    function change(changes, immediate = false) {
      if (destroyed) return;
      settings = normalize(changes, settings);
      render();
      if (pending !== null) view.clearTimeout(pending);
      status("预览中…");
      if (immediate) save();
      else pending = view.setTimeout(save, 180);
    }
    for (const field of fields) {
      const row = doc.createElement("div");
      row.className = "fp-settings-row";
      const line = doc.createElement("div");
      line.className = "fp-settings-line";
      const label = doc.createElement("label");
      label.htmlFor = `${prefix}-${field.key}`;
      label.textContent = field.label;
      const output = doc.createElement("output");
      output.setAttribute("for", label.htmlFor);
      line.append(label, output);
      const input = doc.createElement("input");
      input.id = label.htmlFor;
      input.dataset.glassKey = field.key;
      input.type = field.key === "tint" ? "color" : "range";
      if (field.key !== "tint") { input.min = "0"; input.max = "100"; input.step = "1"; }
      const hint = doc.createElement("small");
      hint.id = `${input.id}-hint`;
      hint.textContent = field.hint;
      input.setAttribute("aria-describedby", hint.id);
      const read = () => ({ [field.key]: field.key === "tint" ? input.value : Number(input.value) });
      input.addEventListener("input", () => change(read()));
      input.addEventListener("change", () => change(read(), true));
      controls.set(field.key, { input, output });
      row.append(line);
      if (field.key === "tint") {
        const colors = doc.createElement("div");
        colors.className = "fp-settings-colors";
        colors.append(input);
        for (const [tint, name] of [["#414b50", "深烟灰"], ["#d9dfc9", "浅暖雾绿"], ["#d9e2e7", "冷雾灰蓝"]]) {
          const button = doc.createElement("button");
          button.type = "button";
          button.className = "fp-settings-swatch";
          button.dataset.tint = tint;
          button.style.backgroundColor = tint;
          button.title = name;
          button.setAttribute("aria-label", `玻璃底色：${name}`);
          button.addEventListener("click", () => change({ tint }, true));
          swatches.push(button);
          colors.append(button);
        }
        row.append(colors);
      } else row.append(input);
      row.append(hint);
      root.append(row);
    }
    const reset = doc.createElement("button");
    reset.type = "button";
    reset.className = "fp-settings-reset";
    reset.textContent = "恢复玻璃默认";
    reset.addEventListener("click", () => change(baseline, true));
    const statusLine = doc.createElement("p");
    statusLine.className = "fp-settings-status";
    statusLine.setAttribute("role", "status");
    statusLine.setAttribute("aria-live", "polite");
    statusLine.setAttribute("aria-atomic", "true");
    root.append(reset, statusLine);
    container.append(root);
    render();
    status(initialStatus, initialKind);
    const flush = () => { if (pending !== null) save(); };
    const hide = () => { if (doc.visibilityState === "hidden") flush(); };
    view.addEventListener("pagehide", flush);
    doc.addEventListener("visibilitychange", hide);
    const api = Object.freeze({
      getSettings: () => ({ ...settings }),
      setSettings: changes => change(changes, true),
      reset: () => change(baseline, true),
      destroy() {
        if (destroyed) return;
        flush(); destroyed = true;
        view.removeEventListener("pagehide", flush);
        doc.removeEventListener("visibilitychange", hide);
        root.remove(); mounts.delete(container);
      }
    });
    mounts.set(container, api);
    return api;
  }
  window.FrostedPanelSettings = Object.freeze({ keys, mount });
})();
