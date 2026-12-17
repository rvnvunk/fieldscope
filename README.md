# 🔭 FieldScope

**FieldScope** is a web service for science and engineering students. Pick a field and see its **competitions**, **recent research trends** and **current issues** in one place, with a source link on every card.

**Live site:** https://fieldscope-steel.vercel.app

Data Literacy Foundations, 2026 Fall, Assignment 4

## Project overview

Students who are looking for competitions or choosing a research direction have to search many sites. Competition pages, research news and industry issues are scattered, and deadlines are easy to miss. FieldScope collects them for 4 fields (AI, Energy, Robotics, Bio) and shows them as short cards that link to the original source.

The site is a static website. There is no backend or database. All data is in `js/data.js`, and bookmarks are saved in the user's own browser with `localStorage`.

## Main features

| Page | Feature |
|---|---|
| **Home** (`index.html`) | Field cards with item counts and the next upcoming deadline for each field |
| **Explore** (`explore.html`) | Field buttons, category tabs (Competitions, Research Trends, Issues) with counts, keyword search, clickable tags |
| **Saved** (`saved.html`) | Bookmarked cards grouped by category, number of upcoming deadlines, remove one or all |
| **About** (`about.html`) | Why the service exists, how content was collected, how D-day works, last update date |

Other details:

- **D-day badges** on competitions, sorted by the closest date. Red: 7 days or less, yellow: 30 days or less, green: more than 30 days. `TBA` when the date is not announced, `Closed` when it has passed.
- **Bookmarks** stay after refresh. The menu shows how many cards are saved.
- **Remembers** the last field and tab. The URL also keeps them, for example `explore.html?field=energy&tab=research`, so a view can be shared.
- **60 items** collected by web search, each with a source link.
- Works on desktop and mobile.

## Tech stack

- HTML5, CSS3 (Grid, Flexbox, media queries)
- Vanilla JavaScript (DOM, events, `localStorage`, `URLSearchParams`)
- Deployed on Vercel as a static site

## Folder structure

```
fieldscope/
├── index.html       Home
├── explore.html     Explore (fields, tabs, search)
├── saved.html       Saved bookmarks
├── about.html       About
├── css/
│   └── style.css    All styles
└── js/
    ├── data.js      Fields, categories and all 60 items
    ├── common.js    Storage, bookmarks, D-day, card builder, toast, menu
    ├── home.js      Home page field cards
    ├── explore.js   Filter, tabs, search, URL state
    └── saved.js     Saved page
```

## How to run locally

No install is needed.

**Option 1.** Download or clone the repository and open `index.html` in a web browser.

**Option 2.** Run a small local server (recommended):

```bash
git clone https://github.com/rvnvunk/fieldscope.git
cd fieldscope
python -m http.server 8000
```

Then open http://localhost:8000 in your browser.

## Deployment

Deployed on Vercel from this GitHub repository (Framework preset: Other, no build command, root directory `./`). Every push to `main` redeploys the site.

Live URL: https://fieldscope-steel.vercel.app

## Notes

- Content was last updated on 2026-12-17. Dates and rules can change, so always check the official page before applying.
- Built with help from Claude (AI assistant). See the AI development report in the PRD PDF.
