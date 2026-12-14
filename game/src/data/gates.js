// The eight reef gates, the five boss fish and the seven-day campaign.
// A gate opens when the tide is at least its `minTide` metres; its depth also
// sets what lives there, and its current makes a hooked fish pull harder.

export const GATES = [
  { id: 'g1', name: 'Sunleaf Shallows', minTide: 0, current: 0.9, color: '#e8c25a', speciesTiers: [1], note: 'Nursery flats. Always open.' },
  { id: 'g2', name: 'Coral Steps', minTide: 0.6, current: 1.0, color: '#e08a86', speciesTiers: [1, 2], note: 'Terraced coral heads.' },
  { id: 'g3', name: 'Kelp Rift', minTide: 1.0, current: 1.1, color: '#8aa66a', speciesTiers: [2, 3], note: 'Cold green water in the cleft.' },
  { id: 'g4', name: 'Mirror Lagoon', minTide: 1.4, current: 0.8, color: '#9ac8c0', speciesTiers: [3], note: 'Still water, skittish fish.' },
  { id: 'g5', name: 'Halocline Trench', minTide: 1.7, current: 1.3, color: '#4a8ac0', speciesTiers: [3, 4], note: 'A wall of salt water.' },
  { id: 'g6', name: 'Moonreel Basalt', minTide: 2.0, current: 1.4, color: '#a89ac8', speciesTiers: [4], note: 'Black rock, silver fish.' },
  { id: 'g7', name: 'Solstice Drop', minTide: 2.25, current: 1.6, color: '#e0c04a', speciesTiers: [5], note: 'Apex water at high tide.' },
  { id: 'g8', name: 'Ghostwater Maw', minTide: 2.45, current: 1.8, color: '#6a8a8a', speciesTiers: [6], note: 'Only at the top of the tide.' },
];

// Five bosses, each with phases: at each `below` share of its HP the next phase
// starts, changing its stamina drain, tension pressure and how long its gate stays open.
export const BOSSES = [
  {
    id: 'b1', name: 'The Old Keeper', species: 'Grand Coral Grouper', day: 2, gate: 4, hp: 900,
    phases: [
      { below: 1.0, name: 'Sounding', drain: 0.7, pressure: 0.8, runGap: 4.2 },
      { below: 0.62, name: 'First Run', drain: 1.0, pressure: 1.15, runGap: 3.0 },
      { below: 0.28, name: 'Last Holding', drain: 1.5, pressure: 1.5, runGap: 1.9 },
    ],
  },
  {
    id: 'b2', name: 'Silver King', species: 'Silver King Tarpon', day: 3, gate: 5, hp: 1200,
    phases: [
      { below: 1.0, name: 'Grey Water', drain: 0.8, pressure: 0.9, runGap: 3.8 },
      { below: 0.66, name: 'Skyward', drain: 1.15, pressure: 1.25, runGap: 2.6 },
      { below: 0.3, name: 'The Long Burn', drain: 1.6, pressure: 1.6, runGap: 1.6 },
    ],
  },
  {
    id: 'b3', name: 'Moonreel Bride', species: 'Moonreel Marlin', day: 4, gate: 6, hp: 1500,
    phases: [
      { below: 1.0, name: 'Blue Dark', drain: 0.8, pressure: 1.0, runGap: 3.5 },
      { below: 0.6, name: 'Bride Runs', drain: 1.25, pressure: 1.35, runGap: 2.3 },
      { below: 0.25, name: 'Bleeding Moon', drain: 1.7, pressure: 1.7, runGap: 1.4 },
    ],
  },
  {
    id: 'b4', name: 'Halocline Widow', species: 'Halocline Giant Eel', day: 5, gate: 7, hp: 1800,
    phases: [
      { below: 1.0, name: 'The Wall', drain: 0.9, pressure: 1.0, runGap: 3.2 },
      { below: 0.58, name: 'Coil', drain: 1.3, pressure: 1.4, runGap: 2.1 },
      { below: 0.22, name: 'Widow\'s Turn', drain: 1.8, pressure: 1.8, runGap: 1.3 },
    ],
  },
  {
    id: 'b5', name: 'The Tidewrought', species: 'Tidewrought Serpent', day: 7, gate: 8, hp: 2400,
    phases: [
      { below: 1.0, name: 'Nine Fathoms', drain: 0.9, pressure: 1.05, runGap: 3.0 },
      { below: 0.7, name: 'Maw Open', drain: 1.35, pressure: 1.5, runGap: 2.0 },
      { below: 0.42, name: 'Ledger Burning', drain: 1.7, pressure: 1.75, runGap: 1.5 },
      { below: 0.18, name: 'Last Tide', drain: 2.1, pressure: 2.1, runGap: 1.1 },
    ],
  },
];

// Seven days of campaign. `target` is the cents the day ledger must reach to
// advance; the last day is the Tidewrought's. Modifiers are real multipliers.
export const CAMPAIGN = [
  { day: 1, name: 'First Light', target: 12000, tideBias: 0.0, marketBias: 1.0, note: 'Learn the reef. Sera is still yawning.' },
  { day: 2, name: 'Neap Water', target: 22000, tideBias: -0.15, marketBias: 1.0, note: 'A low tide all day: high gates stay shut.' },
  { day: 3, name: 'Sera Wakes', target: 34000, tideBias: 0.05, marketBias: 1.05, note: 'The ghost boat picks up its pace.' },
  { day: 4, name: 'Spring Tide', target: 48000, tideBias: 0.18, marketBias: 1.0, note: 'Big water. The Maw may open.' },
  { day: 5, name: 'Red Market', target: 64000, tideBias: 0.0, marketBias: 0.86, note: 'Prices sag: the fleet is glutted.' },
  { day: 6, name: 'Hollow Moon', target: 82000, tideBias: 0.1, marketBias: 1.08, note: 'Ghost fish feed in the dark.' },
  { day: 7, name: 'The Tidewrought', target: 110000, tideBias: 0.22, marketBias: 1.1, note: 'The serpent comes to settle the ledger.' },
];
