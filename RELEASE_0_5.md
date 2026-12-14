# Neon Adventure v0.5 · The World

[Play](https://neon-adventure.joseph-jensen17.workers.dev/) · [Design](WORLD.md) · [Ledger](LEDGER.md) · [Reading Room](https://neon-adventure.joseph-jensen17.workers.dev/docs/reading)

> **Historical record** of the v0.5 release, now complete. Its rules still hold. For the current state, see [START_HERE](START_HERE.md) and the code.

The world remembers which tree you climbed. A fresh adventurer can find the same tree and still have the whole climb ahead of them.

## What shipped

- Three biomes, 79 runes and 2,025 repeatable addresses. USE favors an unfamiliar destination. The Gate opens onto the place you chose.
- Personal charts, an Atlas with notes and nicknames, three local adventures, six checkpoint positions per adventure and portable export and import.
- Eight landmarks, 15 interior floors, quiet steps, three-part LOOK readings and 27 regional stories assigned to 405 places. The Workshop and Reading Room reveal spoilers and use isolated adventures.
- The approved deck stays put. The final runtime change lets a long heading wrap when uppercasing expands a nickname.

## Closing journey

[The browser journey](tests/closing.py) began with an empty history in a fresh profile at 320 × 568. The traveler reached Tier II of the F3 Cypress in Murky Humid Bayou, then entered only the first square of another tree. Closing the browser there and reopening restored the stack. Withdrawal returned the original surface position and facing. After a Forest detour, recall and another process restart, the Atlas showed both trees. Attuning the Bayou brought back the frog, both surface routes, the original stairs and the explored cells in the first tree.

[Engine checks](tests/world.mjs) separately exercise a persistent change, independent fresh history and deterministic maps. [Atlas checks](tests/atlas.py) cover hidden floors. The previews remain isolated. The player's own journeys supplied the creative sign-off.

## Final proof

| Evidence | Result |
| --- | --- |
| F5 · [Phone proof](tests/proof.py) and [console](tests/console.py) | Rapid movement, ACT, LOOK, map and log switching, long names, reduced motion and the fixed 190 px deck passed at 320 × 568, 375 × 667, 375 × 700, 390 × 844 and 412 × 915. |
| F6 · [Historical writers](tests/release.mjs) | Created six-position adventures with fd50d0f, e0e8248, 0d4ac5c and ef1aee6. Loaded them with reversed Swamp ring lists. Checked old exports where available, notes, sightings, unknown history, parent restoration and a saved change. |
| F6 · Geography | All 24,211 serialized frames matched the pre-editorial baseline. All 405 assignments retained their identities. The painted Gate followed biome identity when the destination menu order changed. |
| Regression | 59 Node tests and 18 Chromium scripts passed. No save format or generator change. |

### Repeat the checks

Use a full Git clone with the historical revisions, Node 24, Python and Playwright with Chromium. Run from the repository root. Start the server in a separate terminal.

```sh
python -m http.server 8000 --bind 127.0.0.1
```

```sh
node --test tests/*.mjs
export GAME_URL=http://127.0.0.1:8000
for suite in tests/*.py
do
  python "$suite" || exit 1
done
```

Set CHROMIUM if the browser executable is outside Playwright's defaults. The layout run used fallback fonts. These are simulated phones. The ledger retains optional physical checks for Android file handling, the full checkpoint shelf, downloaded fonts and individual art details. No production player data was used.

## Scope at the handoff

The three rings, address identity and travel history are stable. New rune content still needs coordinated prose and art. Directional signals, shaped interiors, doors, puzzles and mechanical payoffs follow in Wilderness & Dressing. The preview battles and merchants remain rehearsals. Beat 1 waits until a short expedition is fun by itself.
