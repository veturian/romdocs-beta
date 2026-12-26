# ROMDocs beta

One shared design and code, plus one data folder per hack.

| Where | What it is | Edit when |
|---|---|---|
| `src/` | Design and code for every guide (`app.css`, `app.js`, `body.html`, `router.js`, `loader.js`, `sw.js`) | Changing how all guides look or work |
| `hacks/<slug>/hack.json` | Name, version, creator, links | A hack's header changes |
| `hacks/<slug>/data/` | That hack's Pokédex, moves, encounters, items, info, trainers | A hack updates |
| `sprites/` | Images, shared between hacks | Filled by the tools |
| `tools/build.py` | Builds the site into `_site/` (not committed) | |
| `tools/extract.py` | Turns an old single-file guide into hack data | Moving a guide over |

`python3 tools/build.py` builds everything. `site.json` sets the address, search-engine blocking and visit counter.

`extract.py --shared` also overwrites `src/` from the page given. It was used once, on Unbound, to create `src/`; don't pass it again.

The site publishes from GitHub Actions once the repo is public and Pages is set to "GitHub Actions".

## One format for every guide

The look lives only in `src/`. A hack folder holds facts, never styling. When a developer asks for
something not to be shown, add it to `"hide"` in that hack's `hack.json`; the build removes the data.

`"hide"` accepts: `trainers`, `items`, `info`, `trainer.moves`, `trainer.held`, `trainer.ability`,
`trainer.nature`, `trainer.evs`, `trainer.ivs`.

A tab with no data hides itself. A hack with one difficulty shows no difficulty control.

## Loading

- Nothing is shown until the page that was asked for is drawn: no plain link list, no flash of another
  tab, no light-to-dark flip. A small spinner appears only if that takes more than a moment.

## Trainers

- Areas are numbered in play order. Trainer cards show sprite, name, level range and Pokémon count, all the same size.
- Within an area, trainers run from lowest to highest by their strongest Pokémon; on a tie, leaders,
  bosses and rivals come last.
- One person, one page: entries sharing a `p` value put every battle on the same page, "Battle 1"
  first and the rest in order of level. Named trainers and the rival get a `p`; nameless grunts don't.
  They keep a card in each area where you fight them.
- A rival fight is one card. Its page has an "If you chose" dropdown, remembered between visits.
- Card styles, set by each trainer's `k`: `gym` gold, `elite` purple (Elite Four and Champion),
  `rival` blue, `boss` red (villain admins, leaders and bosses), empty for everyone else.
- A rival fight that depends on the starter has one team per starter, shown behind one card
  (`if` = the player's starter, `o` = which fight).
- A trainer's page has Back pinned at top.
- Difficulty is always the same control, on the list and on a trainer's page: a crossed-swords button
  that drops down the choices. Wide screens also say "Difficulty"; phones show only the icon.
- A trainer's page shows, per Pokémon: level and types, then one slim table (position, nature,
  ability, held item, EVs, IVs), then moves. A table row is left off only when the hack has no
  such fact anywhere.
- A trainer whose team depends on your badges has one entry per team, with `b` (badge count; 9 for a
  post-game rematch) and `w` (its label). Only those pages get a badge dropdown, which shows one team
  and is remembered; never stack every version on the page.
- The same fields cover other games that pick one team at a time, such as a League with numbered
  stages: `b` is the step number and `w` its label ("Stage 3").
- Any trainer whose team follows your starter (not only rivals) has one entry per team with `if`, so
  the page shows one with an "If you chose" dropdown. Read the battle's script to find these. If the game
  also picks one of several teams at random, number them with `b` and `w`. `when` is a short note on
  when the battle opens up.
- A trainer's page shows only the battles in the area you opened it from, even if the same person is
  fought elsewhere. A fight that can only happen at one badge count is a plain battle, with no dropdown. `TRN.note` is one short line shown above the list.
- Trainer teams must be what the game actually builds in battle, not only what its trainer table
  stores: engines can change moves, items, species or team size afterwards.

## Levels that move with difficulty or badges

Optional `levels` in `hack.json`: `modes`, `def`, `steps` (badge counts, then Champion), and per mode and step
`trainer` and `wild` level changes, plus optional `caps` (`r` rematches, `i` interviewers). With it, a trainer
mon that lists no moves is given the last four it has learned at its final level.

## Breeding

`"breeding": false`, or `{"incense": true}` / `{"incense": false}`. Only whether the game has it matters.

## Atlas and tab order

A hack with `data/atlas.json` gets the Atlas tab; `tools/extract.py` writes it from a guide that has one. The map code is
shared (`src/atlas.js`). Tabs run Dex, Wild, Items, Atlas, then More on phones; without an Atlas, Trainers takes the
fourth spot. Not yet handled: a guide with two encounter modes, whose map markers change with the mode.

## Guides not yet converted
A folder with `legacy.html` is published as that single page, untouched apart from the home link and
visit counter. Use it only for a guide with features the shared code does not have yet.

## Per-guide settings in hack.json
`units` ("imperial" for heights in feet and weights in pounds) and `over` (renamed route kinds, item
sources, item categories, rod styles, roaming-only Pokémon). Both are filled in by tools/extract.py.

## Homepage
`home/` is copied over the top of the build.

## Story order on the Trainers tab

`tools/story.py` runs on every build. Trainers met only on a later visit move to "<Area> (return)" or
"<Area> (after the League)". Levels stand in for story progress, marked by the first gym and League
fights, or by route levels where there are no gyms. The data files keep one entry per area. `"storyOrder": false` in `hack.json` switches it off.
