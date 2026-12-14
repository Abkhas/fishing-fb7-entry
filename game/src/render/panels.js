// The panel screens: the day ledger with the market and orders, the species
// journal with the boss card and campaign track, the harbor shop, the dilemma
// card, the day-end summary and the help page. Every number comes from the
// state or from the data tables, so a screenshot can be checked by hand.
import { drawFish } from './fish.js';
import { panel } from './scene.js';
import {
  TONE, chip, heading, meter, money, optionButton, row, serif, text, wrap, mono,
} from './ui.js';
import { frame, footer, specStrip, scaleFor } from './screens.js';
import { SPECIES } from '../data/species.js';
import { BOSSES, CAMPAIGN } from '../data/gates.js';
import { BAITS, CHARMS } from '../data/gear.js';
import { ORDERS } from '../data/orders.js';
import { COUNTS, SPEC_LINE } from '../data/counts.js';
import { orderProgress, campaignToday } from '../campaign.js';
import { catchValue, deathChance, heldValue } from '../market.js';
import { statsOf, marketMultiplier } from '../world.js';
import { shopItems } from '../progression.js';

export function drawMarket(ctx, state, t, w, h) {
  const s = frame(ctx, state, w, h, { reefTop: 0.58 });
  const leftX = w * 0.045;
  const leftW = w * 0.47;
  const top = h * 0.13;
  const leftH = h * 0.7;
  panel(ctx, leftX, top, leftW, leftH, { inner: true });
  text(ctx, `DAY ${state.day} LEDGER`, leftX + 18 * s, top + 26 * s, { size: 9 * s, color: TONE.gold, letterSpacing: 2 });
  serif(ctx, 'Every row adds up.', leftX + 18 * s, top + 50 * s, { size: 20 * s, weight: 600, color: TONE.white });
  text(ctx, 'open 05:00 · close 21:00 · prices decay every hour', leftX + 18 * s, top + 68 * s, { size: 9.5 * s, color: TONE.dim });

  const rows = state.ledger.length > 0 ? state.ledger : SAMPLE_ROWS(state);
  const listTop = top + 92 * s;
  const rowH = 22 * s;
  const maxRows = Math.floor((leftH - 160 * s) / rowH);
  rows.slice(0, maxRows).forEach((entry, index) => {
    const y = listTop + index * rowH;
    if (index % 2 === 0) {
      ctx.fillStyle = 'rgba(255,255,255,0.03)';
      ctx.fillRect(leftX + 14 * s, y - 13 * s, leftW - 28 * s, rowH - 3 * s);
    }
    text(ctx, entry.label, leftX + 20 * s, y, { size: 10 * s, color: entry.kind === 'rival' ? TONE.coral : TONE.ink });
    text(ctx, money(entry.cents), leftX + leftW - 20 * s, y, { size: 10.5 * s, align: 'right', family: 'ui-monospace, monospace', color: entry.cents > 0 ? TONE.good : TONE.dim });
  });
  if (rows.length > maxRows) text(ctx, `+ ${rows.length - maxRows} more rows`, leftX + 20 * s, listTop + maxRows * rowH, { size: 9 * s, color: TONE.faint });

  const sum = rows.reduce((total, entry) => total + entry.cents, 0);

  // Where the day's money came from, one line per kind: the same rows, grouped, so the
  // panel's empty space still adds up to the same total.
  if (maxRows - rows.length >= 6) {
    const groups = new Map();
    for (const entry of rows) {
      const group = groups.get(entry.kind) ?? { count: 0, cents: 0 };
      group.count += 1;
      group.cents += entry.cents;
      groups.set(entry.kind, group);
    }
    const names = { sale: 'SALES', order: 'ORDERS', dilemma: 'DILEMMAS', rival: 'RIVAL BONUS', boss: 'BOSSES' };
    const groupY = listTop + rows.length * rowH + 26 * s;
    text(ctx, 'WHERE IT CAME FROM', leftX + 20 * s, groupY, { size: 8.5 * s, color: TONE.gold, letterSpacing: 1.4 });
    [...groups.entries()].forEach(([kind, group], index) => {
      const y = groupY + 20 * s + index * 18 * s;
      text(ctx, `${names[kind] ?? kind.toUpperCase()} · ${group.count} ${group.count === 1 ? 'row' : 'rows'}`, leftX + 20 * s, y, { size: 9.6 * s, color: TONE.dim });
      text(ctx, money(group.cents), leftX + leftW - 20 * s, y, { size: 9.6 * s, align: 'right', family: 'ui-monospace, monospace', color: kind === 'rival' ? TONE.coral : TONE.teal });
    });
    const grouped = [...groups.values()].reduce((total, group) => total + group.cents, 0);
    text(ctx, grouped === sum ? `${rows.length} rows · every kind adds to ${money(sum)}` : `check: kinds add to ${money(grouped)}`, leftX + 20 * s, groupY + 20 * s + groups.size * 18 * s + 8 * s, { size: 9 * s, color: grouped === sum ? TONE.good : TONE.bad });
  }
  const totalY = top + leftH - 58 * s;
  ctx.strokeStyle = 'rgba(240,200,140,0.35)';
  ctx.beginPath();
  ctx.moveTo(leftX + 18 * s, totalY - 20 * s);
  ctx.lineTo(leftX + leftW - 18 * s, totalY - 20 * s);
  ctx.stroke();
  text(ctx, `SUM OF ${rows.length} ROWS`, leftX + 20 * s, totalY, { size: 10 * s, weight: 700, color: TONE.gold, letterSpacing: 1.2 });
  serif(ctx, money(sum), leftX + leftW - 20 * s, totalY, { size: 24 * s, weight: 700, color: TONE.white, align: 'right', family: 'ui-monospace, monospace' });
  text(ctx, `purse ${money(state.purse)} · today ${money(state.totalToday || sum)} · all days ${money(state.totalAll + (state.totalToday || sum))}`, leftX + 20 * s, totalY + 20 * s, { size: 9 * s, color: TONE.faint });

  // Orders.
  const rightX = w * 0.535;
  const rightW = w * 0.425;
  panel(ctx, rightX, top, rightW, h * 0.3, { inner: true });
  heading(ctx, 'ORDERS ON THE BOARD', rightX + 16 * s, top + 26 * s, rightW - 32 * s);
  state.orders.forEach((order, index) => {
    const y = top + 52 * s + index * 54 * s;
    const progress = orderProgress(state, order);
    const met = progress >= order.count;
    text(ctx, order.name, rightX + 16 * s, y, { size: 11 * s, weight: 600, color: met ? TONE.good : TONE.ink });
    text(ctx, money(order.reward), rightX + rightW - 16 * s, y, { size: 11 * s, align: 'right', family: 'ui-monospace, monospace', color: TONE.gold });
    text(ctx, `${order.wantText} · ${Math.min(progress, order.count)}/${order.count} landed`, rightX + 16 * s, y + 15 * s, { size: 9 * s, color: TONE.dim });
    meter(ctx, rightX + 16 * s, y + 22 * s, rightW - 32 * s, 5 * s, progress / order.count, { color: met ? TONE.good : TONE.teal });
  });

  // Live-well.
  const wellY = top + h * 0.32;
  panel(ctx, rightX, wellY, rightW, h * 0.38, { inner: true });
  const stats = statsOf(state);
  heading(ctx, `LIVE-WELL ${state.livewell.length}/${stats.capacity}`, rightX + 16 * s, wellY + 26 * s, rightW - 32 * s);
  text(ctx, `survival +${Math.round(stats.survival * 100)}% · held fish die on the clock`, rightX + 16 * s, wellY + 44 * s, { size: 9 * s, color: TONE.dim });
  if (state.livewell.length === 0) {
    text(ctx, 'Empty. A held fish waits for a better price.', rightX + 16 * s, wellY + 68 * s, { size: 10 * s, color: TONE.faint });
  }
  state.livewell.slice(0, 4).forEach((fish, index) => {
    const y = wellY + 66 * s + index * 26 * s;
    text(ctx, `${fish.species.name} ${fish.kg.toFixed(1)} kg`, rightX + 16 * s, y, { size: 10 * s });
    const value = catchValue(fish.species, fish.kg, state.hour, { price: marketMultiplier(state) - 1 });
    const risk = deathChance(fish.species, 1, stats.survival);
    text(ctx, `${money(value)} · ${Math.round(risk * 100)}%/h`, rightX + rightW - 16 * s, y, { size: 9.5 * s, align: 'right', family: 'ui-monospace, monospace', color: risk > 0.3 ? TONE.bad : TONE.gold });
  });
  text(ctx, 'GEAR', rightX + 16 * s, wellY + 160 * s, { size: 8 * s, color: TONE.gold, letterSpacing: 1.4 });
  text(ctx, `${state.owned.rod} · ${state.owned.reel}`, rightX + 56 * s, wellY + 160 * s, { size: 8.6 * s, color: TONE.ink });
  text(ctx, `${state.owned.line} · ${state.owned.net}`, rightX + 56 * s, wellY + 174 * s, { size: 8.6 * s, color: TONE.dim });
  text(ctx, '[S] sell all   [R] release all   [W] wait 1 h', rightX + 16 * s, wellY + h * 0.38 - 16 * s, { size: 9 * s, color: TONE.gold, letterSpacing: 0.5 });

  // Price ticker.
  const tickY = h * 0.86;
  panel(ctx, w * 0.045, tickY, w * 0.915, 40 * s);
  text(ctx, 'REEF MARKET', w * 0.045 + 14 * s, tickY + 16 * s, { size: 8 * s, color: TONE.gold, letterSpacing: 1.4 });
  const movers = SPECIES.slice(2, 8);
  movers.forEach((species, index) => {
    const x = w * 0.045 + 110 * s + index * (w * 0.915 - 124 * s) / 6;
    const value = catchValue(species, species.minKg, state.hour, { price: marketMultiplier(state) - 1 });
    const base = catchValue(species, species.minKg, 5, { price: marketMultiplier(state) - 1 });
    const down = value < base;
    text(ctx, species.name, x, tickY + 15 * s, { size: 8.6 * s, color: TONE.ink });
    text(ctx, `${money(value)} ${down ? '▼' : '▲'}`, x, tickY + 29 * s, { size: 9 * s, family: 'ui-monospace, monospace', color: down ? TONE.bad : TONE.good });
  });
  footer(ctx, w, h, 'ENTER back · W wait an hour · S sell the live-well · R release it · prices decay with the hour');
}

function SAMPLE_ROWS(state) {
  return [
    { label: 'No sales yet today: cast, land, decide.', cents: 0, kind: 'info' },
    { label: `Start purse carried in`, cents: state.purse, kind: 'info' },
  ];
}

export function drawJournal(ctx, state, t, w, h) {
  const s = frame(ctx, state, w, h, { reefTop: 0.6 });
  const leftX = w * 0.045;
  const leftW = w * 0.62;
  const top = h * 0.13;
  const leftH = h * 0.7;
  panel(ctx, leftX, top, leftW, leftH, { inner: true });
  text(ctx, 'SPECIES JOURNAL', leftX + 16 * s, top + 24 * s, { size: 9 * s, color: TONE.gold, letterSpacing: 2 });
  const seen = new Set([
    ...state.landed.map((rowData) => rowData.speciesId),
    ...state.livewell.map((fish) => fish.species.id),
    ...(state.catchRow ? [state.catchRow.species.id] : []),
  ]);
  const cols = 9;
  const cellW = (leftW - 32 * s) / cols;
  const cellH = (leftH - 44 * s) / Math.ceil(SPECIES.length / cols);
  SPECIES.forEach((species, index) => {
    const col = index % cols;
    const rowIndex = Math.floor(index / cols);
    const x = leftX + 16 * s + col * cellW;
    const y = top + 34 * s + rowIndex * cellH;
    const known = seen.has(species.id);
    if (known) {
      ctx.fillStyle = 'rgba(240,200,120,0.07)';
      ctx.fillRect(x + 1, y + 1, cellW - 2, cellH - 2);
    }
    ctx.strokeStyle = 'rgba(255,255,255,0.06)';
    ctx.strokeRect(x + 1, y + 1, cellW - 2, cellH - 2);
    drawFish(ctx, species, x + cellW / 2, y + cellH * 0.44, { size: cellW * 0.74, time: t + index * 0.3, alpha: known ? 0.95 : 0.22 });
    text(ctx, known ? species.name : '???', x + cellW / 2, y + cellH * 0.78, { align: 'center', size: 7.4 * s, color: known ? TONE.ink : TONE.faint });
    text(ctx, `T${species.tier}`, x + cellW / 2, y + cellH * 0.92, { align: 'center', size: 6.6 * s, color: species.apex ? TONE.coral : TONE.faint, family: 'ui-monospace, monospace' });
  });

  // Boss card and campaign track, right.
  const rightX = w * 0.685;
  const rightW = w * 0.275;
  const boss = BOSSES.find((item) => item.day === state.day) ?? BOSSES[0];
  const beaten = state.bossesBeaten.includes(boss.id);
  panel(ctx, rightX, top, rightW, h * 0.36, { inner: true, edge: beaten ? 'rgba(127,212,160,0.6)' : 'rgba(226,104,106,0.55)' });
  text(ctx, beaten ? 'BOSS CLEARED' : 'BOSS WATCH', rightX + 14 * s, top + 22 * s, { size: 8.5 * s, color: beaten ? TONE.good : TONE.coral, letterSpacing: 1.4 });
  serif(ctx, boss.name, rightX + 14 * s, top + 46 * s, { size: 18 * s, weight: 600, color: TONE.white });
  text(ctx, boss.species, rightX + 14 * s, top + 62 * s, { size: 9 * s, color: TONE.gold });
  const phaseIndex = state.fight && state.fight.boss ? state.fight.phaseIndex ?? 0 : 0;
  boss.phases.forEach((phase, index) => {
    const y = top + 84 * s + index * 24 * s;
    ctx.beginPath();
    ctx.arc(rightX + 20 * s, y - 4 * s, 4 * s, 0, Math.PI * 2);
    ctx.fillStyle = index < phaseIndex ? TONE.good : index === phaseIndex ? TONE.coral : 'rgba(255,255,255,0.15)';
    ctx.fill();
    text(ctx, `PHASE ${index + 1} · ${phase.name}`, rightX + 32 * s, y, { size: 9.5 * s, weight: index === phaseIndex ? 700 : 400, color: index === phaseIndex ? TONE.white : TONE.dim });
    const detail = index === 0 ? `drain ${phase.drain} · pressure ${phase.pressure}` : `below ${Math.round(phase.below * 100)}% · pressure ${phase.pressure}`;
    text(ctx, detail, rightX + 32 * s, y + 12 * s, { size: 7.8 * s, color: TONE.faint });
  });
  drawFish(ctx, SPECIES.find((fish) => fish.name === boss.species) ?? SPECIES[0], rightX + rightW - 46 * s, top + h * 0.3, { size: 76 * s, time: t, alpha: 0.4 });

  panel(ctx, rightX, top + h * 0.38, rightW, h * 0.32, { inner: true });
  heading(ctx, 'CAMPAIGN MAP', rightX + 14 * s, top + h * 0.38 + 24 * s, rightW - 28 * s);
  CAMPAIGN.forEach((day, index) => {
    const y = top + h * 0.38 + 48 * s + index * 24 * s;
    const current = index + 1 === state.day;
    const star = index + 1 < state.day && state.campaignStars > index;
    text(ctx, `DAY ${day.day}`, rightX + 14 * s, y, { size: 8.5 * s, color: current ? TONE.gold : TONE.faint, family: 'ui-monospace, monospace' });
    text(ctx, day.name, rightX + 56 * s, y, { size: 8.6 * s, color: current ? TONE.white : TONE.dim });
    text(ctx, star ? '★' : '·', rightX + rightW - 18 * s, y, { size: 11 * s, align: 'right', color: star ? TONE.gold : TONE.faint });
  });

  const knownCount = seen.size;
  text(ctx, `${knownCount}/${COUNTS.species} species recorded · ${state.bossesBeaten.length}/${COUNTS.bosses} bosses · ${state.campaignStars}/7 stars`, w * 0.5, h * 0.87, { align: 'center', size: 9.5 * s, color: TONE.dim });
  footer(ctx, w, h, 'ENTER back · the journal fills as you land and hold fish · boss phases are listed for today');
}

export function drawMap(ctx, state, t, w, h) {
  const s = frame(ctx, state, w, h, { reefTop: 0.62 });
  const top = h * 0.16;
  text(ctx, 'THE CAMPAIGN', w * 0.045, top, { size: 9 * s, color: TONE.gold, letterSpacing: 2.2 });
  serif(ctx, 'Seven days, one reef, one rival.', w * 0.045, top + 26 * s, { size: 22 * s, weight: 600, color: TONE.white });
  const cardW = (w * 0.91 - 6 * 10 * s) / 7;
  CAMPAIGN.forEach((day, index) => {
    const x = w * 0.045 + index * (cardW + 10 * s);
    const y = h * 0.28;
    const current = day.day === state.day;
    const cleared = day.day < state.day;
    panel(ctx, x, y, cardW, h * 0.42, {
      edge: current ? TONE.gold : cleared ? 'rgba(127,212,160,0.5)' : 'rgba(255,255,255,0.1)',
      lineWidth: current ? 2 : 1,
    });
    text(ctx, `DAY ${day.day}`, x + 10 * s, y + 22 * s, { size: 8.5 * s, color: current ? TONE.gold : TONE.faint, letterSpacing: 1, family: 'ui-monospace, monospace' });
    serif(ctx, day.name.split(' ')[0], x + 10 * s, y + 42 * s, { size: 12.5 * s, weight: 600, color: TONE.white });
    wrap(ctx, day.note, x + 10 * s, y + 60 * s, cardW - 20 * s, { size: 7.8 * s, color: TONE.dim, max: 4 });
    text(ctx, `target ${money(day.target)}`, x + 10 * s, y + h * 0.33, { size: 8 * s, color: TONE.gold, family: 'ui-monospace, monospace' });
    text(ctx, `tide ×${day.tideBias.toFixed(2)}`, x + 10 * s, y + h * 0.33 + 14 * s, { size: 8 * s, color: TONE.teal, family: 'ui-monospace, monospace' });
    text(ctx, `market ×${day.marketBias.toFixed(2)}`, x + 10 * s, y + h * 0.33 + 28 * s, { size: 8 * s, color: TONE.ember, family: 'ui-monospace, monospace' });
    const boss = BOSSES.find((item) => item.day === day.day);
    if (boss) text(ctx, `⚑ ${boss.name}`, x + 10 * s, y + h * 0.33 + 44 * s, { size: 7.8 * s, color: TONE.coral });
    if (current) text(ctx, 'YOU ARE HERE', x + cardW / 2, y + h * 0.39, { align: 'center', size: 8 * s, weight: 700, color: TONE.gold, letterSpacing: 0.8 });
  });

  const sumY = h * 0.78;
  panel(ctx, w * 0.045, sumY, w * 0.91, 54 * s);
  text(ctx, `EARNED ${money(state.totalAll)}`, w * 0.045 + 18 * s, sumY + 22 * s, { size: 11 * s, weight: 600, color: TONE.white, family: 'ui-monospace, monospace' });
  text(ctx, `SERA ${money(state.rivalAll)}`, w * 0.045 + 220 * s, sumY + 22 * s, { size: 11 * s, weight: 600, color: TONE.coral, family: 'ui-monospace, monospace' });
  text(ctx, `STARS ${state.campaignStars}/7`, w * 0.045 + 430 * s, sumY + 22 * s, { size: 11 * s, weight: 600, color: TONE.gold, family: 'ui-monospace, monospace' });
  text(ctx, 'A star is a day whose ledger beat the day’s target. Sera’s total is the ghost boat’s settled sum.', w * 0.045 + 18 * s, sumY + 40 * s, { size: 8.6 * s, color: TONE.dim });
  footer(ctx, w, h, 'ENTER back · stars are earned at day end · the boss of a day is the flag on its card');
}

export function drawGear(ctx, state, t, w, h) {
  const s = frame(ctx, state, w, h, { reefTop: 0.56 });
  const top = h * 0.13;
  const leftX = w * 0.045;
  const colW = w * 0.44;
  panel(ctx, leftX, top, colW, h * 0.68, { inner: true });
  text(ctx, 'HARBOR SHOP', leftX + 18 * s, top + 26 * s, { size: 9 * s, color: TONE.gold, letterSpacing: 2 });
  serif(ctx, 'Fit the boat.', leftX + 18 * s, top + 50 * s, { size: 20 * s, weight: 600, color: TONE.white });
  const stats = statsOf(state);
  text(ctx, `reach +${Math.round(stats.reach * 100)}% · drag ${stats.drag} · window ${stats.window.toFixed(1)}s · survival +${Math.round(stats.survival * 100)}% · capacity ${stats.capacity}`, leftX + 18 * s, top + 70 * s, { size: 8.5 * s, color: TONE.teal });
  const items = shopItems(state);
  const selected = Math.max(0, Math.min(state.shopIndex ?? 0, items.length - 1));
  const slots = ['rod', 'reel', 'line', 'hook', 'livewell', 'net'];
  slots.forEach((slot, index) => {
    const y = top + 96 * s + index * 40 * s;
    const owned = state.owned[slot];
    const rowAt = items.findIndex((item) => item.kind === 'gear' && item.slot === slot);
    const next = rowAt >= 0 ? items[rowAt].item : null;
    if (rowAt === selected) {
      ctx.fillStyle = 'rgba(240,230,210,0.08)';
      ctx.fillRect(leftX + 10 * s, y - 12 * s, colW - 20 * s, 34 * s);
      ctx.fillStyle = TONE.gold;
      ctx.fillRect(leftX + 10 * s, y - 12 * s, 2 * s, 34 * s);
    }
    text(ctx, slot.toUpperCase(), leftX + 18 * s, y, { size: 7.6 * s, color: TONE.faint, letterSpacing: 1 });
    text(ctx, owned, leftX + 18 * s, y + 15 * s, { size: 11 * s, weight: 600, color: TONE.white });
    if (next) {
      text(ctx, `next: ${next.name}`, leftX + colW - 18 * s, y, { size: 8.6 * s, color: rowAt === selected ? TONE.ink : TONE.dim, align: 'right' });
      text(ctx, money(next.price), leftX + colW - 18 * s, y + 15 * s, { size: 10 * s, color: state.purse >= next.price ? TONE.gold : TONE.faint, align: 'right', family: 'ui-monospace, monospace' });
    } else {
      text(ctx, 'top of the line', leftX + colW - 18 * s, y + 15 * s, { size: 8.6 * s, color: TONE.faint, align: 'right' });
    }
  });

  const rightX = w * 0.515;
  const rightW = w * 0.44;
  panel(ctx, rightX, top, rightW, h * 0.32, { inner: true });
  heading(ctx, `BAIT LOCKER · USING ${state.bait.toUpperCase()}`, rightX + 16 * s, top + 26 * s, rightW - 32 * s);
  BAITS.slice(0, 5).forEach((bait, index) => {
    const y = top + 50 * s + index * 26 * s;
    const rowAt = items.findIndex((item) => item.kind === 'bait' && item.bait.name === bait.name);
    if (rowAt === selected) {
      ctx.fillStyle = 'rgba(240,230,210,0.08)';
      ctx.fillRect(rightX + 10 * s, y - 10 * s, rightW - 20 * s, 24 * s);
      ctx.fillStyle = TONE.gold;
      ctx.fillRect(rightX + 10 * s, y - 10 * s, 2 * s, 24 * s);
    }
    text(ctx, bait.name, rightX + 16 * s, y, { size: 10 * s, color: rowAt === selected ? TONE.white : TONE.ink });
    text(ctx, `×${state.baitStock[bait.name] ?? 0}`, rightX + rightW - 16 * s, y, { size: 10 * s, color: TONE.teal, align: 'right', family: 'ui-monospace, monospace' });
    text(ctx, `${bait.bite.toFixed(2)}s bite · ×${bait.hook.toFixed(2)} window · ${bait.price ? money(bait.price) : 'free'}`, rightX + 16 * s, y + 12 * s, { size: 8 * s, color: TONE.faint });
  });

  panel(ctx, rightX, top + h * 0.34, rightW, h * 0.34, { inner: true });
  heading(ctx, 'CHARMS', rightX + 16 * s, top + h * 0.34 + 26 * s, rightW - 32 * s);
  if (state.charms.length === 0) {
    text(ctx, 'None yet. Orders and dilemmas award them.', rightX + 16 * s, top + h * 0.34 + 50 * s, { size: 10 * s, color: TONE.faint });
  }
  state.charms.slice(0, 7).forEach((name, index) => {
    const charm = CHARMS.find((item) => item.name === name);
    text(ctx, name, rightX + 16 * s, top + h * 0.34 + 50 * s + index * 22 * s, { size: 10 * s, color: TONE.gold });
    if (charm) text(ctx, charm.effect, rightX + rightW - 16 * s, top + h * 0.34 + 50 * s + index * 22 * s, { size: 8 * s, color: TONE.dim, align: 'right' });
  });
  footer(ctx, w, h, '↑↓ pick · ENTER buy · V switch bait · ESC back · the harbor shop turns a purse into reach, drag and a bigger live-well');
}

/** The dilemma choice boxes, shared by the painter and the pointer. */
export function dilemmaChoiceRects(w, h, count = 2) {
  const s = scaleFor(w, h);
  const cardW = w * 0.56;
  const cardX = (w - cardW) / 2;
  const cardY = h * 0.2;
  const cardH = h * 0.56;
  return Array.from({ length: count }, (_, index) => ({
    x: cardX + 24 * s,
    y: cardY + cardH - 26 * s - (count - index) * 58 * s,
    w: cardW - 48 * s,
    h: 48 * s,
  }));
}

export function drawDilemma(ctx, state, t, w, h) {
  const s = frame(ctx, state, w, h, { reefTop: 0.55 });
  const card = state.dilemma;
  if (!card) return;
  const cardW = w * 0.56;
  const cardX = (w - cardW) / 2;
  const cardY = h * 0.2;
  const cardH = h * 0.56;
  panel(ctx, cardX, cardY, cardW, cardH, { inner: true, edge: 'rgba(240,200,120,0.6)' });
  text(ctx, 'A VOICE ON THE RADIO', cardX + 24 * s, cardY + 28 * s, { size: 8.5 * s, color: TONE.gold, letterSpacing: 2 });
  serif(ctx, card.name, cardX + 24 * s, cardY + 56 * s, { size: 26 * s, weight: 700, color: TONE.white });
  wrap(ctx, card.text, cardX + 24 * s, cardY + 84 * s, cardW - 48 * s, { size: 12 * s, color: TONE.ink, max: 4 });
  const rects = dilemmaChoiceRects(w, h, card.choices.length);
  card.choices.forEach((choice, index) => {
    const rect = rects[index];
    optionButton(ctx, rect.x, rect.y, rect.w, rect.h, index + 1, choice.label, choice.detail, { active: index === (state.dilemmaChoice ?? 0), titleSize: 14 * s });
  });
}

export function drawDayEnd(ctx, state, t, w, h) {
  const s = frame(ctx, state, w, h, { reefTop: 0.6 });
  const cardW = w * 0.52;
  const cardX = (w - cardW) / 2;
  const cardY = h * 0.14;
  const cardH = h * 0.68;
  panel(ctx, cardX, cardY, cardW, cardH, { inner: true, edge: 'rgba(240,200,120,0.5)' });
  text(ctx, state.campaignDone ? 'CAMPAIGN LOG' : `DAY ${state.day} CLOSED`, cardX + 24 * s, cardY + 30 * s, { size: 9 * s, color: TONE.gold, letterSpacing: 2 });
  serif(ctx, state.campaignDone ? 'Seven days on the reef.' : 'The ledger is closed.', cardX + 24 * s, cardY + 58 * s, { size: 26 * s, weight: 600, color: TONE.white });
  const rows = state.ledger.slice(-12);
  rows.forEach((entry, index) => {
    const y = cardY + 92 * s + index * 21 * s;
    text(ctx, entry.label, cardX + 24 * s, y, { size: 9.5 * s, color: entry.kind === 'rival' ? TONE.coral : TONE.dim });
    text(ctx, money(entry.cents), cardX + cardW - 24 * s, y, { size: 10 * s, color: entry.cents ? TONE.good : TONE.faint, align: 'right', family: 'ui-monospace, monospace' });
  });
  const total = state.totalToday;
  const target = campaignToday(state).target;
  const star = total >= target;
  ctx.strokeStyle = 'rgba(240,200,140,0.3)';
  ctx.beginPath();
  ctx.moveTo(cardX + 24 * s, cardY + cardH - 116 * s);
  ctx.lineTo(cardX + cardW - 24 * s, cardY + cardH - 116 * s);
  ctx.stroke();
  text(ctx, 'DAY TOTAL', cardX + 24 * s, cardY + cardH - 90 * s, { size: 10 * s, color: TONE.dim, letterSpacing: 1.2 });
  serif(ctx, money(total), cardX + cardW - 24 * s, cardY + cardH - 88 * s, { size: 28 * s, weight: 700, align: 'right', color: TONE.white, family: 'ui-monospace, monospace' });
  text(ctx, `target ${money(target)} · ${star ? 'STAR KEPT ★' : 'star missed'} · Sera ${money(state.rivalAll)}`, cardX + 24 * s, cardY + cardH - 64 * s, { size: 9.5 * s, color: star ? TONE.gold : TONE.dim });
  const pulse = 0.7 + Math.sin(t * 3) * 0.3;
  ctx.globalAlpha = pulse;
  text(ctx, state.campaignDone ? 'ENTER to return to the reef' : 'ENTER to sleep, and start the next day', cardX + cardW / 2, cardY + cardH - 24 * s, { align: 'center', size: 11 * s, weight: 700, color: TONE.gold, letterSpacing: 1.2 });
  ctx.globalAlpha = 1;
}

export function drawHelp(ctx, state, t, w, h) {
  const s = frame(ctx, state, w, h, { reefTop: 0.6 });
  const cardW = w * 0.64;
  const cardX = (w - cardW) / 2;
  panel(ctx, cardX, h * 0.12, cardW, h * 0.74, { inner: true });
  serif(ctx, 'How to fish the reef', cardX + 26 * s, h * 0.12 + 44 * s, { size: 26 * s, weight: 600, color: TONE.white });
  const lines = [
    ['1–8', 'Pick a gate on the reef. Only open gates can be cast.'],
    ['ENTER', 'Cast at the chosen gate. Every cast costs 30 minutes of tide.'],
    ['SPACE', 'Strike when the float dips. A blind strike spooks the fish and costs bait.'],
    ['SPACE hold', 'In the fight: reel. Release to rest the line. Keep tension in its band.'],
    ['A / D', 'Loosen or tighten the drag. A light drag tires the fish, a heavy one snaps less.'],
    ['M', 'Market: the day ledger, the orders and the live-well.'],
    ['J / C / G', 'Species journal, campaign map, harbor shop.'],
    ['S / R / W', 'In the market: sell the live-well, release it, or wait an hour.'],
  ];
  lines.forEach(([key, description], index) => {
    const y = h * 0.12 + 84 * s + index * 32 * s;
    text(ctx, key, cardX + 26 * s, y, { size: 10.5 * s, weight: 700, color: TONE.gold, family: 'ui-monospace, monospace' });
    text(ctx, description, cardX + 130 * s, y, { size: 10.5 * s, color: TONE.ink });
  });
  text(ctx, 'A catch is one decision: sell now, hold in the live-well for a better price (the fish may die), or release it for reef reputation, which raises tomorrow’s spawn.', cardX + 26 * s, h * 0.12 + h * 0.62, { size: 10 * s, color: TONE.dim });
  mono(ctx, SPEC_LINE, w / 2, h * 0.9, { align: 'center', size: 8.4 * s, color: TONE.faint });
  footer(ctx, w, h, 'ENTER back to the reef');
}

export function drawOrders(ctx, state, t, w, h) {
  drawMarket(ctx, state, t, w, h);
}

export function drawLive(ctx, state, t, w, h) {
  drawMarket(ctx, state, t, w, h);
}

export { specStrip };
