'use strict';
// ─────────────────────────────────────────────────────────────
// diveland.js — the end of a dive, on land: the ring that closes around everybody, all of them flying out of the water, you with your arms up and the biggest one on your head, and one card.
//   A part of the scene in js/world/divescene.js. d.st: yank (the ring) → out (they fly) → card
//   The card: one of them is selected, the best one (golden, then giant, then one you don't have yet, then the biggest). Keep it, or put them all back. No battle: whoever was pulled out like that has had enough for a day.
//   Whoever is new says what it does on the card (GRABS), so there is nothing to press after it. How long the string was is under the number of bugs, and that is the record. In a frenzy the number itself is.
// ─────────────────────────────────────────────────────────────
const DiveLand={
  /** Frames: the string shoots out of the water · one flies to its place · the picture closes · they go their ways */
  LEAP:18,FLY:21,SHUT:13,BYE:22,
  FEET:274,CARD:{x:14,y:288,w:452,h:138},
  /** Two lines more, for somebody new */
  box(){const C=this.CARD;return this.wide?{x:C.x,y:C.y-14,w:C.w,h:C.h+14}:C;},
  /** Light that closes around them. When it fits, it's gold, and that is the moment */
  halo(d){const r=d.ring;if(!r)return;const x=d.x,G=d.big&&d.big.st==='on',dy=G?74:52,y=this.over?GH-(d.y-d.cam)-dy:d.y-d.cam+dy,fit=G?116:74,left=Math.max(0,r.at-r.u)*44/r.at,q=fit+left*4.6+(r.u>r.at?(r.at-r.u)*1.4:0),on=r.on||r.done;
    if(r.done){const k=r.done/8,c=d.yank==='gold'?'#ffe050':'#ffffff';for(let i=0;i<3;i++){X.globalAlpha=Math.max(0,.9-k-i*.15);X.strokeStyle=c;X.lineWidth=10-i*3;X.beginPath();X.arc(x,y,fit+k*(60+i*46),0,7);X.stroke();}X.globalAlpha=1;return;}
    X.globalAlpha=on?.3:.2;X.strokeStyle='#ffe050';X.lineWidth=14;X.beginPath();X.arc(x,y,fit,0,7);X.stroke();X.globalAlpha=1;for(const[c,w]of[['#12203a',on?16:9],[on?'#ffe050':'#ffffff',on?10:5]]){X.globalAlpha=on?1:clamp(1.2-left/34,.3,1);X.strokeStyle=c;X.lineWidth=w;X.beginPath();X.arc(x,y,Math.max(20,q),0,7);X.stroke();}X.globalAlpha=1;},
  /** Who goes where, the best one first: on your head, around your feet, on their backs, and the smallest ones on your hands. [x, y, how large] */
  spots(R){const F=this.FEET,n=R.length,giant=R[0]&&R[0].c.w.giant,out=[],G_=giant?[[154,0],[326,0],[92,0],[388,0],[34,0],[446,0],[122,1],[358,1],[62,1],[418,1],[154,2],[326,2]]:[[118,0],[362,0],[54,0],[426,0],[86,1],[394,1],[30,1],[450,1],[118,2],[362,2],[58,2],[422,2]],hands=giant||n<5?[]:[[166,F-176],[314,F-176]];
    if(n>14&&!giant){const cols=[122,358,76,404,30,450];R.forEach((q,i)=>{const s=!q.bug?1.8:clamp(q.c.s*.95,.95,i?1.25:1.7);if(!i){out.push(q.bug?[240,F-190-s*13,s]:[240,F-206,s]);return;}const h=n-i;if(h<=2){out.push([hands[h-1][0],hands[h-1][1],Math.min(s,1.1)]);return;}const k=i-1,l=k/6|0;out.push([cols[k%6]+(l&1?(k&1?-20:20):0),F-14*s-l*36,s]);});return out;}   // a frenzy: they stand on each other's shoulders
    R.forEach((q,i)=>{const bug=q.bug,s=!bug?2.3:q.c.w.giant?3.1:clamp(q.c.s*1.05,1.05,giant?1.3:i?1.55:1.7)*(n>9&&i?.86:1);if(!i){out.push(giant?[240,F-183,s]:bug?[240,F-190-s*13,s]:[240,F-206,s]);return;}const h=n-i;if(hands.length&&h<=2&&bug){out.push([hands[h-1][0],hands[h-1][1],Math.min(s,1.15)]);return;}const g=G_[(i-1)%G_.length];out.push([g[0],F-(bug?18*s:14)-g[1]*46+(g[1]?0:6),s]);});return out;},
  /** Everybody out: who is it, and is it news? */
  burst(){const d=this.d,L=this.log,R=d.chain.map(c=>{const bug=c.w.k==='bug',q={c,bug,sx:c.X,sy:c.Y,tag:'',isNew:bug&&!G.caught[c.w.id]};if(c.w.k==='thing'&&!L.things[c.w.id])q.tag='NEW!';q.worth=!bug?-1e6-(c.w.k==='item'?1:0):(c.must?2e6:0)+(c.w.gold?1e6:0)+(c.w.giant?5e5:0)+(q.isNew?2e5:0)+c.mm;return q;});
    this.rows=R;const S=R.slice().sort((a,b)=>b.worth-a.worth),had={};
    // a new kind gets its sign once, and that is on the one you would keep. A record is on the biggest
    for(const q of S)if(q.bug){const id=q.c.w.id,g=L.got[id],top=Math.max(...R.filter(r=>r.bug&&r.c.w.id===id).map(r=>r.c.mm));q.tag=q.c.w.giant&&!q.c.w.of?'A GIANT!':q.isNew&&!had[id]?'NEW!':g&&g.n&&q.c.mm===top&&top>g.best?'YOUR BIGGEST':'';had[id]=true;}
    this.spots(S).forEach((p,i)=>{S[i].p=p;});this.best=S[0];this.wide=S.some(q=>q.bug&&(q.isNew||q.c.w.gold));const gap=this.gap=R.length>14?3:R.length>8?4:R.length>5?5:7;R.forEach((q,i)=>{q.t=-(i*gap);});this.T=0;this.low=Math.max(0,...R.map(q=>q.sy))-d.cam;this.stars=[];this.count=0;this.spray(GW/2,34,6);},
  flying(){const d=this.d,h=this.h;this.T++;d.t++;d.ot++;this.air(d);d.pops.length=0;h.yank=Math.min(1,(h.yank||0)+.16);h.lean*=.8;h.taut*=.8;if(this.T<this.LEAP){d.cam+=(this.LAND-d.cam)*.2;if(this.T%2)this.spray(GW/2,6,5);return;}h.glad=true;if(this.T===this.LEAP)h.hop0=10;this.jumps();
    let all=true;for(const q of this.rows){q.t++;if(q.t===1)Sfx('whoosh',{r:1.2,v:.4});if(q.t<this.FLY){all=false;continue;}if(q.t===this.FLY){const i=this.rows.indexOf(q),w=q.c.w;if(q.bug)this.count++;Sfx('pop',{r:.9+i*.07,must:1});if(q.tag)Sfx('star',{r:1+i*.05,tune:1});Input.buzz(w.giant?50:16);this.bits(q.p[0],q.p[1],q.tag||w.gold?'star':'dot',w.giant?22:q.tag?10:6);if(w.giant){Fx.shake(8,20);Sfx('thud');h.sq=1.6;}else if(q===this.best)h.sq=.8;}}
    h.sq=(h.sq||0)*.86;this.twinkle();const last=this.rows[this.rows.length-1];if(!all||last.t<this.FLY+(this.o.card===false?34:8))return;
    const n=this.count,L=this.log,boil=d.boil,v=boil?n:this.len(),old=(boil?L.fzb:L.chain)||0,real=this.o.card!==false;this.rec=real&&n>1&&v>old&&old>0;this.old=boil?old:0;if(real&&!boil)L.chain=Math.max(v,old);if(this.rec){Sfx('applause',{v:.6});for(let i=0;i<4;i++)this.bits(60+i*120,40,'star',6);}
    // nobody but things on it, and one of them is new: it has a page of its own right after this (Fish.found), and one is enough
    if(!real||!n&&this.rows.some(q=>q.tag)){this.done(-1);return;}
    d.st='card';this.free=0;this.ct=0;this.sel=this.rows.indexOf(this.best);this.dear=this.rows.some(q=>q.bug&&(q.c.w.gold||q.isNew));this.btn=this.best.bug&&(this.dear||this.best.c.w.giant)?1:0;d.keep=!!this.btn;},
  /** The whole string, laid end to end, in mm */
  len(){return Math.round(this.rows.reduce((s,q)=>s+(q.bug?q.c.mm:0),0)*10)/10;},
  jumps(){const h=this.h;if(h.hop0>0){h.hop0--;h.hop=Math.sin(h.hop0/10*Math.PI)*16;}else h.hop=0;},
  bits(x,y,k,n){for(let i=0;i<n;i++){const a=rnd(6.3),v=rnd(1.5,5);this.stars.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-1.5,k,t:0,l:rint(18,36),c:pick(['#ffe050','#fff','#ff9ab8','#8ce8ff','#a8f078'])});}},
  twinkle(){for(const s of this.stars){s.t++;s.x+=s.vx;s.y+=s.vy;s.vy+=.12;s.vx*=.96;}this.stars=this.stars.filter(s=>s.t<s.l);},

  // ── the card ──
  BTN:i=>({x:26+i*218,y:372,w:210,h:44}),
  /** Whoever is still turning the reel or hammering A looks first. After that: left and right for somebody else, up and down for the other button, A, or a tap on anything */
  keys(a,b,pt){this.ct++;this.jumps();this.twinkle();this.h.sq*=.86;for(const q of this.rows)q.t++;const d=this.d,R=this.rows,q=R[this.sel],bugs=R.map((q,i)=>q.bug?i:-1).filter(i=>i>=0);if(Input.crank.on&&(Input.held('a')||this.ct<8))this.free=0;const quiet=!Input.hold&&!Input.held('a')&&this.lull>8;if(this.free<1){if(this.ct>10&&(quiet||this.ct>66))this.free=1;return;}
    const end=i=>{if(!bugs.length)Sfx('select');else Sfx(i>=0?'select':'drip');this.done(i);},on=(r,p)=>p.x>=r.x-4&&p.x<=r.x+r.w+4&&p.y>=r.y-4&&p.y<=r.y+r.h+10,to=i=>{if(i===undefined||i===this.sel)return;this.sel=i;this.btn=1;R[i].t=this.FLY;Sfx('tick');};
    if(!bugs.length){if(a||b||pt&&pt.y>this.box().y)end(-1);return;}
    if(pt){if(on(this.BTN(0),pt))return end(-1);if(on(this.BTN(1),pt))return end(this.sel);const near=bugs.map(i=>[Math.hypot(R[i].p[0]-pt.x,R[i].p[1]-pt.y)-R[i].p[2]*(R[i].c.w.giant?24:14),i]).sort((a,b)=>a[0]-b[0])[0];if(near&&near[0]<22)to(near[1]);d.keep=!!this.btn;return;}
    for(const v of DIRN)if(Input.pressed(v)){if(v==='up'||v==='down'||bugs.length<2){this.btn^=1;Sfx('tick');}else{const S=bugs.slice().sort((a,b)=>R[a].p[0]-R[b].p[0]||a-b),k=S.indexOf(this.sel);to(S[(k+(v==='left'?-1:1)+S.length)%S.length]);}}
    d.keep=!!this.btn;if(b){if(this.dear&&this.btn){this.btn=0;d.keep=false;Sfx('tick');}else end(-1);}else if(a)end(this.btn?this.sel:-1);},
  done(i){const d=this.d;this.res=d.chain.length||i>=0?{list:Dive.haul(d),pick:i<0?-1:d.chain.slice().sort((a,b)=>a.no-b.no).indexOf(this.rows[i].c),yank:d.yank,lost:d.lost,t:d.t-this.start}:null;if(this.rows&&this.rows.length&&d.st==='card'){this.bye=1;this.kept=i;if(i>=0)Sfx('caught');}else this.shut=1;},
  /** Whoever comes along hops into your backpack. Everybody else goes back in, with a splash */
  leaves(){this.twinkle();const k=++this.bye;if(k===16&&this.rows.some((q,i)=>q.bug&&i!==this.kept)){Sfx('splash',{v:.7});for(let i=0;i<14;i++)this.d.parts.push({k:'d',x:GW/2+rnd(-20,30),y:-2,vx:rnd(-3,3),vy:-rnd(2,7),r:rint(2,5),t:0});}this.air(this.d);if(k>this.BYE){this.bye=0;this.shut=1;}},

  // ═════════════ DRAWING ═════════════
  /** Still in the water's picture: the whole string shoots up out of it */
  leap(d){const u=ease.out(clamp(this.T/this.LEAP,0,1))*(this.low+90),f=this.over;for(const q of this.rows){const c=q.c,y=q.sy-d.cam-u;q.y=y;if(c.wave)continue;X.save();X.translate(Math.round(c.X),Math.round(f?GH-y:y));X.rotate((c.rot||0)+Math.sin(this.T*.5+c.n)*.14);if(c.flip)X.scale(-1,1);X.scale(c.s,c.s);X.drawImage(DivePic.rim(c.w,(d.t>>1)+c.n),-c.ax-2,-c.ay-2);X.restore();}},
  /** The same place, but now you are in the middle of it */
  land(d){const L=d.L,A=DiveArt,k=this.over?1:ease.inOut(clamp((this.T-this.LEAP)/16,0,1)),px=Math.round(152*k),dy=this.FEET-(-this.LAND-15),py=Math.round(dy*k),t=d.t,y=-this.LAND;X.save();X.translate(px,py);
    const im=A.back(L);
    A.air(L,X,y,-py);
    X.drawImage(im,0,0,240,150,0,y,GW,300);
    X.fillStyle=mixHex(L.tones[0],'#ffffff',.55);for(let x=184;x<GW-px+8;x+=8)X.fillRect(x,Math.round(y-3+Math.sin(x*.045+t*.05)*2.4),8,3);
    const b=A.bank(L);A.under(L,X,-px,y,px+184);   // a dock has water under it
    for(let x=-240;x<0;x+=120)X.drawImage(b,0,0,60,34,x,y-34,120,68);X.drawImage(b,0,y-34,192,68);this.drops(d,y,L);
    this.h.x=88;this.h.y=y-15;if(this.best&&this.best.c.w.giant)this.h.z=lerp(3,1.9,k);   // next to a giant you are small
if(this.T<this.LEAP+4&&!this.over){this.h.glad=false;DivePic.hero(this.h);DivePic.stick(this.h);this.h.glad=true;}else{const w=this.best&&this.best.c.w.giant&&this.best.t>=this.FLY;this.h.sq=Math.max(this.h.sq||0,w?.5:0);DivePic.hero(this.h);}
    X.restore();this.crew(d,k,px,py);
    for(const s of this.stars){X.globalAlpha=clamp((s.l-s.t)/10,0,1);if(s.k==='star')Fish.star(s.x,s.y,9,s.c,'#804008');else{X.fillStyle=s.c;X.fillRect(s.x-3,s.y-3,6,6);}X.globalAlpha=1;}
    if(this.count>1){const z=50+Math.max(0,8-(this.rows.filter(q=>q.t>=this.FLY).reduce((m,q)=>Math.min(m,q.t),99)-this.FLY))*2,s=String(this.count);TO(s,18,54,z,this.rec&&d.st==='card'?'#ffe050':'#fff','left','bold','#12304a',4);TO('bugs!',22+textW(s,z,'bold'),54,24,'#fff','left','bold','#12304a',3);if(d.st==='card'){let y=82;if(!d.boil){TO(Fish.mm(this.len()).replace('.0 ',' ').replace(/(\d{3})\.\d/,'$1'),18,96,40+Math.max(0,8-this.ct)*2,this.rec?'#ffe050':'#fff','left','bold','#12304a',4);y=122;}const t=this.rec?'A record!':d.boil&&this.old?`Your best: ${this.old}`:'';if(t)TO(t,20,y,22,this.rec?'#ffe050':'#fff','left','bold','#12304a',3);}}
    if(d.st==='card')this.card(d);},
  crew(d,k,px,py){const R=this.rows,S=R.slice().sort((a,b)=>(a===this.best?1:0)-(b===this.best?1:0)||a.p[1]-b.p[1]),card=d.st==='card',x0=GW/2+px,y0=-this.LAND+py;
    for(const q of S){if(q.t<=0)continue;const i=R.indexOf(q),[x,y,s]=q.p,c=q.c,u=clamp(q.t/this.FLY,0,1),on=card&&this.sel===i&&q.bug&&!this.bye&&!this.shut,N=q.bug?32:12;let X0=lerp(x0,x,u),Y0=lerp(y0,y,ease.out(u))-Math.sin(u*Math.PI)*(70+d.power*16),z=lerp(c.s,s,u),r=(1-u)*(i&1?6:-6),sq=0;if(u>=1){const b=q.t-this.FLY;sq=b<10?Math.sin(b/10*Math.PI)*.22:0;Y0+=Math.sin(d.t*.09+i*2)*1.5;if(q===this.best)Y0-=(this.h.hop||0)-(this.h.sq||0)*14;if(on)Y0-=Math.abs(Math.sin(this.ct*.15))*9;}
      if(this.bye||this.shut&&this.kept!==undefined){const v=clamp((this.bye||99)/18,0,1);if(!q.bug||i===this.kept){X0=lerp(X0,GW/2-26,v);Y0=lerp(Y0,this.FEET-96,v)-Math.sin(v*Math.PI)*50;z*=1-v*.85;if(v>=1)continue;}else{X0=lerp(X0,GW/2+px+20+(i%4)*14,v);Y0=lerp(Y0,y0+8,v)-Math.sin(v*Math.PI)*(80+i%3*20);r=v*(i&1?7:-7);if(v>=1)continue;}}
      if(on){X.globalAlpha=.5;X.fillStyle='#fff6c0';X.beginPath();X.ellipse(X0,y+z*8,z*N*.8,z*N*.62,0,0,7);X.fill();X.globalAlpha=1;}
      X.save();X.translate(Math.round(X0),Math.round(Y0+sq*10));if(x<GW/2)X.scale(-1,1);X.rotate(r);X.scale(z*(1+sq),z*(1-sq));const im=DivePic.rim(c.w,q.bug?(d.t>>4)+i:0);X.drawImage(im,-N-2,-N-2-(q.bug?6:0));X.restore();if(c.w.gold)this.glint(X0+Math.sin(d.t*.1)*24,Y0+Math.cos(d.t*.13)*18,d.t);
      if(on){const Y=Math.max(18,Y0-z*(q.bug?28:14)-14);X.fillStyle='#12203a';X.beginPath();X.moveTo(X0-15,Y-15);X.lineTo(X0+15,Y-15);X.lineTo(X0,Y+7);X.fill();X.fillStyle='#ffe050';X.beginPath();X.moveTo(X0-10,Y-12);X.lineTo(X0+10,Y-12);X.lineTo(X0,Y+2);X.fill();}}},
  card(d){const q=this.rows[this.sel],w=q.c.w,C=this.box(),tall=this.wide,k=this.bye||this.shut?1+Math.min(1,(this.bye||22)/10):ease.back(clamp(this.ct/11,0,1)),x=C.x,y=Math.round(k>1.12?lerp(C.y,GH+20,k-1):lerp(GH+20,C.y,k)),bug=q.bug,dy=y-C.y;if(y>GH)return;UI.panel(x,y,C.w,C.h,'box');cutRect(x+12,y+12,72,60,'#7cc8e4',4);X.fillStyle='#5cb0d8';X.fillRect(x+13,y+50,70,20);X.imageSmoothingEnabled=false;
    if(bug)X.drawImage(BugArt.get(w.id,{frame:(this.ct>>4)&1,gold:w.gold}),x+16,y+7+Math.round(Math.sin(this.ct*.1)*1.5),64,64);else X.drawImage(ItemArt.get(w.k==='item'?w.id:'thing_'+w.id),x+24,y+18,48,48);
    const nm=bug?(w.gold?'GOLDEN ':'')+BUGS[w.id].name:w.k==='thing'?THINGS[w.id].name:ITEMS[w.id].name+(w.n>1?' ×'+w.n:''),nw=C.w-98-14-(bug?96:0);T(nm,x+98,y+(tall?28:34),textW(nm,24,'bold')>nw?20:24,w.gold?'#b8780c':INK,'left','bold');
    if(bug){const mm=Fish.mm(q.c.mm).replace('.0 ',' ');const v=y+(tall?52:62);T(mm,x+98,v,24,'#2c6a9a','left','bold');if(q.tag)T(q.tag,x+110+textW(mm,24,'bold'),v,20,q.tag==='NEW!'?'#2c8a4a':q.tag==='A GIANT!'?'#c03828':'#b8780c','left','bold');const n=1+(q.c.clean?1:0)+(d.yank==='gold'?1:0);for(let i=0;i<3;i++){const a=8+i*7,on=i<n&&this.ct>a;if(i<n&&this.ct===a)Sfx('star',{r:1+i*.15,v:.6,tune:1});Fish.star(x+C.w-90+i*31,y+28,12*(on?Math.max(1,1.6-(this.ct-a)*.07):1),on?'#f8c830':'#dccfb4',on?'#a86810':'#b8a890');}
      if(tall){const g=Fish.log().got[w.id],L_=wrap(plain(q.isNew||w.gold?'It '+(GRABS[w.id]||'won\'t let go of the crumb')+'.':g&&g.n?`You had ${g.n} of these. The biggest: ${Fish.mm(g.best).replace('.0 ',' ')}.`:''),C.w-98-12,18).slice(0,2);L_.forEach((t,i)=>T(t,x+98,y+72+i*18,18,'#4a4450'));}}
    const any=this.rows.some(q=>q.bug),many=this.rows.filter(q=>q.bug).length>1,B=(r,t,on)=>{cutRect(r.x,r.y+dy,r.w,r.h,'#2b3044',5);cutRect(r.x+2,r.y+2+dy,r.w-4,r.h-4,on?'#f8d048':'#fff6e0',4);if(on)cutRect(r.x+2,r.y+r.h-7+dy,r.w-4,5,'#e0a828',3);T(t,r.x+r.w/2,r.y+29+dy,22,INK,'center','bold');};if(!any){B({x:134,y:372,w:212,h:44},'OK',true);return;}
    B(this.BTN(0),many?'Put them back':'Put it back',!this.btn);B(this.BTN(1),'Keep it',!!this.btn);},
};
