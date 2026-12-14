# Neon Adventure · Design philosophy

[Start here](START_HERE.md) · [Beat 0](BEAT_0.md) · [Voice](VOICE.md) · [Natural history](NATURAL_HISTORY.md)

Imagine finding a little handheld with a cartridge already in it. By the time the kettle boils you've figured out how to walk. A week later you still wonder who put the candles in that tree.

We're trying an experiment Joseph calls **storytelling as vibe coding**. We can stop at a curious place, talk about what might happen there, build just enough of it to play, then carry on. The trip becomes a story. The game keeps something another traveler can experience.

## When the game runs out of verbs

Suppose we get to the top of a mountain and find a pterosaur nest. An egg fits in a scarf. A hatchling might already think we're its parent. A tuft of down could be useful on the descent. And if we wait, the mother is coming home.

The most useful question might be **what happens to the egg if we stay to fight?** That gives the player a reason to care about the first turn. We can act it out before we decide whether we need initiative, an inventory or even a second party member.

1. **Play until someone wants to do something.** Preserve the address, the situation, what the adventurer knows and the question they asked.
2. **Talk through the forks.** Include walking away. Find the smallest consequence that makes two choices feel different on the return trip.
3. **Build one playable version.** Try it from the trail with the existing controls. If we need to experiment, a disposable preview can answer questions quickly.
4. **Come back tomorrow.** What changed? What can we do again? What would a second adventurer find here? Leave room for a different story.
5. **Keep what earned its place.** Record the choice, the reason, a way to replay it and any open question. Resume the trip.

The nest exists in the [preview cartridge](https://neon-adventure.joseph-jensen17.workers.dev/?preview=machine). Protecting an egg during a fight is a question for play. It has no settled rules.

## What the world remembers

A single encounter can leave several different kinds of material. Decide which one we're writing before changing the generator or the save.

| Kind | Where it belongs | Example |
| --- | --- | --- |
| A place everyone can find | Stable rune address and site identity | Two players dialing the same words can give each other directions. |
| A personal history | This adventurer's saved state | The nickname Old Crooked, a rescued minnow, a passage opened, a journal entry. Loading an earlier save rewinds that history. |
| An authored story beat | A particular address and site we deliberately choose | Someday we might put a broken flask at one particular Cypress. Keep the unique reason it matters there. |
| A recurring encounter | A pattern that fits other places | A stranded creature, a local way to help it and a sign of what happened farther along. Give the next creature its own habits. |
| A shared rule | A mechanic several different situations need | The same passage query can answer whether you can cross a timber brace, deep water or interwoven branches. |

Our hope is to build a story spine of particular places and let echoes of those adventures appear elsewhere. The address system already gives us shared geography. A general system for placing canonical stories is still an idea. Respect places the player has already charted. If the world changes underneath them, give the change a cause they can discover.

## The machine is part of the fantasy

The phone is our little adventure console. Keep the art and compass in their places. The art can become a portrait, a battlefield or a view from a branch. The rectangular viewer below can become a travel log, chart, conversation, shop, command panel or result screen. The player's thumbs should still know where everything is.

The log tells the adventure. The compass helps you steer. MAP is where you plan. Give the little chart only what the traveler has learned. A bell through the trees should still leave you wondering where the wagon is. What the compass does in battle remains open.

- Let the player operate the entire scene with the deck. Direct taps are welcome shortcuts. Make the selected character, pending choice and next press legible on a small phone.
- Give LOOK the pleasure of curiosity. Looking at a threshold leaves you standing there. ACT makes a choice. BACK lets you reconsider while the decision is still pending.
- Make a commitment unmistakable. Selecting a command, choosing a target and spending something can be separate moments. Show which one changes the world.
- Keep the 96×48 picture evocative. A decorative glint can stay mysterious. If a light indicates a safe foothold, give LOOK the same information in words. Let people play with motion reduced and sound off.
- When the encounter ends, remember what the player was doing. If they were reading MAP, let them return to their chart unless the story has genuinely moved them elsewhere.

## Comfortably fantastic

Haven and the Rune Gate are both ancient. Nobody knows which came first. People can cross with what they carry. Somewhere, a very wealthy expedition still needs somebody willing to haul a sack. That small inconvenience gives porters, traders, explorers and adventurers a place in the world.

Begin with an unremarkable newcomer. Let them become interesting through what they notice and what they do. A campsite can offer tea. A cult or a demon can turn an expedition frightening. The everyday warmth gives the strange moments somewhere to land.

Write as an enthusiastic guide who knows when to hush. Second person, present tense. Describe the evidence and let the player decide how to feel. A quiet step is useful. A quiet **place** is useful too. The current mix of simple, involved and memorable visits is a pacing tool. Keep it out of the player's menus.

**A small example from the Swamp.** On an ordinary walk an orange lizard spreads its toes on hot ground. Down in Blight Mire, the player can send steam under a slate shelf or through a hollow bone. The same animal has a use for either arrangement. Now you know something about an emberback that you learned by doing it a favor.

Give creatures a life before giving them a price, a quest marker or a health bar. Keep the [naturalist](NATURAL_HISTORY.md) fallible. We can know how a Lamplighter handles silk and still have no idea who supplies the candles.

## How we work together

Joseph likes one thread per feature. Carry the reasons for decisions into the repo so a new collaborator can pick up the conversation.

- **When asked what we're thinking**, start with a scene and an opinion. Explain the tradeoff, offer a default and surface the few decisions that would change the experience. Ask what a term means if we are using it differently.
- **When we're aligned and ready to build**, capture the decisions, implement a small playable batch and test it. Avoid repeatedly reopening settled choices. Name assumptions that actually affect play.
- **At a playable pause**, give a direct link, a short route and something specific to feel for. Keep the best surprise out of the walkthrough. Record what was tested, what the phone review found and what remains open.
- **When something feels wrong**, replay the same situation. A road drawn twice on the horizon or a mushroom that reads like a shelf of candles can tell us something important about the picture. Sometimes the misreading gives us a better idea.

## Before the first real battle

The existing preview makes an attractive promise. You choose a hero, give an order, see a star appear and can still change your mind before ACT commits. Take that rhythm seriously. Pip, Marn, the four enemies and the sample numbers are available for experiments.

Try describing **one turn in which a reasonable player might change their mind**. What can they see? What might they lose? What makes defending, using an item, fleeing or finishing quickly worth considering? What would still matter when they get back to Haven?

The Gate returning a defeated traveler empty-handed, followed by an Infirmary bill on their tab, is a favorite possibility. The exact loss, the tab, the calendar and even the shape of a combat round remain open. So does the errand for Nutrient Water in [A Measure of Green](BEAT_0.md#beat-1-seed--a-measure-of-green).

Leave the next thread one good question. If we came all this way for a feather, how did we end up defending an egg?
