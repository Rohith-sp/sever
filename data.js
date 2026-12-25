// Zones, ships and missions. Colours are a 3x3 grade applied to the whole picture, so a zone costs no extra art.
export const ZONES = [
  { n: 'Ember Ring', r: 'Fire starves when no hand feeds it.', h: 'Let go of the controls for {n} beats.', q: [8, 10, 14], x: 'You know how to kill a campfire. Do that to your ship, for longer than feels safe.', p: [1, 0, 0, 0, 1, 0, 0, 0, 1], tip: 'Fires swell as you get near', boss: 'Mayor of Fire\nStill campaigning', say: 'Is that you? Good. Keep driving.', why: 'Fire forgot how to stay small', odd: [['Heat haze', 10, 'drunk', .5], ['Flare-up', 8, 'surge', 16], ['Smoke break', 7, 'dark', .7], ['Ember rain', 8, 'light', 1]] },
  { n: 'Cold Quarter', r: 'Knock three times on a door with nothing behind it.', h: 'Try to open a black hole {n} times while the bar isn’t full.', q: [3, 3, 5], x: 'The cold is hard of hearing. Knock on nothing, once for every finger on a hand.', p: [.1, .15, .75, .25, .75, .2, .95, .25, .1], tip: 'Hammers drop on the beat', boss: 'Mayor of Ice\nNo comment', say: 'Extra cheese. You know why.', why: 'Ice falls in hammer form now', odd: [['Black ice', 8, 'steerK', .4], ['Frozen clock', 8, 'surge', -40], ['Hail', 6, 'hail', 1], ['Shivers', 8, 'bob', .8]] },
  { n: 'Acid Works', r: 'Acid spares whoever walks the very edge.', h: 'Hug the side rail for {n} beats in total.', q: [5, 8, 14], x: 'The gutter is the only clean place in this town. Move in.', p: [.2, .6, .08, .78, .16, .04, .05, .09, .75], tip: 'The walls are moving', boss: 'Mayor of Acid\nDissolved the council', say: 'Don’t hit the next wall. I remember it.', why: 'Walls gave up on staying put', odd: [['Melted road', 10, 'drunk', .9], ['Shrinking fumes', 12, 'size', .5], ['Toxic disco', 10, 'disco', 1], ['Sticky walls', 8, 'homing', .7], ['Bubbles', 8, 'boulders', 1]] },
  { n: 'Red Shift', r: 'Things running away look red. Let every light run.', h: 'Skip {n} lights in a row.', q: [12, 20, 30], x: 'Greed glows. Turn it down thirty times without a slip.', p: [1.1, .1, .1, 0, .35, .15, .12, .1, .75], tip: 'Doors slide as you reach them', boss: 'Mayor of Speed\nLate for everything', say: 'You were faster last time.', why: 'Speed is leaving, and so are the doors', odd: [['Runaway road', 8, 'surge', 28], ['Shy walls', 10, 'homing', -1.4], ['Tail wind', 8, 'steerK', 2.4], ['Stretched light', 10, 'fish', .7]] },
  { n: 'Event Horizon', r: 'Time stops at the horizon. Stop it three times.', h: 'Pause {n} times in this zone.', q: [3, 3, 5], x: 'A clock that stops five times isn’t broken. It’s an invitation.', p: [.85, .2, .2, .35, .5, .3, .9, .2, .6], tip: 'Rows jump on the beat and land back in their lane', boss: 'Mayor of Time\nRe-elected yesterday', say: 'What day is it over there?', why: 'Time trips over its own feet here', odd: [['Upside down', 8, 'roll', Math.PI], ['Left is right', 6, 'rev', 1], ['Mirror hour', 8, 'mirror', 1], ['Every you at once', 10, 'crowd', 1], ['Slow light', 8, 'surge', -50]] },
  { n: 'Signal Lost', r: 'The honest walls hurt. Trust the liars.', h: 'Drive through {n} flickering walls when there was a real opening.', q: [3, 5, 7], x: 'Reality is overrated. When it leaves you a way out, don’t take it. Seven times.', p: [.42, .4, .1, .5, .5, .3, .46, .55, .55], tip: 'Flickering walls are fake. Drive through', boss: 'Mayor of Nothing\nPossibly not here', say: 'I’m real. Probably. Hurry.', why: 'Nothing here is sure it exists', odd: [['Bad reception', 8, 'retro', 1], ['Wrong channel', 8, 'neg', 1], ['Lag', 8, 'steerK', .45], ['Static', 10, 'dark', .5]] },
  { n: 'Jaw Street', r: 'The mouth is hungry. Feed it to a bigger one.', h: 'Drop {n} walls into black holes.', q: [8, 14, 22], x: 'Big fish, small fish. You own the biggest fish in space.', p: [1.05, .25, .25, .22, .35, .35, .5, .25, .4], tip: 'Walls bite shut. Get in the open lane', boss: 'Mayor of Jaws\nOpen for lunch', say: 'I’m starving. Since tomorrow.', why: 'The street skipped breakfast', odd: [['Chewing', 8, 'bob', .9], ['Swallowed', 10, 'dark', .6], ['Bite-sized', 10, 'size', .5], ['Hungry walls', 8, 'homing', .6]] },
  { n: 'Laser Choir', r: 'A choir needs a conductor. Wave your whole arm.', h: 'Sweep from rail to rail {n} times without stopping.', q: [5, 7, 10], x: 'Left wall. Right wall. Left wall. The front row wants ten.', p: [.95, .2, .5, .66, .3, .15, .16, .15, 1.05], tip: 'Lit lanes fire on the beat. Leave them', boss: 'Mayor of Noise\nSINGING', say: 'I can hear you coming. I always do.', why: 'The choir sings in lasers', odd: [['High note', 8, 'fish', .8], ['Choir practice', 10, 'disco', 1], ['Double time', 8, 'surge', 20], ['Off key', 8, 'drunk', .8]] },
  { n: 'Blackout Row', r: 'The dark only opens for empty hands.', h: 'Have no cuts and an empty black hole bar for {n} beats.', q: [2, 3, 5], x: 'Spend everything. Pick up nothing. Count to five.', p: [.06, .1, .8, .4, .34, .25, .38, .34, .08], tip: 'Walls vanish up close. Remember them', boss: 'Mayor of Dark\nGuess where', say: 'The lights are off. You left them off.', why: 'Somebody ate the light', odd: [['Power cut', 8, 'dark', .8], ['Candles', 8, 'light', 1], ['Moonwalk', 6, 'rev', 1], ['Night traffic', 8, 'boulders', 1]] },
  { n: 'Last Address', r: 'Nobody’s home until you ring properly. Up the stairs, down the stairs, up again.', h: 'Flick up, down, up within {n} beats.', q: [6, 4, 3], x: 'Three rings. The middle one is upside down. Be quick, the pizza is dying.', p: [1, .35, .2, .62, .5, .4, .4, .35, .95], tip: 'Everything this city has. Good luck', boss: 'Mayor of You\nHe knows your route', say: 'Use your key.', why: 'This district lost its own address', odd: [['Wrong turn', 6, 'rev', 1], ['Wrong floor', 8, 'roll', Math.PI], ['Wrong year', 8, 'retro', 1], ['Wrong you', 10, 'crowd', 1], ['Running late', 8, 'surge', 24], ['Hail again', 6, 'hail', 1]] },
  { n: 'Anything', r: 'The loneliest number here is the one counting you. Poke it.', h: 'Tap or click your score {n} times.', q: [7, 7, 7], p: [.55, .1, .45, .1, .8, .25, .75, .15, .4], tip: 'Good luck', boss: 'Mayor of Anything\nNobody voted', why: 'Every rule it ate ended up here' },
];
// The intro, one line per shot: [caption, seconds, bar of the score in music.js]. *Starred* words are drawn big.
// The matching camera moves are in story() in game.js.
export const STORY = [
  ['The year is *9999*', 3.2, 12],
  ['The city ran out of space', 3.2, 0],
  ['So they rolled it up. Like a *burrito*', 3.2, 1],
  ['Then somebody dropped a *black hole* in it', 3.2, 2],
  ['It didn’t eat the city. It ate the *rules*', 3.2, 3],
  ['Fire. Ice. Gravity. Time. Every district lost one', 3.2, 13],
  ['The mayor went in to fix it', 3.2, 4],
  ['He came back as *this*', 3.2, 5],
  ['And you? You deliver *pizza*', 3.2, 6],
  ['A new address every day. Always past the black hole', 3.2, 7],
  ['Luckily, your pizza cutter also cuts *roads*', 3.2, 8],
  ['Time broke too. So the traffic is *you*', 3.2, 9],
  ['The pizza is getting *cold*', 3.2, 10],
  ['', 3.2, 11],
];
// The ending, after Last Address. Same format; the shots are in story() too.
export const ENDING = [
  ['The last lock *gives*', 3.2, 3],
  ['And where every road runs out, there’s a *door*', 3.2, 12],
  ['*Ding dong*', 3.2, 14],
  ['Somebody’s home', 3.2, 6],
  ['It’s *you*', 3.2, 5],
  ['You from tomorrow. You were *hungry*', 3.2, 9],
  ['Pizza *delivered*', 3.2, 11],
  ['He didn’t *tip*', 3.2, 15],
];
// Slab War is finished but locked. To release it: set this to true, add 'war.js' and 'net.js' to FILES in sw.js,
// and add wss://0.peerjs.com to connect-src in index.html.
export const MULTIPLAYER = false;
// what each mode changes. Anything ignores all of this.
// cool: seconds to refill one cut. lock: seconds between cuts. heat: refill time is multiplied by this while two charges are gone. back: charge returned by hitting an open Warden
// hole: light needed for a black hole. cold: seconds before lights count again. att, win: beats a Warden attacks, then stays open
export const MODES = [
  { n: 'Easy', d: 'Slower, wider doors, two extra lives, quick refills', bpm: 0, dense: .3, fill: .74, door: 1, sway: 1.2, gap: 1, ghosts: 1, boss: 2, shot: 3, hull: 2, cool: 8, lock: 1.5, heat: 1.25, back: 1, hole: 1, cold: 6, att: 6, win: 4.6, pts: 1, light: 1 },
  { n: 'Medium', d: 'As intended. Score x1.5', bpm: 12, dense: 1, fill: 1, door: 0, sway: 2, gap: 0, ghosts: 2, boss: 3, shot: 2, hull: 0, cool: 11, lock: 2.5, heat: 1.6, back: 1, hole: 1.3, cold: 10, att: 6, win: 3.6, pts: 1.5, light: 1.25 },
  { n: 'Hard', d: 'Fast, packed, slow refills, no hints. Score x2', bpm: 24, dense: 1.35, fill: 1.12, door: 0, sway: 2.6, gap: 0, ghosts: 3, boss: 4, shot: 2.2, hull: 0, cool: 14, lock: 3.5, heat: 2, back: .5, hole: 1.6, cold: 14, att: 7, win: 4, pts: 2, light: 1.5 },
];
export const SHIPS = [
  { n: 'Needle', d: 'Balanced. Three lives, no surprises.', c: 0, s: {}, hull: 3, steer: 1, cut: 8, hole: 20 },
  { n: 'Anvil', d: 'Five lives, but it steers like a truck.', c: 250, s: { w: 1.28, h: 1.35, l: .9, wing: .55, trim: [.5, .4, .1, 0], body: [.09, .085, .075, 0] }, hull: 5, steer: .72, cut: 8, hole: 20 },
  { n: 'Razor', d: 'Cuts recharge twice as fast. Two lives.', c: 600, s: { w: .8, l: 1.15, wing: 1.55, sweep: 1.0, trim: [.6, .03, .05, 0], body: [.03, .03, .035, 0] }, hull: 2, steer: 1.1, cut: 4, hole: 20 },
  { n: 'Maw', d: 'Black hole needs 40% less light.', c: 1100, s: { w: 1.12, l: .95, wing: 1.15, sweep: -1.5, trim: [.25, .08, .6, 0], body: [.05, .035, .075, 0] }, hull: 3, steer: 1, cut: 8, hole: 12 },
  { n: 'Phantom', d: 'Near misses pay double and give you light.', c: 1800, s: { w: .72, h: .8, l: 1.36, wing: 1.25, sweep: .7, trim: [.05, .5, .6, 0], body: [.16, .17, .19, 0] }, hull: 3, steer: 1.25, cut: 8, hole: 20, near: 3 },
];
export const MISSIONS = [ // k: what is counted, n: how many, r: reward in light, one: must happen in a single run
  { t: 'Cut the world 5 times', k: 'cuts', n: 5, r: 40 }, { t: 'Collect 60 lights', k: 'lights', n: 60, r: 40 }, { t: 'Open a black hole', k: 'holes', n: 1, r: 50 },
  { t: 'Finish 2 laps in one run', k: 'laps', n: 2, r: 60, one: 1 }, { t: 'Crush 40 walls', k: 'crushed', n: 40, r: 60 }, { t: 'Get 10 near misses', k: 'near', n: 10, r: 60 },
  { t: 'Beat a Warden', k: 'wardens', n: 1, r: 120 }, { t: 'Score 25,000 in one run', k: 'score', n: 25000, r: 90, one: 1 }, { t: 'Destroy 5 past selves', k: 'killed', n: 5, r: 80 },
  { t: 'Reach a x4 chain', k: 'chain', n: 4, r: 80, one: 1 }, { t: 'Feed 60 things to black holes', k: 'fed', n: 60, r: 100 }, { t: 'Finish a lap without a hit', k: 'clean', n: 1, r: 90, one: 1 },
  { t: 'Play 3 daily runs', k: 'daily', n: 3, r: 120 }, { t: 'Beat 3 Wardens', k: 'wardens', n: 3, r: 160 }, { t: 'Get 15 near misses in one run', k: 'near', n: 15, r: 140, one: 1 },
  { t: 'Score 80,000 in one run', k: 'score', n: 80000, r: 200, one: 1 }, { t: 'Beat 2 Wardens in one run', k: 'wardens', n: 2, r: 250, one: 1 }, { t: 'Finish 3 laps in a row without a hit', k: 'clean', n: 3, r: 300, one: 1 },
  { t: 'Reach Event Horizon', k: 'zone', n: 5, r: 400, one: 1 }, { t: 'Score 200,000 in one run', k: 'score', n: 200000, r: 500, one: 1 },
  { t: 'Reach the last stage', k: 'zone', n: 11, r: 600, one: 1 }, { t: 'Beat a Warden on Hard', k: 'hard', n: 1, r: 200 }, { t: 'Beat 5 Wardens on Hard', k: 'hard', n: 5, r: 700 },
  { t: 'Drive through 15 holograms', k: 'holo', n: 15, r: 150 }, { t: 'Reach Laser Choir', k: 'zone', n: 8, r: 500, one: 1 }, { t: 'Reach Last Address', k: 'zone', n: 10, r: 800, one: 1 }, { t: 'Deliver the pizza', k: 'home', n: 1, r: 1000 }, // new missions go at the end: saves store their positions
];

// what ended the run, and what to do about it
export const WHY = {
  wall: ['Pizza, meet wall', 'One lane is always open. Look two rows ahead and move early.', 'a wall'],
  ham: ['Hammered. Thin crust now', 'Its landing spot glows on the road before it drops. Leave that lane.', 'a hammer'],
  gr: ['Extra crispy', 'They swell as you get close, up to a full lane. Pick the empty lane early.', 'a fire'],
  tk: ['Time jumped on you', 'The row hops a lane and back on every beat. It always lands where the lights are not.', 'a jumping wall'],
  mv: ['The wall moved first', 'It swings side to side. Pass behind it, not in front.', 'a moving wall'],
  sl: ['The door changed its mind', 'Doors move one lane as you get close. Wait for the move, then commit.', 'a sliding door'],
  jaw: ['The street ate your order', 'Jaws shut around one lane. The lights lead to it, so follow them early.', 'a pair of jaws'],
  las: ['Grilled by a choir', 'A lane glows for two beats before it fires. Leave it while it glows.', 'a laser'],
  dim: ['That was a wall', 'Walls vanish up close. Pick your lane while you can still see them.', 'a wall you couldn’t see'],
  mine: ['Killed by your leftovers', 'Past laps drop mines on the line you rode. Take a different line each lap.', 'your own mine'],
  shot: ['The mayor says no', 'It aims at where you are, so keep moving sideways.', 'a Warden shot'],
  ball: ['Flat as a pizza', 'Boulders roll toward you. Pick a side early.', 'a boulder'],
  trap: ['Something hit you', 'In the last stage, anything can. Keep moving and trust nothing.', 'something random'],
  slab: ['Your rival’s slab got you', 'Blue walls come from the other player. Cut them and they go back.', 'a rival slab'],
  away: ['You left the race', 'Switching apps during a round forfeits it.', 'leaving the race'],
  gapNone: ['You fell. No cuts left', 'Cuts refill slowly, and slower with two gone. Don’t waste them on walls, and keep one for broken road.', 'a gap'],
  gapHad: ['You fell with a cut in hand', 'You had a cut ready. Use it while the road ahead is marked in white.', 'a gap'],
};
