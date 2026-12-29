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
A press meant for the screen before never counts on the next one: `Scenes` calls `UI.fresh()` whenever a screen opens or closes. If you put up another set of buttons in the middle of a scene, call it yourself, with `UI.fresh(26)` where a press spends something, also after something was used up. (The second number is how long a second tap in the same place has to wait: 30, or less where it costs nothing, as from FIGHT to the moves. The third: after so many frames A counts even for a hand that never rests.) A question that is asked once and for good gets no marked answer: `s.choose(who,text,[..],{sel:-1})`.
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

## What wears off (`LASTS` in `world/world.js`)
Citronella (`G.repel`) and sugar water (`G.lure`) last for a number of steps. As long as one does, a badge with its picture and the steps left sits at the top right; for the last twenty it's red and blinks. After the last step the player stops, and a box says so, with *Use another* if there is one in the bag. Take steps away only with `World.spend('lure',n)`: it remembers to say so, and waits with it until the player is free (behind a door, or when the line is in). A wish on a falling star is a `lure`, too, with the flag `lure_star`, so that nobody is told about sugar water they never had. Another thing that lasts: a counter in `freshState()` and a line in `LASTS`. `node tools/effects.js` checks all of it.

## Fishing (the bank: `world/fishing.js`, the shadows: `world/fishschool.js`, under water: `world/dive*.js` and `art/dive*.js`, content: `chapters/fishing*.js`, the log: `menus/fishlog.js`)
A stick, a string and a cookie crumb. **No hook**: bugs grab the crumb, or the one before them, and won't let go. You throw it in, the picture goes under water, it sinks, you wind it up again, and whoever takes hold on the way comes up with it. Then a card with everybody on it: keep one, or put them all back. **No battle after it.** Everything needs the key item `crumbrod` (`Fish.has()`). Miss Plunk hands it over in Mossy Woods (`c1_fish`); a save that is already past her gets it by parcel.

**On the bank.** Standing at water and looking at it, A says *Cast*. The crumb lands in front of whoever swims closest, a golden one before anybody else, or on the last tile in reach. Keep A down and there is a ring (`aim`): the arrows move it from shadow to shadow, letting go throws. A tap on a shadow throws in front of it and walks to the nearest bank first if it has to (never more than 20 steps, else *Too far from here.*). A tap on the water you are looking at throws right there; on any other water it only walks to the bank. **Who you choose comes first** (`Fish.now.want`, `first` in the dive). The line reaches over shallow water; with only shallow water in reach A says so, once a map. In the Quiet (`World.quietTo` over .5) and in water without bugs (`still`) the crumb just lies there, and then somebody says why.

`Fish.now` is the cast going on, `Fish.now.st` how far it is: `cast` (in your hand until `t0` is there, then in the air) · `aim` · `wait` and `reel` (still water) · `dive` (the scene of that name is on top, `Fish.now.dive` is its state) · `done`. B or the button in the corner (`Fish.STOP`) ends it at any moment: before anybody is on the string it's just out, after that everybody who is on it still counts. If the map changes, `Fish.leave()` ends the cast and the script gets null.

**Under water** (what `world/fishing.js` needs to know; the rest is at the top of `world/dive.js`):
```js
const d=Dive.make({water:WATERS.murkypond,first:w,giant:w,boil:true});   // first: comes first. giant: the big one is down there today. boil: a frenzy
//  must: w (it comes, whatever you do) · alone (nobody else) · easy (no trouble, all the time in the world) · boss (the horseshoe crab)
//  who: ()=>w (who lives here, in a contest) · each: ()=>{} (once a frame) · hud: ()=>{} (on top of it) · cut: ()=>bool (true: the string goes up now, with everybody on it)
//  over (it hangs upside down) · tell, teller (words while the pale thumb shows: [for turning, for stopping]) · lesson:['boatman',4] (somebody to begin with, then `first`) · card:false (no card, no applause, no record)
const r=await Scenes.push('dive',{d,at:[x,y]});   // {list:[{w,mm,stars,clean}],pick: which one you keep or -1,yank:'gold'|'good'|null,lost,t}, or null if nobody was on it
```
What Dive does with it: turning winds (`Input.crank`), still hands let the crumb hang. Small ones take what comes by. **Large and shy ones have a light edge around them. A slow crumb makes them look (?), and only one that hangs still, close to them, makes them come (!).** Winding slowly gets nobody large: that is the whole game, so don't soften it (`Dive.K.look`, `hang`, `nudge`). Three clean grabs in a dive, and somebody extra comes to see (`visit`), rather one you haven't met. The longer the string, the heavier. At the top there is a ring, and it closes at another pace and stops at another moment every time (`d.ring.u` runs to `d.ring.at`): a press in the gold, or near it, or none at all, and then it comes in by itself. With `Opts.timing` off nothing chases anybody, the crumb doesn't get smaller, and the ring waits.

```js
defWater('murkypond',{lv:[7,10],bg:'pond',                 // bg: what it looks like (LOOKS in art/dive_places.js), and the battle backdrop of the Big One. look: another one than bg
  bugs:[['strider',8],['diver',3,'c2_done'],['waterscorpion',2,()=>flag('x'),[11,14]]],   // [species, weight, condition, own levels]. A weight under 3 is rare
  things:[['boot',4],['crown',1,'!hasCrown']],             // [thing, weight, condition]
  items:[['berry',5,2]],                                   // [item, weight, how many]
  if:()=>true,                                             // no casting at all while this is false. It runs every frame on that map, in every chapter
  big:4,                                                   // you are tiny here: everybody is a giant
  special:()=>flag('x')?Object.assign(Fish.bug('horseshoe',30),{meet:async(s,at,what,w)=>{}}):null,   // comes before anybody else. With meet it's a story of its own (the Big One, chapters/fishing_folk.js)
  still:'Nothing lives in here.'});                        // with no bugs: the reason to give
defThing('boot',{name:'A LEFT BOOT',text:'It is full of water. It was full of water when you bought it, too.',   // shown big the first time. After that it's only on the card. text: a string, pages, or n=>...
  art(p){...24×24...},                                     // becomes the icon 'thing_boot'
  tales:5,                                                 // it has something new to say the first five times
  again:'Another one. Also a left one.',                   // what the log says about it from the second one on
  money:50,item:['berry',2],then:async(s,n)=>{},           // with a box, that is: the first time (tales: every time). The item only once
  keeps:say=>say('…'),                                     // what every further one is good for, in one line at the top
  once:true});                                             // never comes up again
GRABS.waterscorpion='has the crumb in both arms, and it won\'t let go';     // two rows on the card, for somebody new or golden: "It ..."
SWIMS.waterscorpion={way:'sleep',v:.42};                    // how its shadow moves (world/fishschool.js). leap: jumps out of the water
```
- **A new water:** `defWater` with the id of the map. It needs a bug of weight 3 or more without a condition. **A new species in the water:** a line in `bugs`, words in `GRABS`, a way in `SWIMS`, how it lives down there in `world/divelife.js`, a `size` in mm or cm on its Bugdex page.
- **Levels:** nobody weakens these bugs and nobody spends a net on them, so a water stays two or three levels under the grass around it. `tools/fishing.js` says if it doesn't.
- **What lies on the bottom** (`Fish.bed`): three dives in ten have a thing you don't know yet, one in six something you know, one in thirteen an item. Whoever holds still there gets it. An ordinary dive is worth 6 to 14 coins, five or six of them in the jar, and one with everything from the bottom at most 25 or so (`tools/fishing.js --only coins --coins`).
- **Down there** a place is a look (`LOOKS` in `art/dive_places.js`: what it looks like, how deep it is, `guard` and `top`; `mid`: the one large thing you know it by, halfway down, a sign, a kite, a propeller), the way everybody lives (`LIVES` in `world/divelife.js`) and who doesn't want you there (`GUARDS`, same file: from the third dive on, six dives in ten have one, or a duck instead, never both). Guards aim at where the end of your string is going to be, half a second ahead, from the moment you see the `!`, and they don't change their mind (`GUARDS.aim`): whoever stops, or starts, gets past. Every dive has its own guests, three or four kinds in a small water and six in a large one (`Dive.cast`), and somebody you haven't met is twice as likely to be one of them. Four or five swim in view; more than six in about one frame out of ten, not counting a swarm (one dive in ten) and a frenzy.
- **What came up** (`Fish.book`, `Fish.brought`): everybody goes into the log and the Bugdex (seen); items go in the bag, things in the log. The one you keep joins like a present (`Fish.keep`): team or hotel, at its own level, no net, no experience for anybody, and it counts as caught. Everybody else goes back in and leaves a coin in Miss Plunk's jar (`jar`, up to 300 at once, from 15 on). Who is new, and what it did (`GRABS`), is on the card, and afterwards one line at the top says where it went. A box only for an item or a thing you never had, and once, the first time the team is full (`fi_full`). A giant stays one: `b.giant` is its size in mm, and it is drawn larger in the team, on its page, at the hotel and in battles.
- **Stars** (three for each kind, the log keeps the best): one for coming up, one for a clean grab (the crumb was level with it, less than 30 pixels off, and hung still: `Dive.K.level` and `Dive.K.still`; one to three little stars fly, for one, two or three and more of them in a row), one for a yank in the gold. Old stars stay. They are for the log only.
- **In a row** (`row`): yanks in the gold, one after the other. *Good* keeps the row, a string that has to come in by itself halves it. It makes rare, large and golden ones likelier (`Fish.goldOdds()`, never over one in six), and after 5, 10, 20... the next one is somebody you haven't met (`Fish.wish`). From three on it's shown while you throw.
- **The giant** (`Fish.giant`): one dive in eight, never in the first three, never more than twelve without. It comes for a crumb that hangs still, and on the way up it pulls twice: hold still until it's done. Whoever winds against it loses one from the end of the string every half second, and after not quite two seconds of that the giant too (`PULL` in `js/world/divebig.js`).
- **The frenzy:** a dive fills the meter (`fz`) by one for every two bugs, three at most. At 10 (30 from the second time on, `Fish.need()`) the water boils, A says *Frenzy!*, and the next dive has three times as many in it, up to 28 on one string (`Dive.K.lots`), and hardly anybody is shy. Its record is a number of bugs (`fzb`), not a length. A cast for a golden one goes first. Not in holes. `nofrenzy:true` on a map turns it off.
- **The reel** (`Input.crank` in `core/input.js`): what turns it is the pad (the angle of the thumb), the arrows (one after the other, a third of a turn each), taps on the arms of the pad, a stick, or a finger that circles anywhere on the picture. Small, large and crooked circles all count, in both directions. `Input.crank.grab()` in every frame in which turning belongs to the line, then `read()` gives `{v,q,s,held,press,still}`: turns a second, turns in this frame, which way round, whether anything is down, whether it's a button, how long it has kept still. After the last `grab()` the thumb has to come up, or keep still for 12 frames, before it's a pad again: nobody walks and no card flips because it was still turning. On a phone the pad itself turns into the reel (`Touch.reel`, `Pull.pad`, `#pad.reel` in `style.css`).
- **Without a word:** a pale thumb circles until yours does, on the pad too (`#pad.ghost`), and in the first three dives it lifts off next to somebody large, and the string holds itself for a moment, so you see what stopping does. It does that once more when the first giant pulls. `Opts.help` off: only in Miss Plunk's lesson. Never write what to press.
- **The shadows** (`School`): `School.list` is everybody in the picture, `{w,x,y,st:'swim'|'lie',a}` in world pixels. `w` is who it is, `lie` is a glint on the bottom (a thing or an item). A tap on a shadow means the shadow, also when it swims under pond weeds. Up to five (`School.most`), out of `Fish.any()`, so WATERS is the only list there is. `School.at(x,y,r)` finds the closest, `School.make(w,x,y,o)` makes one, `School.on()` is the water they are in, or null where nobody is to be seen: no rod, still water, the Quiet, holes, `Test.fast`.
- **Holes in sand:** `['fi_hole',x,y,{water:'antlionpit'}]` on the map (`fi_hole2` for somebody as small as an ant), and a water of that name with `dry:true`. `fi_threads` is the same thing at the edge of a cloud. For another prop like that, let its `talk` call `castInto(s,o,{dry:true,water:WATERS.name})` while `canCast()` says so; `dust:'#ffffff'` colors what flies up. If the water isn't called after its map, give it `map:'joadsrest'`. The log adds "in the sand" to a dry one, or whatever `at:'by the big rock'` says.
- **In a story:** `const r=await s.fish({d:'right',what:Fish.bug('glassworm',5),must:true,again:async s=>{},dive:{tell:'…',teller:'plunk'}})`. One bug, nobody else, no card, and nothing can go wrong. The player has to stand at the water, or give `at:{x,y,d}`. `must` casts again until it works, `again` runs before that. Returns what the dive gave back, already in the log, or null. The bug is nobody's yet: give it with `s.bug(...)`.
- **`Fish.bug(id,lv,{u,gold,big,giant})`**: `u` is the size from 0 to 1 and a little more. `Fish.range(id)` reads smallest and biggest from `size` on the Bugdex page, `Fish.size(id,u)` the size in mm, `Fish.mm(v)` writes it. `Fish.kinds()` counts the species in the log, `Fish.stars()` the stars.
- **The Quiet Derby** (`chapters/fishing_derby.js`, everything about it at the top): ninety seconds at Miss Plunk's pond, about ten dives. **Everybody on every string counts**, laid end to end on a ruler, and the longest line wins. It opens with five kinds in the log, Margo's crest and a crumb for June, Rod or Pike (`derbyReady()`). The dives are ordinary ones with `who`, `each`, `hud`, `cut` and `card:false`: no log, no row, nobody golden. Between two of them the yellow marks sit on whoever comes first (`Derby.sel`): a direction moves them, A throws, a tap on a shadow throws to that one. The shadows show who is large, and there are more large ones among them than down there, so looking pays. When the time is up the string comes in, and everybody on it counts. In the last thirty seconds more of them are long. With `Opts.timing` off it's eight throws and no clock. After three wins Miss Plunk takes part herself: eleven throws, and her line is always about one meter (840 to 1000 mm, `DERBY_WHO.plunk.mm`). Her presents are for a line of 600, 850 and 1000 mm (`DERBY_LINES`; the keys `m80`, `m105`, `m130` are older than that), one at most after each contest. Always call `Derby.close()` in a `finally`.
  - **The others** (`DERBY_WHO`: `tot`, how long their line gets, as a part of `DERBY_PAR`): their strings and the seconds they come out are drawn before the start (`Derby.plan`), so what you see was never made up to fit yours. June and Rod do better once your own lines are good.
  - **The numbers to keep** (`node tools/fishing.js --only derbyodds --n 30`; `DERBY_PAR` is the first thing to change when the dive changes): first place for careful and big shadows 55 to 72 percent, careful and nearest 48 to 66, good and big 75 to 92, clumsy and nearest 14 to 30, and whoever winds without ever stopping, slowly, fast or somewhere between, under 16. The first derby: careful at least 80, clumsy at least 40. Against Miss Plunk, careful and big: 45 to 65 for each try. No clock, big: 60 to 85. The tool prints the goal next to each share and says MISSED, but it doesn't fail. Measured last (60 contests each, so give or take 6 points): careful and big 70, careful and nearest 64, good and big 78, clumsy 20, winding without a stop 13 to 15, winding slowly 4, no clock and big 71, against Miss Plunk 51 (17 for the nearest shadow); the first derby careful 99, clumsy 56. The first derby is easier on purpose: the others get six tenths of their line. A good or a bad day is the same for all of them (`Derby.day`), so three rivals aren't three chances to beat you. What makes looking pay: one of the shadows you can reach is always a long one (`Derby.stock`, and `Derby.fill` fills the pond up again after every dive), and a long one comes up first and counts for about 4 cm. Luck in the dive has its own count (`dryBig`).
  - **`G.fish.derby`**`={n, wins, line: longest line in mm, mean: about how long they are, long: longest bug, got:{p1 p2 p3 p4 (a place, for the first time), m80 m105 m130 (her presents for a long line), duel (you beat her and have the hat), duelwon (the hat is still to come)}}`. Missing = never. `best` and `avg` are from 2.6.0 and 2.7.0, when only five bugs counted: they stay, and a present earned with them is still given. Read it through `derbyLog()`. It's saved after every contest, before the card, and after every present; if the game was closed in between, she gives you what is missing the next time (`derbyOwed()`).
- **Save:** `G.fish={casts,dives,got:{species:{n,best,s}},things:{id:n},maps:{id:n},row,fz,fzn,fzb,jar,small,chain,derby}`: best in millimeters, s = stars, fzn = how many frenzies, fzb = the most bugs in one, small = dives since the last giant, chain = the longest string in mm. Older saves also have `line`, `pulls` and `h1`: nobody reads them, and they do no harm. Read it through `Fish.log()`, which mends anything odd.
- **What makes it better:** the bucket hat (`bite`: they make up their mind sooner), the key item `goldcrumb` (golden ones twice as often), and sugar water, as everywhere. Every cast uses up 10 of its steps.
- **The log** (`Scenes.push('fishlog',{tab})`, from MENU, Notebook and from the rod in the bag) builds its two lists from WATERS and THINGS. It only names places the player has been to. `FishLog.where(id)`, `FishLog.mapOf(water)`, `FishLog.spot(water)` and `FishLog.name(mapId)` are there for people who want to give a hint.
- **Bugdex:** the twelve you can't get without the rod (ten bite, two grow from those) are `WATER_BUGS` in `data/bugs.js`, No. 101 to 112. They are not in `DEX` until the rod is in the bag. `DEX_EXTRA.push({ids,when:()=>bool})` adds pages like that, `dexSync()` puts them in or takes them out. So the length of the Bugdex is `DEX.length`: 100, twelve more with the rod, and eight more after the end. Never write the number down.
- **On screen:** `Fish.say(text)` puts a few words over the player's head. `Fish.label()` is the word under the A button on a phone, `Fish.cue()` is `hit` while a press would be right (the button blinks). Way Up High can hang upside down: `chapters/ch04.js` replaces `Fish.over()` and `Fish.turn(x,y,draw)`.
- **Testing:** with `Test.fast` every cast brings up one bug at once, without the picture. After any change here run `node tools/fishing.js [--only murkypond,stops,card,rest,saves,plunk,bigone,derby,coins] [--at 4] [--shots dir] [--seed 7] [-v]`. It takes about three minutes and must say 0 wrong. Each part runs alone, and `--at` says how many at once. It fishes at every water with keys, a thumb on the pad, taps on its arms, a stick and a finger on the picture, and compares the log, the bag, the team, the jar and the Bugdex before and after each time; leaves at every moment in every way (B, the button, another map, the game closed and opened); answers every card in every way; plays the lesson with people who hurry, press everything or do nothing for a minute; plays whole derbies; and loads saves from before there was fishing, from 2.5.0, 2.7.0 and with half a log. After every cast you have to be able to walk and open the menu. `--coins` prints what comes up where and what a dive is worth. A map with water you can reach needs a water of its own, or a reason in `NO_TABLE` at the top of the tool. The hands are in `tools/fishhands.js`, which also measures the dive itself. Bugs on a string in Murky Pond, large ones in brackets: a good hand 7.4 (2.5), a normal one 5.5 (1.1), a clumsy one 4.3 (.4), winding without a stop 3 (0), winding slowly 4.3 (0), nothing at all 1.1 (0). **Nobody who doesn't look at the picture may have large ones, or as many as somebody who does**: five of the hands are there only to try that (`crawls`, `creeps`, `slowtaps`, `rhythm`, `rhythm2`).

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
Must: show a title, **one** line that says what to do and the right buttons on one screen before starting, work with d-pad+A and with taps, allow B to pause → Resume / Quit (`{win:false}`), be a challenge (on the road somebody ordinary wins the first try about two times in three early on and every second time later, and nearly always by the third, somebody good nearly always, somebody who only hammers a button never), and **auto-win when `Test.fast`** (pop `{win:true,score:1}` within a few frames).
The rest is for finding out: no line that shows where a throw, a beam or a stream will end, no arrow over the right thing, no text at the bottom that explains what one try explains. A control nobody would guess may be said once, in at most four words, until it has been done once. After a long time without getting anywhere, help.
Two frames carry most of them: `Arcade` (`js/mini/runner.js`) and `MiniFrame` (`js/mini/cicada.js`). Both go easier on you after a lost go, unless the game says `strict:true` (as nearly all of them do): then the first faint loses the go, the next one is exactly as hard, and only "Timing hits" off makes it kinder. `patience:n` is how many lost goes it takes until `must` offers to wave you through (2), and `give` (`lost.give` in an Arcade) what is said then. `node tools/minis_u3.js` lets four players of different skill try the ones from chapter 10 on, and says whether they are as hard as they should be.

## Sound
`Music('name')` changes the song (same name = no restart), `Music(null)` silence. `Sfx('name',{v,r,in})`: volume, pitch and speed, seconds from now. Names in `audio/`. Unknown names are ignored.

**One tune in front.** The engine sees to it, so just say what happens and let it decide what is heard:
- *Jingles* (whole little tunes: `heal`, `levelup`, `fanfare`, `caught`, `hum`, `chapter`, `crest`, `evolve`, `bloom`) come one at a time and have a rank: healed 1, level-up, item and new move 2, caught and the Hum 3, chapter, crest, evolution and bloom 4. Until the last note of one has begun only an equal or greater one takes over, a lesser one is left out (it waits if that is less than .7 seconds away). The song is silent meanwhile and comes back softly in the bar it stopped in. Has somebody turned the sounds down so far that a jingle couldn't take its place, the song plays on and only makes room.
- *Songs*: the old one goes, a breath, the new one. Someone who runs through a room doesn't hear its song at all, and running in and out of doors the songs come up slowly. A song asked for during a jingle starts after it. `cut:true` (battles) starts at once and ends the jingle (only one of rank 4 that began less than a second ago is heard to its end first: `bloom` and the last fight's song may be asked for together), `cut:true,waits:true` (victory) starts at once but lets a jingle finish. `Music(name,{restart:true})` starts at once, from the top.
- *Effects*: three at most (and two of the tiny ones: ticks, blips, steps, the notches of the reel), the newest in front. The same one again and again gets softer. The song's melody makes room for loud ones, and an effect that is a little tune moves by a semitone if it then fits the key of the song.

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
- Map fields: `bounce:14` makes every step a slow floaty hop (Moon). `nofollow` / `nocompanion` hide followers. `norun` keeps everybody at a walk, `walk:14` says how many frames a step takes there (12). `quietZone:(x,y)=>0..1` greys out part of a map and swaps the music. `nohatch` stops eggs hatching there. `update(){}` runs every frame while the map is active (keep it cheap; use it to notice something and then `Script.run`). `gait:world=>n` decides about every step of the player before it is made: `n` frames for this one, `0` as always, `-1` not now (the player only turns). The safari uses it for tiptoeing.
- **Pickups on the ground**: `['pickup',x,y,{item:{id:'berry',n:2,flag:'it_x'},if:'!it_x'}]` (or `item:{money:200,flag}` / `item:{gear:['hat','x'],flag}`).
- **`tools/mapkit.js`**: sketch rows with shapes (roads, blobs, borders, scatter), print paste-ready rows. Keep your sketch script in your scratch folder, not in the repo.
- **`node tools/mapview.js out.png mapId 1`** draws a whole map and lists mistakes: blocked gates, people inside walls, unreachable exits, items and people. Look at the picture *every time you change a map*. Env `Q=questId` or a 5th argument of JS lets you see it in another story state.
- **`node tools/story.js --from c5 --until c6 --seconds 80`** (add `--play` to really fight, `--reload` to close and reopen the game at every step, `--starter ambush|strider|firefly` to pick a starter, `--who girl` to be her; `--who` without `--from` begins at the title and answers the questions of a new game) the story bot plays the main quest by following the guide arrow, using the presets in `tools/presets.js` for the state at the start of that chapter. If the bot can finish with the arrow alone, a ten-year-old can. `--play` makes it fight the battles for real. The bot tries a different answer each time the same question comes round. `--reload` saves, closes and reopens the game at every step forward: run it once per chapter, it finds anything a save forgets (state kept in a variable instead of a flag).
- **`node tools/minis_u2.js --only darner,form,tiptoe,jars,moments`** plays the minigames of chapters 6 to 9 with clumsy, ordinary and good players and one who only hammers a button, and compares how often they win with the goals. `--try 'file|old|new'` tries another number without touching the game.
- **`node tools/lint.js`** finds the clashes that happen when many chapters share one page (same function, map, quest, person or flag twice) and names that don't exist (sounds, songs, maps, gates, items, bugs). It also finds text smaller than 18, a `{he|she}` that is broken, the wrong way round or would be shown as it is, any other `{word}` than `{name}` that the file doesn't fill in itself with `.replace`, and walks at every closed way out at the edge of a map: you have to end up in front of it. And it loads every map at the start of every chapter and for every quest: nobody you can talk to or fight stands inside something solid. It must print 0 notes.
- **`THUMBS=1 node tools/app.js`** is a real thumb on the real page, picture by picture (25 s): double taps, swipes and a hurried A must not buy, use up, choose or run by accident. A new screen where a press spends something belongs in `thumbs()`.
- **`node tools/beam.js`** plays the beam game (`ch06_crane`) without a browser in about a minute (`--nights 400` for exact numbers): somebody new on the first night, then clumsy, ordinary, good and careful hands on dealt nights with fixed dice, by pad and by finger, somebody who only hopes, somebody who hammers, and *Timing hits* off. It ends with a list of goals and one check for each thing that was once unfair. `--set CAM=16 --who normal,good` tries another number from `BEAM` first, `--one normal --i 3 --n 1` prints one night (`--n 0`: the first one), `--page --shots <folder>` plays it with real fingers in a browser and takes pictures of a phone.
- **`node tools/safari.js -v`** plays the bug park: three players in hundreds of contests nobody watches, then whole visits with keys and with fingers (docs/CHAPTERS.md, "The safari"). Run it after every change to a number in `safari.js`.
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
