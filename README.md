# Pranav Verma — Portfolio v3

A light, quiet portfolio. White page, dot grid, one bold headline, and small live details.

## What is on it

- **Hero**: headline, a 3D caricature of me that follows the cursor and turns all the way round, a duct-tape note about what I'm working on now, a short intro that decodes from random letters, and an "Open to work" badge.
- **About**: my photo (black and white), languages, education, location, copy-email button, links.
- **Capabilities** (open on hover) and **Vision 2027**.
- **Dotted planet** with a ring like Saturn. You can drag it.
- **Chat**: a small open model on Cloudflare Workers AI answers from the facts in `js/data.js` (server code in `worker/`). If it is not available, set answers matched by keywords take over.
- **Showcases page**: two pixel-art folders, Hardware and Software. Each opens a grid of projects.
- **Project pages** (`project.html?p=<id>`): chapters fade in as you scroll, a phone / square / browser frame on the right changes its screen (video, photo, wiring diagram or one big number), dots on the right jump between chapters, and the last chapter links to more projects. On phones the chapters stack.
- Blue cursor dot with a fading trail, magnetic nav links, loading splash, smooth scroll, header that hides on scroll down.

## Stack

Plain HTML, CSS and JavaScript. GSAP + ScrollTrigger, Three.js and Lenis from jsDelivr. Fonts from Google Fonts (Montserrat, Inter, Grape Nuts, Permanent Marker). No build step.

## Run

```
python3 -m http.server 4910
```

Open http://localhost:4910. Serve it over http, not file://, so the 3D model can load.

## Layout

```
index.html        homepage
showcase.html     project folders
css/site.css      all styles
js/data.js        contact links, capabilities, folder list
js/cases.js       project page text, in chapters
js/folder.js      pixel folder icon
js/project.js     project page scroll + device
js/common.js      splash, cursor, trail, magnetic links, dot grid, smooth scroll
js/face3d.js      3D caricature
js/home.js        planet, capabilities, chat, reveals
js/showcase.js    pixel folders
worker/           chat server (Cloudflare)
media/            videos, screenshots, resume
```

To change text, edit `js/data.js` and `js/cases.js`. A new project needs an entry in both.

## Status

Built and checked at 1440 px, 1200 px and 390 px. Live at https://pranavverma04.github.io. The first version is kept in the `v1` branch there.
