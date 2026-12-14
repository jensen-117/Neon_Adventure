# Neon Adventure · Start here

[Play](https://neon-adventure.joseph-jensen17.workers.dev/) · [Agent guide](CLAUDE.md) · [Preview cartridge](https://neon-adventure.joseph-jensen17.workers.dev/?preview=machine) · [Design philosophy](DESIGN_PHILOSOPHY.md) · [Working ledger](LEDGER.md)

Neon Adventure is a portrait handheld RPG for the browser. We go somewhere together, see what catches our interest and build the missing part of the adventure as we play. A good addition gives the next traveler something to discover too.

## Picking up in a new thread

Start with the [design philosophy](DESIGN_PHILOSOPHY.md) and the top of the [ledger](LEDGER.md). Check the current branch, working tree and recent commits. Read the relevant feature notes and try the scene before proposing changes. Older documents preserve ideas from several stages of development. Check the running game and source for what actually shipped.

**Handoff at v0.6 D5d.** The Machine and The World are complete. Wilderness & Dressing has playable interactions at all eight landmark types. D5d brings the [local chart](compass.js) into the regular game. MENU → Options controls rotation and chart visibility. The Swamp finale and integrated compass await phone feedback. D6 remains open for three fresh walks, one per biome. The next conversation is about **battle design**. We can have that conversation while the walks are still open.

### First assignment · play a pretend fight

1. Open the [preview cartridge](https://neon-adventure.joseph-jensen17.workers.dev/?preview=machine) and choose **Combat**. For the story route, choose **Pterosaur nest**, then **Wait** and continue.
2. Give Pip a Fight order against a Kite. Give Marn a Defend order. When both stars appear, use BACK to revise Pip's target to Crownwing. ACT commits from the ready screen. MENU opens the demo index. Reload resets the samples.
3. Read [battle.js](battle.js), [machine.js](machine.js) and [the phone test](tests/machine.py) together. The order editor works. The two heroes, four foes, HP, tonic and rewards are examples. One Fight order targeting Crownwing produces Victory. Every other combination produces Defeat. No damage is calculated and no real adventure is changed.

**Start with a decision the player can feel.** What might make Pip defend this turn when attacking worked last turn? Sketch a round both ways with Joseph. Talk through what the player knows, when orders become final, what happens if a target disappears and what the result changes on the trail. Party size, initiative, resources, progression, defeat and saving mid-fight are open. Keep the first design conversation separate from implementation.

## A five-minute orientation

In a new adventure, enter the Rune Gate in Haven. Dial **Murky Humid Bayou** in Swamp. From the Return Rune at F6, face south and LOOK. Walk three steps south to F9, ACT to enter Wisp Fen and walk two north. Read the clues, try a foothold and check MAP. Use MENU to Recall. Find the region again in the Atlas. A new visit should recognize the crossing you left behind.

| What you want to see | Where to look |
| --- | --- |
| Shell, navigation and preview screens | [The Machine](MACHINE.md) and the [component sampler](https://neon-adventure.joseph-jensen17.workers.dev/?preview=components) |
| Rune generation, Atlas and saves | [The World](WORLD.md) and [v0.5 release checks](RELEASE_0_5.md) |
| Terrain, clues, puzzles and save compatibility | [Wilderness & Dressing](WILDERNESS.md) and the [Floor Walker](https://neon-adventure.joseph-jensen17.workers.dev/docs/floor) |
| Pixel scenery and landmark portraits | [Landscape Workshop](https://neon-adventure.joseph-jensen17.workers.dev/docs/swamp) |
| Writing a scene or meeting a creature | [Voice](VOICE.md), [natural history](NATURAL_HISTORY.md), [editorial notes](EDITORIAL.md) and the [Reading Room](https://neon-adventure.joseph-jensen17.workers.dev/docs/reading) |
| The original pitch, Haven and a possible first adventure | [Beat 0](BEAT_0.md) |

The Floor Walker uses a disposable adventure. Try [a Lamplighter](https://neon-adventure.joseph-jensen17.workers.dev/docs/floor#forest/verdant/canopied/woods@2,3/1) or [the Hissing Ridge](https://neon-adventure.joseph-jensen17.workers.dev/docs/floor#swamp/murky/humid/marsh@7,2/1). Keep the inspector closed on the first walk. It gives away the answers.

## Where a change belongs

| Concern | Start here | Boundary to preserve |
| --- | --- | --- |
| Shell and actions | [index.html](index.html), [style.css](style.css), [input.js](input.js), [ui.js](ui.js) | Keyboard, deck and direct taps should reach the same action. A single press should never commit twice. |
| Screen history | [viewport.js](viewport.js), [components.js](components.js) | Screen frames own cursors and temporary choices. Closing a panel should restore the prior screen. |
| Geography and rules | [engine.js](engine.js), [passages.js](passages.js) | The expedition stack owns position, facing and depth. Keep the rules runnable without a DOM. Movement, hints and charts must agree on blocked routes. |
| Address and site identity | [addresses.js](addresses.js), [words.js](words.js), [world.js](world.js), [sites.js](sites.js) | Stable keys identify places across adventures. Nicknames are display text. Preserve existing seeds and pinned layouts. |
| Local actions | [interactions.js](interactions.js), [cypress.js](cypress.js), [warrens.js](warrens.js), [camp.js](camp.js), [forest-sites.js](forest-sites.js), [marsh-sites.js](marsh-sites.js) | A site offers verbs and resolves a valid choice. The engine applies effects. BACK is safe. Check the current object again at commit. |
| What the player perceives | [travel-log.js](travel-log.js), [signals.js](signals.js), [observation.js](observation.js), [vistas.js](vistas.js), [landmarks.js](landmarks.js) | Preserve short practical cues, silent steps, reduced motion and the 96×48 art window. |
| Memory and transfer | [atlas.js](atlas.js), [journal.js](journal.js), [desk.js](desk.js), [cartridge.js](cartridge.js), [transfer.js](transfer.js) | Three browser slots in IndexedDB. Each has current, manual, quick and up to three auto checkpoints. Export creates a portable snapshot. Later saves leave that file alone. |

At D5d the writer uses format 6 and reads formats 1–6. The save format and an individual site's layout version have different jobs. First entry pins the layout for all depths. If adding persistent state, check old imports, current and historical saves, rewind, another site of the same type and a second adventurer. Keep a prior export when testing an older build.

## Run and verify

Use a full clone of [jensen-117/Neon_Adventure](https://github.com/jensen-117/Neon_Adventure) with Git history for the historical save tests. The browser loads native JavaScript modules directly. From the repo root, serve the files over HTTP.

```sh
python -m http.server 8000 --bind 127.0.0.1
```

Open [the game](http://127.0.0.1:8000/) or [the preview](http://127.0.0.1:8000/?preview=machine). In a second terminal, use Node 24 for rules and Python Playwright with Chromium for browser checks.

```sh
node --test tests/*.mjs
# One-time browser test setup in your Python environment
python -m pip install playwright
python -m playwright install chromium
export GAME_URL=http://127.0.0.1:8000
python tests/machine.py
# Full browser pass
for suite in tests/*.py; do python "$suite" || exit 1; done
```

If Chromium is installed separately, set `CHROMIUM` to its executable. Use disposable profiles. The phone tests simulate touch and screen sizes. Ask for an actual thumb check before calling a new layout comfortable.

**Keyboard.** Arrows or WASD steer. Down turns around. Enter or Space is ACT, Escape or Backspace is BACK. X, Y, M, C, I and P are LOOK, USE, MAP, SELF, PACK and MENU. On the Gate, USE spins the rings. MAP still allows walking.

**Finish a feature.** Record the decision and the open question in the relevant feature doc and ledger. Update this handoff when the next starting point changes. Review the diff, preserve unrelated work and report which checks ran. The public Workers site has followed GitHub `main`. Treat a push there as a release. Verify the served files and the actual route before saying a change is live. Leave a commit, a direct play link and one useful thing to try on a phone.

### Package and deploy

Run `node tools/build.mjs` to rebuild the disposable `dist/` directory. Serve it with `python -m http.server 8000 --directory dist`. Check the game, the compass practice walk and the three Workshop pages. The packager copies root game modules, index.html, style.css and the public files listed under docs. Add new public assets in [tools/build.mjs](tools/build.mjs). Keep tests, personal exports and development notes out of the package.

[wrangler.jsonc](wrangler.jsonc) registers this script as a custom build for the existing neon-adventure Worker. Run `npx wrangler deploy --dry-run` to check packaging without publishing. The intended Workers Builds settings are repository root, blank separate build command, production branch `main`, deploy command `npx wrangler deploy` and preview command `npx wrangler preview`. The dashboard controls branch selection. A preview URL does not confirm a production release. Check the live title and the served files against the release commit. Preserve the existing address for browser saves.
