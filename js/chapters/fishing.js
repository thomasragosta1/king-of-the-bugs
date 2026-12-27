'use strict';
// ─────────────────────────────────────────────────────────────
// fishing.js — every water in the game: what lives in it, what else is lying on the bottom, and how each animal holds on
// to a crumb. The casting itself is world/fishing.js. Levels follow the wild bugs of the same map.
//   weight 8 and up: you will meet it.   3 to 6: now and then.   below 3: rare, and more likely after a few good pulls in a row.
// No table on purpose: hollow_past (a memory, and you are six) and everywhere (you are a pillbug).
// Wherever the story is in a hurry (a race, a chase, a burning ship), `if` puts the rod away.
// ─────────────────────────────────────────────────────────────

// ── how they hold on: "A *WATER SCORPION*, 19 mm! It …" All of it is true, or as true as a crumb allows ──
Object.assign(GRABS,{
  strider:'has the crumb in its two short front legs. The other four are for standing on *water*',
  waterbug:'has the crumb hugged tight in both front legs, and now it\'s looking at your *toes*',
  backswim:'is holding the crumb upside down, and it thinks *you\'re* the wrong way up',
  larva:'shot its bottom lip out, grabbed the crumb with it, and is pulling it back in',
  mosquito:'has two little brushes for a mouth, and it won\'t stop brushing the crumb',
  boatman:'has front feet like two little spoons, and both of them are stuck in the crumb',
  diver:'bit the crumb and held on. It packed its own bubble of air, so it can wait',
  whirligig:'has the crumb in its long front legs, and it\'s still swimming in circles with it',
  raft:'felt the crumb wobble, ran across the water, and jumped on it with all eight legs',
  caddis:'has six legs around the crumb, and two hooks at the back holding on to its *house*',
  drainfly:'is sitting on top of the crumb, completely dry, as if it were a *boat*',
  mayfly:'is hugging the crumb. It can\'t eat it, because it has no mouth. It just likes *hugging*',
  isopod:'has all fourteen legs around the crumb, and it\'s in no hurry to eat it',
  tardigrade:'has eight stubby legs around one tiny corner of the crumb, with claws on every foot',
  waterscorpion:'has the crumb in both arms, and its snorkel is still sticking up',
  glassworm:'caught the crumb with its feelers, and you can see the first bite going *down*',
  bellspider:'has the crumb in its front legs, and it brought its bubble of air up with it',
  hellgrammite:'has the crumb in its jaws and a pebble in its back hooks, and it\'s keeping both',
  rattail:'is holding on with seven pairs of stubby little feet, and its snorkel came along behind',
  moneyspider:'tied itself to the crumb with a silk thread, in case one of you lets go',
  tigerbeetle:'ran so fast that it couldn\'t see, bit the first thing it hit, and that was the crumb',
  fairyshrimp:'is swimming on its back, with 22 legs around the crumb',
  waterflea:'has the crumb tucked into its see-through shell, so you can watch it being eaten',
  horseshoe:'is chewing the crumb with the tops of its legs, because that\'s where its teeth are',
  antlion:'has its jaws shut on the crumb, and it\'s walking home with it, *backward*',
  scorpion:'has the crumb in both claws, and its tail hasn\'t decided yet',
  trapdoor:'popped its door open, grabbed the crumb, and is trying to shut the door again',
  camelspider:'is sawing the crumb in half with two pairs of jaws, and it won\'t stop for you',
  molecricket:'is holding the crumb with two front feet shaped like shovels',
  darkbeetle:'has the crumb in its jaws and its bottom in the air. That bottom is *loaded*',
  desertant:'has the crumb in its jaws, and it has already turned around to carry it home',
  scarab:'is standing on its front legs, rolling the crumb away with its back ones',
  springtail:'is stuck to the crumb with a sticky little tube on its tummy',
  cockroach:'was holding its *breath* down there. It can do that for half an hour. Now it\'s holding your crumb',
  ladybug:'has six sticky feet on the crumb, and it\'s already climbing to the top of it',
  worm:'has one end of the crumb. The other end of the *worm* is still down there, holding on',
});

/** From the size of an ant, it looks different */
{const far=GRABS.waterflea;Object.defineProperty(GRABS,'waterflea',{enumerable:true,configurable:true,get:()=>World.map&&(WATERS[World.map.id]||{}).big?'has the crumb tucked into its see-through shell. From down here, it\'s as big as a *dog*':far});}

/** Not while the race is on: the pond is full of boats and everybody is waiting for you */
const noRace=()=>G.quest!=='c2_race',noVan=()=>G.quest!=='c8_chase';

// ═════════════ THE WOODS AND THE POND ═════════════
defWater('mossywoods',{lv:[4,7],bugs:[['strider',9],['backswim',6],['boatman',6],['glassworm',6],['caddis',3],['larva',1.5,null,[6,7]]],
  things:[['boot_left',4],['can',3],['hook',3],['spoon',2],['sock',2],['key_rusty',1.5],['chest',.7]],items:[['berry',9],['leafwrap',3],['silknet',2],['shinyrock',.3]]});
// The brook and the pond in the middle of the village. The ship parks in it later. Nobody in the water minds
defWater('mosswick',{lv:[5,7],bugs:[['strider',8],['boatman',8],['whirligig',5],['caddis',4],['mosquito',3],['waterscorpion',1.5,null,[6,8]]],
  things:[['spoon',4],['coin_wish',3],['sock',3],['boot_left',2],['can',2],['key_rusty',2],['umbrella',2],['chest',.7]],items:[['berry',9],['silknet',2],['leafwrap',2],['shinyrock',.3]]});
defWater('murkypond',{if:noRace,lv:[9,12],bugs:[['waterscorpion',8],['backswim',7],['boatman',7],['mosquito',5],['whirligig',4],['waterbug',4,null,[10,12]],['larva',4,null,[10,12]],['diver',2.5,'c2_raced',[12,14]],['bellspider',1.5,null,[11,13]]],
  things:[['crown_paper',5],['bottle_letter',5],['hook',3],['glasses',2],['tooth_mug',2],['phone_old',2],['boot_right',2],['boot_left',1.5],['can',1.5],['chest',.7]],items:[['berry',8],['silknet',3],['leafwrap',3],['scrap',1],['shinyrock',.3]]});
// Salt on one side, river on the other. The spiders' bells hang under the piers. Once in a long while: the Big One
defWater('lilyport',{if:noRace,lv:[10,13],bugs:[['hellgrammite',8],['caddis',7],['raft',6],['whirligig',5],['bellspider',2.8],['moneyspider',2,null,[12,14]],['diver',2,'c2_raced',[12,14]],['isopod',1,()=>flag('gameDone')&&flag('po_pc_done'),[40,44]]],
  things:[['hook',5],['bottle_letter',3],['can',2],['umbrella',2],['sock',2],['coin_wish',2],['phone_old',1.5],['boot_right',1.5],['key_rusty',1.5]],items:[['berry',7],['silknet',4],['scrap',1.5],['shinyrock',.3]],
  special:()=>typeof bigOne==='function'?bigOne():null});
defWater('lily_boats',{if:noRace,lv:[10,13],bugs:[['raft',8],['caddis',6],['strider',6],['hellgrammite',4],['bellspider',2.8]],
  things:[['sock',5],['tooth_mug',3],['hook',3],['bottle_letter',2],['glasses',1.5]],items:[['berry',7],['silknet',4],['coffee',2]]});

// ═════════════ THE HOLLOW, THE CLOUDS, THE MEADOW ═════════════
// Still, dark, and everything in it is half asleep. Not on the night Iris walks to the clearing
defWater('hollow',{if:()=>!(questReached('c3_clear')&&!flag('c3_done')),bg:'hollow',lv:[12,15],bugs:[['mayfly',8],['springtail',7],['mosquito',6],['glassworm',5],['backswim',4],['larva',2.8,null,[13,16]],['waterscorpion',2]],
  things:[['sock',5],['hook',3],['umbrella',2],['boot_right',2],['spoon',1]],items:[['berry',7],['honey',1.5],['silknet',3],['shinyrock',.3]]});
defWater('high',{bg:'sky',lv:[16,19],bugs:[['backswim',8],['moneyspider',6],['whirligig',5],['strider',5],['fairyshrimp',2.5],['tardigrade',2]],
  things:[['umbrella',5],['sock',4]],items:[['berry',6],['honey',2],['silknet',3],['coffee',1]]});
// No water at all: the sky next to the long bridge. Spiders really do travel like this
defWater('high_edge',{map:'high',at:'off the long bridge',dry:true,bg:'sky',lv:[16,19],bugs:[['moneyspider',12],['ladybug',4],['springtail',4],['mayfly',2.5]],
  things:[['sock',4]]});
defWater('hivemeadow',{if:()=>G.quest!=='c5_night',bg:'meadow',lv:[20,23],bugs:[['whirligig',7],['hellgrammite',7],['strider',6],['mayfly',5],['larva',4],['raft',2.5],['waterbug',2]],
  things:[['can',4],['umbrella',3],['boot_right',3],['hook',2],['spoon',2]],items:[['honey',5],['berry',4],['nectar',.6],['honeynet',1],['shinyrock',.4]]});
// The park only when it is empty: inside a visit you catch with park nets, on the park's clock
defWater('safaripark',{if:()=>!MAPS.safaripark.nocompanion&&!flag('saf_on'),lv:[22,24],bugs:[['whirligig',6],['waterscorpion',5],['diver',5],['raft',4],['hellgrammite',4],['bellspider',2.5],['waterbug',2]],
  things:[['hook',4],['umbrella',3],['can',2],['sock',2],['boot_left',2]],items:[['honey',4],['silknet',3],['honeynet',1]]});
Object.defineProperty(WATERS.safaripark,'lv',{enumerable:true,get(){const l=clamp((G&&G.party.length?partyLevel():24)-2,22,46);return[l,l+2];}});

// ═════════════ THE SHIP AND THE DESERT ═════════════
// Two puddles in the crate marked ONE FERN. Everything in them came as an egg, and waited
defWater('shiphold',{if:()=>G.quest!=='c6_home',bg:'ship',lv:[25,27],bugs:[['fairyshrimp',8],['waterflea',6],['springtail',5],['mosquito',4],['tardigrade',2.8]],
  things:[['sock',4],['umbrella',3],['can',2]],items:[['silknet',3],['honey',3],['scrap',2],['shinyrock',.4]]});
defWater('joadsrest',{bg:'desert',lv:[28,31],bugs:[['fairyshrimp',12],['backswim',5],['strider',4],['larva',4],['waterbug',2.5],['diver',2]],
  things:[['can',4],['sock',3],['umbrella',3]],items:[['honey',5],['sugarwater',.6],['honeynet',1],['shinyrock',.4]]});
// Holes in the sand, one little funnel at a time: see fi_hole below
defWater('antlionpit',{dry:true,bg:'pit',lv:[28,31],bugs:[['antlion',10],['tigerbeetle',7],['darkbeetle',5],['scorpion',3],['trapdoor',2]],
  things:[['sock',4],['can',3]],items:[['scrap',3],['honey',3],['shinyrock',.5]]});
defWater('wreckage',{dry:true,bg:'desert',lv:[28,31],bugs:[['desertant',8],['antlion',7],['darkbeetle',5],['tigerbeetle',4],['camelspider',2]],
  things:[['can',4],['swatter',3],['sock',2]],items:[['scrap',4],['honey',3],['shinyrock',.5]]});
defWater('joadsrest_sand',{map:'joadsrest',dry:true,bg:'desert',lv:[28,31],bugs:[['scorpion',7],['scarab',6],['antlion',6],['tigerbeetle',4],['trapdoor',2]],
  things:[['sock',4],['can',3],['spoon',1]],items:[['scrap',2],['honey',4],['shinyrock',.5]]});

// ═════════════ MUSHI CITY ═════════════
defWater('mushicity',{if:noVan,bg:'city',lv:[31,34],bugs:[['rattail',11],['drainfly',7],['mosquito',5],['cockroach',4],['whirligig',3],['waterbug',2]],
  things:[['swatter',5],['umbrella',5],['can',3],['sock',2]],items:[['honey',4],['coffee',3],['scrap',2],['honeynet',1],['shinyrock',.4]]});
defWater('neonrow',{if:noVan,bg:'neon',lv:[31,35],bugs:[['drainfly',9],['rattail',7],['cockroach',6],['mosquito',4],['diver',2.5]],
  things:[['can',4],['swatter',4],['umbrella',4],['sock',2]],items:[['coffee',4],['honey',3],['scrap',2],['honeynet',1],['shinyrock',.4]]});
// The pool with the big statue. You are not supposed to be in here, so not before the tower is behind you
defWater('swatlobby',{if:()=>questReached('c10'),still:'They scrub this pool every night, with *toothbrushes*. Nothing lives in it.'});
// The pond in the glasshouse. What lives here lived in jars, until somebody pulled the lever
defWater('swatlabs',{if:()=>questPast('c9_lever'),bg:'lab',lv:[36,39],bugs:[['waterflea',9],['mosquito',6],['glassworm',5],['larva',4],['rattail',4],['tardigrade',2.5]],
  things:[['swatter',7],['umbrella',2],['sock',2]],items:[['honey',4],['coffee',3],['honeynet',1.5],['growjelly',.15]]});

// ═════════════ SMALL ═════════════
// You are as big as an ant. The water fleas are as big as dogs, and everything has to be hauled out
defWater('undergrass',{big:4,bg:'grass',lv:[39,42],bugs:[['waterflea',12],['mosquito',6],['springtail',5],['backswim',4],['waterscorpion',2.5],['tardigrade',2]],
  things:[['hook',4],['coin_wish',2]],items:[['honey',4],['honeynet',2],['sugarwater',.6],['shinyrock',.4]]});
defWater('fungusfarm',{big:4,bg:'ant',lv:[41,43],bugs:[['springtail',10],['waterflea',7],['glassworm',5],['caddis',4],['moneyspider',2.5],['tardigrade',2]],
  things:[['hook',4],['coin_wish',2]],items:[['honey',4],['leafwrap',3],['honeynet',1.5],['shinyrock',.4]]});
defWater('armycamp',{big:4,dry:true,bg:'grass',lv:[42,45],bugs:[['antlion',10],['tigerbeetle',6],['molecricket',5],['worm',3],['trapdoor',2]],
  things:[['hook',3]],items:[['honey',4],['scrap',3],['shinyrock',.5]]});
// The bottom of the wishing well. Everybody's pennies are down here with you
defWater('wishwell',{big:4,bg:'pond',lv:[43,46],bugs:[['glassworm',8],['tardigrade',7],['waterflea',6],['caddis',4],['waterscorpion',2.5],['bellspider',2]],
  things:[['coin_wish',12],['hook',2]],items:[['honey',4],['honeynet',2],['shinyrock',.4]]});

// ═════════════ THE QUIET ═════════════
defWater('quietvillage',{still:'You can see your crumb all the way down. It\'s the *only* thing in this pond.'});
defWater('quietaway',{still:'This is only the *top* of a pond. Your crumb went through it and landed on the *floor*.'});

// ═════════════ HOLES IN THE SAND, AND ONE IN THE SKY ═════════════
/** Cast at an object instead of at water. If you are standing on it, you step off it first, and not into running sand if there is anywhere else */
async function castInto(s,o,opt){const p=World.player,m=World.map,on=(x,y)=>x>=o.x&&x<o.x+o.w&&y>=o.y&&y<o.y+o.h;
  if(on(p.x,p.y)){let to=null;for(const d of[OPP[p.dir],...DIRN]){let x=p.x,y=p.y;do{x+=DIRS[d][0];y+=DIRS[d][1];}while(on(x,y)&&World.free(x,y,p,d));if(!on(x,y)&&World.free(x,y,p,d)){const runs=m.pit&&m.pit.carries(x,y);if(!runs||!to)to=[x,y];if(!runs)break;}}if(!to)return;await s.walk('player',to);}
  Fish.goTo=null;const nx=clamp(p.x,o.x,o.x+o.w-1),ny=clamp(p.y,o.y,o.y+o.h-1);await s.fish(Object.assign({at:{x:o.x+(o.w-1)/2,y:o.y+(o.h-1)/2,d:dirTo(p.x,p.y,nx,ny)},mine:true},opt));if(Fish.goTo&&World.map===m)World.tapTo(Fish.goTo);}
/** Not from the back of a camel: up there you are part of the camel, and the crumb wouldn't reach */
const canCast=()=>Fish.has()&&!World.player.hidden,castLabel={get:()=>canCast()?'Cast':'Look',enumerable:true,configurable:true};
/** ['fi_hole',x,y,{water:'antlionpit'}] or, seen from the size of an ant, ['fi_hole2',x,y,{…}] */
function sandHole(id,w,h,pw,ph,c,text){const cx=pw/2,cy=ph/2+.5,rx=pw/2-1.5,ry=ph/2-1.5,z=pw/22,S=ramp(c[1]);
  defObj(id,Object.defineProperty({w,h,flat:true,solid:false,size:[pw,ph],frames:14,fps:3,
    art(p,o,seed,f){const in_=(a,b,q,l)=>p.ell(cx+a*z,cy+b*z,Math.max(1.4,rx-q*z),Math.max(.9,ry-q*.74*z),l);
      in_(0,.4,0,S[1]);in_(0,-.2,.2,c[0]);in_(.5,.5,1.8,S[3]);in_(.4,.9,3.4,S[2]);in_(.2,1.2,5,S[1]);in_(0,1.6,6.6,'#43261a');
      for(const[a,b]of[[-1,.45],[.92,-.7],[1.02,.4],[-.72,-.84]])p.rect(Math.round(cx+a*rx),Math.round(cy+b*ry),Math.ceil(z),1,c[0]);   // crumbs of sand on the rim
      const k=f-2;if(k>=0&&k<4)for(const[i,v]of[[0,1.1],[1,.7]]){const u=(k+1)/4;p.rect(Math.round(cx+(2+i*2.4)*z*u*2),Math.round(cy-Math.sin(u*Math.PI)*ry*v),Math.ceil(z),Math.ceil(z),i?S[2]:'#fff4d0');}},   // somebody down there is throwing sand out
    talk:async(s,o)=>canCast()?castInto(s,o,{dry:true,water:WATERS[o.o.water]}):s.read(text)},'label',castLabel));}
sandHole('fi_hole',1,1,22,17,['#fbeabc','#d89c58'],'A neat little funnel in the sand. Somebody is waiting at the *bottom* of it.');
sandHole('fi_hole2',2,2,40,31,['#e0b88c','#b47c50'],'A funnel in the sand, as big as a *bathtub*. The ants all walk around it.');
/** Silver threads going up past the edge of a cloud, each with a very small passenger */
defObj('fi_threads',Object.defineProperty({w:1,h:1,solid:true,
  draw(g,x,y,t){g.save();g.lineCap='round';for(let i=0;i<6;i++){const T_=330,q=((t+i*143)%T_)/T_,bx=x-24+i*5.4+Math.sin(q*5+i*2)*4,by=y+12-q*66,a=Math.min(1,q*6,(1-q)*4),L=15+i%3*4;
      g.globalAlpha=a*.95;g.strokeStyle='#ffffff';g.lineWidth=.75;g.beginPath();g.moveTo(bx,by);for(let k=1;k<=6;k++)g.lineTo(bx+Math.sin(t*.05+i+k*.7)*k*.75,by-L*k/6);g.stroke();g.strokeStyle='#8c78c0';g.globalAlpha=a*.35;g.beginPath();g.moveTo(bx+1,by);for(let k=1;k<=6;k++)g.lineTo(bx+1+Math.sin(t*.05+i+k*.7)*k*.75,by-L*k/6);g.stroke();
      g.globalAlpha=a;const X_=Math.round(bx),Y_=Math.round(by);g.fillStyle='#30202c';g.fillRect(X_-1,Y_-1,3,2);g.fillRect(X_-2,Y_+((t>>4)&1),1,1);g.fillRect(X_+2,Y_+((t>>4)&1),1,1);}g.restore();},
  talk:async(s,o)=>canCast()?castInto(s,o,{dry:true,dust:'#ffffff',water:WATERS.high_edge}):s.read('Thin silver threads are floating up past the edge. There\'s a tiny *spider* on the end of each one.')},'label',castLabel));

extendMap('antlionpit',{objects:[[8,10],[29,13],[11,19],[28,32]].map(([x,y])=>['fi_hole',x,y,{water:'antlionpit'}])});
extendMap('wreckage',{objects:[[29,35],[19,52]].map(([x,y])=>['fi_hole',x,y,{water:'wreckage'}])});
extendMap('joadsrest',{objects:[[18,37],[39,38]].map(([x,y])=>['fi_hole',x,y,{water:'joadsrest_sand'}])});
extendMap('armycamp',{objects:[['fi_hole2',21,20,{water:'armycamp'}]]});
extendMap('high',{objects:[['fi_threads',29,45]]});
