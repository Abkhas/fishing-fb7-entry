// The reef itself, drawn in layers: a dusk gradient sky with a low sun, distant
// islands, the sea, then underwater rocks and coral that get darker with depth.
// A seeded generator places every coral head once, so the scene is stable from
// frame to frame and the same at every screen size.
import { PALETTE, VIEW } from '../config.js';

function seeded(seed) {
  let value = seed;
  return () => {
    value = (value * 16807) % 2147483647;
    return (value - 1) / 2147483646;
  };
}

function horizon(ctx, w, h) {
  const sky = ctx.createLinearGradient(0, 0, 0, h * 0.36);
  sky.addColorStop(0, '#2a1b4d');
  sky.addColorStop(0.55, '#7c2f5a');
  sky.addColorStop(0.85, '#e0704a');
  sky.addColorStop(1, '#f4b25e');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, h * 0.36);

  const sunY = h * 0.3;
  const glow = ctx.createRadialGradient(w * 0.68, sunY, 0, w * 0.68, sunY, w * 0.22);
  glow.addColorStop(0, 'rgba(255,220,150,0.85)');
  glow.addColorStop(0.3, 'rgba(255,160,90,0.35)');
  glow.addColorStop(1, 'rgba(255,120,80,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, w, h * 0.36);
  ctx.fillStyle = '#ffe3a3';
  ctx.beginPath();
  ctx.arc(w * 0.68, sunY, w * 0.028, 0, Math.PI * 2);
  ctx.fill();

  // Distant islands, flat and dark against the bright horizon.
  ctx.fillStyle = '#3a2140';
  ctx.beginPath();
  ctx.moveTo(0, h * 0.345);
  for (let x = 0; x <= w; x += 12) {
    const y = h * 0.31 - Math.sin(x / w * Math.PI * 3.2 + 0.6) * h * 0.018 - Math.sin(x / w * 19) * h * 0.004;
    ctx.lineTo(x, y);
  }
  ctx.lineTo(w, h * 0.36);
  ctx.lineTo(0, h * 0.36);
  ctx.closePath();
  ctx.fill();

  // Sea from the horizon down, darker as it comes toward the reef.
  const sea = ctx.createLinearGradient(0, h * 0.34, 0, h);
  sea.addColorStop(0, '#3f6a7d');
  sea.addColorStop(0.35, '#1f4a5c');
  sea.addColorStop(0.75, '#12303f');
  sea.addColorStop(1, '#0a1d2a');
  ctx.fillStyle = sea;
  ctx.fillRect(0, h * 0.34, w, h * 0.66);

  // Sun glitter on the water.
  const random = seeded(11);
  ctx.strokeStyle = 'rgba(255,190,120,0.5)';
  for (let index = 0; index < 34; index += 1) {
    const x = w * 0.68 + (random() - 0.5) * w * 0.3;
    const y = h * 0.36 + random() * h * 0.06;
    ctx.globalAlpha = 0.25 + random() * 0.5;
    ctx.lineWidth = 1 + random() * 2;
    ctx.beginPath();
    ctx.moveTo(x - 6 - random() * 10, y);
    ctx.lineTo(x + 6 + random() * 10, y);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
}

function coralShape(ctx, kind, x, y, size, hue, accent) {
  ctx.save();
  ctx.translate(x, y);
  if (kind === 'branch') {
    ctx.strokeStyle = hue;
    ctx.lineWidth = Math.max(1.5, size * 0.08);
    ctx.lineCap = 'round';
    const branch = (bx, by, angle, length, depth) => {
      if (depth <= 0 || length < 2) return;
      const ex = bx + Math.cos(angle) * length;
      const ey = by + Math.sin(angle) * length;
      ctx.beginPath();
      ctx.moveTo(bx, by);
      ctx.quadraticCurveTo(bx + Math.cos(angle + 0.3) * length * 0.5, by + Math.sin(angle + 0.3) * length * 0.5, ex, ey);
      ctx.stroke();
      branch(ex, ey, angle - 0.5, length * 0.68, depth - 1);
      branch(ex, ey, angle + 0.4, length * 0.62, depth - 1);
    };
    branch(0, 0, -Math.PI / 2, size * 0.5, 3);
  } else if (kind === 'fan') {
    ctx.fillStyle = hue;
    ctx.globalAlpha = 0.75;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.arc(0, 0, size * 0.55, Math.PI * 1.08, Math.PI * 1.92);
    ctx.closePath();
    ctx.fill();
    ctx.globalAlpha = 0.5;
    ctx.strokeStyle = accent;
    ctx.lineWidth = 1;
    for (let index = 1; index < 7; index += 1) {
      const angle = Math.PI * 1.08 + (Math.PI * 0.84 * index) / 7;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(angle) * size * 0.52, Math.sin(angle) * size * 0.52);
      ctx.stroke();
    }
  } else if (kind === 'tube') {
    for (let index = 0; index < 3; index += 1) {
      const offset = (index - 1) * size * 0.18;
      const tall = size * (0.3 + index * 0.12);
      ctx.fillStyle = index % 2 ? accent : hue;
      ctx.beginPath();
      ctx.roundRect(offset - size * 0.06, -tall, size * 0.12, tall, size * 0.06);
      ctx.fill();
      ctx.fillStyle = 'rgba(0,0,0,0.35)';
      ctx.beginPath();
      ctx.ellipse(offset, -tall, size * 0.06, size * 0.02, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  } else {
    // brain: a lumpy dome with winding ridges
    ctx.fillStyle = hue;
    ctx.beginPath();
    ctx.ellipse(0, -size * 0.2, size * 0.42, size * 0.32, 0, Math.PI, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = accent;
    ctx.globalAlpha = 0.55;
    ctx.lineWidth = Math.max(1, size * 0.035);
    for (let index = 0; index < 4; index += 1) {
      ctx.beginPath();
      ctx.arc(-size * 0.2 + index * size * 0.14, -size * 0.2, size * 0.1, Math.PI * 1.1, Math.PI * 1.9);
      ctx.stroke();
    }
  }
  ctx.restore();
}

function reef(ctx, w, h, options) {
  const random = seeded(options.seed ?? 5);
  const baseY = h * (options.reefTop ?? 0.5);
  // The rock slope of the reef, from the left and bottom edges.
  const rock = ctx.createLinearGradient(0, baseY, 0, h);
  rock.addColorStop(0, '#2a4650');
  rock.addColorStop(0.5, '#1b313c');
  rock.addColorStop(1, '#101f2a');
  ctx.fillStyle = rock;
  ctx.beginPath();
  ctx.moveTo(0, h * 0.46);
  ctx.quadraticCurveTo(w * 0.16, h * 0.42, w * 0.3, h * 0.58);
  ctx.quadraticCurveTo(w * 0.42, h * 0.7, w * 0.5, h * 0.86);
  ctx.quadraticCurveTo(w * 0.56, h * 0.96, w * 0.62, h);
  ctx.lineTo(0, h);
  ctx.closePath();
  ctx.fill();

  // Sand along the bottom right.
  ctx.fillStyle = '#23404a';
  ctx.beginPath();
  ctx.moveTo(w * 0.4, h);
  ctx.quadraticCurveTo(w * 0.62, h * 0.86, w, h * 0.9);
  ctx.lineTo(w, h);
  ctx.closePath();
  ctx.fill();

  const kinds = ['branch', 'fan', 'brain', 'tube'];
  const hues = ['#e2688a', '#f0a05a', '#a86ad6', '#58b6a8', '#e8c067', '#d05f5f'];
  for (let index = 0; index < 26; index += 1) {
    const depth = random();
    const x = random() * w * 0.78;
    const y = h * (0.44 + depth * 0.52);
    const size = w * (0.018 + depth * 0.035) * (0.7 + random() * 0.7);
    const hue = hues[Math.floor(random() * hues.length)];
    ctx.globalAlpha = 0.35 + depth * 0.6;
    coralShape(ctx, kinds[Math.floor(random() * kinds.length)], x, y, size, hue, '#f6e0c0');
  }
  ctx.globalAlpha = 1;

  // A few sea fans and weeds silhouetted higher up.
  ctx.strokeStyle = 'rgba(90,150,140,0.45)';
  ctx.lineWidth = 2;
  for (let index = 0; index < 7; index += 1) {
    const x = random() * w * 0.85;
    const y = h * (0.55 + random() * 0.35);
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + 10, y - 30, x - 4, y - 60 - random() * 40);
    ctx.stroke();
  }

  // Light shafts from the surface.
  ctx.globalCompositeOperation = 'lighter';
  for (let index = 0; index < 4; index += 1) {
    const x = w * (0.2 + index * 0.2) + random() * w * 0.05;
    const beam = ctx.createLinearGradient(x, h * 0.36, x + w * 0.08, h);
    beam.addColorStop(0, 'rgba(255,210,150,0.10)');
    beam.addColorStop(1, 'rgba(255,210,150,0)');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(x - w * 0.01, h * 0.36);
    ctx.lineTo(x + w * 0.02, h * 0.36);
    ctx.lineTo(x + w * 0.1, h);
    ctx.lineTo(x + w * 0.05, h);
    ctx.closePath();
    ctx.fill();
  }
  ctx.globalCompositeOperation = 'source-over';

  // Floating motes, fixed positions.
  ctx.fillStyle = 'rgba(230,240,220,0.3)';
  for (let index = 0; index < 40; index += 1) {
    ctx.beginPath();
    ctx.arc(random() * w, h * 0.36 + random() * h * 0.6, 0.8 + random() * 1.4, 0, Math.PI * 2);
    ctx.fill();
  }
}

/** Sky, sea and reef. `depth` 0 is the surface at noon, 1 is the deep dusk reef. */
export function drawBackdrop(ctx, w = VIEW.width, h = VIEW.height, options = {}) {
  horizon(ctx, w, h);
  reef(ctx, w, h, options);
}

/** A dark vignette so the UI text sits on the art. */
export function vignette(ctx, w, h, strength = 0.55) {
  const shade = ctx.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.3, w / 2, h / 2, Math.max(w, h) * 0.75);
  shade.addColorStop(0, 'rgba(4,10,16,0)');
  shade.addColorStop(1, `rgba(4,10,16,${strength})`);
  ctx.fillStyle = shade;
  ctx.fillRect(0, 0, w, h);
}

/** A panel surface: dark glass with a thin warm edge. */
export function panel(ctx, x, y, w, h, options = {}) {
  const radius = options.radius ?? 10;
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, radius);
  const fill = ctx.createLinearGradient(0, y, 0, y + h);
  fill.addColorStop(0, options.top ?? 'rgba(12,26,34,0.88)');
  fill.addColorStop(1, options.bottom ?? 'rgba(8,18,26,0.94)');
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.strokeStyle = options.edge ?? 'rgba(240,200,140,0.28)';
  ctx.lineWidth = options.lineWidth ?? 1;
  ctx.stroke();
  if (options.inner) {
    ctx.beginPath();
    ctx.roundRect(x + 3, y + 3, w - 6, h - 6, Math.max(2, radius - 3));
    ctx.strokeStyle = 'rgba(240,220,190,0.08)';
    ctx.stroke();
  }
  ctx.restore();
}
