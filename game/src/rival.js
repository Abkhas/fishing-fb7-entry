// Captain Sera's ghost boat: a named rival whose day total climbs with the
// clock. Her pace is a plain formula plus a small seeded wobble, so her number
// on screen is always the same for the same day, hour and seed.
import { RIVAL } from './config.js';

function hash(seed, day) {
  let value = (seed ^ (day * 2654435761)) >>> 0;
  value = (value * 1664525 + 1013904223) >>> 0;
  return value / 4294967296;
}

/** Cents an hour she is making on `day`. */
export function rivalPace(day, rivalBonus = 0) {
  return Math.round(RIVAL.basePace * (1 + RIVAL.paceGrowth * (day - 1)) * (1 - rivalBonus));
}

/** Her running day total at `hour` (from 5), with the seeded wobble of the day. */
export function rivalTotal(day, hour, seed, rivalBonus = 0) {
  const hours = Math.max(0, hour - 5);
  const wobble = 0.9 + hash(seed, day) * 0.25;
  return Math.round(rivalPace(day, rivalBonus) * hours * wobble);
}

/** Her final total for the day, compared with the player's ledger at day end. */
export function rivalSettled(day, seed, rivalBonus = 0) {
  return rivalTotal(day, 21, seed, rivalBonus);
}

/** How far through the day she is, 0-1, for the rival bar. */
export function rivalProgress(hour) {
  return Math.max(0, Math.min(1, (hour - 5) / 16));
}
