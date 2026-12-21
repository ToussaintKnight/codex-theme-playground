/* Material renderer for frosted-panel.css. No rendering loop or global listeners.
   Default interactive controls live in frosted-settings.js. */
(() => {
  "use strict";
  const defaults = Object.freeze({
    tint: "#414b50", transparency: 42, blur: 95, grain: 13,
    grainSize: 9, highlight: 28, cornerRadius: 20
  });
  const profiles = new WeakMap();

  function normalize(changes = {}, previous = defaults) {
    const profile = { ...defaults };
    for (const input of [previous, changes]) {
      for (const key of Object.keys(profile)) {
        const value = input?.[key];
        if (key === "tint") {
          if (typeof value === "string" && /^#[0-9a-f]{6}$/i.test(value)) profile.tint = value.toLowerCase();
        } else if (Number.isFinite(value)) {
          profile[key] = Math.max(0, Math.min(key === "cornerRadius" ? 48 : 100, value));
        }
      }
    }
    return profile;
  }

  function get(element) { return { ...(profiles.get(element) || defaults) }; }

  // Repeated calls change only the supplied settings on this element.
  function apply(element, changes = {}) {
    const profile = normalize(changes, get(element));
    const { tint, transparency, blur, grain, grainSize, highlight, cornerRadius } = profile;
    const strength = 1 - transparency / 100;
    const radius = 48 * blur / 100 * Math.min(1, (100 - transparency) / 10);
    const gloss = highlight / 100;
    const channels = tint.match(/[0-9a-f]{2}/gi).map(hex => parseInt(hex, 16));
    function stop(whiten, alpha) {
      const rgb = channels.map(c => Math.round(c + (255 - c) * whiten));
      return `rgba(${rgb.join(",")},${strength * alpha})`;
    }
    const shine = stop(.78 * gloss, .30 + .34 * gloss);
    const soft = stop(.26 * gloss, .30 + .09 * gloss);
    const base = stop(0, .30);
    element.classList.add("frosted-panel");
    element.style.setProperty("--fp-backdrop", radius > 0 ? `blur(${radius}px)` : "none");
    element.style.setProperty("--fp-film", `linear-gradient(135deg,${shine} 0%,${soft} 26%,${base} 70%)`);
    element.style.setProperty("--fp-grain-opacity", String(strength * grain / 100 * .28));
    element.style.setProperty("--fp-grain-tile", `${64 * (.5 + grainSize / 100)}px`);
    element.style.setProperty("--fp-rim-alpha", String(strength * (.05 + .14 * gloss)));
    element.style.setProperty("--fp-corner", `${cornerRadius}px`);
    profiles.set(element, Object.freeze(profile));
    return profile;
  }
  window.FrostedPanel = Object.freeze({ defaults, normalize, get, apply });
})();
