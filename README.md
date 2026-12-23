# edgshirley.github.io

My personal site: https://edgshirley.github.io

A hand coded pixel art world sits behind the whole page. It follows the season, weather, sun and moon of wherever you are, or anywhere you pick. Plain HTML, CSS and JavaScript, with no build step.

| File | What it does |
| --- | --- |
| `index.html`, `style.css` | The words and how they look |
| `main.js` | Scrolling, the wizard, and the "Make it your world" panel |
| `scene.js` | Draws and animates the world (WebGL2) |
| `sky.js` | Works out the sun, moon and season, and fetches the weather |
| `art.js` | The small looping pictures beside each project |
| `assets/` | Pixel maps, clouds, sprites and fonts |

To run it locally: `python3 -m http.server`, then open http://localhost:8000

Nothing about visitors is stored. Weather and city search come from [Open-Meteo](https://open-meteo.com/). Flood warnings use Environment Agency flood and river level data from the real-time data API (Beta), and Starship launches come from [The Space Devs](https://thespacedevs.com/). Fonts are Fraunces and Times New Roman (Tinos where Times is missing), and icons are from Phosphor.
