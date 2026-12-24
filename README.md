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
- **Lights** charge the black hole and unlock ships.
- **Near misses** build a chain worth up to x5.
- **Your last lap** comes back as a rival and drops mines on the line you rode.

A short playable tutorial covers all of this the first time you open the game.

</td></tr></table>

## The run

![The five zones: Ember Ring, Cold Quarter, Acid Works, Red Shift and Event Horizon](docs/zones.jpg)

Five zones, each with a new hazard and a Warden at the end. Every zone can be played on three modes:

| Mode | Speed and walls | Warden | Riddle | Score |
|---|---|---|---|---|
| **Easy** | Slower, wider doors, one extra hull | 2 cuts | Comes with the hint | x1 |
| **Medium** | As intended | 3 cuts | Hint after three crashes | x1.5 |
| **Hard** | Fast and packed | 4 cuts, fires constantly | A harder riddle, no hints | x2 |

There are five ships with different trade-offs, 23 missions, and a daily run that gives everyone the same course. When you crash, the game tells you what hit you and how to avoid it.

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
| Anything | The loneliest number here is the one counting you. Poke it. |

These are the Easy and Medium riddles. Hard has its own.

## The last stage

![Lights out, fish eye, bad tape, credits and a sideways road](docs/anything.jpg)

First comes a teaser of about 12 seconds that shows you 5% of it. Then comes **Anything**, which has no modes and never ends. It starts calm and keeps climbing. It uses every hazard, colour and track from before, plus 43 events that stack on top of each other the longer you last. It also makes up rules as it goes, with random numbers and names like *Haunted homework*.

The monster voices are synthesised and the jump-scare faces are drawn by code, so no two are the same. You can turn jump scares off.

> **Warning:** loud sounds, flashing colours and jump scares.

## Play a friend: Slab War

Two riders, the same course, best of three rounds. **Every slab you cut out of your road lands on theirs.** A gap you cut becomes their problem, until they cut it back. Opening a black hole bounces incoming slabs and fires back whatever it swallows.

Tap **Play a friend**, create a room, and share the link or the 6-character code. It works between phones and computers, on the same Wi-Fi or across the internet. Some networks, often at colleges and offices, block devices from reaching each other. A phone hotspot usually solves that.

**How it's kept safe**

- The two devices talk directly over an encrypted WebRTC connection.
- A free public [PeerJS](https://peerjs.com) server introduces them. Everything it carries is encrypted with a key made from the room code, so it can't read it.
- The host has to approve whoever joins, and rooms close after 10 minutes.
- There are no accounts, names or chat. Messages are small fixed-size numbers, checked for size, range and rate.
- A strict content security policy limits what the page can load and contact.

Two limits to know about: a direct connection can reveal each player's IP address to the other, and there's no referee server, so a determined cheater could fake their own results.

## Soundtrack

Nine tracks, sequenced live in time with the obstacles. Settings can lock your favourite.

| Where | Track | Style |
|---|---|---|
| Menu | Idle Orbit | Ambient |
| Ember Ring | Ember Drive | Synthwave techno |
| Cold Quarter | Ice Breaks | Breakbeat |
| Acid Works | Acid Raga | Acid house in raga Bhairav, with synthesised tabla and sitar |
| Red Shift | Redline Phonk | Cowbells and sliding 808s |
| Event Horizon | Horizon Rave | Hard rave with a climbing key |
| Wardens | Warden | Half-time, with growling bass |
| Daily run | Dhol Reactor | Bhangra drums and tumbi over sub-bass |
| Anything | Toccata Overload | Haunted harpsichord with gabber kicks, then all of the above |

## How it works

There's no game engine, framework, build step, image or audio file in the game. (The pictures above are only for this page.)

| File | What it does |
|---|---|
| `game.js` | Rules, scene, tutorial, riddles, menus, input |
| `chaos.js` | The last stage: events, invented rules, pop-ups, faces |
| `gl.js` | A small WebGL2 renderer, about 5 KB compressed |
| `shaders.js` | The city, wet road, black holes, bloom and lens effects |
| `music.js` | The nine tracks and the sequencer |
| `sfx.js` | Every sound effect and instrument, synthesised when the game loads |
| `war.js` | Slab War: match rules and the room screen |
| `net.js` | The encrypted connection and its message format |
| `data.js` | Zones, ships, missions, riddles, crash advice |
| `sw.js` | Offline support |

- **The track is measured in beats.** A cut always removes exactly four, so obstacles stay in time with the music.
- **The city is one draw call.** The vertex shader bends about 1,600 boxes around the tube, scrolls them, and pulls them toward a black hole when one is open.
- **Sounds are rendered once.** Each effect is mixed into a buffer at load, so a busy moment costs no more than a quiet one.
- **Quality adjusts itself.** The game limits how many pixels it draws on big screens and lowers its resolution if frames run slow. Settings also has Battery saver and Maximum.

## Run it locally

```sh
git clone https://github.com/Rohith-sp/sever
cd sever
python3 -m http.server
```

Then open `http://localhost:8000`. When you change a file, change `VERSION` in `sw.js` too, so returning players get the update.
