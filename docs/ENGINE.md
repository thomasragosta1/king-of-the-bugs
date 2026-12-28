# Engine guide

A static site: no build step, no dependencies, classic scripts in the order listed in `js/manifest.js`.
Everything is a global. Open `index.html` and it runs. `?test` boots into a scriptable harness.

- **Screen:** 480×432 units (`GW`,`GH`), drawn on the global context `X`. The real canvas is 1–4× that, already scaled, so always draw in units and keep positions on whole units.
- **World:** 1 world pixel = 2 units. Tiles are 16 world px (`TS`). The view is 240×216 world px (`VW`,`VH`), about 15×13 tiles.
- **Time:** `update()` runs exactly 60×/s. Count frames, never use `Date`/`setTimeout` in game logic.
- **State:** `G` (see `core/state.js`) is plain JSON and is what gets saved. `Opts` are device options. `Save.write()` refuses when the slot holds a newer save (another tab went on); only the player may force it, from the menu. `Save.code(slot)`/`Save.decode(text)` turn a whole save into text and back, and `Save.letter(slot)` is that code with a few words in front that say how to use it: what goes into a note (scene `savecode`, from the SAVED! screen and title → Load). Every browser on an iPhone may clear a site's saves after a week without a visit.
- **Storage:** always `Store.getItem/setItem/removeItem`, never `localStorage` (`core/app.js`, the first file). On the website it is localStorage, in the iPhone app it is files and iCloud (docs/APP.md). `App.on` is true only in the app: give it its own words wherever a text says browser, tab, page or reload. A save has `aid` (which adventure) and in the app `trail` (its history): leave both alone. If a new version saves something an older one would throw away, raise `SAVE_V`, or an older app on another phone will drop it.
- **New version:** raise `VERSION` in `js/manifest.js`, or browsers keep playing the old files. If one of the files doesn't arrive, the page says so and the game doesn't start (`lost()`): without a chapter it would take things out of the save. New bugs or moves also mean a higher `SAVE_V` in `core/state.js`, and then their ids go into `tools/savelist.json`: an older app on another phone would throw them out of the save. `node tools/logic.js` says so if you forget. Once Apple has approved a version of the app, raise `MARKETING_VERSION` in `ios/project.yml` too: Apple takes no more builds of that one.

## The guy or the girl
You are one of two. `G.who` is `'guy'` or `'girl'`: asked first at every new game (scene `hero`), changed in Options in the middle of a game (row *You*), saved with everything else, on the save cards as `Save.card(d).who`. A save from before there was a choice has none and stays the guy; if its story hasn't begun yet (one from the very first game, or one that stopped in the opening), `playSlot` asks. `hero` and `guidance` don't listen for the first 33 frames, so the second tap of a double tap is never an answer. `Chars.whoIs()` says who it is now. An older version of the game keeps the field and shows the guy.
- **Art:** `player` and `player_kid` are both of them. Every `Chars` call with one of these ids draws the one you are, in what `G.gear` says; `{who:'girl'}` in the options draws one of them for sure (a save card, two side by side). What is different about her stands in `girl:{…}` beside the guy in `P('player',…)`. Anybody else can have a `girl:` too. `Chars.standing({who,gear,pose,face:'glad'|'blink'})` is the big figure that can move, `Chars.draw(…,{shut:true})` anybody small with the eyes shut.
- **Never draw the hero by hand** with a brown dot for hair. If a picture has to (a photo, a statue, two hands), ask `Chars.whoIs()`. `objArt` and `findArt` keep a picture for each of the two; a cache of your own needs `Chars.whoIs()` in its key.
- **Words:** `{he|she}` in any text is the first for the guy and the second for the girl. Anything may stand in it: `{him|her}`, `{Sir|Ma'am}`, `{*him*|*her*}`, `{|wo}man`. It happens in `heShe()` in `core/ui.js` and nowhere else: `T`, `TO`, `H`, `textW`, `wrap` and `plain` go through it, so it works in talk, choices, signs, notes, goals, battle, Notebook, pop-ups, cards, credits and minigames, and lines and pages are broken after it. It does not work where letters are painted into a picture (`sign:` on a building, neon, `fillText`) and on the page around the game (`textContent`). `node tools/lint.js` finds one that is broken or stands in such a place. The rule for it is in docs/TALK.md.

## Drawing text and UI (`core/ui.js`)
`T(str,x,y,size,color,align,font)` · fonts `'body'` (Jersey 10), `'bold'` (Jersey 15), `'head'` (Press Start 2P, via `H()`).
**Minimum body size is 18**, dialogue is 22. Headings in `H` are 12–16. Nothing smaller, phones exist.
`TO(...)` = outlined text for busy backgrounds. `wrap(str,width,size)` → lines. `textW(str,size)`.
`UI.panel(x,y,w,h,'box'|'dark'|'card'|'glass')`, `UI.bar`, `UI.hp`, `cutRect`, `UI.backdrop()`, `UI.header(title,sub)`, `UI.footer([['a','Choose'],['b','Back']])`.

**Buttons are immediate mode** and work with d-pad, keyboard, gamepad, mouse and touch for free:
```js
Scenes.register('demo',{
  enter(args){ this.n=0; UI.setFocus('ok','demo'); },
  update(){ if(Input.pressed('b')) Scenes.pop('cancelled'); },   // B always goes back
  draw(){
    UI.backdrop(); UI.header('DEMO');
    if(UI.btn('ok',40,80,160,44,'Do it',{color:'#a8e0a0'})) this.n++;       // returns true once when activated
    const i=UI.list('things',20,140,430,220,items.length,(i,x,y,w,h,focused)=>{ cutRect(x,y,w,h,focused?'#f8e8a0':PAPER,3); T(items[i],x+12,y+26,20); },{rowH:40});
    if(i>=0) choose(i);
    UI.footer([['a','Choose'],['b','Back']]);
  }});
const result = await Scenes.push('demo',{...});
```
Button hit areas must be at least 40 units tall (32 for dense lists). An arrow that turns a page (`Page.arrow`) gets hit again and again: 54 or more each way with its `reach`, which goes further than what you see. `UI.hit(id,x,y,w,h)` is an invisible button for custom art.
A screen that is nothing but buttons belongs in `UI.NEAR`: a tap that lands just beside a button then still counts for it. Leave a screen out if it reads `Input.tap` itself.
Everything must be usable with **only** the d-pad + A/B **and** with only taps.

## Input (`core/input.js`)
`Input.pressed('a')`, `Input.held('left')`, `Input.repeat('down')`, `Input.dir()`, `Input.running()`. Names: `up down left right a b start l r`.
`Input.tap` = `{x,y}` for one update, `Input.drag`, `Input.hold`. `Input.label('a')` = what to call that button on this device (Z / A). Never print "press Z" literally.

## Maps
```js
defMap('mosswick',{
  name:'MOSSWICK VILLAGE', theme:'meadow', music:'mosswick', weather:'pollen',   // any of these may be functions
  light:'day'|'dusk'|'night'|'cave'|'neon'|'dream'|'dark'|'ship'|'#hex',
  start:[x,y], startDir:'down',
  rows:[ '^^^TT....', ... ],                    // see LEGEND in world/terrain.js; equal widths please
  legend:{ 'W':{t:'grass',obj:'well'}, 'P':{t:'pave',obj:'lamp'} },             // extra characters for this map
  objects:[ ['house',4,6,{roof:'#d85040',door:{to:'pip_house',at:[4,7]},if:'someFlag'}], ['sign',8,9,{text:'Mind the bees.'}] ],
  npcs:[ {id:'pip',x:5,y:9,dir:'down',move:'wander'|'look',range:2,if:()=>!flag('pipGone'),talk:async s=>{...}} ],
  exits:[ {x:0,y:10,w:1,h:3,to:'mossywoods',at:[38,12],dir:'left',need:'gotNet',no:'Pip is standing in the road. *"You need a net first!"*'} ],
  triggers:[ {x:9,y:3,w:3,h:1,once:'sawPond',if:()=>questReached('findPond'),run:async s=>{...}} ],
  wild:{n:5,terrain:'tall'|'water'|'any',list:[['stag',3,5,10],['ladybug',4,6,5,()=>flag('x')]]},     // [species,min,max,weight,condition]   Bugs of type AQUATIC only turn up in `:` shallow water if the map has any, everything else only in `terrain` (tall)
  onEnter:async s=>{...},                      // every time you arrive
  onLoad(){...},                               // after Continue on the title screen (onEnter does not run then): put back anything that only lives in memory
  quiet:()=>!flag('woodsQuietBeaten'),         // colour and music drained
  backdrop(X,cx,cy,t){...},                    // parallax behind ' ' void tiles, in world px, screen space
  drawUnder(X,cx,cy,t){}, drawOver(X,cx,cy,t){}, // world space
  drawLit(X,cx,cy,t){}                         // the same, but on top of the darkness of a dark map: for something you have to see
});
```
Terrain characters: `.` ground `,` tall grass (wild bugs) `*` flowers `=` path `s` sand `m` mud `g` moss `i` mycelium `~` water (solid) `:` shallow (you can walk in it: the player gets waders, swimming bugs live here) `%` goo `b` planks (walk over water) `-` paving `r` road `_` floor `"` second floor `c` rug `e` metal `^` cliff/raised rock (solid, gets a front face at its bottom edge) `#` interior wall (solid; the bottom ~26px show as a wall face, so make back walls 2 rows thick) `v` ledge (jump down only) ` ` void. Objects: `T` tree `t` bush `o` rock `f` fence `h` hedge.
Conditions (`if`, `need`, `usable`): a function, `'flag'` or `'!flag'`.
Natural ground gets rounded edges automatically. Make paths at least 2 wide and avoid staircase diagonals.
Anything with `text` or `talk` can be used with A. A finger on the tile right above it counts too, because most things are taller than their tile; `low:true` in the `defObj` of something flat turns that off. `item:{id,n,flag}` on an object makes it a pickup (add `if:'!flag'`).
A door exit sits on the building's bottom row; players arrive one tile below it when they leave, so `at` for the way out must be the tile *below* the door.
`exits` wider than 1 keep your offset. Interiors: exit is usually a rug tile on the bottom row with `dir:'down'`.

**Layout rules for places people want to be in**
- A town has a reason: a square, water, or a main street everything faces. Front doors face paths. Paths go door to door.
- Break up every open area bigger than 6×6 with something (tree, pond, flower bed, stall, bench).
- Edges are trees, cliffs or water, never a hard map edge. Give the eye a landmark on every screen.
- Leave 2 tiles clear in front of every door, and never put a solid object on a 1-wide path.

## Story scripts (`story/script.js`)
Plain async functions using `s`:
`say(who,text|[pages],{mood})` · `read(text)` · `choose(who,text,[..])`→index · `yes(who,text)`→bool · `walk(who,'u3 l2'|[x,y],{speed,run,face})` · `face(who,dir|who2)` · `emote(who,'!'|'?'|'...'|'heart'|'note'|'zzz'|'anger'|'sweat'|'bulb'|'star'|'skull')` · `jump` · `all(...)` · `spawn({id,sprite,x,y,dir,talk})` · `despawn` · `place` · `hide` · `wait(frames)` · `pan(x,y,frames)`/`camBack()` · `shake(mag,n)` · `flash(color,n)` · `fadeOut/fadeIn` · `title([lines],{sub})` · `bars(true)` letterbox · `burst(who|[x,y],kind,n)` · `hum()` · `quiet(on)`/`bloom()` · `music/sfx/mapMusic` · `warp(map,x,y,dir,'door'|'fade'|'white'|'none')` · `setTile(x,y,kind)`.
Progress: `flag(k,v)` · `has(k)` · `quest(id)` (no message: the line at the top drops in and blinks) · `give(item,n,{text,quiet,desc})` (its box says what the thing does, so nobody has to; `desc:false` leaves that out) · `show(art,text)` · `take` · `money(n)` · `gear(slot,id,wear)` · `bug(id,lv,{nick,gold})` · `heal()` · `crest(id)` · `rest(map,x,y,dir)` · `shop([ids])` · `mini(name,{must:true,...})`→result · `battle({...})` · `wild(id,lv,{must})`.
Whatever you get pops up big in the middle of the screen (`story/reveal.js`): `give` for bag items, `gear` for clothes, `show('gift_fuse','You got the *FUSE*!')` for things the story hands over that never go in the bag (art in `art/gifts_art.js`). The first of its kind gets a NEW! ribbon and says what it does. Use these three, not `read('You got ...')`.
Text markup: `*key words*` red, `~dreamy~` wavy, `^shaking^`, `{name}`, `{he|she}` (see *The guy or the girl*). Box holds 3 lines of about 34 characters beside a portrait; longer text pages automatically. Prefer several short pages.

`who` can be a CAST id (`story/dialog.js`), or an NPC on the map with `name:` and `sprite:`.

**Losing never breaks a script.** `s.battle` only returns after a win (it offers a retry; "come back later" aborts the script, and the help from `tries` is still there next time). So set flags *after* the battle, and make every scripted event re-triggerable until its flag is set.

## Quests, gates and the guide arrow
```js
defQuest('findClyde',{text:'Find Clyde at the end of the pier',map:'lilyport',at:'clyde'});   // at: [x,y] | npc id | object id (o.id) | function
```
Quests are one ordered list across all chapters: **the main road**. `s.quest('next')` moves on. The guide arrow, the quest log and the test bot all follow `map`/`at`, routing through open exits by themselves, so **every step must point at the exact thing to touch or stand on**. If a step needs several things ("find 5 bees"), make `map`/`at`/`text` functions that return the next unfinished one, with a count in the text.
`questReached(id)`/`questPast(id)` are good conditions. Every exit onward has `need:` + `no:` until the chapter's fun is done.
Nothing on the main road may depend on luck.

**The guide can be switched off** (`Opts.guide`: on · goals · off). Then there is no arrow and no goal on screen, so the words have to carry it: the last thing somebody says before a step starts names what to do and where (a true compass direction or a landmark), asking them again repeats it, and whatever blocks the way says who or what opens it. `node tools/clues.js --from c5 --until c6 --talk --out dir` plays with the guide off and writes down every line per step: read `blind.txt`, say where you would go, then compare with `goals.txt`.

## Odd things (`world/finds.js`, content in `chapters/finds_*.js`)
Things to discover that have nothing to do with the story. Nobody sends you to them, no arrow points at them, and nothing says how many there are. Found ones are written in the notebook (MENU, Notebook, Odd things). `Notebook.fresh('odd')` and `Notebook.fresh('fish')` count what was written since the player last looked; they light the NEW badges.
```js
// a FIND waits in one place: put the prop, person or trigger on the map, and describe the page it earns
const PICNIC=findArt('picnic',32,24,p=>{ p.rect(...) });           // or use a prop from the art library
extendMap('mossywoods',{objects:[[null,12,30,{art:PICNIC,w:2,h:1,label:'Look',talk:async s=>{ ...; await s.found('picnic'); }}]]});
defFind('picnic',{map:'mossywoods',at:[12,30],name:'AN UPSIDE-DOWN PICNIC',note:'What you wrote about it afterwards.',pic:PICNIC});
// a HAPPENING turns up by chance while you walk and leaves by itself. With name + note it earns a page too
defHappening('snail',{maps:['mosswick'],weight:10,again:false,if:()=>true,name,note,pic,run(h){
  const a=h.spot({min:4,max:7,open:true,off:false,kind:'tall'}); if(!a)return false;      // a free tile you can walk to. false: not here, not now
  h.guest({id,bugSprite|sprite,name,x:a[0],y:a[1],go:'cross'|'wander'|'follow'|'flee',speed:30,life:2400,talk:async(s,e)=>{ ...; await h.seen(s,'snail'); }});
  // or h.thing(type|null,x,y,{art,label,talk}) · h.unthing(t) · h.show({life,draw(g,t,k){},wish:async s=>{}}) for the sky: A while it is up runs wish
}});
```
A happening never takes the controls away: the player can always walk past it. `h.seen` marks it as done. A find's `at` is the tile to use or step on; `quest`/`flags` on it give the state to test it in, `tryIt:async n=>{}` replaces the test's own try. `node tools/finds.js [--only a,b] [--map id] [--shots dir]` tries every one of them and must say 0 wrong.

## Fishing (`world/fishing.js` the cast, `world/fishschool.js` who swims where, `world/fishfight.js` the pull, content in `chapters/fishing*.js`, the log in `menus/fishlog.js`)
A stick, a string and a cookie crumb. **No hook**: a bug grabs the crumb and won't let go. Everything needs the key item `crumbrod` (`Fish.has()`). Miss Plunk hands it over in Mossy Woods (`c1_fish`); a save that is already past her gets it by parcel.
Standing at water and looking at it, the A button says *Cast*. The crumb lands in front of whoever swims closest, a golden one before anybody else, or on the last tile in reach; the ring stays on that one while you can reach it, and only a golden one takes it away. Keep A down and a ring goes out and back over the tiles (`aim`, only where there is more than one); it snaps to a shadow, and letting go throws. A tap on water throws right there, or in front of the shadow you tapped, and walks to the nearest bank first if that is too far. For a shadow it never walks more than 20 steps (`Fish.aim`): if the bank in front of it is more than 12 away, you throw from where you stand and it swims over, and if that doesn't work either, a ripple and *Too far from here.* (`Fish.tooFar`). A finger that comes down on a shadow is a tap on it, however long it stays there (`Fish.meant`, `World._fish`); anywhere else it leads the way after 12 frames. Either way the crumb is *for* that shadow: it takes it, and nobody else does, unless it's gone or can't get there. The line reaches over shallow water to the deep part behind it; with only shallow water in reach, A says it's too shallow (once a map, and only if there was nothing else for A to do). In the Quiet (`World.quietTo` over .5) nothing swims and nothing bites, and it says so. If the map changes in the middle of a cast, `Fish.leave()` ends it and the script gets null.
`Fish.now` is the cast going on, and `Fish.now.st` says how far it is. All of it works with A alone and with taps alone:

| `st` | What happens | What stops it |
|---|---|---|
| `cast`, `aim` | the throw | B, and in `aim` a direction, too |
| `wait`, `come` | A, or a tap on the crumb, wiggles it: everybody around looks up, and whoever is on the way hurries | B, a direction, a tap on the ground (you walk there; not in the first lesson, where it only wiggles, and not in a contest), a tap on other water (the next cast goes there) |
| `near` | small nibbles. A press is only *Not yet...*: it backs off, twice at most, and comes back | B or a direction |
| `bite` | the big splash. A press starts the pull: 62 frames of time, 100 for your first eight bugs, 54 for a large one. A button or a finger that has been down since before the splash does it too, after 20 frames, but that is never a quick one | B. Too late: `lose()` |
| `pull` | white string, pull. Red string, let go | B for half a second, or seven seconds of nothing: `lose()` |
| `up`, `card` | a bug you have at home shows a card: *Put it back* (the answer you get by leaving it alone) or *Catch it*. Anybody new, golden or giant is introduced and starts a battle | B puts it back, and so does a tap next to the button |

`lose()` halves the row, and the same bug stays around: it takes the next crumb without a nibble. B, a direction and a tap away from it cost nothing. A finger counts from the moment it touches the picture, and it belongs to the line until it comes up again (`World._press` below zero), so the tap that closes the card doesn't walk or cast.
```js
defWater('murkypond',{lv:[9,12],bg:'pond',                 // bg: battle backdrop, 'pond' if you leave it out
  bugs:[['strider',8],['diver',3,'c2_done'],['waterscorpion',2,()=>flag('x'),[11,14]]],   // [species, weight, condition, own levels]. A weight under 3 is rare, and comes more often after a few catches in a row
  things:[['boot',4],['crown',1,'!hasCrown']],             // [thing, weight, condition]
  items:[['berry',5,2]],                                   // [item, weight, how many]
  if:()=>true,                                             // no casting at all while this is false. It runs every frame on that map, in every chapter: only use things that always exist
  big:4,                                                   // you are tiny here: every bug is a giant (the number has to be under 10: over 9 it fights like the Big One)
  special:()=>flag('bigOne')?Fish.bug('horseshoe',30,{big:true,need:12}):null,   // comes before everything else
  still:'Nothing lives in here.'});                        // with no bugs: the reason to give, after a wait
defThing('boot',{name:'A LEFT BOOT',text:'It is full of water. It was full of water when you bought it, too.',   // "You pulled out *A LEFT BOOT*." It is also the title in the log
  art(p){...24×24...},                                     // becomes the icon 'thing_boot'
  again:'Another one. Also a left one.',                   // from the second time on. text and again: a string, pages, or n=>...
  money:50,item:['berry',2],                               // money every time, the item only the first time
  heavy:true,once:true,then:async(s,n)=>{}});              // heavy: gets stuck on the bottom, too. once: never comes up again
GRABS.waterscorpion='has the crumb in both arms, and it won\'t let go';     // "A *WATER SCORPION*, 19 mm! It ..."
FIGHTS.waterscorpion={way:'sleep',v:.42,say:'It was only pretending!'};     // how it fights and swims (chapters/fishing_fights.js). leap: jumps out of the water, float: goes up instead of down
```
- **A new water:** `defWater` with the id of the map. It needs at least one bug of weight 3 or more without a condition. **A new species in the water:** a line in `bugs` of its waters, words in `GRABS`, a way in `FIGHTS`, and a `size` in mm or cm on its Bugdex page. The shadows, the log and the frenzy take it from there.
- **The shadows** (`School`): `School.list` is everybody in the picture, `{w,x,y,st:'swim'|'flee'|'lie',a,held,keen}` in world pixels. `w` is what comes out if this one bites, `lie` is a glint on the bottom (a thing or an item), `keen` counts the frames in which it takes a crumb at once. Up to five of them (`School.most`), filled up from `Fish.any()`, so WATERS is the only list there is. `School.at(x,y,r)` finds the closest (`{tap:true}` for a fingertip: the one right under it, hungry or not), `School.make(w,x,y,o)` makes one, `School.free(s)` lets go of it, `School.on()` is the water they are in, or null where nobody is to be seen: no rod, still water, the Quiet, holes, `Test.fast`. They stay in open water (`Fish.wet`).
- **Who you choose is who you get:** hand the shadow to the cast, `Fish.play({x,y,d,sh:s},...)`; `Fish.spot()` and `Fish.aim()` do that by themselves. `Fish.want(s)` marks it (`Fish.now.want`, `s.call`): it turns to the crumb while that is still in the air and swims a little closer (`School.eyes`), and in `wait` it gets the first chance. `Fish.wants(s)` says 1 (it can come), 0 (too far, or something is in the way: the others wait 50 frames) or -1 (gone, or scared away). `s.hail` keeps it in its place while you walk to the bank, in the picture or not. At least 95 of 100 throws have to end with the bug that was chosen; `node tools/fishing.js --only aims,derby` counts.
- **The pull** (`Pull`, all of it in `Fish.now.f`): `rest` (white) pulls it in, `tell` flickers yellow, `run` is red, `turn` is the moment it's worn out: a fresh press is a heave, worth a fifth of the whole pull. `Pull.cue(n)` says what the thumb should do: `down`, `up` or `hit`. A press counts as 12 frames of holding, so tapping works as well. `WAYS` has the six ways (`circle dive jet sleep row heavy`) for a middle-sized one: `{bar: frames of pulling, free: before the first run, tell, run, rest, max: runs at most, hard: how fast a red string tightens}`. Small ones (`u` under .4) have half the bar and one run; large ones (`Fish.heavy`: `u` over .86, golden, rare) 1.4 times the bar and every run; `need` over 9 is the Big One. `load:0|1|2` on a bug says small, middle or large straight out. **Pulling on red costs ground:** the first 22 frames are free (`RED.free`), then it takes the crumb back out, up to a quarter of the whole pull for each run, the run goes on for longer, and it never gets worn out, so there is no heave. You see the bar run backward, and it says *It's pulling away!* A large one keeps going until the string snaps, in every way, after 44 to 70 frames on red. A middle-sized one only takes longer; in a contest (`load:1`) it can snap the string from its third run on, from 19 mm its second (`f.firm`). A small one or a thing never does. Somebody who needs half a second to see the color loses next to nothing, and tapping without looking is the same as never letting go. The first three pulls ever cost nothing (`f.soft`).
- **Stars:** one for getting it out, one for pressing within 16 frames of the splash (and not before it), one for letting go in red and answering at least half of the turns. The log keeps the best. Miss Plunk explains them when she gives you her hat for five bugs, or the next time you come if you have it already (`plunk_stars`). One, two or three stars leave it 85, 70 or 50 percent of its strength in the battle.
- **In a row:** every catch on a line of your own counts. It makes rare and golden ones likelier, and after 5, 10, 20... in a row the next one is somebody you haven't met (`Fish.wish`). About one small one in ten has somebody bigger behind it (`Fish.bigger`), who takes the next crumb.
- **The frenzy:** every bug fills the meter by one, a perfect one by two. At 10 (30 from the second time on, `Fish.need()`) the water boils, A says *Frenzy!*, and the next cast is twenty seconds of one press for each bug. Only bugs from this water that are in the log already (`Fish.known(w)`), no battles, 3 coins each for the jar. Where you know nobody it's an ordinary cast, and the meter stays full until you do (`Fish.boils()`). A cast for a golden one is an ordinary cast, too (`Fish.boils(at)`), and the frenzy waits for the next. With "Timing hits" off it has no clock: it ends after fifteen bugs, however long they take (`rush.calm`). B, or the button in the corner (`Fish.STOP`, `Fish.stopButton`, shared with the derby), asks *Stop the frenzy here?* while the clock waits; the bugs so far count either way. `nofrenzy:true` on a map turns it off.
- **The Quiet Derby** (`chapters/fishing_derby.js`): ninety seconds at Miss Plunk's pond, the five longest bugs count. It opens with five kinds in the log, Margo's crest and a crumb for June, Rod or Pike (`derbyReady()`); until then she says what is missing. The casts are ordinary ones with `{derby:Derby}` in `o`: no log, no row, no golden ones, no fights. `Derby.tick()` runs once a frame, `Derby.pick()` between two casts (a direction moves the yellow marks, `Derby.sel`; A or a tap throws to that bug, and so does a tap on it while the crumb is still in the water, `Fish.goTo.sh`), `Derby.any()` decides who swims by, out of `DERBY_WATER`, and `DERBY_LOAD` how long a bug has to be to pull harder. `Derby.open(ids,duel)` puts everybody in their places and `Derby.close()` puts everything back, so always call it in a `finally`. B takes one step back (the bug, the line, then it asks whether you want to stop), and so does the button in the corner, with a second finger too. With `Opts.timing` off it's ten bugs and no clock. After three wins Miss Plunk takes part herself, once you have beaten her never again (`derbyDuel()`).
  - **The others** (`DERBY_WHO`: `tot`, how long their line gets; `DERBY_SEATS`, where they sit): `Derby.plan(who,total)` draws all of their bugs and the seconds they come out before the start. Eight of them, three short ones that get thrown out again, so at any moment their line is about as far along as yours and *1st!* means something. June and Rod do better once your own lines are good (`avg`).
  - **The numbers to keep**, with bots that need 8 to 15 frames to see a color (careful) or 16 to 31 (clumsy), all crumbs sent: first place for careful and big shadows 65 to 75 percent, careful and nearest 45 to 55, clumsy and nearest 25 to 40, tapping without looking under 20, never letting go under 15. The first derby: careful at least 85, clumsy at least 60. Against Miss Plunk, careful and big: 50 to 65 for each try. No clock, big: 65 to 80.
  - **`G.fish.derby`**`={n: derbies finished, wins, best: longest line in mm, avg: about how long they are, long: longest bug, got:{p1 p2 p3 p4 (a place, for the first time), m80 m105 m130 (her presents for a line that long), duel (you beat her and have the hat), duelwon (you beat her, and the hat is still to come)}}`. Missing = never. Read it through `derbyLog()`, which mends anything odd. Stopping and the contest against her change nothing but `got.duel` and `got.duelwon`. It is saved after every contest, before the card, and after every present (`derbySave()`), because autosave waits for the script to end. If the game was closed in between, she gives you what is still missing before anything else, the next time you ask her (`derbyOwed()`). Flags: `derby_hint` (she said there could be one), `derby_told` (she explained it), `derby_duel` (she asked for one herself).
- **How often:** about 1 cast in 8 brings up a thing, 1 in 14 an item, the rest are bugs. The very first cast is always a bug. Somebody you have never caught turns up a bit more often than somebody you know.
- **Things** are counted in the log (`G.fish.things`) and never go in the bag. The log shows every one of them as a splash until you have it, so `defThing` only what can really be found.
- **Holes in sand:** `['fi_hole',x,y,{water:'antlionpit'}]` on the map (`fi_hole2` is the same hole for somebody as small as an ant), and a water of that name with `dry:true`, which the open water of a map never uses. `fi_threads` is the same thing at the edge of a cloud. For another prop like that, let its `talk` call `castInto(s,o,{dry:true,water:WATERS.name})` (`chapters/fishing.js`) while `canCast()` says so; `dust:'#ffffff'` colors what flies up. If the water isn't called after its map, give it `map:'joadsrest'`, so that the log can say where it is. The log adds "in the sand" to a dry one, or whatever `at:'by the big rock'` says.
- **In a story:** `const r=await s.fish({d:'right',what:Fish.bug('glassworm',5),must:true,teach:true,line:'It is out!',again:async s=>{},fight:{must:true,sure:true}})`. The player has to stand at the water, or give `at:{x,y,d}`. `what` decides who comes, or `water:WATERS.name` where to look; without them it is an ordinary cast. `must` casts again until it works, `again` runs after a miss, `teach` shows the line of help, makes the pull a short one without a run and waits forever at the splash, `quick` shortens the wait, `mine:true` counts it for the row and the frenzy. `line` is what is said about the catch, one page or a list of them, and `intro:async s=>{}` runs right before it; with either of them there is no card. Returns `{k:'bug'|'thing'|'item',id,stars,mm,r}` or null; for a bug `r` is `caught`, `win`, `ran` or `back` (put back).
- **`Fish.bug(id,lv,{big,need,gold,u,giant})`**: `u` is the size from 0 to 1 and a little more, `big` a giant shadow, `need` over 9 the longest fight there is, `giant` the one that came after a small one. `Fish.range(id)` reads smallest and biggest from `size` on the Bugdex page, `Fish.mm(v)` writes a size. `Fish.kinds()` counts the species you have had on the line, `Fish.stars()` the stars.
- **Save:** `G.fish={casts,got:{species:{n,best,s}},things:{id:n},maps:{id:n},row,line,pulls,fz,fzn,fzb,jar,small,h1}`: best in millimeters, s = best stars, row = catches in a row, line = the last ten of them, pulls = bugs pulled out, fz = the frenzy meter, fzn = how many frenzies, fzb = the most bugs in one, jar = coins waiting at Miss Plunk's, small = small ones since something bigger came, h1 = the tip about aiming was shown, derby = the Quiet Derby (above). Read it through `Fish.log()`, which also mends an old save (2.5.0 had none of the fields from `line` on).
- **On screen:** the line of help (`Fish.help()`) sits at the bottom, or at the top while the float is down there. `Fish.say(text)` puts a few words over the player's head, above the weather and never past the edge (`Fish.words()`). `Fish.label()` is the word under the A button on a phone, and `Fish.cue()` moves the button itself: down, up or a fresh press. The panel of the pull (`Pull.hud`) stays beside the bug, never on top of it. With "Timing hits" off (`Opts.timing===false`) the splash waits, the string never breaks and nothing is ever lost. Way Up High can hang upside down: `chapters/ch04.js` replaces `Fish.over()` and `Fish.turn(x,y,draw)`, and whatever belongs to the player is drawn through them.
- **What makes it better:** the hat perk `bite` (they come twice as fast and wait longer), the key item `goldcrumb` (golden ones twice as often), and sugar water, as everywhere. Every cast uses up 10 of its steps. `Fish.goldOdds()` puts all of it together and never goes over one in six.
- **The log** (`Scenes.push('fishlog',{tab})`, from MENU, Notebook and from the rod in the bag) builds its two lists from WATERS and THINGS, so a new water or thing needs no work there. It only names places the player has been to. `FishLog.where(id)`, `FishLog.mapOf(water)`, `FishLog.spot(water)` and `FishLog.name(mapId)` are there for people who want to give a hint.
- **Bugdex:** the twelve you can't get without the rod (ten bite, two grow from those) are `WATER_BUGS` in `data/bugs.js`, No. 101 to 112. They are not in `DEX` until the rod is in the bag. `DEX_EXTRA.push({ids,when:()=>bool})` adds pages like that, `dexSync()` puts them in or takes them out (it runs on every new map, after every catch on a line, and when the menu or the Bugdex opens). So the length of the Bugdex is `DEX.length`: 100, twelve more with the rod, and eight more after the end (`gameDone` and `po_on`). Never write the number down.
- **Testing:** with `Test.fast` every cast succeeds at once. `node tools/snap.js out.png '{"map":"murkypond","x":10,"y":3,"dir":"right","party":[["stag",9]],"items":{"crumbrod":1}}' 'Fish.cast();await Test.run(70)'` shows one, and `G.fish.got.strider={n:3,best:14};Scenes.push("fishlog");await Test.run(20)` shows the log. To watch a real one, leave `Test.fast` off, put somebody in the water with `School.list=[School.make(what,x,y,{a:1,rest:1e9})];School._look=1e9`, and step it with `Test.run(1)`. After any change here run `node tools/fishing.js [--only murkypond,string,aims,derby,plunk] [--coins] [--shots dir] [--seed 7] [-v]`. It takes a few minutes and must say 0 wrong. It checks every list; fishes at every water with keys only and with fingers only (too early, too late, stopping at every moment in every way, aiming, the card, golden ones, things, a lost battle, another map or a battle in the middle, a frenzy); pulls in every way and size with people who follow the string, are slow, tap without looking, or never let go; counts how often the shadow you choose is the one that comes, and whether watching the string pays; plays whole derbies with keys and with fingers (Again, Stop at every moment, saving, no clock, Miss Plunk herself, broken saves); and plays the Big One, Miss Plunk's lesson, parcel and jar, old saves and "Timing hits" off. After every cast you have to be able to walk and open the menu. `--coins` prints what bites where and what a cast is worth, `-v` how long each pull takes. The dice are the same each time; `--seed` throws them anew. A map with water you can reach needs a water of its own, or a reason in `NO_TABLE` at the top of the tool. After changing one of the bugs, run `node tools/logic.js` too.

## Battles (full contract: docs/BATTLE.md)
```js
await s.battle({ name:'HIKER MARGO', sprite:'margo', team:[['stag',9],['ambush',11,{moves:['Ambush','Bite']}]],
  bg:'forest', music:'champion', money:400, intro:'Mind your ankles!', lose:'Ha! Well fought.', boss:true,
  ally:{name:'JESSE',sprite:'jesse',bug:['hornet',22]},          // partner attacks once each round
  name2:'NELLA', sprite2:'nella',                                // second opponent shown beside the first
  noItems, noRun, canLose,
  events:[{when:'start'},{when:'hp',below:.5,do:async ui=>{ await ui.say('margo','Getting serious now.'); }}] });
```
Types, stats, XP: `data/bugs.js`. Moves: `data/moves.js`. Level targets per chapter are in `docs/STORY.md`.

## Minigames
A scene registered under its name. `enter(a)` gets `{level,must,...}`. End with `Scenes.pop({win,score,max})`.
Must: show a title, **one** line that says what to do and the right buttons on one screen before starting, work with d-pad+A and with taps, allow B to pause → Resume / Quit (`{win:false}`), be a challenge (on the road somebody ordinary wins about every second first try and nearly always by the third, somebody good nearly always, somebody who only hammers a button never), and **auto-win when `Test.fast`** (pop `{win:true,score:1}` within a few frames).
The rest is for finding out: no line that shows where a throw, a beam or a stream will end, no arrow over the right thing, no text at the bottom that explains what one try explains. A control nobody would guess may be said once, in at most four words, until it has been done once. After a long time without getting anywhere, help.
Two frames carry most of them: `Arcade` (`js/mini/runner.js`) and `MiniFrame` (`js/mini/cicada.js`). Both go easier on you after a lost go, unless the game says `strict:true` (as nearly all of them do): then the first faint loses the go, the next one is exactly as hard, and only "Timing hits" off makes it kinder. `patience:n` is how many lost goes it takes until `must` offers to wave you through (2), and `give` (`lost.give` in an Arcade) what is said then. `node tools/minis_u3.js` lets four players of different skill try the ones from chapter 10 on, and says whether they are as hard as they should be.

## Sound
`Music('name')` changes the song (same name = no restart), `Music(null)` silence. `Sfx('name',{v,r,in})`: volume, pitch and speed, seconds from now. Names in `audio/`. Unknown names are ignored.

**One tune in front.** The engine sees to it, so just say what happens and let it decide what is heard:
- *Jingles* (whole little tunes: `heal`, `levelup`, `fanfare`, `caught`, `hum`, `chapter`, `crest`, `evolve`, `bloom`) come one at a time and have a rank: healed 1, level-up, item and new move 2, caught and the Hum 3, chapter, crest, evolution and bloom 4. Until the last note of one has begun only an equal or greater one takes over, a lesser one is left out (it waits if that is less than .7 seconds away). The song is silent meanwhile and comes back softly in the bar it stopped in. Has somebody turned the sounds down so far that a jingle couldn't take its place, the song plays on and only makes room.
- *Songs*: the old one goes, a breath, the new one. Someone who runs through a room doesn't hear its song at all, and running in and out of doors the songs come up slowly. A song asked for during a jingle starts after it. `cut:true` (battles) starts at once and ends the jingle (only one of rank 4 that began less than a second ago is heard to its end first: `bloom` and the last fight's song may be asked for together), `cut:true,waits:true` (victory) starts at once but lets a jingle finish. `Music(name,{restart:true})` starts at once, from the top.
- *Effects*: three at most (and two of the tiny ones: ticks, blips, steps), the newest in front. The same one again and again gets softer. The song's melody makes room for loud ones, and an effect that is a little tune moves by a semitone if it then fits the key of the song.

What a caller can say, and when it has to:
| | |
|---|---|
| `Sfx('chime',{r,tune:1})` | You play a melody with an effect: no note is left out, softened or moved. (`tools/lint.js` asks for it when `r` is worked out in semitones.) |
| `Sfx('tick',{must:1})` | The sound tells the player something: never left out, never cut off. `spot alarm siren snore count go horn deny phone whistle` always are. |
| `Sfx(name,{duck:0})` | The song plays on under this note or jingle. |
| `defJingle(id,def,{tune:true,duck:1.3})` | One note of an instrument that a scene or a puzzle plays. Notes may overlap; the song is silent for `duck` seconds. |
| `MiniFrame.tune(id,def)` | A bar or a beat of a minigame's own band (`{band:true}`): in time, never cut, softer while a jingle plays. |
| `defJingle(id,def,{duck,rank})` | A new jingle. Without `rank` it is 2. |

For something small use something small: `heal` and `hum` are whole tunes for when everybody is healed and for the Hum itself; `mend` (one bug, a heart) and `hum5` (its five notes in passing) take a third of a second. Right before a fight, whose song ends every tune, heal with `s.heal({small:1})`. A battle with `songAfter:'name'` (or null) goes on with that song instead of the map's when it is won. One event, one tune: `s.heal()`, `s.hum()`, `s.give()`, `s.bloom()` bring their own.
`node tools/sound.js` plays the worst moments of real play through the engine with a pretend clock (ten seconds, no browser) and fails when two tunes are in front, effects pile up, a song starts and dies, or a scene's note gets lost.

iPhones: the game plays even when the phone is on silent (`navigator.audioSession` type `playback`), unless `Opts.onSilent` is off or both volumes are at zero. When the game is left it is silent at once and gives the phone's sound back, so that music from another app can go on (`wake()` has to ask twice for that). If the sound clock stands still (after a call), the next tap builds a new sound system.

## Testing
```
node tools/snap.js out.png '{"map":"mosswick","x":5,"y":6,"party":[["stag",9]],"flags":{"metPip":true},"quest":"tq1"}' 'await Test.run(40); return Test.where()'
```
Runs the JS inside the page and saves a 960×864 screenshot (use `-` for no picture). Look at the picture every time. Useful: `Test.press('a')`, `Test.run(n)`, `Test.tap(x,y)`, `Test.settle()`, `Test.fast=true` (skips typing and waits), `Test.winAll=true`, `Test.story({until:'questId'})` which plays the main road like a person following the arrow and reports exactly where it gets stuck.
`node tools/sheet.js out.png bugs stag,bee,…` · `chars pip,margo` · `objs house,tree` · `items` draws contact sheets of art.


## Additions (read these too)
- **Gates**: `gates:{north:[x,y]}` in `defMap`. Exits, doors and `s.warp` accept a gate name as the destination: `{x,y,w,h,to:'mossywoods',at:'south'}`, `s.warp('mosswick','green','down')`.
- **`extendMap('mosswick',{npcs,objects,exits,triggers,gates,enter:{if,once,run}})`** lets a later chapter add people, props, exits and arrival scenes to an earlier map without touching its file. `enter` hooks run in order after the map's own `onEnter`; `once:'flagName'` runs it one time only.
- **`s.chapter(n,'TITLE','ACT TWO - …')`** chapter card, with its own colour and bug (`CHAPTERS` in story/script.js). `s.title([],{hold,draw:t=>…})` drops any picture of your own over the screen like a curtain. **`s.crest(id)`** stops the music for its ceremony, brings it back afterwards, and heals everybody. **`s.companion('jesse')`** somebody walks behind you (null to stop). **`s.swarm(['bee','stag',…])`** up to 14 bugs trail behind you. **`s.playAs('player_kid')`** play as another sprite (null to stop). These survive map changes and saving.
- Small options worth knowing: an object with `hop:[x,y]` throws you to that tile (mapview then counts it as reachable). `lantern:0` on a map switches off the glow round the player, a number sets its radius. A theme can borrow another theme's tree with `THEMES.mine.tree='meadow'`. `Chars.looks={hat,jacket,pants,tool}` holds the drawn wardrobe. A trainer without a name uses the one in CAST. `MoveFx.warm(fx,opts)` prepares a battle effect before it is needed.
- Map fields: `bounce:14` makes every step a slow floaty hop (Moon). `nofollow` / `nocompanion` hide followers. `norun` keeps everybody at a walk, `walk:14` says how many frames a step takes there (12). `quietZone:(x,y)=>0..1` greys out part of a map and swaps the music. `nohatch` stops eggs hatching there. `update(){}` runs every frame while the map is active (keep it cheap; use it to notice something and then `Script.run`).
- **Pickups on the ground**: `['pickup',x,y,{item:{id:'berry',n:2,flag:'it_x'},if:'!it_x'}]` (or `item:{money:200,flag}` / `item:{gear:['hat','x'],flag}`).
- **`tools/mapkit.js`**: sketch rows with shapes (roads, blobs, borders, scatter), print paste-ready rows. Keep your sketch script in your scratch folder, not in the repo.
- **`node tools/mapview.js out.png mapId 1`** draws a whole map and lists mistakes: blocked gates, people inside walls, unreachable exits, items and people. Look at the picture *every time you change a map*. Env `Q=questId` or a 5th argument of JS lets you see it in another story state.
- **`node tools/story.js --from c5 --until c6 --seconds 80`** (add `--play` to really fight, `--reload` to close and reopen the game at every step, `--starter ambush|strider|firefly` to pick a starter, `--who girl` to be her; `--who` without `--from` begins at the title and answers the questions of a new game) the story bot plays the main quest by following the guide arrow, using the presets in `tools/presets.js` for the state at the start of that chapter. If the bot can finish with the arrow alone, a ten-year-old can. `--play` makes it fight the battles for real. The bot tries a different answer each time the same question comes round. `--reload` saves, closes and reopens the game at every step forward: run it once per chapter, it finds anything a save forgets (state kept in a variable instead of a flag).
- **`node tools/minis_u2.js --only darner,form,tiptoe,jars,moments`** plays the minigames of chapters 6 to 9 with clumsy, ordinary and good players and one who only hammers a button, and compares how often they win with the goals. `--try 'file|old|new'` tries another number without touching the game.
- **`node tools/lint.js`** finds the clashes that happen when many chapters share one page (same function, map, quest, person or flag twice) and names that don't exist (sounds, songs, maps, gates, items, bugs). It also finds text smaller than 18, a `{he|she}` that is broken, the wrong way round or would be shown as it is, any other `{word}` than `{name}` that the file doesn't fill in itself with `.replace`, and walks at every closed way out at the edge of a map: you have to end up in front of it. It must print 0 notes.
- **`node tools/pit.js`** is for one map, the Old Antlion's pit in chapter 7: is there a way from every tile, how hard is it, and does it really play like that? Run it after any change to that map, its sand or its drums, or to walking and tapping in `world.js` (`--quick`: the search alone, 5 s). It must say all good.
- **`node tools/minis_u1.js [--only plate,runner] [--touch] [--check]`** plays the minigames of chapters 1 to 5 with five made-up players (clumsy, ordinary, good, one who only hammers A, one who hits everything) and says how often each wins at the first go, by the third and by the fifth. For a game that has to be won on the road that means: an ordinary player wins the first go about two times in three and nearly always by the third, a clumsy one mostly by the fifth, a hammer never. `--check` fails when a game has drifted out of that. Run it after touching a speed, a heart or a window in one of them.
- `node tools/snap.js out.png '<start json>' '<js>'` for anything else; `TOUCH=1` shows the on-screen controls.

## Small print worth knowing
- `text` on an object may be a string, an array or a function. `item` must be an object with its own `flag`; the same flag on two maps means picking one up removes the other.
- An NPC whose `x`/`y` is a function is placed when it appears (map load or its `if` turning true). To move somebody who is already there, walk or `s.place` them.
- `*red*`, `~wavy~` and `^shaky^` marks work in talk only; quest texts, toasts and choices show the plain words.
- Film bars (`s.bars`) disappear by themselves when the outermost script ends, and never cover a battle, menu or minigame.
- `noCatch:true` stops a wild bug from being netted.
- Pictures of objects (`objArt`) are painted once and shared. One that hasn't been drawn for eight places is let go (`Shelf` in `world/world.js`) and painted again when it is needed: phones run out of picture memory. Ask `objArt` for it every time you draw; don't count on it being the same picture forever.
- A phone may empty every picture the game has painted, without a word. On the website `Canary` (`core/main.js`) looks every ten seconds, waits until nothing can be lost, saves and starts again, at most once in ten minutes. It does nothing under `?test` and in the app, which has its own guard (docs/APP.md). If you add something that isn't saved while the player stands in the world, tell `Canary.quiet()`.
- `shake()` also makes a phone buzz. *Screen shake* off stops the picture, not the buzz: that has its own switch, *Vibration*.
