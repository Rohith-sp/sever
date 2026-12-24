<p align="center"><a href="https://rohith-sp.github.io/sever/"><img src="docs/banner.jpg" alt="Sever: a black ship racing through a city built on the inside of a tube, toward a black hole"></a></p>

<h3 align="center">Cut the world in half before it kills you.</h3>

<p align="center">A 3D arcade game for phones. Under 70 KB to download, and it works offline after the first visit.<br><br><a href="https://rohith-sp.github.io/sever/"><b>Play it on your phone</b></a></p>

<table><tr>
<td width="38%"><img src="docs/play.webp" alt="Gameplay: a gap in the road is cut away, then a black hole swallows the walls ahead"></td>
<td>

### How to play

| Do this | To |
|---|---|
| **Drag** | Steer |
| **Flick up** | Cut the marked slab out of the world. Gaps close, and anything inside is crushed |
| **Flick down** | Open your own black hole, once the bar is full |

- Collect lights to charge the black hole and unlock ships.
- Squeeze past walls to build your chain, up to x5. One hit resets it.
- Every 32 beats, the lap you just rode comes back as a rival and drops mines along your old line.

</td></tr></table>

## Five zones, and then one more

![The five zones: Ember Ring, Cold Quarter, Acid Works, Red Shift and Event Horizon](docs/zones.jpg)

Each zone adds a new hazard and ends with a Warden. It fires from a distance, then dives into cutting range. Beat all five to reach the last stage.

![The menu, the hangar, and a Warden](docs/screens.jpg)

There are five ships with different trade-offs, 21 missions, and a daily run that gives everyone the same course.

## The last stage

It's called Anything, it never ends, and it uses every hazard, colour and track from the other five. A director adds to that: the road flips over, the steering reverses, boulders roll in, pop-ups cover the view, and things in the dark start talking.

The monster voices are synthesised and the jump-scare faces are drawn by code, so no two are the same. You can turn jump scares off before you enter or in Settings.

> **Warning:** loud sounds, flashing colours and jump scares.

## Soundtrack

Seven tracks, sequenced live in time with the obstacles. Breakdowns and drops follow your progress through a zone. Settings can also lock one track for every run.

| Where | Track | Style |
|---|---|---|
| Menu | Idle Orbit | Ambient |
| Ember Ring | Ember Drive | Synthwave techno |
| Cold Quarter | Ice Breaks | Breakbeat |
| Acid Works | Acid Raga | Acid house in raga Bhairav, with synthesised tabla and sitar |
| Red Shift | Redline Phonk | Phonk: cowbells and sliding 808s |
| Event Horizon | Horizon Rave | Hard rave with a climbing key |
| Boss fights | Warden | Half-time, with growling bass |

## How it works

There's no game engine, framework, build step, image or audio file in the game. (The pictures above are only for this page.)

| File | What it does |
|---|---|
| `game.js` | Rules, scene, menus, input |
| `gl.js` | A small WebGL2 renderer, about 5 KB compressed |
| `shaders.js` | The city, wet road, black holes, bloom and lens effects |
| `music.js` | The seven tracks and the sequencer |
| `sfx.js` | 26 sound effects and 15 instruments, synthesised in stereo when the game loads |
| `chaos.js` | The last stage: events, pop-ups, faces |
| `data.js` | Zones, ships and missions |
| `sw.js` | Offline support |

**The track is measured in beats.** A cut always removes exactly four, so obstacles stay in time with the music.

**The city is one draw call.** The vertex shader bends about 1,600 boxes around the tube, scrolls them, and pulls them toward a black hole when one is open.

**Quality adjusts itself.** If frames run slow, the game lowers its resolution. Settings also has Battery saver and Maximum.

## Run it locally

```sh
git clone https://github.com/Rohith-sp/sever
cd sever
python3 -m http.server
```

The game needs a touchscreen, or touch emulation in your browser's dev tools. When you change a file, change `VERSION` in `sw.js` too, so returning players get the update.

## Credits

Made by [Rohith](https://github.com/Rohith-sp) with Claude. The typeface is Saira Extra Condensed, under the [Open Font License](lib/saira-LICENSE). This repo's first game, Peekabruh, is in the commit history.
