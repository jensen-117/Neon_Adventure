# v0.4 · The Machine

[Beat 0](BEAT_0.md) · [Ledger](LEDGER.md) · **Review point after M1**

Keep the vista and compass in their upper slots. The art can change with the scene. Everything from the exploration log to a merchant's quantity prompt lives inside the contextual viewer. Keep the same physical buttons throughout.

## Passes

| Pass | Scope | Exit check |
|---|---|---|
| M0 · Baseline | Capture the current handheld, measurements, controls and navigation at the [starting revision](https://github.com/jensen-117/Neon_Adventure/tree/4a670157b1964d3ea64100e00613be0cb679e5d1). | Reproduce the Haven round trip and quantify the space available for the viewer. |
| M1 · Housing | Prototype one tapered D-pad, two rising pairs of round buttons and four utility bars. Retain existing navigation. | Recover about 50 CSS pixels at 390×844. Pause for hands-on review before M2. |
| M2 · Input and navigation | Route the twelve actions to the active screen. Add push, pop, replace and reset independently of the geographical stack. | BACK restores selection and scroll position. LOOK never crosses a threshold. Check touch and keyboard parity. |
| M3 · Interface components | Build windows, text blocks, selection lists, choice strips, command boxes, value fields, counters and result lists as needed. | Long text scrolls while actions remain visible. Focus and disabled choices read clearly. |
| M4 · Preview cartridge | Isolate disposable examples behind a development entry such as `?preview=machine`. | Operate the twelve examples below with the deck. No writes to real character or world state. |
| M5 · Integration | Migrate existing views, test short screens and reduced motion, address the v0.4 ledger and play on a phone. | Complete the [play check](LEDGER.md#v04-play-check). Interior persistence belongs to v0.5. |

Keep vanilla HTML, CSS and JavaScript. Separate rendering, input and screens incrementally. Preserve the headless engine. The M1 buttons use the existing dispatcher while we test the housing.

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

| Physical input | Keyboard | M1 behavior |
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

**Hands-on review still open.** Can your thumbs find ACT and BACK without looking? Does turning accidentally advance? Can you reach the lower bars one-handed? Compare the recovered reading space against the comfort of the old deck. Record feedback before M2.

## M4 examples for later

- **Exploration and event** — scroll a travel log, then play a Pterosaur nest choice. Keep the choices visible while the story scrolls. Egg, hatchling, feathers and waiting for the mother suggest different consequences.
- **Merchant, Buy and Sell** — show gold and commands, then a list with a quantity and total window. Keep the selected item visible and restore it on cancel.
- **Combat, Victory and Defeat** — select a character, give an order, mark it with a star, revise or commit, then account for gains or losses. Two heroes and four enemies are layout examples.
- **Haven, Job Placement, Job Listing and Job Details** — browse ranks and contracts, read requirements and accept or decline. Rank, skill and reward examples are sample copy.

Try long names, six choices, empty stock, a 30-item list and large prices. Combat rules, character progression and actual commerce stay open for future stories.
