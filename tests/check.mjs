// Release checks, no packages needed.  node tests/check.mjs          fail if anything is wrong
//                                      node tests/check.mjs --stamp  first write the new cache version into sw.js
import { readFileSync as read, writeFileSync, existsSync, readdirSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { gzipSync } from 'node:zlib';
process.chdir(new URL('..', import.meta.url).pathname);
const bad = [], ok = (c, m) => { if (!c) bad.push(m); }, text = f => read(f, 'utf8');
let sw = text('sw.js'); const files = [...sw.match(/FILES = \[([^\]]+)\]/)[1].matchAll(/'([^']+)'/g)].map(m => m[1] === './' ? 'index.html' : m[1]);

// 1. the cached version is a fingerprint of the files, so players always get an update and never a mix
for (const f of files) ok(existsSync(f), `sw.js lists ${f}, which doesn't exist`);
const print = createHash('sha256'); for (const f of files) print.update(f).update(read(f)); const version = 'sever-' + print.digest('hex').slice(0, 10);
if (process.argv.includes('--stamp')) { sw = sw.replace(/VERSION = '[^']+'/, `VERSION = '${version}'`); writeFileSync('sw.js', sw); }
ok(sw.includes(`'${version}'`), 'sw.js has an old version: run node tests/check.mjs --stamp');

// 2. every script parses, and everything the game imports or the page loads is cached for offline play
for (const f of readdirSync('.').filter(f => f.endsWith('.js'))) try { execFileSync(process.execPath, ['--check', '--input-type=' + (f === 'sw.js' || f === 'boot.js' ? 'commonjs' : 'module')], { input: read(f), stdio: ['pipe', 'ignore', 'pipe'] }); } catch (e) { bad.push(f + ': ' + String(e.stderr).split('\n')[4]); }
for (const f of files.filter(f => f.endsWith('.js'))) for (const [, i] of text(f).matchAll(/^import .* from '\.\/([^']+)'/gm)) ok(files.includes(i), `${f} imports ${i}, but sw.js doesn't cache it`);
const html = text('index.html'); for (const [, f] of html.matchAll(/(?:src|href)="([\w./-]+\.(?:js|css|woff2|png|webmanifest))"/g)) ok(files.includes(f), `index.html loads ${f}, but sw.js doesn't cache it`);

// 3. security: strict policy, no inline code, no outside requests, multiplayer still locked
const csp = html.match(/Content-Security-Policy" content="([^"]+)"/)?.[1] || ''; ok(csp.startsWith("default-src 'none'") && !csp.includes('unsafe'), 'the content security policy got weaker');
ok(!/<script(?![^>]*src=)/.test(html) && !/ on\w+="/.test(html) && !/ style="/.test(html), 'index.html has inline code or styles');
const { MULTIPLAYER, STORY, ENDING, ZONES, MISSIONS, WHY } = await import('../data.js'); ok(MULTIPLAYER || !csp.includes('wss:'), 'multiplayer is locked but the policy allows its server');

// 4. content
ok(STORY.length === 14 && ENDING.length === 8 && [...STORY, ...ENDING].every(l => l.length === 3) && ZONES.length === 11 && ZONES.every(z => z.r && z.h && z.why && z.q.length === 3 && z.p.length === 9) && MISSIONS.every(m => m.n > 0 && m.r > 0) && Object.values(WHY).every(w => w.length === 3), 'data.js is incomplete');
const { daily, dayName } = await import('../daily.js'); let last = '';
for (let i = 0; i < 1500; i++) { const d = new Date(2026, 0, 1 + i), a = daily(dayName(d)), b = JSON.stringify(a); if (b !== JSON.stringify((daily('2000-1-1'), daily(dayName(d)))) || b === last || a.twists[0][1] === a.twists[1][1] || new Set(a.jobs.map(j => j.k)).size !== 3 || a.jobs.some(j => !(j.n > 0))) { bad.push('the daily for ' + dayName(d) + ' is broken'); break; } last = b; }

// 5. size budget: it has to open quickly on a bad connection
const kb = files.reduce((n, f) => n + (f.endsWith('.woff2') || f.endsWith('.png') ? read(f).length : gzipSync(read(f), { level: 9 }).length), 0) / 1024; ok(kb < 120, `the first load is ${kb.toFixed(0)} KB, over the 120 KB budget`);
if (bad.length) { console.error(bad.map(b => '✗ ' + b).join('\n')); process.exit(1); } console.log(`✓ ${version}, ${files.length} files, ${kb.toFixed(1)} KB compressed`);
