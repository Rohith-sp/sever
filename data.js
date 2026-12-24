// Zones, ships and missions. Colours are a 3x3 grade applied to the whole picture, so a zone costs no extra art.
export const ZONES = [
  { n: 'Ember Ring', r: 'Fire starves when no hand feeds it.', h: 'Let go of the controls for 8 beats.', p: [1, 0, 0, 0, 1, 0, 0, 0, 1] },
  { n: 'Cold Quarter', r: 'Knock three times on a door with nothing behind it.', h: 'Try to open a black hole three times while the bar isn’t full.', p: [.1, .15, .75, .25, .75, .2, .95, .25, .1], tip: 'Hammers drop on the beat' },
  { n: 'Acid Works', r: 'Acid spares whoever walks the very edge.', h: 'Hug the side rail for 8 beats in total.', p: [.2, .6, .08, .78, .16, .04, .05, .09, .75], tip: 'The walls are moving' },
  { n: 'Red Shift', r: 'Things running away look red. Let every light run.', h: 'Skip 20 lights in a row.', p: [1.1, .1, .1, 0, .35, .15, .12, .1, .75], tip: 'Doors slide as you reach them' },
  { n: 'Event Horizon', r: 'Time stops at the horizon. Stop it three times.', h: 'Pause three times in this zone.', p: [.85, .2, .2, .35, .5, .3, .9, .2, .6], tip: 'Everything at once' },
  { n: 'Anything', r: 'The loneliest number here is the one counting you. Poke it.', h: 'Tap or click your score seven times.', p: [.55, .1, .45, .1, .8, .25, .75, .15, .4], tip: 'Good luck' },
];
export const SHIPS = [
  { n: 'Needle', d: 'Balanced. Three hull, no surprises.', c: 0, s: {}, hull: 3, steer: 1, cut: 8, hole: 20 },
  { n: 'Anvil', d: 'Five hull, but it steers like a truck.', c: 250, s: { w: 1.28, h: 1.35, l: .9, wing: .55, trim: [.5, .4, .1, 0], body: [.09, .085, .075, 0] }, hull: 5, steer: .72, cut: 8, hole: 20 },
  { n: 'Razor', d: 'Cuts recharge twice as fast. Two hull.', c: 600, s: { w: .8, l: 1.15, wing: 1.55, sweep: 1.0, trim: [.6, .03, .05, 0], body: [.03, .03, .035, 0] }, hull: 2, steer: 1.1, cut: 4, hole: 20 },
  { n: 'Maw', d: 'Black hole charges on 12 lights, not 20.', c: 1100, s: { w: 1.12, l: .95, wing: 1.15, sweep: -1.5, trim: [.25, .08, .6, 0], body: [.05, .035, .075, 0] }, hull: 3, steer: 1, cut: 8, hole: 12 },
  { n: 'Phantom', d: 'Near misses pay triple and give you light.', c: 1800, s: { w: .72, h: .8, l: 1.36, wing: 1.25, sweep: .7, trim: [.05, .5, .6, 0], body: [.16, .17, .19, 0] }, hull: 3, steer: 1.25, cut: 8, hole: 20, near: 3 },
];
export const MISSIONS = [ // k: what is counted, n: how many, r: reward in light, one: must happen in a single run
  { t: 'Cut the world 5 times', k: 'cuts', n: 5, r: 40 }, { t: 'Collect 60 lights', k: 'lights', n: 60, r: 40 }, { t: 'Open a black hole', k: 'holes', n: 1, r: 50 },
  { t: 'Finish 2 laps in one run', k: 'laps', n: 2, r: 60, one: 1 }, { t: 'Crush 40 walls', k: 'crushed', n: 40, r: 60 }, { t: 'Get 10 near misses', k: 'near', n: 10, r: 60 },
  { t: 'Beat a Warden', k: 'wardens', n: 1, r: 120 }, { t: 'Score 25,000 in one run', k: 'score', n: 25000, r: 90, one: 1 }, { t: 'Destroy 5 past selves', k: 'killed', n: 5, r: 80 },
  { t: 'Reach a x4 chain', k: 'chain', n: 4, r: 80, one: 1 }, { t: 'Feed 60 things to black holes', k: 'fed', n: 60, r: 100 }, { t: 'Finish a lap without a hit', k: 'clean', n: 1, r: 90, one: 1 },
  { t: 'Play 3 daily runs', k: 'daily', n: 3, r: 120 }, { t: 'Beat 3 Wardens', k: 'wardens', n: 3, r: 160 }, { t: 'Get 15 near misses in one run', k: 'near', n: 15, r: 140, one: 1 },
  { t: 'Score 80,000 in one run', k: 'score', n: 80000, r: 200, one: 1 }, { t: 'Beat 2 Wardens in one run', k: 'wardens', n: 2, r: 250, one: 1 }, { t: 'Finish 3 laps in a row without a hit', k: 'clean', n: 3, r: 300, one: 1 },
  { t: 'Reach Event Horizon', k: 'zone', n: 5, r: 400, one: 1 }, { t: 'Score 200,000 in one run', k: 'score', n: 200000, r: 500, one: 1 },
];

// what ended the run, and what to do about it
export const WHY = {
  wall: ['You hit a wall', 'One lane is always open. Look two rows ahead and move early.', 'a wall'],
  ham: ['A hammer crushed you', 'Its landing spot glows on the road before it drops. Leave that lane.', 'a hammer'],
  mv: ['A moving wall caught you', 'It swings side to side. Pass behind it, not in front.', 'a moving wall'],
  sl: ['The door slid away', 'Doors move one lane as you get close. Wait for the move, then commit.', 'a sliding door'],
  mine: ['You hit your own mine', 'Past laps drop mines on the line you rode. Take a different line each lap.', 'your own mine'],
  shot: ['The Warden shot you', 'It aims at where you are, so keep moving sideways.', 'a Warden shot'],
  ball: ['A boulder flattened you', 'Boulders roll toward you. Pick a side early.', 'a boulder'],
  trap: ['Something hit you', 'In the last stage, anything can. Keep moving and trust nothing.', 'something random'],
  gapNone: ['You fell into a gap with no cuts left', 'Cuts recharge over time. Always keep one saved for the next gap.', 'a gap'],
  gapHad: ['You fell into a gap', 'You had a cut ready. Use it while the road ahead is marked in white.', 'a gap'],
};
