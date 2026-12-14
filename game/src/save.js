// The run is saved between days in localStorage, so a closed tab does not lose a
// campaign. Nothing here is required to play: a storage failure (a private
// window, a hosted page with storage blocked) just means the run lasts one visit.
const KEY = 'karang-ledger-save-v1';

const KEPT = [
  'seed', 'day', 'hour', 'purse', 'rep', 'owned', 'charms', 'baitStock', 'bait',
  'bossesBeaten', 'campaignStars', 'campaignDone', 'totalAll', 'rivalAll',
];

export function saveRun(state) {
  try {
    const data = {};
    for (const key of KEPT) data[key] = state[key];
    data.livewell = state.livewell.map((fish) => ({ id: fish.id, speciesId: fish.species.id, kg: fish.kg, caughtHour: fish.caughtHour, heldAt: fish.heldAt }));
    data.landed = state.landed;
    data.ledger = state.ledger;
    localStorage.setItem(KEY, JSON.stringify(data));
    return true;
  } catch {
    return false;
  }
}

export function loadRun() {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function clearRun() {
  try {
    localStorage.removeItem(KEY);
  } catch {
    // Nothing stored, nothing to clear.
  }
}
