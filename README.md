# King of the Bugs

You wake from a ten-year nap with somebody else's bug.

A bug-catching adventure for the browser, in the spirit of the old handheld games: walk through towns and tall grass, catch bugs, raise a team, win eight Crests. Then it goes somewhere else entirely.

**Play:** https://thomasragosta1.github.io/king-of-the-bugs/

It runs on phones, tablets and computers. There is nothing to install and no account. Your game is saved in the browser you play in. To move it to another device, or to keep a copy, choose **Load** on the title screen and copy a save code.

## Controls

| | Phone or tablet | Keyboard | Gamepad |
|---|---|---|---|
| Walk | Tap where you want to go, or use the pad | Arrow keys or WASD | Stick or D-pad |
| Talk, use, confirm | Tap the thing, or **A** | Z, Space or Enter | A |
| Back | **B** | X or Escape | B |
| Run | Hold **B**, or tap somewhere further away | Hold Shift | Hold B or a trigger |
| Menu | **MENU** | M or Tab | Start |

A new game asks whether you want the **guide**: an arrow to follow and your next goal at the top of the screen. Without it, the people you meet tell you where to go. You can switch it at any time.

Not everything is part of the story. There are odd things tucked away all over the world, and some that happen when you aren't looking for them. Nobody will tell you where. The ones you find go in your notebook, under **MENU → Quest → Odd things**.

The guide, text speed, running, left-handed buttons, sound and more are under **MENU → Options**.

On an iPhone or iPad you hear the game even when the device is on silent. If you'd rather keep it quiet, or keep music from another app playing, change **On silent** in Options.

## Running it yourself

There is no build step. Download the repository and open `index.html`, or serve the folder with any web server.

Everything you see and nearly everything you hear is made by code. The only picture file is the icon, and the only recorded music is the title song.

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
node tools/lint.js                        # names that don't exist, things defined twice
node tools/logic.js                       # what beats what, levels, catching, money
node tools/story.js --from c5 --until c6  # a bot plays a chapter; --play fights for real, --reload saves and reopens
node tools/mapview.js out.png mosswick 2  # a picture of a whole map, with layout problems listed
```
