# Chapter contracts

One file per chapter: `js/chapters/chNN.js`. It defines that chapter's maps, quests, extra CAST entries and scripts, and extends earlier maps with `extendMap`.
Story beats, tone and gags are in `STORY.md`; this file is how the pieces lock together. `ch01.js` is the reference for style.

## House rules
- **Quests.** The first quest of chapter N is called `cN` (`c2`, `c3`…); the previous chapter's last script ends with `await s.quest('cN')`. Others are `cN_something`. Every step's `at` points at the exact thing. Quest text is an instruction a ten-year-old can follow, max ~34 characters.
- **Chapter card.** The first script of chapter N calls `await s.chapter(N,'TITLE')` (acts also pass `'ACT TWO — THE DELIVERY'`).
- **Gates.** `gates:{north:[x,y]}` on a map are arrival tiles for other chapters. Use the names below exactly. Exits onward carry `need` + a funny `no`. No way to walk out of a chapter before its fun is done. Going *back* is always allowed unless the story says otherwise.
- **Fights must add up.** Trainers' bugs and wild bugs sit inside the chapter's level band in STORY.md (wild ones 1 to 4 below the player, bosses at the top of the band plus 1 or 2). Never put a baby bug at or above the level it grows up at (see `evo` in data/bugs.js). Teach the type chart by playing it: before a boss, make a bug that beats the boss's type easy to find nearby and have somebody hint at it. Rewards fit the danger. Check with `node tools/story.js --from cN --until cN+1 --play --seconds 90`, which prints PACING: start level, end level against the goal, fights and coins.
- **Nothing required depends on luck**, on having a particular species, or on money.
- **Fights.** 6–9 required battles per chapter (trainers with `sight` on the path count), +3–6 optional. Teams grow from 1–2 bugs (ch 1) to 5–6 (finale). Use species from that region, plus surprises. Boss fights use `events` for a mid-fight moment.
- **Always give something new**: every 3–5 minutes a new item, bug, outfit, joke, minigame, set piece or view.
- **Town checklist**: heal spot that also sets `s.rest`, shop with local stock, at least 4 enterable buildings or interactive landmarks, 8+ townsfolk with *two* lines each (before/after the chapter's big moment, using flags), 2+ optional side quests with real rewards (gear, rare bug, golden bug, growjelly), a "SORRY WE MISSED YOU" slip somewhere (chapters 1–8, 10–12), hidden pickups, one bench with a view.
- Townsfolk are people with something going on, not signposts. One of them in each town says something that turns out to matter later.
- Sets flags `chapter` (via s.chapter) and `cN_done` at its end.
- After its chapter, each place must still make sense when revisited (NPCs moved on, new lines). `flag('gameDone')` gets its own lines for main characters.
- Everything that talks about the player's best friend Jesse uses they/them.

## World map and gates
| map | file | gates (arrival tiles) | exits onward |
|---|---|---|---|
| dept | ch01 | `door`, `bed` | door → mosswick `dept` |
| mosswick | ch01 | `dept`, `north`, `west`, `green` (the village green), `museum`, `jesse`, `shop` | north → mossywoods `south` (after museum) · west → hivemeadow `east` (need `c5_open`) |
| museum, jessehouse, shop_moss, piphouse | ch01 | `door` | |
| mossywoods | ch01 | `south`, `east`, `cabin` | east → murkypond `west` (need crest moss) |
| margocabin | ch01 | `door` | |
| murkypond | ch02 | `west`, `south`, `north` | west → mossywoods `east` · south → lilyport `north` · north → hollow `south` (need crest ripple) |
| lilyport | ch02 | `north`, `dock` | |
| barbs, salpalace, others | ch02 | `door` | |
| hollow | ch03 | `south`, `sporeham`, `clearing` | west side → sporeham `east` |
| sporeham | ch03 | `east`, `lab`, `inn`, `pig` | |
| irislab, pigsty, inn_spore… | ch03 | `door` | |
| high, highstage… | ch04 | `start` | dream only; ends by waking in dept `bed` |
| hivemeadow | ch05 | `east`, `hive` | east → mosswick `west` |
| hive, sanctum… | ch05 | `door` | |
| safarilodge, safaripark | safari.js | `door`; `start` | lodge door → hivemeadow `park` (ch05 places the lodge building and the gate `park` in hivemeadow) |
| ship, shiphold | ch06 | `start` | |
| wreckage | ch07 | `start`, `camp`, `truck` | → joadsrest `south`, antlionpit `top` |
| joadsrest, antlionpit | ch07 | `south`; `top` | |
| mushicity | ch08 | `truck`, `lab`, `tower`, `dome`, `row` | tower door → swatlobby (need `c9_open`) |
| neonrow, felixlab, cafe, arcade, bugdome, postoffice… | ch08 | `door` (neonrow: `stairs`) | |
| swatlobby, swatlabs, swattop | ch09 | `door`; `lift`; `lift` | |
| undergrass, formica, fungusfarm, armycamp | ch10 | `start`; `gate`; `door`; `gate` | formica → underroot `top` (need crest colony) |
| underroot, heart, hollow_past | ch11 | `top`; `start`; `start` | |
| moon, depot, sorting, deadletters | ch12 | `start`; `door`; `door`; `door` | |
| quietward, quietvillage | ch13 | `bed`; `door` | |
| courtroom, everywhere | ch14 | `start` | |

Fast travel ("the BEE LINE") is granted by the Queen in ch 5 (`flag('fastTravel')`). Set `noTravel` while the player must not leave (ship → end of ch 7, tower, everything from ch 11 on until the end); clear it afterwards. Towns that can be flown to have `fastTravel:[x,y]`.

## State at the seams
| ends chapter | player has | flags / notes |
|---|---|---|
| 1 | 1 of 3 starters, net, 2–4 bugs, MONARCH hatched, crest moss, slip #1 | `starter` = species id, `metJesse` not set (Jesse is "away" all chapter; house is empty, bed not slept in) |
| 2 | lake rake (`gear tool rake` too), lakeweed, mosquito larva (item `larvaplate` is made in ch 3 from a larva handed over by the angler; if the player lacks a mosquito larva bug the game provides it), crest ripple, paper crown, slip #2 (last month) | |
| 3 | PILLBUG with `key:'king'` in party or hotel, crest spore, truffle eaten | `gotPillbug`, `metJesse` |
| 4 | crest cloud, Seventeen's guitar | wakes in dept; `sawHum` |
| 5 | crest honey, `fastTravel`, mad honey eaten, beekeeper veil | `c5_done`, warp to ship |
| 6 | jumping bean (egg item `igbean`), courier cap | crew knows you; ship falls |
| 7 | dig, all ship pieces (items metal/wire/orb), gravcore, crest dune, poncho | truck to city |
| 8 | crest neon, luchador mask | pillbug and gravcore stolen: remove the bug with `key:'king'` from party/box into `G.flags.kingBug` (keep the instance!); if the party would be empty, don't worry: there are always others by then |
| 9 | pillbug back (same instance, +3 levels), gravcore, swat helmet | `winksAsleep` |
| 10 | crest colony (all eight), rolling licence, hard hat | shrunk; stays small through ch 11 |
| 11 | `blessing`, pillbug nick → KING, species `king` stats stay pillbug until ch 14, learns *All Hail*, `bottlecap` | Jesse is `companion` for the climb out; full size again |
| 12 | ends in the dark | Marshall/DOC confession |
| 13 | wakes from the false world | King cracks the credits |
| 14 | `gameDone`, hat `crown`, robe `royal` | credits, then free roam from Mosswick at sunset |

## The bug-catching contest (`js/chapters/safari.js`, loaded just before ch05)
Provides the global `CONTEST={text(),map(),at()}`: what the guide should say and point at while the first contest is still to be done. Chapter 5's quest for the five missing honeybees uses it for the dramatic bee, which counts as found when `flag('c5_bee_drama')` is set (safari.js sets it at the end of the first contest, whatever place the player came). `flag('contest_done')` = has finished one contest. From then on the park stays open for good.
