'use strict';
// ─────────────────────────────────────────────────────────────
// state.js — the one mutable game state (G), saving and loading.
// Everything that must survive a reload lives in G and is plain JSON.
// ─────────────────────────────────────────────────────────────
const SAVE_KEY='kotb3_slot_',OPT_KEY='kotb3_opts',LEGACY_KEY='kotb_v1_slot_',SAVE_V=3,SLOTS=3;
const Opts={music:.7,sfx:.8,
  onSilent:true,     // iPhone: play even when the phone is on silent
  textSpeed:1,run:'auto',frame:0,shake:true,flash:true,timing:true,lefty:false,arrows:true,follower:true,haptics:true,
  help:true,        // the guide: the goal at the top of the screen and the arrow. Off: people in the game are the only guide
  helpSet:false};   // has the player been asked yet?
/** The guide as one choice: 'on' (goal and arrow), 'goals' (no arrow) or 'off'. Not saved itself, it only sets the two above. */
Object.defineProperty(Opts,'guide',{get(){return this.help?this.arrows?'on':'goals':'off';},set(v){this.help=v!=='off';this.arrows=v==='on';this.helpSet=true;}});
// A device set to "reduce motion" starts without shaking and bright flashes. The options screen has the last word.
if(typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches)Opts.shake=Opts.flash=false;
if(App.on)Opts.icloud=true;   // only the app has the switch, see Cloud in core/app.js
try{const o=JSON.parse(Store.getItem(OPT_KEY)||'{}');for(const k in Opts)if(typeof o[k]===typeof Opts[k])Opts[k]=o[k];}catch(e){}
function saveOpts(){try{Store.setItem(OPT_KEY,JSON.stringify(Opts));}catch(e){}}

function freshState(){return{
  v:SAVE_V,name:'',
  who:'guy',                  // 'guy' or 'girl', chosen at the start and in Options. Saves from before there was a choice have none: they stay the guy
  map:'dept',x:0,y:0,dir:'down',
  party:[],box:[],            // bug instances, see newBug() in data/bugs.js
  seen:{},caught:{},          // species id → count
  bag:{},                     // item id → count
  had:{},                     // item id → 1, everything you ever had: the next one isn't new
  money:300,
  crests:[],                  // ['moss','ripple',...]
  crestTeam:{},               // crest id → [{id,lv,gold}], the bugs you had with you when you got it
  flags:{},                   // anything the story wants to remember
  quest:null,                 // id of the current main quest step
  gear:{hat:'cap',jacket:'red',pants:'jeans',tool:'backpack'},
  gearOwned:{cap:1,none:1,red:1,jeans:1,backpack:1},
  rest:null,                  // {map,x,y,dir} where you wake up after a loss
  visited:{},                 // map id → true (fast travel)
  repel:0,lure:0,             // steps left of citronella and sugar water
  goldDex:{},                 // species id → true once you have had a golden one
  hatching:[],                // [{item,species,steps,need}]
  finds:[],                   // odd things in the notebook, oldest first: [{id,map}], see world/finds.js
  read:{},                    // how many odd things and fishing entries there were when you last looked: {odd,fish}. More than that is NEW
  fish:{casts:0,got:{},things:{},maps:{},row:0},   // crumb fishing: got = species → {n,best (mm),s (stars)}, things = thing → count, maps = where something bit, row = in a row. The rest comes with the first cast, see Fish.log()
  stats:{steps:0,battles:0,wins:0,catches:0,golden:0,perfect:0,time:0,swats:0,scores:{}},
  uid:1,
};}
let G=freshState();
/** Which slot autosave writes to (null = not chosen yet). */
let currentSlot=null;

const flag=(k)=>G.flags[k];
const setFlag=(k,v=true)=>{if(v===undefined||v===false||v===null)delete G.flags[k];else G.flags[k]=v;};
const hasItem=(id,n=1)=>(G.bag[id]||0)>=n;
function addItem(id,n=1){if(typeof ITEMS!=='undefined'&&!ITEMS[id])console.warn('unknown item',id);if(n>0||G.bag[id])G.had[id]=1;G.bag[id]=Math.max(0,(G.bag[id]||0)+n);if(!G.bag[id])delete G.bag[id];}
const hasCrest=id=>G.crests.includes(id);

const Save={
  info(n){try{const d=JSON.parse(Store.getItem(SAVE_KEY+n));return d?this.card(d):null;}
    catch(e){try{const s=Store.getItem(SAVE_KEY+n),k='kotb3_bad_'+n;if(s&&Store.getItem(k)===null)Store.setItem(k,s);}catch(_){}return null;}},   // unreadable: the slot looks empty and may be played over, so keep what was in it
  /** What a save card shows of a save */
  card(d){return{name:d.name||'???',map:d.map,time:d.stats?d.stats.time:0,crests:(d.crests||[]).length,caught:Object.keys(d.caught||{}).length,quest:d.quest,at:d.savedAt,party:(Array.isArray(d.party)?d.party:[]).filter(b=>b&&b.id).map(b=>({id:b.id,lv:b.lv,gold:b.gold})),imported:d.imported,gear:d.gear,who:d.who==='girl'?'girl':'guy',nobody:!d.who&&!d.quest&&!(d.flags&&d.flags.gameDone)/* nobody was ever asked, and nothing has happened yet */,done:!!(d.flags&&d.flags.gameDone)};},
  any(){for(let i=0;i<SLOTS;i++)if(this.info(i))return true;return false;},
  /** Most recently written slot, or null */
  latest(){let b=null,bt=0;for(let i=0;i<SLOTS;i++){const s=this.info(i);if(s&&(s.at||0)>=bt){bt=s.at||0;b=i;}}return b;},
  /** Can this browser keep anything at all? (Private windows and full phones can't.) */
  works(){if(App.on)return App.works();try{Store.setItem('kotb3_try','1');Store.removeItem('kotb3_try');return true;}catch(e){return false;}},
  /** The same adventure was saved later than this one last was, so another tab has gone on without us. (The app is alone with its files.) */
  outdated(n=currentSlot){if(App.on)return false;try{const d=JSON.parse(Store.getItem(SAVE_KEY+n));return !!d&&(d.savedAt||0)>(G.savedAt||0);}catch(e){return false;}},
  /** force: the player has agreed to replace whatever is in the slot. Otherwise an old tab never overwrites newer progress. */
  write(n=currentSlot,force=false){if(n===null||n===undefined)return false;
    if(!force&&n===currentSlot&&this.outdated(n)){UI.toast('Another tab has a newer save. Please reload.',{life:240});return false;}
    try{if(typeof World!=='undefined'&&World.player&&World.map){const p=World.player;G.map=World.map.id;G.x=p.x;G.y=p.y;G.dir=p.dir;}
      if(!G.aid)G.aid=App.id(10);   // the name of this adventure, wherever it goes
      if(App.on)Cloud.stamp(n,G,force);else G.savedAt=Date.now();Store.setItem(SAVE_KEY+n,JSON.stringify(G));currentSlot=n;if(force)Cloud.look(true);return true;}
    catch(e){console.warn('save failed',e);if(typeof UI!=='undefined')UI.toast(App.on?'Could not save. Close the app and open it again.':'Could not save: storage is full or blocked');return false;}},
  /** Quiet autosave: safe to call any time; ignored during cutscenes and tests. */
  auto(){if(currentSlot===null||(typeof Script!=='undefined'&&Script.running)||(typeof Test!=='undefined'&&Test.on)||(typeof Scenes!=='undefined'&&Scenes.stack.some(s=>s.working)))return;this.write();},   // working: an item is doing its thing. The jelly is gone, but which move to forget is still a question, and it is asked only once
  load(n){const was=G;try{const d=JSON.parse(Store.getItem(SAVE_KEY+n));if(!d)return false;
      const f=freshState();G=Object.assign(f,d);G.stats=Object.assign(freshState().stats,d.stats||{});G.gear=Object.assign(freshState().gear,d.gear||{});G.v=SAVE_V;if(!DIRN.includes(G.dir))G.dir='down';G.finds=(Array.isArray(G.finds)?G.finds:[]).filter(f=>f&&f.id);if(!d.had)for(const[id,f]of[['berry','fernToast'],['silknet','pipNets'],['honey','c2_morning']])if(G.flags[f])G.had[id]=1;   // saves from before 2.5 have no list, but the story gave everybody these
      if(!d.read)G.read={odd:Notebook.count('odd'),fish:Notebook.count('fish'),old:1};   // what was in the book before 2.3 is not news
      const ok=b=>b&&BUGS[b.id];G.party=(Array.isArray(G.party)?G.party:[]).filter(ok);G.box=(Array.isArray(G.box)?G.box:[]).filter(ok);
      [...G.party,...G.box].forEach(b=>{b.lv=clamp(Math.floor(+b.lv)||1,1,MAX_LV);b.moves=(b.moves||[]).map(m=>({'Pebble Armour':'Pebble Armor',Stampede:'Trample'})[m]||m).filter(m=>MOVES[m]);if(!b.moves.length)b.moves=movesAt(b.id,b.lv);const s=statsOf(b);b.hp=clamp(b.hp===undefined?s.hp:b.hp,0,s.hp);});
      currentSlot=n;if(App.on)Cloud.sat(G);return true;}
    catch(e){console.warn('load failed',e);G=was;return false;}},   // half a save must not stay in G, or it could be written into another slot
  erase(n){Cloud.forget(n);Store.removeItem(SAVE_KEY+n);Store.removeItem('kotb3_bad_'+n);if(currentSlot===n)currentSlot=null;Cloud.look(true);},
  // ── save codes: a whole save as text, to keep in a note or carry to another phone ──
  code(n){let s=Store.getItem(SAVE_KEY+n);if(!s)return'';
    try{const d=JSON.parse(s),t=d.trail.split(' ');if(t.length>20){d.trail=t.slice(-20).join(' ');s=JSON.stringify(d);}}catch(e){}   // the history of its last twenty sittings is plenty, and random letters don't pack
    try{const z=Pack.zip(s);if(z&&Pack.unzip(z)===s)return'KOTB4.'+z+'.';}catch(e){}   // read back once: a code has to open years from now. If it doesn't, the old kind, which is long and simple
    let b='';for(const c of new TextEncoder().encode(s))b+=String.fromCharCode(c);return'KOTB3.'+btoa(b)+'.';},   // the last dot: words written under it in a note are not part of it
  /** The save inside a text, or null; the newest one if there are several codes in it. First as it stands, then without the spaces, line breaks and invisible characters that notes and messages put in, and new codes also without the > of a quoted mail. */
  decode(text){const t=String(text).replace(/[\u200b-\u200f\u202a-\u202e\u2060-\u2069\u00ad\ufeff]/g,''),dry=t.replace(/\s+/g,''),codes=new Set();let best=null,left=4e6;
    const take=s=>{const d=JSON.parse(s);if(d&&typeof d==='object'&&typeof d.name==='string'&&Array.isArray(d.party)&&d.flags&&typeof d.flags==='object'&&(!best||(d.savedAt||0)>(best.savedAt||0)))best=d;};
    for(const q of[t,dry])for(const m of q.matchAll(/KOTB3\.([A-Za-z0-9+/]+=*)/g))try{take(new TextDecoder().decode(Uint8Array.from(atob(m[1]),c=>c.charCodeAt(0))));}catch(e){}
    for(const q of[t,dry,dry.replace(/[^A-Za-z0-9.]/g,'')])for(const m of q.matchAll(/KOTB4\.([A-Za-z0-9]+)/g))codes.add(m[1]);
    for(const z of[...codes].reverse()){if(left<=0)break;try{take(Pack.unzip(z,left));}catch(e){}left-=2e4+Pack.spent;}   // the whole ones and the ones at the bottom first. A text full of made-up codes must not keep the phone busy for minutes
    return best;},
  /** What goes into a note: whose game it is, how to get it back, and the code at the very end */
  letter(n){const s=this.info(n),at=/^http/.test(location.protocol)?' at '+location.origin+location.pathname:'';if(!s)return'';
    return`KING OF THE BUGS save code\n${s.name}, ${FishLog.name(s.map)}, ${MenuKit.clock(s.time)}\n\nTo get this game back: copy this whole note, open the game${at}, tap Load, then Use a save code.\n\n${this.code(n)}`;},
  /** Put a decoded save into a slot. It counts as saved now, so the title offers it first. */
  put(n,d){try{d.savedAt=Date.now();Cloud.bring(n,d);Store.setItem(SAVE_KEY+n,JSON.stringify(d));if(currentSlot===n)currentSlot=null;Cloud.look(true);return true;}catch(e){return false;}},
};
