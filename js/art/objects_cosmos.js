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
    if(s===1){moonBoulder(p,[[12,28],[11,18],[17,11],[25,12],[30,20],[29,28]],[[12,28],[11,18],[17,11],[21,18],[20,28]],[[13,16],[17,11],[25,12],[21,18]]);p.outline('auto',{k:.5});moonBoulder(p,[[3,29],[3,23],[8,18],[14,20],[16,29]],[[3,29],[3,23],[8,18],[10,23],[9,29]],[[4,22],[8,18],[13,20],[10,23]]);p.clip();pit(p,24,21,2.6,3);p.unclip();}
    if(s===2){moonBoulder(p,[[9,28],[8,16],[13,3],[18,1],[23,12],[26,28]],[[9,28],[8,16],[13,3],[16,13],[16,28]],[[12,6],[13,3],[18,1],[18,5],[15,8]]);p.clip();p.line(16,8,19,17,MOONR[0]);p.line(19,17,17,24,MOONR[0]);pit(p,12,20,2,3);p.unclip();p.outline('auto',{k:.5});moonBoulder(p,[[21,29],[21,23],[26,19],[31,23],[31,29]],[[21,29],[21,23],[26,19],[27,24],[26,29]],[[22,22],[26,19],[30,22],[27,24]]);}
    if(s===3){// hollow one with moonlight crystals in it
      moonBoulder(p,[[3,28],[2,21],[7,12],[17,8],[27,12],[31,21],[30,28]],[[3,28],[2,21],[7,12],[17,8],[16,16],[12,28]],[[7,13],[11,10],[17,8],[26,12],[19,14],[10,16]]);p.ell(18,21,8,6,MOONR[0]);p.ell(18.6,22,6.6,4.8,'#34305c');for(const[x,h,c]of[[14,6,0],[18,9,1],[22,6,0],[16,4,1],[20,5,1]]){p.poly([[x-1.6,26],[x-1.6,26-h+2],[x,26-h],[x+1.8,26-h+2],[x+1.8,26]],c?'#a8c8ff':'#7c98f0');p.line(x-1,26-h+2,x-1,25,'#ffffff');}}
    done(p,17,28,14,2.8,.5);}});
// Somebody's flag. There's no wind here, so it's held out with a rod and very proud about it. o.c cloth · o.text one short word
thing('flag_moon',{w:1,h:1,size:[46,56],paint(p,o){p.at(4,0);const c=o.c||'#f8f4e8',F=[mix(c,'#4c4888',.5),mix(c,'#8c88b8',.3),c,mix(c,'#ffffff',.6),'#ffffff'];
    p.limb([[11,52],[11,4]],1,1,IRON);p.line(10,5,10,50,IRON[4]);p.ball(11,3,2,2,GOLD);p.rect(12,5,27,1,IRON[3]);
    for(let x=0;x<27;x++){const w=Math.round(Math.sin(x*.42)*1.3),k=Math.cos(x*.42);p.rect(12+x,6+Math.max(0,w),1,17,k>.55?F[3]:k<-.5?F[1]:F[2]);}
    p.clip();if(o.text)txt(p,o.text,26,11,'#2c3f80',BOLD);else{p.rect(12,20,27,3,'#d84840');p.rect(12,20,27,1,'#f08070');badge(p,25.5,13,9,'#2c3f80','#f8f4e8');}p.unclip();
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
thing('depot_gate',{w:9,h:5,size:[164,142],doorX:2,frames:6,fps:3,light:[{x:40,y:-34,r:50,c:'#ffd898',a:.95},{x:40,y:-66,r:46,c:'#ff5878',a:.9},{x:104,y:-52,r:60,c:'#ffe0a8',a:.6}],paint(p){p.at(0,4);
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
    badge(p,102,79,20,'#d8dfe8','#70788c');p.rect(83,107,47,15,'#fbf4e0');p.rect(83,107,47,1,'#ffffff');p.rect(83,121,47,1,'#b8a488');txt(p,'PLEASE USE',107,109,'#c83c40');txt(p,'OTHER DOOR',107,115,'#c83c40');for(const x of[84,128])p.set(x,108,'#5c6078');
    for(let i=0;i<70;i++)p.rect(74+i,bot-3,1,3,((i+99)>>2)&1?'#f0c040':'#38303c');p.rect(72,52,74,3,W[1]);p.rect(72,52,74,1,W[4]);
    // the other door: small, green, ordinary, with a mat
    p.rect(30,82,22,bot-82,W[0]);p.rect(32,84,18,bot-84,GREEN[1]);p.rect(33,85,15,bot-86,GREEN[2]);p.rect(33,85,1,bot-86,GREEN[3]);p.rect(36,88,9,13,W[0]);p.rect(37,89,7,11,'#ffe8a0');p.rect(37,89,7,2,'#fff8dc');p.line(37,97,41,93,'#ffffff');p.rect(36,106,9,2,BRASS[2]);p.rect(36,106,9,1,BRASS[4]);p.rect(45,111,2,3,BRASS[3]);p.rect(33,bot-7,15,4,BRASS[2]);p.rect(33,bot-7,15,1,BRASS[4]);
    p.poly([[27,83],[30,77],[52,77],[55,83]],OAK[1]);p.poly([[28,82],[31,77],[51,77],[53,82]],OAK[3]);p.rect(27,83,29,2,OAK[0]);p.rect(28,bot-3,26,3,'#8c3c48');p.rect(28,bot-3,26,1,'#c85c60');
    p.rect(26,53,30,18,'#382838');p.rect(26,53,30,1,'#685068');p.line(33,48,33,53,'#38303c');p.line(48,48,48,53,'#38303c');
    // bell with a note, bin, a cactus that gave up, and parcels nobody signed for
    p.rect(57,99,6,9,CREAM[3]);p.rect(58,100,4,3,BRASS[2]);p.set(59,101,'#c83c40');p.rect(56,109,9,7,'#fbf4e0');p.rect(57,111,6,1,'#8c7c84');p.rect(57,113,5,1,'#8c7c84');
    p.outline('auto',{k:.42});const q=new Px(p.w,p.h);
    drum(q,17,113,130,6.6,2.4,IRON);q.ell(17,112,6.6,2.2,IRON[3]);q.rect(15,109,5,2,IRON[2]);q.poly([[12,110],[20,106],[23,109],[15,113]],'#fbf4e0');q.line(13,110,20,107,'#ffffff');
    pack(q,62,117,14,4,12,'#c8935a','#d84c48');pack(q,137,111,19,6,16,'#b8804c');pack(q,140,101,13,4,8,'#e0b880','#4c78c0',false);q.outline('auto',{k:.42});p.stamp(q,0,0);
    shade(p,82,bot,78,5);},
  live(p,o,f){p.at(0,4);// neon: the O has a bad contact and the N is only here for the pension
    const dead=[0,0,0,1,0,1][f],tired=[0,0,1,1,1,0][f];let x=30;for(const[ch,on]of[['O',!dead],['P',1],['E',1],['N',!tired]]){const w=ch==='E'?4:5;if(on)for(const[i,j]of[[-1,0],[1,0],[0,-1],[0,1]])txt(p,ch,x+i,58+j,'#8c2c58',BOLD,0);txt(p,ch,x,58,on?'#ff80a0':'#6c3448',BOLD,0);if(on){txt(p,ch,x,58,'#ffb8c8',BOLD,0);}x+=w+1;}
    p.rect(28,55,26,1,dead?'#584058':'#c04878');p.rect(28,68,26,1,dead?'#584058':'#c04878');
    // a letter shooting through the pipe on the roof, and the aerial
    const g=[0,0,1,2,3,0][f];if(g)p.rect(68+g*8,3,4,3,'#fff8e0');p.ell(31,8,1.8,1.8,f<3?'#ff7070':'#802838');}});

// Pigeonholes. Some of them have the correct contents.
thing('pigeonholes',{w:4,h:2,solid:['....','####'],size:[70,76],frames:8,fps:4,paint(p){const O=OAK;
    p.rect(2,4,66,68,O[1]);p.rect(2,4,66,2,O[3]);p.rect(0,1,70,5,O[2]);p.rect(0,1,70,1,O[4]);p.rect(0,5,70,1,O[0]);p.rect(3,6,1,60,O[3]);p.rect(66,6,2,62,O[0]);p.rect(0,66,70,7,O[2]);p.rect(0,66,70,1,O[4]);p.rect(0,71,70,2,O[1]);
    for(let j=0;j<5;j++)for(let i=0;i<5;i++){const x=5+i*12.4|0,y=8+j*11.6|0,h=hash2(i,j,3);p.rect(x,y,11,9,'#3a2028');p.rect(x,y,11,2,'#28141c');p.rect(x,y+9,11,2,O[2]);p.rect(x,y+9,11,1,O[3]);p.rect(x+4,y+10,3,1,'#fff4d8');
      if(PIG.some(q=>q[0]===i&&q[1]===j))continue;const C=['#f8f0dc','#e8d0a0','#c8e0f0','#f8c8c0','#fffaf0'];
      if(h<.16)continue;if(h>.88){p.rect(x+2,y+3,7,6,'#c8935a');p.rect(x+2,y+3,7,1,'#e8bc88');p.rect(x+5,y+3,1,6,'#d84c48');continue;}
      if(h>.8){p.ell(x+5,y+6,3.6,2.8,'#d8c8a0');p.ell(x+5,y+6,2,1.4,'#8c7450');p.set(x+4,y+4,'#fff8e0');continue;}
      const n=2+Math.floor(h*4);for(let k=0;k<n;k++){const c=C[(i+j*2+k)%5],xx=x+1+k*2,t=(k+i)%3;p.rect(xx,y+2+t,2,7-t,c);p.set(xx,y+2+t,'#ffffff');p.rect(xx+1,y+3+t,1,6-t,mix(c,'#6c4868',.35));}p.line(x+1+n*2,y+8,x+3+n*2,y+3,C[(i+j)%5]);}
    done(p,35,72,34,3,.42);},
  live(p,o,f){PIG.forEach(([i,j,k])=>{const x=5+i*12.4|0,y=8+j*11.6|0,q=(f+k*3)%8,up=q<5?0:1,turn=q===3||q===4;p.rect(x,y,11,9,'#3a2028');p.rect(x,y,11,2,'#28141c');
      p.ell(x+5.6,y+8,3.8,3,'#8c94ac');p.clip();p.rect(x,y+9,11,3,OAK[2]);p.rect(x,y+9,11,1,OAK[3]);p.rect(x+4,y+10,3,1,'#fff4d8');p.unclip();p.rect(x+3,y+5-up,5,2,'#58b098');p.set(x+4,y+6-up,'#a878c8');p.ell(x+5.4,y+3-up,2,1.8,'#7480a8');p.set(x+4.4,y+2-up,'#b0b8d4');
      const e=turn?x+6:x+4;p.set(e,y+3-up,q===6?'#5c6484':'#ff9838');p.set(e,y+2-up,'#e8ecf8');p.set(turn?x+8:x+3,y+4-up,'#f0e8d8');});}});
const PIG=[[1,1,0],[3,2,1],[0,3,2],[4,0,3]];

// Everything addressed to anywhere comes down this.
thing('sorting_chute',{w:3,h:3,solid:['.#.','###','###'],size:[60,98],frames:8,fps:7,light:{x:38,y:-54,r:26,c:'#ff8060',a:.6},paint(p){
    // the pipe out of the ceiling, spiral slide, tray
    for(const[x,h]of[[14,60],[46,60]]){p.rect(x,30,3,h,IRON[2]);p.rect(x,30,1,h,IRON[4]);p.rect(x-2,h+28,7,3,IRON[1]);}
    p.rect(16,60,31,2,IRON[2]);p.rect(16,60,31,1,IRON[3]);
    drum(p,21,0,24,9,3,GREEN);p.rect(11,17,21,4,BRASS[2]);p.rect(11,17,21,1,BRASS[4]);p.rect(11,20,21,1,BRASS[1]);p.outline('auto',{k:.42});
    // slide: goes right, swings round the front, comes out left at the bottom
    const slide=(P,a,b)=>{const L=bend(P,8);p.limb(L.map(([x,y])=>[x,y+3]),a+1,b+1,GREEN);p.limb(L.map(([x,y])=>[x,y+.6]),a,b,['#2c3448','#4c5870','#7884a0','#a4b0c8','#d4dcec']);p.path(L.map(([x,y])=>[x-1,y+a*.55]),'#d4dcec');};
    slide([[22,26],[30,32],[42,38],[46,48],[38,57]],6.4,7);slide([[40,55],[28,62],[18,68],[18,78]],7,7.6);p.outline('auto',{k:.42});
    // tray
    box(p,4,78,50,8,9,OAK,['#4c2c28','#6c4030','#94603c','#a87448','#dcae70']);p.rect(6,79,46,6,'#5c3828');p.rect(6,79,46,1,'#40242c');pack(p,34,72,14,4,9,'#e0b880','#d84c48');pack(p,26,77,11,3,6,'#90a8d8','#fff4d8',false);envelope(p,46,84,11,7,-.2);
    // which way did it go: a lamp and a label
    p.rect(41,14,16,11,GREEN[2]);p.rect(41,14,16,1,GREEN[4]);p.rect(41,24,16,1,GREEN[1]);p.rect(48,25,2,15,IRON[2]);txt(p,'IN',49.5,17,'#fff0b0');p.ball(49,11,3,3,['#5c1c28','#a03038','#e85850','#ffa090','#ffe0d8']);
    done(p,30,88,28,4,.42);},
  live(p,o,f){const L=bend([[22,24],[30,30],[42,36],[46,46],[38,54],[28,59],[18,65],[17,76]],8);for(let k=0;k<2;k++){const u=(f/8+k*.5)%1,q=Math.pow(u,1.3)*(L.length-1),[x,y]=L[Math.floor(q)],c=k?'#d8a868':'#e88c8c',a=u*5+k;if(u<.04)continue;const Z=(X,Y)=>[x+X*Math.cos(a)-Y*Math.sin(a),y-2+X*Math.sin(a)+Y*Math.cos(a)];p.poly([Z(-6,-5),Z(6,-5),Z(6,5),Z(-6,5)],mix(c,'#3c2030',.62));p.poly([Z(-5,-4),Z(5,-4),Z(5,4),Z(-5,4)],c);const A=Z(-5,0),B=Z(5,0);p.line(A[0],A[1],B[0],B[1],k?'#fff4d8':'#ffffff');const t=Z(-3,-3);p.set(t[0],t[1],'#ffffff');}
    p.ell(49,10.6,1.8,1.8,f%4<2?'#fff0e0':'#c04048');if(f%4<2){p.behind=true;p.ell(49,11,5,5,'#ff806060');p.behind=false;}}});

// Take a number. o.n the number on the display (default 419000001), o.now what it says it's serving (default 7).
thing('ticket_machine',{w:1,h:2,solid:['.','#'],size:[36,60],frames:8,fps:3,light:{x:8,y:-38,r:30,c:'#ff7858',a:.75},paint(p,o){
    drum(p,18,53,56,8,2.4,IRON);p.rect(16,34,5,20,IRON[2]);p.rect(16,34,1,20,IRON[4]);p.rect(20,34,1,20,IRON[1]);
    const R=['#6c1c30','#a82c40','#d84848','#f07868','#ffc0b0'];p.poly([[2,42],[2,8],[6,2],[29,2],[33,8],[33,42]],R[1]);p.poly([[2,41],[2,8],[6,2],[28,2],[31,8],[31,41]],R[2]);p.line(3,8,6,3,R[4]);p.line(6,2,28,2,R[4]);p.rect(2,9,1,32,R[3]);p.rect(4,41,28,1,R[1]);
    p.rect(4,5,27,15,BLACK);p.rect(4,5,27,1,'#4c4450');txt(p,'TICKET',17.5,22,'#ffe8d8');p.rect(9,29,17,3,'#4c1424');p.rect(9,29,17,1,'#2c0c18');p.ball(29,30,1.8,1.8,GOLD);p.set(5,39,R[4]);p.set(29,39,R[0]);p.outline('auto',{k:.42});shade(p,18,56,11,2.4);},
  live(p,o,f){const n=String(o.n===undefined?'419000001':o.n),s='     '+n+'  NO.',L=s.length;// your number walks past, because it doesn't fit
    let q='';for(let i=0;i<6;i++)q+=s[(i+f*2)%L]||' ';txt(p,q,17.5,7,f===7?LEDOFF:LED,TINY,.5);const w=String(o.now===undefined?7:o.now);txt(p,'NOW',11,14,'#a84038');txt(p,w,28,14,f%4===3?LEDOFF:'#ffd050',TINY,1);
    const b=[0,1,3,4,4,4,4,4][f],e=35+b;p.rect(12,30,11,5+b,'#fff8e4');p.rect(12,30,11,1,'#c8b8a8');p.rect(22,31,1,4+b,'#d8c8b0');p.rect(14,32,7,1,'#8c7c84');if(b>1)p.rect(14,34,5,1,'#8c7c84');for(let i=12;i<23;i+=2)p.set(i,e,'#fff8e4');}});

// Queue barrier, one tile at a time. o.dir: the sides the belt leaves by, any of n e s w ('we' unless told). '' is a lone post.
thing('queue_rope',{w:1,h:1,size:[18,28],paint(p,o){const d=o.dir===undefined?'we':o.dir,B=ramp(o.c||'#b83848'),h=5;
    const belt=(x,y,w)=>{p.rect(x,y,w,4,B[2]);p.rect(x,y,w,1,B[4]);p.rect(x,y+3,w,1,B[0]);for(let i=0;i<w;i++)if((x+i)%4===1)p.set(x+i,y+1,'#fff0d0');};
    if(d.includes('n')){p.rect(7,0,4,h+5,B[1]);p.rect(7,0,1,h+5,B[3]);p.rect(10,0,1,h+5,B[0]);}
    drum(p,9,24,25,5.4,1.8,IRON);p.ell(9,23.8,4.6,1.4,BRASS[3]);p.rect(7,8,4,16,BRASS[2]);p.rect(7,8,1,16,BRASS[4]);p.rect(10,8,1,16,BRASS[1]);p.outline('auto',{k:.42});
    if(d.includes('w')){belt(0,h+3,7);p.rect(0,h+2,7,1,B[0]);p.rect(0,h+7,7,1,'#481424');}if(d.includes('e')){belt(11,h+3,7);p.rect(11,h+2,7,1,B[0]);p.rect(11,h+7,7,1,'#481424');}
    if(d.includes('s')){p.rect(7,h+6,4,28-h-6,B[1]);p.rect(7,h+6,1,28-h-6,B[3]);p.rect(10,h+6,1,28-h-6,B[0]);}
    p.rect(6,h,6,7,NAVY[1]);p.rect(6,h,6,1,NAVY[4]);p.rect(6,h,1,7,NAVY[3]);p.rect(7,h-2,4,2,BRASS[3]);p.set(7,h-2,BRASS[4]);p.rect(8,h+3,2,2,'#fff0b0');shade(p,9,25,6,1.6);}});

// Five metres of service, one of which is open. The clerk stands on the tile behind it: windows are over
// tiles 0, 2 and 4. o.open: which windows are up, any of 0 1 2 ([1] unless told)
thing('counter_postal',{w:5,h:1,counter:true,size:[88,64],frames:4,fps:2,light:[{x:40,y:-52,r:44,c:'#ffd8a0',a:.7}],paint(p,o){const O=OAK,open=o.open||[1],B=BRASS,C=[17,44,71],M=39;
    // front: panels, brass kick rail, worn marble top
    p.rect(2,M+4,84,18,O[2]);for(let i=0;i<6;i++){const x=5+i*13.4|0;p.rect(x,M+7,11,8,O[1]);p.rect(x+1,M+8,10,7,O[3]);p.rect(x+1,M+8,9,6,O[2]);}p.rect(2,M+18,84,4,GREEN[1]);p.rect(2,M+17,84,1,B[3]);p.rect(2,M+18,84,1,B[1]);
    p.rect(0,M,88,6,CREAM[2]);p.rect(0,M,88,3,CREAM[4]);p.rect(0,M+5,88,1,O[0]);p.rect(0,M+4,88,1,CREAM[1]);for(const x of[9,31,52,66,80])p.line(x,M+1,x+3,M+3,CREAM[2]);
    // header
    p.rect(0,3,88,11,GREEN[2]);p.rect(0,3,88,1,GREEN[4]);p.rect(0,13,88,1,GREEN[0]);p.rect(0,0,88,3,O[2]);p.rect(0,0,88,1,O[4]);txt(p,'ENQUIRIES',44,6,'#fff0b0');for(const x of[14,74])badge(p,x,8.5,7,'#fff0b0','#1c5c50');
    // posts between the windows
    for(const x of[0,29,56,84]){p.rect(x,14,4,M-13,O[2]);p.rect(x,14,1,M-13,O[4]);p.rect(x+3,14,1,M-13,O[0]);}
    for(let i=0;i<3;i++){const x0=[4,33,60][i],w=[25,23,24][i];p.rect(x0,14,w,1,O[0]);
      if(open.includes(i)){// a few brass bars at the top, room to be told no underneath
        for(let x=x0+2;x<x0+w;x+=4)p.rect(x,15,1,3,B[3]);p.rect(x0,18,w,1,B[2]);}
      else{for(let y=15;y<M;y+=3){p.rect(x0,y,w,3,'#c8b088');p.rect(x0,y,w,1,'#ecdcb4');p.rect(x0,y+2,w,1,'#94784c');}p.rect(x0,M-2,w,2,O[1]);p.rect(x0+1,22,w-2,9,'#fbf4e0');p.rect(x0+1,30,w-2,1,'#b8a488');txt(p,'SHUT',x0+w/2,24,'#c83c40');}}
    // on the marble: bell, pen chain without its pen, scales, parcel. Never in front of an open window.
    const q=new Px(p.w,p.h),free=[0,1,2].filter(i=>!open.includes(i)),put=[x=>{pack(q,x-7,M-10,13,3,8,'#c8935a','#d84c48');},x=>{q.rect(x-5,M-1,10,3,GREEN[2]);q.rect(x-5,M-1,10,1,GREEN[4]);q.rect(x-1,M-6,2,5,B[2]);q.ell(x,M-6.6,6,1.4,B[3]);q.ell(x,M-7,5,.8,B[4]);}];free.slice(0,2).forEach((i,k)=>put[k](C[i]+(k?3:-3)));
    for(const i of open){const x=C[i]+10;q.ell(x,M+2,3,1,B[1]);q.ball(x,M+.4,2.6,2,B);q.set(x,M-2,B[4]);}q.outline('auto',{k:.42});p.stamp(q,0,0);
    for(const i of open){p.line(C[i]-8,M+3,C[i]-11,M+7,B[3]);p.line(C[i]-11,M+7,C[i]-9,M+10,B[2]);}done(p,44,61,42,2.4,.42);},
  live(p,o,f){const open=o.open||[1];for(let i=0;i<3;i++){const x=[16,44,71][i],on=open.includes(i);p.rect(x-3,14,7,2,on?(f===3?'#38906c':'#80f8b8'):'#7c2c34');if(on&&f!==3)p.rect(x-2,14,3,1,'#ffffff');}}});

// The clock in the great hall. One hand for every kind of time there is, and it's still late. Hang it anywhere.
thing('clock_cosmic',{w:3,h:3,solid:false,size:[56,62],frames:12,fps:3,light:{x:24,y:-24,r:44,c:'#ffe8b0',a:.75},paint(p){const cx=27.5,cy=34;
    p.line(17,0,20,10,IRON[1]);p.line(38,0,35,10,IRON[1]);p.line(16,0,19,10,IRON[3]);p.line(39,0,36,10,IRON[3]);
    p.ell(cx,cy,26,26,BRASS[1]);p.ell(cx-.4,cy-.5,25.4,25.4,BRASS[3]);p.ell(cx,cy,23.4,23.4,BRASS[1]);p.ell(cx,cy,22.4,22.4,NAVY[0]);p.ring(cx,cy,25,25,BRASS[4],1);
    p.ell(cx,cy,22.4,22.4,'#d8c098');p.ell(cx+.6,cy+.8,21.6,21.6,'#fff4d8');p.ell(cx+1,cy+2,17,17,'#fffaf0');p.ring(cx,cy,16.4,16.4,'#e8cc98',1);
    // thirteen hours, some of them the wrong way round; and a small sky for the moon
    for(let i=0;i<13;i++){const a=i/13*TAU,s=Math.sin(a),k=-Math.cos(a);if(!i){p.poly([[cx-2.6,cy-21],[cx+3,cy-21],[cx+.4,cy-16]],'#d84840');continue;}p.line(cx+s*18,cy+k*18,cx+s*20.6,cy+k*20.6,i===7?'#d84840':'#5c3c58',i%3?1:2);}
    p.ell(cx,cy+9,6,5,BRASS[2]);p.ell(cx,cy+9,5,4,'#222a68');p.ell(cx-1,cy+9,2,2,'#fff8d8');p.ell(cx,cy+8.4,1.4,1.6,'#222a68');p.set(cx+3,cy+8,'#ffffff');p.set(cx+2,cy+11,'#8ca0f0');p.set(cx-4,cy+10,'#8ca0f0');
    p.outline('auto',{k:.42});p.ell(cx,cy-24.5,5,3.4,BRASS[2]);p.ell(cx-.6,cy-25.2,3.6,2,BRASS[4]);const s=p.d.slice();p.behind=true;for(let y=2;y<62;y++)for(let x=2;x<56;x++)if((s[(y-2)*56+x-2]>>>24)===255)p.set(x,y,'#1c164040');p.behind=false;},
  live(p,o,f){const cx=27.5,cy=34;p.clip();// [where it starts, turns per loop, length, colour, width, tip]
    for(const[a0,n,L,c,w,tip]of[[2.3,-1,13,'#5868d8',1,'moon'],[.9,0,14,'#38986c',1,'leaf'],[3.6,2,12,'#e85c98',1,'ring'],[4.4,-2,11,'#e88828',1,'sun'],[5.5,0,12,'#4c3458',2,'arrow'],[1.6,0,9,'#4c3458',2,'arrow'],[.2,1,17,'#d03038',1,'arrow'],[4.9,-1,18,'#7848b8',1,'ring']]){
      const a=a0+n*f/12*TAU+(n?0:Math.sin(f/12*TAU+a0)*.06),s=Math.sin(a),k=-Math.cos(a),x=cx+s*L,y=cy+k*L;p.line(cx-s*4,cy-k*4,x,y,c,w);
      if(tip==='ring')p.ring(cx+s*(L-4),cy+k*(L-4),2,2,c,1);if(tip==='moon'){p.ell(x,y,2.4,2.4,c);p.ell(x+1,y-1,1.6,1.6,'#fffaf0');}if(tip==='sun'){p.ell(x,y,2.4,2.4,c);p.ell(x-.4,y-.4,1.2,1.2,'#ffe070');}
      if(tip==='arrow')p.poly([[cx+s*(L+3.4),cy+k*(L+3.4)],[cx+s*(L-1)+k*2.8,cy+k*(L-1)-s*2.8],[cx+s*(L-1)-k*2.8,cy+k*(L-1)+s*2.8]],c);if(tip==='leaf')p.ell(cx+s*(L-1),cy+k*(L-1),2.2,2.2,c);}
    p.ell(cx,cy,3,3,BRASS[0]);p.ell(cx-.2,cy-.2,2.4,2.4,BRASS[2]);p.ell(cx-.6,cy-.6,1.2,1.2,BRASS[4]);p.line(10,27,20,17,'#ffffffa0');p.line(10,30,23,17,'#ffffff70');p.unclip();}});

// Dead letters: four hundred million years of them. Three heaps; o.v picks one.
//   0 post and a stone tablet · 1 parcels, a mammoth's tusk · 2 a message in a bottle and a scroll
thing('dead_letter_pile',{w:3,h:2,variants:3,size:[70,66],paint(p,o,s){const M=(x)=>1-Math.pow((x-35)/34,2),peak=[44,50,40][s],Y=x=>60-Math.max(0,M(x))*peak;
    const P=['#f8f0dc','#ecd8b0','#e0c498','#f8f4ec','#d8e4f0','#f4d0c8','#d8c8a0'],T=['#d84840','#4878c0','#58a068','#e0a038'];
    // the mass underneath, then letters from the back to the front
    for(let x=3;x<67;x++){const y=Y(x)+9;if(y<60)p.rect(x,y,1,61-y,y>40?'#6c5470':'#84687c');}
    const L=[];for(let j=0;j<8;j++)for(let k=0;k<7;k++){const i=j*7+k,x=5+k*9.6+(j&1)*4.8+(hash2(i,s,1)-.5)*6,top=Y(x),y=9+j*6.6+(hash2(s,i,2)-.5)*4;if(x>64||y<top+4||y>57)continue;L.push([x,y,i]);}L.sort((a,b)=>a[1]-b[1]);
    const back=()=>{if(s===0){p.poly([[40,6],[56,9],[53,34],[36,30]],STONE[1]);p.poly([[40,6],[54,9],[51,32],[37,29]],STONE[3]);p.line(40,6,54,9,STONE[4]);for(let j=0;j<5;j++)for(let i=0;i<4;i++){const x=41+i*3-j*.6,y=11+j*4+i*.7;p.set(x,y,STONE[0]);if((i+j)%2)p.set(x+1,y,STONE[0]);else p.set(x,y+1,STONE[0]);}}
      if(s===1){p.limb(bend([[44,34],[58,26],[63,14],[57,5]],8),4.4,1,['#a07c60','#d0b088','#f0dcb4','#fff4d8','#ffffff']);pack(p,14,12,20,6,18,'#b8804c','#f0dcb0');pack(p,30,20,15,5,13,'#88a8dc','#fff4d8');}
      if(s===2){p.limb([[18,34],[14,14]],3.4,3.4,'#e8d0a0');p.ell(13.6,12,3.6,1.8,'#fff4d8');p.ell(13.6,12,1.6,.8,'#a88858');p.poly([[44,31],[41,18],[44,13],[45,7],[50,7],[51,13],[55,17],[56,31]],'#2c7c78');p.poly([[45,30],[43,18],[46,14],[47,8],[49,8],[49,14],[53,18],[54,30]],'#58b8a8');p.rect(45,3,6,5,'#b07c48');p.rect(45,3,6,1,'#dcae70');p.poly([[46,29],[46,21],[51,19],[52,28]],'#fbf4e0');p.line(47,23,50,22,'#8c7c84');p.line(47,25,50,24,'#8c7c84');p.line(44,18,44,27,'#d8fff4');}
      p.outline('auto',{k:.42});};back();
    for(const[x,y,i]of L){const h=hash2(i,s,6),w=13+hash2(i,4)*5,a=(hash2(i,9)-.5)*.9+(x-35)*.014,dk=(y-Y(x))/50;let c=P[Math.floor(hash2(i,s,7)*7)];if(x>46)c=mix(c,'#7c6088',.18);if(h>.9){pack(p,x-6,y-7,12,4,7,['#c8935a','#90c098','#e8a0a8'][i%3],'#fff4d8',false);continue;}envelope(p,x,y,w,w*.62,a,c,T[i%4],h>.3);}
    // a few that slid off
    envelope(p,9,60,11,7,.2,P[0],T[0]);envelope(p,60,60,12,7,-.25,P[1],T[1],false);envelope(p,33,61,11,7,-.06,P[3],T[3]);if(s===1)pack(p,46,49,14,4,10,'#e0b880','#d84c48');if(s===0){p.ell(20,55,5,4,'#b09058');p.ell(19.6,54.4,4.2,3.2,'#d8b878');for(let k=-1;k<2;k++)p.line(16,54+k*2,23,54+k*2,'#8c6c40');p.line(19,51,19,58,'#8c6c40');}
    done(p,35,62,33,3,.42);}});

// Exhibit: they asked T. rex to sign first. He couldn't hold the pen. He is still not over it.
thing('trex_statue_pen',{w:4,h:3,solid:['....','####','####'],size:[92,112],frames:6,fps:5,paint(p){
    const D=['#4c2c38','#8c4c40','#cc7c4c','#eca868','#fcd8a0'],B=['#a8805c','#d8b484','#f4dcb0','#fff0d0','#ffffff'];
    // plinth
    drum(p,48,92,104,40,7,STONE);p.ell(48,91.4,37,5.6,STONE[4]);p.ell(48,92,36,5,STONE[3]);
    // tail, far leg
    p.limb(bend([[58,62],[74,68],[84,64],[88,52]],8),11,1.4,D);p.limb([[50,68],[45,80],[49,90]],6,3.6,D.map(c=>mix(c,'#3c2444',.35)));p.poly([[40,93],[43,88],[52,88],[54,93]],mix(D[1],'#3c2444',.3));
    // body, belly, near leg
    p.ball(52,58,17,18,D,{rot:-.4});p.ball(43,46,12,14,D,{rot:.5});p.clip();p.ell(40,60,9,14,B[2]);p.ell(39,60,7,12,B[3]);for(let i=0;i<6;i++)p.line(32,50+i*5,46,52+i*5,B[1]);for(const[x,y]of[[58,46],[64,52],[68,60],[52,42]]){p.line(x-2,y,x+2,y+3,D[1],2);}p.unclip();
    p.ball(60,69,10,11,D);p.limb([[62,76],[56,82],[60,89]],5,3.6,D);p.poly([[49,93],[52,87],[63,87],[66,93]],D[2]);p.rect(49,92,17,2,D[1]);for(const x of[50,55,60]){p.rect(x,91,2,3,B[3]);}for(const x of[41,46]){p.rect(x,91,2,2,B[2]);}
    // neck and an enormous, disappointed head, looking down at the pen
    p.limb([[46,44],[40,30]],10,9,D);p.ball(35,20,15,12,D);p.ball(22,26,13,8.4,D,{rot:.12});
    p.poly([[10,31],[12,35],[22,38],[34,37],[42,31],[38,29],[24,33]],'#5c1c34');p.poly([[12,35],[22,38],[34,37],[42,31],[42,36],[35,42],[20,42],[13,38]],D[2]);p.line(14,39,21,42,D[1]);p.line(21,42,35,42,D[1]);
    for(let i=0;i<8;i++){const x=11+i*3.6,y=31.4+Math.sin(i*.55)*1.2;p.rect(x,y,2,3,'#fffaf0');p.set(x,y+3,'#fffaf0');}for(let i=0;i<5;i++)p.rect(15+i*4.4,36.6-(i>3?1:0),2,1,'#fffaf0');
    p.rect(12,22,2,2,D[0]);p.ell(33,17,4.6,4.4,D[0]);p.ell(33,17.4,3.8,3.6,'#fffaf0');p.ell(32,19,2,2.2,'#2c1828');p.set(31,18,'#ffffff');p.line(27,10,38,14,D[0],2);p.line(28,9,38,12,D[4]);p.ell(30,23,2.4,1.2,'#f4a080');
    // stitches: he's stuffed, and not by an expert
    for(let i=0;i<8;i++){const y=44+i*4,x=52+Math.sin(i*.5)*3;p.line(x-1,y,x+2,y+1,'#fff0d0');}p.line(54,43,55,74,D[1]);p.poly([[66,58],[73,56],[75,63],[68,65]],'#5888c0');for(const[x,y]of[[66,58],[70,56],[74,59],[72,64],[68,65]])p.set(x,y,'#fff0d0');
    p.outline('auto',{k:.42});
    // the form he has ruined
    p.poly([[4,90],[24,86],[32,95],[11,100]],'#c8b8a0');p.poly([[4,88],[24,84],[32,93],[11,98]],'#fbf4e0');p.path([[10,90],[14,88],[13,92],[18,88],[17,92],[22,88],[21,92],[26,91]],'#2c3f80');p.line(9,87.6,22,85,'#a89ca0');p.ell(20,95,3,1.2,'#2c3f80');
    // plaque
    p.rect(30,99,36,9,BRASS[1]);p.rect(30,99,36,8,BRASS[2]);p.rect(30,99,36,1,BRASS[4]);txt(p,'NOT VALID',48.5,101,'#5c2c1c');done(p,48,106,41,4.4,.42);},
  live(p,o,f){const D=['#4c2c38','#8c4c40','#cc7c4c','#eca868','#fcd8a0'],w=[0,1,2,1,0,-1][f];// the arms, and the pen that will not stay in them
    const q=new Px(p.w,p.h);q.limb([[34,50],[26,52],[21,49]],3,1.8,D);q.limb([[40,54],[31,58],[24,56]],3.2,2,D);for(const[x,y]of[[20,48],[19,50],[23,55],[22,57]])q.set(x,y,'#fff0d0');q.outline('auto',{k:.42});p.stamp(q,0,0);
    const a=-.95+w*.09,cx=19,cy=60+Math.abs(w)*.6,sn=Math.sin(a),cs=Math.cos(a),A=[cx-cs*17,cy-sn*17],B2=[cx+cs*15,cy+sn*15],pen=new Px(p.w,p.h);pen.limb([[B2[0],B2[1]],[cx-cs*5,cy-sn*5]],2.6,2.6,NAVY);pen.limb([[cx-cs*5,cy-sn*5],[cx-cs*8,cy-sn*8]],2.7,2.6,GOLD);pen.limb([[cx-cs*8,cy-sn*8],A],2.2,.5,['#5c6078','#98a4ca','#cdd6ea','#eef2fa','#ffffff']);pen.line(cx+cs*3-1,cy+sn*3-1,cx+cs*12-1,cy+sn*12-1,'#7c98dc');pen.outline('auto',{k:.42});p.stamp(pen,0,0);
    q.d.fill(0);q.ball(24,54.6,2,1.8,D);q.ball(21,51,1.6,1.6,D);p.stamp(q,0,0);
    if(f<4){p.rect(A[0],A[1]+2+f*4,1,2,'#2c3f80');}else p.ell(A[0],87,1+(f-4),1,'#2c3f80');}});
/** Soft shadow down and to the right, for things on a wall. */
function wallShade(p){const s=p.d.slice(),w=p.w;p.behind=true;for(let y=0;y<p.h;y++)for(let x=0;x<w;x++)if((y>0&&x>0&&s[(y-1)*w+x-1]>>>24===255)||(y>1&&x>1&&s[(y-2)*w+x-2]>>>24===255))p.set(x,y,'#1c164048');p.behind=false;}
// They asked the trilobites next. This is the reply. (Goes on the lower wall row, like a painting.)
thing('trilobite_form',{w:2,h:1,solid:false,size:[36,27],paint(p){
    p.rect(1,1,32,22,OAK[1]);p.rect(1,1,31,21,OAK[2]);p.rect(1,1,32,1,OAK[4]);p.rect(1,1,1,22,OAK[3]);p.rect(3,3,28,18,'#4c2c28');p.rect(4,4,27,17,'#d8c8a8');p.rect(4,4,27,1,'#a89478');p.rect(4,4,1,17,'#a89478');
    // the fossil
    p.poly([[6,6],[17,5],[19,9],[18,19],[8,20],[5,14]],'#d8ccb8');p.line(6,6,17,5,'#fff4e0');p.line(8,20,18,19,'#94846c');const T='#4c3430',R='#a8785c',H='#e0b088';
    p.ell(12,12.5,5,6.8,T);p.ell(12,12.6,4,5.8,R);p.ell(12,8.6,4,2.6,R);p.ell(12,8.2,2,1.8,H);p.rect(8,11,9,1,T);for(let i=0;i<3;i++)p.rect(8,13+i*2,8,1,T);p.rect(11,12,2,6,H);for(let i=0;i<3;i++)p.rect(11,13+i*2,2,1,R);p.set(9,8,'#1c1020');p.set(14,8,'#1c1020');
    // the form: the box is ticked, the line is empty
    p.rect(20,6,10,14,'#fffaf0');p.rect(20,19,10,1,'#b8a890');scrawl(p,21,7,8,3,'#8c7c84',2,3);p.rect(21,14,3,3,'#8c7c84');p.set(22,15,'#fffaf0');p.line(21,14,24,13,'#d84840');p.line(22,16,25,12,'#d84840');p.rect(21,18,8,1,'#5c4c5c');p.rect(12,22,10,3,BRASS[2]);p.rect(12,22,10,1,BRASS[4]);p.outline('auto',{k:.42});wallShade(p);}});

function deskFront(p,o){const O=['#3c2028','#643c30','#94603c','#c08850','#ecc080'];
    // desk
    p.rect(2,40,56,8,O[3]);p.rect(2,40,56,1,O[4]);p.rect(2,40,1,8,O[4]);p.rect(3,43,20,1,O[2]);p.rect(30,46,24,1,O[2]);p.rect(1,47,58,3,O[2]);p.rect(1,47,58,1,O[4]);p.rect(1,49,58,1,O[0]);p.rect(3,50,54,13,O[1]);
    for(const x of[4,41]){p.rect(x,51,15,11,O[2]);for(let j=0;j<2;j++){p.rect(x+1,52+j*5,13,4,O[3]);p.rect(x+1,52+j*5,13,1,O[4]);p.rect(x+1,55+j*5,13,1,O[1]);p.rect(x+5,53+j*5,5,1,BRASS[3]);p.rect(x+5,54+j*5,5,1,BRASS[1]);}}p.rect(20,51,20,11,'#2c1820');p.rect(20,51,20,2,'#1c1018');p.rect(20,54,20,8,O[1]);p.rect(20,54,20,1,O[2]);p.rect(23,57,14,1,O[0]);
    // papers: four hundred million years of putting this off
    for(let i=0;i<5;i++)p.rect(45+(i%2),42-i*2,11,2,i%2?'#fff8e8':'#e0d0b0');p.rect(45,33,11,1,'#ffffff');p.rect(47,34,1,0,'#000');p.outline('auto',{k:.42});
    // green lamp
    const q=new Px(p.w,p.h);q.ell(9,43.4,4.6,1.7,BRASS[1]);q.ell(8.6,43,4,1.2,BRASS[3]);q.rect(8,29,2,14,BRASS[2]);q.rect(8,29,1,14,BRASS[4]);q.poly([[1,30],[4,23],[14,23],[17,30]],GREEN[2]);q.poly([[2,29],[5,23],[8,23],[6,29]],GREEN[4]);q.rect(1,30,17,2,GREEN[1]);q.rect(3,32,13,1,'#fff8d0');
    // the photo, under the lamp where he can see it
    q.at(-10,0);q.poly([[16,45],[17,33],[31,33],[30,45]],BRASS[1]);q.rect(17,34,13,11,BRASS[3]);q.rect(17,34,13,1,BRASS[4]);q.rect(18,35,11,9,'#5878b8');q.rect(18,41,11,3,'#e8f0f8');q.ell(24,39.6,4,2.8,'#f8c8a0');q.rect(20,36,8,2,'#6c3c24');q.set(20,38,'#6c3c24');q.rect(21,40,2,1,'#8c4c38');q.rect(25,40,2,1,'#8c4c38');q.set(24,42,'#d86c6c');q.rect(18,42,11,2,'#d84840');q.rect(18,42,11,1,'#f08070');q.set(27,35,'#ffffff');q.set(28,36,'#ffffff');
    // mug
    q.at(2,0);q.rect(35,36,10,9,'#f8f4ec');q.rect(35,36,1,9,'#ffffff');q.rect(43,36,2,9,'#d0c8d0');q.rect(35,36,10,1,'#6c4030');q.rect(45,38,2,1,'#e8e0e0');q.rect(46,38,1,5,'#e8e0e0');q.rect(45,42,2,1,'#e8e0e0');txt(q,'OK',40,38,'#d03838');q.rect(37,44,5,1,'#8c7c84');q.at();
    if(o.glasses){// folded on top of the pile, for once
      q.ell(48,31.4,2.4,1.8,'#2c2030');q.ell(53.6,31.4,2.4,1.8,'#2c2030');q.ell(48,31.4,1.4,.9,'#c8f0ff');q.ell(53.6,31.4,1.4,.9,'#c8f0ff');q.set(51,31,'#2c2030');}q.outline('auto',{k:.42});p.stamp(q,0,0);}
/** A second picture drawn over anybody standing inside the footprint: over:overlay([w,h],(p,o)=>{…},cut).
    Rows from `cut` down are left out, or it would cover the hats of people standing in front too. */
function overlay(size,fn,cut){const C=new Map();return(g,x,y,t,o)=>{const c=World.cam,k=JSON.stringify(o.o||{});if(x>c.x+VW+90||x+o.w*16<c.x-90||y>c.y+VH+60||y+o.h*16<c.y-200)return;let im=C.get(k);if(!im){const p=new Px(size[0],size[1]);fn(p,o.o||{});if(cut)p.d.fill(0,cut*p.w);C.set(k,im=p.canvas());}g.drawImage(im,Math.round(x+(o.w*16-im.width)/2),Math.round(y+o.h*16-im.height));};}
// Dr. Marshall's desk. The photo is of you, asleep. The mug says what it says. o.glasses: he has taken them off.
// Somebody can sit on the middle tile of the back row (it is open from behind).
thing('desk_doc',{w:3,h:2,solid:['#.#','###'],seat:[1,0],over:overlay([60,66],deskFront,53),size:[60,66],light:{x:8,y:-36,r:44,c:'#ffe0a0',a:.95},paint(p,o){
    // chair with a cardigan over it
    p.poly([[19,48],[18,18],[22,12],[38,12],[42,18],[41,48]],GREEN[1]);p.poly([[20,48],[20,18],[23,14],[36,14],[39,18],[38,48]],GREEN[2]);p.rect(22,17,2,24,GREEN[3]);for(const[x,y]of[[26,21],[33,21],[29,28],[26,35],[33,35]]){p.set(x,y,GREEN[0]);p.set(x-1,y-1,GREEN[4]);}p.poly([[33,13],[43,17],[45,36],[37,38]],'#a87c94');p.poly([[33,13],[38,14],[40,36],[37,38]],'#c89cb0');for(let i=0;i<4;i++)p.set(42,20+i*4,'#fff0d0');p.outline('auto',{k:.42});
    const q=new Px(p.w,p.h);deskFront(q,o);p.stamp(q,0,0);
    p.behind=true;p.ell(9,34,11,9,'#ffe8a030');p.behind=false;shade(p,30,63,28,2.6);}});

// The stamp. It has never once been wrong, and never once been early. o.text (default LATE)
thing('stamp_giant',{w:3,h:3,solid:['.#.','###','###'],size:[62,104],frames:8,fps:7,paint(p,o){
    box(p,3,84,56,8,10,IRON);p.rect(3,84,56,8,IRON[2]);p.rect(3,84,56,1,IRON[4]);for(let i=0;i<14;i++)p.rect(3+i*4,96,2,3,'#f0c040');for(let i=0;i<14;i++)p.rect(5+i*4,96,2,3,'#38303c');
    // two posts with threads, top beam, the wheel that nobody turns
    for(const x of[6,50]){p.rect(x,16,6,72,IRON[2]);p.rect(x,16,1,72,IRON[4]);p.rect(x+5,16,1,72,IRON[0]);for(let y=22;y<80;y+=4)p.rect(x+1,y,4,1,IRON[1]);p.rect(x-2,82,10,5,IRON[1]);p.rect(x-2,82,10,1,IRON[3]);}
    p.rect(1,9,60,11,GREEN[2]);p.rect(1,9,60,2,GREEN[4]);p.rect(1,18,60,2,GREEN[0]);for(const x of[5,56]){p.ball(x,14.6,2,2,BRASS);}txt(p,'APPROVED BY',31.5,11.6,'#fff0b0');p.rect(26,17,11,5,BRASS[1]);p.rect(26,17,11,2,BRASS[3]);p.rect(20,3,22,3,'#c83c40');p.rect(20,3,22,1,'#f08070');p.rect(29,5,4,4,BRASS[2]);p.ball(20,4,2.4,2.4,BRASS);p.ball(42,4,2.4,2.4,BRASS);
    done(p,31,95,30,4.4,.42);},
  live(p,o,f){const Y=[0,0,-2,25,26,18,8,2][f],s=o.text||'LATE',hit=f>2,q=new Px(p.w,p.h);
    // the form in the jaws
    p.poly([[13,86],[49,86],[52,93],[10,93]],'#fbf4e0');p.line(13,86,49,86,'#ffffff');p.line(10,93,52,93,'#b8a488');
    if(f>4||f===0){p.rect(17,87,28,5,'#fbf4e0');txt(p,s,31.5,87,'#d83840');}else if(f<3){scrawl(p,16,87,28,2,'#a89ca0',3,2);}
    p.rect(28,22,7,12+Y,'#98a4ca');p.rect(28,22,2,12+Y,'#eef2fa');p.rect(33,22,2,12+Y,'#59628e');p.rect(27,22,1,12+Y,'#2c3048');p.rect(35,22,1,12+Y,'#2c3048');
    const y=32+Y;q.ball(31,y+4,8,5.4,OAK);drum(q,31,y+7,y+14,5,1.6,OAK);q.poly([[17,y+22],[20,y+14],[42,y+14],[45,y+22]],OAK[2]);q.poly([[17,y+22],[20,y+14],[28,y+14],[25,y+22]],OAK[3]);q.line(20,y+14,42,y+14,OAK[4]);q.rect(15,y+22,33,5,BRASS[2]);q.rect(15,y+22,33,1,BRASS[4]);q.rect(15,y+26,33,1,BRASS[1]);q.rect(16,y+27,31,4,'#a02840');q.rect(16,y+27,31,1,'#d84860');for(let i=0;i<8;i++)q.rect(17+i*4,y+30,2,1,'#e86070');q.outline('auto',{k:.42});p.stamp(q,0,0);
    if(f===3){for(const m of[-1,1]){p.line(31+m*21,88,31+m*28,84,'#ffffff');p.line(31+m*21,91,31+m*29,91,'#ffffff');p.line(31+m*20,85,31+m*24,79,'#ffffff');}}}});

// Canvas trolley full of post. 0 letters · 1 letters and a parcel · 2 one enormous fish-shaped parcel, badly wrapped
thing('letter_bin',{w:1,h:1,variants:3,size:[30,38],paint(p,o,s){const c=ramp(o.c||['#5878a8','#b8a078','#4c8c78'][s]);
    if(s===2){p.poly([[9,20],[8,8],[13,2],[18,8],[17,20]],'#c8935a');p.poly([[9,20],[9,8],[13,3],[14,20]],'#e0b47c');p.poly([[13,4],[6,0],[13,1],[20,0]],'#b07c48');p.line(8,10,18,12,'#fff4d8');p.line(9,15,17,14,'#fff4d8');}
    for(const[x,y,a,q,t,fr]of[[9,16,-.6,'#ecd8b0','#4878c0',1],[21,15,.5,'#f4d0c8','#d84840',1],[15,13,.1,'#f8f0dc','#58a068',0],[10,19,.3,'#d8e4f0','#d84840',1],[20,19,-.3,'#f8f4ec','#e0a038',1]])if(!(s===2&&x===15))envelope(p,x,y,12,7,a,q,t,!!fr);if(s===1)pack(p,9,7,12,4,8,'#c8935a','#d84c48',false);p.outline('auto',{k:.42});
    p.poly([[3,20],[27,20],[25,33],[5,33]],c[2]);p.poly([[3,20],[9,20],[9,33],[5,33]],c[3]);p.poly([[22,20],[27,20],[25,33],[21,33]],c[1]);for(const x of[11,16])p.line(x,23,x+(x<15?.6:0),32,c[1]);p.rect(2,18,26,3,BRASS[2]);p.rect(2,18,26,1,BRASS[4]);p.rect(2,20,26,1,BRASS[1]);badge(p,15,27,7,'#fff4e0',c[0]);p.rect(4,33,22,2,IRON[2]);p.rect(4,33,22,1,IRON[4]);for(const x of[7,22]){p.ell(x,35.6,1.8,1.6,'#2c2838');p.set(x-1,35,'#a8a4b8');}done(p,15,36,12,1.8,.42);}});

// ══ 5. THE HEARING ════════════════════════════════════════════
// Cold marble, too tall on purpose. The only warm thing in the room is you.
const MARB=['#5c6c90','#8c9cb8','#b8c4d8','#dce4f0','#f8fbff'],MDARK=['#3c4870','#5c6c90','#8494b4','#a8b4d0','#d0d8e8'],COLD=['#7888b8','#b0c0e4','#dce8ff'];
/** Faint veins across whatever marble is already painted between these corners. */
function marble(p,x0,y0,w,h,s,c='#a0b0cc'){for(let i=0;i<w*h/420;i++){let x=x0+hash2(i,s,3)*w,y=y0+hash2(s,i,5)*h;const d=hash2(i,s,8)>.5?1:-1;for(let k=0;k<5+hash2(i,2,s)*9;k++){if(x>x0&&x<x0+w-1&&y>y0&&y<y0+h-1)p.set(x,y,c);x+=d*(hash2(i,k,s)>.4?1:0);y+=hash2(k,i,s)>.35?1:0;}}}
const BJ={W:164,H:178};
// The bench. It goes up a long way and somebody is sitting at the top of it.
// Seat: tile dx 4, dy -3 from its top left corner (three tiles ABOVE the footprint: place the judge there, facing down).
thing('bench_judge',{w:9,h:4,solid:['.#######.','#########','#########','#########'],seat:[4,-3],rail:[70,112],size:[BJ.W,BJ.H],frames:6,fps:3,light:[{x:72,y:-128,r:66,c:'#c8dcff',a:.95},{x:14,y:-86,r:34,c:'#a8c8ff',a:.8},{x:130,y:-86,r:34,c:'#a8c8ff',a:.8}],paint(p){const M=MARB,cx=82;
    // the high back of the chair, a slab with a round window of cold light
    p.poly([[56,76],[56,26],[62,14],[72,6],[82,3],[92,6],[102,14],[108,26],[108,76]],M[1]);p.poly([[58,76],[58,27],[64,16],[73,8],[82,5],[88,7],[96,14],[101,27],[101,76]],M[2]);p.poly([[58,76],[58,27],[64,16],[73,8],[82,5],[76,9],[68,18],[63,28],[63,76]],M[4]);
    p.poly([[66,76],[66,34],[71,26],[82,22],[93,26],[98,34],[98,76]],MDARK[0]);p.poly([[68,76],[68,35],[73,28],[82,25],[91,28],[97,36],[97,76]],MDARK[1]);for(const x of[74,82,90])p.line(x,30,x,70,MDARK[0]);p.ell(82,14.5,5,5,M[0]);p.ell(82,14.8,4,4,COLD[1]);p.ell(81,13.6,2,2,'#ffffff');
    p.outline('auto',{k:.45});
    // the block: each tier wider than the last, lit from the left
    const q=new Px(p.w,p.h),tier=(x0,x1,y0,y1,lip)=>{q.rect(x0,y0,x1-x0,y1-y0,M[2]);q.rect(x0,y0,3,y1-y0,M[3]);q.rect(x1-6,y0,6,y1-y0,M[1]);q.rect(x1-2,y0,2,y1-y0,M[0]);q.rect(x0-lip,y0-4,x1-x0+lip*2,5,M[3]);q.rect(x0-lip,y0-4,x1-x0+lip*2,2,M[4]);q.rect(x0-lip,y0,x1-x0+lip*2,1,M[1]);q.rect(x0,y0+1,x1-x0,3,'#8c9cb870');};
    tier(44,120,74,116,5);tier(26,138,112,146,4);tier(12,152,142,172,4);q.rect(8,170,148,6,M[2]);q.rect(8,170,148,2,M[4]);q.rect(8,174,148,2,M[1]);
    marble(q,48,78,66,32,1);marble(q,30,116,102,26,2);marble(q,16,146,130,24,3);
    // panels and columns: nobody was ever meant to feel tall here
    for(const[x0,x1,y0,y1,n]of[[30,58,118,141,1],[106,132,118,141,1],[17,48,148,168,1],[114,144,148,168,1]]){q.rect(x0,y0,x1-x0,y1-y0,M[1]);q.rect(x0+1,y0+1,x1-x0-1,y1-y0-1,M[3]);q.rect(x0+1,y0+1,x1-x0-2,y1-y0-2,M[2]);q.rect(x0,y0,x1-x0,1,M[0]);}
    for(const x of[62,96]){q.rect(x,117,8,26,M[2]);q.rect(x,117,2,26,M[4]);q.rect(x+3,117,1,26,M[1]);q.rect(x+5,117,3,26,M[1]);q.rect(x-1,115,10,3,M[3]);q.rect(x-1,141,10,3,M[3]);}
    for(const x of[52,104]){q.rect(x,147,8,24,M[2]);q.rect(x,147,2,24,M[4]);q.rect(x+3,147,1,24,M[1]);q.rect(x+5,147,3,24,M[1]);q.rect(x-1,146,10,3,M[3]);q.rect(x-1,168,10,3,M[3]);}
    // the seal: an envelope, unopened, forever
    q.ell(82,128,19,19,M[0]);q.ell(81.6,127.6,18,18,M[3]);q.ell(82,128,16,16,M[1]);q.ell(82.4,128.6,15,15,MDARK[1]);q.ring(82,128,17,17,M[4],1);badge(q,82,128,24,M[4],MDARK[1],'#d84050');for(let i=0;i<16;i++){const a=i/16*TAU;q.set(82+Math.cos(a)*13.6,128+Math.sin(a)*13.6,COLD[0]);}
    q.rect(62,151,40,17,M[0]);q.rect(63,152,38,15,M[3]);q.rect(63,152,38,1,M[4]);txt(q,'RETURN TO',82.5,153.4,MDARK[0]);txt(q,'SENDER',82.5,160.4,MDARK[0]);
    q.outline('auto',{k:.45});p.stamp(q,0,0);
    // on top, either side of the judge: papers up to here, and a stamp that is never put away
    const t=new Px(p.w,p.h);for(let i=0;i<9;i++)t.rect(46+(i*7%3),68-i*2,15,2,i&1?'#fbfcff':'#c8d0e4');t.rect(46,50,14,1,'#ffffff');for(let i=0;i<5;i++)t.rect(104+(i%2),68-i*2,13,2,i&1?'#fbfcff':'#c8d0e4');t.ball(110,53,3,2.4,OAK);t.rect(109,54,3,3,OAK[2]);t.rect(105,57,11,2,BRASS[2]);t.rect(105,57,11,1,BRASS[4]);t.outline('auto',{k:.45});p.stamp(t,0,0);
    // lamps on the shoulders
    const l=new Px(p.w,p.h);for(const x of[33,131]){l.rect(x-1,94,3,16,M[1]);l.rect(x-1,94,1,16,M[4]);l.rect(x-3,106,7,3,M[2]);l.ball(x,89,5.6,5.6,['#88a4e0','#b4ccf8','#dcecff','#ffffff','#ffffff']);}l.outline('auto',{k:.5});p.stamp(l,0,0);
    shade(p,82,174,80,3.6);},
  live(p,o,f){for(const x of[33,131])halo(p,x,89,10+[0,0,1,1,1,0][f],10+[0,0,1,1,1,0][f],'#b8d4ff',[['40',.7],['20',1]]);// a page nobody has read slides off, now and then
    const y=[-1,8,20,34,50,-1][f];if(y>=0){const x=106+[0,3,0,4,1,0][f];p.rect(x+1,73+y,8,1,'#5c6c9080');p.poly([[x,68+y],[x+7,66+y+(f&1)*2],[x+9,71+y],[x+1,74+y]],'#5c6c90');p.poly([[x,67+y],[x+7,65+y+(f&1)*2],[x+8,70+y],[x+1,72+y]],'#fbfcff');p.line(x+2,69+y,x+5,68+y,MARB[1]);}}});

// Stand here. Don't lean on anything. The lamp points at whoever is in it.
// The witness stands on the top left tile; the top right one is the step up.
thing('witness_stand',{w:2,h:2,solid:['..','##'],seat:[0,0],rail:[49,64],size:[46,76],light:{x:8,y:-28,r:36,c:'#e0ecff',a:.95},paint(p){const M=MARB;
    // platform and step
    p.rect(5,48,24,24,M[1]);p.rect(5,48,24,14,MDARK[2]);p.rect(28,56,13,5,M[3]);p.rect(28,56,13,1,M[4]);
    // brass back rail on two posts
    for(const x of[4,25]){p.rect(x,37,2,16,BRASS[2]);p.rect(x,37,1,16,BRASS[4]);}p.rect(3,36,25,2,BRASS[2]);p.rect(3,36,25,1,BRASS[4]);
    // front: chest high, and colder than it looks
    p.rect(3,53,25,19,M[2]);p.rect(3,53,2,19,M[4]);p.rect(24,53,4,19,M[1]);p.rect(27,53,1,19,M[0]);p.rect(1,50,29,4,M[3]);p.rect(1,50,29,2,M[4]);p.rect(1,53,29,1,M[1]);p.rect(1,69,29,4,M[2]);p.rect(1,69,29,1,M[4]);p.rect(1,72,29,1,M[1]);p.rect(7,56,16,11,M[1]);p.rect(8,57,15,10,M[3]);p.rect(8,57,14,9,M[2]);p.rect(7,56,16,1,M[0]);badge(p,15,61.5,9,M[4],MDARK[1]);
    // the other front square: a plinth with the lamp bolted to it
    p.rect(31,60,11,12,M[2]);p.rect(31,60,2,12,M[4]);p.rect(39,60,3,12,M[1]);p.rect(30,57,13,4,M[3]);p.rect(30,57,13,1,M[4]);p.rect(30,60,13,1,M[1]);p.rect(30,70,13,3,M[2]);p.rect(30,70,13,1,M[4]);
    p.rect(35,22,3,36,IRON[2]);p.rect(35,22,1,36,IRON[4]);p.limb(bend([[36,24],[36,14],[30,10]],6),1.2,1.2,IRON);p.outline('auto',{k:.45});
    const q=new Px(p.w,p.h);q.poly([[31,5],[36,12],[29,20],[21,14]],IRON[1]);q.poly([[31,6],[34,11],[28,17],[23,13]],IRON[3]);q.line(30,7,24,12,IRON[4]);q.poly([[21,13],[29,20],[27,21],[20,16]],'#ffffff');q.line(20,16,27,21,'#c8dcff');q.outline('auto',{k:.45});p.stamp(q,0,0);
    // glass of water, untouched
    const w=new Px(p.w,p.h);w.rect(24,45,4,6,'#c8e4f8');w.rect(24,47,4,4,'#88bce8');w.rect(24,45,1,6,'#ffffff');w.outline('auto',{k:.5});p.stamp(w,0,0);
    p.behind=true;p.poly([[20,16],[27,21],[26,52],[2,52]],'#e8f2ff38');p.behind=false;shade(p,23,72,21,2.6);}});

// The public. Four to a row. People sit on the back row of tiles (dx 0-3, dy 0).
// They face the bench unless told dir:'down', which makes it a jury box: people behind a panel, looking at you.
thing('gallery_seats',{w:4,h:2,solid:['....','####'],seat:[0,0],rail:[31,44],size:[72,54],paint(p,o){const O=OAK,down=o.dir==='down',C=ramp(o.c||'#4868a8');
    if(down){// tall padded backs, then the panel
      for(let i=0;i<4;i++){const x=6+i*16;p.rect(x-1,8,14,26,O[1]);p.poly([[x-1,10],[x+1,6],[x+10,6],[x+12,10]],O[2]);p.line(x+1,6,x+10,6,O[4]);p.rect(x-1,10,1,24,O[3]);p.rect(x+1,10,10,22,C[2]);p.rect(x+1,10,10,1,C[1]);p.rect(x+1,10,1,22,C[3]);p.rect(x+10,10,1,22,C[1]);p.set(x+6,17,C[0]);p.set(x+5,16,C[4]);}
      p.rect(2,33,68,18,O[2]);p.rect(1,30,70,4,O[3]);p.rect(1,30,70,1,O[4]);p.rect(1,33,70,1,O[0]);for(let i=0;i<4;i++){const x=5+i*16;p.rect(x,36,14,11,O[1]);p.rect(x+1,37,13,10,O[3]);p.rect(x+1,37,12,9,O[2]);txt(p,String(i+1),x+7.5,39,O[4]);}p.rect(2,49,68,2,O[1]);}
    else{// from behind: a pew back with four numbers and somebody's initials
      p.rect(3,29,66,5,C[2]);p.rect(3,29,66,1,C[3]);for(const x of[19,35,51])p.rect(x,29,1,5,C[1]);
      p.rect(2,33,68,17,O[2]);p.rect(1,31,70,4,O[3]);p.rect(1,31,70,1,O[4]);p.rect(1,34,70,1,O[0]);for(let i=0;i<4;i++){const x=4+i*16;p.rect(x+1,37,14,10,O[1]);p.rect(x+2,38,13,9,O[3]);p.rect(x+2,38,12,8,O[2]);p.rect(x+6,40,5,4,BRASS[2]);p.rect(x+6,40,5,1,BRASS[4]);p.set(x+8,42,BRASS[0]);}p.rect(2,48,68,2,O[1]);}
    for(const x of[0,67]){p.rect(x,26,5,26,O[1]);p.rect(x,26,4,26,O[2]);p.rect(x,26,1,26,O[4]);p.rect(x,23,5,4,O[3]);p.rect(x,23,5,1,O[4]);p.rect(x,51,5,1,O[0]);}
    done(p,36,51,34,2.4,.42);}});

// A crest on a banner, on a stand. o.crest: moss ripple spore cloud honey dune neon colony. Without one, the Mail's own envelope.
// o.won:false hangs it unlit, as a grey outline of itself.
thing('banner_crest',{w:2,h:1,solid:true,size:[44,78],frames:6,fps:4,paint(p,o){const id=o.crest,c=o.c||(CRESTS[id]?CRESTS[id].col:'#3c5cac'),off=o.won===false,B=off?['#4c5470','#6c7490','#8c94ac','#acb4c8','#ccd4e0']:ramp(mix(c,'#2c2450',.28)),G=off?IRON:BRASS;
    // stand
    p.rect(20,6,3,66,G[2]);p.rect(20,6,1,66,G[4]);p.rect(22,6,1,66,G[1]);drum(p,21,69,73,8,2.2,G);p.ball(21,4,2.6,2.6,G);p.rect(2,8,39,3,G[2]);p.rect(2,8,39,1,G[4]);p.rect(2,10,39,1,G[1]);for(const x of[2,40])p.ball(x,9,2.2,2.2,G);p.outline('auto',{k:.42});
    // cloth: long, with a swallow tail and a gold hem
    const q=new Px(p.w,p.h),W=34,x0=5;for(let x=0;x<W;x++){const t=Math.min(1,Math.abs(x-16.5)/17),b=55+Math.round(t*8),k=Math.sin(x*.55+.6);q.rect(x0+x,11,1,b-11,k>.6?B[3]:k<-.6?B[1]:B[2]);q.rect(x0+x,b-3,1,2,G[k>.3?4:k<-.4?1:3]);q.set(x0+x,b,x%2?G[2]:G[1]);}
    q.rect(x0,11,1,50,B[4]);q.rect(x0+W-1,11,1,50,B[0]);q.rect(x0,12,W,2,B[1]);q.rect(x0+2,11,1,46,G[3]);q.rect(x0+W-3,11,1,46,G[2]);q.outline('auto',{k:.42});p.stamp(q,0,0);
    // a pale roundel, so every crest reads on every colour
    p.ell(21.5,33,16.4,16.4,off?'#5c6480':G[1]);p.ell(21.2,32.7,15.6,15.6,off?'#6c7490':G[3]);p.ell(21.5,33,14.4,14.4,off?'#7c84a0':'#fff6dc');
    if(id&&CRESTART[id]){const k=new Px(32,32);CRESTART[id](k);k.at().unclip();for(let y=0;y<32;y++)for(let x=0;x<32;x++){const v=k.d[y*32+x];if(v>>>24<140)continue;let col=v;if(off){const l=((v&255)*.3+(v>>>8&255)*.59+(v>>>16&255)*.11)/255;col=c32(['#5c6480','#7c84a0','#949cb4'][l>.66?2:l>.33?1:0]);}p.d[(y+17)*p.w+x+5]=col;}}else badge(p,21.5,33,18,off?'#949cb4':'#3c5cac',off?'#5c6480':'#ffffff');
    shade(p,21,73,12,2);},
  live(p,o,f){if(o.won===false)return;const g=[[9,20],[33,46],[31,18],[12,47],[35,30],[8,36]][f];twinkle(p,g[0],g[1],2,'#ffffff');}});

// ── Form 1-A: Return to Sender. Big enough to stand on, which is how it gets signed. ──
const FORM_INK='#3c4468',FORM_RULE='#a8b0c8';
/** Where King rolls: in from the ink, along the dotted line, one proud loop, and out. Points in form pixels. */
const KINGSIGN=(()=>{const P=[];for(let i=0;i<=26;i++){const u=i/26;P.push([14+u*30,61-Math.sin(u*Math.PI*1.5)*5]);}for(let i=1;i<=30;i++){const a=i/30*TAU;P.push([44+Math.sin(a)*8+i*.18,58+Math.cos(a)*8]);}for(let i=1;i<=34;i++){const u=i/34;P.push([49.4+u*37,66-Math.sin(u*Math.PI*2.5)*5*(1-u*.5)-u*3]);}return P;})();
/** t 0…1 of the signature, drawn into anything */
function kingSign(p,t,I='#28285c'){const n=Math.floor(KINGSIGN.length*t);for(let i=1;i<n;i++){const[x,y]=KINGSIGN[i],[a,b]=KINGSIGN[i-1],L=Math.hypot(x-a,y-b)||1,nx=-(y-b)/L,ny=(x-a)/L,dry=i/KINGSIGN.length;
    p.line(a,b,x,y,mix(I,'#8c90b8',Math.max(0,dry-.55)*.9),dry<.7?2:1);if(i%3===0)for(const k of[-1,1]){p.set(x+nx*3.2*k,y+ny*3.2*k,I);if(dry<.5)p.set(x+nx*4*k,y+ny*4*k,I);}}
  if(t>=1){const[x,y]=KINGSIGN[n-1],cx=x+7,cy=y-1;// he stops, he unrolls, he's very pleased: one crown print
    p.poly([[cx-4,cy+3],[cx-4,cy-3],[cx-2,cy],[cx,cy-4],[cx+2,cy],[cx+4,cy-3],[cx+4,cy+3]],I);p.rect(cx-3,cy+1,7,1,'#fbf8ec');p.set(cx-5,cy-5,I);p.set(cx+5,cy-5,I);p.set(cx,cy-6,I);}}
// flat: walk on it. signed:true puts King's signature on it (sign:0…1 for part of one, for a scene). o.title, o.lines to use it for other forms.
thing('form_giant',{w:8,h:5,flat:true,solid:false,size:[136,88],paint(p,o){p.at(4,4);const P=['#b8b49c','#dcd8c4','#f4f0e0','#fbf8ec','#ffffff'];
    // one sheet, slightly tired, one corner up
    p.poly([[2,3],[127,2],[129,80],[118,81],[1,80]],'#1c164040');p.poly([[0,1],[125,0],[127,68],[116,79],[1,78]],P[3]);p.clip();for(const x of[42,84])p.rect(x,0,1,80,P[2]);p.rect(0,39,128,1,P[2]);p.rect(0,40,128,1,P[4]);p.unclip();p.line(0,1,125,0,P[4]);p.line(0,1,1,78,P[4]);p.line(1,78,116,79,P[0]);p.line(125,0,127,68,P[1]);
    p.poly([[116,79],[127,68],[118,69]],P[1]);p.line(116,79,118,69,P[0]);p.line(118,69,127,68,P[4]);
    // letterhead
    badge(p,14,10.5,12,'#d84840',P[3]);txt(p,o.title||'FORM 1-A',31,5,FORM_INK,BOLD,0);txt(p,'IN TRIPLICATE',31,14,FORM_RULE,TINY,0);p.rect(6,21,114,1,FORM_INK);p.rect(6,23,114,1,FORM_RULE);
    p.rect(92,3,28,16,FORM_RULE);p.rect(93,4,26,14,P[3]);txt(p,'NO.',106,5,FORM_RULE);txt(p,'000001',106,12,'#d84840');
    // what it's about, and three boxes. Two came ready ticked. The dog is not leaving.
    const L=o.lines||['RETURN','TO SENDER'];txt(p,L[0],9,28,FORM_INK,BOLD,0);txt(p,L[1]||'',9,38,FORM_INK,BOLD,0);
    [['PLANET',1],['CONTENTS',1],['DOG',0]].forEach(([s,k],i)=>{const y=27+i*8;p.rect(76,y,6,6,FORM_INK);p.rect(77,y+1,4,4,P[4]);if(k){p.line(77,y+2,78,y+4,'#d84840');p.line(78,y+4,83,y-1,'#d84840');}txt(p,s,86,y,FORM_INK,TINY,0);});p.line(86,46,97,46,FORM_INK);
    // sign here, and nowhere else
    for(let x=14;x<104;x+=3)p.rect(x,66,2,1,FORM_INK);p.line(7,61,11,65,'#d84840',1);p.line(11,61,7,65,'#d84840',1);txt(p,'SIGN HERE',14,69,FORM_RULE,TINY,0);p.ring(112,56,8,8,'#e8a8a0',1);p.ring(112,56,6,6,'#e8a8a0',1);txt(p,'DUE',112.5,53.6,'#e8a8a0');
    if(o.signed)kingSign(p,1);else if(o.sign)kingSign(p,o.sign);}});

// Spilt ink. Flat, and safe to walk through, if you don't mind what happens to the carpet. o.c another ink
thing('ink_pool',{w:3,h:2,flat:true,solid:false,size:[56,38],frames:6,fps:3,paint(p,o){const c=o.c||'#28285c',I=[mix(c,'#080818',.5),c,mix(c,'#6870c8',.4),mix(c,'#a8b4f8',.65),'#f4f6ff'],blob=(k,col,dx=0,dy=0)=>{const pts=[];for(let i=0;i<40;i++){const a=i/40*TAU,r=1+Math.sin(a*4+.4)*.06+Math.sin(a*7+2)*.05+Math.cos(a*2)*.04;pts.push([27+dx+Math.cos(a)*(22.5-k)*r,19+dy+Math.sin(a)*(13.4-k)*r]);}p.poly(pts,col);};
    blob(0,I[0]);blob(1.4,I[1]);p.clip();p.unclip();for(const[x,y,a,b]of[[50,31,2.6,1.8],[4,30,2,1.4],[47,5,2,1.4],[53,24,1,1],[8,5,1.2,1]]){p.ell(x,y,a,b,I[0]);p.ell(x-.3,y-.4,a*.6,b*.6,I[1]);p.set(x-1,y-1,I[3]);}
    // light from the top left, sitting on the skin of it
    p.path(bend([[9,18],[11,12],[18,8.6],[27,7.6]],6),I[3]);p.path(bend([[10,20],[11.6,15]],3),I[2]);p.path(bend([[12,16],[14,12.6],[19,10.4]],5),I[4]);p.path(bend([[30,29],[38,27.6],[44,23]],6),I[2]);p.set(22,10,I[4]);},
  live(p,o,f){const c=o.c||'#28285c',H=mix(c,'#a8b4f8',.5),k=f/6;// one slow ring, as if something small had just got out
    p.clip();const a=2+k*13,b=1+k*7,al=['e0','c0','98','70','44','20'][f];for(let i=0;i<60;i++){const t=i/60*TAU,x=31+Math.cos(t)*a,y=20+Math.sin(t)*b;if((p.get(x,y)>>>24)>200)p.set(x,y,(t>Math.PI&&t<TAU*.9?H:mix(c,'#6870c8',.45))+al);}p.unclip();}});
})();
