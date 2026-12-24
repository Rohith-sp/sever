# Peekabruh

**They freeze when you look, so don't look.**

A phone-only puzzle game. Creatures freeze while you can see them and move only when your thumb hides them. So do the monsters. Every few seconds you blink, and everything moves at once.

The music follows the same rule: it is generated live, and the melody only wakes when something is moving under your thumb.

Plain HTML, CSS and JavaScript, with no libraries, build step or image files.

- `index.html`: screens and buttons
- `style.css`: layout
- `game.js`: levels, simulation, music, drawing

To add a level, add a line to `LEVELS` in `game.js`. The board is 360 by 600 units.
After level 12, endless levels are generated from a seed, so level N is the same for everyone.
