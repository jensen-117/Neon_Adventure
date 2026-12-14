# W6.4f · The Editor’s Desk

[Read a Bayou expedition](https://neon-adventure.joseph-jensen17.workers.dev/docs/reading#swamp/murky/humid/bayou) · [Voice guide](VOICE.md) · [Landscape Workshop](https://neon-adventure.joseph-jensen17.workers.dev/docs/swamp)

**Developer preview.** Real landmark positions and regional stories appear here. Each reading starts in memory, with no access to your adventures. A future Atlas chronicle could use this format. Nothing is recorded in the player's journal by this page.

## Read the same walk twice

Choose a destination, visit 1–6, 12/25/50/100 successful steps, a route number and a LOOK interval. Direct favors forward travel. Wandering gives familiar ground more chances. Curious favors nearby features and reads three times per stop. Turns cost no steps. Routes avoid blocked edges. With entry enabled the walker tries each landmark once, takes new passages and uses thresholds or withdraws after ten steps on a floor. Prior visits walk the same itinerary and recall to Haven.

Use **Source notes** to see quiet steps, coordinates, turns, sources and the previous step for exact repeats. A slot is the intended rhythm before fallback substitutions. The picture shows arrival. Compare individual scenes in the Workshop. Download a plain or annotated text copy and keep the URL. The URL replays current wording, the download preserves old wording.

## Manuscript inventory

| Surface | Source and coverage |
| --- | --- |
| Crossing | [Narration](narration.js) combines 81 sky templates, 25 place phrases and 54 ground endings. Nine addresses have special passages, including three visits with the frog. |
| Travel | [Footsteps](footsteps.js) covers 79 regional words, short lines, incidents and two local details per interior floor. [Engine](engine.js) supplies 28 short interior lines across seven explorable sites. |
| Places | Seven interiors span 15 floors. Merchant Train is a vignette. [Travel log](travel-log.js) assembles names, directions, entry, retreat, passages and return prompts. |
| Inspection | [Observation](observation.js) cycles through three readings. The engine supplies the live cue. Compare close details against the art and heading. |
| Local stories | [Folklore](folklore.js) supplies 27 stories across 405 addresses. [Peculiarities](peculiarities.js) controls eligibility, hints, signs and recognition. |
| Records | [Atlas](atlas.js) announces discoveries. [Field records](field-records.js) handles identified stories. Check any mechanical notices in context. |

## Frozen F1 baseline

Run `node tools/editorial.mjs` at this revision. Add `--lines` to print the sampled manuscript as TSV. The census covers every address and six arrivals per address, plus two Direct trips per address on route 1, 25 steps, LOOK every five, entry enabled. These are controlled readings. They sample one itinerary per region and cannot predict player habits.

| Metric | First crossing | Second crossing |
| --- | ---: | ---: |
| Trips | 2,025 | 2,025 |
| Successful steps | 50,625 | 50,625 |
| Ordinary steps eligible for silence | 46,008 | 46,008 |
| Quiet steps | 15,678 (34.1%) | 25,794 (56.1%) |
| Trips with a repeated ordinary line | 1,921 (94.9%) | 1,100 (54.3%) |
| Repeated ordinary lines | 6,037 | 1,745 |

Each exact recurrence after the first in a trip counts once. The Reading Room also flags repeated prompts and other passages, excluding discovery and Atlas notices. Repetition can be useful. The four-line memory prevents immediate echoes, yet “Dry pebbles scatter underfoot into the silent dark.” returned 246 times across both samples. Check the small interior banks first.

Of 12,150 arrivals, zero base passages exceeded 160 characters. With signs attached, 357 did, ten exceeded 35 words, and the longest reached 200 characters in Rustling Canopied Copse on visit one. These lengths exclude the biome label. Use them to select phone tests. Preserve a good line if it reads smoothly.

## Three places to hear the problem

**[Murky Humid Bayou](https://neon-adventure.joseph-jensen17.workers.dev/docs/reading#swamp/murky/humid/bayou?notes=yes)** · Great Cypress, route 1

| Step | F1 excerpt |
| --- | --- |
| 5 | A beetle backs down the bark to let you pass. |
| 5 · LOOK | Still water fills the spaces between the roots. Clear ground stretches north. |
| 6 | Broad fungal shelves form natural walkways along the hollow wall. |
| 7 and 10 | A narrow passage climbs upward. Press ACT to continue. |
| 14 | A beetle backs down the bark to let you pass. |

The picture gives the shelves their big moment on Tier II. Check whether the Tier I line steals it. Keep the useful second passage prompt. Give the beetle a little time off.

**[Golden Parched Prairie](https://neon-adventure.joseph-jensen17.workers.dev/docs/reading#plains/golden/parched/prairie)**

> The light turns every seed head along the tall prairie grass to gold. A crack in the earth runs right up to the return rune. A fine black line winds around the rune. It moves.

Can the eye separate the crack from the procession? Keep the last two words. Give them a clean lead-in.

**[Hushed Mossy Glade](https://neon-adventure.joseph-jensen17.workers.dev/docs/reading#forest/hushed/mossy/glade)**

> Your first footfall makes no sound. Nor does your second. A green beetle scales the mossy rim of the return rune.

Keep that fragment. On steps 1 and 10 the same robin accompanies you at eye level. Could the second appearance feel like a follow-up?

**Beyond the samples.** 374 swamp addresses have Wisp Fen and no peculiarity. Ordinary Fen prose can still give your reflection company or a delay. Reserve those tells for The Uninvited and The Late Reflection. Keep the wisps strange.

## Review order

A · F1 captures the text above. Pause to read it together.

B · F2 tunes voice, F3 checks continuity and F4 adjusts rhythm. Compare identical routes after each pass.

C · F5 checks the narrowest phone layouts and F6 verifies compatibility, regression coverage and the ledger. Then take the closing journey.
