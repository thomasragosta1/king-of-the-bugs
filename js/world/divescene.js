'use strict';
// ─────────────────────────────────────────────────────────────
// divescene.js — the picture of a dive (js/world/dive.js), from the splash to the ring at the top. What happens on land after that: js/world/diveland.js
//   Scenes.push('dive',{d,at:[x,y]})   at: where the crumb touched the water, on the screen. Water opens up from there, and closes there again.
//   Gives back {list:Dive.haul(d),pick,yank:'gold'|'good'|null,lost,t}, pick: the one that comes along, or -1. null when you took the line out before anybody was on it.
//   d.o.each() once a frame · hud() on top of everything · cut() true: time is up · over: the whole picture is the other way up, and only you and the words aren't · tell, teller: words over it while the pale thumb shows ([for rolling, for stopping] or just one) · card:false: no card
// ─────────────────────────────────────────────────────────────
Scenes.register('dive',Object.assign({
  /** Where the picture is while you stand in it: how far above the water its upper edge is */
  LAND:-216,
  enter(a){const d=this.d=a.d;this.at=a.at||[GW/2,GH/2];this.o=d.o||{};this.over=!!this.o.over;this.open=0;this.shut=0;this.hn=Input.hold?Input.hold.n||0:-1;this.stars=[];this.sel=-1;this.free=0;this.lull=0;this.rows=[];this.T=0;this.bye=0;this.best=null;this.log=Fish.log();this.wet=false;this.k=5;this.hy=0;d.cam=this.LAND;this.h={x:84,y:0,z:3,lean:0,taut:0,yank:0,ha:0};this.start=d.t;},
  leave(){Input.crank.mid=null;},
  /** While the water opens and closes you still see where you are standing */
  get modal(){return this.open<16||this.shut>0;},
  update(){const d=this.d,n=Fish.now,o=this.o;Dive.warm(d);if(o.each)o.each();if(this.bye){this.leaves();return;}if(this.shut){if(++this.shut>this.SHUT)Scenes.pop(this.res);return;}if(this.open<16)this.open++;
    // a finger counts when it comes down, and only once: after that it turns
    const h=Input.hold,k=h?h.n||0:-1,down=k>this.hn;let pt=null;if(down){this.hn=k;pt=h;}if(Input.tap){if(Input.tap.n===undefined)pt=Input.tap;Input.tap=null;}
    const a=Input.eat('a'),b=Input.eat('b');this.lull=a||pt?0:Math.min(99,this.lull+1);if(d.st==='card'){this.keys(a,b,pt);return;}
    Input.crank.grab();const C=Input.crank.read();Input.crank.mid={x:GW/2,y:this.reelAt()};C.press=Input.held('a');
    if(d.st==='out'){this.flying();return;}
    if(o.cut&&!d.cutting&&o.cut())Dive.cut(d);
    const stop=b||pt&&d.st==='dive'&&!this.telling&&Fish.onStop(pt);if(d.st==='dive'||d.st==='up'||d.st==='yank')Dive.step(d,C,(a||!!pt)&&!stop,stop);if(n)n.ha=d.ha;
    if(!this.wet&&d.y>-4){this.wet=true;Sfx('splash',{v:.8});this.spray(d.x,14,3);Input.buzz(12);}
    if(d.st==='out'){if(d.chain.length)this.burst();else this.done(-1);return;}
    this.telling=this.tells();this.follow(d);this.air(d);
    if(d.t%(d.boil?5:23)===0&&d.parts.length<(d.boil?50:30))d.puff(rnd(20,GW-20),d.cam+GH+10,rint(1,2));if(d.chain.length>2&&d.t%31===0)Sfx('bubble',{v:.3,r:rnd(.9,1.4)});},
  /** The picture follows: the crumb a little above the middle, and the last one of the string never hangs out of it. Nearly home, you see where you stand */
  follow(d){const L=d.T.y-d.y,tell=this.telling?46:0,home=clamp((150-d.y)/110,0,1),want=clamp(Math.max(d.y-172-tell+Math.min(62,L*.22),d.chain.length?d.T.y+34-GH:-999),this.LAND,d.deep+40-GH);let to=lerp(want,this.LAND,d.st==='yank'?1:d.plunged?home*home:d.y<-4?1:0);if(d.y>150)to=Math.min(to,d.y-120-tell);if(d.big&&d.big.st==='eyes')to=Math.min(d.deep+40-GH,Math.max(to,d.big.y-GH+70));d.cam+=(to-d.cam)*(d.t<14?.03:!d.plunged?.1:d.st==='yank'?.16:.1);
    const h=this.h,w=d.wt;h.lean+=((d.st==='yank'?.55+Math.sin(d.t*.3)*.1:clamp(d.pull,0,1)*clamp(.25+w*.06,0,1))-h.lean)*.12;h.taut+=(clamp((d.st==='yank'?.5:Math.max(0,d.pull)*.5)+w*.04,0,1)-h.taut)*.15;h.ha=d.ha;},
  /** Bubbles, drops, mud and numbers */
  air(d){for(const p of d.parts){p.t++;if(p.k==='b'){p.y-=p.v;p.x+=Math.sin(p.t*.12+p.a)*.6;if(p.y<3)p.t=999;}else if(p.k==='d'){p.x+=p.vx;p.y+=p.vy;p.vy+=.3;if(p.y>4&&p.vy>0)p.t=999;}}d.parts=d.parts.filter(p=>p.t<(p.k==='r'?40:p.k==='m'?70:p.k==='h'?16:p.k==='c'?80:220));for(const p of d.pops)p.t++;d.pops=d.pops.filter(p=>p.t<44);if(d.bite>0)d.bite--;},
  spray(x,n,v){for(let i=0;i<n;i++)this.d.parts.push({k:'d',x:x+rnd(-14,14),y:-2,vx:rnd(-v,v),vy:-rnd(2,4+v),r:rint(2,5),t:0});},
  /** What somebody has to say about it (o.tell), for as long as the pale thumb shows, and long enough to read it. Two of them: the second one is for the other half */
  tells(){const t=this.o.tell,d=this.d;if(!t||d.st!=='dive'||!d.plunged||d.y<110)return'';const h=d.help||(this.told===undefined?'roll':''),s=Array.isArray(t)?t[h==='stop'?1:0]:h==='stop'?'':t;if(h&&s&&this.said!==s){this.said=s;this.told=60+s.length*2.4;}else if(this.told>0&&!d.help)this.told--;return this.told>0?this.said:'';},
  /** The reel hangs over the picture where the string comes in. It goes up and away when you come into view: then it's in your hands */
  reelAt(){return (this.telling?112:44)-this.hy;},

  // ═════════════ DRAWING ═════════════
  draw(){const d=this.d;if(!d)return;X.save();
    if(this.modal){const k=this.shut?1-this.shut/this.SHUT:ease.out(this.open/16),r=Math.max(2,k*k*330),x=lerp(this.at[0],GW/2,k),y=lerp(this.at[1],GH/2,k);this.hole=[x,y,r];X.beginPath();X.arc(x,y,r,0,7);X.clip();}
    X.imageSmoothingEnabled=false;if(d.st==='card'||d.st==='out'&&this.T>=this.LEAP)this.land(d);
    else{X.save();if(this.over){X.translate(0,GH);X.scale(1,-1);}this.water(d);X.restore();if(this.over)this.you(d);if(d.st==='yank')this.halo(d);if(d.st==='out')this.leap(d);else this.hud(d);}
    if(this.o.hud)this.o.hud();X.restore();
    if(this.modal){const[x,y,r]=this.hole;for(const[c,w,o]of[['#ffffff',7,0],['#8ce0f0',4,7]]){X.strokeStyle=c;X.lineWidth=w;X.beginPath();X.arc(x,y,r+o,0,7);X.stroke();}}},
  /** Words and signs in the water. They stay the right way up when nothing else does */
  say(t,x,y,z,c='#fff',w=3){if(!this.over){TO(t,x,y,z,c,'center','bold','#12203a',w);return;}X.save();X.translate(x,y-z*.35);X.scale(1,-1);TO(t,0,z*.35,z,c,'center','bold','#12203a',w);X.restore();},
  /** A tall picture at double size, only the part that is in view. y: where its top is on the screen */
  tall(im,y,x=0){const a=Math.max(0,Math.floor(-y/2)),b=Math.min(im.height,Math.ceil((GH-y)/2));if(b>a)X.drawImage(im,0,a,im.width,b-a,x,Math.round(y+a*2),im.width*2,(b-a)*2);},
  /** The same for a picture that is empty in the middle: only its edges, and all of it at the bottom */
  sides(im,y){const e=DivePic.edges(im),a=Math.max(0,Math.floor(-y/2)),b=Math.min(im.height,Math.ceil((GH-y)/2)),c=clamp(e.cut,a,b);if(c>a){if(e.l)X.drawImage(im,0,a,e.l,c-a,0,Math.round(y+a*2),e.l*2,(c-a)*2);if(e.r)X.drawImage(im,im.width-e.r,a,e.r,c-a,(im.width-e.r)*2,Math.round(y+a*2),e.r*2,(c-a)*2);}if(b>c)X.drawImage(im,0,c,im.width,b-c,0,Math.round(y+c*2),im.width*2,(b-c)*2);},
  water(d){const L=d.L,A=DiveArt,cam=Math.round(d.cam),t=d.t,deep=d.deep,play=d.st!=='out';
    if(cam<4){X.drawImage(A.sky(L),0,-cam-A.UP,GW,A.UP);if(-cam>A.UP){X.fillStyle=L.sky[0];X.fillRect(0,0,GW,-cam-A.UP+1);}}
    this.tall(A.back(L),-cam);const mx=deep+46-GH;this.tall(A.far(L),-cam*.8-mx*.2);
    // the sun, down to where it doesn't reach
    if(cam<430&&!L.dry){X.fillStyle='#e8fff4';for(let i=0;i<5;i++){const x=40+i*104+Math.sin(t*.008+i*2)*24,w=26+i%3*16,l=430+i%2*120,a=.1*clamp(1-cam/430,0,1)*(.7+Math.sin(t*.02+i*1.7)*.3);X.globalAlpha=Math.max(0,a);X.beginPath();X.moveTo(x,-cam);X.lineTo(x+w,-cam);X.lineTo(x+w*1.7-80,-cam+l);X.lineTo(x-w*.6-80,-cam+l);X.fill();}X.globalAlpha=1;}
    this.sides(A.floor(L),-cam);
    for(const w of d.weeds)this.weed(w.im(),w.x,w.y-cam,t+w.t,w.lily?0:7);
    for(const b of d.bugs)if(b.stem)this.weed(b.stem(),b.hx,deep-cam,t+b.n*30,3);
    for(const s of d.shelves)this.shelf(L,s.side,s.y-16-cam);if(d.guard){const g=d.guard,y=g.hy+40-cam;this.shelf(L,g.home,y,true);}
    const dark=clamp((d.y-60)/(deep*.8),0,1)*L.murk;if(dark>.03){X.globalAlpha=dark;X.drawImage(A.murk(L),0,0,GW,GH);X.globalAlpha=1;}
    if(d.dim>.02){X.globalAlpha=d.dim*.62;X.fillStyle='#030814';X.fillRect(0,0,GW,GH);X.globalAlpha=1;}
    for(const b of d.bugs)if(b.k.live==='home'&&b.st!=='fall'){const im=A.bell(),y=b.hy-cam;if(y>-80&&y<GH+80){if(b.st!=='live'||b.mind>.1){X.strokeStyle='#e8f8ff';X.lineWidth=1.5;X.beginPath();X.moveTo(b.hx,y);X.lineTo(b.x,b.y-cam);X.stroke();}X.globalAlpha=d.hush?1-d.dim*.85:1;X.drawImage(im,Math.round(b.hx-im.width*.9),Math.round(y-im.height*.95),im.width*2*.9,im.height*2*.9);X.globalAlpha=1;}}
    this.bubbles(d,cam,L);for(const b of d.bugs)if(b.st!=='go'&&b.st!=='see')this.one(b,cam,d);if(d.guard)this.guard(d.guard,cam);if(d.big)this.big(d,d.big,cam);
    if(d.top)this.duck(d,d.top,cam);this.surface(d,cam);if(play)this.rig(d,cam);for(const b of d.bugs)if(b.st==='go'||b.st==='see')this.one(b,cam,d);
    if(play)for(const p of d.pops){const y=p.y-cam-p.t*.9,k=p.t<8?1.7-p.t*.0875:1;X.globalAlpha=clamp((44-p.t)/12,0,1);if(p.clean&&p.t<26)Fish.star(clamp(p.x,30,GW-30),clamp(y,40,GH-20)-10,30*k,'#fff6c0','#c88a10');this.say(String(p.s),clamp(p.x,30,GW-30),clamp(y,40,GH-20),Math.round(p.z*k),p.c);X.globalAlpha=1;}},
  bubbles(d,cam,L){for(const p of d.parts)if(p.k==='b'){const y=p.y-cam;if(y>-10&&y<GH+10){if(L.dry){X.fillStyle='#e8cf98';X.globalAlpha=.5;X.fillRect(Math.round(p.x),Math.round(y),p.r+1,p.r+1);X.globalAlpha=1;continue;}const im=DiveArt.bubble(p.r);X.drawImage(im,Math.round(p.x-p.r*2),Math.round(y-p.r*2),im.width*2,im.height*2);}}
    for(const p of d.parts)if(p.k==='m'){X.globalAlpha=.55*(1-p.t/70);X.fillStyle=mixHex(L.mud,L.tones[5],.3);X.beginPath();X.ellipse(p.x+p.vx*p.t,p.y-cam-p.t*.3,p.r+p.t*.4,p.r*.6+p.t*.2,0,0,7);X.fill();}X.globalAlpha=1;},
  shelf(L,side,y,nest){if(y>GH+60||y<-70)return;const im=DiveArt.ledge(L);X.save();if(side>0){X.translate(GW,0);X.scale(-1,1);}X.drawImage(im,0,Math.round(y),im.width*2,im.height*2);if(nest){const n=DiveArt.nest();X.drawImage(n,26,Math.round(y-34),n.width*2,n.height*2);}X.restore();},
  weed(im,x,y,t,amp){const n=Math.ceil(im.height/14),w=im.width*2,at=i=>{const k=1-i*14/im.height;return Math.round((x-w/2+Math.sin(t*.022+i*.42)*amp*k*k)/2)*2;};let i=Math.max(0,Math.floor((im.height-y/2-7)/14)),q=at(i);   // in slices, and slices that stand the same way are one
    while(i<n){let e=i+1,z=q;while(e<n&&(z=at(e))===q)e++;const v=i*14,h=Math.min(e*14,im.height)-v,Y=Math.round(y-(im.height-v)*2);if(Y>GH)return;if(Y+h*2>0)X.drawImage(im,0,v,im.width,h,q,Y,w,h*2);i=e;q=z;}},
  /** Waves, foam, and where you stand */
  surface(d,cam){const y=-cam;if(y<-12)return;const t=d.t,L=d.L;if(!L.dry){X.fillStyle=mixHex(L.tones[0],'#ffffff',.55);for(let x=0;x<GW;x+=8)X.fillRect(x,Math.round(y-3+Math.sin(x*.045+t*.05)*2.4+Math.sin(x*.11-t*.031)*1.4),8,3);X.globalAlpha=.5;X.fillStyle='#ffffff';for(let x=0;x<GW;x+=8)if((x*7+t>>4)%5<2)X.fillRect(x,Math.round(y+4+Math.sin(x*.045+t*.05)*2.4),8,2);X.globalAlpha=1;}
    for(const p of d.parts)if(p.k==='r'&&!L.dry){X.strokeStyle='#ffffff';X.globalAlpha=1-p.t/40;X.lineWidth=2;X.beginPath();X.ellipse(p.x,y,6+p.t*1.4,2+p.t*.2,0,0,7);X.stroke();X.globalAlpha=1;}
    if(y>0&&!this.over){X.drawImage(DiveArt.bank(L),0,y-34,192,68);this.you(d);}this.drops(d,y,L);},
  drops(d,y,L){for(const p of d.parts)if(p.k==='d'){X.fillStyle=L.dry?(p.r&1?'#f4e4b8':'#d8b878'):p.r&1?'#ffffff':'#a8ecf4';X.fillRect(Math.round(p.x),Math.round(p.y+y),p.r,p.r);}},
  /** You, large, with the rod. In Way Up High you stand below the water, the right way up */
  you(d){const h=this.h,y=-Math.round(d.cam);if(y<20)return;h.y=this.over?GH-8+(216-y):y-15;if(this.over){const g=ramp(d.L.grass);X.fillStyle=g[2];X.fillRect(0,h.y-6,GW,40);X.fillStyle=g[3];X.fillRect(0,h.y-6,GW,3);}DivePic.hero(h);const R=DivePic.stick(h);if(d.st==='out')return;
    const cx=d.x,cy=this.over?GH-(d.y-d.cam):d.y-d.cam;if(!this.over)return;this.string(R.tx,R.ty,cx,cy,0);},
  string(x0,y0,x1,y1,sag,j=0){for(const[c,w]of[['#12304a',5],['#fff4d8',2.5]]){X.strokeStyle=c;X.lineWidth=w;X.beginPath();X.moveTo(x0,y0);X.quadraticCurveTo((x0+x1)/2+sag+j,(y0+y1)/2,x1,y1);X.stroke();}},
  /** The string, the crumb, and everybody who hangs on it. The crumb lies on top of whoever holds it: it's what you look for */
  rig(d,cam){const y=d.y-cam,x=d.x,home=-cam>20&&!this.over,j=d.wt>4&&d.pull>.4&&Opts.shake?(d.t&2?1.4:-1.4):0;let x0=x,y0=-20;if(home){const R=DivePic.rod(this.h);x0=R.tx;y0=R.ty;}if(this.over&&-cam>20){}else{this.string(x0,y0,x,y-8,d.sw*34,j);for(let v=y-60;v>Math.max(10,y0+20)&&!home;v-=72){const k=(v-y0)/(y-y0),q=x+(d.sw*34+j)*2*k*(1-k);X.fillStyle='#12304a';X.fillRect(q-5,v-4,10,8);X.fillStyle='#f05848';X.fillRect(q-3,v-2,6,4);}}
    for(let i=d.chain.length-1;i>=0;i--)this.link(d.chain[i],cam,i,d);
    const n=Dive.bites(d);if(n>0){const im=DiveArt.crumb(n),low=n===1&&!d.calm&&d.st==='dive',s=2+(d.bite>0?Math.sin(d.bite/10*Math.PI)*.5:d.quiet===2?.14:0);X.save();X.translate(Math.round(x+(low?Math.sin(d.t*.9)*2:0)),Math.round(y));X.rotate(d.sw*.6+Math.sin(d.t*.05)*.08);if(!d.chain.length||d.help){X.globalAlpha=.28+.1*Math.sin(d.t*.12);X.fillStyle='#fff6c0';X.beginPath();X.arc(0,0,34,0,7);X.fill();X.globalAlpha=1;}X.drawImage(im,-12*s,-12*s,24*s,24*s);X.restore();}
    if(n<this.k){for(let i=0;i<7;i++)d.parts.push({k:'c',x:x+rnd(-14,14),y:d.y+rnd(-4,8),t:0});this.k=n;}
    for(const p of d.parts)if(p.k==='c'){p.y+=.5;X.fillStyle=p.x&1?'#d8944c':'#f0bc7c';X.globalAlpha=clamp(1-p.t/80,0,1);X.fillRect(Math.round(p.x),Math.round(p.y-cam),5,5);X.globalAlpha=1;}
    for(const p of d.parts)if(p.k==='h')this.bonk(p.x,p.y-cam,p.t);},
  /** Bonk */
  bonk(x,y,t){const r=16+ease.out(t/16)*34;X.globalAlpha=1-t/16;for(const[c,q]of[['#fff',1],['#ffe050',.62]]){X.fillStyle=c;X.beginPath();for(let i=0;i<16;i++){const a=i*Math.PI/8+t*.04,k=(i&1?.5:1)*r*q;X.lineTo(x+Math.cos(a)*k,y+Math.sin(a)*k);}X.fill();}X.globalAlpha=1;},
  link(c,cam,i,d){if(c.Y-cam>GH+120)return;if(c.k.chain)c.k.chain(c,d);const bug=c.w.k==='bug',im=DivePic.rim(c.w,bug?(c.t>>(d.pull>.2?2:3))+i:0),s=c.s*(c.j>0?1+Math.sin(c.j/c.jn*Math.PI)*.22:1);X.save();X.translate(Math.round(c.X),Math.round(c.Y-cam));X.rotate(c.rot);if(c.flip)X.scale(-1,1);X.scale(s,s);if(c.k.ghost)X.globalAlpha=.85;X.drawImage(im,-c.ax-2,-c.ay-2);X.restore();if(c.w.gold)this.glint(c.X+Math.sin(c.t*.3)*20,c.Y-cam+20+Math.cos(c.t*.23)*24,c.t);},
  glint(x,y,t){if(t%14>8)return;X.fillStyle='#fff2a0';X.fillRect(Math.round(x)-6,Math.round(y)-1,12,2);X.fillRect(Math.round(x)-1,Math.round(y)-6,2,12);},
  /** Somebody who isn't on it yet. Dim while it doesn't care. ? it's thinking about it: stay! ! here it comes. … no, too hasty for me */
  one(b,cam,d){const y=b.y-cam;if(y<-90||y>GH+90)return;const bug=b.w.k==='bug',near=b.st==='see'||b.st==='go'||b.st==='fall'||b.st==='lie'||b.mind>.1&&b.st==='live'||b.first&&d.plunged,s=b.s*(b.mind>0&&b.st==='live'?1+b.mind*.1:1),u=b.fl>0&&b.st==='live'?Math.sin(b.fl*2)*3:0;b.lit=clamp((b.lit||0)+(near?.12:-.06),0,1);
    X.save();X.translate(Math.round(b.x+u),Math.round(y));if(!b.left&&bug)X.scale(-1,1);X.rotate(b.left?b.rot:-b.rot*(bug?1:-1));if(bug&&b.k.live==='hang'&&b.st==='live')X.rotate(Math.PI*.5);X.scale(s,s);const k=bug?32:12,q=bug?6:0,a=(b.k.ghost?.75:1)*(d.hush?1-d.dim*.85:1);if(b.lit<1){X.globalAlpha=a;X.drawImage(DivePic.dim(b.w,b.fr,d.L),-k,-k-q);}if(b.lit>0){X.globalAlpha=a*b.lit;X.drawImage(DivePic.of(b.w,b.fr),-k,-k-q);}X.restore();X.globalAlpha=1;if(d.hush)return;
    if(b.st==='lie'&&(b.t>>3)%7<2)this.glint(b.x+14,y-14,0);if(b.w.gold){const a=b.t*.2;this.glint(b.x+Math.cos(a)*26,y+Math.sin(a)*18,b.t);}
    if(b.st==='fall')for(let i=0;i<3;i++){const a=b.t*.16+i*2.1;Fish.star(b.x+Math.cos(a)*26,y-24*s+Math.sin(a)*8,7,'#ffe050','#804008');}
    if(b.st==='see'||b.st==='go'&&b.g<14)this.say('!',b.x,y-20*s-8-(b.st==='see'?Math.min(6,b.g):0),b.shy?44:32,'#ffe050');
    else if(b.st==='live'&&b.shy){if(b.mind>.06)this.say('?',b.x,y-22*s-b.mind*6,Math.round(24+b.mind*20),b.mind>.7?'#ffe050':'#fff');else if(b.mind<-.2)this.say('…',b.x,y-20*s-6,30,'#c8dce8');}},
  guard(g,cam){const y=g.y-cam;if(y<-80||y>GH+80)return;const K=GUARDS[this.d.L.guard],im=K.pic(g.f);if(g.st==='tell'||g.st==='rush'&&g.t<8){X.globalAlpha=g.told<20?.1:.17+(Opts.flash?.08*Math.sin(g.told*.5):0);X.fillStyle='#ff6048';X.fillRect(0,Math.round(y-28),GW,56);X.globalAlpha=1;}X.save();X.translate(Math.round(g.x+(g.shake||0)),Math.round(y));if(!g.left)X.scale(-1,1);if(g.proud>0&&g.st==='home')X.rotate(Math.sin(g.t*.4)*.15);X.drawImage(im,-K.w,-K.h,K.w*2,K.h*2);X.restore();if(g.st==='tell')this.say('!',g.x,y-46,48,'#ff7058');},
  /** The giant: two eyes in the dark, and more and more of it behind them. The crab has ten */
  big(d,g,cam){if(g.st==='wait'||g.st==='on'||g.st==='drag'||g.st==='gone'&&g.t>30)return;const y=g.y-cam,k=g.k||0,w=g.w,a=g.st==='gone'?1-g.t/30:1,o=g.st==='gone'?Math.max(0,1-g.t/14):g.open;if(g.k===undefined)return;const come=g.st==='come'?Math.min(1,g.t/20):0,z=lerp(2.5,3.1,k),flip=g.x<d.x;
    X.save();X.translate(Math.round(g.x),Math.round(y+34));if(flip)X.scale(-1,1);X.rotate(come*.7*1);X.scale(z,z);X.globalAlpha=a*(.35+k*.4);X.drawImage(DivePic.dark(w),-32,-38);if(come){X.globalAlpha=come;X.drawImage(DivePic.of(w,g.t>>2),-32,-38);}else if(k>.35){X.globalAlpha=(k-.35)*.55;X.drawImage(DivePic.of(w,g.t>>4),-32,-38);}X.restore();X.globalAlpha=1;if(come>.6)return;
    const r=9+k*7,L=g.boss?[[-1,0,1],[1,0,1],[-2.3,-.7,.7],[2.3,-.7,.7],[-3.4,.2,.6],[3.4,.2,.6],[-.6,-1.6,.55],[.6,-1.6,.55],[-1.9,1.2,.5],[1.9,1.2,.5]]:[[-1.15,0,1],[1.15,0,1]],bl=g.t%110>103;L.forEach(([u,v,q],i)=>{const e=clamp(o*(1+L.length*.1)-(i>>1)*.12,0,1);if(e<=0)return;const R=r*q,x=g.x+u*r*1.25,Y=y+v*r*1.4,h=bl?.12:e;X.globalAlpha=a;X.fillStyle='#0a1020';X.beginPath();X.ellipse(x,Y,R+3,R*h+3,0,0,7);X.fill();X.fillStyle='#fff0a0';X.beginPath();X.ellipse(x,Y,R,R*h,0,0,7);X.fill();if(h>.5){const an=Math.atan2(d.y-g.y,d.x-g.x);X.fillStyle='#200c10';X.beginPath();X.ellipse(x+Math.cos(an)*R*.42,Y+Math.sin(an)*R*.42,R*.5,R*.55,0,0,7);X.fill();X.fillStyle='#fff';X.fillRect(Math.round(x+Math.cos(an)*R*.42-R*.3),Math.round(Y+Math.sin(an)*R*.42-R*.35),3,3);}X.globalAlpha=1;});},
  duck(d,u,cam){const y=-cam,A=DiveArt;if(y<-330)return;if(u.st==='gone'){u.g=(u.g||0)+1;const k=u.g;if(k<90){const im=A.back_(1);X.save();X.translate(Math.round(u.x+k*4.4),Math.round(y-70-k*k*.05-k*2.2));X.scale(-1,1);X.rotate(.32+Math.sin(k*.9)*.08);X.drawImage(im,-112,-60,224,120);X.restore();if(k%4===0)d.parts.push({k:'d',x:u.x+k*4.4,y:-60-k*2,vx:rnd(-1,1),vy:0,r:3,t:0});}return;}
    const bob=Math.round(Math.sin(u.t*.06)*3),ft=Math.sin(u.t*.12)>0?1:0;if(y>0)X.drawImage(A.back_(u.k>.1?0:1),Math.round(u.x-112),y-118+bob,224,120);for(const[x,q]of[[-22,ft],[20,1-ft]]){const f=A.foot(q);X.drawImage(f,Math.round(u.x+x),y+58+bob,48,48);}X.drawImage(A.duck(),Math.round(u.x-104),y-2+bob,208,92);
    if(u.k>.02&&u.hy!==undefined){const im=A.head(u.f),k=ease.out(clamp(u.k,0,1)),hx=lerp(u.x-66,u.hx,k),hy=lerp(-50,u.hy,k),n=u.saw>8&&u.st==='look'&&Opts.shake?Math.sin(u.t*.9)*1.5:0;X.save();X.beginPath();X.rect(0,y-4,GW,GH+400);X.clip();X.lineCap='round';for(const[c,w]of[['#12301c',32],['#208860',26]]){X.strokeStyle=c;X.lineWidth=w;X.beginPath();X.moveTo(u.x-66,y);X.quadraticCurveTo(u.x-64,y+hy*.6,hx+8,y+hy-24);X.stroke();}X.lineCap='butt';X.drawImage(im,Math.round(hx-52+n),Math.round(y+hy-44),92,88);X.restore();if(u.st==='look'&&u.saw>6)this.say('!',hx+44,y+hy-26,44,'#ff7058');}},
  /** The button to stop, the reel, and whatever the thumb should know */
  hud(d){if(this.open>14&&d.st==='dive'&&!this.telling&&(d.plunged||d.t>30))Fish.stopButton(false,0,'Up');const away=-d.cam>-40||d.st==='yank';this.hy+=((away?150:0)-this.hy)*.14;const tell=this.telling,x=GW/2,y=this.reelAt(),z=tell||d.help?1:.74;this.rz=(this.rz||.74)+(z-(this.rz||.74))*.12;
    if(this.hy<120){const kick=d.tug>0&&Opts.shake?Math.sin(d.t*1.7)*3:0;DivePic.reel(x+kick,y,this.rz,d.ha);}
    if(tell)this.words(tell,this.o.teller);
    if(d.help==='roll'){const a=d.t/52%1*Math.PI*2*(d.dir||1)-Math.PI/2,R=58,im=DiveArt.thumb();X.strokeStyle='#fff';for(let i=1;i<9;i++){X.globalAlpha=.5-i*.05;X.lineWidth=9-i*.8;X.beginPath();X.arc(x,y,R,a-i*.17*(d.dir||1)-.1,a-i*.17*(d.dir||1)+.1);X.stroke();}X.globalAlpha=.95;X.drawImage(im,Math.round(x+Math.cos(a)*R-26),Math.round(y+Math.sin(a)*R-18),52,62);X.globalAlpha=1;}
    // the other half: the thumb comes off
    else if(d.help==='stop'){const k=d.helpT%80,a=-.7,R=46,off=ease.out(clamp((k-14)/22,0,1)),im=DiveArt.thumb(),s=1+off*.25;X.globalAlpha=k>58?clamp((80-k)/22,0,1)*.95:.95;X.drawImage(im,Math.round(x+Math.cos(a)*R-24+off*62),Math.round(y+Math.sin(a)*R-16-off*20),52*s,62*s);if(off>.1&&k<58)for(let i=0;i<3;i++){const b=-.9+i*.55;X.fillStyle='#fff';X.fillRect(Math.round(x+Math.cos(a)*R+Math.cos(b)*22-2),Math.round(y+Math.sin(a)*R+Math.sin(b)*22-2),5,5);}X.globalAlpha=1;}},
  /** Somebody says something about it, at the top of the picture */
  words(t,who){const L=wrap(t,430,20),h=20+L.length*24;cutRect(14,8,GW-28,h,'#12304a',6);cutRect(17,11,GW-34,h-6,'#fffdf0',5);L.forEach((s,i)=>T(s,GW/2,34+i*24,20,INK,'center'));if(who){const w=textW(who,18,'bold')+16;cutRect(24,h+2,w,24,'#12304a',4);T(who,32,h+20,18,'#ffe890','left','bold');}},
},DiveLand));
