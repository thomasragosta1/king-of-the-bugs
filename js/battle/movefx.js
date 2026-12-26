'use strict';
// ─────────────────────────────────────────────────────────────
// movefx.js — everything that flies, bites, blooms or explodes in battle.
//   Ras      hard-edged raster shapes for any 2D context (also used by
//            backdrops.js and ceremony.js)
//   FxSpr    little shaded sprites used by the effects, rotated without blur
//   MoveFx   play(fx,{from,to,dir,type,crit,power}) · impact · num · transition
//
// Effects are drawn in "fat pixels": the context is scaled ×2, so the scene
// area is 240×150 and one pixel here is two screen units.
// from/to are the MIDDLES of the two bugs in screen units; the ground under
// them comes from the battle contract (feet at y 176 for the foe, 292 for you).
// Self-targeted effects (heal, shield, boost) appear at `from`; everything
// else at `to`. To play something on one bug only, pass it as both.
// ─────────────────────────────────────────────────────────────

/** Hard-edged shapes. `c` is any fillStyle: a colour, or Ras.pat(colour,0..16) for dithering. */
const Ras=(()=>{
  const R=Math.round,B4=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5],pats=new Map();
  const Ras={
    /** 4×4 ordered-dither pattern: lv 0 = empty, 16 = solid */
    pat(c,lv){lv=clamp(R(lv),0,16);if(lv>=16)return c;const k=c+lv;let p=pats.get(k);if(!p){const q=makeCanvas(4,4),g=q.getContext('2d');g.fillStyle=c;for(let i=0;i<16;i++)if(B4[i]<lv)g.fillRect(i&3,i>>2,1,1);p=X.createPattern(q,'repeat');pats.set(k,p);}return p;},
    rect(g,x,y,w,h,c){g.fillStyle=c;g.fillRect(R(x),R(y),Math.max(1,R(w)),Math.max(1,R(h)));},
    ell(g,cx,cy,rx,ry,c){if(rx<.5||ry<.5)return;g.fillStyle=c;cx=R(cx);cy=R(cy);const q=(ry+.4)*(ry+.4),y1=Math.min(ry,228-cy);for(let y=Math.max(-Math.floor(ry),-12-cy);y<=y1;y++){const w=Math.floor(rx*Math.sqrt(Math.max(0,1-y*y/q))+.35);g.fillRect(cx-w,cy+y,w*2+1,1);}},
    disc(g,cx,cy,r,c){this.ell(g,cx,cy,r,r,c);},
    /** Ellipse outline, th pixels thick */
    ring(g,cx,cy,rx,ry,th,c){if(rx<1||ry<1)return;const ix=rx-th,iy=ry-th;if(ix<=0||iy<=0){this.ell(g,cx,cy,rx,ry,c);return;}g.fillStyle=c;cx=R(cx);cy=R(cy);const y1=Math.min(ry,228-cy);
      for(let y=Math.max(-Math.floor(ry),-12-cy);y<=y1;y++){const w=Math.floor(rx*Math.sqrt(Math.max(0,1-y*y/((ry+.4)*(ry+.4))))+.35);if(Math.abs(y)>iy){g.fillRect(cx-w,cy+y,w*2+1,1);continue;}
        const v=Math.floor(ix*Math.sqrt(Math.max(0,1-y*y/((iy+.4)*(iy+.4))))+.35),d=Math.max(1,w-v);g.fillRect(cx-w,cy+y,d,1);g.fillRect(cx+w-d+1,cy+y,d,1);}},
    /** Part of a circle's outline, from angle a0 to a1 */
    arc(g,cx,cy,r,a0,a1,th,c){if(r<1)return;g.fillStyle=c;const n=Math.max(2,Math.ceil(Math.abs(a1-a0)*r/Math.max(1,th*.6)));for(let i=0;i<=n;i++){const a=lerp(a0,a1,i/n),w=Math.max(1,R(th*Math.sin(Math.PI*clamp(i/n,.12,.88))));g.fillRect(R(cx+Math.cos(a)*r-w/2),R(cy+Math.sin(a)*r-w/2),w,w);}},
    /** Straight stroke of square pixels */
    line(g,x0,y0,x1,y1,w,c){g.fillStyle=c;w=Math.max(1,R(w));const n=Math.max(1,Math.ceil(Math.max(Math.abs(x1-x0),Math.abs(y1-y0))/Math.max(1,w*.6)));for(let i=0;i<=n;i++)g.fillRect(R(lerp(x0,x1,i/n)-w/2),R(lerp(y0,y1,i/n)-w/2),w,w);},
    path(g,pts,w,c){for(let i=1;i<pts.length;i++)this.line(g,pts[i-1][0],pts[i-1][1],pts[i][0],pts[i][1],w,c);},
    /** Filled polygon, scanline, no antialiasing. st = rows per step: 2 halves the cost of something huge */
    poly(g,pts,c,st=1){g.fillStyle=c;let a=1e9,b=-1e9;for(const p of pts){if(p[1]<a)a=p[1];if(p[1]>b)b=p[1];}const n=pts.length;a=Math.max(a,-12);b=Math.min(b,228);   // rows nobody can see cost just as much
      for(let y=Math.floor(a/st)*st;y<=Math.ceil(b);y+=st){const yy=y+st/2,xs=[];for(let i=0,j=n-1;i<n;j=i++){const p=pts[i],q=pts[j];if((p[1]>yy)!==(q[1]>yy))xs.push((q[0]-p[0])*(yy-p[1])/(q[1]-p[1])+p[0]);}
        if(xs.length>2)xs.sort((u,v)=>u-v);else if(xs.length===2&&xs[0]>xs[1])xs.reverse();for(let i=0;i+1<xs.length;i+=2){const l=R(xs[i]),r=R(xs[i+1]);if(r>l)g.fillRect(l,y,r-l,st);}}},
    /** Star polygon: n points, outer radius r, inner radius q */
    star(g,cx,cy,r,q,n,rot,c){const p=[];for(let i=0;i<n*2;i++){const a=rot+i*Math.PI/n,d=i&1?q:r;p.push([cx+Math.cos(a)*d,cy+Math.sin(a)*d]);}this.poly(g,p,c);},
    /** Crescent blade from A to B. bend bows it sideways, w is its thickest point, u0..u1 draws only part of it. */
    blade(g,x0,y0,x1,y1,bend,w,c,u0=0,u1=1){if(u1<=u0)return;const dx=x1-x0,dy=y1-y0,L=Math.hypot(dx,dy)||1,nx=-dy/L,ny=dx/L,a=[],b=[],N=10;for(let i=0;i<=N;i++){const u=lerp(u0,u1,i/N),s=Math.sin(Math.PI*u),px=x0+dx*u+nx*bend*s,py=y0+dy*u+ny*bend*s,h=w/2*Math.sin(Math.PI*i/N);a.push([px+nx*h,py+ny*h]);b.unshift([px-nx*h,py-ny*h]);}this.poly(g,a.concat(b),c);},
    /** Horizontal bands of colour with dithered seams, 240 wide. cols: [[y,colour],...] top to bottom, y1 = where the last one ends */
    bands(g,cols,y1=150){cols.forEach(([y,c],i)=>{const e=i+1<cols.length?cols[i+1][0]:y1,top=i?y:y-8;this.rect(g,-8,top,256,e-top,c);if(i){this.rect(g,-8,y-4,256,2,this.pat(c,4));this.rect(g,-8,y-2,256,1,this.pat(c,8));this.rect(g,-8,y-1,256,1,this.pat(c,12));}});},
    /** Soft light made of stepped dithered discs */
    glow(g,x,y,r,c,k=1){this.disc(g,x,y,r,this.pat(c,3*k));this.disc(g,x,y,r*.72,this.pat(c,5*k));this.disc(g,x,y,r*.45,this.pat(c,9*k));},
  };
  return Ras;
})();

/** Sprites for effects. All of them point RIGHT. FxSpr.draw(g,name,x,y,{a:angle,s:scale,flip}) is centred. */
const FxSpr=(()=>{
  const base={},cache=new Map(),STEP=Math.PI/16;
  const IVORY='#d8c8a0',D={
    jaw:[34,44,p=>{p.limb([[24,40],[9,31],[5,17],[14,6],[27,5]],6.5,1.6,'#a8642c');p.gpoly([[8,24],[19,22],[9,30]],ramp(IVORY));p.gpoly([[8,14],[18,15],[9,21]],ramp(IVORY));p.gpoly([[20,3],[32,8],[21,9]],ramp(IVORY));p.outline();}],
    horn:[58,38,p=>{p.limb([[12,29],[26,33],[38,31],[45,25]],4.5,1.3,'#3c2838');p.limb([[10,24],[28,23],[45,15],[55,3]],7,1.4,'#6c3828');p.clip();p.curve(8,19,28,18,52,6,'#f0a868',1.5);p.unclip();p.limb([[34,19],[38,27]],2,1,'#6c3828');p.ball(10,24,10,11,'#4c2c38',{dither:.4});p.ball(7,19,3.6,2.4,'#a87888');p.ell(17,28,1.6,1.8,'#f8d060');p.outline();}],
    bighorn:[150,120,p=>{p.limb([[0,112],[38,116],[72,106],[94,86]],13,2.5,'#4c2430');p.limb([[62,108],[70,92]],5,1.5,'#4c2430');p.limb([[0,86],[46,82],[94,58],[128,6]],21,2.5,'#8a3c28');p.limb([[70,72],[82,92]],6,1.5,'#8a3c28');p.limb([[100,46],[114,56]],5,1.2,'#8a3c28');p.clip();p.curve(0,72,60,72,122,10,'#f8a868',4);p.curve(4,70,56,69,112,20,'#ffe8c0',1.5);p.unclip();p.outline();}],
    shell:[72,52,p=>{p.ball(36,34,34,32,'#a8642c',{dither:.6});p.clip();p.rect(0,46,72,6,'#3a2010');p.line(36,2,36,52,'#4a2814',2);for(const[x,y,r]of[[20,20,6],[52,20,6],[14,38,5],[58,38,5],[27,36,4],[45,36,4]]){p.ell(x,y,r,r,'#5a3014');p.ell(x-1,y-1,r-2,r-2,'#6e3c1a');}p.curve(8,26,14,8,32,5,'#f8d8a0',2);p.unclip();p.outline();}],
    stinger:[34,13,p=>{p.limb([[8,6],[18,4],[32,6]],3.2,.4,'#f0a0a8');p.ball(7,6,6,4.6,'#a02448',{spec:true});p.line(11,3,12,9,'#58102c',1.5);p.line(3,3,4,9,'#6c1834');p.line(14,4,27,5,'#fff0e8');p.outline('#380818');}],
    feather:[22,11,p=>{p.gpoly([[1,5],[8,1],[18,2],[21,5],[17,8],[8,9]],ramp('#90b0f0'),{from:[0,1],to:[0,9]});p.line(0,5,20,5,'#fff');p.line(8,8,11,5,'#5070c0');p.line(13,8,16,5,'#5070c0');p.outline();}],
    leaf:[13,9,p=>{p.gpoly([[0,4],[4,1],[9,1],[12,4],[8,7],[4,7]],ramp('#6cc04c'),{from:[0,1],to:[0,7]});p.line(1,4,10,4,'#2c7030');p.outline();}],
    drop:[13,9,p=>{p.ball(8,4,4,3.4,'#38a8e8');p.poly([[0,4],[7,1],[7,7]],'#2888d0');p.set(9,3,'#fff');p.set(8,3,'#fff');p.outline();}],
    acid:[13,9,p=>{p.ball(8,4,4,3.4,'#a0d830');p.poly([[0,4],[7,1],[7,7]],'#78b820');p.set(9,3,'#fff');p.outline();}],
    note:[13,17,p=>{p.ell(4,13,3.2,2.4,'#fff');p.rect(7,2,1.4,11,'#fff');p.poly([[8,1],[12,5],[12,9],[8,5]],'#fff');p.outline('#3a2c68');}],
    note2:[18,17,p=>{p.ell(4,13,3,2.3,'#fff');p.ell(13,12,3,2.3,'#fff');p.rect(6,3,1.4,10,'#fff');p.rect(15,2,1.4,10,'#fff');p.poly([[6,3],[17,1],[17,5],[6,7]],'#fff');p.outline('#3a2c68');}],
    paper:[17,21,p=>{p.rect(2,2,13,17,'#f8f4e0');p.rect(11,2,4,4,'#c8c0a0');for(const y of[6,9,12])p.rect(4,y,y===12?6:9,1,'#8088a0');p.rect(9,14,5,3,'#d84838');p.outline('#3c3850');}],
    paper2:[17,12,p=>{p.poly([[1,4],[13,1],[16,7],[4,10]],'#e8e0c4');p.line(4,5,12,3,'#8088a0');p.line(5,7,13,5,'#8088a0');p.outline('#3c3850');}],
    rock:[18,16,p=>{p.gpoly([[3,3],[10,1],[16,5],[16,11],[10,15],[2,11]],ramp('#9a7a5c'),{dither:.4});p.line(6,4,9,3,'#e8d0a8');p.line(9,8,12,11,'#4c3424');p.outline();}],
    ice:[14,14,p=>{p.gpoly([[7,0],[13,6],[8,13],[1,8]],['#4890d0','#78c0f0','#b0e4fc','#e8fbff'],{});p.line(5,4,9,2,'#fff');p.line(7,1,7,12,'#a0d8f8');p.outline('#285890');}],
    planet:[20,20,p=>{p.ball(10,10,8,8,'#3aa894',{dither:.5});p.clip();p.curve(1,8,10,12,19,7,'#a0f0d8',2);p.unclip();p.outline();}],
    ringed:[30,20,p=>{p.ball(15,10,7,7,'#e8a850',{dither:.5});p.clip();p.rect(5,9,20,1,'#b06830');p.unclip();p.ring(15,11,13,3.5,'#f8e0a0',1);p.ball(15,8,7,5,'#e8a850',{dither:.5});p.outline();}],
    moonlet:[13,13,p=>{p.ball(6,6,5,5,'#a8acc8');p.ell(5,6,1.4,1.4,'#686c90');p.set(8,4,'#686c90');p.outline();}],
    fireball:[42,26,p=>{for(const[x0,y,r,c]of[[1,13,9,'#a82818'],[7,13,8,'#f06020'],[14,13,6.5,'#f8b030']])p.poly([[x0,y-1],[28,y-r],[36,y],[28,y+r],[x0,y+1]],c);p.ball(29,13,9,9,'#7c4a34',{dither:.4});p.clip();p.ring(29,13,9,9,'#ffd860',2);p.unclip();p.ell(27,11,2,1.6,'#3c2018');p.ell(32,15,1.6,1.4,'#3c2018');}],
    skull:[20,20,p=>{p.ell(10,8,8,7,'#f4ecff');p.rect(6,13,9,4,'#f4ecff');p.ell(7,9,2,2.4,'#4c1c60');p.ell(13,9,2,2.4,'#4c1c60');p.set(10,12,'#4c1c60');for(const x of[8,11])p.rect(x,14,1,3,'#4c1c60');p.outline('#4c1c60');}],
    zed:[13,13,p=>{p.rect(1,1,10,2.4,'#fff');p.rect(1,9,10,2.4,'#fff');p.line(9,2,2,9,'#fff',2);p.outline('#38408c');}],
    cross:[13,13,p=>{p.rect(4,0,4,12,'#50d870');p.rect(0,4,12,4,'#50d870');p.rect(5,1,1,10,'#c8ffc0');p.rect(1,5,10,1,'#c8ffc0');p.outline('#186038');}],
    hex:[28,26,p=>{const q=[[7,1],[20,1],[26,12],[20,24],[7,24],[1,12]];p.gpoly(q,ramp('#e8b048'),{dither:.3});p.path([...q,q[0]],'#fff0b8');p.path([[9,5],[18,5],[22,12]],'#fff8dc');p.outline('#5a3410');}],
    wing:[34,30,p=>{p.gpoly([[2,22],[8,6],[22,1],[32,5],[30,16],[18,24],[6,27]],ramp('#6f94e0'),{from:[28,2],to:[4,26],dither:.4});p.line(4,22,26,5,'#dce8ff');p.line(5,23,28,13,'#dce8ff');p.ell(24,9,3,3,'#f8d860');p.ell(24,9,1,1,'#7a3c18');p.outline();}],
    wing2:[34,30,p=>{p.gpoly([[2,22],[8,6],[22,1],[32,5],[30,16],[18,24],[6,27]],ramp('#f09038'),{from:[28,2],to:[4,26],dither:.4});p.path([[2,22],[26,4]],'#48201c',2);p.path([[3,23],[28,14]],'#48201c',2);p.clip();p.path([[8,5],[22,0],[33,5],[30,17]],'#48201c',4);for(const[x,y]of[[15,3],[24,3],[29,8],[28,14]])p.set(x,y,'#fff');p.unclip();p.outline();}],
    wing3:[34,30,p=>{p.gpoly([[2,22],[10,8],[24,2],[32,8],[26,16],[30,28],[18,24],[6,27]],ramp('#90e0a8'),{from:[28,2],to:[4,26],dither:.4});p.line(4,22,26,7,'#f8fff0');p.ell(22,10,2.6,2.6,'#f0a0c8');p.outline();}],
    crown:[40,28,p=>{p.gpoly([[2,26],[1,6],[10,15],[20,1],[30,15],[39,6],[38,26]],ramp('#f8c838'),{from:[0,2],to:[0,26]});p.rect(2,21,37,5,'#c87820');p.rect(2,21,37,1,'#fff0a0');for(const x of[8,20,32])p.ball(x,23,1.8,1.8,'#e84860');for(const[x,y]of[[1,5],[20,2],[39,5]])p.ball(x,y,2,2,'#fff4b0');p.outline('#6a3408');}],
    rubber:[44,56,p=>{p.ball(22,9,9,8,'#c84838',{spec:true});p.limb([[22,14],[22,34]],5,7,'#a83428');p.gpoly([[4,36],[40,36],[43,46],[1,46]],ramp('#8a5c38'),{from:[0,36],to:[0,46]});p.rect(2,47,41,6,'#38304c');p.rect(2,51,41,2,'#d83848');p.outline();}],
    kingball:[16,16,p=>{p.ball(8,8,7,7,'#7c8498',{dither:.4});p.clip();for(const y of[3,6,9,12])p.curve(1,y,8,y+3,15,y,'#3c4258');p.unclip();p.set(5,4,'#fff');p.set(6,4,'#fff');p.outline('#f8c838');}],
    inkVOID:[52,24,p=>ink(p,'VOID')],inkDENIED:[68,24,p=>ink(p,'DENIED')],inkRETURN:[68,24,p=>ink(p,'RETURN')],
    gnatA:[13,11,p=>{p.gpoly([[5,5],[2,0],[8,1],[8,5]],['#a8c8f0','#e0f4ff']);p.ball(6,7,4,2.4,'#4a4058');p.ell(10,7,1.6,1.6,'#c83848');p.outline('#181424');}],
    gnatB:[13,11,p=>{p.ball(6,5,4,2.4,'#4a4058');p.ell(10,5,1.6,1.6,'#c83848');p.gpoly([[5,6],[2,10],[8,9],[8,6]],['#88a8d8','#c8e0f8']);p.outline('#181424');}],
  };
  /** Rubber-stamp lettering: the word is rasterised once, then thresholded so it stays hard-edged when rotated */
  function ink(p,word){const q=makeCanvas(p.w,p.h),g=q.getContext('2d');T(word,p.w/2,16,8,'#000','center','head',g);const d=g.getImageData(0,0,p.w,p.h).data;for(let y=0;y<p.h;y++)for(let x=0;x<p.w;x++)if(d[(y*p.w+x)*4+3]>110)p.set(x,y,'#d82838');for(const[x,y,w,h]of[[3,2,p.w-6,2],[3,p.h-4,p.w-6,2],[3,2,2,p.h-4],[p.w-5,2,2,p.h-4]])p.rect(x,y,w,h,'#d82838');p.outline('#fff4e4');}
  // mushrooms in four colours: cap, spots, stalk
  [['shroom','#c03868'],['shroom2','#7c58c8'],['shroom3','#38a890'],['shroom4','#e08838']].forEach(([n,c])=>{D[n]=[44,48,p=>{p.limb([[22,22],[21,46]],5,7,'#ecdcc8');p.ball(22,16,20,14,c,{dither:.5});p.at(0,0);p.poly([[2,20],[42,20],[34,27],[10,27]],'#f0d8d0');for(let x=8;x<38;x+=4)p.line(x,21,14+(x-8)*.55,26,'#b88c98');p.ball(22,15,20,11,c,{dither:.5});for(const[x,y,r]of[[12,11,3],[24,7,3.4],[33,14,2.6],[20,16,2]])p.ell(x,y,r,r*.8,'#fff4e0');p.outline();}];});
  const BLANK=makeCanvas(1,1);
  const FxSpr={
    /** A Map while MoveFx.warm() rehearses: sprites are listed here instead of made. */
    todo:null,
    get(name){if(!base[name]){const[w,h,fn]=D[name],p=new Px(w,h);fn(p);base[name]=p.at(0,0).unclip();}return base[name];},
    /** Rotated/scaled copy, resampled nearest-neighbour so it keeps its pixels */
    img(name,a=0,s=1,flip=false,tint=''){const q=((Math.round(a/STEP)%32)+32)%32,z=Math.max(.25,Math.round(s*8)/8),k=name+q+'_'+z+(flip?'f':'')+tint;let c=cache.get(k);if(c)return c;if(this.todo){this.todo.set(k,[name,a,s,flip,tint]);return BLANK;}
      const p=this.get(name),cs=Math.cos(q*STEP),sn=Math.sin(q*STEP),N=Math.ceil(Math.hypot(p.w,p.h)*z)|1,o=new Px(N,N);
      for(let y=0;y<N;y++)for(let x=0;x<N;x++){const u=(x-N/2+.5)/z,v=(y-N/2+.5)/z;let sx=u*cs+v*sn+p.w/2,sy=-u*sn+v*cs;if(flip)sy=-sy;sy+=p.h/2;if(sx<0||sy<0||sx>=p.w||sy>=p.h)continue;const d=p.d[(sy|0)*p.w+(sx|0)];if(d>>>24)o.d[y*N+x]=tint?c32(tint):d;}
      c=o.canvas();cache.set(k,c);return c;},
    draw(g,name,x,y,o={}){if(o.s!==undefined&&o.s<.13)return;const c=this.img(name,o.a||0,o.s===undefined?1:o.s,o.flip,o.tint);g.drawImage(c,Math.round(x-c.width/2),Math.round(y-c.height/2));},
  };
  return FxSpr;
})();

const MoveFx=(()=>{
  const W=240,HT=150,TAU=Math.PI*2;
  /** dark → light, five steps per type */
  const PAL={
    BEETLE:['#4a2410','#9a5420','#e09030','#f8d070','#fff8d8'],FLYING:['#2c3c90','#4c78d8','#88b4f8','#d0e8ff','#ffffff'],AQUATIC:['#103c80','#2070c0','#38a8e8','#98e4f8','#ffffff'],
    MOLD:['#3c1c58','#7a3ca0','#c070d8','#e8b8f0','#fff4ff'],VENOM:['#500c30','#a81c50','#f04868','#f8a8b0','#fff0f0'],COSMIC:['#083840','#18806c','#38d0a8','#b0fce0','#ffffff'],
  };
  const FIRE=['#5c1410','#c83018','#f87820','#f8c838','#fff8d0'],GOLD=['#5a3008','#b87018','#f8b828','#ffe878','#fffce0'],ACID=['#28480c','#588c18','#a0d830','#d8f880','#fbffe0'];
  const DUST=['#e0c8a0','#c4a47c','#a08060','#785a44'],LEAFY=['#1c5030','#30884c','#60d070','#b8f8a0','#f8fff0'];
  /** 0..1 progress of t through [a,b] */
  const seg=(t,a,b)=>clamp((t-a)/(b-a),0,1);
  const bright=p=>[p[4],p[3],p[2],p[1]];
  const S=FxSpr;
  let rehearsing=false;
  const shake=(n,t)=>{if(!rehearsing)Fx.shake(n,t);};

  // ── one running effect ──
  class Run{
    constructor(def,o){
      this.def=def;this.hit=def.hit;this.len=def.len;this.t=0;this.done=false;this.parts=[];
      const a=o.from||{x:126,y:200},b=o.to||{x:352,y:112},dir=o.dir||(b.x>=a.x?1:-1);
      // self-effects live where the user stands
      const self=def.self,q=self?a:b;
      this.dir=dir;this.ax=a.x/2;this.ay=a.y/2;this.tx=q.x/2;this.ty=q.y/2;
      const near=x=>x<120;                                       // the near bug (yours) is drawn bigger and stands lower
      this.gy=near(this.tx)?144:88;this.agy=near(this.ax)?144:88;this.R=near(this.tx)?40:33;this.ar=near(this.ax)?40:33;
      this.ang=Math.atan2(this.ty-this.ay,(this.tx-this.ax)||dir);
      if(def.burst&&dir<0){this.ax=W-this.ax;this.tx=W-this.tx;this.ang=Math.PI-this.ang;}
      this.P=PAL[o.type]||PAL.BEETLE;this.crit=!!o.crit;this.big=clamp(.9+((o.power||60)-60)/220,.85,1.3);
      if(def.init)def.init(this);
    }
    emit(o){this.parts.push(Object.assign({x:this.tx,y:this.ty,vx:0,vy:0,g:0,drag:1,life:20,s:2,t:0,c:bright(this.P)},o));}
    /** n particles thrown outward from a point */
    spray(n,x,y,v,o={}){for(let i=0;i<n;i++){const a=o.a===undefined?rnd(TAU):o.a+rnd(-(o.sp||.6),o.sp||.6),k=v*rnd(.35,1);this.emit(Object.assign({x,y,vx:Math.cos(a)*k,vy:Math.sin(a)*k,life:rint(12,26),s:rint(1,3)},o,{a:o.rot?rnd(TAU):a,t:o.t||0}));}}
    update(){
      if(this.done)return;this.t++;if(!rehearsing)crowd(this.fx);
      if(this.def.step)this.def.step(this,this.t);
      for(const p of this.parts){if(++p.t<=0)continue;p.x+=p.vx;p.y+=p.vy;p.vx*=p.drag;p.vy=p.vy*p.drag+p.g;if(p.va)p.a=(p.a||0)+p.va;if(p.floor&&p.y>p.floor){p.y=p.floor;p.vy*=-.4;p.vx*=.6;}}
      this.parts=this.parts.filter(p=>p.t<p.life);
      if(this.t>=this.len)this.done=true;
    }
    drawParts(g,layer=0){for(const p of this.parts){if((p.layer||0)!==layer||p.t<=0)continue;const k=p.t/p.life,c=p.c[Math.min(p.c.length-1,k*p.c.length|0)];
      if(p.spr)S.draw(g,p.spr,p.x,p.y,{a:p.a||0,s:p.s*(p.shrink?1-k:1),flip:p.flip});
      else if(p.k==='streak')Ras.line(g,p.x,p.y,p.x-p.vx*(p.l||3)*(1-k),p.y-p.vy*(p.l||3)*(1-k),p.s,c);
      else if(p.k==='ring'){const r=lerp(p.r0||2,p.r1||20,ease.out(k));Ras.ring(g,p.x,p.y,r,r*(p.flat||1),Math.max(1,(p.s||3)*(1-k)),c);}
      else if(p.k==='puff'){const r=p.s*(k<.25?.6+k*1.6:1.1-(k-.25)*1.2);Ras.disc(g,p.x,p.y,r,c);if(r>3)Ras.disc(g,p.x-r*.25,p.y-r*.3,r*.5,p.c[0]);}
      else{const z=p.s*(1-k*.55);Ras.rect(g,p.x-z/2,p.y-z/2,z,z,c);}}}
    /** Bursts are staged left-to-right and mirrored for the other side */
    face(g){if(this.def.burst&&this.dir<0){g.translate(W,0);g.scale(-1,1);}}
    /** The stage behind the bugs. Bursts darken the world here. Optional: draw() does it if the battle didn't. */
    drawBack(X){this._backed=this.t;if(this.def.back||this.parts.some(p=>p.layer===-1))scene(X,g=>{this.face(g);if(this.def.back)this.def.back(g,this,this.t);this.drawParts(g,-1);});}
    draw(X){scene(X,g=>{this.face(g);if(this.def.back&&this._backed!==this.t){g.globalAlpha=.8;this.def.back(g,this,this.t);g.globalAlpha=1;}if(this._backed!==this.t)this.drawParts(g,-1);this.def.draw(g,this,this.t);this.drawParts(g,0);if(this.def.over)this.def.over(g,this,this.t);});}
  }
  /** Clip to the scene area and switch to fat pixels */
  function scene(X,fn){X.save();X.beginPath();X.rect(-16,-16,512,316);X.clip();X.scale(2,2);X.imageSmoothingEnabled=false;fn(X);X.restore();}
  /** Whole-scene flash, dimmed for players who turned flashes off */
  function whiteout(g,a,c='#fff'){if(a<=0)return;g.globalAlpha=clamp(a,0,1)*(Opts.flash?1:.3);g.fillStyle=c;g.fillRect(-8,-8,W+16,HT+8);g.globalAlpha=1;}
  function dim(g,a,c,h=HT){g.globalAlpha=a;g.fillStyle=c;g.fillRect(-8,-8,W+16,h+8);g.globalAlpha=1;}
  /** Drifting dithered cloud. The blobs share one dither grid, so overlaps never get darker. */
  function haze(g,x,y,rx,ry,c,lv,t){if(lv<=.4)return;const p=Ras.pat(c,lv);for(let i=0;i<7;i++){const a=i*2.4+t*.035*(i&1?1:-1),q=.25+.5*((i*37%10)/10);Ras.ell(g,x+Math.cos(a)*rx*q,y+Math.sin(a)*ry*q,rx*(.36+.05*(i%4)),ry*(.34+.05*(i%3)),p);}}
  /** Comic-book hit star */
  function pow(g,x,y,r,P,k,rot=0){if(k<=0||k>=1)return;const z=r*(k<.3?.5+k*1.7:1);const q=k<.55?.42:.42-(k-.55)*.7;Ras.star(g,x,y,z,z*q,8,rot,P[1]);Ras.star(g,x,y,z*.82,z*.8*q,8,rot,P[3]);if(k<.7)Ras.star(g,x,y,z*.55,z*.5*q+2,8,rot,P[4]);}
  /** GBA-style vanish: skip every other frame near the end */
  const blink=(t,a)=>t<a||t%4<2;

  // ── the effects ──
  // hit = frame the damage lands, len = total. draw(g,f,t) paints on top of both bugs.
  const FX={
    bite:{hit:14,len:34,
      step(f,t){if(t===14){f.spray(12,f.tx,f.ty,3,{k:'streak'});f.spray(8,f.tx,f.ty,2.2,{g:.18,c:['#fff8e0','#e0d0a8','#a89060']});}},
      draw(g,f,t){const s=f.R/24*f.big,open=f.R*.95+6,gap=t<9?lerp(open+16,open,ease.out(t/9)):t<12?open+(t&1?2:0):t<14?lerp(open,8,(t-11)/2):t<26?8+(t<20&&t&1?1:0):lerp(8,open,seg(t,26,34));
        if(blink(t,27)){S.draw(g,'jaw',f.tx-gap,f.ty,{s});const c=S.img('jaw',0,s);g.save();g.translate(Math.round(f.tx+gap),Math.round(f.ty));g.scale(-1,1);g.drawImage(c,-Math.round(c.width/2),-Math.round(c.height/2));g.restore();}
        pow(g,f.tx,f.ty,f.R*.9,f.P,seg(t,13,24),.2);}},
    slash:{hit:9,len:30,
      step(f,t){if(t===9||t===12)f.spray(8,f.tx,f.ty,3.4,{k:'streak',a:f.dir>0?2.3:.8,sp:.5});},
      draw(g,f,t){for(let i=0;i<3;i++){const s=2+i*3,u=seg(t,s,s+6),w=(1-seg(t,s+8,s+17))*11*f.big;if(u<=0||w<1)continue;const o=(i-1)*15,R=f.R*1.15,d=f.dir,x0=f.tx+d*R*.75+o,y0=f.ty-R,x1=f.tx-d*R*.75+o,y1=f.ty+R*.9;Ras.blade(g,x0,y0,x1,y1,d*9,w+5,f.P[1],0,u);Ras.blade(g,x0,y0,x1,y1,d*9,w+1,f.P[3],0,u);Ras.blade(g,x0,y0,x1,y1,d*9,w*.55,'#fff',0,u);}}},
    horn:{hit:18,len:42,
      step(f,t){if(t===18){shake(4,10);f.spray(16,f.tx,f.ty+8,4,{k:'streak',a:-1.57,sp:1});}if(t>8&&t<18)f.emit({x:lerp(f.ax,f.tx,seg(t,8,18))-f.dir*18,y:lerp(f.ay,f.ty,seg(t,8,18))+rnd(-12,12),vx:f.dir*1.5,vy:-.5,k:'streak',l:9,life:9,s:2});},
      draw(g,f,t){const u=t<8?-.12*ease.out(t/8):ease.in(seg(t,8,18)),v=ease.out(seg(t,18,25)),x=lerp(f.ax+f.dir*18,f.tx-f.dir*16,u),y=lerp(f.ay,f.ty+16,u)-v*20,a=f.dir>0?-.35-v*.8:Math.PI+.35+v*.8;
        if(v>0){const k=1-seg(t,24,36);Ras.arc(g,f.tx-f.dir*14,f.ty+4,f.R*1.15,f.dir>0?.7:Math.PI-.7,f.dir>0?.7-v*2.5:Math.PI-.7+v*2.5,9*k,f.P[2]);Ras.arc(g,f.tx-f.dir*14,f.ty+4,f.R*1.15,f.dir>0?.4:Math.PI-.4,f.dir>0?.7-v*2.4:Math.PI-.7+v*2.4,4*k,f.P[4]);}
        if(blink(t,32))S.draw(g,'horn',x,y,{a,s:1.25*f.big,flip:f.dir<0});pow(g,f.tx,f.ty+4,f.R,f.P,seg(t,17,28),t*.02);}},
    slam:{hit:20,len:46,
      step(f,t){if(t===20){shake(7,18);for(let i=0;i<18;i++){const d=i%2?1:-1;f.emit({x:f.tx+d*rnd(6,20),y:f.gy+rnd(-2,3),vx:d*rnd(1,3.4),vy:rnd(-1.4,0),drag:.9,k:'puff',s:rnd(4,8),life:rint(16,26),c:DUST});}f.spray(12,f.tx,f.gy-4,4,{spr:'rock',s:.5,a:-1.57,sp:1,g:.22,life:26,rot:1,va:.2});}},
      draw(g,f,t){const s=f.R/30*f.big,sh=seg(t,0,18),u=ease.in(seg(t,9,20)),y=lerp(-50,f.gy-26*s,u),hop=t>20?Math.sin(Math.PI*seg(t,20,27))*5:0;Ras.ell(g,f.tx,f.gy,34*s*sh,8*s*sh,Ras.pat('#20141c',t>40?6:11));
        if(t>20&&t<42){const k=seg(t,20,25);for(let i=0;i<7;i++){const a=Math.PI*(i+.5)/7,x1=f.tx+Math.cos(a)*(46*k+4),y1=f.gy+2+Math.sin(a)*8*k;Ras.path(g,[[f.tx+Math.cos(a)*22,f.gy],[(f.tx+x1)/2+Math.cos(a)*14,y1-3+i%3],[x1+Math.cos(a)*8,y1]],2,'#2c1810');}}
        if(blink(t,34)&&t>=9)S.draw(g,'shell',f.tx,y-hop,{s});if(t>9&&t<20)for(const d of[-1,0,1])Ras.line(g,f.tx+d*22*s,y-26*s-26,f.tx+d*22*s,y-26*s,2,f.P[3]);
        const k=seg(t,20,32);if(k>0&&k<1)Ras.ring(g,f.tx,f.gy,20+54*k,5+13*k,4*(1-k)+1,f.P[3]);}},
    sting:{hit:16,len:36,
      step(f,t){if(t===16){f.spray(12,f.tx,f.ty,3.4,{k:'streak'});f.spray(7,f.tx,f.ty,2,{g:.2,life:24,c:bright(ACID)});}if(t>9&&t<16)f.emit({x:lerp(f.ax,f.tx,ease.in(seg(t,8,16))),y:lerp(f.ay,f.ty,ease.in(seg(t,8,16))),life:9,s:4});},
      draw(g,f,t){const u=t<8?-.08*Math.sin(t/8*Math.PI):ease.in(seg(t,8,16)),q=f.dir*f.ar*.8,x=lerp(f.ax+q,f.tx-Math.cos(f.ang)*8,u),y=lerp(f.ay,f.ty-Math.sin(f.ang)*8,u);
        if(t>8&&t<17)Ras.line(g,lerp(f.ax+q,x,.45),lerp(f.ay,y,.45),x,y,3,f.P[3]);if(t<8){const k=ease.back(t/8);S.draw(g,'stinger',x,y,{a:f.ang,s:1.5*k*f.big,flip:f.dir<0});if(t>4)Ras.star(g,x+Math.cos(f.ang)*20,y+Math.sin(f.ang)*20,7,1.5,4,0,'#fff');}else if(blink(t,24)&&t<32)S.draw(g,'stinger',x+(t>16&&t<22&&t&1?1:0),y,{a:f.ang,s:1.5*f.big,flip:f.dir<0});
        const k=seg(t,15,26);if(k>0&&k<1){for(const d of[0,Math.PI/2]){const a=f.ang+Math.PI/4+d,L=f.R*(1+k*.5);Ras.blade(g,f.tx-Math.cos(a)*L,f.ty-Math.sin(a)*L,f.tx+Math.cos(a)*L,f.ty+Math.sin(a)*L,0,8*(1-k),f.P[2]);Ras.blade(g,f.tx-Math.cos(a)*L*.8,f.ty-Math.sin(a)*L*.8,f.tx+Math.cos(a)*L*.8,f.ty+Math.sin(a)*L*.8,0,4*(1-k)+1,'#fff');}}}},
    spray:{hit:20,len:48,
      init(f){const wet=f.P===PAL.AQUATIC;f.C=wet?f.P:ACID;f.drop=wet?'drop':'acid';f.mx=f.ax+f.dir*f.ar*.72;f.my=f.ay-6;f.lobes=Array.from({length:9},(_,i)=>({a:i/9*TAU+rnd(-.2,.2),r:rnd(.62,1.05),z:rnd(4,7.5)}));},
      step(f,t){if(t<7){const a=rnd(TAU),d=rnd(12,22);f.emit({x:f.mx+Math.cos(a)*d,y:f.my+Math.sin(a)*d,vx:-Math.cos(a)*d/8,vy:-Math.sin(a)*d/8,life:8,s:3,c:[f.C[2],f.C[3]]});}
        if(t>7&&t<31)for(let i=0;i<2;i++){const n=13,g=.13,x=f.tx+rnd(-.5,.5)*f.R,y=f.ty+rnd(-.5,.5)*f.R;f.emit({x:f.mx,y:f.my,vx:(x-f.mx)/n,vy:(y-f.my-g*n*n/2)/n,g,life:n+1,spr:f.drop,s:rnd(.7,1.3),a:f.ang+rnd(-.3,.3)});}
        if(t>=20&&t<34&&t%2)f.spray(3,f.tx+rnd(-16,16),f.ty+rnd(-12,12),2.6,{g:.2,s:3,c:bright(f.C)});if(t===20){shake(4,12);f.spray(14,f.tx,f.ty,4.4,{k:'streak',s:2,c:bright(f.C)});}},
      /** The jet's arc: q 0 = mouth, 1 = target */
      jet(f,q,t){return[lerp(f.mx,f.tx,q),lerp(f.my,f.ty,q)-Math.sin(q*Math.PI)*9+Math.sin(q*13-t*1.1)*1.6*q];},
      draw(g,f,t){const C=f.C,k=1-seg(t,40,48),hit=ease.back(seg(t,18,24))*k;
        // it lands: a splat with fat round fingers that slowly slides down
        if(t>18&&hit>0){const sag=seg(t,26,48)*5;for(const[o,c]of[[2.4,C[0]],[0,C[1]],[-1.6,C[2]]])for(const l of f.lobes){const r=f.R*.74*l.r*hit,x=f.tx+Math.cos(l.a)*r,y=f.ty+Math.sin(l.a)*r*.85+sag*l.r;Ras.disc(g,x,y,Math.max(1,(l.z+o)*hit),c);if(o>-1)Ras.line(g,f.tx,f.ty,x,y,l.z*hit+o*2,c);}Ras.disc(g,f.tx,f.ty+sag*.5,f.R*.42*hit,C[2]);for(const l of f.lobes)Ras.disc(g,f.tx+Math.cos(l.a)*f.R*.66*l.r*hit-1,f.ty+Math.sin(l.a)*f.R*.56*l.r*hit-2+sag*l.r,l.z*.4*hit,C[3]);Ras.disc(g,f.tx-4,f.ty-5+sag*.5,5*hit,C[4]);}
        const u=seg(t,8,18),v=ease.in(seg(t,27,36));if(u>v)for(const[w,c]of[[9,C[1]],[6,C[2]],[2.4,C[4]]]){const p=[];for(let i=0;i<=14;i++)p.push(this.jet(f,lerp(v,u,i/14),t));Ras.path(g,p,w*f.big*(1-v*.5),c);}
        const m=t<8?ease.out(t/8):1-seg(t,26,32);if(m>0){const r=(t<8?8:6)*m+Math.sin(t*1.3);Ras.disc(g,f.mx,f.my,r+2,C[1]);Ras.disc(g,f.mx,f.my,r,C[2]);Ras.disc(g,f.mx-1,f.my-1,r*.5,C[4]);}}},
    web:{hit:18,len:52,
      step(f,t){if(t===18){shake(3,8);f.spray(16,f.tx,f.ty,4,{k:'streak',s:2,c:['#fff','#e0e8ff','#a8b4d8']});f.emit({k:'ring',r0:f.R*.8,r1:f.R*1.6,s:4,life:12,c:['#fff','#c8d4f8']});}if(t>22&&t<42&&t%5===0)f.spray(2,f.tx+rnd(-20,20),f.ty+rnd(-16,16),1.4,{g:.12,life:18,c:['#fff','#c8d4f8']});},
      draw(g,f,t){const c='#ffffff',c2='#a8b4d8';for(let i=-1;i<2;i++){const u=ease.out(seg(t,1+i+1,12)),v=seg(t,14,22);if(v<1){const x0=f.ax+f.dir*f.ar*.7,y0=f.ay;Ras.path(g,[[lerp(x0,f.tx,v),lerp(y0,f.ty+i*16,v)],[lerp(x0,f.tx,(u+v)/2),lerp(y0,f.ty+i*16,(u+v)/2)+i*6],[lerp(x0,f.tx,u),lerp(y0,f.ty+i*16,u)]],2,c);}}
        const k=ease.back(seg(t,11,19));if(k<=0||!blink(t,42))return;const R=(f.R+12)*k*(1-.12*ease.out(seg(t,22,28))),n=9,tug=t>21&&t<44?Math.sin(t*1.15)*Math.sin(seg(t,21,44)*Math.PI):0,pt=(a,r)=>[f.tx+Math.cos(a)*r*(1+.06*Math.sin(a*3)+tug*.09*Math.cos(a*2)),f.ty+Math.sin(a)*r*(.92-tug*.08*Math.cos(a*2))];
        for(const[off,col,w]of[[1,c2,2],[0,c,1.4]]){for(let i=0;i<n;i++){const a=i/n*TAU+.2,p=pt(a,R);Ras.line(g,f.tx+off,f.ty+off,p[0]+off,p[1]+off,w,col);for(const q of[.32,.6,.88]){const b=(i+1)/n*TAU+.2,m=(a+b)/2,A=pt(a,R*q),B=pt(b,R*q),M=pt(m,R*q*.86);Ras.path(g,[[A[0]+off,A[1]+off],[M[0]+off,M[1]+off],[B[0]+off,B[1]+off]],w,col);}}}
        if(t>18&&t<40)for(let i=0;i<5;i++){const a=i*1.3+.4,p=pt(a,R*.6);Ras.rect(g,p[0],p[1],2,2,(t>>2)%5===i?'#fff':'#d0f0ff');}}},
    gust:{hit:18,len:46,
      init(f){f.w=[0,1,2,3,4,5].map(i=>({s:i*3,o:rnd(-22,22),b:rnd(12,20)}));},
      step(f,t){if(t<26&&t%2)f.emit({x:f.ax+f.dir*rnd(0,20),y:f.ay+rnd(-30,20),vx:Math.cos(f.ang)*rnd(5,8),vy:Math.sin(f.ang)*rnd(5,8)+rnd(-1,1),spr:t%4===1?'leaf':'feather',s:.9,va:.35,a:rnd(6),life:26});},
      draw(g,f,t){const px=-Math.sin(f.ang),py=Math.cos(f.ang);
        for(let j=0;j<5;j++){const y=(j-2)*15,u=seg(t,j*2,20+j*2),v=seg(t,14+j*2,38+j);if(u>v){const pts=[];for(let i=0;i<=12;i++){const q=lerp(v*1.3-.1,u*1.3-.1,i/12),w=Math.sin(q*9+j*2)*5;pts.push([lerp(f.ax,f.tx,q)+px*(y+w),lerp(f.ay,f.ty,q)+py*(y+w)]);}Ras.path(g,pts,2,j&1?f.P[3]:f.P[4]);}}
        for(const w of f.w){const u=seg(t,w.s,w.s+17);if(u<=0||u>=1)continue;const x=lerp(f.ax,f.tx+Math.cos(f.ang)*30,u)+px*w.o*(1-u),y=lerp(f.ay,f.ty+Math.sin(f.ang)*30,u)+py*w.o*(1-u),L=w.b+u*10;Ras.blade(g,x-px*L,y-py*L,x+px*L,y+py*L,-10,9,f.P[1]);Ras.blade(g,x-px*L,y-py*L,x+px*L,y+py*L,-10,6,f.P[3]);Ras.blade(g,x-px*L*.8,y-py*L*.8,x+px*L*.8,y+py*L*.8,-9,2.5,'#fff');}}},
    spores:{hit:24,len:56,
      init(f){f.m=[[-26,2,.62,'shroom2'],[24,4,.7,'shroom'],[-6,8,.85,'shroom4'],[34,-2,.45,'shroom3'],[-36,-3,.42,'shroom']];},
      step(f,t){f.m.forEach((m,i)=>{if(t===20+i*2)for(let j=0;j<9;j++)f.emit({x:f.tx+m[0]+rnd(-6,6),y:f.gy+m[1]-26*m[2],vx:rnd(-1.4,1.4)-m[0]*.03,vy:rnd(-2.6,-.8),drag:.93,g:-.01,life:rint(22,34),s:rint(2,4),c:[LEAFY[4],f.P[3],f.P[2],f.P[1]]});});},
      draw(g,f,t){if(t>20)haze(g,f.tx,f.ty,f.R*(.7+.7*seg(t,20,32)),f.R*(.6+.5*seg(t,20,32)),f.P[2],8*(1-seg(t,34,54)),t);
        f.m.forEach((m,i)=>{const k=ease.back(seg(t,i*2,10+i*2)),sq=t>=20+i*2&&t<25+i*2?.82:1;if(k>0&&blink(t,46))S.draw(g,m[3],f.tx+m[0],f.gy+m[1]-22*m[2]*k*sq,{s:m[2]*k*sq*f.big});});}},
    splash:{hit:14,len:44,
      step(f,t){if(t>=12&&t<26)for(let i=0;i<3;i++)f.emit({x:f.tx+rnd(-12,12),y:f.gy-rnd(30,60)*f.big,vx:rnd(-2.6,2.6),vy:rnd(-3,-.5),g:.24,life:26,spr:'drop',s:rnd(.6,1.1),a:1.57,floor:f.gy+4});},
      draw(g,f,t){const k=seg(t,0,11);if(k<1){Ras.ring(g,f.tx,f.gy,34*(1-k*.4),8*(1-k*.4),2,f.P[3]);Ras.ring(g,f.tx,f.gy,20*k+4,5*k+1,2,f.P[4]);}
        const u=ease.out(seg(t,10,17)),d=ease.in(seg(t,24,38));if(u<=0||d>=1)return;const h=f.R*2.5*f.big*u*(1-d),w=f.R*.62*(1+.25*d);
        const col=(wd,c,o)=>{const a=[],b=[];for(let i=0;i<=8;i++){const y=f.gy-h*i/8,q=wd*(1-.35*Math.sin(Math.PI*i/8)+(i/8)*.25)+Math.sin(i*1.7+t*.7+o)*2.5;a.push([f.tx-q,y]);b.unshift([f.tx+q,y]);}Ras.poly(g,a.concat(b),c);};
        col(w,f.P[1],0);col(w*.76,f.P[2],1);col(w*.38,f.P[3],2);for(let i=0;i<5;i++){const x=f.tx+(i-2)*w*.5,y=f.gy-h+Math.sin(i*2+t*.4)*3;Ras.disc(g,x,y,7-Math.abs(i-2),f.P[3]);Ras.disc(g,x-1,y-2,4,'#fff');}
        for(let i=0;i<6;i++){const a=i-2.5;Ras.disc(g,f.tx+a*w*.55,f.gy+2,6*(1-d*.5),i&1?f.P[3]:'#fff');}}},
    bubble:{self:true,hit:22,len:56,
      init(f){f.b=[];for(let i=0;i<16;i++){const a=i/16*TAU+rnd(-.2,.2);f.b.push({a,s:i*.55,d:rnd(1.25,1.7),r:rnd(2.5,6)});}},
      step(f,t){if(t===22){f.emit({k:'ring',r0:f.R*.9,r1:f.R*1.7,s:4,life:14,c:['#fff',f.P[3],f.P[2]]});f.spray(14,f.tx,f.ty,3.6,{c:['#fff',f.P[3],f.P[2]],life:18,s:3});}if(t>20&&t<48&&t%4===0)f.emit({x:f.tx+rnd(-f.R,f.R)*.9,y:f.gy-2,vy:rnd(-1.8,-1),k:'ring',r0:2,r1:4,s:1,life:24,c:['#fff',f.P[3]]});},
      draw(g,f,t){
        // little ones roll in from all sides and merge
        for(const b of f.b){const u=ease.in(seg(t,b.s,b.s+13));if(u<=0||u>=1)continue;const d=f.R*lerp(b.d,.35,u),x=f.tx+Math.cos(b.a+u)*d,y=f.ty+Math.sin(b.a+u)*d*.9;Ras.disc(g,x,y,b.r,Ras.pat(f.P[3],7));Ras.ring(g,x,y,b.r,b.r,1,'#fff');Ras.rect(g,x-b.r*.5,y-b.r*.5,2,2,'#fff');}
        const k=ease.back(seg(t,9,22));if(k<=0||!blink(t,48))return;const w=t<22?0:Math.sin((t-22)*.55)*4*(1-seg(t,22,44)),rx=(f.R+6)*k+w,ry=(f.R+3)*k-w,x=f.tx,y=f.ty-1;
        Ras.ell(g,x,y,rx,ry,Ras.pat(f.P[3],3));Ras.ring(g,x,y,rx,ry,3,f.P[2]);Ras.ring(g,x,y,rx-1,ry-1,1,'#fff');Ras.ring(g,x,y,rx-5,ry-5,1,Ras.pat(f.P[3],8));
        // the curved window every cartoon bubble has, and a rainbow on the far side
        Ras.arc(g,x,y,rx*.76,3.5,4.4,5,'#fff');Ras.arc(g,x,y,rx*.76,3.2,3.36,4,'#fff');for(const[i,c]of[[0,'#f8a8d8'],[1,'#fff0a0'],[2,'#a0f0c8']])Ras.arc(g,x,y,rx*.82-i*2.4,.35,1.25,2.4,c);
        const q=seg(t,22,34);if(q>0&&q<1){g.save();g.beginPath();g.rect(x-rx+4,y-ry+6,rx*2-8,ry*2-12);g.clip();const X0=x-rx*1.4+q*rx*2.8;Ras.poly(g,[[X0,y-ry],[X0+9,y-ry],[X0-11,y+ry],[X0-20,y+ry]],Ras.pat('#fff',10));g.restore();}}},
    beam:{hit:22,len:52,
      step(f,t){const mx=f.ax+f.dir*f.ar*.75,my=f.ay-8;if(t<16){const a=rnd(TAU),d=rnd(18,34);f.emit({x:mx+Math.cos(a)*d,y:my+Math.sin(a)*d,vx:-Math.cos(a)*d/11,vy:-Math.sin(a)*d/11,life:11,s:3,c:[f.P[2],f.P[3],f.P[4]]});}if(t===20)shake(4,20);if(t>=21&&t<42)f.spray(3,f.tx,f.ty,4,{k:'streak',life:12,a:f.ang+Math.PI,sp:1.5});},
      draw(g,f,t){const mx=f.ax+f.dir*f.ar*.75,my=f.ay-8,u=seg(t,18,21),k=(1-seg(t,40,49))*f.big;const c=Math.min(1,t/16);if(t<44){Ras.disc(g,mx,my,11*c+Math.sin(t*.9)*1.6,f.P[2]);Ras.disc(g,mx,my,7.5*c+Math.sin(t*.9)*1.2,f.P[3]);Ras.disc(g,mx,my,4.5*c,'#fff');}
        if(u<=0||k<=.02)return;const ex=lerp(mx,f.tx,u),ey=lerp(my,f.ty,u),nx=-Math.sin(f.ang),ny=Math.cos(f.ang);
        const strip=(w,c,wob)=>{const a=[],b=[];for(let i=0;i<=16;i++){const q=i/16,x=lerp(mx,ex,q),y=lerp(my,ey,q),h=(w+Math.sin(q*22-t*1.1)*wob)*k*(.55+.45*Math.min(1,q*4));a.push([x+nx*h,y+ny*h]);b.unshift([x-nx*h,y-ny*h]);}Ras.poly(g,a.concat(b),c);};
        strip(14,Ras.pat(f.P[2],8),2);strip(10.5,f.P[1],1.6);strip(8.5,f.P[2],1.6);strip(5.5,f.P[3],1);strip(3,'#fff',.6);
        for(let i=0;i<4;i++){const q=((t*.05+i/4)%1);const x=lerp(mx,ex,q),y=lerp(my,ey,q);Ras.line(g,x-nx*15*k,y-ny*15*k,x+nx*15*k,y+ny*15*k,2,f.P[3]);}
        if(u>=1){Ras.star(g,f.tx,f.ty,(f.R*.95+Math.sin(t*1.3)*4)*k,12*k,8,t*.12,f.P[2]);Ras.star(g,f.tx,f.ty,(f.R*.7+Math.sin(t*1.7)*3)*k,10*k,8,-t*.1,f.P[3]);Ras.disc(g,f.tx,f.ty,14*k,'#fff');}}},
    orbit:{hit:28,len:52,
      init(f){f.o=[['planet',0,1],['ringed',2.1,1],['moonlet',4.2,1.1],['moonlet',5.3,.8]];},
      step(f,t){if(t===28){f.spray(20,f.tx,f.ty,4,{k:'streak'});f.emit({k:'ring',r0:6,r1:f.R*1.8,s:5,life:18});}},
      draw(g,f,t){const k=t<20?ease.back(seg(t,0,12)):1-ease.in(seg(t,19,28)),R=(f.R+10)*k;if(t<28){for(const[r,w]of[[1,1],[.78,1]])Ras.ring(g,f.tx,f.ty,R*r,R*.38*r,w,Ras.pat(f.P[3],9));for(const o of f.o){const a=o[1]+t*(.13+.012*t*.5);const q=o[0]==='moonlet'?.78:1;for(let i=3;i>=0;i--){const b=a-i*.12,x=f.tx+Math.cos(b)*R*q,y=f.ty+Math.sin(b)*R*.38*q;if(i)Ras.rect(g,x-1,y-1,4-i,4-i,f.P[3]);else S.draw(g,o[0],x,y,{s:o[2]*(1+.25*Math.sin(a))*Math.max(.4,k)});}}}
        pow(g,f.tx,f.ty,f.R*1.15,f.P,seg(t,27,42),t*.03);}},
    quake:{hit:18,len:50,
      init(f){f.c=[];const n=12;for(let i=0;i<=n;i++)f.c.push([lerp(f.ax+f.dir*20,f.tx,i/n),lerp(f.agy-6,f.gy,i/n)+(i%2?4:-3)*(i&&i<n?1:0)]);f.sl=[-28,-14,2,16,29].map((x,i)=>({x,h:[20,32,40,30,18][i]*f.big,l:[-5,-3,0,4,6][i]}));},
      step(f,t){if(t===1)shake(3,16);if(t===18)shake(8,20);const i=Math.floor(t*.75);if(t<17&&f.c[i])f.spray(2,f.c[i][0],f.c[i][1],2.6,{spr:'rock',s:.45,a:-1.57,sp:.6,g:.25,life:18,rot:1,va:.2});if(t===18)for(let j=0;j<12;j++)f.emit({x:f.tx+rnd(-34,34),y:f.gy+rnd(-4,4),vy:rnd(-1.4,-.3),vx:rnd(-1,1),k:'puff',s:rnd(4,8),life:26,c:DUST});},
      draw(g,f,t){const n=Math.min(f.c.length,Math.ceil(t*.75)+1),p=f.c.slice(0,n);if(blink(t,40)){Ras.path(g,p.map(q=>[q[0],q[1]-2]),2,'#e8b878');Ras.path(g,p,5,'#241410');Ras.path(g,p.map(q=>[q[0],q[1]+1]),2,'#7c2c18');}
        const k=ease.back(seg(t,16,22))*(1-ease.in(seg(t,36,48)));if(k>0)for(const s of f.sl){const x=f.tx+s.x,h=s.h*k,b=f.gy+5;Ras.poly(g,[[x-8,b],[x-6+s.l,b-h*.8],[x+s.l*1.5,b-h],[x+7+s.l,b-h*.7],[x+9,b]],'#4a3020');Ras.poly(g,[[x-7,b],[x-5+s.l,b-h*.78],[x+s.l*1.5,b-h+2],[x+1,b]],'#c89860');Ras.poly(g,[[x+1,b],[x+s.l*1.5,b-h+2],[x+6+s.l,b-h*.68],[x+7,b]],'#8c6040');}}},
    roar:{hit:20,len:46,
      step(f,t){if(t===6)shake(3,28);if(t>6&&t<30&&t%2)f.emit({x:f.ax+f.dir*f.ar*.6,y:f.ay-8+rnd(-8,8),vx:Math.cos(f.ang)*8,vy:Math.sin(f.ang)*8+rnd(-2,2),k:'streak',l:4,s:2,life:16});},
      draw(g,f,t){const x=f.ax+f.dir*f.ar*.45,y=f.ay-8,D=Math.hypot(f.tx-x,f.ty-y);for(let i=0;i<5;i++){const u=seg(t,4+i*4,22+i*4);if(u<=0||u>=1)continue;const r=10+u*(D+20),w=.42+.16*u,j=t&1?1:-1;Ras.arc(g,x,y+j,r,f.ang-w,f.ang+w,13-u*4,f.P[1]);Ras.arc(g,x,y+j,r,f.ang-w*.95,f.ang+w*.95,9-u*3,i&1?f.P[3]:f.P[2]);Ras.arc(g,x,y+j,r+2,f.ang-w*.7,f.ang+w*.7,3,'#fff');}
        if(t<8)for(let i=0;i<8;i++){const a=i/8*TAU,d=22*(1-t/8)+6;Ras.line(g,x+Math.cos(a)*d,y+Math.sin(a)*d,x+Math.cos(a)*(d+6),y+Math.sin(a)*(d+6),2,f.P[3]);}}},
    buzz:{hit:18,len:46,
      step(f,t){if(t===18){shake(4,16);f.spray(12,f.tx,f.ty,4,{k:'streak'});}if(t>17&&t<36)for(let i=0;i<2;i++)f.emit({x:f.tx+rnd(-f.R,f.R),y:f.ty+rnd(-f.R,f.R)*.9,life:rint(3,6),s:rint(2,5),c:['#fff',f.P[3],f.P[2]]});},
      draw(g,f,t){const nx=-Math.sin(f.ang),ny=Math.cos(f.ang),cx=Math.cos(f.ang),cy=Math.sin(f.ang),x0=f.ax+f.dir*f.ar*.55,y0=f.ay-6;
        // the source shivers
        const m=1-seg(t,20,26);if(m>0)for(let i=0;i<2;i++){const r=6+i*5+(t&1)*2;Ras.ring(g,x0,y0,r*m,r*m,2,i?f.P[2]:'#fff');}
        // wave fronts, each one wider than the last, with teeth
        for(let j=0;j<6;j++){const u=seg(t,1+j*3,13+j*3);if(u<=0||u>=1)continue;const px=lerp(x0,f.tx,u),py=lerp(y0,f.ty,u),h=7+26*u,pts=[];for(let i=0;i<=12;i++){const q=i/6-1,z=(1-q*q)*(6+6*u)+((i+t)&1?2.4:-2.4);pts.push([px+cx*z+nx*q*h,py+cy*z+ny*q*h]);}Ras.path(g,pts,6,f.P[0]);Ras.path(g,pts,4,j&1?f.P[2]:f.P[1]);Ras.path(g,pts,1,j&1?'#fff':f.P[4]);}
        // and the target rattles in it
        const k=1-seg(t,34,46);if(t>=15&&k>0)for(let r=0;r<3;r++){const R=f.R*(.55+r*.28)+(t%6)*.8,pts=[];for(let i=0;i<=32;i++){const a=i/32*TAU,d=R+((i+(t>>1)+r)&1?4:-4)*k;pts.push([f.tx+Math.cos(a)*d,f.ty+Math.sin(a)*d*.9]);}if((t+r)%3<2){if(r<2)Ras.path(g,pts,r?4:3,f.P[1]);Ras.path(g,pts,r===1?2:1,[f.P[4],f.P[3],f.P[2]][r]);}}}},
    light:{hit:20,len:48,
      step(f,t){if(t<16)for(let i=0;i<2;i++){const a=rnd(TAU),d=rnd(30,52);f.emit({x:f.tx+Math.cos(a)*d,y:f.ty+Math.sin(a)*d,vx:-Math.cos(a)*d/14,vy:-Math.sin(a)*d/14,life:14,s:3,c:[GOLD[2],GOLD[3],GOLD[4]]});}if(t===20)f.spray(18,f.tx,f.ty,3,{c:bright(GOLD),life:26,drag:.95});},
      back(g,f,t){dim(g,.45*Math.min(seg(t,0,10),1-seg(t,34,48)),'#141030');},
      draw(g,f,t){const c=seg(t,0,18);if(t<20){Ras.glow(g,f.tx,f.ty,26*c+Math.sin(t*.8)*2,GOLD[3]);Ras.disc(g,f.tx,f.ty,8*c,GOLD[4]);return;}
        const k=seg(t,20,44),r=1-k,q=ease.out(seg(t,20,25));Ras.glow(g,f.tx,f.ty,(f.R*1.9)*q,GOLD[3],r);for(let i=0;i<8;i++){const a=i*TAU/8+.0,L=(i&1?f.R*1.2:f.R*2.1)*q;Ras.blade(g,f.tx-Math.cos(a)*4,f.ty-Math.sin(a)*4,f.tx+Math.cos(a)*L,f.ty+Math.sin(a)*L,0,(i&1?6:9)*r,GOLD[3]);Ras.blade(g,f.tx,f.ty,f.tx+Math.cos(a)*L*.8,f.ty+Math.sin(a)*L*.8,0,4*r,'#fff');}Ras.disc(g,f.tx,f.ty,16*r,'#fff');whiteout(g,.75*(1-seg(t,19,26))*(t>=19?1:0),GOLD[4]);}},
    heal:{self:true,hit:18,len:50,
      step(f,t){if(t<34&&t%3===0)f.emit({x:f.tx+rnd(-f.R,f.R)*.9,y:f.ty+f.R*.8,vy:rnd(-2.2,-1.2),life:rint(22,32),spr:'cross',s:rnd(.9,1.6),shrink:1});if(t<36)f.emit({x:f.tx+rnd(-f.R,f.R),y:f.gy-2,vy:rnd(-3,-1.5),life:24,s:2,c:bright(LEAFY)});},
      draw(g,f,t){const k=Math.min(seg(t,0,10),1-seg(t,36,50));Ras.ell(g,f.tx,f.gy-1,f.R*1.1*k,8*k,Ras.pat(LEAFY[3],9));for(let i=0;i<5;i++){const x=f.tx+(i-2)*f.R*.42;const h=f.R*2.1*k*(1-.12*Math.abs(i-2)),lit=(i+(t>>2))%2;Ras.rect(g,x-4,f.gy-h,8,h,Ras.pat(LEAFY[3],7+lit*3));if(lit)Ras.rect(g,x-1,f.gy-h*.9,2,h*.9,LEAFY[4]);}
        for(let i=0;i<2;i++){const a=t*.2+i*Math.PI;for(let j=0;j<9;j++){const b=a-j*.16,y=f.gy-(t*1.7-j*1.8)-4;if(y>f.gy-4||y<f.gy-f.R*2.2)continue;const s=4-j*.4;Ras.rect(g,f.tx+Math.cos(b)*f.R*.95,y+Math.sin(b)*5,s,s,j<3?'#fff':LEAFY[3]);}}}},
    shield:{self:true,hit:20,len:52,
      init(f){f.h=[];const s=26;for(const[q,r]of[[0,0],[1,0],[-1,0],[0,1],[0,-1],[1,-1],[-1,1]])f.h.push([q*19.5,(r+q/2)*24]);},
      draw(g,f,t){const cx=f.tx+f.dir*8,cy=f.ty;f.h.forEach((h,i)=>{const k=ease.back(seg(t,i*1.6,i*1.6+9)),o=ease.in(seg(t,40+i,50+i));if(k<=0||o>=1)return;const d=1+(1-k)*2.4;S.draw(g,'hex',cx+h[0]*d,cy+h[1]*d-o*4,{s:clamp(k,0,1.1)*(1-o)});});
        const u=seg(t,20,30);if(u>0&&u<1){g.save();g.beginPath();g.rect(cx-34,cy-38,68,76);g.clip();const x=cx-60+u*120;Ras.poly(g,[[x,cy-40],[x+12,cy-40],[x-14,cy+40],[x-26,cy+40]],Ras.pat('#fff',11));Ras.poly(g,[[x+16,cy-40],[x+20,cy-40],[x-6,cy+40],[x-10,cy+40]],'#fff');g.restore();}
        const r=seg(t,18,32);if(r>0&&r<1)Ras.ring(g,cx,cy,30+r*26,32+r*26,4*(1-r),GOLD[3]);}},
    poison:{hit:16,len:46,
      step(f,t){if(t<34&&t%2)f.emit({x:f.tx+rnd(-f.R,f.R)*.75,y:f.ty+rnd(-4,f.R*.7),vy:rnd(-1.6,-.6),life:rint(14,24),k:'puff',s:rnd(3,6),c:['#f0b8ff','#b048c8','#7c2c98','#4c1868']});},
      draw(g,f,t){const k=Math.min(seg(t,0,12),1-seg(t,32,46));haze(g,f.tx,f.ty,f.R*1.15,f.R*1.05,'#8830a8',8*k,t);const s=ease.back(seg(t,8,16));if(s>0&&blink(t,36))S.draw(g,'skull',f.tx,f.ty-f.R*.35-t*.35,{s:1.5*s});}},
    sleep:{hit:20,len:58,
      init(f){f.z=[0,1,2,3,4].map(i=>({s:i*5,o:rnd(-10,10)}));},
      back(g,f,t){dim(g,.35*Math.min(seg(t,0,14),1-seg(t,44,58)),'#101848');},
      draw(g,f,t){const k=Math.min(seg(t,4,18),1-seg(t,42,58));haze(g,f.tx,f.ty,f.R*1.4,f.R*.9,'#b0b0ff',8*k,t);
        f.z.forEach((z,i)=>{const u=seg(t,z.s,z.s+26);if(u<=0||u>=1&&t>52)return;const x=lerp(f.ax+f.dir*f.ar*.5,f.tx+(i-2)*13,smooth(u)),y=lerp(f.ay-14,f.ty-f.R*.5-(i%2)*8,smooth(u))-Math.sin(u*Math.PI)*22+Math.sin(t*.14+i)*3;if(blink(t,48))S.draw(g,'zed',x,y,{s:(.7+i*.16)*Math.min(1,u*4),a:Math.sin(t*.1+i)*.3});});}},
    drain:{hit:10,len:58,
      init(f){f.sx=f.ax+f.dir*f.ar*.6;f.sy=f.ay-4;f.seed=rnd(6);},
      /** The straw: q 0 = drinker, 1 = the one being sipped */
      tube(f,q,t){const s=Math.sin(q*Math.PI),nx=-Math.sin(f.ang)*f.dir,ny=Math.cos(f.ang)*f.dir,b=-s*13+Math.sin(q*7-t*.35)*2.6*s;return[lerp(f.sx,f.tx,q)+nx*b,lerp(f.sy,f.ty,q)+ny*b];},
      step(f,t){if(t===10){shake(3,8);f.spray(14,f.tx,f.ty,3.4,{k:'streak'});f.spray(8,f.tx,f.ty,2,{g:.16,s:3,life:22,c:bright(LEAFY)});}if(t>11&&t<44&&t%3===0){const a=rnd(TAU),d=f.R*rnd(.7,1.1);f.emit({x:f.tx+Math.cos(a)*d,y:f.ty+Math.sin(a)*d,vx:-Math.cos(a)*d/11,vy:-Math.sin(a)*d/11,life:11,s:3,c:[f.P[3],LEAFY[3],LEAFY[4]]});}
        if(t>22&&t<52&&t%4===0)f.emit({x:f.ax+rnd(-f.ar,f.ar)*.8,y:f.ay+rnd(0,f.ar)*.8,vy:rnd(-1.8,-1),life:22,spr:'cross',s:rnd(.8,1.3),shrink:1});if(t>=22&&t<=46&&t%8===6)f.emit({x:f.ax,y:f.ay,k:'ring',r0:6,r1:f.ar*1.1,s:3,life:12,c:[LEAFY[4],LEAFY[3],LEAFY[2]]});},
      draw(g,f,t){const gl=Math.min(seg(t,22,32),1-seg(t,48,58));if(gl>0)Ras.glow(g,f.ax,f.ay,f.ar*1.05*gl,LEAFY[3]);
        const u=ease.out(seg(t,1,10))*(1-ease.in(seg(t,46,54)));if(u<=0)return;const N=24,P=[];for(let i=0;i<=N;i++)P.push(this.tube(f,u*i/N,t));
        // gulps travel up the straw as bulges
        const fat=i=>{let w=0;if(t>12)for(let j=0;j<4;j++){const c=1-(((t-12)*.034+j/4)%1),d=(u*i/N-c)*11;if(Math.abs(d)<1&&t<50)w=Math.max(w,1-d*d);}return w;};
        for(const[o,a,b]of[[5,f.P[0],f.P[0]],[2.6,f.P[2],LEAFY[2]],[.8,f.P[3],LEAFY[4]]])for(let i=0;i<=N;i++){const w=fat(i),r=(o+w*(o>1?4.4:2.6))/2+(o>1?.6:0);if(i)Ras.line(g,P[i-1][0],P[i-1][1]-(o<1?1:0),P[i][0],P[i][1]-(o<1?1:0),Math.max(1,o),a);if(w>.15)Ras.disc(g,P[i][0],P[i][1]-(o<1?1:0),r,b);}
        if(t>=9&&t<47){const q=P[N],r=5+Math.sin(t*.8)*1.4;Ras.ring(g,q[0],q[1],r+3,r+2,2,f.P[1]);Ras.ring(g,q[0],q[1],r,r-1,2,'#fff');}pow(g,f.tx,f.ty,f.R*.75,f.P,seg(t,9,20),.3);}},
    swarm:{hit:22,len:60,
      init(f){f.b=[];for(let i=0;i<34;i++)f.b.push({s:rnd(0,9),r:rnd(.3,1.15),a:rnd(TAU),v:rnd(.14,.26)*(i&1?1:-1),o:rnd(-24,24),e:rnd(TAU)});},
      step(f,t){if(t>=20&&t<44&&t%3===0){const x=f.tx+rnd(-.6,.6)*f.R,y=f.ty+rnd(-.6,.6)*f.R;f.emit({x,y,k:'ring',r0:1,r1:8,s:3,life:7,c:['#fff',f.P[3]]});f.spray(3,x,y,2.4,{k:'streak',life:9});}},
      draw(g,f,t){for(const b of f.b){const u=ease.inOut(seg(t,b.s,b.s+14)),e=ease.in(seg(t,44,60)),a=b.a+t*b.v,ox=Math.cos(a)*f.R*b.r+Math.cos(b.e)*e*170,oy=Math.sin(a*1.3)*f.R*.8*b.r+Math.sin(b.e)*e*120,x=lerp(f.ax+b.o,f.tx+ox,u)+rnd(-1,1),y=lerp(f.ay+b.o*.8,f.ty+oy,u)-Math.sin(u*Math.PI)*12+rnd(-1,1);S.draw(g,(t+b.a*9|0)&2?'gnatA':'gnatB',x,y,{s:b.r>.9?1.25:1,flip:false});}}},
    dash:{hit:11,len:30,
      step(f,t){if(t===11){shake(4,9);f.spray(16,f.tx,f.ty,4.6,{k:'streak',a:f.ang,sp:1.1});}},
      draw(g,f,t){const u=ease.in(seg(t,3,11)),v=ease.out(seg(t,9,20));if(t<14)for(let i=0;i<14;i++){const y=(i*37+11)%HT,x=((i*71+t*26*(f.dir>0?-1:1))%300+300)%300-30;Ras.rect(g,x,y,30+i%3*14,1+(i&1),i%3?'#ffffff':f.P[3]);}
        if(u>v){const x0=lerp(f.ax,f.tx,v),y0=lerp(f.ay,f.ty,v),x1=lerp(f.ax,f.tx,u),y1=lerp(f.ay,f.ty,u);Ras.blade(g,x0,y0,x1+Math.cos(f.ang)*20,y1+Math.sin(f.ang)*20,0,30*f.big,f.P[1]);Ras.blade(g,x0,y0,x1+Math.cos(f.ang)*17,y1+Math.sin(f.ang)*17,0,20*f.big,f.P[3]);Ras.blade(g,x0,y0,x1+Math.cos(f.ang)*13,y1+Math.sin(f.ang)*13,0,9*f.big,'#fff');}
        pow(g,f.tx,f.ty,f.R*1.1,f.P,seg(t,10,22),f.ang);}},
    dig:{hit:30,len:56,
      step(f,t){const u=ease.inOut(seg(t,6,26)),x=lerp(f.ax+f.dir*10,f.tx,u),y=lerp(f.agy-2,f.gy,u);if(t<8)f.spray(4,f.ax,f.agy-2,3,{a:-1.57,sp:.8,g:.25,spr:'rock',s:.4,life:18,rot:1});if(t>=6&&t<27)f.spray(2,x,y-4,2.4,{a:-1.57-f.dir*.6,sp:.5,g:.22,s:3,c:DUST});if(t===26)shake(3,5);if(t===30){shake(7,14);f.spray(26,f.tx,f.gy-4,6,{a:-1.57,sp:.55,g:.26,spr:'rock',s:.65,life:32,rot:1,va:.2});for(let i=0;i<10;i++)f.emit({x:f.tx+rnd(-26,26),y:f.gy,vy:rnd(-1.8,-.4),vx:rnd(-1.4,1.4),k:'puff',s:rnd(5,9),life:24,c:DUST});}},
      draw(g,f,t){const u=ease.inOut(seg(t,6,26)),m=(q,s)=>{const x=lerp(f.ax+f.dir*10,f.tx,q),y=lerp(f.agy-2,f.gy,q);Ras.ell(g,x,y,13*s,6*s,'#5c3c28');Ras.ell(g,x-1,y-1.5,10.5*s,4.4*s,'#a47448');Ras.ell(g,x-3,y-3,5*s,1.8*s,'#d8a870');};if(blink(t,46))for(let i=0;i<=9;i++){const q=i/9;if(q<=u&&t>5)m(q,.62);}if(t>5&&t<30)m(u,1.15+Math.sin(t*1.2)*.1);
        const k=ease.out(seg(t,29,35))*(1-ease.in(seg(t,38,50)));if(k>0){const h=f.R*2.2*k*f.big;const spike=(x,w,q)=>{Ras.poly(g,[[x-w,f.gy+4],[x-w*.5,f.gy-h*q*.55],[x+w*.1,f.gy-h*q],[x+w*.55,f.gy-h*q*.45],[x+w,f.gy+4]],'#5c3c28');Ras.poly(g,[[x-w*.75,f.gy+4],[x-w*.3,f.gy-h*q*.55],[x+w*.06,f.gy-h*q*.9],[x+w*.15,f.gy+4]],'#c09060');};spike(f.tx-22,13,.55);spike(f.tx+20,14,.7);spike(f.tx,17,1.05);}}},
    meteor:{hit:30,len:60,
      init(f){f.m=[[4,-30,8,.7],[10,26,-4,.75],[18,-12,14,.85],[21,0,0,1.55]].map(a=>({s:a[0],x:f.tx+a[1],y:(a[3]>1?f.ty+6:f.gy)+a[2]*.4,k:a[3]}));},
      step(f,t){for(const m of f.m)if(t===m.s+9){const b=m.k>1;shake(b?9:4,b?22:8);f.spray(b?26:9,m.x,m.y,b?5:3,{c:bright(FIRE),k:'streak',s:b?3:2});for(let i=0;i<(b?12:4);i++)f.emit({x:m.x+rnd(-12,12)*m.k,y:m.y+rnd(-8,8)*m.k,vy:rnd(-1.4,-.2),k:'puff',s:rnd(5,10)*m.k,life:rint(16,30),c:[FIRE[4],FIRE[3],FIRE[2],FIRE[1],'#483038']});f.emit({x:m.x,y:m.y,k:'ring',r0:5,r1:44*m.k,s:5,flat:.6,life:16,c:bright(FIRE)});}},
      back(g,f,t){dim(g,.4*Math.min(seg(t,0,12),1-seg(t,44,60)),'#381018');},
      draw(g,f,t){for(const m of f.m){const u=seg(t,m.s,m.s+9);if(u<=0||u>=1)continue;const d=f.dir,x=m.x-d*(1-u)*130,y=m.y-(1-u)*130;S.draw(g,'fireball',x,y,{a:d>0?Math.PI/4:Math.PI*.75,s:m.k,flip:d<0});for(let i=8;i>0;i--){const q=i*5.5*m.k;Ras.disc(g,x-d*q-d*8,y-q-8,(9-i)*.9*m.k,FIRE[i<3?3:i<6?2:1]);}}whiteout(g,.8*(1-seg(t,30,38))*(t>=30?1:0),FIRE[4]);}},
    blackhole:{hit:36,len:62,
      step(f,t){if(t<34)for(let i=0;i<3;i++){const a=rnd(TAU),d=rnd(40,100);f.emit({x:f.tx+Math.cos(a)*d,y:f.ty+Math.sin(a)*d*.7,vx:(-Math.cos(a)*d-Math.sin(a)*d*.8)/20,vy:(-Math.sin(a)*d*.7+Math.cos(a)*d*.5)/20,life:15,s:3,c:[f.P[2],f.P[3],'#fff']});}if(t===8)shake(3,26);if(t===36){shake(8,16);f.spray(26,f.tx,f.ty,6,{k:'streak'});f.emit({k:'ring',r0:4,r1:80,s:6,life:18,c:['#fff',f.P[3],f.P[2]]});}},
      back(g,f,t){dim(g,.55*Math.min(seg(t,0,14),1-seg(t,42,62)),'#080414');},
      draw(g,f,t){const k=ease.out(seg(t,2,18))*(1-ease.in(seg(t,30,36)));if(k>0){const r=f.R*.62*k,tilt=.34;const disc=(a0,a1)=>{for(let j=0;j<4;j++){const q=r*(1.35+j*.24),n=26;for(let i=0;i<n;i++){const a=lerp(a0,a1,i/n);if(((i*3+j*5+t*(4-j)*1)%9|0)<(j===3?4:7))Ras.rect(g,f.tx+Math.cos(a)*q-1,f.ty+Math.sin(a)*q*tilt-1,3,2,[ '#fff',f.P[3],f.P[2],f.P[1]][j]);}}};disc(Math.PI,TAU);Ras.disc(g,f.tx,f.ty,r+2,f.P[3]);Ras.disc(g,f.tx,f.ty,r,'#05030c');disc(0,Math.PI);Ras.arc(g,f.tx,f.ty,r+4,t*.3,t*.3+1.4,2,'#fff');}
        whiteout(g,.8*(1-seg(t,36,44))*(t>=36?1:0));}},
    stamp:{hit:20,len:54,
      init(f){f.w=pick(['VOID','DENIED','RETURN']);},
      step(f,t){if(t===20){shake(8,14);for(let i=0;i<14;i++){const d=i&1?1:-1;f.emit({x:f.tx+d*rnd(14,28),y:f.ty+rnd(-14,18),vx:d*rnd(1,3),vy:rnd(-.6,.6),drag:.88,k:'puff',s:rnd(3,6),life:18,c:DUST});}}},
      draw(g,f,t){const u=ease.in(seg(t,8,20)),up=ease.inOut(seg(t,26,38)),y=t<8?-20+t:lerp(-14,f.ty-20,u)-up*110,s=1.5*f.big;if(t<20)Ras.ell(g,f.tx,f.ty+14,30*seg(t,0,18),10*seg(t,0,18),Ras.pat('#201828',9));
        if(t>=20&&blink(t,46))S.draw(g,'ink'+f.w,f.tx,f.ty+3,{a:-.2,s:f.big});
        if(up<1)S.draw(g,'rubber',f.tx,y,{s});if(t>=20&&t<30){const k=seg(t,20,30);for(let i=0;i<10;i++){const a=i/10*TAU;Ras.line(g,f.tx+Math.cos(a)*(34+k*14),f.ty+Math.sin(a)*(26+k*12),f.tx+Math.cos(a)*(42+k*22),f.ty+Math.sin(a)*(32+k*18),2,'#fff');}}}},
    paper:{hit:18,len:50,
      init(f){f.s=[];for(let i=0;i<18;i++)f.s.push({s:i*1.1,o:rnd(-26,26),e:rnd(-22,22),v:rnd(.25,.5),p:rnd(6)});},
      step(f,t){if(t>=17&&t<34&&t%4===1)f.spray(4,f.tx+rnd(-12,12),f.ty+rnd(-12,12),3,{k:'streak',c:['#fff','#f8f4e0','#c8c0a0']});},
      draw(g,f,t){const nx=-Math.sin(f.ang),ny=Math.cos(f.ang);for(const s of f.s){const u=(t-s.s)/18;if(u<=0||u>1.9)continue;const o=lerp(s.o,s.e,u)+Math.sin(t*.2+s.p)*5,x=lerp(f.ax,f.tx,u)+nx*o,y=lerp(f.ay,f.ty,u)+ny*o;S.draw(g,(t*s.v+s.p|0)&1?'paper':'paper2',x,y,{a:t*s.v*.5+s.p});}
        for(let i=0;i<4;i++){const u=seg(t,17+i*4,25+i*4);if(u<=0||u>=1)continue;const a=f.ang+(i&1?.5:-.6)+i*.1,L=f.R*1.1;Ras.blade(g,f.tx-Math.cos(a)*L,f.ty-Math.sin(a)*L+(i-1.5)*9,f.tx+Math.cos(a)*L,f.ty+Math.sin(a)*L+(i-1.5)*9,3,5*(1-u)+1,'#fff',0,Math.min(1,u*3));}}},
    song:{hit:24,len:58,
      init(f){f.n=[];for(let i=0;i<9;i++)f.n.push({s:i*3,l:i%5,k:i%3?'note':'note2'});},
      step(f,t){for(const n of f.n)if(t===n.s+24)f.spray(4,f.tx+rnd(-14,14),f.ty+(n.l-2)*9,2,{c:['#fff',f.P[3],f.P[2]]});},
      draw(g,f,t){const cols=['#f86888','#f8b040','#f8f060','#60e090','#70b0f8'],nx=-Math.sin(f.ang),ny=Math.cos(f.ang),wave=(q,l)=>{const w=Math.sin(q*6.5-t*.16)*8*Math.sin(Math.min(1,q)*Math.PI*.8+.3)+(l-2)*6;return[lerp(f.ax+f.dir*20,f.tx,q)+nx*w,lerp(f.ay-6,f.ty,q)+ny*w];},u=ease.out(seg(t,0,16))*1.12,v=seg(t,38,56)*1.12;
        if(u>v)for(let l=0;l<5;l++){const p=[];for(let i=0;i<=22;i++)p.push(wave(lerp(v,u,i/22),l));Ras.path(g,p,2,cols[l]);}
        for(const n of f.n){const q=seg(t,n.s,n.s+24);if(q<=0||q>=1)continue;const p=wave(q,n.l);S.draw(g,n.k,p[0],p[1]-4+Math.sin(t*.4+n.s)*2,{s:1.1});}
        const k=seg(t,23,50);if(k>0&&k<1)for(let i=0;i<3;i++){const r=f.R*(.4+((k*2+i/3)%1)*1);Ras.ring(g,f.tx,f.ty,r,r*.9,2,cols[(i+(t>>3))%5]);}}},
    hail:{hit:26,len:68,
      init(f){f.h=[];for(let i=0;i<34;i++)f.h.push({s:8+i*1.15,x:f.tx+rnd(-f.R,f.R)*1.35,y:f.ty+rnd(-.3,1)*f.R,k:i%9===4?1.9:rnd(.6,1.25)});f.r=Array.from({length:34},()=>[rnd(300),rnd(HT),rnd(.7,1.3)]);},
      step(f,t){if(t===8)shake(2,48);for(const h of f.h)if(Math.floor(h.s+10)===t){f.spray(h.k>1.5?9:4,h.x,h.y,h.k>1.5?4:2.6,{g:.2,a:-1.57,sp:1.2,c:['#fff','#c8f0ff','#78b8e8']});if(h.k>1.5){shake(6,9);f.emit({x:h.x,y:h.y,k:'ring',r0:4,r1:26,flat:.6,s:4,life:12,c:['#fff','#a8e0ff']});}}
        if(t===26){shake(8,22);for(let i=0;i<20;i++)f.emit({x:f.tx+rnd(-40,40),y:f.gy+rnd(-3,3),vx:rnd(-2.6,2.6),vy:rnd(-4.4,-1.6),g:.22,life:28,spr:'drop',a:1.57,s:rnd(.7,1.2)});}},
      back(g,f,t){const k=Math.min(seg(t,0,12),1-seg(t,54,68));dim(g,.62*k,'#0c1838');if(k>.5)for(const[x,y,v]of f.r){const Y=(y+t*9*v)%(HT+30)-20,X=(x-f.dir*Y*.35+300)%300-30;Ras.line(g,X,Y,X-f.dir*3.5,Y+11,1,v>1?'#6c94d0':'#40609c');}},
      draw(g,f,t){const c=Math.min(ease.out(seg(t,0,12)),1-ease.in(seg(t,52,66)));
        // the whole sky turns up
        if(c>.05){const row=(n,y,r,col,o)=>{for(let i=0;i<n;i++)Ras.disc(g,(i+.5)*W/n+Math.sin(t*.05+i*2+o)*4,y-(1-c)*42+(i*7%5),r+(i*5%4),col);};row(11,3,19,'#2c3658',0);row(10,1,17,'#4a5a84',1);row(9,-3,15,'#7486b4',2);}
        if((t>=12&&t<15)||(t>=17&&t<19)){let x=f.tx-f.dir*34,y=14;const p=[[x,y]];for(let i=0;i<6;i++){x+=f.dir*[12,-7,11,-4,9,3][i];y+=(f.gy-18)/6;p.push([x,y]);}Ras.path(g,p,5,'#7ca8f8');Ras.path(g,p,2,'#fff');}
        for(const h of f.h){const u=seg(t,h.s,h.s+10);if(u<=0||u>=1)continue;const x=h.x-f.dir*(1-u)*34,y=lerp(10,h.y,u*u*.5+u*.5);Ras.line(g,x-f.dir*7,y-20*h.k,x,y,h.k>1.5?3:1,'#d8f4ff');S.draw(g,'ice',x,y,{s:h.k,a:f.dir*.3+(h.k>1.5?t*.2:0)});}
        const r=seg(t,26,44);if(r>0&&r<1){Ras.ring(g,f.tx,f.gy,16+54*r,4+13*r,5*(1-r)+1,'#a8e0ff');Ras.ring(g,f.tx,f.gy,8+34*r,2+8*r,3*(1-r)+1,'#fff');}
        whiteout(g,.55*(t>=12&&t<14?1:t>=26?1-seg(t,26,33):0),'#e0f0ff');}},
    boost:{self:true,hit:16,len:44,
      step(f,t){if(t<30)f.emit({x:f.tx+rnd(-f.R,f.R),y:f.gy-rnd(0,8),vy:rnd(-4,-2),k:'streak',l:4,life:16,s:2,c:[GOLD[4],GOLD[3],GOLD[2]]});},
      draw(g,f,t){chevrons(g,f,t,-1,[GOLD[4],GOLD[2],GOLD[0]]);const k=seg(t,2,20);if(k<1)Ras.ring(g,f.tx,f.gy-2,f.R*(.5+k*.8),f.R*.25*(.5+k*.8),3*(1-k)+1,GOLD[3]);}},
    lower:{hit:16,len:44,
      step(f,t){if(t<30&&t%2)f.emit({x:f.tx+rnd(-f.R,f.R),y:f.ty-f.R,vy:rnd(2,3.6),k:'streak',l:4,life:16,s:2,c:['#c8d0ff','#7080e0','#383c90']});},
      draw(g,f,t){haze(g,f.tx,f.ty,f.R*1.1,f.R,'#303878',6*Math.min(seg(t,0,8),1-seg(t,30,44)),t);chevrons(g,f,t,1,['#dce4ff','#6878e8','#20245c']);}},
  };
  /** Three fat arrows climbing (d=-1) or sinking (d=1) past the bug */
  function chevrons(g,f,t,d,c){for(let i=0;i<3;i++){const u=seg(t,i*6,i*6+28);if(u<=0||u>=1)continue;const y=f.ty-d*f.R*.8+d*f.R*1.7*ease.out(u),w=f.R*.62,z=u<.15?u/.15:u>.75?(1-u)*4:1,k=(o,h,q)=>[[f.tx-w*z-o,y-d*(w*z*.6)-d*o],[f.tx,y+d*o],[f.tx+w*z+o,y-d*(w*z*.6)-d*o],[f.tx+w*z+o,y-d*(w*z*.6+h)+d*q],[f.tx,y-d*h+d*q],[f.tx-w*z-o,y-d*(w*z*.6+h)+d*q]];Ras.poly(g,k(2,11,-1),c[2]);Ras.poly(g,k(0,8,0),c[1]);Ras.poly(g,k(-1,3,0),c[0]);}}

  // ── GIANT ATTACKS (HUM meter) ──
  // Staged as if you attack from the left; the whole picture is mirrored when the foe does it.
  // Everyone's burst starts with the same second of gathering light, then the world changes.
  /** Bug silhouettes facing the way the attack goes. s must be .5, 1, 2… to stay on the pixel grid. */
  function sil(g,id,col,x,y,s,frame,bob=0){g.drawImage(shape(id,frame,col),Math.round(x-32*s),Math.round(y-58*s-bob),64*s,64*s);}
  /** One-colour copy of a bug, facing right. Tinting a finished sprite is far cheaper than asking BugArt to draw it again. */
  const shapes=new Map();
  function shape(id,frame,col){const k=id+frame+col;let c=shapes.get(k);if(c)return c;c=makeCanvas(64,64);const g=c.getContext('2d');g.drawImage(BugArt.get(id,{flip:true,frame}),0,0);g.globalCompositeOperation='source-atop';g.fillStyle=col;g.fillRect(0,0,64,64);shapes.set(k,c);return c;}
  /** Draw something the right way round even when the stage is mirrored (lettering) */
  /** The stage fades in over frames a..a+14 and out at the very end */
  const stage=(f,t,a=6)=>Math.min(seg(t,a,a+14),1-seg(t,f.len-16,f.len));
  function gather(g,f,t){if(t>24)return;for(let i=0;i<4;i++){const k=seg(t,i*4,i*4+13);if(k>0&&k<1){const r=62*(1-ease.out(k))+6;Ras.ring(g,f.ax,f.ay,r,r,3,f.P[i&1?3:4]);}}const c=Math.min(seg(t,3,16),1-seg(t,18,24));if(c>0){Ras.glow(g,f.ax,f.ay,46*c,f.P[3]);for(let i=0;i<10;i++){const a=i/10*TAU+t*.05,q=30+20*c;Ras.blade(g,f.ax+Math.cos(a)*18,f.ay+Math.sin(a)*18,f.ax+Math.cos(a)*q*1.3,f.ay+Math.sin(a)*q*1.3,0,6*c,'#fff');}}}
  /** The blow itself: flash, star, two shock rings */
  function blow(g,f,t,h,P,size=1){const k=t-h;if(k<0||k>34)return;for(const[o,c]of[[0,P[4]],[4,P[2]]]){const u=seg(k,o,o+18);if(u>0&&u<1)Ras.ring(g,f.tx,f.ty,(20+130*u)*size,(16+100*u)*size,9*(1-u)+1,c);}pow(g,f.tx,f.ty,f.R*2*size,P,seg(k,0,26),k*.02);whiteout(g,1-k/11,P[4]);}

  const HORNED=['stag','hercules','rhino','elephant','scarab','weevil','jewel','darkbeetle','mantis','ladybug'];
  FX.burst_BEETLE={hit:116,len:158,burst:true,
    init(f){f.far=[];f.mid=[];f.near=[];for(let i=0;i<26;i++)f.far.push({id:HORNED[i%10],x:-i*21-rnd(8),y:72+rnd(8),b:rnd(6)});for(let i=0;i<15;i++)f.mid.push({id:HORNED[(i*3+1)%10],x:-i*33-rnd(14),y:96+rnd(12),b:rnd(6)});for(let i=0;i<6;i++)f.near.push({id:HORNED[[0,1,2,3,8,0][i]],x:-60-i*112,y:172+(i&1)*8,b:rnd(6)});},
    step(f,t){if(t===22)shake(3,60);if(t===70)shake(5,46);if(t>26&&t<112){f.emit({x:rnd(-10,W),y:rnd(74,92),vx:rnd(1,3),vy:rnd(-.7,0),k:'puff',s:rnd(3,7),life:20,layer:-1,c:['#c87840','#9c5028','#743418']});if(t%2)f.emit({x:rnd(-10,W),y:rnd(132,150),vx:rnd(2,5),vy:rnd(-1.4,-.2),k:'puff',s:rnd(5,11),life:18,c:['#e8a860','#b87038','#844420']});}
      if(t===116){shake(12,30);f.spray(34,f.tx,f.ty+16,7,{spr:'rock',s:.7,a:-1.4,sp:1,g:.22,life:38,rot:1,va:.25});f.spray(40,f.tx,f.ty,6,{k:'streak',s:3,life:26});}
      if(t>120&&t<146)f.emit({x:rnd(W),y:-4,vy:rnd(1,2.4),vx:rnd(-.5,.5),life:44,s:rint(2,3),c:[GOLD[4],GOLD[3],GOLD[2]]});},
    back(g,f,t){const k=stage(f,t);g.globalAlpha*=k;Ras.bands(g,[[0,'#2c1028'],[14,'#54182c'],[30,'#8c2c2c'],[44,'#c8502c'],[56,'#f08838']],72);Ras.disc(g,150,62,34,'#f8b048');Ras.disc(g,150,62,29,'#fce088');for(let i=0;i<4;i++)Ras.rect(g,114,48+i*7,74,1+i*.6,'#f08838');
      Ras.rect(g,0,70,W,80,'#5c2418');Ras.rect(g,0,70,W,2,'#f8a850');Ras.rect(g,0,80,W,3,Ras.pat('#8c3c20',8));Ras.rect(g,0,96,W,54,'#481810');Ras.rect(g,0,94,W,2,Ras.pat('#481810',8));
      const run=(L,v,c,s)=>{for(const b of L){const x=b.x+(t-20)*v;if(x>-40&&x<W+40)sil(g,b.id,c,x,b.y,s,(t+b.b*4>>2)&1,Math.abs(Math.sin(t*.45+b.b))*5*s);}};run(f.far,6.8,'#a84428',.5);run(f.mid,6.4,'#5c1c28',1);},
    draw(g,f,t){for(const b of f.near){const x=b.x+(t-22)*8.6;if(t>18&&x>-80&&x<W+80&&t<118){const h=Math.abs(Math.sin(t*.4+b.b))*7,fr=(t+b.b*4>>2)&1;sil(g,b.id,'#f8b050',x-2,b.y-2,2,fr,h);sil(g,b.id,'#200c14',x,b.y,2,fr,h);}}
      // the last and largest one: a horn the size of the sky
      const u=ease.in(seg(t,92,116)),v=ease.out(seg(t,116,126));if(t<92||t>=148)return;
      if(v>0){const q=1-seg(t,122,142);Ras.arc(g,f.tx-30,f.ty+20,88,1,1-v*2.9,20*q,GOLD[2]);Ras.arc(g,f.tx-30,f.ty+20,88,.8,1-v*2.8,10*q,GOLD[4]);}
      const x=lerp(-90,f.tx-62,u),y=lerp(190,f.ty+42,u)-v*30;if(t<116)for(let i=3;i>0;i--)S.draw(g,'bighorn',x-i*16,y+i*8,{tint:['','#c86028','#84301c','#481814'][i]});if(blink(t,138))S.draw(g,'bighorn',x,y,{a:-v*.4});},
    over(g,f,t){gather(g,f,t);blow(g,f,t,116,GOLD);}};

  FX.burst_FLYING={hit:114,len:160,burst:true,
    init(f){f.w=[];const k=['wing','wing2','wing3','feather'];for(let i=0;i<64;i++){const h=(i/64);f.w.push({h,a:rnd(TAU),v:rnd(.16,.24),s:k[i%4],z:i%4===3?1.2:lerp(.5,1.05,h),in:rnd(8,46),ex:rnd(TAU),ev:rnd(3,7)});}},
    step(f,t){if(t===30)shake(3,80);if(t===70||t===96)f.bolt={t,x:f.tx+rnd(-50,50),p:Array.from({length:7},()=>rnd(-12,12))};if(t>14&&t<112)f.emit({x:-10,y:rnd(0,HT),vx:rnd(8,13),vy:rnd(-1,.4),k:'streak',l:3,s:rint(1,2),life:26,layer:-1,c:['#fff','#a8d0f8','#6c98e0']});if(t===114){shake(12,28);f.spray(50,f.tx,f.ty,7,{k:'streak',s:3,life:28});}},
    /** One wing's place on the funnel at time t → [x,y,depth,size] */
    at(f,w,t){const k=ease.out(seg(t,w.in,w.in+24)),q=1-.62*ease.in(seg(t,96,114)),y=lerp(f.gy+4,-14,w.h),r=(9+w.h*62)*q,a=w.a+t*w.v*(1+seg(t,60,112)*.9),sway=Math.sin(t*.09+w.h*4)*8*w.h;return[lerp(-40+w.ex*50,f.tx+sway+Math.cos(a)*r,k),lerp(-30,y+Math.sin(a)*r*.24,k),Math.sin(a),k];},
    funnel(g,f,t,front){const k=seg(t,14,44)*(1-seg(t,113,116));if(k<=0)return;const q=1-.62*ease.in(seg(t,96,114));for(let i=0;i<17;i++){const h=i/16;if(h>k*1.1)break;const y=lerp(f.gy+4,-14,h),r=(9+h*60)*q,x=f.tx+Math.sin(t*.09+h*4)*8*h,a=t*(.3-h*.08)+i*1.9,c=[f.P[1],f.P[2],f.P[3],'#fff'][i%4];for(let j=0;j<16;j++){const b=(front?0:Math.PI)+j/16*Math.PI,on=Math.sin(b*2+a)>-.35;if(on)Ras.rect(g,x+Math.cos(b)*r-2,y+Math.sin(b)*r*.24,Math.max(3,r*.22),i%3?2:3,c);}}},
    back(g,f,t){g.globalAlpha*=stage(f,t);Ras.bands(g,[[0,'#101c4c'],[20,'#1c3070'],[44,'#2c4c98'],[66,'#4870b8']],82);for(let i=0;i<9;i++){const x=((i*47+t*(2+i%3))%330)-50,y=6+(i*23)%60;Ras.ell(g,x,y,30+i%3*9,5+i%2*2,i&1?'#34549c':'#24408c');Ras.ell(g,x-6,y-2,20,3,'#5078c0');}Ras.rect(g,0,82,W,68,'#1c3450');Ras.rect(g,0,82,W,2,'#80a8d8');Ras.rect(g,0,94,W,2,Ras.pat('#30587c',8));Ras.ell(g,f.tx,f.gy+3,54,12,'#14283c');
      if(f.bolt&&t-f.bolt.t<7&&t%3){let x=f.bolt.x,p=[[x,0]];f.bolt.p.forEach((d,i)=>{x+=d;p.push([x,(i+1)*12]);});Ras.path(g,p,4,'#a8c8ff');Ras.path(g,p,2,'#fff');}
      this.funnel(g,f,t,false);if(t<114)for(const w of f.w){const[x,y,d,k]=this.at(f,w,t);if(d<0)S.draw(g,w.s,x,y,{s:w.z*.85,a:t*w.v+w.a,tint:w.s==='feather'?'':''});}},
    draw(g,f,t){this.funnel(g,f,t,true);if(t<114)for(const w of f.w){const[x,y,d]=this.at(f,w,t);if(d>=0)S.draw(g,w.s,x,y,{s:w.z,a:t*w.v+w.a});}
      else for(const w of f.w){const u=t-114,q=ease.out(u/26);const x=f.tx+Math.cos(w.ex)*w.ev*24*q+Math.sin(u*.12+w.a)*6,y=f.ty+Math.sin(w.ex)*w.ev*16*q+u*u*.018;if(blink(t,148))S.draw(g,w.s,x,y,{s:w.z*1.1,a:w.a+Math.sin(u*.12+w.a)*.9});}},
    over(g,f,t){gather(g,f,t);blow(g,f,t,114,f.P);}};

  // the great wave, facing right, foot at (0,0), one unit tall
  const WAVE=[[-2.3,.1],[-1.7,-.14],[-1.2,-.4],[-.75,-.72],[-.35,-.93],[.05,-1],[.4,-.94],[.66,-.78],[.78,-.56],[.74,-.4],[.6,-.58],[.4,-.68],[.2,-.62],[.08,-.44],[.08,-.24],[.2,-.08],[.5,.1]];
  FX.burst_AQUATIC={hit:104,len:162,burst:true,
    step(f,t){if(t===34)shake(3,60);if(t===78)shake(6,26);if(t>34&&t<104){const u=ease.in(seg(t,30,104)),cx=lerp(-70,f.tx-26,u),h=lerp(34,128,ease.out(seg(t,30,86)));for(let i=0;i<3;i++)f.emit({x:cx+h*rnd(.3,.9),y:150-h*rnd(.6,1),vx:rnd(1,4),vy:rnd(-2,.5),g:.16,life:22,s:rint(2,4),c:['#fff','#d0f4fc','#78d0f0']});}
      if(t===104){shake(13,34);for(let i=0;i<46;i++)f.emit({x:rnd(W),y:rnd(20,140),vx:rnd(-3,3),vy:rnd(-5,-1),g:.2,k:'puff',s:rnd(5,14),life:rint(18,36),c:['#fff','#c8f0fc','#70c8ec']});}
      if(t>106&&t<126)for(let i=0;i<2;i++)f.emit({x:rnd(W),y:rnd(60,HT),vy:rnd(-3.4,-1.6),vx:rnd(-.4,.4),k:'ring',r0:rnd(2,4),r1:rnd(4,8),s:3,life:22,c:['#c8f4ff','#98e0f8']});if(t>130&&t<150&&t%2)f.emit({x:rnd(W),y:rnd(30),vy:2,g:.15,life:24,spr:'drop',a:1.57,s:rnd(.6,1)});},
    back(g,f,t){g.globalAlpha*=stage(f,t);Ras.bands(g,[[0,'#0c1c40'],[16,'#143058'],[34,'#1c4c78'],[52,'#2c7098']],74);Ras.disc(g,186,26,15,'#f8f0c8');Ras.disc(g,182,23,12,'#fff8e0');Ras.rect(g,0,74,W,76,'#12406c');for(let i=0;i<13;i++){const y=76+i*i*.42+i*2,w=10+i*4;for(let j=0;j<4;j++){const x=((j*70+i*31+t*(1+i*.18))%(W+80))-40;Ras.rect(g,x,y,w,1+(i>7),i%3?'#1c5c8c':'#3c98c0');}}for(let i=0;i<5;i++)Ras.rect(g,172+i%2*6,78+i*5,28-i*3,2,'#e8e0b8');},
    wave(g,cx,h){const at=(k,ox=0,oy=0)=>WAVE.map(p=>[cx+p[0]*h*k+ox,156+p[1]*h*k+oy]);Ras.poly(g,at(1.03,1,0),'#08203c');Ras.poly(g,at(1),'#1858a0');Ras.poly(g,at(.93,-h*.035,2),'#2070b8');
      // stripes that follow the curve of the back up into the curl
      for(let i=0;i<7;i++){const x=cx-h*(1.5-i*.21),y0=156,x1=cx-h*(.3-i*.1),y1=156-h*(.62+i*.045);Ras.blade(g,x,y0,x1,y1,h*.2,h*.05+1,i&1?'#48a8e0':'#a0e0f8');}
      Ras.poly(g,[[cx+.08*h,156],[cx+.07*h,156-h*.44],[cx+.2*h,156-h*.62],[cx+.4*h,156-h*.68],[cx+.6*h,156-h*.58],[cx+.42*h,156-h*.5],[cx+.3*h,156-h*.3],[cx+.34*h,156]],'#0c3464');for(let i=0;i<4;i++)Ras.blade(g,cx+h*(.14+i*.05),156,cx+h*(.26+i*.09),156-h*(.6-i*.015),-h*.1,h*.03+1,'#3088c8');
      // foam along the lip, with claws
      const lip=WAVE.slice(2,10);for(let i=0;i<lip.length-1;i++)for(let j=0;j<4;j++){const q=j/4,x=cx+lerp(lip[i][0],lip[i+1][0],q)*h,y=156+lerp(lip[i][1],lip[i+1][1],q)*h,r=h*(.028+.02*((i*4+j)%3))+1+(i>3?h*.02:0);Ras.disc(g,x,y+1,r+1,'#78c8ec');Ras.disc(g,x,y,r,'#fff');}
      for(let i=0;i<8;i++){const a=i/7,x=cx+h*lerp(.3,.78,a),y=156-h*lerp(.72,.42,a*a),L=h*(.13+.04*(i%2));Ras.path(g,[[x,y],[x+L*.5,y+L*.35],[x+L*.45,y+L]],Math.max(2,h*.03),'#fff');Ras.disc(g,x+L*.45,y+L,h*.016+1,'#d8f4fc');}},
    draw(g,f,t){const lv=t<104?lerp(154,112,ease.inOut(seg(t,14,60))):0;if(t>14&&t<104){for(let i=0;i<W;i+=4){const y=lv+Math.sin(i*.07+t*.16)*2.6;Ras.rect(g,i,y,4,2,'#d8f8ff');Ras.rect(g,i,y+2,4,HT-y,Ras.pat('#2888c8',9));}
        const u=ease.in(seg(t,30,104)),h=lerp(26,132,ease.out(seg(t,30,88)));if(t>30)this.wave(g,lerp(-90,f.tx-34,u*.75+seg(t,30,104)*.25),h);for(let i=0;i<W;i+=4)Ras.rect(g,i,Math.max(lv+16,132)+Math.sin(i*.09-t*.2)*2,4,40,'#1c68a8');}
      else if(t>=104){const d=ease.inOut(seg(t,122,148)),y0=lerp(-6,HT+8,d);for(let i=0;i<W;i+=4){const y=y0+Math.sin(i*.06+t*.2)*5;Ras.rect(g,i,y,4,3,'#fff');Ras.rect(g,i,y+3,4,3,'#a0e4f8');Ras.rect(g,i,y+6,4,HT,Ras.pat('#1c78bc',11));}for(let i=0;i<6;i++){const x=(i*47+t*1.4)%(W+40)-20;if(d<.6)Ras.poly(g,[[x,0],[x+12,0],[x-20,HT],[x-44,HT]],Ras.pat('#a8ecff',3));}}},
    over(g,f,t){gather(g,f,t);const k=t-104;if(k>=0&&k<12)whiteout(g,1-k/12);if(k>=2&&k<24)pow(g,f.tx,f.ty,f.R*1.8,f.P,seg(k,2,24));}};

  FX.burst_MOLD={hit:112,len:162,burst:true,
    init(f){f.m=[];const k=['shroom','shroom2','shroom3','shroom4'];for(let i=0;i<34;i++){const q=i/33,x=lerp(f.ax+14,f.tx+44,q)+rnd(-22,22),front=i%3===0;f.m.push({x:front?(i*61)%W:x,y:front?rnd(146,162):lerp(122,86,clamp((x-40)/170,0,1))+rnd(-8,8),s:front?rnd(.8,1.5):lerp(1.15,.6,q)*rnd(.75,1.2),k:k[i%4],t:24+q*50+rnd(6),front});}f.m.sort((a,b)=>a.y-b.y);
      f.v=[0,1,2,3,4].map(i=>{const p=[[f.ax+8,f.agy-4]];for(let j=1;j<=12;j++)p.push([lerp(f.ax+8,f.tx+(i-2)*22,j/12)+rnd(-5,5),lerp(f.agy-4,f.gy+(i-2)*3,j/12)+rnd(-6,6)+(i-2)*7*Math.sin(j/12*Math.PI)]);return p;});},
    step(f,t){for(const m of f.m)if(Math.floor(m.t)===t){f.spray(5,m.x,m.y-6,2.2,{a:-1.57,sp:1,g:.16,s:3,layer:m.front?0:-1,c:['#d8b890','#a07858','#6c4c3c']});if(m.front)shake(3,5);}
      if(t===84)shake(5,26);if(t>30&&t<112&&t%2)f.emit({x:rnd(W),y:rnd(60,HT),vy:rnd(-1.4,-.5),vx:rnd(-.4,.4),life:36,s:rint(2,3),c:['#fff','#b8ffe0','#70e0b0','#40a088']});
      if(t===112){shake(12,30);for(let i=0;i<110;i++){const a=rnd(TAU),v=rnd(1,6.5);f.emit({x:f.tx,y:f.ty-20,vx:Math.cos(a)*v,vy:Math.sin(a)*v-1,drag:.93,g:.03,life:rint(28,48),s:rint(2,5),c:['#fff',pick(['#f8b0f0','#b8ffe0','#ffe890']),pick(['#c070d8','#50d0a0','#f0b040']),'#583878']});}}},
    back(g,f,t){g.globalAlpha*=stage(f,t);Ras.bands(g,[[0,'#120c2c'],[22,'#1c1440'],[44,'#2c2058'],[62,'#403070']],80);for(const[x,y,s,c]of[[22,84,2.2,'#241a4c'],[112,80,1.6,'#2c2058'],[214,86,2.6,'#201648'],[70,82,1.1,'#34286a']])S.draw(g,'shroom2',x,y-22*s,{s,tint:c});Ras.rect(g,0,80,W,70,'#1c1834');Ras.rect(g,0,80,W,2,'#4c3c80');for(let i=0;i<26;i++)Ras.rect(g,(i*53)%W,84+(i*29)%62,3+i%4,1,'#2c2850');
      // mycelium: light running along the ground, from her to them
      const u=seg(t,10,58);for(const p of f.v){const n=Math.ceil(u*12);if(n<1)continue;const q=p.slice(0,n+1);Ras.path(g,q,4,'#1c5c58');Ras.path(g,q,2,'#58d8b0');const j=(t*.35)%12|0;if(j<n)Ras.path(g,p.slice(j,j+2),3,'#e0fff0');}
      for(const m of f.m)if(!m.front&&m.y<f.gy+2)this.one(g,f,m,t);
      // her biggest fingertip comes up right behind them
      const k=ease.back(seg(t,80,98))*(1-ease.in(seg(t,134,150))),z=t>=112&&t<120?.82:1+.1*seg(t,98,112)+(t>104&&t<112?(t&1)*.05:0);if(k>0){Ras.glow(g,f.tx,f.gy-56,70*k+Math.sin(t*.4)*3,'#b8ffe0',.7);S.draw(g,'shroom',f.tx+2,f.gy+2-23*2*k*z,{s:2*k*z});}
      for(const m of f.m)if(!m.front&&m.y>=f.gy+2)this.one(g,f,m,t);},
    one(g,f,m,t){const k=ease.back(seg(t,m.t,m.t+11))*(1-ease.in(seg(t,140+m.x*.04,152+m.x*.03))),b=1+.05*Math.sin(t*.25+m.x),z=t>112&&t<120?.8:1;if(k>0)S.draw(g,m.k,m.x,m.y-23*m.s*k*z*b,{s:m.s*k*z});},
    draw(g,f,t){for(const m of f.m)if(m.front)this.one(g,f,m,t);},
    over(g,f,t){gather(g,f,t);blow(g,f,t,112,['#2c1450','#8848b0','#e890e8','#c8ffe0','#fff']);}};

  // a scorpion made of stars: position, then which star each one joins to
  const SCORP=[[34,46,1],[48,30,2],[66,34,3],[80,46,8],[44,70,5],[60,62,6],[72,54,3],[92,42,8],[98,50,9],[114,54,10],[130,56,11],[146,50,12],[158,38,13],[162,24,14],[154,12,15],[140,10,16],[132,18,-1],[106,66,9],[122,70,10],[90,64,8]];
  FX.burst_VENOM={hit:114,len:160,burst:true,
    init(f){f.s=SCORP.map((p,i)=>({x:p[0]+14,y:p[1]+4,j:p[2],on:12+i*2,go:82+i*1.35}));f.s[16].go=106;f.d=[];for(let i=0;i<60;i++)f.d.push([rnd(W),rnd(84),rint(0,2)]);},
    step(f,t){for(const s of f.s){if(Math.floor(s.go+7)===t&&s!==f.s[16]){const x=f.tx+rnd(-20,20),y=f.ty+rnd(-20,20);f.spray(4,x,y,3.4,{k:'streak',life:10});f.emit({x,y,k:'ring',r0:2,r1:13,s:4,life:9});shake(3,5);}}
      if(t===114){shake(13,30);f.spray(46,f.tx,f.ty,7,{k:'streak',s:3,life:28});f.spray(30,f.tx,f.ty,4,{g:.16,spr:'acid',s:.9,life:38,rot:1});}if(t>116&&t<146)f.emit({x:f.tx+rnd(-40,40),y:f.ty+rnd(-10,34),vy:-.6,k:'puff',s:rnd(5,10),life:22,c:['#f8a8c0','#c03868','#701c48','#40102c']});},
    back(g,f,t){g.globalAlpha*=stage(f,t);Ras.bands(g,[[0,'#0c0818'],[26,'#1c0c28'],[50,'#381030'],[68,'#601838']],84);for(const[x,y,s]of f.d)if((t+x*3|0)%50>4)Ras.rect(g,x,y,1,1,['#fff','#f8c0d0','#b888c0'][s]);Ras.poly(g,[[0,84],[30,74],[70,82],[120,72],[170,80],[210,70],[240,78],[240,90],[0,90]],'#280c20');Ras.rect(g,0,84,W,66,'#1c0a18');Ras.rect(g,0,90,W,2,Ras.pat('#481830',8));Ras.ell(g,f.tx,f.gy+2,52,11,'#30102a');
      const k=seg(t,54,64);if(k>0&&t<96){g.globalAlpha*=(1-seg(t,82,96))*(.35+.35*(t<66?1-seg(t,58,66):0));const pts=f.s;for(let i=8;i<17;i++)for(let j=0;j<5;j++)Ras.disc(g,lerp(pts[i-1].x,pts[i].x,j/5),lerp(pts[i-1].y,pts[i].y,j/5),8-(i-8)*.5,'#e83868');Ras.disc(g,pts[8].x-6,pts[8].y,14,'#e83868');for(const a of[0,4])Ras.disc(g,pts[a].x+4,pts[a].y-4,10,'#e83868');}},
    draw(g,f,t){for(const s of f.s){if(t<s.on)continue;const n=f.s[s.j];if(n&&t<s.go&&t<n.go){const q=seg(t,s.on,s.on+6);Ras.line(g,s.x,s.y,lerp(s.x,n.x,q),lerp(s.y,n.y,q),1,'#f8a8c0');}}
      for(const s of f.s){if(t<s.on)continue;const last=s===f.s[16],a=Math.atan2(f.ty-s.y,f.tx-s.x),m=seg(t,66,76);if(t<s.go){const p=t-s.on<6?3:0,z=(last?5:3)+p+((t+s.on*7|0)%22<3?1.5:0);if(m<1)Ras.star(g,s.x,s.y,z*2*(1-m)+1,z*.5+1,4,0,'#fff');if(m>0)S.draw(g,'stinger',s.x-Math.cos(a)*5*seg(t,s.go-8,s.go)+(t&1),s.y-Math.sin(a)*5*seg(t,s.go-8,s.go),{a,s:(last?2.4:.95)*m,flip:Math.abs(a)>1.57});}
        else{const u=ease.in(seg(t,s.go,s.go+(last?8:7)));if(u<1){const x=lerp(s.x,f.tx,u),y=lerp(s.y,f.ty,u);Ras.blade(g,lerp(s.x,x,.3),lerp(s.y,y,.3),x,y,0,last?16:6,f.P[2]);Ras.blade(g,lerp(s.x,x,.5),lerp(s.y,y,.5),x,y,0,last?8:3,'#fff');S.draw(g,'stinger',x,y,{a,s:last?2.8:1,flip:Math.abs(a)>1.57});}}}
      const k=seg(t,114,140);if(k>0&&k<1)for(const d of[-.75,.75,2.4]){const L=130*ease.out(k*2),w=26*(1-k);Ras.blade(g,f.tx-Math.cos(d)*L,f.ty-Math.sin(d)*L,f.tx+Math.cos(d)*L,f.ty+Math.sin(d)*L,0,w+4,f.P[1]);Ras.blade(g,f.tx-Math.cos(d)*L,f.ty-Math.sin(d)*L,f.tx+Math.cos(d)*L,f.ty+Math.sin(d)*L,0,w*.55,'#fff');}},
    over(g,f,t){gather(g,f,t);blow(g,f,t,114,f.P);}};

  FX.burst_COSMIC={hit:120,len:168,burst:true,
    /** Stars above, streaks far away, then meteors that land all around, and one that doesn't miss. Everything falls down and to the right. */
    init(f){f.d=[];for(let i=0;i<90;i++)f.d.push([rnd(W),rnd(82),i%7]);f.far=[];for(let i=0;i<34;i++)f.far.push({x:rnd(-60,W-20),y:rnd(-10,46),t:16+i*3+rnd(4),l:rnd(14,34)});
      f.rocks=[[132,132,48,.75],[222,97,56,.5],[122,95,64,.5],[168,142,72,.95],[230,116,80,.65],[146,110,87,.7],[214,140,93,.9],[126,144,99,.8],[f.tx-42,f.gy+14,105,.75],[f.tx+36,f.gy+24,110,.95]].map(([x,y,t,s])=>({x,y,t,s,n:20}));},
    step(f,t){if(t===26)shake(2,84);
      for(const r of f.rocks){if(t>r.t-r.n&&t<r.t){const u=(t-r.t+r.n)/r.n,x=r.x-(1-u)*120,y=r.y-(1-u)*170;for(const q of[0,.33,.66])f.emit({x:x-(10+q*7)*r.s-q*3,y:y-(14+q*9)*r.s-q*4,vx:-.5,vy:-.8,k:'puff',s:(7.5-q)*r.s,life:12-Math.round(q*3),c:[FIRE[4],FIRE[3],FIRE[2],FIRE[1]]});}
        if(t===r.t){shake(r.s>.7?5:3,9);f.emit({x:r.x,y:r.y,k:'ring',r0:4,r1:34*r.s,flat:.32,s:3,life:14,c:[FIRE[4],FIRE[3],FIRE[2]]});f.spray(9,r.x,r.y-3,4.4*r.s+1,{spr:'rock',s:.45*r.s+.12,a:-1.57,sp:.9,g:.2,life:26,rot:1,va:.2});f.spray(10,r.x,r.y-3,4,{k:'streak',s:2,a:-1.57,sp:1.1,life:14,c:bright(FIRE)});}}
      if(t>92&&t<120)for(let i=0;i<2;i++){const[x,y]=this.big(f,t);f.emit({x:x-26+rnd(-16,16),y:y-36+rnd(-14,14),vx:-1,vy:-1.6,k:'puff',s:rnd(8,15),life:16,c:[FIRE[4],FIRE[3],FIRE[2],FIRE[1]]});}
      if(t===120){shake(15,36);f.spray(56,f.tx,f.gy-16,8.5,{k:'streak',s:3,life:30,c:['#fff',FIRE[4],FIRE[3],FIRE[2]]});f.spray(26,f.tx,f.gy-10,6.5,{spr:'rock',s:.8,a:-1.57,sp:1.1,g:.17,life:44,rot:1,va:.22});for(let i=0;i<16;i++){const d=i&1?1:-1;f.emit({x:f.tx+d*rnd(8,24),y:f.gy+rnd(-3,3),vx:d*rnd(1.4,4.4),vy:rnd(-1.4,0),drag:.92,k:'puff',s:rnd(6,12),life:rint(20,34),c:DUST});}}},
    /** where the big one is */
    big(f,t){const u=ease.in(seg(t,92,120));return[lerp(f.tx-150,f.tx,u),lerp(-84,f.gy-20,u)];},
    back(g,f,t){g.globalAlpha*=stage(f,t);const hot=seg(t,40,118)*(1-seg(t,124,150));Ras.bands(g,[[0,'#04060f'],[26,'#0a1030'],[50,'#1a1848'],[68,'#34205c']],84);if(hot>0)Ras.rect(g,-8,46,W+16,38,Ras.pat('#c83018',5*hot));
      for(const[x,y,k]of f.d)Ras.rect(g,x,y,k===0?2:1,k===0?2:1,(t+k*9)%40<6?'#fff':k<3?'#e8f0ff':'#6878a8');S.draw(g,'ringed',204,20,{s:1.2});Ras.disc(g,104,16,4,'#a8acc8');
      for(const s of f.far){const u=(t-s.t)/14;if(u<=0||u>=1)continue;const x=s.x+u*66,y=s.y+u*92;if(y>82)continue;const l=s.l*Math.sin(u*Math.PI);Ras.line(g,x-l*.58,y-l*.81,x,y,1,'#88a8e8');Ras.line(g,x-l*.24,y-l*.34,x,y,2,'#fff');}
      Ras.poly(g,[[-8,84],[-8,76],[22,70],[52,78],[84,72],[120,80],[164,71],[198,79],[248,73],[248,84]],'#140c2c');Ras.rect(g,-8,84,W+16,66,'#1c1434');Ras.rect(g,-8,84,W+16,1,'#5a3c80');for(const[x,y,r]of[[30,100,13],[92,122,19],[190,112,16],[222,142,20],[130,96,9],[20,140,16]]){Ras.ell(g,x,y,r,r*.3,'#120c26');Ras.rect(g,x-r*.6,y+r*.3,r*1.2,1,'#3c2c60');}},
    draw(g,f,t){
      for(const r of f.rocks){const u=(t-r.t+r.n)/r.n;if(u>0&&u<1){Ras.ell(g,r.x,r.y,16*r.s*u,4*r.s*u,Ras.pat('#000',8));S.draw(g,'fireball',r.x-(1-u)*120,r.y-(1-u)*170,{a:.955,s:r.s*1.1});}
        const k=t-r.t;if(k>=0&&k<34){const q=1-seg(k,18,34);Ras.ell(g,r.x,r.y,15*r.s*q,4.4*r.s*q,'#0c0818');if(k<20)Ras.ring(g,r.x,r.y,16*r.s,5*r.s,2,FIRE[k<6?4:k<12?3:2]);}}
      if(t>84&&t<120){const k=seg(t,84,118);Ras.ell(g,f.tx,f.gy,44*k,11*k,Ras.pat('#000',9));}
      if(t>92&&t<120){const[x,y]=this.big(f,t);Ras.glow(g,x,y,54,FIRE[2]);S.draw(g,'fireball',x,y,{a:.955,s:3.1});}
      const k=seg(t,120,146);if(k>0&&k<1){Ras.ring(g,f.tx,f.gy,24+96*k,7+28*k,6*(1-k)+1,FIRE[3]);Ras.ring(g,f.tx,f.gy,16+70*k,5+20*k,4*(1-k)+1,FIRE[4]);}},
    over(g,f,t){gather(g,f,t);blow(g,f,t,120,FIRE,1.15);}};

  /** A bug remade in light: its own shading, in five golds, facing right */
  const lit=new Map();
  function lightBug(id){let c=lit.get(id);if(c)return c;const b=BugArt.get(id,{flip:true});c=makeCanvas(b.width,b.height);const g=c.getContext('2d');g.drawImage(b,0,0);const im=g.getImageData(0,0,c.width,c.height),d=im.data;
    for(let i=0;i<d.length;i+=4){if(!d[i+3])continue;const l=(d[i]*.3+d[i+1]*.55+d[i+2]*.15)/255,k=hexRGB(l<.16?'#7c3414':l<.32?'#c87420':l<.5?'#f0a830':l<.72?'#ffdc70':'#fffbe0');d[i]=k[0];d[i+1]=k[1];d[i+2]=k[2];}g.putImageData(im,0,0);lit.set(id,c);return c;}
  const paraders=()=>{const ids=DEX.filter(id=>G.seen[id]&&id!=='king'&&id!=='pillbug');return ids.length?ids:G.party.map(b=>b.id);};
  FX.burst_king={hit:138,len:184,burst:true,
    init(f){const ids=paraders(),n=Math.max(24,ids.length);f.row=[[],[],[]];
      // Three ranks. However many species you know, the whole procession passes in the same time.
      for(let i=0;i<n;i++)f.row[i%3].push({id:ids[i%ids.length],b:rnd(6)});f.f=Array.from({length:40},()=>[rnd(W),rnd(HT),rnd(.2,.9)]);},
    /** King's place on the ground, and how far he has rolled */
    kx(f,t){return t<112?lerp(f.ax+34,132,ease.inOut(seg(t,12,108))):lerp(132,f.tx,ease.in(seg(t,126,138)));},
    ky(f,t){return lerp(134,f.gy-4,ease.in(seg(t,126,138)))-(t>=110&&t<126?Math.abs(Math.sin((t-110)*.2))*10:0);},
    step(f,t){if(t>10&&t<110&&t%3===0)f.emit({x:this.kx(f,t)-6,y:140,vx:-1,vy:rnd(-1,-.2),life:18,s:2,c:bright(GOLD)});if(t>30&&t<120)f.emit({x:rnd(W),y:rnd(30,130),vy:-.5,life:30,s:2,layer:-1,c:bright(GOLD)});if(t===40)shake(3,70);
      if(t>104&&t<128){const a=rnd(TAU),d=rnd(40,120);for(let i=0;i<3;i++)f.emit({x:132+Math.cos(a+i)*d,y:70+Math.sin(a+i)*d*.6,vx:-Math.cos(a+i)*d/14,vy:(-Math.sin(a+i)*d*.6+0)/14,life:14,s:3,c:[GOLD[2],GOLD[3],'#fff']});}
      if(t>=126&&t<138)f.emit({x:this.kx(f,t),y:this.ky(f,t),k:'puff',s:7,life:12,c:bright(GOLD)});
      if(t===138){shake(16,40);f.spray(70,f.tx,f.ty,9,{k:'streak',s:3,life:34,c:bright(GOLD)});}if(t>140&&t<172)for(let i=0;i<2;i++)f.emit({x:rnd(W),y:-4,vy:rnd(.8,2.2),vx:rnd(-.4,.4),life:60,s:rint(2,3),c:[pick(['#ffe878','#f890b0','#90e8c0','#98c8f8','#fff'])]});},
    back(g,f,t){const k=stage(f,t,2);g.globalAlpha*=k;const lit=seg(t,24,96);Ras.bands(g,[[0,'#0c0818'],[22,'#160e2a'],[46,'#241640'],[66,'#38204c']],86);g.globalAlpha=k*lit;Ras.bands(g,[[0,'#180c2c'],[18,'#2c1240'],[38,'#4c1c4c'],[56,'#7c3050'],[72,'#b85448']],86);g.globalAlpha=k;Ras.rect(g,0,86,W,64,'#1c1024');Ras.rect(g,0,86,W,2,lit>.5?'#ffe8a0':'#6c4060');
      // rays of light rising behind the parade
      const up=lit*(1-seg(t,136,142));if(up>0)for(let i=0;i<9;i++){const a=-Math.PI*(i+.5+Math.sin(t*.02)*.4)/9;Ras.poly(g,[[120,90],[120+Math.cos(a-.06)*190,90+Math.sin(a-.06)*190],[120+Math.cos(a+.06)*190,90+Math.sin(a+.06)*190]],Ras.pat('#ffe890',4*up),2);}   // (they make way for the big ones at the end)
      const u=seg(t,16,116);f.row.forEach((R,r)=>{const[sp,s,y]=[[22,.5,66],[25,.5,84],[40,1,118]][r],len=R.length*sp;R.forEach((b,i)=>{const x=lerp(-30,W+len+40,u)-i*sp-r*9;if(x<-34||x>W+34)return;g.drawImage(lightBug(b.id),Math.round(x-32*s),Math.round(y-58*s-Math.abs(Math.sin(t*.26+b.b))*5*s),64*s,64*s);});});
      Ras.rect(g,0,132,W,18,'#120a1a');Ras.rect(g,0,131,W,1,'#ffe890');for(const[x,y,v]of f.f)if(lit>v)Ras.rect(g,(x+t*v)%W,(y-t*v*.5+HT)%HT,1,1,'#fff4c0');},
    /** King himself: walking, then a ball. Small, gold-rimmed, and the brightest thing on the screen. */
    king(g,f,t){if(t>=139)return;const x=this.kx(f,t),y=this.ky(f,t);Ras.glow(g,x,y,18+16*seg(t,80,126)+Math.sin(t*.2)*2,'#ffe890',.9);
      if(t<34){const c=BugArt.mini('pillbug','right',(t>>3)&1);g.drawImage(c,Math.round(x-12),Math.round(y-12),24,24);S.draw(g,'crown',x+5,y-9,{s:.375});}
      else{S.draw(g,'kingball',x,y,{a:x*.12+(t<112?0:(t-112)*(t<126?.4:.9)),s:1.5});if(t<126)S.draw(g,'crown',x,y-17+Math.sin(t*.2)*1.5,{s:.375});}},
    draw(g,f,t){this.king(g,f,t);const k=seg(t,104,116)*(1-seg(t,126,132));if(k>0)S.draw(g,'crown',132,66+Math.sin(t*.15)*2,{s:2*ease.back(k)});},
    over(g,f,t){if(t<20)Ras.glow(g,f.ax+34,134,24*seg(t,0,14),'#ffe890');const k=t-138;if(k<0)return;const q=1-seg(t,166,184);for(let i=0;i<12;i++){const a=i/12*TAU+k*.012,L=260*ease.out(k/12);Ras.poly(g,[[f.tx,f.ty],[f.tx+Math.cos(a-.1)*L,f.ty+Math.sin(a-.1)*L],[f.tx+Math.cos(a+.1)*L,f.ty+Math.sin(a+.1)*L]],Ras.pat(i&1?'#ffe070':'#fff4c0',9*q),2);}
      blow(g,f,t,138,GOLD,1.3);if(k>6&&blink(t,172))S.draw(g,'crown',f.tx,f.ty-6-ease.out(k/40)*10,{s:2.4*ease.back((k-6)/14)});}};

  // ── getting ready ──
  // Drawing something for the first time costs a few milliseconds, and an effect can need a hundred new sprites.
  // warm(fx,o) is called once per frame while nothing much happens (menus, the drum roll before a giant attack).
  // It takes the same o as play() and does one small job per call: first the crowd, one bug at a time; then it
  // rehearses the effect in the dark, a few frames per call, to learn which sprites it needs; then it makes those.
  const CROWD={burst_BEETLE:()=>HORNED.flatMap(id=>[0,1].map(frame=>[id,frame])),burst_king:()=>paraders().map(id=>[id,0])};
  const built=new Set(),jobs=new Map();
  function crowd(fx){const next=CROWD[fx]&&CROWD[fx]().find(([id,frame])=>!built.has(id+frame));if(!next)return false;built.add(next[0]+next[1]);if(fx==='burst_king')lightBug(next[0]);else BugArt.get(next[0],{flip:true,frame:next[1]});return true;}
  /** A canvas context that swallows everything */
  const nil=()=>{},DARK=new Proxy({globalAlpha:1},{get:(o,k)=>k in o?o[k]:nil,set(o,k,v){o[k]=v;return true;}});
  /** One small step of preparation. Returns false once there's nothing left to do. */
  function warm(fx,o={}){
    if(!FX[fx])return false;if(crowd(fx))return true;
    const key=[fx,o.dir,o.type,o.power].join();let j=jobs.get(key);if(!j)jobs.set(key,j={run:new Run(FX[fx],Object.assign({from:{x:126,y:214},to:{x:352,y:111}},o)),todo:new Map()});if(j.over)return false;
    if(j.run){rehearsing=true;S.todo=j.todo;try{for(let i=0;i<4&&!j.run.done;i++){j.run.update();j.run.drawBack(DARK);j.run.draw(DARK);}}finally{rehearsing=false;S.todo=null;DARK.globalAlpha=1;}if(j.run.done)j.run=null;return true;}
    for(const[k,a]of j.todo){j.todo.delete(k);S.img(...a);return true;}
    j.over=true;return false;}

  // ── impact, numbers ──
  // Both return the same kind of object as play(): call update() and draw(X) until done.
  /** Hit star where a blow lands. mult > 1 burns, mult < 1 is a sad puff of dust, crit doubles everything. */
  function impact(x,y,o={}){
    const weak=o.mult!==undefined&&o.mult<1,strong=o.mult>1,P=weak?['#4c4c5c','#80808c','#b4b4bc','#d8d8dc','#f4f4f4']:strong?FIRE:GOLD,r=(weak?15:strong?31:24)*(o.crit?1.35:1);
    const f=new Run({hit:0,len:o.crit?30:weak?18:24,draw(g,f,t){
      if(weak){Ras.ring(g,f.tx,f.ty,4+t*1.3,3+t,2,P[3]);return;}
      if(o.crit){const k=seg(t,0,16);for(const a of[.6,-.5]){const L=(26+60*ease.out(k));Ras.blade(g,f.tx-Math.cos(a)*L,f.ty-Math.sin(a)*L,f.tx+Math.cos(a)*L,f.ty+Math.sin(a)*L,0,13*(1-k),P[1]);Ras.blade(g,f.tx-Math.cos(a)*L*.9,f.ty-Math.sin(a)*L*.9,f.tx+Math.cos(a)*L*.9,f.ty+Math.sin(a)*L*.9,0,7*(1-k),'#fff');}}
      const u=seg(t,1,18);if(u>0&&u<1)Ras.ring(g,f.tx,f.ty,r*(.6+u*1.1),r*(.6+u),5*(1-u)+1,P[3]);pow(g,f.tx,f.ty,r,P,seg(t,0,o.crit?20:15),.2);}},{from:{x,y},to:{x,y}});
    if(weak)for(let i=0;i<5;i++)f.emit({x:f.tx+rnd(-6,6),y:f.ty+rnd(-6,6),vx:rnd(-1.2,1.2),vy:rnd(-1.2,0),k:'puff',s:rnd(3,5),life:14,c:[P[4],P[3],P[2]]});
    else{f.spray(o.crit?22:12,f.tx,f.ty,o.crit?5.5:4,{k:'streak',c:bright(P)});if(strong)f.spray(8,f.tx,f.ty,3,{g:.16,s:3,life:24,c:bright(P)});}
    return f;}
  /** Damage number (or a word: "MISS", "PERFECT!"). x,y is where it pops up from; it always stays on screen. o.size defaults to 30. */
  function num(x,y,text,color='#ffffff',o={}){const size=o.size||30,chars=[...String(text)],ws=chars.map(c=>textW(c,size,'bold')),w=ws.reduce((a,b)=>a+b,0),x0=clamp(x-w/2,6,GW-w-6),y0=Math.max(size+6,y);
    return{t:0,hit:0,len:52,done:false,text:true,update(){if(++this.t>=this.len)this.done=true;},
      draw(X){const t=this.t;X.save();X.globalAlpha=1-seg(t,44,52);let cx=x0;chars.forEach((c,i)=>{const u=t-i*2;if(u>0){const h=u<9?Math.sin(u/9*Math.PI)*26:u<15?Math.sin((u-9)/6*Math.PI)*7:0;TO(c,Math.round(cx),Math.round(y0-h-Math.max(0,t-40)*.8),size,u<4?'#fff':color,'left','bold','#1a1428',2);}cx+=ws[i];});X.restore();}};}

  // ── battle-start transitions ──
  // transition(kind,t,n): t 0…n covers whatever is on the screen; t n…2n uncovers what is there now (the battle).
  // At t = n the screen is one solid colour, so that's the moment to swap scenes.
  const COVER={
    /** honeycomb closing in on the player */
    wild(g,k){const R=17,w=R*1.5,h=R*1.74;for(let i=-1;i<11;i++)for(let j=-1;j<9;j++){const x=i*w+8,y=j*h+(i&1?h/2:0),d=Math.hypot(x-120,y-108)/165,z=clamp((k*1.75-(1-d))/.42,0,1)*(R+1.4);if(z<1)continue;const hex=r=>[0,1,2,3,4,5].map(a=>[x+Math.cos(a*Math.PI/3)*r,y+Math.sin(a*Math.PI/3)*r]);if(z<R)Ras.poly(g,hex(z+2),'#f8c838');Ras.poly(g,hex(z),'#141a28');}},
    /** stripes thrown across from both corners */
    trainer(g,k){const n=8,h=27;for(let i=0;i<n;i++){const u=ease.inOut(clamp(k*1.45-i*.06,0,1)),L=300*u,l=i&1,y=i*h;for(const[o,c]of[[14,'#f8f6e8'],[8,'#d8483c'],[0,'#141a28']]){const e=L-14+o;if(e<=0)continue;const s=10;Ras.poly(g,l?[[240-e,y],[250,y],[250,y+h],[240-e-s,y+h]]:[[-10,y],[e+s,y],[e,y+h],[-10,y+h]],c);}}},
    /** two enormous jaws */
    boss(g,k){const u=ease.in(k),e=lerp(-46,122,u);dim(g,.6*Math.min(1,k*2.5),'#58081c',216);for(const s of[-1,1]){const pts=(o)=>{const p=[[-60,-2]];for(let y=-2;y<=220;y+=2){const q=((y+(s>0?18:0))%36+36)%36/36,tooth=Math.max(0,1-Math.abs(q-.5)*3.4)*20,bow=Math.pow((y-108)/108,2)*30*(1-u);p.push([e+tooth+bow+o,y]);}p.push([-60,220]);return s>0?p.map(a=>[240-a[0],a[1]]):p;};Ras.poly(g,pts(5),'#f8a040');Ras.poly(g,pts(2.5),'#d82838');Ras.poly(g,pts(0),'#0c0610');}if(k>.985)Ras.rect(g,0,0,240,216,'#0c0610');},
    /** the colour goes, then the picture is papered over */
    quiet(g,k){g.save();g.globalCompositeOperation='saturation';g.globalAlpha=clamp(k*2.4,0,1);g.fillStyle='#808080';g.fillRect(0,0,240,216);g.restore();const u=ease.inOut(clamp((k-.3)/.7,0,1))*116;if(u<=0)return;const edge=(x,s)=>{const a=vnoise(x*.09,s*7,5)*13+vnoise(x*.35,s*7,6)*5;return u*1.12-10+a;};for(const s of[0,1])for(const[o,c]of[[6,'#8c8c90'],[4,'#f4f4f0'],[0,'#cfcfcc']])for(let x=0;x<240;x+=2){const h=edge(x,s)+o;if(h>0)Ras.rect(g,x,s?216-h:0,2,h,c);}},
  };
  const SOLID={wild:'#141a28',trainer:'#141a28',boss:'#0c0610',quiet:'#cfcfcc'};
  function transition(kind,t,n){const fn=COVER[kind]||COVER.wild,k=t<=n?clamp(t/n,0,1):1-clamp((t-n)/n,0,1);X.save();X.scale(2,2);X.imageSmoothingEnabled=false;
    if(k>=1)Ras.rect(X,0,0,240,216,SOLID[kind]||SOLID.wild);
    else if(t<=n&&kind!=='quiet'){const intro=.3;if(k<intro){const p=(k/intro*2)%1;dim(X,(p<.5?.55:0)*(Opts.flash?1:.4),kind==='boss'?'#400818':'#fff8e0',216);}else fn(X,(k-intro)/(1-intro));}
    else fn(X,k);X.restore();}

  // What each burst sounds like: frame → name in audio.js. This file stays silent: the battle scene plays run.cues,
  // and for effects without cues the sound that has the same name as the effect.
  const CUES={
    burst_BEETLE:{1:'hum',18:'rumble',50:'quake',92:'roar',116:'explode'},burst_FLYING:{1:'hum',16:'wind',60:'gust',70:'thunder',96:'thunder',114:'explode'},
    burst_AQUATIC:{1:'hum',20:'rumble',54:'whoosh',84:'wind',104:'splash',108:'explode'},burst_MOLD:{1:'hum',24:'pop',36:'pop',46:'pop',58:'pop',70:'pop',80:'quake',112:'spores',114:'explode'},
    burst_VENOM:{1:'hum',14:'star',34:'star',54:'bell',82:'swarm',106:'whoosh',114:'explode'},burst_COSMIC:{1:'hum',18:'star',30:'star',48:'slam',56:'slam',64:'slam',72:'quake',80:'slam',87:'slam',94:'whoosh',99:'quake',106:'whoosh',120:'explode'},
    burst_king:{2:'hum',34:'roll',50:'crowd',104:'bell',126:'whoosh',138:'explode',150:'fanfare'},
  };

  return{
    /** Start an effect. Unknown names fall back to a dash of the right colour so nothing ever breaks. */
    play(fx,o={}){if(!FX[fx])console.warn('unknown move effect',fx);const r=new Run(FX[fx]||FX.dash,o);r.fx=fx;r.cues=CUES[fx];return r;},
    impact,num,transition,warm,ids:Object.keys(FX),
  };
})();
