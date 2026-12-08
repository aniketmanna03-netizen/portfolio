/**
 * SAKURA NIGHT — Dual Theme System
 * Natural pastel palette for Sakura Night and rich natural amber/crimson for Ember Autumn.
 */

export const THEMES = {
  sakura: {
    id: "sakura",
    name: "Midnight Shrine",
    kanji: "赤漆",
    css: {
      "--bg-dark": "#050203",
      "--bg-deep": "#0c0508",
      "--bg-0": "#050203",
      "--bg-1": "#0c0508",
      "--bg-2": "#150a0e",
      "--crimson-700": "#6b0f1a",
      "--crimson-600": "#9b111e",
      "--crimson-500": "#c1121f",
      "--shu-400": "#e63a2e",
      "--ember-300": "#ff6b57",
      "--accent": "#c1121f",
      "--accent-secondary": "#e63a2e",
      "--accent-tertiary": "#ff6b57",
      "--moon-core": "#f4ece8",
      "--moon-glow": "rgba(230, 58, 46, 0.35)",
      "--blossom-primary": "#c1121f",
      "--blossom-secondary": "#6b0f1a",
      "--text": "#f4ece8",
      "--text-dim": "#b9a9a5",
      "--text-main": "#f4ece8",
      "--text-muted": "#b9a9a5",
      "--card-bg": "linear-gradient(160deg, rgba(21, 10, 14, 0.88), rgba(8, 3, 5, 0.94))",
      "--card-border": "rgba(230, 58, 46, 0.22)",
      "--card-glow": "rgba(230, 58, 46, 0.25)",
      "--line": "rgba(230, 58, 46, 0.22)",
      "--line-strong": "rgba(230, 58, 46, 0.55)",
      "--glow": "0 0 24px rgba(230, 58, 46, 0.35)",
      "--radius": "6px",
      "--radial-wipe": "#c1121f"
    },
    gl: {
      bgTop: [0.0196, 0.0078, 0.0117],      // #050203
      bgBottom: [0.047, 0.0196, 0.0313],   // #0c0508
      moonColor: [0.957, 0.925, 0.910],   // #f4ece8
      moonGlow: [0.902, 0.227, 0.180],     // #e63a2e
      petalColor1: [0.757, 0.071, 0.122],  // #c1121f
      petalColor2: [0.419, 0.059, 0.102],  // #6b0f1a
      petalColor3: [0.957, 0.925, 0.910],  // #f4ece8
      petalShape: 0.0,
      lanternColor: [0.902, 0.227, 0.180], // #e63a2e
      lanternGlow: [1.0, 0.42, 0.34],      // #ff6b57
      treeFoliage: [0.757, 0.071, 0.122],
      fujiMist: [0.102, 0.0196, 0.0392],   // #1a050a
      ambientLight: [0.227, 0.039, 0.071]  // low ambient warm crimson fill
    }
  },

  autumn: {
    id: "autumn",
    name: "Ember Autumn",
    kanji: "紅葉",
    css: {
      "--bg-dark": "#0b0605",
      "--bg-deep": "#1c0d07",
      "--accent": "#d96528",            // Natural warm maple orange
      "--accent-secondary": "#e59a42",  // Amber gold
      "--accent-tertiary": "#b83232",   // Natural crimson
      "--moon-core": "#ffe9cf",
      "--moon-glow": "rgba(255, 233, 207, 0.35)",
      "--blossom-primary": "#d96528",
      "--blossom-secondary": "#b83232",
      "--text-main": "#faf0eb",
      "--text-muted": "#b8a39a",
      "--card-bg": "rgba(28, 13, 7, 0.68)",
      "--card-border": "rgba(217, 101, 40, 0.25)",
      "--card-glow": "rgba(217, 101, 40, 0.14)",
      "--radial-wipe": "#d96528"
    },
    gl: {
      bgTop: [0.043, 0.024, 0.020],      // #0b0605
      bgBottom: [0.110, 0.051, 0.027],   // #1c0d07
      moonColor: [1.0, 0.914, 0.812],    // #ffe9cf
      moonGlow: [0.95, 0.72, 0.45],
      petalColor1: [0.850, 0.396, 0.156], // #d96528 - natural maple orange
      petalColor2: [0.898, 0.603, 0.258], // #e59a42 - amber gold
      petalColor3: [0.721, 0.196, 0.196], // #b83232 - natural crimson
      petalShape: 1.0,
      lanternColor: [1.0, 0.65, 0.30],
      lanternGlow: [1.0, 0.45, 0.2],
      treeFoliage: [0.850, 0.396, 0.156],
      fujiMist: [0.11, 0.05, 0.04],
      ambientLight: [0.70, 0.45, 0.35]
    }
  }
};

let currentThemeId = "sakura";

export function getTheme(id = currentThemeId) {
  return THEMES[id] || THEMES.sakura;
}

export function getCurrentThemeId() {
  return currentThemeId;
}

export function applyThemeCSS(themeId) {
  const theme = getTheme(themeId);
  currentThemeId = theme.id;
  const root = document.documentElement;
  for (const [key, val] of Object.entries(theme.css)) {
    root.style.setProperty(key, val);
  }
  root.setAttribute("data-theme", theme.id);
  localStorage.setItem("sakura_night_theme", theme.id);
  return theme;
}

export function initTheme() {
  const saved = localStorage.getItem("sakura_night_theme");
  const initial = (saved && THEMES[saved]) ? saved : "sakura";
  return applyThemeCSS(initial);
}
