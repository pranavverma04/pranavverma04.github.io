# Pranav Verma portfolio

My personal portfolio site. Live at https://pranavverma04.github.io

## What it does

- Intro: my name shown as a 3D cloud of dots, with a 3D race car model parked beside it.
- Scroll to fly through a tunnel of project cards in two groups: 01 Software and 02 Hardware.
- Click a card to open a panel with details. Hardware projects have a video, a wiring flow and a "problems I hit and fixed" list.
- Index overlay lists every project. About overlay has facts, skills and results.
- Depth navigation to jump to a group or to the contact section at the end.
- Header links: Resume (PDF in `media/`), plus Email, LinkedIn and GitHub buttons in the hero.
- Reads the "reduce motion" setting.

## Tech stack

- Plain HTML, CSS and JavaScript (ES modules). No build step, no `package.json`.
- Three.js 0.160 and GSAP 3.12.5, both loaded from the jsDelivr CDN through an import map in `index.html`.
- The car is a `.glb` model (`media/car.glb`) loaded with `GLTFLoader`.
- Google Fonts: Bricolage Grotesque and IBM Plex Mono.

## How to run locally

ES modules and the `.glb` file need a web server, so do not open `index.html` as a file. From this folder:

```
python3 -m http.server 4700
```

Then open http://127.0.0.1:4700. Any static server and port works. An internet connection is needed for Three.js, GSAP and the fonts.

## Deploy

GitHub Pages serves the site from the `main` branch of the `pranavverma04.github.io` repo. Push to `main` and Pages updates. The empty `.nojekyll` file tells Pages to serve files as they are.

`index.html` adds a `?v=` tag to `styles.css` and `main.js`. Change it after an edit so browsers load the new files.

## Editing content

All text, links and images for projects live in `data/projects.js`:

- `GROUPS`: the two tunnel sections.
- `PROJECTS`: cards that show on the site.
- `ARCHIVE`: projects kept but hidden. Move one into `PROJECTS` to show it again.
- `ABOUT`, `ME`, `CHIPS`: About overlay and other small text.

Images and videos go in `media/`.

## Folder layout

```
index.html         page markup, import map, overlays
main.js            3D scene, tunnel, cards, car, panels, scroll and input
styles.css         all styles
data/projects.js   all project and about content
media/             screenshots, videos, car.glb, resume PDF, favicon
.nojekyll          GitHub Pages setting
```

## Credits

The car is based on a 3D model shared under CC BY 4.0, repainted and with logos removed. The full credit is in `media/car-LICENSE.txt` and in the footer of `index.html`. Keep both if the model stays.

## Status

Live. A second version is in progress in `../pranav-portfolio-v2` and is not live.
