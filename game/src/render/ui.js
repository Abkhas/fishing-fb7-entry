// Shared drawing helpers: text styles, the tide clock, meters, money chips and
// the small tide-gate strip. Everything takes plain numbers so any scene can
// reuse it.
import { FONT, PALETTE } from '../config.js';
import { tideHeight } from '../tide.js';

export const TONE = {
  ink: '#e9e2d0',
  dim: '#9fb0a8',
  faint: '#5f726d',
  gold: '#f0c878',
  ember: '#e08a4e',
  coral: '#e2686a',
  teal: '#5fc4b0',
  bad: '#e2686a',
  good: '#7fd4a0',
  white: '#f6f1e6',
  dark: '#0a161e',
};

export function setFont(ctx, size, weight = 400, family = FONT.ui) {
  ctx.font = `${weight} ${size}px ${family}`;
}

export function text(ctx, value, x, y, options = {}) {
  setFont(ctx, options.size ?? 14, options.weight ?? 400, options.family ?? FONT.ui);
  ctx.fillStyle = options.color ?? TONE.ink;
  ctx.textAlign = options.align ?? 'left';
  ctx.textBaseline = options.baseline ?? 'alphabetic';
  if (options.letterSpacing) ctx.letterSpacing = `${options.letterSpacing}px`;
  ctx.fillText(value, x, y);
  ctx.letterSpacing = '0px';
}

export function serif(ctx, value, x, y, options = {}) {
  text(ctx, value, x, y, { family: FONT.display, ...options });
}

export function mono(ctx, value, x, y, options = {}) {
  text(ctx, value, x, y, { family: FONT.mono, ...options });
}

export function money(cents) {
  const sign = cents < 0 ? '-' : '';
  const abs = Math.abs(Math.round(cents));
  const dollars = Math.floor(abs / 100).toLocaleString('en-US');
  const rest = String(abs % 100).padStart(2, '0');
  return `${sign}$${dollars}.${rest}`;
}

export function clock(hour) {
  const whole = Math.floor(hour);
  const minutes = Math.floor((hour - whole) * 60);
  return `${String(whole).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`;
}

/**
 * The tide clock: a dial whose hand is the hour, a fill for the tide height, and
 * the open-gate count. Pass gate states to color the ring by how many are open.
 */
export function tideClock(ctx, x, y, radius, hour, gates = [], options = {}) {
  const open = gates.filter((gate) => gate.open).length;
  ctx.save();
  ctx.translate(x, y);
  ctx.beginPath();
  ctx.arc(0, 0, radius, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(6,16,22,0.85)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(240,200,140,0.35)';
  ctx.lineWidth = Math.max(1, radius * 0.02);
  ctx.stroke();

  // Hour ticks, 05 to 21 across the bottom arc.
  const span = Math.PI * 1.35;
  const start = Math.PI * 0.825;
  for (let index = 0; index <= 16; index += 1) {
    const angle = start + (span * index) / 16;
    const inner = radius * (index % 4 === 0 ? 0.76 : 0.85);
    ctx.beginPath();
    ctx.moveTo(Math.cos(angle) * inner, Math.sin(angle) * inner);
    ctx.lineTo(Math.cos(angle) * radius * 0.93, Math.sin(angle) * radius * 0.93);
    ctx.strokeStyle = index % 4 === 0 ? 'rgba(240,220,190,0.6)' : 'rgba(240,220,190,0.22)';
    ctx.lineWidth = index % 4 === 0 ? 2 : 1;
    ctx.stroke();
  }

  // Gates as wedges around the lower arc, lit when open.
  gates.forEach((gate, index) => {
    const from = start + (span * index) / 8 + 0.02;
    const to = start + (span * (index + 1)) / 8 - 0.02;
    ctx.beginPath();
    ctx.arc(0, 0, radius * 0.68, from, to);
    ctx.strokeStyle = gate.open ? TONE.teal : 'rgba(120,140,140,0.25)';
    ctx.lineWidth = Math.max(2, radius * 0.09);
    ctx.stroke();
  });

  // Hand at the hour.
  const hand = start + (span * Math.max(0, Math.min(16, hour - 5))) / 16;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(Math.cos(hand) * radius * 0.58, Math.sin(hand) * radius * 0.58);
  ctx.strokeStyle = TONE.gold;
  ctx.lineWidth = Math.max(1.5, radius * 0.035);
  ctx.lineCap = 'round';
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, 0, radius * 0.07, 0, Math.PI * 2);
  ctx.fillStyle = TONE.gold;
  ctx.fill();

  text(ctx, clock(hour), 0, radius * 0.32, { align: 'center', size: options.timeSize ?? radius * 0.28, weight: 600, color: TONE.white, family: FONT.mono });
  text(ctx, `${open}/8 GATES OPEN`, 0, radius * 0.55, { align: 'center', size: options.labelSize ?? Math.max(8, radius * 0.15), color: open ? TONE.teal : TONE.faint, letterSpacing: 1 });
  text(ctx, `TIDE ${tideHeight(hour, options.bias ?? 0).toFixed(2)} m`, 0, radius * 0.72, { align: 'center', size: options.labelSize ?? Math.max(8, radius * 0.14), color: TONE.dim });
  ctx.restore();
}

/** A horizontal meter with a label and value, colored by how close it is to failure. */
export function meter(ctx, x, y, w, h, value, options = {}) {
  const fill = Math.max(0, Math.min(1, value));
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, h / 2);
  ctx.fillStyle = options.track ?? 'rgba(255,255,255,0.1)';
  ctx.fill();
  const color = options.color ?? (fill > 0.6 ? TONE.bad : fill > 0.35 ? TONE.gold : TONE.teal);
  ctx.beginPath();
  ctx.roundRect(x, y, Math.max(h, w * fill), h, h / 2);
  ctx.fillStyle = color;
  ctx.fill();
  if (options.ticks) {
    for (let index = 1; index < options.ticks; index += 1) {
      const tx = x + (w * index) / options.ticks;
      ctx.beginPath();
      ctx.moveTo(tx, y);
      ctx.lineTo(tx, y + h);
      ctx.strokeStyle = 'rgba(0,0,0,0.25)';
      ctx.lineWidth = 1;
      ctx.stroke();
    }
  }
  ctx.restore();
  if (options.label) text(ctx, options.label, x, y - 5, { size: options.labelSize ?? 10, color: TONE.dim, letterSpacing: 0.5 });
  if (options.value) text(ctx, options.value, x + w, y - 5, { size: options.labelSize ?? 10, color: options.valueColor ?? TONE.ink, align: 'right', family: FONT.mono });
}

/** A small chip: label and value, for counters in a row. */
export function chip(ctx, x, y, w, h, label, value, options = {}) {
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, options.radius ?? 6);
  ctx.fillStyle = options.fill ?? 'rgba(255,255,255,0.05)';
  ctx.fill();
  ctx.strokeStyle = options.edge ?? 'rgba(255,255,255,0.09)';
  ctx.stroke();
  ctx.restore();
  if (label) text(ctx, label, x + 8, y + h * 0.38, { size: options.labelSize ?? 9, color: options.labelColor ?? TONE.dim, letterSpacing: 0.6 });
  text(ctx, value, x + 8, y + h * (label ? 0.78 : 0.62), { size: options.size ?? 15, weight: 600, color: options.color ?? TONE.ink, family: options.family ?? FONT.mono });
}

/** A labeled key-value line for ledgers and stat lists. */
export function row(ctx, x, y, w, label, value, options = {}) {
  text(ctx, label, x, y, { size: options.size ?? 12, color: options.labelColor ?? TONE.dim });
  text(ctx, value, x + w, y, { size: options.size ?? 12, color: options.valueColor ?? TONE.ink, align: 'right', family: options.family ?? FONT.mono });
}

/** A section heading with a rule under it. */
export function heading(ctx, value, x, y, w, options = {}) {
  serif(ctx, value, x, y, { size: options.size ?? 17, weight: 600, color: options.color ?? TONE.gold });
  ctx.beginPath();
  ctx.moveTo(x, y + 7);
  ctx.lineTo(x + w, y + 7);
  ctx.strokeStyle = 'rgba(240,200,140,0.25)';
  ctx.lineWidth = 1;
  ctx.stroke();
}

/** Wrap a long line into at most `max` lines that fit `w`. */
export function wrap(ctx, value, x, y, w, options = {}) {
  setFont(ctx, options.size ?? 12, options.weight ?? 400, options.family ?? FONT.ui);
  const words = value.split(' ');
  let line = '';
  let at = y;
  const max = options.max ?? 3;
  let count = 0;
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > w && line) {
      ctx.fillStyle = options.color ?? TONE.ink;
      ctx.textAlign = 'left';
      ctx.fillText(line, x, at);
      count += 1;
      if (count >= max) {
        ctx.fillText(`${line.slice(0, Math.max(0, line.length - 1))}…`, x, at);
        return at;
      }
      line = word;
      at += (options.size ?? 12) * 1.35;
    } else line = test;
  }
  ctx.fillStyle = options.color ?? TONE.ink;
  ctx.textAlign = 'left';
  ctx.fillText(line, x, at);
  return at;
}

/** A numbered round button, used for the three claim options. */
export function optionButton(ctx, x, y, w, h, index, title, detail, options = {}) {
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 8);
  ctx.fillStyle = options.active ? 'rgba(240,200,120,0.14)' : 'rgba(10,22,30,0.9)';
  ctx.fill();
  ctx.strokeStyle = options.active ? TONE.gold : 'rgba(240,220,190,0.2)';
  ctx.lineWidth = options.active ? 2 : 1;
  ctx.stroke();
  ctx.restore();
  ctx.beginPath();
  ctx.arc(x + h * 0.5, y + h * 0.5, h * 0.3, 0, Math.PI * 2);
  ctx.fillStyle = options.active ? TONE.gold : 'rgba(240,220,190,0.16)';
  ctx.fill();
  text(ctx, String(index), x + h * 0.5, y + h * 0.5 + 4, { align: 'center', size: h * 0.3, weight: 700, color: options.active ? TONE.dark : TONE.ink });
  text(ctx, title, x + h + 4, y + h * 0.42, { size: options.titleSize ?? 15, weight: 600, color: options.active ? TONE.gold : TONE.white });
  text(ctx, detail, x + h + 4, y + h * 0.72, { size: options.detailSize ?? 11, color: TONE.dim, family: FONT.mono });
}

/** The tide gate strip: eight small numbered flags, lit when open. */
export function gateStrip(ctx, x, y, gates, options = {}) {
  const cell = options.cell ?? 26;
  const gap = options.gap ?? 4;
  gates.forEach((gate, index) => {
    const gx = x + index * (cell + gap);
    ctx.beginPath();
    ctx.roundRect(gx, y, cell, cell, 4);
    ctx.fillStyle = gate.open ? 'rgba(95,196,176,0.25)' : 'rgba(255,255,255,0.05)';
    ctx.fill();
    ctx.strokeStyle = gate.open ? TONE.teal : 'rgba(255,255,255,0.12)';
    ctx.lineWidth = 1;
    ctx.stroke();
    text(ctx, String(index + 1), gx + cell / 2, y + cell * 0.62, { align: 'center', size: options.size ?? 12, weight: 600, color: gate.open ? TONE.teal : TONE.faint, family: FONT.mono });
    if (options.heights) text(ctx, gate.height.toFixed(1), gx + cell / 2, y + cell + 11, { align: 'center', size: 8, color: TONE.faint, family: FONT.mono });
  });
}

/** Draw a rod bent under load, with its line to a given point. */
export function rodAndLine(ctx, x, y, tipX, tipY, options = {}) {
  const bend = options.bend ?? 0.5;
  ctx.save();
  ctx.strokeStyle = options.rodColor ?? '#d8b98a';
  ctx.lineWidth = options.width ?? 3;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.quadraticCurveTo(x + (tipX - x) * 0.35, y - (y - tipY) * bend, tipX, tipY);
  ctx.stroke();
  ctx.strokeStyle = options.lineColor ?? 'rgba(240,240,230,0.7)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(tipX, tipY);
  if (options.lineTo) {
    const { x: lx, y: ly } = options.lineTo;
    ctx.quadraticCurveTo(tipX + (lx - tipX) * 0.5, tipY + (ly - tipY) * 0.5 + 26, lx, ly);
  } else {
    ctx.quadraticCurveTo(tipX + 30, tipY + 40, tipX + 12, tipY + 90);
  }
  ctx.stroke();
  ctx.restore();
}

/** A little sun/moon glyph for the header. */
export function sunGlyph(ctx, x, y, radius, hour) {
  const dusk = Math.max(0, Math.min(1, (hour - 15) / 6));
  ctx.save();
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fillStyle = dusk > 0.5 ? PALETTE.moon : '#ffd27a';
  ctx.fill();
  ctx.globalAlpha = 0.5;
  for (let index = 0; index < 8; index += 1) {
    const angle = (index / 8) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(x + Math.cos(angle) * (radius + 2), y + Math.sin(angle) * (radius + 2));
    ctx.lineTo(x + Math.cos(angle) * (radius + 5), y + Math.sin(angle) * (radius + 5));
    ctx.strokeStyle = '#ffd27a';
    ctx.stroke();
  }
  ctx.restore();
}
