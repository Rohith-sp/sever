<p align="center"><a href="https://rohith-sp.github.io/sever/"><img src="docs/banner.jpg" alt="Sever: a black ship racing through a city built on the inside of a tube, toward a black hole"></a></p>

<h3 align="center">Cut the world in half before it kills you.</h3>

<p align="center">A 3D arcade game for phones and computers. About 90 KB to download, and it works offline after the first visit.<br><br><a href="https://rohith-sp.github.io/sever/"><b>Play it now</b></a></p>

<table><tr>
<td width="38%"><img src="docs/play.webp" alt="Gameplay: a gap in the road is cut away, then a black hole swallows the walls ahead"></td>
<td>

### Controls

| | Phone | Computer |
|---|---|---|
| **Steer** | Drag | Mouse, or `A` `D` |
| **Cut the world** | Flick up | Click, or `W` |
| **Black hole** | Flick down | Right-click, or `S` |
| **Pause** | Top corner | `Esc` |

- **Cut** removes the marked slab of road. Gaps close, and anything inside is crushed.
- **Both powers are limited.** You hold three cuts. With two gone they overheat and refill slower. Closing broken road gives half a cut back. Each black hole in a stage costs more light than the last.
- **Lights** charge the black hole and unlock ships.
- **Near misses** build a chain worth up to x5. On Medium and Hard it cools if you play safe for eight beats. Cutting broken road at the last second pays extra and gives the whole cut back.
- **Your last lap** comes back as a rival and drops mines on the line you rode.

A short playable tutorial covers all of this the first time you open the game. You can skip it.

</td></tr></table>

## The run

![The ten zones, from Ember Ring to Last Address](docs/zones.jpg)

Ten zones, each with a Warden at the end. A black hole ate the city's rules and every district lost a different one, so each has its own hazard and its own random surprises:

| Zone | What's new there |
|---|---|
| 1. Ember Ring | Fires that swell as you get near |
| 2. Cold Quarter | Hammers that drop on the beat |
| 3. Acid Works | Moving walls |
| 4. Red Shift | Doors that slide as you reach them |
| 5. Event Horizon | Rows that jump a lane and back on every beat |
| 6. Signal Lost | Hologram walls you can drive through |
| 7. Jaw Street | Walls that bite shut around one lane |
| 8. Laser Choir | Lanes that light up, then fire |
| 9. Blackout Row | Walls that vanish as you get close |
| 10. Last Address | All of it |

Every zone can be played on three modes:

| Mode | Speed and walls | Warden | Riddle | Score |
|---|---|---|---|---|
| **Easy** | Slower, wider doors, two extra lives. A cut refills in 8 s | 2 cuts | Comes with the hint | x1 |
| **Medium** | As intended. A cut refills in 11 s | 3 cuts | Hint after three crashes | x1.5 |
| **Hard** | Fast and packed. A cut refills in 14 s | 4 cuts, attacks more | A harder riddle, no hints | x2 |

**The Warden** is the mayor, who went in to fix it and came back once per district. He attacks first, and a cut bounces off him while he does. When he glows he's open for a few beats. Each one fights with what his district lost: hail, boulders, lasers, jaws.

The road has an end. Beat the last Warden and somebody opens the door. After that there's only Anything.

Somebody ordered this pizza, and they text you before every Warden.

There are five ships with different trade-offs, 27 missions, and a new daily delivery every midnight: its own name, zone, course, boss, two twists and three jobs, the same for everyone. Deliver it and one of six endings goes off. Any result can be shared as a picture, with a link that dares a friend to beat your score on the same road. When you crash, the game tells you what hit you and how to avoid it.

![The menu, the hangar, and a Warden](docs/screens.jpg)

### Every zone hides a shortcut

Solve its riddle in play and you skip straight to the next zone.

| Zone | Riddle |
|---|---|
| Ember Ring | Fire starves when no hand feeds it. |
| Cold Quarter | Knock three times on a door with nothing behind it. |
| Acid Works | Acid spares whoever walks the very edge. |
| Red Shift | Things running away look red. Let every light run. |
| Event Horizon | Time stops at the horizon. Stop it three times. |
| Signal Lost | The honest walls hurt. Trust the liars. |
| Jaw Street | The mouth is hungry. Feed it to a bigger one. |
| Laser Choir | A choir needs a conductor. Wave your whole arm. |
| Blackout Row | The dark only opens for empty hands. |
| Last Address | Nobody's home until you ring properly. Up the stairs, down the stairs, up again. |
| Anything | The loneliest number here is the one counting you. Poke it. |

These are the Easy and Medium riddles. Hard has its own.

## The last stage

![Lights out, fish eye, bad tape, credits and a sideways road](docs/anything.jpg)

First comes a teaser of about 12 seconds that shows you 5% of it. Then comes **Anything**, which has no modes and never ends. It starts calm and keeps climbing. It uses every hazard, colour and track from before, plus 43 events that stack on top of each other the longer you last. It also makes up rules as it goes, with random numbers and names like *Haunted homework*.

The monster voices are synthesised and the jump-scare faces are drawn by code, so no two are the same. You can turn jump scares off.

> **Warning:** loud sounds, flashing colours and jump scares.

## Coming soon: Slab War

A two-player mode where every slab you cut out of your road lands on your rival's. It's built, but locked until it has been tested on real phones.

## Soundtrack

Fourteen tracks, sequenced live in time with the obstacles. Settings can lock your favourite.

| Where | Track | Style |
|---|---|---|
| Menu | Idle Orbit | Ambient |
| Ember Ring | Ember Drive | Synthwave techno |
| Cold Quarter | Ice Breaks | Breakbeat |
| Acid Works | Acid Raga | Acid house in raga Bhairav, with synthesised tabla and sitar |
| Red Shift | Redline Phonk | Cowbells and sliding 808s |
| Event Horizon | Horizon Rave | Hard rave with a climbing key |
| Signal Lost | Dead Air | Two-step garage from a broken radio |
| Jaw Street | Jawbreaker | Dembow drums and snapping brass |
| Laser Choir | Choir Practice | Trance with gated voices |
| Blackout Row | Lights Off | Slow, dark bass and a lost music box |
| Last Address | Doorbell | A hardstyle tarantella that starts with a ding-dong |
| Wardens | Warden | Half-time, with growling bass |
| Some daily runs | Dhol Reactor | Bhangra drums and tumbi over sub-bass |
| Anything | Toccata Overload | Haunted harpsichord with gabber kicks, then all of the above |

## How it works

There's no game engine, framework, build step, image or audio file in the game. (The pictures above are only for this page.)

| File | What it does |
|---|---|
| `game.js` | Rules, scene, tutorial, riddles, menus, input |
| `daily.js` | The daily delivery, worked out from the date |
| `card.js` | The share picture |
| `boot.js` | Says what's wrong if the game can't start |
| `tests/check.mjs` | Release checks, also run by GitHub on every push |
| `chaos.js` | The last stage: events, invented rules, pop-ups, faces |
| `gl.js` | A small WebGL2 renderer, about 5 KB compressed |
| `shaders.js` | The city, wet road, black holes, bloom and lens effects |
| `music.js` | The nine tracks and the sequencer |
| `sfx.js` | Every sound effect and instrument, synthesised when the game loads |
| `war.js`, `net.js` | Slab War and its encrypted connection (locked, never downloaded by players) |
| `data.js` | Zones, ships, missions, riddles, crash advice |
| `sw.js` | Offline support |

- **The track is measured in beats.** A cut always removes exactly four, so obstacles stay in time with the music.
- **The city is one draw call.** The vertex shader bends about 1,600 boxes around the tube, scrolls them, and pulls them toward a black hole when one is open.
- **Sounds are rendered once.** Each effect is mixed into a buffer at load, so a busy moment costs no more than a quiet one.
- **Quality adjusts itself.** The game limits how many pixels it draws on big screens and lowers its resolution if frames run slow. It remembers what your device can handle. Settings has fixed quality levels, a frame rate limit and reduced motion too.

## Run it locally

```sh
git clone https://github.com/Rohith-sp/sever
cd sever
python3 -m http.server
```

Then open `http://localhost:8000`. When you change a file, change `VERSION` in `sw.js` too, so returning players get the update.

## Releasing a change

```
node tests/check.mjs --stamp   # gives the new files a new cache version
node tests/check.mjs           # files, offline cache, security policy, dailies, size budget
```

Then commit and push to `main`. Players get the update the next time they open the game.
