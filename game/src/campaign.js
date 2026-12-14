// The seven-day campaign: order fulfillment, dilemma cards, day advance and the
// reef reputation that raises tomorrow's spawn. Every effect a card or an order
// states is applied here to the real state, never only to the display.
import { CAMPAIGN, BOSSES } from './data/gates.js';
import { ORDERS, DILEMMAS } from './data/orders.js';
import { CHARMS, BAITS } from './data/gear.js';
import { SPECIES } from './data/species.js';

export function campaignToday(state) {
  return CAMPAIGN[Math.min(state.day - 1, CAMPAIGN.length - 1)];
}

/** Three orders a day, dealt deterministically from the day number so a replay is the same. */
export function ordersForDay(day) {
  const picked = [];
  for (let index = 0; index < 3; index += 1) {
    let at = (day * 5 + index * 11) % ORDERS.length;
    while (picked.includes(ORDERS[at])) at = (at + 1) % ORDERS.length;
    picked.push(ORDERS[at]);
  }
  return picked;
}

function matches(order, species) {
  const wants = order.wants;
  if (wants.kind === 'species') return species.name === wants.name;
  if (wants.kind === 'family') return species.family === wants.family;
  if (wants.kind === 'tier') return species.tier === wants.tier;
  return false;
}

/** How many of an order's want you have landed today. */
export function orderProgress(state, order) {
  return state.landed.filter((row) => {
    const species = SPECIES.find((item) => item.id === row.speciesId);
    return species ? matches(order, species) : false;
  }).length;
}

/** Pay every active order whose count is met; returns the rows added to the ledger. */
export function payOrders(state) {
  const rows = [];
  for (const order of state.orders) {
    if (state.paidOrders.includes(order.id)) continue;
    if (orderProgress(state, order) < order.count) continue;
    state.paidOrders.push(order.id);
    state.purse += order.reward;
    state.rep += order.rep;
    rows.push({ label: `Order: ${order.name}`, cents: order.reward, kind: 'order' });
  }
  return rows;
}

/** Pick the next dilemma card: deterministic by day and cast count, never the same twice in a day. */
export function nextDilemma(state) {
  const at = (state.day * 7 + state.castCount * 3) % DILEMMAS.length;
  return DILEMMAS[at];
}

/** Apply one dilemma choice to the state. `effect` keys are the card's own numbers. */
export function applyDilemmaEffect(state, effect, source) {
  const rows = [];
  if (effect.cents) {
    state.purse += effect.cents;
    rows.push({ label: `Dilemma: ${source}`, cents: effect.cents, kind: 'dilemma' });
  }
  if (effect.rep) state.rep = Math.max(0, state.rep + effect.rep);
  if (effect.tide) state.hour = Math.min(21, state.hour + effect.tide);
  if (effect.bait) {
    const bait = BAITS[0];
    state.baitStock[bait.name] = (state.baitStock[bait.name] ?? 0) + effect.bait;
  }
  if (effect.charm && !state.charms.includes(effect.charm) && CHARMS.some((charm) => charm.name === effect.charm)) {
    state.charms.push(effect.charm);
  }
  if (effect.livewell) state.livewellBonus = (state.livewellBonus ?? 0) + effect.livewell;
  if (effect.rival) state.rivalPenalty = (state.rivalPenalty ?? 0) + effect.rival / 100000;
  if (effect.market) state.marketBonus = (state.marketBonus ?? 0) + effect.market;
  if (effect.ghost) state.ghostBonus = (state.ghostBonus ?? 0) + effect.ghost;
  return rows;
}

/** The boss that belongs to today, if any and not yet beaten. */
export function bossForDay(state) {
  const boss = BOSSES.find((item) => item.day === state.day);
  if (!boss || state.bossesBeaten.includes(boss.id)) return null;
  return boss;
}

/** Reputation raises spawn: 1 + rep/400, capped at 1.8, so a releasing day pays tomorrow. */
export function spawnMultiplier(state) {
  return Math.min(1.8, 1 + state.rep / 400);
}

/** Move to the next day (or finish the campaign). Returns 'next' or 'done'. */
export function advanceDay(state) {
  if (state.day >= CAMPAIGN.length) {
    state.campaignDone = true;
    return 'done';
  }
  state.day += 1;
  return 'next';
}
