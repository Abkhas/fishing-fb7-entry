// Harbor orders and reef dilemmas. An order asks for a number of a species,
// a family or any fish of a tier by its deadline hour; paying it gives cents
// and reef reputation. A dilemma is a card with two or three priced choices:
// `effect` keys are applied by campaign.js (cents, rep, tide (hours), bait,
// charm, livewell (fish survive), rival (cents off Sera), gear).

const ORDER_ROWS = [
  ['Sunleaf Sundries', 'Mira the fishmonger', { kind: 'species', name: 'Sunleaf Damsel' }, 3, 12, 3200, 4],
  ['Glass House', 'Mira the fishmonger', { kind: 'species', name: 'Glass Perch' }, 2, 11, 2600, 3],
  ['Puffer for the Doctor', 'Doctor Osman', { kind: 'species', name: 'Thornback Puffer' }, 1, 14, 2200, 4],
  ['Wrasse Service', 'The Coral Inn', { kind: 'species', name: 'Copper Wrasse' }, 3, 13, 3100, 3],
  ['Pipefish Study', 'Doctor Osman', { kind: 'species', name: 'Ribbon Pipefish' }, 2, 15, 3000, 5],
  ['Ray of the Day', 'Mira the fishmonger', { kind: 'species', name: 'Sand Dollar Ray' }, 1, 12, 2400, 3],
  ['Goby Census', 'Reef Warden', { kind: 'species', name: 'Fiddler Goby' }, 4, 16, 3600, 5],
  ['Snapper Supper', 'The Coral Inn', { kind: 'species', name: 'Bluecheek Snapper' }, 2, 14, 3400, 4],
  ['Trigger Treat', 'The Coral Inn', { kind: 'species', name: 'Clown Trigger' }, 2, 15, 3800, 4],
  ['Bream Basket', 'Mira the fishmonger', { kind: 'species', name: 'Sea Bream' }, 3, 13, 4000, 4],
  ['Gar for the Lure Shop', 'Kito\'s Lures', { kind: 'species', name: 'Needle Gar' }, 2, 16, 3300, 3],
  ['Filefish Fashion', 'The Coral Inn', { kind: 'species', name: 'Painted Filefish' }, 2, 17, 3500, 4],
  ['Grouper Order', 'The Coral Inn', { kind: 'species', name: 'Coral Steps Grouper' }, 1, 15, 5200, 6],
  ['Sweetlips Plate', 'The Coral Inn', { kind: 'species', name: 'Tiger Sweetlips' }, 1, 16, 5000, 6],
  ['Lionfish Cull', 'Reef Warden', { kind: 'species', name: 'Featherfin Lionfish' }, 2, 18, 6400, 9],
  ['Tang Tank', 'Kito\'s Lures', { kind: 'species', name: 'Razor Tang' }, 2, 15, 4600, 5],
  ['Trevally Haul', 'Mira the fishmonger', { kind: 'species', name: 'Golden Trevally' }, 1, 17, 5600, 6],
  ['Moray Removal', 'Reef Warden', { kind: 'species', name: 'Banded Moray' }, 1, 19, 5800, 8],
  ['Stonefish Warning', 'Doctor Osman', { kind: 'species', name: 'Stonefish' }, 1, 18, 6200, 8],
  ['Parrot Platter', 'The Coral Inn', { kind: 'species', name: 'Parrot Wrasse' }, 2, 16, 5200, 5],
  ['Eagle Ray Pass', 'Reef Warden', { kind: 'species', name: 'Spotted Eagle Ray' }, 1, 19, 6800, 9],
  ['Kelp Eel Job', 'Reef Warden', { kind: 'species', name: 'Kelp Rift Eel' }, 1, 20, 8200, 10],
  ['Tarpon Trophy', 'Kito\'s Lures', { kind: 'species', name: 'Mirror Lagoon Tarpon' }, 1, 18, 9600, 11],
  ['Queenfish Press', 'Mira the fishmonger', { kind: 'species', name: 'Bronze Queenfish' }, 1, 17, 8800, 9],
  ['Barracuda Cleanup', 'Reef Warden', { kind: 'species', name: 'Silver Barracuda' }, 2, 20, 9800, 12],
  ['Shark Watch', 'Reef Warden', { kind: 'species', name: 'Reef Shark' }, 1, 20, 11000, 14],
  ['Halocline Sample', 'Doctor Osman', { kind: 'species', name: 'Halocline Cod' }, 1, 21, 13800, 15],
  ['Moonreel Prayer', 'The Coral Inn', { kind: 'species', name: 'Moonreel Grouper' }, 1, 21, 15200, 16],
  ['Wahoo Wish', 'Kito\'s Lures', { kind: 'species', name: 'Basalt Wahoo' }, 1, 20, 14400, 14],
  ['Apex Buyer', 'The Silent Buyer', { kind: 'tier', tier: 5 }, 1, 21, 26000, 22],
  ['Ghostwater Contract', 'The Silent Buyer', { kind: 'tier', tier: 6 }, 1, 21, 42000, 30],
  ['Predator Purge', 'Reef Warden', { kind: 'family', family: 'predator' }, 3, 20, 12000, 12],
  ['Reef Restoration', 'Reef Warden', { kind: 'family', family: 'reef' }, 6, 21, 9000, 16],
  ['Deep Survey', 'Doctor Osman', { kind: 'family', family: 'deep' }, 2, 21, 16000, 15],
  ['Migratory Tag', 'Doctor Osman', { kind: 'family', family: 'migratory' }, 2, 21, 15000, 14],
  ['Ghost Ledger', 'The Silent Buyer', { kind: 'family', family: 'ghost' }, 1, 21, 18000, 18],
];

const wantText = (wants) => wants.kind === 'species' ? wants.name : wants.kind === 'family' ? `${wants.family} family` : `tier ${wants.tier}`;

export const ORDERS = ORDER_ROWS.map(([name, client, wants, count, deadlineHour, reward, rep], index) => ({
  id: `ord-${String(index + 1).padStart(2, '0')}`, name, client, wants, wantText: wantText(wants), count, deadlineHour, reward, rep,
}));

const DILEMMA_ROWS = [
  ['Tangled Turtle', 'A green turtle is wrapped in old line under the boat.', [
    ['Free it (20 minutes)', { tide: 0.33, rep: 12 }],
    ['Cut it loose and fish on', { cents: 0, rep: -4 }],
  ]],
  ['The Hungry Gull', 'A gull keeps diving at your live-well.', [
    ['Shield the well', { cents: -300, livewell: 0.15 }],
    ['Let it take one', { cents: 0, livewell: -0.2 }],
  ]],
  ['Sera\'s Broadcast', 'Sera\'s ghost boat calls on the radio, mocking your total.', [
    ['Answer her', { rival: -900, rep: 2 }],
    ['Stay quiet', { cents: 0 }],
  ]],
  ['Marker Buoy', 'A lost marker buoy drifts past, still tied to a full trap.', [
    ['Haul the trap', { cents: 1600, tide: 0.33 }],
    ['Leave it', { rep: 3 }],
  ]],
  ['Oil Slick', 'A thin rainbow slick creeps toward the reef.', [
    ['Report it on the radio', { rep: 10, tide: 0.33 }],
    ['Skim it yourself', { cents: -200, rep: 6 }],
    ['Fish the clean side', { cents: 400 }],
  ]],
  ['The Old Man\'s Line', 'An old fisherman on a skiff asks for a tow to harbor.', [
    ['Tow him in', { tide: 0.66, rep: 8 }],
    ['Toss him a rope and keep fishing', { cents: 300, rep: -2 }],
  ]],
  ['Pearl in the Oyster', 'Your net drags up an oyster the size of your fist.', [
    ['Open it', { cents: 2400 }],
    ['Sell it unopened', { cents: 1200, rep: 2 }],
  ]],
  ['Baby Grouper', 'A grouper too small to sell hangs on your line.', [
    ['Release it gently', { rep: 8 }],
    ['Keep it anyway', { cents: 500, rep: -8 }],
  ]],
  ['Market Rumor', 'A whisper says the price of deep fish is about to move.', [
    ['Act on it', { cents: -400, market: 0.12 }],
    ['Ignore it', { cents: 0 }],
  ]],
  ['Ghost Light', 'A pale light circles under the hull.', [
    ['Follow it', { tide: 0.33, ghost: 0.25 }],
    ['Cut the light with a charm', { charm: 'Ghost Charm' }],
  ]],
  ['Storm Cell', 'A black squall line climbs over the horizon.', [
    ['Run for harbor', { tide: 0.66, cents: 0 }],
    ['Ride it out', { cents: 1800, livewell: -0.1 }],
  ]],
  ['Dock Fee', 'The harbor master wants this month\'s mooring fee.', [
    ['Pay it', { cents: -800, rep: 4 }],
    ['Argue', { cents: 0, rep: -4 }],
  ]],
  ['Drifting Crate', 'A crate of unlabelled bait bobs past.', [
    ['Open it', { bait: 6 }],
    ['Sink it', { rep: 2 }],
  ]],
  ['Sera\'s Net', 'Sera\'s ghost net drifts across your gate, full of fish.', [
    ['Take her fish', { cents: 2200, rival: 600 }],
    ['Cut the net free', { rep: 10 }],
  ]],
  ['The Silent Buyer', 'A hooded figure offers a charm for a favor.', [
    ['Take the deal', { charm: 'Serpent Charm', rep: -6 }],
    ['Refuse', { rep: 4 }],
  ]],
  ['Bleeding Fish', 'A hooked fish is bleeding badly; it will die in the well.', [
    ['Release it now', { rep: 5 }],
    ['Keep it for the market', { cents: 700, livewell: -0.15 }],
  ]],
  ['Tide Surge', 'A surge pushes the water up the reef fast.', [
    ['Fish the surge', { tide: 0.33, market: 0.05 }],
    ['Wait it out', { cents: 0, rep: 2 }],
  ]],
  ['Lost Lure Box', 'A lure box floats by with a good charm inside.', [
    ['Keep it', { charm: 'Quick Bite' }],
    ['Hunt the owner', { tide: 0.66, rep: 8 }],
  ]],
  ['Reef Warden Call', 'The warden needs a count of the spawning grouper.', [
    ['Help count', { tide: 0.66, rep: 12 }],
    ['Ask for payment', { cents: 1800, rep: 0 }],
  ]],
  ['The Ledger Thief', 'Someone has been skimming the harbor ledger.', [
    ['Investigate', { tide: 0.66, cents: 1400, rep: 6 }],
    ['Let it go', { cents: -600, rep: -2 }],
  ]],
];

export const DILEMMAS = DILEMMA_ROWS.map(([name, text, choices], index) => ({
  id: `dil-${String(index + 1).padStart(2, '0')}`,
  name,
  text,
  choices: choices.map(([label, effect]) => ({ label, effect })),
}));
