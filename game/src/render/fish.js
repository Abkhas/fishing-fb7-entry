// Fish art: one function draws every species from its shape, hue, accent and
// pattern, so the 72 journal fish look like the family they belong to (a ray is
// wide, an eel long, a grouper thick and big-mouthed) without any image files.
// Drawn facing right at the origin, `size` pixels long; the caller moves it.

function bodyPath(ctx, shape, length, height) {
  const half = length / 2;
  ctx.beginPath();
  if (shape === 'ray') {
    ctx.moveTo(half, 0);
    ctx.quadraticCurveTo(half * 0.1, -height * 0.9, -half * 0.45, -height * 0.5);
    ctx.quadraticCurveTo(-half * 0.75, 0, -half * 0.45, height * 0.5);
    ctx.quadraticCurveTo(half * 0.1, height * 0.9, half, 0);
    return;
  }
  if (shape === 'eel') {
    ctx.moveTo(half, -height * 0.04);
    ctx.quadraticCurveTo(half * 0.3, -height * 0.5, -half * 0.2, -height * 0.34);
    ctx.quadraticCurveTo(-half * 0.8, -height * 0.22, -half, 0);
    ctx.quadraticCurveTo(-half * 0.8, height * 0.22, -half * 0.2, height * 0.34);
    ctx.quadraticCurveTo(half * 0.3, height * 0.5, half, height * 0.04);
    ctx.closePath();
    return;
  }
  const grouper = shape === 'grouper';
  const flat = shape === 'flat';
  const round = shape === 'round';
  const snout = grouper ? height * 0.16 : height * 0.05;
  ctx.moveTo(half, snout);
  ctx.quadraticCurveTo(half * 0.55, -height * (grouper ? 0.62 : flat ? 0.8 : 0.55), 0, -height * (round ? 0.72 : 0.5));
  ctx.quadraticCurveTo(-half * 0.6, -height * (grouper ? 0.36 : 0.3), -half, -height * 0.1);
  ctx.lineTo(-half, height * 0.1);
  ctx.quadraticCurveTo(-half * 0.6, height * (grouper ? 0.36 : 0.3), 0, height * (round ? 0.72 : 0.5));
  ctx.quadraticCurveTo(half * 0.55, height * (grouper ? 0.62 : flat ? 0.8 : 0.55), half, snout);
  ctx.closePath();
}

function tailPath(ctx, shape, length, height) {
  const at = -length / 2;
  ctx.beginPath();
  if (shape === 'ray') {
    ctx.moveTo(at, 0);
    ctx.quadraticCurveTo(at - length * 0.28, -height * 0.12, at - length * 0.4, -height * 0.02);
    ctx.quadraticCurveTo(at - length * 0.28, height * 0.12, at, 0);
    return;
  }
  if (shape === 'eel') {
    ctx.moveTo(at, -height * 0.18);
    ctx.quadraticCurveTo(at - length * 0.16, 0, at, height * 0.18);
    ctx.quadraticCurveTo(at + height * 0.05, 0, at, -height * 0.18);
    return;
  }
  const spread = shape === 'flat' ? 0.7 : shape === 'round' ? 0.55 : 0.45;
  ctx.moveTo(at, 0);
  ctx.lineTo(at - length * 0.22, -height * spread);
  ctx.quadraticCurveTo(at - length * 0.12, 0, at - length * 0.22, height * spread);
  ctx.closePath();
}

function pattern(ctx, species, length, height, bodyClip) {
  const style = species.pattern;
  if (style === 'plain') return;
  ctx.save();
  ctx.clip(bodyClip);
  ctx.globalAlpha = 0.5;
  ctx.fillStyle = species.accent;
  ctx.strokeStyle = species.accent;
  if (style === 'bands') {
    const count = 6;
    for (let index = 0; index < count; index += 1) {
      const x = -length / 2 + (length / count) * (index + 0.5);
      ctx.fillRect(x - length * 0.018, -height, length * 0.036, height * 2);
    }
  } else if (style === 'stripes') {
    ctx.lineWidth = Math.max(1, height * 0.035);
    for (let index = -3; index <= 3; index += 1) {
      ctx.beginPath();
      ctx.moveTo(-length / 2, index * height * 0.09);
      ctx.quadraticCurveTo(0, index * height * 0.13 + height * 0.05, length / 2, index * height * 0.1);
      ctx.stroke();
    }
  } else if (style === 'spots' || style === 'speckle') {
    const count = style === 'spots' ? 9 : 26;
    const seed = species.id.charCodeAt(3) + species.id.charCodeAt(4) * 7;
    for (let index = 0; index < count; index += 1) {
      const angle = (index * 2.399 + seed) % (Math.PI * 2);
      const radius = Math.sqrt((index + 1) / count);
      const x = Math.cos(angle) * radius * length * 0.36;
      const y = Math.sin(angle) * radius * height * 0.34;
      ctx.beginPath();
      ctx.arc(x, y, Math.max(0.8, height * (style === 'spots' ? 0.055 : 0.025)), 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

/**
 * Draw one fish facing right at (x, y). Options:
 *   size (length px), angle, flip, alpha, time, tail (0-1 wag), openMouth, ghost
 */
export function drawFish(ctx, species, x, y, options = {}) {
  const size = options.size ?? 80;
  const shape = species.shape;
  const height = size * (shape === 'ray' ? 0.62 : shape === 'eel' ? 0.2 : shape === 'flat' ? 0.52 : shape === 'grouper' ? 0.42 : shape === 'round' ? 0.5 : 0.3);
  const time = options.time ?? 0;
  const billfish = /Marlin|Swordfish/.test(species.name);
  const tail = Math.sin(time * 6 + (options.tail ?? 0)) * 0.12;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(options.angle ?? 0);
  ctx.scale(options.flip ? -1 : 1, 1);
  ctx.globalAlpha = options.alpha ?? 1;

  // Tail first, behind the body.
  ctx.save();
  ctx.translate(-tail * size * 0.04, 0);
  ctx.rotate(tail);
  tailPath(ctx, shape, size, height);
  ctx.fillStyle = species.accent;
  ctx.globalAlpha = (options.alpha ?? 1) * 0.9;
  ctx.fill();
  ctx.restore();

  // Dorsal and pectoral fins.
  ctx.globalAlpha = (options.alpha ?? 1) * 0.85;
  ctx.fillStyle = species.accent;
  ctx.beginPath();
  if (billfish) {
    ctx.moveTo(-size * 0.2, -height * 0.3);
    ctx.quadraticCurveTo(-size * 0.04, -height * 1.9, size * 0.22, -height * 0.34);
  } else {
    ctx.moveTo(-size * 0.18, -height * 0.36);
    ctx.quadraticCurveTo(-size * 0.05, -height * 0.85, size * 0.16, -height * 0.3);
  }
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(size * 0.12, height * 0.2);
  ctx.quadraticCurveTo(size * 0.02, height * 0.62, -size * 0.08, height * 0.24);
  ctx.closePath();
  ctx.fill();

  // Billfish spear, in front of the snout.
  if (billfish) {
    ctx.fillStyle = species.accent;
    ctx.beginPath();
    ctx.moveTo(size * 0.4, -height * 0.05);
    ctx.quadraticCurveTo(size * 0.58, -height * 0.02, size * 0.7, 0);
    ctx.quadraticCurveTo(size * 0.58, height * 0.02, size * 0.4, height * 0.05);
    ctx.closePath();
    ctx.fill();
  }

  // Body with a light belly and a darker back.
  const body = new Path2D();
  bodyPath(ctx, shape, size, height);
  const gradient = ctx.createLinearGradient(0, -height * 0.6, 0, height * 0.6);
  gradient.addColorStop(0, species.accent);
  gradient.addColorStop(0.45, species.hue);
  gradient.addColorStop(1, lighten(species.hue, 0.28));
  ctx.fillStyle = gradient;
  ctx.fill();

  pattern(ctx, species, size, height, body);

  // Gill and mouth.
  ctx.globalAlpha = (options.alpha ?? 1) * 0.55;
  ctx.strokeStyle = species.accent;
  ctx.lineWidth = Math.max(1, size * 0.008);
  ctx.beginPath();
  ctx.moveTo(size * 0.22, -height * 0.28);
  ctx.quadraticCurveTo(size * 0.16, 0, size * 0.22, height * 0.28);
  ctx.stroke();
  ctx.globalAlpha = options.alpha ?? 1;
  ctx.strokeStyle = '#101820';
  ctx.lineWidth = Math.max(1, size * 0.012);
  ctx.beginPath();
  if (options.openMouth) {
    ctx.moveTo(size * 0.49, height * 0.03);
    ctx.quadraticCurveTo(size * 0.4, -height * 0.02, size * 0.38, -height * 0.12);
    ctx.moveTo(size * 0.49, height * 0.05);
    ctx.quadraticCurveTo(size * 0.38, height * 0.2, size * 0.3, height * 0.16);
  } else {
    ctx.moveTo(size * 0.5, height * 0.04);
    ctx.quadraticCurveTo(size * 0.44, height * 0.09, size * 0.4, height * 0.06);
  }
  ctx.stroke();

  // Eye.
  const eyeX = size * (shape === 'grouper' ? 0.34 : 0.36);
  const eyeY = -height * 0.12;
  ctx.fillStyle = '#eef4ee';
  ctx.beginPath();
  ctx.arc(eyeX, eyeY, Math.max(1.6, size * 0.035), 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#0a1418';
  ctx.beginPath();
  ctx.arc(eyeX + size * 0.006, eyeY, Math.max(1, size * 0.018), 0, Math.PI * 2);
  ctx.fill();

  // A pale edge along the back.
  ctx.globalAlpha = (options.alpha ?? 1) * 0.35;
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = Math.max(0.6, size * 0.006);
  ctx.beginPath();
  ctx.moveTo(size * 0.3, -height * 0.3);
  ctx.quadraticCurveTo(0, -height * 0.52, -size * 0.32, -height * 0.12);
  ctx.stroke();
  ctx.restore();
}

/** A small fish icon for journal cells and lists: the same art, scaled down. */
export function drawFishIcon(ctx, species, x, y, size, time = 0) {
  drawFish(ctx, species, x, y, { size, time, alpha: 0.95 });
}

function lighten(hex, amount) {
  const value = hex.replace('#', '');
  const r = parseInt(value.slice(0, 2), 16);
  const g = parseInt(value.slice(2, 4), 16);
  const b = parseInt(value.slice(4, 6), 16);
  const mix = (channel) => Math.round(channel + (255 - channel) * amount).toString(16).padStart(2, '0');
  return `#${mix(r)}${mix(g)}${mix(b)}`;
}
