# v0.4 · The Machine

[Beat 0](BEAT_0.md) · [Ledger](LEDGER.md) · **M0–M5 complete · Next milestone is v0.5 The World**

> **Historical record** of v0.4 The Machine, now complete. Its rules still hold. For the current state, see [START_HERE](START_HERE.md) and the code.

Keep the vista and compass in their upper slots. The art can change with the scene. Everything from the exploration log to a merchant's quantity prompt lives inside the contextual viewer. Keep the same physical buttons throughout.

## Passes

| Pass | Scope | Exit check |
|---|---|---|
| M0 · Baseline | Capture the current handheld, measurements, controls and navigation at the [starting revision](https://github.com/jensen-117/Neon_Adventure/tree/4a670157b1964d3ea64100e00613be0cb679e5d1). | Reproduce the Haven round trip and quantify the space available for the viewer. |
| M1 · Housing | Prototype one tapered D-pad, two rising pairs of round buttons and four utility bars. Retain existing navigation. | Recover about 50 CSS pixels at 390×844. Approved during a Peat Swamps expedition. |
| M2 · Input and navigation | Route the twelve actions to the active screen. Add push, pop, replace and reset independently of the geographical stack. | BACK restores selection and scroll position. LOOK never crosses a threshold. Check touch and keyboard parity. |
| M3 · Interface components | Build windows, text blocks, selection lists, choice strips, command boxes, value fields, counters and result lists as needed. | Long text scrolls while actions remain visible. Focus and disabled choices read clearly. |
| M4 · Preview cartridge | Isolate disposable examples behind a development entry such as `?preview=machine`. | Operate the twelve examples below with the deck. No writes to real character or world state. |
| M5 · Integration | Migrate existing views, test short screens and reduced motion, address the v0.4 ledger and play on a phone. | Complete the [play check](LEDGER.md#v04-play-check). Interior persistence belongs to v0.5. |

Keep vanilla HTML, CSS and JavaScript. Separate rendering, input and screens incrementally. Preserve the headless engine. The M1 layout is locked. Keep changes inside the viewer and its routing.

## M0 → M1

![Haven Avenue before and after, with the same camera and compass](docs/M0-M1.png)

Measured in Chromium with a simulated touch screen, reduced motion, IBM Plex Mono and Silkscreen. Heights below are CSS pixels. The viewer is the outer `.stage-frame` box. All four measurements use the same portrait layout before and after.

| Phone viewport | Deck M0 → M1 | Viewer M0 → M1 | Gain | Vista and compass height, unchanged |
|---|---|---|---|---|
| 390×844 | 240 → 190 | 424 → 474 | +50 | 114 |
| 375×700 | 240 → 190 | 280 → 330 | +50 | 114 |
| 375×667 | 206 → 190 | 297 → 313 | +16 | 98 |
| 320×568 | 206 → 190 | 198 → 214 | +16 | 98 |
| 412×915 | 240 → 190 | 495 → 545 | +50 | 114 |

The old short-screen rule already reduced the deck at heights up to 680px. The new deck uses 46px directional targets, 54px face buttons staggered by 18px, and 44px utility targets around 30px caps. The chart now sizes against available height as well as width.

## Try the hardware

From the repository root run `python -m http.server 8000` and open [the console](http://localhost:8000/). Use portrait orientation. Start with the following controls.

| Physical input | Keyboard | M2 behavior |
|---|---|---|
| D-pad | Arrows or WASD | Advance, rotate, turn around or move cursor |
| A · ACT | Enter or Space | Confirm or interact |
| B · BACK | Escape or Backspace | Cancel or dismiss an overlay |
| X · LOOK | X | Scout without crossing, or show a menu hint |
| Y · USE | Y | Reserved |
| MAP | M | Live chart |
| SELF / PACK | C / I | Reserved |
| MENU | P | Expedition options |

**Checks run.** Tap ACT in Haven, turn right to Forest, confirm, walk, turn, open the chart, BACK, MENU and recall. Repeat at each size. With a test clock fixed to 117 in Peat Swamps, LOOK at arrival, head west twice then south once, enter the Cypress, LOOK at the threshold and check Tier I on MAP. Exit and recall. A keyboard pass also covered the standalone preview with default motion and fallback fonts.

**Hands-on review passed.** The player approved the feel and appearance of the M1 deck on a phone with the Peat Swamps chart open. Preserve the control dimensions, stagger, labels, fixed vista and compass.

## M2 · Input and navigation

`input.js` maps deck taps and keyboard presses to actions. The game ignores modified shortcuts and repeated keydowns to avoid crossing two thresholds on one press. Direct row taps send confirm with a row index through the same dispatcher.

`viewport.js` owns the interface history. Its frames carry temporary data such as selection, scroll position or chart feedback. The expedition stack in `engine.js` still owns geography. In `ui.js`, the active screen handles each action. Haven and the Gate keep their existing engine cursors for the vista.

| Gesture | Result |
|---|---|
| Haven → Gate → BACK | Return to the avenue. Deploying instead resets history to the trail. |
| Log → MAP → MENU → BACK or Resume | Return to the same chart and any visible reply. BACK again restores the log and its reading position. |
| MENU → MAP | Jump directly to the live chart. Reuse an existing chart or replace the menu. No duplicate layers. |
| LOOK on an entrance or rune | Inspect in place. ACT still crosses the threshold. |
| Scout or approach the merchant on MAP | Read the response below the grid until the next trail action. The log also records it. |
| Retreat or Recall | Retreat changes one physical layer and resumes the prior view. Recall clears expedition screens and returns to Haven. |

SELF, PACK and USE remain placeholders. BACK at the trail root stays put. Only an explicit travel action changes location.

**Regression check** — With the game served locally and Python Playwright plus Chromium installed, run `python tests/navigation.py`. The optional test uses seed 117, keyboard and simulated taps, including direct row selection, repeated Enter, log scrolling, merchant replies, nested menus and retreat. Override `GAME_URL` or `CHROMIUM` for a different server or executable. The game itself needs no test dependencies.

## M3 · Interface vocabulary

Open [Haven Post](http://localhost:8000/?preview=components) on the local server. The optional sampler has disposable state. Open the ordinary game URL to play. The two modes share the physical deck, palette, artwork, compass and input bindings.

- ACT reads the letter. Up and down page through the prose. Left and right change the selected response, skipping Forward. ACT prints a sample receipt. BACK returns to the desk.
- Choose Buy stamps. Up or right adds one, down or left removes one. Tap the quantity controls directly if preferred. Six stamps exhaust the sample purse. ACT shows the total and BACK cancels.
- The sampler exercises controls only. No mail is sent, gold spent or world state changed.

The functions in `components.js` return DOM nodes. Screens own data and callbacks. After a list mounts, call `revealSelection` on its scroll container. Use `nextIndex` for wrapped selection and handle -1 for empty or entirely disabled lists. A muted Haven destination still responds with prose. A disabled option cannot be selected.

| Component | Responsibility |
|---|---|
| `panel` | Window with active or inactive border, title, scrolling body and optional pinned footer |
| `textBlock` | Plain prose or highlighted segments, also used by the travel log typewriter |
| `selectionList` | Names, subtitles, optional swatches or values, muted and disabled states, empty message |
| `choiceStrip` | Horizontal choices with independent scrolling |
| `commandBox` | Compact vertical commands |
| `valueField` | Label, dotted leader and aligned value |
| `counter` | Bounded quantity buttons and optional calculated price |
| `resultList` | Ordered rows of labels and values |

With the M2 test setup, run `python tests/components.py` for behavior at three phone sizes, including six choices, empty and disabled states, a 30-item list, long names and large prices. Run `python tests/navigation.py` for the ordinary game.

## M4 · Preview cartridge

Append `?preview=machine` to the game URL or open [the local cartridge](http://localhost:8000/?preview=machine). MENU returns to the twelve-entry index. BACK retraces a selection. Reload to reset all samples. The cartridge holds its own frames and purse in memory. It cannot access a character save.

- **Pterosaur nest and exploring log** — walk through the Spine Trail entry with up/down and ACT. On the ridge scroll vertically, then cycle horizontally through Egg, Hatchling, Feathers, Wait and Leave. Waiting trades the peaceful rewards for a skirmish. The summit and mother have their own procedural vistas.
- **Combat, Victory and Defeat** — pick a hero, ACT, select Fight and choose a target in the two-by-two formation. Defend and Pouch (tonic) need no target. A star records each order. Once both orders are ready, BACK lets you revise either hero and ACT commits. One order against the Crownwing gives victory. Any other pair gives defeat. This is a deterministic test of both result screens. HP, rewards and the Infirmary bill are illustrative.
- **Merchant, Buy and Sell** — browse 30 goods with the D-pad. ACT opens quantity, up/right adds, down/left subtracts. ACT settles at the displayed total. BACK cancels. The merchant and both direct listings share a temporary purse and pack. Gold and stock bound the quantity.
- **Haven, Job Placement, Job Listing and Job Details** — try three sample ranks, read the requirements, then accept or decline. Accepting shows a temporary slip. The Rune Gate shortcut at Haven opens the sample log.

Run `python tests/machine.py` with the M2 test setup. It checks all twelve direct entries, every nest branch, combat revision, both results, transactions, job acceptance, fixed hardware and reset at three portrait sizes. Keep the M3 sampler at `?preview=components` and ordinary play at the bare URL.

## M5 · Integration and polish

The ordinary URL opens Haven. The two preview routes still use isolated data. The nest, party orders, merchant stock and guild contracts remain examples until a story calls for them. SELF, PACK and USE remain reserved in ordinary play.

- The menu list scrolls between a fixed title and reply. The selection stays visible as the phone viewport resizes. MAP and MENU expose their toggled state.
- Each biome owns complete arrival prose. The log highlights the place name when present. On the map ↑ marks a climb and ↓ a descent. The solid triangle still indicates the traveler.
- The canvas renderer now lives in `vistas.js`. Three sample frames for each of the thirteen original scenes matched the M4 pixels exactly during extraction. The summit artwork loads only for the preview cartridge.
- Changing reduced motion while playing stops the horizon pan, ambient ticks and typewriter. Turning motion back on resumes ambient updates. Travel transitions cancel pending pans.

**Verification.** The player approved M1 on a physical phone. M5 was tested in Chromium with simulated portrait devices. With the local server and Playwright setup above, run the following from the repository root.

```sh
python tests/console.py
python tests/navigation.py
python tests/components.py
python tests/machine.py
```

The console check defaults to fallback fonts. Set `TEST_FONTS=1` with access to the web fonts to require IBM Plex Mono and Silkscreen. Both modes passed at 320×568, 375×667, 375×700, 390×844 and 412×915. The 390×844 viewer remains 474px tall. The deck remains 190px. Reentering a discarded interior still generates a fresh layout until v0.5.

## D5d · The Cartographer’s Compass

The adventure stays in the log. The compass holds a local chart centered on the traveler, even when the Atlas is open to another place. MAP shows the whole floor north up. Returning to Haven clears the local trail from the dial.

Under **MENU → Options**, **Compass orientation** defaults to Rotating (ahead is up). North up holds the chart steady and turns the arrow. **Local chart** defaults to On. Off restores the classic rotating dial and remembers the orientation for next time. These preferences live on the device, outside adventure files. A step briefly lights the arrow or hub. A blocked step flashes the facing edge of the chart. Reduced motion skips both effects.

### Practice walks

[Outside](https://neon-adventure.joseph-jensen17.workers.dev/?preview=compass) · [Inside](https://neon-adventure.joseph-jensen17.workers.dev/?preview=compass&inside=1)

The trial takes a short walk around the Bayou before handing you the controls at F3. Turn once, press ACT to enter the tree, then step north twice. Compare the little chart before and after lifting the board. MAP still opens the full north-up chart. MENU offers a fixed north bearing, the usual rotating dial and two restart points. This preview keeps its own disposable adventure in memory.

The same space shows five cells across on the surface and three indoors. Mint marks you, ivory marks the trail, gold marks known features and stripes mark surveyed obstacles. Blue and red bars show water and other closed passages. Dark cells are unknown. Beyond the boundary the grid ends. Run `node --test tests/compass.mjs` to check fog, borders, all eight landmark types, the crossing and return. Run `python tests/compass.py` against a local server for preferences, reloads and motion.
