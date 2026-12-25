'use strict';
// ─────────────────────────────────────────────────────────────
// backdrops.js — the places battles happen.
//   Backdrop.draw(X,name,t)   paints the scene area (480×300 units) at time t (frames)
//   Backdrop.warm(name)       paints the cached layers ahead of time (call it during a transition)
//   Backdrop.names            every name there is; unknown names become 'meadow'
//
// Same fat pixels as movefx.js: everything here is on a 240×150 grid, drawn ×2.
// A backdrop is a list of layers, back to front. A layer is either a picture that is
// painted once and cached, or a function (g,t) that draws only what moves.
// The bugs stand on two patches of ground: FOE's feet at (176,88), yours at (63,146).
// Busy detail belongs at the edges and the horizon. Keep the middle calm.
// ─────────────────────────────────────────────────────────────
const Backdrop=(()=>{
  const W=240,HT=150,TAU=Math.PI*2,FOE=[176,88],ME=[63,146];
  const OVER=8;                                    // spare pixels around the picture for screen shake
  const DEFS={},cache=new Map();
  const bd=(name,fn)=>{DEFS[name]=fn;};
  const {rect,ell,disc,ring,line,poly,path,pat,bands,blade,arc,star}=Object.fromEntries(Object.entries(Ras).map(([k,f])=>[k,f.bind(Ras)]));
  const paint=(fn,w=W,h=HT)=>{const c=makeCanvas(w,h);fn(c.getContext('2d'));return c;};

  // ── building blocks for the painted layers ──
  /** Skyline: fills every column from y(x) down to y1. top = colour of the lit edge */
  function ridge(g,y,c,y1=HT,top,th=2){for(let x=0;x<W;x++){const v=Math.round(y(x));rect(g,x,v,1,y1-v,c);if(top)rect(g,x,v,1,th,top);}}
  const hills=(base,amp,scale,seed)=>x=>base-amp*vnoise(x/scale,seed*3.7,seed)-amp*.3*vnoise(x/(scale*.35),seed,seed+1);
  /** Ground from the horizon to the bottom, in bands that widen toward you. cols far → near */
  function ground(g,y0,cols){const n=cols.length;bands(g,cols.map((c,i)=>[Math.round(y0+(HT-y0)*Math.pow(i/n,1.45)),c]));}
  /** Scatter marks over the ground, small in the distance, big up close. fn(g,x,y,size,rand) */
  function scatter(g,n,y0,seed,fn){const r=seeded(seed),m=[];for(let i=0;i<n;i++){const d=Math.pow(r(),.8);m.push([r()*W,y0+3+d*(HT-y0),d,r()]);}m.sort((a,b)=>a[1]-b[1]);for(const[x,y,d,q]of m)fn(g,Math.round(x),Math.round(y),d,q);}
  const tuft=(c,c2)=>(g,x,y,d,q)=>{const s=1+Math.round(d*3);line(g,x,y,x-s*.6,y-s-1,1,c);line(g,x+1,y,x+1,y-s-2,1,q>.5?c2:c);line(g,x+2,y,x+2+s*.6,y-s,1,c);};
  const pebble=(c,c2)=>(g,x,y,d,q)=>{const s=1+d*2.6*q;ell(g,x,y,s+1,s*.6+.5,c);rect(g,x-s*.4,y-s*.5,Math.max(1,s*.8),1,c2);};
  /** The pad of ground a bug stands on. o:{rim, edge:'grass'|'stone'|null, col for edge} */
  function patch(g,[cx,cy],c,o={}){const me=cx<120,rx=o.rx||(me?76:54),ry=o.ry||(me?18:12),r=ramp(c),y=cy+(me?2:1);
    ell(g,cx,y+3,rx+1,ry,o.rim||r[1]);ell(g,cx,y+1,rx,ry,r[2]);ell(g,cx-rx*.05,y-ry*.1,rx*.9,ry*.8,o.top||r[3]);ell(g,cx+rx*.06,y+ry*.16,rx*.8,ry*.62,r[2]);
    const q=seeded(cx);if(o.edge==='grass')for(let i=0;i<rx*.9;i++){const a=q()*TAU,x=cx+Math.cos(a)*rx*(.9+q()*.12),yy=y+1+Math.sin(a)*ry*(.9+q()*.12),s=(me?3:2)+q()*(me?3:2);line(g,x,yy+1,x+(q()-.5)*3,yy-s,1,q()<.5?r[1]:q()<.6?r[3]:r[2]);}
    if(o.marks!==0)for(let i=0;i<(o.marks||(me?16:9));i++){const a=q()*TAU,d=Math.sqrt(q())*.8;rect(g,cx+Math.cos(a)*rx*d,y+Math.sin(a)*ry*d,me?3:2,1,q()<.5?r[1]:r[4]);}}
  const pads=(g,c,o)=>{patch(g,FOE,c,o);patch(g,ME,c,o);};
  /** Winding path. x(d), w(d) take 0 at the horizon … 1 at the bottom of the picture */
  function trail(g,y0,x,w,c,edge){for(let y=y0;y<HT;y++){const d=(y-y0)/(HT-y0),q=w(d),l=x(d)-q/2+vnoise(y*.4,3)*2*d;rect(g,l-1,y,q+2,1,edge);rect(g,l,y,q,1,c);}}
  /** Rounded platform with a thick front, for places without soil */
  function disk(g,[cx,cy],top,side,o={}){const me=cx<120,rx=o.rx||(me?76:52),ry=o.ry||(me?18:11),h=me?9:6,y=cy+(me?2:1),r=ramp(top),s=ramp(side);for(let i=h;i>0;i--)ell(g,cx,y+i,rx,ry,i>h-2?s[1]:s[2]);ell(g,cx,y,rx,ry,r[2]);ring(g,cx,y,rx,ry,2,r[4]);ell(g,cx,y,rx-4,ry-2.5,r[2]);ell(g,cx-rx*.1,y-ry*.15,rx*.72,ry*.6,r[3]);if(o.ring)ring(g,cx,y,rx*.62,ry*.62,1,o.ring);}
  const plates=(g,t,s,o)=>{disk(g,FOE,t,s,o);disk(g,ME,t,s,o);};
  /** Heap of round blobs with light on top: clouds, bushes, treetops. cols [dark,mid,light] */
  function puff(g,x,y,w,h,cols,seed=1,flat=true){const r=seeded(seed),b=[];const n=Math.max(4,Math.round(w/7));for(let i=0;i<n;i++){const u=i/(n-1)*2-1,q=Math.sqrt(1-u*u*.92);b.push([x+u*w*.42,y-(flat?h*.36*q*(.7+r()*.6):(r()-.5)*h*.45),h*(.24+.2*q)*(.85+r()*.3)]);}
    g.save();if(flat){g.beginPath();g.rect(x-w,y-h*2,w*2,h*2);g.clip();}for(const[bx,by,q]of b)disc(g,bx,by+1,q+1,cols[0]);for(const[bx,by,q]of b)disc(g,bx-q*.08,by-q*.14,q*.88,cols[1]);for(const[bx,by,q]of b)disc(g,bx-q*.22,by-q*.34,q*.56,cols[2]);g.restore();}
  function tree(g,x,y,s,trunk,leaf,seed){const t=ramp(trunk),l=ramp(leaf);poly(g,[[x-3*s,y],[x-1.6*s,y-16*s],[x+1.8*s,y-16*s],[x+3.4*s,y]],t[1]);poly(g,[[x-3*s,y],[x-1.6*s,y-16*s],[x,y-16*s],[x-.4*s,y]],t[2]);puff(g,x,y-20*s,26*s,24*s,[l[1],l[2],l[3]],seed,false);}
  /** Tall trunk running off the top of the picture */
  function trunk(g,x,w,y,c,seed){const r=ramp(c),q=seeded(seed);for(let v=0;v<y;v++){const f=Math.max(0,v-(y-14)),b=Math.sin(v*.05+seed)*2,ww=w+f*f*.06,l=x-ww/2+b;rect(g,l,v,ww,1,r[1]);rect(g,l+1,v,ww*.55,1,r[2]);rect(g,l+2,v,Math.max(1,ww*.16),1,r[3]);}for(let i=0;i<y/9;i++){const v=q()*y;rect(g,x-w*.3+q()*w*.6+Math.sin(v*.05+seed)*2,v,1,3+q()*6,r[0]);}}
  /** Toadstool with a glowing underside. Big ones make good landmarks. */
  function toad(g,x,y,s,cap,o={}){const r=ramp(cap),w=20*s,h=13*s,sy=y-28*s;poly(g,[[x-3*s,sy],[x+3*s,sy],[x+5*s,y],[x-5*s,y]],o.stem||'#ecdcc8');poly(g,[[x-3*s,sy],[x-.5*s,sy],[x-1*s,y],[x-5*s,y]],o.stem2||'#fff4e0');ell(g,x,sy+1.5*s,w,3.6*s,o.gill||r[1]);g.save();g.beginPath();g.rect(x-w-2,sy-h-3,w*2+4,h+4);g.clip();ell(g,x,sy+1,w,h,r[1]);ell(g,x-1.2*s,sy,w*.9,h*.88,r[2]);ell(g,x-5*s,sy-3*s,w*.5,h*.48,r[3]);for(const[a,b,q]of[[-11,-3,2.2],[-3,-8,2.6],[7,-6,2.2],[13,-1.5,1.6],[1,-2.5,1.6]])ell(g,x+a*s,sy+b*s,q*s,q*s*.8,o.spot||'#fff4e0');g.restore();}
  function windows(g,x,y,w,h,cols,seed,dx=4,dy=5){const r=seeded(seed);for(let v=y;v<y+h;v+=dy)for(let u=x;u<x+w;u+=dx)rect(g,u,v,Math.max(1,dx-2),Math.max(1,dy-3),cols[Math.floor(r()*cols.length)]);}
  /** Pixel lettering on painted signs (8 = one fat pixel per font pixel) */
  const sign=(g,s,x,y,c,al='center')=>T(s,x,y,8,c,al,'head',g);

  // ── building blocks for what moves ──
  /** n specks drifting on a loop. o:{seed,vx,vy,sway,c:[colours],s,y0,y1,blink} */
  function motes(g,t,n,o={}){const y0=o.y0||0,h=(o.y1||HT)-y0,sd=o.seed||1;for(let i=0;i<n;i++){const a=hash2(i,sd),b=hash2(i,sd+1),k=.5+hash2(i,sd+2);if(o.blink&&(t*k+a*200)%o.blink>o.blink*.6)continue;const x=(((a*(W+20)+t*(o.vx||0)*k+Math.sin(t*.02*k+b*9)*(o.sway||0))%(W+20))+W+20)%(W+20)-10,y=y0+((b*h+t*(o.vy||0)*k)%h+h)%h,s=(o.s||1)*(k>1.1?2:1);rect(g,x,y,s,s,o.c[i%o.c.length]);}}
  const drift=(g,im,y,v,t,x0=0)=>{const w=W+im.width,x=(((x0+t*v)%w)+w)%w-im.width;g.drawImage(im,Math.round(x),y);};
  /** Tiny flapping butterfly wandering about */
  function flutter(g,t,i,c,cx,cy,R=26){const a=t*.013*(1+i*.2)+i*2.1,x=cx+Math.sin(a)*R+Math.sin(a*2.7)*8,y=cy+Math.cos(a*1.6)*R*.4+Math.sin(t*.16+i)*2,o=(t>>3)&1;rect(g,x,y,1,3,'#3a2c30');rect(g,x-(o?3:1),y-1,o?3:1,2,c);rect(g,x+1,y-1,o?3:1,2,c);if(o){rect(g,x-2,y+1,2,1,c);rect(g,x+1,y+1,2,1,c);}}
  /** Sparkling lines on water */
  function ripples(g,t,n,y0,y1,cols,seed=1){for(let i=0;i<n;i++){const d=hash2(i,seed),y=y0+d*d*(y1-y0),w=(3+d*16)*(.6+.4*Math.sin(t*.03+i)),x=((hash2(i,seed+3)*W+Math.sin(t*.012+i*1.7)*6+W)%W);rect(g,x-w/2,y,w,d>.7?2:1,cols[i%cols.length]);}}
  /** Chequered or tiled floor in perspective, vanishing at (vx,vy) */
  function tiles(g,y0,vx,vy,size,fn){for(let y=y0;y<HT;y++){const z=1000/(y-vy),v=Math.floor(z*2.4/size),d=(y-y0)/(HT-y0);let x0=0,k=null;for(let x=0;x<=W;x++){const u=Math.floor((x-vx)*z/60/size*2),c=x<W?fn(u,v,d):null;if(c!==k){if(k)rect(g,x0,y,x-x0,1,k);x0=x;k=c;}}}}
  const cloudSet=(cols,seed=1)=>[[74,26],[52,18],[34,12]].map(([w,h],i)=>paint(g=>puff(g,w/2,h-1,w*.94,h,cols,seed+i*5),w,h));

  // ═══ outdoors ═══
  bd('meadow',()=>{const cl=cloudSet(['#a4ccec','#e0f2ff','#ffffff']);return[
    paint(g=>{bands(g,[[0,'#4c9cec'],[14,'#68b0f4'],[30,'#8cc8f8'],[44,'#b0dcf8'],[56,'#d8f0f4']],80);disc(g,28,20,11,pat('#fffbe0',9));disc(g,28,20,8,'#fffbe0');}),
    (g,t)=>{drift(g,cl[2],30,.05,t,60);drift(g,cl[1],20,.08,t,190);drift(g,cl[0],4,.12,t,70);},
    paint(g=>{ridge(g,hills(64,18,44,1),'#8cb8dc',90);ridge(g,hills(68,14,30,2),'#74b8a0',90,'#94d0b0');for(let i=0;i<30;i++){const x=i*8.4+hash2(i,4)*5;puff(g,x,72+hash2(i,2)*2,11,8+hash2(i,3)*5,['#3c8c58','#54a860','#7cc870'],i+1);}
      ground(g,70,['#a4dc74','#94d464','#86cc5a','#78c050']);trail(g,70,y=>104+Math.sin(y*3.1-.6)*13*(1-y*.2)+y*22,y=>2+y*13,'#e8d098','#cca870');
      for(const[x,y,s]of[[14,84,1],[228,80,.8],[8,104,1.35]])tree(g,x,y,s,'#8a5a38','#58b04c',x);scatter(g,70,72,5,tuft('#64ac44','#b4e484'));scatter(g,34,74,9,(g,x,y,d,q)=>{const s=1+Math.round(d*1.4),c=['#f06880','#fff','#f8d848','#c090f8'][q*4|0];line(g,x,y,x,y+2*s,1,'#4c9440');rect(g,x-s,y-s+1,s*2+1,s,c);rect(g,x-s+1,y-s,s*2-1,s*2,c);rect(g,x,y-1,1,1,'#f8a020');});pads(g,'#94d060',{edge:'grass'});}),
    (g,t)=>{motes(g,t,14,{seed:3,vx:.2,vy:-.05,sway:9,c:['#fffce0','#fff'],y1:120});flutter(g,t,0,'#f8a030',36,60);flutter(g,t,1,'#f8f0f0',212,108,18);}];});

  bd('forest',()=>[
    paint(g=>{bands(g,[[0,'#1c4c44'],[18,'#28604c'],[36,'#3c7c54'],[54,'#5c9c60'],[66,'#8cbc70']],84);for(let i=0;i<15;i++)trunkFar(g,i*17+hash2(i,1)*9,4+hash2(i,2)*4,74+hash2(i,3)*4);function trunkFar(g,x,w,y){rect(g,x,0,w,y,i2(x)?'#3c7458':'#48845c');}function i2(x){return Math.floor(x/7)&1;}
      for(const[x,w]of[[40,30],[108,24],[186,34]])poly(g,[[x+20,0],[x+20+w*.6,0],[x-20+w,90],[x-34,90]],pat('#74ac68',9));}),
    paint(g=>{ground(g,74,['#7cbc64','#68ac58','#589c50','#4c8c48']);for(let i=0;i<22;i++)puff(g,i*12,78,16,10+hash2(i,8)*6,['#2c6c48','#3c8450','#54a058'],i+2);scatter(g,60,78,7,tuft('#3c7c44','#8ccc68'));scatter(g,16,82,3,pebble('#50745c','#a8c0a0'));trunk(g,18,17,92,'#7c5640',3);trunk(g,224,20,86,'#704c3c',5);trunk(g,122,9,76,'#6c5444',8);
      for(const[x,y]of[[6,96],[34,90],[232,92],[208,86],[4,140],[236,140]])for(let i=-3;i<4;i++)arc(g,x+i*6,y+6,12,-1.57-.3*i-.4,-1.57+.25*i+.4,2,i&1?'#3c8848':'#58a854');for(const[x,y,s]of[[214,92,.32],[222,94,.22],[30,98,.3]])toad(g,x,y,s,'#d84c40');pads(g,'#74b458',{edge:'grass'});for(let i=0;i<20;i++)puff(g,i*13-2,-2+hash2(i,5)*7,24,24,['#1c4838','#2c6444','#3c7c4c'],i+4,false);}),
    (g,t)=>{motes(g,t,16,{seed:5,vx:-.12,vy:.22,sway:14,c:['#a8d060','#e0c048','#78b848'],s:2});motes(g,t,14,{seed:9,vy:-.08,sway:8,c:['#f8ffc0'],blink:90,y0:30,y1:110});}]);

  /** Lily pad with a notch, used as footing on the pond */
  function lily(g,[cx,cy],n){const me=cx<120,rx=me?74:52,ry=me?17:11,y=cy+(me?2:1);ell(g,cx,y+3,rx+2,ry+1,'#1c5c84');ell(g,cx,y+1,rx,ry,'#2c7444');ell(g,cx,y-1,rx-1,ry-1,'#4ca458');ell(g,cx-rx*.06,y-ry*.18,rx*.86,ry*.74,'#68bc64');for(let i=0;i<11;i++){const a=i/11*TAU+.2;line(g,cx,y-1,cx+Math.cos(a)*rx*.86,y-1+Math.sin(a)*ry*.8,1,'#8cd47c');}poly(g,[[cx+rx*.3,y-1],[cx+rx*.99,y+n*ry*.2],[cx+rx*.86,y+n*ry*.62]],me?'#2c74a0':'#489cbc');}
  bd('pond',()=>{const cl=cloudSet(['#a8d4e8','#dcf4f8','#ffffff'],4);return[
    paint(g=>bands(g,[[0,'#58b0dc'],[16,'#78c4e4'],[32,'#a0dce8'],[46,'#c8ece0'],[56,'#e8f4d0']],74)),(g,t)=>{drift(g,cl[1],14,.06,t,50);drift(g,cl[2],30,.04,t,170);},
    paint(g=>{ridge(g,hills(60,14,40,6),'#7cb8a8',70);for(let i=0;i<34;i++)puff(g,i*7.4,66,11,8+hash2(i,3)*9,['#2c7058','#40885c','#5ca868'],i+7);bands(g,[[65,'#7cc4d0'],[72,'#5cb0c8'],[84,'#489cbc'],[102,'#3a88b0'],[124,'#2c74a0']]);for(let i=0;i<34;i++)rect(g,i*7.4-4,66,9,3+hash2(i,3)*6,pat('#3c8078',9));rect(g,0,65,W,1,'#d8f4e8');}),
    (g,t)=>ripples(g,t,30,68,150,['#a8e4e8','#5cb4cc','#c8f4f0'],2),
    paint(g=>{for(const[x,y,s]of[[112,76,9],[92,82,6],[232,104,16],[128,112,14],[222,74,7]]){ell(g,x,y+1,s,s*.28,'#2c7444');ell(g,x,y,s,s*.26,'#5cb060');}for(const[x,y]of[[112,74],[230,101]]){for(const a of[-2.4,-1.9,-1.57,-1.2,-.7])blade(g,x,y,x+Math.cos(a)*8,y+Math.sin(a)*7,0,4,'#f8b8d8');disc(g,x,y-2,2,'#fff0a8');}
      for(const[x,n]of[[4,9],[236,8]])for(let i=0;i<n;i++){const X0=x+(i-n/2)*4.4,h=34+hash2(i,x)*34,b=(hash2(i,x+1)-.5)*10,yb=x<100?100:92;line(g,X0,yb,X0+b,yb-h,2,i&1?'#3c8850':'#58a458');if(i%2)rect(g,X0+b-1,yb-h-9,4,11,'#7c4c30');if(i%2)rect(g,X0+b-1,yb-h-9,1,11,'#a87048');}lily(g,FOE,-1);lily(g,ME,-1);}),
    (g,t)=>{for(let i=0;i<3;i++){const k=((t+i*70)%210)/60;if(k<1)ring(g,[104,214,130][i],[92,128,132][i],4+k*16,1+k*5,1,k<.6?'#d8f8f4':'#80c8d8');}flutter(g,t,2,'#58e0f0',128,52,34);}];});

  bd('hollow',()=>[
    paint(g=>{bands(g,[[0,'#1c1840'],[16,'#2c2458'],[34,'#443470'],[50,'#684c8c'],[62,'#9870a4']],82);disc(g,196,18,10,'#e8dcf8');disc(g,192,16,9,'#443470');for(let i=0;i<40;i++)rect(g,hash2(i,3)*W,hash2(i,4)*44,1,1,'#b8a8e8');
      for(const[x,s,c]of[[26,2.1,'#3c2c68'],[84,1.4,'#443474'],[142,1.7,'#3c2c68'],[222,2.3,'#38285f'],[180,1.05,'#4c3a7c']]){poly(g,[[x-3*s,78],[x-2*s,78-26*s],[x+2*s,78-26*s],[x+4*s,78]],c);ell(g,x,78-26*s,19*s,3*s,c);ell(g,x,78-28*s,18*s,9*s,c);}}),
    (g,t)=>{for(const[x,y,i]of[[26,24,0],[142,34,1],[222,18,2]])Ras.glow(g,x,y+7,26+Math.sin(t*.03+i*2)*3,'#5c4494');},
    paint(g=>{ground(g,74,['#7c6890','#6c5c80','#5c4c70','#4c4060']);scatter(g,60,76,8,tuft('#483c6c','#9c80b4'));toad(g,10,100,1.25,'#8c50b8',{gill:'#e8a8f8'});toad(g,30,96,.5,'#d85888');toad(g,232,92,1,'#5868c8',{gill:'#a8f0f0'});toad(g,214,86,.42,'#48b0a0');toad(g,116,80,.36,'#d87048');toad(g,126,82,.24,'#8c50b8');toad(g,234,146,.9,'#c8488c',{gill:'#f8b0d0'});for(let i=0;i<9;i++){const a=i/9*TAU;toad(g,120+Math.cos(a)*22,116+Math.sin(a)*7,.13,'#e8d8f0');}pads(g,'#8c78a4',{edge:'grass'});}),
    (g,t)=>{for(let i=0;i<4;i++)ell(g,((i*80+t*.15*(1+i%2))%320)-40,82+i*15,46,3+i,pat('#c8b0e0',3));motes(g,t,26,{seed:2,vy:-.16,vx:.05,sway:12,c:['#b8ffe0','#f0b8ff','#fff'],blink:120});}]);

  bd('sky',()=>{const cl=cloudSet(['#d0a8e8','#f8dcf4','#ffffff'],8),far=cloudSet(['#a8a0e8','#d0c0f4','#ecdcfc'],12);const pad=(g,[cx,cy])=>{const me=cx<120,w=me?166:118;puff(g,cx,cy+(me?22:17),w,me?28:20,['#b898e0','#e8d0f8','#ffffff'],cx,true);ell(g,cx,cy+1,w*.42,me?13:8,'#fff');ell(g,cx+2,cy+2,w*.36,me?9:5,'#f4e4fc');for(let i=0;i<8;i++)rect(g,cx+(hash2(i,cx)-.5)*w*.6,cy+(hash2(i,cx+1)-.4)*(me?14:8),me?6:4,1,'#dcc4f0');};return[
    paint(g=>{bands(g,[[0,'#5c78e0'],[18,'#7c94ec'],[38,'#a4b0f4'],[58,'#d0c4f8'],[80,'#f4d4f0'],[104,'#fce4e0'],[128,'#fff0d8']]);disc(g,44,30,17,pat('#fff8d0',7));disc(g,44,30,12,'#fffbe4');['#f890b0','#f8b880','#f8f0a0','#a8f0b8','#a0d0f8','#c8a8f8'].forEach((c,i)=>ring(g,140,120,112-i*3,96-i*3,3,pat(c,10)));}),
    (g,t)=>{drift(g,far[0],52,.05,t,20);drift(g,far[1],40,.04,t,180);drift(g,far[0],84,.08,t,150);drift(g,cl[2],18,.1,t,100);},
    paint(g=>{for(const[x,y,s]of[[222,58,.8],[112,66,.6]]){poly(g,[[x-20*s,y],[x+20*s,y],[x+8*s,y+18*s],[x-2*s,y+26*s],[x-10*s,y+14*s]],'#a880a0');poly(g,[[x-20*s,y],[x+4*s,y],[x-2*s,y+26*s],[x-10*s,y+14*s]],'#c8a0b0');ell(g,x,y,20*s,3.4*s,'#88dc9c');tree(g,x-5*s,y,.8*s,'#b88090','#f890b8',x);tree(g,x+9*s,y,.55*s,'#b88090','#70d8a0',x+3);}}),
    (g,t)=>{drift(g,cl[0],112,.16,t,40);drift(g,cl[1],100,.13,t,200);},paint(g=>{pad(g,FOE);pad(g,ME);}),
    (g,t)=>{motes(g,t,22,{seed:6,vy:-.1,vx:.12,sway:8,c:['#fff','#ffe890','#ffc0e0'],blink:80});for(let i=0;i<4;i++){const k=(t+i*47)%188;if(k<16)star(g,[20,108,226,140][i],[70,20,34,96][i],k<8?k*.7:(16-k)*.7,1,4,0,'#fff');}}];});

  bd('stage',()=>{const crowd=[0,1].map(r=>paint(g=>{for(let i=0;i<30;i++){const x=i*8.6+r*4,h=hash2(i,r+4)*5;disc(g,x,14-h*.4,4,'#1c1030');rect(g,x-4,14,9,10,'#1c1030');if(i%3===r){line(g,x+2,12,x+5,2+h,2,'#1c1030');}else if(i%3===1){rect(g,x-3,6-h*.4,1,5,'#1c1030');rect(g,x+2,6-h*.4,1,5,'#1c1030');}}},256,24));return[
    paint(g=>{bands(g,[[0,'#181038'],[22,'#2c1850'],[44,'#4c2468'],[60,'#7c3478']],80);for(let i=0;i<50;i++)rect(g,hash2(i,7)*W,hash2(i,8)*60,1,1,'#e8d0ff');for(let i=0;i<9;i++)puff(g,i*32,76,44,12,['#5c3080','#7c449c','#a864b8'],i+3);}),
    (g,t)=>{for(let i=0;i<5;i++){const a=1.57+Math.sin(t*.018+i*1.4)*.55,x=24+i*48,c=['#f868a0','#60d8f8','#f8d850','#80f090','#c080f8'][i];poly(g,[[x-2,8],[x+2,8],[x+Math.cos(a-.12)*140,8+Math.sin(a-.12)*100],[x+Math.cos(a+.12)*140,8+Math.sin(a+.12)*100]],pat(c,4));}crowd.forEach((c,r)=>g.drawImage(c,-6-r*3,48+r*5+Math.round(Math.abs(Math.sin(t*.09+r*1.6))*-3)));},
    paint(g=>{rect(g,0,2,W,5,'#38304c');for(let i=0;i<12;i++)line(g,i*20,2,i*20+10,7,1,'#6c6088');for(let i=0;i<5;i++){rect(g,20+i*48,6,9,6,'#28203c');rect(g,21+i*48,11,7,1,'#fff8d0');}
      ground(g,72,['#c88058','#b87048','#a8603c','#985434']);rect(g,0,71,W,2,'#f8c890');for(let i=-9;i<10;i++)line(g,120+i*13,73,120+i*42,150,1,'#8c4830');for(const[y,s]of[[82,0],[97,7],[118,3]])for(let i=0;i<9;i++)rect(g,120+(i*31+s*5)%W-120,y,5,1,'#8c4830');
      for(const s of[0,1]){const x=s?198:0;rect(g,x+(s?6:0),40,36,48,'#241c34');rect(g,x+(s?8:2),42,32,44,'#3c3050');for(const[y,r]of[[54,8],[73,11]]){disc(g,x+(s?24:18),y,r,'#181024');disc(g,x+(s?24:18),y,r-3,'#4c4064');disc(g,x+(s?24:18),y,r*.3,'#8c80a8');}}for(const s of[-1,1])for(let i=0;i<4;i++){const x=s<0?i*6-4:W-i*6-4;rect(g,x,0,7,40-i*9,i&1?'#a82848':'#c83858');rect(g,x,0,2,40-i*9,'#e8607c');}
      plates(g,'#f0a058','#8c4830',{ring:'#fff0b0'});for(const[x,y,s]of[[176,89,5],[63,148,7]])star(g,x,y,s*3.6,s*1.4,5,-1.57,pat('#fff0b0',7));}),
    (g,t)=>{for(let i=0;i<5;i++)if((t>>4)%5===i)disc(g,24+i*48,11,4,'#fff');for(let i=0;i<5;i++){const k=((t+i*41)%205)/205,x=[14,226,106,40,214][i]+Math.sin(t*.05+i)*5,y=70-k*60;if(k<.9){rect(g,x,y,3,2,'#fff');rect(g,x+2,y-6,1,6,'#fff');rect(g,x+3,y-6,2,1,'#fff');}}}];});

  bd('night',()=>{const cl=cloudSet(['#1c2850','#2c3c6c','#40548c'],6);return[
    paint(g=>{bands(g,[[0,'#0c1434'],[18,'#142048'],[36,'#1c3060'],[52,'#28487c'],[64,'#406894']],84);for(let i=0;i<90;i++){const q=hash2(i,2);rect(g,hash2(i,5)*W,hash2(i,6)*64,q>.94?2:1,1,q>.6?'#fff':'#8ca8d8');}disc(g,206,20,16,pat('#c8d8f8',5));disc(g,206,20,11,'#f8f4d8');for(const[x,y,r]of[[202,17,2],[209,23,2.6],[208,14,1.3]])disc(g,x,y,r,'#e0d8b8');}),
    (g,t)=>{drift(g,cl[1],34,.05,t,120);drift(g,cl[2],14,.07,t,20);const k=(t%520)/22;if(k<1){const x=40+k*80,y=8+k*26;line(g,x,y,x-16*(1-k),y-5*(1-k),1,'#fff');rect(g,x,y,2,2,'#fff');}},
    paint(g=>{ridge(g,hills(62,16,46,9),'#1c3458',90);ridge(g,hills(68,12,26,10),'#183048',90,'#2c4c64',1);for(let i=0;i<26;i++)puff(g,i*10,73,13,8+hash2(i,3)*8,['#102838','#183c48','#28545c'],i+1);ground(g,72,['#3c7068','#306058','#285048','#204038']);rect(g,30,58,12,14,'#0c1c30');poly(g,[[27,59],[36,50],[45,59]],'#182c44');rect(g,34,62,4,4,'#f8d060');scatter(g,70,74,4,tuft('#1c4440','#5c9c84'));tree(g,8,100,1.4,'#3c3444','#245c54',5);tree(g,232,84,.9,'#3c3444','#2c6458',9);pads(g,'#42806c',{edge:'grass'});}),
    (g,t)=>{for(let i=0;i<16;i++){const a=t*.01*(1+hash2(i,3))+i*7,x=(hash2(i,1)*W+Math.sin(a)*14),y=62+hash2(i,2)*80+Math.cos(a*1.4)*7,k=Math.sin(t*.05+i*2.1);if(k>-.2){disc(g,x,y,3,pat('#d8f870',4));rect(g,x,y,k>.4?2:1,k>.4?2:1,'#f8ffb0');}}}];});

  bd('desert',()=>[
    paint(g=>{bands(g,[[0,'#6c4c98'],[14,'#a05890'],[28,'#d87080'],[42,'#f09068'],[54,'#f8b868'],[64,'#fcd888']],84);disc(g,112,58,20,pat('#fff0b0',8));disc(g,112,58,15,'#fff4c8');for(const[x,y,w]of[[20,22,40],[80,14,30],[186,26,46],[140,34,24]]){rect(g,x,y,w,2,'#f8a888');rect(g,x+6,y+2,w*.7,1,'#f8a888');}
      ridge(g,x=>{const m=[[18,22,16],[196,34,22],[232,16,14]];let h=0;for(const[c,w,H]of m){const d=Math.abs(x-c);if(d<w)h=Math.max(h,d<w*.72?H:H*(1-(d-w*.72)/(w*.28)));}return 70-h;},'#b8607c',84);for(const[x,y,w]of[[4,58,30],[172,52,50],[220,60,22]])rect(g,x,y,w,2,'#d07c84');}),
    paint(g=>{ridge(g,x=>70-7*Math.sin(x*.026+1)-3*Math.sin(x*.061),'#e09c60',95,'#f8d090',1);ground(g,76,['#f4c880','#ecbc70','#e4ae64','#d89c58']);for(let i=0;i<30;i++){const d=i/30,y=79+d*d*70;for(let x=0;x<W;x+=2){const w=Math.sin(x*.05*(1.4-d)+i*2.2+vnoise(x*.03,i)*4);if(w>.72)rect(g,x,y+w*2,2,1,'#fce0a0');else if(w<-.86)rect(g,x,y+2,2,1,'#c88850');}}
      for(const[x,y,s]of[[12,92,1.2],[228,84,.8]]){const r=ramp('#58945c');for(const[a,b,w,h]of[[0,-30,7,30],[-11,-22,5,12],[-11,-12,12,5],[7,-26,5,14],[4,-16,8,5]]){rect(g,x+a*s,y+b*s,w*s,h*s,r[1]);rect(g,x+a*s,y+b*s,w*s*.6,h*s,r[2]);rect(g,x+a*s+1,y+b*s,1,h*s,r[4]);}}scatter(g,18,82,6,pebble('#a86c48','#f8dca8'));
      pads(g,'#f0c47c',{rim:'#b87848'});}),
    (g,t)=>{motes(g,t,26,{seed:8,vx:1.3,vy:.05,sway:4,c:['#fce8b8','#f0c888'],y0:70});for(let i=0;i<5;i++){const y=66+i*2;rect(g,(t*.3*(i+1)+i*50)%W,y,20,1,pat('#fff0c0',7));}const k=(t%700)/260;if(k<1){const x=-10+k*260,y=100-Math.abs(Math.sin(k*18))*9;ring(g,x,y,6,6,1,'#9c6c40');for(let i=0;i<4;i++){const a=t*.2+i*1.6;line(g,x,y,x+Math.cos(a)*5,y+Math.sin(a)*5,1,'#b88850');}}}]);

  bd('pit',()=>[
    paint(g=>{rect(g,0,0,W,HT,'#3c2434');bands(g,[[0,'#4c2c38'],[30,'#6c4040'],[60,'#8c5848']],90);poly(g,[[70,0],[176,0],[150,18],[98,18]],'#f8dc98');poly(g,[[78,0],[168,0],[146,13],[102,13]],'#fff4cc');for(const[a,b,c,d]of[[92,152,40,206],[104,140,74,170]])poly(g,[[a,14],[b,14],[d,110],[c,110]],pat('#ac7858',9));
      for(let y=16;y<96;y++){const u=(y-16)/80,l=98-u*u*30-u*74,r=150+u*u*30+u*66,band=Math.floor(y/9+vnoise(y*.2,2))&1;rect(g,0,y,l+vnoise(y*.3,1)*7,1,band?'#a87050':'#94604a');rect(g,r-vnoise(y*.3,7)*7,y,W-r+8,1,band?'#94604a':'#845440');}for(let i=0;i<14;i++){const s=i&1,x=s?W-hash2(i,2)*40:hash2(i,2)*40,y=20+hash2(i,3)*64;ell(g,x,y,3+hash2(i,4)*4,2+hash2(i,4)*2,'#6c4438');rect(g,x-2,y-2,3,1,'#c89470');}}),
    paint(g=>{ground(g,76,['#d8a468','#cc965c','#c08850','#b07c48']);for(let i=0;i<11;i++){const k=i/11;ring(g,120,104,130-k*96,50-k*40,1,i&1?'#e8bc80':'#a06c40');}ell(g,120,108,26,8,'#a06c40');ell(g,120,109,20,6,'#7c4c34');ell(g,120,110,13,4,'#4c2c2c');for(const s of[-1,1]){arc(g,120+s*8,106,9,s>0?-1.4:-1.7-1.4,s>0?.2:-1.4-.3,3,'#5c3428');}
      line(g,20,96,34,90,2,'#f0e8d0');disc(g,18,97,2,'#f0e8d0');disc(g,35,89,2,'#f0e8d0');for(let i=0;i<4;i++)arc(g,222,94+i*2,10-i,-2.8,-.6,1,'#f0e8d0');scatter(g,20,82,12,pebble('#8c5c40','#e8c090'));pads(g,'#e0b070',{rim:'#905c3c'});}),
    (g,t)=>{for(let i=0;i<44;i++){const s=i&1,k=((t*(.006+hash2(i,2)*.006)+hash2(i,5))%1),y=20+k*82,u=(y-16)/80,x=s?152+u*u*30+u*62+hash2(i,6)*16:96-u*u*30-u*70-hash2(i,6)*16;rect(g,k>.8?lerp(x,120,(k-.8)*3):x,y,1,2,'#f0cc90');}motes(g,t,16,{seed:4,vy:.12,sway:7,c:['#fff0c0'],y1:100,blink:110});}]);

  // ═══ the hive ═══
  /** Honeycomb wall. cell(i,j) → colour of the cell's inside */
  function comb(g,y0,y1,R,wall,light,cell){const w=R*1.5,h=R*1.732;for(let i=-1;i*w<W+R;i++)for(let j=-1;;j++){const x=i*w,y=y0+j*h+(i&1?h/2:0);if(y>y1+R)break;const hex=(r,o=0)=>[0,1,2,3,4,5].map(a=>[x+Math.cos(a*Math.PI/3)*r,y+o+Math.sin(a*Math.PI/3)*r]);poly(g,hex(R-.4),wall);const c=cell(i,j);poly(g,hex(R-2.2),c[0]);poly(g,hex(R-3.4,1.4),c[1]);if(light)rect(g,x-R*.35,y-h/2+2,R*.7,1,light);}}
  const bee=(g,x,y,k,f=1)=>{ell(g,x,y,3,2,'#f8c030');rect(g,x-1,y-2,1,4,'#3c2418');rect(g,x+1,y-2,1,4,'#3c2418');rect(g,x+f*3,y-1,1,2,'#3c2418');ell(g,x-f,y-3,k?2:1,k?1:2,'#e8f8ff');};
  function bees(g,t,n,seed,y0,y1){for(let i=0;i<n;i++){const a=t*(.012+hash2(i,seed)*.012)+i*2.3,x=120+Math.sin(a)*(70+i*9),y=lerp(y0,y1,hash2(i,seed+1))+Math.sin(a*2.3)*9;bee(g,x,y,(t>>1)&1,Math.cos(a)>0?1:-1);}}
  bd('hive',()=>[
    paint(g=>{rect(g,0,0,W,80,'#8c4c10');comb(g,0,78,10,'#d88c20','#f0b848',(i,j)=>{const q=hash2(i+9,j+9,3),d=Math.abs(i*15-120)/140;return q<.42?['#f8b828','#fcd45c']:q<.7?['#b86814','#a05410']:d>.6?['#7c4010','#6c340c']:['#a45c14','#8c4c10'];});rect(g,0,0,W,4,'#6c340c');
      ground(g,72,['#f0b848','#e8a838','#dc9828','#cc8820']);rect(g,0,70,W,3,'#fce08c');for(let i=0;i<44;i++){const d=hash2(i,2),y=77+d*d*72,x=hash2(i,3)*W,r=2+d*7;ring(g,x,y,r,r*.42,1,i&1?'#c07c1c':'#f8d878');}
      for(const s of[0,1])for(let i=0;i<5;i++){const x=s?W-i*7-2:i*7+2,h=60-i*13+hash2(i,s)*10;ell(g,x,h,4,6,'#f8b020');rect(g,x-4,0,9,h,'#f8b020');rect(g,x-3,0,2,h,'#fce488');ell(g,x-2,h+1,1,2,'#fff4c0');}pads(g,'#f8cc60',{rim:'#a86414',top:'#fce08c'});}),
    (g,t)=>{for(let i=0;i<5;i++){const x=[24,58,132,206,228][i],k=((t+i*61)%170)/170;if(k<.5)ell(g,x,2+k*8,2,2+k*5,'#f8b020');else rect(g,x-1,8+(k-.5)*(k-.5)*270,2,4,'#fcd45c');}bees(g,t,6,4,14,62);motes(g,t,14,{seed:2,vy:-.08,sway:9,c:['#fff0a8'],blink:100});}]);
  bd('sanctum',()=>[
    paint(g=>{bands(g,[[0,'#4c1c14'],[20,'#7c3414'],[44,'#a85018'],[62,'#c87424']],84);comb(g,0,80,15,'#8c4414','#b8681c',(i,j)=>hash2(i+5,j+5,8)<.25?['#c87c24','#d89030']:['#6c2c14','#5c2412']);disc(g,120,34,46,'#a85c1c');disc(g,120,34,38,'#c87c28');disc(g,120,34,28,'#f8c858');disc(g,120,34,22,'#fce08c');disc(g,120,34,15,'#fff4c8');for(let i=0;i<12;i++){const a=i/12*TAU;blade(g,120+Math.cos(a)*30,34+Math.sin(a)*30,120+Math.cos(a)*58,34+Math.sin(a)*58,0,5,'#f8c858');}
      // wax pillars and honeyed drapes
      for(const x of[14,48,192,226]){const w=x<20||x>220?16:11;for(let y=0;y<82;y++){const ww=w*(1+.35*Math.pow(Math.abs(y-40)/40,2));rect(g,x-ww/2,y,ww,1,'#b8661c');rect(g,x-ww/2+1,y,ww*.5,1,'#e09a34');rect(g,x-ww/2+2,y,ww*.16,1,'#fcd878');}}for(const s of[0,1])for(let x=0;x<60;x++){const h=8+Math.sin(x/60*Math.PI)*14+Math.sin(x*.5)*1.5,X0=s?W-1-x:x;rect(g,X0,0,1,h,x%9<5?'#c83c3c':'#a02838');rect(g,X0,h,1,2,'#f8d060');}
      ground(g,78,['#d08430','#c07428','#ac6420','#94541c']);rect(g,0,76,W,3,'#f8d070');poly(g,[[98,79],[142,79],[196,150],[44,150]],'#a82c3c');poly(g,[[102,79],[138,79],[184,150],[56,150]],'#c43c48');for(let i=0;i<5;i++){const y=84+i*i*3.4;rect(g,120-(18+i*8),y,36+i*16,1,'#d85c5c');}line(g,100,79,50,150,2,'#f8d060');line(g,140,79,190,150,2,'#f8d060');pads(g,'#f8cc60',{rim:'#8c4c18',top:'#fce08c'});}),
    (g,t)=>{ring(g,120,34,33+Math.sin(t*.03)*3,33+Math.sin(t*.03)*3,1,'#f8d070');for(let i=0;i<16;i++){const k=((t*(.002+hash2(i,3)*.002)+hash2(i,1))%1),x=120+(hash2(i,2)-.5)*200+Math.sin(t*.02+i)*8;rect(g,x,k*HT,2,1,i&1?'#fff0b0':'#f8c0a0');}bees(g,t,3,9,20,54);}]);

  // ═══ indoors, up there and down there ═══
  bd('ship',()=>[
    paint(g=>{rect(g,0,0,W,84,'#0a1024');for(let i=0;i<90;i++)rect(g,hash2(i,1)*W,hash2(i,2)*70,hash2(i,3)>.93?2:1,1,hash2(i,4)>.5?'#fff':'#7c98d0');disc(g,122,88,44,'#1c4c94');disc(g,122,88,41,'#3c84d0');for(const[x,y,w,h]of[[104,58,16,6],[128,54,14,5],[140,66,14,8],[112,70,12,5]])ell(g,x,y,w,h,'#5cb070');for(const[x,y,w]of[[96,64,18],[126,60,22],[116,52,14]])rect(g,x,y,w,1,'#e8f8ff');}),
    (g,t)=>motes(g,t,10,{seed:4,vx:-.08,c:['#fff'],y1:60,blink:70}),
    paint(g=>{const m=ramp('#6478a0');// hull with three windows cut out
      const win=[[62,10,48,50],[118,10,48,50]];rect(g,0,0,W,10,m[1]);rect(g,0,60,W,22,m[1]);rect(g,0,0,58,82,m[1]);rect(g,170,0,70,82,m[1]);rect(g,110,0,8,62,m[1]);rect(g,0,0,W,2,m[0]);rect(g,0,8,W,2,m[2]);rect(g,0,60,W,2,m[3]);for(const[x,y,w,h]of win){for(const[a,b,sx,sy]of[[x,y,1,1],[x+w,y,-1,1],[x,y+h,1,-1],[x+w,y+h,-1,-1]])poly(g,[[a-sx*4,b-sy],[a+sx*10,b-sy],[a-sx*4,b+sy*11]],m[1]);rect(g,x-4,y,2,h,m[3]);}
      for(const x of[6,176]){rect(g,x,14,56,44,m[0]);rect(g,x+1,15,54,42,'#1c2c4c');rect(g,x,14,56,1,m[3]);for(let i=0;i<4;i++)rect(g,x+4,20+i*9,20+hash2(i,x)*20,2,['#38d0a8','#58a8f0','#38d0a8','#f0a830'][i]);}for(let i=0;i<9;i++){rect(g,i*28,66,24,12,m[0]);rect(g,i*28,66,24,1,m[2]);}
      ground(g,80,['#7c90b8','#6c80a8','#5c7098','#4c6088']);rect(g,0,79,W,2,'#58f0c8');for(let i=-8;i<9;i++)line(g,120+i*15,82,120+i*46,150,1,'#4c5c84');for(const y of[88,100,120])rect(g,0,y,W,1,'#4c5c84');for(const s of[-1,1])line(g,120+s*22,82,120+s*66,150,2,'#38d0a8');plates(g,'#90a4c8','#48587c',{ring:'#58f0c8'});}),
    (g,t)=>{for(let i=0;i<20;i++)if((t>>4)%7!==i%7)rect(g,4+i*12+(i%2)*3,71,3,2,['#f05060','#58f0c8','#f8d050'][i%3]);for(const[x,y]of[[34,36],[204,36]]){const a=t*.05;ring(g,x+6,y+8,11,11,1,'#38d0a8');line(g,x+6,y+8,x+6+Math.cos(a)*10,y+8+Math.sin(a)*10,1,'#b0fce0');}for(const[p,r]of[[FOE,30],[ME,44]])ring(g,p[0],p[1]+1,r+Math.sin(t*.07)*3,(r+Math.sin(t*.07)*3)*.24,1,'#58f0c8');}]);

  bd('lab',()=>[
    paint(g=>{rect(g,0,0,W,76,'#d4e8ec');rect(g,0,0,W,4,'#a8c4cc');for(let x=0;x<W;x+=24)rect(g,x,4,1,72,'#c0d8de');
      rect(g,78,8,76,44,'#8c9ca8');rect(g,80,10,72,40,'#fbfdf8');for(const[x,y,w,c]of[[84,15,22,'#3c60b0'],[84,20,30,'#3c60b0'],[84,42,18,'#d84848'],[118,14,16,'#3c60b0'],[122,44,24,'#58a060']])rect(g,x,y,w,1,c);ring(g,128,30,14,9,1,'#d84848');line(g,128,30,140,22,1,'#3c60b0');for(let i=0;i<3;i++)ring(g,96,31,4+i*4,3+i*2,1,'#3c60b0');rect(g,80,52,72,2,'#6c7c88');
      for(const s of[0,1]){const x=s?172:4;rect(g,x,10,64,62,'#a87c50');rect(g,x+2,12,60,58,'#84603c');for(let r=0;r<3;r++){rect(g,x,29+r*20,64,3,'#c89860');for(let i=0;i<5;i++){const q=hash2(i,r+s*4),h=9+q*5,X0=x+4+i*12,c=['#78d8c8','#f0a060','#b890e0','#90d070','#f8d860'][Math.floor(q*5)];rect(g,X0,29+r*20-h,8,h,c);rect(g,X0+1,29+r*20-h+1,2,h-2,'#fff');rect(g,X0,29+r*20-h-1,8,2,'#5c6878');}}}
      tiles(g,76,120,44,2.4,(u,v,d)=>(u+v)&1?(d<.15?'#d4e4e8':'#ccdfe4'):'#dfecef');rect(g,0,74,W,3,'#90acb4');plates(g,'#e8f4f4','#90acb4',{ring:'#58b8c8'});}),
    (g,t)=>{for(let i=0;i<4;i++){const x=[9,27,213,231][i];rect(g,x-7,80,14,26,'#8ca4ac');rect(g,x-6,82,12,22,['#58d8b8','#f088b0','#80b8f8','#b8e060'][i]);for(let j=0;j<4;j++){const k=((t*.012+j*.25+i*.1)%1);rect(g,x-4+((j*5+i*3)%8),102-k*19,2,2,'#fff');}rect(g,x-5,83,2,20,'#fff');rect(g,x-8,79,16,3,'#5c7480');rect(g,x-8,104,16,4,'#5c7480');}const a=t*.03;for(let i=0;i<3;i++)disc(g,128+Math.cos(a+i*2.1)*14,30+Math.sin(a+i*2.1)*9,1.5,'#d84848');}]);

  // ═══ the city ═══
  /** A block of buildings. o:{n,y,h:[min,max],w:[min,max],cols,win:[colours],seed} */
  function block(g,o){const r=seeded(o.seed);let x=-6;while(x<W+4){const w=o.w[0]+r()*(o.w[1]-o.w[0]),h=o.h[0]+r()*(o.h[1]-o.h[0]),c=o.cols[Math.floor(r()*o.cols.length)],y=o.y-h;rect(g,x,y,w,h,c[0]);rect(g,x,y,2,h,c[1]);rect(g,x,y,w,1,c[1]);if(o.win)windows(g,x+4,y+4,w-6,h-6,o.win,x+7,5,6);if(r()<.4){line(g,x+w/2,y,x+w/2,y-8,1,c[1]);}else if(r()<.4){rect(g,x+w*.3,y-4,w*.35,4,c[0]);}x+=w+(o.gap||0);}}
  bd('city',()=>{const cl=cloudSet(['#b8d0e8','#e8f2fc','#ffffff'],2);return[
    paint(g=>bands(g,[[0,'#5ca0e4'],[18,'#7cb8ec'],[36,'#a4d0f0'],[52,'#cce4f0']],80)),(g,t)=>{drift(g,cl[1],8,.07,t,30);drift(g,cl[2],24,.05,t,160);},
    paint(g=>{block(g,{y:72,h:[26,56],w:[14,26],seed:4,cols:[['#90b0d0','#a8c4e0'],['#9cb8d4','#b4cce4']]});block(g,{y:74,h:[18,42],w:[20,34],seed:9,cols:[['#c08c78','#dca890'],['#7c98b4','#98b4cc'],['#d0b890','#e8d4b0'],['#8ca89c','#a8c4b4']],win:['#e8f4f8','#5c7894','#e8f4f8','#486480']});
      for(const[x,y,w,s,b]of[[4,36,64,'SWATCO','#e8f8f4'],[186,20,50,'SHHH!','#f8e8e8']]){rect(g,x,y,w,20,'#3c4458');rect(g,x+2,y+2,w-4,16,b);rect(g,x+w*.3,y+20,2,30,'#5c6478');rect(g,x+w*.7,y+20,2,30,'#5c6478');sign(g,s,x+w/2,y+14,'#20888c');}
      rect(g,0,72,W,8,'#c4c8d4');rect(g,0,72,W,1,'#e8ecf4');rect(g,0,79,W,3,'#8c90a4');tiles(g,82,120,40,1.1,(u,v,d)=>(u+v)&1?'#bcc0d0':'#c8ccda');for(const x of[20,220]){tree(g,x,84,.7,'#7c5840','#58ac60',x);rect(g,x-7,82,14,4,'#7c8094');}for(const x of[84,146]){rect(g,x,40,2,42,'#485068');rect(g,x-4,38,10,3,'#485068');rect(g,x-3,41,8,2,'#fff4c0');}plates(g,'#dcdfe8','#8c90a4',{ring:'#b0b4c8'});}),
    (g,t)=>{for(let i=0;i<3;i++){const x=((t*(.5+i*.16)*(i&1?-1:1)+i*110)%(W+60)+W+60)%(W+60)-30,c=['#e85848','#f8c838','#5088d8'][i];rect(g,x,72,18,5,c);rect(g,x+4,69,10,3,c);rect(g,x+5,70,3,2,'#d8f0f8');rect(g,x+10,70,3,2,'#d8f0f8');rect(g,x+2,76,3,3,'#28303c');rect(g,x+13,76,3,3,'#28303c');}for(let i=0;i<4;i++){const x=(t*.25+i*17+hash2(i,2)*20)%(W+80)-40,y=12+i*4+Math.sin(t*.04+i)*2,k=(t>>3)+i&1;rect(g,x-2,y-(k?1:0),2,1,'#4c5870');rect(g,x+1,y-(k?1:0),2,1,'#4c5870');rect(g,x,y,1,1,'#4c5870');}}];});
  const NEON=['#ff58b8','#48e8f8','#f8e048','#80f870','#b878ff'];
  /** Rain that lands: streaks plus tiny splashes */
  function rain(g,t,n,c,slant=.5,y1=HT){for(let i=0;i<n;i++){const k=((t*(.035+hash2(i,2)*.02)+hash2(i,3))%1),x=hash2(i,4)*(W+40)-20-k*30*slant,y=k*(y1+20)-10;line(g,x,y,x-3*slant,y+6,1,c);if(k>.93)rect(g,x-4,y1-hash2(i,5)*60,3,1,c);}}
  bd('neon',()=>[
    paint(g=>{bands(g,[[0,'#100c28'],[24,'#1c1440'],[48,'#342060'],[64,'#582c80']],84);block(g,{y:78,h:[34,72],w:[16,30],seed:3,cols:[['#1c1838','#2c2450'],['#241c44','#382c60']],win:['#1c1838','#f8d878','#1c1838','#3c3464','#78d8f0','#1c1838']});
      for(const s of[0,1]){const x=s?190:0;rect(g,x,0,50,84,'#181430');rect(g,x+(s?0:48),0,2,84,'#342c5c');for(let r=0;r<4;r++)for(let i=0;i<3;i++)rect(g,x+5+i*15,4+r*20,10,9,hash2(i,r+s*7)>.55?'#4c4080':'#0c0a1c');}
      ground(g,78,['#3c3464','#30285a','#28204c','#201840']);rect(g,0,78,W,2,'#5c4c8c');for(const[x,w,c]of[[14,24,0],[60,16,1],[104,22,2],[150,18,4],[204,26,1],[226,12,0]])for(let y=82;y<150;y+=2)rect(g,x+Math.sin(y*.5)*3,y,w*(1-(y-82)/110),1,pat(NEON[c],7));plates(g,'#443c74','#201840',{ring:'#ff58b8'});}),
    (g,t)=>{const on=i=>(t+i*37)%190>9||(t>>1)&1;const box=(x,y,w,h,c,i)=>{const k=on(i)?c:'#3c3464';rect(g,x,y,w,1,k);rect(g,x,y+h-1,w,1,k);rect(g,x,y,1,h,k);rect(g,x+w-1,y,1,h,k);return k;};
      sign(g,'BUGS',52,49,box(32,37,40,16,NEON[0],0));sign(g,'24H',212,24,box(196,12,34,16,NEON[1],1));let k=box(6,44,18,24,NEON[2],2);disc(g,15,54,5,k);rect(g,14,58,2,6,k);k=box(214,40,18,30,NEON[3],3);for(let i=0;i<3;i++)rect(g,218,45+i*8,10,3,(t>>3)%3===i?'#fff':k);k=on(4)?NEON[4]:'#3c3464';ring(g,126,24,9,9,2,k);line(g,120,18,132,30,2,k);
      rain(g,t,46,'#8c98e0',.6);for(let i=0;i<3;i++){const x=((t*(1.1+i*.3)+i*120)%(W+80))-40;rect(g,x,62+i*3,10,2,'#f8f0c0');rect(g,x-14,62+i*3,14,1,pat(NEON[i],9));}}]);
  bd('dome',()=>{const row=(r)=>paint(g=>{for(let i=0;i<34;i++){const x=i*7.6+(r&1)*4,y=6+hash2(i,r)*3,c=['#5c3c60','#4c4474','#74404c','#3c5870'][Math.floor(hash2(i,r+3)*4)];rect(g,x-3,y+5,8,10,c);disc(g,x,y+2,3,['#c89878','#8c6450','#e0b090','#6c4c44'][Math.floor(hash2(i,r+9)*4)]);if(hash2(i,r+5)>.75){line(g,x+3,y+6,x+6,y-2,2,c);line(g,x-3,y+6,x-6,y-2,2,c);}}},264,20),rows=[0,1,2,3].map(row);return[
    paint(g=>{bands(g,[[0,'#1c1024'],[18,'#2c1834'],[40,'#3c2040']],80);for(let i=0;i<9;i++)line(g,120,-16,i*30,16,1,'#4c3450');rect(g,0,12,W,2,'#5c4060');}),
    (g,t)=>{rows.forEach((c,r)=>{const j=Math.round(Math.abs(Math.sin(t*.11+r*1.3))*3);g.drawImage(c,-10+Math.sin(t*.02+r)*3|0,22+r*11-j);if(r<3)rect(g,0,38+r*11,W,2,'#241428');});for(let i=0;i<7;i++){const k=(t*3+i*61)%97;if(k<3)star(g,hash2(i,t/97|0)*W,30+hash2(i,9)*34,6,1.5,4,0,'#fff');}},
    paint(g=>{rect(g,0,68,W,12,'#8c2838');rect(g,0,68,W,2,'#c84858');for(let i=0;i<8;i++)star(g,16+i*30,75,4,1.8,5,-1.57,'#f8d060');ground(g,80,['#f0e8d0','#e8dcc0','#dccfb0','#ccbc9c']);rect(g,0,79,W,3,'#3860a8');for(const[x,s]of[[8,1.2],[232,1.2]]){rect(g,x-4*s,46,8*s,42,'#d83c48');rect(g,x-4*s,46,3,42,'#f87880');rect(g,x-5*s,44,10*s,4,'#f8d060');}
      ell(g,120,112,56,20,'#d0504c');ell(g,120,112,52,18,'#e8dcc0');star(g,120,112,34,14,5,-1.57,'#dcc4a8');patch(g,FOE,'#ecd8a8',{rim:'#a88858',marks:4});patch(g,ME,'#ecd8a8',{rim:'#a88858',marks:4});for(const p of[FOE,ME])ring(g,p[0],p[1]+2,p===ME?60:42,p===ME?13:8.5,2,'#4878c0');}),
    (g,t)=>{for(const s of[-1,1]){const a=1.57+s*(.35+Math.sin(t*.02+s)*.22),x=120+s*76;poly(g,[[x-3,0],[x+3,0],[x+Math.cos(a+.13)*150,Math.sin(a+.13)*150],[x+Math.cos(a-.13)*150,Math.sin(a-.13)*150]],pat('#fff8d8',3));}for(let i=0;i<3;i++){const y=56+i*8,b=Math.sin(t*.1+i)*.6;for(let x=12;x<228;x+=8)rect(g,x,y+Math.sin((x-12)/216*Math.PI)*2+b,8,2,['#f8f8f8','#e84858','#4878c0'][i]);}line(g,74,0,74,38,1,'#4c3450');line(g,118,0,118,38,1,'#4c3450');rect(g,64,36,64,22,'#181020');rect(g,66,38,60,18,'#28406c');rect(g,66,38,60,1,'#80b8f0');if((t>>5)%4===3)for(const x of[78,96,114])star(g,x,47,6,2.5,5,-1.57,'#f8d848');else sign(g,'¡VAMOS!',96,51,(t>>4)&1?'#f8d848':'#f86878');motes(g,t,16,{seed:7,vy:.35,sway:12,c:['#f8d048','#f06080','#60c8f0','#80e080'],s:1});}];});

  bd('tower',()=>[
    paint(g=>{rect(g,0,0,W,80,'#c8d0dc');bands(g,[[0,'#1c2448'],[24,'#2c3868'],[48,'#4c5890']],76);block(g,{y:78,h:[14,46],w:[10,22],seed:21,cols:[['#182040','#243058'],['#1c2850','#2c3c6c']],win:['#182040','#f8e0a0','#182040','#a0e0f0','#182040']});}),
    (g,t)=>{for(let i=0;i<12;i++)if((t+i*53)%160<100)rect(g,(i*41)%W,42+(i*17)%28,1,1,'#fff0b0');const x=(t*.4)%(W+60)-30;rect(g,x,18,3,1,'#f05060');rect(g,x+5,18,1,1,(t>>4)&1?'#fff':'#5c6890');},
    paint(g=>{for(const x of[0,46,92,138,184,230]){rect(g,x,0,7,78,'#eef2f6');rect(g,x+6,0,1,78,'#9ca8bc');rect(g,x,0,1,78,'#fff');}rect(g,0,0,W,9,'#e4eaf0');rect(g,0,8,W,1,'#9ca8bc');for(let i=0;i<5;i++)rect(g,14+i*46,3,24,3,'#fff');rect(g,0,70,W,8,'#e4eaf0');rect(g,0,70,W,1,'#fff');rect(g,0,77,W,2,'#8c98b0');
      rect(g,26,35,80,30,'#f4f8fa');rect(g,26,64,80,2,'#9ca8bc');rect(g,26,35,80,1,'#fff');sign(g,'SWATCO',66,49,'#189090');sign(g,'QUIET PLS',66,61,'#8c98b0');tiles(g,79,120,46,1.4,(u,v)=>u%4===0?'#c4ccda':(v&1)?'#d4dae4':'#dce2ea');for(const x of[16,224]){rect(g,x-7,72,14,16,'#5c687c');rect(g,x-7,72,3,16,'#7c889c');for(let i=-3;i<4;i++)blade(g,x,72,x+i*5,54-Math.abs(i)*-3,i*1.5,5,i&1?'#4c9468':'#68b080');}plates(g,'#eef2f8','#98a4b8',{ring:'#38a8a0'});}),
    (g,t)=>{const k=((t%240)/240)*300-30;poly(g,[[k,80],[k+16,80],[k+4,150],[k-22,150]],pat('#fff',3));if((t>>5)&1)rect(g,232,14,3,3,'#f04858');}]);
  bd('rooftop',()=>[
    paint(g=>{bands(g,[[0,'#0c1028'],[20,'#141c3c'],[40,'#202c58'],[58,'#344478']],84);for(let i=0;i<6;i++)puff(g,i*48+10,16+hash2(i,2)*10,70,16,['#141a38','#1c264c','#28345f'],i+3);block(g,{y:84,h:[12,40],w:[12,24],seed:12,cols:[['#101834','#1c2850'],['#141c3c','#24305c']],win:['#101834','#f8d880','#101834','#f8a0c0','#101834','#90e0f0']});}),
    (g,t)=>{for(let i=0;i<8;i++){const c=NEON[i%5];if((t+i*31)%150>8)rect(g,8+i*31,60+(i*7)%14,5+i%3*3,3,c);}const f=t%430;if(f<5||f>9&&f<13){g.globalAlpha=Opts.flash?.55:.18;rect(g,0,0,W,84,'#c8d8ff');g.globalAlpha=1;const p=[[196,0]];for(let i=1;i<8;i++)p.push([196+(hash2(i,t/430|0)-.5)*34,i*9]);path(g,p,2,'#fff');}},
    paint(g=>{ground(g,76,['#5c6888','#505c7c','#445070','#384464']);rect(g,0,72,W,6,'#7c88a4');rect(g,0,72,W,1,'#b0bcd4');rect(g,0,78,W,2,'#303a58');for(let i=0;i<10;i++){line(g,i*26+4,72,i*26+4,60,1,'#8c98b4');}rect(g,0,60,W,1,'#8c98b4');rect(g,0,66,W,1,'#6c7894');ring(g,120,114,72,25,3,'#8c98b0');for(const x of[104,132])rect(g,x,106,5,17,'#8c98b0');rect(g,106,113,30,4,'#8c98b0');
      for(const s of[0,1]){const x=s?206:2;rect(g,x,50,32,34,'#4c5878');rect(g,x,50,32,2,'#8490ac');rect(g,x,50,2,34,'#6c7898');for(let i=0;i<4;i++)rect(g,x+5,57+i*6,22,2,'#303a58');}line(g,222,50,222,14,2,'#6c7898');for(let i=0;i<4;i++)line(g,216+i,24+i*7,228-i,24+i*7,1,'#6c7898');for(let i=0;i<16;i++){const x=hash2(i,4)*W,y=88+hash2(i,5)*58;ell(g,x,y,8+hash2(i,6)*12,2+hash2(i,6)*2,'#5870a0');}plates(g,'#6c7898','#303a58',{ring:'#f8d048'});}),
    (g,t)=>{if((t>>5)&1)Ras.glow(g,222,13,7,'#ff5060');rect(g,221,12,3,3,(t>>5)&1?'#ff8088':'#802838');rain(g,t,64,'#90a8e0',.9);for(let i=0;i<8;i++){const k=((t+i*23)%46)/46;ring(g,hash2(i,(t+i*23)/46|0)*W,90+hash2(i,7)*56,1+k*6,.8+k*2,1,'#a8bce8');}}]);

  // ═══ the small ═══
  bd('grass',()=>{const stem=(g,x,w,y,b,c,seed)=>{const r=ramp(c);for(let v=y;v>=-2;v--){const u=(y-v)/y,ww=w*(1-u*.35),X0=x+b*u*u;rect(g,X0-ww/2,v,ww,1,r[1]);rect(g,X0-ww/2+1,v,ww*.55,1,r[2]);rect(g,X0-ww/2+ww*.4,v,1,1,r[3]);}};return[
    paint(g=>{bands(g,[[0,'#a8dc98'],[18,'#bce8a0'],[38,'#d0f0b0'],[58,'#e4f4c4']],84);// a garden gnome the size of a cathedral
      poly(g,[[104,56],[120,2],[134,56]],'#d89c8c');poly(g,[[104,56],[120,2],[117,56]],'#e4b0a0');disc(g,119,60,13,'#ecd4b8');ell(g,119,72,16,12,'#f0f0e0');rect(g,101,74,36,10,'#a8c0d0');for(const[x,w,b,c]of[[70,8,14,'#a0d488'],[92,6,-9,'#acd890'],[146,7,10,'#a0d488'],[160,9,-14,'#acd890'],[206,8,8,'#a0d488']])stem(g,x,w,82,b,c,x);}),
    paint(g=>{for(const[x,w,b,c]of[[38,13,-16,'#6cb858'],[56,9,18,'#80c868'],[196,12,18,'#6cb858'],[182,8,-14,'#80c868']])stem(g,x,w,86,b,c,x);ground(g,78,['#c09464','#b08458','#a0744c','#8c6440']);scatter(g,46,80,3,pebble('#7c5438','#d8b088'));for(let i=0;i<8;i++){const x=hash2(i,2)*W,y=92+hash2(i,3)*56;blade(g,x-10,y,x+12,y-2,-4,4,'#c8a050');}for(const[x,w,b,c]of[[6,24,14,'#3c9848'],[26,14,-20,'#4cac50'],[232,26,-16,'#3c9848'],[214,14,22,'#4cac50']])stem(g,x,w,x<100?112:100,b,c,x);
      ell(g,24,94,9,7,'#8c8478');ell(g,22,92,7,5,'#b8b0a4');for(const p of[FOE,ME]){const me=p===ME;patch(g,p,'#c89c6c',{rim:'#70482c'});blade(g,p[0]-(me?80:58),p[1]+(me?6:4),p[0]+(me?78:56),p[1]-(me?2:1),me?-4:-3,me?28:18,'#58a848');blade(g,p[0]-(me?78:56),p[1]+(me?4:2),p[0]+(me?74:52),p[1]-(me?4:2),me?-4:-3,me?20:13,'#78c45c');line(g,p[0]-(me?74:52),p[1]+(me?4:2),p[0]+(me?72:50),p[1]-(me?3:1),1,'#a8e080');}}),
    (g,t)=>{for(const[x,y,r,i]of[[12,40,5,0],[226,30,6,1],[44,22,4,2],[206,58,4,3]]){const b=Math.sin(t*.04+i)*.8;disc(g,x,y+b,r+1,'#50a8c8');disc(g,x,y+b,r,'#90dcf0');disc(g,x+1,y+b+1,r*.55,'#c8f4fc');rect(g,x-r*.5,y+b-r*.5,2,2,'#fff');}const k=((t%260)/260);if(k<.4)disc(g,226,38+k*k*340,2,'#90dcf0');motes(g,t,20,{seed:3,vx:.14,vy:-.05,sway:12,c:['#fffcd8','#fff'],s:2});}];});

  bd('ant',()=>[
    paint(g=>{rect(g,0,0,W,HT,'#5c3420');for(let i=0;i<120;i++)ell(g,hash2(i,1)*W,hash2(i,2)*82,2+hash2(i,3)*5,1.5+hash2(i,3)*3,i%3?'#6c4028':'#4c2818');
      // chambers of the city, lit from inside
      const room=(x,y,w,h,c)=>{ell(g,x,y,w+3,h+3,'#3c2014');ell(g,x,y,w,h,c);ell(g,x,y+h*.35,w*.9,h*.55,mixHex(c,'#ffffff',.16));};room(38,24,30,14,'#c07c40');room(118,18,26,11,'#a86838');room(200,26,32,15,'#c07c40');room(24,62,26,13,'#a86838');room(120,50,40,15,'#d08c48');room(222,64,24,12,'#a86838');for(const[a,b,c,d]of[[62,28,96,20],[140,18,172,24],[46,60,84,52],[156,52,200,62],[38,36,28,52],[118,28,120,38],[206,38,218,54]]){line(g,a,b,c,d,9,'#3c2014');line(g,a,b,c,d,6,'#a06434');}
      for(const[x,y,n]of[[30,33,4],[196,36,5],[106,61,6]])for(let i=0;i<n;i++){disc(g,x+i*5,y-(i%2),3,'#f8ecd8');rect(g,x+i*5-1,y-2-(i%2),1,1,'#fff');}for(const[x,y]of[[22,30],[214,34]])for(let i=0;i<4;i++){puff(g,x+i*4,y+3,8,7,['#7ca048','#9cc060','#c0dc80'],i+x);}
      ground(g,76,['#c89060','#bc8454','#ac7448','#98643c']);rect(g,0,74,W,3,'#e8b880');scatter(g,40,78,7,pebble('#7c4c30','#e4b484'));pads(g,'#d8a470',{rim:'#7c4c2c'});}),
    (g,t)=>{for(const[x,y,i]of[[38,16,0],[118,11,1],[200,17,2],[120,40,3],[24,54,4],[222,57,5]]){Ras.glow(g,x,y,11+Math.sin(t*.09+i*3)*1.5,'#f8c868',.9);rect(g,x-1,y-1,3,4,'#fff0b0');}
      const ant=(x,y,f,k,leaf)=>{rect(g,x-3,y,2,2,'#7c2818');rect(g,x-1,y,2,1,'#7c2818');rect(g,x+1,y-1,2,2,'#a83820');rect(g,x-2+(k?1:0),y+2,1,1,'#3c140c');rect(g,x+1-(k?1:0),y+2,1,1,'#3c140c');if(leaf)poly(g,[[x-4,y-1],[x+1,y-7],[x+4,y-2]],'#78b848');};for(let i=0;i<20;i++){const x=(t*.35+i*13)%(W+20)-10;ant(x,72+(x%7<3?0:1),1,(t>>2)+i&1,i%3===0);}for(let i=0;i<7;i++){const x=W-((t*.28+i*30)%(W+20))+10;ant(x,61+Math.sin(x*.05)*1.5>60?64:64,1,(t>>2)+i&1,false);}}]);

  // Mycelium: branching glowing threads, grown once. Returns [[x,y],…] strands.
  function threads(n,seed,x0,y0,len,spread){const r=seeded(seed),out=[];for(let i=0;i<n;i++){let a=(i+.5)/n*TAU+r()*.5,x=x0,y=y0;const p=[[x,y]];for(let j=0;j<len;j++){a+=(r()-.5)*spread;x+=Math.cos(a)*7;y+=Math.sin(a)*4.6;p.push([x,y]);if(r()<.12&&j<len-4){let b=a+(r()<.5?-.8:.8),u=x,v=y;const q=[[u,v]];for(let k=0;k<6;k++){b+=(r()-.5)*.6;u+=Math.cos(b)*6;v+=Math.sin(b)*4;q.push([u,v]);}out.push(q);}}out.push(p);}return out;}
  /** A bead of light running along each strand */
  function pulses(g,t,S,c,v=.12){S.forEach((p,i)=>{const n=p.length,k=(t*v*(.6+hash2(i,3)*.8)+hash2(i,4)*40)%(n+16);const j=k|0;if(j<n-1)path(g,p.slice(Math.max(0,j-1),j+2),2,c);});}
  bd('root',()=>{const S=threads(9,5,120,96,16,.7);return[
    paint(g=>{bands(g,[[0,'#120e24'],[22,'#1c1634'],[46,'#2a2148'],[64,'#3a2f5c']],84);for(const[x,w,b,c]of[[30,20,-30,'#3a2c4c'],[92,12,22,'#32284a'],[150,16,-26,'#3a2c4c'],[214,24,24,'#32284a']]){const r=ramp(c);for(let y=0;y<82;y++){const u=y/82,X0=x+b*u*u+Math.sin(y*.09+x)*4,ww=w*(1-u*.45);rect(g,X0-ww/2,y,ww,1,r[1]);rect(g,X0-ww/2+1,y,ww*.5,1,r[2]);rect(g,X0-ww/2+2,y,1,1,r[3]);}}
      ground(g,78,['#40345c','#382c54','#30264a','#281e40']);for(const p of S){path(g,p.map(q=>[q[0],q[1]+1]),2,'#1c3c48');path(g,p,1,'#4ca898');}for(const[x,y,s,c]of[[12,98,.8,'#3ca898'],[28,92,.4,'#9868d0'],[230,90,.7,'#9868d0'],[214,86,.36,'#3ca898'],[236,142,.8,'#3ca898'],[128,82,.3,'#e080c0']])toad(g,x,y,s,c,{gill:'#c8fff0',stem:'#8098b0',stem2:'#a8c0d0',spot:'#e0fff4'});pads(g,'#50426c',{rim:'#1c1430',top:'#64547f'});}),
    (g,t)=>{pulses(g,t,S,'#c8fff0');for(const[x,y,i]of[[12,78,0],[230,72,1],[236,122,2]])Ras.glow(g,x,y,20+Math.sin(t*.04+i*2)*3,'#48988c',.8);motes(g,t,28,{seed:3,vy:-.12,sway:10,c:['#90ffe0','#e0b0ff','#fff'],blink:130});}];});

  bd('heart',()=>{const S=threads(14,11,120,84,20,.5);return[
    paint(g=>{bands(g,[[0,'#241038'],[20,'#3c1c54'],[42,'#5c3074'],[62,'#84508c']],84);for(const[r,c]of[[86,'#4c2866'],[68,'#6c3c80'],[52,'#94588f'],[38,'#c88098']])ell(g,120,50,r,r*.74,c);ground(g,78,['#7c5488','#6c4880','#583c74','#483066']);for(const p of S)path(g,p,1,'#f0b8c8');}),
    (g,t)=>{const k=Math.sin(t*.025);for(let i=0;i<14;i++){const a=i/14*TAU+t*.0016;blade(g,120+Math.cos(a)*42,48+Math.sin(a)*32,120+Math.cos(a)*(92+k*6),48+Math.sin(a)*(70+k*4),0,6,pat('#ffd8c8',5));}pulses(g,t,S,'#fff8e0',.16);},
    paint(g=>{// Mother: an enormous, sleeping, kind mushroom. A bit low, so her face isn't behind the name plate.
      const X0=120;g.translate(0,10);poly(g,[[X0-13,34],[X0+13,34],[X0+17,60],[X0+26,84],[X0-26,84],[X0-17,60]],'#f8dcd0');poly(g,[[X0-13,34],[X0-4,34],[X0-8,60],[X0-14,84],[X0-26,84],[X0-17,60]],'#fff4e8');ell(g,X0,35,42,7,'#e898a8');for(let i=-9;i<10;i++)line(g,X0+i*4.2,31,X0+i*1.8,39,1,'#fcc8c8');g.save();g.beginPath();g.rect(X0-50,0,100,35);g.clip();ell(g,X0,34,45,28,'#e87898');ell(g,X0-2,32,42,26,'#f898a8');ell(g,X0-9,26,28,17,'#fcb8b8');ell(g,X0-14,20,14,8,'#ffd8d0');for(const[a,b,r]of[[-28,24,4],[-12,14,5],[10,18,4.4],[27,26,4],[3,28,3],[-4,6,0]])ell(g,X0+a,b,r,r*.8,'#fff4e0');g.restore();
      for(const s of[-1,1]){rect(g,X0+s*6-2,51,5,1,'#8c4c68');rect(g,X0+s*6-3,50,1,1,'#8c4c68');rect(g,X0+s*6+3,50,1,1,'#8c4c68');rect(g,X0+s*9-1,54,3,2,'#f8a8a8');}rect(g,X0-2,56,4,1,'#8c4c68');g.translate(0,-10);for(const[x,y,s,c]of[[62,82,.4,'#f8a868'],[76,84,.28,'#e87898'],[146,82,.3,'#a878d8'],[24,96,.7,'#a878d8'],[8,90,.4,'#f8a868'],[230,94,.7,'#e87898'],[218,86,.36,'#68c8b8']])toad(g,x,y,s,c,{gill:'#fff0d8',stem:'#f8dcd0',stem2:'#fff4e8'});pads(g,'#a878a8',{rim:'#4c2c60',top:'#c898b8'});}),
    (g,t)=>{motes(g,t,40,{seed:8,vy:-.22,sway:13,c:['#fff8e0','#ffd0d8','#b8ffe8','#ffe890'],blink:160});for(let i=0;i<6;i++){const k=((t*.004+i/6)%1);disc(g,120+Math.sin(i*2.4+t*.01)*60*k,44-k*38,2.5*(1-k)+.6,'#fff4d0');}}];});

  // ═══ very far away ═══
  bd('moon',()=>[
    paint(g=>{rect(g,0,0,W,90,'#080a1c');rect(g,0,46,W,30,'#0e1230');for(let i=0;i<130;i++){const q=hash2(i,1);rect(g,hash2(i,2)*W,hash2(i,3)*72,q>.95?2:1,q>.95?2:1,q>.6?'#fff':q>.3?'#8c98d0':'#4c5488');}g.translate(-22,21);disc(g,52,28,21,'#143c78');disc(g,52,28,19,'#3078c8');disc(g,50,26,17,'#4898e0');for(const[x,y,w,h]of[[44,20,8,5],[58,24,6,7],[48,36,7,4],[62,36,4,3]])ell(g,x,y,w,h,'#60b468');for(const[x,y,w]of[[36,27,16],[50,31,18],[44,15,14]])rect(g,x,y,w,2,'#f0f8ff');poly(g,[[60,8],[74,18],[74,44],[56,49],[68,36],[69,20]],pat('#0c2048',10));g.translate(22,-21);}),
    (g,t)=>{motes(g,t,14,{seed:5,c:['#fff'],y1:66,blink:60});const k=(t%600)/600,x=k*(W+40)-20;rect(g,x,14+Math.sin(k*6)*4,5,2,'#b0fce0');rect(g,x+1,13+Math.sin(k*6)*4,3,1,'#fff');},
    paint(g=>{ridge(g,x=>68-9*vnoise(x/26,3,4)-4*Math.abs(Math.sin(x*.05+1)),'#7c80a0',92,'#c0c4dc',1);ground(g,74,['#c8cade','#bcbed4','#acaec8','#989ab8']);for(const[x,y,rx]of[[26,86,17],[122,82,12],[230,96,20],[132,112,22],[214,128,18],[98,96,9],[156,136,13]]){const ry=rx*.32;ell(g,x,y,rx,ry,'#e4e6f4');ell(g,x,y+1,rx-2,ry-1,'#7c80a4');ell(g,x+1,y+2,rx-4,ry-2,'#9c9ebc');}scatter(g,26,78,5,pebble('#7c80a0','#f0f2fc'));
      line(g,112,90,112,60,2,'#d8dcec');rect(g,114,61,18,11,'#f8f4e0');rect(g,116,64,12,1,'#8088a0');rect(g,116,67,9,1,'#8088a0');rect(g,125,68,5,3,'#d84838');for(let i=0;i<6;i++){ell(g,204-i*13,104+i*7+(i&1)*4,3,1.6,'#8c8eb0');}pads(g,'#d4d6e8',{rim:'#7c80a4',top:'#e4e6f4'});}),
    (g,t)=>motes(g,t,12,{seed:9,vy:-.03,vx:.04,c:['#f0f2ff'],y0:80,blink:140})]);
  bd('depot',()=>{const box=(g,x,y,w,h,q)=>{const c=['#c89458','#b88048','#d8a868','#a8886c'][Math.floor(q*4)];rect(g,x,y-h,w,h,c);rect(g,x,y-h,w,1,mixHex(c,'#ffffff',.35));rect(g,x+w-1,y-h,1,h,mixHex(c,'#000000',.3));rect(g,x+w*.42,y-h,Math.max(1,w*.16),h,'#ecd8a8');if(w>7)rect(g,x+1,y-h+3,3,2,'#fff');};return[
    paint(g=>{bands(g,[[0,'#3c3430'],[22,'#5c4c40'],[46,'#7c6850'],[62,'#9c8460']],84);// shelves shrinking away for ever
      for(let k=0;k<3;k++){const y0=[58,66,78][k],n=[7,6,4][k],h=[5,8,13][k],s=[7,11,17][k],dark=[.42,.22,0][k];for(let r=0;r<n;r++){const y=y0-r*(h+2);if(y<8)break;for(let x=k*3;x<W;x+=s){if(k>0&&Math.abs(x-120)<(k===2?74:44))continue;if(hash2(x,r,k)>.15){const bh=h*(.55+hash2(x,r,k+4)*.4);box(g,x,y,s-2,bh,hash2(x,r,k+8));if(dark)rect(g,x,y-bh,s-2,bh,pat('#5c4c40',dark*16));}}if(k===0)rect(g,0,y,W,1,'#5c4838');else{const g0=k===2?46:76;rect(g,0,y,g0,2,'#5c4030');rect(g,W-g0,y,g0,2,'#5c4030');}}}
      ground(g,78,['#c4b08c','#b8a480','#a89470','#948060']);rect(g,0,76,W,3,'#e0d0a8');for(let i=-7;i<8;i++)line(g,120+i*17,80,120+i*50,150,1,'#a08c68');for(const s of[-1,1])line(g,120+s*20,80,120+s*62,150,2,'#e8c040');plates(g,'#dccca4','#84704c',{ring:'#a83c40'});rect(g,8,34,112,16,'#28242c');rect(g,8,34,112,1,'#5c5460');rect(g,24,0,2,34,'#28242c');rect(g,102,0,2,34,'#28242c');sign(g,'NOW SERVING',12,46,'#f0dcb0','left');}),
    (g,t)=>{sign(g,'7',112,46,(t%200)>6?'#f86848':'#60302c');rect(g,0,64,W,4,'#403840');for(let i=0;i<24;i++)rect(g,((i*11-t*.5)%W+W)%W,65,4,2,'#706470');for(let i=0;i<8;i++){const x=W-((t*.5+i*37)%(W+40))+10;box(g,x,64,10+i%3*3,7+i%4*2,hash2(i,3));}for(let i=0;i<4;i++){const x=24+i*64+Math.sin(t*.012+i)*1.5;line(g,24+i*64,0,x,5,1,'#28242c');poly(g,[[x-6,9],[x-2,4],[x+3,4],[x+7,9]],'#386858');rect(g,x-4,9,9,2,'#fff0b0');Ras.glow(g,x,12,9,'#c8a870',.8);}motes(g,t,6,{seed:3,vy:.3,sway:16,c:['#fffbe8'],s:2});}];});
  bd('hearing',()=>{const col=(g,x,w,y0,y1,c)=>{const r=['#8c9cb8','#b8c4d8','#d8e0ec','#f4f8fc'];rect(g,x-w*.7,y1-w*.35,w*1.4,w*.35,r[1]);rect(g,x-w*.7,y1-w*.35,w*1.4,1,r[3]);rect(g,x-w/2,y0,w,y1-y0-w*.35,r[1]);for(let i=0;i<5;i++){rect(g,x-w/2+i*w/5,y0,Math.max(1,w*.1),y1-y0-w*.35,r[i<2?3:i<4?2:0]);}rect(g,x+w*.36,y0,w*.14,y1-y0-w*.35,r[0]);if(c)rect(g,x-w*.7,y0,w*1.4,y1-y0,pat('#a8b8d4',c));};return[
    paint(g=>{bands(g,[[0,'#5c6c94'],[16,'#7484ac'],[34,'#94a4c4'],[50,'#b8c4dc'],[60,'#dce4f0']],80);rect(g,110,20,20,50,'#eef4fc');rect(g,114,14,12,56,'#fff');tiles(g,68,120,56,2.6,(u,v,d)=>(u+v)&1?(d<.14?'#d0d8e6':d<.4?'#c0cadd':'#b2bed6'):(d<.14?'#dce3ee':'#e0e7f2'));
      for(let i=5;i>=0;i--){const d=Math.pow(.66,i),w=30*d;for(const s of[-1,1])col(g,120+s*(134*d+6),w,-4,68+34*d,i>2?6:0);}rect(g,0,0,W,5,'#e8eef6');rect(g,0,5,W,2,'#8c9cb8');
      // the bench: far too tall, and a very large seal
      rect(g,92,40,56,30,'#c4cee0');rect(g,92,40,56,2,'#fff');rect(g,88,36,64,4,'#e8eef6');rect(g,88,39,64,1,'#8c9cb8');for(let i=0;i<6;i++)rect(g,96+i*9,45,5,22,'#b0bcd4');ring(g,120,26,8,8,2,'#8c9cb8');rect(g,116,23,8,6,'#8c9cb8');rect(g,117,24,6,1,'#f4f8fc');rect(g,117,26,4,1,'#f4f8fc');plates(g,'#eef2fa','#8c9cb8',{ring:'#a8b4cc'});}),
    (g,t)=>{for(let i=0;i<5;i++){const k=((t*.0022+i*.21)%1),x=30+i*46+Math.sin(t*.02+i*2)*14,y=k*170-10,w=Math.abs(Math.sin(t*.03+i))*5+2;rect(g,x-w/2,y,w,4,'#f8fafc');rect(g,x-w/2,y+4,w,1,'#a8b4cc');}const k=(t%360)/360;poly(g,[[120-8,70],[120+8,70],[120+26+k*4,150],[120-26-k*4,150]],pat('#ffffff',2));}];});
  bd('void',()=>[
    paint(g=>{rect(g,0,0,W,HT,'#06060c');for(const[r,c]of[[104,'#0c0d1c'],[82,'#14162c'],[60,'#1e213e'],[38,'#2a2e52']])ell(g,120,56,r,r*.62,c);for(const p of[FOE,ME]){const me=p===ME;ell(g,p[0],p[1]+2,me?80:56,me?19:13,'#181b30');ell(g,p[0],p[1]+2,me?66:46,me?15:10,'#272b48');ell(g,p[0],p[1]+2,me?46:32,me?10:6.5,'#3a4068');}}),
    (g,t)=>{const b=Math.sin(t*.018)*1.5,x=126,y=30+Math.sin(t*.011)*3;Ras.glow(g,x,y,20+b*2,'#5c6890',.8);star(g,x,y,8+b,1.6,4,0,'#c8d4f8');disc(g,x,y,2.4,'#fff');for(let i=0;i<46;i++){const a=hash2(i,1),q=hash2(i,2),s=hash2(i,3),X0=((a*W+t*.03*(s-.5)*2)%W+W)%W,Y0=((q*HT-t*.04*s)%HT+HT)%HT,d=Math.hypot(X0-x,(Y0-y)*1.4);rect(g,X0,Y0,1,1,d<34?'#d8e0ff':d<72?'#7c88b0':'#343a58');}}]);
  bd('quiet',()=>[
    paint(g=>{bands(g,[[0,'#c4c4c6'],[18,'#ceced0'],[40,'#d8d8d8'],[58,'#e2e2e0']],80);puff(g,60,26,54,16,['#bcbcbe','#d4d4d6','#e4e4e4'],3);puff(g,190,18,40,12,['#bcbcbe','#d4d4d6','#e4e4e4'],7);ridge(g,hills(64,16,40,1),'#b4b4b6',90);ridge(g,hills(68,10,26,2),'#a6a6a8',90,'#b8b8ba',1);for(let i=0;i<26;i++)puff(g,i*10,73,11,8+hash2(i,3)*5,['#848488','#949498','#a4a4a8'],i+1);ground(g,71,['#b0b0b0','#a6a6a8','#9c9c9e','#929294']);scatter(g,60,74,5,tuft('#828286','#bcbcbe'));
      for(const[x,y,s]of[[14,86,1],[8,108,1.35],[228,82,.8]]){const c=['#747478','#8a8a8e'];poly(g,[[x-3*s,y],[x-1.4*s,y-24*s],[x+1.4*s,y-24*s],[x+3*s,y]],c[0]);for(const a of[-2.5,-2,-1.57,-1.1,-.6])line(g,x,y-18*s,x+Math.cos(a)*15*s,y-18*s+Math.sin(a)*15*s,2*s,c[1]);}pads(g,'#b4b4b6',{edge:'grass',top:'#c4c4c6'});
      // the picture itself has been torn away at the edges
      const hole=(pts)=>{poly(g,pts.map(p=>[p[0]*1,p[1]*1+2]),'#707074');poly(g,pts,'#f2f2ee');const c=pts.reduce((a,p)=>[a[0]+p[0]/pts.length,a[1]+p[1]/pts.length],[0,0]);poly(g,pts.map(p=>[lerp(p[0],c[0],.12),lerp(p[1],c[1],.12)]),'#fcfcfa');};const torn=(cx,cy,rx,ry,sd)=>{const p=[];for(let i=0;i<30;i++){const a=i/30*TAU,k=.72+hash2(i,sd)*.42;p.push([cx+Math.cos(a)*rx*k,cy+Math.sin(a)*ry*k]);}hole(p);};torn(-6,20,46,34,3);torn(246,56,28,40,5);torn(120,-8,54,15,8);torn(132,154,34,24,11);torn(236,150,34,26,14);}),
    (g,t)=>{for(let i=0;i<16;i++){const k=((t*(.0016+hash2(i,2)*.0016)+hash2(i,1))%1),x=hash2(i,3)*W+Math.sin(t*.012+i)*9,s=1+Math.floor(hash2(i,4)*3);rect(g,x,k*160-5,s,Math.max(1,s-1),i&1?'#fff':'#7c7c80');}if((t%170)<3)for(let i=0;i<6;i++)rect(g,0,hash2(i,t)*HT,W,1,'#e8e8e8');}]);

  /** Places without a picture of their own borrow the nearest one */
  const LIKE={fungus:'ant',home:'lab'};
  const layersOf=name=>{const n=DEFS[name]?name:LIKE[name]||'meadow';let L=cache.get(n);if(!L){L=DEFS[n]();cache.set(n,L);}return L;};
  return{
    names:Object.keys(DEFS),
    warm(name){layersOf(name);},
    draw(X,name,t=0){const L=layersOf(name),o=OVER;X.save();X.beginPath();X.rect(-o*2,-o*2,480+o*4,300+o*4);X.clip();X.scale(2,2);X.imageSmoothingEnabled=false;
      for(const l of L){if(typeof l==='function'){l(X,t);continue;}X.drawImage(l,0,0);
        // stretch the outermost pixels a little way past the edge, so a shaking screen never shows a gap
        X.drawImage(l,0,0,1,HT,-o,0,o,HT);X.drawImage(l,W-1,0,1,HT,W,0,o,HT);X.drawImage(l,0,0,W,1,-o,-o,W+o*2,o);}X.restore();},
  };
})();
