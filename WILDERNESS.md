# v0.6 · Wilderness & Dressing

**Batches A and B, D5a and D5b approved · D5c and D5d built · phone review pending** · [Beat 0](BEAT_0.md#v06--wilderness--dressing) · [The World](RELEASE_0_5.md) · [Working ledger](LEDGER.md)

A little bell sounds in the reeds. LOOK catches a wheel creaking to the west. The driver has patched a hole in the canvas with a piece of bark.

> “Mind the water in that big tree. Last time I was up there I let the whole pond out.”

You find a Great Cypress. A tide mark runs around the inside of the trunk, well above your head. Somewhere beyond the roots, water is pouring into wood.

This is a possible afternoon in the Swamp. The bell can lead to a train. The driver can suggest a place worth visiting. The tide mark can help solve a problem. If the generator did not place a relevant tree, the driver needs a different story.

[Frozen v0.5 source](https://github.com/jensen-117/Neon_Adventure/tree/6d5b7ca558b6ab460c47ed764bb1d17c860a0771)

## What counts as done

Dial an unfamiliar address. In about fifteen minutes, follow a clue, make a choice that changes a place, discover a reason to go a little farther and find something worth telling someone about. Leave, close the browser and find the change again. Then pause together before Beat 1.

Keep the fixed console, 10 × 10 surfaces, 5 × 5 interiors, shared addresses, personal charts and deliberate quiet. Lighting and peculiarities remain atmospheric unless a specific interaction supports them. No required quest, character build, combat, money, day clock or general inventory. A good view, a shortcut or a funny consequence can carry the first reward.

## Build in three batches

| Pass | Build | Proof before moving on |
| --- | --- | --- |
| D0 · The survey | Freeze representative saves, isolate authored landmark text and add an isolated floor preview with entry, exits and reachable cells. | Compare both F3 and the second Cypress in Murky Humid Bayou. Opening the tool leaves the save shelf alone. |
| D1 · A way through | Give cells and edges separate rules. Carve the first Warrens into two irregular chambers joined by a one-cell passage. | Walk the same burrow from both directions. LOOK, movement and MAP agree. Bumping a wall spends no step. An uncharted branch stays hidden. |
| D2 · Within earshot | Try the Merchant Train bell and the Cypress sound of water on the surface. | Follow one cue without MAP. Loop near it without filling the log. Remove the source in a fixture and hear nothing. |
| D3 · Things to touch | Add a local interaction with LOOK, ACT, BACK and a saved consequence. Prototype a sluice in one Cypress. | Approach from either side. Cancelling changes nothing. Save, reopen, withdraw, revisit and rewind. The second tree stays independent. |
| D4 · The whole climb | Give all three Cypress tiers a distinct route and a reason to climb. Let one Merchant Train vignette point to an actual site. | Complete the climb without hearing the rumor. Try an optional branch first. Reach the crown and take a new way home. |
| D5 · Dress the world | Adapt the working interactions to the other sites in small groups. Keep some places simple. | Recognize a landmark from how it plays. Every terminal floor offers an observation, choice or payoff. |
| D6 · Take a walk | Survey routes and old adventures, compare quiet and crowded walks, then put the tools away. | Try a fresh address in each biome. Tell the story of one trip without naming a seed. Record what was confusing, delightful or worth revisiting. |

**A · D0–D2.** Approved at [009e892](https://github.com/jensen-117/Neon_Adventure/commit/009e892df3e06079d7b22ad30ff4806a25d02e4c). Keep five squares across for the climb.

**B · D3–D4.** Approved at [26e5b92](https://github.com/jensen-117/Neon_Adventure/commit/26e5b9208e95e8e9674dd9e6671ec937fcde3a0d). Keep some visits quiet.

**C · D5–D6.** Review each group on the phone. Stop when different places invite different decisions. Keep generic keys, boss doors and elaborate economies on the corkboard.

## Batch B · The Thirsty Tree

[Start at the roots](docs/floor.html#swamp/murky/humid/bayou@5,2/1) · [Start by the rune](docs/floor.html#swamp/murky/humid/bayou)

Try the first climb with Show layout off and the inspector folded. In the game, cross into Murky Humid Bayou. A wagon stands one step west of the rune. Ask the driver or follow the water on your own. For an older adventure, pick a tree you have never entered.

### What we decided

1. **The minnow.** Lift the board in Tier I and look west. ACT can float a stranded fish to safety in a bark cup. Leave it alone and the next flood lets it swim free. Rescue it and that tree remembers, even through later floods. Something silver will take an interest in you at the crown.
2. **The sluice.** Work it from dry ground. Two passages flood or drain together. The portrait, movement, LOOK, MAP, walking prose and Atlas reflect that choice. High water covers the northern stair and the western ledge. Refill whenever you like. A surveyed square remains charted under water.
3. **The ladder.** Follow the fork on Tier II. Lowering the ladder permanently connects its landing to the threshold of this tree. ACT at the threshold offers the ladder and the way outside. Climb straight to the shelves even after refilling the pool. A separate action sends you down. The ordinary stair works without touching the ladder.
4. **The crown.** Follow either side of the knot on Tier III. LOOK twice at the pool or use ACT. The site chooses one of three beetle scenes. A real assignment of *The Uninvited* changes the reflection. [An unusual tree for testing](docs/floor.html#swamp/noxious/peaty/morass@6,5/1). The future Nutrient Water quest can supply a motive later.
5. **The driver.** ACT at a Merchant Train points to the nearest actual Cypress within six cardinal steps, breaking ties in map order. Give directions from the wagon. Use its personal nickname if known. Respect old interiors and lowered ladders. No suitable tree means the ordinary vignette. No automatic discovery.
6. **The Workshop.** The Floor Walker uses the same choices. The interaction inspector shows the object underfoot, water, fish and ladder. Restart discards the whole rehearsal. Selecting an upper tier walks a fresh route and opens the sluice. In the Reading Room the rehearsal walker can lift the board.

### How a choice survives

[The engine](engine.js) offers an interaction for the current square. The menu lives only in the viewport. BACK and Leave it be change nothing. Check that an action is still available before committing it. [Cypress rules](cypress.js) read Tier I's water and rescue flags and Tier II's ladder flag by site key. Save those changes with the existing charts. Keep ordinary exits and the fixed controls. No carried item, quest flag or fight is required.

Newly entered Cypresses use layout 3. Each tier has its own authored footprint, shared across new trees. Existing version 1 and 2 trees keep their original open floors, including later tiers. Other new interiors still use layout 2. New progress writes cartridge format 3, which reads both earlier formats. Keep an export from before playing if you need to return to an older build.

Run `node --test tests/cypress.mjs` for route coverage, both endings, re-entry, mixed versions, rewind and transfer. Serve locally and run `python tests/cypress.py` with Playwright to check the Workshop and climb through a reload. Pause for phone review before D5.

## D5a · A Hole and a Home

[The Breathing Walls](docs/floor.html#plains/sunlit/grassy/prairie@5,1/1) · [The Traveling Kettle](docs/floor.html#plains/golden/rolling/prairie@4,3/1) · [A little natural history](NATURAL_HISTORY.md)

### Seven decisions

1. **Density.** Aim for 50% simple, 35% involved and 15% memorable per site. The wildlife roll is independent of surface density, visit count and prose. Use the same roll for both depths. Keep this distinction out of the player's menus.
2. **People.** One shared site key chooses a pair of names and an occupation. Mushroom merchants, cloud surveyors and adventurers on holiday bring different signs, washing and drinks. The adventurer's response stays personal.
3. **Peculiarities.** Check the region's actual tale. Bellwind, White Hares, The Procession and Sleeping Thunder affect tea. The Procession, Sleeping Thunder and The Double Echo affect the Warrens. Hearing a response never writes a discovery on its own.
4. **Natural history.** Begin with buttonmoles. Keep room for the creatures of the Cypress, hares and future field observations. Wildlife can be interesting before anyone gives it a task or a price.
5. **Consequences.** Shifting a stone opens the space under a timber. Widening the nursery gap changes another edge. Watching and sharing food leave different memories. Reading a sign, counting noses and sipping tea can be repeated freely.
6. **Shared interactions.** [Landmark definitions](interactions.js) locate objects and offer verbs. Recheck the verb at commit. The engine alone writes a change or moves the party. BACK and Leave it be are harmless. The Cypress uses the same path as the Warrens and Camp.
7. **Workshop.** Use the floor list to compare all three kinds of visit, including quiet ones and real regional crossovers. The inspector shows the cast and state. Restart clears the rehearsal. Follow the draft with LOOK before revealing the layout.

| Newly entered sites | Simple | Involved | Memorable | Total |
| --- | ---: | ---: | ---: | ---: |
| Warrens | 1,276 | 859 | 345 | 2,480 |
| Wild Camp | 791 | 591 | 259 | 1,641 |

### A short trip

In Sunlit Grassy Prairie, head four steps north from the rune and enter F2. LOOK follows a legal route through the clay. The corridor around a brace stays usable. The first stone and the second nursery each preserve their own state. G4 is quiet. H6 has a little more going on.

In Golden Rolling Prairie, take two steps north and one west to E4. The central square includes the hearth apron. Walk around the tents. Read the sign, check the line and see whose turn it is to mind the kettle. Listen for where to look for a second cup.

New progress writes format 4. Readers retain formats 1–3. A newly entered Camp or Warrens uses layout 4. Already entered sites keep the original version across all floors, even if the player has yet to descend. The shape of the existing Warrens is preserved. Camp tents are solids. Neither opening a gap nor moving a kettle changes a percentage.

Run `node --test tests/home.mjs` and, against a local server, `python tests/home.py`.

## D5b · The Forest Keeps Its Secrets

[The Root Cathedral](docs/floor.html#forest/verdant/canopied/woods@2,3/1) · [The Listening Grove](docs/floor.html#forest/verdant/canopied/glade@5,2/1) · [Field notes](NATURAL_HISTORY.md)

### Eight decisions

1. **Pace.** Keep the D5a distribution across both depths. A quiet Old Growth has intact silk. A quiet Copse lets the player play the flowers in any order and walk straight through.
2. **The Root Cathedral.** Follow the silk by LOOK. Hold the loose end for a Lamplighter, tie it yourself or leave it for another day. Both repairs persist and change the overlook. Helping is optional. Leave the origin of the candles and the traveling blue flame open.
3. **The Fallen Giant.** Walk around the trunk or ACT at either mouth. Crawling maintains heading, takes a single step and charts only the landing. Once crossed, both ends show ◎ and the Atlas records where each leads. Linger above the ferns for a cocoon or a communal lighting.
4. **The Listening Grove.** Each puzzle site chooses one of six orders. LOOK at the stone to recover the order and your progress. Sound an amber Bellcup (low), blue Glassreed (middle) or violet Starbell (high) with ACT. Keep every clue readable in text. Audio belongs to a later pass.
5. **The boughs.** A wrong note clears the partial phrase for a free retry. Correct notes survive leaving and saving. Finishing the phrase opens the north passage permanently within that save. Playing on is safe. Every traversable cell counts toward the floor percentage, including the one beyond the boughs.
6. **The Still Garden.** Follow the pollen. Offer a Glasswing any note or leave it be. It remembers the last note you sang together. In a memorable garden, listen for a fourth voice.
7. **Regional tales.** Hanging Rain and The Listeners color the silk and the lighting. The Double Echo answers a blossom once more without advancing the song. The Borrowed Song changes the butterfly's reply. These details follow the region and grant no automatic discovery.
8. **Workshop and persistence.** The floor list offers six sample visits and four regional examples. Open the inspector for the answer and the current state. A direct jump to the Still Garden plays the required notes in the isolated rehearsal. Reset never touches an adventure.

| Newly entered sites | Simple | Involved | Memorable | Total |
| --- | ---: | ---: | ---: | ---: |
| Old Growth | 746 | 511 | 230 | 1,487 |
| Enchanted Copse | 766 | 536 | 254 | 1,556 |

### Two short trips

From the rune in Verdant Canopied Woods, walk two north and three west to C4. Follow the silk before descending. Try the same walk in H6 for a quieter encounter.

In Verdant Canopied Glade, walk three north to F3. Step north once inside and LOOK. Try saving mid-phrase, then return to finish it. A10 is open for free play.

New progress writes format 5. Formats 1–4 remain readable. A first entry pins both depths to the same layout. A previously entered site keeps its old floors, including any depth the player has yet to reach. Keep a prior export for use with an older build.

Run `node --test tests/forest-sites.mjs` and, against a local server, `python tests/forest.py`.

## D5c · A Whistle and a Wet Sock

[Warm the slate](docs/floor.html#swamp/murky/humid/marsh@7,2/1) · [Follow the ticking](docs/floor.html#swamp/murky/humid/bog@0,2/1) · [Meet two Swamp residents](NATURAL_HISTORY.md)

### Blight Mire

1. **The Hissing Ridge.** From the entry walk two north. LOOK points west to the forked vent. On a quiet visit the steam escapes straight up. Elsewhere a jet blocks the ridge. Turn the hood to warm a slate shelf or send the steam through a hollow bone. Either clears the passage. You can switch between the two as often as you like.
2. **The Cinder Bed.** Look for the orange lizard from the travel log. The emberback has a use for either kind of plumbing. Offer it a hand, watch for a local reply and explore the hollow to the north. In some Mires the audience is larger than you might expect.

### Wisp Fen

1. **The Ticking Ford.** LOOK at the lights and use ACT to test one. Compass directions are absolute. A drip ticks on stone and splashes in water. One bad guess leaves you where you stood with a wet boot and a useful bearing. Find the slab and it settles level for the rest of this adventure.
2. **The Six Footprints.** A memorable Fen asks you to read a second clue. Follow the strider that left wet footprints on something solid. Each depth has its own answer and its own state. Quiet Fens have both crossings open, involved ones ask only the first question.
3. **The Lantern Court.** Lend a finger to a wisp trying to board a water strider. Look for your passenger among the nine lights to the north. The encounter is optional.

### Rules of the walk

- Both surface signals carry three cardinal steps. Every clue is readable without motion or audio. No timing, damage, inventory or new controls.
- Courtesy Frogs, Sleeping Islands and Dry Rain can affect the emberback. Glass Reeds, Late Reflection, The Uninvited and Square Bubbles can answer the ferry. Watching is repeatable and grants no regional discovery.
- The Workshop list includes three versions of each visit and four regional stops. The inspector gives away the answers. A direct jump to a lower floor solves only the necessary crossings in the disposable walk.
- Format 6 reads formats 1–5. First entry pins the whole site. Keep a previous export for an older build. A D5b adventurer standing where a new Fen has deep water retains open floors throughout that site.

| Newly entered sites | Simple | Involved | Memorable | Total |
| --- | ---: | ---: | ---: | ---: |
| Blight Mire | 691 | 504 | 214 | 1,409 |
| Wisp Fen | 554 | 393 | 163 | 1,110 |

### Two short trips

From the rune in **Murky Humid Marsh**, walk three north and two east to H3. Compare the whistle and the shelf on two visits. In **Murky Humid Bayou**, face south at the rune and walk three steps to F9. Try working out the crossing with MAP closed. For another test, visit A3 in **Murky Humid Bog**.

Run `node --test tests/marsh-sites.mjs` and, against a local server, `python tests/marsh.py`. Pause here for phone review before the D6 journeys.

## D5d · The Cartographer’s Compass

[Compass controls and practice walks](MACHINE.md#d5d--the-cartographers-compass). Walk north three times from the rune in Murky Humid Bayou. Enter the Great Cypress at F3. The 5×5 trail becomes a 3×3 view of the roots. Walk north twice, try the flooded way, then lift the board. Check the changed passage on the dial before opening MAP. Try the return walk with North up.

## Give each place its own verb

| Place | What catches the ear | What a player might do |
| --- | --- | --- |
| Merchant Train | Harness bells and a wheel hub knocking | Ask the driver about a nearby landmark. Only give a bearing the map can support. |
| Great Cypress | Water running inside a tree | Drain the root pool and drop a ladder. |
| The Warrens | A pebble clicks twice in close succession | Trace a draft between chambers and slide a loose stone aside for the return trip. |
| Wild Camp | A kettle whistles and someone answers | Compare a patched tent with its pennant. Discover whose turn it was to mend the tent. |
| Old Growth | Wood creaks under tension | Follow silk through an arch of roots to a hollow-log overlook. |
| Enchanted Copse | A chord gains a note nearby | Read the order of lights and repeat it with ACT. Give a text equivalent for every visible cue. |
| Blight Mire | A low hiss dies down | Turn a vent away from a peat ridge. No timed input or damage needed. |
| Wisp Fen | Water ticks against stone | Test which light hangs above footing. A mistake earns a wet foot and an intelligible hint. |

D5a covers Warrens and Camp. D5b covers the two Forest sites. D5c covers Mire and Fen. Reuse a few operations such as inspect, open, redirect and reveal. Write the consequences for the particular place.

## Engineering decisions · D0–D2

### Old charts deserve a way home

**Pin on first entry.** Retain v0.5 generation for already charted interiors. Give a new interior a layout version when first entered. Bind all floors of that site to the same version so a saved staircase always has a landing. A previously discovered but unentered tree can receive the new layout. Keep surface coordinates and site identities unchanged. This means two adventurers on different layout versions can share the same surface and find different interiors.

- Read v0.5 charts without a layout version as legacy. Check the active stack, historical checkpoints, journal, findings and stored layout before traversal. Never place a wall under a returning player. If the old layout cannot support an interaction, give that site its original visit.
- Keep the old generator available for replay. New geometry, scenery, signals and authored choices each get independent deterministic seeds. A text edit must never move the stairs.
- Validate every checkpoint on import. Version the format before writing state that an older build would silently misread. Retain a pre-upgrade export fixture. Exercise a mixed adventure with one legacy tree and one newly generated tree.
- The [v0.5 fixture](tests/fixtures/v05-warrens.json) stands on future clay in F2. H6 was discovered but never entered. Batch A wrote format 2. The [second fixture](tests/fixtures/batch-a-cypress.json) keeps its old open tree while a neighboring tree receives layout 3.

### One answer to “Can I go that way?”

[Passage rules](passages.js) return clear, outside, occupied or closed-edge alongside the destination. Movement, LOOK, MAP, the Atlas, the [Reading Room walker](docs/expedition.js) and the route tests use the same geometry. A bump costs no step. A brace blocks the same connection from either side. Hatching shows clay beside visited ground. A gold seam marks a surveyed brace while the far square stays hidden.

**Exploration counts distinct visited squares divided by all traversable squares on that floor.** Exclude permanent solids. Include usable squares beyond closed edges from the start so opening a shortcut cannot lower the percentage. Surface charts still count 100 squares and old interiors count 25. Each chart celebrates completion once per timeline. Keep totals in the Workshop and percentages in the game.

Use [world.js](world.js) for independent seeds and [engine.js](engine.js) for persistent identities and changes. Build a connected skeleton from the existing entry to the onward square first. Add branches, then dress them. Reserve the entry, onward square and every scripted interaction position before decoration. If placement fails, use a verified simple layout for that site type.

### Information and controls

- Give each signal a real source. Begin with near and distant bands, a stable tie break and one spontaneous cue per transition toward the source. Give explicit LOOK a bearing and keep nearby practical directions first. Crossing the same line repeatedly should stay quiet until the player has genuinely moved away. Never mark an unseen site as discovered.
- Keep current-tile exits, passages and entry prompts clear. Where two actions compete, give ACT a short verb list. BACK cancels safely. USE keeps its existing Gate behavior. No new deck buttons or automatic spending.
- Keep one small change per object under its site and floor identity. Resolve the action before writing. Opening the same ladder twice must remain harmless. Reuse the event choices in [machine.js](machine.js) through a shared component if practical. Keep preview state separate.
- Save gameplay consequences with the adventure. Leave message cooldowns in the current session. Preserve optional silence, reduced motion, nickname formatting and the current peculiarity rules. A hint should never conceal an immediate turn or passage cue.

### Prove it

1. Extend [world tests](tests/world.mjs) to enumerate releases and sites. For each floor, search from entry over position and puzzle state. Check that required solutions precede their barriers and every reachable state can retreat. For one-way changes, check the destination as well as the start. Recall is a convenience, never the only escape.
2. If spending enters the design, include remaining resources in that search. Exhaust optional uses first. Reject placements that strand a player. Start with reusable local controls.
3. Compare two same-type sites, two independent players, opposite approaches to an edge and reordered content. Save mid-puzzle, close the browser, turn back, load an earlier checkpoint, export and import. The correct tree alone should change.
4. Repeat the phone proof with long names, noisy scenes and no sound. Compare a guided trip with the same walk in silence. Ask whether the cue helped the player choose a direction.
5. Keep the [v0.5 checks](RELEASE_0_5.md#repeat-the-checks) running. A test for every new rune should catch missing art, narration, walking details and observations before the player finds a blank screen.

## Batch A · phone walk

1. [Walk the Warrens](docs/floor.html). Start blind in Sunlit Grassy Prairie F2. Step once, turn left and LOOK. Find a detour. Try Show layout to compare your guess with the floor. Restart clears the disposable walk. The selector also lets you compare two Cypress trees in the Bayou. The tool never opens the shelf.
2. [Listen in the Bayou](docs/floor.html#swamp/murky/humid/bayou). LOOK north, turn west and LOOK again. Try following a sound with MAP closed in the game. Only reaching a landmark charts it.
3. Try an unfamiliar burrow. Does the squeeze read clearly? Is five squares across enough? Pause before D3 for the answers.

[Landmark text](sites.js) lives separately from generation. [Sound cues](signals.js) are prose. The bells carry four steps and the water five, counting cardinal steps. Within two steps they sound close. LOOK favors sources ahead, then distance, then row order. A spontaneous cue needs an approach and an ordinary speaking step. Allow three steps between cues and twelve before repeating a line. Leave the outer band by more than one step to reset a source. Quiet steps, signs and arrival prompts keep priority.

Run `node --test tests/digging.mjs` for both depths of every Warrens, legacy and mixed saves, charting and sound. Serve the repo locally and run `python tests/digging.py` with Playwright for the phone walk.

## After Batch C · three trips before Beat 1

- **Cartographer.** Cross into a fresh region and find a way home. Note the first place you wanted to name.
- **Naturalist.** Follow a peculiarity and invent a reason for it.
- **Adventurer.** Give yourself an objective. When a missing action matters, pause, build the smallest useful version and resume the same trip.

After each trip decide what belongs where. A memory stays with that adventurer and rewinds with their save. Anchor canon to a specific address and site. Let a reusable story pattern appear elsewhere with local details. Promote a rule into a shared mechanic when another situation needs it.
