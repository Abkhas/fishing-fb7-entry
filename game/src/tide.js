// The tide clock: the reef's one clock. Height follows a slow sine between the
// low and high marks, offset by the day's tide bias; each of the eight gates
// opens and closes as the height crosses its own threshold. Every cast, every
// fight and every live-well hour advances the same clock.
import { TIDE } from './config.js';
import { GATES } from './data/gates.js';

export function tideHeight(hour, bias = 0) {
  const phase = ((hour - TIDE.openHour) / TIDE.cycleHours) * Math.PI * 2;
  const middle = (TIDE.high + TIDE.low) / 2;
  const swing = (TIDE.high - TIDE.low) / 2;
  const height = middle + swing * Math.sin(phase - Math.PI / 2) + bias;
  return Math.max(TIDE.low - 0.05, Math.min(TIDE.high + 0.12, height));
}

/** The next hour (at or after `hour`) when the tide is at `minTide`, or null before the day closes. */
export function nextOpen(hour, minTide, bias = 0) {
  for (let at = hour; at <= TIDE.closeHour; at += 0.5) {
    if (tideHeight(at, bias) >= minTide) return at;
  }
  return null;
}

/** Gate states at an hour: open, closed, or closing within the next half hour. */
export function gateStates(hour, bias = 0) {
  const height = tideHeight(hour, bias);
  const soon = tideHeight(hour + 0.5, bias);
  return GATES.map((gate, index) => {
    const open = height >= gate.minTide;
    const stays = soon >= gate.minTide;
    return {
      ...gate,
      index: index + 1,
      open,
      closing: open && !stays,
      height,
      // How much of the next half hour is left before it shuts, for the gate timer bar.
      timeLeft: open && !stays ? 0.5 : open ? 1 : 0,
    };
  });
}

export function openGates(hour, bias = 0) {
  return gateStates(hour, bias).filter((gate) => gate.open);
}

/** The tide stage name used on the clock face and in the log. */
export function tideStage(hour, bias = 0) {
  const height = tideHeight(hour, bias);
  if (height < 0.6) return 'Low slack';
  if (height < 1.2) return 'Making';
  if (height < 1.8) return 'Mid flood';
  if (height < 2.3) return 'High water';
  return 'Spring high';
}
