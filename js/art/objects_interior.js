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
/** World.over hook: draws rows y0–y1 of the picture again on top of the people, so they stand or sit behind them. */
function railOver(def,y0,y1){return(g,x,y,t,o)=>{const c=World.cam;if(x>c.x+VW+40||x+o.w*16<c.x-40||y>c.y+VH+60||y+o.h*16<c.y-40)return;const im=objArt(def,o,t);g.drawImage(im,0,y0,im.width,y1-y0,Math.round(x+(o.w*16-im.width)/2),Math.round(y+o.h*16-im.height)+y0,im.width,y1-y0);};}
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
      const rag=(d,c)=>p.poly([[16,13-d],[18+d,16],[17.6+d,18],[20+d,21],[19+d,23],[20.6+d,26],[19+d,29],[19.6+d,31],[17+d,34],[16,36+d],[14.4-d,33],[14-d,31],[11.6-d,28],[12.6-d,25],[11.4-d,22],[13.4-d,19],[13.6-d,16]],c);
      rag(1.4,K[4]);rag(.2,'#6a5698');p.poly([[17,17],[19,21],[18.4,24],[19.6,27],[18,30],[17,33],[15,29],[14.4,24],[15.4,20]],'#3a2a62');
      p.clip();p.curve(8,18,6,25,10,34,K[4]);p.curve(24.6,17,26,26,22,35,K[1]);p.curve(11,13,13,11,16,11,K[4]);p.unclip();
    }},
  shine(p,o){if(!o.cocoon)return;const w='#ffffffd8',d='#ece4f4a8';
    for(const[a,b,cx,cy,c,e]of[[9,16,5,13,1,17],[8,22,4,23,0,29],[8,28,4,32,1,38],[9,33,6,40,4,44],[23,15,28,12,30,17],[24,22,29,24,31,30],[24,28,28,34,31,38],[22,34,26,40,28,44],[13,12,11,6,8,3],[19,12,22,6,24,2],[16,11,17,7,15,3]])p.curve(a,b,cx,cy,c,e,(a+b)&1?w:d);
    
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
fit('shelf_books',{w:2,h:1,size:[36,51],variants:4,paint(p,o,s){const r=shelfCol(o),L=shelfUnit(p,1,9,34,40,r,3);
  L.forEach((y,k)=>{const gap=(s+k)%3,x=3+(gap===0?9:0),w=30-(gap===2?9:gap===0?9:0);books(p,x,y,w,10,s*7+k);
    const ox=gap===0?4:gap===2?26:-1;if(ox<0)return;
    if((s+k)%4===0){p.ball(ox+3,y-5,3,3,'#58a0d8');p.set(ox+2,y-6,'#80c868');p.rect(ox+3,y-5,2,1,'#80c868');p.rect(ox+2,y-1,3,1,GOLD[2]);p.set(ox+3,y-2,GOLD[2]);}
    else if((s+k)%4===1)jar(p,ox,y-8,7,8,{bug:'beetle',lid:'#d85c50'});
    else if((s+k)%4===2){pot(p,ox+3,y,6,4);p.ball(ox+3,y-6,3,2.4,'#58a848');}
    else{p.rect(ox,y-7,7,7,GOLD[2]);p.rect(ox,y-7,7,1,GOLD[4]);p.rect(ox+1,y-6,5,5,'#a8d8f0');p.rect(ox+1,y-3,5,2,'#58a848');}});
  // on top: a box and a trailing plant
  if(s%2){p.rect(20,4,11,5,'#c89058');p.rect(20,4,11,1,'#e8bc84');p.rect(24,4,2,5,'#e8d8b0');p.rect(5,6,8,3,'#4878c0');p.rect(5,6,8,1,'#80b0e8');}else{pot(p,26,9,8,4,'#e8e0d0');foliage(p,26,5,2,.42);}
  if(s%3===0){const g=R('#58a848');p.path([[29,5],[32,8],[33,14],[32,19]],g[2]);for(const[a,b]of[[33,10],[32,14],[34,16],[32,20]])p.rect(a-1,b,2,2,g[3]);}}});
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
  L.forEach((y,k)=>{let x=3;((k+s)%2?[7,7,6,7]:[10,9,9]).forEach((w,i)=>{const h=8+Math.floor(hash2(k,x,s)*2),n=Math.floor(hash2(i,k,s+9)*20),small=w<9;
    if(o.full)jar(p,x,y-h,w,h,{fill:FILL[n%5],level:2,lid:LID[(n+2)%5],bug:small?['beetle','green','worm','bee'][n%4]:B[n%7],by:1});
    else{jar(p,x,y-h,w,h,{lid:LID[(n+k)%5],label:n%3!==0});if(n%3===0){p.line(x+2,y-2,x+w-3,y-5,'#58a048');p.rect(x+w-4,y-6,2,2,'#78c058');}}
    x+=w+1;});});
  if(s%2){p.rect(6,0,10,4,'#e8dcc0');p.rect(6,0,10,1,'#fff8e8');p.rect(8,2,6,1,'#a08868');jar(p,22,-2+0,8,6,{lid:'#4888c8'});}
  else{p.rect(20,1,12,3,'#4878c0');p.rect(20,1,12,1,'#80b0e8');p.rect(21,0,10,1,'#e8dcc0');}}});
/** Shop shelf. Variants: groceries, bug gear, potions and tins, hats and mugs. goods:0-3 to choose. */
fit('shelf_shop',{w:2,h:1,size:[36,46],variants:4,paint(p,o,s){const r=shelfCol(o),L=shelfUnit(p,1,5,34,39,r,3,o.back||'#6c4a44'),v=o.goods===undefined?s%4:o.goods;
  const row=(k,step,fn)=>{const n=Math.floor(30/step),x0=3+Math.round((30-n*step+(step>7?1:0))/2);for(let i=0;i<n;i++)fn(x0+i*step,L[k],i);};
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
  p.rect(7,0,22,7,'#fff4d8');p.rect(7,0,22,1,'#ffffff');p.rect(7,6,22,1,'#d8b890');words(p,o.sign||['FOOD','NETS','TONIC','GIFTS'][v],18,1,'#d04840',.5);}});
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
  const z=tp?6:0;// z: a counter with nothing behind it is shallower, so you can see the face and shoulders of whoever serves
  p.rect(x0,y+z,w,16-z,t[3]);if(tp){p.rect(x0,z,w,1,mix(t[1],'#201838',.6));p.rect(x0,y+z,w,1,t[4]);}if(l)p.rect(x0,y+z,1,16-z,t[4]);if(rt)p.rect(x0+w-1,y+z,1,16-z,t[2]);
  for(let j=tp?10:5;j<15;j+=5)p.rect(x0+3+(j*3)%5,y+j,5,1,mix(t[3],t[2],.45));
  p.rect(x0,y+14,w,1,t[4]);p.rect(x0,y+15,w,1,t[2]);p.rect(x0,y+16,w,1,r[0]);
  p.rect(x0,y+17,w,8,r[2]);if(l)p.rect(x0,y+17,1,8,r[3]);if(rt)p.rect(x0+w-1,y+17,1,8,r[1]);p.rect(x0,y+17,w,1,r[1]);
  for(let i=0;i<Math.round(W/16);i++){const x=i*16+2;p.rect(x,y+19,12,5,r[1]);p.rect(x+1,y+20,11,4,r[3]);p.rect(x+1,y+20,10,3,mix(r[2],r[3],.3));}p.rect(x0,y+25,w,1,mix(r[1],r[0],.6));p.rect(x0,y+26,w,1,mix(r[0],'#1c1030',.5));
  if(l)p.rect(0,y+z,1,26-z,mix(r[0],'#1c1030',.4));if(rt)p.rect(W-1,y+z,1,26-z,mix(r[0],'#1c1030',.4));}
const counterDef=fit('counter',{w:1,h:1,counter:true,line:false,size:o=>[(o.w||1)*16,29],paint(p,o){counterArt(p,o,(o.end===undefined?'lr':o.end)+(o._t===''?'':'t'));}});
counterDef.draw=(g,x,y,t,o)=>{const nb=o.o.end!==undefined?o.o.end+'t':neighbours(o);if(!o._cq)o._cq={};let q=o._cq[nb];if(!q)q=o._cq[nb]={def:counterDef,seed:0,o:Object.assign({},o.o,{end:nb.replace('t',''),_t:nb.includes('t')?undefined:''}),w:o.w,h:o.h};g.drawImage(objArt(counterDef,q,t),x,y-29);};
/** Old brass-and-red till. Sits on a counter. */
fit('cash_register',{w:1,h:1,raised:true,size:[18,22],paint(p,o){const r=R(o.color||'#c84840');
  p.rect(5,1,8,5,GOLD[2]);p.rect(5,1,8,1,GOLD[4]);p.rect(6,2,6,3,'#28402c');p.rect(7,3,1,1,'#a8f070');p.rect(9,3,2,1,'#a8f070');
  p.poly([[3,6],[15,6],[17,14],[1,14]],r[2]);p.rect(3,6,12,1,r[4]);p.line(3,6,1,13,r[4]);p.line(14,6,16,13,r[1]);
  for(let j=0;j<3;j++)for(let i=0;i<4;i++)p.rect(4+i*3-(j>1?1:0)+(i===3&&j>1?1:0),8+j*2,2,1,i===3?'#f8d048':'#fff8e8');
  p.rect(1,14,16,6,r[2]);p.rect(1,14,16,1,r[3]);p.rect(1,19,16,1,r[1]);p.rect(3,16,12,2,r[1]);p.rect(8,16,2,2,GOLD[3]);}});

// ══ 9. LIVING ROOM ════════════════════════════════════════════
/** Television on a little cabinet. show:'news'|'bug'|'static'|'off' (default: it changes channel). */
const TVSHOW={
  off(p,x,y){p.rect(x,y,12,9,'#2c3448');p.line(x+7,y+1,x+3,y+7,'#48546c');},
  static(p,x,y,f){for(let j=0;j<9;j++)for(let i=0;i<12;i++)p.set(x+i,y+j,['#30384c','#8894a8','#d8e0ec','#586478'][Math.floor(hash2(i,j,f+3)*4)]);},
  news(p,x,y,f){p.rect(x,y,12,9,'#3878b8');p.rect(x,y,12,2,'#58a0d8');p.rect(x+7,y+1,4,3,'#f0f4f8');p.rect(x+8,y+2,2,1,'#e05048');p.ball(x+4,y+3,2,2,'#f0c090');p.rect(x+2,y+1,5,1,'#5c3c2c');p.rect(x+2,y+5,5,2,'#38405c');p.rect(x+4,y+5,1,2,'#ffffff');if(f&1)p.rect(x+4,y+4,1,1,'#a03838');p.rect(x,y+7,12,2,'#e8b040');for(let i=0;i<4;i++)p.rect(x+((i*3-f*2+12)%12),y+8,2,1,'#5c3818');},
  bug(p,x,y,f){p.rect(x,y,12,9,'#98d8f0');p.rect(x,y+6,12,3,'#68b850');p.rect(x+1,y+1,3,1,'#ffffff');critter(p,'beetle',x+3+(f&1),y+4);p.rect(x+10,y+3,1,4,'#58a040');p.rect(x+9,y+2,3,2,'#f07890');},
};
fit('tv',{w:1,h:1,size:[22,36],frames:8,fps:3,light:{x:8,y:-18,r:26,c:'#a8d8f8',a:.7},paint(p,o,s,f){const r=R(o.color||WALNUT);
  p.line(8,4,4,0,STEEL[2]);p.line(13,4,17,0,STEEL[2]);
  const y=box(p,1,21,20,4,9,r);door(p,3,y,8,5,r,'r');p.rect(12,y,8,5,r[0]);p.rect(13,y+2,3,2,'#d85c50');p.rect(16,y+1,2,3,'#4878c0');p.rect(4,33,14,1,null);
  const b=R('#a85c3c');p.rect(2,4,18,17,b[2]);p.rect(2,4,18,1,b[4]);p.rect(2,4,1,17,b[3]);p.rect(19,5,1,16,b[1]);p.rect(3,20,16,1,b[0]);p.rect(3,6,16,11,'#241c30');
  (TVSHOW[o.show||(f<4?'news':'bug')]||TVSHOW.off)(p,5,7,f);p.set(4,6,b[2]);p.set(18,6,b[2]);p.rect(5,18,2,2,GOLD[2]);p.rect(9,18,2,2,GOLD[2]);p.rect(13,18,5,1,b[0]);p.rect(13,20,5,0,b[0]);},
  shine(p,o){if(o.show!=='off')p.line(6,10,8,8,'#ffffffb0');}});
/** Pot plant. Variants: monstera, snake plant, geranium, fern. */
fit('plant_pot',{w:1,h:1,size:[24,38],variants:4,paint(p,o,s){const k=o.kind===undefined?s%4:o.kind;foliage(p,11.5,24,k,1);pot(p,11.5,35,k===3?11:12,k===1?10:9,o.color||['#cc6c40','#5888b8','#d8a048','#a85c88'][k]);}});
/** Round rug (4×3 tiles). color, trim. */
fit('rug_round',{w:4,h:3,flat:true,solid:false,line:false,shadow:false,size:o=>[(o.w||4)*16,(o.h||3)*16],paint(p,o){const W=p.w,H=p.h,cx=(W-1)/2,cy=(H-1)/2,r=R(o.color||'#c85c58'),t=R(o.trim||'#f0d8a0');
  const E=(k,c)=>p.ell(cx,cy,cx*k-.5,cy*k-.5,c);p.ell(cx,cy+1,cx-.5,cy-1,'#1c164040');for(let a=0;a<90;a++){const u=a/90*Math.PI*2;p.set(cx+Math.cos(u)*(cx-.4),cy+Math.sin(u)*(cy-.8),t[a&1?3:2]);}
  E(.97,r[1]);E(.94,r[2]);E(.84,t[2]);E(.8,r[2]);E(.76,r[3]);E(.52,t[2]);E(.48,r[1]);E(.44,r[2]);
  for(let a=0;a<14;a++){const u=a/14*Math.PI*2,x=cx+Math.cos(u)*cx*.64,y=cy+Math.sin(u)*cy*.64;p.rect(x-1,y,3,1,t[3]);p.rect(x,y-1,1,3,t[3]);p.set(x,y,r[1]);}
  p.rect(cx-1,cy-3,3,7,t[2]);p.rect(cx-5,cy-1,11,3,t[2]);p.rect(cx-1,cy-1,3,3,r[4]);}});
/** Way-out mat (2×1), for the gap in the bottom wall. w:1 for a single tile. */
fit('door_mat',{w:2,h:1,flat:true,solid:false,line:false,shadow:false,size:o=>[(o.w||2)*16,16],paint(p,o){const W=p.w,r=R(o.color||{lab:'#4c9cac',tower:'#48587c',depot:'#8c3c48',home:'#b84c44'}[theme()]||'#b84c44');
  p.rect(1,1,W-2,14,r[1]);p.rect(1,1,W-2,13,r[2]);p.rect(1,1,W-2,1,r[3]);p.rect(3,3,W-6,9,'#f0d890');p.rect(4,4,W-8,7,r[2]);for(let i=0;i<W-2;i+=2){p.set(1+i,0,'#e8d8b0');p.set(1+i,15,'#e8d8b0');}
  const c=(W>>1)-1;for(let j=0;j<4;j++)p.rect(c-3+j,6+j,2+(3-j)*2,1,'#fff4d0');for(const d of W>16?[-8,8]:[])for(let j=0;j<3;j++)p.rect(c-2+j+d,6+j,2+(2-j)*2,1,'#f0d890');}});
/** Standard lamp. lit:false to switch it off. */
fit('lamp_floor',{w:1,h:1,size:[22,46],light:[{x:8,y:-34,r:54,c:'#ffd890',a:.95},{x:8,y:-2,r:26,c:'#ffcf80',a:.5}],paint(p,o){const on=o.lit!==false,s=R(o.color||'#f0c070'),b=IRON;
  p.ell(10.5,42,6,2.4,b[1]);p.ell(10.5,41,6,2.2,b[2]);p.ell(10,40.6,4,1.2,b[4]);p.rect(10,18,2,23,GOLD[1]);p.rect(10,18,1,23,GOLD[3]);p.rect(9,26,4,2,GOLD[2]);
  const c=on?['#d88830','#f0b048','#ffdc80','#fff0b0','#fffbe0']:s;p.poly([[6,3],[16,3],[21,18],[1,18]],c[2]);p.poly([[6,3],[9,3],[6,18],[1,18]],c[3]);p.poly([[14,3],[16,3],[21,18],[16,18]],c[1]);p.rect(8,6,4,10,on?c[4]:c[3]);p.rect(6,3,10,1,s[1]);p.rect(1,17,20,1,s[1]);p.rect(1,18,20,1,s[0]);for(let i=2;i<20;i+=3)p.set(i,19,s[1]);p.line(17,19,17,24,GOLD[3]);p.set(17,25,GOLD[4]);}});
/** Fireplace: brick, mantel with a clock and a candle, live fire. Fits on the wall row or in front of it. */
fit('fireplace',{w:2,h:1,size:[40,38],frames:4,fps:7,light:{x:16,y:-8,r:64,c:'#ffb060',flicker:true},paint(p,o,s,f){const b=R(o.color||'#b0604c'),w=R('#c88850');
  const brick=(x,y,W,H)=>{for(let j=0;j<H;j++)for(let i=0;i<W;i++){const v=j%4,u=(i+((j>>2)&1)*4)%8;p.set(x+i,y+j,v===3||u===7?b[1]:v===0?b[3]:b[2]);}};
  brick(4,13,32,21);p.rect(4,13,32,1,b[0]);p.rect(35,14,1,20,b[0]);
  p.poly([[11,34],[11,21],[14,18],[25,18],[28,21],[28,34]],'#1c1020');p.rect(12,20,16,13,'#2c1824');for(let i=0;i<18;i++)if(i%4!==3)p.rect(11+i,17-(i>3&&i<14?1:0),1,2,b[4]);
  p.rect(13,31,14,2,'#7a4a2c');p.rect(12,29,8,3,'#94603c');p.rect(20,30,7,3,'#6a3c28');p.rect(12,30,1,1,'#e8c090');fire(p,19.5,31,5,11,f);p.rect(14,32,12,1,'#5c3020');p.rect(16,32,3,1,'#f88828');p.rect(21,32,2,1,'#f8d040');
  p.rect(2,33,36,3,'#a8a0a8');p.rect(2,33,36,1,'#d0c8cc');p.rect(2,35,36,1,'#6c6478');
  p.rect(1,10,38,3,w[3]);p.rect(1,10,38,1,w[4]);p.rect(1,13,38,1,w[0]);p.rect(3,12,34,1,w[1]);
  p.poly([[16,10],[17,4],[19.5,2],[22,4],[23,10]],w[2]);p.ell(19.5,6,2.4,2.4,'#fffaf0');p.line(19,6,19,4,'#40304c');p.line(19,6,21,6,'#40304c');p.rect(8,5,2,5,'#fff4e0');p.rect(8,5,1,5,'#ffffff');p.set(9,3,'#f8d040');p.set(9,4,'#f88828');p.rect(7,9,4,1,GOLD[2]);
  p.rect(28,4,6,6,GOLD[1]);p.rect(28,4,6,1,GOLD[4]);p.rect(29,5,4,4,'#a8d8f0');p.rect(29,7,4,2,'#d85c50');p.rect(30,6,2,1,'#f0c090');},
  shine(p,o,s,f){p.behind=true;p.behind=false;for(let i=0;i<26;i++){const x=7+i;if((i+f)&1)p.set(x,36,'#ffb06050');}}});

// ══ 10. ON THE WALL ═══════════════════════════════════════════
const frame=(p,x,y,w,h,r)=>{p.rect(x,y,w,h,r[2]);p.rect(x,y,w,1,r[4]);p.rect(x,y,1,h,r[3]);p.rect(x+w-1,y+1,1,h-1,r[1]);p.rect(x,y+h-1,w,1,r[1]);};
/** Window (2×1). night:true for stars, view:'city' for towers, sun:false for no patch of light on the floor, curtains:'#hex'. */
function pane(p,x,y,w,h,o,dark){
  if(dark){p.rect(x,y,w,h,'#28386c');p.rect(x,y+h-5,w,5,'#38508c');for(const[a,b]of[[2,2],[7,4],[w-9,2],[w-12,6],[w-3,7]])p.set(x+a,y+b,'#fff8d8');p.ell(x+w-6,y+4,2,2,'#fff4c0');p.set(x+w-5,y+3,'#28386c');}
  else{p.rect(x,y,w,h,'#88ccf4');p.rect(x,y,w,3,'#68b4ec');p.rect(x,y+h-6,w,3,'#b8e8fc');p.rect(x+3,y+3,6,2,'#ffffff');p.rect(x+5,y+2,3,1,'#ffffff');p.rect(x+w-8,y+5,5,1,'#ffffff');}
  if(o.view==='city'||theme()==='tower'||theme()==='neon'||theme()==='city'){for(let i=0;i<w;i+=4){const q=3+Math.floor(hash2(i,3,2)*6);p.rect(x+i,y+h-q,3,q,dark?'#1c2448':'#7c98c0');if(dark)p.set(x+i+1,y+h-q+1,'#ffd870');}}
  else{const g=dark?['#1c3850','#28506c']:['#58a858','#78c868'];p.clip();for(let i=0;i<w;i++){const q=2+Math.round(Math.sin(i*.35)*1.2+1);p.rect(x+i,y+h-q,1,q,g[1]);const z=Math.round(Math.sin(i*.6+2)*1+1);p.rect(x+i,y+h-z,1,z,g[0]);}p.unclip();}}
const windowDef=fit('window',{w:2,h:1,wall:true,size:[34,26],paint(p,o){const dark=o.night===undefined?night():!!o.night,lab=theme()==='lab'||theme()==='tower'||theme()==='depot',r=lab?WHITE:R(o.color||'#fff4e0');
  frame(p,2,1,30,18,r);pane(p,4,3,26,13,o,dark);p.rect(16,3,2,13,r[3]);p.rect(18,3,1,13,r[1]);if(!lab){p.rect(4,9,26,1,r[3]);p.rect(4,10,26,1,r[1]);}
  p.rect(1,18,32,2,r[3]);p.rect(1,18,32,1,r[4]);p.rect(1,20,32,1,r[1]);
  if(o.curtains!==false&&(o.curtains||!lab)){const c=R(o.curtains||'#e07868');p.rect(1,0,32,2,GOLD[1]);p.rect(1,0,32,1,GOLD[3]);for(const d of[0,1])for(let j=0;j<16;j++){const w=j<9?7-Math.floor(j/3):4+Math.floor((j-9)/4);for(let i=0;i<w;i++){const x=d?32-i:1+i;p.set(x,2+j,j===9?GOLD[3]:c[i%3===0?3:i%3===1?2:1]);}}for(let i=0;i<32;i+=1)p.set(1+i,2,c[i&1?2:3]);}
  else if(!lab){}},
  shine(p){glint(p,6,4,8,5,'#ffffff70',.3);glint(p,20,4,8,5,'#ffffff70',.2);}});
/** The window also throws a patch of sun (or moon) on the floor below it. */
windowDef.draw=(g,x,y,t,o)=>{if(o.o.sun!==false&&map()){const dark=o.o.night===undefined?night():!!o.o.night;let q=windowDef['_sun'+dark];if(!q)q=windowDef['_sun'+dark]=pxCanvas(50,34,p=>{const c=dark?'#90b0ff26':'#fff8c83c',c2=dark?'#90b0ff14':'#fff8c820';for(let j=0;j<30;j++){const a=2+j*.42;for(let i=0;i<28;i++){if(i===13||i===14||j===14)continue;p.set(a+i,j,i<1||i>26||j>28?c2:c);}}});g.drawImage(q,x,y+(theme()==='lab'?0:1));}
  const im=objArt(windowDef,o,t);g.drawImage(im,x-1,y-26);};
fit('window_white',{w:2,h:1,wall:true,k:.6,size:[34,26],paint(p){frame(p,3,2,28,16,[BLAND[1],BLAND[1],BLAND[2],BLAND[3],BLAND[4]]);p.rect(3,2,1,16,BLAND[3]);p.rect(30,2,1,16,BLAND[3]);p.rect(5,4,24,12,'#ffffff');p.rect(5,4,24,12,'#f4f6f7');p.rect(16,4,2,12,BLAND[3]);p.rect(2,18,30,1,BLAND[2]);}});
/** Pair of curtains (2×1). closed:false draws them back; hang them over a window or a doorway. */
fit('curtain',{w:2,h:1,wall:true,size:[36,28],paint(p,o){const c=R(o.color||'#5878b8'),shut=o.closed!==false;for(let i=0;i<34;i++){const u=i<17?i:33-i;if(!shut&&u>8)continue;const k=[3,4,3,2,1,2][i%6],h=shut?22:22-Math.max(0,u-4);p.rect(1+i,3,1,h,c[k]);p.set(1+i,3+h-1,c[1]);if(i%2===0)p.set(1+i,3+h-3,GOLD[3]);}
  if(!shut)for(const x of[1,27]){p.rect(x,14,8,2,GOLD[2]);p.rect(x,14,8,1,GOLD[4]);}else p.rect(17,4,1,21,c[0]);p.rect(0,1,36,2,GOLD[1]);p.rect(0,1,36,1,GOLD[3]);p.rect(0,0,2,4,GOLD[2]);p.rect(34,0,2,4,GOLD[2]);}});
/** Framed picture. art:'crooked'|'moth'|'boat'|'fruit'|'crayon'|'king' (default: one of the first four). */
const ART={
  crooked(p,x,y){p.rect(x,y,14,10,'#98d4f0');p.ball(x+11,y+2,1.6,1.6,'#f8d850');p.poly([[x,y+7],[x+4,y+3],[x+8,y+7],[x+11,y+5],[x+14,y+8],[x+14,y+10],[x,y+10]],'#78a8c0');p.rect(x,y+7,14,3,'#68b050');p.rect(x+3,y+5,3,3,'#c85c48');p.poly([[x+2,y+5],[x+4.5,y+3],[x+7,y+5]],'#8a4030');},
  moth(p,x,y){p.rect(x,y,14,10,'#3c5068');p.ball(x+7,y+4,2.5,2.4,'#e8c890');p.rect(x+4,y+6,7,4,'#8c3848');p.rect(x+6,y+6,3,3,'#fff4e0');p.line(x+5,y+1,x+3,y,'#e8c890');p.line(x+9,y+1,x+11,y,'#e8c890');p.rect(x+5,y+3,2,2,'#201828');p.rect(x+8,y+3,2,2,'#201828');},
  boat(p,x,y){p.rect(x,y,14,10,'#f8c890');p.rect(x,y,14,3,'#f09878');p.rect(x,y+6,14,4,'#4888b8');p.rect(x+2,y+8,4,1,'#88c0e0');p.poly([[x+5,y+6],[x+7,y+1],[x+10,y+6]],'#fff8f0');p.rect(x+4,y+6,8,2,'#a05838');},
  fruit(p,x,y){p.rect(x,y,14,10,'#6c5848');p.rect(x,y+7,14,3,'#a87848');p.ball(x+5,y+5,2.4,2.4,'#e04838');p.ball(x+9,y+6,2,2,'#e8b040');p.rect(x+5,y+2,1,1,'#58a040');},
  crayon(p,x,y){p.rect(x-1,y-1,16,12,'#fffdf4');const kid=(a,h,c)=>{p.ring(x+a,y+2,1.6,1.6,h);p.line(x+a,y+4,x+a,y+7,c);p.line(x+a-2,y+5,x+a+2,y+5,c);p.line(x+a,y+7,x+a-1,y+9,c);p.line(x+a,y+7,x+a+1,y+9,c);};kid(3,'#d85040','#d85040');kid(11,'#6848a0','#38a090');p.ell(x+7,y+8,1.6,1.4,'#8890a0');p.rect(x+6,y+5,3,1,'#f0c020');p.set(x+6,y+4,'#f0c020');p.set(x+8,y+4,'#f0c020');p.line(x-1,y+10,x+14,y+10,'#68b850');},
  king(p,x,y){p.rect(x,y,14,10,'#7c3048');critter(p,'pillbug',x+3,y+5);p.rect(x+4,y+3,4,2,GOLD[3]);p.set(x+4,y+2,GOLD[3]);p.set(x+7,y+2,GOLD[3]);},
};
fit('painting',{w:1,h:1,wall:true,size:[24,26],variants:4,paint(p,o,s){const a=o.art||['crooked','moth','boat','fruit'][s%4];
  if(a==='crayon'){const q=new Px(20,16);ART.crayon(q,3,2);p.stamp(q,2,3);p.rect(11,3,2,2,'#e05048');return;}
  const q=new Px(20,16);frame(q,1,1,18,14,R(o.color||(a==='king'?'#e8b038':GOLD[1])));q.rect(2,2,16,12,'#fff4e0');ART[a](q,3,3);
  p.line(11,1,7,3,'#8a7058');p.line(12,1,16,3,'#8a7058');p.rect(11,1,2,1,STEEL[4]);
  if(a==='crooked'&&!o.straight){// hung by somebody in a hurry
    const t=.16;for(let y=0;y<26;y++)for(let x=0;x<24;x++){const u=(x-11.5)*Math.cos(t)+(y-10.5)*Math.sin(t)+9.5,v=-(x-11.5)*Math.sin(t)+(y-10.5)*Math.cos(t)+7.5,c=q.get(Math.round(u),Math.round(v));if(Math.round(u)>=0&&Math.round(u)<20&&Math.round(v)>=0&&Math.round(v)<16&&c>>>24)p.set(x,y,c);}}
  else p.stamp(q,2,3);}});
/** Wall charts. Variants: life cycle, bug anatomy, bugs of the world. */
fit('poster_bug',{w:1,h:1,wall:true,size:[20,26],variants:3,paint(p,o,s){const v=o.v===undefined?s%3:o.v,bg=['#f8f0d8','#d8ecf4','#f8e0a8'][v];p.rect(2,1,16,19,bg);p.rect(2,1,16,1,'#ffffff');p.rect(2,19,16,1,mix(bg,'#5c4878',.35));p.rect(2,2,16,3,['#58a868','#4880c0','#d85c50'][v]);p.rect(5,3,10,1,'#fff8e8');p.rect(9,0,2,2,'#e05048');
  if(v===0){p.ell(6,8,1.4,1.8,'#fffdf4');p.ring(6,8,1.6,2,'#b8a888');p.path([[11,9],[13,7],[15,8]],'#78b848',2);p.set(15,7,'#304028');p.ball(6,15,1.6,2.8,'#a88850');p.sprite(10,13,['oo.oo','ooboo','.obo.','oo.oo'],{o:'#f08830',b:'#302028'});p.set(8,8,'#d85c50');p.set(13,11,'#d85c50');p.set(8,15,'#d85c50');}
  else if(v===1){p.ball(10,13,4,4.6,'#c85040');p.ball(10,8,2.4,1.8,'#403048');p.line(10,9,10,17,'#702828');for(const y of[11,13,15]){p.line(6,y,4,y+1,'#403048');p.line(14,y,16,y+1,'#403048');}p.rect(3,7,3,1,'#98a8b8');p.rect(14,8,3,1,'#98a8b8');}
  else{critter(p,'beetle',3,6);critter(p,'moth',10,7);critter(p,'bee',3,12);critter(p,'green',11,13);}
  p.set(16,19,null);p.set(17,19,null);p.set(17,18,null);p.set(16,18,mix(bg,'#5c4878',.3));}});
/** Wall clock. time:[h,m] (default 7:04, when the nap began), tick:true for a second hand that moves. */
fit('clock_wall',{w:1,h:1,wall:true,size:[20,26],frames:8,fps:2,paint(p,o,s,f){const[h,m]=o.time||[7,4],r=R(o.color||(theme()==='home'?WALNUT:'#d8dce8'));p.ell(9.5,10,8,8,r[1]);p.ell(9.5,9.6,8,7.8,r[2]);p.ring(9.5,9.6,8,7.8,r[3]);p.ell(9.5,10,6,6,'#fffaf0');p.curve(4,8,6,4,10,4,'#ffffff');
  for(let i=0;i<12;i++){const a=i/12*Math.PI*2;if(i%3===0)p.set(9.5+Math.sin(a)*5,10-Math.cos(a)*5,'#58506c');}const H=((h%12)+m/60)/12*Math.PI*2,M=m/60*Math.PI*2;p.line(9.5,10,9.5+Math.sin(H)*3,10-Math.cos(H)*3,'#302840');p.line(9.5,10,9.5+Math.sin(M)*4.4,10-Math.cos(M)*4.4,'#302840');if(o.tick){const S=f/8*Math.PI*2;p.line(9.5,10,9.5+Math.sin(S)*4,10-Math.cos(S)*4,'#e04838');}p.set(9.5,10,'#e04838');}});

// ══ 11. KITCHEN ═══════════════════════════════════════════════
/** Kitchen unit: worktop and cupboards. y of the worktop is the same for stove, sink and counter so they line up. */
function unit(p,x,w,o,cupboards=true){const r=R(o.color||(theme()==='lab'?'#d4dee6':'#e8dcc0')),t=R(o.top||'#c88850'),y=p.h-29;
  face(p,x,y,w,11,t,false);p.rect(x,y+11,w,2,t[2]);p.rect(x,y+11,w,1,t[4]);p.rect(x,y+13,w,1,r[0]);front(p,x,y+14,w,12,r);p.rect(x,y+14,w,1,r[1]);p.rect(x,y+25,w,1,'#58506c');
  if(cupboards)for(let i=0;i<Math.round(w/16);i++)door(p,x+2+i*16,y+16,13,8,r,i&1?'l':'r');return y;}
/** Worktop with things on it. w:1–4 tiles, upper:true adds wall cupboards. */
fit('kitchen_counter',{w:2,h:1,size:o=>[(o.w||2)*16+2,46],variants:3,paint(p,o,s){const W=p.w-2,y=unit(p,1,W,o);
  if(o.upper){const r=R(o.color||'#e8dcc0');p.rect(1,1,W,13,r[2]);p.rect(1,1,W,1,r[4]);p.rect(1,13,W,1,r[0]);for(let i=0;i<Math.round(W/16);i++)door(p,3+i*16,3,13,9,r,i&1?'l':'r');}
  const T=[()=>{p.rect(4,y+4,9,5,'#d8a868');p.rect(4,y+4,9,1,'#f0cc94');p.rect(5,y+3,6,3,'#c87838');p.rect(5,y+3,6,1,'#f0b870');for(const d of[6,8,10])p.set(d,y+4,'#8a4a20');p.line(14,y+9,14,y+4,'#e8f0f4');p.rect(14,y+8,1,3,'#5c3c2c');},
    ()=>{for(const[a,c]of[[4,'#d85c50'],[9,'#e8b040']]){const q=R(c);p.rect(a,y-3,5,8,q[2]);p.rect(a,y-3,1,8,q[4]);p.rect(a+4,y-3,1,8,q[1]);p.rect(a,y-4,5,2,'#e8f0f4');p.rect(a+1,y,3,2,'#fff4d8');}},
    ()=>{pot(p,9,y+7,8,5,'#5888b8');foliage(p,9,y+2,3,.55);}];
  T[s%3]();if(W>24){const q=(s+1)%3;p.ball(W-6,y+3,3.4,2.8,STEEL);p.rect(W-9,y,7,1,STEEL[3]);p.rect(W-7,y-2,2,2,'#40384c');if(q)p.path([[W-14,y+2],[W-10,y+2]],STEEL[2]);p.ell(W-15,y+7,2.4,1.4,'#ffffff');p.ell(W-15,y+7,1.4,.8,'#d8e4f0');}}});
/** Kitchen sink with a tap that drips. */
fit('sink',{w:1,h:1,size:[18,46],frames:6,fps:5,paint(p,o,s,f){const y=unit(p,1,16,o);rr(p,3,y+2,12,8,STEEL[4]);rr(p,4,y+3,10,6,STEEL[1]);p.rect(5,y+5,8,3,STEEL[2]);p.rect(9,y+7,2,1,STEEL[0]);p.rect(8,y-6,2,8,STEEL[3]);p.rect(8,y-6,1,8,STEEL[4]);p.rect(8,y-7,5,2,STEEL[3]);p.rect(8,y-7,5,1,STEEL[4]);p.rect(12,y-5,1,2,STEEL[2]);p.rect(6,y,2,2,'#d85c50');p.rect(11,y,2,2,'#4888d0');if(f<4)p.rect(12,y-3+f*3,1,2,'#78c8f0');}});
/** Cooker with a pan on the go. */
fit('stove',{w:1,h:1,size:[18,46],frames:4,fps:5,light:{x:8,y:-22,r:16,c:'#ff9048',a:.5},paint(p,o,s,f){const y=p.h-29,r=R(o.color||'#e8ecf2');
  p.rect(1,y-6,16,7,r[2]);p.rect(1,y-6,16,1,r[4]);p.rect(3,y-4,5,2,'#283048');p.rect(4,y-4,1,1,'#70f0a0');p.rect(6,y-4,1,1,'#70f0a0');for(const x of[10,13])p.rect(x,y-4,2,2,'#d85c50');
  p.rect(1,y,16,12,'#3c4058');p.rect(1,y,16,1,'#6c7490');for(const[x,j]of[[4,3],[12,3],[4,8],[12,8]]){p.ell(x+.5,y+j,2.6,1.6,'#58607c');p.ell(x+.5,y+j,1.4,.8,j===8&&x===12?'#f87838':'#30344c');}
  front(p,1,y+12,16,14,r);p.rect(1,y+12,16,1,r[4]);p.rect(3,y+15,12,8,r[1]);p.rect(4,y+16,10,6,'#40303c');p.rect(5,y+18,8,3,'#e87838');p.rect(6,y+19,6,2,'#f8c050');p.rect(3,y+14,12,1,STEEL[4]);
  const c=R('#d85448');p.rect(1,y-3,8,6,c[2]);p.rect(1,y-3,8,1,c[4]);p.rect(1,y-3,1,6,c[3]);p.rect(7,y-3,2,6,c[1]);p.ell(5,y-3,4,1.4,c[3]);p.ell(5,y-3.4,2.8,.8,f&1?'#f0c878':'#e8b860');p.rect(9,y-1,2,1,c[0]);},
  shine(p,o,s,f){steam(p,3,p.h-34,f,2);}});
/** Round-shouldered fridge covered in magnets and one drawing. */
fit('fridge',{w:1,h:1,size:[22,46],paint(p,o){const r=R(o.color||'#a8d8d0');rr(p,2,2,18,40,r[2]);p.rect(3,2,16,4,r[3]);p.rect(3,2,16,1,r[4]);p.rect(2,4,1,37,r[4]);p.rect(3,6,1,35,r[3]);p.rect(18,4,2,38,r[1]);p.rect(2,15,18,1,r[0]);p.rect(2,16,18,1,r[4]);p.rect(3,41,16,1,r[0]);p.rect(4,42,3,1,'#403050');p.rect(15,42,3,1,'#403050');
  p.rect(15,8,2,5,STEEL[4]);p.rect(16,8,1,5,STEEL[1]);p.rect(15,19,2,8,STEEL[4]);p.rect(16,19,1,8,STEEL[1]);p.rect(5,18,8,9,'#fffdf4');p.rect(5,26,8,1,'#d0c8d0');p.rect(6,23,6,2,'#4888d0');p.rect(6,21,2,2,'#f0c090');p.rect(6,20,2,1,'#e04838');p.set(8,23,'#88d0f0');p.set(9,17,'#e04838');p.rect(8,18,2,1,'#e04838');for(const[x,y,c]of[[5,7,'#f8d048'],[8,10,'#e05078'],[11,7,'#4888d0'],[6,31,'#e8a030'],[11,33,'#58a848']])p.rect(x,y,2,2,c);}});

// ══ 12. THE ENTOMOLOGY DEPARTMENT ═════════════════════════════
/** Little microscope; `on:true` to stand it on a table. */
function microscope(p,x,y){p.rect(x,y+13,11,3,IRON[2]);p.rect(x,y+13,11,1,IRON[4]);p.path([[x+8,y+13],[x+10,y+9],[x+9,y+5],[x+6,y+3]],IRON[2],2);p.path([[x+9,y+13],[x+11,y+9],[x+10,y+5]],IRON[1]);p.rect(x+1,y+10,7,2,IRON[3]);p.rect(x+3,y+9,3,1,'#a8f0ff');p.limb([[x+7,y+1],[x+4,y+8]],1.7,1.3,STEEL);p.rect(x+6,y-1,3,2,IRON[1]);p.rect(x+7,y+6,3,3,GOLD[2]);p.set(x+7,y+6,GOLD[4]);p.set(x+3,y+4,'#ffffff');}
fit('microscope',{w:1,h:1,size:[18,30],paint(p,o){if(o.on){microscope(p,3,11);return;}const w=R(STEEL);p.rect(2,19,14,3,w[3]);p.rect(2,19,14,1,w[4]);p.rect(2,22,14,1,w[1]);leg(p,3,23,5,w);leg(p,13,23,5,w);p.rect(5,25,8,1,w[1]);microscope(p,3,4);}});
/** A mug of coffee. Sits on furniture. */
function mug(p,x,y,c='#f4f0ea'){const q=c==='#f4f0ea'?WHITE:R(c);p.rect(x,y,6,6,q[2]);p.rect(x,y,1,6,q[4]);p.rect(x+5,y,1,6,q[1]);p.rect(x+6,y+1,2,1,q[2]);p.rect(x+7,y+2,1,2,q[2]);p.rect(x+6,y+4,2,1,q[1]);p.rect(x,y,6,1,q[4]);p.rect(x+1,y+1,4,1,'#6a3c20');p.rect(x+1,y+5,4,1,q[1]);}
fit('coffee_cup',{w:1,h:1,raised:true,solid:false,size:[14,20],frames:4,fps:4,paint(p,o){mug(p,3,11,o.color);},shine(p,o,s,f){steam(p,5,8,f,2);}});
/** The fourth jar: empty, cracked, and somebody has torn the label. "—ING". */
function crackedJar(p,x,y){jar(p,x,y,13,15,{lid:'#b8a070'});p.rect(x+4,y+7,9,6,'#fff4d8');p.rect(x+4,y+12,9,1,'#d8c098');p.set(x+4,y+7,GLASS);p.set(x+4,y+8,GLASS);p.set(x+5,y+7,GLASS);p.set(x+4,y+11,GLASS);p.path([[x+5,y+9],[x+6,y+10],[x+5,y+11]],'#d8c098');
  p.rect(x+6,y+8,1,4,'#803848');p.rect(x+8,y+8,1,4,'#803848');p.rect(x+10,y+8,1,4,'#803848');p.set(x+9,y+9,'#803848');p.rect(x+11,y+9,2,1,'#803848');p.rect(x+11,y+11,2,1,'#803848');}
fit('jar_cracked',{w:1,h:1,raised:true,solid:false,size:[18,24],paint(p){crackedJar(p,2,5);},shine(p){p.path([[4,6],[7,9],[5,12],[8,15],[6,18]],'#5c88a0');p.path([[7,9],[11,8],[14,10]],'#5c88a0');p.path([[8,9],[12,9]],'#ffffff');p.path([[5,13],[3,15]],'#5c88a0');}});
/** Dr. Marshall's desk (3×1): microscope, coffee with soil in it, a crossword, jars, stacks of notes. */
fit('desk_doctor',{w:3,h:1,size:[52,49],frames:4,fps:4,light:{x:30,y:-26,r:24,c:'#ffe0a0',a:.6},paint(p,o){const r=R(o.color||'#b0744c'),y=20;
  p.rect(18,y+16,16,7,r[0]);box(p,1,y,50,14,12,r);p.rect(18,y+18,16,8,mix(r[0],'#1c1640',.5));p.rect(18,y+17,16,1,r[0]);for(const x of[2,35]){door(p,x,y+17,15,4,r);door(p,x,y+21,15,5,r);}
  p.rect(17,y+3,17,9,'#486858');p.rect(18,y+4,15,7,'#5c8470');
  // crossword
  p.rect(19,y+3,10,9,'#fffdf4');for(let j=0;j<4;j++)for(let i=0;i<4;i++)p.rect(20+i*2,y+4+j*2,1,1,hash2(i,j,8)<.4?'#302840':'#b8b8cc');p.line(30,y+10,34,y+5,'#f0b830');p.set(30,y+10,'#302840');
  microscope(p,3,y-7);mug(p,37,y+4,'#f4f0ea');p.ell(36,y+11,2.4,1,'#ffffff');p.line(34,y+11,38,y+10,STEEL[2]);p.set(39,y+5,'#4a3018');
  jar(p,44,y-3,6,9,{lid:'#4888c8',bug:null});p.line(46,y+4,47,y+1,'#58a048');for(let k=0;k<3;k++){p.rect(18+(k&1),y-1-k*2,9,2,'#fffaf0');p.rect(18+(k&1),y-k*2,9,1,'#c8bccc');}
  p.rect(30,y-5,1,8,GOLD[2]);p.ell(30.5,y+2,2.4,1,GOLD[2]);p.poly([[27,y-5],[29,y-9],[33,y-9],[35,y-5]],R('#3c9068')[2]);p.rect(29,y-9,4,1,'#90e0b0');p.rect(27,y-5,8,1,'#fff0a8');},
  shine(p,o,s,f){steam(p,39,21,f,2);}});
/** The three starters, in jars on a cloth on a trolley. The one you chose (G.flags.starter) disappears by itself;
 *  hide:['firefly'] or hide:[0,2] removes others. */
fit('tray_bugs',{w:2,h:1,size:[38,42],frames:4,fps:2,key:()=>typeof G!=='undefined'&&G&&G.flags?G.flags.starter||'':'',paint(p,o,s,f){
  const st=STEEL,y=18;for(const x of[4,32]){p.rect(x,y+13,2,7,st[2]);p.rect(x,y+13,1,7,st[4]);p.ell(x+.5,y+21,1.4,1.4,IRON[1]);}p.rect(5,y+17,28,2,st[2]);p.rect(5,y+17,28,1,st[4]);
  const c=['#4878a8','#68a0d0','#a8d4f0','#d4ecfa','#ffffff'];p.rect(1,y,36,12,c[3]);p.rect(1,y,36,1,c[4]);p.rect(1,y,1,12,c[4]);p.rect(1,y+12,36,5,c[2]);p.rect(1,y+12,36,1,c[4]);for(let i=0;i<36;i++){if((i>>1)%3===0)p.rect(1+i,y+13,1,4,c[1]);if(i%6<3)p.set(1+i,y+16,null);}
  p.rect(3,y+10,32,1,c[2]);const ids=['ambush','firefly','strider'],gone=[].concat(o.hide||[]),taken=typeof G!=='undefined'&&G&&G.flags&&G.flags.starter;
  ids.forEach((id,i)=>{const x=2+i*12;if(gone.includes(id)||gone.includes(i)||taken===id){p.ell(x+5,y+7,5,1.6,c[2]);p.ell(x+5,y+7,3.6,1,c[1]);return;}
    p.ell(x+5.5,y+9,6,1.6,c[1]);jar(p,x,y-7,11,16,{lid:['#58a868','#e8b040','#4888d0'][i]});critter(p,id,x+1,y+1-(id==='firefly'?2+(f===1?1:0):0)+(id==='ambush'&&f===2?-1:0));p.rect(x+1,y+7,9,1,id==='strider'?'#58a8e0':'#a87848');if(id==='strider')p.rect(x+1,y+6,9,1,'#90d0f8');});},
  shine(p,o,s,f){const gone=[].concat(o.hide||[]),y=18;['ambush','firefly','strider'].forEach((id,i)=>{if(gone.includes(id)||gone.includes(i)||(typeof G!=='undefined'&&G&&G.flags&&G.flags.starter===id))return;const x=2+i*12;p.rect(x+2,y-5,1,9,'#ffffffb0');p.rect(x+8,y-4,1,4,'#ffffff70');if(id==='firefly'&&f%2===0)for(const[a,b]of[[5,0],[9,-1],[7,3]])p.set(x+a,y+b,'#e8ff80c0');});}});
/** X-ray lightbox (2×1): the inside of a pillbug. Somebody has pencilled in a crown. */
fit('xray_lightbox',{w:2,h:1,wall:true,size:[34,26],light:{x:16,y:-16,r:30,c:'#a8e8ff',a:.8},paint(p){frame(p,1,1,32,19,STEEL);p.rect(3,3,28,14,'#103048');p.rect(3,3,28,1,'#1c4c68');p.rect(5,18,4,1,'#70f0a0');p.rect(14,1,6,1,'#ffffff');
  const g='#a8ecff',d='#58a8c8',m='#2c6c8c';p.ell(17,11,10.4,5.2,m);p.rect(6,14,22,4,'#103048');for(let k=0;k<7;k++){const x=10+k*2.4,h=[3,5,6,6.4,6,5,3.4][k];p.curve(x,14,x-1,14-h,x+1.4,14-h,g);}p.curve(7,13,9,6,17,5,g);p.curve(17,5,25,6,27,13,g);p.line(7,14,27,14,d);for(let k=0;k<7;k++)p.line(9+k*2.5,14,8+k*2.5,16,g);p.ell(8,12,2,1.8,d);p.set(7,12,'#ffffff');p.line(7,10,4,8,g);p.rect(28,4,2,3,'#ffffff');p.rect(4,4,3,1,d);},
  shine(p){p.path([[13,4],[13,2],[15,3],[16,1],[17,3],[19,2],[19,4],[13,4]],'#f0f4ffc0');p.line(4,14,7,4,'#ffffff30');p.line(6,14,9,4,'#ffffff20');}});
/** Folding privacy screen, standing away from you in a zigzag (1×2). w:2,h:1 gives a wide one facing you. */
fit('medical_curtain',{w:1,h:2,size:o=>o.w===2?[38,40]:[20,58],paint(p,o){const c=o.color?R(o.color):['#4c9898','#7cc4bc','#b0e0d8','#d4f0ea','#f4fffc'],st=STEEL;
  // t = how much light the panel catches: 0 lit, 1 turned away
  const panel=(x0,y0,x1,y1,h,t=0)=>{const n=Math.max(1,x1-x0);for(let i=0;i<=n;i++){const x=x0+i,y=Math.round(lerp(y0,y1,i/n)),k=[3,3,2,4,3,2][i%6];p.rect(x,y,1,h,c[Math.max(1,k-t)]);p.rect(x,y+1,1,2,c[Math.max(0,k-t-1)]);p.set(x,y+h-1,c[0]);if(i%3===1)p.set(x,y+h-4,c[Math.max(0,1-t)]);}
    for(let i=0;i<=n;i++){const x=x0+i,y=Math.round(lerp(y0,y1,i/n));p.set(x,y-1,st[4]);p.set(x,y,st[2]);p.set(x,y+h,st[t?1:2]);}
    for(const[x,y]of[[x0,y0],[x1,y1]]){p.rect(x,y-2,1,h+6,st[3]);p.rect(x+1,y-2,1,h+6,st[1]);p.rect(x,y-3,2,1,'#ffffff');p.rect(x,y+h+4,2,2,IRON[1]);}};
  if(o.w===2){panel(3,5,13,5,24);panel(14,5,24,5,24);panel(25,5,34,5,24);}
  else{panel(3,13,16,4,24,1);panel(3,13,16,21,24,0);panel(3,28,16,20,23,1);}}});
/** Drip stand. */
fit('iv_stand',{w:1,h:1,size:[18,46],frames:4,fps:3,paint(p,o,s,f){p.rect(8,3,2,37,STEEL[3]);p.rect(9,3,1,37,STEEL[1]);p.path([[4,4],[5,2],[13,2],[14,4]],STEEL[3]);for(const[a,b]of[[3,42],[8,43],[14,42]]){p.line(9,39,a,b-1,STEEL[2]);p.rect(a-1,b-1,2,2,IRON[1]);}
  rr(p,2,5,6,11,'#d8f0f8');p.rect(3,8,4,7,o.color||'#f8b0c0');p.rect(3,8,4,1,'#ffe0e8');p.rect(3,6,1,8,'#ffffff');p.rect(4,16,2,2,STEEL[2]);if(f<3)p.set(4,17+f,o.color||'#f890a8');p.path([[5,18],[4,24],[7,30],[13,32],[14,38]],'#e8a0b0');p.rect(7,21,6,6,'#5c88a8');p.rect(7,21,6,1,'#a8d0e8');p.rect(8,23,4,2,'#203848');p.set(9+(f&1),23,'#70f0a0');p.set(10,24,'#70f0a0');}});
/** Wheelchair with a knitted blanket. */
fit('wheelchair',{w:1,h:1,size:[26,32],paint(p,o){const c=R(o.color||'#4878a8');p.rect(7,3,13,12,c[2]);p.rect(7,3,13,1,c[4]);p.rect(18,4,2,11,c[1]);p.rect(12,4,1,10,c[1]);p.rect(5,1,2,6,IRON[2]);p.rect(20,1,2,6,IRON[2]);p.rect(4,0,3,2,IRON[1]);p.rect(20,0,3,2,IRON[1]);
  p.rect(6,14,15,6,c[3]);p.rect(6,14,15,1,c[4]);p.rect(6,19,15,1,c[1]);p.rect(8,15,11,6,'#e8a878');for(let i=0;i<11;i+=2)for(let j=0;j<6;j+=2)p.rect(8+i,15+j,1,1,(i+j)%4?'#d85c50':'#f8e0a8');
  p.rect(8,21,2,6,STEEL[2]);p.rect(17,21,2,6,STEEL[2]);p.rect(7,27,5,2,IRON[2]);p.rect(15,27,5,2,IRON[2]);
  for(const x of[1,21]){rr(p,x,9,4,19,IRON[1]);p.rect(x+1,11,2,15,STEEL[2]);p.rect(x+1,11,1,15,STEEL[4]);for(const y of[14,18,22])p.rect(x+1,y,2,1,IRON[1]);}}});
/** Bug-rest machine: eight little nests, a glass lid and a heartbeat. on:true (or World.resting=true) lights it up. */
fit('machine_heal',{w:2,h:2,size:[38,52],frames:8,fps:8,light:{x:16,y:-28,r:34,c:'#90f0d8',a:.7},key:()=>map()&&World.resting?'z':'',paint(p,o,s,f){const on=o.on||(map()&&World.resting),b=WHITE,t=R(o.color||'#48b0a0'),y=22;
  // screen on an arm at the back
  p.rect(16,12,6,12,b[1]);p.rect(16,12,1,12,b[3]);rr(p,6,1,26,14,b[2]);p.rect(7,1,24,1,b[4]);p.rect(7,14,24,1,b[0]);p.rect(8,3,22,9,'#183848');const beat=[0,0,-1,-3,3,-1,0,0,1,0,0],sh=on?f*3:Math.floor(f/2)*3;for(let i=0;i<22;i++){const u=((i-sh)%22+22)%22,v=u<11?beat[u]:0;p.set(8+i,7+v,on?'#80ffb0':'#48b888');}p.sprite(26,4,on&&f&1?['p.p','ppp','.p.']:['...','p.p','.p.'],{p:'#ff7890'});p.rect(9,13,3,1,t[2]);p.rect(14,13,2,1,'#f8d048');
  // body
  for(const j of[0]){p.rect(1,y+1,36,26,t[2]);}face(p,1,y,36,16,b,false);p.rect(1,y+16,36,1,b[4]);p.rect(1,y+17,36,1,t[0]);front(p,1,y+18,36,9,t);p.rect(1,y+18,36,1,t[1]);p.rect(4,y+20,28,1,t[4]);p.rect(4,y+22,10,3,'#fff8e8');p.sprite(16,y+21,['p.p','ppp','.p.'],{p:'#ff7890'});p.rect(22,y+22,3,2,on?'#f8f070':'#d8b040');p.rect(27,y+22,3,2,on&&f&2?'#80ffb0':'#48a888');p.rect(1,y+26,36,1,t[0]);
  // nests
  for(let j=0;j<2;j++)for(let i=0;i<4;i++){const x=6+i*8.6,yy=y+4+j*7,lit=on&&((f+i+j*4)%4<2);p.ell(x,yy,3.6,2.6,b[1]);p.ell(x,yy+.3,3,2,lit?'#ffe890':'#e8b870');p.ell(x,yy+.6,1.8,1.1,lit?'#ffffff':'#c88c48');}},
  shine(p,o,s,f){const on=o.on||(map()&&World.resting),y=22;p.rect(2,y+1,34,14,on?'#a8fff028':'#c8f4ff20');for(const d of[0,2,3])p.line(5+d,y+14,14+d,y+1,'#ffffff58');p.line(28,y+14,33,y+5,'#ffffff48');if(on)for(let k=0;k<5;k++){const q=(f+k*3)%8;p.set(5+k*7,y-q*2,'#ffffa8'+['ff','f0','d0','b0','90','70','50','30'][q]);p.set(6+k*7,y-q*2-1,'#a8ffe0'+['ff','f0','d0','b0','90','70','50','30'][q]);}}});
/** BUG HOTEL: storage for spare bugs. Four floors, cane and pine-cone rooms, lit windows with somebody home. */
fit('bug_hotel',{w:2,h:2,size:[40,58],frames:6,fps:1,light:[{x:16,y:-22,r:34,c:'#ffd070',a:.8}],paint(p,o,s,f){const w=R(o.color||'#c88848'),d=R('#6a4030'),rf=R(o.roof||'#d85c50');
  p.rect(5,52,4,3,d[2]);p.rect(31,52,4,3,d[1]);p.rect(3,18,34,35,w[2]);p.rect(3,18,1,35,w[4]);p.rect(36,18,1,35,w[1]);p.rect(3,51,34,2,w[1]);
  // roof
  for(let j=0;j<13;j++){const a=20-Math.round(j*1.5)-1,b=20+Math.round(j*1.5);for(let x=a;x<=b;x++){const r=j%4;p.set(x,5+j,r===3?rf[1]:(x+(j>>2)*3)%6===0?rf[1]:r===0?rf[3]:rf[2]);}p.set(a,5+j,rf[4]);p.set(b,5+j,rf[1]);}p.rect(1,17,38,2,rf[1]);p.rect(1,17,38,1,rf[3]);
  p.rect(28,3,4,8,'#a8786c');p.rect(28,3,4,1,'#d8a898');p.ell(19.5,13,3.4,3.2,'#fff0c0');p.ring(19.5,13,3.4,3.2,w[3]);critter(p,'beetle',17,12);
  // sign
  p.rect(8,19,24,8,d[2]);p.rect(8,19,24,1,d[4]);p.rect(8,26,24,1,d[0]);words(p,'HOTEL',20,20.5,'#ffe490',.5);
  // rooms
  const room=(x,y,W,H)=>{p.rect(x,y,W,H,d[0]);p.rect(x,y+H,W,1,w[4]);p.rect(x+W,y,1,H,w[3]);};
  room(5,29,9,9);for(let j=0;j<3;j++)for(let i=0;i<3;i++){p.rect(5+i*3,29+j*3,3,3,'#d8b468');p.set(6+i*3,30+j*3,'#4a2c20');p.set(5+i*3,29+j*3,'#f4dc98');}
  room(26,29,9,9);for(let j=0;j<4;j++)for(let i=0;i<4;i++)p.rect(26+i*2+(j&1),29+j*2,2,2,['#8a5838','#a87048','#6c4028'][(i+j)%3]);
  const win=(x,y,W,H,k)=>{const lit=(f+k)%6!==0;p.rect(x,y,W,H,w[4]);p.rect(x+1,y+1,W-2,H-2,lit?'#ffd868':'#4c4470');if(lit)p.rect(x+1,y+1,W-2,1,'#fff4b8');const q=(f+k)%6;if(lit&&q<3)critter(p,k&1?'green':'beetle',x+(q===1?2:1),y+H-5);p.rect(x+(W>>1),y+1,1,H-2,w[3]);p.rect(x,y+H,W,1,w[1]);};
  win(15,28,10,9,1);win(5,40,9,9,2);win(26,40,9,9,3);p.rect(5,49,9,2,'#58a848');p.rect(26,49,9,2,'#58a848');for(const x of[6,9,12,27,30,33])p.set(x,49,['#f07090','#f8d048','#ffffff'][x%3]);
  // door and awning
  p.poly([[16,53],[16,43],[18,41],[22,41],[24,43],[24,53]],'#7c3c50');p.rect(17,43,1,9,'#b05c70');p.rect(22,47,1,1,GOLD[4]);p.rect(18,43,4,3,'#ffd868');for(let i=0;i<12;i++)p.rect(14+i,38,1,3-(i%4===3?1:0),(i>>1)&1?'#fff4e0':'#d85c50');}});

// ══ 13. LABS AND LEARNING ═════════════════════════════════════
/** Glass tank on a wooden stand. Paint the inside with fill(x,y,w,h). */
function tank(p,W,y,h,r,fill){const f=box(p,1,y+h-3,W-2,4,12,r);for(let i=0;i<Math.round((W-2)/16);i++)door(p,3+i*16,f,13,8,r,i&1?'l':'r');
  p.rect(2,y,W-4,h,'#c8ecf4');fill(3,y+2,W-6,h-4);p.rect(2,y,W-4,2,IRON[2]);p.rect(2,y,W-4,1,IRON[4]);p.rect(2,y+h-2,W-4,2,IRON[1]);p.rect(2,y,1,h,IRON[3]);p.rect(W-3,y,1,h,IRON[1]);}
/** Terrarium kept ready for somebody small: soil, a slice of potato, a tiny ramp, a polished bottlecap. */
fit('terrarium',{w:2,h:1,size:[36,48],light:{x:16,y:-30,r:36,c:'#fff0b0',a:.9},paint(p,o){
  p.rect(16,1,2,4,IRON[2]);p.poly([[9,8],[12,3],[24,3],[27,8]],R('#4c9c80')[2]);p.rect(12,3,12,1,'#a0e0c8');p.rect(9,8,18,1,'#fff4b0');
  tank(p,36,11,21,bodyCol(o),(x,y,w,h)=>{p.rect(x,y,w,h,'#f4f8e8');p.rect(x,y,w,4,'#fffce0');
    const s=R('#8a5c3c');for(let i=0;i<w;i++){const q=5+Math.round(Math.sin(i*.4)*1);p.rect(x+i,y+h-q,1,q,s[2]);p.set(x+i,y+h-q,s[3]);if(hash2(i,3)<.25)p.set(x+i,y+h-2,s[1]);}
    p.poly([[x+2,y+h-5],[x+11,y+h-10],[x+11,y+h-5]],'#d8a868');p.line(x+2,y+h-5,x+11,y+h-10,'#f4d498');p.rect(x+10,y+h-9,1,4,'#a87440');
    p.ell(x+17,y+h-6,3.4,2,'#c89858');p.ell(x+17,y+h-6.6,2.8,1.5,'#fff0b8');p.set(x+16,y+h-7,'#e0c888');
    p.ell(x+25,y+h-6,2.4,1.4,GOLD[1]);p.rect(x+23,y+h-8,5,2,'#e84838');p.rect(x+23,y+h-8,1,1,'#ffffff');p.rect(x+24,y+h-9,3,1,'#f8a090');
    const g=R('#58a848');p.path([[x+13,y+h-5],[x+13,y+h-12],[x+14,y+h-14]],g[1]);for(const[a,b]of[[11,-9],[14,-11],[12,-13],[15,-14]])p.rect(x+a,y+h+b,2,1,g[3]);});},
  shine(p){glint(p,4,14,26,14,'#ffffff50',.1);for(let j=0;j<7;j++)p.rect(9-(j>>1),9+j,18+(j&~1),1,'#fff4a81c');p.sprite(27,21,['.w.','www','.w.'],{w:'#ffffffc0'});}});
/** Aquarium (3×1): weeds, bubbles, a diving beetle, a water boatman and a very small castle. */
fit('aquarium',{w:3,h:1,size:[52,48],frames:8,fps:5,light:{x:24,y:-28,r:44,c:'#80d8ff',a:.85},paint(p,o,s,f){tank(p,52,5,27,R(o.color||(theme()==='home'?WALNUT:'#5c7890')),(x,y,w,h)=>{
    p.rect(x,y,w,h,'#58b4e8');p.rect(x,y,w,2,'#e0f8ff');p.rect(x,y+2,w,5,'#78ccf4');p.rect(x,y+h-9,w,9,'#3c8cc8');for(let i=0;i<w;i++){const q=3+Math.round(Math.sin(i*.3)*.8+.4);p.rect(x+i,y+h-q,1,q,'#e8d098');p.set(x+i,y+h-q,'#fff0c0');if(hash2(i,7)<.2)p.set(x+i,y+h-1,'#c8a060');}
    const g=R('#3c9c58'),sw=[0,1,1,0,0,-1,-1,0][f];for(const[a,l]of[[4,13],[7,9],[32,15],[35,10],[43,12]])for(let j=0;j<l;j++){const u=Math.round(Math.sin(j*.6+a)*1+sw*j/l);p.rect(x+a+u,y+h-3-j,2,1,j%3?g[2]:g[3]);}
    const c=R('#b8a8b8');p.rect(x+16,y+h-9,9,7,c[2]);p.rect(x+16,y+h-9,1,7,c[4]);p.rect(x+24,y+h-9,1,7,c[1]);for(const a of[14,24]){p.rect(x+a,y+h-12,4,10,c[2]);p.rect(x+a,y+h-12,1,10,c[4]);p.rect(x+a+3,y+h-12,1,10,c[1]);p.rect(x+a,y+h-13,1,1,c[3]);p.rect(x+a+2,y+h-13,1,1,c[3]);}p.rect(x+19,y+h-6,3,4,'#403050');
    // swimmers: positions loop over the 8 frames
    const bx=x+4+f*2,by=y+7+(f&1),q=x+38-f*2,qy=y+4+((f>>1)&1);p.sprite(bx,by,f&1?['.ddDd..','ddddddo','.l.l...','l.l....']:['.ddDd..','ddddddo','..l.l..','...l.l.'],{d:'#384c38',D:'#90b868',o:'#f0d060',l:'#28342c'});
    p.sprite(q,qy,f&1?['.bbB.','obbbb','..l..','.l...']:['.bbB.','obbbb','..l..','...l.'],{b:'#a05838',B:'#f0b080',o:'#201828',l:'#5c3020'});
    for(const[a,k]of[[12,0],[13,4],[29,2],[29,6]]){const j=(f+k)%8;p.rect(x+a+(j&1),y+h-6-j*2,j>4?2:1,j>4?2:1,'#d8f8ff');}});},
  shine(p){glint(p,4,9,42,18,'#ffffff48',.05);glint(p,30,9,18,18,'#ffffff30',.2);}});
/** Incubator (2×2): glowing glass dome over a nest of eggs. */
fit('incubator',{w:2,h:2,size:[38,50],frames:4,fps:3,light:{x:16,y:-26,r:52,c:'#ffd890',a:1},paint(p,o,s,f){const r=R(o.color||STEEL),glow=['#ffd070','#ffdc88','#ffe8a0','#ffdc88'][f];
  p.rect(3,28,32,18,r[2]);p.rect(3,28,2,18,r[4]);p.rect(33,28,2,18,r[1]);p.rect(3,45,32,1,r[0]);p.ell(18.5,28,17,6,r[1]);p.ell(18.5,27,17,6,r[3]);p.ring(18.5,27,17,6,r[4]);p.rect(8,36,12,6,'#183848');p.rect(9,37,10,4,'#204c5c');words(p,'37',10,36.5,'#70ffb0');p.rect(18,38,1,1,'#70ffb0');for(const[x,c]of[[23,'#e05048'],[27,'#f8d048'],[31,'#58c878']]){p.rect(x-1,37,3,3,r[1]);p.rect(x-1,37,2,2,(f+x)%4?c:'#ffffff');}p.rect(22,42,10,1,r[1]);p.rect(6,46,4,2,IRON[1]);p.rect(28,46,4,2,IRON[1]);
  p.ell(18.5,17,15,14.6,glow);p.rect(4,17,30,10,glow);p.ell(18.5,27,15,4.6,glow);p.ell(18.5,20,10,9,'#fff4c8');
  p.ell(18.5,26,12.5,4.4,'#a87038');p.ell(18.5,25,11.5,3.6,'#d8a058');for(let i=0;i<9;i++)p.line(8+i*2.5,28-(i%3),10+i*2.4,24,i&1?'#f0c880':'#8a5828');
  const wob=f===1?-1:f===3?1:0;p.ball(12,20+0,4,5,'#a8dcc0',{spec:true});p.ball(25,20,4,5,'#e8b0c8',{spec:true});p.ball(18.5+wob,18,4.8,6.2,'#f8f0e0',{spec:true});for(const[a,b]of[[17,20],[20,16],[21,21]])p.rect(a+wob,b,2,1,'#e8a850');p.rect(11,22,2,1,'#58a888');p.rect(25,17,2,1,'#c06890');},
  shine(p){p.curve(6,20,6,9,14,4,'#ffffffd0',1);p.curve(8,20,8,11,14,7,'#ffffff70',1);p.line(30,12,32,18,'#ffffff90');}});
/** Globe on a brass stand. on:true for a table. */
fit('globe',{w:1,h:1,size:[20,32],paint(p,o){const y=11;p.ball(9.5,y,7,7,'#58a8e0');p.clip();const g=R('#68b858');p.ell(7,y-3,3.4,2.4,g[2]);p.ell(6,y+2,1.8,3,g[2]);p.ell(13,y,2.8,3.4,g[2]);p.ell(12,y-4,2,1.4,g[3]);p.ell(7,y-4,2,1,g[3]);p.unclip();p.rect(6,y-5,2,2,'#ffffff');p.ring(9.5,y,8.6,8.6,GOLD[2]);for(let j=-9;j<10;j++)for(let i=-10;i<-2;i++)if(j>-7&&j<6&&i<-6&&Math.hypot(i,j)>7.9)p.set(9.5+i,y+j,null);p.set(12,2,GOLD[4]);
  const b=o.on?20:19;p.rect(8,b,3,o.on?4:7,GOLD[1]);p.rect(8,b,1,o.on?4:7,GOLD[3]);const w=R(WALNUT),z=o.on?25:26;p.ell(9.5,z,6,2,w[1]);p.ell(9.5,z-1,6,2,w[2]);p.ell(9,z-1.5,5,1.2,w[4]);if(!o.on)for(const x of[4,14])p.rect(x,z+1,2,2,w[1]);}});
/** Brass telescope on a tripod, pointing up and to the left. */
fit('telescope',{w:1,h:1,size:[34,44],paint(p,o){const w=R(WALNUT),b=R(o.color||'#4870a0');for(const[a,c]of[[10,2],[17,1],[25,2]])p.line(17,24,a,40,w[c],2);p.line(12,34,22,34,GOLD[1]);p.ball(17,23,2.6,2.6,GOLD);
  p.limb([[24,26],[13,14]],3,3.8,b);p.limb([[14,15],[6,6]],4.6,5,b);p.clip();p.line(8,13,14,6,GOLD[3],2);p.line(17,22,21,18,GOLD[2]);p.unclip();p.limb([[27,29],[24,26]],1.6,1.8,GOLD);p.line(3,8,9,2,GOLD[3],2);p.line(2,7,8,1,GOLD[4]);p.poly([[4,8],[9,3],[8,2],[3,7]],'#a8e8ff');p.limb([[21,17],[14,9]],1.2,1.2,GOLD);p.line(10,8,18,17,b[4]);}});
/** Computer on a desk: chunky terminal, green text. */
fit('computer',{w:1,h:1,size:[22,40],frames:4,fps:3,light:{x:8,y:-24,r:24,c:'#80f0b0',a:.7},paint(p,o,s,f){const r=bodyCol(o),c=['#6c6880','#a8a498','#d8d4c0','#eeeadc','#ffffff'],y=o.on?p.h-16:23;if(!o.on){const q=box(p,1,24,20,7,7,r);door(p,3,q-1,16,4,r);p.rect(4,37,14,1,null);}
  p.rect(3,3,16,15,c[2]);p.rect(3,3,16,1,c[4]);p.rect(3,3,1,15,c[3]);p.rect(18,4,1,14,c[1]);p.rect(3,17,16,1,c[1]);p.rect(5,5,12,9,'#142c28');const L=[7,9,5,8,6,10];for(let j=0;j<4;j++)p.rect(6,6+j*2,L[(j+f)%6],1,'#58e898');if(f&1)p.rect(6+L[(3+f)%6]+1,12,1,1,'#c8ffd8');p.rect(5,15,2,1,'#e05048');p.rect(12,15,5,1,c[1]);p.rect(7,18,8,2,c[1]);p.rect(2,20,18,4,c[2]);p.rect(2,20,18,1,c[4]);p.rect(2,24,18,1,c[1]);p.rect(12,22,6,1,'#403c50');
  p.rect(3,26,13,3,c[3]);p.rect(3,28,13,1,c[1]);for(let i=0;i<6;i++)p.set(4+i*2,27,c[1]);p.rect(17,27,2,2,c[4]);},
  shine(p){p.line(7,8,9,6,'#ffffff60');}});
/** Blackboard (3×1). art:'sums'|'bug'|'visitor'|'metamorphosis'|'king'|'map' */
const CHALK='#e8f4ec',CHALKS={
  sums(p){words(p,'E=MC2',6,5,CHALK);words(p,'+BUG',28,5,'#f8e080');p.path([[6,13],[12,13]],CHALK);p.curve(14,15,18,10,22,15,'#a8e0f8');p.path([[24,12],[30,12]],CHALK);p.path([[28,10],[31,12],[28,14]],CHALK);words(p,'?!',34,11,'#f8a0b0');},
  bug(p){p.ring(24,11,7,5,CHALK);p.line(24,6,24,16,CHALK);p.ring(15,11,2.4,2.4,CHALK);for(const x of[20,24,28]){p.line(x,16,x-2,17,CHALK);p.line(x,6,x-2,4,CHALK);}p.line(13,9,10,6,CHALK);p.line(33,8,37,6,'#f8e080');p.rect(38,6,4,1,'#f8e080');p.line(33,14,37,15,'#a8e0f8');p.rect(38,15,4,1,'#a8e0f8');},
  visitor(p){p.ell(13,10,5,2,null);p.ring(13,10,7,2.4,CHALK);p.curve(9,8,13,3,17,8,CHALK);p.line(9,13,6,17,'#f8e080');p.line(17,13,20,17,'#f8e080');words(p,'WHO?',24,5,CHALK);p.path([[25,14],[40,14]],'#f8a0b0');},
  metamorphosis(p){p.ell(8,11,1.4,1.8,CHALK);p.path([[15,12],[17,10],[19,11],[21,9]],'#a8e898',2);p.ring(29,11,2,4,'#f8e080');p.sprite(35,8,['ww.ww','wwbww','.wbw.','ww.ww'],{w:'#f8a870',b:CHALK});for(const x of[11,24,32])p.set(x,11,CHALK);words(p,'?',28,3,CHALK);},
  king(p){p.path([[18,10],[17,5],[21,8],[24,4],[27,8],[31,5],[30,10],[18,10]],'#f8e080');p.ring(24,14,6,3,CHALK);for(const x of[21,24,27])p.line(x,12,x,16,CHALK);},
  map(p){p.path([[5,14],[10,8],[16,10],[22,6],[30,9],[36,5],[42,9]],CHALK);p.ring(16,10,2,2,'#f8a0b0');p.path([[34,12],[38,16]],'#f8e080');p.path([[38,12],[34,16]],'#f8e080');p.path([[18,12],[24,14],[31,14]],'#a8e0f8');},
};
fit('blackboard',{w:3,h:1,wall:true,size:[50,26],variants:4,paint(p,o,s){frame(p,1,1,48,19,R(o.color||'#b87c48'));p.rect(3,3,44,14,'#2c5c4c');p.rect(3,3,44,1,'#1c4438');for(const[x,y,w]of[[6,15,9],[30,4,12],[20,9,7]])p.rect(x,y,w,1,'#38705c');(CHALKS[o.art||['sums','bug','visitor','metamorphosis'][s%4]]||CHALKS.sums)(p);p.rect(3,18,44,2,R('#b87c48')[3]);p.rect(8,17,3,1,'#ffffff');p.rect(13,17,2,1,'#f8e080');p.rect(36,16,6,2,'#c85848');}});
/** Tesla coil (2×2): copper ring, glass insulators and live arcs. on:false for quiet. */
fit('tesla_coil',{w:2,h:2,size:[56,78],frames:6,fps:10,light:{x:16,y:-56,r:66,c:'#a8c8ff',flicker:true},paint(p,o,s,f){const c=R('#d88048'),cx=27.5,b=IRON;
  rr(p,12,62,32,12,b[2]);p.rect(13,62,30,1,b[4]);p.rect(12,63,1,10,b[3]);p.rect(43,63,1,10,b[1]);p.rect(12,56,32,7,b[3]);p.rect(12,56,32,1,b[4]);for(let i=0;i<4;i++)p.rect(14+i*7,65,5,6,b[1]);for(let i=0;i<4;i++)p.rect(15+i*7,66,3,2,(f+i)%4===0?'#ffffff':['#f8d048','#e05048','#58c878','#58a8f0'][i]);for(let i=0;i<16;i++)p.rect(12+i*2,72,1,1,i%4<2?'#f8d048':'#201c30');
  for(const x of[15,38]){for(let j=0;j<4;j++){p.ell(x+1.5,56-j*4,3,1.6,'#78c8b8');p.ell(x+1.5,55-j*4,3,1.2,'#c8f8ec');}p.rect(x,40,3,3,GOLD[2]);}
  p.rect(cx-5,26,11,32,c[2]);for(let j=0;j<32;j++){p.rect(cx-5,26+j,11,1,j&1?c[1]:c[3]);p.set(cx-4,26+j,c[4]);p.rect(cx+4,26+j,2,1,j&1?c[0]:c[1]);}
  p.ell(cx,57,8,2.4,c[1]);p.ell(cx,24,5,2,b[2]);p.ell(cx,17,15,6.4,STEEL[1]);p.ell(cx-.6,15.6,14.4,5.4,STEEL[2]);p.ell(cx-2,14.4,12,3.8,STEEL[3]);p.ell(cx-4,13.4,7,1.8,STEEL[4]);p.ell(cx,13,4,1.4,STEEL[1]);p.ball(cx,8.4,4.2,4.2,STEEL,{spec:true});},
  shine(p,o,s,f){if(o.on===false)return;const cx=27.5,arc=(x0,y0,x1,y1,k)=>{let x=x0,y=y0;const n=6,pts=[[x,y]];for(let i=1;i<=n;i++){const t=i/n,j=i<n?(hash2(i*7+k,f*13,5)-.5)*9:0;pts.push([lerp(x0,x1,t)+j,lerp(y0,y1,t)+(i<n?(hash2(i,f*3+k,9)-.5)*6:0)]);}p.path(pts,'#88a8ff90',3);p.path(pts,'#e8f4ff');p.path(pts.map(([a,b])=>[a,b]),'#ffffff');};
    const T=[[cx-13,17,2,36],[cx+13,17,54,30],[cx-3,6,14,1],[cx+4,6,46,3],[cx-14,18,16,40],[cx+14,18,40,40]];for(const k of[f%6,(f+3)%6])arc(...T[k],k);p.rect(cx-1,4,2,1,'#ffffff');}});
/** Workbench (3×1): vice, tools, a half-finished something. */
fit('workbench',{w:3,h:1,size:[52,44],variants:3,paint(p,o,s){const r=R(o.color||'#b07c48'),y=18;table(p,1,y,50,14,10,r);p.rect(5,y+22,42,2,r[2]);p.rect(5,y+22,42,1,r[4]);p.rect(9,y+17,9,6,'#5878a8');p.rect(9,y+17,9,1,'#98b8e0');p.rect(12,y+18,3,1,'#fff4d8');p.rect(28,y+16,12,7,'#c84840');p.rect(28,y+16,12,1,'#f08878');p.rect(32,y+14,4,2,IRON[2]);p.rect(33,y+18,2,2,GOLD[3]);
  // vice
  p.rect(42,y+6,7,5,IRON[2]);p.rect(42,y+6,7,1,IRON[4]);p.rect(41,y+2,3,5,STEEL[2]);p.rect(47,y+2,3,5,STEEL[2]);p.rect(41,y+2,3,1,STEEL[4]);p.rect(47,y+2,3,1,STEEL[4]);p.rect(44,y+4,3,1,STEEL[0]);
  // hammer, screwdriver, saw, coil of wire
  p.line(5,y+10,12,y+5,'#d8a058',2);p.rect(11,y+2,4,5,STEEL[2]);p.rect(11,y+2,4,1,STEEL[4]);p.line(16,y+11,20,y+9,'#e05048',2);p.line(20,y+9,25,y+7,STEEL[3]);p.ring(35,y+7,3.6,2.6,'#e08848',2);
  if(s===0){p.ball(26,y+1,5,5,STEEL,{spec:true});p.rect(24,y-6,4,2,'#e05048');p.rect(25,y-9,1,4,STEEL[2]);p.rect(23,y,2,2,'#203040');p.rect(27,y,2,2,'#203040');p.rect(23,y+5,6,3,IRON[2]);}
  else if(s===1){p.rect(20,y-6,13,11,'#d8d0b8');p.rect(20,y-6,13,1,'#ffffff');p.rect(32,y-5,1,10,'#a09880');p.rect(22,y-4,2,3,'#58483c');p.rect(26,y-4,2,3,'#58483c');p.path([[30,y-6],[32,y-10],[36,y-9]],'#58a0d8');p.path([[24,y-6],[22,y-10]],'#e05048');p.rect(22,y+1,7,1,STEEL[2]);}
  else{for(let k=0;k<3;k++){const a=22+k*5,q=['#e05048','#f0c040','#58a8d8'][k];p.ring(a,y+(k&1)*2,3,3,R(q)[2],2);p.set(a-2,y-2+(k&1)*2,'#ffffff');}}}});
/** Model rocket on its launch stand. */
fit('rocket_model',{w:1,h:1,size:[24,48],paint(p,o){const r=R(o.color||'#e05048'),w=WHITE,cx=11.5;p.rect(4,40,16,4,IRON[2]);p.rect(4,40,16,1,IRON[4]);p.rect(18,12,2,28,IRON[2]);p.rect(18,12,1,28,IRON[4]);for(let y=14;y<38;y+=5)p.rect(16,y,3,1,'#e05048');
  p.poly([[cx-5,30],[cx-9,38],[cx-9,41],[cx-4,37]],r[2]);p.poly([[cx+6,30],[cx+9,38],[cx+9,41],[cx+4,37]],r[1]);p.limb([[cx,14],[cx,34]],5,5.4,w);p.rect(cx-5,36,11,3,r[2]);p.rect(cx-5,36,11,1,r[4]);p.rect(cx-3,39,7,2,IRON[2]);
  p.poly([[cx+.5,1],[cx+4,6],[cx+6,13],[cx-5,13],[cx-3,6]],r[2]);p.line(cx-1,5,cx-3,12,r[4]);p.poly([[cx+2,4],[cx+4,6],[cx+6,13],[cx+3,13]],r[1]);p.rect(cx-5,13,11,1,w[1]);p.ball(cx+.5,20,2.6,2.6,'#58b0e8',{spec:true});p.ring(cx+.5,20,3.4,3.4,GOLD[2]);p.rect(cx-1,31,3,8,r[3]);p.rect(cx+1,31,1,8,r[1]);p.rect(cx-4,26,9,1,r[2]);}});
/** Shelf of salvage: cogs, coils, a toaster, half a robot. */
fit('scrap_shelf',{w:2,h:1,size:[36,48],variants:2,paint(p,o,s){const L=shelfUnit(p,1,5,34,41,R(o.color||'#7c8ca4'),3,'#38344c');
  const cog=(x,y,q,c)=>{const g=R(c);for(let i=0;i<8;i++){const a=i/8*Math.PI*2;p.rect(x+Math.cos(a)*q-.5,y+Math.sin(a)*q-.5,2,2,g[i<4?1:2]);}p.ball(x,y,q-1,q-1,g);p.ell(x,y,1,1,'#38344c');};
  const thing=[(x,y)=>cog(x+4,y-5,4,'#c89048'),(x,y)=>{p.rect(x,y-7,10,7,STEEL[2]);p.rect(x,y-7,10,1,STEEL[4]);p.rect(x+9,y-7,1,7,STEEL[1]);p.rect(x+2,y-9,3,2,'#e8b878');p.rect(x+6,y-9,3,2,'#e8b878');p.rect(x+4,y-4,2,2,'#e05048');},(x,y)=>{for(let j=0;j<4;j++){p.rect(x,y-2-j*2,8,1,'#f0a060');p.rect(x,y-1-j*2,8,1,'#a85c30');}},
    (x,y)=>{p.rect(x,y-8,9,8,'#58a098');p.rect(x,y-8,9,1,'#a0e0d8');p.rect(x+1,y-6,2,2,'#fff0a0');p.rect(x+6,y-6,2,2,'#fff0a0');p.rect(x+2,y-3,5,1,'#204040');p.rect(x+4,y-10,1,2,STEEL[3]);p.set(x+4,y-11,'#e05048');},(x,y)=>{p.poly([[x,y],[x+2,y-6],[x+7,y-7],[x+9,y]],'#8878a8');p.line(x+2,y-6,x+7,y-7,'#c8b8e0');p.line(x+4,y-3,x+8,y-8,STEEL[3]);},(x,y)=>{cog(x+3,y-3,2.6,'#98a8b8');cog(x+8,y-4,3.2,'#b87048');}];
  L.forEach((y,k)=>{for(let i=0;i<3;i++)thing[(k*3+i+s*2)%6](3+i*10.4,y);});p.rect(3,1,12,4,'#c89058');p.rect(3,1,12,1,'#e8bc84');p.path([[20,5],[22,1],[26,3],[30,0]],'#58a0d8');p.path([[24,5],[27,2],[32,4]],'#e05048');}});
/** Bubbling cauldron on embers (2×1). color = brew. */
fit('cauldron',{w:2,h:1,size:[38,42],frames:4,fps:5,light:{x:16,y:-22,r:44,c:'#a0ff90',flicker:true},paint(p,o,s,f){const b=R(o.color||'#78d858'),k=['#241c34','#383050','#50486c','#78709c','#b0a8d0'];
  for(const[x,y]of[[8,38],[14,39],[21,39],[28,38]]){p.line(x-3,y,x+4,y-2,'#7c4a30',3);p.set(x,y-1,'#f88828');}fire(p,18.5,38,12,7,f);
  p.ball(18.5,24,15.4,13,k);p.rect(4,10,29,3,k[2]);p.ell(18.5,12,16,5,k[1]);p.ell(18.5,11,16,5,k[3]);p.ell(18.5,11,14,4,b[1]);p.ell(18,10.8,13,3.2,b[2]);p.ell(15,10,7,1.6,b[3]);
  for(const[a,c,q]of[[10,11,0],[18,9,1],[25,11,2],[21,12,3]]){const z=(f+q)%4;if(z<3)p.ball(a,c-z*.6,1+z*.8,1+z*.7,b,{spec:z===2});}
  for(const x of[2,32]){p.ring(x+1,18,2.6,3,k[4]);}p.curve(8,18,8,28,15,33,k[4]);p.rect(12,36,3,4,k[1]);p.rect(23,36,3,4,k[1]);p.line(27,10,33,0,'#c88850',2);p.path([[8,14],[8,18]],b[3],2);p.set(8,20,b[3]);},
  shine(p,o,s,f){const c=R(o.color||'#78d858')[4];for(let k=0;k<4;k++){const j=(f*2+k*3)%9;p.set(9+k*6+(j&1),8-j,c+['e0','c8','b0','98','80','68','50','38','28'][j]);p.set(10+k*6+(j&1),8-j,c+['c0','a8','90','78','60','48','30','28','18'][j]);}}});
/** Distiller (2×1): flask, coil and a drip of something glowing. */
fit('distiller',{w:2,h:1,size:[38,48],frames:8,fps:6,light:{x:16,y:-24,r:32,c:'#c8a0ff',a:.7},paint(p,o,s,f){const r=bodyCol(o),c=R(o.color||'#b068e0'),e=R('#58d8c0'),y=30;table(p,1,y,36,8,7,r);
  p.rect(5,y-3,9,3,IRON[2]);p.rect(8,y-6,3,3,'#58a8d8');p.rect(8,y-8,3,2,f&1?'#a8d8ff':'#68b8ff');p.rect(9,y-9,1,1,'#ffffff');
  p.ball(9.5,y-15,7,6.4,GLASS);p.clip();p.rect(2,y-16,16,9,c[2]);p.rect(2,y-16,16,1,c[4]);for(const[a,k]of[[5,0],[9,3],[12,6]]){const j=(f+k)%8;p.rect(a+(j&1),y-9-j,1+(j>3?1:0),1,c[4]);}p.unclip();p.rect(8,y-25,4,5,GLASS);p.rect(8,y-25,1,5,'#ffffff');p.rect(7,y-26,6,2,'#c89058');p.set(5,y-18,'#ffffff');p.set(5,y-17,'#ffffff');
  p.path([[10,y-26],[12,y-29],[20,y-28],[24,y-24]],GLASS,2);for(let j=0;j<5;j++){p.ell(25,y-22+j*3,5,1.6,'#88b8c8');p.ell(25,y-22.6+j*3,5,1.2,'#e8fbff');}const q=f%5;p.set(21+q*2,y-22+q*3,c[2]);p.set(22+q*2,y-22+q*3,c[2]);
  p.poly([[25,y-6],[28,y-6],[32,y],[21,y]],GLASS);p.poly([[23,y-3],[30,y-3],[32,y],[21,y]],e[2]);p.line(23,y-3,30,y-3,e[4]);if(f<4)p.rect(26,y-8+f,1,2,e[3]);p.rect(34,y-20,1,20,STEEL[2]);p.rect(30,y-13,5,1,STEEL[2]);p.rect(33,y-1,3,1,STEEL[1]);}});
/** Rack of glowing mushrooms growing in trays. */
fit('mushroom_rack',{w:2,h:1,size:[38,48],variants:3,light:{x:16,y:-26,r:40,c:'#c890ff',a:.8},paint(p,o,s){const L=shelfUnit(p,2,3,34,43,R(o.color||'#8c6c94'),3,'#2c2040'),C=['#e07ab0','#58d8c0','#f0b048','#a080f0','#e86058'];
  L.forEach((y,k)=>{p.rect(4,y-3,30,3,'#6c4838');p.rect(4,y-3,30,1,'#94684c');for(let i=0;i<4;i++){const c=R(C[(i+k*2+s)%5]),x=7.5+i*7.6,h=4+((i*3+k+s)%3)*1.6,q=2.4+((i+k)%2)*.9;p.rect(x-1,y-3-h,2,h,'#f4ead8');p.rect(x,y-3-h,1,h,'#c8b8c8');p.ball(x-.5,y-3-h,q,q*.8,c);p.rect(x-q,y-3-h+1,q*2,1,c[0]);p.set(x-1,y-4-h,'#ffffff');p.set(x+1,y-3-h,c[4]);}});},
  shine(p,o,s){for(let k=0;k<7;k++)p.set(6+(k*11+s*5)%27,6+(k*17)%36,'#e8d0ffa0');}});
/** Iris's mushroom telephone exchange (2×1): caps for bells, plugs, cords and winking lamps. */
fit('phone_switchboard',{w:2,h:1,size:[38,52],frames:6,fps:4,light:{x:16,y:-30,r:36,c:'#ffd0a0',a:.7},paint(p,o,s,f){const r=R(o.color||'#9c6444'),m=R('#d85c68');box(p,1,29,36,9,11,r);
  p.rect(3,8,32,24,r[2]);p.rect(3,8,32,1,r[4]);p.rect(3,8,1,24,r[3]);p.rect(34,9,1,23,r[1]);p.rect(5,10,28,20,'#3c2c40');for(let j=0;j<3;j++)for(let i=0;i<6;i++){const x=7+i*4.4,y=12+j*4,l=(i*5+j*3+f)%7;p.rect(x,y,2,2,l===0?'#fff0a0':l===1?'#ff8078':'#7c6470');p.rect(x,y+2,2,1,'#1c1428');}
  for(let i=0;i<4;i++){const x=8+i*7;p.rect(x,25,3,3,GOLD[2]);p.set(x,25,GOLD[4]);}const cord=(a,b,c,d,q)=>p.curve(a,b,(a+c)/2,Math.max(b,d)+9,c,d,q);cord(9,27,20,17,'#58d8c0');cord(16,27,29,13,'#f0b048');cord(23,27,12,21,'#e07ab0');
  // two mushroom bells and the ear-trumpet
  const ring=f<2?(f?1:-1):0;for(const x of[10,27]){p.rect(x-1,4,3,5,'#f4ead8');p.ball(x+ring,4,6,3.6,m);for(const d of[-3,1,3])p.rect(x+d+ring,3+(d===1?-1:0),1,1,'#fff4e8');}
  p.rect(5,33,9,2,'#fff4d8');for(let i=0;i<3;i++)p.rect(6+i*3,33,1,1,'#a08868');p.path([[31,34],[27,33],[22,34]],GOLD[2],2);p.ell(20,34,2.4,1.8,GOLD[3]);p.ell(20,34,1.2,.8,'#3c2c40');}});

// ══ 14. STAIRS ════════════════════════════════════════════════
/** Turned newel post with a ball on top. (cx,y) = foot. */
function newel(p,cx,y,h,r){p.rect(cx-2,y-h+4,4,h-4,r[2]);p.rect(cx-2,y-h+4,1,h-4,r[4]);p.rect(cx+1,y-h+4,1,h-4,r[1]);p.rect(cx-2,y-h+7,4,1,r[0]);p.rect(cx-2,y-3,4,1,r[0]);p.ball(cx-.5,y-h+1.5,2.6,2.6,r);p.set(cx-1.5,y-h+.5,'#fff4d8');}
const stairCol=o=>R(o.color||{lab:'#a8bccc',tower:'#a8b0c4',ship:'#7c8cb0',depot:'#a07848'}[theme()]||'#c08048');
const runnerCol=o=>o.runner===false?null:R(o.runner||{lab:'#58a8b8',tower:'#48587c',ship:'#6048a0'}[theme()]||'#d04c48');
/** Way up (2×2). Stand it on the first two floor rows so its arch opens in the back wall. The bottom row is open:
 *  put the exit there ({x,y:y+1,w:2,h:1,dir:'up'}). runner:'#hex' carpet, false for bare wood. */
fit('stairs_up',{w:2,h:2,solid:['##','..'],zoff:32,size:[38,60],light:{x:16,y:-46,r:34,c:'#ffd890',a:.8},paint(p,o){const w=stairCol(o),k=runnerCol(o);
  // the arch, and the landing upstairs with somebody's lamp left on
  p.rect(3,4,32,30,w[2]);p.rect(5,1,28,3,w[2]);p.rect(5,1,28,1,w[4]);p.rect(3,4,1,28,w[4]);p.rect(4,2,1,2,w[4]);p.rect(34,4,1,28,w[1]);p.rect(6,3,26,1,w[1]);
  p.rect(7,4,24,26,'#f4d08c');p.rect(6,6,26,24,'#f4d08c');p.rect(7,4,24,2,'#a86c50');p.rect(6,6,2,20,'#a86c50');p.rect(8,6,23,1,'#d8a068');p.rect(13,8,8,6,GOLD[1]);p.rect(14,9,6,4,'#a8d8f0');p.rect(14,11,6,2,'#68b050');p.rect(25,8,4,3,'#fff4c0');p.rect(24,11,6,1,'#fff4c0');p.rect(26,12,1,4,GOLD[2]);
  // five steps, each a lit tread over a shaded riser
  for(let i=4;i>=0;i--){const y=58-i*8,a=5+(i>2?1:0),b=33-(i>2?1:0),W=b-a;
    p.rect(a,y-7,W,4,w[3]);p.rect(a,y-7,W,1,w[4]);p.rect(a,y-3,W,4,w[1]);p.rect(a,y-3,W,1,w[0]);p.rect(a,y-7,1,8,w[1]);
    if(k){const x=a+4,V=W-8;p.rect(x,y-7,V,4,k[3]);p.rect(x,y-7,V,1,k[4]);p.rect(x,y-3,V,4,mix(k[1],k[2],.4));p.rect(x,y-3,V,1,k[0]);p.rect(x,y-6,1,3,k[2]);p.rect(x+V-1,y-6,1,3,k[2]);p.rect(x+2,y-7,1,4,'#fce8a8');p.rect(x+V-3,y-7,1,4,'#fce8a8');p.rect(x+2,y-2,1,3,'#d8a058');p.rect(x+V-3,y-2,1,3,'#d8a058');}}
  // banisters
  for(const x of[2,33]){p.rect(x,16,3,34,w[2]);p.rect(x,16,1,34,w[4]);p.rect(x+2,16,1,34,w[0]);newel(p,x+2,59,20,w);newel(p,x+2,32,15,w);}}});
/** Way down (2×2): a railed stairwell. Bottom row open, exit there. runner as above. */
fit('stairs_down',{w:2,h:2,solid:['##','..'],zoff:32,size:[38,52],light:{x:16,y:-22,r:20,c:'#ffc070',a:.6},paint(p,o){const w=stairCol(o),k=runnerCol(o),D='#1c1238';
  p.rect(2,19,34,32,w[2]);p.rect(2,19,1,32,w[4]);p.rect(35,20,1,31,w[1]);
  // the shaft, a lit doorway at the bottom of it, and steps sinking into the dark
  p.rect(5,21,28,28,'#38244c');p.rect(5,21,28,1,'#241638');p.rect(13,23,12,9,'#6c3c48');p.rect(14,24,10,8,'#f8b858');p.rect(16,25,6,7,'#fff0b0');
  for(let i=5;i>=0;i--){const y=[51,46,41.4,37.2,33.6,30.8][i]|0,h=[5,5,4,4,3,3][i],a=5+Math.round(i*.8),b=33-Math.round(i*.8),W=b-a,d=[0,.14,.3,.44,.54,.4][i],c=q=>mix(w[q],i===5?'#a85c38':D,d);
    p.rect(a,y-h,W,h,c(3));p.rect(a,y-h,W,1,c(4));p.rect(a,y-1,W,1,mix(w[0],D,.3+d*.6));
    if(k){const q=j=>mix(k[j],i===5?'#a85c38':D,d),x=a+4,V=W-8;p.rect(x,y-h,V,h-1,q(3));p.rect(x,y-h,V,1,q(4));p.rect(x,y-1,V,1,q(0));p.rect(x+2,y-h,1,h-1,mix('#fce8a8',D,d));p.rect(x+V-3,y-h,1,h-1,mix('#fce8a8',D,d));}}
  for(let j=22;j<50;j++){const q=Math.max(0,Math.round((44-j)/6));p.rect(5,j,1+q,1,'#38244c');p.rect(33-Math.max(0,q),j,Math.max(0,q),1,'#4c3260');}
  // railings
  for(const x of[7,12,17,22,27]){p.rect(x+1,9,2,11,w[2]);p.rect(x+1,9,1,11,w[4]);}
  p.rect(4,6,30,3,w[2]);p.rect(4,6,30,1,w[4]);p.rect(4,9,30,1,w[0]);p.rect(4,19,30,2,w[2]);p.rect(4,19,30,1,w[4]);
  for(const x of[1,34]){p.rect(x,8,3,28,w[2]);p.rect(x,8,1,28,w[4]);p.rect(x+2,8,1,28,w[0]);newel(p,x+2,22,19,w);newel(p,x+2,51,20,w);}}});

// ══ 15. THE MUSEUM ════════════════════════════════════════════
/** Brass queue post. (cx,y) = foot. */
function ropePost(p,cx,y,h=22){p.ell(cx,y-1.4,4,1.8,GOLD[1]);p.ell(cx-.4,y-2,3.6,1.4,GOLD[3]);p.rect(cx-1,y-h+4,3,h-5,GOLD[2]);p.rect(cx-1,y-h+4,1,h-5,GOLD[4]);p.rect(cx+1,y-h+4,1,h-5,GOLD[1]);p.rect(cx-2,y-h+4,5,2,GOLD[1]);p.ball(cx,y-h+2,2.4,2.4,GOLD);p.set(cx-1,y-h+1,'#ffffff');}
/** Velvet rope between two brass posts. Neighbours share a post, so a row of them just works.
 *  w = length in tiles (default 2). {w:1,h:3} runs away from you instead. */
fit('velvet_rope',{w:2,h:1,size:o=>o.h>1?[18,o.h*16+10]:[(o.w||2)*16+10,26],paint(p,o,s,f,H){const c=R(o.color||'#c83848');
  if(o.h>1){const n=Math.max(1,Math.round(o.h/2)),st=(H-24)/n;for(let k=0;k<=n;k++)ropePost(p,8,23+st*k);for(let k=0;k<n;k++){const y=9+st*k;for(let j=0;j<=st-6;j++){const u=j/(st-6),b=Math.sin(u*Math.PI)*3;p.rect(10+b,y+j,3,1,c[2]);p.set(10+b,y+j,c[4]);p.set(12+b,y+j,c[1]);}}return;}
  const W=(o.w||2)*16,n=Math.max(1,Math.round(W/32)),st=W/n;for(let k=0;k<n;k++){const a=4+st*k;for(let i=2;i<st-1;i++){const u=i/st,y=8+Math.round(Math.sin(u*Math.PI)*(st>20?6:3));p.rect(a+i,y,1,3,c[2]);p.set(a+i,y,i%4===0?'#ffffff':c[4]);p.set(a+i,y+2,c[1]);}}
  for(let k=0;k<=n;k++){const x=4+st*k;ropePost(p,x,24);p.rect(x-3,7,1,3,GOLD[3]);p.rect(x+3,7,1,3,GOLD[2]);}}});

/** A bag icon as a Px without its outline problems: 24×24. 'spoon' is the museum's own. */
const itemPx=id=>{const q=new Px(24,24);if(id==='spoon'||!ITEMART[id]){q.line(6,19,14,10,STEEL[3],2);q.line(5,19,13,10,STEEL[4]);q.ball(16,7.5,4,3.6,STEEL,{rot:-.8});q.ell(16.4,7.6,2.2,1.8,STEEL[2]);q.rect(14,5,2,1,'#ffffff');q.outline();}else ITEMART[id](q);return q;};
/** Glass case on a plinth (2×1). item:'bugnet' (or item_shown) shows that bag item on the cushion; without one it is The Spoon.
 *  gone:'flag' empties it once that flag is set. sign:'text' on the plate (up to 6 letters). color, cushion. */
fit('display_case',{w:2,h:1,size:[36,50],frames:8,fps:4,key:()=>'',light:{x:16,y:-26,r:24,c:'#fff0c0',a:.7},paint(p,o){
  const id=o.item_shown||(typeof o.item==='object'?o.item&&o.item.id:o.item)||'spoon',f=o.gone||(id==='bugnet'?'hasNet':''),out=f&&typeof G!=='undefined'&&G&&G.flags&&G.flags[f],r=R(o.color||WALNUT),c=R(o.cushion||'#b03858');if(f)WATCH.add(f);
  // plinth
  p.at(0,-2);box(p,1,32,34,4,14,r);p.rect(4,39,28,7,r[1]);p.rect(5,40,27,6,r[3]);p.rect(5,40,26,5,r[2]);p.rect(10,40,16,5,GOLD[2]);p.rect(10,40,16,1,GOLD[4]);p.rect(10,44,16,1,GOLD[1]);
  if(o.sign)words(p,o.sign,18,40,'#6a3c18',.5);else{p.rect(12,42,8,1,'#7a4a18');p.rect(21,42,3,1,'#7a4a18');}
  // back of the case, cushion, the thing itself
  p.rect(3,6,30,28,'#a8ccd8');p.rect(4,7,28,20,'#d4ecf2');p.rect(4,7,28,5,'#e8f8fc');
  p.ell(17.5,30.4,12.5,3.4,c[1]);p.ell(17.5,29.4,12.5,3.2,c[2]);p.ell(16.6,28.6,10.4,2.4,c[3]);for(const x of[5,30]){p.rect(x-1,29,2,2,GOLD[3]);p.set(x-1,31,GOLD[1]);}
  if(out){p.ell(17.5,28.8,8,1.6,c[1]);p.rect(13,24,10,6,'#fff8e4');p.rect(13,24,10,1,'#ffffff');p.rect(13,29,10,1,'#c8b890');p.rect(15,26,6,1,'#a05848');p.rect(15,27,4,1,'#a08868');}
  else{p.ell(18,29,7,1.6,c[1]);p.stamp(itemPx(id),6,6);}
  // brass edges
  p.rect(2,5,32,2,GOLD[2]);p.rect(2,5,32,1,GOLD[4]);p.rect(2,7,1,26,GOLD[3]);p.rect(33,7,1,26,GOLD[1]);p.rect(2,32,32,1,GOLD[1]);},
  shine(p,o,s,f){p.at(0,-2);p.rect(3,7,30,25,'#d8f8ff1c');glint(p,4,7,13,25,'#ffffff78',.1);glint(p,22,7,10,25,'#ffffff48',.1);const T=[[9,12],[26,18],[14,20],[24,10]][f>>1];if(!(f&1)){p.set(T[0],T[1],'#ffffff');p.set(T[0]-1,T[1],'#ffffffa0');p.set(T[0]+1,T[1],'#ffffffa0');p.set(T[0],T[1]-1,'#ffffffa0');p.set(T[0],T[1]+1,'#ffffffa0');}}});

/** EXHIBIT A (3×2): a shop dummy of you, asleep, drooling into a bucket. It stops wearing your cap once you have the net back
 *  (flag hasNet); cap:true / cap:false decides by hand. */
fit('exhibit_bed',{w:3,h:2,size:[56,54],frames:6,fps:3,light:{x:20,y:-20,r:40,c:'#fff0c0',a:.6},paint(p,o,s,f){WATCH.add('hasNet');
  const cap=o.cap!==undefined?o.cap:!(typeof G!=='undefined'&&G&&G.flags&&G.flags.hasNet),w=R(o.frame||OAK),c=R(o.blanket||'#4c88d8'),up=f>=1&&f<=3?1:0;
  // stage it stands on
  p.rect(1,38,54,14,'#8c3048');p.rect(1,38,54,1,'#d86878');p.rect(1,46,54,6,'#6a2440');p.rect(1,45,54,1,GOLD[2]);p.rect(1,46,54,1,GOLD[1]);for(let x=4;x<54;x+=6)p.set(x,49,GOLD[3]);
  // bed seen from its side: head end on the left
  p.rect(5,40,3,5,w[1]);p.rect(48,40,3,5,w[1]);p.rect(3,14,4,30,w[2]);p.rect(3,14,1,30,w[4]);p.rect(6,14,1,30,w[1]);p.rect(3,12,4,2,w[3]);p.ball(4.5,11,2.2,2.2,w);
  p.rect(48,24,4,20,w[2]);p.rect(48,24,1,20,w[4]);p.rect(51,24,1,20,w[1]);p.ball(49.5,23,2.2,2.2,w);
  p.rect(7,34,41,6,w[2]);p.rect(7,34,41,1,w[4]);p.rect(7,39,41,1,w[0]);
  p.rect(7,20,41,14,'#f6f2ea');p.rect(7,30,41,4,'#d4cce0');p.rect(7,30,41,1,'#ffffff');
  pillow(p,7,17,15,11);
  // blanket over a body that breathes by clockwork
  p.rect(20,23,4,8,'#e87060');for(const y of[24,27,30])p.rect(20,y,4,1,'#fbf4e4');
  p.poly([[23,21],[28,15-up],[37,15-up],[44,18],[48,20],[48,37],[23,37]],c[2]);p.poly([[23,20],[28,15-up],[37,15-up],[44,18],[47,20],[23,22]],c[4]);p.poly([[23,22],[47,20],[47,27],[23,28]],c[3]);
  for(let i=0;i<6;i++)for(let j=0;j<4;j++)if((i+j)&1)p.rect(24+i*4,20+j*4,4,4,j<1?c[3]:j<2?c[2]:c[1]);
  for(const[a,b]of[[28,21],[36,21],[44,21],[32,25],[40,25],[28,29],[36,29],[44,29]])p.rect(a+1,b,2,2,'#f8e8a8');p.rect(22,36,26,2,c[1]);p.rect(22,20,3,17,'#ffffff');p.rect(24,20,1,17,'#d8d0e4');
  // the dummy: plastic skin, painted-on lashes, mouth open
  const her=Chars.whoIs()==='girl',k=['#a86850','#d89878','#f4c49c','#ffdcb8','#fff0d8'],S={s:k[3],d:k[1],h:her?'#383a66':'#7a4424',H:her?'#5c60a0':'#a86838',o:her?'#24264a':'#58301c',p:'#f8a898',m:'#a03848',r:'#e03c30',R:'#f47860',q:'#a82830',w:'#f0a424'};
  const head=cap?['...rRRRrrr...','..rRRRrrrrrq.','.rRRwwwwrrrqq','.rRwwwwwwrrqq','qqrrwwwwrrrqq','.qqqqqqqqqqqq']:['..h..hhhh..h.','..hhHHhhhhhh.','.hHHHHhhhhhhh','.hHHhhhhhhhhh','hhhHhhhhhhhhh','.hhshhshhhshh'];
  if(her){head.splice(0,head.length,...(cap?head:['....hhhhhh...','..hhHHHhhhhh.','.hHHHHhhhhhhh','.hHHhhhhhhhhh','.hhHhhhhhhhhh','.hhhhhhhssshh']));   // the tail lies over the edge of the blanket, with its yellow band
    const l=[[21.5,17.5],[25,16.6],[27.6,19],[28,23],[31.5,27]];p.limb(l,2.9,1,'#1c1e3c');p.limb(l,2,.4,['#24264a','#2e3058','#383a66','#4a4e88','#5c60a0']);p.rect(19,14,4,6,'#1c1e3c');p.rect(20,15,2,4,'#f8c838');p.set(20,15,'#fff0a0');}
  p.sprite(8,11,[...head,'.hsssssssssh.','.hsosossososh','.hssossssossh','..ppssssssppd','..sssmmmsssd.','...ssmmmssd..','....ddddddd..'],S);
  // a jointed arm hangs out of the covers, price tag still on
  p.limb([[25,28],[24,33],[25,38]],1.8,1.5,k);p.rect(23,33,3,1,k[0]);p.rect(24,30,3,1,'#fbf4e4');p.ball(25,40,1.8,1.8,k);p.rect(28,38,6,4,'#fff8e0');p.line(26,38,28,39,'#c04848');p.rect(29,40,4,1,'#d04840');
  // the bucket under the drool
  p.poly([[9,41],[20,41],[19,51],[10,51]],STEEL[0]);p.poly([[10,41],[19,41],[18,50],[11,50]],STEEL[2]);p.rect(10,41,2,5,STEEL[4]);p.rect(17,41,2,5,STEEL[1]);p.ell(14.5,41,4.4,1.4,STEEL[4]);p.ell(14.5,41,3.4,.9,'#88d4f4');},
  shine(p,o,s,f){const b='#90dcff',L=[2,5,8,11,4,2][f];p.rect(12,22,2,2,b);p.rect(12,24,1,L,b);p.set(12,22,'#ffffff');if(f<4){p.rect(11,24+L,3,2,b);p.set(11,24+L,'#ffffff');}else{p.rect(11,f===4?37:40,2,3,b);p.set(11,f===4?37:40,'#ffffff');}if(f===5||f===0){p.set(9,38-f,'#c8f0ff');p.set(17,38,'#c8f0ff');}
    // cardboard Zs on strings, with a slow nod
    for(const[x,y,q,d]of[[22,8,5,0],[30,4,6,1],[40,1,7,2]]){const n=((f+d)%6)<3?0:1;p.rect(x+(q>>1),0,1,y+n,'#fff8e080');for(let j=0;j<q;j++)for(let i=0;i<q;i++){const on=j<1.5&&q>5?j<1||0:j===0||j===q-1||i===q-1-j;if(on||j===q-1||i===q-1-j){p.set(x+i+1,y+n+j+1,'#30244880');}}for(let j=0;j<q;j++)for(let i=0;i<q;i++)if(j===0||j===q-1||i===q-1-j||(q>5&&i===q-2-j&&i>=0))p.set(x+i,y+n+j,j===0?'#ffffff':'#ffe490');}}});

/** EXHIBIT C (wall, 2×1): two kids and a jar, in far too much frame. */
fit('exhibit_photo',{w:2,h:1,wall:true,size:[36,26],light:{x:16,y:-18,r:20,c:'#fff0c0',a:.6},paint(p){
  p.rect(1,3,34,18,GOLD[2]);p.rect(1,3,34,1,GOLD[4]);p.rect(1,3,1,18,GOLD[4]);p.rect(34,4,1,17,GOLD[1]);p.rect(1,20,34,1,GOLD[1]);for(const[x,y]of[[2,4],[32,4],[2,18],[32,18]]){p.rect(x-1,y-1,4,4,GOLD[3]);p.set(x,y,'#ffffff');p.set(x+1,y+1,GOLD[1]);}for(let x=7;x<30;x+=3){p.set(x,4,GOLD[1]);p.set(x,19,GOLD[1]);}
  p.rect(4,6,28,12,GOLD[0]);p.rect(5,7,26,11,'#b8e0ec');p.rect(5,7,26,3,'#d8f0f0');p.rect(5,14,26,4,'#8cc070');p.rect(24,7,3,2,'#ffffff');p.poly([[5,14],[9,11],[13,14]],'#78a878');p.poly([[22,14],[27,10],[31,14]],'#78a878');
  // you: red cap, enormous grin
  const her=Chars.whoIs()==='girl',skin=her?'#ecb68c':'#f6c8a0';
  if(her)p.sprite(5,7,['...rrrr...','..rrwwrr..','..rrrrrrr.','yhhssssh..','hhhsoso...','hh.sssss..','hh.sWWs...','h.tttttt..','.stwtwtts.','..tttttt..','..tttttt..'],{r:'#e03c30',w:'#f0a424',h:'#383a66',y:'#f8c838',s:skin,o:'#302038',W:'#ffffff',t:'#e87060'});
  else p.sprite(6,7,['..rrrr...','.rrwwrr..','.rrrrrrr.','.hssssh..','.hsoso...','..sssss..','..sWWs...','.tttttt..','stwtwtts.','.tttttt..','.tttttt..'],{r:'#e03c30',w:'#f0a424',h:'#7a4424',s:skin,o:'#302038',W:'#ffffff',t:'#e87060'});
  // Jesse: bowl cut, one eye shut, tongue out
  p.sprite(21,7,['..hhhhh..','.hhhhhhh.','.hhhhhhh.','.hssssshh','.hsossdh.','..sssss..','..ssPs...','.tttttt..','sttyyttts','.tttttt..','.tttttt..'],{h:'#2c2438',s:'#c88a5c',o:'#1c1420',d:'#6c4030',P:'#f07898',t:'#2cb0a4',y:'#f8d048'});
  // the jar between them, held up by both, with a small round somebody in a yellow hat
  rr(p,15,10,6,8,'#e4f8fc');p.rect(15,9,6,1,'#c89048');p.ell(17.6,16,1.8,1.3,'#7888a8');p.set(17,15,'#a8b8d0');p.rect(17,13,2,1,'#f8d030');p.set(16,12,'#f8d030');p.set(18,12,'#f8d030');p.set(15,11,'#ffffff');p.rect(14,15,1,2,skin);p.rect(21,15,1,2,'#c88a5c');
  // picture light and brass caption
  p.rect(16,1,4,2,GOLD[1]);p.rect(12,0,12,2,GOLD[2]);p.rect(12,0,12,1,GOLD[4]);p.rect(11,21,14,4,GOLD[3]);p.rect(11,21,14,1,GOLD[4]);p.rect(11,24,14,1,GOLD[1]);p.rect(13,22,10,1,'#7a4a18');},
  shine(p){for(let j=0;j<8;j++)p.rect(11-j,3+j,14+j*2,1,'#fff8c016');glint(p,6,8,24,9,'#ffffff58',.55);}});

/** Ticket booth (2×2): striped awning, bell, a roll of tickets, a lamp. sign:'TICKET', price:'5', color = stripes. Stand the seller below it or beside it. */
fit('ticket_booth',{w:2,h:2,size:[42,64],frames:8,fps:4,light:{x:16,y:-34,r:34,c:'#ffe0a0',a:.8},paint(p,o,s,f){const c=R(o.color||'#d84c48'),w=R(o.wood||'#e8c890'),d=R(WALNUT);
  p.rect(4,18,34,44,w[2]);p.rect(4,18,1,44,w[4]);p.rect(37,18,1,44,w[1]);
  // window: a warm little office
  p.rect(7,22,28,20,d[1]);p.rect(8,23,26,19,'#8c5848');p.rect(8,23,26,8,'#a87058');p.rect(8,23,26,2,'#5c3440');p.rect(20,25,1,3,'#5c3440');p.poly([[17,30],[19,27],[22,27],[24,30]],'#58a888');p.rect(17,30,7,1,'#fff4b0');p.rect(10,27,5,6,'#fff4dc');p.rect(11,28,3,1,'#d04840');p.rect(11,30,3,1,'#a08868');p.rect(28,26,5,7,'#fff4dc');p.rect(29,27,3,3,'#88c8e8');p.rect(29,31,3,1,'#a08868');
  // ledge with a brass bell and a roll of tickets
  p.rect(3,41,36,5,d[2]);p.rect(3,41,36,2,d[4]);p.rect(3,45,36,1,d[0]);
  p.ell(12,41,3.4,1,GOLD[1]);p.ball(12,39,3,2.6,GOLD,{spec:true});p.rect(12,35,1,1,GOLD[4]);p.ell(27,37,3.6,3.6,'#f0a8a8');p.ell(27,37,2.8,2.8,'#ffd8d0');p.ell(27,37,1,1,'#8c4050');for(let i=0;i<3;i++){p.rect(29,38+i*4,4,4,'#ffd8d0');p.rect(29,41+i*4,4,1,'#e08888');p.rect(30,39+i*4,2,1,'#d04840');}
  // boarded front with a price on it
  for(let x=5;x<37;x+=4)p.rect(x,47,1,13,w[1]);p.rect(4,60,34,2,w[1]);p.ell(18,54,7,5.4,c[1]);p.ell(17.6,53.4,7,5.4,c[2]);p.ring(17.6,53.4,6,4.4,'#fff4d8');words(p,String(o.price||5),18.4,51,'#ffffff',.5);
  // awning: eight stripes and a scalloped edge
  const A=(j,i)=>(i>>2)&1?(j<2?'#ffffff':j<9?'#fff4e0':'#d8c8c8'):(j<2?c[4]:j<9?c[2]:c[1]);for(let j=0;j<11;j++){const a=4-Math.round(j*.35),b=38+Math.round(j*.35);for(let x=a;x<b;x++)p.set(x,11+j,A(j,Math.floor((x-a)/(b-a)*36)));}
  for(let k=0;k<9;k++){const x=1+k*4.45;p.ell(x+2,22,2,2.4,(k&1)?'#e8d8d0':c[2]);p.ell(x+1.6,21.4,1.4,1.4,(k&1)?'#fff4e0':c[3]);}
  // sign with chasing bulbs
  p.rect(5,1,32,11,d[2]);p.rect(5,1,32,1,d[4]);p.rect(5,11,32,1,d[0]);p.rect(7,3,28,7,'#fff0c8');words(p,o.sign||'TICKET',21,4,'#c03840',.5);for(let i=0;i<8;i++){const l=(i+f)%4===0;p.rect(7+i*4,1,1,1,l?'#ffffff':'#f8c850');p.rect(7+i*4,11,1,1,(i+f)%4===2?'#ffffff':'#f8c850');}},
  shine(p,o,s,f){for(let j=0;j<10;j++)p.rect(17-j,31+j,7+j*2,1,'#fff0a020');p.line(9,38,16,24,'#ffffff40');p.line(11,38,18,24,'#ffffff40');}});

/** Spinning gift rack: postcards, mugs and tea towels, all with your sleeping face on. */
fit('gift_rack',{w:1,h:1,size:[28,50],frames:6,fps:3,paint(p,o,s,f){const her=Chars.whoIs()==='girl';
  p.ell(13.5,45,8,3,IRON[1]);p.ell(13,44.2,7.6,2.6,IRON[2]);p.ell(12,43.6,5,1.4,IRON[4]);p.rect(13,6,2,38,STEEL[2]);p.rect(13,6,1,38,STEEL[4]);
  const face=(x,y,W,bg)=>{if(W<3){p.rect(x,y,W,9,mix(bg,'#483060',.35));return;}p.rect(x,y,W,9,'#fffaf0');p.rect(x+1,y+1,W-2,7,bg);if(W>5){p.ell(x+W/2-.5,y+4.6,2,1.8,her?'#ecb68c':'#f6c8a0');p.rect(x+W/2-2,y+2,4,1,'#e03c30');if(her)p.rect(x+W/2-3,y+4,1,3,'#383a66');p.set(x+W/2-2,y+5,'#503020');p.set(x+W/2+1,y+5,'#503020');p.set(x+W/2+1,y+6,'#88d0f0');}},
    cup=(x,y,W,c)=>{const r=R(c);p.rect(x,y+1,Math.max(2,W-2),7,r[2]);p.rect(x,y+1,1,7,r[4]);p.rect(x,y+1,Math.max(2,W-2),1,r[4]);if(W>5){p.rect(x+W-2,y+3,2,1,r[1]);p.rect(x+W-1,y+4,1,2,r[1]);p.rect(x+W-2,y+6,2,1,r[1]);p.rect(x+1,y+3,3,3,'#fff4e0');}};
  const tier=(y,k)=>{const L=[];for(let i=0;i<6;i++){const a=(i+k*.5)/6*Math.PI*2+f/6*(Math.PI*2/3);L.push([Math.cos(a),Math.sin(a),i&1]);}L.sort((a,b)=>a[0]-b[0]);
    for(const[z,x,q]of L){const W=Math.max(2,Math.round(8*Math.abs(z)*.95)),cx=13.5+x*8.4-W/2,yy=y+z*1.4;if(z<0){p.rect(cx,yy,W,9,q?'#8878a0':'#a08c98');continue;}(k===1?cup:face)(cx,yy,W,k===1?(q?'#58a8d8':'#e8b048'):k===0?(q?'#88c8f0':'#f8d878'):(q?'#a8dca0':'#f0a8b8'));}
    p.ell(13.5,y+9,9,1.6,null);p.ring(13.5,y+9.4,9,2,STEEL[3]);};
  tier(29,2);tier(18,1);tier(7,0);
  p.rect(5,1,18,7,'#e05048');p.rect(5,1,18,1,'#f89888');p.rect(5,7,18,1,'#902c3c');words(p,o.sign||'GIFT',14,2,'#fff8e0',.5);}});

/** Donation box: coins, a button and one moth. sign:'SHH' */
fit('donation_box',{w:1,h:1,size:[20,36],paint(p,o){const w=R(o.color||WALNUT);
  p.rect(3,30,3,4,w[1]);p.rect(14,30,3,4,w[1]);box(p,2,23,16,3,8,w);
  p.rect(3,11,14,13,'#cdeaf2');p.rect(3,11,14,3,'#e8f8fc');p.rect(3,11,1,13,'#ffffff');p.rect(16,12,1,12,'#98c0d0');
  for(const[x,y,c]of[[5,22,2],[9,22,3],[13,22,2],[7,20,3],[11,20,2],[15,21,3]]){p.ell(x,y,1.9,1.4,GOLD[c-1]);p.ell(x,y-.6,1.9,1.1,GOLD[c]);p.set(x-1,y-1,GOLD[4]);}p.rect(12,18,2,2,'#4888d0');critter(p,'moth',5,14);
  p.rect(2,9,16,3,w[3]);p.rect(2,9,16,1,w[4]);p.rect(2,11,16,1,w[0]);p.rect(7,9,6,1,'#241830');
  p.rect(2,0,16,9,'#fff8e4');p.rect(2,0,16,1,'#ffffff');p.rect(2,8,16,1,'#d8c098');if(o.sign)words(p,o.sign,10,2,'#c84848',.5);else p.sprite(6,2,['.PP.pp.','PPppppp','ppppppp','.ppppp.','..ppp..','...p...'],{p:'#e85068',P:'#ffb0bc'});},
  shine(p){p.line(5,13,5,19,'#ffffff');p.line(12,14,9,20,'#ffffff70');}});

// ══ 16. THE CAFÉ ══════════════════════════════════════════════
const MARBLE=['#a8a0b4','#c8c0cc','#e4dee6','#f4f0f2','#ffffff'];
/** Café counter front and marble top, the same heights as 'counter' so the two line up. */
function barBase(p,x,w,H,r){const y=H-28;p.rect(x,y+6,w,10,MARBLE[3]);p.rect(x,y+6,w,1,MARBLE[4]);p.rect(x,y+6,1,10,MARBLE[4]);p.rect(x+w-1,y+7,1,9,MARBLE[2]);for(let i=0;i<w/13;i++){const a=x+3+i*13,b=y+8+(i*5)%5;if(a+7<x+w)p.path([[a,b],[a+3,b+1],[a+6,b]],MARBLE[2]);}
  p.rect(x,y+14,w,1,MARBLE[4]);p.rect(x,y+15,w,1,MARBLE[1]);p.rect(x,y+16,w,1,r[0]);p.rect(x,y+17,w,10,r[2]);p.rect(x,y+17,w,1,r[0]);for(let i=0;i<w;i+=4){p.rect(x+i,y+18,1,8,r[1]);p.rect(x+i+1,y+18,1,8,r[3]);}p.rect(x,y+24,w,1,GOLD[2]);p.rect(x,y+25,w,1,GOLD[1]);for(let i=3;i<w;i+=10)p.rect(x+i,y+24,2,1,GOLD[4]);p.rect(x,y+26,w,1,r[0]);return y;}
const cup=(p,x,y,c='#f4f0ea')=>{const w=c==='#f4f0ea',q=w?WHITE:R(c),d=w?R('#6ca8d8'):q;p.ell(x+2.4,y+4,3.8,1.2,MARBLE[0]);p.ell(x+2,y+3.4,3.4,1.2,d[1]);p.ell(x+2,y+3,3.4,1,d[w?3:4]);p.rect(x,y,5,3,q[3]);p.rect(x,y,1,3,q[4]);p.rect(x+4,y+1,1,2,q[1]);p.rect(x+5,y+1,1,1,q[2]);p.rect(x,y,5,1,q[4]);p.rect(x+1,y,3,1,'#7a4828');};
/** Espresso bar (4×1): machine with a brass beetle on the dome, tip jar, cake under glass. You talk across it;
 *  stand the barista behind the 3rd tile. color = wood, machine = enamel. */
fit('espresso_bar',{w:4,h:1,counter:true,size:[68,54],frames:6,fps:5,light:{x:18,y:-30,r:28,c:'#ffd8a0',a:.7},paint(p,o,s,f,H){const r=R(o.color||WALNUT),m=R(o.machine||'#c83c40'),y=barBase(p,1,66,H,r);
  // the machine: chrome shoulders, red enamel, brass dome
  p.rect(5,y+8,28,3,IRON[1]);p.rect(5,y+8,28,1,IRON[3]);p.rect(4,y-9,30,7,m[2]);p.rect(4,y-9,30,1,m[4]);p.rect(4,y-9,1,7,m[3]);p.rect(33,y-9,1,7,m[1]);p.rect(4,y-3,30,1,m[0]);
  p.rect(6,y-2,26,10,STEEL[1]);p.rect(6,y-2,26,1,STEEL[0]);p.rect(8,y,22,6,STEEL[2]);p.rect(8,y,22,1,STEEL[3]);p.rect(4,y-2,2,11,m[2]);p.rect(4,y-2,1,11,m[4]);p.rect(32,y-2,2,11,m[1]);
  p.rect(6,y-11,26,2,STEEL[3]);p.rect(6,y-11,26,1,STEEL[4]);p.ball(19,y-13,6.4,5,GOLD);p.rect(12,y-11,14,1,GOLD[1]);p.rect(15,y-16,2,2,'#ffffff');critter(p,'beetle',16,y-21);p.rect(16,y-22,1,1,GOLD[3]);
  for(const[x,c]of[[6,'#f4f0ea'],[27,'#58a8d8'],[10,'#f8d048']]){const q=c==='#f4f0ea'?WHITE:R(c);p.rect(x,y-14,4,3,q[2]);p.rect(x,y-14,4,1,q[4]);p.rect(x+3,y-13,1,2,q[1]);}
  p.ell(12,y-6,2.2,2,'#fff8e8');p.line(12,y-6,[13,13,14,14,13,13][f],y-7,'#c03030');words(p,'BUZZ',17,y-8,'#ffe8b0');
  for(const x of[10,22]){p.rect(x,y-1,6,2,STEEL[4]);p.rect(x+1,y+1,4,2,IRON[2]);p.rect(x+2,y+3,1,1,IRON[1]);p.rect(x-1,y+2,2,1,'#3c2420');}
  for(const x of[10,22])cup(p,x,y+5);if(f<4){p.rect(12,y+3+(f&1),1,2,'#6a3c20');p.rect(24,y+3+((f+1)&1),1,2,'#6a3c20');}
  p.path([[30,y],[31,y+4],[30,y+7]],STEEL[4]);
  // what you came for, and the tip jar
  cup(p,39,y+9,'#f8d048');p.rect(47,y+13,8,1,MARBLE[1]);jar(p,47,y+4,7,9,{lid:'#c89048'});p.rect(48,y+10,5,2,GOLD[2]);p.set(49,y+9,GOLD[4]);p.set(51,y+9,GOLD[3]);p.rect(48,y+6,5,2,'#fff4d8');p.rect(49,y+7,3,1,'#d04840');
  // cake under a glass dome
  {const Y=y+4;p.at(-3,0);p.ell(60,Y+6.6,5,1.6,MARBLE[1]);p.rect(59,Y+4,2,2,'#78b0d0');p.ell(59.5,Y+3.6,5.4,1.6,'#58a0c8');p.ell(59.5,Y+3,5.4,1.4,'#a8d8f0');p.rect(56,Y-1,7,4,'#7c4830');p.rect(56,Y-1,7,1,'#f8a8b8');p.rect(56,Y+1,7,1,'#f8d8b0');p.set(57,Y-2,'#e03848');p.set(60,Y-2,'#e03848');p.at();}},
  shine(p,o,s,f,H){const y=H-28;steam(p,12,y-14,f%4,2);steam(p,40,y+6,(f+1)%4,2);const Y=y+4;p.at(-3,0);p.ell(59.5,Y-1.6,5,5,'#e0f6ff48');p.ring(59.5,Y-1.6,5,5,'#ffffff70');p.curve(55,Y,55,Y-6,59,Y-6,'#ffffff');p.rect(58,Y-8,3,1,GOLD[3]);p.rect(59,Y-7,1,1,GOLD[2]);;p.at();}});
/** Glass pastry case (2×1). Also a counter you talk across. */
fit('pastry_case',{w:2,h:1,counter:true,size:[36,44],light:{x:16,y:-20,r:28,c:'#ffe4a8',a:.8},paint(p,o,s,f,H){const r=R(o.color||WALNUT),y=H-39;
  p.rect(1,y+3,34,28,'#5c3c48');p.rect(3,y+7,30,22,'#f8dca8');p.rect(3,y+7,30,3,'#fff4cc');
  const shelf=v=>{p.rect(3,v,30,2,'#d8f0f4');p.rect(3,v,30,1,'#ffffff');p.rect(3,v+2,30,1,'#d8ac78');};shelf(y+17);
  const croissant=(x,v)=>{p.ball(x+3.5,v-2,3.6,2.4,'#e8a040');for(const a of[2,4])p.line(x+a,v-4,x+a+1,v-1,'#a85c20');p.set(x,v-1,'#a85c20');p.set(x+7,v-1,'#a85c20');p.set(x+2,v-4,'#ffe0a0');},
    donut=(x,v,c)=>{p.ell(x+3,v-2.4,3,2.4,'#d89850');p.ell(x+3,v-3,3,1.9,c);p.rect(x+2,v-3,2,1,'#a06838');p.set(x+1,v-4,'#ffffff');p.set(x+5,v-3,'#58a8e0');p.set(x+4,v-4,'#f8d048');},
    cake=(x,v,c,t)=>{p.rect(x,v-6,6,6,c);p.rect(x,v-6,6,2,t);p.rect(x,v-3,6,1,'#fff4e0');p.rect(x+5,v-5,1,5,mix(c,'#40203c',.35));p.rect(x+2,v-8,2,2,'#e03848');p.set(x+2,v-8,'#ffa0a8');};
  croissant(3,y+17);croissant(11,y+17);cake(20,y+17,'#7c4830','#f8b0c0');cake(27,y+17,'#f0d080','#ffffff');
  donut(3,y+28,'#f088a8');donut(10,y+28,'#7c4428');donut(17,y+28,'#f8f0e0');p.rect(24,y+24,9,4,'#c87838');p.rect(24,y+24,9,1,'#5c3020');p.rect(26,y+24,1,1,'#ffffff');p.rect(29,y+24,1,1,'#ffffff');p.rect(24,y+27,9,1,'#fff0d0');
  for(const x of[6,14,22,28]){p.rect(x,y+18,4,2,'#ffffff');p.rect(x+1,y+19,2,1,'#d04840');}
  face(p,1,y,34,4,MARBLE,false);p.rect(1,y+4,34,1,GOLD[2]);p.rect(1,y+5,1,24,GOLD[3]);p.rect(34,y+5,1,24,GOLD[1]);p.rect(1,y+29,34,1,GOLD[3]);p.rect(1,y+30,34,1,GOLD[1]);
  p.rect(1,y+31,34,7,r[2]);p.rect(1,y+31,34,1,r[1]);for(let i=0;i<34;i+=4){p.rect(1+i,y+32,1,5,r[1]);p.rect(2+i,y+32,1,5,r[3]);}p.rect(1,y+35,34,1,GOLD[2]);p.rect(1,y+37,34,1,r[0]);
  // a plate on top, for grown-ups to pretend not to look at
  p.ell(27,y,5,1.6,'#ffffff');for(const[a,c]of[[24,'#f8a0c0'],[27,'#a8e0a0'],[30,'#f8d870']]){p.ell(a,y-1.4,1.6,1.2,c);p.rect(a-1,y-1,3,1,'#fff8e8');}},
  shine(p,o,s,f,H){const y=H-39;glint(p,3,y+6,16,23,'#ffffff80',.15);glint(p,20,y+6,13,23,'#ffffff48',.2);}});
/** Coffee machine. sign up to 4 letters. */
fit('vending_coffee',{w:1,h:1,size:[26,50],frames:4,fps:4,light:{x:8,y:-30,r:34,c:'#ffc890',a:.9},paint(p,o,s,f){const c=R(o.color||'#b83c40');
  rr(p,2,2,22,46,c[2]);p.rect(3,2,20,1,c[4]);p.rect(2,3,1,43,c[4]);p.rect(3,3,1,43,c[3]);p.rect(21,3,2,44,c[1]);p.rect(4,47,3,2,IRON[1]);p.rect(19,47,3,2,IRON[1]);
  // lit panel: one enormous cup
  p.rect(4,4,17,8,'#40182c');words(p,o.sign||'HOT',13,5.5,f===3?'#ffffff':'#ffe070',.5);
  p.rect(4,12,17,16,'#f8b848');p.rect(4,12,17,1,'#ffe8a0');p.rect(4,12,17,5,'#fcd070');p.ell(12,25,6.4,1.8,'#ffffff');p.poly([[7,18],[17,18],[15.6,25],[8.4,25]],'#ffffff');p.rect(8,18,8,1,'#7a4424');p.rect(15,19,1,5,'#c8c0d8');p.path([[17,20],[19,20],[19,22],[16,23]],'#ffffff');p.rect(9,20,1,4,'#ffffff');p.rect(10,21,3,2,'#d84c48');
  // buttons and coin slot
  p.rect(4,29,17,1,c[0]);for(let i=0;i<4;i++){p.rect(5+i*3,31,2,2,['#f8f0d8','#a8d8f0','#f8d048','#a8e0a0'][i]);if(i===f)p.rect(5+i*3,31,2,2,'#ffffff');}p.rect(18,30,3,5,STEEL[2]);p.rect(19,31,1,3,IRON[0]);
  // the hatch, with a cup in it
  p.rect(5,35,12,10,IRON[0]);p.rect(5,35,12,1,IRON[2]);p.rect(8,36,5,1,STEEL[2]);p.rect(8,39,5,5,'#ffffff');p.rect(12,40,1,4,'#c0c4d8');p.rect(8,41,5,1,'#d84c48');p.rect(8,39,5,1,'#7a4424');p.rect(5,44,12,1,STEEL[1]);if(f<2)p.rect(10,37,1,2,'#8a5028');},
  shine(p,o,s,f){for(let k=0;k<3;k++)for(let j=0;j<4;j++){const u=9+k*3+Math.round(Math.sin((j+f)*Math.PI/2+k)*.8);p.set(u,17-j,'#ffffff'+['d8','b0','80','50'][j]);}p.line(4,26,9,12,'#ffffff40');p.line(5,27,11,12,'#ffffff40');}});
/** Bistro table with two stools (2×2). The top row is the two seats: walk on, or put people there facing down or each other.
 *  The table is drawn over their knees. set:0-2 for coffee and cake, candle, chess. */
const CAFE_RAIL=[23,36];
fit('cafe_table',{w:2,h:2,solid:['..','##'],zoff:32,variants:3,size:[38,46],light:{x:16,y:-22,r:22,c:'#ffd8a0',a:.5},paint(p,o,s){const v=o.set===undefined?s%3:o.set,r=R(o.color||WALNUT),c=R(o.cushion||['#d85c50','#48a090','#e0a040'][s%3]);
  for(const x of[11,27]){for(const d of[-4,4])p.line(x+d*.6,20,x+d,29,IRON[2],1);p.rect(x,18,1,9,IRON[1]);p.ell(x,18,6,3,c[1]);p.ell(x,16.6,6,2.9,c[2]);p.ell(x-.6,16,5,2.2,c[3]);p.rect(x-3,15,3,1,c[4]);}
  // iron pedestal
  p.ell(18.5,42.6,8,2.4,IRON[1]);p.ell(18.2,42,7.6,2,IRON[2]);p.ell(17,41.6,5,1,IRON[4]);p.rect(17,32,4,10,IRON[2]);p.rect(17,32,1,10,IRON[4]);p.rect(20,32,1,10,IRON[1]);
  // marble top with a brass band
  p.ell(18.5,30.6,16,6.4,r[0]);p.ell(18.5,29.8,16,6.4,GOLD[2]);p.ell(18.5,29,16,6.2,GOLD[3]);p.ell(18.5,28.4,15.4,5.8,MARBLE[3]);p.curve(5,27,10,23,18,22.8,'#ffffff');p.path([[8,30],[12,31],[15,30]],MARBLE[2]);p.path([[24,26],[27,25],[30,27]],MARBLE[2]);
  if(v===0){cup(p,8,27);cup(p,24,28,'#58a8d8');p.ell(18.5,27.6,4.4,1.6,'#ffffff');p.rect(16,23,5,4,'#7c4830');p.rect(16,23,5,1,'#f8b0c0');p.rect(16,25,5,1,'#fff0d8');p.set(18,22,'#e03848');}
  else if(v===1){cup(p,9,28,'#e8a0b0');cup(p,24,27);p.rect(17,21,3,7,'#fff4e0');p.rect(17,21,1,7,'#ffffff');p.rect(16,27,5,2,GOLD[2]);p.set(18,19,'#f88828');p.set(18,18,'#ffe070');p.set(18,20,'#fff8c0');}
  else{p.poly([[12,25],[25,25],[27,31],[10,31]],'#f0dcb0');for(let j=0;j<3;j++)for(let i=0;i<7;i++)if((i+j)&1)p.rect(11+i*2+(j<1?1:0),25+j*2,2,2,'#9c5c38');for(const[x,y,k]of[[13,25,0],[17,24,0],[22,26,1],[20,29,1]]){p.rect(x,y-2,2,3,k?'#38304c':'#ffffff');p.set(x,y-3,k?'#6c6088':'#ffffff');}cup(p,28,27);}}});
Object.assign(OBJ.cafe_table,{over:railOver(OBJ.cafe_table,...CAFE_RAIL)});

// ══ 17. THE CABIN ═════════════════════════════════════════════
/** Wood stove with a kettle on and a stack of logs beside it (2×1, against the back wall; the pipe goes into the wall). */
fit('stove_wood',{w:2,h:1,size:[38,44],frames:4,fps:6,light:{x:9,y:-10,r:58,c:'#ffb060',flicker:true},paint(p,o,s,f){const k=IRON,w=R('#b87840');
  // pipe and its elbow
  p.at(0,-6);p.rect(9,9,6,16,k[2]);p.rect(9,9,2,16,k[4]);p.rect(14,9,1,16,k[0]);p.rect(8,15,8,1,k[1]);p.rect(8,14,8,1,k[4]);p.rect(7,7,10,7,k[1]);p.rect(8,7,8,7,k[2]);p.rect(8,7,8,1,k[4]);p.rect(8,7,1,7,k[4]);p.rect(15,8,1,6,k[0]);p.ell(11.5,10.4,2,2,k[1]);p.ell(11.5,10.6,1.2,1.2,k[0]);
  // hearth slab
  p.rect(1,43,24,5,'#a89ca4');p.rect(1,43,24,1,'#d0c4c8');p.rect(1,47,24,1,'#6c6478');p.rect(9,44,1,3,'#8c808c');p.rect(18,44,1,3,'#8c808c');
  // body
  for(const x of[4,18]){p.rect(x,40,3,5,k[1]);p.rect(x-1,44,5,1,k[1]);}
  face(p,2,22,21,5,k,false);p.rect(2,27,21,1,k[4]);p.rect(3,28,19,13,k[2]);p.rect(3,28,1,13,k[3]);p.rect(21,28,1,13,k[0]);p.rect(3,40,19,1,k[0]);p.rect(2,41,21,1,k[3]);
  p.rect(6,29,13,10,k[0]);p.rect(7,30,11,8,'#48182c');fire(p,12.4,37,5,7,f);p.rect(7,37,11,1,'#f8c048');for(const x of[9,12,15])p.rect(x,30,1,8,k[1]);p.rect(6,29,13,1,k[3]);p.rect(18,33,2,3,GOLD[2]);p.set(18,33,GOLD[4]);
  // kettle
  const c=R('#4c90b8');p.ball(7.4,20,4,3.6,c,{spec:true});p.rect(4,22,7,1,c[1]);p.path([[11,21],[13,18]],c[2],1.6);p.curve(3.4,18,7.4,9,11.4,18,'#e8a860');p.rect(6,16,3,1,c[4]);p.set(7,15,GOLD[3]);
  // log pile, one of them a home
  const log=(x,y,q=4)=>{p.ell(x,y,q,q-.2,w[0]);p.ell(x-.3,y-.4,q-.6,q-.8,'#f0cc90');p.ring(x-.3,y-.4,q-2.1,q-2.2,'#c89050');p.set(x,y,'#a06830');};
  for(const[x,y]of[[27.4,43],[33.6,43.2],[30.6,37.4],[27,32],[33.4,31.6],[30,26]])log(x,y);p.rect(25,46,12,2,w[1]);
  critter(p,'beetle',27,16);const g=R('#68a848');p.rect(24,33.4,3,1,g[3]);p.rect(35,46,2,1,g[2]);},
  shine(p,o,s,f){p.at(0,-6);steam(p,14,15,f,1);for(let i=0;i<7;i++)if((i+f)&1)p.set(6+i*2,42,'#ffb06070');}});
/** Hunting trophy (wall): a branch. */
fit('antlers',{w:1,h:1,wall:true,size:[42,28],paint(p,o){p.at(0,2);const w=R(o.color||WALNUT),b=['#5c3424','#8c5834','#b87c48','#dca868','#f8d898'];
  const L=(pts,a,z)=>p.limb(pts,a,z,b);for(const m of[0,1]){const X=x=>m?41-x:x;L([[X(18),12],[X(12),11],[X(7),7],[X(5),1.6]],2,1);L([[X(12),11],[X(12),5.6],[X(14),2]],1.5,.8);if(!m)L([[7,8],[2,8]],1.2,.7);else L([[34,7],[39,9.6]],1.2,.7);}
  p.ell(3,5,0,0,null);for(const[x,y,d]of[[14,1,1],[39,8,1]]){const g=R('#68b048');p.poly([[x,y],[x+2,y-1],[x+4,y+1],[x+2,y+3]],g[2]);p.line(x,y,x+3,y+1,g[4]);}p.set(9,9,b[0]);p.set(31,10,b[0]);
  p.poly([[14,6],[28,6],[28,15],[21,23],[14,15]],w[1]);p.poly([[15,7],[27,7],[27,15],[21,21],[15,15]],w[2]);p.rect(14,6,14,1,w[4]);p.rect(14,6,1,9,w[3]);p.poly([[16,8],[26,8],[26,14],[21,19],[16,14]],w[3]);
  p.ball(21,11.5,3,2.8,b);p.ell(20.6,11.2,1.6,1.4,b[3]);p.set(20.6,11,b[1]);p.rect(18,16,7,3,GOLD[3]);p.rect(18,16,7,1,GOLD[4]);p.rect(19,17,5,1,'#7a4a18');}});
/** Big map on a table (2×2): paths, pond, pins, and every tree labelled. */
fit('map_table',{w:2,h:2,size:[38,46],light:{x:16,y:-24,r:26,c:'#ffd890',a:.5},paint(p,o){const r=R(o.color||'#a86838');table(p,1,9,36,23,11,r);p.rect(4,38,30,2,r[1]);p.rect(4,38,30,1,r[3]);trim(p,1,9,36,26);
  // rolled spares on the lower rail
  for(const[x,c]of[[8,'#d85c50'],[17,'#58a0c8']]){p.rect(x,34,8,4,'#f0dcb0');p.rect(x,34,8,1,'#fff8e0');p.rect(x+3,34,2,4,c);p.ell(x+8,35.6,1,1.6,'#c8a870');}
  // the map hangs over the front edge and curls
  p.rect(5,11,28,24,mix(r[1],r[2],.3));p.rect(4,10,28,23,'#f4e4b4');p.rect(4,10,28,1,'#fffbe0');p.rect(4,10,1,23,'#fff4d0');p.rect(31,11,1,22,'#d0b478');p.rect(4,32,28,2,'#e0c890');p.rect(4,34,28,1,'#b89458');p.set(4,10,null);p.poly([[27,10],[32,10],[32,14]],r[3]);p.poly([[27,10],[32,14],[28,14]],'#fffbe0');p.line(27,10,32,14,'#c8a868');
  p.ell(11,26,5,2.6,'#68b0d8');p.ell(10.4,25.6,4,1.7,'#98d8f0');p.path([[15,26],[20,24],[22,20],[27,18],[31,18]],'#68b0d8');
  for(const[x,y]of[[8,14],[12,13],[17,14],[7,19],[13,18],[27,24],[24,28],[29,29]]){p.rect(x+1,y+3,1,2,'#8a5838');p.ball(x+1.4,y+1,1.9,1.9,'#58a048');p.rect(x-1,y+5,5,1,'#b09058');}
  p.path([[7,30],[13,30],[17,27],[18,22],[22,16],[24,13]].map(([a,b])=>[a,b]),'#d84840');for(const[a,b]of[[9,30],[12,30],[15,28],[18,25],[18,21],[21,17],[23,14]])p.set(a,b,'#f4e4b4');p.line(23,11,26,14,'#c02838');p.line(26,11,23,14,'#c02838');
  // compass, mug of tea, magnifying glass
  p.ball(32.6,28,3,2.6,GOLD);p.ell(32.4,27.4,1.9,1.5,'#fffaf0');p.line(32,27,33,26,'#d84040');p.set(31,28,'#4060a0');mug(p,1,9,'#5c9c68');p.ring(20,30,2.6,2,GOLD[2]);p.ell(20,30,1.6,1.1,'#d8f4fc');p.line(22,31,26,33,'#7a4830',1.6);
  p.rect(17,19,1,3,STEEL[2]);p.rect(16,17,3,2,'#4888d8');p.set(16,17,'#a8d8f8');},
  shine(p){steam(p,3,7,1,1);}});
/** Boots by the door, some of them quite old. One is inhabited. */
fit('boots_pile',{w:1,h:1,size:[26,26],variants:2,paint(p,o,s){
  // slatted tray
  p.rect(2,19,22,5,'#8c5c38');p.rect(2,19,22,1,'#d09c60');p.rect(2,23,22,1,'#5c3828');for(let x=5;x<24;x+=5)p.rect(x,20,1,3,'#5c3828');
  const boot=(x,y,c,h,flip,cuff,lace)=>{const r=R(c),X=(a,w)=>flip?x-a-w+1:x+a;p.rect(X(0,5),y-h,5,h-1,r[2]);p.rect(X(flip?4:0,1),y-h,1,h-1,r[4]);p.rect(X(flip?0:4,1),y-h,1,h-4,r[1]);p.rect(X(1,8),y-5,8,3,r[2]);p.rect(X(4,4),y-6,4,1,r[3]);p.rect(X(5,3),y-5,3,1,r[4]);p.rect(X(0,9),y-2,9,2,r[0]);p.rect(X(0,9),y-2,9,1,'#3c2c34');p.rect(X(0,5),y-h,5,2,cuff||r[4]);p.rect(X(1,3),y-h,3,1,'#281c28');if(lace)for(let j=0;j<3;j++)p.rect(X(3,2),y-h+3+j*2,2,1,lace);};
  // a mushroom has moved into the wellington
  const g=R('#e87858');p.rect(17,3,2,5,'#f8ecd8');p.rect(18,3,1,5,'#d0b8a8');p.ball(17.6,2.8,4,2.6,g);p.rect(15,2,2,1,'#ffffff');p.set(19,3,'#ffffff');
  boot(3,17,'#a86840',13,false,'#e8c89c','#f8e8c0');boot(20,18,s?'#e0b030':'#50a068',12,true);
  // one lying down with its sole to us, sock still in
  const m=R('#c04c48');p.rect(5,17,10,6,m[2]);p.rect(5,17,10,1,m[4]);p.rect(5,22,10,1,m[1]);p.rect(15,14,4,9,m[2]);p.rect(15,14,3,1,m[4]);p.rect(18,14,2,9,'#3c2c34');p.rect(18,14,1,9,m[0]);p.rect(4,17,2,6,'#281c28');p.rect(2,18,3,4,'#f4ecd8');p.rect(2,19,3,1,'#5890d0');p.rect(2,21,3,1,'#5890d0');p.rect(8,19,4,1,m[3]);
  p.rect(21,20,3,1,'#5c9c48');}});

// ══ 18. THE BUG DOME ══════════════════════════════════════════
/** Wrestling ring (9×7). Flat, so people always stand on it; only the edge is solid, with steps at the bottom middle (5th tile).
 *  Inside is 7×5 tiles. The near ropes are drawn over whoever is inside. color = skirt, mat, ropes:[top,middle,bottom], sign:[left,right]. */
const RING_W=148,RING_H=116;
const ringRopes=o=>o.ropes||['#e84858','#f8f4f0','#4878e0'];
/** Padded corner post, h tall, foot at y. */
function cornerPost(p,x,y,h,c){const r=R(c);p.rect(x-1,y-h,4,h,STEEL[1]);p.rect(x-1,y-h,1,h,STEEL[3]);p.rect(x-2,y-h+2,6,h-4,r[2]);p.rect(x-2,y-h+2,1,h-4,r[4]);p.rect(x+3,y-h+2,1,h-4,r[1]);for(let j=h-7;j>0;j-=5)p.rect(x-2,y-j,6,1,r[0]);p.ball(x+.5,y-h,2.2,2,GOLD);}
function rope(p,x0,x1,y,c,sag=0){const r=R(c);for(let x=x0;x<=x1;x++){const u=(x-x0)/(x1-x0||1),v=y+Math.round(Math.sin(u*Math.PI)*sag);p.set(x,v,r[3]);p.set(x,v+1,r[1]);if((x-x0)%9===2)p.set(x,v,r[4]);}}
function ringFront(p,o){const C=ringRopes(o),y=97;for(let i=0;i<3;i++){rope(p,11,59,y-15+i*5,C[i]);rope(p,89,137,y-15+i*5,C[i]);}
  for(const x of[59,88]){p.rect(x,y-16,2,17,STEEL[2]);p.rect(x,y-16,1,17,STEEL[4]);for(let i=0;i<3;i++)p.rect(x-1,y-16+i*5,4,3,GOLD[2+(i===0)]);}
  cornerPost(p,9,y+2,21,C[0]);cornerPost(p,137,y+2,21,C[2]);p.outline('auto',{k:.3});}
const ringDef=fit('ring',{w:9,h:7,flat:true,solid:['#########','#.......#','#.......#','#.......#','#.......#','#.......#','####.####'],size:[RING_W,RING_H],light:[{x:72,y:-60,r:92,c:'#fff4e0',a:.95}],line:false,shadow:false,paint(p,o){
  const C=ringRopes(o),m=R(o.mat||'#e4dccc'),a=R(o.color||'#6c3ca8');
  p.rect(3,14,142,101,'#1c164050');
  // mat with a painted border and the champion's emblem
  p.rect(4,15,140,84,m[1]);p.rect(5,15,138,83,m[3]);p.rect(5,15,138,1,m[4]);p.rect(5,15,1,83,m[4]);p.rect(142,16,1,82,m[2]);p.rect(9,19,130,75,R(C[2])[2]);p.rect(11,21,126,71,mix(m[3],m[4],.4));p.rect(11,21,126,1,m[2]);p.rect(11,21,1,71,m[2]);
  for(let x=5;x<142;x+=35)p.rect(x,15,1,83,mix(m[3],m[2],.35));p.rect(5,56,138,1,mix(m[3],m[2],.35));
  const e=mix(m[3],m[2],.55),E=mix(m[2],a[2],.32),d=mix(m[2],a[1],.5);p.ell(73.5,56,40,31,e);p.ell(73.5,56,37.6,29,mix(m[3],m[4],.4));p.ring(73.5,56,35,27,E);
  // Hercules beetle from above: legs, wing cases, thorax, the two horns
  for(const q of[-1,1]){const X=v=>73.5+q*v;p.path([[X(9),50],[X(19),44],[X(23),36]],E,2);p.path([[X(11),58],[X(23),58],[X(29),52]],E,2);p.path([[X(9),66],[X(20),71],[X(24),79]],E,2);}
  p.ell(73.5,62,12,15,E);p.ell(73.5,47,10,6.4,d);p.rect(73,49,1,27,mix(m[3],m[4],.4));p.path([[70,44],[69,37],[73.5,29]],d,4);p.path([[77,44],[79,39],[76.6,34]],E,3);p.rect(67,51,14,1,mix(m[3],m[4],.4));for(const[x,y]of[[67,58],[79,62],[68,68]])p.ell(x,y,1.4,1.4,d);
  // far ropes and posts
  for(let i=0;i<3;i++){rope(p,11,137,3+i*5,C[i]);}
  for(const[x,s]of[[10,-1],[137,1]])for(let i=0;i<3;i++){const r=R(C[i]),u=x+s*(2-i*2)+(s<0?2:-2);for(let y=4+i*5;y<84+i*5;y++){p.set(u,y,r[s<0?4:3]);p.set(u+1,y,r[1]);}}
  cornerPost(p,9,20,19,C[2]);cornerPost(p,137,20,19,C[0]);
  // skirt, with pleats, stars and lettering
  p.rect(4,98,140,1,'#ffffff');p.rect(4,99,140,16,a[2]);p.rect(4,99,140,2,a[1]);p.rect(4,113,140,2,a[0]);p.rect(4,99,1,16,a[3]);p.rect(143,99,1,16,a[0]);for(let x=8;x<142;x+=7){p.rect(x,101,1,12,a[1]);p.rect(x+1,101,1,12,a[3]);}p.rect(4,111,140,1,GOLD[2]);
  const S=o.sign||['BUG','DOME'],big=(s,cx,y)=>{const q=new Px(s.length*4,5);words(q,s,0,0,'#fff');const x0=Math.round(cx-(s.length*4-1));for(const[dx,dy,c]of[[1,1,a[0]],[0,0,'#ffe070']])for(let j=0;j<5;j++)for(let i=0;i<q.w;i++)if(q.d[j*q.w+i])p.rect(x0+i*2+dx,y+j*2+dy,2,2,j===0&&!dx?'#fff8d0':c);};
  p.rect(16,99,40,13,a[1]);big(S[0],36,100);p.rect(92,99,40,13,a[1]);big(S[1],112,100);
  // steps up through the gap
  for(let i=0;i<3;i++){const y=98+i*5.6|0,w=22+i*2;p.rect(74-w/2,y,w,3,STEEL[3]);p.rect(74-w/2,y,w,1,'#ffffff');p.rect(74-w/2,y+3,w,3,STEEL[1]);p.rect(74-w/2,y+3,w,1,STEEL[0]);p.rect(74-w/2+3,y+1,w-6,1,C[0]);}
  p.rect(60,115,28,1,'#241838');}});
{const front=new Map();ringDef.over=(g,x,y,t,o)=>{const c=World.cam;if(x>c.x+VW+20||x+164<c.x||y>c.y+VH+20||y+130<c.y)return;const k=JSON.stringify(o.o.ropes||0);let im=front.get(k);if(!im)front.set(k,im=pxCanvas(RING_W,RING_H,p=>ringFront(p,o.o)));g.drawImage(im,x-2,y+112-RING_H);};}

/** One supporter, 13 px wide, feet cut off by the barrier. s = seed, k = beat 0–3, look = -1 left, 0 ahead, 1 right, back = seen from behind. */
const SKINS=['#f4c8a0','#e0a878','#b87c50','#8a5638','#a8c0a8'],HAIRS=['#3c2c3c','#7a4424','#d8a048','#a83c30','#e8e0e8','#5c4878'],SHIRTS=['#e05048','#4888d8','#f0c040','#58a860','#a060c8','#f0f0f4','#f08838','#40a8a8'];
function fan(p,x,y,s,k,look,back,dimmed){const h=n=>hash2(s,n,31),S0=R(SKINS[Math.floor(h(1)*5)]),H0=R(HAIRS[Math.floor(h(2)*6)]),T0=R(SHIRTS[Math.floor(h(3)*8)]),D=r=>dimmed?r.map(c=>mix(c,'#30205c',.3)):r,S=D(S0),H=D(H0),T=D(T0),st=Math.floor(h(4)*7),arms=h(5),b=(k+Math.floor(h(6)*4))%4,up=[0,2,1,0][b];y-=up;
  // arms behind the head
  const hands=arms<.4?2:arms<.65?1:0;for(let i=0;i<hands;i++){const q=i?-1:1,ax=x+6+q*5.4,ay=y-2-(b===1?1:0);p.limb([[x+6+q*4,y+13],[ax+q,y+7],[ax,ay+1]],1.5,1.3,T);p.rect(ax-1,ay-1,3,3,S[3]);p.set(ax+1,ay+1,S[1]);}
  // body
  p.rect(x+1,y+11,11,12,T[2]);p.rect(x+2,y+10,9,1,T[3]);p.rect(x+1,y+11,2,11,T[3]);p.rect(x+10,y+11,2,12,T[1]);if(h(7)<.35)for(let j=13;j<22;j+=3)p.rect(x+1,y+j,11,1,T[4]);
  if(!hands){p.rect(x,y+13,2,6,T[2]);p.rect(x+11,y+13,2,6,T[1]);}
  p.rect(x+5,y+9,3,2,S[1]);
  p.ell(x+6,y+5,5,4.8,back?H[1]:S[2]);p.ell(x+5.6,y+4.6,4.4,4.2,back?H[2]:S[3]);
  if(back){p.ell(x+4.6,y+2.6,2.6,1.6,H[3]);if(st===1)p.rect(x+2,y+7,9,6,H[2]);if(st===3){p.ell(x+5.6,y+4.6,4.4,4.2,S[3]);}}
  else{const e='#2c2038',yy=y+5;p.rect(x+3+look,yy,1,2,e);p.rect(x+8+look,yy,1,2,e);if(b===1||b===2){p.rect(x+5+look,y+7,2,2,'#8c2c40');}else p.rect(x+5+look,y+8,2,1,S[0]);p.set(x+2+look,y+7,'#f09080');p.set(x+9+look,y+7,'#f09080');}
  if(st===0&&!back){p.poly([[x+1,y+5],[x+1,y+1],[x+4,y-1],[x+9,y-1],[x+12,y+2],[x+12,y+5],[x+9,y+3],[x+4,y+3]],H[2]);p.rect(x+4,y,4,1,H[4]);}
  else if(st===1&&!back){p.poly([[x+1,y+10],[x,y+3],[x+3,y-1],[x+9,y-1],[x+12,y+3],[x+12,y+10],[x+10,y+10],[x+10,y+3],[x+3,y+3],[x+3,y+10]],H[2]);p.rect(x+4,y,4,1,H[4]);}
  else if(st===2){p.ball(x+6,y,3,2.4,H);if(!back){p.rect(x+2,y+1,9,2,H[2]);}p.ball(x+6,y-2.6,2.2,2,H);}
  else if(st===4){const c=D(R(SHIRTS[Math.floor(h(8)*8)]));p.ell(x+6,y+1.4,5.4,2.8,c[2]);p.rect(x+2,y,5,1,c[4]);p.rect(x+1,y+3,11,1,c[1]);if(!back)p.rect(x+3+look*3,y+3,6,2,c[1]);}
  else if(st===5){p.rect(x+2,y,9,2,H[2]);p.rect(x+1,y+1,11,2,'#38304c');for(const q of[2,10]){p.line(x+q,y,x+q+(q<6?-2:2),y-4,'#38304c');p.rect(x+q+(q<6?-3:2),y-6,2,2,'#f8d048');}}
  else if(st===6){p.ball(x+6,y+1,6.4,4.2,H);if(!back)p.rect(x+3,y+4,7,1,S[3]);}
}
/** Things supporters hold up. */
const PROPS=[(p,x,y,c)=>{p.rect(x+6,y+8,1,7,'#c89050');p.rect(x-2,y,18,9,'#fff8e8');p.rect(x-2,y,18,1,'#ffffff');p.rect(x-2,y+8,18,1,'#c8b8a8');words(p,c,x+7.5,y+2,'#d83848',.5);},
  (p,x,y)=>{const g=R('#f8c838');p.rect(x+4,y+3,6,8,g[2]);p.rect(x+4,y+3,1,8,g[4]);p.rect(x+5,y-3,2,7,g[2]);p.rect(x+5,y-3,1,7,g[4]);p.rect(x+3,y+5,1,3,g[1]);p.rect(x+6,y+6,3,3,'#d84040');}];
/** Cheering crowd behind a padded barrier. w = length in tiles (default 4), h = rows (default 1; when they face you one more row leans in behind),
 *  dir 'down' faces you, 'up' shows their backs with the barrier beyond them, 'left'/'right' = which way they are watching. barrier:false, color = barrier, signs:['EL REY','KO']. */
fit('crowd',{w:4,h:1,variants:4,frames:4,fps:6,size:o=>[(o.w||4)*16+4,(o.h||1)*16+(o.dir==='up'?26:40)],paint(p,o,s,f,H){const W=p.w-4,back=o.dir==='up',rows=(o.h||1)+(back?0:1),look=o.dir==='left'?-1:o.dir==='right'?1:0,bar=o.barrier!==false,foot=H-(back?3:5),sg=o.signs||['KO!','REY','BUG','BEE'];
  if(back&&bar)barrier(p,2,H-rows*16-5,W,o);
  const n=Math.floor(W/14);for(let j=0;j<rows;j++){const y=foot-22-(rows-1-j)*14,m=j&1?n:Math.max(1,n-(rows>1?1:0)),x0=2+(W-m*14)/2,dimmed=!back&&j<rows-1&&rows>1&&j===0;
    for(let i=0;i<m;i++){const q=s*97+i*7+j*31+W;fan(p,Math.round(x0+i*14),y,q,f,look,back,dimmed);}
    if((j===0||o.h>2&&j%2===0)&&!(back&&s%2)){const i=(s*3+j)%m,b=[0,-1,-2,-1][f];if(m>1){const kind=(s+j)%3===2?1:0;PROPS[kind](p,Math.round(x0+i*14),y-(kind?7:11)+b,String(sg[(s+j)%sg.length]).slice(0,4));}}}
  if(!back&&bar)barrier(p,2,H-15,W,o);}});
function barrier(p,x,y,w,o){const c=R(o.color||'#6c3ca8');p.rect(x,y,w,3,c[3]);p.rect(x,y,w,1,c[4]);p.rect(x,y+3,w,10,c[2]);p.rect(x,y+3,w,1,c[1]);p.rect(x,y+12,w,2,c[0]);for(let i=0;i<w;i+=16){p.rect(x+i,y+1,1,12,c[0]);p.rect(x+i+1,y+3,1,9,c[3]);p.poly([[x+i+4,y+11],[x+i+8,y+5],[x+i+11,y+5],[x+i+7,y+11]],'#f8d048');p.poly([[x+i+8,y+11],[x+i+12,y+5],[x+i+13,y+5],[x+i+13,y+7],[x+i+11,y+11]],'#f8d048');}}
/** Lamp on a tripod with a beam you can see. aim:[dx,dy] = where the pool of light lands, in tiles from the lamp (default [4,2]);
 *  sweep:n swings it n tiles each way, color = the gel, beam:false switches it off. */
const aimOf=o=>o.aim||[4,2],BEAMS=new Map();
const spotDef=fit('spotlight',{w:1,h:1,size:[34,48],paint(p,o){const[ax,ay]=aimOf(o),L=Math.hypot(ax,ay*.8)||1,ux=ax/L,uy=Math.max(-.2,Math.min(.8,ay*.8/L)),k=IRON,c=R(o.color||'#ffe890'),cx=16.5,cy=12,on=o.beam!==false;
  for(const[a,b,q]of[[7,45,1],[16.5,42,0],[26,45,2]]){p.line(cx,27,a,b,k[q],2);p.rect(a-1,b,3,2,k[0]);}p.rect(cx-1,18,3,14,STEEL[2]);p.rect(cx-1,18,1,14,STEEL[4]);p.rect(cx-2,26,5,3,k[2]);p.rect(cx-2,26,5,1,k[4]);p.curve(17,36,24,40,30,45,k[0]);
  // yoke, drum, fins, lens, barn doors
  p.path([[cx-8,11],[cx-7,18],[cx+7,18],[cx+8,11]],STEEL[1],2);const bx=cx-ux*6,by=cy-uy*6-1,fx=cx+ux*5,fy=cy+uy*5;p.limb([[bx,by],[fx,fy]],5.4,7,k);for(const t of[.1,.3])p.line(lerp(bx,fx,t)-uy*5,lerp(by,fy,t)-Math.abs(ux)*5,lerp(bx,fx,t)+uy*5,lerp(by,fy,t)+Math.abs(ux)*4,k[1]);
  const rx=7-Math.abs(ux)*3.4,ry=7-uy*1.4;p.ell(fx+ux*1.5,fy+uy*1.5,rx+.8,ry+.8,k[1]);p.ell(fx+ux*2,fy+uy*2,rx,ry,on?c[3]:STEEL[1]);if(on){p.ell(fx+ux*2.2,fy+uy*2.2,rx-1.4,ry-1.6,c[4]);p.ell(fx+ux*2.4,fy+uy*2.4,Math.max(.6,rx-3),ry-3.4,'#ffffff');}else p.line(fx+ux*2-1,fy-2,fx+ux*2+1,fy-4,STEEL[4]);
  const sx=fx+ux*2,sy=fy+uy*2;p.poly([[sx-rx-1,sy-ry],[sx+rx+1,sy-ry],[sx+rx+1+ux*4,sy-ry-3],[sx-rx-1+ux*4,sy-ry-3]],k[2]);p.line(sx-rx-1+ux*4,sy-ry-3,sx+rx+1+ux*4,sy-ry-3,k[4]);}});
/** Beam from the lens to a pool of light, drawn additively over the room. */
spotDef.over=(g,x,y,t,o)=>{if(o.o.beam===false)return;const q=o.o,[ax,ay]=aimOf(q),n=q.sweep||0,st=n?Math.round(Math.sin(t*.018+o.seed)*8)/8:0,dx=Math.round((ax+st*n)*16),dy=Math.round(ay*16),c=q.color||'#ffe890',key=[dx,dy,c,ax,ay].join();
  if(!q.light||q.light._auto){q.light=[{x:8,y:-32,r:22,c,a:.9},{x:8+dx,y:dy-8,r:44,c,a:.9}];q.light._auto=1;}
  let b=BEAMS.get(key);if(!b){if(BEAMS.size>160)BEAMS.clear();const L=Math.hypot(ax,ay*.8)||1,lx=Math.round(ax/L*7),ly=Math.round(-35+Math.max(-.2,Math.min(.8,ay*.8/L))*7),X0=Math.min(lx-8,dx-30),Y0=Math.min(ly-8,dy-16),W=Math.max(lx+8,dx+30)-X0,H=Math.max(ly+8,dy+16)-Y0,D=Math.hypot(dx-lx,dy-ly)||1,nx=-(dy-ly)/D,ny=(dx-lx)/D,q2=new Px(W,H),v=new Uint8Array(W*H);
    // half-width of the pool as seen across the beam, so the cone's edges just touch it
    const R0=Math.hypot(26*nx,13*ny);for(let j=0;j<H;j++)for(let i=0;i<W;i++){const px=i+X0-lx,py=j+Y0-ly,along=(px*ny-py*nx)/D,side=Math.abs(px*nx+py*ny),u=((i+X0-dx)/26)**2+((j+Y0-dy)/13)**2;let a=0;if(along>=0&&along<=1&&u>1){const w=lerp(5,R0,along);if(side<=w)a=side<=w*.55?1.7-along*.6:1-along*.3;}if(u<=1)a=u<.5?2:1.5;v[j*W+i]=Math.round(a*26);}
    for(let i=0;i<v.length;i++)if(v[i])q2.d[i]=((c32(c)&0xffffff)|(v[i]<<24))>>>0;b={im:q2.canvas(),X0,Y0};BEAMS.set(key,b);}
  g.save();g.globalCompositeOperation='lighter';g.globalAlpha=.86+Math.sin(t*.13+o.seed)*.08;g.drawImage(b.im,Math.round(x+8+b.X0),Math.round(y+16+b.Y0));g.restore();};

/** Trophy on a little plinth; on:true stands just the cup on furniture. color gold (default) | silver | bronze. Variants: beetle lid, star, winged bug. */
const METALS={gold:GOLD,silver:STEEL,bronze:['#5c2c18','#985030','#cc8048','#f0b078','#ffe4c0']};
fit('trophy',{w:1,h:1,variants:3,frames:8,fps:4,size:o=>o.on?[24,28]:[24,42],paint(p,o,s){const m=METALS[o.color]||GOLD,v=o.v===undefined?s%3:o.v,w=R(WALNUT);
  if(!o.on){box(p,4,24,16,5,12,w);p.rect(7,33,10,5,GOLD[2]);p.rect(7,33,10,1,GOLD[4]);p.rect(9,35,6,1,GOLD[0]);p.rect(3,39,18,2,w[1]);p.rect(3,39,18,1,w[3]);}
  const y=3;p.at(0,y);
  p.rect(7,20,10,3,w[1]);p.rect(7,20,10,1,w[4]);p.rect(8,18,8,2,m[2]);p.rect(8,18,8,1,m[4]);p.rect(11,14,3,4,m[1]);p.rect(11,14,1,4,m[3]);
  if(v===2){// a winged bug on a column
    p.rect(10,9,5,9,m[2]);p.rect(10,9,1,9,m[4]);p.rect(14,9,1,9,m[1]);p.ball(12.4,6.5,2,3,m);p.ball(12.4,3,1.6,1.4,m);p.poly([[11,5],[4,0],[3,5],[10,8]],m[3]);p.line(4,0,11,5,m[4]);p.poly([[14,5],[21,0],[22,5],[15,8]],m[2]);p.line(14,5,21,0,m[4]);p.line(6,3,9,6,m[1]);p.line(19,3,16,6,m[1]);return;}
  p.ring(5.4,8,3.4,3.6,m[2],1.6);p.ring(19,8,3.4,3.6,m[1],1.6);p.poly([[6,4],[19,4],[18,10],[15,14],[10,14],[7,10]],m[2]);p.poly([[6,4],[9,4],[9,11],[10,14],[7,10]],m[3]);p.poly([[16,4],[19,4],[18,10],[15,14],[14,14],[16,9]],m[1]);p.rect(5,3,15,2,m[3]);p.rect(5,3,15,1,m[4]);p.rect(8,6,1,4,'#ffffff');
  if(v===0){p.sprite(9,0,['.rRr.r','rRRrrr','.k.k.k'],{r:'#b83830',R:'#f08070',k:'#38203c'});p.rect(11,7,4,3,m[1]);p.rect(12,7,2,3,m[4]);}else p.sprite(10,5,['..s..','sssss','.sss.','.s.s.'],{s:m[0]===GOLD[0]?'#fff8d0':'#ffffff'});},
  shine(p,o,s,f){const y=3,q=f%8;if(q<3){const[x,v]=[17,5+y],n=q===1?2:1;p.rect(x-n,v,n*2+1,1,'#ffffff');p.rect(x,v-n,1,n*2+1,'#ffffff');}if(q===5)p.set(9,15+y,'#ffffff');}});
/** The belt (Chapter 8): plate the size of a dinner, on a cushion on a column. on:true = cushion and belt only, for a table. */
fit('champion_belt',{w:1,h:1,frames:8,fps:4,size:o=>o.on?[32,28]:[32,44],light:{x:8,y:-22,r:24,c:'#ffe890',a:.7},paint(p,o,s,f,H){const l=R(o.color||'#8c2c48'),y=H-42+(o.on?16:0),c=R(o.cushion||'#5848a8');
  if(!o.on){const m=MARBLE;p.at(0,H-42);p.rect(9,24,14,15,m[2]);p.rect(9,24,2,15,m[4]);p.rect(20,24,3,15,m[1]);for(const x of[13,17])p.rect(x,24,1,15,m[1]);p.rect(7,38,18,3,m[3]);p.rect(7,38,18,1,m[4]);p.rect(7,40,18,1,m[0]);p.rect(7,22,18,3,m[3]);p.rect(7,22,18,1,m[4]);p.rect(7,24,18,1,m[0]);}
  p.at(0,y);
  p.ball(15.5,20,12,4,c);for(const x of[3,28]){p.rect(x-1,20,3,2,GOLD[2]);p.rect(x-1,22,1,2,GOLD[3]);p.rect(x+1,22,1,2,GOLD[1]);}
  // strap over both sides of the cushion, studded
  p.poly([[2,12],[29,12],[31,16],[30,22],[25,22],[25,17],[6,17],[6,22],[1,22],[0,16]],l[2]);p.line(2,12,29,12,l[4]);p.rect(1,15,1,6,l[3]);p.rect(29,16,1,5,l[1]);for(const[a,b]of[[3,15],[3,19],[27,15],[27,19]]){p.rect(a,b,2,2,GOLD[2]);p.set(a,b,GOLD[4]);}
  // side plates and the great big middle one
  for(const x of[7,24]){p.ell(x,13,2.6,3.6,GOLD[1]);p.ell(x-.3,12.6,2,3,GOLD[3]);p.rect(x-1,12,2,2,'#58c8d8');}
  p.ell(15.5,11,8.6,8.4,GOLD[1]);p.ell(15.2,10.6,8.2,8,GOLD[2]);p.ell(15,10.2,7.2,7,GOLD[3]);p.ring(15.2,10.6,8.2,8,GOLD[4]);p.ell(15.5,11,6.4,6.2,GOLD[1]);p.ell(15.5,11.3,6,5.8,'#8c2438');p.ell(15.2,10.8,5.4,5.2,'#b03448');
  p.sprite(11,6,['....y....','...yy.y..','....yyy..','.y.yyy.y.','..yYyyy..','.yyYkyyy.','y.yYkyy.y','.yyykyyy.','y..yky..y'],{y:'#ffe070',Y:'#ffffff',k:'#8c5020'});for(const[a,b]of[[15,3],[15,18]]){p.rect(a,b,2,1,'#ffffff');p.set(a,b+1,'#e8a0b0');}
  p.sprite(12,0,['y.yy.y','yyyyyy'],{y:GOLD[3]});},
  shine(p,o,s,f,H){const y=H-42+(o.on?16:0),T=[[9,5],[22,8],[12,16],[26,13]][f>>1],n=f&1?1:2;p.rect(T[0]-n,T[1]+y,n*2+1,1,'#ffffff');p.rect(T[0],T[1]-n+y,1,n*2+1,'#ffffff');}});
})();
