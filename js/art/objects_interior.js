'use strict';
// ─────────────────────────────────────────────────────────────
// objects_interior.js — furniture and fittings for every indoor map:
// homes, clinic, labs, shops, museum, cabin, wrestling dome, café and
// the Quiet ward. Built from one joiner's toolkit (boxes, table tops,
// cabinet doors, books, jars, glass) so every room feels related.
//
// Conventions
//  • The wall face is 26 px tall. Wall pieces (`wall:true`) are placed on the
//    LOWER wall row (row 1 of a room whose back wall is rows 0–1).
//  • Furniture that belongs against the back wall goes on the first floor row
//    and its top overlaps the wall.
//  • `on:true` lifts a small prop (cup, microscope, trophy…) onto a table or
//    counter that shares its tile: put it after the table in the list with
//    solid:false. `on:14` lifts it by that many pixels. The cash register,
//    coffee cup and cracked jar sit on furniture unless you say on:false.
//  • `color` recolours the main material wherever it makes sense.
//  • Counters and cabinets take their default colours from the map theme.
// ─────────────────────────────────────────────────────────────
(()=>{

// ══ 1. REGISTERING ════════════════════════════════════════════
const mix=(a,b,t)=>mix32(a,b,t);
const map=()=>typeof World!=='undefined'&&World.map||null;
const theme=()=>map()?map().theme:'home';
/** Is it dark outside (windows) — the map says so with light:'night' and friends. */
function night(){const m=map();if(!m)return false;const l=typeof m.light==='function'?m.light():m.light;return l==='night'||l==='dark'||l==='neon'||m.theme==='neon';}
/** Flags that pictures depend on (display_case gone:'flag'). Part of the picture cache key. */
const WATCH=new Set();
const flagsKey=()=>typeof G==='undefined'||!G||!G.flags?'':[...WATCH].map(f=>G.flags[f]?1:0).join('');

/** Register a piece of furniture. d = defObj fields plus:
 *   paint(p,o,seed,frame)  the drawing, before the outline
 *   shine(p,o,seed,frame)  optional: light, glass and steam painted after the outline
 *   wall:true              hangs on the wall (26 px canvas, soft drop shadow)
 *   raised:true            sits on furniture unless on:false
 *   key()                  extra cache key for things that react to the game state */
function fit(id,d){
  const def=Object.assign({},d),shelves=new Map();
  const lift=o=>{const v=o&&o.on!==undefined?o.on:d.raised;return v===true?13:+v||0;};
  const base=typeof d.size==='function'?d.size:()=>d.size||[d.w*TS,d.h*TS];
  def.size=o=>{const[w,h]=base(o||{});return[w,h+lift(o)];};
  def.art=(p,o,s,f)=>{o=o||{};const up=lift(o),H=p.h-up;
    d.paint(p,o,s||0,f||0,H);p.at(0,0).unclip();p.behind=false;
    if(d.line!==false)p.outline('auto',{k:d.k||.3});
    if(d.shine){d.shine(p,o,s||0,f||0,H);p.at(0,0).unclip();p.behind=false;}
    if(d.shadow!==false&&!d.flat)contact(p,d.wall,H);};
  Object.defineProperty(def,'_c',{get(){const k=theme()+night()+flagsKey()+(d.key?d.key():'');let m=shelves.get(k);if(!m)shelves.set(k,m=new Map());return m;}});
  if(d.wall)def.solid=false;
  return defObj(id,def);
}
/** 1–2 px of shadow where a thing meets the floor, or down-right of anything on a wall. */
function contact(p,wall,H=p.h){const w=p.w,s=p.d.slice(),on=(x,y)=>x>=0&&y>=0&&x<w&&y<H&&s[y*w+x]>>>24===255;p.behind=true;
  if(wall){for(let y=0;y<H;y++)for(let x=0;x<w;x++)if(on(x-1,y-1)||on(x-2,y-2)||on(x-1,y-2))p.set(x,y,'#1c164048');}
  else for(let y=H-8;y<p.h;y++)for(let x=0;x<w;x++)if(on(x-1,y-1)||on(x-2,y-1)||on(x,y-1)||(y<H&&on(x-2,y)))p.set(x,y,'#1c164058');
  p.behind=false;}

// ══ 2. MATERIALS ══════════════════════════════════════════════
const OAK='#b8753c',WALNUT='#8a4e30',PINE='#d89c58',CREAM='#f0e2c4';
const WHITE=['#6c7898','#a4b0c8','#d8e0ec','#eef3f8','#ffffff'],STEEL=['#454e66','#717f98','#a3b1c4','#ccd7e2','#f2f8fc'],IRON=['#1f2136','#343850','#4f566e','#737c94','#a8b2c4'],GOLD=['#7a4a18','#b87820','#e8b038','#f8d868','#fff6c0'],GLASS='#c4e6ee';
/** 'oak', '#hex' or a ready ramp → ramp */
const R=c=>Array.isArray(c)?c:ramp(c);
/** What the joinery looks like in each kind of building: [body, worktop] */
const HOUSE_STYLE={lab:['#dfe8ee','#ffffff'],tower:['#c4cad8','#f0f4f8'],ship:['#7c8cb0','#a8b8d4'],depot:['#a07848','#d8c090'],honey:['#e09830','#f8d870'],ant:['#a06a40','#d8a870'],desert:['#c08850','#ecd0a0']};
const bodyCol=o=>R(o.color||(HOUSE_STYLE[theme()]||[OAK])[0]),topCol=o=>R(o.top||(HOUSE_STYLE[theme()]||[0,'#ecca90'])[1]);

// ══ 3. JOINERY ════════════════════════════════════════════════
/** Filled rectangle without its corner pixels. */
function rr(p,x,y,w,h,c){p.rect(x+1,y,w-2,h,c);p.rect(x,y+1,w,h-2,c);}
/** Surface seen from above: lit back and left edges, a little grain. */
function face(p,x,y,w,d,r,grain=true){p.rect(x,y,w,d,r[3]);if(grain)for(let j=3;j<d-1;j+=4){const u=Math.floor(hash2(x+j,w,3)*w*.5);p.rect(x+2+u,y+j,Math.min(w-4-u,5+(j*7)%9),1,mix(r[3],r[2],.55));}p.rect(x,y,w,1,r[4]);p.rect(x,y,1,d,r[4]);p.rect(x+w-1,y+1,1,d-1,mix(r[3],r[2],.6));}
/** Front of a box, lit from the left, dark at the foot. */
function front(p,x,y,w,h,r){p.rect(x,y,w,h,r[2]);p.rect(x,y,1,h,r[3]);p.rect(x+w-1,y,1,h,r[1]);p.rect(x,y+h-1,w,1,r[1]);}
/** Whole box: top face of depth d, then a rounded lip, then a front of height h. Returns y of the front. */
function box(p,x,y,w,d,h,r,t=r){face(p,x,y,w,d,t);p.rect(x,y+d,w,1,t[4]);p.rect(x,y+d+1,w,1,t[1]);front(p,x+1,y+d+2,w-2,h-2,r);p.rect(x+1,y+d+2,w-2,1,mix(r[1],r[0],.35));return y+d+3;}
/** Recessed cabinet door or drawer with a brass knob ('l','r','c' or null). */
function door(p,x,y,w,h,r,knob='c'){p.rect(x,y,w,h,r[1]);p.rect(x+1,y+1,w-1,h-1,r[3]);p.rect(x+1,y+1,w-2,h-2,mix(r[2],r[3],.35));if(knob){const kx=knob==='l'?x+1:knob==='r'?x+w-3:x+(w>>1)-1;const ky=h>7?y+(h>>1)-1:y+(h>>1)-1;p.rect(kx,ky,2,2,GOLD[2]);p.set(kx,ky,GOLD[4]);}}
/** Turned leg. */
function leg(p,x,y,h,r,w=2){p.rect(x,y,w,h,r[2]);p.rect(x,y,1,h,r[3]);p.rect(x,y,w,1,r[0]);p.rect(x,y+h-1,w,1,r[1]);}
/** Four legs of a table whose front edge is at y; the far pair is shorter and darker. */
function legs(p,x,y,w,h,r){for(const lx of[x+3,x+w-5]){p.rect(lx,y,2,h-4,r[0]);}leg(p,x+1,y,h,r,3);leg(p,x+w-4,y,h,r,3);}
/** Table: top of depth d, apron, legs. */
function table(p,x,y,w,d,h,r,t=r){legs(p,x,y+d+2,w,h,r);p.rect(x+2,y+d+2,w-4,2,r[1]);face(p,x,y,w,d,t);p.rect(x,y+d,w,1,t[4]);p.rect(x,y+d+1,w,1,t[2]);p.rect(x,y+d+2,w,1,r[0]);}
/** Knock the corners off a rectangle that was just painted. */
function trim(p,x,y,w,h){for(const[a,b]of[[x,y],[x+w-1,y],[x,y+h-1],[x+w-1,y+h-1]])p.set(a,b,null);}

// ══ 4. SMALL THINGS ═══════════════════════════════════════════
const BOOKS=['#d05048','#4878c0','#4c9c60','#e0b048','#8858a8','#e8dcc0','#c87840','#3c9098','#b84878'].map(c=>ramp(c));
/** A row of books standing on the line y (bottom), at most h tall. */
function books(p,x,y,w,h,s=1,lean=true){let bx=x,n=0;while(bx<x+w){const q=hash2(bx*3+7,y,s),bw=Math.min(x+w-bx,2+Math.floor(q*2.7)),bh=h-Math.floor(hash2(bx,y,s+5)*3.4),r=BOOKS[Math.floor(hash2(bx+n,y,s+2)*BOOKS.length)];
  if(lean&&n>2&&hash2(bx,y,s+8)<.14&&bx<x+w-6){p.poly([[bx,y-bh+3],[bx+2,y-bh+2],[bx+5,y],[bx+2,y]],r[2]);p.line(bx,y-bh+3,bx+3,y-1,r[3]);bx+=5;n++;continue;}
  p.rect(bx,y-bh,bw,bh,r[2]);p.rect(bx,y-bh,1,bh,r[3]);if(bw>2)p.rect(bx+bw-1,y-bh,1,bh,r[1]);if(bw>1&&q>.35)p.rect(bx,y-bh+2,bw,1,'#f8e8b0');if(bw>2&&q>.7)p.rect(bx+1,y-3,1,1,'#f8e8b0');bx+=bw;n++;}}
/** Little creatures for jars, 7–8 px. */
const CRITTER={
  ambush:[['.oo...yo.','o..yy.yby','og.yyyybb','.ggyyybb.','ogg.g.g..'],{y:'#f0d040',b:'#8a4a20',g:'#a0b838',o:'#6a5018'}],
  firefly:[['..dd..ww.','.rrddww..','ord.dddl.','.d.d.lll.','.....ll..'],{r:'#e85040',o:'#201828',d:'#5c4038',w:'#d8f0ff',l:'#d8ff50'}],
  strider:[['d...d...d','.d..d..d.','rddbbbbd.','.d.d..d..','d..d...d.'],{d:'#6a4030',b:'#a08878',r:'#c03848'}],
  pillbug:[['..sddd..','.sdsdsd.','osdsdsdd','.l.l.l..'],{s:'#a8bcc8',d:'#66809c',o:'#1c2038',l:'#48587c'}],
  beetle:[['.bBbb.','obBbbb','obbbbb','l.l.l.'],{b:'#a83c30',B:'#e87860',o:'#201828',l:'#201828'}],
  green:[['.bBbb.','obBbbb','obbbbb','l.l.l.'],{b:'#3c9060',B:'#80d890',o:'#201828',l:'#201828'}],
  moth:[['ww...ww','wWwbwWw','.wwbww.','..wbw..'],{w:'#d8a858',W:'#f8dc98',b:'#6a4428'}],
  bee:[['..ww..','.ykyk.','okykyk','.l.l..'],{y:'#f8c830',k:'#33283c',w:'#d8f0ff',o:'#201828',l:'#201828'}],
  worm:[['.pp..pp','pPp.pp.','p.pPp..'],{p:'#c87888',P:'#f0a8b0'}],
};
function critter(p,id,x,y){const c=CRITTER[id];if(c)p.sprite(x,y,c[0],c[1]);}
/** Glass jar with a lid. (x,y) = top-left of the glass. fill = colour of what's inside, level = rows of air above it. */
function jar(p,x,y,w,h,{fill,level=3,lid='#c89048',label,bug,by=1,back='#c4e6ee'}={}){
  const k=R(lid);rr(p,x,y,w,h,back);
  if(fill){const r=R(fill);p.rect(x,y+level,w,h-level-1,r[2]);p.rect(x+1,y+h-1,w-2,1,r[1]);p.rect(x,y+level,w,1,r[4]);p.rect(x+w-1,y+level+1,1,h-level-2,r[1]);}
  if(bug)critter(p,bug,x+Math.floor((w-CRITTER[bug][0][0].length)/2),y+h-CRITTER[bug][0].length-by);
  p.rect(x,y+1,1,h-2,'#f4fdff');if(w>6)p.rect(x+2,y+2,1,Math.max(2,h-7),'#ffffff');p.rect(x+w-1,y+2,1,h-3,fill?mix(R(fill)[2],'#88b4c4',.5):'#94bccc');p.rect(x+1,y+h-1,w-2,1,'#88aebe');
  if(label){p.rect(x+1,y+h-5,w-2,3,label===true?'#fff8e4':label);p.rect(x+2,y+h-4,Math.max(1,w-5),1,'#a08868');}
  p.rect(x,y-2,w,2,k[2]);p.rect(x,y-2,w,1,k[4]);p.set(x+w-1,y-1,k[1]);
}
/** Two diagonal streaks of reflected light, clipped to a pane. */
function glint(p,x,y,w,h,c='#ffffff',a=.4){for(let j=0;j<h;j++){const u=Math.round(x+w*a+(h-j)*.5);for(const d of[0,1,4])if(u+d>=x&&u+d<x+w)p.set(u+d,y+j,c);}}
/** Leafy stems in a pot-sized space. kind 0–3. (cx,y) = where the stems leave the soil. */
function foliage(p,cx,y,kind,s=1){
  const g=ramp(['#48a050','#3f9468','#58a848','#5fae58'][kind]);
  if(kind===0){// monstera: broad leaves on arching stems
    for(const[a,b,rx,ry,rot,k]of[[-7,-13,4.6,3.2,.5,1],[7,-12,4.6,3.2,-.5,1],[0,-18,3.6,4.4,0,1],[-5,-7,4.4,3,.15,2],[6,-6,4.4,3,-.2,2],[1,-11,4,4.2,.1,2]]){p.line(cx,y,cx+a*s*.8,y+b*s+1,g[1]);p.ball(cx+a*s,y+b*s,rx*s,ry*s,k===1?[g[0],g[1],g[2],g[2],g[3]]:g,{rot});p.line(cx+a*s*.6,y+b*s+1,cx+a*s*1.3,y+b*s-1,g[k===1?1:1]);}}
  else if(kind===1){// snake plant: upright swords with pale edges
    for(const[x0,x1,h]of[[-4,-8,14],[4,8,13],[-2,-4,20],[3,4,18],[0,0,23]]){p.poly([[cx+x0-2*s,y+1],[cx+x1*s-1,y-h*s*.6],[cx+x1*s,y-h*s],[cx+x1*s+2,y-h*s*.55],[cx+x0+2*s,y+1]],g[2]);p.line(cx+x0-1,y,cx+x1*s,y-h*s+1,'#c8d870');p.line(cx+x0+1,y,cx+x1*s+1,y-h*s*.6,g[1]);for(let j=4;j<h*s-3;j+=4)p.rect(cx+lerp(x0,x1*s,j/(h*s)),y-j,1,1,g[4]);}}
  else if(kind===2){// geranium: bushy with flowers
    for(const[a,b,q]of[[-6,-4,4],[6,-4,4],[0,-6,5],[-4,-9,4],[4,-9,4],[0,-12,4]])p.ball(cx+a*s,y+b*s,q*s,q*s*.85,g);const c=ramp('#e85878');for(const[a,b]of[[-6,-7],[1,-13],[6,-8],[-1,-5],[4,-3]]){p.ball(cx+a*s,y+b*s,1.8,1.6,c);p.set(cx+a*s,y+b*s,'#ffe070');}}
  else{// fern: a fountain of fronds
    for(const[a,b]of[[-9,-4],[9,-4],[-8,-10],[8,-10],[-4,-15],[4,-15],[0,-17]]){const x1=cx+a*s,y1=y+b*s;p.curve(cx,y,cx+a*s*.4,y+b*s*1.25,x1,y1,g[2],1);for(let k=.35;k<1;k+=.16){const v=1-k,qx=v*v*cx+2*v*k*(cx+a*s*.4)+k*k*x1,qy=v*v*y+2*v*k*(y+b*s*1.25)+k*k*y1;p.rect(qx-1,qy-1,1,2,g[3]);p.rect(qx+1,qy,1,2,g[1]);p.set(qx,qy-1,g[4]);}}}
}
/** Flower pot. y = foot. */
function pot(p,cx,y,w,h,c='#cc6c40'){const r=R(c);p.poly([[cx-w/2,y-h],[cx+w/2,y-h],[cx+w/2-2,y],[cx-w/2+2,y]],r[2]);p.poly([[cx-w/2,y-h],[cx-w/2+3,y-h],[cx-w/2+4,y],[cx-w/2+2,y]],r[3]);p.poly([[cx+w/2-3,y-h],[cx+w/2,y-h],[cx+w/2-2,y],[cx+w/2-4,y]],r[1]);p.rect(cx-w/2-1,y-h-1,w+2,3,r[2]);p.rect(cx-w/2-1,y-h-1,w+2,1,r[4]);p.rect(cx-w/2-1,y-h+1,w+2,1,r[1]);p.rect(cx-w/2+1,y-h-1,w-2,1,'#5c3c2c');}
/** Curling steam, painted after the outline. */
function steam(p,x,y,f,n=2,c='#ffffff'){for(let k=0;k<n;k++)for(let j=0;j<7;j++){const u=x+k*3+Math.round(Math.sin(j*.9+f*Math.PI/2+k*2)*1.2),a=['d0','b8','a0','88','68','48','28'][j];if((j+f+k)%5)p.set(u,y-j,c+a);}}
/** Flames: (cx,y) = base. Four frames. */
function fire(p,cx,y,w,h,f,cols=['#e04820','#f88828','#f8d040','#fff8c0']){
  for(let i=-w;i<=w;i++){const u=Math.abs(i)/(w+.5),q=(1-Math.pow(u,1.6))*(.72+.28*Math.sin(i*1.9+f*2.2)+.12*Math.sin(i*.7-f*1.6)),H=Math.max(0,q*h);
    for(let j=0;j<H;j++){const v=j/h+u*.55;p.set(cx+i,y-j,cols[v>.62?0:v>.4?1:v>.2?2:3]);}}
  for(let k=0;k<2;k++)if((f+k)%3)p.set(cx-w*.5+((f*5+k*7)%(w+2)),y-h-1-((f+k*2)%4),cols[1]);}
/** 3×5 capitals and digits for labels and signs. */
const FONT={A:'25755',B:'65656',C:'34443',D:'65556',E:'74647',F:'74644',G:'34553',H:'55755',I:'72227',J:'11152',K:'55655',L:'44447',M:'57755',N:'65555',O:'25552',P:'65644',Q:'25563',R:'65655',S:'34216',T:'72222',U:'55557',V:'55552',W:'55775',X:'55255',Y:'55222',Z:'71247',0:'75557',1:'26227',2:'61247',3:'61216',4:'55711',5:'74616',6:'34757',7:'71222',8:'75757',9:'75716','!':'22202','?':'61202','-':'00700','.':'00002','+':'02720','=':'07070','/':'11244',"'":'22000',':':'02020'};
function words(p,s,x,y,c,al=0){s=String(s);x=Math.round(x-(s.length*4-1)*al);for(const ch of s){const g=FONT[ch];if(g)for(let j=0;j<5;j++)for(let i=0;i<3;i++)if(+g[j]>>(2-i)&1)p.set(x+i,y+j,c);x+=4;}}

// ══ 5. BEDROOMS ═══════════════════════════════════════════════
/** Pillow seen from above. */
function pillow(p,x,y,w,h=7,c='#f4f2f8'){const r=[mix(c,'#6c6090',.4),mix(c,'#8c80a8',.22),c,'#ffffff'];rr(p,x,y,w,h,r[2]);p.rect(x+1,y,w-2,1,r[3]);p.rect(x+1,y+1,3,2,r[3]);p.rect(x+1,y+h-1,w-2,1,r[0]);p.rect(x+2,y+h-2,w-3,1,r[1]);p.rect(x+w-1,y+2,1,h-3,r[1]);p.line(x+4,y+h-3,x+w-5,y+h-4,r[1]);}
/** Bed seen from its foot. (x,y) = top-left of the headboard, w×h overall. */
function bed(p,x,y,w,h,{frame=OAK,cover='#4c88d8',pillows=1,quilt=true,sheet='#f6f2ea',plain}={}){
  const f=R(frame),c=R(cover),top=y+9,foot=y+h-5;
  // headboard
  p.rect(x,y+2,w,9,f[2]);p.rect(x+2,y,w-4,2,f[3]);p.rect(x+1,y+1,w-2,1,f[3]);p.rect(x+2,y,w-4,1,f[4]);p.rect(x,y+2,1,8,f[4]);p.rect(x+w-1,y+2,1,8,f[1]);
  if(!plain)for(let k=0;k<pillows;k++){const pw=(w-4)/pillows,px=x+2+k*pw;p.rect(px+1,y+3,pw-2,5,f[1]);p.rect(px+2,y+4,pw-3,4,f[3]);p.rect(px+2,y+4,pw-4,3,f[2]);}
  // mattress and pillows
  p.rect(x+1,top,w-2,foot-top+1,sheet);p.rect(x+1,top,w-2,1,mix(sheet,'#5c4878',.35));
  for(let k=0;k<pillows;k++){const pw=(w-4)/pillows;pillow(p,x+2+k*pw,top+1,pw-(pillows>1?1:0),7);}
  // cover, turned down at the top
  const cy=top+11;p.rect(x+1,cy-2,w-2,1,mix(sheet,'#5c4878',.22));p.rect(x+1,cy,w-2,foot-cy,c[2]);p.rect(x+1,cy-1,w-2,2,'#ffffff');p.rect(x+1,cy+1,w-2,1,c[1]);
  if(quilt)for(let j=0;j<Math.ceil((foot-cy-2)/4);j++)for(let i=0;i<Math.ceil((w-2)/4);i++){const q=(i+j)&1,yy=cy+2+j*4,hh=Math.min(4,foot-yy),ww=Math.min(4,w-2-i*4);if(hh<1)continue;p.rect(x+1+i*4,yy,ww,hh,q?c[3]:c[2]);if(q&&hh>2)p.rect(x+2+i*4,yy+1,2,2,j%2?'#f8e8a8':c[4]);}
  else{p.rect(x+2,cy+3,w-4,1,c[3]);p.rect(x+4,cy+6,1,foot-cy-7,c[3]);p.rect(x+w-6,cy+4,1,foot-cy-6,c[1]);}
  p.rect(x+1,cy+1,1,foot-cy-1,c[4]);p.rect(x+w-2,cy+1,1,foot-cy-1,c[1]);p.rect(x+w-3,cy+2,1,foot-cy-2,mix(c[2],c[1],.5));
  // footboard
  p.rect(x,foot-1,w,6,f[2]);p.rect(x,foot-1,w,2,f[4]);p.rect(x,foot+1,w,1,f[1]);p.rect(x,foot+1,1,4,f[3]);p.rect(x+w-1,foot,1,5,f[1]);p.rect(x+3,foot+4,w-6,1,null);
}
const COVERS=['#4c88d8','#d85c50','#58a868','#8c68c0'];
/** Single bed. blanket:'#hex', frame:'#hex', quilt:false for a plain cover. */
fit('bed',{w:1,h:2,size:[20,42],variants:4,paint(p,o,s){bed(p,1,1,18,39,{frame:o.frame||OAK,cover:o.blanket||COVERS[s%4],quilt:o.quilt!==false});}});
/** Double bed with two pillows. */
fit('bed_double',{w:2,h:2,size:[36,44],variants:2,paint(p,o,s){bed(p,1,1,34,41,{frame:o.frame||WALNUT,cover:o.blanket||['#b84c48','#4c7cb8'][s%2],pillows:2,quilt:o.quilt!==false});}});
/** Hospital bed: steel frame, rails, chart at the foot. cocoon:true = your bed, with a torn silk cocoon split open on it. */
fit('bed_hospital',{w:1,h:2,size:[32,46],
  paint(p,o){const x=7,c=R(o.blanket||'#78c4b8'),w=18;
    for(const lx of[x,x+w-2]){p.rect(lx,40,2,3,IRON[2]);p.rect(lx,42,2,2,IRON[0]);}
    bed(p,x,3,w,39,{frame:WHITE,cover:o.blanket||'#78c4b8',quilt:false,plain:true});
    p.rect(x+3,5,w-6,1,STEEL[2]);p.rect(x+3,8,w-6,1,STEEL[2]);
    for(const rx of[x-1,x+w-1]){p.rect(rx,18,2,12,null);p.rect(rx,18,2,1,'#ffffff');p.rect(rx,18,1,12,STEEL[4]);p.rect(rx+1,19,1,11,STEEL[2]);p.rect(rx,23,2,1,STEEL[1]);}
    p.rect(x+6,35,6,6,'#c89058');p.rect(x+7,36,4,4,'#fffaf0');p.rect(x+8,35,2,1,STEEL[1]);p.rect(x+8,37,2,1,'#d85c50');p.rect(x+8,39,3,1,'#a8b0c0');
    if(o.cocoon){// the husk: a long pod of silk, burst open down the front, nobody in it
      const K=['#8c78b0','#b8a4cc','#dcd0e4','#f4eef4','#ffffff'];
      p.ball(16,24.5,9.4,14.6,K,{light:[-.5,-.6]});
      p.ell(16.4,25,5.4,10.6,K[1]);p.ell(16.6,25.4,4.4,9.6,'#4a3a74');p.ell(17.2,26.4,3,7.6,'#33265a');
      p.clip();for(const[y,l]of[[16,3],[21,2],[27,3],[32,2]]){p.poly([[8,y-2],[11+l,y],[9,y+3]],K[4]);p.set(11+l,y,K[3]);p.poly([[24,y],[21-l+1,y+2],[23,y+5]],K[2]);}
      p.curve(9,15,12,11,17,11,K[4]);p.curve(8,20,7,26,10,33,K[4]);p.curve(24,18,26,26,22,35,K[1]);p.unclip();
    }},
  shine(p,o){if(!o.cocoon)return;const w='#ffffffd8',d='#ece4f4a8';
    for(const[a,b,cx,cy,c,e]of[[9,16,5,13,1,17],[8,22,4,23,0,29],[8,28,4,32,1,38],[9,33,6,40,4,44],[23,15,28,12,30,17],[24,22,29,24,31,30],[24,28,28,34,31,38],[22,34,26,40,28,44],[13,12,11,6,8,3],[19,12,22,6,24,2],[16,11,17,7,15,3]])p.curve(a,b,cx,cy,c,e,(a+b)&1?w:d);
    for(const[a,b,cx,cy,c,e]of[[12,19,16,22,20,18],[12,24,17,23,21,27],[12,30,16,28,20,31]])p.curve(a,b,cx,cy,c,e,'#ffffffb8');
    for(const[x,y]of[[3,17],[28,20],[6,31],[27,33],[12,8]])p.set(x,y,'#ffffff');}});
/** The Quiet ward's bed: no pattern, no shadow side, perfectly symmetrical. */
const BLAND=['#a8acb4','#c4c8ce','#dcdfe3','#eceef0','#f8f8f8'];
fit('bed_white',{w:1,h:2,size:[20,42],k:.55,paint(p){
  p.rect(1,3,18,36,BLAND[2]);p.rect(3,1,14,2,BLAND[2]);p.rect(3,1,14,1,BLAND[4]);p.rect(3,4,14,5,BLAND[1]);
  p.rect(2,10,16,24,BLAND[4]);rr(p,4,11,12,7,'#ffffff');p.rect(5,17,10,1,BLAND[2]);p.rect(2,20,16,1,BLAND[2]);p.rect(2,21,16,13,BLAND[3]);p.rect(2,21,1,13,BLAND[2]);p.rect(17,21,1,13,BLAND[2]);
  p.rect(1,33,18,6,BLAND[2]);p.rect(1,33,18,1,BLAND[4]);p.rect(4,35,12,2,BLAND[1]);p.rect(3,39,14,1,null);}});

// ══ 6. TABLES AND CHAIRS ══════════════════════════════════════
/** What's on the table: 'fruit','tea','flowers','books','none' */
const SETTING={
  none(){},
  fruit(p,x,y){const b=R('#5888c8');p.ball(x-2,y-3,2.6,2.5,'#e04840',{spec:true});p.ball(x+3,y-3,2.6,2.5,'#f0a030',{spec:true});p.ball(x+.5,y-5,2.5,2.4,'#98c848',{spec:true});p.poly([[x-7,y-2],[x+8,y-2],[x+5,y+3],[x-4,y+3]],b[2]);p.rect(x-7,y-2,15,1,b[4]);p.rect(x+3,y-1,3,3,b[1]);p.rect(x-3,y+3,8,1,b[0]);},
  tea(p,x,y){const c=R('#e8f0f4');p.ball(x,y-3,4,3.6,c);p.rect(x-3,y-7,6,1,c[3]);p.rect(x-1,y-8,2,1,'#d85c50');p.path([[x-4,y-3],[x-7,y-5]],c[2],2);p.path([[x+4,y-5],[x+6,y-3],[x+4,y-1]],c[1]);p.rect(x-1,y-4,2,2,'#e87080');for(const d of[-10,9]){p.ell(x+d,y+1,2.6,1.4,c[1]);p.rect(x+d-1,y-2,3,3,c[3]);p.rect(x+d,y-2,1,1,'#a05828');}},
  flowers(p,x,y){const g=R('#58a048');for(const[a,b,c]of[[-4,-8,'#f07090'],[3,-9,'#f8d048'],[0,-11,'#f8f4f0'],[-1,-7,'#c080e0']]){p.line(x,y-3,x+a,y+b,g[1]);p.ball(x+a,y+b,2,1.8,c);p.set(x+a,y+b,'#f8b030');}p.poly([[x-3,y-4],[x+4,y-4],[x+3,y+2],[x-2,y+2]],'#78b8d8');p.rect(x-2,y-3,1,4,'#d8f0f8');p.rect(x+2,y-3,1,4,'#4888a8');},
  books(p,x,y){for(const[a,b,w,c]of[[-6,0,11,'#4878c0'],[-5,-3,10,'#d05048'],[-6,-6,9,'#e0b048']]){const r=R(c);p.rect(x+a,y+b,w,3,r[2]);p.rect(x+a,y+b,w,1,r[4]);p.rect(x+a+w-2,y+b+1,2,1,'#fff4d8');}},
};
const SETS=['fruit','tea','flowers','books'];
/** Dining table. set:'fruit'|'tea'|'flowers'|'books'|'none', cloth:'#hex' for a tablecloth. */
fit('table',{w:2,h:1,size:[36,36],variants:4,paint(p,o,s){const r=bodyCol(o),y=12;table(p,1,y,34,12,9,r);
  if(o.cloth){const c=R(o.cloth);p.rect(1,y,34,12,c[3]);p.rect(1,y,34,1,c[4]);p.rect(1,y+12,34,5,c[2]);for(let i=0;i<34;i++){if(i%6<3)p.set(1+i,y+16,null);if(i%4===0)p.rect(1+i,y,1,12,mix(c[3],c[2],.5));}}
  trim(p,1,y,34,15);(SETTING[o.set||SETS[s%4]]||SETTING.none)(p,18,y+6);}});
/** Round table with a cloth. set as above, color = cloth. */
fit('table_round',{w:2,h:2,size:[36,38],variants:4,paint(p,o,s){const w=R(o.frame||WALNUT),c=R(o.color||['#f4ece0','#e8a0a0','#a8cce8','#f0d890'][s%4]);
  p.rect(15,26,6,8,w[2]);p.rect(15,26,2,8,w[3]);p.rect(20,26,1,8,w[1]);p.ell(17.5,34,8,2,w[2]);p.ell(17.5,33.4,8,1.6,w[3]);
  p.ell(17.5,20,16.5,10,c[1]);for(let i=0;i<33;i++){const k=i%6<3?1:0;p.set(1+i,20+Math.sqrt(Math.max(0,1-Math.pow((i-16)/16.5,2)))*10+1-k,k?c[1]:null);}
  p.ell(17.5,17,16.5,10,c[2]);p.ell(17.5,16.4,16,9.4,c[3]);p.ring(17.5,16.4,16,9.4,c[4]);p.ring(17.5,16.4,12.5,6.8,mix(c[3],c[2],.7));(SETTING[o.set||SETS[(s+1)%4]]||SETTING.none)(p,18,17);}});
/** Kitchen chair. dir = the way the sitter faces. color = cushion. */
const chairArt=(p,dir,w,c)=>{
  if(dir==='down'||dir==='up'){const back=y=>{p.rect(3,y,2,13,w[2]);p.rect(3,y,1,13,w[3]);p.rect(12,y,2,13,w[1]);p.rect(3,y,11,3,w[2]);p.rect(3,y,11,1,w[4]);p.rect(3,y+6,11,2,w[2]);p.rect(3,y+6,11,1,w[3]);};
    const seat=y=>{p.rect(3,y+5,2,6,w[2]);p.rect(12,y+5,2,6,w[1]);p.rect(5,y+5,7,3,w[0]);p.rect(2,y,13,5,c[3]);p.rect(2,y,13,1,c[4]);p.rect(2,y+4,13,1,c[1]);p.rect(2,y+5,13,1,w[1]);p.rect(4,y+2,9,1,c[2]);};
    if(dir==='down'){back(1);seat(12);}else{seat(12);p.rect(4,9,9,3,null);back(6);p.rect(3,19,2,4,w[2]);p.rect(12,19,2,4,w[1]);}}
  else{// drawn facing right; mirrored for left
    p.rect(3,1,2,22,w[2]);p.rect(3,1,1,22,w[3]);p.rect(3,1,3,1,w[4]);p.rect(5,3,1,8,w[1]);p.rect(12,17,2,6,w[1]);p.rect(5,18,7,2,w[0]);p.rect(3,12,12,5,c[3]);p.rect(3,12,12,1,c[4]);p.rect(3,16,12,1,c[1]);p.rect(3,17,12,1,w[1]);p.rect(3,2,2,10,w[2]);p.rect(3,2,1,10,w[3]);
    if(dir==='left'){const q=p.d.slice(),W=p.w;for(let y=0;y<p.h;y++)for(let x=0;x<W;x++)p.d[y*W+x]=q[y*W+W-1-x];}}
};
fit('chair',{w:1,h:1,size:[17,26],paint(p,o){chairArt(p,o.dir||'down',R(o.frame||OAK),R(o.color||'#d86850'));}});
fit('chair_white',{w:1,h:1,size:[16,26],k:.55,paint(p){p.rect(3,1,10,12,BLAND[2]);p.rect(3,1,10,1,BLAND[4]);p.rect(5,4,6,7,BLAND[3]);p.rect(3,17,2,6,BLAND[1]);p.rect(11,17,2,6,BLAND[1]);p.rect(5,17,6,2,BLAND[0]);p.rect(2,12,12,5,BLAND[4]);p.rect(2,16,12,1,BLAND[1]);}});
/** Three-legged stool. */
fit('stool',{w:1,h:1,size:[16,20],paint(p,o){const w=R(o.color||OAK),c=o.cushion?R(o.cushion):w;p.rect(7,9,2,6,w[0]);leg(p,3,9,8,w);leg(p,11,9,8,w);p.set(2,16,w[2]);p.set(13,16,w[1]);p.rect(5,12,6,1,w[1]);
  p.ell(7.5,7,6.4,3.4,c[1]);p.ell(7.5,5.4,6.4,3.6,c[2]);p.ell(7.2,5,5.6,2.9,c[3]);p.curve(2,4,6,1,11,3,c[4]);p.rect(6,5,4,1,c[2]);}});

/** Papers and pens scattered on a desk top. */
function papers(p,x,y,n=3){for(let k=0;k<n;k++){const u=x+k*5+(k&1),v=y+((k*5)%4);p.rect(u,v,6,5,'#fffdf4');p.rect(u,v+4,6,1,'#c8c0d0');p.rect(u+1,v+1,4,1,'#98a0b8');p.rect(u+1,v+3,3,1,'#98a0b8');}}
/** Writing desk: papers, a lamp, a pot of pencils. lamp:false for none. */
fit('desk',{w:2,h:1,size:[36,42],light:{x:7,y:-24,r:26,c:'#ffd890',a:.6},paint(p,o){const r=bodyCol(o),y=16;
  p.rect(12,y+16,13,7,r[0]);box(p,1,y,34,13,11,r);p.rect(12,y+18,12,6,null);p.rect(12,y+16,12,2,r[0]);p.rect(12,y+18,12,3,mix(r[0],'#1c1640',.5));
  for(const dx of[2,24]){door(p,dx,y+16,10,4,r);door(p,dx,y+20,10,4,r);}
  papers(p,14,y+3,3);p.rect(28,y+3,4,5,'#c85848');p.rect(28,y+3,4,1,'#f09080');p.line(29,y+2,28,y-3,'#f0b830');p.line(31,y+2,32,y-2,'#58a0d8');p.set(28,y-3,'#403050');p.line(27,y+10,31,y+9,'#4878c0');
  if(o.lamp!==false){const g=R('#3c9068');p.ell(6,y+7,4,1.8,GOLD[1]);p.ell(6,y+6.4,4,1.6,GOLD[3]);p.rect(6,y-6,1,12,GOLD[2]);p.poly([[2,y-6],[4,y-12],[9,y-12],[12,y-6]],g[2]);p.rect(4,y-12,5,1,g[4]);p.line(4,y-11,2,y-7,g[4]);p.rect(9,y-10,1,4,g[1]);p.rect(2,y-6,10,1,'#fff0a8');}},
  shine(p,o){if(o.lamp===false)return;for(let j=0;j<9;j++)for(let i=-4-j;i<=5+j;i++)if((i+j)&1)p.set(6+i,21+j,'#fff0a828');}});

// ══ 7. SHELVES AND CABINETS ═══════════════════════════════════
/** Tall open shelf standing against the wall: frame, dark back, boards. Returns the y of each board. */
function shelfUnit(p,x,y,w,h,r,n,back){
  p.rect(x,y,w,h,r[2]);p.rect(x,y,w,1,r[4]);p.rect(x,y+1,w,2,r[3]);p.rect(x,y+3,2,h-3,r[3]);p.rect(x+w-2,y+3,2,h-3,r[1]);p.rect(x,y,1,h,r[4]);
  const top=y+4,bot=y+h-4,step=(bot-top)/n,lines=[];p.rect(x+2,y+3,w-4,h-6,back||mix(r[0],'#2a1838',.35));p.rect(x+2,y+3,w-4,1,mix(r[0],'#1c1030',.6));
  for(let k=1;k<=n;k++){const yy=Math.round(top+step*k);lines.push(yy);p.rect(x+2,yy,w-4,2,r[3]);p.rect(x+2,yy,w-4,1,r[4]);p.rect(x+2,yy+1,w-4,1,r[1]);if(k<n)p.rect(x+2,yy+2,w-4,1,mix(r[0],'#1c1030',.6));}
  p.rect(x,y+h-2,w,2,r[2]);p.rect(x,y+h-1,w,1,r[1]);return lines;}
const shelfCol=o=>R(o.color||{lab:'#a8bccc',tower:'#aab4c8',ship:'#7c8cb0',depot:'#94703c'}[theme()]||OAK);
/** Open shelf full of books and odds and ends. */
fit('shelf_books',{w:2,h:1,size:[36,48],variants:4,paint(p,o,s){const r=shelfCol(o),L=shelfUnit(p,1,6,34,40,r,3);
  L.forEach((y,k)=>{const gap=(s+k)%3,x=3+(gap===0?9:0),w=30-(gap===2?9:gap===0?9:0);books(p,x,y,w,10,s*7+k);
    const ox=gap===0?4:gap===2?26:-1;if(ox<0)return;
    if((s+k)%4===0){p.ball(ox+3,y-5,3,3,'#58a0d8');p.set(ox+2,y-6,'#80c868');p.rect(ox+3,y-5,2,1,'#80c868');p.rect(ox+2,y-1,3,1,GOLD[2]);p.set(ox+3,y-2,GOLD[2]);}
    else if((s+k)%4===1)jar(p,ox,y-8,7,8,{bug:'beetle',lid:'#d85c50'});
    else if((s+k)%4===2){pot(p,ox+3,y,6,4);p.ball(ox+3,y-6,3,2.4,'#58a848');}
    else{p.rect(ox,y-7,7,7,GOLD[2]);p.rect(ox,y-7,7,1,GOLD[4]);p.rect(ox+1,y-6,5,5,'#a8d8f0');p.rect(ox+1,y-3,5,2,'#58a848');}});
  // on top: a box and a trailing plant
  if(s%2){p.rect(20,2,11,4,'#c89058');p.rect(20,2,11,1,'#e8bc84');p.rect(24,2,2,4,'#e8d8b0');}else{pot(p,26,6,8,4,'#e8e0d0');foliage(p,26,2,2,.42);}
  if(s%3===0){const g=R('#58a848');p.path([[29,3],[32,6],[33,11],[32,16]],g[2]);for(const[a,b]of[[33,7],[32,11],[34,13],[32,17]])p.rect(a-1,b,2,2,g[3]);}}});
/** Grand old bookcase: cornice, glazed doors, drawers. */
fit('bookcase',{w:2,h:1,size:[38,50],variants:3,paint(p,o,s){const r=R(o.color||WALNUT);
  p.rect(2,8,34,40,r[2]);p.rect(0,3,38,3,r[3]);p.rect(0,3,38,1,r[4]);p.rect(1,6,36,2,r[1]);p.rect(3,1,32,2,r[2]);p.rect(3,1,32,1,r[4]);p.rect(16,0,6,3,r[3]);p.rect(18,1,2,1,GOLD[3]);
  p.rect(2,8,1,40,r[4]);p.rect(35,8,1,40,r[1]);
  for(const x of[4,20]){p.rect(x,9,14,27,r[0]);for(const y of[18,27,35]){books(p,x+1,y,12,8,s*5+x+y,false);p.rect(x+1,y,12,1,r[3]);p.rect(x+1,y+1,12,1,r[0]);}p.rect(x,9,14,1,r[1]);p.rect(x,9,1,27,r[1]);p.rect(x+13,9,1,27,r[3]);p.rect(x,35,14,1,r[3]);}
  p.rect(18,8,2,29,r[3]);p.rect(18,8,1,29,r[4]);p.rect(17,21,1,3,GOLD[3]);p.rect(20,21,1,3,GOLD[3]);
  p.rect(2,37,34,1,r[4]);for(const x of[4,20])door(p,x,39,14,6,r,'c');p.rect(2,46,34,2,r[1]);p.rect(6,47,26,1,null);},
  shine(p){for(const x of[5,21])glint(p,x,10,12,24,'#ffffff30',.1);}});
/** Shelf of jars. Usually empty ones waiting for somebody (labels, a leaf); full:true = specimens in coloured spirit. */
fit('shelf_jars',{w:2,h:1,size:[36,48],variants:4,paint(p,o,s){const r=shelfCol(o),L=shelfUnit(p,1,4,34,42,r,3,o.dark);
  const LID=['#d85c50','#4888c8','#e0b048','#58a868','#a878c0'],FILL=['#f0c050','#88d060','#70c8e0','#f09078','#c090e0'],B=['beetle','green','moth','worm','bee','firefly','pillbug'];
  L.forEach((y,k)=>{let x=3,i=0;while(x<30){const q=hash2(x,k,s+3),w=Math.min(33-x,7+Math.floor(q*3)),h=8+Math.floor(hash2(k,x,s)*2);if(w<6)break;const n=Math.floor(hash2(i,k,s+9)*20);
    if(o.full)jar(p,x,y-h,w,h,{fill:FILL[n%5],level:2,lid:LID[(n+2)%5],bug:B[n%7],by:1});
    else{jar(p,x,y-h,w,h,{lid:LID[(n+k)%5],label:n%3!==0});if(n%3===0){p.line(x+2,y-2,x+w-3,y-5,'#58a048');p.rect(x+w-4,y-6,2,2,'#78c058');}}
    x+=w+1;i++;}});
  if(s%2){p.rect(6,0,10,4,'#e8dcc0');p.rect(6,0,10,1,'#fff8e8');p.rect(8,2,6,1,'#a08868');jar(p,22,-2+0,8,6,{lid:'#4888c8'});}
  else{p.rect(20,1,12,3,'#4878c0');p.rect(20,1,12,1,'#80b0e8');p.rect(21,0,10,1,'#e8dcc0');}}});
/** Shop shelf. Variants: groceries, bug gear, potions and tins, hats and mugs. goods:0-3 to choose. */
fit('shelf_shop',{w:2,h:1,size:[36,46],variants:4,paint(p,o,s){const r=shelfCol(o),L=shelfUnit(p,1,5,34,39,r,3,o.back||'#6c4a44'),v=o.goods===undefined?s%4:o.goods;
  const row=(k,step,fn)=>{for(let x=3,i=0;x+step<=34;x+=step,i++)fn(x,L[k],i);};
  const tin=(x,y,c,w=5,h=7)=>{const q=R(c);p.rect(x,y-h,w,h,q[2]);p.rect(x,y-h,w,1,'#e8ecf4');p.rect(x,y-1,w,1,'#a8b0c0');p.rect(x,y-h+1,1,h-2,q[4]);p.rect(x+w-1,y-h+1,1,h-2,q[1]);p.rect(x+1,y-h+3,w-2,2,'#fff4d8');};
  const flask=(x,y,c)=>{const q=R(c);p.rect(x+2,y-9,2,3,'#e8f4f8');p.rect(x+2,y-10,2,1,'#c08850');p.ball(x+2.5,y-3.5,2.6,3,q);p.set(x+1,y-5,'#ffffff');};
  const box2=(x,y,c,w=7,h=8)=>{const q=R(c);p.rect(x,y-h,w,h,q[2]);p.rect(x,y-h,w,1,q[4]);p.rect(x+w-1,y-h,1,h,q[1]);p.rect(x+1,y-h+3,w-2,3,'#fff4d8');p.rect(x+2,y-h+4,2,1,q[0]);};
  const fruit=(x,y,c)=>{p.poly([[x,y-4],[x+9,y-4],[x+8,y],[x+1,y]],'#c89058');p.rect(x,y-4,9,1,'#e8bc84');for(const[a,b]of[[1,-6],[4,-6],[7,-6],[2.5,-8],[5.5,-8]])p.ball(x+a,y+b,1.8,1.7,c);p.rect(x,y-4,10,1,'#e8bc84');p.rect(x+1,y-3,8,3,'#c89058');};
  const net=(x,y,c)=>{p.line(x+1,y-1,x+1,y-10,'#b07840');p.ring(x+4,y-8,3,2.4,c);p.ell(x+4,y-8,2,1.4,'#e8f4f8');p.poly([[x+2,y-7],[x+7,y-7],[x+5,y-2]],'#d8eef4');};
  const mug=(x,y,c)=>{const q=R(c);p.rect(x,y-5,5,5,q[2]);p.rect(x,y-5,5,1,q[4]);p.rect(x+5,y-4,1,3,q[1]);p.rect(x+1,y-3,3,1,'#ffffff');};
  const hat=(x,y,c)=>{const q=R(c);p.ell(x+4.5,y-2,5,1.4,q[1]);p.ell(x+4.5,y-2.6,5,1.2,q[2]);p.ball(x+4.5,y-5,3.2,2.8,q);p.rect(x+2,y-4,6,1,'#fff4d8');};
  const C=['#e05048','#4888d0','#e8b040','#58a860','#a870c8','#e88850'];
  if(v===0){row(0,6,(x,y,i)=>tin(x,y,C[i%6]));row(1,10,(x,y,i)=>fruit(x,y,['#e84838','#f0a030','#98c848'][i%3]));row(2,8,(x,y,i)=>box2(x,y,C[(i*2+1)%6]));}
  else if(v===1){row(0,8,(x,y,i)=>net(x,y,['#4888d0','#e05048','#e8b040','#58a860'][i%4]));row(1,8,(x,y,i)=>jar(p,x,y-7,7,7,{lid:C[i%6]}));row(2,10,(x,y,i)=>hat(x,y,['#d8b060','#58a860','#e05048'][i%3]));}
  else if(v===2){row(0,6,(x,y,i)=>flask(x,y,C[(i+1)%6]));row(1,6,(x,y,i)=>i%2?tin(x,y,C[(i+3)%6]):flask(x,y,C[i%6]));row(2,8,(x,y,i)=>jar(p,x,y-7,7,7,{fill:i%2?'#f0a820':'#e86878',level:1,lid:'#fff0d0'}));}
  else{row(0,10,(x,y,i)=>hat(x,y,['#e05048','#4888d0','#e8b040'][i%3]));row(1,7,(x,y,i)=>mug(x,y,C[(i+2)%6]));row(2,8,(x,y,i)=>box2(x,y,C[(i+4)%6],7,7));}
  p.rect(9,0,18,7,'#fff4d8');p.rect(9,0,18,1,'#ffffff');p.rect(9,6,18,1,'#d8b890');words(p,'SALE',11,1,'#d04840');}});
/** Dresser with plates on show. */
fit('cupboard',{w:2,h:1,size:[36,46],variants:2,paint(p,o,s){const r=R(o.color||'#c88850');shelfUnit(p,3,3,30,22,r,2,mix(r[0],'#2a1838',.2));p.rect(1,1,34,3,r[3]);p.rect(1,1,34,1,r[4]);p.rect(1,4,34,1,r[1]);
  const plate=(x,y,c)=>{p.ell(x,y,3,3,c);p.ring(x,y,3,3,'#ffffff');p.set(x,y,'#ffffff');};for(let i=0;i<4;i++)plate(8+i*7,9.5,['#78a8e0','#f0a0a0'][s%2]);for(let i=0;i<3;i++){const x=6+i*9;p.rect(x,17,5,5,'#e8f0f4');p.rect(x,17,5,1,'#ffffff');p.rect(x+5,18,1,2,'#b8c4d4');p.rect(x+1,19,3,1,'#e07080');}
  const y=box(p,1,24,34,5,15,r);for(const x of[3,18]){door(p,x,y,15,4,r);door(p,x,y+4,15,7,r,x===3?'r':'l');}p.rect(5,43,26,1,null);p.rect(25,22,4,4,'#d85c50');p.rect(25,22,4,1,'#f09080');}});
/** Steel filing cabinet; the top drawer never shuts properly. */
fit('filing_cabinet',{w:1,h:1,size:[20,40],variants:2,paint(p,o,s){const r=R(o.color||(theme()==='depot'?'#8c9c78':'#8ca0b4'));const y=box(p,1,4,18,8,25,r);for(let k=0;k<3;k++){const yy=y+k*7+1;p.rect(3,yy,14,6,r[1]);p.rect(3,yy,14,5,r[3]);p.rect(4,yy+1,13,4,r[2]);p.rect(7,yy+1,6,2,'#fff4d8');p.rect(7,yy+1,6,1,'#d8c8a8');p.rect(8,yy+4,4,1,STEEL[4]);}
  if(!s){p.rect(2,y,16,8,r[3]);p.rect(2,y,16,1,r[4]);p.rect(2,y+7,16,1,r[0]);p.rect(7,y+2,6,2,'#fff4d8');p.rect(8,y+5,4,1,STEEL[4]);for(let i=0;i<6;i++)p.rect(4+i*2,y-3-(i%3),2,3+(i%3),['#f0dca8','#e8c888','#fff4d8'][i%3]);}
  p.rect(5,2,9,4,'#f0dca8');p.rect(5,2,9,1,'#fff8e8');p.rect(5,5,9,1,'#c8a870');}});

// ══ 8. COUNTERS ═══════════════════════════════════════════════
/** Counter pieces join up by themselves with counters beside, above and below them.
 *  end:'l' | 'r' | 'lr' | '' decides the ends by hand. */
const COUNTERISH=new Set(['counter']);
function neighbours(o){if(o._nb!==undefined&&o._nm===World.objs)return o._nb;const has=(x,y)=>World.objs.some(q=>q!==o&&COUNTERISH.has(q.type)&&x>=q.x&&y>=q.y&&x<q.x+q.w&&y<q.y+q.h);
  o._nm=World.objs;return o._nb=(has(o.x-1,o.y)?'':'l')+(has(o.x+o.w,o.y)?'':'r')+(has(o.x,o.y-1)?'':'t');}
function counterArt(p,o,ends){const r=bodyCol(o),t=topCol(o),W=p.w,l=ends.includes('l'),rt=ends.includes('r'),tp=ends.includes('t'),y=1,x0=l?1:0,w=W-x0-(rt?1:0);
  p.rect(x0,y,w,16,t[3]);if(tp){p.rect(x0,0,w,1,mix(t[1],'#201838',.6));p.rect(x0,y,w,1,t[4]);}if(l)p.rect(x0,y,1,16,t[4]);if(rt)p.rect(x0+w-1,y,1,16,t[2]);
  for(let j=5;j<15;j+=5)p.rect(x0+3+(j*3)%5,y+j,5,1,mix(t[3],t[2],.45));
  p.rect(x0,y+14,w,1,t[4]);p.rect(x0,y+15,w,1,t[2]);p.rect(x0,y+16,w,1,r[0]);
  p.rect(x0,y+17,w,8,r[2]);if(l)p.rect(x0,y+17,1,8,r[3]);if(rt)p.rect(x0+w-1,y+17,1,8,r[1]);p.rect(x0,y+17,w,1,r[1]);
  for(let i=0;i<Math.round(W/16);i++){const x=i*16+2;p.rect(x,y+19,12,5,r[1]);p.rect(x+1,y+20,11,4,r[3]);p.rect(x+1,y+20,10,3,mix(r[2],r[3],.3));}p.rect(x0,y+25,w,1,mix(r[1],r[0],.6));p.rect(x0,y+26,w,1,mix(r[0],'#1c1030',.5));
  if(l)p.rect(0,y,1,26,mix(r[0],'#1c1030',.4));if(rt)p.rect(W-1,y,1,26,mix(r[0],'#1c1030',.4));}
const counterDef=fit('counter',{w:1,h:1,counter:true,line:false,size:o=>[(o.w||1)*16,29],paint(p,o){counterArt(p,o,(o.end===undefined?'lr':o.end)+(o._t===''?'':'t'));}});
counterDef.draw=(g,x,y,t,o)=>{const nb=o.o.end!==undefined?o.o.end+'t':neighbours(o);if(!o._cq)o._cq={};let q=o._cq[nb];if(!q)q=o._cq[nb]={def:counterDef,seed:0,o:Object.assign({},o.o,{end:nb.replace('t',''),_t:nb.includes('t')?undefined:''}),w:o.w,h:o.h};g.drawImage(objArt(counterDef,q,t),x,y-29);};
/** Old brass-and-red till. Sits on a counter. */
fit('cash_register',{w:1,h:1,raised:true,size:[18,22],paint(p,o){const r=R(o.color||'#c84840');
  p.rect(5,1,8,5,GOLD[2]);p.rect(5,1,8,1,GOLD[4]);p.rect(6,2,6,3,'#28402c');p.rect(7,3,1,1,'#a8f070');p.rect(9,3,2,1,'#a8f070');
  p.poly([[3,6],[15,6],[17,14],[1,14]],r[2]);p.rect(3,6,12,1,r[4]);p.line(3,6,1,13,r[4]);p.line(14,6,16,13,r[1]);
  for(let j=0;j<3;j++)for(let i=0;i<4;i++)p.rect(4+i*3-(j>1?1:0)+(i===3&&j>1?1:0),8+j*2,2,1,i===3?'#f8d048':'#fff8e8');
  p.rect(1,14,16,6,r[2]);p.rect(1,14,16,1,r[3]);p.rect(1,19,16,1,r[1]);p.rect(3,16,12,2,r[1]);p.rect(8,16,2,2,GOLD[3]);}});

})();
