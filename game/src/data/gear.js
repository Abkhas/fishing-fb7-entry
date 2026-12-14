// Gear, bait, recipes and charms. Each row is expanded into an object; the
// `stats` keys are read by gearStats() in progression.js:
//   rod:      power, control, reach
//   reel:     retrieve, drag
//   line:     strength
//   hook:     window (seconds), grip
//   livewell: capacity, survival
//   net:      netting
// Bait rows: family ('any' or a family), tierBonus, bite (seconds), hook, note.

const GEAR_ROWS = [
  ['Driftwood Rod', 'rod', 0, { power: 1, control: 1, reach: 0 }, 'The one you were born with.'],
  ['Bamboo Cast Rod', 'rod', 2500, { power: 1.2, control: 1.1, reach: 0 }, 'Springy, forgiving.'],
  ['Coral Wrap Rod', 'rod', 6000, { power: 1.35, control: 1.15, reach: 0 }, 'Coral fibre binds a stiff spine.'],
  ['Glassline Rod', 'rod', 11000, { power: 1.5, control: 1.3, reach: 1 }, 'Reaches the fourth gate.'],
  ['Basalt Rod', 'rod', 18000, { power: 1.7, control: 1.35, reach: 1 }, 'Heavy blank, deep feel.'],
  ['Moonreel Rod', 'rod', 27000, { power: 1.85, control: 1.5, reach: 2 }, 'Silver guides, a long throw.'],
  ['Halocline Rod', 'rod', 38000, { power: 2.0, control: 1.55, reach: 2 }, 'Reads the salt wall.'],
  ['Solstice Rod', 'rod', 52000, { power: 2.2, control: 1.7, reach: 3 }, 'For apex water.'],
  ['Ghostwater Rod', 'rod', 70000, { power: 2.4, control: 1.8, reach: 3 }, 'Black cane, no flex wasted.'],
  ['Tidewrought Rod', 'rod', 150000, { power: 2.75, control: 2.0, reach: 4 }, 'The serpent\'s own spine.'],

  ['Tin Spool Reel', 'reel', 0, { retrieve: 1, drag: 3 }, 'Barely a reel.'],
  ['Brass Reel', 'reel', 3000, { retrieve: 1.15, drag: 4 }, 'Smooth enough.'],
  ['Coral Drag Reel', 'reel', 7500, { retrieve: 1.3, drag: 5 }, 'Five drag notches.'],
  ['Twin Disc Reel', 'reel', 14000, { retrieve: 1.45, drag: 6 }, 'Two discs, no stutter.'],
  ['Moonreel Reel', 'reel', 23000, { retrieve: 1.6, drag: 7 }, 'Turns in the dark.'],
  ['Halocline Winch', 'reel', 34000, { retrieve: 1.75, drag: 8 }, 'Pulls against the wall.'],
  ['Solstice Reel', 'reel', 48000, { retrieve: 1.9, drag: 9 }, 'A fast, hot retrieve.'],
  ['Ghostwater Reel', 'reel', 65000, { retrieve: 2.1, drag: 10 }, 'Silent gearing.'],

  ['Cotton Line', 'line', 0, { strength: 1 }, 'It will part on a big fish.'],
  ['Braided Line', 'line', 2000, { strength: 1.15 }, 'Tighter weave.'],
  ['Coral Line', 'line', 5500, { strength: 1.3 }, 'Abrasion resistant.'],
  ['Basalt Line', 'line', 12000, { strength: 1.5 }, 'Holds under load.'],
  ['Moonreel Line', 'line', 20000, { strength: 1.7 }, 'Pale, nearly invisible.'],
  ['Ghostwater Line', 'line', 42000, { strength: 2.0 }, 'It does not sing when it tightens.'],

  ['Bone Hook', 'hook', 0, { window: 0.55, grip: 1 }, 'A simple J.'],
  ['Bronze Hook', 'hook', 1800, { window: 0.62, grip: 1.1 }, 'Sharper point.'],
  ['Circle Hook', 'hook', 4500, { window: 0.7, grip: 1.25 }, 'Sets in the corner of the mouth.'],
  ['Coral Barb Hook', 'hook', 9000, { window: 0.78, grip: 1.4 }, 'A wide, patient window.'],
  ['Moonreel Hook', 'hook', 16000, { window: 0.86, grip: 1.55 }, 'Holds a running fish.'],
  ['Ghostwater Hook', 'hook', 30000, { window: 0.95, grip: 1.7 }, 'It finds the jaw.'],

  ['Wooden Live-well', 'livewell', 0, { capacity: 4, survival: 1 }, 'A bucket with ambitions.'],
  ['Woven Live-well', 'livewell', 4000, { capacity: 5, survival: 1.08 }, 'Water moves through.'],
  ['Coral Live-well', 'livewell', 8000, { capacity: 6, survival: 1.16 }, 'Cooled by coral.'],
  ['Moonreel Live-well', 'livewell', 15000, { capacity: 7, survival: 1.26 }, 'A moonlit tank.'],
  ['Ghostwater Live-well', 'livewell', 35000, { capacity: 8, survival: 1.4 }, 'Fish forget they are caught.'],

  ['Hand Net', 'net', 0, { netting: 1 }, 'You will lose some at the boat.'],
  ['Long-handle Net', 'net', 2200, { netting: 1.15 }, 'A little more reach.'],
  ['Coral Frame Net', 'net', 5000, { netting: 1.3 }, 'Wide mouth, quick.'],
  ['Moonreel Net', 'net', 11000, { netting: 1.5 }, 'The fish barely feels it.'],
  ['Ghostwater Net', 'net', 28000, { netting: 1.75 }, 'It lands what the line brings.'],
];

export const GEAR = GEAR_ROWS.map(([name, category, price, stats, note]) => ({ name, category, price, stats, note }));

const BAIT_ROWS = [
  ['Bread Ball', 100, 'any', 0, 1.0, 1.0, 'Cheap and universal.'],
  ['Ragworm', 120, 'reef', 0, 0.95, 1.05, 'Wriggles on the hook.'],
  ['Mussel Meat', 160, 'reef', 0.1, 0.9, 1.05, 'Scent carries.'],
  ['Shrimp Tail', 180, 'predator', 0.1, 0.85, 1.12, 'Predators notice.'],
  ['Silver Minnow', 220, 'migratory', 0.15, 0.8, 1.15, 'For the runners.'],
  ['Coral Slime', 240, 'reef', 0.2, 0.9, 1.1, 'Reef fish cannot resist.'],
  ['Squid Strip', 260, 'deep', 0.2, 0.85, 1.15, 'Sinks to the trench.'],
  ['Glow Krill', 300, 'deep', 0.25, 0.8, 1.18, 'Shines in the dark.'],
  ['Ghost Shrimp', 340, 'ghost', 0.3, 0.75, 1.2, 'For the pale ones.'],
  ['Moon Bait', 380, 'ghost', 0.35, 0.7, 1.22, 'Mixed under a full moon.'],
  ['Loud Plug', 200, 'predator', 0.1, 1.1, 1.0, 'Attracts, also scares.'],
  ['Feather Jig', 280, 'migratory', 0.2, 0.9, 1.1, 'A flash in the water.'],
  ['Crab Half', 320, 'reef', 0.25, 0.85, 1.15, 'Grouper candy.'],
  ['Sand Eel', 360, 'predator', 0.3, 0.8, 1.2, 'Long and lively.'],
  ['Deep Squid', 420, 'deep', 0.35, 0.75, 1.25, 'A whole tentacle.'],
  ['Pearl Lure', 460, 'ghost', 0.4, 0.7, 1.25, 'Catches the pale ones.'],
  ['Hot Sauce Bait', 500, 'any', 0.35, 0.65, 1.2, 'Fast bites, any family.'],
  ['Reef Honey', 540, 'reef', 0.4, 0.7, 1.25, 'Sticky and sweet.'],
  ['Tide Tick', 580, 'migratory', 0.45, 0.65, 1.3, 'For a moving tide.'],
  ['Basalt Grub', 620, 'deep', 0.45, 0.7, 1.3, 'Black and fat.'],
  ['Solstice Fly', 680, 'migratory', 0.5, 0.6, 1.35, 'Tied for apex water.'],
  ['Maw Meat', 760, 'deep', 0.55, 0.6, 1.4, 'From something with teeth.'],
  ['Ghost Ink', 820, 'ghost', 0.55, 0.6, 1.4, 'Clouds the water white.'],
  ['Apex Sardine', 900, 'predator', 0.6, 0.55, 1.45, 'Big fish eat little fish.'],
  ['Tide Clock Bait', 980, 'any', 0.5, 0.55, 1.35, 'Works as the tide turns.'],
  ['Serpent Scale', 1200, 'deep', 0.65, 0.55, 1.5, 'It hums faintly.'],
  ['Ledger Bait', 1400, 'any', 0.6, 0.5, 1.5, 'The market smells it from shore.'],
  ['Tidewrought Crumb', 2000, 'ghost', 0.7, 0.5, 1.6, 'A crumb of the serpent.'],
];

export const BAITS = BAIT_ROWS.map(([name, price, family, tierBonus, bite, hook, note]) => ({ name, price, family, tierBonus, bite, hook, note }));

const RECIPE_ROWS = [
  ['Mussel Mash', [['Mussel Meat', 2]], ['Mussel Meat', 4], 'Two mussels become four.'],
  ['Shrimp Bundle', [['Shrimp Tail', 2], ['Ragworm', 1]], ['Shrimp Tail', 4], 'A fatter shrimp tail.'],
  ['Silver Flash', [['Silver Minnow', 2], ['Feather Jig', 1]], ['Feather Jig', 3], 'Feathers stay on longer.'],
  ['Coral Paste', [['Coral Slime', 2], ['Bread Ball', 2]], ['Coral Slime', 4], 'Sticky coral paste.'],
  ['Squid Salt', [['Squid Strip', 2], ['Mussel Meat', 1]], ['Squid Strip', 4], 'Salted for the trench.'],
  ['Glow Mix', [['Glow Krill', 2], ['Squid Strip', 1]], ['Glow Krill', 4], 'The krill keep glowing.'],
  ['Ghost Wash', [['Ghost Shrimp', 2], ['Coral Slime', 1]], ['Ghost Shrimp', 4], 'A pale, quiet bait.'],
  ['Moon Paste', [['Moon Bait', 2], ['Glow Krill', 2]], ['Moon Bait', 5], 'Enough for a night.'],
  ['Loud Plug Twin', [['Loud Plug', 1], ['Coral Paste', 1]], ['Loud Plug', 3], 'Two plugs from one.'],
  ['Hot Batch', [['Hot Sauce Bait', 1], ['Bread Ball', 3]], ['Hot Sauce Bait', 3], 'Three helpings of heat.'],
  ['Honey Pot', [['Reef Honey', 1], ['Coral Slime', 2]], ['Reef Honey', 3], 'A pot of honey.'],
  ['Tidewick', [['Tide Tick', 1], ['Sand Eel', 2]], ['Tide Tick', 3], 'Wicks the tide smell.'],
  ['Basalt Balls', [['Basalt Grub', 1], ['Crab Half', 2]], ['Basalt Grub', 3], 'Three black balls.'],
  ['Solstice Dubbing', [['Solstice Fly', 1], ['Pearl Lure', 1]], ['Solstice Fly', 3], 'Three flies for apex.'],
  ['Maw Minnow', [['Maw Meat', 1], ['Apex Sardine', 2]], ['Apex Sardine', 3], 'Three fat sardines.'],
  ['Ink Cloud', [['Ghost Ink', 1], ['Moon Bait', 1]], ['Ghost Ink', 3], 'Three ink sacs.'],
  ['Serpent Brine', [['Serpent Scale', 1], ['Basalt Grub', 2]], ['Serpent Scale', 2], 'Two humming scales.'],
  ['Ledger Batch', [['Ledger Bait', 1], ['Tide Clock Bait', 1]], ['Ledger Bait', 3], 'Three ledger baits.'],
  ['Tidewrought Dust', [['Tidewrought Crumb', 1], ['Ghost Ink', 2]], ['Tidewrought Crumb', 2], 'Two crumbs of the serpent.'],
  ['Coral Charm Blank', [['Coral Slime', 3], ['Mussel Meat', 2]], ['charm', 'Coral Charm'], 'Crafts a charm.'],
  ['Moon Charm Blank', [['Moon Bait', 3], ['Glow Krill', 2]], ['charm', 'Moon Charm'], 'Crafts a charm.'],
  ['Ghost Charm Blank', [['Ghost Ink', 2], ['Pearl Lure', 2]], ['charm', 'Ghost Charm'], 'Crafts a charm.'],
  ['Tide Charm Blank', [['Tide Tick', 2], ['Coral Slime', 2]], ['charm', 'Tide Charm'], 'Crafts a charm.'],
  ['Apex Charm Blank', [['Serpent Scale', 1], ['Solstice Fly', 2]], ['charm', 'Apex Charm'], 'Crafts a charm.'],
];

export const RECIPES = RECIPE_ROWS.map(([name, needs, output, note]) => ({ name, needs, output: { type: output[0] === 'charm' ? 'charm' : 'bait', name: output[1] }, note }));

const CHARM_ROWS = [
  ['Salt Bead', 800, 'market', 0.03, 'Prices 3% kinder.'],
  ['Tide Stone', 900, 'tideHold', 0.1, 'Gates stay open 10% longer.'],
  ['Coral Ring', 1000, 'rep', 0.1, 'Releases earn 10% more rep.'],
  ['Steady Hand', 1100, 'control', 0.08, 'Tension climbs 8% slower.'],
  ['Quick Bite', 1200, 'bite', 0.08, 'Fish bite 8% faster.'],
  ['Deep Breath', 1300, 'livewell', 0.1, 'Live-well fish survive 10% better.'],
  ['Bright Scale', 1400, 'rare', 0.08, 'Rarer fish 8% more likely.'],
  ['Ghost Bead', 1500, 'ghost', 0.1, 'Ghost fish 10% more likely.'],
  ['Heavy Line', 1600, 'strength', 0.08, 'Line holds 8% more.'],
  ['Fast Retrieve', 1700, 'retrieve', 0.08, 'Reel 8% faster.'],
  ['Wide Hook', 1800, 'window', 0.06, 'Strike window 6% wider.'],
  ['Sera\'s Laugh', 1900, 'rival', 0.05, 'Sera gains 5% less.'],
  ['Ledger Seal', 2000, 'ledger', 0.04, 'Every sale pays 4% more.'],
  ['Reef Heart', 2200, 'rep', 0.15, 'Releases earn 15% more rep.'],
  ['Moon Charm', 2400, 'night', 0.12, 'Night fish 12% more likely.'],
  ['Coral Charm', 2600, 'market', 0.06, 'Prices 6% kinder.'],
  ['Tide Charm', 2800, 'tideHold', 0.18, 'Gates stay open 18% longer.'],
  ['Ghost Charm', 3000, 'ghost', 0.18, 'Ghost fish 18% more likely.'],
  ['Apex Charm', 3400, 'apex', 0.1, 'Apex fish 10% more likely.'],
  ['Net Charm', 3600, 'netting', 0.12, 'Fewer fish lost at the boat.'],
  ['Bait Charm', 3800, 'bait', 0.15, 'Bait lasts 15% longer.'],
  ['Storm Bead', 4000, 'market', 0.08, 'Prices 8% kinder.'],
  ['Deep Charm', 4200, 'deep', 0.12, 'Deep fish 12% more likely.'],
  ['Fast Charm', 4400, 'retrieve', 0.14, 'Reel 14% faster.'],
  ['Calm Charm', 4600, 'control', 0.14, 'Tension climbs 14% slower.'],
  ['Live Charm', 4800, 'livewell', 0.18, 'Live-well fish survive 18% better.'],
  ['Hook Charm', 5000, 'grip', 0.12, 'Hooks hold 12% better.'],
  ['Rival Charm', 5200, 'rival', 0.1, 'Sera gains 10% less.'],
  ['Tide Clock Charm', 5600, 'tideHold', 0.25, 'Gates stay open 25% longer.'],
  ['Market Charm', 6000, 'market', 0.1, 'Prices 10% kinder.'],
  ['Serpent Charm', 7000, 'apex', 0.18, 'Apex fish 18% more likely.'],
  ['Karang Charm', 9000, 'all', 0.06, 'Everything 6% better.'],
];

export const CHARMS = CHARM_ROWS.map(([name, price, stat, value, note]) => ({ name, price, stat, value, note }));
