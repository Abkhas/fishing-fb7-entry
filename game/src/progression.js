// What you own and what it does: gear slots, charms and the bait bag.
// Every stat is a plain multiplier read by the fight, the market and the spawn
// roller, so buying a rod visibly changes the numbers a catch card shows.
import { GEAR, BAITS, CHARMS } from './data/gear.js';

export const SLOTS = ['rod', 'reel', 'line', 'hook', 'livewell', 'net'];

/** Base stat block before any gear or charm. */
const BASE = {
  power: 1, control: 1, reach: 0, retrieve: 1, drag: 3, strength: 1,
  window: 0.55, grip: 1, capacity: 4, survival: 1, netting: 1,
};

function gearByName(name) {
  return GEAR.find((item) => item.name === name);
}

/** The equipped gear's stat block, with every charm's bonus folded in. */
export function gearStats(owned, charms = []) {
  const stats = { ...BASE };
  for (const slot of SLOTS) {
    const item = gearByName(owned[slot]);
    if (!item) continue;
    for (const [key, value] of Object.entries(item.stats)) {
      if (key === 'reach') stats.reach += value;
      else if (key === 'capacity') stats.capacity = value;
      else stats[key] = (stats[key] ?? 1) * value;
    }
  }
  for (const name of charms) {
    const charm = CHARMS.find((item) => item.name === name);
    if (!charm) continue;
    if (charm.stat === 'all') {
      for (const key of ['power', 'control', 'retrieve', 'strength', 'grip', 'survival', 'netting']) stats[key] *= 1 + charm.value;
      stats.window *= 1 + charm.value;
      stats.reach += 1;
    } else if (charm.stat === 'control') stats.control *= 1 + charm.value;
    else if (charm.stat === 'strength') stats.strength *= 1 + charm.value;
    else if (charm.stat === 'retrieve') stats.retrieve *= 1 + charm.value;
    else if (charm.stat === 'window') stats.window *= 1 + charm.value;
    else if (charm.stat === 'grip') stats.grip *= 1 + charm.value;
    else if (charm.stat === 'livewell') stats.survival *= 1 + charm.value;
    else if (charm.stat === 'netting') stats.netting *= 1 + charm.value;
  }
  return stats;
}

/** A named charm bonus (market, rep, rare, ghost, apex, rival, tideHold...), summed over owned charms. */
export function charmBonus(charms, stat) {
  let total = 0;
  for (const name of charms) {
    const charm = CHARMS.find((item) => item.name === name);
    if (!charm) continue;
    if (charm.stat === stat) total += charm.value;
    if (charm.stat === 'all') total += charm.value;
  }
  return total;
}

export function baitByName(name) {
  return BAITS.find((bait) => bait.name === name);
}

export function baitCount(state) {
  return state.baitStock[state.bait] ?? 0;
}

/** Spend one bait of the selected kind; false when the bag is empty. */
export function takeBait(state) {
  const left = baitCount(state);
  if (left <= 0) return false;
  state.baitStock[state.bait] = left - 1;
  return true;
}

/** Bait the harbor sells: the cheap shelf plus anything unlocked by tier. */
export function shopBaits(tierReached = 6) {
  return BAITS.filter((bait) => bait.tierBonus <= 0.15 * tierReached);
}

export function gearForSale(owned, category) {
  return GEAR.filter((item) => item.category === category && !Object.values(owned).includes(item.name));
}

/** The cheapest upgrade on the shelf for one slot, or null. */
export function nextGear(owned, slot) {
  return gearForSale(owned, slot).sort((a, b) => a.price - b.price)[0] ?? null;
}

/** The shop's rows, in the same order the screen draws them and the keys buy them. */
export function shopItems(state) {
  const rows = SLOTS.map((slot) => ({ kind: 'gear', slot, item: nextGear(state.owned, slot) })).filter((row) => row.item);
  for (const bait of BAITS.slice(0, 5)) rows.push({ kind: 'bait', bait });
  return rows;
}

/** Switch to the next bait in the bag that still has some. */
export function cycleBait(state) {
  const names = Object.entries(state.baitStock).filter(([, count]) => count > 0).map(([name]) => name);
  if (names.length === 0) return;
  const at = names.indexOf(state.bait);
  state.bait = names[(at + 1) % names.length];
}

export function buyGear(state, name) {
  const item = gearByName(name);
  if (!item || state.purse < item.price) return false;
  if (Object.values(state.owned).includes(name)) return false;
  state.purse -= item.price;
  state.owned[item.category] = name;
  return true;
}

export function buyBait(state, name, count = 1) {
  const bait = baitByName(name);
  if (!bait) return false;
  const cost = bait.price * count;
  if (state.purse < cost) return false;
  state.purse -= cost;
  state.baitStock[name] = (state.baitStock[name] ?? 0) + count;
  return true;
}

export function buyCharm(state, name) {
  const charm = CHARMS.find((item) => item.name === name);
  if (!charm || state.purse < charm.price || state.charms.includes(name)) return false;
  state.purse -= charm.price;
  state.charms.push(name);
  return true;
}
