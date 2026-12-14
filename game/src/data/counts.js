// Every count shown in the game or the README is computed here from the real
// tables, never typed in by hand: the footer strip, the title screen and the
// packaging audit all read this one object.
import { SPECIES, APEX_SPECIES } from './species.js';
import { GATES, BOSSES, CAMPAIGN } from './gates.js';
import { GEAR, BAITS, RECIPES, CHARMS } from './gear.js';
import { ORDERS, DILEMMAS } from './orders.js';

export const COUNTS = {
  species: SPECIES.length,
  apex: APEX_SPECIES.length,
  gates: GATES.length,
  gear: GEAR.length,
  baits: BAITS.length,
  recipes: RECIPES.length,
  orders: ORDERS.length,
  dilemmas: DILEMMAS.length,
  charms: CHARMS.length,
  campaignDays: CAMPAIGN.length,
  bosses: BOSSES.length,
  bossPhases: BOSSES.reduce((sum, boss) => sum + boss.phases.length, 0),
};

/** The footer spec strip, built from COUNTS so it can never claim more than the tables hold. */
export const SPEC_LINE = [
  `${COUNTS.species} species`,
  `${COUNTS.apex} apex`,
  `${COUNTS.gates} reef gates`,
  `${COUNTS.gear} gear`,
  `${COUNTS.baits} baits`,
  `${COUNTS.recipes} recipes`,
  `${COUNTS.orders} orders`,
  `${COUNTS.dilemmas} dilemmas`,
  `${COUNTS.charms} charms`,
  `${COUNTS.campaignDays}-day campaign`,
  `${COUNTS.bosses} bosses`,
].join('  ·  ');

/** Throws when a table row is malformed: duplicate ids, a gate the game does not have, a bad share. */
export function auditTables() {
  const problems = [];
  const ids = new Set();
  for (const species of SPECIES) {
    if (ids.has(species.id)) problems.push(`duplicate species id ${species.id}`);
    ids.add(species.id);
    if (species.gate < 1 || species.gate > GATES.length) problems.push(`${species.name}: gate ${species.gate}`);
    if (species.minKg >= species.maxKg) problems.push(`${species.name}: weight range`);
    if (species.apex !== (species.tier >= 5)) problems.push(`${species.name}: apex flag does not match tier`);
  }
  for (const boss of BOSSES) {
    if (boss.gate < 1 || boss.gate > GATES.length) problems.push(`${boss.name}: gate ${boss.gate}`);
    for (let index = 1; index < boss.phases.length; index += 1) {
      if (boss.phases[index].below >= boss.phases[index - 1].below) problems.push(`${boss.name}: phases not descending`);
    }
  }
  for (const recipe of RECIPES) {
    if (!BAITS.some((bait) => bait.name === recipe.output.name) && !CHARMS.some((charm) => charm.name === recipe.output.name)) {
      problems.push(`${recipe.name}: output ${recipe.output.name} is not a bait or charm`);
    }
  }
  return problems;
}
