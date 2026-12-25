# ROMDocs beta

One shared design and code, plus one data folder per hack.

| Where | What it is | Edit when |
|---|---|---|
| `src/` | Design and code for every guide (`app.css`, `app.js`, `body.html`, `router.js`, `loader.js`, `sw.js`) | Changing how all guides look or work |
| `hacks/<slug>/hack.json` | Name, version, creator, links | A hack's header changes |
| `hacks/<slug>/data/` | That hack's Pokédex, moves, encounters, items, info | A hack updates |
| `sprites/` | Images, shared between hacks | Filled by the tools |
| `tools/build.py` | Builds the site into `_site/` (not committed) | |
| `tools/extract.py` | Turns an old single-file guide into hack data | Moving a guide over |

`python3 tools/build.py` builds everything. `site.json` sets the address, search-engine blocking and visit counter.

`extract.py --shared` also overwrites `src/` from the page given. It was used once, on Unbound, to create `src/`; don't pass it again.

The site publishes from GitHub Actions once the repo is public and Pages is set to "GitHub Actions".
