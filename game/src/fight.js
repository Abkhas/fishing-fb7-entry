// The fight: one fish, one line, three meters. Reeling drains stamina but pulls
// tension up; letting go drops tension but gives the fish line back. A fish
// alternates runs (a bad moment to reel) and rests (the moment to reel), and the
// gate behind it is closing the whole time. Read the fish, do not mash.
import { BOSSES } from './data/gates.js';
import { SPECIES } from './data/species.js';

export const FIGHT = {
  tensionSnap: 100,
  danger: 82,
  slackLimit: 3.2,
  netRange: 3.5,
  beatenShare: 0.14,
};

let nextFightId = 1;

/**
 * Start a fight for a hooked species. `stats` is gearStats(): power, control,
 * retrieve, drag, grip. A boss fight passes the boss record and starts at full HP.
 */
export function startFight(species, kg, stats, options = {}) {
  const boss = options.boss ?? null;
  const staminaMax = Math.round((species.stamina + kg * 3.2) * (boss ? 1.6 : 1));
  const distanceMax = 26 + kg * 0.9;
  return {
    id: nextFightId++,
    species,
    kg,
    boss,
    bossName: boss ? boss.name : null,
    phaseIndex: 0,
    phase: boss ? boss.phases[0] : null,
    stamina: staminaMax,
    staminaMax,
    tension: 38,
    distance: distanceMax,
    distanceMax,
    gateMax: boss ? 55 : Math.max(28, 52 - species.tier * 2),
    gateSeconds: boss ? 55 : Math.max(28, 52 - species.tier * 2),
    drag: stats.drag,
    behavior: 'rest',
    behaviorLeft: 1.4,
    runSpeed: 2.2 + species.power * 0.22,
    slack: 0,
    time: 0,
    over: false,
    result: null, // 'landed' | 'snapped' | 'escaped' | 'slack'
    flash: 0,     // seconds of the last event's visual pulse
    events: [],
  };
}

function pushEvent(fight, kind, text) {
  fight.events.push({ kind, text, at: fight.time });
  if (fight.events.length > 8) fight.events.shift();
  fight.flash = 0.6;
}

/** Advance one fight by dt seconds with the player's input ({ reeling, drag, tighten }). */
export function stepFight(fight, dt, input, stats) {
  if (fight.over) return fight;
  fight.time += dt;
  fight.flash = Math.max(0, fight.flash - dt);
  if (input.tighten !== 0) fight.drag = Math.max(1, Math.min(10, fight.drag + input.tighten));

  const phasePressure = fight.phase ? fight.phase.pressure : 1;
  const phaseDrain = fight.phase ? fight.phase.drain : 1;
  const behavior = fight.behavior;

  if (input.reeling) {
    fight.tension += (5.2 + fight.drag * 1.15) * phasePressure / stats.control * dt;
    const drain = (1.5 + fight.drag * 0.52) * stats.power * phaseDrain * (behavior === 'run' ? 0.42 : 1);
    fight.stamina = Math.max(0, fight.stamina - drain * dt);
    if (fight.tension > 16) fight.distance = Math.max(0, fight.distance - stats.retrieve * (2.0 + (behavior === 'run' ? 0.2 : 0.7)) * dt);
  } else {
    fight.tension -= 13 * stats.control * dt;
    if (behavior === 'rest') fight.stamina = Math.min(fight.staminaMax, fight.stamina + 2.1 * dt);
  }

  if (behavior === 'run') {
    fight.distance = Math.min(fight.distanceMax + 4, fight.distance + fight.runSpeed * dt);
    fight.tension += 4.5 * phasePressure * dt;
  }

  // A beaten fish stops running and comes to the boat.
  if (fight.stamina <= fight.staminaMax * FIGHT.beatenShare) {
    fight.distance = Math.max(0, fight.distance - 1.8 * dt);
  }

  fight.tension = Math.max(0, Math.min(FIGHT.tensionSnap, fight.tension));
  fight.behaviorLeft -= dt;
  if (fight.behaviorLeft <= 0) {
    fight.behavior = behavior === 'run' ? 'rest' : 'run';
    const gap = fight.phase ? fight.phase.runGap : 3.4;
    fight.behaviorLeft = fight.behavior === 'run' ? gap * (0.7 + 0.5 * Math.random()) : gap * (0.5 + 0.4 * Math.random());
    if (fight.behavior === 'run') pushEvent(fight, 'run', 'The fish runs!');
  }

  // Boss phases: the next one starts when HP falls below its share.
  if (fight.boss) {
    const next = fight.boss.phases[fight.phaseIndex + 1];
    if (next && fight.stamina / fight.staminaMax <= next.below) {
      fight.phaseIndex += 1;
      fight.phase = next;
      fight.behavior = 'run';
      fight.behaviorLeft = 1.2;
      pushEvent(fight, 'phase', `${fight.boss.name}: ${next.name}`);
    }
  }

  // Too little tension: the hook works loose.
  fight.slack = fight.tension < 10 ? fight.slack + dt : 0;
  fight.gateSeconds = Math.max(0, fight.gateSeconds - dt);

  if (fight.tension >= FIGHT.tensionSnap) {
    fight.over = true;
    fight.result = 'snapped';
    pushEvent(fight, 'snap', 'The line parts.');
  } else if (fight.gateSeconds <= 0) {
    fight.over = true;
    fight.result = 'escaped';
    pushEvent(fight, 'gate', 'The gate closes behind it.');
  } else if (fight.slack >= FIGHT.slackLimit) {
    fight.over = true;
    fight.result = 'slack';
    pushEvent(fight, 'slack', 'The hook pulls free.');
  } else if (fight.distance <= FIGHT.netRange && fight.stamina <= fight.staminaMax * FIGHT.beatenShare) {
    fight.over = true;
    fight.result = 'landed';
    pushEvent(fight, 'net', 'In the net.');
  }
  return fight;
}

/** Tension as a readable word, for the HUD and the log. */
export function tensionWord(fight) {
  if (fight.tension >= FIGHT.danger) return 'SCREAMING';
  if (fight.tension >= 62) return 'tight';
  if (fight.tension >= 30) return 'holding';
  if (fight.tension >= 10) return 'loose';
  return 'SLACK';
}

/** Boss by id, for the campaign map and the boss cast. */
export function bossById(id) {
  return BOSSES.find((boss) => boss.id === id);
}

/** A fight for a boss, its species looked up from the boss record. */
export function startBossFight(bossId, stats) {
  const boss = bossById(bossId);
  if (!boss) return null;
  const species = SPECIES.find((fish) => fish.name === boss.species) ?? SPECIES[0];
  const named = { ...species, name: boss.species, tier: 6, power: Math.max(species.power, 9), stamina: Math.max(species.stamina, 180), vitality: Math.min(species.vitality, 0.2) };
  const fight = startFight(named, 30, stats, { boss });
  fight.gateMax = 60;
  fight.gateSeconds = 60;
  return fight;
}
