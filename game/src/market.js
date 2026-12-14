// The money side of the reef, in whole cents so every row sums exactly.
// A species has a base cents-per-kilogram price and a demand curve that peaks
// at its own hour and decays away from it: the same fish is worth less at 3 pm
// than at 7 am. Holding it in the live-well moves it to a later hour at a risk
// of death, and releasing it pays reef reputation instead of money.
import { SPECIES } from './data/species.js';

/** Demand multiplier at `hour`: 1.25 at the peak, falling by 0.05 an hour, never under the floor. */
export function demandAt(species, hour) {
  const peak = (species.fromHour + species.toHour) / 2;
  const distance = Math.abs(hour - peak);
  return Math.max(0.45, 1.25 - 0.05 * distance);
}

/** Cents for one catch: per-kg price at this hour, times kilograms, times the gear and charm bonuses. */
export function catchValue(species, kg, hour, bonuses = {}) {
  const multiplier = 1 + (bonuses.price ?? 0) + (bonuses.ledger ?? 0);
  const cents = species.centsPerKg * demandAt(species, hour) * kg * multiplier;
  return Math.round(cents);
}

/** The price a held fish would fetch `hours` later (the tide clock may pass midnight: hour wraps at 24). */
export function heldValue(species, kg, hour, hours, bonuses = {}) {
  return catchValue(species, kg, (hour + hours) % 24, bonuses);
}

/**
 * Chance a fish dies in the live-well over `hours`: 1 - (1 - hourly risk)^hours,
 * where the hourly risk is the species' fragility over its vitality, softened by
 * the live-well and charms. Exact and re-derivable; returned as a 0-1 number.
 */
export function deathChance(species, hours, survivalMultiplier = 1) {
  const hourly = (1 - species.vitality) * 0.35 / survivalMultiplier;
  return 1 - Math.pow(1 - Math.min(0.9, hourly), hours);
}

/** Cents you can expect from holding: value later times the chance it lives. */
export function holdExpectation(species, kg, hour, hours, survivalMultiplier = 1, bonuses = {}) {
  const later = heldValue(species, kg, hour, hours, bonuses);
  const chance = deathChance(species, hours, survivalMultiplier);
  return Math.round(later * (1 - chance));
}

/** Dollars from cents, always with two places and never rounded twice. */
export function money(cents) {
  const sign = cents < 0 ? '-' : '';
  const abs = Math.abs(Math.round(cents));
  return `${sign}$${Math.floor(abs / 100)}.${String(abs % 100).padStart(2, '0')}`;
}

/** Dollars from cents without the cents when they are zero, for tight HUD labels. */
export function moneyShort(cents) {
  const rounded = Math.round(cents);
  return rounded % 100 === 0 ? `$${rounded / 100}` : money(rounded);
}

/** The species whose demand peaks nearest this hour, for the market board's headline. */
export function hottestSpecies(hour) {
  let best = SPECIES[0];
  let bestDemand = -1;
  for (const species of SPECIES) {
    const demand = demandAt(species, hour);
    if (demand > bestDemand) {
      best = species;
      bestDemand = demand;
    }
  }
  return { species: best, demand: bestDemand };
}
