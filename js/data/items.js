'use strict';
// ─────────────────────────────────────────────────────────────
// items.js — everything that can be in the bag.
// kind: 'heal' | 'net' | 'boost' | 'field' | 'egg' | 'key'
// icon(p) draws on a 24×24 Px. use fields are read by the bag and battle.
// ─────────────────────────────────────────────────────────────
const ITEMS={
  // healing
  berry:{name:'WILD BERRY',kind:'heal',heal:40,price:60,desc:'Restores 40 HP. Slightly squashed.'},
  honey:{name:'HONEY JAR',kind:'heal',heal:100,price:160,desc:'Restores 100 HP. Bugs go wild for it.'},
  nectar:{name:'ROYAL NECTAR',kind:'heal',heal:9999,price:420,desc:'Fully restores one bug.'},
  jelly:{name:'ROYAL JELLY',kind:'heal',revive:true,heal:9999,price:500,desc:'Wakes up a worn-out bug at full health.'},
  leafwrap:{name:'LEAF WRAP',kind:'heal',cure:true,heal:15,price:70,desc:'Cures poison, sleep, stun and sticky feet.'},
  picnic:{name:'PICNIC BASKET',kind:'heal',party:true,heal:9999,price:900,desc:'A feast. Restores the whole party.'},
  // nets (the ordinary net is free and unlimited)
  silknet:{name:'SILK NET',kind:'net',rate:1.7,price:120,desc:'A finer mesh. Catches bugs more easily.'},
  honeynet:{name:'HONEY NET',kind:'net',rate:2.6,price:300,desc:'Sticky and irresistible.'},
  // battle boosts
  coffee:{name:'FERN\'S COFFEE',kind:'boost',boost:'spd',price:80,desc:'One bug moves very, very fast this battle.'},
  thornoil:{name:'THORN OIL',kind:'boost',boost:'atk',price:80,desc:'Raises Attack for this battle.'},
  waxcoat:{name:'WAX COAT',kind:'boost',boost:'def',price:80,desc:'Raises Defense for this battle.'},
  // field
  citronella:{name:'CITRONELLA',kind:'field',repel:200,price:90,desc:'Wild bugs avoid you for 200 steps.'},
  growjelly:{name:'GROW JELLY',kind:'field',level:1,price:1200,desc:'One bug grows one level.'},
  sugarwater:{name:'SUGAR WATER',kind:'field',lure:200,price:350,desc:'Golden bugs are far likelier for 200 steps.'},
  scrap:{name:'SCRAP METAL',kind:'field',sell:80,desc:'Somebody will buy this.'},
  shinyrock:{name:'SHINY ROCK',kind:'field',sell:200,desc:'Ooh. Sells well.'},
  // eggs and pupae: hatch as you walk
  chrysalis:{name:'CHRYSALIS',kind:'egg',species:'monarch',need:120,desc:'Something is happening in there. Keep walking.'},
  silkpod:{name:'SILK POD',kind:'egg',species:'silkmoth',need:180,desc:'Warm and slightly wriggly. Keep walking.'},
  igbean:{name:'JUMPING BEAN',kind:'egg',species:'beanmoth',need:240,desc:'Intergalactic. It hops when you aren\'t looking.'},
  // key items
  bugnet:{name:'YOUR OLD NET',kind:'key',desc:'Ten years in a museum and still perfectly good.'},
  crumbrod:{name:'CRUMB ROD',kind:'key',desc:'A stick, a string and a cookie crumb. No hook. Stand at any water and cast.'},
  goldcrumb:{name:'GOLDEN CRUMB',kind:'key',desc:'It goes on your string next to the other one. Golden bugs can smell it.'},
  slip:{name:'"SORRY WE MISSED YOU"',kind:'key',desc:'Delivery slips. You keep finding them. Who are they FROM?'},
  lakerake:{name:'LAKE WEED RAKE',kind:'key',desc:'Rakes things out of ponds. Face the weeds and press A.'},
  lakeweed:{name:'LAKE WEED',kind:'key',desc:'Damp. The mosquito larvae love it.'},
  larvaplate:{name:'LARVA AU GRATIN',kind:'key',desc:'A meal for a pig of taste.'},
  truffle:{name:'MYSTERY TRUFFLE',kind:'key',desc:'It hums if you hold it to your ear.'},
  madhoney:{name:'MAD HONEY',kind:'key',desc:'"It opens a door that was never locked."'},
  digscroll:{name:'DIG SCROLL',kind:'key',teach:'Dig',desc:'Teaches one bug to DIG.'},
  metal:{name:'STRANGE METAL',kind:'key',desc:'Warm to the touch. Heavier on Tuesdays.'},
  wire:{name:'SALVAGE WIRE',kind:'key',desc:'It coils itself up when you put it down.'},
  orb:{name:'STRANGE ORB',kind:'key',desc:'It is looking at you.'},
  gravcore:{name:'ANTI-GRAV CORE',kind:'key',desc:'Do not let go of it. It will leave.'},
  shrinkcap:{name:'SMALLER SIDE',kind:'key',desc:'One side of a mushroom. Eat it to shrink. Iris labeled it.'},
  exampass:{name:'ROLLING LICENSE',kind:'key',desc:'You are legally allowed to roll dung in Formica.'},
  blessing:{name:"MOTHER'S PERMISSION",kind:'key',desc:'A spore that glows when you are going the right way.'},
  ticket:{name:'TICKET 419,000,001',kind:'key',desc:'Now serving: 7.'},
  bottlecap:{name:'BOTTLECAP',kind:'key',desc:'Somebody bent it into a tiny crown.'},
};
Object.keys(ITEMS).forEach(id=>{ITEMS[id].id=id;});

/** Clothes. Found, won and bought. perk is one small passive bonus. */
const GEAR={
  hat:{
    cap:{name:'RED CAP'},none:{name:'BARE-HEADED'},
    safari:{name:'PITH HELMET',price:400,perk:'catch',perkText:'Easier catches'},straw:{name:'STRAW HAT',price:250,perk:'berry',perkText:'Berries heal more'},
    beanie:{name:'BEANIE',price:200},papercrown:{name:"SAL'S PAPER CROWN",perk:'money',perkText:'More prize money'},
    capcap:{name:'MUSHROOM CAP',perk:'hum',perkText:'HUM meter fills faster'},antennae:{name:'DEELY BOPPERS',perk:'golden',perkText:'More golden bugs'},
    beeveil:{name:'BEEKEEPER VEIL',perk:'def',perkText:'Tougher against VENOM'},luchador:{name:'LUCHADOR MASK',perk:'crit',perkText:'More critical hits'},
    swathelm:{name:'SWATCO HELMET',perk:'quiet',perkText:'Wild bugs notice you less'},antcap:{name:'FORMICA HARD HAT',perk:'xp',perkText:'More XP'},
    bucket:{name:'BUCKET HAT',perk:'bite',perkText:'Bugs bite sooner'},
    alien:{name:'COURIER CAP',perk:'speed',perkText:'You run faster'},crown:{name:'THE BOTTLECAP',perk:'all',perkText:'A bit of everything'},
  },
  jacket:{red:{name:'YELLOW JACKET'},vest:{name:'POCKET VEST',price:300},raincoat:{name:'RAINCOAT',price:300},field:{name:'FIELD COAT',price:350},
    bee:{name:'BEE STRIPES'},poncho:{name:'DESERT PONCHO'},neon:{name:'NEON BOMBER',price:900},courier:{name:'COURIER JACKET'},royal:{name:'ROYAL ROBE'}},
  pants:{jeans:{name:'BLUE JEANS'},khaki:{name:'KHAKI CARGO',price:150},brown:{name:'BROWN PANTS',price:150},black:{name:'CITY BLACKS',price:300},pajama:{name:'HOSPITAL PAJAMAS'}},
  tool:{backpack:{name:'BACKPACK'},net:{name:'BUG NET'},jar:{name:'SPECIMEN JAR',price:200},magnifier:{name:'MAGNIFIER',price:200},rake:{name:'THE RAKE'},guitar:{name:"SEVENTEEN'S GUITAR"}},
};
const hasPerk=p=>{const g=GEAR.hat[G.gear.hat];return !!g&&(g.perk===p||g.perk==='all');};
function giveGear(slot,id){G.gearOwned[id]=1;}

// from, pic, at = who gave it to you and on which map · text = for the close-up (menus/crests.js) · bugs = who belongs to that court; they come to watch you get it, too
const CRESTS={
  moss:{name:'MOSS CREST',court:'The Court of the Woods',col:'#5aa848',from:'Margo',pic:'margo',at:'mossywoods',
    text:'A green glass leaf with a gold edge and one drop of dew. It was your very first crest. Margo still shouts about that battle.',
    bugs:['stag','ladybug','firefly','bee','cricket','stinkbug','weevil','monarch']},
  ripple:{name:'RIPPLE CREST',court:'The Court of Still Water',col:'#3a90d0',from:'Pond King Sal',pic:'sal',at:'murkypond',
    text:'A drop of blue glass with rings in it. If you hold it still, the rings move. Sal says the pond picked you, very quietly.',
    bugs:['strider','waterbug','whirligig','dragonfly','diver','backswim','caddis','mosquito']},
  spore:{name:'SPORE CREST',court:'The Court of Rot',col:'#a860c0',from:'Iris',pic:'iris',at:'sporeham',
    text:'A purple mushroom with spots that glow in the dark. Nobody made it. Iris grew it on her windowsill, just for you.',
    bugs:['pillbug','slug','fungus','carrion','millipede','shroomfly','glowworm','mayfly']},
  cloud:{name:'CLOUD CREST',court:'The Court of Song',col:'#f0a0d0',from:'Old Seventeen',pic:'bug:cicada',at:'high',
    text:'A pink cloud with two cicada wings. You won it in a dream, on a stage in the sky. It feels real in your hand.',
    bugs:['cicada','tentcat','luna','elephant','atlas','orchid','treehopper','cricket']},
  honey:{name:'HONEY CREST',court:'The Court of Honey',col:'#f0b428',from:'The Queen Bee',pic:'bug:queenbee',at:'hive',
    text:"A piece of golden honeycomb. It was the Queen's mother's, and her mother's before that. It's a little bit sticky.",
    bugs:['honeybee','queenbee','hornet','yellowjacket','hawkmoth','crabspider','bee','honeybee']},
  dune:{name:'DUNE CREST',court:'The Court of Dust',col:'#d08848',from:'The Old Antlion',pic:'bug:antlion',at:'antlionpit',
    text:'An antlion head with its jaws wide open. The Old Antlion calls it the voice of the sand. Hold it to your ear and it hisses.',
    bugs:['scorpion','antlion','velvetant','scarab','camelspider','darkbeetle','jewel','antlionfly']},
  neon:{name:'NEON CREST',court:'The Court of Walls and Drains',col:'#40e0c0',from:'El Rey',pic:'elrey',at:'mushicity',
    text:'A beetle made of neon light. El Rey found it in his shower. For nine years he thought it was the drain cover.',
    bugs:['cockroach','silverfish','housefly','jumper','termite','bedbug','drainfly','clothesmoth']},
  colony:{name:'COLONY CREST',court:'The Court of We',col:'#c84838',from:'The Ant Queen',pic:'bug:antqueen',at:'formica',
    text:'A red shield with a golden ant on it. Eleven million ants voted to give it to you. One voted no, just to see if it could.',
    bugs:['leafcutter','armyant','antqueen','bullet','weaver','aphid','springtail','lacewing']},
};
