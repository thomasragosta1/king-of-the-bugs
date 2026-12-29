'use strict';
// ─────────────────────────────────────────────────────────────
// divescene.js — the picture of a dive (js/world/dive.js), the big splash at the end, and the card with everybody on it.
//   Scenes.push('dive',{d,at:[x,y]})   at: where the crumb touched the water, on the screen. Water opens up from there, and closes there again.
//   Gives back {list:Dive.haul(d),pick:i}. pick: the one you want to catch, or -1.
// ─────────────────────────────────────────────────────────────
Scenes.register('dive',{
  enter(a){this.d=a.d;this.at=a.at||[GW/2,GH/2];this.o=a.o||{};this.open=0;this.shut=0;this.hn=Input.hold?Input.hold.n||0:-1;this.stars=[];this.drip=0;this.sel=-1;this.free=0;this.lull=0;this.log=Fish.log();this.wet=false;},
  leave(){Input.crank.mid=null;},
  /** While the water opens and closes you still see where you are standing */
  get modal(){return this.open<16||this.shut>0;},
  update(){const d=this.d,n=Fish.now;Dive.warm(d);if(this.shut){if(++this.shut>13)Scenes.pop(this.res);return;}if(this.open<16)this.open++;
    // a finger counts when it comes down, and only once: after that it turns
    const h=Input.hold,k=h?h.n||0:-1,down=k>this.hn;let pt=null;if(down){this.hn=k;pt=h;}if(Input.tap){if(Input.tap.n===undefined)pt=Input.tap;Input.tap=null;}
    const a=Input.eat('a'),b=Input.eat('b');this.lull=a||pt?0:Math.min(99,this.lull+1);
    if(d.st==='card'){this.keys(a,b,pt);return;}
    Input.crank.grab();const C=Input.crank.read();Input.crank.mid={x:GW/2,y:clamp(d.y-d.cam,60,GH-60)};C.press=Input.held('a');
    if(d.st==='out'){this.flying();return;}
    const stop=b||pt&&Fish.onStop(pt);Dive.step(d,C,(a||!!pt)&&!stop,stop);if(n)n.ha=d.ha;
    if(!this.wet&&d.y>-4){this.wet=true;Sfx('splash',{v:.8});this.spray(d.x,12,3);Input.buzz(12);}
    if(d.st==='out'){this.rows=[];if(d.chain.length)this.burst();else this.done(-1);return;}
    // the picture follows: more room below while it sinks, more above while it climbs, and the last one of the chain never hangs out of it
    const L=d.chain.length?d.T.y-d.y:0,lead=clamp((d.pull>.12?26:-14),-20,30),want=clamp(Math.max(d.y-168+Math.min(60,L*.3)-lead,d.T.y+(d.chain.length?46:0)-GH+58),-150,d.deep+46-GH);d.cam+=(want-d.cam)*(d.t<30?.05:.11);
    for(const p of d.parts){p.t++;if(p.k==='b'){p.y-=p.v;p.x+=Math.sin(p.t*.12+p.a)*.6;if(p.y<3)p.t=999;}else if(p.k==='d'){p.x+=p.vx;p.y+=p.vy;p.vy+=.3;if(p.y>4&&p.vy>0)p.t=999;}}d.parts=d.parts.filter(p=>p.t<(p.k==='r'?40:p.k==='m'?70:p.k==='h'?16:220));for(const p of d.pops)p.t++;d.pops=d.pops.filter(p=>p.t<44);
    if(d.t%(d.boil?5:23)===0&&d.parts.length<(d.boil?50:30))d.puff(rnd(20,GW-20),d.cam+GH+10,rint(1,2));if(d.chain.length>2&&d.t%31===0)Sfx('bubble',{v:.3,r:rnd(.9,1.4)});},
  spray(x,n,v){for(let i=0;i<n;i++)this.d.parts.push({k:'d',x:x+rnd(-14,14),y:-2,vx:rnd(-v,v),vy:-rnd(2,4+v),r:rint(2,5),t:0});},

  // ── out of the water, and onto the card ──
  /** Where everybody is going to sit: [x,y,w,h] on the screen */
  tiles(n){const c=n<=3?n:n<=8?Math.ceil(n/2):Math.ceil(n/3),r=Math.ceil(n/c),w=Math.floor(Math.min(n===1?260:196,(456-(c-1)*8)/c)),h=Math.floor(Math.min(n===1?250:226,(302-(r-1)*8)/r)),y0=60+(302-(h*r+8*(r-1)))/2,out=[];for(let i=0;i<n;i++){const q=i/c|0,k=q===r-1?n-c*q:c;out.push([Math.round(GW/2-(k*w+(k-1)*8)/2+(i-q*c)*(w+8)),Math.round(y0+q*(h+8)),w,h]);}return out;},
  burst(){const d=this.d,L=this.log,N=d.chain.length,T_=this.tiles(N);d.camOut=d.cam;this.spray(GW/2,34,6);this.gap=N>8?6:N>5?8:10;let big={};
    this.rows=d.chain.map((c,i)=>{const g=L.got[c.w.id]||{n:0,best:0},bug=c.w.k==='bug',seen=!!big[c.w.id],best=Math.max(g.best||0,big[c.w.id]||0),q={c,t:-(8+i*this.gap),r:T_[i],bug,sx:c.X,sy:c.Y,rot:c.rot,flip:c.flip,tag:''};if(bug){if(!g.n&&!seen)q.tag='NEW';else if(c.mm>best&&(g.n>2||c.w.giant))q.tag='BIGGEST';big[c.w.id]=Math.max(best,c.mm);}else if(c.w.k==='thing'&&!L.things[c.w.id])q.tag='NEW';return q;});this.T=0;this.low=Math.max(...d.chain.map(c=>c.ty||c.Y));this.most=Math.max(1,...this.rows.map(q=>q.c.mm||0));},
  flying(){const d=this.d;d.ot++;this.T++;d.t++;if(this.T%3===0&&this.T<this.rows.length*this.gap+8)this.spray(GW/2,6,4);
    d.cam+=(-268-d.cam)*.16;for(const p of d.parts){p.t++;if(p.k==='b')p.y-=p.v;else if(p.k==='d'){p.x+=p.vx;p.y+=p.vy;p.vy+=.3;if(p.y>4&&p.vy>0)p.t=999;}}d.parts=d.parts.filter(p=>p.t<160);d.pops.length=0;
    // first the whole chain shoots out of the water. Then they let go, from the top
    const up=q=>q.sy-ease.out(clamp(this.T/20,0,1))*(this.low+60);if(this.T<20&&this.T%2)this.spray(GW/2,7,6);
    let all=true;for(const q of this.rows){q.t++;if(q.t<0)q.y=up(q);if(q.t===0){q.y=up(q)-d.cam;Sfx('whoosh',{r:1.2,v:.5});this.spray(GW/2,8,5);}if(q.t<this.FLY)all=false;else if(q.t===this.FLY){const i=this.rows.indexOf(q);Sfx('pop',{r:.9+i*.07,must:1});if(q.tag)Sfx('star',{r:1+i*.05,tune:1});Input.buzz(q.c.w.giant?50:16);d.hop=10;this.bits(q.r[0]+q.r[2]/2,q.r[1]+q.r[3]/2,q.tag||q.c.w.gold?'star':'dot',q.c.w.giant?22:10);if(q.c.w.giant)Fx.shake(6,18);}}
    if(d.hop>0)d.hop--;this.twinkle();if(all&&this.rows[this.rows.length-1].t>this.FLY+10){d.st='card';this.free=0;this.ct=0;const B=this.rows.filter(q=>q.bug),n=this.rows.length,mm=B.reduce((s,q)=>s+q.c.mm,0),old=this.log.chain||0,rec=mm>old&&B.length>1;this.rec=rec&&old>0;this.cm=(mm/10).toFixed(1);this.log.chain=Math.max(mm,old);if(rec||n>4){Sfx(rec?'applause':'star',{v:.6});for(let i=0;i<4;i++)this.bits(60+i*120,40,'star',6);}}},
  FLY:24,
  bits(x,y,k,n){for(let i=0;i<n;i++){const a=rnd(6.3),v=rnd(1.5,5);this.stars.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-1.5,k,t:0,l:rint(18,36),c:pick(['#ffe050','#fff','#ff9ab8','#8ce8ff','#a8f078'])});}},
  twinkle(){for(const s of this.stars){s.t++;s.x+=s.vx;s.y+=s.vy;s.vy+=.12;s.vx*=.96;}this.stars=this.stars.filter(s=>s.t<s.l);},
  BACK:{x:22,y:372,w:212,h:48},CATCH:{x:246,y:372,w:212,h:48},
  /** The card. Whoever is still turning the reel or hammering A looks first */
  keys(a,b,pt){this.ct++;this.twinkle();for(const q of this.rows)q.t++;if(Input.crank.on&&(Input.held('a')||this.ct<8))this.free=0;const quiet=!Input.hold&&!Input.held('a')&&this.lull>8;if(this.free<1){if(this.ct>14&&(quiet||this.ct>70))this.free=1;return;}
    const bugs=this.rows.map((q,i)=>q.bug?i:-1).filter(i=>i>=0),R=this.rows,end=i=>{Sfx(i>=0?'select':'drip');if(i<0)Sfx('bubble');this.done(i);},on=(r,p)=>p.x>=r.x-4&&p.x<=r.x+r.w+4&&p.y>=r.y-4&&p.y<=r.y+r.h+8;
    if(pt){if(on(this.BACK,pt)){end(-1);return;}if(this.sel>=0&&on(this.CATCH,pt)){end(this.sel);return;}const i=bugs.find(i=>{const[x,y,w,h]=R[i].r;return pt.x>=x-3&&pt.x<=x+w+3&&pt.y>=y-3&&pt.y<=y+h+3;});if(i!==undefined&&i!==this.sel){this.sel=i;R[i].t=this.FLY;Sfx('tick');}return;}
    for(const v of DIRN)if(Input.pressed(v)){const[dx,dy]=DIRS[v];if(this.sel<0){if(v!=='down'&&bugs.length){this.sel=v==='left'?bugs[bugs.length-1]:bugs.reduce((m,i)=>v==='up'&&R[i].r[1]>R[m].r[1]?i:m,bugs[0]);}}
        else{const[x,y,w,h]=R[this.sel].r;let m=-1,k=1e9;for(const i of bugs){const[u,o]=R[i].r,ax=u-x,ay=o-y,f=ax*dx+ay*dy,r=f+(Math.abs(ax*dy)+Math.abs(ay*dx))*2;if(f>4&&r<k){k=r;m=i;}}this.sel=m>=0?m:v==='down'?-1:this.sel;}
        if(this.sel>=0)R[this.sel].t=this.FLY;Sfx('tick');}
    if(b)end(-1);else if(a)end(this.sel);},
  done(i){this.res={list:Dive.haul(this.d),pick:i};this.shut=1;},

  // ═════════════ DRAWING ═════════════
  draw(){const d=this.d;if(!d)return;X.save();
    if(this.modal){const k=this.shut?1-this.shut/13:ease.out(this.open/16),r=Math.max(2,k*k*330),x=lerp(this.at[0],GW/2,k),y=lerp(this.at[1],GH/2,k);this.hole=[x,y,r];X.beginPath();X.arc(x,y,r,0,7);X.clip();}
    X.imageSmoothingEnabled=false;this.water(d);if(d.st==='out'||d.st==='card')this.party(d);else this.hud(d);X.restore();
    if(this.modal){const[x,y,r]=this.hole;for(const[c,w,o]of[['#ffffff',7,0],['#8ce0f0',4,7]]){X.strokeStyle=c;X.lineWidth=w;X.beginPath();X.arc(x,y,r+o,0,7);X.stroke();}}},
  /** A tall picture at double size, only the part that is in view. y: where its top is on the screen */
  tall(im,y,x=0){const a=Math.max(0,Math.floor(-y/2)),b=Math.min(im.height,Math.ceil((GH-y)/2));if(b>a)X.drawImage(im,0,a,im.width,b-a,x,Math.round(y+a*2),im.width*2,(b-a)*2);},
  water(d){const L=d.L,A=DiveArt,cam=Math.round(d.cam),t=d.t,deep=d.deep;
    if(cam<4){X.drawImage(A.sky(L),0,-cam-A.UP,GW,A.UP);if(-cam>A.UP){X.fillStyle=L.sky[0];X.fillRect(0,0,GW,-cam-A.UP+1);}}
    this.tall(A.back(L),-cam);const mx=deep+46-GH;this.tall(A.far(L),-cam*.8-mx*.2);
    // the sun, down to where it doesn't reach
    if(cam<430){X.fillStyle='#e8fff4';for(let i=0;i<5;i++){const x=40+i*104+Math.sin(t*.008+i*2)*24,w=26+i%3*16,l=430+i%2*120,a=.1*clamp(1-cam/430,0,1)*(.7+Math.sin(t*.02+i*1.7)*.3);X.globalAlpha=Math.max(0,a);X.beginPath();X.moveTo(x,-cam);X.lineTo(x+w,-cam);X.lineTo(x+w*1.7-80,-cam+l);X.lineTo(x-w*.6-80,-cam+l);X.fill();}X.globalAlpha=1;}
    this.tall(A.floor(L),-cam);
    for(const w of d.weeds)this.weed(w.im(),w.x,w.y-cam,t+w.t,w.lily?0:7);
    for(const b of d.bugs)if(b.stem)this.weed(b.stem(),b.hx,deep-cam,t+b.n*30,3);
    if(d.guard){const g=d.guard,y=g.hy+40-cam;if(y<GH+60&&y>-70){const im=A.ledge(L),n=A.nest();X.save();if(g.home>0){X.translate(GW,0);X.scale(-1,1);}X.drawImage(im,0,y,im.width*2,im.height*2);X.drawImage(n,26,y-34,n.width*2,n.height*2);X.restore();}}
    const dark=clamp((d.y-60)/(deep*.8),0,1)*L.murk;if(dark>.03){X.globalAlpha=dark;X.drawImage(A.murk(L),0,0,GW,GH);X.globalAlpha=1;}
    if(d.big&&d.big.st==='lurk'&&d.big.x)this.eyes(d,d.big.x,d.big.y-cam);if(d.big&&d.big.st==='rise')this.eyes(d,d.big.x,d.big.y-cam,1);
    for(const b of d.bugs)if(b.k.live==='home'&&b.st!=='fall'){const im=A.bell(),y=b.hy-cam;if(y>-80&&y<GH+80){if(b.st!=='live'){X.strokeStyle='#e8f8ff';X.lineWidth=1.5;X.beginPath();X.moveTo(b.hx,y);X.lineTo(b.x,b.y-cam);X.stroke();}X.drawImage(im,Math.round(b.hx-im.width*.9),Math.round(y-im.height*.95),im.width*2*.9,im.height*2*.9);}}
    for(const p of d.parts)if(p.k==='b'){const y=p.y-cam;if(y>-10&&y<GH+10){const im=A.bubble(p.r);X.drawImage(im,Math.round(p.x-p.r*2),Math.round(y-p.r*2),im.width*2,im.height*2);}}
    for(const p of d.parts)if(p.k==='m'){X.globalAlpha=.55*(1-p.t/70);X.fillStyle=mixHex(L.mud,L.tones[5],.3);X.beginPath();X.ellipse(p.x+p.vx*p.t,p.y-cam-p.t*.3,p.r+p.t*.4,p.r*.6+p.t*.2,0,0,7);X.fill();}X.globalAlpha=1;
    for(const b of d.bugs)this.one(b,cam);if(d.guard)this.guard(d.guard,cam);
    if(d.top)this.duck(d,d.top,cam);
    if(d.st!=='out'&&d.st!=='card'){this.rig(d,cam);}
    this.surface(d,cam);
    if(d.st!=='out'&&d.st!=='card')for(const p of d.pops){const y=p.y-cam-p.t*.9,k=p.t<8?1.7-p.t*.0875:1;X.globalAlpha=clamp((44-p.t)/12,0,1);TO(String(p.s),clamp(p.x+44,30,GW-30),clamp(y,40,GH-20),Math.round(p.z*k),p.c,'center','bold','#12203a',3);X.globalAlpha=1;}},
  weed(im,x,y,t,amp){const n=Math.ceil(im.height/14),w=im.width*2;for(let i=0;i<n;i++){const v=i*14,h=Math.min(14,im.height-v),k=1-v/im.height,Y=Math.round(y-(im.height-v)*2);if(Y>GH||Y+h*2<0)continue;X.drawImage(im,0,v,im.width,h,Math.round((x-w/2+Math.sin(t*.022+v*.03)*amp*k*k)/2)*2,Y,w,h*2);}},
  /** Waves, foam, and where you stand */
  surface(d,cam){const y=-cam;if(y<-12)return;const t=d.t,L=d.L;X.fillStyle=mixHex(L.tones[0],'#ffffff',.55);for(let x=0;x<GW;x+=8)X.fillRect(x,Math.round(y-3+Math.sin(x*.045+t*.05)*2.4+Math.sin(x*.11-t*.031)*1.4),8,3);X.globalAlpha=.5;X.fillStyle='#ffffff';for(let x=0;x<GW;x+=8)if((x*7+t>>4)%5<2)X.fillRect(x,Math.round(y+4+Math.sin(x*.045+t*.05)*2.4),8,2);X.globalAlpha=1;
    for(const p of d.parts)if(p.k==='r'){X.strokeStyle='#ffffff';X.globalAlpha=1-p.t/40;X.lineWidth=2;X.beginPath();X.ellipse(p.x,y,6+p.t*1.4,2+p.t*.2,0,0,7);X.stroke();X.globalAlpha=1;}else if(p.k==='d'){const q=p.y-cam;X.fillStyle=p.r&1?'#ffffff':'#a8ecf4';X.fillRect(Math.round(p.x),Math.round(q),p.r,p.r);}
    if(y>0){const im=DiveArt.bank(L),[tx,ty]=this.tip(d);X.drawImage(im,0,y-34,192,68);const px=GW/2-tx*3,k=d.pull>.12||d.st==='up'?2:1;X.save();X.translate(px,y-15-(d.hop>0?Math.round(Math.sin(d.hop/10*Math.PI)*14):0));X.scale(3,3);Chars.rod(X,'player',0,0,'right',d.st==='out'||d.st==='card'?0:k,{bend:this.bent(d)});X.restore();}},
  bent(d){return d.st==='out'||d.st==='card'?0:d.pull>.5||(d.wt||0)>5?2:d.pull>.15||(d.wt||0)>2?1:0;},
  tip(d){return Chars.rodTip('right',d.pull>.12||d.st==='up'?2:1,this.bent(d));},
  /** The string, the crumb, and everybody who hangs on it */
  rig(d,cam){const y=d.y-cam,top=this.tip(d)[1]*3-15-cam,x0=GW/2,x=d.x,j=(d.wt||0)>4&&d.pull>.4&&Opts.shake?(d.t&2?1:-1):0;
    const a=Math.max(-20,top),at=v=>lerp(x0,x,clamp((v-top)/Math.max(1,y-top),0,1))+j*Math.sin(v*.03);if(y>a){for(const[c,w]of[['#12304a',5],['#fff4d8',2.5]]){X.strokeStyle=c;X.lineWidth=w;X.beginPath();X.moveTo(at(a),a);X.lineTo(at((a+y)/2)+d.sw*20,(a+y)/2);X.lineTo(x,y);X.stroke();}
      for(let v=y-46;v>a;v-=64){const q=at(v)+d.sw*20*(1-Math.abs((v-(a+y)/2)/Math.max(1,(y-a)/2)));X.fillStyle='#12304a';X.fillRect(q-5,v-4,10,8);X.fillStyle='#f05848';X.fillRect(q-3,v-2,6,4);}}
    const k=d.calm?5:clamp(Math.ceil(d.life/d.all*5),1,5),im=DiveArt.crumb(k),low=!d.calm&&d.life<d.all*.12&&d.st==='dive',s=2+(d.quiet===2?.16:0);X.save();X.translate(Math.round(x+(low?Math.sin(d.t*.9)*2:0)),Math.round(y));X.rotate(d.sw*.6+Math.sin(d.t*.05)*.08);X.drawImage(im,-12*s,-12*s,24*s,24*s);X.restore();
    if(this.k!==undefined&&k<this.k&&d.st==='dive'){d.puff(x,d.y,5);for(let i=0;i<5;i++)d.parts.push({k:'c',x:x+rnd(-12,12),y:d.y,t:0});}this.k=k;
    for(const p of d.parts)if(p.k==='c'){p.y+=.35;X.fillStyle='#d8944c';X.globalAlpha=clamp(1-p.t/90,0,1);X.fillRect(Math.round(p.x),Math.round(p.y-cam),4,4);X.globalAlpha=1;}
    d.chain.forEach((c,i)=>this.link(c,cam,i,d));for(const p of d.parts)if(p.k==='h')this.bonk(p.x,p.y-cam,p.t);},
  /** Bonk */
  bonk(x,y,t){const r=16+ease.out(t/16)*34;X.globalAlpha=1-t/16;for(const[c,q]of[['#fff',1],['#ffe050',.62]]){X.fillStyle=c;X.beginPath();for(let i=0;i<16;i++){const a=i*Math.PI/8+t*.04,k=(i&1?.5:1)*r*q;X.lineTo(x+Math.cos(a)*k,y+Math.sin(a)*k);}X.fill();}X.globalAlpha=1;},
  pic(b,fr){return b.w.k==='bug'?BugArt.get(b.w.id,{frame:fr&1,gold:b.w.gold}):ItemArt.get(b.w.k==='thing'?'thing_'+b.w.id:b.w.id);},
  link(c,cam,i,d){const bug=c.w.k==='bug',im=this.pic(c,bug?(c.t>>(d.pull>.2?2:3))+i:0),s=c.s*(c.j>0?1+Math.sin(c.j/10*Math.PI)*.22:1);if(c.Y-cam>GH+90)return;X.save();X.translate(Math.round(c.X),Math.round(c.Y-cam));X.rotate(c.rot);if(c.flip)X.scale(-1,1);X.scale(s,s);if(c.k.ghost)X.globalAlpha=.75;X.drawImage(im,-c.ax,-c.ay);X.restore();if(c.w.gold&&c.t%9===0)this.d.pops.push({x:c.X-44+rnd(-20,20),y:c.Y+rnd(0,40),t:20,s:'*',c:'#ffe050',z:26});},
  /** Over their heads: ? it's thinking about it (stay there!), ! here it comes */
  one(b,cam){const y=b.y-cam;if(y<-90||y>GH+90)return;const bug=b.w.k==='bug',im=this.pic(b,b.fr),s=b.s;X.save();X.translate(Math.round(b.x),Math.round(y));if(!b.left&&bug)X.scale(-1,1);X.rotate(b.left?b.rot:-b.rot*(bug?1:-1));if(bug&&b.k.live==='hang'&&b.st==='live')X.rotate(Math.PI*.5);if(b.k.flip&&b.w.id==='backswim'&&b.st!=='on')X.scale(1,1);X.scale(s,s);if(b.k.ghost)X.globalAlpha=.6;const k=bug?32:12;X.drawImage(im,-k,-k-(bug?6:0));X.restore();
    if(b.st==='lie'&&(b.t>>3)%7<2){X.fillStyle='#fff';const u=b.x+14,v=y-14;X.fillRect(u-7,v-1,14,3);X.fillRect(u-1,v-7,3,14);}
    if(b.w.gold&&b.t%30<12){X.fillStyle='#ffe88c';const a=b.t*.3,u=b.x+Math.cos(a)*24,v=y+Math.sin(a)*16;X.fillRect(u-5,v-1,10,2);X.fillRect(u-1,v-5,2,10);}
    if(b.st==='fall')for(let i=0;i<3;i++){const a=b.t*.16+i*2.1;Fish.star(b.x+Math.cos(a)*26,y-30*s+Math.sin(a)*8,7,'#ffe050','#804008');}
    if(b.st==='see'||b.st==='go'&&b.g<16){const v=y-34*s-8-(b.st==='see'?Math.min(6,b.g):0);X.fillStyle='#12203a';X.fillRect(b.x-7,v-26,14,34);X.fillStyle='#ffe050';X.fillRect(b.x-4,v-23,8,18);X.fillRect(b.x-4,v-1,8,6);}
    else if(b.near>4&&b.st==='live'&&bug){const k=clamp(b.near/b.need,0,1);TO('?',b.x,y-32*s-k*6,Math.round(20+k*16),'#fff','center','bold','#12203a',3);}},
  guard(g,cam){const y=g.y-cam;if(y<-80||y>GH+80)return;const K=GUARDS[this.d.L.guard],im=K.pic(g.f);X.save();X.translate(Math.round(g.x+(g.shake||0)),Math.round(y));if(!g.left)X.scale(-1,1);if(g.proud>0&&g.st==='home')X.rotate(Math.sin(g.t*.4)*.15);X.drawImage(im,-K.w,-K.h,K.w*2,K.h*2);X.restore();if(g.st==='tell'){X.globalAlpha=.16+.1*Math.sin(g.t*.8);X.fillStyle='#ff6048';if(g.t>12)X.fillRect(0,Math.round(y-26),GW,52);X.globalAlpha=1;TO('!',g.x,y-46,44,'#ff7058','center','bold','#12203a',3);}},
  duck(d,u,cam){const y=-cam;if(y<-150)return;if(u.st==='gone'){u.g=(u.g||0)+1;const k=u.g;if(k<90){const im=DiveArt.back_(1);X.save();X.translate(Math.round(u.x+k*4.4),Math.round(y-70-k*k*.05-k*2.2));X.scale(-1,1);X.rotate(.32+Math.sin(k*.9)*.08);X.drawImage(im,-112,-60,224,120);X.restore();if(k%4===0)d.parts.push({k:'d',x:u.x+k*4.4,y:-60-k*2,vx:rnd(-1,1),vy:0,r:3,t:0});}return;}
    const bob=Math.round(Math.sin(u.t*.06)*3),ft=Math.sin(u.t*.12)>0?1:0,A=DiveArt;if(y>0)X.drawImage(A.back_(u.k>.1?0:1),Math.round(u.x-112),y-118+bob,224,120);for(const[x,q]of[[-22,ft],[20,1-ft]]){const f=A.foot(q);X.drawImage(f,Math.round(u.x+x),y+58+bob,48,48);}X.drawImage(A.duck(),Math.round(u.x-104),y-2+bob,208,92);
    if(u.k>0){const im=A.head(u.f),h=Math.round(lerp(-90,-4,u.k));X.save();X.beginPath();X.rect(0,y-4,GW,GH+200);X.clip();X.strokeStyle='#12301c';X.lineWidth=34;X.lineCap='round';X.beginPath();X.moveTo(u.x-66,y);X.lineTo(u.x-72,y+h+16);X.stroke();X.strokeStyle='#208860';X.lineWidth=28;X.stroke();X.drawImage(im,Math.round(u.x-124),y+h,92,88);X.restore();}},
  eyes(d,x,y,up){if(y>GH+20)return;const bl=d.t%140<6&&!up;for(const u of[-16,16]){X.fillStyle='#fff0a0';if(bl)X.fillRect(x+u-9,y-1,18,3);else{X.beginPath();X.ellipse(x+u,y,11,up?13:9,0,0,7);X.fill();X.fillStyle='#200c10';const a=Math.atan2(d.T.y-d.cam-y,d.T.x-x);X.beginPath();X.ellipse(x+u+Math.cos(a)*4,y+Math.sin(a)*3,5,6,0,0,7);X.fill();}}},
  hud(d){if(this.open>14&&d.st==='dive')Fish.stopButton(false,0,'Up');
    if(d.ghost&&d.t>10){const k=d.t/52%1,a=k*Math.PI*2-Math.PI/2,x=GW/2,y=clamp(d.y-d.cam,110,GH-110),R=70;X.globalAlpha=.55;X.strokeStyle='#fff';X.lineWidth=5;X.setLineDash([10,9]);X.beginPath();X.arc(x,y,R,0,7);X.stroke();X.setLineDash([]);X.globalAlpha=1;for(let i=0;i<4;i++){const q=i*Math.PI/2-Math.PI/2,on=Math.cos(a-q)>.72;X.save();X.translate(x+Math.cos(q)*R,y+Math.sin(q)*R);X.rotate(q+Math.PI/2);X.fillStyle='#12203a';X.beginPath();X.moveTo(-15,10);X.lineTo(0,-16);X.lineTo(15,10);X.fill();X.fillStyle=on?'#ffe050':'#d8f0f8';X.beginPath();X.moveTo(-10,7);X.lineTo(0,-10);X.lineTo(10,7);X.fill();X.restore();}const im=DiveArt.thumb();X.drawImage(im,Math.round(x+Math.cos(a)*R-18),Math.round(y+Math.sin(a)*R-14),44,52);}},
  /** They fly, one after the other, each to its own place */
  party(d){const R=this.rows,T0=this.T||0,card=d.st==='card',shade=clamp((T0-6)/16,0,1)*.5;X.fillStyle='rgba(8,28,48,'+shade.toFixed(2)+')';X.fillRect(0,0,GW,GH);
    R.forEach((q,i)=>{const k=clamp(q.t/this.FLY,0,1);if(q.t<0){const c=q.c;X.save();X.translate(Math.round(q.sx),Math.round((q.y===undefined?q.sy:q.y)-d.cam));X.rotate(q.rot+Math.sin(T0*.5+i)*.12);if(q.flip)X.scale(-1,1);X.scale(c.s,c.s);if(c.rot!==undefined&&!c.wave)X.drawImage(this.pic(c,(d.t>>1)+i),-c.ax,-c.ay);X.restore();return;}const[x,y,w,h]=q.r,cx=x+w/2,cy=y+(h-34)/2+6,c=q.c,px=q.bug?64:24,fit=Math.min((w-10)/px,(h-44)/(px-6)),end=Math.min(q.bug?3.2:5,Math.floor(fit*4)/4||fit)*(q.bug?c.w.giant?1.3:.66+.34*Math.sqrt(c.mm/this.most):.9),on=card&&this.sel===i;
      if(k>=1){const b=q.t-this.FLY,z=b<9?1+Math.sin(b/9*Math.PI)*.12:1,W=w*z,H=h*z,X0=cx-W/2,Y0=y+h/2-H/2;cutRect(X0,Y0,W,H,on?'#ffe050':q.c.w.gold?'#d89818':'#12304a',7);cutRect(X0+3,Y0+3,W-6,H-6,on?'#d8f8ff':'#8cdcec',6);cutRect(X0+3,Y0+3+(H-6)*.55,W-6,(H-6)*.45,on?'#b0ecf8':'#5cbcd8',6);
        const hop=on?Math.abs(Math.sin(this.ct*.16))*8:0,im=this.pic(c,(d.t>>3)+i);X.save();X.translate(Math.round(cx),Math.round(cy-hop));X.scale(end*z,end*z);X.drawImage(im,-px/2,-px/2-(q.bug?4:0));X.restore();
        const nm=q.bug?Fish.mm(c.mm).replace('.0 ',' '):'';if(nm)TO(nm,cx,y+h-12,w>120?26:22,'#fff','center','bold','#12304a',3);
        if(q.tag){const tw=textW(q.tag,18,'bold')+14,u=clamp(b/6,0,1);if(u>.1)cutRect(cx-tw/2,y-6,tw*u,24,q.tag==='NEW'?'#1c7c44':'#a85c08',4);if(u>=1)T(q.tag,cx,y+12,18,'#fff','center','bold');}
        return;}
      const u=ease.out(k),X1=lerp(c.wave?GW/2+Math.sin(i*2.4)*60:q.sx,cx,k),Y1=lerp(c.wave?-d.cam:clamp(q.y,-80,-d.cam),cy,u)-Math.sin(k*Math.PI)*(50+Math.min(4,d.power)*14),s=lerp(c.s,end,k),im=this.pic(c,d.t>>1);X.save();X.translate(Math.round(X1),Math.round(Y1));X.rotate((1-k)*(i&1?5:-5));X.scale(s,s);X.drawImage(im,-px/2,-px/2);X.restore();});
    for(const s of this.stars){X.globalAlpha=clamp((s.l-s.t)/10,0,1);if(s.k==='star')Fish.star(s.x,s.y,9,s.c,'#804008');else{X.fillStyle=s.c;X.fillRect(s.x-3,s.y-3,6,6);}X.globalAlpha=1;}
    // the headline: who is just landing, then how many
    const L=R.filter(q=>q.t>=this.FLY),last=L[L.length-1],q=card?this.sel>=0?R[this.sel]:R.length===1?R[0]:null:last;let t='';if(q)t=q.bug?(q.c.w.gold?'Golden ':'')+BUGS[q.c.w.id].name:q.c.w.k==='thing'?THINGS[q.c.w.id].name:ITEMS[q.c.w.id].name+(q.c.w.n>1?' ×'+q.c.w.n:'');else if(card)t=(this.rec?'Record! ':'')+`${R.filter(q=>q.bug).length} bugs, ${this.cm} cm!`.replace('.0 ',' ');
    if(t){const z=textW(t,34,'bold')>440?26:34;TO(t,GW/2,42,z,this.rec&&card&&this.sel<0?'#ffe050':'#fff','center','bold','#12304a',3);}
    if(card){const y=Math.round(lerp(70,0,ease.out(clamp(this.ct/10,0,1)))),B=(r,t,on,dim)=>{cutRect(r.x,r.y+y+4,r.w,r.h,'#0c1c30',6);cutRect(r.x,r.y+y,r.w,r.h,on?'#12304a':'#12304a',6);cutRect(r.x+3,r.y+3+y,r.w-6,r.h-6,on?'#ffd848':dim?'#7c98a8':'#fff6e0',5);T(t,r.x+r.w/2,r.y+33+y,26,dim?'#4c6474':INK,'center','bold');};
      const any=R.some(q=>q.bug);B(any?this.BACK:Object.assign({},this.BACK,{x:134}),any?R.length>1?'Put them back':'Put it back':'OK',this.sel<0);if(any)B(this.CATCH,'Catch it',this.sel>=0,this.sel<0);}},
});
