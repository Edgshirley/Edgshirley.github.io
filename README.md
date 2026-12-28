# edgshirley.github.io

My personal site: https://edgshirley.github.io

My projects, the maths behind two of them, and my experience. A pixel art world sits behind the page and follows the live season, weather, sun and moon in London, or anywhere you pick. Plain HTML, CSS and JavaScript, with no build step.

| File | What it does |
| --- | --- |
| `index.html`, `style.css` | The words and how they look |
| `main.js` | Scrolling, the "Change place" panel, and the scenery you can explore with the wizard |
| `scene.js` | Draws and animates the world (WebGL2) |
| `still.js` | Paints a simpler version first, and stands in where WebGL2 is missing |
| `maths.js` | The two interactive charts and the numbers behind them |
| `sky.js` | Works out the sun, moon and season, and fetches the weather |
| `art.js` | The small looping pictures beside each project |
| `assets/` | Pixel maps, clouds, sprites and fonts |
| `valley/` | A complete copy of the pixel site, so it keeps its own address at `/valley/` if the front page changes |

To run it locally: `python3 -m http.server`, then open http://localhost:8000

Nothing about visitors is stored. Weather and city search come from [Open-Meteo](https://open-meteo.com/). Flood warnings use Environment Agency flood and river level data from the real-time data API (Beta), and Starship launches come from [The Space Devs](https://thespacedevs.com/). Fonts are Fraunces and Times New Roman (Tinos where Times is missing), and icons are from Phosphor.
