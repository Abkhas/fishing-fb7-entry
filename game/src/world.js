// The whole game state and the rules that move it: the tide clock, a cast's
// bite, the strike window, the fight hand-off, and the one decision every catch
// asks (sell now, hold in the live-well, release for the reef). The renderer
// reads this state and the UI calls these functions; nothing here touches the
// canvas, so the screenshot scenes can build a state directly.
import { START, TIDE } from './config.js';
import { SPECIES, speciesActive } from './data/species.js';
import { GATES } from './data/gates.js';
import { gateStates, tideHeight } from './tide.js';
import { catchValue, deathChance, holdExpectation, heldValue } from './market.js';
import { gearStats, baitByName, takeBait, charmBonus } from './progression.js';
import { startFight, stepFight, startBossFight } from './fight.js';
import { rivalTotal, rivalSettled } from './rival.js';
import {
  applyDilemmaEffect, bossForDay, campaignToday, nextDilemma, orderProgress,
  ordersForDay, payOrders, spawnMultiplier,
} from './campaign.js';

export const SCREEN = {
  TITLE: 'title', HARBOR: 'harbor', REEF: 'reef', WAIT: 'wait', BITE: 'bite', FIGHT: 'fight',
  CATCH: 'catch', MARKET: 'market', JOURNAL: 'journal', ORDERS: 'orders', GEAR: 'gear',
  MAP: 'map', DILEMMA: 'dilemma', DAY_END: 'day_end', BOSS: 'boss', HELP: 'help', LIVE: 'live',
};

/** A small seeded generator, so a replay of a seed is the same day. */
export function createRandom(seed) {
  let value = seed >>> 0;
  return function random() {
    value = (value + 0x6d2b79f5) >>> 0;
    let t = value;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function createState(seed = 7) {
  const state = {
    seed,
    random: createRandom(seed),
    screen: SCREEN.TITLE,
    day: 1,
    hour: 5,
    purse: START.purse,
    rep: 0,
    owned: {
      rod: 'Driftwood Rod', reel: 'Tin Spool Reel', line: 'Cotton Line',
      hook: 'Bone Hook', livewell: 'Wooden Live-well', net: 'Hand Net',
    },
    charms: [],
    baitStock: { 'Bread Ball': START.baitStock },
    bait: 'Bread Ball',
    livewell: [],
    landed: [],
    ledger: [],
    paidOrders: [],
    orders: ordersForDay(1),
    castCount: 0,
    shopIndex: 0,
    gate: null,
    cast: null,
    fight: null,
    catchRow: null,
    dilemma: null,
    rivalToday: 0,
    rivalAll: 0,
    totalAll: 0,
    totalToday: 0,
    livewellBonus: 0,
    rivalPenalty: 0,
    marketBonus: 0,
    ghostBonus: 0,
    bossesBeaten: [],
    campaignStars: 0,
    campaignDone: false,
    log: [],
    lastBoss: null,
    toast: null,
  };
  state.rivalToday = rivalTotal(state.day, state.hour, state.seed);
  return state;
}

export function statsOf(state) {
  return gearStats(state.owned, state.charms);
}

export function tideBias(state) {
  return campaignToday(state).tideBias + charmBonus(state.charms, 'tideHold') * 0.1;
}

export function gatesNow(state) {
  return gateStates(state.hour, tideBias(state));
}

export function marketMultiplier(state) {
  return campaignToday(state).marketBias * (1 + charmBonus(state.charms, 'market') + (state.marketBonus ?? 0));
}

export function logLine(state, text, kind = 'info') {
  state.log.unshift({ text, kind, hour: state.hour, day: state.day });
  if (state.log.length > 30) state.log.pop();
}

function advanceHour(state, hours) {
  state.hour = Math.min(TIDE.closeHour, state.hour + hours);
  state.rivalToday = rivalTotal(state.day, state.hour, state.seed, state.rivalPenalty);
  rollLivewell(state, hours);
  if (state.hour >= TIDE.closeHour) state.dayOver = true;
}

/** Each held fish may die with its live-well chance over the hours that pass. */
function rollLivewell(state, hours) {
  const survival = statsOf(state).survival * (1 + (state.livewellBonus ?? 0));
  const lost = [];
  state.livewell = state.livewell.filter((fish) => {
    const chance = deathChance(fish.species, hours, survival);
    if (state.random() < chance) {
      lost.push(fish);
      return false;
    }
    return true;
  });
  for (const fish of lost) logLine(state, `A ${fish.species.name} died in the live-well.`, 'bad');
  return lost;
}

export function startDay(state) {
  state.hour = TIDE.openHour;
  state.dayOver = false;
  state.landed = [];
  state.ledger = [];
  state.paidOrders = [];
  state.orders = ordersForDay(state.day);
  state.castCount = 0;
  state.fight = null;
  state.catchRow = null;
  state.rivalToday = rivalTotal(state.day, state.hour, state.seed, state.rivalPenalty);
  state.screen = SCREEN.REEF;
  logLine(state, `Day ${state.day}: ${campaignToday(state).name}.`, 'day');
}

/** Pick a gate to cast at, if it is open. */
export function chooseGate(state, index) {
  const gates = gatesNow(state);
  const gate = gates[index];
  if (!gate || !gate.open) return false;
  state.gate = gate;
  return true;
}

/** Weight for one species in a gate's spawn table: shallower gates mostly small fish. */
function spawnWeight(state, species) {
  const bait = baitByName(state.bait);
  const stats = statsOf(state);
  let weight = 1 / Math.pow(species.tier, 1.35);
  if (species.apex) weight *= 0.16 * (1 + charmBonus(state.charms, 'apex'));
  if (bait) {
    if (bait.family !== 'any' && bait.family === species.family) weight *= 2.4;
    if (species.tier >= 4) weight *= 1 + bait.tierBonus;
  }
  weight *= spawnMultiplier(state);
  if (species.family === 'ghost') weight *= 1 + charmBonus(state.charms, 'ghost') + (state.ghostBonus ?? 0);
  if (species.tier >= 4) weight *= 1 + charmBonus(state.charms, 'rare');
  if (species.family === 'deep') weight *= 1 + charmBonus(state.charms, 'deep');
  if (species.fromHour > species.toHour) weight *= 1 + charmBonus(state.charms, 'night');
  weight *= 1 + stats.reach * 0.02;
  return weight;
}

/** Roll the species for a cast: active at this hour, living at this gate (or one tier below). */
export function rollSpecies(state) {
  const pool = SPECIES.filter((species) => {
    if (!speciesActive(species, state.hour)) return false;
    const gateTier = state.gate.speciesTiers;
    return gateTier.includes(species.tier) || (species.tier === Math.min(...gateTier) - 1 && species.gate <= state.gate.index);
  });
  const usable = pool.length > 0 ? pool : SPECIES.filter((species) => species.gate <= state.gate.index);
  const weights = usable.map((species) => spawnWeight(state, species));
  const total = weights.reduce((sum, weight) => sum + weight, 0);
  let roll = state.random() * total;
  for (let index = 0; index < usable.length; index += 1) {
    roll -= weights[index];
    if (roll <= 0) return usable[index];
  }
  return usable[usable.length - 1];
}

export function rollKg(state, species) {
  const t = Math.pow(state.random(), 1.6);
  const bonus = (spawnMultiplier(state) - 1) * 0.25;
  return Math.round((species.minKg + (species.maxKg - species.minKg) * Math.min(1, t + bonus)) * 100) / 100;
}

/** Begin a cast at the chosen gate: advances the clock half an hour and sets the bite timer. */
export function cast(state) {
  if (!state.gate || state.dayOver) return false;
  if (!takeBait(state)) {
    state.toast = 'Out of bait. Buy more in the harbor.';
    return false;
  }
  advanceHour(state, TIDE.castMinutes / 60);
  state.castCount += 1;
  const species = rollSpecies(state);
  const bait = baitByName(state.bait);
  const delay = (bait ? bait.bite : 1) * (2.4 + state.random() * 2.6);
  state.cast = {
    species,
    kg: rollKg(state, species),
    delay,
    waited: 0,
    window: Math.max(0.3, statsOf(state).window * (bait ? bait.hook : 1)),
    strikeAt: delay,
    strikeLeft: 0,
    early: 0,
    result: null,
  };
  state.screen = SCREEN.WAIT;
  return true;
}

/** The bite happens; open the strike window. */
export function openBite(state) {
  if (!state.cast) return;
  state.cast.strikeLeft = state.cast.window;
  state.screen = SCREEN.BITE;
}

/** The strike button, whenever it is pressed. Early presses spook the fish and cost the bait. */
export function strike(state) {
  const cast = state.cast;
  if (!cast) return 'none';
  if (state.screen === SCREEN.WAIT) {
    cast.early += 1;
    cast.waited = Math.max(0, cast.delay + 1.6);
    state.toast = 'Too early: the fish spooks and the bait is gone.';
    logLine(state, 'Blind strike: the fish spooked.', 'bad');
    state.baitStock[state.bait] = Math.max(0, (state.baitStock[state.bait] ?? 0) - 1);
    return 'early';
  }
  if (state.screen === SCREEN.BITE && cast.strikeLeft > 0) {
    state.fight = startFight(cast.species, cast.kg, statsOf(state), {
      boss: state.pendingBoss ?? null,
    });
    state.fight.gateSeconds *= 1 + charmBonus(state.charms, 'tideHold');
    state.fight.gateMax = state.fight.gateSeconds;
    state.pendingBoss = null;
    state.screen = SCREEN.FIGHT;
    logLine(state, `Hooked: ${cast.species.name}.`, 'good');
    return 'hooked';
  }
  return 'missed';
}

/** Advance the cast timers and the fight by dt seconds; returns notable events. */
export function tick(state, dt, input = { reeling: false, tighten: 0 }) {
  if (state.screen === SCREEN.WAIT) {
    state.cast.waited += dt;
    if (state.cast.waited >= state.cast.delay) openBite(state);
    return;
  }
  if (state.screen === SCREEN.BITE) {
    state.cast.strikeLeft -= dt;
    if (state.cast.strikeLeft <= 0) {
      state.toast = 'It took the bait and left.';
      state.cast = null;
      state.screen = SCREEN.REEF;
    }
    return;
  }
  if (state.screen === SCREEN.FIGHT && state.fight) {
    stepFight(state.fight, dt, input, statsOf(state));
    if (state.fight.over) {
      if (state.fight.result === 'landed') landCatch(state);
      else {
        const what = state.fight.result === 'snapped' ? 'The line snapped.' : state.fight.result === 'gate' ? 'The gate closed.' : 'The hook pulled free.';
        state.toast = what;
        logLine(state, `${what} ${state.fight.species.name} lost.`, 'bad');
        if (state.fight.boss) state.lastBoss = { boss: state.fight.boss.name, result: state.fight.result };
        state.fight = null;
        state.cast = null;
        state.screen = SCREEN.REEF;
      }
    }
  }
}

/** The catch card's numbers, all from the market functions so the card and the ledger agree. */
export function catchNumbers(state, row) {
  const bonuses = { price: charmBonus(state.charms, 'market') + (state.marketBonus ?? 0), ledger: charmBonus(state.charms, 'ledger') };
  const baseValue = catchValue(row.species, row.kg, state.hour, { price: marketMultiplier(state) - 1 });
  const now = Math.round(baseValue * (1 + bonuses.ledger));
  const later = heldValue(row.species, row.kg, state.hour, 2, { price: marketMultiplier(state) - 1 });
  const laterNet = Math.round(later * (1 + bonuses.ledger));
  const survival = statsOf(state).survival * (1 + (state.livewellBonus ?? 0));
  const chance = deathChance(row.species, 2, survival);
  const expected = holdExpectation(row.species, row.kg, state.hour, 2, survival, { price: marketMultiplier(state) - 1 });
  const rep = Math.round(row.species.rep * (1 + charmBonus(state.charms, 'rep')));
  return { now, later: laterNet, chance, expected, rep };
}

function landCatch(state) {
  const fight = state.fight;
  const row = {
    id: `c-${state.day}-${state.castCount}-${state.landed.length + state.livewell.length}`,
    species: fight.species,
    kg: fight.kg,
    caughtHour: state.hour,
    boss: fight.boss ? fight.boss.id : null,
  };
  state.catchRow = row;
  state.fight = null;
  state.cast = null;
  advanceHour(state, 0.15);
  state.screen = SCREEN.CATCH;
}

/** Spend the catch card's decision. `hours` is how long a held fish is projected to wait. */
export function decideCatch(state, decision) {
  const row = state.catchRow;
  if (!row) return null;
  const numbers = catchNumbers(state, row);
  let result = null;
  if (decision === 'sell') {
    state.purse += numbers.now;
    state.ledger.push({ label: `${row.species.name} ${row.kg} kg`, cents: numbers.now, kind: 'sale' });
    state.landed.push({ speciesId: row.species.id, kg: row.kg, cents: numbers.now, how: 'sold' });
    result = { kind: 'sell', cents: numbers.now };
    logLine(state, `Sold ${row.species.name} for ${numbers.now} cents.`, 'good');
  } else if (decision === 'hold') {
    const capacity = statsOf(state).capacity;
    if (state.livewell.length >= capacity) {
      state.toast = 'The live-well is full. Sell or release something first.';
      return null;
    }
    state.livewell.push({ ...row, heldAt: state.hour });
    state.landed.push({ speciesId: row.species.id, kg: row.kg, cents: 0, how: 'held' });
    result = { kind: 'hold' };
    logLine(state, `Held ${row.species.name} in the live-well.`, 'info');
  } else if (decision === 'release') {
    state.rep += numbers.rep;
    result = { kind: 'release', rep: numbers.rep };
    logLine(state, `Released ${row.species.name}: +${numbers.rep} reef rep.`, 'good');
  }
  if (row.boss) {
    state.bossesBeaten.push(row.boss);
    const prize = 22000 + state.day * 3000;
    state.purse += prize;
    state.ledger.push({ label: `Boss: ${row.species.name}`, cents: prize, kind: 'boss' });
    state.rep += 25;
    result = { ...result, bossPrize: prize };
    logLine(state, `Boss landed: ${row.species.name}. The reef pays.`, 'boss');
  }
  state.catchRow = null;
  state.screen = SCREEN.REEF;
  return result;
}

/** Sell every live-well fish at the current hour's price; returns the ledger rows. */
export function sellLivewell(state) {
  const rows = [];
  for (const fish of state.livewell) {
    const value = catchValue(fish.species, fish.kg, state.hour, { price: marketMultiplier(state) - 1 + charmBonus(state.charms, 'market') });
    state.purse += value;
    const row = { label: `Live-well: ${fish.species.name} ${fish.kg} kg`, cents: value, kind: 'sale' };
    state.ledger.push(row);
    rows.push(row);
    state.landed.push({ speciesId: fish.species.id, kg: fish.kg, cents: value, how: 'held-sold' });
  }
  state.livewell = [];
  return rows;
}

/** Release every live-well fish for reputation. */
export function releaseLivewell(state) {
  let rep = 0;
  for (const fish of state.livewell) rep += Math.round(fish.species.rep * (1 + charmBonus(state.charms, 'rep')));
  state.rep += rep;
  state.livewell = [];
  if (rep) logLine(state, `Released the live-well: +${rep} rep.`, 'good');
  return rep;
}

/** Wait one hour: the market moves, the tide rises or falls, held fish may die. */
export function waitHour(state) {
  if (state.hour >= TIDE.closeHour) return;
  advanceHour(state, 1);
  state.rivalToday = rivalTotal(state.day, state.hour, state.seed, state.rivalPenalty);
  logLine(state, `Waited an hour: tide ${tideHeight(state.hour, tideBias(state)).toFixed(2)} m.`, 'info');
}

/** End the day: settle the live-well, pay orders, race Sera, then show the ledger. */
export function endDay(state) {
  if (state.screen === SCREEN.DAY_END) return;
  const settled = sellLivewell(state);
  const orderRows = payOrders(state);
  state.ledger.push(...orderRows);
  const sera = rivalSettled(state.day, state.seed, state.rivalPenalty);
  const player = state.ledger.reduce((sum, row) => sum + row.cents, 0);
  const raceRow = player > sera
    ? { label: `Sera's ghost boat: you beat her by ${player - sera} cents`, cents: Math.round((player - sera) * 0.1), kind: 'rival' }
    : { label: `Sera's ghost boat: she leads by ${sera - player} cents`, cents: 0, kind: 'rival' };
  state.ledger.push(raceRow);
  state.totalToday = state.ledger.reduce((sum, row) => sum + row.cents, 0);
  state.totalAll += state.totalToday;
  state.rivalAll += sera;
  state.campaignStars += state.totalToday >= campaignToday(state).target ? 1 : 0;
  state.screen = SCREEN.DAY_END;
  logLine(state, `Day ${state.day} closed: ${state.totalToday} cents.`, 'day');
}

/** Start the next day (or finish the campaign) after the ledger. */
export function nextDay(state) {
  if (state.day >= 7) {
    state.campaignDone = true;
    state.screen = SCREEN.DAY_END;
    return 'done';
  }
  state.day += 1;
  startDay(state);
  return 'next';
}

/** Trigger a dilemma every fourth cast; returns the card or null. */
export function maybeDilemma(state) {
  if (state.castCount === 0 || state.castCount % 4 !== 0) return null;
  const card = nextDilemma(state);
  state.dilemma = card;
  state.screen = SCREEN.DILEMMA;
  return card;
}

export function chooseDilemma(state, choiceIndex) {
  const card = state.dilemma;
  if (!card) return [];
  const choice = card.choices[choiceIndex];
  const rows = choice ? applyDilemmaEffect(state, choice.effect, card.name) : [];
  state.ledger.push(...rows);
  state.dilemma = null;
  state.screen = SCREEN.REEF;
  return rows;
}

/** The boss for today, if it may be fought: its gate must be open. */
export function availableBoss(state) {
  const boss = bossForDay(state);
  if (!boss) return null;
  const gate = gatesNow(state)[boss.gate - 1];
  return gate && gate.open ? boss : null;
}

/** Start the boss's cast: a short intro, then the fight at the gate. */
export function beginBoss(state) {
  const boss = availableBoss(state);
  if (!boss) return false;
  state.pendingBoss = boss;
  state.gate = gatesNow(state)[boss.gate - 1];
  state.bossIntro = boss;
  state.screen = SCREEN.BOSS;
  return true;
}

export function bossCast(state) {
  const boss = state.bossIntro ?? state.pendingBoss;
  if (!boss) return false;
  state.pendingBoss = boss;
  state.fight = startBossFight(boss.id, statsOf(state));
  if (!state.fight) return false;
  state.fight.gateSeconds *= 1 + charmBonus(state.charms, 'tideHold');
  state.fight.gateMax = state.fight.gateSeconds;
  state.bossIntro = null;
  state.screen = SCREEN.FIGHT;
  advanceHour(state, 0.25);
  return true;
}

export { orderProgress };
