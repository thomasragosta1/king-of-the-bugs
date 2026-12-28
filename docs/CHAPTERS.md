# Chapter contracts

One file per chapter: `js/chapters/chNN.js`. It defines that chapter's maps, quests, extra CAST entries and scripts, and extends earlier maps with `extendMap`.
Story beats, tone and gags are in `STORY.md`; this file is how the pieces lock together. `ch01.js` is the reference for style.

## House rules
- **Quests.** The first quest of chapter N is called `cN` (`c2`, `c3`…); the previous chapter's last script ends with `await s.quest('cN')`. Others are `cN_something`. Every step's `at` points at the exact thing. Quest text is an instruction a ten-year-old can follow, max ~34 characters.
- **Chapter card.** The first script of chapter N calls `await s.chapter(N,'TITLE')` (acts also pass `'ACT TWO — THE DELIVERY'`).
- **Gates.** `gates:{north:[x,y]}` on a map are arrival tiles for other chapters. Use the names below exactly. Exits onward carry `need` + a funny `no`. No way to walk out of a chapter before its fun is done. Going *back* is always allowed unless the story says otherwise.
- **Fights must add up.** Trainers' bugs and wild bugs sit inside the chapter's level band in STORY.md (wild ones 1 to 4 below the player, bosses at the top of the band plus 1 or 2, the last bug of a badge fight up to 6). Never put a baby bug at or above the level it grows up at (see `evo` in data/bugs.js). Teach the type chart by playing it: before a boss, make a bug that beats the boss's type easy to find nearby and have somebody hint at it. Rewards fit the danger. Check with `node tools/story.js --from cN --until cN+1 --play --seconds 90`, which prints PACING: start level, end level against the goal, fights and coins.
- **Nothing required depends on luck**, on having a particular species, or on money.
- **Fights.** 6–9 required battles per chapter (trainers with `sight` on the path count), +3–6 optional. Teams grow from 1–2 bugs (ch 1) to 5–6 (finale); the eight badge fights bring 4 to 6 (BATTLE.md). Use species from that region, plus surprises. Boss fights use `events` for a mid-fight moment.
- **Always give something new**: every 3–5 minutes a new item, bug, outfit, joke, minigame, set piece or view.
- **Town checklist**: heal spot that also sets `s.rest`, shop with local stock, at least 4 enterable buildings or interactive landmarks, 8+ townsfolk with *two* lines each (before/after the chapter's big moment, using flags), 2+ optional side quests with real rewards (gear, rare bug, golden bug, growjelly), a "SORRY WE MISSED YOU" slip somewhere (chapters 1–8, 10–12), hidden pickups, one bench with a view.
- Townsfolk are people with something going on, not signposts. One of them in each town says something that turns out to matter later.
- Sets flags `chapter` (via s.chapter) and `cN_done` at its end.
- After its chapter, each place must still make sense when revisited (NPCs moved on, new lines). `flag('gameDone')` gets its own lines for main characters.
- Jesse, the player's best friend, is he/him. Everybody who talks about the player uses `{he|she}` (docs/TALK.md).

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
| ship, shipbridge, shipquarters, shiphold | ch06 | `start` | |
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

Fast travel ("the BEE LINE") is granted by the Queen in ch 5 (`flag('fastTravel')`). Set `noTravel` while the player must not leave (ship → end of ch 7, tower, from the mushroom in ch 10 until you are home again at the end); clear it afterwards. Towns that can be flown to have `fastTravel:[x,y]`.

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
| 9 | pillbug back (same instance, at least 3 levels up), gravcore, swat helmet | `winksAsleep` |
| 10 | crest colony (all eight), rolling license, ant cap | shrunk; stays small through ch 11 |
| 11 | `blessing`, pillbug nick → KING, species `king` stats stay pillbug until ch 14, learns *All Hail*, `bottlecap` | Jesse is `companion` for the climb out; full size again |
| 12 | ends in the dark | Marshall/DOC confession |
| 13 | wakes from the false world | King cracks the credits |
| 14 | `gameDone`, hat `crown`, robe `royal` | credits, then free roam from Mosswick at sunset |

## The bug-catching contest (`js/chapters/safari.js`, loaded just before ch05)
Provides the global `CONTEST={text(),map(),at()}`: what the guide should say and point at while the first contest is still to be done. Chapter 5's quest for the five missing honeybees uses it for the dramatic bee, which counts as found when `flag('c5_bee_drama')` is set (safari.js sets it at the end of the first contest, whatever place the player came). `flag('contest_done')` = has finished one contest. From then on the park stays open for good.

### The safari (same file)
One park, one engine (`BO`), three rules: **every bug has one weakness you can see, every throw costs a net, and three people want the same bug.** Nobody explains any of it: the pose of the bug is the whole explanation. If something is hard to read, make the picture clearer, don't add a line.

- **THE GREAT BUG-OFF** (`BO.on`): the judged contest. One jar, a theme, two minutes, six nets, you and three rivals.
- **A safari visit** (`BO.saf`): an afternoon (`SUN`, two and a half minutes, the sun over the picture), 10, 11 or 12 nets, and everything you net goes through `gainBug`. Three tickets in `TICK`: DAY (600 coins, from the first Bug-Off on), SILVER (1000, after `c9_done`), KING'S (1600, after `gameDone`). `TIER` says which kinds need a dearer ticket. A grown-up form is never met below the level it grows up at (`GROWN`). A free ticket is always the first one on the list. The sun stands still while anybody talks, in the close-up and in the bell's contest. The sky (`V.sky`, `dayEnds`) goes by the sun or by the nets you have thrown, whichever is further on, and never in a jump.

**The seven ways** (`WAYS`, all numbers in `K`, the same for you and for everybody else):

| way | what it does | what you do | the tell |
|---|---|---|---|
| `freeze` | looks round every few seconds | stand still while it looks | eyes over it, a circle that grows yellow and turns red |
| `song` | sings, and listens in the pauses | walk while it sings | notes and waves, then a violet circle |
| `chase` | jumps away, three times | keep after it until it is out of breath | it sits there panting |
| `scare` | clings on, and plays dead when somebody runs at it | run at it, and be there before it gets up | on its back, legs up |
| `wait` | under water or in a hole | stand still next to it | rings on the water, then it is up |
| `nectar` | never lands | put down a drop | it flies to the drop and drinks |
| `walk` | hides in itself when somebody runs near it | walk | a ball; a moth folds its wings flat, a caddis pulls back into its tube |

What a bug does has to be true of it. A water strider stands on the water and feels every step, so it is a `freeze`; only what comes up for air or sits in a hole is a `wait`; caddis larvae and isopods have gills and never come up; a grown mosquito drinks nectar. Slugs, millipedes, caterpillars and isopods make a ball, moths don't. The desert ant doesn't pant, it turns round on the spot to find its bearings.

A bug that is scared flees from whoever scared it and then stares at *them*: for everybody else it is as good as caught (`gift`). Scared twice and it is gone; in the evening once is enough. The chances are in `K` as pairs, for one tile away and two. A bug that plays dead has a pair of its own (`flat`), and so have a singer (`sing`), the slow ones (`slow`) and one that is out of breath (`tired`): with the chances of `gift` one easy way wins everything. A hat with `catch` or `all` adds `K.hat`, one with `quiet` or `all` makes the watchers see a little less far. A bug better than common has to be held on to in the close-up (`saf_net`: one, two or three rings); everybody else goes on meanwhile (`BO.pass`).

**Hands.** The pad walks, B and the edge of the pad run, the edge never into somebody who is watching (`map.gait`, see ENGINE.md, decides how fast each step is: tiptoe near a watcher). A throws the net at the outlined bug, two tiles away at most, or puts a drop down for one that wants nectar; walking into a bug throws too, unless there is something in the jar to lose. For half a second after a bug got away A does nothing: that press was meant for the net, not for the nectar. Treetops, roofs and parasols go see-through when you or the outlined bug are behind them. With fingers: tap the grass to walk, tap a bug to walk up to it and again to throw, tap while walking to stop. The two round buttons are the shoe (walk or run) and the drops.

**The others** (`PLAY`): `know` does the right thing for this kind, `hand` stops in time, `ring` holds on, `want` and `open` are their taste. `CUPS` adds to that for the dearer cups; `cap` is what they stop opening a jar for, until the last seconds (`late`): then everybody who isn't in front opens it for the first thing that is better (`rush`), and gets more of it wrong (`K.hurry`): somebody always ends up with nothing. That is what keeps the end open, and what it costs to open late. After two contests in a row that you didn't win, easier people turn up (`EASY3`, `crowdFor`), and nobody says so. To make it harder or easier, change `rest` (the pauses), `cap` and `late` first, then run `tools/safari.js`.

**The bell** (`BELLS`) rings once a visit: at half your nets or half the afternoon, whichever comes first. A minute, five nets each, two drops: FIVE NETS (most bugs), ALL SORTS (most different ones), ONE JAR (the best one). They take turns. What you catch in it is yours, a tie for first is yours, the same score is the same place, nothing at all is last place, and first place is worth two nets. `PRIZE` has a small prize for each place.

**The row** (`V.row`): the same kind again and again. Every one is worth a dot, is three points harder to net than the one before, and the fifth is golden.

**The last one:** when the nets are gone or 45 seconds of sun are left, one rare bug turns up as far from you as from one of the others. One net each, and every other bug is only scenery (`minds`): you walk past it and no net goes for it.

**The Bug-Off's points:** rarity 5/12/20/30, size up to 30, never scared 20 (scared 4), theme 20, golden 10. You always see your jar against the bug in front of you (`46 > 61`). Every 20 seconds a rare one shows up somewhere, and with 45 seconds left ten bugs at once. In the last 20 seconds the strip shows what the others have, but not what it is worth (`covered`). If your jar is empty and your nets are gone, there is a patched one after five seconds: nobody is ever stuck.

**What it pays.** A tie is yours, but an empty jar is behind everybody who has one too. After chapter 5 an empty jar gets no purse, and neither does a horn blown before half-time, unless you win: a berry, and the question says so. Otherwise losing on purpose is the quickest money in the park.

**With "Timing hits" off** nothing needs speed: feet stop by themselves while something looks or listens, every ring counts, a bug that is up, tired or drinking stays that way until you do something, and time only passes while you walk, throw or wait at the water.

**The Spotter's Card** (`CARD`, 54 kinds, scene `saf_spot`) is stamped by catches on safari only. `REWARDS` at 8, 18 and 30 stamps, at every day-ticket kind, and at a full card. The longer you go without a new stamp, the likelier the next one: `luck()`, `lacking()`.

**Qualifying** in chapter 5 is a safari visit with `qual:true`: free, two bugs, no sun, nets that never run out. The first bug is tame, the second one looks round (`BO.school`), and that is all the teaching there is. Then straight into the Bug-Off against Pip, Margo and Jesse. The story goes on whatever place you come in, with an empty jar too. `CONTEST` covers it, so ch05.js knows nothing about it.

**Flags:** `saf_on` = `'safari'` during a visit (a cup name during a Bug-Off) · `saf_go` what the visit was: `{cup,used` (seconds of sun)`,net,got,belled,qual}` · `saf_qn` bugs brought in for qualifying · `saf_qual` qualified · `saf_sp` the card and the visit count, `bad` = bells in a row not won · `saf_rec` the contests, with the same `bad` · `saf_tk` free tickets (once this exists, the first free one has been given: `firstFree`) · `saf_bl` a bell prize not handed over yet · `saf_rw0`… rewards given.

**Saves:** a visit is never resumed. A save made in the middle of one wakes in the lodge (`wakeSafari`) with the team and every bug that was in that save, and an offer to go again. The ticket comes back if nothing was caught and the bell hasn't rung yet: an iPhone can close the game by itself, and then nobody should pay for a visit without a bug. At the gate, where the player chooses to go, it only comes back if it was hardly used (`asNew`: under 20 seconds of sun, no net thrown, nothing caught, no bell). Quitting to the title and continuing counts as closing the game: `BO.G` remembers which save the park belongs to, and `BO.tick` clears it when that is no longer the one being played.

**Testing:** `node tools/safari.js -v` (about a minute). Three players who play with your hands (`ME`, `BO.lab`): careless walks up to everything, normal does the right thing two times out of three, good nearly always. Out of 100 contests careless should win about 10, normal about 45, good about 70, and one way for everything less than 40. Then it plays visits and contests with keys and with fingers, and closes the game in the middle. Run it after every change to a number.

If you put something in the park that is met by walking up to it, check `BO.saf`: nobody fights on safari. The golden bug of the day (post.js) is netted there instead of battled, see `goldenGuest`.

## The pit (`js/chapters/ch07.js`, map `antlionpit`)
A puzzle that explains itself, so nobody in the game explains it. **Running sand carries you until something stops you. Stomping on any drum gives the Old Antlion hiccups, and all the sand in the pit turns round.** A drum therefore always throws you away from itself, and what counts is which side of it you stand on.

- **Three fields, one screen each** (`FIELDS`: the camera stands still while you are in one). The *slope*, from the rim to the west shelf: a drum has two sides. The *river*, from there to the east shelf: the long ride ends right on top of a drum, and that is the wrong one; you go past the one on the ribs, turn the sand, ride back and come in from the other side. The *bowl*: he floats, so you come up to him from underneath.
- **What it is made of:** `SAND` (rectangles and where they run), `DRUM`, `STUCK` (bones and rocks that stop you) and the rows of the map. `PIT.press` is the rule itself. The game, the test bot and `tools/pit.js` all use that one.
- **On the way:** the camel spider on the west shelf, the grandsons at the end of the river. When they have lost, the boulder rolls off the family stairs at (31,9): from the rim to the bowl in twenty steps. Each of these places is a `s.rest`, so a lost fight starts again right there.
- **Asking** is up to the player: Zara on the rim, or one of the two horns (`ch07_horn`) further down. One short hint per field, a clearer one the second time, never all of it (`HINT`, flags `c7_ask0` to `c7_ask2`).
- **The guide** (`PIT.guide`) leads to where the next sand starts, or to whoever is standing in the way. In the sand there is no arrow: that part is up to the player. Only the test bot is told the way (`PIT.way`, `Test.fast`).
- `c7_up`: the sand is turned round. Up on his doorstep he hiccups by himself if you step off against the sand, so nobody is ever locked in. Leaning on something in the sand or right beside it does nothing (elsewhere it slides you round the corner), a finger on the tile above a drum walks there (`low`), and `castInto` steps off a hole onto firm ground. With `c7_calm` nothing runs and every tile can be walked to. A save that stands inside a wall (the map was dug over) comes out on the rim, or on the east shelf after the grandsons.
- **After any change: `node tools/pit.js`** (`--quick` for the search alone, `--map` to look at it, `--shots dir` for the phone). It takes the pit out of the running game, finds a way from every tile and both ways the sand can run, measures how hard it is, makes every move for real, tries old saves on every tile, loses each fight, and plays the way down with the pad and with taps.

## The sleepers of SWATCO (`js/chapters/ch09.js`: `swatlobby`, `swatoffice`, `swatlabs`)
Nobody says how it works; the Zs show it. **A loose tile is only quiet while the nearest sleeper breathes out.**

- **Breathing:** `breath9(guard)`, counted in frames from your first step (`OUT9`, `IN9`). `beat` on a guard shifts him, `hold` makes him hold every third breath. The Zs (`zs9`) are drawn in `drawLit`, on top of the dark: they are all there is to go by. From wherever you have to wait, they must be in the picture, and not behind the plate with the goal in the top left corner.
- **The floor:** every way to the elevator and to the drawers crosses lines of `bd(...)` that can't be walked around. The first is one deep, the ones after it two and three, so that a lucky step doesn't get you through. One loud tile (.55) stirs the guard, a second one before he has calmed down wakes him. A tap that would walk on over a loud tile stops there.
- **The jars:** the three in `LOUD9` wake the floor unless the cricket is out. The label (first press) says so; the second press opens. `C9.read` lives in memory: after Continue the labels are read again.
- **After any change: `node tools/minis_u2.js --only tiptoe,jars`.** It fails when somebody who walks straight on gets through, or when more than one order in four is right by accident.

## The beam game (`js/chapters/ch06.js`, scene `ch06_crane`)
Three parcels, one field, and a farmer who sleeps lightly. Two rules, and the game says neither. **What is in the light goes up and comes along; in the dark it comes down again. Light calls the farmer, and in the dark he can't see.** When the pool of his lamp touches the pool of the light he takes a picture, and that is the front page of THE DAILY BEET.

- **What there is to find out:** he runs to wherever the light was, so he can be sent to the far end first. He can't walk past a cow that isn't where she belongs. A parcel comes down on a parachute, slowly enough to be caught again, and it is hard on a nightcap.
- **What is different about each parcel:** the pink one leans before it jumps. Ants are carrying the blue one home, to the farm. The brown one just lies there.
- **The field** (`beamNight(dealt)`): the first night is always the same one (brown by the house, pink under the cow, blue far out), and somebody new wins about every second time. From the second night on it is dealt: which parcel lies where, which one the cow stands on, and what else is out there. Eighteen fields, each of them can be won. For fun (no `must`) it is dealt from the start.
- **Everything he does is seen coming:** he lets go of the cow and pats her (`PAT`) before he looks up; then the "!", then the camera (`CAM`), then the picture. A parcel that goes in on the same frame as the shutter is in.
- **The press before the night is not the light** (`anew`): a thumb or a finger that is still down from the talk or from Again has to come up once. The buttons under the front page wait for that too (`live`).
- **What it is made of:** `BEAM` (every number, in art pixels and frames), `beamNight` (who stands where), `beamStep` (one frame of the rules, no pictures and no sounds). `HEAR` is what each happening sounds and feels like, `RADIO` what ENG says about it, each line once.
- **Winning:** he presses the shutter too late, and the paper has a picture of what was left (`late`). **Losing** is a new night. With `must` the third front page has "Good enough" on it, which ends in `skipped:true`. *Timing hits* off: he only moves while the light is on, there is no dawn, and instead of a picture the light goes out as soon as the camera is up.
- **After any change: `node tools/beam.js`**, and `--page --shots <folder>` for the phone. If it is too hard or too easy, turn `RUN` first (his legs), then `CHUTE` (how fast a parcel comes down). `CAM` is the warning before the picture: leave it at 18 or more, or nobody can react to it.
