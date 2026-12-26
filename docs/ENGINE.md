# Engine guide

A static site: no build step, no dependencies, classic scripts in the order listed in `js/manifest.js`.
Everything is a global. Open `index.html` and it runs. `?test` boots into a scriptable harness.

- **Screen:** 480×432 units (`GW`,`GH`), drawn on the global context `X`. The real canvas is 1–4× that, already scaled, so always draw in units and keep positions on whole units.
- **World:** 1 world pixel = 2 units. Tiles are 16 world px (`TS`). The view is 240×216 world px (`VW`,`VH`), about 15×13 tiles.
- **Time:** `update()` runs exactly 60×/s. Count frames, never use `Date`/`setTimeout` in game logic.
- **State:** `G` (see `core/state.js`) is plain JSON and is what gets saved. `Opts` are device options. `Save.write()` refuses when the slot holds a newer save (another tab went on); only the player may force it, from the menu. `Save.code(slot)`/`Save.decode(text)` turn a whole save into text and back, and `Save.letter(slot)` is that code with a few words in front that say how to use it: what goes into a note (scene `savecode`, from the SAVED! screen and title → Load). Every browser on an iPhone may clear a site's saves after a week without a visit.
- **New version:** raise `VERSION` in `js/manifest.js`, or browsers keep playing the old files.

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
Button hit areas must be at least 40 units tall (32 for dense lists). `UI.hit(id,x,y,w,h)` is an invisible button for custom art.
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
  drawUnder(X,cx,cy,t){}, drawOver(X,cx,cy,t){} // world space
});
```
Terrain characters: `.` ground `,` tall grass (wild bugs) `*` flowers `=` path `s` sand `m` mud `g` moss `i` mycelium `~` water (solid) `:` shallow (you can walk in it: the player gets waders, swimming bugs live here) `%` goo `b` planks (walk over water) `-` paving `r` road `_` floor `"` second floor `c` rug `e` metal `^` cliff/raised rock (solid, gets a front face at its bottom edge) `#` interior wall (solid; the bottom ~26px show as a wall face, so make back walls 2 rows thick) `v` ledge (jump down only) ` ` void. Objects: `T` tree `t` bush `o` rock `f` fence `h` hedge.
Conditions (`if`, `need`, `usable`): a function, `'flag'` or `'!flag'`.
Natural ground gets rounded edges automatically. Make paths at least 2 wide and avoid staircase diagonals.
Anything with `text` or `talk` can be used with A. `item:{id,n,flag}` on an object makes it a pickup (add `if:'!flag'`).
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
Progress: `flag(k,v)` · `has(k)` · `quest(id)` · `give(item,n,{text,quiet})` · `show(art,text)` · `take` · `money(n)` · `gear(slot,id,wear)` · `bug(id,lv,{nick,gold})` · `heal()` · `crest(id)` · `rest(map,x,y,dir)` · `shop([ids])` · `mini(name,{must:true,...})`→result · `battle({...})` · `wild(id,lv,{must})`.
Whatever you get pops up big in the middle of the screen (`story/reveal.js`): `give` for bag items, `gear` for clothes, `show('gift_fuse','You got the *FUSE*!')` for things the story hands over that never go in the bag (art in `art/gifts_art.js`). The first of its kind gets a NEW! ribbon and says what it does. Use these three, not `read('You got ...')`.
Text markup: `*key words*` red, `~dreamy~` wavy, `^shaking^`, `{name}`. Box holds 3 lines of about 34 characters beside a portrait; longer text pages automatically. Prefer several short pages.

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

## Fishing (`world/fishing.js`, content in `chapters/fishing*.js`, the log in `menus/fishlog.js`)
A stick, a string and a cookie crumb. **No hook**: a bug grabs the crumb and won't let go. Everything needs the key item `crumbrod` (`Fish.has()`). Miss Plunk hands it over in Mossy Woods (`c1_fish`); a save that is already past her gets it by parcel.
Standing at water and looking at it, the A button says *Cast*. It reaches over shallow water to the deep part behind it; with only shallow water in reach, A says it's too shallow (once a map, and only if there was nothing else for A to do). A tap on water walks to the nearest bank and casts. Then: shadow, nibbles, one big splash, and A (or a tap) in time. Big ones have to be pulled: hold A or keep pressing it (a finger on the picture does the same). B or a direction reels in, and a tap on the ground before anything comes reels in and walks there. For a third of a second after a cast, A does nothing, so nobody casts again by accident. In the Quiet (`World.quietTo` over .5) nothing bites, and it says so. If the map changes in the middle of a cast, `Fish.leave()` ends it and the script gets null.
```js
defWater('murkypond',{lv:[9,12],bg:'pond',                 // bg: battle backdrop, 'pond' if you leave it out
  bugs:[['strider',8],['diver',3,'c2_done'],['waterscorpion',2,()=>flag('x'),[11,14]]],   // [species, weight, condition, own levels]. A weight under 3 is rare, and comes more often after a few catches in a row
  things:[['boot',4],['crown',1,'!hasCrown']],             // [thing, weight, condition]
  items:[['berry',5,2]],                                   // [item, weight, how many]
  if:()=>true,                                             // no casting at all while this is false. It runs every frame on that map, in every chapter: only use things that always exist
  big:4,                                                   // you are tiny here: every bug is a giant and takes 4 pulls
  special:()=>flag('bigOne')?Fish.bug('horseshoe',30,{big:true,need:12}):null,   // comes before everything else
  still:'Nothing lives in here.'});                        // with no bugs: the reason to give, after a wait
defThing('boot',{name:'A LEFT BOOT',text:'It is full of water. It was full of water when you bought it, too.',   // "You pulled out *A LEFT BOOT*." It is also the title in the log
  art(p){...24×24...},                                     // becomes the icon 'thing_boot'
  again:'Another one. Also a left one.',                   // from the second time on. text and again: a string, pages, or n=>...
  money:50,item:['berry',2],                               // money every time, the item only the first time
  heavy:true,once:true,then:async(s,n)=>{}});              // heavy: has to be pulled. once: never comes up again
GRABS.waterscorpion='has the crumb in both arms, and it won\'t let go';     // "A *WATER SCORPION*, 19 mm! It ..."
```
- **How often:** about 1 cast in 8 brings up a thing, 1 in 14 an item, the rest are bugs. The very first cast is always a bug. Somebody you have never caught bites a bit more often than somebody you know.
- **Things** are counted in the log (`G.fish.things`) and never go in the bag. The log shows every one of them as a splash until you have it, so `defThing` only what can really be found.
- **Holes in sand:** `['fi_hole',x,y,{water:'antlionpit'}]` on the map (`fi_hole2` is the same hole for somebody as small as an ant), and a water of that name with `dry:true`, which the open water of a map never uses. `fi_threads` is the same thing at the edge of a cloud. For another prop like that, let its `talk` call `castInto(s,o,{dry:true,water:WATERS.name})` (`chapters/fishing.js`) while `canCast()` says so; `dust:'#ffffff'` colors what flies up. If the water isn't called after its map, give it `map:'joadsrest'`, so that the log can say where it is. The log adds "in the sand" to a dry one, or whatever `at:'by the big rock'` says.
- **In a story:** `const r=await s.fish({d:'right',what:Fish.bug('glassworm',5),must:true,teach:true,line:'It is out!',again:async s=>{},fight:{must:true,sure:true}})`. The player has to stand at the water. `must` casts again until it works, `again` runs after a miss, `teach` shows the line of help, `quick` shortens the wait. `line` is what is said about the catch, one page or a list of them, and `intro:async s=>{}` runs right before it. Returns `{k:'bug'|'thing'|'item',id,r}` or null; for a bug `r` is `caught`, `win`, `ran` or `back` (put back).
- **`Fish.bug(id,lv,{big,need,gold,u})`**: `u` is the size from 0 to 1, `big` a giant shadow, `need` how many pulls. `Fish.range(id)` reads smallest and biggest from `size` on the Bugdex page, `Fish.mm(v)` writes a size. `Fish.kinds()` counts the species you have had on the line.
- **Save:** `G.fish={casts,got:{species:{n,best}},things:{id:n},maps:{id:n},row}`, best in millimeters, row = catches in a row. Read it through `Fish.log()`, which also mends an old save.
- **On screen:** the line of help (`Fish.help()`) sits at the bottom, or at the top while the float is down there. `Fish.say(text)` puts a few words over the player's head, above the weather and never past the edge (`Fish.words()`). `Fish.label()` is the word under the A button on a phone during a bite and a pull. High, High, High can hang upside down: `chapters/ch04.js` replaces `Fish.over()` and `Fish.turn(x,y,draw)`, and whatever belongs to the player is drawn through them.
- **What makes it better:** the hat perk `bite` (they come twice as fast and wait longer), the key item `goldcrumb` (golden ones twice as often), and sugar water, as everywhere. Every cast uses up 10 of its steps. `Fish.goldOdds()` puts all of it together and never goes over one in six.
- **The log** (`Scenes.push('fishlog',{tab})`, from MENU, Notebook and from the rod in the bag) builds its two lists from WATERS and THINGS, so a new water or thing needs no work there. It only names places the player has been to. `FishLog.where(id)`, `FishLog.mapOf(water)`, `FishLog.spot(water)` and `FishLog.name(mapId)` are there for people who want to give a hint.
- **Bugdex:** the twelve you can't get without the rod (ten bite, two grow from those) are `WATER_BUGS` in `data/bugs.js`, No. 101 to 112. They are not in `DEX` until the rod is in the bag. `DEX_EXTRA.push({ids,when:()=>bool})` adds pages like that, `dexSync()` puts them in or takes them out (it runs on every new map, after every catch on a line, and when the menu or the Bugdex opens). So the length of the Bugdex is `DEX.length`: 100, twelve more with the rod, and eight more after the end (`gameDone` and `po_on`). Never write the number down.
- **Testing:** with `Test.fast` every cast succeeds at once. `node tools/snap.js out.png '{"map":"murkypond","x":10,"y":3,"dir":"right","party":[["stag",9]],"items":{"crumbrod":1}}' 'Fish.cast();await Test.run(70)'` shows one, and `G.fish.got.strider={n:3,best:14};Scenes.push("fishlog");await Test.run(20)` shows the log. After any change here run `node tools/fishing.js [--only murkypond,high_edge] [--coins] [--shots dir]`: it checks every list, casts at every water in every way (in time, too late, too early, B, taps only, leaving in the middle), and must say 0 wrong. `--coins` prints what bites where and what a cast is worth. A map with water you can reach needs a water of its own, or a reason in `NO_TABLE` at the top of the tool. After changing one of the bugs, run `node tools/logic.js` too.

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
Must: show a one-screen how-to with the right button names before starting, work with d-pad+A and with taps, allow B to pause → Resume / Quit (`{win:false}`), be winnable by a ten-year-old on the first or second go, and **auto-win when `Test.fast`** (pop `{win:true,score:1}` within a few frames).

## Sound
`Music('name')` crossfades (same name = no restart), `Music(null)` silence. `Sfx('name',{v,r})`. Names in `audio/`. Unknown names are ignored.
iPhones: the game plays even when the phone is on silent (`navigator.audioSession` type `playback`), unless `Opts.onSilent` is off or both volumes are at zero. If the sound clock stands still (after a call), the next tap builds a new sound system.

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
- Map fields: `bounce:14` makes every step a slow floaty hop (Moon). `nofollow` / `nocompanion` hide followers. `quietZone:(x,y)=>0..1` greys out part of a map and swaps the music. `nohatch` stops eggs hatching there. `update(){}` runs every frame while the map is active (keep it cheap; use it to notice something and then `Script.run`).
- **Pickups on the ground**: `['pickup',x,y,{item:{id:'berry',n:2,flag:'it_x'},if:'!it_x'}]` (or `item:{money:200,flag}` / `item:{gear:['hat','x'],flag}`).
- **`tools/mapkit.js`**: sketch rows with shapes (roads, blobs, borders, scatter), print paste-ready rows. Keep your sketch script in your scratch folder, not in the repo.
- **`node tools/mapview.js out.png mapId 1`** draws a whole map and lists mistakes: blocked gates, people inside walls, unreachable exits, items and people. Look at the picture *every time you change a map*. Env `Q=questId` or a 5th argument of JS lets you see it in another story state.
- **`node tools/story.js --from c5 --until c6 --seconds 80`** (add `--play` to really fight, `--reload` to close and reopen the game at every step, `--starter ambush|strider|firefly` to pick a starter) the story bot plays the main quest by following the guide arrow, using the presets in `tools/presets.js` for the state at the start of that chapter. If the bot can finish with the arrow alone, a ten-year-old can. `--play` makes it fight the battles for real. The bot tries a different answer each time the same question comes round. `--reload` saves, closes and reopens the game at every step forward: run it once per chapter, it finds anything a save forgets (state kept in a variable instead of a flag).
- **`node tools/lint.js`** finds the clashes that happen when many chapters share one page (same function, map, quest, person or flag twice) and names that don't exist (sounds, songs, maps, gates, items, bugs). It must print 0 notes.
- `node tools/snap.js out.png '<start json>' '<js>'` for anything else; `TOUCH=1` shows the on-screen controls.

## Small print worth knowing
- `text` on an object may be a string, an array or a function. `item` must be an object with its own `flag`; the same flag on two maps means picking one up removes the other.
- An NPC whose `x`/`y` is a function is placed when it appears (map load or its `if` turning true). To move somebody who is already there, walk or `s.place` them.
- `*red*`, `~wavy~` and `^shaky^` marks work in talk only; quest texts, toasts and choices show the plain words.
- Film bars (`s.bars`) disappear by themselves when the outermost script ends, and never cover a battle, menu or minigame.
- `noCatch:true` stops a wild bug from being netted.
