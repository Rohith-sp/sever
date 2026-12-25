// The daily delivery: everything here comes from the date, so everyone in the world gets the same one, and it changes at midnight.
const ADJ = ['Soggy', 'Illegal', 'Haunted', 'Discount', 'Left-handed', 'Emotional', 'Spicy', 'Ancient', 'Unpaid', 'Suspicious', 'Wobbly', 'Premium', 'Cursed', 'Budget', 'Feral', 'Quantum'];
const NOUN = ['DAY', 'gravity', 'homework', 'traffic', 'weather', 'goose', 'geometry', 'meeting', 'hallway', 'soup', 'motorway', 'nightmare', 'elevator', 'wedding', 'dentist', 'cheese'];
// twists last the whole run: [what the player reads, group, what is set, to what]. Two of the same group never meet
export const TWISTS = [
  ['tiny ship', 'size', 'size', .5], ['huge ship', 'size', 'size', 1.3], ['ice road', 'steer', 'steerK', .4], ['nervous steering', 'steer', 'steerK', 2.4], ['left is right', 'steer', 'rev', 1],
  ['upside down', 'roll', 'roll', Math.PI], ['tilted city', 'roll', 'roll', .55], ['1987', 'look', 'retro', 1], ['negative', 'look', 'neg', 1], ['disco', 'look', 'disco', 1], ['mirror world', 'look', 'mirror', 1],
  ['drunk road', 'warp', 'drunk', .7], ['fish eye', 'warp', 'fish', .7], ['speed bumps', 'warp', 'bob', .8], ['rush hour', 'speed', 'surge', 16], ['slow gravity', 'speed', 'surge', -26],
  ['clingy walls', 'wall', 'homing', .6], ['shy walls', 'wall', 'homing', -1.4], ['endless cuts', 'gift', 'free', 1], ['boulders', 'rain', 'boulders', 1], ['light rain', 'rain', 'light', 1],
];
// [text, what is counted, low, high, step, single run?, reward per unit of difficulty]
const JOBS = [
  ['Cut the road # times', 'cuts', 6, 18, 1, 0], ['Collect # lights', 'lights', 60, 180, 10, 0], ['Crush # walls', 'crushed', 30, 110, 10, 0], ['Get # near misses', 'near', 6, 22, 1, 0], ['Open # black holes', 'holes', 2, 6, 1, 0],
  ['Destroy # past selves', 'killed', 2, 6, 1, 0], ['Score # in one run', 'score', 15000, 90000, 5000, 1], ['Finish # laps', 'laps', 2, 7, 1, 0], ['Beat # Wardens', 'wardens', 2, 4, 1, 0], ['Reach a x# chain', 'chain', 3, 5, 1, 1], ['Feed # things to black holes', 'fed', 20, 70, 5, 0],
];
export const dayName = (d = new Date()) => d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate();
let last = null;
export function daily(day = dayName()) {
  if (last?.day === day) return last;
  let h = 2166136261; for (const c of 'sever' + day) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  const seed = h >>> 0 || 1, rnd = () => { h = h + 0x6D2B79F5 | 0; let t = Math.imul(h ^ h >>> 15, 1 | h); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }, pick = a => a[rnd() * a.length | 0];
  const a = pick(TWISTS), b = pick(TWISTS.filter(t => t[1] !== a[1])), jobs = [], pool = JOBS.slice();
  while (jobs.length < 3) { const [t, k, lo, hi, step, one] = pool.splice(rnd() * pool.length | 0, 1)[0], u = rnd(), n = Math.round((lo + (hi - lo) * u) / step) * step; jobs.push({ t: t.replace('#', n.toLocaleString('en-IN')), k, n, r: 40 + Math.round(u * 8) * 10, one }); }
  return last = { day, seed, name: pick(ADJ) + ' ' + pick(NOUN).replace('DAY', ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'][new Date(...day.split('-').map((n, i) => n - (i === 1))).getDay()]), zone: rnd() * 10 | 0, look: rnd() * 10 | 0, hp: 2 + (rnd() * 3 | 0), twists: [a, b], jobs };
}
