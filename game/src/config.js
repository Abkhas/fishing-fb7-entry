// Fixed numbers for KARANG LEDGER: the playfield, the tide clock and the palette.
// The game draws at 1280x720 and is scaled to fit the window, so every layout
// coordinate in the render files is in this space.

export const VIEW = { width: 1280, height: 720 };
export const STEP = 1 / 60;

export const TIDE = {
  openHour: 5,      // 05:00, first light
  closeHour: 21,    // 21:00, end of the fishing day
  castMinutes: 30,  // every cast moves the tide clock half an hour
  cycleHours: 12.4, // a full rise and fall
  low: 0.15,        // metres at the bottom of the tide
  high: 2.65,       // metres at the top
};

export const START = {
  purse: 18000,     // cents: $180
  livewellCapacity: 4,
  baitStock: 12,
  drag: 3,
};

export const RIVAL = {
  name: 'Sera',
  boat: "Sera's ghost boat",
  basePace: 9000,   // cents an hour at the start of the campaign
  paceGrowth: 0.18, // each day her pace grows by this share
};

export const PALETTE = {
  ink: '#08151b',
  night: '#0b1d2a',
  duskSkyTop: '#1b2a55',
  duskSkyMid: '#7a3f6d',
  duskSkyLow: '#e07a5f',
  duskSun: '#ffd9a0',
  seaDeep: '#061b2a',
  seaMid: '#0b3b4a',
  seaLight: '#17606a',
  seaGlow: '#3da0a0',
  foam: '#d9f2ec',
  coral: '#c65d4b',
  coralPink: '#e08a86',
  sand: '#d8b98a',
  gold: '#e8b04b',
  text: '#eef4ee',
  muted: '#9db4b4',
  panel: 'rgba(6, 22, 30, 0.88)',
  panelEdge: 'rgba(120, 200, 190, 0.35)',
  good: '#8fd9a8',
  warn: '#e8b04b',
  bad: '#e06a5a',
  ghost: '#8fd6e8',
};

export const FONT = {
  display: '"Georgia", "Times New Roman", serif',
  body: '"Trebuchet MS", "Segoe UI", sans-serif',
  mono: '"Consolas", "Courier New", monospace',
};
