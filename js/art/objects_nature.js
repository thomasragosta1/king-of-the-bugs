'use strict';
// ─────────────────────────────────────────────────────────────
// objects_nature.js — outdoor scenery: trees, flowers, mushrooms, rocks,
// water things, desert things, and the giant garden of chapter 10.
//
// Everything is drawn once with PixelForge (core/px.js) and cached.
//   themed({...})  recolours by World.map.theme
//   linked({...})  joins up with its neighbours (fences, hedges, walls)
// Shadows are painted last, behind the outlined sprite.
// ─────────────────────────────────────────────────────────────
(()=>{
const TAU=Math.PI*2;
/** Current map theme, or 'meadow' when drawn on a contact sheet. */
const theme=()=>World.map?World.map.theme:'meadow';
/** A themed object's art and size may read theme(). (Getter: sheets have no map.) */
const themed=d=>Object.defineProperty(d,'byTheme',{get:()=>!!World.map,enumerable:true});

// ── shared drawing helpers ───────────────────────────────────
const SHADOW='#1410324a';
/** Soft ground shadow, painted behind the finished sprite. */
const shade=(p,cx,cy,rx,ry)=>{p.behind=true;p.ell(cx,cy,rx,ry,SHADOW);p.behind=false;};
/** Outline, then shadow: the last call of every standing sprite. */
const done=(p,cx,cy,rx,ry)=>{p.outline();if(cx!==undefined)shade(p,cx,cy,rx,ry);};
/** Foliage ramp: cool deep shadows, fresh yellow-green lights (more hue shift than ramp()). */
const _leaf=new Map();
function leaves(hex){
  if(_leaf.has(hex))return _leaf.get(hex);const[h,s,l]=rgb2hsl(...hexRGB(hex));
  const to=(t,k)=>h+(((t-h+540)%360)-180)*k;
  const pale=l>.7?.5:0,glow=l<.45?.9:1.2; // pastels get gentle shadows; dark leaves get muted lights
  const r=[hslHex(to(230,.2),s*(1-pale),l*(.44+pale*.4)),hslHex(to(230,.1),s*(1-pale*.6),l*(.7+pale*.36)),hex,hslHex(to(62,.2),Math.min(1,s*glow),l+(1-l)*(l<.45?.16:.24)),hslHex(to(60,.36),Math.min(1,s*glow),l+(1-l)*(l<.45?.38:.55))];
  _leaf.set(hex,r);return r;
}
/** Filled ellipse with a leafy, scalloped edge. */
function scallop(p,x,y,rx,ry,c,rnd,bump=2){
  p.ell(x,y,rx-1,ry-1,c);const n=Math.max(5,Math.round((rx+ry)*Math.PI/(bump*3))),off=rnd()*TAU;
  for(let i=0;i<n;i++){const a=off+i/n*TAU;p.ell(x+Math.cos(a)*(rx-bump*.6),y+Math.sin(a)*(ry-bump*.6),bump,bump,c);}
}
/** A clump of leaves in 4 flat tones with leafy borders between them. lift 0..1 = how lit. */
function clump(p,x,y,rx,ry,r,rnd,lift=1){
  scallop(p,x,y,rx,ry,r[1],rnd);
  scallop(p,x-rx*.06,y-ry*.16,rx*.86,ry*.8,r[2],rnd,1.8);
  // light falls on separate tufts, not one shiny blob
  const tuft=(u,v,k,c)=>p.ell(x+rx*u,y+ry*v,rx*k,ry*k*.72,c);
  if(lift>.3){tuft(-.42,-.36,.27,r[3]);tuft(-.02,-.56,.25,r[3]);if(lift>.5){tuft(-.12,-.18,.2,r[3]);tuft(.34,-.36,.16,r[3]);}}
  if(lift>.7){tuft(-.46,-.44,.12,r[4]);tuft(-.06,-.64,.13,r[4]);}
}
/** Little leaf ticks: the few deliberate marks that say "leaves". */
function ticks(p,pts,c){p.clip();for(const[x,y]of pts){p.set(x,y,c);p.set(x+1,y+1,c);p.set(x+2,y,c);}p.unclip();}
/** Tree trunk with flared roots, bark lines and a shadow under the leaves. */
function trunk(p,x,y0,y1,w,r){
  const h=y1-y0;
  p.gpoly([[x-w,y0],[x+w,y0],[x+w*.9,y1-h*.35],[x+w*1.7,y1],[x-w*1.7,y1],[x-w*.9,y1-h*.35]],[r[0],r[1],r[2],r[2],r[3]],{from:[x-w,0],to:[x+w,0]});
  p.line(x-w*.2,y0+3,x-w*.3,y1-2,r[1]);p.line(x+w*.5,y0+4,x+w*.6,y1-3,r[0]);
  p.clip();p.rect(x-w*2,y0,w*4+1,3,r[0]);p.unclip();
}

// ── trees ────────────────────────────────────────────────────
/** Leaf and bark colours by theme. */
const TREE={
  meadow:['#4db24a','#97633a'],forest:['#2f8a4c','#7a4e34'],pond:['#6fae58','#8a6a48'],spore:['#4f8f98','#8d7a9c'],sky:['#ffa8d0','#d8a890'],
  honey:['#f0a828','#a8601c'],desert:['#9aa848','#a86c40'],city:['#4aa860','#8a6450'],neon:['#2f7a78','#5c4a6c'],micro:['#4aa83c','#6cbc48'],
  ant:['#a8944c','#7a4c30'],root:['#58e0cc','#5a4a78'],moon:['#a8b0e0','#8088a8'],
};
const treeRamps=()=>{const c=TREE[theme()]||TREE.city;return[leaves(c[0]),ramp(c[1])];};

/** Paint a list of clumps [x,y,rx,ry,lift] back to front. */
const canopy=(p,list,L,rnd)=>{for(const[x,y,rx,ry,l]of list)clump(p,x,y,rx,ry,L,rnd,l);};
/** One heart-shaped clover leaflet pointing along angle a, with its pale chevron. */
function leaflet(p,x,y,a,s,r,lit){
  const c=Math.cos(a),n=Math.sin(a),at=(u,v)=>[x+c*u-n*v,y+n*u+c*v],[tone,edge]=lit?[r[3],r[2]]:[r[2],r[1]];
  for(const v of[-.42,.42]){const[q,w]=at(s*1.05,s*v);p.ell(q,w,s*.62,s*.62,edge);}
  p.poly([at(0,0),at(s*.8,-s*.95),at(s*1.35,0),at(s*.8,s*.95)],edge);
  for(const v of[-.4,.4]){const[q,w]=at(s*1.02,s*v);p.ell(q,w,s*.42,s*.42,tone);}
  p.poly([at(s*.25,0),at(s*.8,-s*.7),at(s*1.2,0),at(s*.8,s*.7)],tone);
  const m=at(s*.95,0),l=at(s*.66,-s*.72),k=at(s*.66,s*.72);p.line(l[0],l[1],m[0],m[1],r[4]);p.line(k[0],k[1],m[0],m[1],r[4]);
  const e=at(s*1.35,0);p.line(x,y,e[0],e[1],edge);
}
/** A clover head seen at a tilt: n leaflets round a centre. */
function cloverHead(p,x,y,s,r,n=3,turn=-Math.PI/2){for(let i=0;i<n;i++){const a=turn+TAU*(i+.5)/n;leaflet(p,x,y,a,s,r,Math.sin(a)<.2);}p.ell(x,y,1,1,r[1]);}

const TREE_FORMS={
  /** Round and lush: the everyday tree. */
  round(p,v,L,B){
    trunk(p,16,30,42,3.2,B);
    canopy(p,[
      [[16,20,13,11,.6],[8,20,6.5,6.5,.5],[25,20,6,6.5,.2],[16,11,10,8.5,1]],
      [[16,21,12.5,10,.5],[23,15,7.5,7,.4],[9,15,8,7.5,.9],[16,9.5,8.5,7,1]],
      [[16,21,14,9.5,.5],[16,14,11,8,.8],[15,8,7,6,1]],
      [[15,20,12.5,11,.6],[24,19,6.5,7,.3],[13,12,9.5,8.5,1]],
    ][v],L,seeded(11+v*7));
    ticks(p,[[9,24],[20,25],[24,14],[14,17]],L[1]);ticks(p,[[7,18],[14,21],[21,9]],L[3]);
  },
  /** Taller and closer, for deep woods. */
  tall(p,v,L,B){
    trunk(p,17,36,48,3.6,B);
    canopy(p,[
      [[17,27,14,11,.4],[8,24,7,7,.5],[26,23,7,7,.3],[17,17,11.5,9,.6],[16,9,8.5,7,1]],
      [[17,28,13,10,.4],[25,20,7.5,8,.3],[10,19,8.5,8.5,.7],[18,10,9.5,8,1]],
      [[17,28,14.5,9.5,.4],[17,20,12,8.5,.5],[17,13,9.5,7.5,.7],[16,7.5,6.5,5.5,1]],
      [[16,26,13,12,.4],[25,25,7,8,.2],[12,15,9.5,9,.8],[20,10,8,7,1]],
    ][v],L,seeded(31+v*5));
    ticks(p,[[9,30],[21,31],[25,18],[13,22]],L[1]);ticks(p,[[6,24],[15,27],[22,13]],L[3]);
  },
  /** Weeping willow: a dome with curtains of hanging leaves. */
  willow(p,v,L,B){
    const rnd=seeded(5+v*13);trunk(p,20,22,43,3.6,B);p.limb([[20,26],[13,18]],2,1.4,B);p.limb([[21,25],[28,17]],2,1.4,B);
    // a frond is 4px wide, lit on its left, tapering to a point
    const frond=(x,y,n,lit)=>{for(let j=0;j<n;j++){const e=j>n-3,w=e?2:4;for(let i=0;i<w;i++)p.set(x+i+(e?1:0),y+j,i===w-1?L[1]:i===0&&lit?L[3]:e?L[1]:L[2]);if(j%5===3&&!e)p.set(x+1,y+j,L[1]);}};
    for(const[x,n,lit]of[[13,9,0],[24,8,0],[9,17,1],[28,16,0],[1,17,1],[5,22,1],[32,21,0],[35,15,0]])frond(x+(v&1&&x>12&&x<26?1:0),16,n+Math.floor(rnd()*4),lit);
    canopy(p,[[20,15,18,8.5,.4],[11,12.5,8.5,7,.7],[28,13,8.5,7,.4],[19,9,11,7.5,1]],L,rnd);
    ticks(p,[[7,17],[17,18],[29,17]],L[1]);
  },
  /** Something between a tree and a toadstool, dusted with glowing spores. */
  spore(p,v,L,B){
    const P=leaves(v&1?'#a070c8':'#7f66b8'),rnd=seeded(3+v*9);trunk(p,17,28,44,3.4,B);
    p.rect(12,33,4,1,B[4]);p.rect(18,37,3,1,B[4]);
    canopy(p,[[17,23,14,8.5,.3],[8,21,7,7,.5],[27,20,6.5,7,.3]],P,rnd);canopy(p,[[17,12,11.5,9,1],[24,15,6.5,6,.3]],L,rnd);
    p.clip();for(const[x,y]of[[9,24],[21,26],[27,18],[13,16],[20,8],[6,19]]){p.set(x,y,'#e8fff4');p.set(x+1,y,'#9ff0d8');p.set(x,y+1,'#9ff0d8');}p.unclip();
  },
  /** Candyfloss on a stick. */
  cloud(p,v,L,B){TREE_FORMS.round(p,v,v&1?leaves('#b8d8ff'):L,B);p.clip();for(const[x,y]of[[10,9],[22,16],[13,24]])p.set(x,y,'#ffffff');p.unclip();},
  /** Amber leaves, dripping. */
  honey(p,v,L,B){TREE_FORMS.round(p,v,L,B);for(const[x,y,n]of[[8,27,4],[14,30,6],[22,29,5]]){p.rect(x,y,2,n,'#f8c838');p.set(x,y+n,'#f8c838');p.set(x+1,y+n,'#e09018');p.set(x,y+1,'#fff0a0');}},
  /** Flat-topped acacia. */
  acacia(p,v,L,B){
    const d=v&1?-1:1,x=q=>20+(q-20)*d;p.limb([[x(20),43],[x(18),32],[x(22),22],[x(20),14]],2.8,1.8,B);p.limb([[x(20),28],[x(28),20]],1.8,1.2,B);p.limb([[x(19),30],[x(11),23]],1.6,1.1,B);p.rect(16,43,8,1,B[1]);
    canopy(p,[[x(29),18,8.5,4.5,.4],[x(11),21,7.5,4,.7],[x(20),12,14.5,6.5,1]],L,seeded(4+v));
  },
  /** A tidy lollipop in a stone planter. */
  trimmed(p,v,L,B){
    p.grect(12,24,4,14,[B[1],B[2],B[2],B[3]],{horiz:true});p.rect(12,24,4,3,B[0]);
    const S=ramp('#c4bfc8');p.grect(6,36,17,7,[S[1],S[2],S[2],S[3]]);p.rect(5,35,19,2,S[4]);p.rect(8,34,13,1,'#5a4038');
    if(v&1){clump(p,14.5,21,9,7.5,L,seeded(8),.6);clump(p,14.5,10,7,6.5,L,seeded(9),1);}else clump(p,14.5,14.5,11.5,11,L,seeded(6),1);
    if(theme()==='neon'){p.clip();const c=['#ff70c8','#70f0ff','#ffe870'];for(let i=0;i<9;i++)p.rect(5+(i*7)%19,6+(i*5)%19,1,1,c[i%3]);p.unclip();}
  },
  /** Bug-sized chapter: clover and grass stalks as tall as oaks. */
  stalk(p,v,L,B){
    const lean=[1,-2,2,-1][v];p.limb([[19,63],[18+lean,44],[19-lean,20]],2.4,1.7,B);p.line(18,60,17+lean,44,B[4]);
    if(v===1){p.limb([[20,60],[26,50],[29,44]],1.5,.9,B);cloverHead(p,28,42,5,L,3,-1.1);}
    if(v===2){p.poly([[17,62],[6,44],[3,28],[10,42],[19,58]],L[2]);p.line(5,33,16,58,L[4]);}
    if(v===3){p.poly([[21,62],[30,46],[35,28],[33,46],[23,62]],L[2]);p.line(33,36,22,60,L[3]);}
    cloverHead(p,19-lean,17,9.5,L,v===3?4:3,v===3?0:-Math.PI/2+[0,.25,-.2,0][v]);
  },
  /** A root pillar in the nest, wrapped in rootlets. */
  root(p,v,L,B){
    p.limb([[16,1],[17-v,14],[13+v,28],[15,42]],6,5,B);for(const l of[[[12,32],[7,39],[2,43]],[[18,34],[23,40],[28,43]],[[18,8],[23,4],[27,1]],[[13,7],[8,3],[4,1]]])p.limb(l,2.8,1.2,B);
    p.clip();for(const y of[6,13,20,27,34])p.curve(8,y,15,y+4,23,y-1,B[1]);p.line(12,6,11,28,B[4]);p.unclip();p.limb([[20,16],[24,20],[23,26]],1,.6,L);p.limb([[9,20],[6,24],[7,29]],1,.6,L);p.ell(23,27,1,1,L[4]);p.ell(7,30,1,1,L[4]);
  },
  /** Coral of light: Mother's threads standing up into the air. */
  mycelium(p,v,L,B){
    const rnd=seeded(20+v*3),r=[B[2],L[1],L[2],L[3],L[4]];
    const grow=(x,y,a,n,w)=>{const x1=x+Math.cos(a)*n,y1=y+Math.sin(a)*n;p.limb([[x,y],[x1,y1]],w,w*.7,r);if(n<5.5){p.ell(Math.round(x1),Math.round(y1),.9,.9,'#f0fff8');return;}grow(x1,y1,a-.35-rnd()*.3,n*.74,w*.7);grow(x1,y1,a+.35+rnd()*.3,n*.74,w*.7);};
    grow(16,43,-Math.PI/2+(v-1.5)*.06,12.5,2.8);p.limb([[16,42],[8,43]],1.8,1,r);p.limb([[16,42],[24,43]],1.8,1,r);
  },
  /** Moon rock spire with a crystal heart. */
  spire(p,v,L,B){
    const r=ramp('#a4a8c0');p.gpoly([[6,43],[9,24],[13,8+v*2],[18,3+v],[21,14],[25,30],[27,43]],r,{from:[8,20],to:[26,26]});p.poly([[13,8+v*2],[18,3+v],[17,20],[13,42],[9,42],[10,24]],r[3]);p.line(17,20,20,42,r[1]);
    p.poly([[15,24],[18,20],[21,25],[18,32]],'#a8c8ff');p.line(16,24,18,21,'#ffffff');
  },
};
/** theme → [form, width, height, shadow half-width] */
const TREE_FORM={forest:['tall',34,50,12],pond:['willow',40,46,13],spore:['spore',34,46,11],sky:['cloud',32,44,11],honey:['honey',32,44,11],desert:['acacia',40,46,12],city:['trimmed',29,45,11],
  neon:['trimmed',29,45,11],micro:['stalk',38,66,7],ant:['root',31,45,13],root:['mycelium',32,46,10],moon:['spire',32,45,12],meadow:['round',32,44,11]};
const treeForm=()=>TREE_FORM[theme()]||TREE_FORM.city;
defObj('tree',themed({w:1,h:1,variants:4,size:()=>{const f=treeForm();return[f[1],f[2]];},
  art(p,o,v){const[L,B]=treeRamps(),f=treeForm();TREE_FORMS[f[0]](p,v,L,B);done(p,p.w/2,p.h-3,f[3],3);}}));

/** The landmark oak: huge roots, a knot hole, a rope swing (swing:false to leave it off). */
defObj('bigtree',themed({w:3,h:2,size:[80,90],art(p,o){
  const[L,B]=treeRamps(),rnd=seeded(77);
  for(const[a,b]of[[[[30,66],[20,78],[10,86]],[[34,70],[28,82],[24,88]]],[[[50,66],[60,78],[70,86]],[[46,70],[52,82],[56,88]]]])for(const l of[a,b])p.limb(l,5,2.2,B);
  p.gpoly([[27,40],[53,40],[51,60],[57,78],[60,85],[52,83],[46,87],[39,83],[33,87],[28,83],[20,85],[23,78],[29,60]],[B[0],B[1],B[2],B[2],B[3]],{from:[25,0],to:[56,0]});
  p.limb([[33,50],[18,40]],4,3,B);p.limb([[48,50],[64,42]],4,3,B);
  p.clip();for(const[x,y,q,z]of[[32,50,31,80],[37,62,36,84],[44,50,45,66],[49,54,50,80]])p.line(x,y,q,z,B[1]);p.line(34,68,33,82,B[4]);p.unclip();
  p.ell(41,61,4.5,5.5,B[1]);p.ell(41,61.5,3.2,4.2,B[0]);p.curve(37,57,41,53,45,57,B[4]);p.rect(39,61,1,2,'#ffe890');p.rect(43,61,1,2,'#ffe890');
  if(o.swing!==false){p.line(62,46,62,72,'#c8a060');p.line(70,46,70,72,'#c8a060');p.rect(59,72,14,2,'#d89850');p.rect(59,74,14,1,'#8a5428');}
  canopy(p,[[40,36,34,14,.3],[13,33,12,12,.5],[67,33,12,12,.2],[25,25,17,14,.6],[56,24,17,14,.4],[40,30,14,10,.6],[40,14,19,13,1]],L,rnd);
  ticks(p,[[20,41],[34,44],[50,43],[64,40],[60,28],[33,20],[47,24],[12,38]],L[1]);ticks(p,[[8,28],[20,31],[38,34],[53,33],[63,20],[48,9],[28,12]],L[3]);
  p.outline();shade(p,40,86,33,4);
}}));

/** One jagged skirt of a pine. */
function pineTier(p,cx,y,w,h,r){
  const pts=[[cx,y]],n=5;for(let i=0;i<=n;i++){const u=1-2*i/n;pts.push([cx+w*u,y+h-Math.abs(u)*2.5]);if(i<n)pts.push([cx+w*(u-1/n),y+h-4.5]);}
  p.poly(pts,r[1]);const lit=pts.map(([a,b])=>[cx-1+(a-cx)*.82,b-2.4]);p.poly(lit,r[2]);
  p.poly([[cx-1,y+1],[cx-w*.72,y+h-4],[cx-w*.42,y+h-6],[cx-w*.3,y+h-3.5],[cx-1,y+h*.45]],r[3]);
}
defObj('pine',themed({w:1,h:1,variants:3,size:[30,54],art(p,o,v){
  const t=theme(),r=leaves({forest:'#2c7a54',pond:'#4a8f64',spore:'#6a68a8',sky:'#80d0c8',city:'#3a8a64',neon:'#2c6a78'}[t]||'#3a9258'),B=treeRamps()[1];
  trunk(p,15,42,52,2.4,B);const T=[[30,13.5,16],[21,12,15],[12,9.5,13],[4,6.5,11]],k=[1,.92,1.05][v];
  for(const[y,w,h]of T)pineTier(p,15,y+(v===1?2:0),w*k,h,r);p.set(14,6+(v===1?2:0),r[4]);p.set(11,18,r[4]);p.set(9,27,r[4]);p.set(7,37,r[4]);
  done(p,15,51,10,2.6);
}}));

/** Round fruit with a leaf and a shine. */
function fruit(p,x,y,r,c){p.ball(x,y,r,r,c);p.set(x-r*.4,y-r*.5,'#ffffff');p.set(x,y-r-.4,'#5a3a20');p.set(x+1,y-r-.4,'#7ad050');}
/** The monarch's jade lantern: thread, gold seam, gold dots. */
function cocoonArt(p,x,y){
  p.line(x,y-5,x,y,'#f4f4e8');const J=ramp('#5ccb9c');p.ball(x,y+4,3.4,4.4,J);p.ball(x,y+7.5,2.2,3,J);p.rect(x-3,y+2,7,1,'#f8d850');p.set(x-1,y+6,'#f8d850');p.set(x+1,y+7,'#f8d850');p.set(x-1,y+9,'#f8d850');p.set(x-2,y+4,'#d8fff0');p.set(x-1,y-1,'#3a2a20');p.set(x,y-1,'#3a2a20');}
/** fruit:'#hex', cocoon:true. The world shakes it while o.hurt is set. */
defObj('fruittree',themed({w:2,h:1,variants:2,label:'Shake',size:[46,54],art(p,o,v){
  const[L,B]=treeRamps();trunk(p,23,36,52,4,B);p.limb([[24,40],[34,33]],2.4,1.6,B);
  canopy(p,[[23,27,19,11,.5],[10,24,8.5,8.5,.7],[37,24,8,8.5,.3],[23,14,14,11,1]].map(c=>v?[45-c[0],...c.slice(1)]:c),L,seeded(41+v));
  ticks(p,[[16,33],[28,34],[38,28],[20,22]],L[1]);ticks(p,[[7,22],[19,29],[31,12]],L[3]);
  for(const[x,y]of[[11,27],[21,31],[33,27],[29,18],[16,15]])fruit(p,x,y,2.7,o.fruit||'#e8485c');
  if(o.cocoon)cocoonArt(p,35,40);
  done(p,23,50,16,3);
}}));

// ── dead wood ────────────────────────────────────────────────
/** Cut wood seen end on. */
function rings(p,cx,cy,rx,ry,r){p.ell(cx,cy,rx,ry,r[3]);p.ring(cx,cy,rx,ry,r[4]);p.ring(cx,cy,rx*.62,ry*.62,r[2]);p.ell(cx,cy,rx*.22,ry*.22,r[2]);}
const WOOD='#8f5f3a',PALE='#d9a765';
defObj('stump',themed({w:1,h:1,variants:3,size:[24,22],art(p,o,v){
  const B=ramp(theme()==='meadow'?WOOD:mixHex(WOOD,treeRamps()[1][2],.5)),W=ramp(PALE);
  p.limb([[7,14],[3,18]],2.4,1.4,B);p.limb([[17,14],[21,18]],2.4,1.4,B);p.limb([[12,15],[13,19]],2.6,1.6,B);
  p.gpoly([[4,8],[20,8],[19,17],[5,17]],[B[0],B[1],B[2],B[2],B[3]],{from:[4,0],to:[20,0]});p.line(9,11,9,17,B[1]);p.line(15,11,15,17,B[0]);
  rings(p,12,7.5,8,4.2,W);p.line(12,7,18,5,W[1]);
  if(v===1){p.limb([[8,7],[7,3]],.6,.5,'#58b048');p.ell(5,2.5,2,1,'#6cc850');p.ell(9,2,2,1,'#8ce060');}
  if(v===2)toadstool(p,19,17,3.4,'#e8703c');
  done(p,12,18,11,3);
}}));
/** A log lying left to right; moss 0..1. */
function logArt(p,moss){
  const B=ramp(WOOD),W=ramp(PALE);
  p.limb([[31,9],[36,3]],2.2,1.8,B);p.ell(36.5,2.6,1.8,1.4,W[3]);
  p.limb([[8,13],[46,13]],7,6.6,[B[0],B[1],B[2],B[2],B[3]]);
  p.clip();for(const[x,y,n]of[[14,9,9],[27,8,7],[38,10,9],[18,14,10],[33,15,8],[12,18,8],[25,18,10],[41,16,6]]){p.line(x,y,x+n,y,B[1]);p.set(x+1,y-1,B[4]);}p.unclip();
  if(moss){const G=leaves('#5cae44');for(const[x,w]of[[17,7],[28,8],[41,5]]){scallop(p,x,7.5,w,3,G[1],seeded(x),1.5);scallop(p,x-1,6.4,w-1.5,1.8,G[2],seeded(x+1),1.2);p.rect(x-4,5,3,1,G[4]);}for(const[x,n]of[[14,4],[21,6],[30,5],[43,4]])p.line(x,9,x,9+n,G[1]);
    p.ell(8,13,3.8,6.6,W[2]);p.ell(8,13,2.6,5.2,B[0]);p.ell(7.6,14.5,1.8,3.2,'#241418');}
  else rings(p,8,13,3.8,6.6,W);
}
defObj('log',{w:3,h:1,size:[54,24],art(p){logArt(p,0);done(p,27,20,24,3);}});
defObj('log_mossy',{w:3,h:1,size:[54,28],art(p){p.at(0,4);logArt(p,1);toadstool(p,34,19,4,'#f09a48');toadstool(p,39,21,3,'#f09a48');toadstool(p,22,8,3,'#e8dcc0');p.at();done(p,27,24,24,3);}});
/** A small toadstool standing at (x,y). */
function toadstool(p,x,y,s,c,spots){
  const r=ramp(c),S=ramp('#f0e4cc');p.limb([[x,y],[x,y-s*1.2]],Math.max(.9,s*.34),Math.max(.8,s*.28),[S[1],S[2],S[3],S[3],S[4]]);
  p.rect(x-s*.6,y-s*1.15,s*1.2+1,1,S[1]);
  const top=y-s*1.35;for(let j=0;j<=s;j++){const w=Math.sqrt(Math.max(0,1-(j/s)*(j/s)))*(s+.2);p.rect(Math.round(x-w),Math.round(top-j),Math.round(x+w)-Math.round(x-w)+1,1,j<s*.3?r[1]:j<s*.65?r[2]:r[3]);}
  p.rect(x-s*.5,top-s*.7,Math.max(1,s*.4),1,r[4]);
  if(spots){p.clip();for(const[u,v]of[[-.6,.25],[.25,.6],[.7,.15],[-.1,.1]]){p.set(x+u*s,top-v*s,'#fff8ec');if(s>4)p.rect(x+u*s,top-v*s,2,1,'#fff8ec');}p.unclip();}
}

// ── bushes, rocks ────────────────────────────────────────────
/** berry:true or '#hex' */
defObj('bush',themed({w:1,h:1,variants:3,size:[24,21],art(p,o,v){
  const L=treeRamps()[0];
  canopy(p,[[[12,12,9.5,5.5,.4],[12,9,7,5.5,1]],[[7,12,5.5,5,.8],[16,11,6,6,1],[12,14,8,3.5,.3]],[[16,12,6,5,.4],[8,10.5,6.5,6.5,1],[13,14,8,3.5,.3]]][v],L,seeded(60+v));
  if(o.berry){const c=o.berry===true?'#e84858':o.berry;for(const[x,y]of[[6,12],[11,14],[17,13],[14,8],[9,8]]){const r=ramp(c);p.rect(x,y,2,2,r[2]);p.set(x+1,y+1,r[1]);p.set(x,y,r[4]);}}
  done(p,12,17,10,2.4);
}}));
/** Stone colour by theme. */
const STONE={meadow:'#a8a19c',forest:'#8e958e',pond:'#929c98',spore:'#8f84ac',sky:'#dcd4f4',honey:'#d49c44',desert:'#c88c5c',city:'#a2a6b4',neon:'#6c6a94',micro:'#aca498',ant:'#a07454',root:'#62588a',moon:'#b4b6cc'};
const stone=()=>ramp(STONE[theme()]||'#a4a4ac');
/** A chiselled stone filling the box (x,y,w,h): top plane lit, right side dark. */
function chisel(p,x,y,w,h,r,k=0){
  const P=pts=>pts.map(([u,v])=>[x+u*w,y+v*h]);
  const S=k?[[0,1],[.02,.55],[.2,.16],[.52,0],[.84,.12],[1,.5],[.98,1]]:[[0,1],[0,.6],[.12,.25],[.4,.02],[.7,0],[.95,.35],[1,1]];
  p.poly(P(S),r[2]);
  p.poly(P(k?[[.02,.55],[.2,.16],[.52,0],[.84,.12],[.62,.4],[.3,.52]]:[[0,.6],[.12,.25],[.4,.02],[.7,0],[.6,.36],[.22,.5]]),r[3]);
  p.poly(P(k?[[.84,.12],[1,.5],[.98,1],[.66,1],[.62,.4]]:[[.7,0],[.95,.35],[1,1],[.62,1],[.6,.36]]),r[1]);
  const a=P(k?[[.2,.18],[.5,.04],[.62,.4],[.3,.52]]:[[.14,.27],[.4,.05],[.6,.36],[.22,.5]]);p.line(a[0][0],a[0][1],a[1][0],a[1][1],r[4]);
  p.clip();p.rect(x-1,y+h-1.5,w+2,2,r[0]);p.unclip();
}
defObj('rock',themed({w:1,h:1,variants:3,size:[22,20],art(p,o,v){
  const r=stone();
  if(v===0){chisel(p,3,4,16,13,r);p.line(8,11,10,14,r[1]);}
  if(v===1){chisel(p,8,3,12,14,r,1);chisel(p,2,10,9,7,r);}
  if(v===2){chisel(p,2,6,17,11,r,1);p.clip();const G=leaves('#6cb84c');for(const[x,y,w]of[[4,8,5],[8,6,6],[13,7,4]]){p.rect(x,y,w,2,G[2]);p.rect(x,y,w-2,1,G[3]);p.rect(x+1,y+2,w-2,1,G[1]);}p.unclip();}
  done(p,11,17,10,2.4);
}}));
defObj('boulder',themed({w:2,h:2,variants:2,size:[40,40],art(p,o,v){
  const r=stone();chisel(p,4,5,31,31,r,v);
  p.path([[13,20],[16,25],[14,31]],r[1]);p.path([[26,18],[29,24],[27,29]],r[0]);p.path([[16,25],[20,27]],r[1]);p.rect(9,24,3,1,r[3]);p.rect(20,31,4,1,r[3]);
  if(!/moon|desert|root/.test(theme())){const G=leaves('#66b04a');p.clip();for(const[x,y,w]of v?[[18,5,7],[14,7,9],[12,9,5]]:[[16,5,8],[12,7,10],[10,9,5]]){p.rect(x,y,w,2,G[2]);p.rect(x+1,y-1,w-3,1,G[3]);p.rect(x+1,y+2,w-3,1,G[1]);}p.line(14,10,14,13,G[1]);p.unclip();}
  chisel(p,28,28,9,9,r,1);done(p,20,36,18,3.2);
}}));

// ── fences and hedges: they look at their neighbours ─────────
const UP=1,RIGHT=2,DOWN=4,LEFT=8,_near=new WeakMap();
/** Which sides touch another object of the same kind (or the edge of the map). */
function sides(o){
  if(o._sides!==undefined)return o._sides;let ix=_near.get(World.objs);
  if(!ix){ix=new Set();for(const q of World.objs)if(q.def.tile)for(let j=0;j<q.h;j++)for(let i=0;i<q.w;i++)ix.add(q.type+(q.x+i)+','+(q.y+j));_near.set(World.objs,ix);}
  const has=(x,y)=>!World.inside(x,y)||ix.has(o.type+x+','+y);
  return o._sides=(has(o.x,o.y-1)?UP:0)|(has(o.x+1,o.y)?RIGHT:0)|(has(o.x,o.y+1)?DOWN:0)|(has(o.x-1,o.y)?LEFT:0);
}
/** Register an object that joins up: tile(p,o,seed,frame,sides). On contact sheets it shows a middle piece. */
function defLinked(id,d){
  const C=new Map();d.art=(p,o,s,f)=>d.tile(p,o,s,f,o.v?UP|DOWN:LEFT|RIGHT);
  const draw=(g,x,y,t,o)=>{
    const n=d.frames||1,f=n>1?Math.floor(t/(60/(d.fps||4))+o.seed)%n:0,v=d.variants?o.seed%d.variants:0,m=sides(o),k=[theme(),m,v,f,o.o.c,o.o.v,o.o.picket,o.o.flower].join('|');
    let im=C.get(k);if(!im){const p=new Px(d.size[0],d.size[1]);d.tile(p,o.o,v,f,m);C.set(k,im=p.canvas());}
    g.drawImage(im,Math.round(x+(o.w*TS-im.width)/2),Math.round(y-im.height));};
  Object.defineProperty(d,'draw',{get:()=>World.map?draw:undefined,enumerable:true});return defObj(id,d);
}
/** c:'#hex' paint, picket:true pointed white boards, v:true forces a vertical run. */
defLinked('fence',{w:1,h:1,size:[16,24],tile(p,o,s,f,m){
  const r=ramp(o.c||(o.picket?'#ece6d8':mixHex(THEMES[theme()].planks,'#e8b070',.35)));if(o.v)m|=UP|DOWN;
  const rail=(x,w)=>{for(const y of[11,16]){p.rect(x,y,w,1,r[3]);p.rect(x,y+1,w,1,r[2]);p.rect(x,y+2,w,1,r[1]);}};
  if(m&UP){p.rect(6,0,4,12,r[2]);p.rect(6,0,1,12,r[3]);p.rect(9,0,1,12,r[1]);}
  if(m&DOWN){p.rect(6,12,4,12,r[2]);p.rect(6,12,1,12,r[3]);p.rect(9,12,1,12,r[1]);}
  if(m&LEFT)rail(0,7);if(m&RIGHT)rail(9,7);
  const board=(x,y,w)=>{p.rect(x,y+2,w,21-y,r[2]);p.rect(x,y+2,1,21-y,r[4]);p.rect(x+w-1,y+2,1,21-y,r[1]);p.rect(x+1,y,w-2,2,r[3]);p.rect(x,y+1,1,1,r[3]);p.rect(x,22,w,1,r[0]);};
  if(o.picket){if(m&LEFT)board(1,9,3);if(m&RIGHT)board(12,9,3);board(6,7,4);}
  else{board(5,6,6);p.rect(6,12,1,1,r[0]);p.rect(6,17,1,1,r[0]);p.rect(8,14,1,3,r[1]);}
  p.outline();p.behind=true;p.rect(m&LEFT?0:3,22,(m&RIGHT?16:14)-(m&LEFT?0:3),2,SHADOW);p.behind=false;
}});
/** flower:'#hex' dots it with blooms. */
defLinked('hedge',{w:1,h:1,variants:4,size:[16,25],tile(p,o,v,f,m){
  const L=treeRamps()[0],x0=m&LEFT?0:1,x1=m&RIGHT?16:15,y0=m&UP?0:2,y1=m&DOWN?25:23,rnd=seeded(v+3);
  p.rect(x0,y0,x1-x0,y1-y0,L[2]);
  if(!(m&DOWN)){p.rect(x0,14,x1-x0,9,L[1]);for(let x=-1;x<16;x+=4)p.clip().ell(x+1.5,14,2,1.6,L[2]).unclip();p.clip();p.rect(x0,21,x1-x0,2,L[0]);for(const x of[2,7,12]){p.rect(x+(v&1),18,2,1,L[2]);p.set(x+2,20,L[2]);}p.unclip();}
  if(!(m&UP)){p.rect(x0,y0,x1-x0,2,L[3]);for(let x=0;x<16;x+=4)p.clip().ell(x+1.5,y0+2,1.5,1,L[3]).unclip();}
  p.clip();for(let i=0;i<4;i++){const x=1+(i&1)*8+rnd()*4,y=5+(i>>1)*5+rnd()*2;p.set(x,y,L[3]);p.set(x+1,y+1,L[1]);p.set(x+2,y,L[3]);p.set(x+1,y-1,L[4]);}
  if(!(m&LEFT))p.rect(x0,3,1,18,L[3]);if(!(m&RIGHT))p.rect(x1-1,3,1,20,L[1]);p.unclip();
  if(o.flower)for(let i=0;i<3;i++){const x=2+((i*5+v*3)%11),y=6+i*5,r=ramp(o.flower);p.rect(x,y,3,1,r[3]);p.rect(x+1,y-1,1,3,r[2]);p.set(x+1,y,'#fff4b0');}
  // round off the free corners
  for(const[a,b,cx,cy]of[[UP,LEFT,x0,y0],[UP,RIGHT,x1-1,y0],[DOWN,LEFT,x0,y1-1],[DOWN,RIGHT,x1-1,y1-1]])if(!(m&a)&&!(m&b)){const dx=cx<8?1:-1,dy=cy<12?1:-1;p.set(cx,cy,null);p.set(cx+dx,cy,null);p.set(cx,cy+dy,null);}
  p.outline();if(!(m&DOWN)){p.behind=true;p.rect(x0,23,x1-x0,2,SHADOW);p.behind=false;}
}});

// ── water's edge ─────────────────────────────────────────────
/** Sway offset for a 4-frame breeze loop. */
const SWAY=[0,1,0,-1];
/** A single grass blade, curved to its tip, 2px at the base. */
function blade(p,x,y,h,lean,r,lit){const c=lit?r[3]:r[2];p.curve(x+1,y,x+1+lean*.2,y-h*.6,x+lean,y-h+1,r[1]);p.curve(x,y,x+lean*.2,y-h*.6,x+lean,y-h,c);p.rect(x,y-h*.35,2,h*.35,c);p.rect(x+1,y-h*.35,1,h*.35,r[1]);}
defObj('reeds',themed({w:1,h:1,variants:3,frames:4,fps:2,size:[24,34],art(p,o,v,f){
  const r=leaves(mixHex(THEMES[theme()].tall,'#a8c850',.45)),w=SWAY[f];
  for(const[x,h,l,k]of[[[5,20,-4,0],[9,28,-1,1],[17,22,4,0],[13,30,2,0],[7,14,-3,1],[15,17,3,1],[11,20,0,1]],[[6,25,-3,1],[11,31,1,0],[16,25,4,0],[9,18,-3,0],[14,20,2,1],[18,14,3,1]],[[4,16,-3,0],[8,24,-3,1],[12,29,-1,0],[16,30,3,0],[10,17,0,1],[18,18,3,1],[14,13,1,1]]][v])blade(p,x,32,h,l+w,r,k);
  done(p,12,31,9,2.2);
}}));
defObj('cattail',themed({w:1,h:1,variants:2,frames:4,fps:2,size:[24,40],art(p,o,v,f){
  const r=leaves(mixHex(THEMES[theme()].tall,'#a8c850',.4)),b=ramp('#8a4f2c'),w=SWAY[f];
  for(const[x,h,l,k]of[[4,20,-3,0],[18,22,4,0],[8,16,-3,1],[15,15,3,1]])blade(p,v?22-x:x,38,h,(v?-l:l)+w,r,k);
  for(const[x,h,l]of v?[[8,30,-2],[14,25,2]]:[[11,33,0],[16,27,2],[6,24,-2]]){const tx=x+l+w,ty=38-h;p.curve(x,38,x+l*.3,38-h*.5,tx,ty,r[2]);p.line(tx,ty-3,tx,ty,r[3]);p.ball(tx,ty+4,1.6,4.2,b);p.set(tx-1,ty+2,b[4]);p.set(tx-1,ty+3,b[4]);}
  done(p,12,37,9,2.2);
}}));
/** A lily pad with its notch at angle a. */
function pad(p,x,y,rx,ry,a,r){
  p.ell(x,y+1,rx,ry,r[0]);p.ell(x,y,rx,ry,r[2]);p.ell(x-1,y-.6,rx*.72,ry*.66,r[3]);
  const c=Math.cos(a),n=Math.sin(a)*ry/rx;for(let i=0;i<6;i++){const b=a+.9+i*.88;p.line(x,y,x+Math.cos(b)*rx*.8,y+Math.sin(b)*ry*.8,r[2]);}
  p.poly([[x-c,y-n],[x+Math.cos(a-.28)*rx*1.4,y+Math.sin(a-.28)*ry*1.5],[x+Math.cos(a+.28)*rx*1.4,y+Math.sin(a+.28)*ry*1.5]],null);
}
const padRamp=()=>leaves({spore:'#5a9c88',sky:'#80d8b8',neon:'#3a8c78',root:'#48b8a0'}[theme()]||'#52b050');
defObj('lilypad',themed({w:1,h:1,flat:true,solid:false,variants:4,size:[20,16],art(p,o,v){const r=padRamp();
  if(v===0)pad(p,10,8,7.5,5,.6,r);if(v===1)pad(p,10,8,7,4.6,2.5,r);if(v===2){pad(p,6,6,4.6,3.2,.3,r);pad(p,14,11,4,2.8,3.6,r);}if(v===3){pad(p,11,9,6.5,4.4,5.4,r);pad(p,4,4,2.6,1.8,1,r);}
  p.outline();}}));
defObj('lilyflower',themed({w:1,h:1,flat:true,solid:false,variants:2,size:[20,18],art(p,o,v){
  const r=padRamp(),c=ramp(o.color||(v?'#f8f0f8':'#f48cb8'));pad(p,10,11,7.5,5,v?2.6:.5,r);
  const x=9,y=8,pt=(u,h,w,t)=>p.poly([[x,y+3],[x+u-w,y-h*.45],[x+u,y-h],[x+u+w,y-h*.45],[x+1,y+3]],t);
  pt(-6,1.5,1.5,c[1]);pt(6,1.5,1.5,c[1]);pt(-3.6,5,1.8,c[2]);pt(4,5,1.8,c[2]);pt(0,7,2.2,c[3]);p.rect(x-3,y+1,8,2,c[2]);p.rect(x-2,y,5,2,c[3]);p.line(x,y-5,x,y-1,c[4]);p.rect(x,y,2,1,'#f8d048');p.outline();
}}));

// ── flowers ──────────────────────────────────────────────────
/** A stem with a pair of leaves. */
function stem(p,x,y0,y1,lean,r){p.curve(x,y1,x,(y0+y1)/2,x+lean,y0,r[2]);p.curve(x+1,y1,x+1,(y0+y1)/2,x+1+lean,y0,r[1]);const y=lerp(y0,y1,.6);p.poly([[x,y+2],[x-6,y-2],[x-3,y-3],[x,y]],r[3]);p.poly([[x+1,y+4],[x+7,y],[x+5,y-1],[x+1,y+2]],r[2]);}
/** A daisy face: n petals round a disc. */
function daisy(p,x,y,R,n,c,disc){
  for(let k=0;k<2;k++)for(let i=0;i<n;i++){const a=TAU*(i+(k?0:.5))/n,q=k?R*.66:R*.74,sx=Math.cos(a)*q,sy=Math.sin(a)*q;p.ell(x+sx,y+sy,R*.33,R*.33,k?(sx+sy<R*.2?c[3]:c[2]):c[1]);}
  p.ball(x,y,R*.4,R*.4,disc);
}
const STEM=leaves('#4ca048');
/** color:'#hex' */
defObj('bigflower',{w:1,h:1,variants:4,frames:4,fps:2,size:[22,32],art(p,o,v,f){
  const c=ramp(o.color||['#f0708c','#f8f4ec','#f0a030','#a878e8'][v]);stem(p,10,11,29,SWAY[f],STEM);daisy(p,10+SWAY[f],10,8.5,8,c,v===2?'#8a4828':'#f8c838');done(p,11,29,7,2);}});
defObj('sunflower',{w:1,h:1,variants:2,frames:4,fps:2,size:[24,42],art(p,o,v,f){
  const c=ramp(o.color||'#f8c020'),w=SWAY[f],x=11+w,y=v?13:11;stem(p,11,y,39,w,STEM);daisy(p,x,y,10,12,c,'#7a4424');p.set(x-2,y-1,'#c88848');p.set(x,y-2,'#c88848');p.set(x+1,y+1,'#4c2818');p.set(x-1,y+2,'#4c2818');done(p,12,39,7,2);}});
/** One tulip head. */
function tulipHead(p,x,y,c){p.poly([[x-3,y-3],[x-1.5,y-1],[x,y-4],[x+2.5,y-1],[x+4,y-3],[x+4,y+2],[x+2,y+4],[x-1,y+4],[x-3,y+2]],c[2]);p.rect(x-3,y-2,1,4,c[3]);p.rect(x-1,y-2,2,5,c[3]);p.set(x-1,y-2,c[4]);p.rect(x+3,y-1,1,3,c[1]);p.rect(x-1,y+3,3,1,c[1]);}
/** color:'#hex' */
defObj('tulip',{w:1,h:1,variants:4,frames:4,fps:2,size:[16,26],art(p,o,v,f){
  const c=ramp(o.color||['#f05068','#f8c838','#f088c0','#a468e0'][v]);p.poly([[7,24],[1,15],[2,11],[6,17],[8,24]],STEM[2]);p.line(2,13,6,21,STEM[3]);p.poly([[8,24],[13,17],[14,13],[11,18],[8,23]],STEM[1]);p.curve(7,24,7,16,7+SWAY[f],10,STEM[2]);p.curve(8,24,8,16,8+SWAY[f],10,STEM[1]);tulipHead(p,7+SWAY[f],6,c);done(p,8,23,6,1.8);}});
/** A little stone-edged garden bed. color:'#hex' plants it all one colour. */
defObj('flowerbed',{w:2,h:1,variants:3,size:[36,24],art(p,o,v){
  const S=ramp('#b8b0a8');p.grect(2,9,31,12,ramp('#7a5238'));
  const C=o.color?[o.color,mixHex(o.color,'#ffffff',.35)]:[['#f05868','#f8d048'],['#f090c8','#f8f4ec'],['#8c78f0','#f8a040']][v];
  const bloom=(x,y,c)=>{const r=ramp(c);p.rect(x,y+3,1,3,STEM[1]);p.set(x-1,y+4,STEM[2]);p.set(x+1,y+3,STEM[3]);p.rect(x-1,y,3,1,r[3]);p.rect(x-1,y+1,3,1,r[2]);p.rect(x,y-1,1,1,r[4]);p.rect(x,y+2,1,1,r[1]);p.set(x,y+1,'#fff2a0');};
  for(let i=0;i<7;i++){p.ell(4+i*4.6,11,2.2,1.6,STEM[1]);bloom(4+i*4.6,5+(i&1),C[(i+1)&1]);}for(let i=0;i<6;i++){p.ell(6+i*4.8,15,2.4,1.6,STEM[2]);bloom(6+i*4.8,10+(i&1),C[i&1]);}
  for(let i=0;i<8;i++){const x=1+i*4.1;p.rect(x,17+(i&1?0:0),4,4,S[2]);p.rect(x,17,3,1,S[4]);p.rect(x+3,17,1,4,S[0]);p.rect(x,20,4,1,S[1]);}
  done(p,18,21,16,2);
}});
})();
