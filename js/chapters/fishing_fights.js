'use strict';
// ─────────────────────────────────────────────────────────────
// fishing_fights.js — how every animal fights for its crumb, and how it swims before it has seen one. See world/fishfight.js.
//   way    circle · dive · jet · sleep · row · heavy (WAYS). It swims that way in the open, too, so you can tell them apart before they bite
//   leap   it jumps right out of the water when it is worn out · float: it can fly, or the wind has it, so the string goes up instead of down
//   say    what you see on the first bolt, until you have had one out for the first time. All of it is what they really do
//   v      how fast it swims about (0.42 if you leave it out)
// ─────────────────────────────────────────────────────────────
Object.assign(FIGHTS,{
  // round and round
  whirligig:{way:'circle',v:.75,say:'Off it spins!'},
  moneyspider:{way:'circle',float:true,say:'The wind has it!'},
  drainfly:{way:'circle',float:true,say:'It\'s trying to fly!'},
  ladybug:{way:'circle',float:true,say:'It\'s taking off!'},
  mayfly:{way:'circle',float:true,say:'Up and down, like a dance!'},
  // straight down, and up again for air
  diver:{way:'dive',v:.6,say:'Down it goes!'},
  waterbug:{way:'dive',say:'Down it goes!'},
  bellspider:{way:'dive',say:'Back to its bubble!'},
  cockroach:{way:'dive',v:.6,say:'It\'s holding its breath!'},
  horseshoe:{way:'dive',v:.3,say:'It\'s going home.'},
  // sit, and shoot off
  larva:{way:'jet',say:'Whoosh! Like a jet!'},
  strider:{way:'jet',leap:true,v:.6,say:'It\'s skating away!'},
  raft:{way:'jet',leap:true,say:'It\'s running on the water!'},
  springtail:{way:'jet',leap:true,say:'Boing!'},
  tigerbeetle:{way:'jet',say:'So fast!'},
  desertant:{way:'jet',say:'Straight home!'},
  camelspider:{way:'jet',say:'It\'s running!'},
  // nothing at all, and then everything at once
  waterscorpion:{way:'sleep',say:'It was only pretending!'},
  antlion:{way:'sleep',say:'It\'s walking backward!'},
  scorpion:{way:'sleep',say:'It was waiting!'},
  trapdoor:{way:'sleep',say:'It\'s shutting the door!'},
  // short strokes
  boatman:{way:'row',say:'It\'s rowing away!'},
  backswim:{way:'row',say:'Backstroke!'},
  mosquito:{way:'row',v:.35,say:'It\'s wriggling!'},
  glassworm:{way:'row',v:.3,say:'It\'s flicking away!'},
  fairyshrimp:{way:'row',say:'Off on twenty-two legs!'},
  waterflea:{way:'row',leap:true,say:'Hop! Hop!'},
  // they don't swim off. They hold on to the bottom
  caddis:{way:'heavy',say:'Its house is stuck!'},
  hellgrammite:{way:'heavy',say:'It\'s holding on to a rock!'},
  isopod:{way:'heavy',say:'It\'s digging in!'},
  tardigrade:{way:'heavy',v:.2,say:'Eight feet, all holding on!'},
  rattail:{way:'heavy',say:'Only its snorkel is up!'},
  worm:{way:'heavy',say:'The other end is holding on!'},
  scarab:{way:'heavy',say:'It won\'t let go of its ball!'},
  molecricket:{way:'heavy',say:'It\'s digging!'},
  darkbeetle:{way:'heavy',say:'It\'s standing on its head!'},
});
