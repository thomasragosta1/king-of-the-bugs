'use strict';
// ─────────────────────────────────────────────────────────────
// dive_art.js — how the places under water are painted (js/world/dive.js). Every picture is painted once and kept.
//   DiveArt.sky(L) back(L) far(L) floor(L) murk(L) bank(L)   the pictures of one place, 240 pixels wide, drawn at double size
//   DiveArt.air(L,g,y,top)                                   everything above the surface y, for a picture that shows more of it
//   DiveArt.under(L,g,x0,y,w)                                what is below bank, when the picture shows you from further away (diveland.js)
//   DiveArt.plant(kind,h,seed)                               one plant, swayed in slices by the scene
//   DiveArt.F                                                a fast brush for big shapes: rows of pixels, no shading
// The places themselves (LOOKS) are in dive_places.js, the neighbors in dive_guests.js. diveLook(water) in js/world/divelife.js says which place it is.
//
// A look: {deep, tones, …}
//   deep    pixels from the surface to the bottom, 640 to 900         tones  nine colors, top to bottom
//   sky     three colors of the air, above(p,L,h) paints what stands in it (without it: hills)
//   hang    (p,L,H) what goes down from the surface: posts, boats, roots. It moves with the water, so it can touch the surface
//   mid     (p,L,H,k,F) the one thing you know this water by, halfway down, a little in the distance and in its own colors. k(color,y): that color with some of the water at row y in it
//   far     (p,L,H) shapes in the distance. Both paint with SHADE, and SHADE turns into the color of the water at that depth: a little darker than what is behind it
//   side    the wall on your side ('earth' if there is nothing), both:true: on the other side, too. bank: its color
//   lie     (p,L,H,k) what is lying on the bottom. k(color,q) mixes it into the water     mud: color of the bottom
//   stand   what you stand on: 'grass' if there is nothing (STANDS)      open: there is water under it, not earth
//   weeds   [kind, how many]          spots: where they stand, 0 to 480, from the first on: never in front of what lies there
//   leaf     colors for them, if they aren't the usual green
//   sun     color of the sunbeams, null: none            lamp: two colors for SHADE[4] and SHADE[5]: things that glow
//   murk    how dark it gets at the edges down there      specks: color of what floats about, null: none
//   guard   who doesn't want you there, top: who sits on the surface (GUARDS in js/world/divelife.js), or null
//   feel    what you notice in your thumb: more or less of one number of the dive than elsewhere. gap: how far apart they swim, need: how long the big ones think about it, life: how long a crumb lasts, sink: how fast it goes down when it hangs
//   dry     no water at all: a hole in the sand, or the edge of a cloud. No waves, no bubbles, no sunbeams, no duck
// New place = new entry. Look at it with a sheet, top, middle and bottom.
// ─────────────────────────────────────────────────────────────
/** 0 a little darker than the water, 1 darker, 2 darkest, 3 lighter (an edge in the light), 4 and 5: L.lamp */
const SHADE=['#010000','#020000','#030000','#040000','#050000','#060000'];
const DiveArt={
  _c:{},_l:{},_seen:[],now:null,
  im(k,w,h,f){return this._c[k]||(this._c[k]=pxCanvas(w,h,f));},
  /** A picture that belongs to one place. Those of the last three places are kept: four of them are as big as a phone */
  of(L,k,w,h,f){const c=this._l[L.id]||(this._l[L.id]={});return c[k]||(c[k]=pxCanvas(w,h,f));},
  /** This is where we are now */
  at(L){this.now=L;const S=this._seen,i=S.indexOf(L.id);if(i>=0)S.splice(i,1);S.push(L.id);while(S.length>3)delete this._l[S.shift()];return L;},
  UP:150,   // canvas pixels of air above the surface

  // ── the brush ──
  F:{
    row(p,y,a,b,c){y=Math.round(y);if(y<0||y>=p.h)return;a=Math.max(0,Math.round(a));b=Math.min(p.w,Math.round(b));if(b>a)p.d.fill(c32(c),y*p.w+a,y*p.w+b);},
    rect(p,x,y,w,h,c){for(let j=0;j<h;j++)this.row(p,y+j,x,x+w,c);},
    ell(p,x,y,rx,ry,c){for(let j=Math.floor(y-ry);j<=y+ry;j++){const q=1-(j-y)*(j-y)/(ry*ry);if(q>0){const r=rx*Math.sqrt(q);this.row(p,j,x-r,x+r,c);}}},
    /** The lower half of one */
    bowl(p,x,y,rx,ry,c){for(let j=0;j<=ry;j++){const r=rx*Math.sqrt(1-j*j/(ry*ry+.01));this.row(p,y+j,x-r,x+r,c);}},
    /** …and the upper half */
    dome(p,x,y,rx,ry,c){for(let j=0;j<=ry;j++){const r=rx*Math.sqrt(1-j*j/(ry*ry+.01));this.row(p,y-j,x-r,x+r,c);}},
    poly(p,P,c){let a=1e9,b=-1e9;for(const q of P){a=Math.min(a,q[1]);b=Math.max(b,q[1]);}for(let y=Math.max(0,Math.ceil(a));y<=Math.min(p.h-1,b);y++){const X_=[];for(let i=0,j=P.length-1;i<P.length;j=i++){const[u,v]=P[i],[s,t]=P[j];if((v>y)!==(t>y))X_.push(u+(y-v)/(t-v)*(s-u));}X_.sort((m,n)=>m-n);for(let i=0;i+1<X_.length;i+=2)this.row(p,y,X_[i],X_[i+1]+1,c);}},
    /** Something that goes up from x0,y0 to x1,y1, a bit bent, w0 wide at the foot and w1 at the top. lit, dark: its left and right edge */
    stem(p,x0,y0,x1,y1,bend,w0,w1,c,lit,dark){const n=Math.max(1,y0-y1);for(let y=Math.max(0,Math.round(y1));y<=Math.min(p.h-1,y0);y++){const t=(y0-y)/n,x=lerp(x0,x1,t)+Math.sin(t*Math.PI)*bend,w=lerp(w0,w1,t)/2;this.row(p,y,x-w,x+w+.6,c);if(lit)this.row(p,y,x-w,x-w+1,lit);if(dark)this.row(p,y,x+w-.4,x+w+.6,dark);}},
    line(p,x0,y0,x1,y1,c,w=1){const n=Math.max(1,Math.ceil(Math.max(Math.abs(x1-x0),Math.abs(y1-y0))));for(let i=0;i<=n;i++)this.rect(p,lerp(x0,x1,i/n)-w/2,lerp(y0,y1,i/n)-w/2,w,w,c);},
    /** A line that hangs through in the middle */
    sag(p,x0,y0,x1,y1,s,c,w=1){let a=x0,b=y0;for(let i=1;i<=12;i++){const t=i/12,x=lerp(x0,x1,t),y=lerp(y0,y1,t)+Math.sin(t*Math.PI)*s;this.line(p,a,b,x,y,c,w);a=x;b=y;}},
    /** All of these inks become water: see SHADE */
    ink(p,L,from=0,to=1){const d=p.d,w=p.w,H=p.h,g=L.lamp||['#ffffff','#ffffff'],C=new Uint32Array(7);for(let y=Math.round(H*from);y<Math.round(H*to);y++){let t=null;for(let i=y*w,e=i+w;i<e;i++){const v=d[i]&0xffffff;if(!v||v>6)continue;
      if(t===null){t=DiveArt.tone(L,y,H);const q=y/H*.1+.12;[mixHex(t,'#000814',.13),mixHex(t,'#000814',.24),mixHex(t,'#000814',.36),mixHex(t,'#ffffff',.14),mixHex(g[0],t,q),mixHex(g[1],t,q)].forEach((c,n)=>C[n+1]=c32(c));}d[i]=C[v];}}},
  },
  /** The color of the water at one row of a picture h high */
  tone(L,y,h){const n=L.tones.length-1,t=Math.pow(clamp(y/h,0,1),.82)*n,i=Math.min(n-1,t|0);return mixHex(L.tones[i],L.tones[i+1],t-i);},

  // ── the pictures of a place ──
  // The big ones are painted in steps. back(L) and so on give you the picture, however much of it is still missing. warm(L) is the list of steps, for one per frame
  back(L){return this.big(L,'back');},sky(L){return this.big(L,'sky');},far(L){return this.big(L,'far');},floor(L){return this.big(L,'floor');},murk(L){return this.big(L,'murk');},
  big(L,k){const c=this._l[L.id]||(this._l[L.id]={});while(!c[k])this.step(L,k);return c[k];},
  step(L,k){const c=this._l[L.id]||(this._l[L.id]={});if(c[k])return;const B=this.BIG[k],j=c['_'+k]||(c['_'+k]={i:0,p:new Px(B.w,B.h(L))});B.steps[j.i++].call(this,j.p,L,L.deep/2,this.F);if(j.i===B.steps.length){c[k]=j.p.canvas();delete c['_'+k];}},
  warm(L){const out=[];for(const k of['back','sky','floor','far','murk'])this.BIG[k].steps.forEach(()=>out.push(()=>this.step(L,k)));out.push(()=>this.bank(L));return out;},
  BIG:{
    /** One big sheet of water: bands of color with a dithered seam, darker and darker. Then what hangs down into it */
    back:{w:240,h:L=>L.deep/2+40,steps:[
      ...[0,1,2,3].map(i=>function(p,L){this.water(p,L,p.h*i>>2,p.h*(i+1)>>2);}),
      (p,L,H)=>{if(L.hang)L.hang(p,L,H);},(p,L,H,F)=>{if(L.hang)F.ink(p,L,0,.5);},(p,L,H,F)=>{if(L.hang)F.ink(p,L,.5,1);}]},
    /** The air, and what stands in it. The surface is its lower edge */
    sky:{w:240,h:()=>DiveArt.UP/2,steps:[(p,L,H,F)=>{const h=p.h;L.sky.forEach((c,i)=>F.rect(p,0,Math.round(h*i/3.4),240,h,c));(L.above||PLACES.hills)(p,L,h);
      if(!L.dry){F.rect(p,0,h-4,240,4,mixHex(L.tones[1],'#ffffff',.35));for(let i=0;i<26;i++)F.rect(p,hash2(i,3)*240,h-4+(i%3),6+hash2(i,4)*12,1,i&1?mixHex(L.tones[0],'#ffffff',.7):L.tones[1]);}}]},
    /** What stands in the distance: only shapes. Nothing in the first fifty rows, because this picture is slower than the water and would stick out of it */
    far:{w:240,h:L=>L.deep/2+40,steps:[(p,L)=>(L.far||PLACES.stalks)(p,L,p.h),(p,L,H,F)=>F.ink(p,L,0,.5),(p,L,H,F)=>F.ink(p,L,.5,1),(p,L,H,F)=>{if(L.mid)L.mid(p,L,H,(c,y,a=.34)=>mixHex(c,DiveArt.tone(L,y,p.h),a),F);p.d.fill(0,0,50*240);for(let y=50;y<66;y++)for(let x=0;x<240;x++)if((y-50)/16<BAYER[((y&3)<<2)|(x&3)])p.d[y*240+x]=0;}]},
    /** The walls, the bottom, and what lies on it. Transparent everywhere else */
    floor:{w:240,h:L=>L.deep/2+40,steps:[
      function(p,L,H){if(L.side!==null)(WALLS[L.side||'earth'])(p,L,H,this.dim(L),0);},
      function(p,L,H){if(!L.both)return;const q=new Px(90,p.h);(WALLS[L.side||'earth'])(q,L,H,this.dim(L),1);for(let y=0;y<p.h;y++)for(let x=0;x<90;x++){const v=q.d[y*90+x];if(v>>>24)p.d[y*240+239-x]=v;}},
      function(p,L,H,F){const k=this.dim(L),c=ramp(L.mud).map(q=>k(q));if(L.bed)L.bed(p,L,H,k);else for(let x=0;x<240;x++){const a=Math.round(this.bed(x,H));F.rect(p,x,a,1,60,c[2]);F.rect(p,x,a,1,2,c[4]);F.rect(p,x,a+2,1,2,c[3]);if(x%7===3)F.rect(p,x,a+7+x%5,3,1,c[1]);}},
      function(p,L){if(L.stones===null)return;const k=this.dim(L),R=seeded(L.deep+L.murk*100),n=(L.stones||['#8a8c98','#7c7868']).map(c=>ramp(k(c))),H=L.deep/2;for(let i=0;i<11;i++){const x=8+i*22+R()*8,r=2.4+R()*4.6;p.ball(x,H+8-vnoise(x/30,1,2)*4+R()*7,r*1.5,r,n[i&1],{dither:.3});}},
      function(p,L,H){if(L.lie)L.lie(p,L,H,this.dim(L));}]},
    /** Darker toward the edges, for down there. One picture, 120×108, blown up */
    murk:{w:120,h:()=>108,steps:[(p,L)=>{const[r,g,b]=hexRGB(L.tones[8]),c=((b<<16)|(g<<8)|r)>>>0;for(let y=0;y<108;y++)for(let x=0;x<120;x++){const u=(x-60)/74,v=(y-50)/64,a=(Math.sqrt(u*u+v*v)-.42)*1.5;if(a<=0)continue;const q=Math.floor(a*9+BAYER[((y&3)<<2)|(x&3)]*.9)/9;p.d[y*120+x]=((Math.min(1,q)*255<<24)|c)>>>0;}}]},
  },
  water(p,L,y0,y1){const C=L.tones.map(c32),n=C.length-1,h=p.h,d=p.d,N=new Float64Array(32),B=BAYER;for(let y=y0;y<y1;y++){const t=Math.pow(y/h,.82)*n,i=Math.min(n-1,t|0),a=C[i],b=C[i+1],q=t-i,k=(y&3)<<2,o=y*240;
      if(q<.08){d.fill(a,o,o+240);continue;}if(q>.92&&i<n-1){d.fill(b,o,o+240);continue;}
      for(let x=0;x<=30;x++)N[x]=(vnoise(x*8/34,y/12,3)-.5)*.5;for(let x=0;x<240;x++){const u=x>>3,v=N[u]+(N[u+1]-N[u])*(x&7)/8;d[o+x]=(q+v-.5)/.34+.5>B[k|(x&3)]?b:a;}}},
  /** Colors down there: (c,q) mixes c with the dark of the bottom */
  dim:L=>(c,q=.42)=>mixHex(c,L.tones[8],q*(L.haze===undefined?1:L.haze)),
  /** Five tones of the ground you stand on, for the walls: ramp() makes sand orange in the dark */
  earth:L=>[mixHex(mixHex(L.bank,L.tones[7],.62),'#000000',.16),mixHex(L.bank,L.tones[5],.52),mixHex(L.bank,L.tones[4],.3),mixHex(L.bank,L.tones[3],.08),mixHex(L.bank,'#ffffff',.3)],
  /** How high the bottom is at one column of the picture. d.floorAt in dive.js says the same */
  bed:(x,H)=>H-3-vnoise(x/30,1,2)*9-(x<60?(60-x)*.24:0)-(x>190?(x-190)*.3:0),
  /** The air from top down to the surface y, twice as wide: from -480 to 480. Trunks, blades and walls go on straight up where the picture ends */
  air(L,g,y,top){const im=this.sky(L),h=y-this.UP-top;for(const s of[1,-1]){g.save();g.scale(s,1);if(h>0)g.drawImage(im,0,0,240,1,0,top,GW,h+2);g.drawImage(im,0,y-this.UP,GW,this.UP);g.restore();}},
  /** What is under your feet when you stand at the surface y and the picture shows more of your side: earth from x0 on, w wide. Under a dock or a pencil (open) there is water, and posts. Before bank */
  under(L,g,x0,y,w){if(!L.open){g.fillStyle=ramp(L.bank)[2];g.fillRect(x0,y+30,w,GH);return;}g.drawImage(this.back(L),0,0,240,110,-GW,y,GW,220);if(L.stand!=='dock')return;
    const c=ramp(L.dock||'#a86c44');for(const x of[-212,-92,28,140])[[0,16,1],[0,4,2],[12,4,0]].forEach(([a,b,i])=>{g.fillStyle=c[i];g.fillRect(x+a,y+20,b,GH);});},
  /** What you stand on: 96 wide, its ground line at y=8 */
  bank(L){return this.of(L,'bank',96,34,p=>(STANDS[L.stand||'grass'])(p,L));},

  // ── what grows ──
  plant(kind,h,s,L=this.now||LOOKS.pond){return this.of(L,kind+h+'.'+s,kind==='lily'?56:kind==='blade'?44:30,h,p=>(PLANTS[kind]||PLANTS.ribbon)(p,h,s,L.leaf||PLANTS.green,L));},
  /** Sways a plant whose foot is at x,y: in slices, and the top moves most */
  sway(g,im,x,y,t,amp=6,z=2){const n=Math.ceil(im.height/14),w=im.width*z;for(let i=0;i<n;i++){const v=i*14,h=Math.min(14,im.height-v),k=1-v/im.height;g.drawImage(im,0,v,im.width,h,Math.round(x-w/2+Math.sin(t*.022+v*.03)*amp*k*k),Math.round(y-(im.height-v)*z),w,h*z);}},

  // ── the crumb: 5 a whole one … 1 the last bite ──
  crumb(k){return this.im('crumb'+k,24,24,p=>{p.ball(12,12,9.6,9,ramp('#d8944c'),{dither:.4});p.ell(9.4,8.6,5,3.4,'#f0bc7c');for(const[x,y,r]of[[8,9,1.7],[15,8,1.5],[11,15,1.8],[17,14,1.5],[6.5,14,1.2],[13,11,1]]){p.ell(x,y,r,r,'#5a3018');p.set(x-.5,y-.6,'#8c5430');}
      for(const[x,y,r]of[[21,6,5],[20,18,6],[4,20,6],[3,7,5]].slice(0,5-k))p.ell(x,y,r,r,null);if(k<2)p.ell(18,12,3.6,5,null);p.outline();});},
  /** Air in the water. In a dry hole it's sand, and at the edge of a cloud a bit of cloud */
  bubble(r){const L=this.now;if(L&&L.dry)return this.of(L,'dust'+r,r*2+2,r*2+2,p=>{const b=L.side==='cloud'?['#d8d4f8','#ffffff']:[mixHex(L.bank,L.tones[4],.45),L.bank];p.ell(r+.8,r+1,r*.8,r*.7,b[0]);p.ell(r+.4,r+.4,r*.6,r*.5,b[1]);});return this.im('bub'+r,r*2+2,r*2+2,p=>{p.ring(r+.5,r+.5,r,r,'#d8f8ffd0');p.ell(r-.6,r-.6,r*.3,r*.26,'#ffffff');});},
  /** The bubble that a diving bell spider lives in */
  bell(){return this.im('bell',56,50,p=>{p.ell(28,26,26,23,'#c8f0f840');p.ring(28,26,26,23,'#e8fcffc0',1.6);p.ring(28,26,24,21,'#a0dcf080',1.4);p.ell(16,14,6,4,'#ffffffd0');p.ell(12,22,2,2.6,'#ffffffa0');p.curve(38,43,48,38,50,26,'#ffffff90',1.6);for(let i=0;i<5;i++)p.line(8+i*10,3+Math.abs(i-2)*3,28+(i-2)*2,-4,'#f0f8f880');});},
  /** The thumb that shows how, until you have done it once */
  thumb(){return this.im('thumb',22,26,p=>{const s=ramp('#ffd8b8');p.ball(11,10,8.6,9,s);p.rect(4,12,15,14,s[3]);p.rect(3,14,2,12,s[1]);p.ell(11,7,5.4,4.4,'#fff4ec');p.ring(11,7,5.4,4.4,'#f0b8a0');p.outline('#38304c');});},
};
/** kind:(p,h,s,colors): the foot at the bottom in the middle, 30 wide (a lily 56, a blade 44) */
const PLANTS={
  green:['#3c9850','#58b058','#2c8058','#6c9848','#4c9860'],
  ribbon(p,h,s,C){const R=seeded(s*7+h),H=h-1,F=DiveArt.F;for(let i=0;i<5;i++){const x=6+i*4.4,k=h*(.62+R()*.38),b=(R()-.5)*15,g=ramp(C[i%3]);F.stem(p,x,H,x+b,H-k+2,-b*.25,4.2,1.2,g[2],g[3],g[1]);}},
  kelp(p,h){const g=ramp('#a08430');p.limb([[15,h-1],[13,h*.6],[17,h*.3],[15,3]],1.3,.8,g);for(let y=6;y<h-6;y+=9){const d=(y/9|0)&1?1:-1,x=15+Math.sin(y*.04)*2;p.limb([[x,y],[x+d*6,y-3],[x+d*12,y+3]],2.4,.6,g);p.ball(x+d*2,y,1.8,1.8,ramp('#c8a848'));}},
  feather(p,h,s,C){const R=seeded(s*7+h),g=ramp([C[4]||C[0],C[3]||C[1],C[2]][s%3]),X_=y=>15+Math.sin(y*.05+s)*3;for(let y=h-1;y>2;y--)p.rect(X_(y),y,1,1,g[1]);for(let y=4;y<h;y+=5){const w=Math.min(11,3+y*.14)*(.85+R()*.3),x=X_(y);for(const d of[-1,1]){p.line(x,y,x+d*w,y-w*.5,g[3]);p.line(x,y+1,x+d*w*.8,y+1-w*.24,g[2]);}}},
  /** A water lily: the pad from below, and a stem all the way down */
  lily(p,h,s,C,L){const g=ramp(L.pad||'#6cbc50'),F=DiveArt.F;F.stem(p,28,h-1,28,6,(s*4%14)-7,2.4,2,mixHex(g[2],'#7c5040',.35),mixHex(g[3],'#a07050',.3));p.ell(28,5,26,4.4,'#a8506c');p.ell(28,3.6,26,3.4,g[2]);p.ell(26,3,22,2,g[3]);for(const a of[-20,-11,0,11,20])p.line(28,5,28+a,8,'#c87088');},
  /** Cattails: only the stems are under water */
  reed(p,h,s,C){const g=ramp(C[3]||C[0]),R=seeded(s+h),F=DiveArt.F;for(let i=0;i<4;i++){const x=6+i*6,t=i===2?0:R()*h*.3;F.stem(p,x,h-1,x+(R()-.5)*7,t,0,3,2.2,g[2],g[4],g[1]);for(let y=h-12;y>t+8;y-=26+R()*9)F.rect(p,x-1.5,y,3,1,g[0]);}},
  /** Stalks with a small lamp on top. Fungi like these really do glow, only not under water */
  glow(p,h,s,C){const R=seeded(s*5+h),F=DiveArt.F,g=ramp('#8c78c0'),q=[['#7cf0e0','#e0fff8'],['#f0a0f0','#ffe8ff'],['#a0c8ff','#f0f8ff']];for(let i=0;i<4;i++){const x=6+i*6,k=h*(.45+R()*.52),b=(R()-.5)*8,[a,w]=q[(i+s)%3];F.stem(p,x,h-1,x+b,h-k+4,b*.5,2.4,1.2,g[2],g[3]);F.dome(p,x+b,h-k+5,4.6,4,a);F.row(p,h-k+2,x+b-2.4,x+b,w);F.row(p,h-k+3,x+b-3.4,x+b-1,w);F.row(p,h-k+6,x+b-3,x+b+3,mixHex(a,'#584894',.5));}},
  /** Threads of silk, each with a wave in it */
  silk(p,h,s){const R=seeded(s*3+h);for(let i=0;i<4;i++){const x=5+i*6.6,t=R()*h*.4,a=R()*6;for(let y=t;y<h;y++)p.set(x+Math.sin(y*.03+a)*3,y,(y+i*9)%23<8?'#ffffff':y%3?'#dce8ff':'#b8c8f0');}},
  /** A fern that somebody watered too much */
  fern(p,h,s,C){const g=ramp(C[1]),F=DiveArt.F;for(let q=0;q<3;q++){const b=(q-1)*9,k=h*(q===1?.96:.7);for(let i=0;i<k;i+=1){const t=i/k,x=15+b*t*t,y=h-1-i;p.set(x,y,g[1]);if(i%4===0&&i>6){const w=(1-t)*7+2;p.line(x,y,x-w,y-w*.7,g[3]);p.line(x,y,x+w,y-w*.6,g[2]);}}}},
  /** Fine hairs of a root. From the size of an ant they are as thick as ropes */
  hair(p,h,s){const R=seeded(s*9+h),F=DiveArt.F,g=ramp('#d8b890');for(let i=0;i<3;i++){const x=7+i*8,b=(R()-.5)*14;F.stem(p,x,h-1,x+b,h*R()*.35,b*.4,2.8,1.2,g[2],g[3],g[1]);}},
  /** One blade of grass, seen by somebody small */
  blade(p,h,s,C){const g=ramp(C[s%3]),F=DiveArt.F,b=s&1?7:-7;F.stem(p,22,h-1,22+b,2,b*.5,20,5,g[2],g[3],g[1]);for(const[d,c]of[[-6,g[1]],[0,g[3]],[1,g[4]],[6,g[1]]])F.stem(p,22+d,h-1,22+b+d*.2,8,b*.5,1,1,c);},
  /** Mushrooms that grew into the water */
  shroom(p,h,s){const F=DiveArt.F,R=seeded(s*4+h),a=ramp(['#e07858','#e8b060','#c890c8'][s%3]),w=ramp('#e8dcc0');for(const[x,k,r]of[[9,h*(.5+R()*.2),7],[20,h*(.8+R()*.18),9]]){F.stem(p,x,h-1,x+2,h-k+4,2,5,3.4,w[2],w[3],w[1]);F.dome(p,x+2,h-k+6,r,6,a[2]);F.dome(p,x+1,h-k+5,r*.7,4,a[3]);F.row(p,h-k+7,x+2-r+1,x+1+r,w[1]);p.rect(x-1,h-k+2,2,1,'#fff4e0');p.rect(x+5,h-k+4,2,1,'#fff4e0');}},
};
