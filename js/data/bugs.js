'use strict';
// ─────────────────────────────────────────────────────────────
// bugs.js — the 100-species Bugdex (and its extra pages), types, levels and bug instances.
// Every species is a real animal except the COSMIC ones.
// Art lives in js/art/bugs*.js, moves and learnsets in js/data/moves.js.
// ─────────────────────────────────────────────────────────────
/** The chart. Every type beats two others, loses to two and is even with one, and each win has a reason a child can repeat.
 *  The three starters make a loop: AQUATIC > FLYING > BEETLE > AQUATIC. Strong attacks do ×1.5, attacks into your own weakness ×0.7.
 *  tools/logic.js checks all of this. */
const TYPES={
  BEETLE:{col:'#b0703a',blurb:'armor, jaws and stubbornness',why:{AQUATIC:'Waterproof. Splash it all you like.',MOLD:'Beetles eat mushrooms for breakfast.'}},
  FLYING:{col:'#6f94e0',blurb:'wings, wind and light',why:{BEETLE:"Armor can't hit what it can't reach.",COSMIC:"There's no wind in space. They hate wind."}},
  AQUATIC:{col:'#2f86c8',blurb:'anything that lives on or under water',why:{FLYING:"Wet wings don't work.",VENOM:'Venom washes right off.'}},
  MOLD:{col:'#8c5aa8',blurb:'soil, silk, slime and pretending to be a plant',why:{AQUATIC:'Mold loves the damp.',COSMIC:'Nobody from space is ready for Earth germs.'}},
  VENOM:{col:'#b8485a',blurb:'stings, fangs and bad moods',why:{FLYING:'Thin wings, sharp stings.',MOLD:'Poison kills mold. Ask any bathroom.'}},
  COSMIC:{col:'#3aa894',blurb:'not from around here',why:{BEETLE:"Armor doesn't stop a laser.",VENOM:"You can't poison something with no blood."}},
};
for(const t in TYPES){TYPES[t].strong=Object.keys(TYPES[t].why);TYPES[t].weak=Object.keys(TYPES).filter(a=>t in TYPES[a].why);}
function typeMult(atk,def){if(!atk||!TYPES[atk]||!TYPES[def])return 1;if(TYPES[atk].strong.includes(def))return 1.5;if(TYPES[def].strong.includes(atk))return .7;return 1;}

// id:[name,type,hp,atk,def,spd,{evo:[level,id], home, rare}]
const _D={
  ambush:['AMBUSH BUG','BEETLE',70,85,65,45,{home:'Mossy Woods',starter:1}],
  firefly:['FIREFLY','FLYING',55,75,50,85,{home:'Mossy Woods',starter:1}],
  strider:['WATER STRIDER','AQUATIC',55,65,60,90,{home:'Murky Pond',starter:1}],
  stag:['STAG BEETLE','BEETLE',75,85,80,40,{home:'Mossy Woods'}],
  bee:['BUMBLEBEE','FLYING',65,70,60,65,{home:'Mossy Woods'}],
  stinkbug:['STINK BUG','BEETLE',65,60,70,50,{home:'Mossy Woods'}],
  worm:['EARTHWORM','MOLD',90,55,55,35,{home:'Mossy Woods'}],
  cricket:['FIELD CRICKET','FLYING',50,55,50,80,{home:'Mossy Woods'}],
  ladylarva:['LADYBUG LARVA','BEETLE',45,50,45,50,{home:'Mossy Woods',evo:[9,'ladybug']}],
  ladybug:['LADYBUG','BEETLE',65,70,75,75,{home:'Mossy Woods'}],
  cocoon:['CHRYSALIS','MOLD',50,20,95,5,{home:'Fruit trees',evo:[7,'monarch']}],
  monarch:['MONARCH','FLYING',65,85,60,100,{home:'Grows from a chrysalis'}],
  silkworm:['SILKWORM','MOLD',45,35,45,30,{home:'Mulberry trees',evo:[12,'silkcocoon']}],
  silkcocoon:['SILK COCOON','MOLD',50,20,100,5,{home:'Grows from a silkworm',evo:[17,'silkmoth']}],
  silkmoth:['SILK MOTH','FLYING',70,70,65,85,{home:'Grows from a silk cocoon'}],
  pillbug:['PILLBUG','BEETLE',60,45,100,30,{home:'A gift'}],
  waterbug:['GIANT WATER BUG','AQUATIC',80,90,70,50,{home:'Murky Pond'}],
  backswim:['BACKSWIMMER','AQUATIC',55,65,55,80,{home:'Murky Pond'}],
  larva:['DRAGONFLY NYMPH','AQUATIC',60,80,60,55,{home:'Murky Pond',evo:[26,'dragonfly']}],
  dragonfly:['GREEN DARNER','FLYING',70,95,60,110,{home:'Grows from a nymph'}],
  mosquito:['MOSQUITO LARVA','AQUATIC',40,40,35,70,{home:'Pond weeds',evo:[16,'mosquitoad']}],
  mosquitoad:['MOSQUITO','VENOM',55,75,45,95,{home:'Grows from a larva'}],
  boatman:['WATER BOATMAN','AQUATIC',55,65,55,75,{home:'Murky Pond'}],
  diver:['DIVING BEETLE','AQUATIC',70,80,75,55,{home:'Murky Pond'}],
  whirligig:['WHIRLIGIG BEETLE','AQUATIC',50,60,60,105,{home:'Murky Pond'}],
  raft:['RAFT SPIDER','AQUATIC',65,80,55,80,{home:'Lilyport'}],
  caddis:['CADDISFLY LARVA','AQUATIC',50,45,95,25,{home:'Lilyport'}],
  carrion:['CARRION BEETLE','BEETLE',75,80,80,40,{home:'Mushroom Hollow'}],
  slug:['GARDEN SLUG','MOLD',80,55,70,25,{home:'Mushroom Hollow'}],
  shroomfly:['FUNGUS GNAT','MOLD',45,65,45,90,{home:'Mushroom Hollow'}],
  fungus:['FUNGUS BEETLE','MOLD',70,75,70,55,{home:'Mushroom Hollow'}],
  mayfly:['MAYFLY','FLYING',35,90,35,110,{home:'Mushroom Hollow'}],
  millipede:['MILLIPEDE','MOLD',75,60,90,30,{home:'Mushroom Hollow'}],
  grub:['BEETLE GRUB','BEETLE',65,40,60,20,{home:'Mushroom Hollow',evo:[30,'hercules']}],
  hercules:['HERCULES BEETLE','BEETLE',95,110,95,45,{home:'Grows from a grub'}],
  glowworm:['GLOWWORM','MOLD',75,85,65,45,{home:'The Underroot'}],
  cicada:['CICADA','FLYING',65,75,65,75,{home:'High, High, High'}],
  tentcat:['TENT CATERPILLAR','MOLD',70,60,75,30,{home:'High, High, High'}],
  elephant:['ELEPHANT BEETLE','BEETLE',95,95,90,30,{home:'High, High, High'}],
  luna:['LUNA MOTH','FLYING',70,80,60,90,{home:'High, High, High'}],
  atlas:['ATLAS MOTH','FLYING',90,85,70,60,{home:'High, High, High'}],
  orchid:['ORCHID MANTIS','MOLD',60,95,60,75,{home:'High, High, High',rare:1}],
  treehopper:['THORN TREEHOPPER','BEETLE',55,70,85,70,{home:'High, High, High'}],
  honeybee:['HONEYBEE','FLYING',60,65,60,80,{home:'The Hive'}],
  yellowjacket:['YELLOW JACKET','VENOM',60,85,55,85,{home:'Hive Meadow'}],
  hornet:['HORNET','VENOM',75,95,65,75,{home:'Hive Meadow'}],
  queenbee:['QUEEN BEE','FLYING',95,95,90,70,{home:'The Hive',rare:2}],
  crabspider:['CRAB SPIDER','VENOM',60,80,65,55,{home:'Hive Meadow'}],
  hawkmoth:['HAWK MOTH','FLYING',60,75,50,115,{home:'Hive Meadow'}],
  dlocust:['DESERT LOCUST','FLYING',60,75,55,90,{home:'The Wreckage'}],
  velvetant:['VELVET ANT','VENOM',70,90,85,60,{home:'The Wreckage'}],
  darkbeetle:['DARKLING BEETLE','BEETLE',75,65,100,35,{home:'The Wreckage'}],
  desertant:['DESERT ANT','VENOM',50,75,60,100,{home:'The Wreckage'}],
  antlion:['ANTLION','MOLD',75,95,70,40,{home:'Antlion Pit',evo:[36,'antlionfly']}],
  antlionfly:['ANTLION LACEWING','FLYING',70,80,65,95,{home:'Grows from an antlion'}],
  scorpion:['DESERT SCORPION','VENOM',75,100,85,55,{home:"Joad's Rest"}],
  scarab:['DUNG BEETLE','BEETLE',80,85,85,55,{home:"Joad's Rest"}],
  camelspider:['CAMEL SPIDER','VENOM',70,95,55,105,{home:'Antlion Pit'}],
  jewel:['JEWEL BEETLE','BEETLE',60,70,90,70,{home:"Joad's Rest",rare:1}],
  cockroach:['COCKROACH','BEETLE',85,60,70,95,{home:'Mushi City'}],
  silverfish:['SILVERFISH','MOLD',60,65,60,115,{home:'Mushi City'}],
  housefly:['HOUSE FLY','FLYING',50,55,45,110,{home:'Mushi City'}],
  jumper:['JUMPING SPIDER','VENOM',55,85,50,105,{home:'Neon Row'}],
  termite:['TERMITE','MOLD',60,65,65,45,{home:'Mushi City'}],
  clothesmoth:['CLOTHES MOTH','FLYING',55,60,55,80,{home:'Neon Row'}],
  bedbug:['BED BUG','VENOM',50,65,55,50,{home:'SWATCO Tower'}],
  drainfly:['DRAIN FLY','AQUATIC',60,70,60,85,{home:'Mushi City'}],
  rhino:['RHINOCEROS BEETLE','BEETLE',90,100,90,45,{home:'The Bug Dome',rare:1}],
  centipede:['HOUSE CENTIPEDE','VENOM',60,80,55,120,{home:'SWATCO Tower'}],
  leafcutter:['LEAFCUTTER ANT','MOLD',55,75,60,65,{home:'Formica'}],
  armyant:['ARMY ANT','VENOM',65,90,60,80,{home:'The Undergrass'}],
  bullet:['BULLET ANT','VENOM',75,115,75,60,{home:'The Undergrass',rare:1}],
  weaver:['WEAVER ANT','BEETLE',60,75,60,80,{home:'The Undergrass'}],
  antqueen:['ANT QUEEN','BEETLE',110,85,90,40,{home:'Formica',rare:2}],
  aphid:['APHID','MOLD',75,50,65,45,{home:'The Undergrass'}],
  lacewing:['GREEN LACEWING','FLYING',50,70,50,90,{home:'The Undergrass'}],
  springtail:['SPRINGTAIL','MOLD',50,70,50,130,{home:'Fungus Farm'}],
  stickbug:['WALKING STICK','MOLD',70,50,75,30,{home:'The Undergrass'}],
  mantis:['PRAYING MANTIS','BEETLE',70,115,65,90,{home:'The Undergrass',rare:1}],
  weevil:['GIRAFFE WEEVIL','BEETLE',60,80,70,60,{home:'The Undergrass'}],
  bombardier:['BOMBARDIER BEETLE','VENOM',65,95,75,70,{home:'The Undergrass'}],
  watchbeetle:['DEATHWATCH BEETLE','BEETLE',60,70,80,50,{home:'The Underroot'}],
  trapdoor:['TRAPDOOR SPIDER','VENOM',80,95,85,40,{home:'The Underroot'}],
  molecricket:['MOLE CRICKET','BEETLE',75,85,80,55,{home:'The Underroot'}],
  velvetworm:['VELVET WORM','MOLD',80,75,60,45,{home:'The Underroot'}],
  isopod:['GIANT ISOPOD','AQUATIC',110,70,120,20,{home:'Addressed to the sea',rare:2}],
  tardigrade:['WATER BEAR','AQUATIC',120,50,120,10,{home:'The Moon. Also everywhere'}],
  radiocockroach:['RADIO COCKROACH','COSMIC',85,95,80,55,{home:'The Ship'}],
  cyberant:['CYBER ANT','COSMIC',75,110,75,85,{home:'The Ship'}],
  fruitfly:['VOID FRUIT FLY','COSMIC',60,80,50,125,{home:'The Ship'}],
  igbean:['I.G. BEAN','COSMIC',50,20,90,10,{home:'The Ship',evo:[34,'beanmoth']}],
  beanmoth:['BEAN MOTH','COSMIC',75,95,60,105,{home:'Hatches from an I.G. Bean'}],
  quietmite:['QUIET MITE','COSMIC',50,60,60,70,{home:'Inside the Quiet'}],
  nullmoth:['NULL MOTH','COSMIC',90,105,70,95,{home:'Inside the Quiet',rare:1}],
  stamptick:['POSTAGE TICK','COSMIC',60,75,85,60,{home:'Universal Depot'}],
  mimic:['PARCEL MIMIC','COSMIC',85,90,95,40,{home:'Universal Depot'}],
  cometfly:['COMET FLY','COSMIC',65,85,55,120,{home:'The Moon'}],
  holebeetle:['BLACK HOLE BEETLE','COSMIC',90,100,100,40,{home:'The Moon',rare:1}],
  redtape:['RED TAPEWORM','COSMIC',120,90,90,60,{home:'The Returns Department',rare:2}],
  king:['KING OF THE BUGS','BEETLE',130,130,150,80,{home:'He was with you all along',rare:3}],
};
const BUGS=Object.create(null);   // nothing is in it but bugs: a made-up one called 'constructor' in a save code has to be unknown
const DEX=Object.keys(_D);
const _addBug=(id,no,[name,type,hp,atk,def,spd,o])=>{BUGS[id]=Object.assign({id,no,name,type,base:{hp,atk,def,spd}},o);};
DEX.forEach((id,i)=>_addBug(id,i+1,_D[id]));
/** Extra pages at the back of the Bugdex. They stay out of the count until `when()` says so: [{ids,when}], see dexSync(). */
const DEX_EXTRA=[];
/** The twelve you can only get with a crumb on a line (world/fishing.js). They join the Bugdex with the rod. */
const _W={
  waterscorpion:['WATER SCORPION','AQUATIC',65,75,65,45,{home:'Murky Pond, on a line'}],
  glassworm:['GLASSWORM','AQUATIC',60,70,50,90,{home:'Mossy Woods, on a line'}],
  bellspider:['DIVING BELL SPIDER','VENOM',65,85,70,75,{home:'Lilyport, on a line',rare:1}],
  hellgrammite:['HELLGRAMMITE','AQUATIC',60,70,65,30,{home:'Lilyport, on a line',evo:[24,'dobsonfly']}],
  dobsonfly:['DOBSONFLY','FLYING',75,95,65,70,{home:'Grows from a hellgrammite'}],
  rattail:['RAT-TAILED MAGGOT','MOLD',60,40,60,30,{home:'Mushi City, on a line',evo:[36,'dronefly']}],
  dronefly:['DRONE FLY','FLYING',65,80,60,105,{home:'Grows from a rat-tailed maggot'}],
  moneyspider:['MONEY SPIDER','FLYING',55,75,55,115,{home:'High, High, High, on a line'}],
  tigerbeetle:['TIGER BEETLE','BEETLE',60,100,50,135,{home:'Antlion Pit, on a line',rare:1}],
  fairyshrimp:['FAIRY SHRIMP','AQUATIC',60,75,55,100,{home:"Joad's Rest, on a line"}],
  waterflea:['WATER FLEA','AQUATIC',65,65,60,105,{home:'The Undergrass, on a line'}],
  horseshoe:['HORSESHOE CRAB','AQUATIC',105,70,120,20,{home:'Lilyport. It was here first',rare:2}],
};
const WATER_BUGS=Object.keys(_W);WATER_BUGS.forEach((id,i)=>_addBug(id,DEX.length+1+i,_W[id]));
/** Put exactly the pages in the Bugdex that belong there now, in order of number. Cheap: call it whenever something may have changed. */
function dexSync(){for(const g of DEX_EXTRA){const on=g.when();for(const id of g.ids){const i=DEX.indexOf(id);if(on&&i<0){let k=DEX.length;while(k>0&&BUGS[DEX[k-1]].no>BUGS[id].no)k--;DEX.splice(k,0,id);}else if(!on&&i>=0)DEX.splice(i,1);}}}

const MAX_LV=100,PARTY_MAX=6;
const xpNext=lv=>Math.round(6+lv*lv*.62+lv*4);                 // XP from lv to lv+1
const instar=b=>(b.lv>=20?1:0)+(b.lv>=40?1:0);                 // moults: every bug grows at 20 and 40 (your first bug grows most, so it never has to be left behind)
/** Real stats for an instance (or {id,lv}). Kin gives a small friendship bonus. */
function statsOf(b){const s=BUGS[b.id].base,L=b.lv,m=1+instar(b)*(BUGS[b.id].starter?.12:.05)+(b.gold?.05:0),iv=b.iv||{};const f=k=>Math.floor((s[k]+(iv[k]||0))*2*L/100*m);
  return{hp:f('hp')+L+10,atk:f('atk')+5,def:f('def')+5,spd:f('spd')+5};}
/** Make a bug instance (plain JSON, safe to save). o:{gold,nick,moves,hp,met} */
function newBug(id,lv,o={}){if(!BUGS[id]){console.warn('unknown bug',id);id='stag';}const iv={};for(const k of['hp','atk','def','spd'])iv[k]=rint(0,12);
  const b={uid:G.uid++,id,lv:clamp(lv|0,1,MAX_LV),xp:0,nick:o.nick||null,gold:!!o.gold,iv,moves:(o.moves||movesAt(id,lv)).slice(0,4),met:o.met||'',kin:o.kin||0,status:null};b.hp=o.hp===undefined?statsOf(b).hp:o.hp;if(o.key)b.key=o.key;return b;}
const bugName=b=>b.nick||BUGS[b.id].name;
/** What a move is worth on average, for deciding which ones a bug would never forget. */
const moveWorth=(n,type)=>{const m=MOVES[n],f=m.fxt;return m.p*m.acc/100*(f.multi?(f.multi[0]+f.multi[1])/2:1)*(f.charge||f.recharge?.55:1)*(m.t===type?1.15:1);};
/** Moves a species knows at a level: the last four it would have learned, except that nobody forgets their best attack. */
function movesAt(id,lv){
  const l=(typeof LEARN!=='undefined'&&LEARN[id])||[[1,'Bite']],type=BUGS[id].type,all=[...new Set((l.some(e=>e[0]<=lv)?l.filter(e=>e[0]<=lv):[l[0]]).map(e=>e[1]))],kit=all.slice(-4);
  const best=all.slice().sort((a,b)=>moveWorth(b,type)-moveWorth(a,type))[0];
  if(best&&!kit.includes(best)){const weakest=kit.filter(n=>MOVES[n].p).sort((a,b)=>moveWorth(a,type)-moveWorth(b,type))[0]||kit[0];kit[kit.indexOf(weakest)]=best;}
  return kit;
}
/** Add to party (or the box if full). Marks the dex. Returns 'party' | 'box'. */
function gainBug(b){markSeen(b.id);G.caught[b.id]=(G.caught[b.id]||0)+1;if(b.gold)G.stats.golden++;if(G.party.length<PARTY_MAX){G.party.push(b);return'party';}G.box.push(b);return'box';}
const markSeen=id=>{G.seen[id]=(G.seen[id]||0)+1;};
function healParty(){for(const b of G.party){b.hp=statsOf(b).hp;b.status=null;}}
const partyAlive=()=>G.party.some(b=>b.hp>0);
const partyLevel=()=>G.party.length?Math.max(...G.party.map(b=>b.lv)):5;
/** Give XP. Returns {levels, learned:[moves], evo:id|null, moult:bool}. Battle and scripts both use it. */
function giveXP(b,n){const r={levels:0,learned:[],evo:null,moult:false,from:b.lv};if(b.lv>=MAX_LV)return r;b.xp+=Math.round(n);const i0=instar(b);
  while(b.lv<MAX_LV&&b.xp>=xpNext(b.lv)){const h0=statsOf(b).hp;b.xp-=xpNext(b.lv);b.lv++;r.levels++;if(b.hp>0)b.hp+=statsOf(b).hp-h0;for(const[l,m]of(LEARN[b.id]||[]))if(l===b.lv&&!b.moves.includes(m))r.learned.push(m);}
  r.moult=instar(b)>i0;const e=BUGS[b.id].evo;if(r.levels&&e&&b.lv>=e[0]&&b.hp>0)r.evo=e[1];return r;}
