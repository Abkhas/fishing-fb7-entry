// Staged states for the four screenshots. These build a real state (the same
// objects the game uses) with hand-set numbers, then hand it to the same
// renderer the game runs. Nothing is drawn twice: a screenshot is the game.
import { SCREEN, createState, catchNumbers } from './world.js';
import { startFight } from './fight.js';
import { gearStats } from './progression.js';
import { gateStates } from './tide.js';
import { SPECIES, speciesById } from './data/species.js';
import { ordersForDay } from './campaign.js';
import { drawScreen } from './render/index.js';

const byName = (name) => SPECIES.find((species) => species.name === name);

function stateFor(day = 3, hour = 15.5) {
  const state = createState(7);
  state.day = day;
  state.hour = hour;
  state.purse = 412750;
  state.rep = 41;
  state.charms = ['Tide Stone', 'Coral Charm', 'Ledger Seal'];
  state.baitStock = { 'Bread Ball': 6, 'Glow Krill': 4, 'Silver Minnow': 3 };
  state.bait = 'Silver Minnow';
  state.owned = {
    rod: 'Glassline Rod', reel: 'Coral Drag Reel', line: 'Basalt Line',
    hook: 'Bronze Hook', livewell: 'Coral Live-well', net: 'Long-handle Net',
  };
  state.bossesBeaten = ['b1'];
  state.campaignStars = 2;
  state.totalAll = 1284500;
  state.rivalAll = 1102300;
  state.orders = ordersForDay(day);
  state.rivalToday = 216500;
  return state;
}

function heldFish(name, kg, hour) {
  return { id: `h-${name}-${kg}`, species: byName(name), kg, caughtHour: hour - 1, heldAt: hour };
}

function marketShot() {
  const state = stateFor(3, 15.5);
  state.purse = 412750;
  state.totalToday = 579040;
  state.rivalToday = 216500;
  state.ledger = [
    { label: 'Reefbreaker Shark 31.4 kg', cents: 270040, kind: 'sale' },
    { label: 'Coral Trout 6.2 kg', cents: 74380, kind: 'sale' },
    { label: 'Live-well: Moonreel Marlin 18.4 kg', cents: 169200, kind: 'sale' },
    { label: 'Order: The Grouper Run', cents: 45000, kind: 'order' },
    { label: 'Dilemma: The Quiet Buyer', cents: 12000, kind: 'dilemma' },
    { label: 'Sera’s ghost boat: you beat her by $84.20', cents: 8420, kind: 'rival' },
  ];
  state.livewell = [heldFish('Opal Manta', 12.6, 15.5), heldFish('Coral Colossus', 8.4, 14.5)];
  const first = state.orders[0];
  const want = first.wants;
  const match = want.kind === 'species' ? byName(want.name)
    : want.kind === 'family' ? SPECIES.find((species) => species.family === want.family)
      : SPECIES.find((species) => species.tier === want.tier);
  state.landed = [
    { speciesId: match.id, kg: match.minKg, cents: 22000, how: 'sold' },
    { speciesId: match.id, kg: match.maxKg, cents: 31000, how: 'sold' },
  ];
  state.screen = SCREEN.MARKET;
  return state;
}

function fightShot() {
  const state = stateFor(3, 14.0);
  const species = byName('Coral Trout') ?? SPECIES[24];
  const stats = gearStats(state.owned, state.charms);
  const fight = startFight(species, 7.4, stats);
  fight.tension = 64;
  fight.stamina = fight.staminaMax * 0.44;
  fight.distance = fight.distanceMax * 0.57;
  fight.gateSeconds = 34;
  fight.gateMax = 60;
  fight.drag = 3;
  fight.behavior = 'run';
  fight.behaviorLeft = 2.2;
  state.fight = fight;
  state.gate = gateStates(state.hour, 0).find((gate) => gate.open) ?? gateStates(state.hour, 0)[0];
  state.hour = 14.0;
  state.screen = SCREEN.FIGHT;
  return state;
}

function coverShot() {
  const state = stateFor(3, 17.5);
  state.purse = 412750;
  state.rep = 34;
  state.rivalToday = 318400;
  const marlin = byName('Moonreel Marlin');
  state.catchRow = { id: 'cover-1', species: marlin, kg: 36.8, caughtHour: 17.5, boss: null };
  state.catchChoice = 0;
  state.livewell = [heldFish('Opal Manta', 9.2, 16.5)];
  state.ledger = [
    { label: 'Coral Colossus 8.4 kg', cents: 74120, kind: 'sale' },
    { label: 'Order: Reef Watch', cents: 30000, kind: 'order' },
  ];
  state.screen = SCREEN.CATCH;
  return state;
}

function journalShot() {
  const state = stateFor(3, 19.0);
  state.purse = 512300;
  state.rep = 58;
  state.campaignStars = 2;
  state.rivalAll = 1102300;
  const seenNames = [
    'Sunleaf Damsel', 'Bluecheek Snapper', 'Copper Wrasse', 'Coral Trout', 'Halocline Cod',
    'Moonreel Grouper', 'Coral Colossus', 'Reefbreaker Shark', 'Glass Perch', 'Parrot Wrasse',
    'Grand Coral Grouper',
  ];
  state.landed = seenNames.map((name, index) => {
    const species = byName(name);
    return species ? { speciesId: species.id, kg: species.minKg, cents: 1000 + index * 700, how: index % 3 === 0 ? 'held' : 'sold' } : null;
  }).filter(Boolean);
  state.livewell = [heldFish('Moonreel Marlin', 21.2, 18.0)];
  state.fight = { boss: true, phaseIndex: 1 };
  state.screen = SCREEN.JOURNAL;
  return state;
}

const BUILDERS = { cover: coverShot, fight: fightShot, market: marketShot, journal: journalShot };

export const SHOT_NAMES = Object.keys(BUILDERS);

export function shotState(name) {
  const builder = BUILDERS[name] ?? coverShot;
  return builder();
}

export function drawShot(ctx, name, width, height, time = 1.4) {
  const state = shotState(name);
  if (state.screen === SCREEN.CATCH) catchNumbers(state, state.catchRow);
  drawScreen(ctx, state, time, width, height);
}
