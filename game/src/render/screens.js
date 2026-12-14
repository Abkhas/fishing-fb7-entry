// The in-game screens, each drawn from the state alone: harbor, reef, the wait
// and bite, the fight, the catch decision (the cover shot), the boss intro and
// the title. Layout is in fractions of the canvas so the same code fills a 720p
// frame or a wide window.
import { VIEW } from '../config.js';
import { drawFish } from './fish.js';
import { drawBackdrop, panel, vignette } from './scene.js';
import {
  TONE, chip, heading, meter, money, clock, optionButton, rodAndLine,
  serif, sunGlyph, text, tideClock, wrap, row, mono,
} from './ui.js';
import { gatesNow, statsOf, tideBias, marketMultiplier, catchNumbers, availableBoss } from '../world.js';
import { tideHeight } from '../tide.js';
import { catchValue } from '../market.js';
import { baitByName } from '../progression.js';
import { SPECIES } from '../data/species.js';
import { SPEC_LINE } from '../data/counts.js';
import { campaignToday } from '../campaign.js';

export function scaleFor(w, h) {
  return Math.max(0.55, Math.min(1.35, Math.min(w / VIEW.width, h / VIEW.height)));
}

/** Shared page frame: reef backdrop, vignette, header. */
export function frame(ctx, state, w, h, options = {}) {
  drawBackdrop(ctx, w, h, { seed: 5 + state.day, reefTop: options.reefTop ?? 0.5 });
  vignette(ctx, w, h, options.vignette ?? 0.62);
  if (options.header !== false) header(ctx, state, w, h);
  return scaleFor(w, h);
}

export function header(ctx, state, w, h) {
  const s = scaleFor(w, h);
  const bar = Math.max(44, h * 0.082);
  const shade = ctx.createLinearGradient(0, 0, 0, bar);
  shade.addColorStop(0, 'rgba(5,12,18,0.82)');
  shade.addColorStop(1, 'rgba(5,12,18,0)');
  ctx.fillStyle = shade;
  ctx.fillRect(0, 0, w, bar);

  sunGlyph(ctx, w * 0.026, bar * 0.5, 5 * s, state.hour);
  serif(ctx, 'KARANG LEDGER', w * 0.045, bar * 0.55, { size: 21 * s, weight: 700, color: TONE.white, letterSpacing: 0.5 });
  text(ctx, `REEF LOG · DAY ${state.day}/7 · ${campaignToday(state).name.toUpperCase()}`, w * 0.045, bar * 0.82, { size: 8.5 * s, color: TONE.dim, letterSpacing: 1.4 });

  const right = w - 18 * s;
  text(ctx, clock(state.hour), right, bar * 0.5, { align: 'right', size: 20 * s, weight: 600, color: TONE.white, family: 'ui-monospace, monospace' });
  const gates = gatesNow(state);
  text(ctx, `${gates.filter((gate) => gate.open).length}/8 GATES · TIDE ${tideHeight(state.hour, tideBias(state)).toFixed(2)} m`, right, bar * 0.8, { align: 'right', size: 9 * s, color: TONE.teal, letterSpacing: 0.8 });

  const chips = [
    ['PURSE', money(state.purse)],
    ['REEF REP', String(state.rep)],
    ['SERA', money(state.rivalToday)],
  ];
  const chipW = 112 * s;
  const chipH = 30 * s;
  chips.forEach(([label, value], index) => {
    chip(ctx, right - (index + 1) * (chipW + 8 * s) - 170 * s, bar * 0.24, chipW, chipH, label, value, {
      size: 13 * s, labelSize: 8 * s, color: index === 2 ? TONE.coral : index === 1 ? TONE.teal : TONE.gold,
    });
  });
}

export function footer(ctx, w, h, line) {
  const s = scaleFor(w, h);
  const y = h - 18 * s;
  const shade = ctx.createLinearGradient(0, h - 34 * s, 0, h);
  shade.addColorStop(0, 'rgba(5,12,18,0)');
  shade.addColorStop(1, 'rgba(5,12,18,0.75)');
  ctx.fillStyle = shade;
  ctx.fillRect(0, h - 34 * s, w, 34 * s);
  text(ctx, line, w / 2, y, { align: 'center', size: 9.5 * s, color: TONE.dim, letterSpacing: 0.8 });
}

export function specStrip(ctx, w, h) {
  const s = scaleFor(w, h);
  const height = 22 * s;
  ctx.fillStyle = 'rgba(5,12,18,0.82)';
  ctx.fillRect(0, h - height, w, height);
  ctx.strokeStyle = 'rgba(240,200,140,0.2)';
  ctx.beginPath();
  ctx.moveTo(0, h - height);
  ctx.lineTo(w, h - height);
  ctx.stroke();
  mono(ctx, SPEC_LINE, w / 2, h - height * 0.32, { align: 'center', size: 8.2 * s, color: TONE.dim, letterSpacing: 0.6 });
}

export function drawTitle(ctx, state, t, w, h) {
  drawBackdrop(ctx, w, h, { seed: 3, reefTop: 0.55 });
  vignette(ctx, w, h, 0.45);
  const s = scaleFor(w, h);
  drawFish(ctx, SPECIES[9], w * 0.72, h * 0.52, { size: w * 0.3, time: t, angle: -0.12 });
  drawFish(ctx, SPECIES[3], w * 0.86, h * 0.72, { size: w * 0.14, time: t + 1, angle: 0.08, alpha: 0.8 });

  serif(ctx, 'KARANG', w * 0.07, h * 0.3, { size: 68 * s, weight: 700, color: TONE.white, letterSpacing: 2 });
  serif(ctx, 'LEDGER', w * 0.07, h * 0.3 + 66 * s, { size: 68 * s, weight: 700, color: TONE.gold, letterSpacing: 2 });
  text(ctx, 'Every cast moves the tide. Every tide opens a gate. Every fish is a decision.', w * 0.072, h * 0.3 + 100 * s, { size: 13 * s, color: TONE.ink });
  text(ctx, 'A reef fishing campaign in seven days · one boat against Sera’s ghost', w * 0.072, h * 0.3 + 120 * s, { size: 10.5 * s, color: TONE.dim });

  const pulse = 0.6 + Math.sin(t * 2.4) * 0.4;
  ctx.globalAlpha = pulse;
  panel(ctx, w * 0.07, h * 0.78, w * 0.26, 40 * s, { edge: 'rgba(240,200,140,0.5)' });
  text(ctx, 'PRESS ENTER TO CAST OFF', w * 0.07 + w * 0.13, h * 0.78 + 26 * s, { align: 'center', size: 12 * s, weight: 600, color: TONE.gold, letterSpacing: 1.4 });
  ctx.globalAlpha = 1;
  text(ctx, 'a make.fun entry · best fishing game', w * 0.072, h * 0.93, { size: 9 * s, color: TONE.faint, letterSpacing: 0.6 });
}


export function drawHarbor(ctx, state, t, w, h) {
  const s = frame(ctx, state, w, h, { reefTop: 0.56 });
  const left = w * 0.05;
  const top = h * 0.15;
  const colW = w * 0.42;
  panel(ctx, left, top, colW, h * 0.62, { inner: true });
  heading(ctx, 'HARBOR & GEAR', left + 18 * s, top + 28 * s, colW - 36 * s);
  const stats = statsOf(state);
  const lines = [
    ['ROD', state.owned.rod], ['REEL', state.owned.reel], ['LINE', state.owned.line],
    ['HOOK', state.owned.hook], ['LIVE-WELL', state.owned.livewell], ['NET', state.owned.net],
  ];
  lines.forEach(([label, value], index) => {
    row(ctx, left + 18 * s, top + 58 * s + index * 22 * s, colW - 36 * s, label, value, { size: 11.5 * s });
  });
  const statLine = `reach +${Math.round(stats.reach * 100)}% · drag ${stats.drag} · window ${stats.window.toFixed(1)}s · survival +${Math.round(stats.survival * 100)}% · capacity ${stats.capacity}`;
  wrap(ctx, statLine, left + 18 * s, top + 58 * s + lines.length * 22 * s + 10 * s, colW - 36 * s, { size: 10 * s, color: TONE.teal, max: 2 });

  heading(ctx, 'BAIT LOCKER', left + 18 * s, top + 258 * s, colW - 36 * s);
  const baits = Object.entries(state.baitStock).filter(([, count]) => count > 0);
  baits.forEach(([name, count], index) => {
    const bait = baitByName(name);
    row(ctx, left + 18 * s, top + 282 * s + index * 20 * s, colW - 36 * s, `${name} ×${count}`, bait ? `${bait.bite.toFixed(2)}s bite · ×${bait.hook.toFixed(2)} window` : '', { size: 10.5 * s });
  });

  const right = w * 0.52;
  const rightW = w * 0.43;
  panel(ctx, right, top, rightW, h * 0.3, { inner: true });
  heading(ctx, 'TIDE STONE', right + 18 * s, top + 28 * s, rightW - 36 * s);
  tideClock(ctx, right + rightW - 74 * s, top + 104 * s, 58 * s, state.hour, gatesNow(state), { bias: tideBias(state) });
  wrap(ctx, 'The tide is the clock of this reef. It rises and falls 12.4 hours, and the eight gates on the reef open and close with it. Every cast costs half an hour, so a long fight can close the gate under you.',
    right + 18 * s, top + 54 * s, rightW - 130 * s, { size: 10 * s, color: TONE.dim, max: 7 });

  panel(ctx, right, top + h * 0.34, rightW, h * 0.28, { inner: true });
  heading(ctx, 'CHARMS', right + 18 * s, top + h * 0.34 + 28 * s, rightW - 36 * s);
  if (state.charms.length === 0) {
    text(ctx, 'No charms yet. Orders and dilemmas give them.', right + 18 * s, top + h * 0.34 + 54 * s, { size: 10.5 * s, color: TONE.faint });
  } else {
    state.charms.slice(0, 6).forEach((name, index) => {
      text(ctx, `· ${name}`, right + 18 * s, top + h * 0.34 + 52 * s + index * 18 * s, { size: 10.5 * s, color: TONE.gold });
    });
  }
  footer(ctx, w, h, 'ENTER back to the reef  ·  M market  ·  J journal  ·  C campaign map  ·  H help');
}

export function drawReef(ctx, state, t, w, h) {
  const s = frame(ctx, state, w, h, { reefTop: 0.6 });
  const gates = gatesNow(state);
  const top = h * 0.14;
  text(ctx, 'THE REEF', w * 0.045, top + 4 * s, { size: 10 * s, color: TONE.gold, letterSpacing: 2.4 });
  serif(ctx, state.dayOver ? 'The day is closed. ENTER for the ledger.' : 'Pick a gate, then cast.', w * 0.045, top + 30 * s, { size: 21 * s, weight: 600, color: state.dayOver ? TONE.gold : TONE.white });

  const boss = availableBoss(state);
  if (boss) {
    panel(ctx, w * 0.045, top + 44 * s, w * 0.42, 34 * s, { edge: 'rgba(226,104,106,0.7)' });
    text(ctx, `BOSS WATER: ${boss.name} · gate ${boss.gate}`, w * 0.045 + 12 * s, top + 66 * s, { size: 11.5 * s, weight: 600, color: TONE.coral, letterSpacing: 0.6 });
  }

  const cardW = (w * 0.91 - 7 * 8 * s) / 8;
  const cardH = h * 0.42;
  const cardY = h * 0.25;
  gates.forEach((gate, index) => {
    const x = w * 0.045 + index * (cardW + 8 * s);
    const selected = state.gate && state.gate.index === gate.index;
    panel(ctx, x, cardY, cardW, cardH, {
      edge: selected ? TONE.gold : gate.open ? 'rgba(95,196,176,0.45)' : 'rgba(255,255,255,0.1)',
      lineWidth: selected ? 2 : 1,
      top: gate.open ? 'rgba(12,32,38,0.9)' : 'rgba(12,20,26,0.9)',
    });
    text(ctx, String(index + 1), x + 10 * s, cardY + 22 * s, { size: 16 * s, weight: 700, color: gate.open ? TONE.teal : TONE.faint, family: 'ui-monospace, monospace' });
    text(ctx, gate.name.toUpperCase(), x + 10 * s, cardY + 40 * s, { size: 8.5 * s, color: TONE.dim, letterSpacing: 0.8 });
    text(ctx, `${gate.height.toFixed(2)} m`, x + 10 * s, cardY + 58 * s, { size: 13 * s, weight: 600, color: TONE.ink, family: 'ui-monospace, monospace' });
    text(ctx, gate.open ? 'OPEN' : 'CLOSED', x + 10 * s, cardY + 76 * s, { size: 9 * s, weight: 700, color: gate.open ? TONE.good : TONE.bad, letterSpacing: 1.2 });
    text(ctx, gate.speciesTiers.length > 1 ? `tier ${Math.min(...gate.speciesTiers)}–${Math.max(...gate.speciesTiers)}` : `tier ${gate.speciesTiers[0]}`, x + 10 * s, cardY + 94 * s, { size: 8.5 * s, color: TONE.faint });
    const fishHere = gate.speciesTiers[gate.speciesTiers.length - 1] ?? 1;
    drawFish(ctx, SPECIES[(fishHere * 3 + index) % SPECIES.length], x + cardW / 2, cardY + cardH - 62 * s, { size: cardW * 0.62, time: t + index, alpha: gate.open ? 0.9 : 0.25 });
    if (selected) {
      text(ctx, '► CAST', x + cardW / 2, cardY + cardH - 20 * s, { align: 'center', size: 10 * s, weight: 700, color: TONE.gold, letterSpacing: 1 });
    } else if (gate.open) {
      text(ctx, 'press ' + (index + 1), x + cardW / 2, cardY + cardH - 20 * s, { align: 'center', size: 9 * s, color: TONE.dim });
    }
  });

  // Rival bar and today's stake.
  const barY = h * 0.72;
  const barW = w * 0.9;
  panel(ctx, w * 0.045, barY, barW, 54 * s);
  text(ctx, 'SERA’S GHOST BOAT', w * 0.045 + 14 * s, barY + 20 * s, { size: 9 * s, color: TONE.coral, letterSpacing: 1.2 });
  text(ctx, money(state.rivalToday), w * 0.045 + 14 * s, barY + 39 * s, { size: 15 * s, weight: 600, color: TONE.white, family: 'ui-monospace, monospace' });
  const races = Math.max(0.02, Math.min(1, state.rivalToday / Math.max(1, campaignToday(state).target * 1.1)));
  meter(ctx, w * 0.045 + 160 * s, barY + 18 * s, barW - 360 * s, 8 * s, races, { color: TONE.coral, label: 'her day total against today’s target', value: money(campaignToday(state).target) });
  text(ctx, `TODAY’S TARGET ${money(campaignToday(state).target)} · STAR ${state.totalToday >= campaignToday(state).target ? 'KEPT' : 'AT STAKE'}`, w * 0.045 + barW - 14 * s, barY + 39 * s, { align: 'right', size: 9 * s, color: TONE.dim, letterSpacing: 0.4 });

  footer(ctx, w, h, '1–8 gate · ENTER cast · M market · J journal · G gear · C map · O orders · H help  ·  every cast = 30 min');
}

export function drawWait(ctx, state, t, w, h) {
  const s = frame(ctx, state, w, h, { reefTop: 0.5 });
  const cast = state.cast;
  if (!cast) return;
  const rodX = w * 0.16;
  const rodY = h * 0.86;
  const bobX = w * 0.62;
  const bobY = h * 0.58;
  rodAndLine(ctx, rodX, rodY, w * 0.42, h * 0.36, { bend: 0.35, width: 4 * s });
  const bob = bobY + Math.sin(t * 2.2) * 3 * s;
  ctx.beginPath();
  ctx.arc(bobX, bob, 7 * s, 0, Math.PI * 2);
  ctx.fillStyle = '#e2686a';
  ctx.fill();
  ctx.beginPath();
  ctx.arc(bobX, bob, 10 * s, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(240,230,210,0.6)';
  ctx.lineWidth = 1;
  ctx.stroke();
  const ripple = (t * 0.8) % 1;
  ctx.beginPath();
  ctx.ellipse(bobX, bob + 4 * s, (16 + ripple * 40) * s, (4 + ripple * 8) * s, 0, 0, Math.PI * 2);
  ctx.strokeStyle = `rgba(230,240,230,${0.35 * (1 - ripple)})`;
  ctx.stroke();

  panel(ctx, w * 0.06, h * 0.12, w * 0.4, 74 * s);
  text(ctx, 'LINE OUT · WAIT FOR THE BITE', w * 0.06 + 16 * s, h * 0.12 + 26 * s, { size: 11 * s, weight: 700, color: TONE.gold, letterSpacing: 1.6 });
  text(ctx, 'Strike when the float dips. A blind strike spooks the fish.', w * 0.06 + 16 * s, h * 0.12 + 48 * s, { size: 10.5 * s, color: TONE.dim });
  text(ctx, `BAIT: ${state.bait} ×${state.baitStock[state.bait] ?? 0}`, w * 0.06 + 16 * s, h * 0.12 + 66 * s, { size: 10 * s, color: TONE.teal });

  const pulse = 0.75 + Math.sin(t * 3.4) * 0.25;
  ctx.globalAlpha = pulse;
  panel(ctx, w * 0.06, h * 0.82, w * 0.22, 42 * s, { edge: 'rgba(240,200,140,0.55)' });
  text(ctx, 'SPACE / CLICK TO STRIKE', w * 0.06 + w * 0.11, h * 0.82 + 27 * s, { align: 'center', size: 10.5 * s, weight: 700, color: TONE.gold, letterSpacing: 0.8 });
  ctx.globalAlpha = 1;

  if (cast.early > 0) {
    text(ctx, `SPOOKED ×${cast.early} · the fish is wary now`, w * 0.06, h * 0.9, { size: 10 * s, color: TONE.bad });
  }
}

export function drawBite(ctx, state, t, w, h) {
  const s = frame(ctx, state, w, h, { reefTop: 0.5 });
  const cast = state.cast;
  if (!cast) return;
  const shake = Math.sin(t * 55) * 2.5 * s;
  text(ctx, 'BITE!', w * 0.5 + shake, h * 0.38, { align: 'center', size: 76 * s, weight: 800, color: TONE.gold, letterSpacing: 4 });
  text(ctx, 'STRIKE NOW', w * 0.5 - shake, h * 0.38 + 28 * s, { align: 'center', size: 14 * s, weight: 700, color: TONE.white, letterSpacing: 7 });
  const left = Math.max(0, cast.strikeLeft / cast.window);
  meter(ctx, w * 0.32, h * 0.46, w * 0.36, 12 * s, left, { color: left > 0.4 ? TONE.gold : TONE.bad, ticks: 8 });
  text(ctx, 'SPACE / CLICK', w * 0.5, h * 0.53, { align: 'center', size: 11 * s, color: TONE.dim, letterSpacing: 2 });
}

export function drawFight(ctx, state, t, w, h) {
  const s = frame(ctx, state, w, h, { reefTop: 0.52 });
  const fight = state.fight;
  if (!fight) return;
  const fishX = w * 0.36 + Math.sin(t * 1.8) * w * 0.01;
  const fishY = h * 0.42 + Math.cos(t * 2.3) * h * 0.008;
  const size = Math.min(w * 0.32, h * 0.4) * (0.85 + Math.min(0.35, fight.kg / 120));
  const running = fight.behavior === 'run';
  drawFish(ctx, fight.species, fishX, fishY, {
    size, time: t, angle: 0.12 + Math.sin(t * 1.5) * 0.04, openMouth: true, flip: true,
    tail: running ? 1 : 0.2,
  });
  // Splash around the fish.
  ctx.strokeStyle = 'rgba(220,240,235,0.35)';
  for (let index = 0; index < 5; index += 1) {
    const angle = -Math.PI * 0.8 + index * 0.22;
    const radius = size * (0.34 + ((t * 0.6 + index * 0.13) % 1) * 0.18);
    ctx.beginPath();
    ctx.arc(fishX - size * 0.1, fishY + size * 0.12, radius, angle, angle + 0.2);
    ctx.stroke();
  }

  // Rod on the left, bent toward the fish.
  const tension = fight.tension / 100;
  const tipX = w * 0.24;
  const tipY = h * 0.5 - tension * h * 0.05;
  rodAndLine(ctx, w * 0.08, h * 0.9, tipX, tipY, {
    bend: 0.35 + tension * 0.5, width: 4 * s,
    lineTo: { x: fishX - size * 0.46, y: fishY - size * 0.03 },
  });

  // Species card, right.
  const cardW = Math.min(300 * s, w * 0.27);
  const cardX = w - cardW - w * 0.035;
  panel(ctx, cardX, h * 0.14, cardW, h * 0.24, { inner: true });
  text(ctx, `TIER ${fight.species.tier}${fight.species.apex ? ' · APEX' : ''}`, cardX + 14 * s, h * 0.14 + 22 * s, { size: 8.5 * s, color: TONE.gold, letterSpacing: 1.2 });
  serif(ctx, fight.species.name, cardX + 14 * s, h * 0.14 + 47 * s, { size: 19 * s, weight: 600, color: TONE.white });
  row(ctx, cardX + 14 * s, h * 0.14 + 68 * s, cardW - 28 * s, 'WEIGHT', `${fight.kg.toFixed(2)} kg`, { size: 10.5 * s });
  row(ctx, cardX + 14 * s, h * 0.14 + 86 * s, cardW - 28 * s, 'PRICE NOW', money(catchValue(fight.species, fight.kg, state.hour, { price: marketMultiplier(state) - 1 })), { size: 10.5 * s, valueColor: TONE.gold });
  row(ctx, cardX + 14 * s, h * 0.14 + 104 * s, cardW - 28 * s, 'GATE', `${state.gate ? state.gate.name : 'reef'}`, { size: 10.5 * s });
  const left = fight.behaviorLeft != null ? ` · ${fight.behaviorLeft.toFixed(1)}s left` : '';
  text(ctx, running ? `THE TELL · it runs${left}: give line, do not reel` : `THE TELL · it rests${left}: reel now`, cardX + 14 * s, h * 0.14 + 128 * s, { size: 9 * s, color: running ? TONE.coral : TONE.teal });
  text(ctx, `family ${fight.species.family} · tier ${fight.species.tier} · drag ${fight.drag ?? 2}/5`, cardX + 14 * s, h * 0.14 + 146 * s, { size: 8.5 * s, color: TONE.faint });

  // Meters, bottom.
  const meterX = w * 0.07;
  const meterW = w * 0.52;
  const base = h * 0.72;
  const tensionColor = fight.tension > 82 ? TONE.bad : fight.tension < 12 ? TONE.coral : TONE.gold;
  meter(ctx, meterX, base, meterW, 11 * s, fight.tension / 100, { color: tensionColor, label: 'TENSION · keep it in the band', value: `${Math.round(fight.tension)}%` });
  meter(ctx, meterX, base + 34 * s, meterW, 8 * s, fight.stamina / fight.staminaMax, { color: TONE.teal, label: 'FISH STAMINA', value: `${Math.round(fight.stamina)}` });
  const progress = 1 - fight.distance / fight.distanceMax;
  meter(ctx, meterX, base + 64 * s, meterW, 8 * s, progress, { color: TONE.good, label: 'LINE IN · LAND AT 100%', value: `${Math.round(progress * 100)}%` });
  const gateOpen = state.gate ? state.gate.open : true;
  meter(ctx, meterX, base + 94 * s, meterW, 8 * s, fight.gateSeconds / fight.gateMax, { color: fight.gateSeconds < 10 ? TONE.bad : TONE.ember, label: `GATE ${state.gate ? state.gate.index : ''} · ${gateOpen ? 'OPEN' : 'CLOSED'}`, value: `${fight.gateSeconds.toFixed(0)}s` });

  panel(ctx, meterX + meterW + 14 * s, base - 8 * s, w * 0.33, h * 0.17);
  text(ctx, 'HOLD SPACE TO REEL', meterX + meterW + 26 * s, base + 12 * s, { size: 10 * s, weight: 700, color: TONE.gold, letterSpacing: 0.8 });
  text(ctx, 'release to let the line rest · drag set', meterX + meterW + 26 * s, base + 30 * s, { size: 9.5 * s, color: TONE.dim });
  const drag = fight.drag ?? 2;
  meter(ctx, meterX + meterW + 26 * s, base + 42 * s, w * 0.24, 7 * s, drag / 5, { color: TONE.ember, ticks: 5 });
  text(ctx, `DRAG ${drag}/5  (A / D)`, meterX + meterW + 26 * s, base + 66 * s, { size: 9 * s, color: TONE.dim, family: 'ui-monospace, monospace' });
  text(ctx, running ? 'IT RUNS!' : 'it rests…', meterX + meterW + 26 * s, base + 86 * s, { size: 11 * s, weight: 700, color: running ? TONE.bad : TONE.teal });

  footer(ctx, w, h, 'SPACE hold reel · A/D drag · the gate closes on the clock, not on you');
}

export function drawCatch(ctx, state, t, w, h) {
  // The cover: a full-frame reef, the fish breaching, the rod, and one decision.
  const s = frame(ctx, state, w, h, { reefTop: 0.55 });
  const rowData = state.catchRow;
  if (!rowData) return;
  const numbers = catchNumbers(state, rowData);
  const species = rowData.species;

  // The fish, huge and leaping, on the left.
  const fishSize = Math.min(w * 0.46, h * 0.62);
  const fishX = w * 0.31;
  const fishY = h * 0.42 + Math.sin(t * 1.6) * h * 0.008;
  ctx.save();
  ctx.globalAlpha = 0.16;
  drawFish(ctx, species, fishX, fishY, { size: fishSize * 1.08, time: t, angle: -0.34, openMouth: true, alpha: 0.5 });
  ctx.restore();
  drawFish(ctx, species, fishX, fishY, { size: fishSize, time: t, angle: -0.34, openMouth: true, tail: 1 });

  // Splash.
  ctx.strokeStyle = 'rgba(225,240,235,0.5)';
  for (let index = 0; index < 7; index += 1) {
    const angle = -Math.PI * 0.95 + index * 0.14;
    const radius = fishSize * (0.4 + ((t * 0.5 + index * 0.11) % 1) * 0.2);
    ctx.beginPath();
    ctx.arc(fishX - fishSize * 0.16, fishY + fishSize * 0.2, radius, angle, angle + 0.16);
    ctx.stroke();
  }

  // Rod from the right, bent to the fish.
  rodAndLine(ctx, w * 0.94, h * 0.9, w * 0.6, h * 0.28, {
    bend: 0.7, width: 3.5 * s,
    lineTo: { x: fishX + fishSize * 0.44, y: fishY - fishSize * 0.04 },
  });

  // Tide clock top right.
  tideClock(ctx, w * 0.9, h * 0.24, Math.min(70 * s, h * 0.12), state.hour, gatesNow(state), { bias: tideBias(state) });

  // Rival total, with the gap it makes.
  const yourToday = state.ledger.reduce((total, entry) => total + entry.cents, 0);
  const gap = state.rivalToday - yourToday;
  text(ctx, `SERA’S GHOST BOAT  ${money(state.rivalToday)}  ·  ${gap > 0 ? 'SHE LEADS' : 'YOU LEAD'} BY ${money(Math.abs(gap))}`, w * 0.05, h * 0.13, { size: 10 * s, weight: 600, color: TONE.coral, letterSpacing: 1 });
  text(ctx, `DAY ${state.day} · ${clock(state.hour)} · ${gatesNow(state).filter((gate) => gate.open).length}/8 GATES OPEN`, w * 0.05, h * 0.152, { size: 8.5 * s, color: TONE.dim, letterSpacing: 0.8 });

  // The species and weight above the decision.
  const lineY = h * 0.6;
  text(ctx, `${species.name.toUpperCase()} · ${rowData.kg.toFixed(2)} kg`, w * 0.05, lineY, { size: 12 * s, weight: 700, color: TONE.gold, letterSpacing: 1.2 });

  // The one-line decision with its numbers and the loss.
  const sellLine = `SELL ${money(numbers.now)} NOW  ·  HOLD 2 h → ${money(numbers.later)} (${Math.round(numbers.chance * 100)}% death)  ·  RELEASE +${numbers.rep} REEF REP`;
  const lineWidth = w * 0.9;
  const lineSize = Math.min(13.5 * s, lineWidth / 74);
  ctx.fillStyle = 'rgba(6,16,22,0.62)';
  ctx.beginPath();
  ctx.roundRect(w * 0.045, lineY + 10 * s, w * 0.91, 22 * s, 5);
  ctx.fill();
  text(ctx, sellLine, w * 0.05, lineY + 24 * s, { size: lineSize, weight: 600, color: TONE.white });

  // Three numbered priced options.
  const opts = [
    ['SELL NOW', money(numbers.now) + ' · bank it now'],
    ['HOLD 2 H', money(numbers.later) + ` · ${Math.round(numbers.chance * 100)}% death`],
    ['RELEASE', `+${numbers.rep} rep · tomorrow’s spawn`],
  ];
  opts.forEach(([title, detail], index) => {
    const rect = catchOptionRects(w, h)[index];
    optionButton(ctx, rect.x, rect.y, rect.w, rect.h, index + 1, title, detail, { active: index === (state.catchChoice ?? 0) });
  });

  specStrip(ctx, w, h);
}

/** The three claim buttons' boxes, shared by the painter and the pointer. */
export function catchOptionRects(w, h) {
  const s = scaleFor(w, h);
  const optW = Math.min(w * 0.3, 330 * s);
  const optH = 52 * s;
  return [0, 1, 2].map((index) => ({ x: w * 0.05 + index * (optW + 12 * s), y: h * 0.7, w: optW, h: optH }));
}

/** Which gate card a point falls in, or -1. */
export function gateIndexAt(w, h, mx, my) {
  const s = scaleFor(w, h);
  const cardW = (w * 0.91 - 7 * 8 * s) / 8;
  const cardH = h * 0.42;
  if (my < h * 0.25 || my > h * 0.25 + cardH) return -1;
  for (let index = 0; index < 8; index += 1) {
    const x = w * 0.045 + index * (cardW + 8 * s);
    if (mx >= x && mx <= x + cardW) return index;
  }
  return -1;
}

export function drawBoss(ctx, state, t, w, h) {
  const s = frame(ctx, state, w, h, { reefTop: 0.55 });
  const boss = state.bossIntro;
  if (!boss) return;
  const cardW = w * 0.5;
  const cardX = w * 0.25;
  panel(ctx, cardX, h * 0.2, cardW, h * 0.56, { inner: true, edge: 'rgba(226,104,106,0.7)' });
  text(ctx, `BOSS WATER · DAY ${boss.day} · GATE ${boss.gate}`, cardX + 24 * s, h * 0.2 + 30 * s, { size: 9 * s, color: TONE.coral, letterSpacing: 1.6 });
  serif(ctx, boss.name, cardX + 24 * s, h * 0.2 + 62 * s, { size: 32 * s, weight: 700, color: TONE.white });
  text(ctx, boss.species.toUpperCase(), cardX + 24 * s, h * 0.2 + 84 * s, { size: 11 * s, color: TONE.gold, letterSpacing: 1.2 });
  wrap(ctx, boss.note, cardX + 24 * s, h * 0.2 + 112 * s, cardW - 48 * s, { size: 11 * s, color: TONE.dim, max: 3 });
  heading(ctx, 'PHASES', cardX + 24 * s, h * 0.2 + 166 * s, cardW - 48 * s);
  boss.phases.forEach((phase, index) => {
    const y = h * 0.2 + 190 * s + index * 22 * s;
    text(ctx, `${index + 1}. ${phase.name}`, cardX + 24 * s, y, { size: 11 * s, weight: 600, color: index === 0 ? TONE.gold : TONE.ink });
    const detail = index === 0 ? `drain ${phase.drain} · pressure ${phase.pressure}` : `below ${Math.round(phase.below * 100)}% · pressure ${phase.pressure}`;
    text(ctx, detail, cardX + cardW - 24 * s, y, { size: 9.5 * s, color: TONE.faint, align: 'right' });
  });
  const bossSpecies = SPECIES.find((fish) => fish.name === boss.species) ?? SPECIES[0];
  drawFish(ctx, bossSpecies, cardX + cardW - 70 * s, h * 0.62, { size: 110 * s, time: t, alpha: 0.5 });
  const pulse = 0.7 + Math.sin(t * 3) * 0.3;
  ctx.globalAlpha = pulse;
  text(ctx, 'ENTER TO CAST AT THE BOSS', cardX + cardW / 2, h * 0.2 + h * 0.5, { align: 'center', size: 12 * s, weight: 700, color: TONE.gold, letterSpacing: 1.4 });
  ctx.globalAlpha = 1;
}
