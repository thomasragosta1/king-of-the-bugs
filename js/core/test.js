'use strict';
// ─────────────────────────────────────────────────────────────
// test.js — only active with ?test in the URL. Lets a headless browser
// drive the game quickly and deterministically. See docs/ENGINE.md.
//   await Test.start({map:'mosswick',x:5,y:6,party:[['stag',9]],flags:{},quest:'id',who:'girl'})
//   await Test.run(120)          step 120 frames and draw
//   await Test.press('a')        tap a button
//   await Test.story({until:id}) bot plays the main quest by following the guide
// ─────────────────────────────────────────────────────────────
const Test={
  on:/[?&]test/.test(location.search),manual:false,fast:false,winAll:false,picks:[],log:[],
  async boot(){this.manual=true;currentSlot=null;G=freshState();G.name='ROBIN';Opts.music=0;Opts.sfx=0;},
  flush:()=>new Promise(r=>{const c=new MessageChannel();c.port1.onmessage=r;c.port2.postMessage(0);}),
  async run(n=1,draw=true){for(let i=0;i<n;i++){Main.step();await this.flush();}if(draw)Main.draw();},
  async press(b,hold=2){Input.press(b,'keys');await this.run(hold,false);Input.release(b);await this.run(2);},
  async tap(x,y){Input.tap={x,y};await this.run(2);},
  async start(o={}){Scenes.stack=[];Script.running=0;Script.waits=[];Dialog.active=null;Fx.cover=0;Fx.card=null;Fx.tw=null;Fx.bars=Fx.barsTo=0;UI.toasts=[];if(!o.keep){G=freshState();G.name=o.name||'ROBIN';if(o.who)G.who=o.who;}
    for(const[id,lv,p]of o.party||[])G.party.push(newBug(id,lv,p));if(o.flags)Object.assign(G.flags,o.flags);if(o.items)for(const k in o.items)addItem(k,o.items[k]);if(o.quest)G.quest=o.quest;if(o.crests)G.crests=o.crests;World.nohud=!!o.nohud;Scenes.push('world',{map:o.map,x:o.x,y:o.y,dir:o.dir});if(!o.banner)World.banner=null;await this.run(o.frames||3);if(o.enter&&MAPS[o.map].onEnter){Script.run(MAPS[o.map].onEnter);}},
  /** Which choice the bot picks: queue with Test.picks.push(index); otherwise the first, then the next one each time the same question comes round again. */
  asked:{},pick(a){if(this.picks.length)return Math.min(this.picks.shift(),a.choices.length-1);const k=a.choices.map(c=>c.t||c).join('|')+(a.who||'');const n=this.asked[k]=(this.asked[k]||0)+1;return(n-1)%a.choices.length;},
  /** Let everything scripted finish. Throws after `max` frames so soft-locks are caught. */
  async settle(max=6000){let n=0;while((Script.running||Dialog.active||Scenes.top&&Scenes.top.name!=='world')&&n++<max)await this.run(1,false);if(n>=max)throw new Error('settle timeout: '+JSON.stringify(this.where()));Main.draw();},
  where(){return{map:World.map&&World.map.id,x:World.player&&World.player.x,y:World.player&&World.player.y,quest:G.quest,scene:Scenes.top&&Scenes.top.name,script:Script.running,dialog:Dialog.active&&{who:Dialog.active.who,text:(Dialog.active.pages[Dialog.active.i]||[]).join(' ')},lv:partyLevel(),crests:G.crests.length,errs:Main.errs};},
  /** The story bot. Follows the guide arrow, uses whatever it points at, auto-wins battles
   *  (winAll) or plays them, and auto-completes minigames. Returns a log of quests with frames taken. */
  async story(o={}){this.fast=true;this.winAll=o.winAll!==false;this.asked=o.asked||{};this.reached=new Set([G.quest]);let last=G.quest,stuck=0,frames=0,idle=0,mark='';const out=[];const key=()=>[G.quest,World.map.id,World.player.x,World.player.y,Object.keys(G.flags).length,JSON.stringify(G.bag),G.party.length].join('|');let prev='';
    for(let i=0;i<(o.max||4000);i++){await this.settle(o.settle||20000);if(G.quest!==last){out.push({quest:G.quest,map:World.map.id,lv:partyLevel(),team:G.party.map(b=>b.lv).join(' '),money:G.money,fights:G.stats.battles,won:G.stats.wins,steps:G.stats.steps});last=G.quest;stuck=0;}if((o.until&&this.reached.has(o.until))||G.flags.gameDone||(o.stop&&o.stop()))return{ok:true,log:out};
      const g=World.guideTarget();const k=key();if(k===prev)stuck++;else stuck=0;prev=k;const mk=[G.quest,World.map.id,Object.keys(G.flags).length,JSON.stringify(G.bag),G.party.length,G.stats.steps>>9].join('|');if(mk===mark){if(++idle>(o.idle||160))return{ok:false,why:'no progress for '+idle+' tries',at:this.where(),guide:g&&{x:g.x,y:g.y,exit:g.exit&&g.exit.to},log:out};}else{mark=mk;idle=0;}if(stuck>(o.patience||25))return{ok:false,why:'stuck',at:this.where(),guide:g&&{x:g.x,y:g.y,exit:g.exit&&g.exit.to},log:out};
      const p=World.player;if(!g){await this.run(5,false);continue;}World.ents=World.ents.filter(e=>e.kind!=='bug');
      if(stuck>3){// wiggle: step somewhere random then try again
        const d=pick(DIRN);if(World.free(p.x+DIRS[d][0],p.y+DIRS[d][1],p,d)&&!World.exitAt(p.x+DIRS[d][0],p.y+DIRS[d][1])){World.tryStep(p,d,2);await this.run(4,false);continue;}}
      const adj=Math.abs(p.x-g.x)+Math.abs(p.y-g.y);const solid=!World.free(g.x,g.y,p,'down')||g.ent||g.obj;
      if(!g.exit&&adj<=1&&solid){p.dir=adj?dirTo(p.x,p.y,g.x,g.y):p.dir;if(!World.interact())await this.run(3,false);await this.run(2,false);continue;}
      let path=World.findPath(p.x,p.y,(x,y)=>!g.exit&&solid?Math.abs(x-g.x)+Math.abs(y-g.y)===1:x===g.x&&y===g.y);if(!path&&!g.exit&&solid)path=World.findPath(p.x,p.y,(x,y)=>(Math.abs(x-g.x)===2&&y===g.y)||(Math.abs(y-g.y)===2&&x===g.x));
      if(path&&!path.length&&!g.exit){p.dir=dirTo(p.x,p.y,g.x,g.y);if(!World.interact())await this.run(3,false);continue;}
      if(!path){if(g.exit){for(let yy=g.exit.y;yy<g.exit.y+(g.exit.h||1)&&!path;yy++)for(let xx=g.exit.x;xx<g.exit.x+(g.exit.w||1)&&!path;xx++)path=World.findPath(p.x,p.y,(x,y)=>x===xx&&y===yy);}if(!path){if(stuck>8)return{ok:false,why:'no path',at:this.where(),guide:{x:g.x,y:g.y,exit:g.exit&&g.exit.to},log:out};await this.run(5,false);continue;}}
      for(const d of path){if(Script.running||Dialog.active)break;const ok=World.tryStep(World.player,d,2);if(!ok){World.tryExit(World.player.x+DIRS[d][0],World.player.y+DIRS[d][1]);break;}await this.run(3,false);frames+=3;}}
    return{ok:false,why:'max iterations',at:this.where(),log:out};},
};
if(Test.on)window.Test=Test;
