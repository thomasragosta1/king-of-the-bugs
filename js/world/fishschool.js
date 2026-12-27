'use strict';
// ─────────────────────────────────────────────────────────────
// fishschool.js — who is swimming in the water right now. With the crumb rod in the bag you can see them from the bank:
//   dark shapes of the real animals in that water, small and large, a golden one that glitters, and now and then a glint on the bottom
//   (that is a thing). Fish.any() decides who they are, so the waters in chapters/fishing.js stay the only list.
//   They swim the way they fight (FIGHTS): whirligigs in circles, larvae sit and then shoot off, a water scorpion hangs dead still.
//   School.list                 everybody in view: {w: what it is, x,y: world pixels, st: 'swim' | 'flee' | 'lie' (a glint), a: how clearly you see it,
//                               held: a cast has it, keen: frames in which it takes the next crumb without a nibble,
//                               hail: frames in which it stays about, in the picture or not, because you tapped it and are on your way, call: the cast whose crumb is meant for it}
//   School.at(x,y,r)            the one closest to that pixel
//   School.make(what,x,y)       one more, for a cast that has its catch decided already
// Nobody swims where nothing bites: still waters and the Quiet are empty, and that is how you can tell.
// ─────────────────────────────────────────────────────────────
const School={
  list:[],map:null,tiles:[],_look:0,_first:true,been:new Set(),most:5,
  clear(){this.list=[];this.tiles=[];this._look=0;this._first=true;},
  /** The water they are in, or null when there is nobody to see */
  on(){if(Test.fast||World.quietTo>.5||!Fish.has())return null;const w=Fish.here();return w&&w.bugs.length?w:null;},
  /** Liquid all the way from one pixel to the other, so that nobody swims over a pier */
  open(x,y,u,v){const n=Math.ceil(Math.hypot(u-x,v-y)/8);for(let i=0;i<=n;i++){const k=n?i/n:0,a=Math.floor(lerp(x,u,k)/TS),b=Math.floor(lerp(y,v,k)/TS);if(!World.inside(a,b)||!KIND[World.kind(a,b)].liquid)return false;}return true;},
  wet:(x,y)=>Fish.wet(Math.floor(x/TS),Math.floor(y/TS)),
  /** Tiles with open water in the picture. Looked up about once a second: it goes through every door and object on the way */
  look(){const c=World.cam,x0=Math.floor(c.x/TS),y0=Math.floor(c.y/TS),L=[];for(let y=y0;y<=y0+VH/TS;y++)for(let x=x0;x<=x0+VW/TS;x++)if(Fish.wet(x,y))L.push([x,y]);this.tiles=this.near?L.filter(this.near):L;},
  near:null,   // a contest keeps them where you can reach them
  make(w,x,y,o={}){const F=w.k==='bug'?Fish.way(w.id):{};return Object.assign({w,F,x,y,a:0,t:rint(0,400),st:w.k==='bug'?'swim':'lie',left:chance(.5),to:null,rest:rint(10,90),v:(F.v||.42)*(w.big?.6:1.2-(w.u||.4)*.5),dip:0,keen:0,miss:0,life:w.gold?rint(1300,1900):rint(1800,3600)},o);},
  /** Small, middle and large have to look different from across a pond. z: in a contest every shadow is as long as its bug really is */
  size:w=>w.z?w.z:w.k==='bug'?(w.big?2.4:1)*(.78+Math.min(1.12,w.u)*.95):1,
  add(w,gold=true){const n=Fish.now,p=World.player,free=this.tiles.filter(([x,y])=>!this.list.some(s=>Math.hypot(s.x-x*TS-8,s.y-y*TS-9)<26)&&!(n&&Math.hypot(n.x-x*TS-8,n.y-y*TS-9)<26));if(!free.length)return null;
    let[x,y]=pick(free);for(let i=0;i<2;i++){const[a,b]=pick(free);if(Math.abs(a-p.x)+Math.abs(b-p.y)<Math.abs(x-p.x)+Math.abs(y-p.y))x=a,y=b;}   // a little more often on your side of the pond
    let q=null;const lies=this.list.some(s=>s.st==='lie');for(let i=0;i<9;i++){q=Fish.any(w);if(!q||q.k==='bug'||!lies)break;}if(!q||q.k!=='bug'&&lies)return null;
    if(q.k==='bug'&&q.gold&&(!gold||chance(.5)))q.gold=false;   // you can see them and go for them, so half as many do
    const s=this.make(q,x*TS+8+rnd(-3,3),y*TS+9+rnd(-3,3));this.list.push(s);return s;},
  update(){const W=World;if(this.map!==W.map){this.map=W.map;this.near=null;this.clear();}const w=this.on(),L=this.list;if(!w){if(L.length){for(const s of L)s.a-=.05;this.list=L.filter(s=>s.a>0);}this._look=0;return;}
    if(--this._look<=0){this._look=50;this.look();const c=W.cam;for(const s of L)if(!s.held&&!s.call&&!(s.hail>0)&&(s.x<c.x-40||s.y<c.y-40||s.x>c.x+VW+40||s.y>c.y+VH+40))s.gone=true;
      const want=Math.min(this.most,Math.ceil(this.tiles.length/6)),n=L.filter(s=>!s.gone).length;
      if(this._first&&this.tiles.length){this._first=false;const new_=!this.been.has(W.map.id);this.been.add(W.map.id);for(let i=0;i<want;i++)this.add(w,new_);}   // through a door and back is not a way to find gold
      else if(n<want&&chance(.55))this.add(w);}
    this.boil();for(const s of L)if(!s.held)this.swim(s);this.list=this.list.filter(s=>!s.gone);},
  /** Bubbles all over the water when a frenzy is close, and a lot of them when the next cast is one */
  boil(){const L=Fish.log(),k=L.fz/Fish.need(),T=this.tiles;if(k<.7||!T.length||Fish.rush||this.near){this.hot=false;return;}const full=Fish.boils();if(full&&!this.hot&&!Script.running){this.hot=true;Fish.say('The water is bubbling!','#ffe890');Sfx('bubble');}
    if(World.t%(full?4:16)===0){const[x,y]=pick(T),u=x*TS+rnd(2,14),v=y*TS+rnd(3,14);World.parts.push({k:'ring',low:1,x:u,y:v,t:0,life:full?16:22});if(full)World.burst(u,v,'drop',2,{c:'#e0f8ff',v:.8});}},
  /** From tile to tile, with a rest here and there, each in its own way */
  swim(s){s.t++;if(s.st==='lie'){s.a=Math.min(1,s.a+.03);if(--s.life<0&&!Fish.now)s.gone=true;return;}
    if(s.st==='flee'){s.x+=s.vx;s.y+=s.vy;s.a-=.03;if(s.a<=0||!this.open(s.x,s.y,s.x,s.y))s.gone=true;return;}
    if(this.eyes(s))return;
    if(s.keen>0)s.keen--;else if(--s.life<0){s.a-=.02;if(s.a<=0)s.gone=true;return;}
    const w=s.F.way;s.dip+=((w==='dive'&&!s.keen&&s.t%420>250?1:0)-s.dip)*.06;if(w==='dive'&&s.t%420===5&&s.a>.5)World.parts.push({k:'ring',low:1,x:s.x,y:s.y-4,t:0,life:18});
    s.a=Math.min(1,s.a+.025);if(s.rest>0){s.rest--;return;}
    if(!s.to){const x=Math.floor(s.x/TS),y=Math.floor(s.y/TS),D=DIRN.filter(d=>Fish.wet(x+DIRS[d][0],y+DIRS[d][1]));if(!D.length){s.rest=60;return;}
      const turn=w==='circle'?{up:'right',right:'down',down:'left',left:'up'}[s.d]:null,on=D.filter(d=>d!==OPP[s.d]),d=turn&&D.includes(turn)&&chance(.85)?turn:D.includes(s.d)&&chance(.68)?s.d:pick(on.length?on:D);s.d=d;const j=w==='circle'?1:4;s.to=[(x+DIRS[d][0])*TS+8+rnd(-j,j),(y+DIRS[d][1])*TS+9+rnd(-j,j)];}
    const dx=s.to[0]-s.x,dy=s.to[1]-s.y,r=Math.hypot(dx,dy),v=s.v*(w==='jet'?2.6:w==='row'?Math.max(.25,Math.sin(s.t*.16)*2.1):w==='heavy'?.45:w==='sleep'?.5:1);if(Math.abs(dx)>.5)s.left=dx<0;
    if(r<=v){s.x=s.to[0];s.y=s.to[1];s.to=null;if(chance(w==='circle'?.04:w==='jet'?.75:w==='sleep'?.9:.3))s.rest=w==='sleep'?rint(160,380):w==='jet'?rint(50,150):rint(20,90);}else{s.x+=dx/r*v;s.y+=dy/r*v;}},
  /** You picked this one. While you walk to the bank it stays where it is and looks at you. As soon as the crumb is in the air it turns to it and comes a little closer, and nobody else takes it. True if it did that */
  eyes(s){const n=Fish.now;let x,y;if(s.call&&(n!==s.call||n.st!=='cast'&&n.st!=='wait'))s.call=null;
    if(s.call){x=n.x;y=n.y+4;}else if(s.hail>0){s.hail--;x=World.player.px+8;y=World.player.py+9;}else return false;
    s.a=Math.min(1,s.a+.025);s.dip*=.9;s.to=null;s.rest=12;const dx=x-s.x,dy=y-s.y,r=Math.hypot(dx,dy);if(Math.abs(dx)>1)s.left=dx<0;
    if(s.call&&r>17){const u=s.x+dx/r*.32,v=s.y+dy/r*.32;if(this.open(s.x,s.y,u,v)){s.x=u;s.y=v;}}return true;},
  /** Closest to a pixel. bugs: no glints. water: only with open water in between. Somebody who has tasted the crumb counts as twice as close, but not for a fingertip (tap) */
  at(x,y,r,o={}){let best=null,k=r;for(const s of this.list){if(s.held||s.gone||s.st==='flee'||s.a<.25||o.bugs&&s.st==='lie')continue;const q=Math.hypot(s.x-x,s.y-y)*(s.keen>0&&!o.tap?.5:1);if(q<k&&(!o.water||this.open(s.x,s.y,x,y))){k=q;best=s;}}return best;},
  /** Off it goes, away from a pixel, and out of sight */
  flee(s,x,y){const a=Math.atan2(s.y-y||.1,s.x-x||.1);s.held=false;s.st='flee';s.vx=Math.cos(a)*1.9;s.vy=Math.sin(a)*1.3;s.left=s.vx<0;if(!this.list.includes(s))this.list.push(s);},
  /** Let it swim on from where it is, as if nothing had happened */
  free(s){s.held=false;s.dip=0;if(s.st!=='lie'){s.st='swim';s.to=null;s.rest=20;s.life=Math.max(s.life,300);}if(World.map===this.map&&this.on()&&!this.list.includes(s))this.list.push(s);if(s.st!=='lie'&&!this.wet(s.x,s.y))this.home(s);},
  /** It ended up over the bank or a pier: the nearest open water */
  home(s){let b=null,k=60;for(const[x,y]of this.tiles){const q=Math.hypot(x*TS+8-s.x,y*TS+9-s.y);if(q<k){k=q;b=[x*TS+8,y*TS+9];}}if(b)s.to=b,s.rest=0;else s.life=0;},
  drop(s){s.gone=true;this.list=this.list.filter(q=>q!==s);},
  draw(){for(const s of this.list)this.one(s);},
  one(s,z=1){const w=s.w,a=clamp(s.a,0,1);if(!(a>0))return;X.save();X.imageSmoothingEnabled=false;
    if(w.k!=='bug'){const f=(s.t>>2)%28,had=w.k==='item'||Fish.log().things[w.id];X.globalAlpha=.3*a;X.fillStyle='#0c2440';X.beginPath();X.ellipse(s.x,s.y+1,6,3,0,0,7);X.fill();X.globalAlpha=a;X.fillStyle=had?'#fffbd8':'#ffd850';if(f<6){const r=[0,1,2,3,2,1][f];X.fillRect(s.x-.5,s.y-.5-r,1,1+r*2);X.fillRect(s.x-.5-r,s.y-.5,1+r*2,1);}else X.fillRect(s.x-.5,s.y-.5,1,1);X.restore();return;}
    const im=BugArt.mini(w.id,s.left?'left':'right',(s.t>>(s.rest>0?4:3))&1,{sil:'#0c2440'});z*=this.size(w)*(1-s.dip*.3);X.globalAlpha=.5*a*(1-s.dip*.72);X.drawImage(im,s.x-8*z,s.y-7*z,16*z,14*z);X.restore();
    if(w.gold&&World.t%6===0)World.parts.push({k:'spark',x:s.x+rnd(-7,7)*z,y:s.y+rnd(-5,3)*z,t:0,life:20,c:'#ffe860'});
    // somebody you have not had on the string yet
    if(s.st==='swim'&&!s.held&&!w.z&&a>.8&&s.t%240<60&&!Fish.log().got[w.id]){const x=Math.round(s.x)-2,y=Math.round(s.y-7*z-3-Math.sin(s.t%240/60*Math.PI)*2);for(const[c,o]of[['#12203a',1],['#fff',0]]){X.fillStyle=c;for(const[i,j]of[[1,0],[2,0],[0,1],[3,1],[3,2],[2,3],[2,5]])X.fillRect(x+i,y-6+j+o,1,1);}}},
};
