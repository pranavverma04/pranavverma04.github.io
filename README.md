# Pranav Verma — Portfolio v3

A light, quiet portfolio. White page, dot grid, one bold headline, and small live details.

## What is on it

- **Hero**: headline, an ASCII-art laptop whose screen plays my RC car video as live text, a duct-tape note about what I'm working on now, and a short bio.
- **About**: my photo (black and white), languages, education, location, copy-email button, links.
- **Capabilities**: five rows that open on hover.
- **Dotted globe**: a rotating sphere of dots you can drag.
- **Chat**: "Ask me a question". Set answers matched by keywords. No AI, no server.
- **Showcases page**: pixel-art folders. Each opens a project page.
- **Project pages** (`project.html?p=<id>`): chapters fade in as you scroll, a phone / square / browser frame on the right changes its screen (video, photo, wiring diagram or one big number), dots on the right jump between chapters, and the last chapter links to more projects. On phones the chapters stack.
- Blue cursor dot with a fading trail, magnetic nav links, loading splash, smooth scroll, header that hides on scroll down.

## Stack

Plain HTML, CSS and JavaScript. GSAP + ScrollTrigger and Lenis from jsDelivr. Fonts from Google Fonts (Montserrat, Inter, Grape Nuts, Permanent Marker). No build step.

## Run

```
python3 -m http.server 4900
```

Open http://localhost:4900. Serve it over http, not file://, so the video can be read into the ASCII canvas.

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
js/home.js        ASCII laptop, globe, capabilities, chat, reveals
js/showcase.js    pixel folders
media/            videos, screenshots, resume
```

To change text, edit `js/data.js` and `js/cases.js`. A new project needs an entry in both.

## Status

Built and checked at 1440 px, 1200 px and 390 px. Not hosted yet. v1 is live at pranavverma04.github.io.
