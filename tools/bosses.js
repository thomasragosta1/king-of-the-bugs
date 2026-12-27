// tools/bosses.js — the eight badge fights, read straight from the chapters, for sim.js and logic.js.
// BADGES: where it is, the crest, its name, how many bugs it brings, whom its scripted moments belong to (in the order they stand there; one that has been cut is fine),
//   `was`, and a typical player on the day: the team that "story.js --play" really has at the door (for Margo a different one with each starter) and what's in the bag, a little less than the bot has, because it never eats anything.
//   was: the first bug of the team when the badge bosses still had three or four. How often you have lost is saved under that bug and its level (lostKey in js/story/script.js), so it stays first, or a player who is stuck loses the help.
// AGAIN: every other fight against one of the eight, and `l`, the lowest level it can have. LADDER in ch08b.js is read by who:. None may be weaker than the first one, only a goodbye (bye) may be short.
const fs=require('fs'),path=require('path');
const src=f=>fs.readFileSync(path.join(__dirname,'../js/chapters',f+'.js'),'utf8');
/** The {…} that starts at i, with strings in the way */
function braces(s,i){let d=0,q=null;for(let k=i;k<s.length;k++){const c=s[k];if(q){if(c==='\\')k++;else if(c===q)q=null;}else if(c==="'"||c==='"'||c==='`')q=c;else if('([{'.includes(c))d++;else if(')]}'.includes(c)&&!--d)return s.slice(i,k+1);}throw new Error('a bracket never closes');}
/** Source text of the options of the n-th fight against `name` in chapter file f */
function fightOf(f,name,n=0){const s=src(f);let i=-1;for(let k=0;k<=n;k++){i=s.indexOf(`s.battle({name:'${name}'`,i+1);if(i<0)throw new Error(`no fight against ${name} in ${f}.js`);}return braces(s,i+9);}
/** The team or teams in that text, one for each starter if it has three: [[id,level,{…}],…]. l stands for the level where a chapter works it out */
function teams(text,l=1){let i=text.indexOf('team:')+5;const three=text.startsWith('c1_fit(',i),e=three?text.slice(i,i+6)+braces(text,i+6):braces(text,i),r=new Function('l','c1_fit','return '+e)(l,(...a)=>a);return three?r:[r];}
/** The bug behind each scripted moment that counts bugs */
const moments=(text,team)=>[...text.matchAll(/\{when:'(?:hp|faint)'[^{]*?index:(\d+)/g)].map(m=>(team[m[1]]||['nobody'])[0]);
/** What somebody brings to the Championship */
function ladder(who){const s=src('ch08b'),i=s.indexOf(`{w:'${who}',`),j=s.indexOf(',t:[',i);if(i<0||j<0)throw new Error(who+' is not on the ladder');return braces(s,j+3);}
/** That team, with your starter in it */
const partyOf=(b,s)=>(b.team[s]||b.team).map(([id,lv])=>[id==='START'?s:id,lv]);
const BADGES=[
  {ch:1,crest:'moss',file:'ch01',name:'HIKER MARGO',bugs:4,moments:['stag'],was:['worm6','worm6','worm4'],team:{firefly:[['START',7],['ladylarva',5],['glassworm',5],['monarch',6]],ambush:[['START',6],['ladylarva',5],['glassworm',5],['monarch',5]],strider:[['START',6],['ladylarva',5],['glassworm',5],['monarch',5]]},bag:{berry:3}},
  {ch:2,crest:'ripple',file:'ch02',name:'POND KING SAL',n:1,bugs:5,moments:['waterbug'],was:['boatman13'],team:[['START',12],['monarch',12],['ladybug',12],['mosquito',12]],bag:{berry:4}},
  {ch:3,crest:'spore',file:'ch03',name:'MYCOLOGIST IRIS',bugs:5,moments:['millipede'],was:['shroomfly18'],team:[['START',17],['monarch',16],['stag',16],['strider',16],['mosquito',15],['pillbug',16]],bag:{berry:5}},
  {ch:4,crest:'cloud',file:'ch04',name:'OLD SEVENTEEN',bugs:5,moments:['elephant','cicada'],was:['luna21'],team:[['START',21],['monarch',20],['pillbug',20],['stag',20],['strider',20]],bag:{berry:4,honey:2}},
  {ch:5,crest:'honey',file:'ch05',name:'THE QUEEN BEE',bugs:6,moments:['queenbee','queenbee'],was:['honeybee26'],team:[['START',24],['monarch',24],['pillbug',23],['stag',23],['strider',23],['ladybug',23]],bag:{honey:5}},
  {ch:7,crest:'dune',file:'ch07',name:'THE OLD ANTLION',bugs:6,moments:['antlion'],was:['desertant32'],team:[['START',31],['monarch',30],['pillbug',30],['stag',30],['bee',30]],bag:{honey:5}},
  {ch:8,crest:'neon',file:'ch08b',name:'EL REY HÉRCULES',bugs:6,moments:['stickbug','elephant','hercules'],was:['rhino38'],team:[['START',37],['monarch',36],['pillbug',36],['stag',36],['bee',35],['scorpion',35]],bag:{honey:6}},
  {ch:10,crest:'colony',file:'ch10',name:'HER MANYNESS',bugs:6,moments:['antqueen'],was:['leafcutter45'],team:[['START',44],['monarch',44],['pillbug',44],['stag',44],['bee',43],['scorpion',43]],bag:{honey:6}},
];
const AGAIN=[
  {crest:'ripple',file:'ch02',name:'POND KING SAL',l:18},{crest:'ripple',file:'ch11',name:'KING SAL, AS SAL TELLS IT'},{crest:'cloud',file:'ch11',name:'OLD SEVENTEEN'},{crest:'neon',file:'ch12',name:'EL REY HÉRCULES',bye:true},{crest:'neon',file:'ch14',name:'EL REY HÉRCULES'},
  {crest:'ripple',who:'sal'},{crest:'moss',who:'margo'},{crest:'spore',who:'iris'},{crest:'cloud',who:'seventeen'},{crest:'neon',who:'elrey'},
];
const CHAPTERS=fs.readdirSync(path.join(__dirname,'../js/chapters')).filter(f=>f.endsWith('.js')).map(f=>f.slice(0,-3));
module.exports={BADGES,AGAIN,CHAPTERS,partyOf,fightOf,teams,moments,ladder,src,braces};
