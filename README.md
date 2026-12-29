# King of the Bugs

You wake from a ten-year nap with somebody else's bug.

A bug-catching adventure for the browser, in the spirit of the old handheld games: walk through towns and tall grass, wade into ponds, catch bugs, fish for them with a cookie crumb, raise a team, win eight Crests. Then it goes somewhere else entirely.

**Play:** https://thomasragosta1.github.io/king-of-the-bugs/

It runs on phones, tablets and computers. There is nothing to install and no account. Your game is saved in the browser you play in. To keep a copy, or to move to another device, save from the menu and tap **Get a save code**: on an iPhone you can send it straight to Notes. **Load → Use a save code** on the title screen brings that game back. iPhones, iPads and Safari on a Mac can delete a web game you don't open for a week, so it's worth having one.

## Controls

| | Phone or tablet | Keyboard | Gamepad |
|---|---|---|---|
| Walk | Tap where you want to go, or use the pad | Arrow keys or WASD | Stick or D-pad |
| Talk, use, confirm | Tap the thing, or **A** | Z, Space or Enter | A |
| Back | **B** | X or Escape | B |
| Run | Hold **B**, or tap somewhere further away | Hold Shift | Hold B or a trigger |
| Fish | Tap a dark shape in the water, or the water right in front of you. Then draw circles with your thumb, on the pad or on the picture | Face the water and press Z. Then press the arrows one after the other: up, right, down, left | A, then turn the stick |
| Menu | **MENU** | M or Tab | Start |

A new game asks whether you want the **guide**: an arrow to follow and your next goal at the top of the screen. Without it, the people you meet tell you where to go. You can switch it at any time.

Not everything is part of the story. There are odd things tucked away all over the world, and some that happen when you aren't looking for them. Nobody will tell you where. The ones you find go in your notebook, under **MENU → Notebook → Odd things**.

## Fishing

Early on, a very quiet old lady gives you a stick, a string and a cookie crumb. There is no hook: the bugs grab the crumb and won't let go. It works at any water, and at holes in the sand.

The dark shapes in the water are real: throw the crumb right in front of one. Hold the button to choose which. Then you go down with it. It sinks to the bottom, and you wind it up again, round and round. Whoever grabs hold on the way comes along, and the next one grabs hold of *that* one. The small ones aren't picky. The big ones only want a crumb that hangs **still**, and the crumb doesn't last forever. At the top there is a ring: one good yank, and all of them fly out of the water.

There is no battle. One of them may come along with you, and the rest go home. Do it well and you get up to three stars. Keep it up and the water starts to bubble. Every place has its own bugs, and some of them never come to anything but a crumb. Now and then it isn't a bug at all.

What you pull out, how big it was and how many stars you got goes in your fishing log: **MENU → Notebook → Fishing log**, or the crumb rod in your bag.

## Settings

The guide, text speed, running, left-handed buttons, sound and more are under **MENU → Options**.

On an iPhone or iPad you hear the game even when the device is on silent. If you'd rather keep it quiet, or keep music from another app playing, change **On silent** in Options.

## Running it yourself

There is no build step. Download the repository and open `index.html`, or serve the folder with any web server.

Everything you see and everything you hear is made by code, the title song included. The only picture file is the icon, and there are no sound files at all.

## For developers

| Where | What |
|---|---|
| `js/manifest.js` | The load order. New files are added here and nowhere else. |
| `js/core`, `js/world`, `js/story`, `js/battle`, `js/menus` | The engine |
| `js/data` | Bugs, moves, items |
| `js/chapters` | One file per chapter: maps, people, quests, scenes |
| `js/mini` | The minigames |
| `js/art`, `js/audio` | Drawing and sound |
| `docs/` | How it all fits together. `STORY.md` gives away the whole plot. |
| `tools/` | Checks and helpers, run with Node and Playwright |

Checks worth running after a change:

```
node tools/lint.js                        # names that don't exist, things defined twice, small text, closed ways, people in walls
THUMBS=1 node tools/app.js                # double taps, swipes and hurry with a real thumb
node tools/sound.js                       # one tune in front: the worst moments for music and sounds, with a pretend clock
node tools/logic.js                       # what beats what, levels, catching, money
node tools/fishing.js                     # casts at every water in the game, in every way (--only murkypond,card,derby…)
node tools/minis_u1.js --check             # made-up players try the minigames (u1: chapters 1-5, u2: 6-9, u3: 10 on)
node tools/pit.js                         # the antlion pit: always a way, and how hard it is
node tools/beam.js                        # the light beam game, played by all kinds of hands
node tools/safari.js                      # the bug park: contests, visits, prizes
node tools/story.js --from c5 --until c6  # a bot plays a chapter; --play fights for real, --reload saves and reopens
node tools/mapview.js out.png mosswick 2  # a picture of a whole map, with layout problems listed
```
