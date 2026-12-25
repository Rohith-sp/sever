// The share picture: a fresh 1080x1350 render of the game with the result set over it.
const F = (w, s) => `${w} ${s}px "Saira Extra Condensed","Arial Narrow",sans-serif`;
export const rank = s => s < 5000 ? 'Dropped the pizza' : s < 20000 ? 'Ice cold delivery' : s < 60000 ? 'Lukewarm delivery' : s < 150000 ? 'Still warm' : s < 400000 ? 'Hot and ready' : 'Delivered before it was ordered';
export function card(c, shot, o) {
  const W = c.width = 1080, H = c.height = 1350, x = c.getContext('2d'), mid = W / 2; x.drawImage(shot, 0, 0, W, H);
  const shade = (y0, y1, a, b) => { const g = x.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, `rgba(5,7,13,${a})`); g.addColorStop(1, `rgba(5,7,13,${b})`); x.fillStyle = g; x.fillRect(0, Math.min(y0, y1), W, Math.abs(y1 - y0)); };
  shade(0, 420, .85, 0); shade(700, 1000, 0, .8); shade(1000, H, .8, .97);
  x.textAlign = 'center'; x.textBaseline = 'alphabetic'; const fit = (t, w, s, max) => { do x.font = F(w, s); while (x.measureText(t).width > max && (s -= 4) > 20); return s; };
  // the logo, cut in two like the title
  x.fillStyle = '#fff'; x.font = F(800, 210); for (const [pts, dx, dy] of [[[0, 0, W, 0, W, 112, 0, 142], 0, 0], [[0, 148, W, 118, W, 260, 0, 260], 14, 8]]) { x.save(); x.translate(dx, dy); x.beginPath(); for (let i = 0; i < 8; i += 2) x.lineTo(pts[i], pts[i + 1]); x.clip(); x.fillText('Sever', mid, 206); x.restore(); }
  // what happened
  const bar = (t, y, s, bg, fg) => { s = fit(t, 800, s, 880); const w = x.measureText(t).width + 80, h = s * 1.3; x.fillStyle = bg; x.beginPath(); x.moveTo(mid - w / 2 + 18, y - h); x.lineTo(mid + w / 2, y - h); x.lineTo(mid + w / 2 - 18, y); x.lineTo(mid - w / 2, y); x.fill(); x.fillStyle = fg; x.fillText(t, mid, y - h * .27); };
  if (o.stamp) { x.save(); x.translate(mid, 368); x.rotate(-.07); x.translate(-mid, 0); bar(o.stamp, 0, 80, '#ff8a3c', '#05070d'); x.restore(); }
  bar(o.rank, 786, 54, '#ffcf9e', '#05070d');
  x.fillStyle = '#fff'; fit(o.score, 800, 270, 960); x.fillText(o.score, mid, 1002);
  x.fillStyle = '#ffcf9e'; fit(o.line, 800, 56, 960); x.fillText(o.line, mid, 1106);
  const n = o.stats.length; o.stats.forEach(([v, k], i) => { const px = mid + (i - (n - 1) / 2) * 236; x.fillStyle = '#fff'; x.font = F(800, 66); x.fillText(v, px, 1200); x.fillStyle = '#ffffffb8'; x.font = F(600, 34); x.fillText(k, px, 1238); });
  x.fillStyle = '#fff'; fit(o.foot, 600, 44, 980); x.fillText(o.foot, mid, 1314); return c;
}
