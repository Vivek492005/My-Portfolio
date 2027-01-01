# Vivek Bartwal — Portfolio

Live: https://vivek492005.github.io/My-Portfolio/

Personal portfolio of Vivek Bartwal, AI builder from Dehradun: Sunday, STUDY-BUDDY, Intentry, FinVerse AI and Unlisted America, plus side quests, journey and contact.

## How it is built

Plain HTML, CSS and JavaScript. No framework and no build step; the one library, anime.js, is a file in the repo.

- `index.html`: all content
- `assets/css/style.css`: styles, including the 3D stage, project ring and responsive layout
- `assets/js/main.js`: intro timeline, scroll scenes, project ring, reveals and cursor
- `assets/js/anime-fx.js`: the anime.js animations (see below)
- `assets/js/vendor/`: anime.js 5.1.0, trimmed, with its MIT license
- `assets/img/`: photos, project screenshots and the social share image

Heavy 3D effects run only on screens 900px and wider, and are switched off when the visitor's system asks for reduced motion. Phones get a lighter stacked layout with the same content.

## Animation

`main.js` does the site's own motion. `anime-fx.js` adds four section animations with [anime.js](https://animejs.com) 5.1.0:

- Journey: a line draws down the timeline with the scroll, and each row's date lights up when the line reaches it
- Side quests: the cards are dealt from one stack into their places (one by one on phones)
- Toolbox: each row's skills ripple in, and hovering a skill sends a small bounce along its row
- Contact: the letters of "Let's build." drop into their lines, then the contact buttons pop in

Nothing is hidden until `anime-fx.js` has run, so if it fails to load the page is the same as without it. With reduced motion it does nothing.

`assets/js/vendor/anime.min.js` holds only the functions `anime-fx.js` imports (70.7 KB, 26.8 KB gzipped, against 131 KB for the full bundle). It was built from the `animejs@5.1.0` npm package with rolldown, from an entry file that re-exports those functions:

```
export { animate, createTimeline, createDrawable, onScroll, splitText, spring, stagger, set } from 'animejs';
```

```
npx rolldown entry.js --format esm --minify -o anime.min.js
```

To use another anime.js function, add it to that entry, rebuild, and keep the license comment at the top of the file.

## Run locally

```
python -m http.server 5173
```

Then open http://localhost:5173.

## Deploy

Every push to `main` runs `.github/workflows/deploy.yml`, which uploads the repository root to GitHub Pages.
