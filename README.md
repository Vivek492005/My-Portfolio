# Vivek Bartwal — Portfolio

Live: https://vivek492005.github.io/My-Portfolio/

Personal portfolio of Vivek Bartwal, AI builder from Dehradun: Sunday, STUDY-BUDDY, Intentry, FinVerse AI and Unlisted America, plus side quests, journey and contact.

## How it is built

Plain HTML, CSS and JavaScript. No framework, no dependencies, no build step.

- `index.html`: all content
- `assets/css/style.css`: styles, including the 3D stage, project ring and responsive layout
- `assets/js/main.js`: intro timeline, scroll scenes, project ring, reveals and cursor
- `assets/img/`: photos, project screenshots and the social share image

Heavy 3D effects run only on screens 900px and wider, and are switched off when the visitor's system asks for reduced motion. Phones get a lighter stacked layout with the same content.

## Run locally

```
python -m http.server 5173
```

Then open http://localhost:5173.

## Deploy

Every push to `main` runs `.github/workflows/deploy.yml`, which uploads the repository root to GitHub Pages.
