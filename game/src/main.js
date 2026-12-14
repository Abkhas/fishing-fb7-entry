// The playable page: canvas sizing, keys and pointer, the frame loop, and the
// run save. All rules live in world.js; this file only turns input into calls
// and hands the state to the renderer.
import {
  SCREEN, createState, startDay, chooseGate, cast, strike, tick, decideCatch,
  sellLivewell, releaseLivewell, waitHour, endDay, nextDay, maybeDilemma,
  chooseDilemma, beginBoss, bossCast, availableBoss,
} from './world.js';
import { drawScreen } from './render/index.js';
import { catchOptionRects, gateIndexAt } from './render/screens.js';
import { dilemmaChoiceRects } from './render/panels.js';
import { saveRun, loadRun } from './save.js';
import { buyGear, buyBait, cycleBait, shopItems } from './progression.js';
import { sfx } from './audio.js';
import { speciesById } from './data/species.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
let state = createState(7);
let time = 0;
let last = performance.now();
let tighten = 0;
const held = new Set();
let lastToast = null;
let toastAt = 0;

const saved = loadRun();
if (saved) state = restore(saved);

function restore(data) {
  const next = createState(data.seed ?? 7);
  for (const key of ['purse', 'rep', 'owned', 'charms', 'baitStock', 'bait', 'bossesBeaten', 'campaignStars', 'campaignDone', 'totalAll', 'rivalAll']) {
    if (data[key] !== undefined) next[key] = data[key];
  }
  next.day = data.day ?? 1;
  next.livewell = (data.livewell ?? []).map((fish) => ({ ...fish, species: speciesById(fish.speciesId) })).filter((fish) => fish.species);
  startDay(next);
  return next;
}

function resize() {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = Math.round(window.innerWidth * dpr);
  canvas.height = Math.round(window.innerHeight * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

window.addEventListener('resize', resize);
resize();

function beginRun() {
  startDay(state);
}

function goMarket() {
  state.screen = SCREEN.MARKET;
}

/** Buy the highlighted harbor-shop row; the row list is shared with the painter. */
function buyShopRow() {
  const items = shopItems(state);
  const index = Math.max(0, Math.min(state.shopIndex ?? 0, items.length - 1));
  const row = items[index];
  if (!row) return;
  if (row.kind === 'gear') {
    if (buyGear(state, row.item.name)) {
      state.toast = `Bought ${row.item.name}.`;
      saveRun(state);
    } else state.toast = `Need ${row.item.price} cents for ${row.item.name}.`;
  } else if (row.kind === 'bait') {
    if (buyBait(state, row.bait.name, 1)) {
      state.bait = row.bait.name;
      state.toast = `Bought ${row.bait.name}. Now fishing with it.`;
      saveRun(state);
    } else state.toast = `Need ${row.bait.price} cents for ${row.bait.name}.`;
  }
}

function backToReef() {
  state.screen = SCREEN.REEF;
  state.dilemma = null;
}

function onReefEnter() {
  if (state.dayOver) {
    endDay(state);
    saveRun(state);
    return;
  }
  if (state.gate) cast(state);
}

function press(code, key) {
  if (state.screen === SCREEN.TITLE) {
    if (code === 'Enter' || code === 'Space') beginRun();
    return;
  }

  if (code === 'Escape') {
    if ([SCREEN.HARBOR, SCREEN.MARKET, SCREEN.JOURNAL, SCREEN.GEAR, SCREEN.MAP, SCREEN.HELP, SCREEN.ORDERS, SCREEN.LIVE, SCREEN.BOSS].includes(state.screen)) backToReef();
    return;
  }

  if (state.screen === SCREEN.GEAR) {
    if (code === 'ArrowUp') { state.shopIndex = Math.max(0, (state.shopIndex ?? 0) - 1); return; }
    if (code === 'ArrowDown') { state.shopIndex = Math.min(shopItems(state).length - 1, (state.shopIndex ?? 0) + 1); return; }
    if (code === 'Enter') { buyShopRow(); return; }
  }
  if (code === 'KeyV' && [SCREEN.REEF, SCREEN.HARBOR, SCREEN.GEAR].includes(state.screen)) {
    cycleBait(state);
    state.toast = `Bait: ${state.bait}.`;
    return;
  }

  const digit = /^Digit([1-9])$/.exec(code);
  if (digit) {
    const index = Number(digit[1]) - 1;
    if (state.screen === SCREEN.REEF) {
      if (chooseGate(state, index)) { /* selected */ }
    } else if (state.screen === SCREEN.CATCH) {
      decideCatch(state, ['sell', 'hold', 'release'][index]);
      saveRun(state);
      maybeDilemma(state);
    } else if (state.screen === SCREEN.DILEMMA) {
      chooseDilemma(state, index);
      saveRun(state);
    }
    return;
  }

  switch (code) {
    case 'Enter':
      if (state.screen === SCREEN.REEF) onReefEnter();
      else if (state.screen === SCREEN.WAIT || state.screen === SCREEN.BITE) strike(state);
      else if (state.screen === SCREEN.BOSS) bossCast(state);
      else if (state.screen === SCREEN.DAY_END) { nextDay(state); saveRun(state); }
      else if ([SCREEN.HARBOR, SCREEN.MARKET, SCREEN.JOURNAL, SCREEN.MAP, SCREEN.HELP, SCREEN.ORDERS, SCREEN.LIVE].includes(state.screen)) backToReef();
      break;
    case 'Space':
      if (state.screen === SCREEN.WAIT || state.screen === SCREEN.BITE) strike(state);
      break;
    case 'KeyM': goMarket(); break;
    case 'KeyJ': state.screen = SCREEN.JOURNAL; break;
    case 'KeyC': state.screen = SCREEN.MAP; break;
    case 'KeyG': case 'KeyH1': state.screen = SCREEN.GEAR; break;
    case 'KeyH': state.screen = SCREEN.HELP; break;
    case 'KeyO': state.screen = SCREEN.ORDERS; break;
    case 'KeyB':
      if (state.screen === SCREEN.REEF && availableBoss(state)) beginBoss(state);
      break;
    case 'KeyW':
      if (state.screen === SCREEN.MARKET) { waitHour(state); saveRun(state); }
      break;
    case 'KeyS':
      if (state.screen === SCREEN.MARKET) { sellLivewell(state); saveRun(state); }
      break;
    case 'KeyR':
      if (state.screen === SCREEN.MARKET) { releaseLivewell(state); saveRun(state); }
      break;
    case 'KeyA':
      if (state.screen === SCREEN.FIGHT) tighten -= 1;
      break;
    case 'KeyD':
      if (state.screen === SCREEN.FIGHT) tighten += 1;
      break;
    default:
      break;
  }
}

window.addEventListener('keydown', (event) => {
  if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(event.code)) event.preventDefault();
  held.add(event.code);
  if (event.repeat) return;
  press(event.code, event.key);
});

window.addEventListener('keyup', (event) => held.delete(event.code));

function pointerAction(mx, my) {
  if (state.screen === SCREEN.TITLE) { beginRun(); return; }
  if (state.screen === SCREEN.REEF) {
    const index = gateIndexAt(window.innerWidth, window.innerHeight, mx, my);
    if (index >= 0 && chooseGate(state, index)) {
      if (state.gate && state.gate.open) cast(state);
    }
    return;
  }
  if (state.screen === SCREEN.WAIT || state.screen === SCREEN.BITE) { strike(state); return; }
  if (state.screen === SCREEN.CATCH) {
    const rects = catchOptionRects(window.innerWidth, window.innerHeight);
    const index = rects.findIndex((rect) => mx >= rect.x && mx <= rect.x + rect.w && my >= rect.y && my <= rect.y + rect.h);
    if (index >= 0) { decideCatch(state, ['sell', 'hold', 'release'][index]); saveRun(state); maybeDilemma(state); }
    return;
  }
  if (state.screen === SCREEN.DILEMMA && state.dilemma) {
    const rects = dilemmaChoiceRects(window.innerWidth, window.innerHeight, state.dilemma.choices.length);
    const index = rects.findIndex((rect) => mx >= rect.x && mx <= rect.x + rect.w && my >= rect.y && my <= rect.y + rect.h);
    if (index >= 0) { chooseDilemma(state, index); saveRun(state); }
    return;
  }
  if (state.screen === SCREEN.DAY_END) { nextDay(state); saveRun(state); return; }
  if (state.screen === SCREEN.BOSS) bossCast(state);
}

canvas.addEventListener('pointerdown', (event) => {
  held.add('Mouse');
  const rect = canvas.getBoundingClientRect();
  pointerAction(event.clientX - rect.left, event.clientY - rect.top);
});
window.addEventListener('pointerup', () => held.delete('Mouse'));

function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  time += dt;

  if (state.toast !== lastToast) {
    lastToast = state.toast;
    toastAt = now + 2600;
  } else if (state.toast && now > toastAt) {
    state.toast = null;
    lastToast = null;
  }

  const screenBefore = state.screen;
  if (state.screen === SCREEN.WAIT || state.screen === SCREEN.BITE || state.screen === SCREEN.FIGHT) {
    const fightRef = state.fight;
    tick(state, dt, { reeling: held.has('Space') || held.has('Mouse'), tighten });
    tighten = 0;
    if (screenBefore === SCREEN.WAIT && state.screen === SCREEN.BITE) sfx.bite();
    if (fightRef && fightRef.over) {
      if (fightRef.result === 'landed') { sfx.land(); saveRun(state); } else sfx.snap();
    }
  }

  drawScreen(ctx, state, time, window.innerWidth, window.innerHeight);
  requestAnimationFrame(frame);
}

requestAnimationFrame(frame);
