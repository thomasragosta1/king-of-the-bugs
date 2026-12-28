'use strict';
// ─────────────────────────────────────────────────────────────
// title.js — everything before the adventure starts:
//   'title'     dawn meadow, logo, bug parade, Continue / New / Load / Options
//   'slots'     pick a save slot           push('slots',{mode:'load'|'new'|'save'}) → slot | null
//   'naming'    on-screen + real keyboard  push('naming',{...}) → string | null
//   'prologue'  eight lines over pixel vignettes, ends on black
//   'welcome'   once, for players coming back from the old game
// Pictures are painted once with PixelForge at 1 px = 2 units, like the world.
// ─────────────────────────────────────────────────────────────
(function(){

// ═════════ THE LOGO ═════════
// Letters are fat strokes: [x,y] nodes in a 100×100 box, stamped with a rounded square.
const GLYPH={
  K:{w:94,s:[[[18,14],[18,86]],[[80,14],[28,54]],[[42,46],[82,86]]]},
  I:{w:72,s:[[[36,14],[36,86]],[[18,14],[54,14]],[[18,86],[54,86]]]},
  N:{w:92,s:[[[17,86],[17,14],[75,86],[75,14]]]},
  G:{w:96,s:[[[80,28],[66,15],[45,13],[24,25],[15,50],[24,75],[45,87],[66,85],[81,74],[81,56],[58,56]]]},
  B:{w:92,s:[[[17,14],[17,86]],[[17,14],[52,14],[67,23],[67,38],[52,48],[20,48]],[[20,48],[57,48],[76,59],[76,74],[58,86],[17,86]]]},
  U:{w:98,s:[[[17,14],[17,60],[28,80],[49,87],[70,80],[81,60],[81,14]]]},
  S:{w:92,s:[[[76,27],[61,14],[38,13],[20,23],[21,39],[46,50],[69,60],[77,73],[61,86],[36,87],[15,75]]]},
};
const GOLD=['#fffbd0','#fff08a','#ffe045','#ffc820','#fba714','#ee7f12'];
/** Stamp one letter's strokes into a mask. Returns nothing; mask holds 1 where the letter is. */
function stampLetter(mask,W,H,glyph,ox,oy,sc,rot){
  const cs=Math.cos(rot),sn=Math.sin(rot),R=13.5*sc,mid=glyph.w/2;
  for(const line of glyph.s)for(let i=1;i<line.length;i++){
    const[ax,ay]=line[i-1],[bx,by]=line[i],n=Math.ceil(Math.hypot(bx-ax,by-ay)*sc*1.5);
    for(let k=0;k<=n;k++){
      const u=lerp(ax,bx,k/n)-mid,v=lerp(ay,by,k/n)-50,cx=ox+(mid+u*cs-v*sn)*sc,cy=oy+(50+u*sn+v*cs)*sc;
      const r=R*(1.06-(v+50)/100*.16);                       // heavier at the top, like brush lettering
      for(let y=Math.floor(cy-r);y<=cy+r;y++)for(let x=Math.floor(cx-r);x<=cx+r;x++){
        const dx=(x-cx)/r,dy=(y-cy)/r;if(dx*dx*dx*dx+dy*dy*dy*dy<=1&&x>=0&&y>=0&&x<W&&y<H)mask[y*W+x]=1;}
    }}
}
/** Fill, bevel, extrude and double-outline a word onto p. */
function drawWord(p,word,x,y,sc,wobble,deep){
  const W=p.w,H=p.h,all=new Uint8Array(W*H),letters=[];let cx=x;
  [...word].forEach((ch,i)=>{const g=GLYPH[ch],m=new Uint8Array(W*H),[rot,dy]=wobble[i];stampLetter(m,W,H,g,cx,y+dy,sc,rot);letters.push({m,x:cx,y:y+dy,w:g.w*sc});for(let k=0;k<m.length;k++)if(m[k])all[k]=1;cx+=g.w*sc+1;});
  const near=(m,px,py,r)=>{for(let j=-r;j<=r;j++)for(let i=-r;i<=r;i++){if(i*i+j*j>r*r+1)continue;const a=px+i,b=py+j;if(a>=0&&b>=0&&a<W&&b<H&&m[b*W+a])return true;}return false;};
  const body=new Uint8Array(W*H);                            // letters plus their thickness below
  for(let py=0;py<H;py++)for(let px=0;px<W;px++)for(let d=0;d<=deep&&!body[py*W+px];d++)if(py>=d&&all[(py-d)*W+px])body[py*W+px]=1;
  for(let py=0;py<H;py++)for(let px=0;px<W;px++){if(body[py*W+px])continue;if(near(body,px,py,2))p.set(px,py,'#1e1c56');else if(near(body,px,py,3))p.set(px,py,'#8fd0ff');}
  for(let py=0;py<H;py++)for(let px=0;px<W;px++)if(body[py*W+px]&&!all[py*W+px])p.set(px,py,py>0&&all[(py-1)*W+px]?'#a8341c':(px+py)%4===0?'#6c1c3c':'#7e2232');
  for(const L of letters){const m=L.m,at=(a,b)=>a>=0&&b>=0&&a<W&&b<H&&m[b*W+a];
    for(let py=0;py<H;py++)for(let px=0;px<W;px++){if(!m[py*W+px])continue;
      const v=clamp((py-L.y)/(100*sc),0,.999)*(GOLD.length-1),f=v-Math.floor(v);
      let c=GOLD[Math.floor(v)+(f>.7||(f>.45&&(px+py)&1)?1:0)];
      if(!at(px-1,py-1)&&!at(px,py-1))c='#ffffff';else if(!at(px-1,py))c='#fff6b8';
      else if(!at(px,py+1)||!at(px+1,py+1))c='#c4520e';else if(!at(px+1,py))c='#dd7410';
      p.set(px,py,c);}}
  // a dark seam wherever two letters touch
  for(let i=1;i<letters.length;i++){const a=letters[i-1].m,b=letters[i].m;for(let k=0;k<a.length;k++)if(b[k]&&!a[k]&&(a[k-1]||a[k-W]||a[k+1]))p.set(k%W,(k/W)|0,'#1e1c56');}
  return letters;
}
/** The bottlecap, worn upside down so the crimps make the points of a crown. The right side is bent.
 *  (x,y) is its top left; it is 36 px wide. Drawn column by column so it can tilt without breaking up. */
function drawCap(p,x,y,ink='#1e1c56'){
  const q=new Px(p.w,p.h),TIP=[6,4,1,0,1,4,6],R=['#7c0e30','#a81838','#d42836','#f04440','#ff7060','#ffa890'],LIT=[-1,0,1,1,0,-1,-1];
  for(let i=0;i<36;i++){
    const k=(i-17.5)/18.5,round=Math.sqrt(1-k*k),bent=i>28?(i-28)*.7:0,tilt=-(i-17)*.2,ph=i%7,base=y+3+round*2+bent+tilt,top=Math.round(base+TIP[ph]),foot=Math.round(y+17+round*3+tilt+bent*.2);
    const lit=3.7-Math.abs(k+.35)*1.8;                       // a round cap, lit from the upper left
    if(TIP[ph]>3&&i>1&&i<34)for(let j=Math.round(base+2);j<top;j++)q.set(x+i,j,'#5c2030');              // the dark inside, seen between the points
    for(let j=top;j<foot;j++){const flute=j<base+11?LIT[ph]:0;q.set(x+i,j,j<top+2?(ph<5?'#fff4c0':'#d8a058'):j>=foot-2?R[j===foot-1?0:1]:R[clamp(Math.round(lit+flute),0,5)]);}
  }
  // a cream star stamped on the band
  q.sprite(x+14,y+12,['...#...','..###..','#######','.#####.','.##.##.'],{'#':'#fff4c0'});
  q.outline(ink);q.outline(ink);p.stamp(q,0,0);
}
const SMALL={O:['.####.','######','##..##','##..##','##..##','######','.####.'],F:['######','######','##....','#####.','##....','##....','##....'],T:['######','######','..##..','..##..','..##..','..##..','..##..'],H:['##..##','##..##','##..##','######','##..##','##..##','##..##'],E:['######','######','##....','#####.','##....','######','######']};
const LOGO_W=172,LOGO_H=104;
/** 'KING OF THE BUGS' → one canvas, LOGO_W×LOGO_H px */
function makeLogo(){
  const W=LOGO_W,p=new Px(W,LOGO_H);
  drawWord(p,'KING',10,19,.33,[[-.05,1],[.03,0],[-.02,1],[.05,0]],4);
  // ribbon with OF THE
  const rib=new Px(W,LOGO_H),r=ramp('#d83a4a');
  rib.poly([[160,31],[170,31],[165,36],[170,41],[158,41]],r[1]);rib.gpoly([[119,24],[163,26],[163,39],[119,38]],r,{from:[119,24],to:[121,40]});rib.outline('#1e1c56');p.stamp(rib,0,0);
  let x=122;for(const w of['OF','THE']){for(const ch of w){p.sprite(x+1,30,SMALL[ch],{'#':'#6a1430'});p.sprite(x,29,SMALL[ch],{'#':'#fffbe8'});x+=7;}x+=3;}
  const L=drawWord(p,'BUGS',8,54,.42,[[-.04,0],[.02,1],[-.02,-1],[.05,0]],5);
  // the U is somebody: antennae and eyes
  const u=L[1],a=new Px(W,LOGO_H);
  for(const s of[-1,1]){const bx=u.x+(s<0?.17:.83)*u.w,by=u.y+4;a.curve(bx,by,bx+s*1,by-8,bx+s*6,by-10,'#fbb41c',2);a.ball(bx+s*7,by-10,2.4,2.4,'#ffd838',{spec:true});}
  a.outline('#1e1c56');a.outline('#1e1c56');for(let k=0;k<a.d.length;k++)if(a.d[k]>>>24&&!((p.d[k]>>>24)&&((k/W)|0)>u.y+1))p.d[k]=a.d[k];
  for(const s of[-1,1]){const ex=u.x+(s<0?.17:.83)*u.w,ey=u.y+12;p.ell(ex,ey,2.6,3.6,'#1e1c56');p.rect(ex-2,ey-3,2,2,'#ffffff');p.set(ex+1,ey+2,'#7878d0');}
  drawCap(p,4,2);
  return p.canvas();
}

// ═════════ THE MEADOW AT DAWN ═════════
// Everything below is in picture pixels (240×216); the scene is drawn at 2×.
const VIEW_W=240,VIEW_H=216,HORIZON=132,GROUND=204,SUN=74;
const TAU=Math.PI*2;
/** Repeat-safe rolling line: every term completes whole waves across the tile width */
const roll=(x,W,...terms)=>terms.reduce((y,[amp,waves,ph])=>y+Math.sin(x/W*TAU*waves+ph)*amp,0);

const DAWN=['#241f54','#332a6c','#4d3882','#73488f','#a05893','#cc6c8c','#ec8880','#f9ab78','#fdcf8c','#ffe9b4'];
function makeSky(){
  const p=new Px(VIEW_W,VIEW_H),n=DAWN.length-1;
  for(let y=0;y<VIEW_H;y++){const v=Math.pow(clamp(y/HORIZON,0,1),1.15)*n,i=Math.floor(v),f=v-i;
    for(let x=0;x<VIEW_W;x++)p.set(x,y,DAWN[Math.min(n,i+(f>.7||(f>.42&&(x+y)&1)?1:0))]);}
  // the sun, half out of bed
  for(const[r,c]of[[44,'#ffd89a'],[34,'#ffe4ac'],[25,'#fff2c8']])for(let y=-r;y<=0;y++)for(let x=-r;x<=r;x++){const d=x*x+y*y;if(d<=r*r&&(d<(r-3)*(r-3)||(x+y)&1))p.set(SUN+x,HORIZON-8+y,c);}
  p.ell(SUN,HORIZON-8,18,18,'#fffbe8');
  return p.canvas();
}

/** Dawn clouds: cream on top, rose below, violet underneath */
const dawnCloud=(w,h,seed)=>MenuKit.cloud(w,h,seed,['#fff4dc','#ffdcc0','#f8b8ac','#b87ca8','#8a68a8']);

/** Fill everything under y(x). tones: [rim, light, body, deep] */
function hill(p,yOf,tones,o={}){
  for(let x=0;x<p.w;x++){const y0=Math.round(yOf(x));for(let y=y0;y<p.h;y++){const d=y-y0;p.set(x,y,d<1?tones[0]:d<(o.lip||4)||(d<(o.lip||4)+2&&(x+y)&1)?tones[1]:d<(o.body||24)||(d<(o.body||24)+3&&(x+y)&1)?tones[2]:tones[3]);}}
}
/** Draw a repeating strip: fn(x offset) is called for each copy that touches the tile */
const wrapDraw=(W,x,pad,fn)=>{for(const o of[-W,0,W])if(x+o>-pad&&x+o<W+pad)fn(x+o);};

const FAR_W=480,MID_W=480,NEAR_W=480;
function makeMountains(){const p=new Px(FAR_W,70);
  hill(p,x=>20+roll(x,FAR_W,[9,3,.4],[5,7,1.2],[2,17,2])+Math.abs((x*9/FAR_W%1)-.5)*14,['#f6b49c','#c98aa8','#a876a6','#9a70a4'],{lip:3,body:12});return p.canvas();}
function makeForest(){const p=new Px(FAR_W,70),r=seeded(7);
  for(let i=0;i<86;i++){const x=i*FAR_W/86+r()*4,h=12+r()*11,y=30+roll(x,FAR_W,[5,2,1],[3,5,2]);wrapDraw(FAR_W,x,10,X0=>{for(let j=0;j<h;j++){const w=1+j*.34+(j%4<2?0:1.2);p.rect(Math.round(X0-w),Math.round(y-h+8+j),Math.round(w*2),1,j%4<1?'#a878a0':X0*7%3<1?'#6e5c96':'#655890');}});}
  hill(p,x=>36+roll(x,FAR_W,[5,2,1],[3,5,2]),['#8a6a98','#655890','#5c548a','#544f84']);return p.canvas();}

/** One giant mushroom: body on p, everything that glows also on g. (x,y) = foot. */
function giant(p,g,x,y,h,cap,glow,o={}){
  const haze=o.haze||0,tint=c=>mixHex(c,'#c88098',haze),R=ramp(tint(cap)),cw=h*(o.wide||.5),ch=h*.4,by=y-h+ch,lean=o.lean||0,st=ramp(tint('#e8d8d0')),dark=tint('#4a2c5c');
  p.limb([[x-lean,y+2],[x-lean*.3,y-h*.35],[x,by]],h*.085,h*.055,st);
  // skirt ring
  p.ell(x-lean*.1,by+h*.17,h*.11,h*.03,st[3]);p.ell(x-lean*.1,by+h*.19,h*.09,h*.02,st[1]);
  // gills: a dark ellipse with glowing ribs
  p.ell(x,by,cw*.94,ch*.24,dark);for(let i=-7;i<=7;i++){const u=i/7.6,gx=x+cw*.9*u,e=Math.sqrt(1-u*u)*ch*.22;p.line(gx,by,x+cw*.9*u*.8,by+e,tint(mixHex(glow,'#4a2c5c',.45)));g.line(gx,by,x+cw*.9*u*.8,by+e,glow);}
  // the cap, lit by the low sun
  const side=x<SUN+40?1:-1;for(let py=Math.floor(by-ch);py<=by+ch*.16;py++)for(let px=Math.floor(x-cw);px<=x+cw;px++){const u=(px-x)/cw,v=(by-py)/ch,curl=v<0?Math.abs(v)*2.2:0;if(u*u+(v>0?v*v:0)>1||curl>Math.abs(u)*1.1-.55&&v<0)continue;
    let t=.42+v*.42+u*side*.16-(u*u)*.18;p.set(px,py,R[clamp(Math.floor(t*5+((px+py)&1?.18:-.18)),0,4)]);}
  // spots
  for(const[su,sv,sr]of o.spots||[[-.5,.32,.13],[-.12,.62,.17],[.36,.36,.15],[.68,.14,.08],[-.8,.12,.07],[.12,.2,.07]]){const sx=x+su*cw,sy=by-sv*ch;p.ell(sx,sy,sr*cw,sr*cw*.62,tint(mixHex(glow,'#ffffff',.35)));p.ell(sx-1,sy-1,sr*cw*.55,sr*cw*.3,tint('#ffffff'));g.ell(sx,sy,sr*cw,sr*cw*.62,glow);}
}
// where they stand on the 480 px strip: [x, height, cap, glow, options]
const GIANTS=[
  [18,74,'#7a4ab8','#ff9ae8',{lean:3,haze:.22}],[56,34,'#3f86b0','#8ff0ff',{haze:.42}],[132,30,'#a84a88','#ffc0f0',{haze:.45,wide:.56}],
  [176,48,'#8a4aa8','#ffa8e0',{haze:.32,lean:-2}],[212,98,'#2f7fae','#86f4ff',{lean:-4,haze:.1,wide:.47}],[258,40,'#b85078','#ffd0a0',{haze:.35}],
  [318,86,'#8a46a8','#ffa0ea',{lean:3,haze:.14}],[352,44,'#3a90a0','#90ffe0',{haze:.34}],[398,62,'#c0506a','#ffc890',{haze:.24,lean:2}],[446,30,'#4a80b8','#a0f0ff',{haze:.45}],
];
function makeGiants(){const p=new Px(FAR_W,130),g=new Px(FAR_W,130);
  for(const[x,h,c,gl,o]of[...GIANTS].sort((a,b)=>a[1]-b[1]))wrapDraw(FAR_W,x,60,X0=>{const q=new Px(FAR_W,130),e=new Px(FAR_W,130);giant(q,e,X0,124,h,c,gl,o);q.outline('auto',{k:.55});for(let k=0;k<q.d.length;k++)if(q.d[k]>>>24){p.d[k]=q.d[k];g.d[k]=0;}for(let k=0;k<e.d.length;k++)if(e.d[k]>>>24)g.d[k]=e.d[k];});
  return{body:p.canvas(),glow:g.canvas()};}

function tree(p,x,y,s,c){p.rect(x-1,y-s*.5,2,s*.6,'#4a3a58');const r=ramp(c);p.ball(x+s*.35,y-s*.8,s*.5,s*.45,r);p.ball(x-s*.4,y-s*.85,s*.5,s*.45,r);p.ball(x,y-s*1.25,s*.6,s*.55,r,{amb:.12});}
function makeMidHill(){const p=new Px(MID_W,90),r=seeded(21),y=x=>26+roll(x,MID_W,[8,2,.6],[4,3,2.2],[2,7,1]);
  const q=new Px(MID_W,90);for(let i=0;i<30;i++){const x=i*MID_W/30+r()*10,s=6+r()*5;wrapDraw(MID_W,x,14,X0=>tree(q,X0,y(x)+3,s,i%3?'#3f8f74':'#5a9f68'));}q.outline('auto',{k:.5});p.stamp(q,0,0);
  hill(p,y,['#f4dc8c','#7fbc78','#5aa574','#4a9470'],{lip:3,body:20});
  for(let i=0;i<70;i++){const x=r()*MID_W,yy=y(x)+6+r()*40;p.rect(x,yy,2,1,'#74b878');p.set(x+2,yy-1,'#8cc880');}
  return p.canvas();}

const FLOWERS=[['#ff7a9c','#ffd0dc'],['#fff0f4','#ffd040'],['#ffc83c','#fff4a8'],['#a48cff','#e4dcff']];
function flower(p,x,y,[c,l],big){if(big){p.rect(x,y+2,1,4,'#2f8048');p.rect(x-1,y-1,3,3,c);p.set(x,y-2,c);p.set(x,y+2,c);p.set(x-2,y,c);p.set(x+2,y,c);p.set(x,y,l);p.set(x-1,y-1,l);}else{p.set(x,y,c);p.set(x-1,y,c);p.set(x+1,y,c);p.set(x,y-1,c);p.set(x,y+1,'#3a8a48');p.set(x,y,l);}}
const tuft=(p,x,y,c,l)=>{p.line(x,y,x-2,y-3,c);p.line(x+1,y,x+1,y-4,l);p.line(x+2,y,x+4,y-3,c);};
function makeNearHill(){const p=new Px(NEAR_W,80),r=seeded(5),y=x=>12+roll(x,NEAR_W,[6,2,2.4],[3,5,.3]);
  hill(p,y,['#fdf0a0','#a8d860','#74c054','#5cae50'],{lip:3,body:26});
  for(let i=0;i<60;i++){const x=r()*NEAR_W,yy=y(x)+7+r()*34;tuft(p,x,yy,'#5cae50','#a0d868');}
  for(let i=0;i<46;i++){const x=r()*NEAR_W,yy=y(x)+5+r()*26;flower(p,x,yy,FLOWERS[i%4],false);}
  return p.canvas();}
/** The strip the bugs march along */
function makeGround(){const p=new Px(NEAR_W,56),r=seeded(11),y=x=>5+roll(x,NEAR_W,[2,4,1],[1,9,.5]);
  hill(p,y,['#e8f890','#8cd45c','#68be4c','#4ea24a'],{lip:3,body:30});
  for(let i=0;i<70;i++)tuft(p,r()*NEAR_W,14+r()*34,'#4ea24a','#94dc64');
  for(let i=0;i<34;i++)flower(p,r()*NEAR_W,10+r()*18,FLOWERS[(i*7)%4],i%3===0);
  return p.canvas();}
/** Tall blades right in front of the camera */
function makeBlades(){const p=new Px(NEAR_W,34),r=seeded(3);
  for(let i=0;i<150;i++){const x=i*NEAR_W/150+r()*3,h=8+r()*13+roll(x,NEAR_W,[5,4,1]),b=(r()-.5)*9,c=['#1f6448','#2a7a4a','#358c4c'][i%3];wrapDraw(NEAR_W,x,12,X0=>{for(let k=0;k<=h;k++){const t=k/h,w=2.6*(1-t);p.rect(Math.round(X0+b*t*t-w/2),Math.round(34-k),Math.max(1,Math.round(w)),1,t>.8?'#5cb458':c);}});}
  for(let i=0;i<14;i++){const x=r()*NEAR_W;p.line(x,34,x+1,14,'#2a7a4a');flower(p,Math.round(x+1),12,FLOWERS[i%4],true);}
  return p.canvas();}

/** Painted on first use, then kept: about 30 small canvases. */
let ART=null;
function art(){if(ART)return ART;const g=makeGiants();
  return ART={logo:makeLogo(),sky:makeSky(),clouds:[dawnCloud(74,24,3),dawnCloud(50,17,8),dawnCloud(34,12,5),dawnCloud(94,28,12)],mountains:makeMountains(),forest:makeForest(),giants:g.body,glow:g.glow,mid:makeMidHill(),near:makeNearHill(),ground:makeGround(),blades:makeBlades(),shine:makeCanvas(LOGO_W,LOGO_H)};}

/** Tile a strip horizontally. off = how far it has scrolled to the right. */
function strip(im,off,y){const w=im.width;for(let x=((off%w)+w)%w-w;x<VIEW_W;x+=w)X.drawImage(im,Math.round(x*2)/2,y);}
const CLOUDS=[[0,20,14,.05],[1,120,30,.075],[2,70,56,.035],[3,205,46,.045],[2,250,18,.06],[1,300,70,.03]];   // [picture,x,y,speed]

const Meadow={
  /** t = frames. dim 0..1 darkens it for menus. */
  draw(t){
    const a=art(),cam=t*.11;X.save();X.scale(2,2);X.drawImage(a.sky,0,0);
    // last stars
    for(let i=0;i<26;i++){const x=hash2(i,1)*VIEW_W,y=hash2(i,2)*62,b=Math.sin(t*.03+i*2.1);if(b<-.3)continue;X.globalAlpha=(1-y/70)*(b*.4+.6);X.fillStyle='#fff';X.fillRect(x|0,y|0,1,1);if(i%7===0&&b>.7){X.fillRect((x|0)-1,y|0,3,1);X.fillRect(x|0,(y|0)-1,1,3);}}
    X.globalAlpha=1;this.saucer(t);
    for(const[k,x,y,v]of CLOUDS){const im=a.clouds[k],W=VIEW_W+120;X.drawImage(im,Math.round((((x+t*v)%W+W)%W-100)*2)/2,y);}
    strip(a.mountains,cam*.08,HORIZON-34);strip(a.forest,cam*.16,HORIZON-32);
    strip(a.giants,cam*.24,HORIZON-104);
    // the mushrooms breathe
    X.globalAlpha=.55+Math.sin(t*.03)*.35;strip(a.glow,cam*.24,HORIZON-104);X.globalAlpha=1;
    for(const[x,h,,gl]of GIANTS){const gx=(x+cam*.24)%FAR_W,r=h*.5;for(const o of[0,-FAR_W]){if(gx+o<-60||gx+o>VIEW_W+60)continue;X.fillStyle=gl;for(let k=3;k;k--){X.globalAlpha=.05+Math.sin(t*.03)*.018;X.beginPath();X.ellipse(gx+o,HORIZON+20-h+h*.3,r*(.55+k*.28),r*(.45+k*.24),0,0,TAU);X.fill();}}}
    X.globalAlpha=1;strip(a.mid,cam*.45,HORIZON-20);
    // ground mist, sliding the other way
    X.fillStyle='#ffd8c8';for(let i=0;i<5;i++){X.globalAlpha=.13;const w=120+i*24,x=((i*97-t*(.05+i*.02))%(VIEW_W+w)+VIEW_W+w)%(VIEW_W+w)-w;X.fillRect(Math.round(x),HORIZON+8+i*6,w,3);X.fillRect(Math.round(x+14),HORIZON+7+i*6,w-34,1);X.fillRect(Math.round(x+22),HORIZON+11+i*6,w-50,1);}
    X.globalAlpha=1;strip(a.near,cam*.7,HORIZON+18);this.spores(t);strip(a.ground,cam,GROUND-10);X.restore();
  },
  front(t){X.save();X.scale(2,2);strip(art().blades,t*.11*1.3,VIEW_H-24+Math.round(Math.sin(t*.02)));X.restore();},
  /** A tiny light that is definitely a planet */
  saucer(t){const seg=Math.floor(t/210),at=n=>[24+hash2(n,41)*196,12+hash2(n,42)*66],a=at(seg-1),b=at(seg),k=ease.inOut((t%210)/46),x=Math.round(lerp(a[0],b[0],k)),y=Math.round(lerp(a[1],b[1],k)+Math.sin(t*.05)*1.5),on=(t>>3)%3;
    if(k>0&&k<1){X.globalAlpha=.35;X.fillStyle='#c8fff0';const q=ease.inOut((t%210-7)/46);X.fillRect(Math.round(lerp(a[0],b[0],q)),Math.round(lerp(a[1],b[1],q)),4,1);}
    X.globalAlpha=.25;X.fillStyle='#a0ffe8';X.fillRect(x-4,y-1,9,3);X.fillRect(x-2,y-3,5,7);X.globalAlpha=1;X.fillStyle='#fff';X.fillRect(x-1,y-1,3,1);X.fillStyle='#d8d0ff';X.fillRect(x-3,y,7,1);X.fillStyle=['#ff6a8a','#ffe860','#6affc8'][on];X.fillRect(x-2+on*2,y+1,1,1);},
  spores(t){for(let i=0;i<30;i++){const s=.12+hash2(i,7)*.2,life=(t*s+hash2(i,8)*150)%150,x=hash2(i,9)*VIEW_W+Math.sin(t*.012+i)*9,y=HORIZON+52-life;X.globalAlpha=Math.sin(life/150*Math.PI)*.9;X.fillStyle=['#a8fff0','#ffd0f4','#fff4b0'][i%3];X.fillRect(Math.round(x),Math.round(y),i%5?1:2,i%5?1:2);}X.globalAlpha=1;},
};

// ═════════ THE PARADE ═════════
/** Random bugs march across the meadow. A very small pillbug always comes last. */
const Parade={
  bugs:[],tail:null,rest:0,todo:[],
  /** Ordinary, walking, non-spoiler species */
  cast(){const pool=DEX.filter(id=>{const b=BUGS[id];return !b.rare&&b.type!=='COSMIC'&&b.base.spd>=30&&id!=='pillbug';});const out=[];while(out.length<5)out.push(pool.splice(Math.floor(Math.random()*pool.length),1)[0]);return out;},
  start(ids,x0){this.bugs=ids.map((id,i)=>({id,x:x0+i*68,dy:(i*5)%4,ph:i*7,fly:BUGS[id].type==='FLYING'}));this.tail={x:x0+ids.length*68+6,lag:0,roll:0,ph:0};this.rest=0;},
  update(){
    if(!this.bugs.length){                                    // paint the next marchers one at a time, so nothing stutters
      if(this.todo.length&&this.rest%20===0){const id=this.todo[(this.rest/20)%5];BugArt.get(id,{frame:(this.rest/100|0)%2});}
      if(++this.rest>=200)this.start(this.todo,VIEW_W+8);return;}
    for(const b of this.bugs){b.x-=.42;b.ph++;}
    const p=this.tail;p.ph++;p.x-=.42;                        // the little one drops behind, curls up and rolls to catch up
    if(p.roll){p.roll--;p.lag=Math.max(0,p.lag-1.1);}else{p.lag+=.17;if(p.lag>34)p.roll=32;}
    if(p.x+p.lag<-20){this.bugs=[];this.todo=this.cast();}},
  draw(){X.save();X.scale(2,2);
    const shade=(x,w)=>{X.globalAlpha=.28;X.fillStyle='#1c4a38';X.beginPath();X.ellipse(x,GROUND+1,w,3,0,0,TAU);X.fill();X.globalAlpha=1;};
    for(const b of this.bugs){if(b.x>VIEW_W||b.x<-64)continue;const f=(b.ph/14|0)%2,x=Math.round(b.x*2)/2,y=GROUND-57+b.dy-(b.fly?7+Math.round(Math.sin(b.ph*.07)*2.5):f);shade(x+32,20);X.drawImage(BugArt.get(b.id,{frame:f}),x,y);}
    const p=this.tail;if(p&&this.bugs.length){const x=Math.round((p.x+p.lag)*2)/2;if(x<VIEW_W){shade(x+8,5);const im=BugArt.mini('pillbug','left',(p.ph>>3)%2);if(p.roll){X.translate(x+8,GROUND-5);X.rotate(-Math.floor(p.ph/4)%4*Math.PI/2);X.drawImage(im,-8,-9);}else X.drawImage(im,x,GROUND-13);}}
    X.restore();},
};

// ═════════ STARTING AND LOADING ═════════
/** Chapter one from the top. G must already hold the new state. */
function beginStory(slot){
  currentSlot=slot;Scenes.reset('world',{map:'dept'});Save.write(slot,true);
  App.hold=null;Fx.cover=1;Fx.to(0,40);Script.run(MAPS.dept.onEnter);
}
/** Load a slot and step into the world. Saves that never got past the opening (or came from the old game) begin at the beginning. */
async function playSlot(n){
  if(loading)return;const s=Save.info(n);let who=null;
  for(;s;){   // saves from before there was a choice are asked once: who you are, if the story hasn't begun, and how much help
    if(s.nobody&&!(who=await Scenes.push('hero',{who})))return;
    if(Opts.helpSet||await Scenes.push('guidance',who?Object.assign({},s,{who}):s))break;if(!who)return;}
  loading=true;Sfx('powerup');Fx.irisAt(GW/2,GH/2);await Fx.to(1,26,'#000','iris');loading=false;
  if(!Save.load(n)){UI.toast('That save could not be read.');Fx.to(0,16,'#000','iris');return;}
  if(!G.quest&&!G.flags.gameDone){if(who)G.who=who;Fx.cover=0;await Scenes.push('prologue');beginStory(n);return;}
  if(!MAPS[G.map])Object.assign(G,G.rest&&MAPS[G.rest.map]?G.rest:{map:'dept',x:undefined,y:undefined});
  Scenes.reset('world',{map:G.map,x:G.x,y:G.y,dir:G.dir});
  if(!World.ground(World.player.x,World.player.y))World.place(World.player,...World.map.start);   // the map changed since this was saved
  World.spawnFollower(true);
  if(World.map.onLoad)World.map.onLoad();   // onEnter is for arriving on foot; this is for picking up where you left off
  Fx.to(0,26,'#000','iris');
}
App.play=playSlot;
let loading=false;
async function newGame(){
  if(!Save.works()&&!await Scenes.push('confirm',App.on?{title:'NOTHING CAN BE SAVED',text:'You can play, but nothing will be kept. Your iPhone may be *full.*',yes:'Play anyway',no:'Back'}
    :{title:'THIS BROWSER CANNOT SAVE',text:'You can play, but nothing will be kept. A *private window* or a full phone does that.',yes:'Play anyway',no:'Back'}))return;
  // Who, where, how much help, which name. B goes one question back, and before the first one back to the title
  const was=[Opts.help,Opts.arrows,Opts.helpSet],clear=()=>{if(App.hold!==null){App.hold=null;Cloud.look();}};let who=null,slot=0,name=null;
  const ASK=[async()=>{clear();who=await Scenes.push('hero',{who});return who;},
    async on=>{clear();if(Save.any()){const n=await Scenes.push('slots',{mode:'new'});if(n===null||n===undefined)return false;slot=n;}else{slot=0;if(!on)return false;}App.hold=slot;return true;},   // nothing from iCloud may move in here while a name is being chosen
    ()=>Scenes.push('guidance',{who}),
    async()=>{name=await Scenes.push('naming',{});return name;}];
  for(let i=0,on=true;i<ASK.length;i+=on?1:-1){if(i<0){[Opts.help,Opts.arrows,Opts.helpSet]=was;saveOpts();return;}on=!!await ASK[i](on);}   // i<0: no new game after all, the other saves keep the guide they had
  await Fx.to(1,20);Fx.cover=0;G=freshState();G.name=name;G.who=who;await Scenes.push('prologue');
  beginStory(slot);
}

// ═════════ SCENE: TITLE ═════════
let clock=300;          // shared by every scene that shows the meadow, so it never jumps
let awake=false;        // has anybody pressed anything yet? (browsers stay silent until then)
Scenes.register('title',{
  enter(a){
    currentSlot=null;   // nobody is playing now. Closing the page here must not save the last game again, or Continue would offer that one
    if(App.on){Cloud.look(true);this.news=Cloud.news;}   // and iCloud may put things right
    this.back=Legacy.run();this.menu=!!a.menu;this.mt=0;this.busy=false;this.refresh();
    if(!Parade.bugs.length)Parade.start(Parade.cast(),this.menu?VIEW_W*.4:64);
    if(awake||App.on)Music('title');if(!this.menu)Input.capture=()=>{this.anyKey=true;return false;};
    UI.focus.title=this.latest===null?'new':'continue';
  },
  leave(){Input.capture=null;},
  refresh(){this.latest=Save.latest();this.info=this.latest===null?null:Save.info(this.latest);},
  update(){
    clock++;Parade.update();if(App.on)this.phone();
    if(this.menu){this.mt++;return;}
    if(this.t>10&&(this.anyKey||Input.tap||Object.keys(Input.edge).length)){
      awake=this.menu=true;Input.capture=null;Input.edge={};Input.tap=null;Music('title');Sfx('powerup');Fx.flash('#fff4d0',12);
      if(this.back.length)Scenes.push('welcome',{saves:this.back});
    }},
  /** The app: a save may arrive from iCloud at any moment. The buttons move then, so a tap that was meant for the old place doesn't count. */
  phone(){if(this.news!==Cloud.news){this.news=Cloud.news;const had=this.latest;this.refresh();if((had===null)!==(this.latest===null)){this.calm=20;if(!this.busy)UI.setFocus(this.latest===null?'new':'continue','title');}}
    if(this.calm>0){this.calm--;UI.fire=null;}if(Cloud.offer&&this.menu&&!this.busy&&this.mt>40)this.go(()=>Cloud.choose());},
  /** Run a menu choice; the title stays put and deaf until it comes back */
  async go(fn){if(this.busy)return;this.busy=true;await fn();this.busy=false;this.refresh();if(this.latest===null&&UI.isFocus('continue'))UI.setFocus('new','title');},
  draw(){
    const a=art(),t=clock;Meadow.draw(t);
    // the logo drops in, then floats
    const k=this.menu?ease.out(this.mt/22):0,drop=this._args&&this._args.menu?0:(1-ease.bounce((this.t-6)/50))*-240,ly=Math.round(lerp(22,4,k)+drop+Math.sin(t*.035)*2),lx=(GW-LOGO_W*2)/2;
    X.drawImage(a.logo,lx,ly,LOGO_W*2,LOGO_H*2);this.shine(a,lx,ly,t);
    Parade.draw();Meadow.front(t);
    if(this.t<30&&!this.menu){X.globalAlpha=1-this.t/30;X.fillStyle='#0c0d16';X.fillRect(0,0,GW,GH);X.globalAlpha=1;}
    if(!this.menu){if(this.t>64&&(this.t>>5)%3){const s={keys:'PRESS ANY KEY',pad:'PRESS ANY BUTTON',touch:'TAP TO START'}[Touch.on?'touch':Input.mode];TO(s,GW/2,262,16,'#fffbe8','center','head','#1e1c56',3);}return;}
    if(this.busy)return;
    // buttons slide up from below
    const up=n=>Math.round((1-ease.back((this.mt-n)/20))*60);
    let y=214;if(this.info){if(this.mt>4&&MenuKit.saveCard('continue',16,y+up(4),448,88,this.info,{label:'CONTINUE'}))this.go(()=>playSlot(this.latest));y=312;}
    else y=236;
    const row=[['new','New Game','#a8e0a0'],['load','Load','#a8d0f0'],['options','Options','#e8d0f0']],w=140,gap=14,x0=(GW-row.length*(w+gap)+gap)/2;
    row.forEach(([id,label,color],i)=>{if(this.mt>8+i*3&&UI.btn(id,x0+i*(w+gap),y+up(8+i*3),w,44,label,{color,size:24}))this.go({new:newGame,load:()=>Scenes.push('slots',{mode:'load'}),options:()=>Scenes.push('options')}[id]);});
  },
  /** A band of light sweeps the letters now and then, and the crown twinkles */
  shine(a,lx,ly,t){const c=t%330;if(c<44){const g=a.shine.getContext('2d'),x=c*6-40;g.globalCompositeOperation='source-over';g.clearRect(0,0,LOGO_W,LOGO_H);g.drawImage(a.logo,0,0);g.globalCompositeOperation='source-in';g.fillStyle='rgba(255,255,255,.55)';g.beginPath();g.moveTo(x,LOGO_H);g.lineTo(x+34,0);g.lineTo(x+52,0);g.lineTo(x+18,LOGO_H);g.fill();X.drawImage(a.shine,lx,ly,LOGO_W*2,LOGO_H*2);}
    const s=(t+200)%330;if(s<24){const r=s<12?s/3:(24-s)/3,cx=lx+64,cy=ly+16;X.fillStyle='#fff';X.fillRect(cx-1,Math.round(cy-r*2.5),2,Math.round(r*5));X.fillRect(Math.round(cx-r*2.5),cy-1,Math.round(r*5),2);}},
});

/** Dimmed meadow used behind the other start-up screens */
function dusk(a=.55){clock++;Meadow.draw(clock);X.globalAlpha=a;X.fillStyle='#141238';X.fillRect(0,0,GW,GH);X.globalAlpha=1;}

// ═════════ SCENE: WHO YOU ARE ═════════
// push('hero',{who}) → 'guy', 'girl' or null to go back. The first question of a new game. Nobody is chosen when you come in (unless you come back
// to it), so nobody is the normal one: left or right takes a step forward, A or a tap means it.
const _shade=new Map(),shade=(im,a)=>{const k=im;let c=_shade.get(k);if(!c){if(_shade.size>40)_shade.clear();c=makeCanvas(im.width,im.height);const g=c.getContext('2d');g.drawImage(im,0,0);g.globalCompositeOperation='source-atop';g.globalAlpha=a;g.fillStyle='#141238';g.fillRect(0,0,c.width,c.height);_shade.set(k,c);}return c;};
Scenes.register('hero',{
  TWO:['guy','girl'],
  enter(a){this.who=a.who||null;this.got=null;this.g=0;this.call=0;this.fwd=this.TWO.map(w=>w===this.who?1:0);this.gear=freshState().gear;},
  choose(w){if(this.got)return;this.who=this.got=w;this.g=0;Sfx('caught');Input.buzz(20);},
  step(w){if(w===this.who)return;this.who=w;Sfx('tick');},
  // the second tap of a double tap comes in here: whoever stands under it was not chosen
  calm(){return this.t<33;},
  update(){if(this.call)this.call--;this.TWO.forEach((w,i)=>{this.fwd[i]+=((w===this.who?1:0)-this.fwd[i])*.25;});
    if(this.got){if(++this.g>54)Scenes.pop(this.got);return;}
    if(Input.pressed('b')){Sfx('back');Scenes.pop(null);return;}
    if(Input.repeat('left'))this.step('guy');else if(Input.repeat('right'))this.step('girl');
    if((Input.pressed('a')||Input.pressed('start'))&&!this.calm()){if(this.who)this.choose(this.who);else if(!this.call){this.call=26;Sfx('tick');}}},   // A before anybody is chosen: both of them jump up and down
  draw(){dusk(.34);
    // a hill of their own, with a light on whoever has stepped forward
    X.fillStyle='#234a48';X.beginPath();X.ellipse(GW/2,470,330,128,0,0,TAU);X.fill();X.fillStyle='#3a7a50';X.beginPath();X.ellipse(GW/2,476,326,128,0,0,TAU);X.fill();X.fillStyle='#2f6848';for(let i=0;i<40;i++){const x=hash2(i,31)*GW,d=Math.abs(x-GW/2)/GW;X.fillRect(x|0,(358+d*52+hash2(i,32)*36)|0,8,4);}
    this.TWO.forEach((w,i)=>{const cx=i?348:132,f=this.fwd[i],me=w===this.who,out=this.who&&!me,g=this.got&&me?this.g:0,k=4,foot=380+Math.round(f*2)*4;
      if(f>.05){X.globalAlpha=f*.5;X.fillStyle='#fff0a8';X.beginPath();X.ellipse(cx,foot-2,104,19,0,0,TAU);X.fill();X.globalAlpha=f*.6;X.beginPath();X.ellipse(cx,foot-2,76,13,0,0,TAU);X.fill();}
      X.globalAlpha=.32;X.fillStyle='#0c1830';X.beginPath();X.ellipse(cx,foot-3,g?44:54,9,0,0,TAU);X.fill();X.globalAlpha=1;
      // breathing, blinking, and jumping for joy
      const t=clock+i*71,hop=g?Math.abs(Math.sin(g/54*Math.PI*2))*36:this.call?Math.abs(Math.sin(this.call/26*Math.PI*2))*14:0,glad=g||(this.got&&this.g>8)||this.call,face=glad?'glad':t%170<7||(t%470>14&&t%470<21)?'blink':undefined;
      const o={who:w,gear:this.gear,pose:g>3?'joy':undefined,face},im0=Chars.standing(o),im=out?shade(im0,.42):im0,x=Math.round(cx-48*k),y=Math.round((foot-94*k-hop)/2)*2,cut=60,b=!hop&&(t%104)<52?k:0;
      X.save();if(!i){X.translate(cx*2,0);X.scale(-1,1);}   // they look at each other
      X.drawImage(im,0,cut,96,96-cut,x,y+cut*k,96*k,(96-cut)*k);X.drawImage(im,0,0,96,cut,x,y+b,96*k,cut*k);X.restore();
      if(me&&!g){const ay=88+Math.round(Math.sin(clock*.1)*2)*2;for(const[c,d]of[['#1c2030',0],['#f8d048',3]]){X.fillStyle=c;X.beginPath();X.moveTo(cx-17+d*1.6,ay-2+d);X.lineTo(cx+17-d*1.6,ay-2+d);X.lineTo(cx,ay+18-d*1.4);X.fill();}}
      if(g)for(let j=0;j<16;j++){const a=j/16*TAU+.2,q=ease.out(Math.min(1,g/34)),r=60+q*(80+hash2(j,33)*50),s=g>40?2:j%3?6:8;if(g>50&&j%2)continue;X.fillStyle=['#ffe860','#ffffff','#80ffe0','#ffa0c0'][j%4];X.fillRect(Math.round((cx+Math.cos(a)*r)/2)*2,Math.round((foot-170+Math.sin(a)*r*1.1+q*q*18)/2)*2,s,s);}
      if(UI.hit(w,i?244:8,44,228,358,{nofocus:true,sfx:' '})&&!this.calm())this.choose(w);});
    UI.header('WHO ARE YOU?');UI.footer([['a','Choose'],['b','Back']]);},
});

// ═════════ SCENE: GUIDE ON OR OFF ═════════
// push('guidance',{who,gear}) → true once a card was picked (Opts.guide holds which), null to go back. Asked at every new game; Options can change it later.
Scenes.register('guidance',{
  enter(a){this.you={who:a.who,gear:a.gear||freshState().gear};UI.setFocus(Opts.helpSet&&!Opts.help?'off':'on','guidance');},
  update(){if(Input.pressed('b')){Sfx('back');Scenes.pop(null);}},
  put(v){Opts.guide=v?'on':'off';saveOpts();Sfx('select');Scenes.pop(true);},
  draw(){dusk();UI.header('HOW DO YOU WANT TO PLAY?');
    const C=[['on','GUIDE ON','#3a78b8','Follow the arrow.'],['off','GUIDE OFF','#b8583c','No arrow. Ask around.']];
    C.forEach(([id,name,col,text],i)=>{const x=16+i*228,y=70,w=220,h=248,on=UI.isFocus(id);
      UI.panel(x,y,w,h,'card',{bg:on?'#fffdf0':'#dcdccf',line:on?'#f8c838':'#2b3044'});cutRect(x+10,y+10,w-20,124,'#2b3044',4);this.scene(x+13,y+13,w-26,118,i===0,on);
      cutRect(x+10,y+144,w-20,34,col,4);H(name,x+w/2,y+167,12,'#fff','center');wrap(text,w-32,22).forEach((l,j)=>T(l,x+w/2,y+206+j*25,22,INK,'center'));if(on)UI.cursor(x-2,y+160);
      if(UI.hit(id,x,y,w,h,{sfx:this.t<33?' ':'select'})&&this.t>32)this.put(i===0);});   // not with the second tap of a double tap
    T('You can change your mind in Options.',GW/2,356,20,'#fff8d8','center');UI.footer([['a','Choose'],['b','Back']]);},
  /** The same meeting twice: once with all the help on, once with just two people talking */
  scene(x,y,w,h,help,on){const t=on?clock:0,k=2;X.save();X.beginPath();X.rect(x,y,w,h);X.clip();X.fillStyle='#8cd068';X.fillRect(x,y,w,h);X.fillStyle='#7cc058';for(let i=0;i<14;i++)X.fillRect(x+Math.floor(hash2(i,1)*w/4)*4,y+Math.floor(hash2(i,2)*h/4)*4,8,4);X.fillStyle='#e0c088';X.fillRect(x,y+82,w,26);X.fillStyle='#c8a068';X.fillRect(x,y+108,w,2);
    X.translate(x,y);X.scale(k,k);const f=on?(t>>4)%4:0;Chars.draw(X,'player',help?26:32,49,'right',help?f:0,this.you);Chars.draw(X,'margo',help?74:64,49,'left',0,{});
    if(help){const b=Math.sin(t*.1)*2;X.fillStyle='#1c2030';X.beginPath();X.moveTo(67,17+b);X.lineTo(81,17+b);X.lineTo(74,26+b);X.fill();X.fillStyle='#f8d048';X.beginPath();X.moveTo(69.5,18+b);X.lineTo(78.5,18+b);X.lineTo(74,24+b);X.fill();X.fillStyle='rgba(18,20,34,.86)';X.fillRect(4,3,62,10);X.fillStyle='#f8d048';X.fillRect(7,5,2,4);X.fillRect(7,10,2,1);X.fillStyle='#fff';for(const[a,q]of[[12,14],[28,9],[39,20]])X.fillRect(a,7,q,2);}
    else{X.fillStyle='#1c2030';X.fillRect(38,3,50,20);X.fillRect(60,23,6,3);X.fillStyle='#fff';X.fillRect(39,4,48,18);X.fillRect(61,22,4,3);const n=on?(t>>3)%12:12;X.fillStyle='#5a6078';[[42,8,18],[62,8,20],[42,13,9],[53,13,24],[42,18,16]].forEach(([a,q,l],i)=>{if(i*2<n)X.fillRect(a,q,l,2);});}
    X.restore();},
});

// ═════════ SCENE: SLOTS ═════════
// push('slots',{mode}) → slot number or null. 'load' plays one and also holds the save codes · 'new' 'save' 'paste' choose where to write · 'copy' chooses one to read. card: what is in the code ('paste')
// Only in the app: 'cloud' shows what waits in iCloud because no slot is free, 'swap' chooses the slot it trades places with
Scenes.register('slots',{
  enter(a){this.mode=a.mode||'load';this.read();if(this.mode==='load')Pack.warm();const empty=this.info.findIndex(i=>!i),first=this.mode==='new'||this.mode==='paste'?Math.max(0,empty):Save.latest();UI.setFocus(first===null&&this.mode==='load'?'paste':'slot'+(first||0),'slots');},
  read(){this.news=Cloud.news;this.info=[0,1,2].map(n=>this.mode!=='cloud'?Save.info(n):Cloud.waiting[n]?Cloud.waiting[n].info:null);},
  /** For the questions before a save is lost */
  gone:()=>Cloud.on?' for good, *on your other devices too*.':Cloud.all?' from this iPhone. iCloud is off, so nothing changes there.':' for good.',
  update(){if(this.news!==Cloud.news)this.read();if(Input.pressed('b')){Sfx('back');Scenes.pop(null);}},
  async pick(n){const s=this.info[n],tag=Cloud.tag(n),c=this._args&&this._args.card;
    if(this.mode==='load'){if(s)playSlot(n);else Sfx('deny');return;}
    if(/copy|cloud|swap/.test(this.mode)){if(s)Scenes.pop(n);else Sfx('deny');return;}
    if(s&&!await Scenes.push('confirm',{title:this.mode==='new'?'START OVER HERE?':'SAVE OVER THIS?',text:c?`The code: *${c.name}*, ${MenuKit.clock(c.time)}. In slot ${n+1}: *${s.name}*, ${MenuKit.clock(s.time)}. The one in the slot will be gone${this.gone()}`:`*${s.name}*'s adventure in slot ${n+1} will be gone${this.gone()}`,yes:'Replace it',no:'Keep it',danger:true}))return;
    if(Cloud.tag(n)!==tag){Sfx('deny');return;}   // iCloud has put something else there meanwhile: that wasn't the question
    Scenes.pop(n);},
  async erase(n){const s=this.info[n],tag=Cloud.tag(n);if(await Scenes.push('confirm',{title:'ERASE THIS SAVE?',text:`*${s.name}* and ${s.caught} kinds of bug will be gone${this.gone()}`,yes:'Erase it',no:'Keep it',danger:true})&&Cloud.tag(n)===tag){Save.erase(n);Sfx('paper');this.read();UI.setFocus('slot'+n,'slots');if(!Save.any())Scenes.pop(null);}},
  /** One that waits in iCloud changes places with one that is here */
  async trade(){const i=Cloud.waiting.length>1?await Scenes.push('slots',{mode:'cloud'}):0,one=i===null?null:Cloud.waiting[i],n=one?await Scenes.push('slots',{mode:'swap'}):null;UI.setFocus('more','slots');if(n===null)return;this.read();if(!this.info[n])return;const tag=Cloud.tag(n);
    if(await Scenes.push('confirm',{title:'TRADE PLACES?',text:`*${Cloud.name(one.info)}* comes to slot ${n+1}. *${Cloud.name(this.info[n])}* waits in your iCloud, until you trade again.`,yes:'Trade',no:'Back'})&&Cloud.tag(n)===tag&&await Cloud.swap(n,one.aid)){Sfx('save');this.read();UI.setFocus('slot'+n,'slots');}},
  /** Out as text, and back in again: the only way to keep a save when a phone clears its browser, or to carry it to another one */
  async copy(){const have=[0,1,2].filter(n=>this.info[n]),n=have.length>1?await Scenes.push('slots',{mode:'copy'}):have[0];if(n!==null&&n!==undefined)await Scenes.push('savecode',{n});UI.setFocus('copy','slots');},
  async paste(){const d=await Scenes.push('savecode',{}),n=!d?null:this.info.some(i=>i)?await Scenes.push('slots',{mode:'paste',card:Save.card(d)}):0;UI.setFocus('paste','slots');if(n===null||n===undefined)return;
    if(!Save.put(n,d)||(App.on&&!await App.stored())){if(!App.on)UI.toast('Could not save: storage is full or blocked');return;}Sfx('save');UI.toast(`Welcome back, ${d.name||'you'}! You're in slot ${n+1}.`);this.read();UI.setFocus('slot'+n,'slots');},
  draw(){dusk();UI.header({load:'LOAD GAME',new:'CHOOSE A SLOT',save:'SAVE WHERE?',copy:'CODE FOR WHICH GAME?',paste:'PUT IT WHERE?',cloud:'IN YOUR ICLOUD',swap:'TRADE WITH WHICH ONE?'}[this.mode]);
    const load=this.mode==='load',more=load&&Cloud.on&&(Cloud.waiting.length||Cloud.newer),w=load?392:448,by=more?355:349,[y0,dy,h]=more?[42,90,87]:load?[46,101,92]:[54,114,100];
    this.info.forEach((s,n)=>{const y=y0+n*dy;
      if(MenuKit.saveCard('slot'+n,16,y,w,h,s,{label:this.mode==='cloud'?'':'SLOT '+(n+1),empty:{new:'Empty. Start here!',save:'Empty. Save here!',paste:'Empty. Put it here!'}[this.mode]||(load&&!n&&Cloud.looking()?'Looking in your iCloud...':'Nothing here yet'),disabled:/load|copy|cloud|swap/.test(this.mode)&&!s}))this.pick(n);
      if(load&&s&&UI.btn('del'+n,418,y+(h-52)/2,48,52,'',{color:'#f0a8a0',icon:()=>MenuKit.icon('bin',430,y+(h-52)/2+14)}))this.erase(n);});
    if(more){const l=Cloud.waiting.length;if(!l){UI.panel(16,312,450,40,'dark');T('One in your iCloud needs a newer version of this game.',241,338,20,'#f8d048','center');}
      else if(UI.btn('more',16,312,450,40,l>1?`${l} more adventures wait in your iCloud`:'One more adventure waits in your iCloud',{color:'#f8e4b4',size:22}))this.trade();}
    if(load){const none=!this.info.some(i=>i);if(UI.btn('copy',16,by,220,46,'Get a save code',{color:'#d8dcf0',size:22,disabled:none,nofocus:none}))this.copy();else if(UI.btn('paste',246,by,220,46,'Use a save code',{color:'#d8dcf0',size:22}))this.paste();}
    const f=UI.focus.slots;UI.footer([['a',f==='copy'||f==='paste'||f==='more'?'Choose':load?'Play':'Choose'],['b','Back']]);},
});

// ═════════ SCENE: SAVE CODE ═════════
// push('savecode',{n}) shows slot n as text to keep. push('savecode',{}) takes a code and pops the save in it, or null.
// The one screen with a real text box and real buttons in it: phones only let their own near the clipboard and the
// share sheet, and only from a real tap. The share sheet is as close as a web page gets to Notes: you pick it there.
Scenes.register('savecode',{
  APPLE:/iP(hone|ad|od)|Mac/.test(navigator.userAgent),
  enter(a){this.copying=a.n!==undefined;this.got=undefined;const el=this.el=document.createElement('div');el.id='code';el.innerHTML='<p></p><textarea spellcheck="false" autocomplete="off" autocapitalize="off"></textarea><div><button></button><button></button><button>Back</button></div>';
    [this.words,this.box]=el.children;[this.send,this.go,this.no]=el.lastChild.children;
    if(this.copying){const share=App.on||typeof navigator.share==='function',to=this.APPLE||App.on?'Send to Notes':'Share it',back='\n\nPlayed on? Get a new one.';this.box.readOnly=true;this.box.value=Save.letter(a.n);this.go.textContent='Copy';this.send.textContent=to;
      this.words.textContent=(!share?'This is your whole game. Copy it into your notes.':this.APPLE||App.on?'This is your whole game. Tap Send to Notes, then pick Notes in the list.':'This is your whole game. Share it to your notes, or to yourself.')+back;
      if(!share)this.send.remove();}
    else{this.send.remove();this.words.textContent='Copy the whole note with your code in it. Then tap Paste.';this.go.textContent='Paste';this.box.oninput=()=>{this.go.textContent=this.box.value.trim()?'Use it':'Paste';};}
    // the tap that opened this screen arrives a second time as a click, on whatever is under it by then
    this.send.onclick=()=>{if(this.t>20)this.share();};this.go.onclick=()=>{if(this.t>20)this.act();};this.no.onclick=()=>{if(this.t>20)this.got=null;};
    el.onkeydown=e=>{if(e.target!==this.box)return;e.stopPropagation();if(e.key==='Escape')this.got=null;else if(e.key==='Enter'&&e.target===this.box){e.preventDefault();this.act();}};
    // the big A button does what the first button does. Its click is a real tap too, which is more than a press that waits for the next frame.
    this.pad=e=>{if(this.t>20&&e.target.closest&&e.target.closest('[data-btn="a"]')){if(this.send.isConnected)this.share();else this.act();}};document.addEventListener('click',this.pad);
    SCREEN.parentNode.appendChild(el);if(!this.copying&&Input.mode==='keys')this.box.focus();},
  leave(){document.removeEventListener('click',this.pad);this.el.remove();SCREEN.focus();},
  /** Only ever from the button itself: it has to be a real tap. Closing the list again is not a mistake. */
  share(){if(this.busy)return;this.busy=true;let p;try{p=App.on?App.share(this.box.value).then(r=>{if(r!=='done')throw{name:r==='cancel'?'AbortError':r};}):navigator.share({text:this.box.value});}catch(e){p=Promise.reject(e);}
    p.then(()=>{this.busy=false;this.send.textContent='Sent!';Sfx('save');},e=>{this.busy=false;if(e&&e.name==='AbortError')return;Sfx('deny');this.words.textContent='That did not open. Tap Copy instead.';});},
  act(){const clip=App.on?{writeText:t=>App.copy(t).then(ok=>{if(!ok)throw 0;}),readText:App.paste}:navigator.clipboard,box=this.box,own=App.on?'That did not work. ':'This browser wants you to do it: ';
    if(this.copying){if(!App.on)box.focus();if(!App.on){box.select();box.setSelectionRange(0,box.value.length);}let ok=false;try{ok=!App.on&&document.execCommand('copy');}catch(e){}
      const done=y=>{this.go.textContent=y?'Copied!':'Copy';if(y){box.blur();this.words.textContent='Copied. Now paste it into a new note.\n\nTo get your game back: title screen, Load, Use a save code.';}else this.words.textContent=own+(App.on?'Hold your finger on the code, then choose Select All and Copy.':'the code is selected, so choose Copy.');Sfx(y?'save':'deny');};if(clip&&clip.writeText)clip.writeText(box.value).then(()=>done(true),()=>done(ok));else done(ok);return;}
    if(!box.value.trim()){const no=()=>{Sfx('deny');box.focus();this.words.textContent=own+(App.on?'Hold your finger on the white box, then choose Paste.':Input.mode==='touch'?'hold your finger on the white box, then choose Paste.':'click in the white box and paste your code there.');};
      if(clip&&clip.readText)clip.readText().then(t=>{box.value=t;if(t.trim())this.act();else{Sfx('deny');this.words.textContent=App.on?'Nothing came through. Copy the whole note first, then tap Paste. If your iPhone asks, allow it.':'Nothing to paste yet. Copy the whole note first, then tap Paste.';}},no);else no();return;}
    const d=Save.decode(box.value),later=d&&d.v>SAVE_V;if(d&&!later){this.got=d;return;}Sfx('deny');box.value='';box.oninput();   // later: this version would throw away what it doesn't know
    this.words.textContent=later?'This code is from a newer version of the game. '+(App.on?'Update the game':'Reload this page')+', then try again.':'That isn\'t a whole code. Copy the note right down to the end.';},
  update(){if(this.got!==undefined){if(!this.got)Sfx('back');Scenes.pop(this.got);return;}if(Input.pressed('b')){Sfx('back');Scenes.pop(null);}else if(Input.pressed('a')&&Input.mode!=='touch')this.act();},
  draw(){dusk();UI.header(this.copying?'SAVE CODE':'USE A SAVE CODE');this.el.style.fontSize=SCREEN.clientWidth/GW*22+'px';
    if(Input.mode==='keys'&&document.activeElement===this.box){UI.footer([]);T('Enter: '+this.go.textContent.toLowerCase()+'     Esc: back',16,GH-9,20,'#d8dcf0');}else UI.footer([['a',(Input.mode==='touch'&&this.send.isConnected?this.send:this.go).textContent],['b','Back']]);},
});

// ═════════ SCENE: NAMING ═════════
// push('naming',{title,max,value,suggest,bug}) → string or null. With `bug` it is a name tag, otherwise a hospital wristband.
// Three ways in: d-pad over the keys, taps, or simply typing. Z and X are both letters and buttons, so they only count
// as buttons after an arrow key has been used. The wristband suggests a name, so the first press may simply take it.
const KEYROWS=['ABCDEFGHI','JKLMNOPQR',"STUVWXYZ-"];
Scenes.register('naming',{
  enter(a){this.max=a.max||10;this.value=(a.value||'').slice(0,this.max);this.bug=a.bug;this.title=a.title||(a.bug?'NICKNAME':'YOUR NAME?');this.suggest=a.suggest||(a.bug?['Crumb','Duke','Pudding','Zip']:['ROBIN','WREN','JUNE','MOTH']);this.small=false;this.typing=true;this.shake=0;
    UI.setFocus(this.bug||a.value!==undefined?'kA':'ok','naming');Input.capture=e=>this.key(e);},
  leave(){Input.capture=null;},
  /** Real keyboard. Returns true when the key was used up here. */
  key(e){const c=e.code;if(/^Arrow/.test(c)){this.typing=false;return false;}
    if(c==='Escape'){this.quit=true;return true;}if(c==='Backspace'){this.del();return true;}if(c==='Enter'){if(!this.typing)return false;this.ok();return true;}
    if(!this.typing&&(e.key.toUpperCase()===Input.yes||c==='KeyX'||c==='Space'))return false;
    if(e.key.length===1&&/[\p{L}\p{N} .'-]/u.test(e.key)){this.typing=true;UI.setFocus('ok','naming');this.add(e.key);return true;}return c==='Tab';},
  add(ch){if(this.value.length>=this.max||(ch===' '&&!this.value)){this.shake=12;Sfx('deny');return;}this.value+=this.small?ch.toLowerCase():ch.toUpperCase();Sfx('type');},
  del(){if(this.value){this.value=this.value.slice(0,-1);Sfx('back');}},
  ok(){const v=this.value.trim()||(this.bug?'':this.suggest[0]);Sfx('select');this.done=v;},
  update(){if(this.shake)this.shake--;
    if(this.done!==undefined){Scenes.pop(this.done);return;}
    if(this.quit||(Input.pressed('b')&&!this.value)){Sfx('back');Scenes.pop(null);return;}
    if(Input.pressed('b'))this.del();if(Input.pressed('start'))this.ok();},
  draw(){
    if(this.bug)UI.backdrop();else dusk(.62);UI.header(this.title,this.value.length+' / '+this.max);this.bug?this.tag():this.band();
    const n=this.suggest.length,sw=(446-(n-1)*8)/n;this.suggest.forEach((s,i)=>{if(UI.btn('s'+i,17+i*(sw+8),149,sw,40,s,{color:'#dff0d0',size:20}))this.value=s.slice(0,this.max);});
    KEYROWS.forEach((row,j)=>[...row].forEach((ch,i)=>{const c=this.small?ch.toLowerCase():ch;if(UI.btn('k'+ch,17+i*50,196+j*44,46,40,c,{size:26,sfx:' '}))this.add(ch);}));
    const y=332;if(UI.btn('case',17,y,76,42,this.small?'ABC':'abc',{color:'#d8dcf0',size:22}))this.small=!this.small;
    if(UI.btn('space',101,y,96,42,'Space',{color:'#d8dcf0',size:22,sfx:' '}))this.add(' ');
    if(UI.btn('del',205,y,104,42,'Delete',{color:'#f0c0b0',size:22,sfx:' '}))this.del();
    if(UI.btn('ok',317,y,146,42,'Done',{color:'#a8e0a0',size:26,sfx:' '})&&this.t>20)this.ok();
    // while the real keyboard is in use the button letters are just letters, so no button hints then
    if(this.typing&&Input.mode==='keys'){UI.footer([]);T('Type a name, then Enter.',12,GH-7,20,'#f8f6e8');}
    else UI.footer([['a','Choose'],['b',this.value?'Delete':'Back'],['start','Done']]);
  },
  /** The name in boxes, one per letter. A grey suggestion shows while it is empty. */
  letters(x,y,cell,size){const v=this.value||(this.bug?'':this.suggest[0]),ghost=!this.value,dx=this.shake?Math.round(Math.sin(this.shake*2)*4):0;
    for(let i=0;i<this.max;i++){const cx=x+dx+i*cell;X.fillStyle=i===this.value.length?((this.t>>4)&1?'#e8483c':'#f0a8a0'):'#a8b4cc';X.fillRect(cx,y+7,cell-4,3);if(v[i])T(v[i],cx+(cell-4)/2,y,size,ghost?'#b8c0d4':'#28345c','center','bold');}},
  band(){const y=52;X.fillStyle='#0c0c2a';X.globalAlpha=.4;X.fillRect(0,y+6,GW,90);X.globalAlpha=1;X.fillStyle='#c4d0e4';X.fillRect(0,y,GW,90);X.fillStyle='#f6f8fc';X.fillRect(0,y+2,GW,84);X.fillStyle='#e2e9f4';X.fillRect(0,y+74,GW,12);
    X.fillStyle='#58a8c8';X.fillRect(0,y+8,GW,3);X.fillRect(0,y+79,GW,3);for(let i=0;i<4;i++){X.fillStyle='#141238';cutRect(10+i*14,y+40,8,8,'#3a4470',2);}   // snap holes
    T('PATIENT',76,y+30,18,'#6a7a9c','left','bold');this.letters(76,y+58,27,34);
    T('WARD',366,y+30,18,'#6a7a9c','left','bold');T('ENTOMOLOGY',366,y+48,20,'#28345c');for(let i=0,x=366;x<462;i++){const w=1+Math.floor(hash2(i,77)*4);X.fillStyle='#28345c';if(i&1)X.fillRect(x,y+54,w,18);x+=w;}},
  tag(){const y=48;UI.panel(17,y,446,96,'card',{bg:'#f0e2bc'});cutRect(29,y+8,84,80,'#cfe6b8',4);const im=BugArt.get(this.bug.id,{gold:this.bug.gold,frame:(this.t>>4)&1});X.drawImage(im,39,y+16);
    T('This '+BUGS[this.bug.id].name+' answers to',128,y+30,20,'#7a6a48');this.letters(128,y+68,Math.min(30,Math.floor(322/this.max)),32);},
});

// ═════════ SCENE: PROLOGUE ═════════
// Vignettes are 240×144 px pictures at 2×, letterboxed, with one line of story beneath each. It goes on by itself; a press goes on sooner.
// on: the second half of a picture's show has begun (the hum in the grass, the light over the hollow)
const PIC_W=240,PIC_H=144,NIGHT=['#0e1034','#161a48','#20285e','#2c3a76','#3c5290','#5070a4'];
const _pic={};
/** Paint once, keep. name → canvas(es). A picture with you in it is painted for the one you are: pic('room'+me(),…) */
const pic=(name,fn)=>_pic[name]||(_pic[name]=fn()),me=()=>Chars.whoIs(),girl=()=>me()==='girl';
/** Her ponytail in the light of these nights: pts from the tie to the tip, r at its thickest. Thin where it is tied, thick right after that, and it ends in a point */
const HAIR_N=['#161a3c','#363e70','#5a70a8'],HAIR_B=['#161a3c','#262c54','#363e70','#485690','#5a70a8'];
function nightTail(p,pts,r){const n=pts.length-1,at=t=>{const i=Math.min(n-1,Math.floor(t*n)),u=t*n-i,q=[pts[Math.max(0,i-1)],pts[i],pts[i+1],pts[Math.min(n,i+2)]];return[0,1].map(k=>.5*(2*q[1][k]+(q[2][k]-q[0][k])*u+(2*q[0][k]-5*q[1][k]+4*q[2][k]-q[3][k])*u*u+(3*q[1][k]-q[0][k]-3*q[2][k]+q[3][k])*u*u*u));};
  const fat=t=>r*(t<.3?.6+t*1.33:1-Math.pow((t-.3)/.7,1.5)*.95);
  for(const[c,k,dy]of[[HAIR_N[0],1.1,0],[HAIR_N[1],0,0],[HAIR_N[2],-1,-1]])for(let t=0;t<=1;t+=.02){const[x,y]=at(t),w=c===HAIR_N[2]?fat(t)*.28:fat(t)+k*.8;if(c===HAIR_N[2]&&(t<.12||t>.8))continue;p.ell(x,y+(dy?dy*fat(t)*.4:0),w,w,c);}
  const[x,y]=pts[0],h=Math.max(1,Math.round(r*.7));p.rect(x-1,y-h-1,3,h*2+2,HAIR_N[0]);p.rect(x-1,y-h,2,h*2+1,'#d8a838');}
function nightSky(p,h,moon){const n=NIGHT.length-1;for(let y=0;y<h;y++){const v=y/h*n,i=Math.floor(v),f=v-i;for(let x=0;x<p.w;x++)p.set(x,y,NIGHT[Math.min(n,i+(f>.7||(f>.42&&(x+y)&1)?1:0))]);}
  for(let i=0;i<60;i++)p.set(hash2(i,51)*p.w,hash2(i,52)*h*.7,i%4?'#8aa0d8':'#ffffff');
  if(moon){const[x,y,r]=moon;p.ell(x,y,r+5,r+5,'#5a78b0');p.ell(x,y,r+2,r+2,'#8fa8cc');p.ell(x,y,r,r,'#fdf6d8');p.ell(x-r*.3,y-r*.2,r*.22,r*.2,'#e4dcc0');p.ell(x+r*.35,y+r*.3,r*.28,r*.24,'#e4dcc0');p.ell(x+r*.1,y-r*.5,r*.14,r*.12,'#e4dcc0');}}
const glowDot=(x,y,r,c,a)=>{X.fillStyle=c;for(let k=3;k;k--){X.globalAlpha=a*.16;X.beginPath();X.arc(x,y,r*k*.5,0,TAU);X.fill();}X.globalAlpha=a;X.fillRect(Math.round(x)-1,Math.round(y)-1,2,2);X.globalAlpha=1;};

const VIGNETTE={
  /** The title meadow, but it is the middle of the night */
  meadow(t){const a=art(),sky=pic('sky',()=>{const p=new Px(PIC_W,PIC_H);nightSky(p,PIC_H,[186,30,15]);return p.canvas();}),land=pic('land',()=>makeCanvas(PIC_W,PIC_H)),g=land.getContext('2d'),off=t*.08;
    X.drawImage(sky,0,0);g.globalCompositeOperation='source-over';g.clearRect(0,0,PIC_W,PIC_H);
    for(const[im,k,y]of[[a.mountains,.1,62],[a.forest,.2,66],[a.giants,.35,-6],[a.mid,.6,80],[a.near,1,108]]){const o=(-off*k-60)%im.width;for(let x=o;x<PIC_W;x+=im.width)g.drawImage(im,Math.round(x),y);}
    g.globalCompositeOperation='source-atop';g.fillStyle='rgba(20,26,86,.72)';g.fillRect(0,0,PIC_W,PIC_H);X.drawImage(land,0,0);
    X.globalAlpha=.75+Math.sin(t*.05)*.2;const o=(-off*.35-60)%FAR_W;for(let x=o;x<PIC_W;x+=FAR_W)X.drawImage(a.glow,0,0,FAR_W,86,Math.round(x),-6,FAR_W,86);X.globalAlpha=1;
    for(let i=0;i<16;i++)glowDot(hash2(i,61)*PIC_W+Math.sin(t*.013+i)*14,92+hash2(i,62)*46+Math.cos(t*.017+i*2)*6,3,'#e8ff90',Math.max(0,Math.sin(t*.04+i*1.7)));},
  /** Lying in the grass, looking up. humming: everything sings */
  grass(t,on,lt){const back=pic('grassB',()=>{const p=new Px(PIC_W,PIC_H);nightSky(p,PIC_H,[60,34,13]);return p.canvas();}),front=pic('grassF'+me(),()=>{const p=new Px(PIC_W,PIC_H),r=seeded(9);
        hill(p,x=>118-Math.sin(x/240*Math.PI)*5,['#6aa8a0','#2c5c70','#224a62','#1a3a54'],{lip:2,body:10});
        // the kid: hat, face to the sky, jacket, knees up
        p.limb([[92,113],[110,111],[128,112]],6,6.5,'#8a3848');p.limb([[128,112],[142,99],[150,115]],4.4,3.6,'#34508c');p.limb([[126,114],[138,104],[143,116]],4,3.4,'#2a4478');p.ball(152,115,4,2.6,'#5a4458');p.ball(143,117,4,2.4,'#4a384c');
        p.limb([[98,112],[108,104],[117,107]],2.6,2.4,'#a04858');p.ball(119,107,2.4,2.2,'#d8a890');p.ball(83,110,8,7.4,'#d8a890');if(girl()){nightTail(p,[[81,117.5],[82,122],[89,125.5],[99,126],[108,122.5]],3);p.limb([[82,103.5],[84,108],[83,113]],2,1.1,HAIR_B);p.line(83,105,84,110,HAIR_N[2]);}p.ball(77,111,6,7,'#a03c44');p.limb([[80,103],[77,99]],1.5,1.2,'#a03c44');p.set(86,106,'#1c2040');p.set(87,106,'#1c2040');p.set(91,107,'#c08878');p.line(88,112,90,111,'#8a4a50');
        for(let i=0;i<46;i++){const left=i%2,u=r(),x=left?u*u*74:PIC_W-u*u*82,h=46+(1-u)*88*r()+14,b=(left?1:-1)*(10+r()*26),c=['#143048','#1c4458','#265a66'][i%3];for(let k=0;k<=h;k++){const q=k/h,w=(5-u*2)*(1-q);p.rect(Math.round(x+b*q*q-w/2),PIC_H-k,Math.max(1,Math.round(w)),1,c);if(w>2)p.set(Math.round(x+b*q*q-w/2),PIC_H-k,'#4a8c88');}}
        return p.canvas();});
    X.drawImage(back,0,0);const hum=on?clamp(lt/50,0,1):0;
    if(hum)for(let i=0;i<9;i++){const x=20+hash2(i,71)*200,y=60+hash2(i,72)*60,q=((t*.6+i*23)%70)/70;X.globalAlpha=hum*(1-q)*.8;X.strokeStyle=['#80ffe0','#ffe890','#f0a0ff'][i%3];X.lineWidth=1;X.beginPath();X.ellipse(x,y,q*34,q*17,0,0,TAU);X.stroke();}X.globalAlpha=1;
    X.drawImage(front,0,0);const im=BugArt.mini('cricket','left',hum?(t>>2)&1:(t>>5)&1);X.drawImage(im,176,58);
    if(hum)for(let i=0;i<22;i++)glowDot(hash2(i,73)*PIC_W,140-((t*.35+hash2(i,74)*110)%110),2,['#80ffe0','#ffe890','#f0a0ff'][i%3],hum*Math.abs(Math.sin(t*.05+i)));},
  /** Two kids, a jar, Mushroom Hollow. Then the light. */
  hollow(t,on,lt){const bg=pic('hollow',()=>{const p=new Px(PIC_W,PIC_H),g=new Px(PIC_W,PIC_H);nightSky(p,PIC_H,null);for(let i=0;i<40;i++){const x=i*6.4;p.limb([[x,PIC_H],[x+2,60+hash2(i,81)*30]],3,1.4,'#1c2454');}
        for(const[x,h,c,gl,o]of[[30,96,'#5a3a98','#d890ff',{haze:.05,lean:3}],[212,118,'#2c5c98','#80e8ff',{lean:-4,wide:.44}],[128,60,'#7a3a80','#ffa0d8',{haze:.1}],[72,40,'#3a5a9c','#90d8ff',{haze:.1}],[172,46,'#5c3a90','#e0a0ff',{}]]){const q=new Px(PIC_W,PIC_H),e=new Px(PIC_W,PIC_H);giant(q,e,x,124,h,c,gl,o);q.outline('auto',{k:.5});q.each((a,b,[r,G_,B])=>rgbHex(r*.62,G_*.62,B*.78));for(let k=0;k<q.d.length;k++){if(q.d[k]>>>24){p.d[k]=q.d[k];g.d[k]=0;}if(e.d[k]>>>24)g.d[k]=e.d[k];}}
        hill(p,x=>121+Math.sin(x*.05)*2,['#7a88c8','#2c3a78','#222c62','#1a2250'],{lip:2,body:8});return{p:p.canvas(),g:g.canvas()};}),kids=pic('kids'+me(),()=>[0,1].map(f=>{const p=new Px(54,30);kid(p,16,28,f,'#c8414a','#3c5ca0',true,girl());kid(p,40,28,1-f,'#48a878','#6a5038',false);p.outline('#10122c');return p.canvas();}));
    X.drawImage(bg.p,0,0);X.globalAlpha=.6+Math.sin(t*.05)*.3;X.drawImage(bg.g,0,0);X.globalAlpha=1;
    const walk=clamp(t/150,0,1),x=Math.round(lerp(-44,92,walk)),y=100,beam=on?clamp((lt-14)/70,0,1):0;
    if(beam){X.fillStyle='#fffff0';for(let k=4;k;k--){X.globalAlpha=.22*Math.min(1,beam*2);const w=beam*(20+k*26);X.beginPath();X.moveTo(120-w*.25,0);X.lineTo(120+w*.25,0);X.lineTo(120+w,PIC_H);X.lineTo(120-w,PIC_H);X.fill();}X.globalAlpha=1;}
    X.drawImage(kids[walk<1?(t>>3)&1:0],x-6,y);glowDot(x+25,y+15,9,'#ffe890',.9+Math.sin(t*.1)*.1);
    if(beam>.45){X.globalAlpha=clamp((beam-.45)*2.2,0,1);X.fillStyle='#fffff4';X.fillRect(0,0,PIC_W,PIC_H);X.globalAlpha=1;}},
  /** Ten years through one window */
  window(t){const S=Math.floor(t/46)%4,im=pic('win'+S,()=>seasonWindow(S)),q=(t%46)/46;X.drawImage(im,0,0);
    if(S===3||S===2||S===0)for(let i=0;i<20;i++){const x=66+((hash2(i,91)*108+t*(S===3?.1:.3)+Math.sin(t*.05+i)*4)%108),y=20+((hash2(i,92)*74+t*(S===3?.5:.35))%74);X.fillStyle=['#ffc0dc','','#f09030','#ffffff'][S];X.fillRect(x|0,y|0,S===3&&i%3===0?2:1,1);}
    // each season arrives out of a blink of dark
    X.fillStyle='#0a0c24';X.globalAlpha=q<.12?(.12-q)*5:0;X.fillRect(62,16,116,82);X.globalAlpha=1;
    X.drawImage(pic('room'+me(),()=>room()),0,0);
    // breathing, and the machine that counts it
    const b=Math.round(Math.sin(t*.04));X.fillStyle='#5a6ca0';X.fillRect(64,122-b,96,1);X.fillStyle='#58f0a0';for(let i=0;i<26;i++){const k=(i+t*.5)%26;X.fillRect(206+i,Math.round(74-(k>10&&k<12?7:k>12&&k<14?-3:0)),1,1);}
    if(t>70){const vis=pic('visitor',()=>{const p=new Px(26,62);p.limb([[13,28],[13,60]],7,8,'#2c4668');p.limb([[8,30],[7,44],[14,50]],2.6,2.2,'#2c4668');p.ball(13,15,7,8,'#5a4a60');p.ball(12,11,8,7,'#33283e');p.ball(7,16,3,6,'#33283e');p.outline('#0c1028');return p.canvas();}),k=smooth(Math.min(1,(t-70)/50));X.globalAlpha=k;X.drawImage(vis,Math.round(24+k*14),62);X.globalAlpha=1;}},
};
/** A ten-year-old, about 24 px tall, walking right */
function kid(p,x,y,f,coat,pants,cap,tail){const s=f?2:-1;p.limb([[x-1,y-8],[x-2-s*.6,y]],1.7,1.4,pants);p.limb([[x+1,y-8],[x+2+s*.6,y]],1.7,1.4,pants);p.ball(x,y-11,4.2,5,coat);p.limb([[x+2,y-13],[x+7,y-12]],1.4,1.2,coat);if(tail)nightTail(p,[[x-5,y-17.5],[x-8-s*.3,y-16],[x-9-s*.6,y-11],[x-8-s,y-6]],1.9);p.ball(x,y-20,5,4.8,'#d8a68c');if(tail)p.ball(x-3,y-18,2.3,2.8,HAIR_B);
  if(cap){p.ball(x-1,y-22,5.2,3.6,'#c8343c');p.rect(x+3,y-22,4,1.4,'#8c2030');p.line(x-5,y-10,x-9,y-25,'#8a6a48');p.ring(x-10,y-26,2.4,2.4,'#c8c8e0');}else{p.ball(x-1,y-22,5.4,3.8,'#4a3040');p.ball(x-5,y-18,2,4,'#4a3040');}p.rect(x+2,y-20,1,2,'#1c1830');}
function seasonWindow(s){const p=new Px(PIC_W,PIC_H),sky=[['#8cc8f0','#c8ecf8'],['#58b0f0','#a0dcf8'],['#e8a870','#f8dca8'],['#8c9cc0','#c8d0e4']][s],land=[['#d8f0a0','#90d868','#70c058','#58a850'],['#a8e070','#58b84c','#409c44','#308440'],['#f8d880','#d89840','#c07c38','#a06430'],['#ffffff','#e8f0fa','#ccd8ec','#b0c0dc']][s],leaf=['#f0a0c4','#3c9c48','#d8662c','#c8d4e8'][s];
  for(let y=16;y<98;y++)for(let x=62;x<178;x++)p.set(x,y,y<44||(y<50&&(x+y)&1)?sky[0]:sky[1]);p.ball(s===3?84:152-s*22,s===1?28:36,6,6,s===3?'#e8ecf4':'#fff0a0');
  const q=new Px(PIC_W,PIC_H);hill(q,x=>74+Math.sin(x*.05+1)*5,land,{lip:3,body:12});for(let y=0;y<98;y++)for(let x=62;x<178;x++){const v=q.d[y*PIC_W+x];if(v>>>24)p.d[y*PIC_W+x]=v;}
  p.limb([[140,86],[139,64],[143,54]],3.4,1.8,'#6a4838');p.limb([[139,68],[130,58]],1.8,1,'#6a4838');if(s===3){p.limb([[143,56],[150,46]],1.4,.8,'#6a4838');p.limb([[131,59],[127,50]],1.2,.7,'#6a4838');p.line(128,57,134,64,'#ffffff');p.line(145,51,150,45,'#ffffff');}else for(const[x,y,r]of[[130,52,9],[146,46,11],[138,40,9],[152,56,7]])p.ball(x,y,r,r*.85,leaf);
  return p.canvas();}
/** The hospital room around the window (the glass is left transparent) */
function room(){const p=new Px(PIC_W,PIC_H);p.rect(0,0,PIC_W,PIC_H,'#232c5c');for(let x=0;x<PIC_W;x+=12)p.rect(x,0,1,104,'#283468');p.rect(0,104,PIC_W,40,'#1a2148');p.rect(0,103,PIC_W,1,'#3a4880');
  // light falling in
  p.poly([[62,98],[178,98],[214,144],[26,144]],'#2c3870');
  p.rect(58,12,124,90,'#e8e0d0');p.rect(58,12,124,2,'#ffffff');p.rect(58,98,124,4,'#b0a498');p.rect(54,100,132,4,'#f4ecdc');p.rect(54,104,132,2,'#8a8090');
  for(const[x,y]of[[62,16],[122,16],[62,58],[122,58]])for(let j=0;j<39;j++)for(let i=0;i<56;i++)p.set(x+i,y+j,null);
  // curtains
  for(const s of[0,1])for(let i=0;i<20;i++){const x=s?PIC_W-46-i:45+i,h=96-Math.abs(i-8)*.6;p.rect(s?x+(-8):x+0,6,1,h,['#5a4a90','#6c5aa4','#7c6ab4','#6c5aa4'][(i>>1)%4]);}p.rect(40,4,160,3,'#c8a868');
  // a jam jar on the sill, never without a flower
  const j=new Px(PIC_W,PIC_H);j.line(166,92,167,82,'#4a9c58');j.line(165,92,162,85,'#4a9c58');flower(j,167,80,FLOWERS[0],true);flower(j,161,84,FLOWERS[2],false);j.rect(162,91,8,9,'#a8d8e8');j.rect(162,95,8,5,'#70b0d8');j.rect(163,91,1,8,'#f0ffff');j.outline('#2a3058');p.stamp(j,0,0);
  // monitor
  p.rect(200,60,38,26,'#8890b0');p.rect(203,63,32,20,'#0c2028');p.rect(216,86,5,40,'#6a7298');p.rect(206,125,25,3,'#6a7298');
  // the bed, and somebody under the blanket
  p.rect(48,108,4,30,'#c8c0c8');p.rect(176,114,4,24,'#c8c0c8');p.rect(48,128,132,6,'#a8a0b0');p.ball(62,117,12,6,'#e8ecf8');p.ball(66,113,6.5,6,'#d0a08c');p.ball(63,111,6.5,5,girl()?HAIR_B:'#5a3c38');if(girl())nightTail(p,[[58.5,113.5],[55.5,113],[53.6,116],[54.4,119.5],[52.5,123.5]],1.8);p.line(68,113,70,113,'#5a3038');
  p.gpoly([[72,120],[84,115],[112,114],[132,111],[146,117],[176,120],[176,130],[70,130]],'#7488c4',{from:[100,110],to:[110,132]});
  return p.canvas();}

const PROLOGUE=[
  ['meadow',"Everybody says bugs don't talk."],
  ['grass','But hold your breath, very late, and the whole dark hums.',true],
  ['hollow','Ten years ago, two kids walked into Mushroom Hollow with a jar.'],
  ['hollow','Then the sky went white.',true],
  ['window','You slept. After a while everybody stopped waiting. Nearly everybody.'],
  [null,'…wake up.'],
];
Scenes.register('prologue',{
  enter(){this.i=0;this.lt=0;this.pt=0;this.fade=0;this.read=0;Music('prologue');},
  leave(){Music(null);},
  get len(){return heShe(PROLOGUE[this.i][1]).length;},
  shown(){return Math.floor(Math.max(0,this.lt-(PROLOGUE[this.i][0]?14:40))*(this.i===PROLOGUE.length-1?.25:[.4,.8,1.6][Opts.textSpeed]||.8));},
  next(){if(this.i===PROLOGUE.length-1){Scenes.pop();return;}const same=PROLOGUE[this.i+1][0]===PROLOGUE[this.i][0];this.read=0;if(same){this.i++;this.lt=0;}else this.fade=1;},
  update(){this.lt++;this.pt++;
    if(this.fade){if(++this.fade>16){this.fade=0;this.i++;this.lt=this.pt=0;}return;}
    if(this.i===3&&this.lt===16)Sfx('light');
    const go=Input.pressed('a')||Input.tap;if(Input.pressed('b')||Input.pressed('start')){Sfx('back');if(this.i<PROLOGUE.length-1){this.i=PROLOGUE.length-2;this.fade=1;}else Scenes.pop();return;}
    if(go){Input.tap=null;if(this.shown()<this.len){this.lt=9999;return;}Sfx('next');this.next();return;}
    if(this.shown()>=this.len&&++this.read>(this.i===3?120:60+this.len))this.next();},
  draw(){
    const[pic_,text,on]=PROLOGUE[this.i],last=!pic_;X.fillStyle='#000';X.fillRect(0,0,GW,GH);
    if(pic_){X.save();X.translate(0,20);X.scale(2,2);X.beginPath();X.rect(0,0,PIC_W,PIC_H);X.clip();VIGNETTE[pic_](this.pt,on,Math.min(this.lt,this.pt));const k=this.fade?this.fade/16:1-clamp(this.pt/16,0,1);if(k>0){X.globalAlpha=k;X.fillStyle='#000';X.fillRect(0,0,PIC_W,PIC_H);}X.restore();}
    X.globalAlpha=this.fade?1-this.fade/16:1;const lines=wrap(text,410,28);let n=this.shown();lines.forEach((l,i)=>{const w=textW(l,28),part=l.slice(0,Math.max(0,n));n-=l.length+1;T(part,(GW-w)/2,(last?222:352)+i*32,28,'#f8f6e8');});X.globalAlpha=1;
    if(!this.fade&&this.shown()>=this.len&&(this.t>>4)%3)UI.cursor(GW/2,last?262:352+lines.length*32-6);
    if(!last){UI.hint(GW-86,GH-16,'b','Skip');if(UI.hit('skip',GW-96,GH-40,96,40,{nofocus:true}))Input.edge.b=true;}
  },
});

// ═════════ SCENE: WELCOME BACK ═════════
Scenes.register('welcome',{
  enter(a){this.saves=a.saves;Sfx('fanfare');},
  update(){Parade.update();if(Input.pressed('b'))Scenes.pop();},
  draw(){dusk(.35);Parade.draw();Meadow.front(clock);const s=this.saves[0],team=s.party.filter(b=>b&&BUGS[b.id]).slice(0,6),k=ease.back(this.t/24),y=Math.round(28-(1-k)*300);
    UI.panel(30,y,420,300,'box');H('WELCOME BACK,',GW/2,y+42,16,INK,'center');T(s.name+'!',GW/2,y+72,MenuKit.fit(s.name+'!',380,30,'bold'),'#c8372c','center','bold');
    TW_(wrap(team.length?'The story is all new. Your bugs never forgot you.':'The story is all new. Somebody small wants to meet you.',370,24),GW/2,y+106,28,24,INK,'center');
    if(team.length)team.forEach((b,i)=>{const x=GW/2-team.length*29+i*58;cutRect(x+3,y+172,52,52,mixHex(TYPES[BUGS[b.id].type].col,'#f8f4e0',.6),4);X.drawImage(BugArt.mini(b.id,'left',(this.t>>4)+i&1,{gold:b.gold}),x+13,y+182-(((this.t>>3)+i)%8===0?3:0),32,32);T('Lv '+b.lv,x+29,y+242,18,'#5a6078','center');});
    else this.meet(54,y+148,372,98,s);
    if(this.saves.length>1){const l='…and '+this.saves.slice(1).map(o=>o.name).join(' and ')+(this.saves.length>2?' are':' is')+' here too.';T(l,GW/2,y+266,MenuKit.fit(l,390,18),'#5a6078','center');}
    if(UI.btn('ok',GW/2-90,y+280,180,46,"Let's go!",{color:'#a8e0a0',size:24}))Scenes.pop();},
  /** No bugs yet: you, a patch of grass, and a pillbug who has seen you and is coming over */
  meet(x,y,w,h,s){const p=Math.min(1,this.t/150),gy=y+h-12;cutRect(x,y,w,h,'#2b3044',5);X.save();X.beginPath();X.rect(x+3,y+3,w-6,h-6);X.clip();X.fillStyle='#9cd4ec';X.fillRect(x,y,w,h);X.fillStyle='#c4e8f4';X.fillRect(x,y+h-46,w,20);X.fillStyle='#7cc060';X.fillRect(x,y+h-30,w,30);
    for(let i=0;i<34;i++){const gx=x+6+i*11,q=hash2(i,5)*14|0;X.fillStyle=i%3?'#5ca44c':'#98d878';X.fillRect(gx,gy-10+q,2,4);X.fillRect(gx+2,gy-12+q,2,4);if(i%7===3){X.fillStyle=['#f8d860','#f8a0b8','#ffffff'][i%3];X.fillRect(gx-1,gy-16+q,4,4);}}
    X.save();X.translate(x+110,gy);X.scale(2,2);Chars.draw(X,'player',0,0,'right',0,{gear:s.gear,who:s.who});X.restore();
    const bx=x+w-20-p*150,im=BugArt.get('pillbug',{frame:p<1?(this.t>>3)&1:0});X.drawImage(im,Math.round(bx-32),gy-58-(p===1&&this.t%90<20?Math.round(Math.abs(Math.sin(this.t*.3))*6):0),64,64);
    if(p===1){const ex=Math.round(bx),ey=gy-74;cutRect(ex-12,ey-10,24,22,'#2b3044',3);cutRect(ex-10,ey-8,20,18,'#fffaea',2);T('!',ex,ey+8,20,'#c8372c','center','bold');}X.restore();},
});
})();
