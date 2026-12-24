# Sever

A 3D arcade game for phones. You ride through a city built on the inside of a tube, heading for a black hole.

- **Drag** to steer.
- **Flick up** to cut the marked slab out of the world. Gaps close, and whatever was inside is crushed.
- **Flick down** to open your own black hole, once you've collected 20 lights.
- Every 32 beats, the lap you just rode comes back as a rider and drops mines on the line you took.

Everything runs on the beat, including the score, which is generated live. There are no image, model or audio files.

`game.js` holds the rules, scene and input, `shaders.js` the look and `music.js` the sound. `lib/` holds [three.js](https://threejs.org) (MIT) and the Saira Extra Condensed font (OFL).

To run it locally, serve the folder (`python3 -m http.server`) and open it on a phone. An earlier game, Peekabruh, is in this repo's history.
