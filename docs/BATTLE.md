# Battle contract

Goal: the rhythm of the old handheld classics, half the waiting. A wild fight takes 10–25 seconds, a boss 1–3 minutes, a badge fight 2–4. Big readable sprites, crunchy hits, a reason to press A at the right moment.

## Screen
480×432. Scene area is the top 480×300, UI the bottom 132. Foe stands with its feet at **(352,176)**, drawn ×2.5 (bosses ×3). Your bug's feet at **(126,292)**, drawn ×3, flipped to face right. `Backdrop.draw(X,name,t)` paints the scene area including the two ground patches under those points.

## Rules
- Speed decides order. Level 50 formula: `dmg = ((2*L/5+2)*power*atk/def)/50+2`, × type (1.5 / .7) × 1.15 same-type × timing × crit(1.5) × .9–1, and a little less the higher the level (`Rules.pace`).
- **Timing hits** (`Opts.timing`): as your attack lands a ring closes; A in the window = GOOD ×1.15, dead centre = PERFECT ×1.3. As a foe's attack lands, A = GUARD ×.75 / PERFECT GUARD ×.5. Missing costs nothing. With the option off everything counts as GOOD. First three fights are slower with a prompt.
- **HUM meter**: hidden until Margo explains it before the first crest fight (`humTold`). Belongs to the fight (`F.hum`, 0–100): every fight starts with it empty, nothing is kept in the save. `hum:75` in the options starts one fight with some in it (Margo's, where you learn it). One hit of yours adds 5, GOOD 8, PERFECT 14, +6 if it's strong against that type, +5 for a crit; being hit adds 24 for a whole health bar, +4 for a guard; the MUSHROOM CAP ×1.4. For a casual player that fills it almost never in a wild fight, about once against three or four bugs, about three times in a badge fight (`node tools/sim.js hum`). Tapped before it is full, it says how to fill it. Full → pressing it shows the giant attack for your bug's type (name, power 130, never misses) with USE IT and BACK. Using it empties the meter and takes the turn.
- No PP. Heavier moves miss more, or recharge, or cost HP.
- Statuses: `poison` (1/10 per turn), `sleep` (1–3 turns), `stun` (30% skip, half speed), `sticky` (speed quartered, can't flee or switch), `dizzy` (30% hits itself). Buffs/debuffs in stages −3…+3.
- **What beats what** (`TYPES` in data/bugs.js holds the reasons too): BEETLE beats AQUATIC, MOLD · FLYING beats BEETLE, COSMIC · AQUATIC beats FLYING, VENOM · MOLD beats AQUATIC, COSMIC · VENOM beats FLYING, MOLD · COSMIC beats BEETLE, VENOM. Each type loses to two and is even with one. The starters form a circle. `node tools/logic.js` checks this and every other rule a player would notice.
- Hiding moves (Wing Case, Tailwind, Air Bubble) can't be used twice in a row; repeated healing halves each time.
- Move buttons show ▲ strong / ▼ weak against the current foe once that species has been seen.
- XP: `foeLevel*baseYield` scaled by `clamp(1+(foeLv-lv)*.2,.25,3)`, full to bugs that fought, 60% to the rest of the party. Trainers ×1.6. A player who fights every required trainer and a few wild bugs should sit on the level targets in STORY.md with no grinding.
- Catching: `chance = base(rarity) * (1.35 - hp%) * net * status(1.5) * perk`, three wobbles, a gold star at the end. Ordinary nets are free and unlimited. Show the odds in words (Tricky / Fair / Good / Certain), with a bar under them, so it shows which net is the better one. A golden bug is never under 25% fresh and 60% nearly out, and every miss adds 8%. Can't catch trainers' bugs.
- **A fifth move** (scene `learnmove`, after the fight or with a scroll): nothing here happens by a press. A, or a finger on the button, stays down for 42 frames to swap that move or to keep the old ones, and one that was down already doesn't count. B held keeps the old ones.
- Switching costs a turn. Right after a foe goes down it is free, but the question only comes when somebody on the bench would clearly do better. Fleeing works unless sticky or `noRun`.
- One attack is one message: what came of it is added underneath. Level, team and caught cards close by themselves; tip cards wait for a press.
- `first:true` (player swung the net first in the field): foe starts with −15% HP and loses its first move.
- `tries` (how many times you've lost this one, kept in the flag `lost_…` until you win): foes get −10% HP each, up to −30%, a boss (`boss:true`) up to −70%, no announcement.
- `vanish:true` (The Quiet, once): when the foe is beaten it simply isn't there any more. No tumble, no XP, no fanfare, no "You beat…"; the colour comes back and the battle closes.
- Golden bugs: sparkle, recoloured, +5% stats, always friendly odds, and a better net shows.
- `kind:'trainer'|'wild'`. `team:[[id,lv,{moves,gold,nick}]]`, six at the most. `hum:0..100` = how full the HUM meter is at the start. Result popped: `{win,lost,caught,ran,bug}`.
- `ally:{name,sprite,bug:[id,lv]}` attacks once each round, can't be hurt. `sprite2/name2` = second trainer drawn beside the first.
- `events:[{when:'start'|'turn'|'hp'|'faint'|'end',below:.5,turn:3,index:0,once:true,do:async ui=>{}}]`. The `ui` handed to events: `say(who,text)`, `wait(n)`, `shake`, `flash`, `quiet(0..1)`, `music(name)`, `sfx`, `bg(name)`, `foe`, `mine`, `heal(side,frac)`, `damage(side,frac)`, `status(side,s)`, `silence(i)` (a party bug forgets how to fight: greyed out, can't be sent), `unsilence()`, `swap(side,id,lv,o)` (replace the bug on that side with a flourish), `hum(n)`, `endWin()`.

## The eight badge fights
The hardest fight of its chapter, and one that makes you change bugs. Margo 4 bugs, Sal, Iris and Old Seventeen 5, the Queen Bee, the Old Antlion, El Rey and Her Manyness 6 (`tools/bosses.js`, checked by `node tools/logic.js`). The best one comes last, there are three types or more, and no type beats them all. On the first try, with the team you'd have on the day, a casual player who changes bugs when it helps wins eight or nine of ten, one who never does about seven, a sharp one nearly always (`node tools/sim.js badges 600`). Somebody who never presses at the right moment needs two or three tries, with the help for `tries`. Whoever comes back later, in the story or at the Championship, brings no fewer bugs and no lower level (only El Rey's goodbye in chapter 12 is short). **The first bug and its level stay as they are**: the lost fights are saved under them, and a player who is stuck would lose the help. Events count from 0: a new bug in a team moves the `index` of every event after it.

## Moves (`data/moves.js`)
`MOVES['Horn Toss']={t:'BEETLE',p:65,acc:95,fx:'horn',fxt:{status:'stun',chance:.2,side:'foe'},desc:'…'}`
`fxt` kinds: `{status,chance}`, `{stage:{def:-1},side}`, `{heal:.5}`, `{drain:.5}`, `{recoil:.25}`, `{first:true}`, `{multi:[2,4]}`, `{charge:true}`, `{shield:true}`. `p:0` = pure effect.
`LEARN[id]=[[1,'Bite'],[6,'Horn Toss'],…]`, 5–8 moves per species, mostly its own type, one off-type, flavoured by what the real animal does. Later-learned moves are better. Evolutions keep and extend.
`BURSTS[type]={name,p,fx}` and `BURSTS.king={name:'LONG LIVE THE KING',…}`.

## Effects (`battle/movefx.js`)
`MoveFx.play(fx,{from:{x,y},to:{x,y},dir:1|-1,type,crit,power})` → `{hit:frames until impact, len:total frames, update(), draw(X), done}`.
fx ids: `bite slash horn slam sting spray web gust spores splash bubble beam orbit quake roar buzz light heal shield poison sleep drain swarm dash dig meteor blackhole stamp paper song hail boost lower` and `burst_BEETLE burst_FLYING burst_AQUATIC burst_MOLD burst_VENOM burst_COSMIC burst_king`.
Also `MoveFx.impact(x,y,{crit,mult})`, `MoveFx.num(x,y,text,color)`, `MoveFx.transition(kind,t,n)` for battle-start wipes (`wild trainer boss quiet`).

## Backdrops (`battle/backdrops.js`)
`Backdrop.draw(X,name,t)`; names: `meadow forest pond hollow sky stage hive sanctum ship desert pit night city neon dome lab tower rooftop grass ant root heart moon depot hearing void quiet`. Maps pick one through `bg` on the map (`defMap({bg:'forest'})`) or on the battle. Layered, gently animated, same pixel style as the world.
