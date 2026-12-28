# Talk

The owner, after playing on a phone: *"The whole app needs less reading and less babying. It feels like half this game is just talking to people and reading dialogue."*
Before the cut the main road was 5,309 text boxes, 47,000 words and 328 questions for 105 fights, with up to 68 boxes on end. In 2.7.0 it is 1,748 boxes, 15,900 words and 70 questions for 132 fights, with at most 11 on end. This page is the rule for every line in the game. It goes before any older rule about explaining things.

## The limits (`node tools/talk.js` counts them)
| | limit |
|---|---|
| a chapter's main road | 120 boxes, 1,050 words, 10 questions, 70 s of pauses (c5 ×1.4, c12 and c14 ×1.3) |
| boxes on end before you can do something | 8. Two scenes per chapter may go up to 12: the big ones |
| somebody who is not part of the story | 1 box. 2 if the second one is the joke |
| a sign, a shelf, a thing you look at | 1 box |
| a trainer | 1 box before, 1 after |
| getting an item | the pop-up says it. Nobody says it again |

A box is three short lines. Aim for one or two. One box, one thought.

## How to cut
1. **Keep what happens, cut what is said about it.** Every place, fight, minigame, item, gate and turn of the story stays. If the picture shows it, nobody says it.
2. **Come in late, leave early.** No greetings, no small talk before the point, no comment after the joke.
3. **One joke per scene: the best one.** The second best goes, even if it is good.
4. **Say the way once.** One line, one person, with the place in *red*. No reminders, no "two more to go", no "come back to me when". Whoever sent you says the same line again if you talk to them again: that is how a player without the guide finds out.
5. **No question without a consequence.** If both answers lead to the same thing, it is not a question. Say the line or cut it.
6. **No lessons.** Don't explain a button, a menu, a type or an item that the player can try. A thing you can only learn by being told gets one line, once, the moment it is needed.
7. **No holding hands.** Don't walk the player to a door, don't stop them to say what they just did, don't ask whether they are sure unless something would be lost.
8. **No waiting.** Pauses in a scene only where silence is the point. Move the camera only to show something you can't see.
9. **Swap talk for play.** Somebody standing on a road with a long story may just want a fight: 1 box before, 1 after (`trainer:{sight:4,…}`).
10. **The thread stays.** These must still be understood by somebody who reads every box once: King, the Hum, the Quiet, the ten years, the mushrooms, the visitors, Jesse, the order for quiet, and who placed it. Plant each clue in one clear line where it belongs.

What isn't needed for the road may move to people and things you can choose to talk to, at one or two boxes each. Don't move it into notes on the screen, cards or pop-ups: that is reading too.

## He and she
- People talk about the hero (you) as he or she with `{he|she}`, `{him|her}`, `{sir|ma'am}`: first the guy, then the girl. Never "they", never a "boy" without a `{boy|girl}`.
- Jesse is **he**. Everybody else is he or she by how they are drawn: the list is in [CAST.md](CAST.md). "They" is only for more than one, or for somebody nobody has seen.

## What a cut looks like
Before, 12 boxes and a question:
> NURSE FERN: Doctor? The pupa in bed one is moving. / DR. MARSHALL: *Patient*, Nurse Fern. We say "patient". / FERN: You say "pupa". You say it every day. / MARSHALL: Good morning! Do not be alarmed. How many fingers do you have? / FERN: You ask how many *you're* holding up, Doctor. / MARSHALL: Of course. How many am *I* holding up? I have lost count. / MARSHALL: You will have questions. People like us always do. *(three answers)* / MARSHALL: You have been asleep for... a little while. / FERN: Ten years. / MARSHALL: Ten years! Yes. Perfectly normal. For a cicada. / MARSHALL: When they carried you out of *Mushroom Hollow* you were holding a bug. Very tightly. / We kept it with your things. We kept it alive, naturally. This is a very good department. / But there has been... a small *mix-up* with the bug.

After, 5 boxes:
> NURSE FERN: Doctor? The pupa in bed one is moving. / DR. MARSHALL: Good morning! You have been asleep for... a little while. / FERN: *Ten years.* / MARSHALL: Perfectly normal. For a cicada. / MARSHALL: They found you in *Mushroom Hollow*, holding a bug. It is on that *tray*. One of those three. Probably.

## What must not break
- Flags, quest ids, map ids, item ids and NPC ids stay as they are: people have saves in the middle of every scene. A step that only told you something may be folded into the next one, but a save standing on it has to get on.
- A box may go; the `setFlag`, `give`, `quest`, `heal`, `swarm` or `walk` that stood next to it may not.
- True biology, American English, plain words. Nobody names a key or a button on a keyboard.
