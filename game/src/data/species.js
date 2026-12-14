// The 72 fish of the Karang reef: one row per species, expanded into objects by
// speciesFromRows. Every number the game uses about a fish lives here, so the
// journal, the spawn table, the fight model and the market share one source.
//
// Columns, in order:
//   name, tier (1-6), gate (1-8 home reef gate), fromHour, toHour (active window,
//   wraps past midnight when from > to), minKg, maxKg, centsPerKg, stamina,
//   power (1-10), rep (release reputation), vitality (live-well survival 0-1),
//   shape, hue, accent, pattern, family (reef/predator/deep/migratory/ghost),
//   apex (true for a giant).

export const SPECIES_COLUMNS = [
  'name', 'tier', 'gate', 'fromHour', 'toHour', 'minKg', 'maxKg', 'centsPerKg', 'stamina',
  'power', 'rep', 'vitality', 'shape', 'hue', 'accent', 'pattern', 'family', 'apex',
];

const ROWS = [
  // --- Sunleaf Shallows and Coral Steps: tier 1 -------------------------------
  ['Sunleaf Damsel', 1, 1, 5, 21, 0.2, 0.7, 780, 20, 1, 2, 0.92, 'flat', '#e8c25a', '#6f4f24', 'bands', 'reef', false],
  ['Glass Perch', 1, 1, 5, 21, 0.3, 0.9, 860, 22, 1, 2, 0.9, 'torpedo', '#cfe8e4', '#5c8a88', 'plain', 'reef', false],
  ['Thornback Puffer', 1, 1, 6, 20, 0.5, 1.4, 760, 30, 2, 3, 0.8, 'round', '#d9c48b', '#6b5634', 'speckle', 'reef', false],
  ['Copper Wrasse', 1, 1, 5, 21, 0.3, 1.0, 900, 24, 1, 2, 0.88, 'torpedo', '#c97b4a', '#6e3a22', 'stripes', 'reef', false],
  ['Ribbon Pipefish', 1, 1, 6, 19, 0.1, 0.4, 1100, 16, 1, 2, 0.75, 'eel', '#9fd06a', '#4f6e2c', 'bands', 'reef', false],
  ['Sand Dollar Ray', 1, 1, 5, 18, 0.4, 1.2, 820, 26, 2, 3, 0.86, 'ray', '#d8c9a6', '#7b6a48', 'speckle', 'reef', false],
  ['Fiddler Goby', 1, 1, 5, 21, 0.2, 0.5, 700, 18, 1, 2, 0.9, 'torpedo', '#e0b35d', '#7a5a2a', 'spots', 'reef', false],
  ['Bluecheek Snapper', 1, 2, 6, 20, 0.6, 1.8, 980, 28, 2, 3, 0.87, 'round', '#7fb2d8', '#355a7a', 'plain', 'reef', false],
  ['Clown Trigger', 1, 2, 6, 19, 0.4, 1.2, 1050, 26, 2, 3, 0.85, 'flat', '#e8b04b', '#1b1b22', 'spots', 'reef', false],
  ['Sea Bream', 1, 2, 5, 21, 0.5, 1.6, 940, 27, 2, 3, 0.88, 'round', '#c8d6c9', '#536b5e', 'plain', 'reef', false],
  ['Needle Gar', 1, 2, 5, 20, 0.4, 1.1, 880, 24, 2, 3, 0.8, 'eel', '#a9c9b1', '#446052', 'stripes', 'reef', false],
  ['Painted Filefish', 1, 2, 6, 20, 0.3, 0.9, 960, 22, 1, 2, 0.86, 'flat', '#b8d36a', '#566b2c', 'bands', 'reef', false],
  ['Whitecap Mullet', 1, 1, 5, 19, 0.5, 1.9, 740, 30, 2, 3, 0.82, 'torpedo', '#d6dde0', '#6f7f86', 'plain', 'reef', false],
  ['Dusk Cardinal', 1, 1, 17, 21, 0.2, 0.6, 900, 20, 1, 2, 0.9, 'flat', '#d884a2', '#5d2a40', 'plain', 'reef', false],
  ['Kelp Blenny', 1, 2, 5, 21, 0.2, 0.6, 720, 18, 1, 2, 0.9, 'eel', '#8aa66a', '#3f502c', 'speckle', 'reef', false],
  ['Tidepool Sculpin', 1, 1, 5, 18, 0.2, 0.5, 680, 18, 1, 2, 0.88, 'round', '#9a7f61', '#4c3a28', 'speckle', 'reef', false],

  // --- Coral Steps and Kelp Rift: tier 2 -------------------------------------
  ['Coral Steps Grouper', 2, 2, 5, 20, 1.2, 4.2, 1450, 42, 3, 5, 0.8, 'grouper', '#b8644e', '#5c2c22', 'spots', 'reef', false],
  ['Tiger Sweetlips', 2, 2, 6, 20, 1.0, 3.4, 1500, 40, 3, 5, 0.8, 'round', '#e0c46a', '#3a3220', 'stripes', 'reef', false],
  ['Featherfin Lionfish', 2, 3, 7, 21, 0.8, 2.8, 1720, 44, 4, 6, 0.74, 'flat', '#c65d4b', '#f0e6d2', 'bands', 'predator', false],
  ['Razor Tang', 2, 2, 5, 19, 0.6, 2.2, 1260, 36, 3, 4, 0.84, 'flat', '#4d8fd0', '#1d3f66', 'plain', 'reef', false],
  ['Ghost Pipefish', 2, 3, 6, 20, 0.2, 0.8, 1640, 24, 2, 4, 0.7, 'eel', '#c9b8d8', '#5f4a72', 'bands', 'reef', false],
  ['Golden Trevally', 2, 2, 5, 18, 1.4, 5.0, 1540, 52, 4, 6, 0.76, 'torpedo', '#e6c04a', '#6b5320', 'plain', 'migratory', false],
  ['Banded Moray', 2, 3, 8, 21, 1.0, 3.6, 1380, 48, 4, 5, 0.72, 'eel', '#7a8a4a', '#2c3418', 'bands', 'predator', false],
  ['Stonefish', 2, 2, 5, 19, 1.2, 4.0, 1600, 46, 4, 6, 0.78, 'round', '#8a7a5a', '#3c3222', 'speckle', 'predator', false],
  ['Parrot Wrasse', 2, 2, 6, 20, 0.8, 3.0, 1320, 38, 3, 5, 0.82, 'round', '#5fb08a', '#255a44', 'plain', 'reef', false],
  ['Harlequin Shrimpfish', 2, 3, 7, 20, 0.4, 1.4, 1580, 30, 2, 4, 0.76, 'eel', '#e8a0a0', '#7a3a3a', 'bands', 'reef', false],
  ['Saddleback Hogfish', 2, 2, 5, 19, 1.0, 3.4, 1400, 40, 3, 5, 0.8, 'round', '#d08a6a', '#6a3824', 'spots', 'reef', false],
  ['Spotted Eagle Ray', 2, 3, 6, 19, 2.0, 6.0, 1660, 56, 5, 7, 0.72, 'ray', '#b8b8c8', '#4a4a5c', 'spots', 'migratory', false],
  ['Finspot Rabbitfish', 2, 2, 5, 20, 0.8, 2.8, 1280, 36, 3, 4, 0.82, 'flat', '#c8c06a', '#5c5628', 'speckle', 'reef', false],
  ['Vulcan Snapper', 2, 3, 6, 21, 1.2, 4.0, 1520, 46, 4, 5, 0.78, 'round', '#d0604a', '#6a2418', 'plain', 'predator', false],
  ['Kelp Rift Cod', 2, 3, 8, 20, 1.6, 4.8, 1340, 50, 4, 5, 0.74, 'grouper', '#8a9a6a', '#3c4828', 'spots', 'reef', false],
  ['Lantern Bass', 2, 3, 17, 21, 0.6, 2.2, 1480, 34, 3, 4, 0.8, 'round', '#e0c88a', '#6a5428', 'bands', 'reef', false],

  // --- Kelp Rift and Mirror Lagoon: tier 3 -----------------------------------
  ['Kelp Rift Eel', 3, 3, 6, 21, 2.0, 6.5, 2100, 64, 5, 8, 0.66, 'eel', '#6a7a3a', '#28300f', 'speckle', 'predator', false],
  ['Mirror Lagoon Tarpon', 3, 4, 5, 19, 3.0, 9.0, 2400, 78, 6, 9, 0.62, 'torpedo', '#c8d8d4', '#5a6e6a', 'plain', 'migratory', false],
  ['Opaline Grouper', 3, 4, 6, 20, 2.5, 8.0, 2600, 72, 6, 9, 0.66, 'grouper', '#a8c8c0', '#42605a', 'spots', 'reef', false],
  ['Bronze Queenfish', 3, 4, 5, 18, 2.0, 7.0, 2200, 70, 6, 8, 0.64, 'torpedo', '#b88a4a', '#5c3c18', 'plain', 'migratory', false],
  ['Silver Barracuda', 3, 4, 6, 20, 2.5, 8.5, 2300, 82, 7, 9, 0.6, 'eel', '#c8d0d4', '#58646a', 'stripes', 'predator', false],
  ['Lagoon Stingray', 3, 4, 5, 19, 4.0, 11.0, 2050, 74, 6, 8, 0.7, 'ray', '#a08a6a', '#4a3a24', 'spots', 'reef', false],
  ['Coral Trout', 3, 3, 6, 19, 2.0, 6.0, 2500, 66, 5, 8, 0.68, 'grouper', '#e07a5a', '#6a2c1c', 'spots', 'reef', false],
  ['Amberjack', 3, 4, 5, 18, 3.0, 10.0, 2150, 86, 7, 9, 0.58, 'torpedo', '#c8a44a', '#5c4620', 'plain', 'migratory', false],
  ['Ghost Carp', 3, 4, 7, 21, 2.5, 8.0, 2450, 68, 5, 9, 0.62, 'round', '#c8c0a8', '#5a523c', 'plain', 'ghost', false],
  ['Sailfin Snapper', 3, 4, 6, 20, 2.0, 6.5, 2350, 70, 6, 8, 0.66, 'flat', '#d08a5a', '#643620', 'bands', 'reef', false],
  ['Midnight Grunt', 3, 3, 19, 21, 1.5, 5.0, 2250, 62, 5, 7, 0.68, 'round', '#5a6a8a', '#222c40', 'stripes', 'reef', false],
  ['Reef Shark', 3, 4, 6, 20, 5.0, 14.0, 2550, 96, 8, 10, 0.5, 'torpedo', '#8a9aa0', '#3a4448', 'plain', 'predator', false],
  ['Copper Rockfish', 3, 3, 7, 20, 1.8, 5.5, 1980, 58, 5, 7, 0.72, 'grouper', '#c0704a', '#5a3018', 'spots', 'reef', false],
  ['Moon Phase Grouper', 3, 4, 18, 21, 3.0, 9.0, 2700, 80, 6, 10, 0.62, 'grouper', '#8a8ac8', '#3a3a68', 'bands', 'ghost', false],

  // --- Halocline Trench and Moonreel Basalt: tier 4 --------------------------
  ['Halocline Cod', 4, 5, 5, 19, 6.0, 16.0, 3600, 100, 7, 12, 0.5, 'grouper', '#8aa0a8', '#364850', 'spots', 'deep', false],
  ['Moonreel Grouper', 4, 6, 6, 21, 7.0, 18.0, 4200, 110, 8, 13, 0.48, 'grouper', '#a89ac8', '#443a66', 'bands', 'deep', false],
  ['Basalt Wahoo', 4, 6, 5, 18, 6.0, 15.0, 4000, 120, 8, 12, 0.44, 'torpedo', '#8a9aa8', '#2c3842', 'stripes', 'predator', false],
  ['Bluefin Trevally', 4, 5, 5, 19, 5.0, 13.0, 3800, 108, 7, 12, 0.5, 'torpedo', '#4a8ac0', '#1c3a5a', 'plain', 'migratory', false],
  ['Shadow Moray', 4, 6, 18, 21, 5.0, 12.0, 4300, 112, 8, 13, 0.46, 'eel', '#4a4a5a', '#141420', 'speckle', 'deep', false],
  ['Ghost Snapper', 4, 6, 19, 21, 4.0, 10.0, 4500, 100, 7, 14, 0.44, 'round', '#c8d8e0', '#5a6e7a', 'plain', 'ghost', false],
  ['Midnight Marlin', 4, 5, 5, 18, 8.0, 20.0, 4100, 130, 9, 13, 0.4, 'torpedo', '#3a4a6a', '#101828', 'stripes', 'migratory', false],
  ['Deepwater Amberjack', 4, 5, 6, 19, 7.0, 17.0, 3700, 116, 8, 12, 0.46, 'torpedo', '#b89a5a', '#4c3a18', 'plain', 'deep', false],
  ['Lantern Shark', 4, 5, 18, 21, 5.0, 12.0, 3900, 118, 8, 13, 0.42, 'torpedo', '#5a7a8a', '#203440', 'speckle', 'deep', false],
  ['Obsidian Perch', 4, 6, 7, 21, 4.0, 10.0, 4400, 104, 7, 13, 0.44, 'round', '#3a3a48', '#0c0c14', 'plain', 'deep', false],
  ['Solstice Mackerel', 4, 5, 5, 17, 4.0, 11.0, 3500, 114, 8, 11, 0.46, 'torpedo', '#6a9ac0', '#20405a', 'stripes', 'migratory', false],
  ['Pale Hammerhead', 4, 6, 6, 20, 10.0, 24.0, 4600, 140, 9, 14, 0.38, 'torpedo', '#b8c4c8', '#4a565a', 'plain', 'predator', false],

  // --- Solstice Drop: tier 5 apex --------------------------------------------
  ['Grand Coral Grouper', 5, 7, 6, 20, 18.0, 40.0, 7200, 170, 9, 20, 0.3, 'grouper', '#c86a4a', '#5c2414', 'spots', 'deep', true],
  ['Solstice Yellowfin', 5, 7, 5, 18, 16.0, 36.0, 7800, 180, 9, 20, 0.28, 'torpedo', '#e0c04a', '#6a5418', 'plain', 'migratory', true],
  ['Moonreel Marlin', 5, 7, 18, 21, 20.0, 44.0, 8400, 200, 10, 22, 0.24, 'torpedo', '#6a6aa8', '#28284c', 'stripes', 'migratory', true],
  ['Ghostwater Trevally', 5, 7, 6, 21, 15.0, 34.0, 7600, 175, 9, 20, 0.26, 'torpedo', '#9ac8c0', '#36645c', 'plain', 'ghost', true],
  ['Halocline Giant Eel', 5, 7, 19, 21, 18.0, 38.0, 8100, 190, 10, 21, 0.24, 'eel', '#7a8a5a', '#28301a', 'speckle', 'deep', true],
  ['Reefbreaker Shark', 5, 7, 6, 19, 22.0, 48.0, 8600, 210, 10, 22, 0.22, 'torpedo', '#8a9aa0', '#303a3e', 'plain', 'predator', true],
  ['Opal Manta', 5, 7, 5, 19, 20.0, 46.0, 7400, 165, 8, 20, 0.3, 'ray', '#b8c8e8', '#4a5a7a', 'spots', 'migratory', true],
  ['Twilight Swordfish', 5, 7, 18, 21, 24.0, 50.0, 9000, 205, 10, 23, 0.2, 'torpedo', '#8a7aa8', '#322a4a', 'plain', 'migratory', true],
  ['Coral Colossus', 5, 7, 6, 20, 20.0, 42.0, 7800, 185, 9, 21, 0.26, 'grouper', '#d88a5a', '#6a341c', 'spots', 'deep', true],
  ['Silver King Tarpon', 5, 7, 5, 18, 18.0, 38.0, 8200, 195, 10, 21, 0.24, 'torpedo', '#d0dcd8', '#5a6a66', 'plain', 'migratory', true],

  // --- Ghostwater Maw: tier 6 apex -------------------------------------------
  ['Ghostwater Leviathan', 6, 8, 19, 21, 30.0, 60.0, 16000, 240, 10, 30, 0.14, 'eel', '#6a8a8a', '#1c3030', 'plain', 'ghost', true],
  ['Maw Anglerfish', 6, 8, 18, 21, 25.0, 52.0, 15000, 225, 10, 28, 0.16, 'round', '#4a3a3a', '#0c0808', 'speckle', 'deep', true],
  ['Abyssal Coelacanth', 6, 8, 19, 21, 28.0, 58.0, 17500, 235, 10, 30, 0.14, 'grouper', '#5a6a7a', '#1a2430', 'spots', 'deep', true],
  ['Tidewrought Serpent', 6, 8, 19, 21, 32.0, 64.0, 19000, 250, 10, 32, 0.12, 'eel', '#8a9ac8', '#2a345c', 'bands', 'ghost', true],
];

export const SPECIES = ROWS.map((row, index) => {
  const record = { id: `sp-${String(index + 1).padStart(2, '0')}` };
  SPECIES_COLUMNS.forEach((column, at) => {
    record[column] = row[at];
  });
  return record;
});

export const APEX_SPECIES = SPECIES.filter((species) => species.apex);

export function speciesById(id) {
  return SPECIES.find((species) => species.id === id);
}

/** True when the species is active at `hour` (0-24); a window from > to wraps midnight. */
export function speciesActive(species, hour) {
  if (species.fromHour <= species.toHour) return hour >= species.fromHour && hour <= species.toHour;
  return hour >= species.fromHour || hour <= species.toHour;
}
