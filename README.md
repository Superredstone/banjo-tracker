<div align="center">

<img src="img/logo.webp" width="320" alt="Banjo-Tooie">

# Banjo-Tooie completionist tracker

A checklist for finishing everything in Banjo-Tooie.<br>
522 things to tick off, across 11 worlds.

<img src="docs/mayahem.webp" width="900" alt="The tracker on Mayahem Temple, with overall progress, totals by category and lists of Jiggies, Jinjos and moves">

</div>

## Getting started

Download or clone this repository and open `index.html` in a browser. There is nothing to install.

## Features

- **Progress at a glance:** an overall percentage, totals for each category and a count for each world.
- **No spoilers by default:** you see only the item names. Turn off *No spoilers* to get a hint and a guide link for each one.
- **Guide links:** each world links to its [StrategyWiki](https://strategywiki.org/wiki/Banjo-Tooie) walkthrough page.
- **Hide completed:** show only what is left to find.
- **Saved as you go:** progress stays in your browser. Export it to a file to back it up or move it to another one.
- **Works on phones:** the layout adapts to small screens.

<table>
  <tr>
    <th>With hints</th>
    <th>On a phone</th>
  </tr>
  <tr>
    <td><img src="docs/hints.webp" width="620" alt="Hailfire Peaks with No spoilers turned off, showing a hint under each item"></td>
    <td><img src="docs/mobile.webp" width="200" alt="Jolly Roger's Lagoon on a phone-sized screen"></td>
  </tr>
</table>

## What it tracks

<table>
  <tr>
    <td align="center"><img src="img/icons/jiggy.webp" height="40" alt=""><br>90 Jiggies</td>
    <td align="center"><img src="img/icons/note.webp" height="40" alt=""><br>900 notes</td>
    <td align="center"><img src="img/icons/jinjo.webp" height="40" alt=""><br>45 Jinjos</td>
    <td align="center"><img src="img/icons/glowbo.webp" height="40" alt=""><br>18 Glowbos</td>
    <td align="center"><img src="img/icons/page.webp" height="40" alt=""><br>25 Cheato pages</td>
  </tr>
  <tr>
    <td align="center"><img src="img/icons/honeycomb.webp" height="40" alt=""><br>25 honeycombs</td>
    <td align="center"><img src="img/icons/quest.webp" height="40" alt=""><br>60 side quests</td>
    <td align="center"><img src="img/icons/move.webp" height="40" alt=""><br>27 moves</td>
    <td align="center"><img src="img/icons/humba.webp" height="40" alt=""><br>10 transformations</td>
    <td align="center"><img src="img/icons/mumbo.webp" height="40" alt=""><br>9 Mumbo powers</td>
  </tr>
  <tr>
    <td align="center"><img src="img/icons/silo.webp" height="40" alt=""><br>7 silos</td>
    <td align="center"><img src="img/icons/world.webp" height="40" alt=""><br>9 worlds</td>
    <td align="center"><img src="img/icons/boss.webp" height="40" alt=""><br>13 bosses</td>
    <td align="center"><img src="img/icons/game.webp" height="40" alt=""><br>17 minigames</td>
    <td align="center"><img src="img/icons/item.webp" height="40" alt=""><br>14 special items</td>
  </tr>
</table>

## Copyright

This is an unofficial fan project. It is not affiliated with, endorsed by or sponsored by Rare, Microsoft or Nintendo.

**The artwork in `img/`, also visible in the `docs/` screenshots, is not ours and is not covered by this project's licence.** It is copyrighted material used without the owners' permission, for identification in a non-commercial fan project. Banjo-Tooie, its characters, names, logo and artwork belong to Rare and Microsoft; the player's guide the artwork was scanned from was published by Nintendo. All rights remain with their owners.

If you copy, publish or fork this project, the `LICENSE` gives you no rights to those images. You are responsible for having the right to use them, or for replacing them. Rights holders can ask for removal by opening an issue on this repository.

| Files | Source |
| --- | --- |
| `img/icons/`, `img/worlds/`, `img/titles/`, `img/backgrounds/` | *Banjo-Tooie: The Official Nintendo Player's Guide* (Nintendo), from the [scan on the Internet Archive](https://archive.org/details/Nintendo_Players_Guide_N64_Banjo-Tooie) credited to RetroMags. Cut out, resized and, for the backgrounds, blurred. |
| `img/logo.webp` | Banjo-Tooie logo, from the [LaunchBox Games Database](https://gamesdb.launchbox-app.com/games/details/168). Trimmed. |
| `docs/` | Screenshots of this tracker, which show the artwork above. |

## Licence

The code and checklist text are under the GNU GPL v3 (see `LICENSE`). The Titan One font has its own licence in `fonts/`. The artwork is excluded, as described above.

## Development

Styles are written in `style.src.css` and compiled with Tailwind CSS 4:

    npx @tailwindcss/cli@4.3.5 -i style.src.css -o style.css --minify

Run the checks with `node test.js`.
