# v0.6 · Wilderness & Dressing

**Proposed D series** · [Beat 0](BEAT_0.md#v06--wilderness--dressing) · [The World](RELEASE_0_5.md) · [Working ledger](LEDGER.md)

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

**A · D0–D2.** Pause after one shaped Warrens and a trip guided by sound. Decide whether five squares across give enough room. Try a better shape before enlarging a floor.

**B · D3–D4.** Pause at the top of the first working Cypress. If the puzzle is a chore on a second visit, change it before spreading the pattern.

**C · D5–D6.** Review each group on the phone. Stop when different places invite different decisions. Keep generic keys, boss doors and elaborate economies on the corkboard.

## First playable proposal · The thirsty tree

1. **Tier I, the roots.** A high pool covers a side ledge. A wooden sluice is reachable on dry ground. LOOK sees the old tide mark and hears water beyond the boards. ACT offers “Lift the board” and “Leave it be.” Lowering the pool exposes a carved stair and leaves a stranded minnow in a cup of bark. The minnow is an optional moment.
2. **Tier II, the shelves.** The stair leads to a fork. One shelf winds up to daylight. The other reaches a folded ladder. Drop it to open a permanent shortcut to the foot of the climb. The ladder never blocks the ordinary route.
3. **Tier III, the crown.** A little rain pool reflects a patch of sky wider than the opening above it. LOOK a second time. Something on the other side is leaning over to look back. Reserve this scene for a compatible regional story, or use the quiet alternative below.

> A flotilla of seed husks circles the pool. Each carries one very dry beetle.

Start with the beetles. Leave the stranger ending for a place where The Uninvited is genuinely present and the story supports the crown. The future Nutrient Water quest can supply a motive later.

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

D5 order proposed for review — finish the Warrens and Camp first, then the two Forest sites, then the Mire and Fen. Reuse a few operations such as inspect, open, redirect and reveal. Write the consequences for the particular place.

## Engineering decisions to make before D0

### Old charts deserve a way home

**Recommended default.** Retain v0.5 generation for already charted interiors. Give a new interior a layout version when first entered. Bind all floors of that site to the same version so a saved staircase always has a landing. A previously discovered but unentered tree can receive the new layout. Keep surface coordinates and site identities unchanged. This means two adventurers on different layout versions can share the same surface and find different interiors.

- Read v0.5 charts without a layout version as legacy. Check the active stack, historical checkpoints, journal, findings and stored layout before traversal. Never place a wall under a returning player. If the old layout cannot support an interaction, give that site its original visit.
- Keep the old generator available for replay. New geometry, scenery, signals and authored choices each get independent deterministic seeds. A text edit must never move the stairs.
- Validate every checkpoint on import. Version the format before writing state that an older build would silently misread. Retain a pre-upgrade export fixture. Exercise a mixed adventure with one legacy tree and one newly generated tree.
- The alternative is to keep an entire old adventure on legacy geometry. Decide this before D0 writes any new saves. The first prototype can live in the Workshop without touching storage.

### One answer to “Can I go that way?”

Start at [engine.js](engine.js). The current forward move treats a missing tile as a boundary and LOOK checks the neighbor separately. Add one passage query taking the frame, origin, direction and local changes. Return a destination and a reason such as clear, outside, occupied or closed edge. Use it for movement, LOOK, discovery, chart symbols, the [Reading Room walker](docs/expedition.js) and route tests.

A solid root fills a square. A sluice closes a connection between two otherwise usable squares. Store each connection once with its endpoints in stable order. A closed edge reads the same from both sides. MAP can show only observed sides and surveyed cells. Keep reachable-floor percentages meaningful when a solid square can never be visited. Decide whether to count traversable cells or surveyed obstructions before adding walls.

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

## First discussion

Start with one question. Would you rather find the mouth of a burrow by following a draft, or work out why the big tree is running water? My proposed order uses the Warrens to prove the geometry, then the Cypress to give it a story. Either way, the first Workshop visit should let us walk a single floor before we build a world’s worth of them.
