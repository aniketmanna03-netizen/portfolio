/**
 * SAKURA NIGHT — Master Glow & Lighting Configuration
 * Default preset: "soft" (natural cherry blossom look with gentle moonlight touch).
 * Switchable to "natural" or "dreamy" via ?debug lil-gui.
 */

export const PRESETS = {
  soft: {
    name: 'Soft (Default)',
    glowIntensity: 0.65,
    bloomStrength: 0.45,
    bloomRadius: 0.50,
    bloomThreshold: 0.65,
    blossomEmissive: 0.55,
    barkRim: 0.0,
    sapGlow: 0.0,
    haloOpacity: 0.18,
    godRays: 0.10,
    groundGlow: 0.20,
    fireflies: 50,
    moonHalo: 0.25,
    pulseAmount: 0.06
  },
  natural: {
    name: 'Natural (Minimal Glow)',
    glowIntensity: 0.10,
    bloomStrength: 0.10,
    bloomRadius: 0.35,
    bloomThreshold: 0.95,
    blossomEmissive: 0.05,
    barkRim: 0.15,
    sapGlow: 0.0,
    haloOpacity: 0.02,
    godRays: 0.02,
    groundGlow: 0.05,
    fireflies: 15,
    moonHalo: 0.25,
    pulseAmount: 0.02
  },
  dreamy: {
    name: 'Dreamy (Subtle Lift)',
    glowIntensity: 0.40,
    bloomStrength: 0.32,
    bloomRadius: 0.50,
    bloomThreshold: 0.88,
    blossomEmissive: 0.18,
    barkRim: 0.35,
    sapGlow: 0.0,
    haloOpacity: 0.09,
    godRays: 0.09,
    groundGlow: 0.16,
    fireflies: 45,
    moonHalo: 0.42,
    pulseAmount: 0.06
  }
};

// Current active config — initialized with default preset "soft"
export const GLOW_CONFIG = {
  preset: 'soft',
  ...PRESETS.soft,

  // Canopy layout — moderately denser blossoms
  blossomCountDesktop: 7800,
  blossomCountMobile: 3200,

  // PointLights under canopy (2 weak pink lights, no pulsing)
  pointLightsCount: 2,
  pointLightIntensity: 0.38,
  pointLightDistance: 18,

  // Ambient & exposure
  exposure: 0.98,

  // Pulse timing
  pulsePeriod: 8.0, // 8s period

  // --- Keys used by tree.js (resolved from presets or fixed values) ---

  // Bark shader — normal brown wood, no sap-vein glow
  sapVeinColor: [0.0, 0.0, 0.0],
  sapVeinSpeed: 0.0,

  // Blossom canopy
  blossomPulseSpeed: (2 * Math.PI) / 6.0,
  blossomBacklightStrength: 0.9,

  // PointLights — cool blue-pink
  canopyLightsIntensity: 1.8,
  canopyLightsDistance: 26,
  canopyLightsDecay: 1.0,

  // Halo sprites
  haloCount: 14,

  // Fireflies
  fireflyCount: 75,

  // Ground glow pool
  glowPoolIntensity: 0.35,

  // God rays
  godRaysIntensity: 0.14
};

export function applyPreset(presetKey, callbacks = {}) {
  const p = PRESETS[presetKey];
  if (!p) return;
  GLOW_CONFIG.preset = presetKey;
  Object.assign(GLOW_CONFIG, p);
  callbacks.onUpdate?.();
  callbacks.onBloomUpdate?.();
}

export function initDebugGUI(callbacks = {}) {
  const urlParams = new URLSearchParams(window.location.search);
  if (!urlParams.has('debug')) return null;

  import('lil-gui').then(({ GUI }) => {
    const gui = new GUI({ title: '🌸 Tree Lighting & Glow Tuner' });
    gui.domElement.style.top = '60px';
    gui.domElement.style.right = '20px';

    const fPresets = gui.addFolder('Presets');
    fPresets.add(GLOW_CONFIG, 'preset', ['soft', 'natural', 'dreamy'])
      .name('Active Preset')
      .onChange(val => applyPreset(val, callbacks));

    const fMaster = gui.addFolder('Lighting & Bloom');
    fMaster.add(GLOW_CONFIG, 'glowIntensity', 0.0, 1.0, 0.01).name('Master Glow').onChange(() => callbacks.onUpdate?.());
    fMaster.add(GLOW_CONFIG, 'bloomStrength', 0.0, 1.0, 0.01).name('Bloom Strength').onChange(() => callbacks.onBloomUpdate?.());
    fMaster.add(GLOW_CONFIG, 'bloomRadius', 0.1, 1.0, 0.01).name('Bloom Radius').onChange(() => callbacks.onBloomUpdate?.());
    fMaster.add(GLOW_CONFIG, 'bloomThreshold', 0.5, 1.0, 0.01).name('Bloom Threshold').onChange(() => callbacks.onBloomUpdate?.());

    const fTree = gui.addFolder('Cherry Tree & Bark');
    fTree.add(GLOW_CONFIG, 'blossomEmissive', 0.0, 0.5, 0.01).name('Blossom Emissive').onChange(() => callbacks.onUpdate?.());
    fTree.add(GLOW_CONFIG, 'barkRim', 0.0, 1.0, 0.02).name('Bark Rim Strength').onChange(() => callbacks.onUpdate?.());
    fTree.add(GLOW_CONFIG, 'sapGlow', 0.0, 1.0, 0.02).name('Sap Vein Glow (0=off)').onChange(() => callbacks.onUpdate?.());
    fTree.add(GLOW_CONFIG, 'pulseAmount', 0.0, 0.1, 0.005).name('Pulse Amount');

    const fAtmosphere = gui.addFolder('Atmosphere & Halos');
    fAtmosphere.add(GLOW_CONFIG, 'haloOpacity', 0.0, 0.3, 0.01).name('Canopy Halo Opacity');
    fAtmosphere.add(GLOW_CONFIG, 'godRays', 0.0, 0.3, 0.01).name('God Rays Opacity');
    fAtmosphere.add(GLOW_CONFIG, 'groundGlow', 0.0, 0.4, 0.01).name('Ground Pink Pool');
    fAtmosphere.add(GLOW_CONFIG, 'moonHalo', 0.1, 0.8, 0.02).name('Moon Halo Max');
  }).catch(e => console.warn('Could not load lil-gui:', e));
}
