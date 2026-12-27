// tools/bosses.js — the eight badge fights, read straight from the chapters, for sim.js and logic.js.
// BADGES: where it is, the crest, its name, how many bugs it brings, whom its scripted moments belong to (in the order they stand there; one that has been cut is fine),
//   and a typical player on the day: the team (levels from "story.js --play") and what's in the bag.
// AGAIN: every other fight against one of the eight, and `l`, the lowest level it can have. LADDER in ch08b.js is read by who:. None may be weaker than the first one.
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
const BADGES=[
  {ch:1,crest:'moss',file:'ch01',name:'HIKER MARGO',bugs:4,moments:['stag'],team:[['START',7],['monarch',7],['bee',6],['ladylarva',6]],bag:{berry:3}},
  {ch:2,crest:'ripple',file:'ch02',name:'POND KING SAL',n:1,bugs:5,moments:['waterbug'],team:[['START',13],['monarch',12],['stag',12],['strider',12]],bag:{berry:4}},
  {ch:3,crest:'spore',file:'ch03',name:'MYCOLOGIST IRIS',bugs:5,moments:['millipede'],team:[['START',18],['monarch',17],['pillbug',17],['stag',17],['strider',16]],bag:{berry:5}},
  {ch:4,crest:'cloud',file:'ch04',name:'OLD SEVENTEEN',bugs:5,moments:['elephant','cicada'],team:[['START',21],['monarch',20],['pillbug',20],['stag',20],['strider',19]],bag:{berry:4,honey:2}},
  {ch:5,crest:'honey',file:'ch05',name:'THE QUEEN BEE',bugs:6,moments:['queenbee','queenbee'],team:[['START',25],['monarch',24],['pillbug',24],['stag',24],['bee',23]],bag:{honey:5}},
  {ch:7,crest:'dune',file:'ch07',name:'THE OLD ANTLION',bugs:6,moments:['antlion'],team:[['START',32],['monarch',31],['pillbug',31],['stag',31],['bee',30],['scorpion',30]],bag:{honey:5}},
  {ch:8,crest:'neon',file:'ch08b',name:'EL REY HÉRCULES',bugs:6,moments:['stickbug','elephant','hercules'],team:[['START',37],['monarch',36],['pillbug',36],['stag',36],['bee',35],['scorpion',35]],bag:{honey:6}},
  {ch:10,crest:'colony',file:'ch10',name:'HER MANYNESS',bugs:6,moments:['antqueen'],team:[['START',45],['monarch',44],['pillbug',44],['stag',44],['bee',43],['scorpion',43]],bag:{honey:6}},
];
const AGAIN=[
  {crest:'ripple',file:'ch02',name:'POND KING SAL',l:18},{crest:'ripple',file:'ch11',name:'KING SAL, AS SAL TELLS IT'},{crest:'cloud',file:'ch11',name:'OLD SEVENTEEN'},{crest:'neon',file:'ch12',name:'EL REY HÉRCULES'},{crest:'neon',file:'ch14',name:'EL REY HÉRCULES'},
  {crest:'ripple',who:'sal'},{crest:'moss',who:'margo'},{crest:'spore',who:'iris'},{crest:'cloud',who:'seventeen'},{crest:'neon',who:'elrey'},
];
const CHAPTERS=fs.readdirSync(path.join(__dirname,'../js/chapters')).filter(f=>f.endsWith('.js')).map(f=>f.slice(0,-3));
module.exports={BADGES,AGAIN,CHAPTERS,fightOf,teams,moments,ladder,src,braces};
