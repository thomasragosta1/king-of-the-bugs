'use strict';
// ─────────────────────────────────────────────────────────────
// fishing.js — crumb fishing. A stick, a string and a cookie crumb: no hook. Bugs grab the crumb and won't let go.
//   defWater('murkypond',{…})   what lives in the water of a map (data in chapters/fishing.js)
//   defThing('boot',{…})        what else comes out of it
//   Fish.spot()                 the water you are facing, if you could cast there now
//   Fish.cast()                 what A does there. A tap on water walks to the bank first (Fish.aim)
//   await s.fish({…})           a cast in a story. See docs/ENGINE.md
// Everything counts frames, and all of it works with A alone or with taps alone.
// ─────────────────────────────────────────────────────────────
const WATERS={},THINGS={};
/** defWater(mapId,{lv:[min,max],bugs:[[species,weight,if,[min,max]]],things:[[id,weight,if]],items:[[item,weight,n]],bg,if,dry,special:()=>what|null,still:'why nothing bites'})
 *  `dry` is for holes in sand (place ['fi_hole',x,y]); a water without bugs but with `still` says so. */
function defWater(id,d){WATERS[id]=Object.assign({id,lv:[5,7],bugs:[],things:[],items:[],bg:'pond'},d);}
/** defThing('boot',{name:'LEFT BOOT',art(p){…24×24…},text:'What you think of it.',money,item,then:async s=>{}}): counted in the fishing log, never in the bag */
function defThing(id,d){THINGS[id]=Object.assign({id},d);if(d.art)defItemArt('thing_'+id,d.art);}
/** What a bug looks like it is doing with the crumb: defGrab('waterscorpion','has the crumb in both arms') */
const GRABS={};
DEX_EXTRA.push({ids:WATER_BUGS,when:()=>!!G&&(hasItem('crumbrod')||WATER_BUGS.some(id=>G.seen[id]))});

const Fish={
  now:null,
  has:()=>hasItem('crumbrod'),
  log(){const f=G.fish||(G.fish=freshState().fish);for(const k of['got','things','maps'])if(!f[k])f[k]={};return f;},
  /** Different bugs you have had on the line */
  kinds(){return Object.keys(this.log().got).length;},
  here(){const w=World.map&&WATERS[World.map.id];return w&&!w.dry&&cond(w.if)?w:null;},
  /** Open water that a crumb can land in */
  wet(x,y){const W=World,m=W.map;if(!W.inside(x,y)||m.open&&m.open.has(x+','+y)||W.block.has(x+','+y)||W.targetAt(x,y))return false;const k=W.kind(x,y);return k==='water'||k==='goo';},
  /** The water in front of somebody at x,y looking at d: up to three tiles. You can cast over one lily pad or a bunch of reeds. */
  line(x,y,d){const[dx,dy]=DIRS[d],W=World,out=[];for(let i=1;i<5&&out.length<3;i++){const a=x+dx*i,b=y+dy*i;if(this.wet(a,b))out.push([a,b]);else{const k=W.inside(a,b)&&KIND[W.kind(a,b)];if(!(i===1&&k&&k.solid&&k.liquid&&W.block.has(a+','+b)&&!W.targetAt(a,b)))break;}}return out;},
  /** Where the crumb would land now: {x,y,d}, or null */
  spot(d=World.player.dir){if(!this.has()||this.now||!this.here())return null;const p=World.player,l=this.line(p.x,p.y,d);return l.length?{x:l[l.length-1][0],y:l[l.length-1][1],d}:null;},
  /** A tap on water: the closest bank you can reach with that water straight ahead. {path,x,y,d} */
  aim(x,y){if(!this.has()||!this.here()||!this.wet(x,y))return null;const W=World,p=W.player,at=new Map();
    for(const d of DIRN){const[dx,dy]=DIRS[d];for(let i=1;i<14;i++){const a=x-dx*i,b=y-dy*i;if(!W.inside(a,b))break;if(!W.ground(a,b)){if(this.wet(a,b)||KIND[W.kind(a,b)].liquid)continue;break;}const l=this.line(a,b,d);if(l.length){const k=l.findIndex(q=>q[0]===x&&q[1]===y);if(!at.has(a+','+b)||k>=0)at.set(a+','+b,{x:l[k<0?l.length-1:k][0],y:l[k<0?l.length-1:k][1],d,far:k<0});}break;}}
    if([...at.values()].some(q=>!q.far))for(const[k,q]of at)if(q.far)at.delete(k);
    const path=at.size&&W.findPath(p.x,p.y,(a,b)=>at.has(a+','+b));if(!path)return null;let a=p.x,b=p.y;for(const d of path){a+=DIRS[d][0];b+=DIRS[d][1];}const q=at.get(a+','+b);return q?Object.assign({path},q):null;},

  // ── what bites ──
  /** Smallest and biggest in millimeters, from the size on its Bugdex page */
  range(id){const s=((BUGART[id]||{}).size||'10–20 mm').replace(/,/g,''),m=s.match(/([\d.]+)(?:\s*[–-]\s*([\d.]+))?\s*(mm|cm)/);if(!m)return[10,20];const u=m[3]==='cm'?10:1,a=+m[1]*u,b=m[2]?+m[2]*u:0;return b?[a,b]:/up to/.test(s)?[a*.45,a]:[a*.8,a*1.15];},
  /** u: 0 tiny … 1 as big as they get, a little more now and then */
  size(id,u){const[a,b]=this.range(id);return Math.round((a+(b-a)*u)*10)/10;},
  mm(v){return v>=100?(v/10).toFixed(v%10?1:0)+' cm':(v<10?v.toFixed(1):Math.round(v))+' mm';},
  row(){return Math.min(10,this.log().row||0);},
  what(w=this.here()){const sp=w.special&&w.special();if(sp)return sp;
    const L=this.log(),first=!L.casts,r=Math.random(),un=o=>o.filter(q=>cond(q[2])),th=w.things.filter(q=>THINGS[q[0]]&&cond(q[2])&&!(THINGS[q[0]].once&&L.things[q[0]])),it=w.items;
    const bugs=un(w.bugs).filter(q=>BUGS[q[0]]);
    if(!first&&bugs.length){if(th.length&&r<.13)return{k:'thing',id:wpick(th)};if(it.length&&r<.2){const i=wpick(it.map(q=>[q,q[1]]));return{k:'item',id:i[0],n:i[2]||1};}}
    if(!bugs.length)return th.length?{k:'thing',id:wpick(th)}:null;
    const rare=1+this.row()*.09,q=wpick(bugs.map(q=>[q,q[1]*(q[1]<3?rare:1)*(G.caught[q[0]]?1:1.6)])),lv=q[3]||w.lv;   // somebody new is a bit more curious than somebody you know
    return this.bug(q[0],rint(lv[0],lv[1]));},
  bug(id,lv,o={}){return Object.assign({k:'bug',id,lv,u:Math.min(1.12,(Math.random()+Math.random())/2+(chance(.06)?.3:0)),gold:chance((G.lure>0?1/14:1/70)*(hasPerk('golden')?2:1)*(hasItem('goldcrumb')?2:1)*(1+this.row()*.15))},o);},
  heavy(w){return w.k!=='bug'?w.k==='thing'&&!!THINGS[w.id].heavy:w.gold||w.u>.86||(BUGS[w.id].rare||0)>1||w.big;},

  // ── one cast ──
  cast(at=this.spot(),o={}){if(!at||this.now)return false;const W=World;W.player.dir=at.d;Script.run(async s=>{try{await this.go(s,at,o);}finally{this.now=null;}});return true;},
  /** From the throw to the last word about it. Returns {k,id,r} for what came out, or null. */
  async go(s,at,o={}){const w=o.water||this.here()||WATERS[World.map.id]||{bg:'pond',bugs:[],things:[],items:[]},L=this.log();
    if(!w.bugs.length&&w.still&&!o.what){await this.play(at,null,Object.assign({still:true},o));await s.read(w.still);return null;}
    const what=o.what||this.what(w);L.casts++;const ok=await this.play(at,what,o);if(!ok)return null;L.maps[World.map.id]=(L.maps[World.map.id]||0)+1;if(ok==='far')return null;
    return this.landed(s,what,w,o);},
  play(at,what,o){return new Promise(res=>{const p=World.player,[tx,ty]=[at.x*TS+8,at.y*TS+9],a=rnd(Math.PI*2),slow=hasPerk('bite')?.5:1,new_=this.kinds()<1;
    this.now={st:'cast',t:0,d:at.d,x:tx,y:ty,bx:tx,by:ty,what,o,res,dry:!!o.dry,k:0,dip:0,wait:Math.round(rint(o.quick||new_?30:50,o.quick||new_?50:170)*slow),nib:what?(new_?1:rint(0,2)):0,sx:tx+Math.cos(a)*46,sy:ty+Math.sin(a)*30,a,pull:0,need:what&&this.heavy(what)?(what.need||(what.big?9:5)):0,idle:0,early:0};
    p.moving=false;World.path=null;if(Test.fast){this.set('done');res('ok');}});},
  set(st){this.now.st=st;this.now.t=0;},
  end(v){const n=this.now;this.set('done');n.res(v);},
  ring(x=this.now.bx,y=this.now.by,life=26){if(this.now.dry)World.burst(x,y,'dust',4,{c:'#e8cf98',v:.7});else World.parts.push({k:'ring',x,y,t:0,life});},
  drops(n,v=1){const q=this.now;if(q.dry)World.burst(q.bx,q.by,'dust',n,{c:'#e8cf98',v});else World.burst(q.bx,q.by,'drop',n,{c:pick(['#e0f8ff','#a8e0ff']),v});},
  update(){const n=this.now,W=World,p=W.player;n.t++;const hit=n.t>4&&(Input.eat('a')||!!Input.tap),stop=n.t>4&&(Input.eat('b')||n.st!=='bite'&&n.st!=='pull'&&DIRN.some(d=>Input.pressed(d)));if(hit)Input.tap=null;n.dip*=.86;
    switch(n.st){
      case'cast':n.k=n.t<13?0:1;if(n.t===13)Sfx('swing',{r:1.25,v:.7});if(n.t>=13){const k=clamp((n.t-13)/20,0,1),[ax,ay]=this.tip();n.bx=lerp(ax,n.x,k);n.by=lerp(ay,n.y,k)-Math.sin(k*Math.PI)*16;if(k>=1){n.bx=n.x;n.by=n.y;Sfx(n.dry?'drop':'drip',{r:.8});this.ring();this.drops(4,.6);Input.buzz(8);this.set('wait');}}break;
      case'wait':if(hit||stop){this.reel();break;}if(n.o.still&&n.t>150){this.reel();break;}if(!n.o.still&&n.t>=n.wait){if(n.what)this.set('come');else this.reel();}else if(n.t%46===0)this.ring(n.bx,n.by,34);break;
      case'come':{const k=ease.inOut(clamp(n.t/44,0,1)),r=(1-k);n.shx=n.x+(n.sx-n.x)*r+Math.sin(n.t*.12)*4*r;n.shy=n.y+4+(n.sy-n.y)*r;n.sha=k;if(stop){this.reel();break;}if(hit){this.scare();break;}if(n.t>=44){this.set('near');n.gap=rint(22,46);}break;}
      case'near':n.shx=n.x+Math.sin(n.t*.07+n.a)*3;n.shy=n.y+4;if(stop){this.reel();break;}if(hit){this.scare();break;}
        if(n.t>=n.gap){if(n.nib>0){n.nib--;n.dip=3;Sfx('tick',{r:.8});this.ring(n.bx,n.by,18);n.gap=n.t+rint(26,56);}else{this.set('bite');n.dip=0;Sfx('spot');this.drops(9);this.ring();Input.buzz(45);p.emote={k:'!',t:70};}}break;
      case'bite':{const win=!Opts.timing?600:(this.kinds()<3?95:this.heavy(n.what)?48:56)*(hasPerk('bite')?1.3:1);if(n.t%9===1)this.ring(n.x+rnd(-3,3),n.y+rnd(-2,2),16);
        if(hit){n.quick=n.t<16;p.emote=null;this.log().row=(this.log().row||0)+1;Sfx(n.quick?'timing_perfect':'timing_good');if(n.quick&&n.what.k==='bug')n.what.u=Math.min(1.15,n.what.u+.08);if(n.quick)this.say('Quick!','#f8d048');this.drops(8);this.set('pull');n.k=2;Input.buzz(20);}
        else if(stop&&n.t>10){p.emote=null;this.reel();}else if(n.t>win){p.emote=null;this.log().row=0;this.say('Too late! It ate the crumb.');Sfx('escape',{v:.6});this.set('lost');}break;}
      case'pull':{if(!n.need){const k=clamp(n.t/16,0,1);if(n.t%5===1)this.ring(n.bx,n.by,14);this.toward(k*.55);if(k>=1)this.up();break;}
        n.idle=hit||Input.held('a')||Input.hold?0:n.idle+1;if(hit){n.pull+=1;n.jerk=7;Sfx('wobble',{r:.9+n.pull*.06,v:.7});this.drops(5,.9);Input.buzz(12);}else if(Input.held('a')||Input.hold)n.pull+=.035;else n.pull=Math.max(0,n.pull-.012);
        if(n.jerk>0)n.jerk--;n.k=n.jerk>0||(n.t>>3)%3===0?2:1;this.toward(clamp(n.pull/n.need,0,1)*.6);n.bx+=Math.sin(n.t*.5)*2.4*(1-n.pull/n.need);if(n.t%6===1)this.ring(n.bx,n.by,14);if(n.pull>=n.need)this.up();else if(n.idle>300||stop){this.say('It got away.');Sfx('escape',{v:.6});this.log().row=0;this.set('lost');}break;}
      case'up':{const k=clamp(n.t/26,0,1);n.lx=lerp(n.ux,p.px+8,k);n.ly=lerp(n.uy,p.py-15,k)-Math.sin(k*Math.PI)*22;if(k>=1){p.dir='down';Sfx('gotcha');W.burst(p.px+8,p.py-19,n.what.gold?'star':'spark',n.what.gold?16:8);this.end('ok');}break;}
      case'lost':n.sha=Math.max(0,1-n.t/20);n.shy-=.6;n.k=1;if(n.t>=30)this.reel();break;
      case'reel':{n.k=2;const k=clamp(n.t/12,0,1),[ax,ay]=this.tip();n.bx=lerp(n.x,ax,k);n.by=lerp(n.y,ay+5,k)-Math.sin(k*Math.PI)*6;if(k>=1)this.end(null);break;}
    }},
  toward(k){const n=this.now,p=World.player;n.bx=lerp(n.x,p.px+8,k);n.by=lerp(n.y,p.py+9,k);n.shx=n.bx;n.shy=n.by+4;},
  up(){const n=this.now;n.ux=n.bx;n.uy=n.by;n.sha=0;Sfx(n.dry?'dig':'splash');this.drops(16,1.4);this.ring();this.set('up');n.k=2;},
  reel(){const n=this.now;n.x=n.bx;n.y=n.by;n.sha=0;Sfx('whoosh',{r:1.4,v:.4});this.set('reel');},
  /** Pulled before it had hold of the crumb. It comes back once. The second time it has seen enough. */
  scare(){const n=this.now;n.early++;Sfx('drop',{v:.6});this.ring();if(n.early>1){this.say('It swam away.');if(n.dry)this.float.text='It went back down.';this.log().row=0;this.set('lost');return;}this.say('Too early!');n.sx=n.x+(n.shx-n.x)*6+Math.cos(n.a)*30;n.sy=n.y+Math.sin(n.a)*22;n.nib=Math.min(n.nib,1);this.set('come');},
  float:null,say(text,c='#fff'){this.float={text,c,t:0};},
  tip(){const n=this.now,p=World.player,[x,y]=Chars.rodTip(n.d,n.k);return[p.px+8+x,p.py+15+y];},

  // ── what came out ──
  /** The first words about a catch, before the fight */
  line1(w,mm){const b=BUGS[w.id],nm=w.gold?`golden ${b.name}`:b.name,a=/^[AEIOU]/i.test(nm)?'An':'A';return`${a} *${nm}*, ${this.mm(mm)}! It ${GRABS[w.id]||"has the crumb, and it won't let go"}.`;},
  async landed(s,w,d,o){const L=this.log(),p=World.player;await s.wait(o.quiet?0:26);let out={k:w.k,id:w.id};
    if(w.k==='bug'){const mm=this.size(w.id,w.u),g=L.got[w.id]||(L.got[w.id]={n:0,best:0}),had=G.caught[w.id],rec=g.n>0&&mm>g.best,isNew=!g.n;g.n++;g.best=Math.max(g.best,mm);markSeen(w.id);dexSync();out.mm=mm;
      if(o.intro)await o.intro(s);const text=[].concat(o.line||this.line1(w,mm));if(rec)text.push(`That's your *biggest* ${BUGS[w.id].name} yet!`);const pic={pic:'bug:'+w.id+(w.gold?':gold':'')};
      let go=0;if(had&&!w.gold&&!o.must)go=await Dialog.choose(null,text,['Catch it','Put it back'],Object.assign({cancel:1},pic));else await Dialog.say(null,text,pic);
      if(go===1){this.now=null;Sfx('drip');World.burst(p.px+8,p.py+4,'drop',6,{c:'#e0f8ff'});out.r='back';await s.wait(10);return out;}
      this.now=null;out.r=await s.wild(w.id,w.lv,Object.assign({gold:w.gold,first:true,bg:d.bg||World.map.bg,hello:`The ${w.gold?'golden':'wild'} ${BUGS[w.id].name} is still holding on to the crumb!`},o.fight));if(isNew&&!o.quiet)UI.toast('New in your fishing log: '+BUGS[w.id].name,{life:150,color:'#2c5a7a'});return out;}
    if(w.k==='item'){this.now=null;await s.give(w.id,w.n,{text:`Something in the ${o.dry?'hole':'water'}! You got ${w.n>1?w.n+'× ':''}*${ITEMS[w.id].name}*!`});return out;}
    const t=THINGS[w.id],n=L.things[w.id]=(L.things[w.id]||0)+1,tx=n>1&&t.again?t.again:t.text;await Dialog.say(null,[`You pulled out *${t.name}*.`,...[].concat(typeof tx==='function'?tx(n):tx||[])],{pic:'item:thing_'+w.id});this.now=null;
    if(t.money&&(n===1||!t.once))await s.money(t.money);if(t.item&&n===1)await s.give(...[].concat(t.item));if(t.then)await t.then(s,n);if(n===1)UI.toast('New in your fishing log: '+t.name,{life:150,color:'#2c5a7a'});return out;},

  // ── drawing, in world pixels ──
  /** The person with the rod, in place of the usual picture. True if it was drawn. */
  drawPlayer(e){const n=this.now;if(!n||n.st==='done'&&!n.lx&&!Test.fast||n.st==='up'&&n.t>20||n.st==='done')return false;Chars.rod(X,e.sprite,e.px+8,e.py+15,n.d,n.k,{});return true;},
  drawUnder(){const n=this.now;if(!n||!n.what||!(n.sha>0)||n.dry)return;const w=n.what;X.save();X.globalAlpha=.42*n.sha;X.imageSmoothingEnabled=false;
    if(w.k==='bug'){const im=BugArt.mini(w.id,n.shx>n.x+1?'left':'right',(n.t>>3)&1,{sil:'#0c2440'}),z=(w.big?2.6:1)*(.75+w.u*.5);X.drawImage(im,n.shx-8*z,n.shy-7*z,16*z,14*z);}else{X.fillStyle='#0c2440';X.beginPath();X.ellipse(n.shx,n.shy,7,4,0,0,7);X.fill();}X.restore();
    if(w.gold&&World.t%7===0)World.parts.push({k:'spark',x:n.shx+rnd(-7,7),y:n.shy+rnd(-5,3),t:0,life:20,c:'#ffe860'});},
  drawOver(){const n=this.now;if(n){
      if(n.st!=='done'&&!(n.st==='cast'&&n.t<13)&&n.st!=='up'){const[ax,ay]=this.tip(),taut=n.st==='pull'||n.st==='bite',by=n.by-3+(n.st==='bite'?3:0)+Math.max(n.dip,Math.sin(World.t*.08)*.6),mx=(ax+n.bx)/2,my=(ay+by)/2+(taut?0:7);X.strokeStyle=taut?'#fff':'rgba(255,255,255,.75)';X.lineWidth=.5;X.beginPath();X.moveTo(ax,ay);X.quadraticCurveTo(mx,my,n.bx,by);X.stroke();
        const x=Math.round(n.bx*2)/2,y=Math.round(by*2)/2,low=n.st==='bite'||n.st==='pull';X.fillStyle='#201018';X.fillRect(x-2.5,y-2,5,low?3:5);X.fillStyle='#e8402c';X.fillRect(x-2,y-1.5,4,2);X.fillStyle='#201018';X.fillRect(x-1,y-1,1,1);if(!low){X.fillStyle='#fff';X.fillRect(x-2,y+.5,4,2);}   // the float: a cork, painted like a ladybug
      }
      if((n.st==='up'||n.st==='done')&&n.lx&&n.what)this.drawCatch(n.lx,n.ly-(n.st==='done'?1+Math.sin(World.t*.1):0));}
    const f=this.float;if(f){if(++f.t>70)this.float=null;else{const p=World.player,x=p.px+8,y=p.py-22-Math.min(10,f.t*.5);X.save();X.globalAlpha=clamp((70-f.t)/16,0,1);X.scale(.5,.5);TO(f.text,x*2,y*2,18,f.c,'center');X.restore();}}},
  drawCatch(x,y){const w=this.now.what;if(w.k==='bug'){const im=BugArt.mini(w.id,'left',(World.t>>4)&1,{gold:w.gold}),z=w.big?1.8:1;X.drawImage(im,Math.round(x-im.width*z/2),Math.round(y-im.height*z/2),im.width*z,im.height*z);}else{const im=ItemArt.get(w.k==='item'?w.id:'thing_'+w.id);X.drawImage(im,Math.round(x-9),Math.round(y-10),18,18);}},
  /** The one line of help at the bottom, until you have the hang of it, and the pulling bar for big ones */
  hud(){const n=this.now;if(!n||Dialog.active)return;const a=Input.mode==='touch'?'A':Input.label('a'),new_=this.kinds()<4||n.o.teach;let t='',c='dark';
    if(n.st==='pull'&&n.need){const k=clamp(n.pull/n.need,0,1),w=240,x=GW/2-w/2,y=GH-64;UI.panel(x-14,y-34,w+28,76,'dark');T(`Pull! Press ${a} again and again`,GW/2,y-8,20,'#fff','center');cutRect(x,y+6,w,20,'#12141f',4);cutRect(x+2,y+8,Math.max(8,(w-4)*k),16,k>.7?'#8ae060':'#f8d048',3);return;}
    if(new_)t={wait:'Watch the float…',come:'Something is coming…',near:'Not yet. Wait for the big splash…',bite:`NOW! Press ${a}!`}[n.st]||'';else if(n.st==='bite')t='';if(!t)return;const w=textW(t,20)+44;UI.panel(GW/2-w/2,GH-58,w,38,n.st==='bite'?'box':'dark');T(t,GW/2,GH-32,20,n.st==='bite'?'#c8372c':'#fff','center',n.st==='bite'?'bold':undefined);},
};
/** A cast inside a story. The player must be standing at the water. Returns {k,id,r} or null if nothing came of it.
 *  o:{d:'left' (default: where they look),what:Fish.bug('diver',9),must:true (cast again until it works),line:'the words when it is out' (or a list of pages),intro:async s=>{} (before those words),teach:true,quick:true,fight:{…},at:{x,y,d}} */
S.fish=async function(o={}){const p=World.player,d=o.d||(o.at&&o.at.d)||p.dir;p.dir=d;const l=o.at?[[o.at.x,o.at.y]]:Fish.line(p.x,p.y,d);if(!l.length){console.warn('no water to fish in at',World.map.id,p.x,p.y,d);return null;}const[x,y]=l[l.length-1];for(;;){let r=null;try{r=await Fish.go(S,{x,y,d},o);}finally{Fish.now=null;}if(r||!o.must)return r;await S.wait(12);if(o.again)await o.again(S);p.dir=d;}};
