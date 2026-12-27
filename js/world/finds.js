'use strict';
// ─────────────────────────────────────────────────────────────
// finds.js — odd things to discover that have nothing to do with the story.
//   A FIND sits somewhere and waits. A HAPPENING turns up at random while you walk, and is never in the way.
// Nobody is ever sent to one: no quest, no arrow, no total. Once found, it is written down in the notebook (MENU, Notebook, Odd things).
// The things themselves are in chapters/finds_*.js. See docs/ENGINE.md.
// ─────────────────────────────────────────────────────────────
const FINDS={},HAPPENINGS={};
/** defFind('picnic',{map:'mossywoods',name:'THE UPSIDE-DOWN PICNIC',note:'What you wrote about it afterwards.',pic:'item:berry'|'bug:stag'|'spriteId'|()=>a square canvas,at:[x,y]})
 *  `at` is the tile to use or stand on. Only tools/finds.js reads it. The prop itself goes on the map with extendMap. */
function defFind(id,d){FINDS[id]=Object.assign({id},d);}
/** defHappening('snailrace',{maps:['mosswick']|map=>bool,if,weight:10,again:false,name,note,pic,run:h=>{...}}) with name and note it is a find too */
function defHappening(id,d){HAPPENINGS[id]=Object.assign({id,weight:10},d);if(d.name)defFind(id,{map:null,name:d.name,note:d.note,pic:d.pic,happening:true});}
/** A little picture painted once and kept (once for each of the two you can be, because you may be in it): const bottle=findArt('bottle',16,16,p=>{p.rect(..)}); use bottle as `art` (any size, it stands on its tiles) or `pic` */
const findArt=(k,w,h,paint)=>{const c={};return p=>{if(p instanceof Px){p.w=w;p.h=h;p.d=new Uint32Array(w*h);paint(p);return;}const me=Chars.whoIs();return c[me]||(c[me]=pxCanvas(w,h,paint));};};
const foundIt=id=>G.finds.some(f=>f.id===id),foundAll=()=>G.finds.filter(f=>FINDS[f.id]);
/** What was written in the notebook since you last looked: 'odd' things (world/finds.js) and the 'fish'ing pages (world/fishing.js) */
const Notebook={
  count:k=>k==='odd'?foundAll().length:k==='fish'&&Fish.has()?Object.keys(Fish.log().got).length+Object.keys(Fish.log().things).length:0,
  fresh(k){return Math.max(0,this.count(k)-((G.read||{})[k]||0));},
  seen(k){const r=G.read||(G.read={});r[k]=this.count(k);delete r.old;},   // old: from before the notebook kept count, see Save.load
};
/** await s.found('picnic') writes it in the notebook. True the first time. */
S.found=async function(id){if(!FINDS[id]){console.warn('unknown find',id);return false;}if(foundIt(id))return false;G.finds.push({id,map:World.map.id});Sfx('chime');UI.toast('New in your notebook: '+FINDS[id].name,{life:190,color:'#6a4a2c'});if(!(G.read||{}).odd||G.read.old)UI.toast('To read it: open the menu, then Notebook.',{life:260,color:'#6a4a2c'});return true;};

const Happen={
  sky:null,things:[],guests:[],now:null,since:0,old:[],
  /** Everything temporary goes when you leave a map. */
  leave(){this.sky=null;this.things=[];this.guests=[];this.now=null;},
  /** Once per tile walked, when nothing else is going on */
  step(){this.since++;if(this.now||Test.on&&!Test.happen||!G.party.length||this.since<120||World.quiet>.1||World.quietTo>0||!chance((this.since-120)/7500))return;this.start();},
  may(h){const m=World.map;return(typeof h.maps==='function'?h.maps(m):h.maps.includes(m.id))&&cond(h.if)&&(h.again||!G.flags['hap_'+h.id]);},
  start(id){const L=id?[HAPPENINGS[id]]:Object.values(HAPPENINGS).filter(h=>this.may(h));if(!L.length)return false;const h=id?L[0]:wpick(L.map(h=>[h,h.weight*(G.flags['hap_'+h.id]?.25:1)*(this.old.includes(h.id)?.2:1)]));if(!id&&G.flags['hap_'+h.id]&&chance(.7)){this.since=0;return false;}   // where only old friends are left, they come less often
    this.now=h.id;if(h.run(this)===false){this.now=null;this.since=160;return false;}this.since=0;this.old=[h.id,...this.old].slice(0,5);return h.id;},
  /** Call this when the player really saw or did it: it won't come back (unless again:true), and goes in the notebook if it has a name. */
  async seen(s,id=this.now){if(!HAPPENINGS[id])return;setFlag('hap_'+id);if(FINDS[id])await s.found(id);},
  // ── where ──
  /** A free tile the player can walk to. o:{min,max steps away, off: outside the picture, open: nothing solid around it, wet: shallow water will do too, kind:'grass'|[...], ok:(x,y)=>bool} */
  spot(o={}){const W=World,p=W.player,min=o.min||3,max=o.max||9,q=[[p.x,p.y,0]],seen=new Set([p.x+','+p.y]),out=[],g=W.guideTarget(),kinds=o.kind&&[].concat(o.kind);
    while(q.length){const[x,y,n]=q.shift();if(n>=min&&this.good(x,y,o,kinds,g))out.push([x,y]);if(n>=max)continue;for(const d of DIRN){const nx=x+DIRS[d][0],ny=y+DIRS[d][1],k=nx+','+ny;if(seen.has(k)||!W.free(nx,ny,p,d)||W.exitAt(nx,ny))continue;seen.add(k);q.push([nx,ny,n+1]);}}
    return out.length?pick(out):null;},
  good(x,y,o,kinds,g){const W=World;if(W.kind(x,y)==='ledge'||W.targetAt(x,y)||DIRN.some(d=>W.exitAt(x+DIRS[d][0],y+DIRS[d][1]))||(kinds?!kinds.includes(W.kind(x,y)):W.kind(x,y)==='tall'||W.kind(x,y)==='shallow'&&!o.wet)||g&&Math.abs(x-g.x)+Math.abs(y-g.y)<3)return false;
    if(o.off){const px=x*TS+8-W.cam.x,py=y*TS+8-W.cam.y;if(px>-8&&py>-8&&px<VW+8&&py<VH+20)return false;}
    if(W.map.triggers.some(t=>x>=t.x-1&&y>=t.y-1&&x<=t.x+(t.w||1)&&y<=t.y+(t.h||1)&&!(t.once&&G.flags[t.once])&&cond(t.if)))return false;
    if(o.open)for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++)if((i||j)&&!W.ground(x+i,y+j))return false;return!this.hidden(x,y)&&(!o.ok||o.ok(x,y));},
  /** Behind a house or a treetop, where nobody would see it */
  hidden(x,y){return World.objs.some(o=>{const b=o.y+o.h-1;if(b<=y||b>y+14||Math.abs(o.x+o.w/2-x-.5)>o.w/2+3||o.o.flat||o.def.flat||o.def.missing)return false;const im=objArt(o.def,o,0),l=o.x*TS+(o.w*TS-im.width)/2+(o.def.ox||0),t=(b+1)*TS-im.height+(o.def.oy||0),px=x*TS+8,py=y*TS+7;return px>l+2&&px<l+im.width-2&&py>t+3;});},
  // ── who and what ──
  /** Somebody or something passing through. d:{id,sprite|bugSprite,x,y,name,talk:async(s,e)=>{},go:'wander'|'cross'|'follow'|'flee'|undefined,to:[x,y],life:frames,speed,solid}
   *  'cross' walks to `to` (or away out of the picture) and is gone. Everybody leaves in the end by themselves. */
  guest(d){const e=World.mk(Object.assign({kind:'npc',solid:false,speed:22,life:2400,wait:20},d,{guest:true,hx:d.x,hy:d.y,def:{id:d.id,name:d.name,talk:d.talk,label:d.label}}));e.brain=this.brain;this.guests.push(e);World.ents.push(e);return e;},
  brain(e){const W=World,p=W.player,near=Math.abs(e.x-p.x)+Math.abs(e.y-p.y);if(Happen.called(e)||--e.wait>0||W.promptAt&&W.promptAt.ent===e&&!p.moving&&e.go!=='flee'&&e.go!=='cross')return;
    const step=d=>W.free(e.x+DIRS[d][0],e.y+DIRS[d][1],e,d)&&!W.exitAt(e.x+DIRS[d][0],e.y+DIRS[d][1])&&W.tryStep(e,d,e.speed);
    if(e.go==='cross'){if(!e.path){const t=e.to||Happen.wayOut(e);e.path=t&&W.pathFor(e,t[0],t[1])||[];}const d=e.path.shift();if(!d){Happen.vanish(e);return;}W.tryStep(e,d,e.speed,true);e.wait=1;return;}
    if(e.go==='wander'){e.wait=40+rint(0,70);const d=pick(DIRN);if(Math.abs(e.x+DIRS[d][0]-e.hx)<=2&&Math.abs(e.y+DIRS[d][1]-e.hy)<=2)step(d);return;}
    if(e.go==='follow'&&near>2){step(dirTo(e.x,e.y,p.x,p.y));e.wait=2;return;}
    if(e.go==='flee'&&near<4){const o=DIRN.filter(d=>W.free(e.x+DIRS[d][0],e.y+DIRS[d][1],e,d)).sort((a,b)=>Math.abs(e.x+DIRS[b][0]-p.x)+Math.abs(e.y+DIRS[b][1]-p.y)-Math.abs(e.x+DIRS[a][0]-p.x)-Math.abs(e.y+DIRS[a][1]-p.y))[0];if(o)step(o);e.wait=6;return;}
    e.wait=20;},
  /** Where to go when it is time to leave: out of the picture, or in a small room out of the door. */
  wayOut(e){const t=this.spot({min:10,max:26,off:true});if(t)return t;const q=exitsOf(World.map).filter(q=>cond(q.if)).sort((a,b)=>Math.abs(a.x-e.x)+Math.abs(a.y-e.y)-Math.abs(b.x-e.x)-Math.abs(b.y-e.y))[0];return q?[q.x+((q.w||1)>>1),q.y]:null;},
  inView(px,py){const x=px-World.cam.x,y=py-World.cam.y;return x>-16&&y>-16&&x<VW&&y<VH+16;},
  vanish(e){if(this.inView(e.px,e.py)&&!World.exitAt(e.x,e.y))World.parts.push({k:'puff',x:e.px+8,y:e.py+10,t:0,life:14});e.gone=true;},
  /** Left behind a long way back: its time runs out faster, so something new can turn up */
  far(x,y){const p=World.player;return Math.abs(x-p.x)+Math.abs(y-p.y)>20;},
  /** Somebody you tapped waits until you are there. A tap on the tile they were just leaving counts too. */
  called(e){const W=World,g=W.goal;return!!(W.path&&g&&g.x===e.x&&g.y===e.y&&e.go!=='flee');},
  taps(){const W=World,g=W.goal;if(!g||g===this._goal)return;this._goal=g;if(!W.path||W.pathDo)return;const e=this.guests.find(e=>e.moving&&e.def.talk&&e.fx===g.x&&(e.fy===g.y||e.fy===g.y+1));if(e){W.tapTo({x:e.x,y:e.y});this._goal=W.goal;}},
  /** Something lying about for a while. type is a prop id (defObj) or null with o.art. o:{talk,text,item,solid,...} like any map object, life:frames, tick:t=>{} every frame.
   *  When its time is up it goes as soon as it is out of sight. */
  thing(type,x,y,o={}){const t=[type,x,y,Object.assign({solid:false},o)];t.life=o.life||7200;this.things.push(t);World.refresh();return t;},
  unthing(t){this.things=this.things.filter(q=>q!==t);World.refresh();},
  /** Something overhead. draw(X,t,k) in picture pixels, 240×216, k = 0..1. wish: async s=>{} runs if A is pressed while it is up and nothing else is there to use.
   *  label: what the A button on a phone says meanwhile ('Wave'). end(){}: it went by to the end. */
  show(o){this.sky=Object.assign({t:0,life:200},o);},
  press(){const s=this.sky;if(!s||!s.wish||s.used)return false;s.used=true;Script.run(z=>s.wish(z));return true;},
  /** Every frame while the player is free */
  update(){this.taps();for(const t of[...this.things]){if(t[3].tick)t[3].tick(t);if((t.life-=this.far(t[1],t[2])?12:1)<=0&&!this.inView(t[1]*TS,t[2]*TS))this.unthing(t);}
    if(this.sky&&++this.sky.t>this.sky.life){const s=this.sky;this.sky=null;if(s.end)s.end();}
    for(const e of this.guests){if((e.life-=this.far(e.x,e.y)?6:1)<=0&&!e.gone){if(!this.inView(e.px,e.py)||e.life<-900)this.vanish(e);else if(e.go!=='cross'){e.go='cross';e.path=null;e.to=null;}}}
    this.guests=this.guests.filter(e=>!e.gone);if(this.now&&!this.guests.length&&!this.things.length&&!this.sky)this.now=null;},
  draw(){const s=this.sky,d=World.t-this.wt;this.wt=World.t;if(!s)return;if(Script.running&&d>0&&d<9)s.t=Math.min(s.life,s.t+d);   // the sky doesn't stop because somebody talks
    X.save();X.scale(2,2);s.draw(X,s.t,s.t/s.life);X.restore();X.globalAlpha=1;},
};
{const f=World.findPrompt;World.findPrompt=function(){const s=Happen.sky;return f.call(this)||(s&&s.wish&&!s.used&&s.label||'');};}

// ═════════ SCENE: NOTEBOOK ═════════
// Every odd thing you came across, newest first. It never says how many there are.
Scenes.register('notebook',{
  enter(){this.page=null;this.rows=foundAll().reverse();this.fresh=Notebook.fresh('odd');Notebook.seen('odd');delete UI._lists.finds;UI.setFocus('finds:0','notebook');},
  place(f){const m=MAPS[f.map];return m?MenuKit.place(f.map):'';},
  update(){const L=this.rows;if(this.page!==null){if(Input.pressed('b')||Input.pressed('a')){Sfx('close');Input.eat('a');this.page=null;}else for(const[d,b]of[[-1,'left'],[1,'right']])if(Input.repeat(b)&&L[this.page+d])this.turn(this.page+d);return;}
    if(Input.pressed('b')){Sfx('back');Scenes.pop();}},
  turn(i){this.page=i;this.pt=this.t;Sfx('paper');},
  draw(){if(this.page!==null)return this.drawPage();UI.backdrop('#3c5a4c','#345044');UI.header('ODD THINGS');const L=this.rows,all=L.length>=Object.keys(FINDS).length;
    T(all?'That is all of them. Probably.':L.length+(L.length===1?' thing':' things')+' that nobody asked you to find.',16,66,20,'#f4ecd0');
    const i=UI.list('finds',18,82,432,316,L.length,(i,x,y,w,h,f)=>{const q=L[i],d=FINDS[q.id];cutRect(x,y,w,h,f?'#f8c838':'#1c2c26',4);cutRect(x+2,y+2,w-4,h-4,'#f4e4bc',3);const pl=this.place(q),pw=Math.min(170,textW(pl,18)),nw=i<this.fresh?46:0;if(nw){cutRect(x+8,y+11,40,20,'#d8402c',3);T('NEW',x+28,y+27,18,'#fff','center','bold');}T(d.name,x+14+nw,y+28,MenuKit.fit(d.name,w-pw-40-nw,22),INK);T(pl,x+w-12,y+28,MenuKit.fit(pl,170,18),'#8a7a5c','right');if(f)UI.cursor(x-1,y+h/2);},{rowH:42,gap:5});
    if(i>=0)this.turn(i);UI.footer([['a','Read'],['b','Back']]);},
  drawPage(){const L=this.rows,i=this.page,q=L[i],d=FINDS[q.id],k=ease.out((this.t-this.pt)/12);UI.backdrop('#3c5a4c','#345044');X.globalAlpha=.35;cutRect(24,28,440,378,'#000',6);X.globalAlpha=1;cutRect(18,16,444,384,'#2c4438',7);cutRect(24,20,432,374,'#e0d4a8',5);cutRect(28,20,424,370,'#fbf4dc',5);X.fillStyle='#c8d8e0';for(let y=232;y<350;y+=26)X.fillRect(44,y,392,1);
    X.globalAlpha=k;let z=16;while(textW(d.name,z,'head')>384&&z>9)z--;H(d.name,GW/2,58,z,'#4a2c20','center');T(this.place(q),GW/2,82,18,'#8a7a5c','center');
    cutRect(GW/2-46,96,92,92,'#fff',2);cutRect(GW/2-40,102,80,80,'#262a3c',3);if(typeof d.pic==='function'){const c=d.pic(),z=Math.max(c.width,c.height),k=z>76?76/z:Math.floor(76/z);X.fillStyle='#cfe6b8';X.fillRect(GW/2-38,104,76,76);X.drawImage(c,Math.round(GW/2-c.width*k/2),Math.round(142-c.height*k/2),c.width*k,c.height*k);}else Dialog.pic(d.pic||'item:shinyrock',GW/2-38,104,{t:this.t,n:0,pages:[],i:0});X.fillStyle='rgba(248,216,120,.8)';X.fillRect(GW/2-16,90,32,12);
    TW_(wrap(d.note,376,22),52,226,26,22,'#3c3a50');X.globalAlpha=1;if(L[i-1]&&UI.btn('prev',34,352,92,40,'Newer',{nofocus:true}))this.turn(i-1);if(L[i+1]&&UI.btn('next',354,352,92,40,'Older',{nofocus:true}))this.turn(i+1);UI.footer([['b','Close']]);},
});
