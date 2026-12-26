'use strict';
// ─────────────────────────────────────────────────────────────
// moves.js — every move, every learnset, and the giant attack of each type (HUM meter).
//
// MOVES[name] = {t:type, p:power (0 = pure effect), acc:% to land, fx:animation id, fxt:side effects, desc}
// fxt may combine:
//   status:'poison'|'sleep'|'stun'|'sticky'|'dizzy' + chance (default 1)
//   stage:{atk,def,spd:±n} + side:'self'|'foe' + chance
//   heal:.5 (of max HP)   drain:.5 (of damage)   recoil:.25 (of damage)   shield:true (blocks the next hit)
//   first:true (goes first)   multi:[min,max] hits   crit:.2 (critical chance)
//   charge:true (winds up a turn, then lands)   recharge:true (needs a rest afterwards)
//
// LEARN[id] = [[level,name],…]  a new bug knows the last four it would have learned.
// Rule of thumb for power by level: 40 at 1, 50s by 10, 60s by 16, 70s by 24, 80s by 33, 100+ after 42.
// ─────────────────────────────────────────────────────────────
const MOVES={},LEARN={};
(function(){
  const def=(t,rows)=>{for(const[name,p,acc,fx,fxt,desc]of rows)MOVES[name]={name,t,p,acc,fx,fxt:fxt||{},desc};};
  const up=(stage,o)=>Object.assign({stage,side:'self'},o),down=(stage,chance=1)=>({stage,side:'foe',chance}),maybe=(status,chance)=>({status,chance});

  def('BEETLE',[
    ['Bite',40,100,'bite',null,'A good honest chomp.'],
    ['Ambush',40,100,'dash',{first:true},'Goes first. It has been waiting all day.'],
    ['Headbutt',50,100,'slam',maybe('stun',.15),'Helmet provided at birth. May stun.'],
    ['Roll Out',55,100,'dash',up({def:1},{chance:.3}),'Round is a perfectly good shape. May raise Defense.'],
    ['Curl Up',0,100,'shield',up({def:2}),'Raises Defense a lot. Nobody home.'],
    ['Wing Case',0,100,'shield',up({def:1},{shield:true,first:true}),'Blocks the next hit. Raises Defense.'],
    ['Jaw Lock',60,100,'bite',maybe('sticky',.3),"Grabs on and won't discuss it. May pin the foe."],
    ['Horn Toss',65,95,'horn',maybe('stun',.2),'Up you go! Watch the landing. May stun.'],
    ['Snip Snap',23,100,'slash',{multi:[2,4]},'Snips two to four times.'],
    ['Mighty Lift',0,100,'boost',up({atk:2}),'Raises Attack a lot. Lifts with its legs. All six.'],
    ['Dung Ball',70,95,'slam',maybe('sticky',.3),"You know what it is. May make the foe sticky."],
    ['Knock Knock',70,100,'quake',maybe('dizzy',.25),"Who's there? A headache. May make the foe dizzy."],
    ['Jewel Flash',70,100,'light',maybe('dizzy',.25),'Dazzlingly well dressed. May make the foe dizzy.'],
    ['Shell Slam',75,95,'slam',null,'Shell first, questions later.'],
    ['Ground Pound',80,95,'quake',null,'The worms complain about the noise.'],
    ['Raptor Strike',85,95,'slash',{crit:.25},'Too fast to see. Often critical.'],
    ['Champion Throw',90,90,'horn',null,'A hundred times its own weight, over the shoulder.'],
    ['Stampede',100,85,'quake',null,'Six legs. Very loud legs.'],
    ['Lose Your Head',100,90,'slash',{crit:.15},"A mantis thing. Don't ask."],
    ['Titan Press',110,90,'slam',{recoil:.25},'Everything it has. Hurts a bit.'],
    ['All Hail',90,100,'light',up({atk:1},{chance:1}),'Everyone bows. Even the grass. Raises Attack.'],
  ]);
  def('FLYING',[
    ['Gust',40,100,'gust',null,'A small weather event.'],
    ['Flicker',45,100,'light',maybe('dizzy',.15),"Now you see it. Now you don't. May make the foe dizzy."],
    ['Swift Dart',45,100,'dash',{first:true},'Goes first. Already gone.'],
    ['Pollen Puff',50,100,'spores',down({spd:-1},.5),'Bless you. May slow the foe.'],
    ['Wing Buffet',55,100,'gust',down({def:-1},.25),'All you can eat. May lower Defense.'],
    ['Scale Dust',55,100,'spores',maybe('dizzy',.25),'Glitter. It gets everywhere. May make the foe dizzy.'],
    ['Lullaby',0,80,'song',maybe('sleep',1),'Puts the foe to sleep. Sweet dreams.'],
    ['Waggle Dance',0,100,'boost',up({atk:1,spd:1}),'Raises Attack and Speed. Also gives directions.'],
    ['Tailwind',0,100,'gust',up({spd:2},{shield:true}),'Raises Speed a lot and dodges the next hit.'],
    ['Buzz Saw',65,100,'buzz',null,'Two hundred wingbeats a second, pointed at you.'],
    ['Swarm Call',20,100,'swarm',{multi:[2,5]},'It has brought two to five friends.'],
    ['Long Migration',60,100,'gust',{drain:.4},'Three thousand miles, with snacks. Restores HP.'],
    ['Moonbeam',75,100,'light',null,'Borrowed from the moon. Will be returned.'],
    ['Dive Bomb',80,90,'dash',null,'Wings in. Eyes shut. Good luck.'],
    ['Interceptor',80,100,'dash',null,'Catches 95 out of 100. The best hunter alive.'],
    ['Loud Hour',85,95,'song',maybe('dizzy',.2),'Once every seventeen years. May make the foe dizzy.'],
    ['In Sync',90,95,'light',null,'Ten thousand lights, one blink.'],
    ['Royal Decree',90,100,'swarm',down({def:-1},.3),'Her Majesty has opinions. May lower Defense.'],
    ['Hurricane',100,85,'gust',null,'A large weather event.'],
    ['One Day Only',115,100,'light',{recoil:.4},"A mayfly gets one day. Spend it. Hurts the user."],
  ]);
  def('AQUATIC',[
    ['Splash',40,100,'splash',null,'Cold, rude, and it works.'],
    ['Surface Skate',45,100,'dash',{first:true},'Goes first. Never got its feet wet.'],
    ['Ripple',50,100,'splash',down({spd:-1},.5),'It spreads. May slow the foe.'],
    ['Dizzy Whirl',50,100,'splash',maybe('dizzy',.25),'Round and round and round. May make the foe dizzy.'],
    ['Air Bubble',0,100,'bubble',{shield:true,heal:.2,first:true},'Blocks the next hit and catches a breath.'],
    ['Pebble Armor',0,100,'shield',up({def:2}),'Raises Defense a lot. Handmade.'],
    ['Drain Gurgle',60,100,'spray',maybe('poison',.2),"Don't ask what's in it. May poison."],
    ['Rowing Kick',60,100,'splash',{crit:.15},'Oars for legs. Often critical.'],
    ['Toe Biter',65,95,'bite',maybe('stun',.2),'What swimmers call it. May stun.'],
    ['Jet Stream',65,100,'beam',null,'Water in one end, out the other, quickly.'],
    ['Undertow',70,100,'splash',maybe('sticky',.25),'The pond would like you to stay. May pin the foe.'],
    ['Gone Fishing',75,100,'splash',{crit:.15},'Sits. Waits. Gets a bite. Often critical.'],
    ['Tun Mode',0,100,'heal',{heal:.5},'Shrivels up until things improve. Restores HP.'],
    ['Tidal Slam',85,90,'splash',null,'Bring a towel.'],
    ['Deep Pressure',95,90,'quake',down({def:-1},.3),'Two miles of sea, all at once. May lower Defense.'],
    ['Monsoon',150,100,'hail',{charge:true},'Clouds gather for a turn. Then all of it.'],
  ]);
  def('MOLD',[
    ['Spore Puff',40,100,'spores',null,'It is how mushrooms say hello.'],
    ['Silk Shot',40,100,'web',maybe('sticky',.4),'Often makes the foe sticky.'],
    ['Furcula Flip',45,100,'dash',{first:true},'Goes first. Its tail is a catapult.'],
    ['Slime Trail',50,100,'spray',maybe('sticky',.3),'Watch your step. May make the foe sticky.'],
    ['Sleepy Spores',0,80,'spores',maybe('sleep',1),'Puts the foe to sleep. Smells of Sunday.'],
    ['Compost',0,100,'heal',{heal:.5},'Eats what it can find. Restores HP.'],
    ['Cocoon',0,100,'shield',up({def:2}),'Raises Defense a lot. Do not disturb.'],
    ['Blend In',0,100,'boost',up({atk:1,def:1}),"It's a stick. Nothing to see. Raises Attack and Defense."],
    ['Root Drain',55,100,'drain',{drain:.4},'Sips through a very long straw. Restores HP.'],
    ['Dig',65,100,'dig',{crit:.15},'Down, along, surprise. Often critical.'],
    ['Leaf Cutter',65,100,'slash',{crit:.2},'Neat little half circles. Often critical.'],
    ['Hundred Feet',19,100,'quake',{multi:[3,5]},'Kicks three to five times. Has spares.'],
    ['Sand Trap',75,95,'quake',maybe('sticky',.3),'The ground opens up. May pin the foe.'],
    ['Fungal Bloom',75,100,'spores',maybe('poison',.25),'Pretty, then not. May poison.'],
    ['Glue Cannon',80,95,'web',maybe('sticky',.4),'Two nozzles, one very stuck foe.'],
    ['Flower Trap',85,95,'slash',{crit:.2},'Smells lovely. Has arms. Often critical.'],
    ['Zombie Spores',90,95,'spores',maybe('dizzy',.25),'You feel like climbing something. May make the foe dizzy.'],
    ['Landslide',100,85,'quake',null,'Mostly soil. Some opinions.'],
  ]);
  def('VENOM',[
    ['Sting',40,100,'sting',null,'Pointy end first.'],
    ['Venom Spit',45,100,'spray',maybe('poison',.3),'Bad manners. May poison.'],
    ['Stink Cloud',45,100,'spray',down({atk:-1},.5),'Eye-watering. May lower Attack.'],
    ['Numbing Jab',45,100,'sting',maybe('stun',.35),"You won't feel a thing. May stun."],
    ['Pounce',50,100,'dash',{first:true},'Goes first. Thirty body lengths, one hop.'],
    ['Blood Sip',55,100,'drain',{drain:.4},'Just a little one. Restores HP.'],
    ['Itch',0,100,'lower',down({atk:-1,def:-1}),'Lowers Attack and Defense. Stop scratching.'],
    ['Cyanide Curl',60,100,'spray',maybe('poison',.3),'Smells of almonds. Run. May poison.'],
    ['Pincer Snap',65,100,'bite',{crit:.15},'One quick click. Often critical.'],
    ['Burning March',20,100,'swarm',{multi:[2,5]},'Two to five columns of ants.'],
    ['Barbed Tail',70,100,'sting',maybe('poison',.25),'Goes in easy. Comes out later. May poison.'],
    ['Bad Mood',0,100,'boost',up({atk:2}),"Raises Attack a lot. It wasn't you. It was you."],
    ['Toxin',0,90,'poison',maybe('poison',1),'Poisons the foe. Patience is a weapon.'],
    ['Trapdoor',65,100,'dig',{first:true},'Goes first. Nobody home. Then somebody home.'],
    ['Fang Rush',80,95,'bite',null,'All fangs, no brakes.'],
    ['Deep Sting',85,90,'sting',maybe('poison',.2),'All the way in. May poison.'],
    ['Boiling Spray',90,90,'spray',down({def:-1},.3),'A hundred degrees, from the back. May lower Defense.'],
    ['Cow Killer',95,90,'sting',null,'The cow is fine. The name stuck.'],
    ['Last Nerve',100,85,'sting',null,'You are getting on it.'],
    ['Twenty-Four Hours',125,95,'sting',{recharge:true},'The worst sting on Earth. Then it needs a rest.'],
  ]);
  def('COSMIC',[
    ['Static',40,100,'buzz',null,'Crackles like a radio between stations.'],
    ['Paper Cut',19,100,'paper',{multi:[2,4]},'Cuts two to four times. In triplicate.'],
    ['Bean Hop',45,100,'dash',{first:true},'Goes first. Even the bean is surprised.'],
    ['Zero Gravity',50,100,'orbit',maybe('dizzy',.2),'Which way is down? May make the foe dizzy.'],
    ['Radio Hiss',55,100,'buzz',maybe('dizzy',.25),'All frequencies, no music. May make the foe dizzy.'],
    ['Hush',0,100,'lower',down({atk:-1,spd:-1}),'Lowers Attack and Speed. Shh.'],
    ['Please Hold',0,80,'song',maybe('sleep',1),'Hold music. Puts the foe to sleep.'],
    ['Overclock',0,100,'boost',up({atk:1,spd:1}),'Raises Attack and Speed. Voids the warranty.'],
    ['Tractor Beam',60,100,'beam',maybe('sticky',.3),"Please don't struggle. May pin the foe."],
    ['Half-Life',60,100,'orbit',{drain:.4},'Takes half and keeps it. Restores HP.'],
    ['Meteor Flick',65,100,'meteor',null,'A small one. For them.'],
    ['Return Stamp',70,100,'stamp',maybe('stun',.2),'NOT KNOWN AT THIS ADDRESS. May stun.'],
    ['Express Delivery',70,100,'dash',{first:true},'Goes first. Same day. Same second.'],
    ['Red Tape',75,100,'paper',maybe('sticky',.4),'Form 1-A requires form 1-A. Often sticky.'],
    ['Surprise Inside',75,100,'bite',{crit:.15},'You should not have opened it. Often critical.'],
    ['Comet Tail',80,100,'meteor',null,'Comes back every seventy-six years.'],
    ['Death Ray (Mild)',85,95,'beam',null,'Set to mild. Mostly.'],
    ['Deafening Quiet',90,95,'lower',down({atk:-1},.3),"You can't hear it. May lower Attack."],
    ['Black Hole',130,95,'blackhole',{recharge:true},"Don't touch the edge. Then it needs a rest."],
  ]);

  /** learn('stag','1 Bite|4 Headbutt|…') */
  const learn=(id,s)=>{LEARN[id]=s.split('|').map(e=>{const i=e.indexOf(' ');return[+e.slice(0,i),e.slice(i+1)];});};
  // Mossy Woods
  learn('ambush','1 Bite|3 Ambush|7 Headbutt|12 Jaw Lock|15 Venom Spit|18 Snip Snap|24 Shell Slam|30 Raptor Strike|40 Titan Press');
  learn('firefly','1 Gust|3 Flicker|7 Blood Sip|12 Lullaby|18 Buzz Saw|24 Moonbeam|30 In Sync|40 Hurricane');
  learn('strider','1 Splash|3 Surface Skate|7 Numbing Jab|12 Ripple|17 Rowing Kick|23 Gone Fishing|30 Tidal Slam|40 Deep Pressure');
  learn('stag','1 Bite|4 Headbutt|9 Jaw Lock|14 Wing Case|18 Horn Toss|25 Shell Slam|31 Dig|38 Champion Throw|46 Titan Press');
  learn('bee','1 Gust|4 Sting|9 Pollen Puff|14 Waggle Dance|18 Buzz Saw|26 Swarm Call|34 Dive Bomb|43 Hurricane');
  learn('stinkbug','1 Bite|4 Stink Cloud|9 Headbutt|14 Wing Case|19 Cyanide Curl|26 Shell Slam|34 Ground Pound|42 Stampede');
  learn('worm','1 Spore Puff|4 Slime Trail|9 Compost|14 Dig|20 Root Drain|27 Sand Trap|35 Ground Pound|43 Landslide');
  learn('cricket','1 Gust|4 Swift Dart|9 Lullaby|14 Headbutt|19 Buzz Saw|27 Dive Bomb|35 Loud Hour|43 Hurricane');
  learn('ladylarva','1 Bite|5 Stink Cloud|10 Headbutt|16 Jaw Lock|22 Curl Up');
  learn('ladybug','1 Bite|5 Stink Cloud|10 Headbutt|14 Wing Buffet|19 Wing Case|26 Shell Slam|34 Swarm Call|41 Stampede');
  learn('cocoon','1 Spore Puff|4 Cocoon|8 Silk Shot|11 Headbutt|16 Root Drain|20 Compost');
  learn('monarch','1 Spore Puff|4 Cocoon|6 Silk Shot|7 Gust|12 Scale Dust|18 Toxin|24 Long Migration|32 Dive Bomb|41 Hurricane');
  learn('silkworm','1 Spore Puff|3 Silk Shot|6 Headbutt|9 Compost|14 Cocoon|19 Root Drain');
  learn('silkcocoon','1 Spore Puff|3 Silk Shot|6 Headbutt|9 Compost|12 Cocoon|18 Root Drain');
  learn('silkmoth','1 Spore Puff|3 Silk Shot|6 Headbutt|9 Compost|12 Cocoon|17 Gust|17 Scale Dust|23 Lullaby|29 Moonbeam|36 Glue Cannon|44 Hurricane');
  learn('pillbug','1 Bite|5 Curl Up|10 Roll Out|15 Compost|22 Shell Slam|30 Dig|38 Ground Pound|46 Titan Press');
  // Murky Pond and Lilyport
  learn('waterbug','1 Splash|5 Bite|10 Toe Biter|16 Numbing Jab|23 Undertow|31 Tidal Slam|39 Deep Pressure|47 Monsoon');
  learn('backswim','1 Splash|4 Surface Skate|9 Numbing Jab|14 Rowing Kick|20 Air Bubble|27 Gone Fishing|35 Tidal Slam|44 Monsoon');
  learn('larva','1 Splash|5 Bite|12 Jet Stream|18 Jaw Lock|24 Undertow|33 Tidal Slam');
  learn('dragonfly','1 Splash|5 Bite|12 Jet Stream|18 Jaw Lock|26 Swift Dart|26 Interceptor|34 Tailwind|42 Hurricane');
  learn('mosquito','1 Splash|5 Dizzy Whirl|10 Itch|15 Air Bubble|22 Jet Stream');
  learn('mosquitoad','1 Splash|5 Dizzy Whirl|10 Itch|16 Numbing Jab|16 Blood Sip|22 Buzz Saw|29 Toxin|36 Deep Sting|44 Last Nerve');
  learn('boatman','1 Splash|4 Ripple|9 Lullaby|14 Rowing Kick|22 Undertow|29 Loud Hour|36 Tidal Slam|44 Monsoon');
  learn('diver','1 Splash|5 Bite|10 Air Bubble|15 Jet Stream|21 Jaw Lock|27 Undertow|35 Tidal Slam|44 Deep Pressure');
  learn('whirligig','1 Splash|4 Dizzy Whirl|9 Surface Skate|14 Stink Cloud|20 Jet Stream|28 Undertow|36 Tidal Slam|44 Monsoon');
  learn('raft','1 Splash|4 Surface Skate|9 Silk Shot|14 Ripple|21 Gone Fishing|28 Fang Rush|36 Tidal Slam|44 Monsoon');
  learn('caddis','1 Splash|4 Pebble Armor|9 Silk Shot|14 Ripple|20 Shell Slam|27 Undertow|35 Tidal Slam|43 Deep Pressure');
  // Mushroom Hollow
  learn('carrion','1 Bite|5 Stink Cloud|10 Compost|15 Jaw Lock|21 Shell Slam|28 Root Drain|36 Ground Pound|44 Titan Press');
  learn('slug','1 Spore Puff|4 Slime Trail|9 Compost|15 Root Drain|21 Venom Spit|27 Fungal Bloom|35 Glue Cannon|43 Landslide');
  learn('shroomfly','1 Spore Puff|4 Swift Dart|9 Sleepy Spores|15 Root Drain|21 Buzz Saw|27 Fungal Bloom|36 Zombie Spores');
  learn('fungus','1 Spore Puff|4 Bite|9 Compost|15 Leaf Cutter|20 Wing Case|26 Fungal Bloom|34 Zombie Spores|43 Landslide');
  learn('mayfly','1 Gust|5 Swift Dart|10 Ripple|15 Waggle Dance|20 Buzz Saw|27 Dive Bomb|35 One Day Only');
  learn('millipede','1 Spore Puff|4 Curl Up|10 Root Drain|16 Cyanide Curl|22 Hundred Feet|29 Fungal Bloom|36 Ground Pound|44 Landslide');
  learn('grub','1 Bite|5 Curl Up|11 Headbutt|16 Dig|23 Jaw Lock');
  learn('hercules','1 Bite|5 Curl Up|11 Headbutt|16 Dig|23 Jaw Lock|30 Horn Toss|30 Mighty Lift|37 Champion Throw|45 Titan Press');
  learn('glowworm','1 Spore Puff|4 Silk Shot|9 Flicker|15 Root Drain|22 Sleepy Spores|28 Fungal Bloom|34 Moonbeam|42 Zombie Spores');
  // High, High, High
  learn('cicada','1 Gust|4 Headbutt|9 Lullaby|15 Buzz Saw|21 Dig|27 Swarm Call|34 Loud Hour|43 Hurricane');
  learn('tentcat','1 Spore Puff|4 Silk Shot|9 Cocoon|15 Leaf Cutter|21 Swarm Call|28 Glue Cannon|43 Landslide');
  learn('elephant','1 Bite|5 Headbutt|10 Curl Up|15 Horn Toss|21 Mighty Lift|27 Ground Pound|33 Sand Trap|39 Champion Throw|46 Titan Press');
  learn('luna','1 Gust|4 Scale Dust|9 Silk Shot|15 Lullaby|21 Moonbeam|29 Long Migration|36 Dive Bomb|44 Hurricane');
  learn('atlas','1 Gust|4 Scale Dust|9 Silk Shot|15 Wing Buffet|21 Venom Spit|27 Moonbeam|35 Dive Bomb|43 Hurricane');
  learn('orchid','1 Spore Puff|4 Ambush|9 Pollen Puff|15 Leaf Cutter|22 Blend In|29 Flower Trap|37 Raptor Strike|45 Zombie Spores');
  learn('treehopper','1 Bite|4 Headbutt|9 Curl Up|15 Horn Toss|21 Numbing Jab|27 Shell Slam|35 Champion Throw|43 Stampede');
  // The Hive
  learn('honeybee','1 Gust|4 Sting|9 Waggle Dance|14 Pollen Puff|19 Buzz Saw|25 Swarm Call|33 Dive Bomb|41 Royal Decree');
  learn('yellowjacket','1 Sting|5 Venom Spit|10 Swift Dart|15 Numbing Jab|21 Barbed Tail|27 Bad Mood|33 Deep Sting|42 Last Nerve');
  learn('hornet','1 Sting|5 Bite|10 Venom Spit|15 Pincer Snap|21 Bad Mood|27 Barbed Tail|34 Deep Sting|43 Last Nerve');
  learn('queenbee','1 Gust|5 Sting|10 Waggle Dance|15 Pollen Puff|20 Buzz Saw|25 Swarm Call|32 Royal Decree|44 Hurricane');
  learn('crabspider','1 Sting|4 Ambush|9 Venom Spit|15 Blend In|21 Pincer Snap|27 Toxin|34 Fang Rush|42 Flower Trap');
  learn('hawkmoth','1 Gust|4 Swift Dart|9 Scale Dust|14 Horn Toss|20 Buzz Saw|26 Long Migration|34 Dive Bomb|43 Hurricane');
  // The desert
  learn('dlocust','1 Gust|4 Bite|9 Swift Dart|15 Leaf Cutter|21 Swarm Call|28 Long Migration|35 Dive Bomb|43 Hurricane');
  learn('velvetant','1 Sting|5 Headbutt|10 Numbing Jab|16 Wing Case|22 Barbed Tail|28 Bad Mood|36 Cow Killer');
  learn('darkbeetle','1 Bite|5 Curl Up|10 Splash|16 Headbutt|22 Shell Slam|28 Jet Stream|35 Ground Pound|44 Titan Press');
  learn('desertant','1 Sting|4 Pounce|9 Bite|15 Burning March|21 Dig|28 Barbed Tail|35 Deep Sting|43 Last Nerve');
  learn('antlion','1 Spore Puff|5 Bite|10 Slime Trail|15 Jaw Lock|19 Dig|24 Sand Trap|30 Fang Rush|38 Landslide');
  learn('antlionfly','1 Spore Puff|5 Bite|10 Slime Trail|15 Jaw Lock|19 Dig|24 Sand Trap|36 Swift Dart|36 Dive Bomb|43 Hurricane');
  learn('scorpion','1 Sting|5 Bite|10 Venom Spit|16 Pincer Snap|22 Wing Case|28 Barbed Tail|35 Deep Sting|44 Last Nerve');
  learn('scarab','1 Bite|5 Headbutt|10 Compost|16 Dung Ball|22 Mighty Lift|29 Ground Pound|37 Champion Throw|45 Landslide');
  learn('camelspider','1 Sting|4 Pounce|9 Jaw Lock|16 Pincer Snap|22 Dig|28 Bad Mood|34 Fang Rush|43 Last Nerve');
  learn('jewel','1 Bite|4 Flicker|9 Wing Case|15 Headbutt|21 Jewel Flash|28 Shell Slam|35 Moonbeam|42 Stampede');
  // Mushi City
  learn('cockroach','1 Bite|4 Ambush|9 Stink Cloud|15 Roll Out|21 Shell Slam|28 Compost|35 Ground Pound|43 Stampede');
  learn('silverfish','1 Spore Puff|4 Paper Cut|10 Swift Dart|16 Leaf Cutter|22 Dig|29 Red Tape|37 Zombie Spores');
  learn('housefly','1 Gust|4 Swift Dart|9 Stink Cloud|15 Buzz Saw|21 Tailwind|28 Swarm Call|35 Dive Bomb|43 Hurricane');
  learn('jumper','1 Sting|4 Pounce|9 Silk Shot|15 Numbing Jab|21 Waggle Dance|28 Fang Rush|36 Deep Sting|44 Last Nerve');
  learn('termite','1 Spore Puff|4 Bite|9 Compost|15 Slime Trail|21 Dig|27 Sand Trap|35 Glue Cannon|43 Landslide');
  learn('clothesmoth','1 Gust|4 Silk Shot|9 Scale Dust|16 Buzz Saw|22 Lullaby|29 Moonbeam|40 Hurricane');
  learn('bedbug','1 Sting|4 Itch|9 Blood Sip|15 Stink Cloud|21 Ambush|27 Toxin|33 Fang Rush');
  learn('drainfly','1 Splash|4 Slime Trail|9 Drain Gurgle|15 Swift Dart|22 Undertow|29 Fungal Bloom|36 Tidal Slam|44 Monsoon');
  learn('rhino','1 Bite|5 Headbutt|10 Curl Up|15 Horn Toss|21 Mighty Lift|27 Dig|32 Ground Pound|38 Champion Throw|46 Titan Press');
  learn('centipede','1 Sting|4 Pounce|9 Venom Spit|16 Hundred Feet|23 Toxin|30 Fang Rush|37 Deep Sting|44 Last Nerve');
  // Formica and the Undergrass
  learn('leafcutter','1 Spore Puff|4 Bite|10 Compost|15 Leaf Cutter|22 Burning March|30 Fungal Bloom|38 Zombie Spores|46 Landslide');
  learn('armyant','1 Sting|4 Bite|9 Venom Spit|15 Burning March|22 Jaw Lock|28 Barbed Tail|35 Deep Sting|43 Last Nerve');
  learn('bullet','1 Sting|5 Bite|10 Numbing Jab|17 Pincer Snap|24 Bad Mood|31 Barbed Tail|38 Twenty-Four Hours');
  learn('weaver','1 Bite|4 Silk Shot|9 Ambush|15 Snip Snap|22 Leaf Cutter|28 Shell Slam|36 Champion Throw|44 Stampede');
  learn('antqueen','1 Bite|5 Curl Up|10 Headbutt|16 Compost|23 Burning March|30 Ground Pound|37 Royal Decree|45 Stampede');
  learn('aphid','1 Spore Puff|4 Slime Trail|9 Compost|15 Root Drain|22 Swarm Call|30 Sleepy Spores|36 Fungal Bloom');
  learn('lacewing','1 Gust|4 Bite|9 Swift Dart|15 Blood Sip|21 Buzz Saw|28 Moonbeam|36 Dive Bomb|44 Hurricane');
  learn('springtail','1 Spore Puff|3 Furcula Flip|9 Compost|16 Sleepy Spores|22 Root Drain|30 Meteor Flick|38 Zombie Spores');
  learn('stickbug','1 Spore Puff|4 Blend In|9 Stink Cloud|15 Leaf Cutter|24 Root Drain|32 Flower Trap|43 Landslide');
  learn('mantis','1 Bite|4 Ambush|14 Snip Snap|17 Blend In|24 Leaf Cutter|31 Raptor Strike|42 Lose Your Head');
  learn('weevil','1 Bite|4 Headbutt|14 Snip Snap|16 Leaf Cutter|23 Horn Toss|30 Ground Pound|38 Champion Throw|46 Titan Press');
  learn('bombardier','1 Stink Cloud|5 Bite|10 Venom Spit|16 Wing Case|22 Cyanide Curl|31 Boiling Spray|40 Toxin');
  // The Underroot
  learn('watchbeetle','1 Bite|4 Headbutt|9 Curl Up|15 Knock Knock|21 Lullaby|27 Shell Slam|34 Loud Hour|42 Stampede');
  learn('trapdoor','1 Sting|5 Silk Shot|10 Venom Spit|17 Pincer Snap|25 Trapdoor|32 Fang Rush|38 Sand Trap|44 Last Nerve');
  learn('molecricket','1 Bite|4 Headbutt|10 Lullaby|15 Dig|22 Shell Slam|30 Ground Pound|37 Landslide|46 Titan Press');
  learn('velvetworm','1 Spore Puff|4 Slime Trail|9 Silk Shot|16 Root Drain|23 Pincer Snap|30 Glue Cannon|41 Landslide');
  learn('isopod','1 Splash|5 Curl Up|11 Ripple|18 Roll Out|25 Undertow|32 Shell Slam|39 Deep Pressure|48 Monsoon');
  learn('tardigrade','1 Splash|5 Tun Mode|11 Ripple|18 Pebble Armor|25 Zero Gravity|32 Undertow|40 Meteor Flick|46 Deep Pressure');
  // Not from around here
  learn('radiocockroach','1 Static|5 Bite|11 Radio Hiss|18 Tractor Beam|24 Overclock|31 Comet Tail|39 Death Ray (Mild)|48 Black Hole');
  learn('cyberant','1 Static|5 Sting|11 Overclock|15 Tractor Beam|25 Meteor Flick|32 Pincer Snap|39 Death Ray (Mild)|47 Black Hole');
  learn('fruitfly','1 Static|4 Swift Dart|11 Zero Gravity|18 Radio Hiss|25 Buzz Saw|32 Comet Tail|41 Death Ray (Mild)');
  learn('igbean','1 Static|5 Bean Hop|12 Curl Up|20 Zero Gravity|26 Half-Life');
  learn('beanmoth','1 Static|5 Bean Hop|12 Scale Dust|20 Zero Gravity|26 Half-Life|34 Comet Tail|41 Death Ray (Mild)|49 Black Hole');
  learn('quietmite','1 Static|4 Hush|10 Blood Sip|17 Half-Life|25 Meteor Flick|33 Deafening Quiet');
  learn('nullmoth','1 Static|5 Hush|12 Scale Dust|20 Half-Life|28 Moonbeam|35 Deafening Quiet|46 Black Hole');
  learn('stamptick','1 Paper Cut|5 Blood Sip|12 Please Hold|20 Return Stamp|28 Red Tape|37 Toxin|44 Express Delivery|50 Death Ray (Mild)');
  learn('mimic','1 Static|5 Ambush|12 Paper Cut|20 Surprise Inside|28 Wing Case|36 Red Tape|44 Black Hole');
  learn('cometfly','1 Static|5 Swift Dart|12 Zero Gravity|20 Meteor Flick|28 Overclock|34 Comet Tail|42 Dive Bomb|50 Black Hole');
  learn('holebeetle','1 Static|5 Curl Up|12 Zero Gravity|20 Tractor Beam|28 Half-Life|36 Ground Pound|44 Black Hole');
  learn('redtape','1 Paper Cut|5 Hush|12 Silk Shot|20 Please Hold|28 Red Tape|36 Half-Life|44 Return Stamp|50 Deafening Quiet');
  learn('king','1 Bite|5 Curl Up|10 Roll Out|15 Compost|22 Shell Slam|30 Dig|38 Ground Pound|46 Royal Decree|50 All Hail');
  // With a crumb on a line
  learn('waterscorpion','1 Splash|4 Ambush|9 Air Bubble|14 Toe Biter|20 Root Drain|27 Gone Fishing|35 Raptor Strike|43 Monsoon');
  learn('glassworm','1 Splash|4 Flicker|9 Dizzy Whirl|14 Air Bubble|18 Jet Stream|24 Dig|31 Moonbeam|42 Deep Pressure');
  learn('bellspider','1 Sting|4 Silk Shot|9 Air Bubble|15 Pincer Snap|21 Gone Fishing|28 Toxin|34 Fang Rush|42 Deep Sting');
  learn('hellgrammite','1 Splash|4 Bite|10 Toe Biter|16 Dig|22 Hundred Feet|28 Snip Snap|35 Tidal Slam');
  learn('dobsonfly','1 Splash|4 Bite|10 Toe Biter|16 Dig|24 Wing Buffet|24 Snip Snap|31 Dive Bomb|38 Champion Throw|45 Hurricane');
  learn('rattail','1 Spore Puff|5 Slime Trail|10 Air Bubble|16 Root Drain|22 Drain Gurgle|28 Dig|34 Cocoon');
  learn('dronefly','1 Spore Puff|5 Slime Trail|10 Air Bubble|16 Root Drain|22 Drain Gurgle|28 Dig|36 Waggle Dance|36 Dive Bomb|45 Hurricane');
  learn('moneyspider','1 Gust|4 Silk Shot|9 Numbing Jab|15 Long Migration|21 Tailwind|27 Swarm Call|35 Glue Cannon|43 Hurricane');
  learn('tigerbeetle','1 Bite|4 Swift Dart|9 Jaw Lock|15 Snip Snap|21 Dig|28 Express Delivery|35 Raptor Strike|44 Stampede');
  learn('fairyshrimp','1 Splash|4 Swift Dart|9 Dizzy Whirl|15 Rowing Kick|21 Tun Mode|28 Hundred Feet|35 Tidal Slam|42 Monsoon');
  learn('waterflea','1 Splash|4 Bean Hop|9 Headbutt|15 Ripple|20 Jet Stream|26 Swarm Call|32 Overclock|39 Tidal Slam|47 Monsoon');
  learn('horseshoe','1 Splash|5 Headbutt|11 Curl Up|17 Dig|23 Undertow|30 Shell Slam|36 Moonbeam|42 Tidal Slam|48 Titan Press');
})();

/** The ultimate for each type, used when the HUM meter is full. Never misses, never fails. */
const BURSTS={
  BEETLE:{name:'THE WHOLE STAMPEDE',t:'BEETLE',p:130,fx:'burst_BEETLE'},
  FLYING:{name:'TEN QUINTILLION WINGS',t:'FLYING',p:130,fx:'burst_FLYING'},
  AQUATIC:{name:'EVERY POND AT ONCE',t:'AQUATIC',p:130,fx:'burst_AQUATIC'},
  MOLD:{name:"MOTHER'S FINGERTIPS",t:'MOLD',p:130,fx:'burst_MOLD'},
  VENOM:{name:'THE LAST STINGER',t:'VENOM',p:130,fx:'burst_VENOM'},
  COSMIC:{name:'SPECIAL DELIVERY',t:'COSMIC',p:130,fx:'burst_COSMIC'},
  king:{name:'LONG LIVE THE KING',t:'BEETLE',p:190,fx:'burst_king'},
};
