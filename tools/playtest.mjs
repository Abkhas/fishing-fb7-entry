// Headless playtest: runs the real rules in world.js for a whole campaign,
// fishing, fighting, deciding and closing every day, and checks the books.
// Usage: node tools/playtest.mjs
import {
  SCREEN, createState, startDay, chooseGate, cast, strike, tick, decideCatch,
  sellLivewell, releaseLivewell, endDay, nextDay, chooseDilemma, gatesNow,
  availableBoss, beginBoss, bossCast,
} from '../game/src/world.js';
import { buyGear, buyBait, cycleBait, shopItems } from '../game/src/progression.js';
import { COUNTS, auditTables } from '../game/src/data/counts.js';
import { speciesById } from '../game/src/data/species.js';

const fail = [];
function check(ok, label) {
  if (!ok) fail.push(label);
}

const state = createState(7);
startDay(state);
let landed = 0, lost = 0, early = 0, hooks = 0, days = 0, bosses = 0, bossWins = 0;
const decisions = { sell: 0, hold: 0, release: 0 };

// Play 7 days, or until the clock stamps the last day closed.
for (let guard = 0; guard < 120000 && !state.campaignDone; guard += 1) {
  if (state.screen === SCREEN.DAY_END) {
    endDay(state);
    check(Number.isFinite(state.totalToday), 'totalToday finite');
    const rowSum = state.ledger.reduce((sum, row) => sum + row.cents, 0);
    check(rowSum === state.totalToday, `ledger rows sum to totalToday (${rowSum} vs ${state.totalToday})`);
    days += 1;
    const result = nextDay(state);
    if (result === 'done') break;
    startDay(state);
    continue;
  }
  if (state.screen === SCREEN.DILEMMA && state.dilemma) {
    chooseDilemma(state, guard % state.dilemma.choices.length);
    continue;
  }
  if (state.screen === SCREEN.CATCH && state.catchRow) {
    const pick = ['sell', 'hold', 'release'][guard % 3];
    let numbers = decideCatch(state, pick);
    if (numbers === null) numbers = decideCatch(state, 'sell'); // live-well full: sell instead
    decisions[numbers?.kind ?? 'none'] = (decisions[numbers?.kind ?? 'none'] ?? 0) + 1;
    check(numbers !== null, 'catch decision returns a result');
    check(state.purse >= 0, 'purse never negative');
    continue;
  }
  if (state.screen === SCREEN.FIGHT && state.fight) {
    const fight = state.fight;
    // Read the fish: reel while it rests and the line is not screaming, ease off on a run.
    const tension = fight.tension ?? 0;
    const reeling = fight.behavior !== 'run' && tension < 68;
    tick(state, 0.1, { reeling, tighten: tension > 88 ? -1 : tension < 12 ? 1 : 0 });
    if (state.screen === SCREEN.CATCH) {
      landed += 1;
      if (state.catchRow?.boss) bossWins += 1;
    }
    if (state.screen === SCREEN.REEF && !state.fight) lost += 1;
    continue;
  }
  if (state.screen === SCREEN.WAIT || state.screen === SCREEN.BITE) {
    if (state.screen === SCREEN.WAIT) tick(state, 0.1);
    else {
      const result = strike(state);
      if (result === 'hooked') hooks += 1;
      if (result === 'early') early += 1;
    }
    continue;
  }
  if (state.screen === SCREEN.REEF) {
    if (state.dayOver) {
      endDay(state);
      continue;
    }
    if (availableBoss(state)) {
      bosses += 1;
      beginBoss(state);
      bossCast(state);
      continue;
    }
    // Every fourth cast a dilemma interrupts; it is handled above on the next pass.
    const gates = gatesNow(state);
    const open = gates.findIndex((gate) => gate.open);
    check(open >= 0, 'at least one gate is open during the day');
    if (open < 0) { endDay(state); continue; }
    chooseGate(state, open);
    if (!cast(state)) {
      // Out of bait: buy one more of the cheapest bait and keep going.
      const bait = shopItems(state).find((row) => row.kind === 'bait');
      buyBait(state, bait.bait.name, 1);
      state.bait = bait.bait.name;
      continue;
    }
    // Blind-strike EV check: a blind strike must lose the bait, never hook.
    if (guard % 17 === 0) {
      const baitBefore = state.baitStock[state.bait];
      const result = strike(state);
      check(result === 'early', 'blind strike is early');
      check(state.baitStock[state.bait] === Math.max(0, baitBefore - 1), `blind strike costs the bait (${state.bait} ${baitBefore} -> ${state.baitStock[state.bait]}, result ${result}, screen ${state.screen})`);
      state.cast = null;
      state.screen = SCREEN.REEF;
    }
    continue;
  }
  // Any other screen: step back to the reef so the loop cannot stall.
  state.screen = SCREEN.REEF;
}

check(state.campaignDone, `campaign finishes (stalled on ${state.screen} day ${state.day} hour ${state.hour})`);

// Shop checks.
const shopState = createState(11);
startDay(shopState);
const purseBefore = shopState.purse;
const rows = shopItems(shopState);
check(rows.length > 0, 'shop has rows');
if (rows.length) {
  shopState.shopIndex = 0;
  const gearRow = rows.find((row) => row.kind === 'gear' && row.item.price <= shopState.purse);
  if (gearRow) {
    const bought = buyGear(shopState, gearRow.item.name);
    check(bought, 'bought an affordable gear row');
    check(shopState.purse === purseBefore - gearRow.item.price, 'purse drops by the gear price');
  }
}
const baitRow = rows.find((row) => row.kind === 'bait');
const stockBefore = shopState.baitStock[baitRow.bait.name] ?? 0;
buyBait(shopState, baitRow.bait.name, 1);
check((shopState.baitStock[baitRow.bait.name] ?? 0) >= stockBefore, 'bait stock does not drop when bought');
cycleBait(shopState);
check(shopState.bait, 'bait cycles to a name');

// Data checks.
const audit = auditTables();
check(audit.ok !== false, 'data tables audit');
check(COUNTS.species === 72 && COUNTS.apex === 14, 'species counts');

// Live-well paths.
const wellState = createState(3);
startDay(wellState);
wellState.livewell.push({ species: speciesById('sp-01'), kg: 4, cents: 500, caughtHour: 6 });
const before = wellState.purse;
sellLivewell(wellState);
check(wellState.purse > before, 'selling the live-well pays');

console.log(`days ${days} · landed ${landed} · lost ${lost} · hooks ${hooks} · blind strikes ${early} · bosses ${bosses} won ${bossWins}`);
console.log(`decisions sell ${decisions.sell} hold ${decisions.hold} release ${decisions.release}`);
console.log(`final purse ${state.purse} · totalAll ${state.totalAll} · day ${state.day} · campaignDone ${state.campaignDone}`);
if (fail.length) {
  console.error(`FAIL (${fail.length}):`);
  for (const item of fail) console.error(` - ${item}`);
  process.exit(1);
}
console.log('PASS');
