'use strict';
// ─────────────────────────────────────────────────────────────
// legacy.js — brings saves over from the first version of the game.
//   Legacy.run() → [Save.info()…] for every save imported just now (usually none).
// The title calls it each time it opens. An old slot is imported once, only into an empty new slot of the same number.
// The old keys are only ever read. What came over is remembered in DONE, so erasing an imported save does not bring it back.
//
// Old format: {version,saveName,savedAt,loadout:[bug],storage:[bug],seen:[species],gear:{hat,jacket,pants,tool},…}
// where bug is {id,nickname,level,…}, or just 'stag' in the oldest saves.
// ─────────────────────────────────────────────────────────────
const Legacy=(()=>{
  const DONE='kotb3_legacy',TOP=12;
  const read=k=>{try{return JSON.parse(Store.getItem(k));}catch(e){return null;}};
  const own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);          // Object.hasOwn is missing on older phones
  /** Names lose the characters that mean something in dialog text */
  const plain=(s,n)=>typeof s==='string'?s.replace(/[*~^{}\n]/g,'').trim().slice(0,n).trim():'';
  /** 1–6 stay as they are, higher levels are squeezed into 7–12: a head start, not a walkover */
  const level=lv=>{lv=Math.floor(+lv)||1;return clamp(lv<=6?lv:6+Math.floor((lv-6)/3),1,TOP);};

  /** Old save object → a complete new state, waiting at the start of the new story */
  function convert(d){
    const g=freshState(),was=G;G=g;           // newBug() and gainBug() work on G
    try{
      g.name=plain(d.saveName,10)||'Robin';g.money=500;g.imported=true;g.flags.veteran=true;delete g.who;   // that game had only the guy. Who it is now is the first question
      
      const bugs=[...(Array.isArray(d.loadout)?d.loadout:[]),...(Array.isArray(d.storage)?d.storage:[])].map(b=>typeof b==='string'?{id:b}:b).filter(b=>b&&own(BUGS,b.id))
        .map(b=>newBug(b.id,level(b.level),{nick:plain(b.nickname,10)||null,gold:!!(b.gold||b.golden||b.shiny),met:'Before the long nap'}));
      g.party=bugs.slice(0,PARTY_MAX-1);g.box=bugs.slice(PARTY_MAX-1);      // one place stays free for the starter
      for(const id of[...(Array.isArray(d.seen)?d.seen:[]),...bugs.map(b=>b.id)])if(own(BUGS,id))g.seen[id]=g.caught[id]=1;
      g.stats.golden=bugs.filter(b=>b.gold).length;
      for(const slot of Object.keys(GEAR)){const id=d.gear&&d.gear[slot];if(id&&own(GEAR[slot],id)){g.gear[slot]=id;g.gearOwned[id]=1;}}
      const at=Date.parse(d.savedAt);g.savedAt=at>0?Math.min(at,Date.now()):1;
      return g;
    }finally{G=was;}
  }

  return{convert,
    run(){const was=read(DONE),done=was&&typeof was==='object'?was:{},back=[];
      for(let n=0;n<SLOTS;n++)try{          // storage may be blocked or full, and old data may be odd: the title must open anyway
        if(done[n]||Store.getItem(SAVE_KEY+n)!==null)continue;
        const d=read(LEGACY_KEY+n);if(!d||(!d.loadout&&!d.storage))continue;
        Store.setItem(SAVE_KEY+n,JSON.stringify(convert(d)));done[n]=1;Store.setItem(DONE,JSON.stringify(done));back.push(Save.info(n));
      }catch(e){console.warn('old save',n,'could not be imported',e);}
      return back;},
  };
})();
