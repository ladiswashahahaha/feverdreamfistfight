# FEVER DREAM FIST FIGHT

A 2D tag team fighting game for the browser. Three against three, big combos, terrible people.

**Play:** https://ladiswashahahaha.github.io/feverdreamfistfight/

It is plain JavaScript with no build step. To run it yourself, start any web server in this folder, for example `python3 -m http.server`, and open the address it prints.

## Where things are

| File | What it does |
| --- | --- |
| `js/fighters.js` | Every fighter, move and flying thing, as numbers. Change balance here. |
| `js/fight.js` | The rules. No drawing in it, and the same buttons always give the same fight. |
| `js/bot.js` | The computer player. |
| `js/poses.js`, `js/puppet.js` | How the paper dolls stand and move. |
| `js/view.js` | Draws the fight, the bars and the effects. |
| `js/audio.js`, `js/input.js`, `js/main.js` | Sound and music, buttons, menus. |
| `pictures/` | Every fighter as a whole picture. |
| `art/` | The pictures the game uses, cut into moving parts. |
| `tools/` | The drawings. `tools/bake.cjs` turns them into the pictures in `art/`. |

`npm test` checks that every move works, every fighter can do the basic combo, and bots can finish fights.

Fonts: Bowlby One and Barlow Condensed, both under the SIL Open Font License.
