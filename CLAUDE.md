# Neon Adventure · Agent guide

A portrait handheld RPG for the browser: a fixed console (96×48 pixel vista, compass, contextual viewer, twelve-button deck) and rune-dialed wilderness that remembers where you've been. Vanilla HTML, CSS and ES modules. No build step, no runtime dependencies.

This file is the short version for agents and new collaborators. It points at the real docs instead of repeating them. If it disagrees with the code or [START_HERE.md](START_HERE.md), trust those and fix this file.

## Read first

1. [START_HERE.md](START_HERE.md) for the current handoff, the next assignment and where each kind of change belongs.
2. [DESIGN_PHILOSOPHY.md](DESIGN_PHILOSOPHY.md) for how we decide what to build and how Joseph likes to work.
3. The top of [LEDGER.md](LEDGER.md) (the current milestone section) for what's open.
4. The feature doc for the area you're touching (see the table at the end).

Before proposing changes, check the branch, working tree and recent commits, then try the scene in the running game or the matching dev page.

## Hard rules

These protect saves, shared geography and the feel of the console. Break one only after Joseph explicitly agrees.

- **`main` is production.** The public Workers site deploys from GitHub `main`. Work on a branch and open a PR. Never push to `main` yourself.
- **Only `dist/` is public.** [tools/build.mjs](tools/build.mjs) copies the root modules, `index.html`, `style.css` and a listed set of `docs/` files. Add any new public file under `docs/` to that list. Tests, tools and Markdown stay out of the package.
- **Places never move.** Word IDs ([words.js](words.js)), address keys, site keys, tale IDs and bands ([folklore.js](folklore.js)) and seed streams ([world.js](world.js)) are permanent. Reordering a menu, editing prose or adding content must never change an existing layout, assignment or staircase. New behavior gets its own seed stream. Never draw from the geography stream.
- **Old saves keep working.** The cartridge writes format 6 and reads 1–6 ([cartridge.js](cartridge.js)). Bump the format before writing state an older build would misread. An interior's layout version is pinned on first entry for all its floors. Never put a wall under a returning player. Add a fixture in `tests/fixtures/` when you change persisted state.
- **The rules stay headless.** [engine.js](engine.js) and the rule modules it imports must run under Node with no DOM. Storage stays outside the engine.
- **The hardware is locked.** Keep the approved deck (190px, staggered 54px face buttons, tapered D-pad), the 96×48 vista, the compass slot and five ambient frames per second. New interactions live inside the viewer. No new deck buttons.
- **Input is safe.** Keyboard, deck and direct taps reach the same action. One press never commits twice. LOOK never crosses a threshold. BACK and "Leave it be" change nothing. Recheck an offered verb at commit time.
- **Every cue works in text.** Anything shown by pixels, motion or (future) sound also reaches the player in words. Reduced motion must keep the game fully playable.
- **No spoilers in the Atlas.** Never reveal undiscovered sites, unseen floors, totals or rarity in play. Looking never marks a discovery.
- **Dev pages never touch saves.** The preview cartridge, component sampler, Landscape Workshop, Floor Walker and Reading Room use disposable state.
- **Design before code.** Battle, inventory, money, quests, character state and the calendar are open questions (see `DESIGN-` items in the ledger). Talk them through with Joseph before implementing. Don't build empty subsystems to fill the deck.

## Run and test

```sh
python -m http.server 8000 --bind 127.0.0.1   # from the repo root
```

| Page | Local URL | Notes |
| --- | --- | --- |
| Game | `/` | Opens Haven |
| Preview cartridge | `/?preview=machine` | Battle, nest, merchant and job examples |
| Component sampler | `/?preview=components` | "Haven Post" |
| Compass practice walk | `/?preview=compass` | Local chart without a save. Add `&inside=1` for the tree. |
| Landscape Workshop | `/docs/swamp.html` | Served as `/docs/swamp` on the live site |
| Floor Walker | `/docs/floor.html` | Interior rehearsal with an inspector |
| Reading Room | `/docs/reading.html` | Replayable prose walks |

Tests use Node 24 for rules and Python Playwright with Chromium for the browser.

```sh
node --test tests/*.mjs              # rules, saves, prose census (~30 s)
export GAME_URL=http://127.0.0.1:8000
python tests/machine.py              # one browser suite
for suite in tests/*.py; do python "$suite" || exit 1; done   # full browser pass
node tools/editorial.mjs             # prose repetition census (EDITORIAL.md)
node tools/build.mjs                 # package dist/ the way Workers Builds does
npx wrangler deploy --dry-run        # check packaging without publishing
```

- `tests/release.mjs` replays saves written by old commits (fd50d0f, e0e8248, 0d4ac5c, ef1aee6). In a shallow clone it fails. Fetch enough history first, for example `git fetch --depth=50 origin main`.
- Set `CHROMIUM` if Chromium isn't where Playwright expects. `TEST_FONTS=1` requires the real web fonts.
- Browser tests simulate phones at 320×568 up to 412×915. Ask Joseph for a real thumb check before calling a layout comfortable.
- Run the suites for the area you touched, then the full Node suite. Report which checks ran.

## Code map

All modules sit at the repo root. Most files open with comments stating their invariants. Read those before editing.

| Layer | Modules |
| --- | --- |
| Shell, input, screens | [index.html](index.html), [style.css](style.css), [input.js](input.js), [ui.js](ui.js) (screen wiring), [viewport.js](viewport.js) (screen history), [components.js](components.js) (panel, lists, counters), [compass.js](compass.js) (compass and local chart) |
| Rules (headless) | [engine.js](engine.js) (state machine and travel stack), [passages.js](passages.js) (one answer to "can I go that way?"), [interactions.js](interactions.js) (offer verbs, resolve choices) |
| World identity | [words.js](words.js), [addresses.js](addresses.js), [world.js](world.js) (seeds, density), [sites.js](sites.js) (landmark definitions and text), [peculiarities.js](peculiarities.js), [folklore.js](folklore.js) |
| Landmarks | [cypress.js](cypress.js), [warrens.js](warrens.js), [camp.js](camp.js), [forest-sites.js](forest-sites.js), [marsh-sites.js](marsh-sites.js), [dressing.js](dressing.js) (who lives at a site) |
| Prose | [narration.js](narration.js) (arrivals), [footsteps.js](footsteps.js), [observation.js](observation.js) (LOOK), [signals.js](signals.js) (sounds), [travel-log.js](travel-log.js) (assembles the log) |
| Pixel art | [vistas.js](vistas.js) (renderer), [landscape.js](landscape.js), [panorama.js](panorama.js), [atmosphere.js](atmosphere.js), [plains.js](plains.js), [forest.js](forest.js), [swamp.js](swamp.js), [wetlands.js](wetlands.js), [phenomena.js](phenomena.js), [landmarks.js](landmarks.js) with `*-art.js`, [shelves.js](shelves.js), [portrait-details.js](portrait-details.js), [aperture.js](aperture.js) and [gate.js](gate.js) (Rune Gate) |
| Memory and saves | [cartridge.js](cartridge.js) (IndexedDB, formats), [transfer.js](transfer.js) (export/import), [atlas.js](atlas.js), [journal.js](journal.js), [field-records.js](field-records.js), [desk.js](desk.js) (title and save menus) |
| Previews | [machine.js](machine.js) and [battle.js](battle.js) (preview cartridge), [ridge.js](ridge.js), [sampler.js](sampler.js), [compass-preview.js](compass-preview.js), `docs/*.html` and `docs/*.js` (dev pages) |
| Build and deploy | [tools/build.mjs](tools/build.mjs), [wrangler.jsonc](wrangler.jsonc), [tests/build.mjs](tests/build.mjs). See "Package and deploy" in START_HERE. |

Tests are named after the area they cover. `tests/<area>.mjs` checks rules and saves. `tests/<area>.py` walks the same area in a phone-sized browser.

## Glossary

| Term | Meaning |
| --- | --- |
| Beat 0 / Beat 1 | Beat 0 builds the stage (v0.4–v0.6). Beat 1 is the first real adventure, seeded as "A Measure of Green" in [BEAT_0.md](BEAT_0.md). |
| M0–M5 | v0.4 The Machine passes: console, input, components, preview cartridge. [MACHINE.md](MACHINE.md) |
| W0–W6 | v0.5 The World passes: addresses, Gate, saves, Atlas, atmosphere, prose. [WORLD.md](WORLD.md) |
| F1–F6 | W6.4f editorial passes (Reading Room, Red Pen, final proof). [EDITORIAL.md](EDITORIAL.md) |
| D0–D6 | v0.6 Wilderness & Dressing passes: interiors, signals, landmark interactions. [WILDERNESS.md](WILDERNESS.md) |
| Batch A/B/C | A group of passes reviewed together within one milestone |
| BUG- / TECH- / DESIGN- | Stable ledger IDs in [LEDGER.md](LEDGER.md). Keep them stable. |
| Address | `biome/character/terrain/geography`, e.g. `swamp/murky/humid/bayou`. 79 rune words, 2,025 addresses. |
| Rings | The three word dials (character, terrain, geography) on the Rune Gate |
| Site key | Address plus surface cell, e.g. `swamp/murky/humid/bayou@5,2`. Add `/2` for a floor. |
| Cartridge / shelf | One adventure's save / the three browser slots. Each slot keeps current, manual, quick and three auto checkpoints. |
| Format | The cartridge save format version (currently 6) |
| Layout version | Per-site interior layout, pinned on first entry. Separate from the format and the generator `VERSION`. |
| Peculiarity / tale | A persistent regional story (27 tales across 405 addresses) |
| Simple / involved / memorable | Per-site visit richness roll (about 50/35/15). Never shown in menus. |
| Deck / viewer / vista | The physical buttons / the rectangular contextual panel / the 96×48 art window |
| Workshop, Floor Walker, Reading Room | Dev pages for scenery, interiors and prose. They reveal answers. |

## Voice and design

Write in second person, present tense, as a guide who takes the world seriously and knows when to hush. Describe evidence and let the player decide how to feel. Give creatures a life before a price or a health bar. Don't promise an interaction the game can't keep. Read [VOICE.md](VOICE.md) before writing any player-facing line, and [NATURAL_HISTORY.md](NATURAL_HISTORY.md) before writing about a creature.

## Working with Joseph

- One thread per feature. Carry the reasons for decisions into the repo.
- When asked what we're thinking, start with a scene and an opinion, offer a default and surface the few decisions that change the experience.
- When aligned, build a small playable batch and test it. Don't reopen settled choices.
- At a playable pause, give a direct play link, a short route and one specific thing to feel for on a phone. Keep the best surprise out of the walkthrough.
- When finishing a feature, record the decision and open question in the feature doc and the ledger, and update the START_HERE handoff if the next starting point changed.
- Commit subjects lead with the pass code, then an evocative summary, e.g. `v0.6 D5c · A Whistle and a Wet Sock — Blight Mire, Wisp Fen and their residents`.
- Match the formatting of the file you're editing. There is no formatter or linter.

## Which docs are current

| Doc | Status |
| --- | --- |
| [START_HERE.md](START_HERE.md) | **Current.** The handoff. Update it when the next starting point changes. |
| [DESIGN_PHILOSOPHY.md](DESIGN_PHILOSOPHY.md), [VOICE.md](VOICE.md), [NATURAL_HISTORY.md](NATURAL_HISTORY.md) | **Current.** Standing guidance. |
| [LEDGER.md](LEDGER.md) | **Current at the top** (v0.6 section, defects, tech debt, design decisions). Older milestone sections are history. |
| [WILDERNESS.md](WILDERNESS.md) | **Current.** v0.6 feature notes and decisions. |
| [BEAT_0.md](BEAT_0.md) | **Mixed.** The pitch, Haven and the Beat 1 seed are current. The milestone plans are history. |
| [WORLD.md](WORLD.md), [MACHINE.md](MACHINE.md), [EDITORIAL.md](EDITORIAL.md), [RELEASE_0_5.md](RELEASE_0_5.md) | **Record.** Completed milestones. Their rules still hold, but check the code for what actually shipped. |
