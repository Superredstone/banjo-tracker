# Banjo-Tooie completionist tracker

A checklist for finishing everything in Banjo-Tooie. Open `index.html` in a browser; there is nothing to install. Progress is saved in that browser, and can be exported and imported as a file.

This is an unofficial fan project. It is not affiliated with, endorsed by or sponsored by Rare, Microsoft or Nintendo.

## Copyright

**The artwork in `img/` is not ours and is not covered by this project's licence.** It is copyrighted material used without the owners' permission, for identification in a non-commercial fan project. Banjo-Tooie, its characters, names, logo and artwork belong to Rare and Microsoft; the player's guide the artwork was scanned from was published by Nintendo. All rights remain with their owners.

If you copy, publish or fork this project, the `LICENSE` gives you no rights to those images. You are responsible for having the right to use them, or for replacing them. Rights holders can ask for removal by opening an issue on this repository.

| Files | Source |
| --- | --- |
| `img/icons/`, `img/worlds/`, `img/titles/`, `img/backgrounds/` | *Banjo-Tooie: The Official Nintendo Player's Guide* (Nintendo), from the [scan on the Internet Archive](https://archive.org/details/Nintendo_Players_Guide_N64_Banjo-Tooie) credited to RetroMags. Cut out, resized and, for the backgrounds, blurred. |
| `img/logo.webp` | Banjo-Tooie logo, from the [LaunchBox Games Database](https://gamesdb.launchbox-app.com/games/details/168). Trimmed. |

## Licence

The code and checklist text are under the GNU GPL v3 (see `LICENSE`). The Titan One font has its own licence in `fonts/`. The artwork is excluded, as described above.

## Development

Styles are written in `style.src.css` and compiled with Tailwind CSS 4:

    npx @tailwindcss/cli@4.3.5 -i style.src.css -o style.css --minify

Run the checks with `node test.js`.
