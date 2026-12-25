'use strict';
// ─────────────────────────────────────────────────────────────
// objects_cosmos.js — the last places in the story: Mother and her roots,
// the Moon, the Universal Depot (a post office the size of a county) and the
// courtroom. Painting tools come from objects_weird.js (window.WEIRD_KIT);
// thing(), seats and rails are explained at the top of that file.
//
// Everything that shines keeps its brightest pixels near-white, so it still
// glows after the map's darkness has been multiplied on top of it.
// ─────────────────────────────────────────────────────────────
(()=>{
const{TAU,mix,thing,shade,done,halo,dim,twinkle,drum,box,plate,tint,TINY,BOLD,txtW,txt,scrawl,badge,SHADOW,WOOD,DARKWOOD,IRON,BRASS,STONE,PAPER_R,HULL,NAVY,GOLD,MINT}=window.WEIRD_KIT;

// ══ 1. SHARED COLOURS AND TOOLS ═══════════════════════════════
/** Mother's own colours, the same as her portrait: pink cap, cream flesh, mint light. */
const CAP=['#6c3480','#a058a4','#d884bc','#f4acd0','#ffd0e4','#fff0f8'],FLESH=['#8c6ca8','#c8a4c8','#f0d4d4','#fff0e0','#fffcf4'],GLOW=['#187878','#38b8a8','#78ecd0','#c8fff0','#ffffff'],WARM=['#d86c90','#f8a488','#ffd088','#fff0b4','#fffdf0'];
const BARKR=['#241a3c','#3c2c5c','#5c4680','#8068a4','#a890c4'];
/** Smooth curve through points (Catmull-Rom), as a list of points for limb() or path(). */
function bend(pts,n=6){const out=[];for(let i=0;i<pts.length-1;i++){const a=pts[Math.max(0,i-1)],b=pts[i],c=pts[i+1],d=pts[Math.min(pts.length-1,i+2)];for(let k=0;k<n;k++){const t=k/n,q=j=>.5*(2*b[j]+(c[j]-a[j])*t+(2*a[j]-5*b[j]+4*c[j]-d[j])*t*t+(3*b[j]-a[j]-3*c[j]+d[j])*t*t*t);out.push([q(0),q(1)]);}}out.push(pts[pts.length-1]);return out;}
/** A thread of mycelium with a bead of light travelling along it. u: 0..1 where the bead is (undefined = none). */
function vein(p,pts,u,o={}){const r=o.r||GLOW,L=bend(pts,o.n||6);if(o.bed!==false)p.path(L.map(([x,y])=>[x,y+1]),o.bed||'#241a3c');p.path(L,r[o.dim?0:1]);if(u===undefined)return;const n=L.length,at=u*(n-1);for(let i=0;i<n;i++){const d=Math.abs(i-at);if(d<2.4)p.set(L[i][0],L[i][1],r[d<.8?4:d<1.6?3:2]);if(i&&d<1.4)p.line(L[i-1][0],L[i-1][1],L[i][0],L[i][1],r[d<.8?4:3]);}}
/** Little toadstool: the family likeness, any size. c: cap ramp, g: gill/light ramp */
function toad(p,x,y,s,c,o={}){const h=o.h||s*1.5,st=o.stem||FLESH,g=o.g||GLOW,lean=o.lean||0,tx=x+lean;
  p.limb([[x,y],[x+lean*.3,y-h*.5],[tx,y-h]],Math.max(.7,s*.34),Math.max(.6,s*.24),st);
  p.ell(tx,y-h,s,Math.max(1,s*.36),g[2]);p.ell(tx,y-h+Math.max(.5,s*.12),s*.66,Math.max(.6,s*.24),g[3]);
  for(let yy=Math.floor(-s*.95);yy<=0;yy++)for(let xx=-Math.ceil(s);xx<=Math.ceil(s);xx++){const u=xx/(s+.3),v=yy/(s*.95+.3);if(u*u+v*v>1)continue;const k=(-u*.5-v*.8+Math.sqrt(1-u*u-v*v)*.35)*.5+.42,i=Math.max(0,Math.min(c.length-1,Math.floor(k*c.length)));p.set(tx+xx,y-h+yy-(1-u*u>.4?0:0),c[i]);}
  if(s>3)for(const[a,b,q]of[[-.45,-.42,.2],[.2,-.62,.22],[.55,-.22,.16]])p.ell(tx+a*s,y-h+b*s,q*s,q*s*.8,o.spot||'#fffbe8');}

// ══ 2. UNDERROOT AND THE HEART ════════════════════════════════
// MOTHER. She is asleep, she is enormous and she is pleased you came. The cap
// breathes, light runs from the hollow in her lap out through her gills, and
// the hollow is the size of a child, because that is what she kept in it.
// Stand between the front roots (columns 5–7 of the bottom row) to talk to her.
const MUM={W:232,H:204,cx:115.5,rim:92};
function mumStem(p,lift){const{cx,rim}=MUM;
  for(let y=rim-lift;y<196;y++){const t=Math.max(0,(y-rim)/104),hw=29+Math.sin(t*3)*1.4*(lift/2)+t*t*18+Math.pow(t,6)*24;
    for(let x=Math.ceil(cx-hw);x<=cx+hw;x++){const u=(x-cx)/hw,fib=Math.sin(u*13+Math.sin(y*.05+u*3)*.9);let k=u<-.86?2:u<-.3?4:u<.34?3:u<.74?2:1;
      if(t>.42&&fib>.93&&k>1)k--;let c=FLESH[k];if(y<rim+16-lift)c=mix(c,WARM[3],(rim+16-lift-y)/22);if(t>.62)c=mix(c,'#c090d0',(t-.62)*.7*(u>0?1.2:.7));p.set(x,y,c);}}}
/** A root as thick as a bus: lit from the top left, lilac towards the tip, mint threads at the end. */
function mumRoot(p,pts,r0,r1){const L=bend(pts,8);p.limb(L,r0,r1,FLESH);const n=L.length;p.clip();for(let i=0;i<n;i++){const t=i/(n-1);if(t<.35)continue;const R=lerp(r0,r1,t)+1.4;for(let y=Math.floor(L[i][1]-R);y<=L[i][1]+R;y++)for(let x=Math.floor(L[i][0]-R);x<=L[i][0]+R;x++)if(!seenRoot.has(y*500+x)&&Math.hypot(x-L[i][0],y-L[i][1])<=R){seenRoot.add(y*500+x);tint(p,x,y,'#8c60b0',(t-.35)*.62);}}p.unclip();}
let seenRoot=new Set();
/** The hollow she kept you in: heart-shaped if you look at it long enough. g 0..3 brightness */
function mumHollow(p,x,y,g){const h=(a,b,s)=>{const X=a/s/1.12,Y=-b/s+.22,q=X*X+Y*Y-1;return q*q*q-X*X*Y*Y*Y*1.1<=0;};
  for(let j=-20;j<=20;j++)for(let i=-24;i<=24;i++){if(h(i,j,17.6))p.set(x+i,y+j,'#a86c94');}
  for(let j=-20;j<=20;j++)for(let i=-24;i<=24;i++){if(h(i,j-.6,15.6))p.set(x+i,y+j,'#7c3468');}
  const T=[['#e8788c','#ffb088','#ffdc98','#fff4c8'],['#f08890','#ffbc88','#ffe4a0','#fff8d4'],['#f89890','#ffc890','#ffecb0','#fffce4'],['#ffa898','#ffd49c','#fff2c0','#ffffff']][g];
  for(const[s,k,dy]of[[14.2,0,-.8],[11.4,1,.4],[8.4,2,1.6],[5+g*.5,3,2.4]])for(let j=-20;j<=20;j++)for(let i=-24;i<=24;i++)if(h(i,j-dy,s))p.set(x+i,y+j,T[k]);
  // a bed of silk, still with the dent in it
  p.ell(x,y+11,10,3.4,'#fff8f0');p.ell(x,y+10,8,2,'#ffe4cc');p.line(x-9,y+12,x-4,y+13,'#f0c0c0');p.line(x+3,y+13,x+8,y+12,'#f0c0c0');}
thing('heart_mother',{w:13,h:9,size:[MUM.W,MUM.H],frames:6,fps:3,zoff:64,
  solid:['#############','#############','#############','#############','#############','....#####....','...#######...','..#########..','..###...###..'],
  light:[{x:104,y:-104,r:176,c:'#ffc0d8',a:.95},{x:104,y:-100,r:120,c:'#fff0c0',a:.8},{x:104,y:-26,r:70,c:'#ffd898',a:1},{x:26,y:-24,r:56,c:'#70e8d0',a:.7},{x:182,y:-24,r:56,c:'#70e8d0',a:.7}],
  live(p,o,f){},
  paint(p){},
  art:undefined});
OBJ.heart_mother.art=(p,o,seed,f)=>{const{cx,rim}=MUM,L=[0,0,1,2,2,1][f],G=[1,2,3,3,2,1][f],ph=f/6*TAU,Y=rim-L,rx=100,ry=79;seenRoot=new Set();
  // ── roots, back to front ──
  const R=[[[[90,170],[66,172],[44,166],[22,170]],9,2.4],[[[142,170],[166,172],[188,166],[210,170]],9,2.4],[[[92,178],[70,186],[50,182],[30,190]],10,2.6],[[[140,178],[162,186],[182,182],[202,190]],10,2.6]];
  for(const[a,r0,r1]of R)mumRoot(p,a,r0,r1);
  mumStem(p,L);
  mumRoot(p,[[88,162],[80,178],[82,190],[64,196]],10,4);mumRoot(p,[[143,162],[151,178],[149,190],[167,196]],10,4);
  mumHollow(p,cx,176,G);
  // two roots round it, like arms
  mumRoot(p,[[84,158],[82,176],[92,190],[106,195]],7.4,3.6);mumRoot(p,[[147,158],[149,176],[139,190],[125,195]],7.4,3.6);
  p.outline('auto',{k:.42});
  // ── the veil she wears like a shawl ──
  const vy=147-(L>1?1:0);for(let x=-45;x<=45;x++){const u=x/45.4,e=Math.sqrt(1-u*u),top=vy-3+e*3,sc=Math.abs(Math.sin((x+45)*TAU/2/9)),bot=vy+4+e*9+sc*3.4;for(let y=Math.round(top);y<=bot;y++){const j=y-top,fold=Math.sin(x*.7);let c=u<-.5?'#ffffff':u<.35?'#fff4f4':u<.7?'#f0d4e8':'#d4acd4';if(j<2)c='#ffffff';else if(fold<-.55)c=mix(c,'#c090d0',.32);if(y>=bot-1)c=j<3?c:'#c8fff0';p.set(cx+x,y,c);}
    if(sc>.93&&e>.3)p.set(cx+x,Math.round(bot-4),'#b070b8');}
  for(let i=0;i<10;i++){const x=-40.5+i*9,e=Math.sqrt(1-(x/45.4)**2);const y=vy+8+e*9+3;p.set(cx+x,y,GLOW[(i+f)%3===0?4:2]);p.set(cx+x,y+1,GLOW[(i+f)%3===0?3:1]);}
  // ── her face ──
  const fy=122-(L>1?1:0),ink='#6a3c6c';for(const s of[-1,1]){for(let i=-5;i<=5;i++){const y=fy+3-Math.round(i*i/8);p.set(cx+s*12+i,y,ink);if(Math.abs(i)<5)p.set(cx+s*12+i,y+1,ink);}p.set(cx+s*18,fy-1,ink);p.ell(cx+s*20,fy+9,4,2.2,'#f8a4b8');p.ell(cx+s*20-.6,fy+8.4,2,1,'#ffc4cc');}
  p.set(cx-3.5,fy+11,'#a84c74');p.rect(cx-2.5,fy+12,6,1,'#a84c74');p.set(cx+3.5,fy+11,'#a84c74');
  // ── gills: light running outwards ──
  const gy=Y+3,gr=20;for(let y=gy-gr;y<=gy+gr;y++)for(let x=0;x<p.w;x++){const a=(x-cx)/(rx-1),b=(y-gy)/gr,d=Math.hypot(a,b);if(d>1)continue;if(b>0&&Math.abs(x-cx)<29.5&&y>gy+Math.sqrt(Math.max(0,1-((x-cx)/30)**2))*5)continue;
    const an=Math.atan2(b,a)/TAU*92,n=Math.floor(an),q=an-n,w=Math.sin(d*9-ph);let k=d<.42?3:d<.68?2.4:d<.88?1.7:1;k+=w*.55;if(q<.34)k-=1.3;else if(n%2&&d>.55)k-=.45;if(d>.955)k=.4;p.set(x,y,WARM[Math.max(0,Math.min(4,Math.round(k)))]);}
  // ── the cap ──
  for(let y=Y-ry;y<=Y+4;y++)for(let x=0;x<p.w;x++){const u=(x-cx)/(rx+.3),e=Math.sqrt(Math.max(0,1-u*u));if(Math.abs(u)>1)continue;const edge=Y+4-e*13;if(y>edge)continue;const v=(y-Y-4)/(ry+4);const q=u*u+v*v;if(q>1&&!(v>-.06))continue;
    const nz=Math.sqrt(Math.max(0,1-q)),t=(-u*.52-v*.74+nz*.46)*.5+.5;let k=t<.36?0:t<.52?1:t<.68?2:t<.83?3:t<.945?4:5,c=CAP[k];
    const up=edge-y;if(up<2)c=mix(CAP[Math.min(5,k+2)],WARM[4],.55);else if(up<6)c=mix(c,WARM[2],.34-up*.03);p.set(x,y,c);}
  p.outline('auto',{k:.42});
  p.clip();
  const SP=[[-16,-56,15,8.6],[31,-45,12,8],[-54,-37,10.4,8.6],[-22,-24,9.6,6.4],[70,-27,6.6,8],[-82,-18,4.4,6.6],[20,-19,7,4.6],[49,-15,5.6,4],[-52,-10,5.4,3.4],[13,-72,8,3],[-36,-67,5,2.6],[90,-9,2.4,3.6],[-5,-10,4,2.4],[48,-60,4.6,3.2]];
  for(const[x,y,a,b]of SP){const X=cx+x,Q=Y+y;p.ell(X,Q,a+2,b+1.8,mix(CAP[3],'#fff0d8',G>1?.42:.22));}
  for(const[x,y,a,b]of SP){const X=cx+x,Q=Y+y;p.ell(X+.7,Q+1.2,a,b,'#b468a8');p.ell(X,Q,a,b,'#f8d4c4');p.ell(X-.6,Q-.7,a-.9,b-.9,'#fff4d4');if(a>4)p.ell(X-a*.2,Q-b*.26,a*.56,b*.5,'#ffffff');}
  p.unclip();
  // dew on the rim, strung on threads
  for(let i=0;i<13;i++){const a=(i+.5)/13*Math.PI,x=cx-Math.cos(a)*(rx-6),y=gy+Math.sin(a)*(gr-1),n=3+Math.floor(hash2(i,4)*8);if(Math.abs(x-cx)<44)continue;for(let j=1;j<n;j++)p.set(x,y+j,j%2?'#a8f0dc':'#58c8b4');const on=(i+f)%6<2;p.rect(x,y+n,1,2,on?'#ffffff':GLOW[3]);if(on){p.set(x-1,y+n,GLOW[2]);p.set(x+1,y+n,GLOW[2]);}}
  // ── light going down into the ground, and her smallest fingertips ──
  const V=[[[24,171],[14,176],[8,172],[1,177]],[[208,171],[218,176],[224,172],[231,177]],[[32,191],[22,196],[12,192],[2,197]],[[200,191],[210,196],[220,192],[230,197]],[[62,197],[50,200],[42,197],[30,202]],[[170,197],[182,200],[190,197],[202,202]]];
  p.behind=true;V.forEach((q,i)=>vein(p,q,((f/6+i*.37)%1)*1.2,{bed:'#1c3450'}));p.behind=false;
  V.forEach((q,i)=>vein(p,q,((f/6+i*.37)%1)*1.2,{bed:false}));
  // pulse climbing out of the hollow along the roots
  for(const s of[-1,1]){const A=x=>cx+s*(x-cx);vein(p,[[A(101),164],[A(88),158],[A(72),170],[A(52),172],[A(34),170]],((f/6+.1)%1)*1.15,{bed:false,r:['#d8a8d0','#f0c8dc','#ffe0c8','#fff4d0','#ffffff']});vein(p,[[A(88),186],[A(74),186],[A(54),184],[A(36),189]],((f/6+.5)%1)*1.15,{bed:false,r:['#c090c8','#d8acd8','#c8f0e0','#e0fff4','#ffffff']});}
  const q=new Px(p.w,p.h),C1=['#6c2c80','#a048a8','#d478c4','#f8b0dc','#ffe0f4'],C2=['#14586c','#289090','#58ccb4','#a0f4d8','#f0fff8'],C3=['#a04c60','#e07c70','#ffac88','#ffd8a8','#fff8e0'];
  toad(q,50,180,6,C2,{h:9,lean:-1});toad(q,41,183,4,C1,{h:6,lean:-2});toad(q,58,183,3,C3,{h:4});toad(q,181,179,5,C1,{h:10,lean:2});toad(q,190,183,6,C3,{h:7,lean:1});toad(q,173,182,3,C2,{h:4});toad(q,16,186,4,C3,{h:5});toad(q,216,187,4,C2,{h:6,lean:1});toad(q,72,201,3.4,C1,{h:4,lean:-1});toad(q,159,201,3.4,C3,{h:4,lean:1});q.outline('auto',{k:.4});p.stamp(q,0,0);
  // ── the air under the cap is full of her light ──
  p.behind=true;for(const[a,b,y1,c]of[[62,78,190,'#fff0c034'],[84,96,196,'#ffd8c426'],[98,112,200,'#ffc0d81c']])p.poly([[cx-a,Y+12],[cx+a,Y+12],[cx+b,y1],[cx-b,y1]],c);
  p.ell(cx,Y-18,108,78,'#ffb8dc18');p.ell(cx,Y-18,113,84,'#ffb8dc12');
  p.ell(cx,194,96,9,SHADOW);p.behind=false;
  for(let i=0;i<16;i++){const u=(f/6+hash2(i,7))%1,x=cx+(hash2(i,1)-.5)*190+Math.sin(u*6+i)*3,y=196-u*84-hash2(i,3)*6;if(Math.abs(x-cx)<34&&y>98)continue;const c=['#fff8d8','#c8fff0','#ffd0e8'][i%3];p.set(x,y,c);if(u>.25&&u<.6){p.set(x+1,y,c+'90');p.set(x-1,y,c+'90');p.set(x,y-1,c+'90');p.set(x,y+1,c+'90');}}
};
})();
