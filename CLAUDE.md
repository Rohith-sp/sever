# Sever

3D arcade game for phone and PC. Plain ES modules and WebGL2, no libraries, no build step. GitHub Pages serves `main` at https://rohith-sp.github.io/sever/.

## Run and release
- Run: `python3 -m http.server 8000`, then open http://localhost:8000. Opening the file directly doesn't work (ES modules).
- The service worker caches everything. While developing, tick DevTools > Application > Service workers > "Bypass for network".
- Release: `node tests/check.mjs --stamp`, commit, push to `main`. The stamp writes a new cache version into `sw.js`; without it players keep the old files and the GitHub check fails.
- Browser tests: `python3 tests/browser/play.py` (tutorial, riddles, last stage, fuzz), `fit.py` (every screen at 19 sizes). `war.py` only works with multiplayer unlocked.
- On localhost `window.S` exposes the game (`S.G` state, `S.save`, `S.update(dt)`, `S.go()`).

## Where things are
README has the file table. Also:
- Distances are in beats: `U` = 22 units per beat. A cut removes `C` = 4 beats of road.
- `ZONES` in `data.js` is the stage list. `ANY` is the last one (Anything). Adding a stage: insert before Anything, add its music in `music.js` (`PLAY`, `TRACKS`, trims), its riddle check in `secrets()`, and bump the number in the "Reach the last stage" mission.
- Saves live in `localStorage.sever4`. They store mission positions, so new missions go at the end of `MISSIONS`. Renaming the key resets every player.
- Riddles are stored as zone + 0 (Medium), 10 (Easy) or 20 (Hard); Anything is 30.
- `obstacle(kind, ...)` in `game.js` builds one row with one safe lane: 0 hologram `fk`, 1 jaw `jaw`, 2 laser `las`, 3 vanishing `dim`, 4 jumping `tk`, 5 swelling fire `gr`. Hammers belong to stage 2, moving walls to 3, sliding doors to 4.
- `q` in `genBar()` runs from 0 to 1 inside a stage and makes it denser and more like itself towards the Warden.
- Limits on cuts and black holes are numbers in `MODES` (`cool`, `lock`, `heat`, `back`, `hole`, `cold`), used by `recharge()`, `cut()` and `need()`. Multiplayer and the tutorial ignore them.
- The Warden attacks for `att` beats (`volley()`, one attack per stage) and is open for `win` beats (`w.open`). Only then can a cut hurt him.
- `cool()` drains the chain after 8 beats without risk (not on Easy). `ZONES[].boss` is the Warden's name, `say` the customer's text at beat 56.
- `save.top` holds the best score per starting stage and mode (`key()`), `save.log` the last 60 dailies. `G.old` marks a daily from another day, opened by a dare: it never touches the streak, the log or today's best.
- Ending: the last Warden or the stage 10 riddle calls `goal()`, then `deliver()` plays `ENDING` and shows the results. `save.home` lists the modes finished.
- `STORY` in `data.js` pairs line by line with `SHOTS` in `story()` and with bars of `scene()` in `music.js`.
- The content security policy in `index.html` blocks inline scripts, inline styles and all outside connections.

## Multiplayer (Slab War): built, locked
Files `war.js` and `net.js`. WebRTC between two players; the public PeerJS server only introduces them, and the offer is encrypted with a key made from the room code. Passed a two-browser test (`tests/browser/war.py`, last run on 25 Dec 2026 with all 11 stages in; its `KeyError: 'code'` tracebacks are a Playwright bug and harmless) with a stand-in server. **Never tried against the real PeerJS server or on real phones.**

To unlock:
1. `data.js`: `MULTIPLAYER = true`
2. `sw.js`: add `'war.js', 'net.js'` to `FILES`
3. `index.html`: add ` wss://0.peerjs.com` to `connect-src`
4. Stamp, run `tests/browser/war.py`, then test on two phones on different networks before releasing

Falls back to PeerJS's free public TURN relay, which has no uptime promise, so some mobile networks may still fail to connect. Players can see each other's IP address, and a modified client can cheat.

## Not checked by anyone yet
How the music sounds, how vibration feels, and frame rate on real phones. Laser Choir and Blackout Row are the likeliest to feel unfair.
