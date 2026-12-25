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
const{TAU,thing,shade,done,halo,dim,twinkle,drum,box,plate,tint,TINY,BOLD,txtW,txt,scrawl,badge,SHADOW,WOOD,DARKWOOD,IRON,BRASS,STONE,PAPER_R,HULL,NAVY,GOLD,MINT}=window.WEIRD_KIT;

// ══ 1. SHARED COLOURS AND TOOLS ═══════════════════════════════
/** Mother's own colours, the same as her portrait: pink cap, cream flesh, mint light. */
const CAP=['#6c3480','#a058a4','#d884bc','#f4acd0','#ffd0e4','#fff0f8'],FLESH=['#8c6ca8','#c8a4c8','#f0d4d4','#fff0e0','#fffcf4'],GLOW=['#187878','#38b8a8','#78ecd0','#c8fff0','#ffffff'],WARM=['#d86c90','#f8a488','#ffd088','#fff0b4','#fffdf0'];
const BARKR=['#241a3c','#3c2c5c','#5c4680','#8068a4','#a890c4'];
const _mx=new Map();
/** mix two colours, remembered (big pictures ask for the same few mixes thousands of times) */
function mix(a,b,t){t=Math.round(t*32)/32;const k=a+b+t;let v=_mx.get(k);if(v===undefined)_mx.set(k,v=window.WEIRD_KIT.mix(a,b,t));return v;}
/** Smooth curve through points (Catmull-Rom), as a list of points for limb() or path(). */
function bend(pts,n=6){const out=[];for(let i=0;i<pts.length-1;i++){const a=pts[Math.max(0,i-1)],b=pts[i],c=pts[i+1],d=pts[Math.min(pts.length-1,i+2)];for(let k=0;k<n;k++){const t=k/n,q=j=>.5*(2*b[j]+(c[j]-a[j])*t+(2*a[j]-5*b[j]+4*c[j]-d[j])*t*t+(3*b[j]-a[j]-3*c[j]+d[j])*t*t*t);out.push([q(0),q(1)]);}}out.push(pts[pts.length-1]);return out;}
/** A thread of mycelium with a bead of light travelling along it. u: 0..1 where the bead is (undefined = none). */
function vein(p,pts,u,o={}){const r=o.r||GLOW,L=bend(pts,o.n||6);if(o.bed!==false)p.path(L.map(([x,y])=>[x,y+1]),o.bed||'#241a3c');if(!o.bead)p.path(L,r[o.dim?0:1]);if(u===undefined)return;const n=L.length,at=u*(n-1);for(let i=0;i<n;i++){const d=Math.abs(i-at);if(d<2.4)p.set(L[i][0],L[i][1],r[d<.8?4:d<1.6?3:2]);if(i&&d<1.4)p.line(L[i-1][0],L[i-1][1],L[i][0],L[i][1],r[d<.8?4:3]);}}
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
  solid:['#############','#############','#############','#############','#############','....#####....','#############','#############','..###...###..'],
  light:[{x:104,y:-104,r:176,c:'#ffc0d8',a:.95},{x:104,y:-100,r:120,c:'#fff0c0',a:.8},{x:104,y:-26,r:70,c:'#ffd898',a:1},{x:26,y:-24,r:56,c:'#70e8d0',a:.7},{x:182,y:-24,r:56,c:'#70e8d0',a:.7}],
  art(p,o,seed,f){const{cx,rim}=MUM,L=[0,0,1,2,2,1][f],G=[1,2,3,3,2,1][f],ph=f/6*TAU,Y=rim-L,rx=100,ry=79;
  // ── roots and stem never move, so they are painted once ──
  if(!MUM.base){const both=(q,pts,r0,r1)=>{mumRoot(q,pts,r0,r1);mumRoot(q,pts.map(([x,y])=>[2*cx-x,y]),r0,r1);};
    const b=MUM.base=new Px(p.w,p.h),a=MUM.arms=new Px(p.w,p.h);seenRoot=new Set();
    both(b,[[88,164],[66,170],[46,163],[26,169],[12,166]],10,1.2);both(b,[[90,174],[70,184],[50,180],[30,189],[17,187]],11,1.4);mumStem(b,0);both(b,[[88,160],[80,178],[80,190],[62,197]],10,3);b.outline('auto',{k:.42});
    seenRoot=new Set();both(a,[[83,154],[81,174],[91,190],[107,195]],7.4,3.4);}
  p.d.set(MUM.base.d);mumHollow(p,cx,174,G);p.stamp(MUM.arms,0,0);
  const under=p;p=new Px(under.w,under.h);
  // ── her face ──
  const fy=117-(L>1?1:0),ink='#6a3c6c';for(const s of[-1,1]){for(let i=-5;i<=5;i++){const y=fy+3-Math.round(i*i/8);under.set(cx+s*12+i,y,ink);if(Math.abs(i)<5)under.set(cx+s*12+i,y+1,ink);}under.set(cx+s*18,fy-1,ink);under.ell(cx+s*20,fy+9,4,2.2,'#f8a4b8');under.ell(cx+s*20-.6,fy+8.4,2,1,'#ffc4cc');}
  under.set(cx-3.5,fy+11,'#a84c74');under.rect(cx-2.5,fy+12,6,1,'#a84c74');under.set(cx+3.5,fy+11,'#a84c74');
  // ── the veil she wears like a shawl ──
  const vy=137-(L>1?1:0);for(let j=0;j<=17;j++){const t=j/17,hw=31+t*13+Math.sin(t*3)*2;for(let x=Math.ceil(-hw);x<=hw;x++){const u=x/hw,e=Math.sqrt(Math.max(0,1-u*u)),y=vy+j+e*7,sc=Math.abs(Math.sin((u*5+.5)*Math.PI)),end=12.5+sc*4.5;if(j>end)continue;const pl=Math.sin(u*31.4);let c=u<-.62?'#fff0f4':u<.3?'#ffffff':u<.68?'#f4dcec':'#d8b0d8';if(j<2)c=u<.3?'#ffffff':'#f4dcec';else if(pl>.5)c=mix(c,'#c890d0',.16+t*.26);if(j>end-1.6)c=u<.6?'#c8fff0':'#90e0d0';else if(j>9&&j<12&&sc>.8)c='#b878c0';if(j<12)p.set(cx+x,y+1,c);p.set(cx+x,y,c);if(j===0)p.set(cx+x,y-1,'#c090b8');}}
  for(let i=0;i<9;i++){const u=(i-4)/5,e=Math.sqrt(1-u*u),y=vy+17+e*7,on=(i+f)%3===0;p.set(cx+u*44,y+1,GLOW[on?4:2]);p.set(cx+u*44,y+2,GLOW[on?4:1]);if(on){p.set(cx+u*44-1,y+2,GLOW[2]);p.set(cx+u*44+1,y+2,GLOW[2]);}}
  // ── gills: light running outwards ──
  const gy=Y+3,gr=20;for(let y=gy-gr;y<=gy+gr;y++)for(let x=0;x<p.w;x++){const a=(x-cx)/(rx-1),b=(y-gy)/gr,d=Math.hypot(a,b);if(d>1)continue;if(b>0&&Math.abs(x-cx)<29.5&&y>gy+Math.sqrt(Math.max(0,1-((x-cx)/30)**2))*5)continue;
    const w=Math.sin(d*8-ph);let k=(d<.44?3.4:d<.66?2.7:d<.87?2:1.2)+w*.5;if(d>.955)k=.4;p.set(x,y,WARM[Math.max(0,Math.min(4,Math.round(k)))]);}
  p.clip();for(let i=0;i<64;i++){const a=(i+.5)/64*TAU,ca=Math.cos(a),sa=Math.sin(a),n=i%2?.62:.3;for(let d=n;d<.95;d+=.006){const x=Math.round(cx+ca*rx*d),y=Math.round(gy+sa*gr*d);if(sa>0&&Math.abs(x-cx)<30&&y>gy+4)continue;if(y<gy-13*0-gr)continue;const w=Math.sin(d*8-ph);p.set(x,y,d<.5?(w>.2?WARM[3]:WARM[2]):d<.8?(w>.2?WARM[2]:WARM[1]):(w>.2?WARM[1]:WARM[0]));}}p.unclip();
  // ── the cap ──
  for(let y=Y-ry;y<=Y+4;y++)for(let x=0;x<p.w;x++){const u=(x-cx)/(rx+.3),e=Math.sqrt(Math.max(0,1-u*u));if(Math.abs(u)>1)continue;const edge=Y+4-e*13;if(y>edge)continue;const v=(y-Y-4)/(ry+4);const q=u*u+v*v;if(q>1&&!(v>-.06))continue;
    const nz=Math.sqrt(Math.max(0,1-q)),t=(-u*.52-v*.74+nz*.46)*.5+.5;let k=t<.36?0:t<.52?1:t<.68?2:t<.83?3:t<.945?4:5,c=CAP[k];
    const up=edge-y;if(up<2)c=mix(CAP[Math.min(5,k+2)],WARM[4],.55);else if(up<6)c=mix(c,WARM[2],.34-up*.03);p.set(x,y,c);}
  const was=p.d.slice();p.outline('auto',{k:.42});for(let y=Y;y<Y+14;y++)for(let x=cx-28.5;x<cx+29;x++){const i=y*p.w+x;if(!was[i])p.d[i]=0;}under.stamp(p,0,0);p=under;
  p.clip();
  const SP=[[-16,-56,15,8.6],[31,-45,12,8],[-54,-37,10.4,8.6],[-22,-24,9.6,6.4],[70,-27,6.6,8],[-82,-18,4.4,6.6],[20,-19,7,4.6],[49,-15,5.6,4],[-52,-10,5.4,3.4],[13,-72,8,3],[-36,-67,5,2.6],[90,-9,2.4,3.6],[-5,-10,4,2.4],[48,-60,4.6,3.2]];
  for(const[x,y,a,b]of SP){const X=cx+x,Q=Y+y;p.ell(X,Q,a+2,b+1.8,mix(CAP[3],'#fff0d8',G>1?.42:.22));}
  for(const[x,y,a,b]of SP){const X=cx+x,Q=Y+y;p.ell(X+.7,Q+1.2,a,b,'#b468a8');p.ell(X,Q,a,b,'#f8d4c4');p.ell(X-.6,Q-.7,a-.9,b-.9,'#fff4d4');if(a>4)p.ell(X-a*.2,Q-b*.26,a*.56,b*.5,'#ffffff');}
  p.unclip();
  // dew on the rim, strung on threads
  for(let i=0;i<13;i++){const a=(i+.5)/13*Math.PI,x=cx-Math.cos(a)*(rx-6),y=gy+Math.sin(a)*(gr-1),n=3+Math.floor(hash2(i,4)*8);if(Math.abs(x-cx)<44)continue;for(let j=1;j<n;j++)p.set(x,y+j,j%2?'#a8f0dc':'#58c8b4');const on=(i+f)%6<2;p.rect(x,y+n,1,2,on?'#ffffff':GLOW[3]);if(on){p.set(x-1,y+n,GLOW[2]);p.set(x+1,y+n,GLOW[2]);}}
  // ── light going down into the ground, and her smallest fingertips ──
  const V=[[[26,170],[16,166],[8,170],[1,167]],[[205,170],[215,166],[223,170],[231,167]],[[30,189],[20,186],[10,191],[1,188]],[[201,189],[211,186],[221,191],[231,188]],[[62,197],[50,200],[42,197],[30,202]],[[170,197],[182,200],[190,197],[202,202]]];
  p.behind=true;V.forEach((q,i)=>vein(p,q,((f/6+i*.37)%1)*1.2,{bed:'#1c3450'}));p.behind=false;
  V.forEach((q,i)=>vein(p,q,((f/6+i*.37)%1)*1.2,{bed:false}));
  // pulse climbing out of the hollow along the roots
  for(const s of[-1,1]){const A=x=>cx+s*(x-cx);vein(p,[[A(101),164],[A(88),158],[A(72),170],[A(52),172],[A(34),170]],((f/6+.1)%1)*1.15,{bed:false,bead:1,r:['#d8a8d0','#f0c8dc','#ffe0c8','#fff4d0','#ffffff']});vein(p,[[A(88),186],[A(74),186],[A(54),184],[A(36),189]],((f/6+.5)%1)*1.15,{bed:false,bead:1,r:['#c090c8','#d8acd8','#c8f0e0','#e0fff4','#ffffff']});}
  const q=new Px(p.w,p.h),C1=['#6c2c80','#a048a8','#d478c4','#f8b0dc','#ffe0f4'],C2=['#14586c','#289090','#58ccb4','#a0f4d8','#f0fff8'],C3=['#a04c60','#e07c70','#ffac88','#ffd8a8','#fff8e0'];
  toad(q,50,180,6,C2,{h:9,lean:-1});toad(q,41,183,4,C1,{h:6,lean:-2});toad(q,58,183,3,C3,{h:4});toad(q,181,179,5,C1,{h:10,lean:2});toad(q,190,183,6,C3,{h:7,lean:1});toad(q,173,182,3,C2,{h:4});toad(q,14,181,4,C3,{h:5});toad(q,217,181,4,C2,{h:6,lean:1});toad(q,72,201,3.4,C1,{h:4,lean:-1});toad(q,159,201,3.4,C3,{h:4,lean:1});q.outline('auto',{k:.4});p.stamp(q,0,0);
  // ── the air under the cap is full of her light ──
  p.behind=true;p.ell(cx,195,88,8,SHADOW);for(const[a,b,y1,ry2,c]of[[62,70,186,12,'#ffa8b848'],[82,90,187,14,'#ffa4c030'],[96,108,188,15,'#e890d022']]){p.ell(cx,y1,b,ry2,c);p.poly([[cx-a,Y+12],[cx+a,Y+12],[cx+b,y1],[cx-b,y1]],c);}
  p.ell(cx,Y,107,84,'#ffb8dc1c');p.ell(cx,Y,114,91,'#ffb8dc12');p.behind=false;
  for(let i=0;i<16;i++){const u=(f/6+hash2(i,7))%1,x=cx+(hash2(i,1)-.5)*190+Math.sin(u*6+i)*3,y=196-u*84-hash2(i,3)*6;if(Math.abs(x-cx)<34&&y>98)continue;const c=['#fff8d8','#c8fff0','#ffd0e8'][i%3];p.set(x,y,c);if(u>.25&&u<.6){p.set(x+1,y,c+'90');p.set(x-1,y,c+'90');p.set(x,y-1,c+'90');p.set(x,y+1,c+'90');}}
}});

// ── the way down ──
const LIGHTS={mint:GLOW,pink:['#7c2c70','#c858a8','#ff9cd4','#ffdcf0','#ffffff'],gold:['#a05020','#e89838','#ffd468','#fff2b8','#ffffff'],violet:['#4c2c98','#8c60e0','#c0a0ff','#e8dcff','#ffffff']},LK=['mint','pink','gold','violet'];
const lightOf=(o,s=0)=>LIGHTS[o.c]?o.c:LK[s%4];
/** Fade the top of a picture into the dark above it. */
function fadeTop(p,h){for(let y=0;y<h;y++){const a=y<h*.3?0x38:y<h*.62?0x78:0xb8;for(let x=0;x<p.w;x++){const i=y*p.w+x,v=p.d[i];if(v>>>24)p.d[i]=((Math.min(v>>>24,a)<<24)|(v&0xffffff))>>>0;}}}
/** Twisted root wood between y0 and y1. cen(y), hw(y): middle and half width */
function rootWood(p,y0,y1,cen,hw,tw=.13,r=BARKR){for(let y=y0;y<y1;y++){const c=cen(y),h=hw(y);for(let x=Math.ceil(c-h);x<=c+h;x++){const u=(x-c)/(h+.3),g=Math.sin(Math.asin(clamp(u,-1,1))*4.2+y*tw);let k=u<-.82?2:u<-.28?3:u<.3?2:u<.72?1:0;if(g>.72)k++;else if(g<-.8)k--;p.set(x,y,r[clamp(k,0,4)]);}}}
// A root of something enormous, on its way up into the dark. Threads of light climb it.
thing('root_pillar',{w:2,h:2,variants:3,size:[56,126],frames:6,fps:5,light:{x:16,y:-40,r:48,c:'#58d0b8',a:.5},
  paint(p,o,s){const m=s===1?-1:1,cen=y=>28+m*Math.sin(y*.04+s*1.7)*3.4,hw=y=>10+Math.pow(Math.max(0,(y-78)/36),2)*9+Math.pow(Math.max(0,(40-y)/40),2)*7;
    for(const[a,r0]of[[[[22,98],[13,109],[6,117]],6],[[[34,98],[44,109],[51,117]],6],[[[20,100],[17,113],[12,122]],6],[[[36,100],[39,113],[44,122]],6],[[[28,100],[28,114],[27,123]],6]])p.limb(bend(a),r0,1.8,BARKR);
    rootWood(p,0,109,cen,hw,m*.12);p.line(22,100,21,113,BARKR[0]);p.line(34,99,35,113,BARKR[0]);p.line(15,104,13,110,BARKR[0]);p.line(41,104,44,110,BARKR[0]);
    // a knot, a broken stub, moss on the lit side
    p.ell(cen(58)+m*3,58,4,5.4,BARKR[1]);p.ell(cen(58)+m*3-.6,57.4,2.6,3.8,BARKR[0]);p.ring(cen(58)+m*3,58,5,6.4,BARKR[4],1);
    if(s!==1)p.limb([[cen(34)+8,36],[cen(34)+16,30],[cen(34)+20,22]],3,1.2,BARKR);else p.limb([[cen(30)-8,32],[cen(30)-15,27],[cen(30)-18,18]],3,1.2,BARKR);
    p.clip();for(let i=0;i<9;i++){const y=66+i*5,x=cen(y)-hw(y);p.ell(x+1,y,2.6-(i%3)*.5,1.8,i&1?'#2c8478':'#40a890');p.set(x+1,y-1,'#88e0c0');}p.unclip();
    done(p,28,118,25,4.4,.5);fadeTop(p,34);
    toad(p,s?45:9,113,3.4,LIGHTS[LK[s]],{h:4,lean:s?1:-1});toad(p,s?49:5,118,2.4,LIGHTS[LK[s]],{h:3});toad(p,cen(74)+(s?-9:10),78,3,LIGHTS.mint,{h:2,lean:s?-3:3});},
  live(p,o,f,s){const m=s===1?-1:1,cen=y=>28+m*Math.sin(y*.04+s*1.7)*3.4,hw=y=>10+Math.pow(Math.max(0,(y-78)/36),2)*9+Math.pow(Math.max(0,(40-y)/40),2)*7;
    for(let k=0;k<3;k++){const L=[];for(let y=112;y>8;y--){const a=(112-y)*.055+k*TAU/3;if(Math.cos(a)<-.05){L.push(null);continue;}L.push([cen(y)+m*Math.sin(a)*(hw(y)-1),y]);}
      L.forEach((q,i)=>{if(!q)return;const d=((i-(f/6)*104-k*35)%104+104)%104,up=q[1]<20?'70':q[1]<30?'b0':'';const b=d<3?4:d<7?3:d<12?2:1;p.set(q[0],q[1],GLOW[b]+up);if(b>2&&!up)p.set(q[0]+1,q[1],GLOW[b-1]);});}}});

// A vein of light in the floor. o.dir: the side it comes in by, then the side(s) it leaves by:
//   'we' (default) 'ns' 'wn' 'es' … · three letters fork · one letter ends in rootlets.
// The beads of light really travel from tile to tile. Straight runs and bends to the south or east work by
// themselves; on a path that doubles back give each tile its place in the queue: at:0, at:1, at:2 …
// o.c: mint pink gold violet · o.still: no beads · walk on it.
const VEINS=new Map(),VP=80;
function veinTile(dir,c,s,b){const k=dir+c+s+'|'+b;let im=VEINS.get(k);if(im)return im;
  im=pxCanvas(24,24,p=>{p.at(4,4);const E={n:[7.5,-.5],s:[7.5,15.5],w:[-.5,7.5],e:[15.5,7.5]},r=LIGHTS[c],mid=[7.5+(s&1?1.6:-1.4),7.5+(s&2?1.4:-1.2)],a=E[dir[0]]||E.w,outs=dir.length>1?[...dir.slice(1)].map(q=>E[q]):[];
    const leg=(P,Q)=>{const v=Math.abs(P[1]-7.5)>1,h=v?[P[0],lerp(P[1],7.5,.4)]:[lerp(P[0],7.5,.4),P[1]];return bend([P,h,Q],8);};
    const A=leg(a,mid),B=outs.map(q=>leg(q,mid).reverse());if(!B.length)B.push(bend([mid,[mid[0]+(a[0]<4?4:a[0]>12?-4:2),mid[1]+(a[1]<4?4:a[1]>12?-4:2)]],4));
    const all=[A,...B];
    for(const L of all)for(const[x,y]of L)for(let j=-2;j<=2;j++)for(let i=-2;i<=2;i++)if(i*i+j*j<6&&!(p.get(Math.round(x)+i,Math.round(y)+j)>>>24))p.set(x+i,y+j,r[1]+'38');
    // one or two rootlets, then the thread itself: dark underneath, light on top
    for(const[L,i,d]of[[A,5,-1],[B[0],4,1]].slice(0,1+(s&1))){const q=L[Math.min(i,L.length-1)],V=Math.abs(a[1]-7.5)>1,e=V?[q[0]+d*4,q[1]+2]:[q[0]+2,q[1]+d*4];p.line(q[0],q[1],e[0],e[1],r[0]);p.set(e[0],e[1],r[1]);}
    for(const L of all)for(const[x,y]of L)p.rect(Math.round(x)-(Math.abs(a[1]-7.5)>1?1:0),Math.round(y),2,2,r[0]);
    for(const L of all)for(const[x,y]of L)p.set(Math.round(x),Math.round(y),r[2]);
    for(const L of all)L.forEach(([x,y],i)=>{if(i%7===3)p.set(Math.round(x),Math.round(y),r[3]);});
    p.rect(Math.round(mid[0]),Math.round(mid[1]),2,2,r[2]);p.set(Math.round(mid[0]),Math.round(mid[1]),r[4]);
    if(b!==null){const T=[];for(const L of B){let u=0;const M=[...A,...L];M.forEach((q,i)=>{if(i)u+=Math.hypot(q[0]-M[i-1][0],q[1]-M[i-1][1]);T.push([q,u]);});const k2=16/u;for(let i=T.length-M.length;i<T.length;i++)T[i][1]*=k2;}
      for(const[g,al]of[[3,'48'],[2,'90']])for(const[[x,y],u]of T)if(Math.abs(u-b)<2)for(let j=-g;j<=g;j++)for(let i=-g;i<=g;i++)if(i*i+j*j<=g*g){const v=p.get(Math.round(x)+i,Math.round(y)+j);if((v>>>24)<0x48+0x48*(3-g)||!(v>>>24)){p.set(Math.round(x)+i,Math.round(y)+j,null);p.set(x+i,y+j,r[2]+al);}}
      for(const[[x,y],u]of T){const d=b-u;if(d>-1.5&&d<8){const t=d<2.5?4:d<5?3:2;p.set(Math.round(x),Math.round(y),r[t]);if(d<3.4){p.set(Math.round(x)+1,Math.round(y),r[t]);p.set(Math.round(x),Math.round(y)+1,r[3]);p.set(Math.round(x)+1,Math.round(y)+1,r[3]);}}}}});
  VEINS.set(k,im);return im;}
defObj('myc_vein',{w:1,h:1,flat:true,solid:false,size:[16,16],draw(g,x,y,t,o){const q=o.o||{},dir=q.dir||'we',back=dir.length>1?(dir[dir.length-1]==='w'||dir[dir.length-1]==='n'):(dir==='e'||dir==='s'),at=q.at!==undefined?q.at:back?-(o.x+o.y):o.x+o.y;
    // the bead carries a small light with it
    let b=null;if(!q.still){const u=(((t*.55-at*16)%VP)+VP)%VP,w=u>VP-4?u-VP:u;if(w<24)b=Math.round(w/2)*2;
      if(q.light===undefined||q._bead){q._bead=1;const F={n:[8,0],s:[8,16],w:[0,8],e:[16,8]},c=Math.min(1,Math.max(0,w/16)),A=F[dir[0]],B=F[dir[1]]||[8,8];q.light=w<18?{x:lerp(A[0],B[0],c),y:lerp(A[1],B[1],c)-16,r:30,c:LIGHTS[LIGHTS[q.c]?q.c:'mint'][2],a:.85}:null;}}
    g.drawImage(veinTile(dir,LIGHTS[q.c]?q.c:'mint',(o.seed||0)&3,b),x-4,y-20);}});

// Glowing toadstools in four shapes. o.c: mint pink gold violet (otherwise each shape has its own colour).
const GC=[r=>[[13,30,7,13,0],[23,31,4.4,8,2],[6,32,3,4,-1]],r=>[[15,31,10,16,1],[6,32,2.6,4,-1]],r=>[[9,31,4.6,9,-2],[18,30,5.4,14,1],[25,32,3.4,6,1],[14,33,2.6,3,0]],r=>[[15,31,6,9,0],[24,32,3,4,1]]];
thing('glow_cap',{w:1,h:1,variants:4,size:[32,38],frames:6,fps:4,light:{x:8,y:-16,r:38,c:'#90f0d8',a:.85},paint(p,o,s){const c=lightOf(o,s),r=LIGHTS[c],R=[r[0],r[1],r[2],mix(r[2],r[3],.5),r[3]];
    if(s===3){// one that grew upside down: a cup of light
      p.limb([[15,33],[14,24]],2.4,1.8,FLESH);p.poly([[4,10],[26,10],[22,20],[17,25],[13,25],[8,20]],r[1]);p.poly([[4,10],[14,10],[12,24],[8,20]],r[2]);p.line(6,12,9,19,r[3]);p.line(18,24,23,17,r[0]);p.ell(15,10,11,3.4,r[3]);p.ell(15,10.4,9,2.4,'#ffffff');p.ell(15,10.8,6,1.4,r[3]);toad(p,25,33,3,R,{h:4,lean:1});}
    else for(const[x,y,q,h,l]of GC[s]().sort((a,b)=>a[1]-b[1]))toad(p,x,y,q,R,{h,lean:l,g:[r[1],r[2],r[3],'#ffffff'],spot:r[4]});
    done(p,15,33,10,2.2,.4);halo(p,15,20,16,18,r[2],[['34',.62],['1c',.95]]);},
  live(p,o,f,s){const r=LIGHTS[lightOf(o,s)];for(let i=0;i<4;i++){const u=((f/6+i*.27)%1),x=6+i*6+Math.sin(u*6+i)*2,y=s===3?9-u*8:30-u*26;p.set(x,y,u<.7?'#ffffff':r[3]);if(u>.2&&u<.55){p.behind=true;p.set(x-1,y,r[3]);p.set(x+1,y,r[3]);p.behind=false;}}}});
OBJ.glow_cap.light={x:8,y:-16,r:38,c:'#b8f0e0',a:.8};

// A puffball in a net of roots, hung on a curled shoot. It drips light instead of oil. o.c as above, gold unless told.
thing('spore_lamp',{w:1,h:1,size:[34,62],frames:6,fps:4,light:{x:14,y:-34,r:60,c:'#ffe098',a:.95},paint(p,o){const S=['#1c3c4c','#2c6468','#489488','#78c4a8','#b8ecc8'];
    p.limb(bend([[12,58],[9,44],[11,28],[16,14],[24,9],[28,14],[24,18],[21,15]]),2.6,.9,S);
    for(const[x,y,d]of[[9,46,-1],[10,34,1],[14,20,-1]]){p.limb([[x,y],[x+d*5,y-4]],1.4,.6,S);p.ell(x+d*6,y-5,2.2,1.3,S[3]);p.set(x+d*6-1,y-6,S[4]);}
    for(const[a,b]of[[4,60],[17,60],[21,58]])p.limb([[12,56],[a,b]],2,.9,S);done(p,12,59,10,2.4,.45);p.line(24,18,24,23,S[3]);},
  live(p,o,f){const r=LIGHTS[LIGHTS[o.c]?o.c:'gold'],g=[0,1,2,2,1,0][f],X=24,Y=31;halo(p,X,Y,12+g,12+g,r[2],[['5c',.7],['30',1]]);
    p.ell(X,Y,7,7.4,'#3c4860');p.ell(X,Y,6.2,6.6,r[1]);p.ell(X-.4,Y-.4,5.4,5.8,r[2]);p.ell(X-.6,Y-.6,4+g*.3,4.4+g*.3,r[3]);p.ell(X-1,Y-1,2+g*.4,2.4+g*.4,'#ffffff');
    // the net
    p.clip();p.curve(X-6,Y-3,X,Y+2,X+6,Y-3,'#48948899');p.curve(X-6,Y+3,X,Y+7,X+6,Y+3,'#48948899');p.curve(X-3,Y-7,X-5,Y,X-2,Y+7,'#48948899');p.curve(X+3,Y-7,X+5,Y,X+2,Y+7,'#48948899');p.unclip();p.rect(X-2,Y-9,5,2,'#78c4a8');p.rect(X-1,Y+7,2,2,'#489488');
    for(let i=0;i<4;i++){const u=(f/6+i*.25)%1,x=X+Math.sin(u*5+i*2)*4,y=Y+10+u*19;p.set(x,y,u<.6?'#ffffff':r[3]);if(u<.5)p.set(x,y-1,r[2]);}}});

// Echo stone: put your ear to it. o.bug: a bug id; its echo hangs over the stone in pale light.
thing('echo_stone',{w:1,h:1,variants:2,size:[36,58],frames:6,fps:4,light:{x:8,y:-24,r:42,c:'#80e8e0',a:.8},paint(p,o,s){const R=['#2c2850','#443f70','#645e94','#8c88b8','#bcbcdc'];
    const pts=s?[[6,54],[7,36],[11,27],[19,24],[27,28],[30,40],[30,54]]:[[6,54],[5,40],[8,30],[15,25],[24,26],[29,33],[30,54]];p.poly(pts,R[1]);p.clip();p.poly(pts.map(([x,y])=>[x*.86+1,y-1]),R[2]);p.poly(pts.map(([x,y])=>[x*.6+3,y*.92+1.4]),R[3]);p.line(8,32,12,27,R[4],2);p.line(12,27,18,25,R[4]);p.line(24,44,29,48,R[0]);p.line(8,50,12,46,R[1]);p.rect(5,51,26,4,R[1]);p.ell(8,53,4,2.6,'#2c8478');p.ell(7,52.4,3,1.6,'#50b898');p.ell(27,54,4,2.4,'#2c8478');p.unclip();
    done(p,18,54,14,3,.45);},
  live(p,o,f,s){const c=t=>GLOW[clamp(t,0,4)],X=18,Y=40;// the carved spiral lights up from the inside out
    let n=0;for(let a=0;a<TAU*2.6;a+=.16){const R=1+a*.5,q=a/TAU*2.3,d=((q-f)%6+6)%6;p.set(X+Math.cos(a)*R,Y+Math.sin(a)*R*.92,c(d<1?4:d<2.2?3:d<3.6?2:1));}
    const y=o.bug?14:20;for(let i=0;i<2;i++){const u=(f/6+i*.5)%1,R=5+u*12;p.behind=true;for(let a=Math.PI*1.12;a<Math.PI*1.88;a+=.03)p.set(X+Math.cos(a)*R,26-(1-u)*0+Math.sin(a)*R*(o.bug?.5:.9),GLOW[u<.5?3:2]+(u<.4?'d0':u<.75?'80':'40'));p.behind=false;}
    if(o.bug&&BUGART[o.bug]&&BUGART[o.bug].mini){const q=new Px(16,16);try{BUGART[o.bug].mini(q,f>>1&1,'left');}catch(e){return;}const b=[0,-1,-1,0,1,1][f];for(let j=0;j<16;j++)for(let i=0;i<16;i++){const v=q.d[j*16+i];if(!(v>>>24))continue;const l=((v&255)*.3+((v>>8)&255)*.59+((v>>16)&255)*.11)/255;p.set(X-8+i,4+b+j,(j+f)%4===3?GLOW[l<.3?0:2]+'c0':l<.13?'#187878d0':l<.3?'#58d0b8e0':l<.55?'#a0f4dc':'#ffffff');}}}});

// The cocoon she kept you in: silk, child-sized, torn open from the inside, blanket still in it.
// Over it hangs a mobile of ten little lights. She added one every year.
thing('cocoon_empty',{w:3,h:3,size:[72,98],frames:6,fps:4,light:[{x:24,y:-34,r:52,c:'#ffdcec',a:.9},{x:24,y:-80,r:34,c:'#ffe8a8',a:.9}],paint(p){
    const S=['#7c6ca4','#b4a4cc','#e0d4ea','#f8f0f8','#ffffff'],cx=36,cy=58;
    for(const[a,b,c,d]of[[26,36,8,0],[46,36,64,0],[14,64,1,80],[58,64,71,80],[16,76,4,92],[56,76,68,92],[30,84,20,96],[44,84,54,96]]){p.line(a,b,c,d,d?S[2]:S[1]);if(d)p.set(c,d,S[4]);}
    // the bundle, wound round and round
    const W=y=>{const t=(y-cy)/33;return Math.sqrt(Math.max(0,1-t*t))*(23+t*3.4);};
    for(let y=25;y<92;y++)for(let x=8;x<64;x++){const w=W(y),u=(x-cx-Math.sin(y*.09)*1.4)/(w+.3);if(Math.abs(u)>1||w<1)continue;const nz=Math.sqrt(1-u*u),q=(((y+Math.sin(u*1.5)*9+u*7)%6)+6)%6;const v=(-u*.5-(y-cy)/33*.55+nz*.5)*.5+.5;let k=v<.3?0:v<.46?1:v<.66?2:v<.86?3:4;if(q<1)k=Math.max(0,k-1);else if(q>4.6&&k<4&&u<.4)k++;p.set(x,y,S[k]);}
    p.clip();for(let i=0;i<7;i++){const y=32+i*9;p.curve(8,y+8,34,y-2,64,y-8,i<4?S[4]+'b0':S[1]);}p.unclip();
    // the tear: a long crooked rip with a hollow of soft old silk behind it
    const T=[[34,33],[30,40],[31,44],[24,49],[26,55],[21,62],[23,71],[28,79],[37,82],[45,78],[51,70],[49,63],[52,57],[47,51],[48,45],[42,40],[40,34]];p.poly(T.map(([x,y])=>[36+(x-36)*1.12,59+(y-59)*1.05]),S[0]);p.poly(T,'#4c2c5c');
    const lin=new Px(p.w,p.h);lin.poly(T,'#fff');for(let y=34;y<82;y++)for(let x=18;x<56;x++){if(!lin.d[y*p.w+x])continue;const t=(y-34)/48,q=Math.sin((x-36)*.55+Math.sin(y*.16)*1.2),d=lin.get(x-3,y-2)&&lin.get(x-1,y-4);let c=!d?'#4c2c5c':t<.3?'#6c4478':t<.55?'#8c5c8c':'#b07ca0';if(d&&q>.6&&t>.12)c=mix(c,'#ffd8ec',.28);p.set(x,y,c);}
    // threads still hanging across the gap
    for(const[a,b,c,d]of[[31,41,41,45],[30,48,47,52]])p.curve(a,b,(a+c)/2,(b+d)/2+5,c,d,S[2]);for(const[x,y,n]of[[35,36,8],[43,42,7]])for(let j=0;j<n;j++)p.set(x+Math.round(Math.sin(j*.7)),y+j,j%2?S[4]:S[2]);
    // the blanket, thrown off: out over the edge and across the floor
    const Q=['#2c4488','#4468b8','#6890e0','#98b8f8','#d0e0ff'],bl=[[24,69],[31,71],[39,68],[46,69],[48,74],[45,79],[37,82],[33,87],[25,93],[8,95],[5,90],[14,86],[20,80]];p.poly(bl,Q[1]);p.poly([[24,69],[31,71],[39,68],[45,69],[44,74],[36,78],[30,84],[22,90],[7,92],[6,90],[14,86],[20,80]],Q[2]);
    p.line(24,69,31,71,Q[4]);p.line(31,71,39,68,Q[4]);p.line(39,68,46,69,Q[4]);p.line(28,74,22,82,Q[3]);p.line(22,82,13,88,Q[3]);p.line(37,73,29,80,Q[1]);p.line(29,80,20,88,Q[1]);p.line(43,75,34,80,Q[0]);p.line(27,90,9,93,Q[3]);
    for(let i=0;i<6;i++)p.rect(7+i*3.4,95-(i>3?1:0),1,2,'#fff4e0');for(const[x,y]of[[25,77],[35,72],[31,79],[16,89],[24,86],[42,72]]){p.set(x,y,'#fffbe0');p.set(x-1,y,'#f8d048');p.set(x+1,y,'#f8d048');p.set(x,y-1,'#f8d048');p.set(x,y+1,'#f8d048');}
    // ragged lips
    for(const[a,b,c,d]of[[30,43,22,42],[24,50,16,52],[21,62,14,66],[23,73,16,78],[47,46,54,43],[52,57,59,56],[51,70,57,75]]){const mx=(a+c)/2,my=(b+d)/2-2;p.limb([[a,b],[mx,my],[c,d]],2.2,.6,S);p.line(a,b-1,mx,my-1,S[4]);}
    done(p,36,92,25,4.6,.5);
    p.curve(13,10,36,22,59,10,S[2]);},
  live(p,o,f){for(let i=0;i<10;i++){const t=(i+.5)/10,x=Math.round(13+t*46),y0=Math.round(10+2*t*(1-t)*12),n=3+(i*5)%4,sw=f%6>2&&i%2?1:0,y=y0+n,on=(i*7+10-Math.floor(f*10/6))%10<3;for(let j=1;j<n;j++)p.set(x,y0+j,'#e0d4ea');p.rect(x-1+sw,y,3,2,on?'#ffffff':'#ffd878');p.set(x+sw,y+2,on?'#fff0b0':'#e8a050');p.set(x+sw-1,y,'#fff8dc');if(on){p.behind=true;p.ell(x+sw,y+.5,3,3,'#ffe89880');p.behind=false;}}
    for(let i=0;i<4;i++){const u=(f/6+i*.25)%1,x=37+Math.sin(i*2.4+u*3)*(4+u*4),y=66-u*28;p.set(x,y,u<.75?'#ffffff':'#ffd8ec');}}});

// Two great roots leaning on each other. Walk under. Fringe of threads in the way, made of light, harmless.
thing('roots_arch',{w:6,h:2,solid:['##..##','##..##'],size:[118,112],frames:6,fps:4,light:[{x:48,y:-58,r:58,c:'#78e0cc',a:.7},{x:12,y:-10,r:34,c:'#ff9cd4',a:.6},{x:84,y:-10,r:34,c:'#ffd468',a:.6}],paint(p){
    const B=BARKR,leg=(P,r0,r1)=>p.limb(bend(P,8),r0,r1,B);
    for(const m of[0,1])for(const[P,r0]of[[[[22,88],[12,99],[4,106]],6],[[[29,88],[35,100],[40,107]],6],[[[20,90],[17,102],[13,109]],6],[[[27,90],[27,102],[27,110]],7]])leg(m?P.map(([x,y])=>[118-x,y]):P,r0,1.8);
    leg([[92,92],[96,74],[90,48],[72,26],[48,16],[28,18]],11,3);// right root goes over
    leg([[26,92],[21,76],[27,50],[44,28],[68,17],[96,12],[110,4]],12,2.4);
    rootWood(p,72,105,y=>23.4-(y-72)*-.06,y=>11.6+Math.pow((y-72)/33,2)*6,.12);rootWood(p,72,105,y=>94.6-(y-72)*.04,y=>10.6+Math.pow((y-72)/33,2)*6,-.12);
    leg([[36,34],[22,24],[12,10]],4.6,1.4);leg([[84,40],[99,32],[107,20]],4.6,1.4);
    // grain running along the wood
    p.clip();for(const[P,o1,c]of[[[[22,98],[17,80],[23,50],[41,25],[66,14]],0,B[4]],[[[29,98],[25,82],[31,54],[46,33],[68,21]],0,B[1]],[[[88,98],[92,80],[87,52],[72,33]],0,B[4]],[[[97,98],[101,78],[95,50],[78,28]],0,B[0]],[[[33,98],[30,84],[35,58]],0,B[0]]])p.path(bend(P,8),c);
    for(const[x,y]of[[20,72],[93,66]]){p.ell(x,y,3,4.4,B[1]);p.ell(x-.4,y-.4,1.8,3,B[0]);p.set(x-3,y-3,B[4]);p.set(x-2,y-4,B[4]);}
    const moss=(P,off,i0,i1)=>{const L=bend(P,8);for(let i=i0;i<i1;i++){const[x,y]=L[i],q=L[i+1],l=Math.hypot(q[0]-x,q[1]-y)||1,nx=(q[1]-y)/l,ny=-(q[0]-x)/l,z=1.4+hash2(i,off)*2;p.ell(x+nx*off,y+ny*off,z+1,z,'#2c8478');p.ell(x+nx*(off+.8),y+ny*(off+.8),z,z*.6,'#48b49c');if(i%2)p.set(x+nx*off,y+ny*off-1,'#98ecd0');if(i%3===0)p.line(x+nx*off,y+ny*off,x+nx*off,y+ny*off+3+z,'#2c8478');}};
    moss([[26,92],[21,76],[27,50],[44,28],[68,17],[96,12],[110,4]],9,5,28);p.unclip();
    done(p,24,107,20,4,.5);shade(p,94,107,20,4);
    toad(p,9,106,4,LIGHTS.pink,{h:5,lean:-1});toad(p,15,109,2.8,LIGHTS.pink,{h:3});toad(p,108,105,4.4,LIGHTS.gold,{h:6,lean:1});toad(p,102,109,2.8,LIGHTS.gold,{h:3});toad(p,50,17,4,LIGHTS.mint,{h:4,lean:-1});toad(p,57,15,2.8,LIGHTS.mint,{h:3,lean:1});toad(p,103,60,3.6,LIGHTS.mint,{h:2,lean:3});},
  live(p,o,f){for(let i=0;i<9;i++){const x=38+i*5,top=Math.round(46-Math.sin((i+.7)/9.4*Math.PI)*17),n=8+Math.floor(hash2(i,3)*15),b=(f+i*2)%6;for(let j=0;j<n;j++){const sw=Math.round(Math.sin(f/6*TAU+i+j*.1)*j/n*.9);p.behind=true;p.set(x+sw,top+j,j%3===2?GLOW[2]:GLOW[1]);p.behind=false;if(j===n-1){const on=b<2;p.rect(x+sw,top+n,1,2,on?'#ffffff':GLOW[3]);if(on){p.set(x+sw-1,top+n,GLOW[2]);p.set(x+sw+1,top+n,GLOW[2]);}}}}}});

// ══ 3. THE MOON ═══════════════════════════════════════════════
const MOONR=['#4c4e70','#74779a','#a0a3c0','#cccfe0','#f2f3fa'];
/** A crater, any size: bright far lip, dark near wall. */
const pit=(p,x,y,a,b)=>{p.ell(x,y,a,b,MOONR[3]);p.ell(x+.4,y+.5,a-.8,b-.7,MOONR[0]);p.ell(x+.7,y+1,a-1.5,b-1.3,MOONR[1]);};
/** Faceted boulder: outline, lit face, top face */
function moonBoulder(p,pts,lit,top){p.poly(pts,MOONR[1]);p.clip();p.poly(lit,MOONR[2]);p.poly(top,MOONR[3]);p.path([...top].slice(0,3),MOONR[4]);p.unclip();}
thing('moon_rock',{w:1,h:1,variants:4,size:[34,32],paint(p,o,s){
    if(s===0){moonBoulder(p,[[5,28],[3,19],[8,9],[18,5],[27,10],[30,20],[28,28]],[[5,28],[3,19],[8,9],[18,5],[20,16],[17,28]],[[8,10],[12,7],[18,5],[25,9],[20,15],[10,15]]);p.clip();pit(p,11,20,3.6,3);pit(p,23,21,2.4,3);pit(p,17,10,2.4,1.4);p.set(14,25,MOONR[1]);p.set(8,26,MOONR[3]);p.unclip();}
    if(s===1){moonBoulder(p,[[12,28],[11,18],[17,11],[25,12],[30,20],[29,28]],[[12,28],[11,18],[17,11],[21,18],[20,28]],[[13,16],[17,11],[25,12],[21,18]]);p.outline('auto',{k:.5});moonBoulder(p,[[3,29],[3,23],[8,18],[14,20],[16,29]],[[3,29],[3,23],[8,18],[10,23],[9,29]],[[4,22],[8,18],[13,20],[10,23]]);p.clip();pit(p,24,21,2.6,3);p.unclip();p.ell(20,29,2.6,1.6,MOONR[2]);p.set(19,28,MOONR[4]);}
    if(s===2){moonBoulder(p,[[9,28],[8,16],[13,3],[18,1],[23,12],[26,28]],[[9,28],[8,16],[13,3],[16,13],[16,28]],[[12,6],[13,3],[18,1],[18,5],[15,8]]);p.clip();p.line(16,8,19,17,MOONR[0]);p.line(19,17,17,24,MOONR[0]);pit(p,12,20,2,3);p.unclip();p.outline('auto',{k:.5});moonBoulder(p,[[21,29],[21,23],[26,19],[31,23],[31,29]],[[21,29],[21,23],[26,19],[27,24],[26,29]],[[22,22],[26,19],[30,22],[27,24]]);}
    if(s===3){// hollow one with moonlight crystals in it
      moonBoulder(p,[[3,28],[2,21],[7,12],[17,8],[27,12],[31,21],[30,28]],[[3,28],[2,21],[7,12],[17,8],[16,16],[12,28]],[[7,13],[11,10],[17,8],[26,12],[19,14],[10,16]]);p.ell(18,21,8,6,MOONR[0]);p.ell(18.6,22,6.6,4.8,'#34305c');for(const[x,h,c]of[[14,6,0],[18,9,1],[22,6,0],[16,4,1],[20,5,1]]){p.poly([[x-1.6,26],[x-1.6,26-h+2],[x,26-h],[x+1.8,26-h+2],[x+1.8,26]],c?'#a8c8ff':'#7c98f0');p.line(x-1,26-h+2,x-1,25,'#ffffff');}}
    done(p,17,28,14,2.8,.5);}});
// Somebody's flag. There's no wind here, so it's held out with a rod and very proud about it. o.c cloth · o.text one short word
thing('flag_moon',{w:1,h:1,size:[46,56],paint(p,o){p.at(4,0);const c=o.c||'#f8f4e8',F=[mix(c,'#4c4888',.5),mix(c,'#8c88b8',.3),c,mix(c,'#ffffff',.6),'#ffffff'];
    p.limb([[11,52],[11,4]],1,1,IRON);p.line(10,5,10,50,IRON[4]);p.ball(11,3,2,2,GOLD);p.rect(12,5,27,1,IRON[3]);
    for(let x=0;x<27;x++){const w=Math.round(Math.sin(x*.42)*1.3),k=Math.cos(x*.42);p.rect(12+x,6+Math.max(0,w),1,17,k>.55?F[3]:k<-.5?F[1]:F[2]);}
    p.clip();if(o.text)txt(p,o.text,26,11,'#2c3f80',BOLD);else badge(p,25.5,15,11,'#2c3f80','#f8f4e8','#d84840');p.unclip();
    // foot heaped with dust, and the prints of whoever planted it: eight feet, small claws
    p.ell(11,51,6,2.6,MOONR[2]);p.ell(10,50,4,1.6,MOONR[4]);done(p,13,52,9,2,.45);p.behind=true;for(const[x,y]of[[22,50],[27,53],[33,50],[37,53]]){p.ell(x,y,1.6,1,'#50527880');p.set(x-1,y-2,'#50527880');p.set(x+1,y-2,'#50527880');}p.behind=false;}});

// ══ 4. THE UNIVERSAL DEPOT ════════════════════════════════════
// House colours: oak, brass, bottle green and government cream. Red lamps mean somebody is waiting.
const OAK=['#4c2c28','#84523a','#b8824e','#dcae70','#f8dca4'],GREEN=['#123c38','#1c5c50','#2f7c64','#5aa884','#a0dcb4'],CREAM=['#7c6858','#b8a488','#e4d4ac','#f6ecd0','#fffaea'],LED='#ff6848',LEDOFF='#5c2c30',BLACK='#28242c';
/** Black display with red digits. */
function led(p,x,y,w,h,s,on=true,f=BOLD){p.rect(x-1,y-1,w+2,h+2,'#4c4450');p.rect(x,y,w,h,BLACK);p.rect(x,y,w,1,'#18141c');txt(p,s,x+w/2,y+Math.floor((h-(f===BOLD?7:5))/2),on?LED:LEDOFF,f);}
/** An envelope lying at any angle. c paper, st stamp colour */
function envelope(p,x,y,w,h,a,c='#f8f0dc',st='#d84840',front=true){const cs=Math.cos(a),sn=Math.sin(a),P=(u,v)=>[x+u*cs-v*sn,y+u*sn+v*cs],q=[P(-w/2,-h/2),P(w/2,-h/2),P(w/2,h/2),P(-w/2,h/2)],D=mix(c,'#5c4060',.42),L=mix(c,'#ffffff',.6);p.poly(q.map(([a,b])=>[a+.6,b+1.4]),mix(c,'#382848',.6));p.poly(q,c);p.line(q[0][0],q[0][1],q[1][0],q[1][1],L);p.line(q[0][0],q[0][1],q[3][0],q[3][1],L);p.line(q[3][0],q[3][1],q[2][0],q[2][1],D);p.line(q[1][0],q[1][1],q[2][0],q[2][1],D);
  if(front){const s=P(w/2-2.4,-h/2+2.2);p.rect(s[0]-1,s[1]-1,2,h>7?3:2,st);const e=P(-w*.28,h*.12),g=P(w*.12,h*.12),e2=P(-w*.28,h*.12+2),g2=P(w*.02,h*.12+2);p.line(e[0],e[1],g[0],g[1],D);if(h>6)p.line(e2[0],e2[1],g2[0],g2[1],D);}
  else{const m=P(0,h*.12);p.line(q[0][0],q[0][1],m[0],m[1],D);p.line(q[1][0],q[1][1],m[0],m[1],D);p.rect(m[0]-1,m[1]-1,2,2,st);}}
/** Brown paper box with string or tape. */
function pack(p,x,y,w,d,h,c='#c8935a',tie='#f0dcb0',lab=true){const r=ramp(c);box(p,x,y,w,d,h,r);const m=x+(w>>1)-1;p.rect(m,y,2,d+h-1,tie);if(d>3)p.rect(x,y+(d>>1),w,1,tie);if(lab&&w>=12&&h>=8){p.rect(x+2,y+d+h-6,6,4,'#fbf4e0');p.rect(x+3,y+d+h-5,4,1,'#8c7c84');p.rect(x+w-5,y+d+2,3,3,'#d84840');}}

// The back door of the Universal Depot, on the Moon. Deliveries only. The OPEN sign has lost interest.
// Way in: doorX 2. The big shutter has not been up since the Jurassic.
thing('depot_gate',{w:9,h:5,size:[164,138],doorX:2,frames:8,fps:4,light:[{x:40,y:-34,r:50,c:'#ffd898',a:.95},{x:40,y:-66,r:46,c:'#ff5878',a:.9},{x:104,y:-52,r:60,c:'#ffe0a8',a:.6}],paint(p){
    const W=CREAM,x0=8,x1=156,top=34,bot=132;
    // tubes on the roof: everything ever posted comes through one of these
    for(const[P,r]of[[[[126,40],[126,18],[136,10],[161,10]],5],[[[108,40],[108,14],[98,5],[70,5],[60,12],[60,36]],5]]){const L=bend(P,6);p.limb(L,r,r,GREEN);p.clip();p.path(L.map(([x,y])=>[x-1.6,y-2]),GREEN[4]);p.unclip();}
    for(const[x,y]of[[126,28],[108,26],[60,28]]){p.rect(x-7,y,15,4,BRASS[1]);p.rect(x-7,y,15,2,BRASS[3]);p.set(x-5,y+1,BRASS[4]);}p.rect(82,0,4,12,BRASS[1]);p.rect(82,0,2,12,BRASS[3]);
    // water tank, dish, aerial
    p.limb([[24,38],[24,22]],1.2,1.2,IRON);p.poly([[13,12],[34,18],[30,28],[18,27]],HULL[1]);p.poly([[13,12],[33,18],[28,25],[18,24]],HULL[3]);p.line(24,20,30,9,IRON[2]);p.ball(31,8,1.8,1.8,'#e04848');
    p.outline('auto',{k:.42});
    // wall
    p.rect(x0,top,x1-x0,bot-top,W[2]);p.rect(x0,top+8,3,bot-top-8,W[3]);p.rect(x1-7,top+8,7,bot-top-8,W[1]);
    for(let y=top+14;y<bot-14;y+=12)for(let x=x0+((y/12&1)?7:18);x<x1-6;x+=24){p.rect(x,y,9,1,W[1]);p.rect(x,y+1,9,1,W[3]);}
    p.rect(x0,bot-13,x1-x0,13,GREEN[2]);p.rect(x0,bot-13,x1-x0,1,GREEN[4]);p.rect(x0,bot-12,x1-x0,1,GREEN[1]);p.rect(x0,bot-3,x1-x0,3,GREEN[1]);
    // parapet with the name of the firm
    p.rect(x0-4,top-2,x1-x0+8,13,GREEN[2]);p.rect(x0-4,top-2,x1-x0+8,2,GREEN[4]);p.rect(x0-4,top+9,x1-x0+8,2,GREEN[1]);p.rect(x0,top+11,x1-x0,3,W[1]);
    txt(p,'UNIVERSAL DEPOT',88,top,'#0c2c2c',BOLD);txt(p,'UNIVERSAL DEPOT',87.5,top-.6,'#fff0b0',BOLD);for(const x of[10,150]){p.ball(x,top+4,2.6,2.6,BRASS);}
    // shutter: three times as tall as anything that ever came through it, dented once
    p.rect(74,54,70,bot-54,W[0]);p.rect(76,56,66,bot-56,'#5c6078');for(let y=56;y<bot-2;y+=5){p.rect(76,y,66,5,'#8c94a8');p.rect(76,y,66,1,'#c4ccd8');p.rect(76,y+4,66,1,'#5c6078');}
    p.rect(76,56,3,bot-58,'#70788c');p.rect(139,56,3,bot-58,'#5c6078');dim(p,76,56,66,4,'60');for(const[x,y,w]of[[116,92,11],[113,97,16],[118,102,9]]){p.rect(x,y,w,1,'#5c6078');p.rect(x+1,y+1,w-1,1,'#d8dfe8');}
    badge(p,102,79,20,'#d8dfe8','#70788c');p.rect(82,109,48,12,'#fbf4e0');p.rect(82,109,48,1,'#ffffff');p.rect(82,120,48,1,'#b8a488');txt(p,'PLEASE USE',106.5,110.5,'#c83c40');txt(p,'OTHER DOOR',106.5,115.8,'#c83c40');
    for(let i=0;i<70;i++)p.rect(74+i,bot-3,1,3,((i+99)>>2)&1?'#f0c040':'#38303c');p.rect(72,52,74,3,W[1]);p.rect(72,52,74,1,W[4]);
    // the other door: small, green, ordinary, with a mat
    p.rect(30,82,22,bot-82,W[0]);p.rect(32,84,18,bot-84,GREEN[1]);p.rect(33,85,15,bot-86,GREEN[2]);p.rect(33,85,1,bot-86,GREEN[3]);p.rect(36,88,9,13,W[0]);p.rect(37,89,7,11,'#ffe8a0');p.rect(37,89,7,2,'#fff8dc');p.line(37,97,41,93,'#ffffff');p.rect(36,106,9,2,BRASS[2]);p.rect(36,106,9,1,BRASS[4]);p.rect(45,111,2,3,BRASS[3]);p.rect(33,bot-7,15,4,BRASS[2]);p.rect(33,bot-7,15,1,BRASS[4]);
    p.poly([[27,83],[30,77],[52,77],[55,83]],OAK[1]);p.poly([[28,82],[31,77],[51,77],[53,82]],OAK[3]);p.rect(27,83,29,2,OAK[0]);p.rect(28,bot-3,26,3,'#8c3c48');p.rect(28,bot-3,26,1,'#c85c60');
    p.rect(29,53,24,19,'#382838');p.rect(29,53,24,1,'#685068');p.line(33,48,33,53,'#38303c');p.line(48,48,48,53,'#38303c');
    // bell with a note, bin, a cactus that gave up, and parcels nobody signed for
    p.rect(57,99,6,9,CREAM[3]);p.rect(58,100,4,3,BRASS[2]);p.set(59,101,'#c83c40');p.rect(56,109,9,7,'#fbf4e0');p.rect(57,111,6,1,'#8c7c84');p.rect(57,113,5,1,'#8c7c84');
    p.outline('auto',{k:.42});const q=new Px(p.w,p.h);
    drum(q,17,113,130,6.6,2.4,IRON);q.ell(17,112,6.6,2.2,IRON[3]);q.rect(15,109,5,2,IRON[2]);q.poly([[12,110],[20,106],[23,109],[15,113]],'#fbf4e0');q.line(13,110,20,107,'#ffffff');
    pack(q,62,117,14,4,12,'#c8935a','#d84c48');pack(q,137,111,19,6,16,'#b8804c');pack(q,140,101,13,4,8,'#e0b880','#4c78c0',false);q.outline('auto',{k:.42});p.stamp(q,0,0);
    shade(p,82,bot,78,5);},
  live(p,o,f){// neon: the O has a bad contact and the N is only here for the pension
    const dead=[0,0,0,1,0,1,0,0][f],tired=[0,0,1,1,1,0,0,0][f];let x=32;for(const[ch,on]of[['O',!dead],['P',1],['E',1],['N',!tired]]){const c=on?'#ff5878':'#7c3048';txt(p,ch,x+.5,59,c,BOLD,0);if(on){for(let j=0;j<7;j++)for(let i=0;i<5;i++)if((p.get(x+i,59+j)&0xffffff)===(c32('#ff5878')&0xffffff)&&(i+j)%2===0)p.set(x+i,59+j,'#ffd0d8');}x+=ch==='E'?5:5;}
    p.rect(30,54,22,1,dead?'#584058':'#a04868');const q=new Px(p.w,p.h);
    // letter shooting round the roof pipe window
    const g=[0,0,1,2,3,0,0,0][f];p.rect(101,2,8,1,GREEN[4]);if(g)p.rect(68+g*8,3,4,3,'#fff8e0');p.ell(31,8,1.8,1.8,f%8<4?'#ff7070':'#802838');}});
})();
