'use strict';
// ─────────────────────────────────────────────────────────────
// fund.js — THE MOSSWICK VILLAGE FUND.
//   Bandmaster Plum, a very big jar, and a List: everything Mosswick wanted for ten years and never bought,
//   because it would have made a noise and woken the Sleeper. You pay, it gets built, it stays built.
//   lanterns · ice cream · swings · bug hotel · duck boat · the clock · a statue · THE BIG WHEEL
// Nothing here is on the main road and nothing here makes money.
// Flags: fund_on (met the jar), fund_p_<id> (coins in the jar for it), fund_<id> (paid for),
//        fund_open (paid for, ribbon not cut yet: replayed on arrival), fund_face (statue), fund_time (clock).
// ─────────────────────────────────────────────────────────────
(()=>{
const has=k=>!!G.flags[k],num=k=>+G.flags[k]||0;
const LIST=[
  {id:'lanterns',name:'PAPER LANTERNS',price:250,why:'For after dark. They *tinkle*.'},
  {id:'ice',name:'ICE CREAM CART',price:900,why:'It has a bell. Enough said.'},
  {id:'play',name:'SWINGS AND A SLIDE',price:2000,why:'Children. At *play*. Out loud.'},
  {id:'hotel',name:'BUG HOTEL',price:3500,why:'Twelve rooms. Hot and cold dew.'},
  {id:'duck',name:'THE DUCK BOAT',price:5000,why:'You pedal. It quacks.'},
  {id:'clock',name:'THE SCHOOL CLOCK',price:7000,why:'It ticked, so we knitted it a *hat*.'},
  {id:'statue',name:'A NEW STATUE',price:9000,why:'The last one snores. This one won\'t.'},
  {id:'wheel',name:'THE FERRIS WHEEL',price:20000,why:'You can hear it from *Lilyport*.'},
];
const BY=Object.fromEntries(LIST.map(p=>[p.id,p]));
/** Things that last one visit. show = built during its own opening, sky = light borrowed for a scene. */
const F={show:null,sky:null,rib:null,ride:0,boat:true};
const paid=id=>has('fund_'+id),up=id=>paid(id)&&(G.flags.fund_open!==id||F.show===id);
const pot=id=>num('fund_p_'+id),rem=id=>Math.max(0,BY[id].price-pot(id));
const left=()=>LIST.filter(p=>!paid(p.id));
/** Two at a time. The wheel waits until it is the only thing left. */
const offers=()=>{const L=left(),n=L.filter(p=>p.id!=='wheel');return n.length?n.slice(0,has('fund_lanterns')?2:1):L;};
const ready=()=>questReached('c5_west')||has('gameDone');
const allDone=()=>!left().length;

// ═════════════ PICTURES ═════════════
const kept=new Map();
function pix(key,w,h,fn){let c=kept.get(key);if(!c){if(kept.size>260)kept.clear();const p=new Px(w,h);fn(p);p.at().unclip();p.behind=false;c=p.canvas();kept.set(key,c);}return c;}
/** Put a picture down with its bottom centre at x,y */
const put=(g,im,x,y)=>g.drawImage(im,Math.round(x-im.width/2),Math.round(y-im.height));
function ground(p,cx,cy,rx,ry){p.behind=true;p.ell(cx,cy,rx,ry,'#1c164050');p.behind=false;}
const GOLD=['#8a5410','#c88018','#f0b428','#f8d458','#fff4b0'],WOOD=ramp('#b87c48'),IRON=ramp('#48605c');

// ── the jar ──
function jarArt(p,n,o={}){const W=p.w,cx=W/2-.5,b=p.h-4;
  // glass body
  p.rect(5,13,W-10,b-15,'#cfeee8');p.ell(cx,b-3,(W-11)/2,3.4,'#cfeee8');p.rect(7,10,W-14,4,'#cfeee8');
  p.rect(5,13,3,b-16,'#f4fffc');p.rect(W-9,13,4,b-16,'#9cccd0');p.rect(8,13,W-17,1,'#e8fbf6');
  // what is in it
  const H0=b-16,top=b-2-Math.round(H0*clamp(n,0,1));
  if(o.pickles){for(const[x,y,r]of[[10,b-7,0],[16,b-9,1],[21,b-6,0],[12,b-15,1],[19,b-17,0],[14,b-21,1],[21,b-23,0]]){p.limb([[x,y+3],[x+(r?1:-1),y-3]],2.4,2.2,ramp('#6c9c38'));p.set(x-1,y-2,'#c8e880');p.set(x+1,y+1,'#486c20');}}
  else if(n>0){for(let y=top;y<b-1;y++)for(let x=7;x<W-7;x++){const e=y>b-4?(b-1-y)*2.4:9;if(Math.abs(x-cx)>(W-14)/2-3+Math.min(3,e))continue;const k=((x*3+((y/3|0)%2)*4)%7+7)%7,r=((y-b)%3+3)%3;p.set(x,y,r===0?'#c07818':k===0?'#a86010':k<3?'#fff0a0':k<5?'#f8c838':'#e09c20');}
    for(let x=8;x<W-8;x+=3)p.set(x,top-1,(x%2)?'#f8d458':'#fff0a0');}
  // rim, lid cloth, label
  p.rect(6,8,W-12,3,'#e8fbf6');p.rect(6,10,W-12,1,'#8cbcc0');
  if(o.lid){p.poly([[5,9],[W-6,9],[W-4,13],[3,13]],'#e05868');for(let x=5;x<W-5;x+=4)p.rect(x,9,2,4,'#f8f0e8');p.rect(6,5,W-12,4,'#e05868');p.rect(6,5,W-12,1,'#f88c94');}
  const ly=b-17;p.rect(8,ly,W-17,9,'#fff8e4');p.rect(8,ly+8,W-17,1,'#d8c8a0');p.rect(W-10,ly,1,9,'#d8c8a0');
  p.sprite(9,ly+2,['##.#.#.#..#.##.','#..#.#.##.#.#.#','##.#.#.#.##.#.#','#..#.#.#..#.#.#','#..###.#..#.##.'],{'#':'#a04838'});
  p.rect(6,14,1,b-22,'#ffffff');p.rect(W-7,15,1,b-24,'#84b4bc');p.outline('#2a4850');ground(p,cx,b,W/2-3,2.6);}
const jarFill=()=>{const L=offers();if(!L.length)return 0;const p=L.reduce((a,b)=>rem(a.id)<=rem(b.id)?a:b),q=L.reduce((a,b)=>a+pot(b.id),0);return clamp(q/p.price,0,1);};
const canPay=()=>ready()&&offers().some(p=>G.money>=rem(p.id));
defObj('fund_jar',{w:1,h:1,zoff:3,label:'Look',size:[34,44],light:{y:-18,r:30,c:'#ffe090',a:.5},draw(g,x,y,t){
  const n=Math.round(jarFill()*14)/14,d=allDone();put(g,pix('jar'+n+d,34,42,p=>jarArt(p,n,{pickles:d,lid:d})),x+8,y+2);
  if(canPay()&&t%90<26){const k=Math.sin(t%90/26*Math.PI)*3.4,sx=x+15,sy=y-29+(t%180<90?0:15);g.fillStyle='#ffffff';g.fillRect(sx-k,sy-.5,k*2+1,1);g.fillRect(sx-.5+.5,sy-k,1,k*2+1);}}});

// ── lanterns ──
const LAMP=['#f06868','#f8b838','#58c0d8','#e878b8','#8ccc58','#a888e8'];
function globe(p,x,y,r,c,lit){const q=ramp(c);p.rect(x-1,y-r-1,3,1,'#6c3c28');p.ball(x+.5,y,r,r*.92,lit?['#d07830',c,mixHex(c,'#fff0b0',.45),'#fff0b0','#ffffff']:q,{});for(const i of[-.5,.05,.55])p.line(x-r*.8,y+i*r,x+1+r*.8,y+i*r,mixHex(c,'#000000',.18));p.rect(x-1,y+r,3,1,'#6c3c28');p.rect(x,y+r+1,1,2,'#f8d458');}
defObj('fund_lantern',{w:1,h:1,label:'Tap',size:[24,48],art(p,o){const c=LAMP[(o.n||0)%6];p.rect(6,6,2,38,WOOD[1]);p.rect(6,6,1,38,WOOD[3]);p.rect(4,42,6,3,WOOD[1]);p.rect(4,42,6,1,WOOD[3]);p.curve(7,7,8,2,15,4,WOOD[2],2);p.set(16,6,'#6c3c28');globe(p,15,12,5,c,true);p.outline();ground(p,8,45,6,2);},ox:3,light:[{x:14,y:-34,r:52,c:'#ffc878',a:.95},{x:10,y:-2,r:26,c:'#ffb860',a:.45}]});
/** A string of small lanterns over the heads of whoever is underneath. o.len tiles, o.sag */
defObj('fund_string',{w:1,h:1,solid:false,zoff:-70,label:null,frames:4,fps:3,ox:32,size:o=>[(o.len||4)*16+16,56],light:[],art(p,o,s,f){const W=(o.len||4)*16,N=o.len||4,x0=8,fy=x=>5+Math.sin((x-x0)/W*Math.PI)*(o.sag||12);for(let x=x0;x<=x0+W;x++)p.set(x,fy(x),'#5c3c30');
  for(let i=0;i<N;i++){const x=Math.round(x0+W*(i+.5)/N),k=Math.round(Math.sin((f/4+i*.3)*Math.PI*2)*.6);p.set(x,fy(x)+1,'#5c3c30');globe(p,x+k,Math.round(fy(x))+6,3.4,LAMP[(i*2+(o.n||0))%6],true);}p.outline();}});

// ── ice cream ──
defObj('fund_cart',{w:2,h:1,label:'Order',size:[54,62],light:{y:-26,r:46,c:'#ffe4b0',a:.7},frames:4,fps:3,art(p,o,s,f){const b=57,B=ramp('#f4a8c0'),M=ramp('#8cd8c8');
  for(const x of[14,39]){p.ring(x,b-6,6,6,'#40405c',1.8);p.ring(x,b-6,4,4,'#e8ecf4');p.line(x-4,b-6,x+4,b-6,'#a8b0c4');p.line(x,b-10,x,b-2,'#a8b0c4');p.ell(x,b-6,1.4,1.4,'#f8d458');}
  p.rect(6,b-25,42,17,B[2]);p.rect(6,b-25,42,2,B[4]);p.rect(6,b-23,3,15,B[3]);p.rect(45,b-23,3,15,B[1]);p.rect(6,b-9,42,2,B[1]);p.rect(4,b-28,46,4,'#fff8ec');p.rect(4,b-25,46,1,'#d8c8b8');
  p.rect(12,b-21,30,10,M[3]);p.rect(12,b-21,30,1,M[4]);p.rect(12,b-12,30,1,M[1]);for(const[x,c]of[[16,'#fff4d0'],[24,'#f07890'],[32,'#8a5838']]){p.poly([[x,b-16],[x+5,b-16],[x+2.5,b-11]],'#e0a050');p.ball(x+2.5,b-17,2.8,2.4,c);}
  for(const x of[8,44]){p.rect(x,b-46,2,19,'#f4f4f8');p.rect(x+1,b-46,1,19,'#b8bcd0');}
  // awning
  for(let i=0;i<10;i++){const x=3+i*4.8,c=i%2?'#fffaf0':'#f06078';p.poly([[7+i*4,b-52],[11+i*4,b-52],[x+4.8,b-42],[x,b-42]],c);p.ell(x+2.4,b-42,2.1,2.4,c);}
  p.rect(7,b-53,40,1,'#fff');p.rect(3,b-42,48,1,'#00000030');
  // the big cone, turning on top
  const w=[4,3,1.6,3][f];p.poly([[27-w,b-52],[27+w,b-52],[27,b-45]],'#e0a050');p.ball(27,b-54,w+1,3.2,'#fff4e0');p.ball(27,b-57,Math.max(1.6,w-.6),2.4,'#f490ac');p.set(27,b-60,'#e03048');
  p.ell(48,b-31,2,2.4,'#f8d458');p.set(47,b-32,'#fff8d0');p.outline();ground(p,27,b,23,2.6);}});

// ── swings, slide, snail ──
defObj('fund_swings',{w:3,h:1,label:'Swing',size:[60,58],draw(g,x,y,t,o){
  put(g,pix('swF',60,56,p=>{const r=ramp('#5c9cd8');for(const s of[0,1]){const a=s?55:4,q=s?49:10;p.line(q,8,a,51,r[2],2.4);p.line(q,8,s?44:15,51,r[1],2);p.line(q-(s?-1:1),8,a-(s?-1:1),51,r[3]);}p.rect(7,6,46,3,r[3]);p.rect(7,6,46,1,r[4]);p.rect(7,8,46,1,r[1]);p.ball(9,6,2.6,2.6,'#f8d458');p.ball(50,6,2.6,2.6,'#f8d458');p.outline();ground(p,30,51,26,3);}),x+24,y+2);
  const seat=(px,ph,amp,who)=>{const a=Math.sin(t*.05+ph)*amp,L=33,X0=px,Y0=y-46,ex=X0+Math.sin(a)*L*.55,ey=Y0+Math.cos(a)*L;g.strokeStyle='#6c5848';g.lineWidth=1;g.beginPath();for(const d of[-4,4]){g.moveTo(X0+d,Y0);g.lineTo(ex+d,ey);}g.stroke();if(who)Chars.draw(g,who,ex,ey+5,'down',0,{t});g.fillStyle='#3a2018';g.fillRect(Math.round(ex-6),Math.round(ey),12,3);g.fillStyle='#d85848';g.fillRect(Math.round(ex-5),Math.round(ey),10,2);};
  seat(x+13,0,F.ride?.25:.75,F.kids===false?null:'kid2');seat(x+35,1.4,F.ride?0:.06,null);}});
defObj('fund_slide',{w:2,h:2,label:'Slide',size:[44,66],art(p){const R=ramp('#e84c50'),Y=ramp('#f8c840'),b=60;
  // a ladybird the size of a shed: ladder up its back, tongue for a slide
  for(const x of[25,38]){p.rect(x,20,2,b-20,'#8890a8');p.rect(x,20,1,b-20,'#c8d0e0');}for(let y=26;y<b-2;y+=5){p.rect(26,y,13,2,'#a8b0c4');p.rect(26,y,13,1,'#e0e6f0');}
  p.gpoly([[21,24],[29,27],[13,b-2],[2,b-3]],Y);p.line(21,24,2,b-4,Y[4],1.6);p.line(29,27,14,b-2,Y[1],1.6);for(let i=1;i<6;i++)p.line(20-i*3.4,25+i*5.6,27-i*2.8,28+i*5.6,Y[3]);p.rect(1,b-4,13,2,Y[4]);
  p.ball(28,17,13,11,R);p.line(28,6,28,27,R[0]);for(const[x,y,r]of[[21,13,2.2],[35,13,2.2],[23,21,2],[34,21,2]])p.ell(x,y,r,r,'#38202c');p.ball(18,18,6,6,ramp('#403048'));p.ell(16,17,1.8,2,'#fff');p.ell(20,17,1.6,2,'#fff');p.set(16,17,'#181020');p.set(20,17,'#181020');p.rect(16,21,4,1,'#f0a0a0');p.line(15,12,12,7,'#403048');p.line(20,12,19,6,'#403048');p.ell(12,6,1.3,1.3,'#f8d458');p.ell(19,5,1.3,1.3,'#f8d458');
  p.outline();ground(p,22,b-1,19,3.4);}});
defObj('fund_snail',{w:1,h:1,label:'Sit',frames:4,fps:4,size:[30,30],art(p,o,s,f){const k=[0,1,0,-1][f],S=ramp('#f0a050'),B=ramp('#a8d870');for(let i=0;i<4;i++)p.ring(15,25-i*2,4-i*.3,1.4,i%2?'#d8dce8':'#8890a8');p.limb([[5+k,17],[15+k,18],[24+k,17]],3,2.4,B);p.limb([[24+k,17],[26+k,9]],2.4,2.4,B);p.line(25+k,8,23+k,3,B[1]);p.line(27+k,8,28+k,3,B[1]);p.set(23+k,2,'#282030');p.set(28+k,2,'#282030');p.set(27+k,10,'#282030');p.ball(13+k,12,7,6.6,S);p.ring(13+k,12,4,3.8,S[1]);p.ring(13.5+k,12.4,1.6,1.4,S[1]);p.rect(20+k,12,1,3,'#e84c50');p.rect(19+k,12,3,1,'#e84c50');p.outline();ground(p,15,27,9,2);}});

// ── the bug hotel ──
const ROOMS=[[13,33],[29,33],[13,46],[29,46]];
defObj('fund_hotel',{w:2,h:2,label:'Visit',size:[50,84],light:[{y:-30,r:44,c:'#ffd890',a:.9},{y:-74,r:28,c:'#ff90b0',a:.75}],draw(g,x,y,t,o){
  put(g,pix('hot',50,84,p=>{const b=79,D=ramp('#a86c40'),R=ramp('#58a070'),E=ramp('#d8b078');
    p.rect(5,26,40,b-26,D[2]);p.rect(5,26,2,b-26,D[4]);p.rect(43,26,2,b-26,D[0]);
    // four guest rooms, and the rooms you can only get into if you are thin
    for(const y of[27,40,53]){p.rect(5,y-1,40,2,D[3]);p.rect(5,y+1,40,1,D[0]);}p.rect(24,27,2,27,D[3]);
    for(const[x0,y0]of ROOMS){p.rect(x0-4,y0-3,12,9,'#402818');p.rect(x0-4,y0-3,12,1,'#281810');p.rect(x0-3,y0-2,10,8,'#f8dc90');p.rect(x0-3,y0+4,10,2,'#e8b860');}
    for(let j=0;j<3;j++)for(let i=0;i<3;i++){p.ell(8.5+i*4,60+j*5,2,2,E[3]);p.ell(8.5+i*4,60+j*5,1,1,'#4c2c18');}
    for(let j=0;j<4;j++)for(let i=0;i<3;i++){p.ell(34+i*3.6+(j%2),58+j*4.2,1.8,1.8,i%2?'#c88850':'#b07040');p.set(34+i*3.6+(j%2),58+j*4.2,'#784828');}
    // front door
    p.rect(20,58,10,b-58,'#6c2c3c');p.rect(21,59,8,b-59,'#c84860');p.rect(21,59,8,1,'#f08898');p.rect(24,62,2,b-62,'#a03048');p.set(27,69,'#f8d458');p.poly([[17,55],[33,55],[35,60],[15,60]],'#f8f0e0');for(let i=0;i<5;i++)p.poly([[17+i*3.4,55],[18.8+i*3.4,55],[17+i*4,60],[15+i*4,60]],'#e85868');p.rect(18,b-1,14,2,'#d8d0c8');
    // roof of moss and slate, a chimney for a moth
    p.gpoly([[25,11],[48,27],[2,27]],R,{});for(let y=14;y<27;y+=4)for(let x=4+((y/4|0)%2)*3;x<47;x+=6)if(Math.abs(x-25)<(y-11)*1.4)p.line(x,y,x+3,y+1,R[1]);p.line(25,11,2,27,R[4]);p.rect(2,27,46,2,R[0]);p.rect(35,11,5,9,'#b86850');p.rect(35,11,5,1,'#e8a088');p.ell(25,20,3.4,3.4,'#402818');p.ell(25,20,2.4,2.4,'#f8dc90');
    for(const[x,y]of[[9,24],[17,18],[41,25],[31,15]]){p.ell(x,y,1.3,1.2,'#fff');p.set(x,y,'#f8d458');}
    p.outline();ground(p,25,b,22,3.4);}),x+16,y+4);
  // sign
  const on=t%160>8;put(g,pix('hotS'+on+has('fund_full'),42,14,p=>{p.rect(1,2,40,11,'#38243c');p.rect(1,2,40,1,'#6c4c70');const c=on?'#ff88b0':'#a05070';p.sprite(4,5,['#.#.###.###.###.#..','#.#.#.#..#..#...#..','###.#.#..#..##..#..','#.#.#.#..#..#...#..','#.#.###..#..###.###'],{'#':c});p.sprite(27,5,['...#...','.#.#.#.','.#####.','..###..','..#.#..'],{'#':on?'#f8d458':'#987838'});p.outline();}),x+16,y-66);
  // whoever is staying: the bugs you are not carrying
  const box=G.box||[];for(let i=0;i<4;i++){const b=box.length?box[(i*7+Math.floor(t/900)*4)%box.length]:null,a=(t+i*97)%420;if(!b||(i>=box.length)||a<60)continue;const[rx,ry]=ROOMS[i],k=Math.min(1,Math.min(a-60,420-a)/14);g.save();g.beginPath();g.rect(x-9+rx-3,y-80+ry-2,10,8);g.clip();const im=BugArt.mini(b.id,i%2?'left':'right',Math.floor(t/24+i)%2,{gold:b.gold});g.drawImage(im,x-9+rx+2-8,y-80+ry-6+Math.round((1-k)*10),16,16);g.restore();}}});

// ── the duck ──
function duckBoat(p,f,o={}){const w=ramp('#f8f4e8'),b=30;p.limb([[8,22],[20,25],[33,22]],7,6,w);p.poly([[34,18],[41,11],[38,24]],w[3]);p.line(35,18,41,11,w[4]);p.rect(12,14,20,3,'#7c4c30');p.rect(12,14,20,1,'#c08858');p.rect(13,17,18,3,'#58342c');p.rect(28,8,4,8,'#d85868');p.rect(28,8,1,8,'#f08c94');
  p.limb([[9,19],[9,9]],4,3.6,w);p.ball(8,7,6,5.4,w);p.poly([[3,6],[-1,8],[3,10]],'#f0a030');p.poly([[2,6],[0,8],[3,8]],'#f8c868');p.ell(6,6,1.3,1.5,'#282030');p.set(6,5,'#fff');p.curve(18,21,25,26,33,19,w[1]);p.rect(6,12,7,2,'#e84c50');p.set(9,14,'#f8d458');
  p.outline();if(!o.dry){p.rect(3,28,36,1,f?'#c8ecfc':'#ffffff');p.rect(f?1:4,30,f?34:38,1,'#a8dcf8');}}
defObj('fund_duck',{w:2,h:1,label:'Pedal',size:[44,36],draw(g,x,y,t){if(!F.boat)return;const f=Math.floor(t/40)%2;put(g,pix('dk'+f,44,34,p=>{p.at(1,1);duckBoat(p,f);}),x+16,y+3+Math.sin(t*.04)*.8);if(up('duck')&&!F.noCap){const im=pix('cap'+f,14,14,p=>tinyDuck(p,f));g.drawImage(im,Math.round(x-1),Math.round(y-37+Math.sin(t*.04)*.8));}g.fillStyle='#6c4830';g.fillRect(x+34,y-13,2,14);g.fillStyle='#b88858';g.fillRect(x+34,y-13,1,14);}});
function tinyDuck(p,f){const w=ramp('#f4ecd8');p.ball(8,9,4,3,w);p.ball(5,5-f*.4,2.6,2.4,w);p.rect(1,5,2,1,'#f0a030');p.set(4,4,'#201828');p.poly([[11,8],[13,5],[12,10]],w[3]);p.rect(3,1-0,5,2,'#38486c');p.rect(2,3,4,1,'#f8d458');p.outline();}

// ── the school clock ──
const HOUR={morning:7.5,midday:12.2,dusk:19.2,night:22.7},HL={morning:'#ffd8c4',midday:null,dusk:'dusk',night:'night'};
function clockHour(){if(F.hour!==undefined)return F.hour;return HOUR[G.flags.fund_time||'midday'];}
const cosy=()=>pix('cosy',28,30,p=>{const a=ramp('#c868a0');p.ball(14,15,11,11.4,a);for(let y=6;y<26;y+=4)for(let x=4;x<25;x+=2)if(p.get(x,y)>>>24){p.set(x,y,(x/2|0)%2?'#f8e8a8':'#fffaf0');p.set(x,y+1,(x/2|0)%2?'#fffaf0':'#8cc8d8');}p.rect(5,24,19,3,a[1]);p.rect(5,24,19,1,a[3]);p.ball(14,3,3,2.8,'#f8d458');p.outline();});
defObj('fund_clock',{w:1,h:1,solid:false,usable:false,label:null,size:[34,40],zoff:-40,light:{x:8,y:-54,r:34,c:'#fff0b8',a:.95},draw(g,x,y,t){
  // sits over the painted clock on the school tower: centre is 51 px above the forecourt
  const cx=x+8,cy=y-51;
  if(!up('clock')){const s=F.cosy||0;if(s>1)return;put(g,cosy(),cx,cy+15+s*46);return;}
  put(g,pix('clk',36,42,p=>{const c=18,d=24;p.gpoly([[c,2],[c+13,13],[c-13,13]],'#4a88b8');p.line(c,2,c-13,13,'#a8d8f0');p.rect(c-13,13,27,2,'#fff4d8');p.rect(c-3,7,7,6,'#38243c');p.ell(c,d,13,13,GOLD[1]);p.ell(c,d,12,12,GOLD[3]);p.ell(c,d,10.6,10.6,'#7a4a10');p.ell(c,d,10,10,'#fffdf0');p.ring(c,d,9.6,9.6,'#e8dcc0');for(let i=0;i<12;i++){const a=i*Math.PI/6;p.set(c+Math.sin(a)*8,d-Math.cos(a)*8,i%3?'#b89868':'#38243c');if(i%3===0)p.set(c+Math.sin(a)*7.2,d-Math.cos(a)*7.2,'#38243c');}p.outline();}),cx,cy+18);
  const h=clockHour(),hand=(a,l,w,c)=>{g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(cx+.5,cy+.5);g.lineTo(cx+.5+Math.sin(a)*l,cy+.5-Math.cos(a)*l);g.stroke();};
  hand(h/12*Math.PI*2,5,1.8,'#38243c');hand((h%1+t/21600)*Math.PI*2,7.4,1.2,'#c84050');g.fillStyle='#f8d458';g.fillRect(cx-.5,cy-.5,2,2);
  if(F.cuckoo){const k=Math.min(1,F.cuckoo/10);g.drawImage(cuckoo(Math.floor(t/5)%2),Math.round(cx-9-k*6),Math.round(cy-22-k*3));}}});
/** A cuckoo wasp. They are real, and they really are that colour. */
function cuckoo(f){return pix('cw'+f,20,16,p=>{const a=ramp('#28b8a8'),b=ramp('#d84898');p.ball(14,9,4.4,3.2,b);p.ball(9,8,3.4,3,a);p.ball(5,8,2.6,2.6,ramp('#3878e0'));p.set(4,7,'#fff');p.set(4,8,'#101020');p.line(4,5,1,3,'#203850');p.line(5,5,3,1,'#203850');for(const x of[7,9,11])p.line(x,11,x-1,14,'#203850');p.ell(12,f?3:5,4,f?2.4:1.4,'#e0f8ffc0');p.set(10,7,'#c0fff0');p.set(14,8,'#ffc0e8');p.outline();});}
defObj('fund_winder',{w:1,h:1,label:'Wind',size:[22,30],draw(g,x,y,t){const a=(F.wind||0)*.35;put(g,pix('wnd',22,30,p=>{const r=ramp('#7c8cb0');p.rect(5,9,12,17,r[2]);p.rect(5,9,12,1,r[4]);p.rect(5,9,2,17,r[3]);p.rect(15,9,2,17,r[1]);p.rect(3,25,16,3,r[1]);p.rect(3,25,16,1,r[3]);p.ell(11,16,4.4,4.4,GOLD[1]);p.ell(11,16,3.4,3.4,GOLD[3]);p.rect(8,5,6,4,'#fff8e4');p.rect(9,6,4,1,'#a04838');p.outline();ground(p,11,27,8,2);}),x+8,y+1);const cx=x+8.5,cy=y-12.5;g.strokeStyle='#5c3c20';g.lineWidth=2;g.beginPath();g.moveTo(cx,cy);g.lineTo(cx+Math.cos(a)*7,cy+Math.sin(a)*7);g.stroke();g.fillStyle='#e84c50';g.fillRect(cx+Math.cos(a)*7-1.5,cy+Math.sin(a)*7-1.5,3.5,3.5);}});

// ── the statue ──
const FACES=[['you','YOU, AWAKE',()=>true],['pig','THE PIG',()=>questReached('c7')||has('gameDone')],['keith','KEITH',()=>has('fund_on')&&(questReached('c6')||has('gameDone'))],['duck','THE DUCK',()=>true]];
/** Any picture, cast in bronze */
function bronze(im,k){const c=makeCanvas(im.width*k,im.height*k),g=c.getContext('2d');g.imageSmoothingEnabled=false;g.drawImage(im,0,0,c.width,c.height);const d=g.getImageData(0,0,c.width,c.height),a=d.data,T5=['#3c2418','#6c4024','#a46c34','#d8a050','#f4d088','#fff0c0'].map(h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)));for(let i=0;i<a.length;i+=4){if(!a[i+3])continue;const l=(a[i]*.3+a[i+1]*.55+a[i+2]*.15)/255,q=T5[Math.min(5,Math.floor(l*5.8))],v=(((i/4)%c.width)*7+(i>>8))%23===0;a[i]=v?112:q[0];a[i+1]=v?172:q[1];a[i+2]=v?140:q[2];}g.putImageData(d,0,0);return c;}
function subject(id,back){const k='st'+id+back+(id==='you'?JSON.stringify(G.gear||{}):'');let c=kept.get(k);if(c)return c;const S=40,q=makeCanvas(S,S),g=q.getContext('2d');
  if(id==='you')Chars.draw(g,'player',S/2,S-4,back?'up':'down',0,{});else if(id==='pig')Chars.draw(g,'pig',S/2,S-4,back?'up':'left',0,{});
  else if(id==='keith')g.drawImage(BugArt.mini(BUGART.ch05_keith?'ch05_keith':'honeybee',back?'right':'left',0),S/2-8,S-20);else g.drawImage(pix('stD',16,16,p=>{p.at(1,2);const w=ramp('#f4ecd8');p.ball(8,9,5,3.4,w);p.ball(4,4,3,2.8,w);p.rect(0,4,2,2,'#f0a030');p.set(3,3,'#201828');p.poly([[12,8],[14,4],[13,10]],w[3]);p.outline();}),back?S/2-8:S/2-8,S-19);
  c=bronze(q,id==='you'||id==='pig'?1.5:2);kept.set(k,c);return c;}
defObj('fund_statue',{w:2,h:2,label:'Look',size:[50,76],light:{y:-30,r:44,c:'#ffe0a8',a:.55},draw(g,x,y,t){
  put(g,pix('plinth',38,34,p=>{const s=ramp('#c8c4cc'),b=30;p.rect(2,b-6,34,6,s[2]);p.rect(2,b-6,34,1,s[4]);p.rect(33,b-5,3,5,s[1]);p.rect(5,b-19,28,13,s[2]);p.rect(5,b-19,3,13,s[3]);p.rect(30,b-19,3,13,s[1]);p.ell(19,b-20,15,4,s[1]);p.ell(19,b-22,15,4,s[3]);p.ell(19,b-22.6,13,3.2,s[4]);p.rect(10,b-15,18,7,'#7c5828');p.rect(11,b-14,16,5,GOLD[2]);p.rect(13,b-12,12,1,'#7c4818');p.rect(15,b-10,8,1,'#7c4818');p.outline();ground(p,19,b,18,3);}),x+16,y+3);
  const a=F.spin||0,sq=Math.max(.12,Math.abs(Math.cos(a))),im=subject(F.face||G.flags.fund_face||'you',Math.cos(a)<0),w=im.width*sq;
  if(F.sheet){put(g,pix('sheet',44,48,p=>{const w=ramp('#eef0f8');p.poly([[22,2],[31,8],[37,44],[41,46],[3,46],[7,44],[13,8]],w[3]);p.ball(22,9,9,8,w);for(const[a,b]of[[16,9],[22,20],[29,34]])p.line(a,12,b,45,w[1]);p.rect(12,22,21,2,'#e84c50');p.poly([[22,22],[16,28],[19,29]],'#e84c50');p.poly([[22,22],[28,28],[25,29]],'#e84c50');p.outline();}),x+16,y-13);return;}
  g.drawImage(im,Math.round(x+16-w/2),Math.round(y-18-im.height+(im.height>70?4:7)),w,im.height);
  g.fillStyle='#5c3c20';g.fillRect(x-5,y-9,5,2);g.fillStyle='#e84c50';g.fillRect(x-6,y-13,3,5);}});

// ── THE BIG WHEEL ──
const RIM=44,WCOL=['#f06868','#f8b838','#6cc870','#58b0e8','#e878b8','#a888e8','#f89048','#58ccc0'];
function rim(k){return pix('rim'+k,104,104,p=>{const c=51.5,a0=k/12*Math.PI/4,w=ramp('#e8ecf8'),pt=(a,r)=>[c+Math.sin(a)*r,c-Math.cos(a)*r];
  for(let i=0;i<8;i++){const a=a0+i*Math.PI/4;p.line(...pt(a,4),...pt(a,RIM),w[1],2);p.line(...pt(a,4),...pt(a,RIM),w[3]);p.line(...pt(a,RIM-7),...pt(a+Math.PI/8,RIM),w[1]);p.line(...pt(a+Math.PI/4,RIM-7),...pt(a+Math.PI/8,RIM),w[1]);}
  for(let i=0;i<8;i++){const a=a0+i*Math.PI/4;p.line(...pt(a,RIM-7),...pt(a+Math.PI/4,RIM-7),w[1]);}p.ring(c,c,RIM+1,RIM+1,w[1]);p.ring(c,c,RIM,RIM,w[3],1.4);p.ball(c,c,6,6,'#e84c50');p.ell(c,c,2.4,2.4,GOLD[3]);p.outline('#2c3450');
  for(let i=0;i<24;i++){const[x,y]=pt(a0+i*Math.PI/12,RIM);p.set(x,y,'#fff8b0');}});}
const cab=(i,who)=>pix('cab'+i+who,20,22,p=>{const r=ramp(WCOL[i]);p.line(10,0,3,7,'#8890a8');p.line(10,0,16,7,'#8890a8');p.poly([[2,8],[10,3],[18,8]],r[3]);p.line(2,8,10,3,r[4]);p.rect(3,8,14,1,r[1]);p.rect(4,9,1,5,'#c8d0e0');p.rect(15,9,1,5,'#8890a8');if(who){p.ball(8,12,2.2,2.2,who===1?'#c88858':'#f0c8a0');p.ball(12,12,2.2,2.2,who===1?'#f0c8a0':'#7c4a2e');p.rect(6,9,5,2,who===1?'#403048':'#e84c50');p.rect(11,9,4,2,who===1?'#d8a050':'#38486c');}p.gpoly([[2,14],[18,14],[16,20],[4,20]],r);p.rect(2,14,16,1,r[4]);p.outline();});
defObj('fund_wheel',{w:6,h:2,label:'Ride',size:[124,124],light:[{x:48,y:-66,r:86,c:'#ffd8a0',a:.85},{x:20,y:-20,r:40,c:'#ffb0c8',a:.6},{x:80,y:-20,r:40,c:'#a8d8ff',a:.6},{x:48,y:-4,r:40,c:'#ffe0a0',a:.7}],draw(g,x,y,t,o){
  const cx=x+48,cy=y-60,A=F.turn===undefined?t*.0045:F.turn,step=Math.PI/4/12,k=((Math.floor(A/step)%12)+12)%12;
  put(g,pix('legB',110,72,p=>{const w=ramp('#5878b8');for(const s of[-1,1]){p.line(55+s*2,8,55+s*30,66,w[1],3);}p.rect(20,63,70,5,'#a86c40');p.rect(20,63,70,1,'#e0a868');p.outline();ground(p,55,67,46,3.6);}),cx,y+3);
  put(g,rim(k),cx,cy+52);for(let i=0;i<8;i++){const a=Math.floor(A/step)*step+i*Math.PI/4;const im=cab(i,F.empty?0:i===2?1:i===5?2:0);g.drawImage(im,Math.round(cx+Math.sin(a)*RIM-10),Math.round(cy-Math.cos(a)*RIM));}
  put(g,pix('legF',110,78,p=>{const w=ramp('#6c90d0');for(const s of[-1,1]){p.line(55,14,55+s*37,70,w[2],3.4);p.line(55-1,14,55+s*37-1,70,w[4]);}p.line(35,46,75,46,w[2],2);p.line(35,45,75,45,w[4]);p.ball(55,14,6,6,GOLD);p.sprite(51,11,['.#..#.','.####.','######','##..##','.####.'],{'#':'#8a5410'});
    p.rect(12,70,86,5,'#a86c40');p.rect(12,70,86,1,'#e8b478');p.rect(12,74,86,1,'#6c4024');for(let i=0;i<8;i++){p.rect(14+i*11,71,1,4,'#6c4024');}
    // ticket hut on the left, engine on the right
    p.rect(8,50,18,21,'#fff4dc');p.rect(8,50,2,21,'#ffffff');p.rect(23,50,3,21,'#d8c4a0');p.rect(11,54,12,8,'#38486c');p.rect(12,55,10,6,'#5c80b8');p.rect(10,62,14,2,'#c88850');p.gpoly([[4,50],[17,41],[30,50]],'#e85868');for(let i=0;i<4;i++)p.line(17,42,8+i*7,49,'#fff8ec');
    p.outline();}),cx,y+3);
  // the engine
  const R=11,ex=cx+37,ey=y-9;put(g,pix('eng'+(k%4),28,28,p=>{const w=ramp('#c88850');p.ring(14,14,R,R,w[1],2.4);p.ring(13.6,13.6,R,R,w[3]);for(let i=0;i<8;i++){const a=i*Math.PI/4+(k%4)*Math.PI/16;p.line(14+Math.sin(a)*9,14-Math.cos(a)*9,14+Math.sin(a)*11,14-Math.cos(a)*11,w[4],1.4);}p.outline();}),ex,ey+14);
  if(!F.noEngine){const im=BugArt.mini('scarab','left',F.empty?0:Math.floor(t/12)%2);g.drawImage(im,Math.round(ex-8),Math.round(ey-6));}
}});

// ── ribbon ──
defObj('fund_ribbon',{w:3,h:1,solid:false,zoff:-2,label:null,size:o=>[(o.len||3)*16+8,30],draw(g,x,y,t,o){const L=(o.len||3)*16,k=F.cut||0;put(g,pix('rp'+L,L+8,26,p=>{for(const x of[3,L+3]){p.rect(x,4,2,19,'#e8ecf8');p.rect(x+1,4,1,19,'#a8b0c8');p.ball(x+.5,3,2,2,GOLD);}p.outline();ground(p,4,23,4,1.4);ground(p,L+4,23,4,1.4);}),x+L/2,y+2);
  if(k<1){g.fillStyle='#a02838';const w=(L-2)/2;for(const s of[0,1]){for(let i=0;i<w;i++){const u=i/w,q=s?L-1-i:1+i,sag=Math.sin(u*Math.PI/2)*4*(1-k)+k*u*18;if(k&&u>1-k*.7)break;g.fillStyle='#e03c50';g.fillRect(x+q,y-14+sag,1,4);g.fillStyle='#ff8c98';g.fillRect(x+q,y-14+sag,1,1);}}if(!k)g.drawImage(pix('bow',18,16,p=>{const r=ramp('#e84458');p.ball(5,6,4.4,3.4,r);p.ball(12,6,4.4,3.4,r);p.poly([[8,7],[4,14],[7,14]],r[2]);p.poly([[9,7],[13,14],[10,14]],r[2]);p.ball(8.5,6.5,2,2,r);p.outline();}),Math.round(x+L/2-9),y-17);}}});

// ═════════════ WHERE IT ALL GOES ═════════════
// Hum order from the west end of the village to the bridge: 1 5 6 3 2.
const POSTS=[[10,23,0],[16,15,1],[30,30,2],[34,23,3],[38,23,4]],TUNE=[1,1.5,1.682,1.26,1.122];
const on=id=>()=>up(id);
const O=[
  ['fund_jar',22,24,{if:()=>has('fund_on')||ready(),talk:s=>jarTalk(s)}],
  ...POSTS.map(([x,y,n])=>['fund_lantern',x,y,{n,if:on('lanterns'),talk:s=>tapLantern(s,n)}]),
  ['fund_string',12,11,{len:4,n:1,if:on('lanterns')}],['fund_string',12,15,{len:4,n:3,if:on('lanterns')}],['fund_string',26,17,{len:4,n:4,if:on('lanterns')}],
  ['fund_cart',32,32,{if:on('ice'),talk:s=>iceTalk(s)}],
  ['fund_swings',30,37,{if:on('play'),talk:s=>swingTalk(s)}],['fund_slide',28,36,{if:on('play'),talk:s=>slideTalk(s)}],['fund_snail',36,38,{if:on('play'),talk:s=>snailTalk(s)}],
  ['fund_hotel',25,34,{if:on('hotel'),talk:s=>hotelTalk(s)}],
  ['fund_duck',52,34,{if:on('duck'),talk:s=>duckTalk(s)}],
  ['fund_clock',35,9,{if:()=>true}],['fund_winder',39,10,{if:on('clock'),talk:s=>clockTalk(s)}],
  ['fund_statue',30,8,{if:on('statue'),talk:s=>statueTalk(s)}],
  ['fund_wheel',50,6,{if:on('wheel'),talk:s=>wheelTalk(s)}],
];
extendMap('mosswick',{objects:O});
{ const m=MAPS.mosswick,L=m.light,W=m.weather;
  const own=()=>{const v=typeof L==='function'?L():L;return!(v&&v!=='day')&&!F.sky&&paid('clock')?G.flags.fund_time:null;};
  m.weather=()=>{const t=own();return t==='night'||t==='dusk'||F.sky?'fireflies':typeof W==='function'?W():W;};
  /** The story owns the sky. When it has nothing to say, the clock does. */
  m.light=()=>{const v=typeof L==='function'?L():L;if(F.sky)return F.sky;if(v&&v!=='day')return v;return paid('clock')?HL[G.flags.fund_time||'midday']||v:v;}; }
// ═════════════ MONEY ═════════════
/** One step: the coins leave your pocket, the project counts them, the game is saved. Nothing can happen in between. */
function pay(id,n){n=Math.floor(Math.min(n,G.money,rem(id)));if(!(n>0)||paid(id))return 0;G.money-=n;G.flags['fund_p_'+id]=pot(id)+n;if(pot(id)>=BY[id].price){G.flags['fund_'+id]=1;G.flags.fund_open=id;}Save.write();return n;}
Object.assign(CAST,{fund_jarman:{name:'A JAR WITH LEGS',sprite:'fund_jarman',v:.8},fund_lad:{name:'THE DELIVERY GUY',sprite:'man3',v:1.1},fund_small:{name:'SMALL CHILD',sprite:'kid2',v:1.7},fund_smaller:{name:'SMALLER CHILD',sprite:'kid4',v:1.9}});
{ const CD=Chars.draw;Chars.draw=function(g,id,x,y,dir,fr,o){if(id!=='fund_jarman'){const r=CD.call(this,g,id,x,y,dir,fr,o);if(F.hat&&o&&o.ent&&o.ent.id==='fund_plum')put(g,cosy(),x,y-3);return r;}
    CD.call(this,g,'man5',x,y,dir,fr,o);const b=fr?1:0;put(g,pix('jar0f',34,42,p=>jarArt(p,0)),x,y-3-b);}; }
const HUMS=[()=>'The jar. It had *pickles* in it for ten years, and it still smells like it.',()=>'You can see your own face in it. You look *generous*.'];
async function jarTalk(s){
  if(!has('fund_on'))return meet(s);
  if(allDone()){await s.read(['The jar is full of *pickles* again.','They look settled.']);return firework(s);}
  await s.read(pick(HUMS)());return giving(s);
}
/** Pick a project, pick an amount. Anything that gets paid off is opened there and then. */
async function giving(s){
  if(!offers().length)return;const r=await s.scene('fund_give');if(!r)return;
  const n=pay(r.id,r.n);if(!n)return;s.refresh();
  if(G.flags.fund_open)return opening(s,G.flags.fund_open);
  s.sfx('jar');s.burst([22,23],'spark',10,{c:'#f8d458'});await s.wait(20);
  await s.say('c1_plum',pick([`*${rem(r.id).toLocaleString('en-US')}* to go. I wrote it down in B flat.`,'One. Two. Three. Four. ...That\'s *four* coins, and then some more.','Beautiful. You could *hear* that from the bakery.']));
}
const MET=k=>()=>has(k)||has('gameDone');
async function plumTalkFund(s,was){
  if(G.flags.fund_open)return opening(s,G.flags.fund_open);
  if(!has('fund_on'))return meet(s,true);
  s.face('c1_plum','player');
  const L=offers(),hi=allDone()?'There\'s nothing left on the List. I\'ve had to start a new one. So far it says *cookies*.':canPay()?'I\'ve been to every house in town. I think we can *afford* one.':pick(['The List is coming along. One, two, three, *four*.','Careful with the jar. It\'s glass. It\'s *all* glass.']);
  const opt=[L.length?'The List':'Fireworks','Play us something',"How's the band?",'Bye'],c=await s.choose('c1_plum',hi,opt,{cancel:3});
  if(c===0)return L.length?giving(s):firework(s);
  if(c===1)return request(s);
  if(c===2){await was(s);s.face('c1_plum','up');return;}
  s.face('c1_plum','up');
}
// ── requests: tunes from places you have been ──
const TUNES=[['The village one','mosswick',()=>true],['The hive one','hive',()=>questReached('c6')||has('gameDone')],['The cicada one','cicada',()=>questReached('c8')||has('gameDone')],['The boat race','regatta',()=>questReached('c3')],['The one from the desert','oasis',()=>questReached('c8')||has('gameDone')],['The one from space','moon',()=>has('gameDone')],['A quiet one','hum',()=>has('gameDone')]];
async function request(s){
  const L=TUNES.filter(t=>t[2]()).slice(-4),c=await s.choose('c1_plum','Any requests? We know *four*.',[...L.map(t=>t[0]),'Never mind'],{cancel:L.length});if(!L[c])return;
  await s.say('c1_plum','Gentlemen. On *four*.');s.face('c1_plum','up');for(let i=0;i<4;i++){s.sfx('tick');s.jump('c1_plum',1.3);await s.wait(18);}
  s.music(L[c][1]);for(let i=0;i<5;i++){s.jump(i%2?'c1_tuba':'c1_horn',1.6);s.burst(i%2?'c1_tuba':'c1_horn','note',4);await s.wait(26);}
  await s.emote('c1_plum','note',40);
}
// ── fireworks, for when there is nothing left to buy ──
const SHOW=500;
async function firework(s){
  if(!(await s.yes('c1_plum',`We could always do *fireworks*. They're ${SHOW} coins. They last about a minute, and then they're *gone*.`,`Light them (${SHOW})`,'Not tonight')))return;
  if(G.money<SHOW)return s.say('c1_plum','You don\'t have enough. I\'ll do one with my *mouth*. Pfffffft. ...Pop.');
  G.money-=SHOW;Save.write();const song=Audio2.song()&&Audio2.song().name;
  await s.fadeOut(24);F.sky='night';s.music(null);await s.fadeIn(24);s.bars(true);await s.pan(26,19,60);
  const C=['#f8d048','#f06080','#70d0f8','#90e060','#e0a0ff','#ffffff'];
  for(let i=0;i<14;i++){const x=20+((i*5)%13),y=14+((i*7)%6),c=C[i%6];s.sfx('whistle',{v:.4,r:1+i%3*.2});await s.wait(i>9?6:20);s.sfx('burst',{r:.7+(i%4)*.12});World.burst(x*TS,y*TS,'spark',34,{v:2.3,c,g:.02,life:54});World.burst(x*TS,y*TS,'spark',12,{v:1.1,c:'#fff',life:30});if(i%4===3)s.shake(2,10);await s.wait(i>9?4:16);}
  await s.wait(70);await s.say('c1_plum','...One.',{name:'BANDMASTER PLUM'});
  await s.fadeOut(24);F.sky=null;s.bars(false);World.cam.follow=true;World.snapCam();if(song)s.music(song);else s.mapMusic();await s.fadeIn(24);
}

// ═════════════ FIRST CONTACT ═════════════
/** Four boxes at the most, and you can say no. Plum comes round the corner behind the biggest jar in the county. */
async function meet(s,here){
  const p=World.player;
  if(!here){
    s.hide('c1_plum');const x=p.x+7;
    s.spawn({id:'fund_jarman',sprite:'fund_jarman',x,y:p.y,dir:'left',solid:false});
    s.face('player','right');s.emote('player','?',40);await s.walk('fund_jarman','l6',{speed:13,ghost:true});
    s.sfx('glass');s.shake(1,8);await s.jump('player',1.4);
    await s.say('fund_jarman','Good morning! Which way am I *facing?*',{pic:null,name:'A JAR WITH LEGS'});
    const e=s.ent('fund_jarman');if(e){e.sprite='man5';e.dir='left';}s.sfx('thud');await s.wait(24);
  }
  setFlag('fund_on');s.refresh();
  await s.say('c1_plum',['The *Village Fund!* It\'s for all the things we never bought.','We thought the *cash register* might wake you.']);
  const L=BY.lanterns,c=await s.choose('c1_plum',`First on the List is *lanterns*. ${L.price} coins, and then it's lit.`,G.money>=L.price?[`Put in ${L.price}`,'Not now']:['I\'ll come back'],{cancel:1});
  if(G.money>=L.price&&c===0&&pay('lanterns',L.price)){await opening(s,'lanterns');}
  else await s.say('c1_plum','It\'ll be on the *green*. The jar, I mean. I\'ll be right next to it, as usual.');
  if(!here){s.despawn('fund_jarman');s.hide('c1_plum',false);}
}

// ═════════════ THE RIBBON ═════════════
// at: where you stand. plum, a, b: Plum and the two trumpets. rib: [x,y,len]. Every one of these goes wrong differently.
const OPEN={
  lanterns:{at:[14,20,'up'],plum:[13,19],a:[16,20],b:[17,21],rib:[13,17,3],pan:[15,15],sky:'dusk',async run(s){
    await s.say('fund_plum','Lamps on *four*, please.');for(let i=0;i<4;i++){s.sfx('tick');await s.jump('fund_plum',1.5);await s.wait(8);}
    await s.wait(70);await s.emote('fund_plum','...',50);await s.say('fund_a',"Did anybody bring *matches?*");await s.wait(40);F.sky='night';s.sfx('powerdown');await s.wait(50);
    // five lights come out of the woods
    for(let i=0;i<5;i++){const x=9+i*3;World.burst(x*TS,13*TS,'spark',8,{v:.7,c:'#f8f080',g:-.01,life:60});s.sfx('chime',{r:TUNE[i]});await s.wait(22);}
    F.show='lanterns';s.refresh();cut(s);for(const[x,y]of[...POSTS.slice(0,2),[13,12],[15,12]])World.burst(x*TS+8,(y-1)*TS,'spark',10,{c:'#ffe890'});s.sfx('light');await s.wait(80);
    await s.read(['There\'s a *firefly* in every one.','Nobody lit them. They\'ve *moved in*. One of them has brought a suitcase.']);
    await s.say('fund_plum','...One, two, three, *four*. There we are.');}},
  ice:{at:[32,34,'up'],plum:[30,34],a:[34,34],b:[35,34],rib:[32,33,2],pan:[32,32],async run(s){
    await s.say('fund_plum','And your ice cream man, back from a career in *mime:* the Delivery Guy!');
    await s.jump('fund_lad',2);await s.wait(30);await s.read(['He mimes a ribbon. He mimes some scissors. He *cuts* it.','It\'s very good.']);await s.wait(20);await s.emote('fund_plum','?',44);
    await s.say('fund_plum',"...Is it open? I can't *tell*.");cut(s);s.sfx('bell');await s.wait(30);
    s.face('fund_lad','right');await s.read('The delivery guy hands you a cone. There is nothing in it.');await s.wait(50);s.sfx('bite');await s.wait(40);await s.emote('player','!',34);await s.read('It\'s *strawberry*.');s.heal();}},
  play:{at:[29,38,'up'],plum:[27,37],a:[25,36],b:[25,37],rib:[29,37,3],pan:[30,36],async run(s){
    await s.say('fund_plum',"I now declare this... how long have you *been* on that?");await s.say('fund_small','SINCE IT WAS A *HOLE!*');
    await s.say('fund_plum','I will test the slide. For *safety*.');s.hide('fund_plum');s.sfx('step');await s.wait(16);s.sfx('step');await s.wait(16);s.place('fund_plum',29,36,'left');const e=s.ent('fund_plum');if(e){e.z=26;e.zoff=40;}s.hide('fund_plum',false);await s.wait(40);
    s.sfx('whoosh');if(e){for(let i=0;i<14;i++){e.px-=.9;e.z=Math.max(9,e.z-1.3);await s.wait(1);}}s.sfx('thud');s.shake(2,10);await s.wait(60);
    await s.say('fund_plum','I appear to be *load-bearing*.');s.jump('fund_smaller',3);await s.wait(20);s.sfx('pop');if(e){e.z=0;e.zoff=0;World.place(e,27,37);}s.sfx('bounce');cut(s);await s.jump('fund_plum',4);
    await s.say('fund_smaller','AGAIN! DO THE *MAN* AGAIN!');}},
  hotel:{at:[25,36,'up'],plum:[27,36],a:[28,35],b:[29,35],rib:[24,36,3],pan:[26,33],async run(s){
    await s.say('fund_plum','Twelve rooms, a *lobby*, and a pine cone. Before I cut the ribbon, has anybody seen the ribbon?');
    F.rib=null;s.refresh();s.spawn({id:'fund_bee',bugSprite:'leafcutter',x:27,y:34,dir:'left',solid:false});s.sfx('buzz');await s.wait(16);await s.walk('fund_bee',[25,34],{speed:10,ghost:true});s.despawn('fund_bee');s.sfx('door');await s.wait(30);
    await s.read('A *leafcutter* has taken it. She\'s redecorating Room 4.');await s.wait(16);s.sfx('ding');setFlag('fund_full');await s.wait(30);await s.read('A tiny sign turns over in the window. *NO VACANCIES.*');
    await s.emote('fund_plum','!',40);await s.say('fund_plum','It\'s *full?* I hadn\'t finished my *speech!*');}},
  duck:{at:[54,34,'left'],plum:[55,33],a:[55,37],b:[56,36],rib:[53,35,2],pan:[52,34],async run(s){
    await s.say('fund_plum','I name this duck... *Duck*.');s.sfx('glass');s.shake(2,8);cut(s);await s.wait(30);
    // it goes without you
    const N=70;s.sfx('splash');for(let i=0;i<N&&!Test.fast;i++){F.drift=-ease.inOut(i/N)*54;await s.wait(1);}F.drift=-54;await s.wait(30);await s.say('fund_plum','It\'s *leaving*.');await s.wait(20);
    s.sfx('honk',{r:1.6});await s.read(['Something small and white gets out of the reeds and has a *word* with it.','It turns around. It comes back.']);F.noCap=false;for(let i=0;i<N&&!Test.fast;i++){F.drift=-54+ease.inOut(i/N)*54;await s.wait(1);}F.drift=0;
    await s.read('*The Duck* has made itself captain. Nobody asked it to. Nobody is going to ask it to stop.');}},
  clock:{at:[35,11,'up'],plum:[37,11],a:[33,12],b:[34,12],rib:null,pan:[35,8],async run(s){
    await s.say('fund_plum',['That clock\'s said *four o\'clock* for ten years. It ticked, so we knitted it a hat.','I\'ll just give this a *tug*...']);
    s.sfx('rustle');for(let i=0;i<=24;i++){F.cosy=i/24*1.1;await s.wait(1);}F.cosy=2;F.show='clock';F.hour=16;F.hat=true;s.refresh();s.sfx('thud');s.jump('fund_plum',1.4);await s.wait(40);
    await s.say('fund_plum','It\'s gone *dark*.');await s.wait(30);s.sfx('tick');await s.wait(30);s.sfx('tick');await s.wait(30);s.sfx('tick');await s.wait(40);
    F.hour=18;for(let i=0;i<6;i++){s.sfx('bell',{r:.7});s.shake(1,8);await s.wait(26);if(i===3)await s.say('fund_plum','One. Two. Three. *Four!* Exactly right!');}
    await s.wait(20);await s.say('fund_plum','...One. Two.');F.hat=false;F.cuckoo=1;for(let i=0;i<12;i++){F.cuckoo=i;await s.wait(1);}s.sfx('chirp',{r:.8});await s.wait(16);s.sfx('chirp',{r:.6});await s.wait(30);
    await s.read(['A little door opens and a *cuckoo wasp* comes out.','They\'re real, and they really are that color. This one\'s been waiting ten years to say that.']);F.hour=undefined;F.cuckoo=0;}},
  statue:{at:[31,11,'up'],plum:[29,11],a:[28,12],b:[29,13],rib:null,pan:[31,8],async run(s){
    F.sheet=true;F.show='statue';s.refresh();await s.wait(20);
    const L=FACES.filter(f=>f[2]()),c=await s.choose('fund_plum','The sculptor has one question before we pull the sheet off. *Who is it?*',L.map(f=>f[1]),{cancel:0});G.flags.fund_face=(L[c]||L[0])[0];
    await s.wait(10);await s.read('There is some very fast *tapping* under the sheet.');for(let i=0;i<7;i++){s.sfx('click',{r:1+i%3*.1});await s.wait(6);}
    F.spin=Math.PI;F.sheet=false;s.sfx('whoosh');s.burst([31,7],'spark',16);await s.wait(70);await s.say('fund_plum','It\'s looking the *other way*.');
    await s.say('fund_plum','There\'s a handle. I\'ll give it some *turns*. One. Two. Three. *Four*.');
    for(let i=0;i<4;i++){s.sfx('squeak');for(let k=0;k<12;k++){F.spin=Math.PI+(i+k/12)*Math.PI/2;await s.wait(1);}await s.wait(10);}F.spin=Math.PI;await s.wait(50);await s.emote('fund_plum','?',40);
    await s.say('fund_b','Try *two*.');s.sfx('squeak');for(let k=0;k<=24;k++){F.spin=Math.PI+k/24*Math.PI;await s.wait(1);}F.spin=0;s.sfx('star');s.burst([31,7],'spark',14,{c:'#f8d458'});await s.wait(40);}},
  wheel:{at:[52,9,'up'],plum:[51,9],a:[56,9],b:[57,10],rib:[51,8,3],pan:[53,6],async run(s){
    F.show='wheel';F.noEngine=true;F.empty=true;F.turn=.2;s.refresh();
    await s.say('fund_plum','The *last* thing on the List. It was the first thing, until we saw the price.');cut(s);s.sfx('fanfare');await s.wait(90);await s.wait(60);
    await s.say('fund_plum','...The engine was *extra*.');await s.wait(50);s.sfx('roll');s.spawn({id:'fund_dung',bugSprite:'scarab',x:57,y:9,dir:'left',solid:false});await s.walk('fund_dung',[56,8],{speed:22,ghost:true});await s.wait(16);
    await s.read('A *dung beetle*. It looks at the wheel. It looks at the *top* of the wheel.');await s.wait(40);await s.emote('fund_dung','heart',60);s.despawn('fund_dung');F.noEngine=false;s.sfx('engine');
    for(let i=0;i<60;i++){F.turn=.2+i*i*.00006;await s.wait(1);}F.turn=undefined;F.empty=false;s.sfx('crowd');s.burst([53,5],'star',18);await s.wait(30);
    await s.read('It has wanted to push something bigger its *whole life*.');}},
};
{ const D=OBJ.fund_duck,was=D.draw;D.draw=(g,x,y,t,o)=>was(g,x+(F.drift||0),y,t,o); }
function cut(s){F.cut=.01;s.sfx('slash');s.burst([OPEN[F.now]&&OPEN[F.now].rib?OPEN[F.now].rib[0]+1:22,OPEN[F.now]&&OPEN[F.now].rib?OPEN[F.now].rib[1]:22],'star',12);const go=()=>{if(F.cut&&F.cut<1){F.cut=Math.min(1,F.cut+.06);Script.waits.push({n:1,res:go});}};go();}
/** Everybody to their places, something goes wrong, it opens anyway. The flag is only cleared when it is truly over. */
async function opening(s,id){
  const p=BY[id],o=OPEN[id];if(!p||!o){delete G.flags.fund_open;return;}
  const song=Audio2.song()&&Audio2.song().name,T=['c1_plum','c1_tuba','c1_horn'];
  await s.fadeOut(18);s.music(null);s.despawn('fund_jarman');Object.assign(F,{now:id,show:null,cut:0,sky:o.sky||null,rib:o.rib?id:null,cosy:0,spin:0,drift:0,noCap:id==='duck'});
  // anyone standing where we need to stand gets a minute off
  const need=[o.at,o.plum,o.a,o.b].map(q=>q[0]+','+q[1]),off=[];s.refresh();
  for(const e of World.ents)if(!e.hidden&&(T.includes(e.id)||need.includes(e.x+','+e.y))){e.hidden=true;off.push(e.id);}
  s.place('player',...o.at);const add=(id2,sp,q,to)=>s.spawn({id:id2,sprite:sp,x:q[0],y:q[1],dir:to||(q[0]<o.at[0]?'right':'left'),solid:false});
  CAST.fund_plum=Object.assign({},CAST.c1_plum);CAST.fund_a={name:'FIRST TRUMPET',sprite:'man1',v:1};CAST.fund_b={name:'SECOND TRUMPET',sprite:'musician',v:1};
  add('fund_plum','man5',o.plum);add('fund_a','man1',o.a);add('fund_b','musician',o.b);if(id==='ice')add('fund_lad','man3',[31,33],'right');if(id==='play'){add('fund_smaller','kid4',[31,36],'down');F.show='play';s.refresh();}
  if(id==='hotel'||id==='duck'||id==='ice')F.show=id,s.refresh();
  World.spawnFollower();World.snapCam();await s.fadeIn(18);s.bars(true);await s.pan(o.pan[0],o.pan[1],30);
  s.sfx('whistle',{r:.6,v:.5});for(const w of['fund_a','fund_b']){s.jump(w,1.6);s.burst(w,'note',3);}s.sfx('horn');await s.wait(36);
  await o.run(s);
  delete G.flags.fund_open;G.flags['fund_o_'+id]=1;Save.write();s.refresh();
  s.sfx('fanfare');s.toast('Mosswick has '+HAVE[id]+'!');await s.wait(50);await s.camBack(24);s.bars(false);
  if(id==='wheel')await wheelTalk(s,true);
  await s.fadeOut(14);for(const w of['fund_plum','fund_a','fund_b','fund_lad','fund_smaller'])s.despawn(w);for(const w of off)s.hide(w,false);
  Object.assign(F,{now:null,show:null,sky:null,rib:null,cut:0,hat:false,hour:undefined,cuckoo:0,noEngine:false,empty:false,turn:undefined,noCap:false,drift:0});s.refresh();
  if(song)s.music(song);else s.mapMusic();await s.fadeIn(14);
}
const HAVE={lanterns:'lanterns',ice:'ice cream',play:'a playground',hotel:'a bug hotel',duck:'a duck',clock:'the right time',statue:'a new statue',wheel:'a FERRIS WHEEL'};
extendMap('mosswick',{
  objects:LIST.filter(p=>OPEN[p.id].rib).map(p=>['fund_ribbon',OPEN[p.id].rib[0],OPEN[p.id].rib[1],{len:OPEN[p.id].rib[2],if:()=>F.rib===p.id}]),
  npcs:[{id:'fund_lad',x:31,y:33,dir:'right',if:()=>up('ice')&&F.now!=='ice',talk:s=>iceTalk(s)},{id:'fund_smaller',x:33,y:36,dir:'left',if:()=>up('play')&&F.now!=='play',move:null,talk:s=>kidTalk(s)}],
  triggers:[{x:13,y:20,w:3,h:1,if:()=>!has('fund_on')&&questReached('c5_west')&&!busy(),run:s=>meet(s)},{x:16,y:20,w:1,h:3,if:()=>!has('fund_on')&&questReached('c5_west')&&!busy(),run:s=>meet(s)}],
  enter:{if:()=>!!G.flags.fund_open&&paid(G.flags.fund_open),run:s=>opening(s,G.flags.fund_open)},
});
/** The story is using the village today. Plum waits on the green instead of walking up to you. */
const busy=()=>!has('gameDone')&&questReached('c10')||has('gameDone')&&!has('po_on');
/** Closed the game half way through a ribbon? Pick it up again from the start. It is already paid for. */
{ const m=MAPS.mosswick,was=m.onLoad;m.onLoad=function(){if(was)was.call(this);if(G.flags.fund_open)Script.run(async s=>{await s.wait(50);if(Script.running<2&&G.flags.fund_open&&World.map===m)await opening(s,G.flags.fund_open);});}; }
{ const n=MAPS.mosswick.npcs.find(n=>n.id==='c1_plum');if(n){const was=n.talk;n.talk=(s,e)=>ready()?plumTalkFund(s,q=>was(q,e)):was(s,e);} }

// ═════════════ WHAT IT IS ALL FOR ═════════════
async function tapLantern(s,n){
  s.sfx('chime',{r:TUNE[n]});const q=POSTS[n];World.burst(q[0]*TS+14,q[1]*TS-22,'spark',9,{c:'#ffe890',v:.8});await s.wait(16);
  F.tune=[...(F.tune||[]),n].slice(-5);
  if(F.tune.join('')==='01234'&&!has('fund_hum')){
    await s.wait(40);for(let i=0;i<5;i++){s.sfx('chime',{r:TUNE[i]});await s.wait(16);}await s.wait(50);s.sfx('hum');await s.read(['All the lanterns blink at once.','You know that tune. So do *they*.']);setFlag('fund_hum');await s.give('honeynet',1,{text:'Something is let down on a thread. It\'s a *HONEY NET*. It\'s been *patched*.'});F.tune=[];return;}
  if(!has('fund_tap')){setFlag('fund_tap');await s.read(['The firefly inside rings back. It only knows *one note*.','There are five of these, from here to the bridge.']);}
  else if(has('fund_hum')&&Math.random()<.3)await s.read(pick(['There\'s a tiny rug in there now.','It has put up a tiny shelf.','It\'s reading. You\'ve lost its *page*.']));
}
// ── ice cream ──
const CONES=[['STRAWBERRY','He mimes a strawberry. He mimes *being* a strawberry.'],['PLAIN','He shrugs. It\'s the best plain you\'ve ever had.'],['BARLEY','It has lumps in it. The lumps have *legs*. No. No, they\'re barley.'],['TOOTHPASTE','He\'s very sorry. He got the tubes mixed up.'],['HONEY','Four bees come with it. They\'re the *topping*.'],['PICKLE','He points at the jar on the green, and then he winks.']];
async function iceTalk(s){
  s.face('fund_lad','player');const day=Math.floor((G.stats&&G.stats.steps||0)/250),fresh=G.flags.fund_cone===undefined||day!==G.flags.fund_cone;
  if(!fresh){await s.jump('fund_lad',1.4);await s.read(pick(['He taps his wrist. He mimes *walking*. Then he mimes being hungry again.','He\'s stuck in an invisible freezer. You leave him to it.','He is pulling a rope. You look. There really *is* a rope.']));s.face('fund_lad','right');return;}
  s.sfx('bell');await s.jump('fund_lad',1.6);const n=num('fund_cones')%CONES.length,c=CONES[n];G.flags.fund_cone=day;G.flags.fund_cones=num('fund_cones')+1;
  await s.read([`*${c[0]}.* He won't take any money.`,c[1]]);s.sfx('bite');await s.wait(20);s.heal();s.burst('player','heart',6);await s.read('Everybody gets a lick. Everybody feels *better*.');s.face('fund_lad','right');
}
// ── playground ──
async function kidTalk(s){await s.jump('fund_smaller',2);await s.say('fund_smaller',num('fund_best')>=40?'YOU WENT *OVER THE SHED!* WE DON\'T EVEN *HAVE* A SHED!':pick(['I\'M NEXT. I\'VE BEEN NEXT SINCE *BREAKFAST*.','IF YOU LET GO AT THE TOP YOU *FLY*. MOM SAYS YOU DON\'T. *YOU DO*.','THE SNAIL\'S NAME IS *GEOFF*.']));}
async function swingTalk(s){
  if(!has('fund_swung')){await s.say('fund_small','YOU CAN HAVE THE OTHER ONE. IT\'S THE *SLOW* ONE.');}
  F.ride=1;const r=await s.scene('fund_swing');F.ride=0;if(!r)return;const d=Math.round(r.d||0),was=num('fund_best');if(!d)return;
  if(d>was)G.flags.fund_best=d;setFlag('fund_swung');
  if(d>=25&&!has('fund_prize')){setFlag('fund_prize');s.jump('fund_smaller',3);await s.say('fund_small',`${d} DUCKS! THE RECORD WAS *TWENTY-FOUR!* YOU HAVE TO HAVE THE *SANDWICH!*`);await s.give('nectar',1,{text:'It was a jelly sandwich once. Now it\'s mostly *ROYAL NECTAR*.'});}
  else if(d>was&&was)await s.say('fund_small',`${d} DUCKS! THAT'S *MORE* DUCKS!`);
}
async function slideTalk(s){
  const p=World.player,x=p.x,y=p.y;p.hidden=true;s.sfx('step');await s.wait(10);s.sfx('step');await s.wait(10);s.sfx('step');await s.wait(12);
  World.place(p,29,37);p.dir='left';p.hidden=false;p.z=36;p.zoff=30;s.sfx('whoosh');for(let i=0;i<22;i++){p.px-=1.35;p.z=Math.max(0,36-i*1.75);await s.wait(1);}
  p.z=0;p.zoff=0;const to=[[27,37],[27,38],[x,y]].find(([a,b])=>!World.ents.some(e=>e.x===a&&e.y===b&&!e.hidden))||[x,y];World.place(p,...to);p.dir='down';s.sfx('thud');s.burst('player','puff',4);if(!has('fund_slid')){setFlag('fund_slid');await s.read('You\'ve been given *medals* that felt worse than that.');}
}
async function snailTalk(s){for(let i=0;i<4;i++){s.sfx('bounce',{r:1+i*.08});await s.jump('player',2);}await s.read(has('fund_geoff')?'*Geoff* has no further questions.':'The snail is on a spring. It looks *exactly* as pleased as you are.');setFlag('fund_geoff');}
// ── bug hotel ──
async function hotelTalk(s){
  const n=(G.box||[]).length;if(!has('fund_checkin')){setFlag('fund_checkin');await s.read(['A bell the size of a pea. You press it with a *fingernail*.','The bugs you aren\'t carrying have had the good rooms since *before* it opened.']);}
  s.sfx('ding');const b=n?G.box[Math.floor(Math.random()*n)]:null;
  const c=await s.choose(null,b?pick([`*${bugName(b)}* is in the lobby, reading the fire safety sign.`,`*${bugName(b)}* has asked for a *smaller* pillow.`,`Somebody has hung a towel out. It's *${bugName(b)}'s*.`]):'All your bugs are with you. The rooms are full of *other people\'s*.',['See your bugs','Read the guest book','Leave'],{cancel:2});
  if(c===0)return s.scene('hotel');
  if(c===1)await s.read(pick([['*"Great stay. Ate the headboard."*','*Four stars.*'],['*"Asked for a room with a view. It was a view of a BIRD."*','*One star.*'],['*"I came for the night. I live for a day. I have been here MOST OF MY LIFE."*','*Five stars.*'],['*"Hundred of us in Room 9. Very friendly."*','*Signed, Room 8.*']]));
}
// ── duck boat ──
async function duckTalk(s){
  if(!has('fund_sailed')){setFlag('fund_sailed');await s.read(['*The Duck* looks you over. It moves up, about an inch.','You\'re allowed to *pedal*.']);}
  F.boat=false;const r=await s.scene('fund_boat');F.boat=true;
  if(r&&r.all&&!has('fund_lost')){setFlag('fund_lost');s.sfx('honk',{r:1.6});await s.read(['Ten years of lost things. The Duck keeps the *left* shoes.','It lets you have what was in the *bottle*.']);await s.give('jelly',1);}
}
// ── the clock ──
async function clockTalk(s){
  const K=['morning','midday','dusk','night'],now=G.flags.fund_time||'midday';
  const c=await s.choose(null,has('fund_wound')?'What time is it?':['A handle. It winds the school clock.','Mosswick always did what that clock *said*. It\'s said four o\'clock for ten years. What time is it?'],['Morning','Noon','Dusk','Night'],{cancel:K.indexOf(now)});setFlag('fund_wound');
  const to=K[c];if(!to||to===now)return;const a=HOUR[now],b=HOUR[to]+(HOUR[to]<a?24:0);
  for(let i=0;i<=40;i++){F.hour=a+(b-a)*ease.inOut(i/40);F.wind=i;if(i%6===0)s.sfx('tick',{r:1+i*.01});await s.wait(1);}
  G.flags.fund_time=to;F.hour=undefined;F.wind=0;s.sfx('bell',{r:.8});F.cuckoo=10;await s.wait(34);
  await s.read({morning:'*Morning.* Agnes opens her curtains. She was asleep. She\'s *furious*.',midday:'*Noon.* Four hundred peas go into the oven.',dusk:'*Dusk.* The lanterns come on, one by one.',night:'*Night.* Somewhere a very small child shouts that they are not *tired*.'}[to]);F.cuckoo=0;
}
// ── the statue ──
async function statueTalk(s){
  const id=G.flags.fund_face||'you';await s.read({you:['*AWAKE.*','"The nose is the same. We had it left over."'],pig:['*THE PIG.*','"It would like it known that it did not *sit* for this."'],keith:['*KEITH.*','"Actual size was considered."'],duck:['*THE DUCK.*','"By order of The Duck."']}[id]);
  const L=FACES.filter(f=>f[2]()),c=await s.choose(null,'There\'s a handle on the side.',[...L.map(f=>'Turn it to '+f[1]),'Leave it'],{cancel:L.length});if(!L[c]||L[c][0]===id)return;
  for(let k=0;k<=36;k++){F.spin=k/36*Math.PI*2;if(k===18)F.face=L[c][0];if(k%9===0)s.sfx('squeak');await s.wait(1);}F.spin=0;F.face=null;G.flags.fund_face=L[c][0];s.sfx('star');s.burst([31,7],'spark',12,{c:'#f8d458'});
}
// ── the wheel ──
async function wheelTalk(s,first){
  const W=[['jesse','Jesse',()=>has('metJesse')||has('gameDone')||questReached('c5')],['pip','Pip',()=>true],['c1_plum','Plum',()=>true]].filter(q=>q[2]());
  const c=await s.choose(first?'fund_plum':null,first?'Go on. You first. You paid for *nearly all of it*.':'The dung beetle sees you coming and *cracks its knees*.',[...W.map(w=>'Ride with '+w[1]),'Just me',...(first?[]:['Leave it'])],{cancel:first?W.length:W.length+1});if(c>W.length)return;
  await s.scene('fund_ride',{who:c<W.length?W[c][0]:null});
  if(!first)return;
  await s.say('fund_plum','Well, that\'s it. That\'s the *List*. You should have it.');s.sfx('paper');await s.wait(20);
  await s.read(['Eight things, in eight different pens. Every one of them crossed out.','There\'s a line above all of them. It was crossed out *first*.','*"Somebody to wake up."*']);await s.wait(40);await s.say('fund_plum','We got that one *free*.');
}

// ═════════════ SCREENS ═════════════
Scenes.register('fund_give',{
  enter(){this.L=offers();this.i=0;const best=this.L.findIndex(p=>G.money>=rem(p.id));if(best>0)this.i=best;this.t=0;UI.setFocus('no','fund_give');},   // opens on Not now: hurrying through the talk must never empty a purse
  get p(){return this.L[this.i];},
  focus(){const r=rem(this.p.id),m=G.money;UI.setFocus(m>=r?'all':m>=1000&&r>1000?'k':m>=100&&r>100?'c':'no','fund_give');},
  done(n){Sfx(n?'coin':'back');Scenes.pop(n?{id:this.p.id,n}:null);},
  update(){if(Test.fast&&this.t>4){const q=this.L.find(p=>G.money>=rem(p.id));return Scenes.pop(q?{id:q.id,n:rem(q.id)}:null);}if(Input.pressed('b'))this.done(0);},
  draw(){
    UI.backdrop('#3f7a58','#397050');UI.header('THE LIST',Page.coins(G.money));const L=this.L,fmt=n=>n.toLocaleString('en-US'),p=this.p,r=rem(p.id),m=G.money;
    // the jar
    cutRect(14,52,124,190,'#1c3a30',5);cutRect(16,54,120,186,'#cde8c0',4);X.fillStyle='#8cc47c';X.fillRect(18,202,116,36);X.imageSmoothingEnabled=false;const n=Math.round(clamp(pot(p.id)/p.price,0,1)*20)/20;X.drawImage(pix('big'+n,34,42,q=>jarArt(q,n)),18,72,34*3.4,42*3.4);
    // what is on offer
    L.forEach((q,i)=>{const y=52+i*98,on=i===this.i,w=316,x=150,b=pot(q.id)/q.price;if(UI.hit('p'+i,x,y,w,90)){this.i=i;Sfx('select');this.focus();}
      const f=UI.isFocus('p'+i);cutRect(x,y,w,90,f?'#f8c838':on?'#f8f0d8':'#1c3a30',5);cutRect(x+3,y+3,w-6,84,on?'#fff8e4':'#d4dcc0',4);T(q.name,x+14,y+26,22,INK,'left','bold');wrap(q.why.replace(/\*/g,''),w-28,18).slice(0,1).forEach(l=>T(l,x+14,y+47,18,'#5c5870'));
      cutRect(x+12,y+58,176,18,'#4a3c30',4);if(b>0)cutRect(x+14,y+60,Math.max(8,172*b),14,'#f0b428',3);T(rem(q.id)===q.price?fmt(q.price):fmt(rem(q.id))+' to go',x+w-12,y+74,20,m>=rem(q.id)?'#2c7c48':'#a04838','right','bold');});
    // how much
    const y=L.length>1?256:166;T('Put in...',L.length>1?18:152,y+16,20,'#e8f8e0');const Y=y+24;
    const X0=L.length>1?14:150,W0=L.length>1?452:316,w1=Math.floor((W0-20)*.5),w2=Math.floor((W0-20)*.25);
    if(UI.btn('all',X0,Y,w1,50,'All of it',{color:'#b0e4a0',sub:fmt(r)+' coins',disabled:m<r,nofocus:m<r}))this.done(r);
    if(UI.btn('k',X0+w1+10,Y,w2,50,'1,000',{disabled:m<1000||r<=1000,nofocus:m<1000||r<=1000}))this.done(1000);
    if(UI.btn('c',X0+w1+w2+20,Y,w2,50,'100',{disabled:m<100||r<=100,nofocus:m<100||r<=100}))this.done(100);
    if(UI.btn('no',X0,Y+62,W0,44,'Not now'))this.done(0);
    UI.footer([['a','Choose'],['b','Not now']]);
  }});

/** Pump at the bottom, let go when you dare. Distance is measured in ducks. */
Scenes.register('fund_swing',{
  enter(){this.t=0;this.best=num('fund_best');this.how=!has('fund_swung');this.reset();},
  reset(){this.a=.35;this.ph=0;this.st='go';this.good=0;this.msg=null;this.fx=0;},
  pos(){const an=this.a*Math.sin(this.ph),L=150;return[150+Math.sin(an)*L,96+Math.cos(an)*L,an];},
  pump(){const k=Math.abs(Math.sin(this.ph));if(this.last&&this.t-this.last<18)return;this.last=this.t;if(k<.42){this.a=Math.min(1.35,this.a+.13*(1-k*.8));this.good=16;this.msg=k<.16?'PERFECT':'GOOD';Sfx(k<.16?'timing_perfect':'timing_good');}else{this.a=Math.max(.3,this.a-.05);this.good=16;this.msg='TOO SOON';Sfx('bump');}},
  fly(){const[x,y,an]=this.pos(),w=this.a*Math.cos(this.ph)*.062*150*.9;this.st='fly';this.x=x;this.y=y;this.vx=Math.max(.6,Math.cos(an)*w);this.vy=-Math.sin(an)*w;this.x0=150;Sfx('whoosh');},
  end(d){Scenes.pop({d});},
  update(){if(Test.fast&&this.t>4)return this.end(26);
    if(this.how){if(Input.pressed('a')||Input.tap){Input.tap=null;this.how=false;Sfx('select');}else if(Input.pressed('b'))this.end(0);return;}
    if(this.good)this.good--;
    if(this.st==='go'){this.ph+=.052;const tp=Input.tap;if(Input.pressed('a')||tp&&!(tp.x>330&&tp.y>330)){Input.tap=null;this.pump();}if(Input.pressed('b')||Input.pressed('up')){Input.edge={};this.fly();}}
    else if(this.st==='fly'){this.x+=this.vx;this.y+=this.vy;this.vy+=.14;if(this.y>316){this.y=316;this.d=Math.max(1,Math.round((this.x-150)/15));this.st='land';this.lt=0;Sfx('thud');Fx.shake(3,12);}}
    else if(++this.lt>40){if(Input.pressed('b'))this.end(Math.max(this.d,this.top||0));}
    if(this.st==='land'&&this.lt===1){this.top=Math.max(this.top||0,this.d);if(this.d>this.best){this.best=this.d;this.rec=true;Sfx('win');}else this.rec=false;UI.setFocus('again','fund_swing');}},
  draw(){const cam=this.st==='go'?0:Math.max(0,this.x-240);const g=X.createLinearGradient(0,0,0,330);g.addColorStop(0,'#58b8f0');g.addColorStop(1,'#d8f4f8');X.fillStyle=g;X.fillRect(0,0,GW,GH);
    for(let i=0;i<5;i++){const x=((i*170-cam*.2)%800+800)%800-80;cutRect(x,50+i%3*34,70,16,'#ffffff',6);cutRect(x+16,40+i%3*34,36,18,'#ffffff',6);}
    X.fillStyle='#8cc87c';for(let x=-((cam*.4)%120)-120;x<GW+120;x+=120){X.beginPath();X.ellipse(x+60,330,90,54,0,0,7);X.fill();}
    X.fillStyle='#68b058';X.fillRect(0,318,GW,GH);X.fillStyle='#7cc468';X.fillRect(0,318,GW,8);
    for(let i=0;i<60;i++){const x=150+i*15-cam;if(x<-20||x>GW+20||i%5)continue;X.fillStyle='#fff';X.fillRect(x,326,2,i%10?8:14);if(i%10===0)T(String(i),x+1,356,18,'#e8ffe0','center');}
    if(cam<220){X.save();X.translate(-cam,0);for(const s of[-1,1]){X.strokeStyle='#38609c';X.lineWidth=9;X.beginPath();X.moveTo(150,90);X.lineTo(150+s*92,322);X.stroke();X.strokeStyle='#5c9cd8';X.lineWidth=5;X.stroke();}X.restore();}
    const P=this.st==='go'?this.pos():[this.x,this.y,this.st==='fly'?this.t*.12:0];
    const S=this.pos();X.save();X.translate(-cam,0);X.strokeStyle='#5c4838';X.lineWidth=3;const sx=this.st==='go'?S[0]:150+Math.sin(this.t*.05)*40,sy=this.st==='go'?S[1]:244;for(const d of[-9,9]){X.beginPath();X.moveTo(150+d,92);X.lineTo(sx+d,sy);X.stroke();}X.fillStyle='#d85848';X.fillRect(sx-15,sy-2,30,6);
    X.imageSmoothingEnabled=false;X.translate(P[0],P[1]);X.rotate(this.st==='go'?-P[2]:this.st==='fly'?P[2]:0);X.scale(3,3);Chars.draw(X,G.sprite||'player',0,this.st==='go'?4:4,'right',this.st==='fly'?1:0,{t:this.t});X.restore();
    if(this.st==='go'){const k=Math.abs(Math.sin(this.ph));cutRect(24,346,190,20,'#2c5040',5);cutRect(27,349,Math.max(10,184*clamp((this.a-.3)/1.05,0,1)),14,this.a>1.2?'#f86850':'#f8c838',4);T('HEIGHT',24,340,18,'#e8ffe0');if(k<.42){X.globalAlpha=.8;cutRect(150-30,262,60,6,'#fff8a0',3);X.globalAlpha=1;}
      if(this.good)TO(this.msg,150,300-this.good,22,this.msg==='TOO SOON'?'#ffb0a0':'#fff8a0','center','bold');
      if(UI.btn('fly',340,340,126,52,'LET GO!',{color:'#f8b0a0',nofocus:true}))this.fly();UI.footer([['a','Push'],['b','Let go']]);}
    if(this.st==='land'){if(this.lt>14){UI.panel(110,90,260,96,'box');H(this.d+(this.d===1?' DUCK':' DUCKS'),240,128,18,INK,'center');T(this.rec?'A new record!':'Best: '+this.best+' ducks',240,164,20,this.rec?'#c04838':'#5c5870','center');}
      if(this.lt>30){if(UI.btn('again',120,200,115,46,'Again'))this.reset();if(UI.btn('done',245,200,115,46,'Done'))this.end(Math.max(this.d,this.top||0));}UI.footer([['a','Choose'],['b','Done']]);}
    if(this.how){UI.panel(50,76,380,232,'box');H('THE SLOW SWING',240,112,14,INK,'center');wrap('Push when you go past the *bottom*. The seat lights up.'.replace(/\*/g,''),330,22).forEach((l,i)=>T(l,76,146+i*26,22));wrap('Let go on the way UP. Distances are in ducks.',330,22).forEach((l,i)=>T(l,76,204+i*26,22));if(UI.btn('go',150,250,180,44,'Get on',{color:'#b0e4a0'}))this.how=false;}
  }});

/** The pond, from above. Ten years of things people dropped very quietly and were too polite to splash about for. */
const SHOES=['A left shoe.','Another left shoe.','A third left shoe.','The RIGHT shoe.'];
const LOST=[['',2],['',2],['A very good stick.',1],['A kite. It\'s had enough.',4],['',2],['A trumpet. That explains the band.',5],['A sandwich. Still good.',6],['An umbrella. It\'s soaked.',7],['In a bottle: "Sorry about the shoes."',3],['',2]];
const lostPic=k=>pix('lost'+k,20,18,p=>{if(k===2){p.gpoly([[3,6],[9,6],[10,10],[17,11],[17,15],[3,15]],'#c85848');p.rect(2,14,16,2,'#fff4e0');p.line(9,8,12,10,'#fff');}else if(k===1){p.limb([[3,13],[16,5]],1.8,1.2,WOOD);p.line(10,9,11,4,WOOD[2],1.4);}else if(k===4){p.poly([[10,2],[17,9],[10,15],[3,9]],'#f06880');p.line(10,2,10,15,'#fff0f4');p.line(3,9,17,9,'#fff0f4');}else if(k===5){p.limb([[3,9],[13,9]],1.4,1.4,GOLD);p.poly([[12,9],[18,4],[18,14]],GOLD[3]);p.rect(6,5,1,3,GOLD[4]);p.rect(8,5,1,3,GOLD[4]);}else if(k===6){p.poly([[2,13],[10,4],[18,13]],'#f8e4b0');p.rect(3,11,14,2,'#e85868');p.rect(2,13,16,2,'#e0b070');}else if(k===7){const r=ramp('#5c78d0');p.ball(10,8,8,6,r);for(let y=9;y<15;y++)for(let x=0;x<20;x++)p.set(x,y,'#00000000');p.rect(9,2,2,1,GOLD[3]);p.line(10,9,10,15,'#c88850');p.line(10,15,13,15,'#c88850');p.line(6,3,4,8,r[1]);p.line(14,3,16,8,r[1]);}else{p.rect(8,3,4,4,'#a87848');p.ball(10,11,5,5,ramp('#78c8b0'));p.rect(8,9,5,4,'#fff8e0');}p.outline();});
Scenes.register('fund_boat',{
  enter(){this.t=0;this.x=330;this.y=190;this.vx=0;this.vy=0;this.dir=-1;this.how=true;this.msg='';this.mt=0;this.n=0;this.wake=[];
    this.items=LOST.map((l,i)=>({i,x:[104,250,130,410,300,196,384,90,250,352][i],y:[170,220,122,214,338,330,300,268,100,130][i],k:l[1]}));this.pads=[[150,130,1],[260,276,0],[96,232,1],[370,216,1],[230,346,0],[410,120,0],[184,196,0]];},
  update(){if(Test.fast&&this.t>4)return Scenes.pop({all:true});
    if(this.how){if(Input.pressed('a')||Input.tap){Input.tap=null;this.how=false;Sfx('honk',{r:1.6});}else if(Input.pressed('b'))Scenes.pop({all:false});return;}
    if(Input.pressed('b')){Sfx('back');return Scenes.pop({all:this.n>=LOST.length});}
    let ax=(Input.held('right')?1:0)-(Input.held('left')?1:0),ay=(Input.held('down')?1:0)-(Input.held('up')?1:0);if(ax||ay)this.to=null;if(Input.tap){this.to=[Input.tap.x,Input.tap.y];Input.tap=null;}if(Input.hold)this.to=[Input.hold.x,Input.hold.y];
    if(this.to){const dx=this.to[0]-this.x,dy=this.to[1]-this.y,d=Math.hypot(dx,dy);if(d<8)this.to=null;else{ax=dx/d;ay=dy/d;}}
    const q=Math.hypot(ax,ay)||1;this.vx=(this.vx+ax/q*.12)*.955;this.vy=(this.vy+ay/q*.12)*.955;this.x+=this.vx;this.y+=this.vy;if(ax)this.dir=ax>0?1:-1;
    const L=(this.x-240)/206,M=(this.y-218)/150,r=Math.hypot(L,M);if(r>1){this.x=240+L/r*206;this.y=218+M/r*150;this.vx*=-.5;this.vy*=-.5;}
    for(const l of this.pads){const dx=this.x-l[0],dy=(this.y-l[1])*1.4,d=Math.hypot(dx,dy);if(d<34&&d){l[0]-=dx/d*.7;l[1]-=dy/d*.5;l[0]=clamp(l[0],80,400);l[1]=clamp(l[1],110,320);this.vx*=.97;this.vy*=.97;}}
    if(this.t%9===0&&Math.hypot(this.vx,this.vy)>.5)this.wake.push([this.x-this.dir*16,this.y+10,0]);this.wake=this.wake.filter(w=>++w[2]<40);if(this.t%40===0&&(ax||ay))Sfx('splash',{v:.15,r:1.4});
    const g=this.items.find(i=>Math.hypot(i.x-this.x,(i.y-this.y)*1.2)<27);if(g){this.items=this.items.filter(i=>i!==g);this.n++;this.msg=g.k===2?SHOES[this.shoe=(this.shoe||0)+1,this.shoe-1]:LOST[g.i][0];this.mt=170;Sfx(this.n===LOST.length?'fanfare':'item');if(this.n===LOST.length)this.over=1;}
    if(this.mt)this.mt--;if(this.over&&++this.over>200)Scenes.pop({all:true});},
  draw(){X.fillStyle='#6cb458';X.fillRect(0,0,GW,GH);for(let i=0;i<90;i++){X.fillStyle=i%2?'#7cc468':'#5ca44c';X.fillRect((i*97)%GW,(i*61)%GH,6,2);}
    const el=(x,y,a,b,c)=>{X.fillStyle=c;X.beginPath();X.ellipse(x,y,a,b,0,0,7);X.fill();};el(240,222,236,180,'#c8a870');el(240,218,232,176,'#7c5c3c');el(240,220,230,174,'#a8e0f8');el(240,221,224,168,'#4c9ce0');el(250,230,170,120,'#3c88d0');el(230,240,90,60,'#3478c0');
    for(let i=0;i<16;i++){const x=50+(i*83)%380,y=84+(i*57)%270,k=Math.sin(this.t*.04+i)*4;if(Math.hypot((x-240)/215,(y-218)/158)<1){X.fillStyle='#a8dcf8';X.fillRect(x+k,y,14,2);X.fillRect(x+k+4,y+3,7,1);}}
    for(const w of this.wake){X.globalAlpha=1-w[2]/40;X.strokeStyle='#e0f6ff';X.lineWidth=2;X.beginPath();X.ellipse(w[0],w[1],5+w[2]*.5,2+w[2]*.2,0,0,7);X.stroke();}X.globalAlpha=1;X.imageSmoothingEnabled=false;
    for(const l of this.pads){el(l[0],l[1]+2,22,12,'#2c6890');el(l[0],l[1],22,12,'#3c8c48');el(l[0]-2,l[1]-2,17,8,'#5cb05c');X.strokeStyle='#2c7038';X.lineWidth=2;X.beginPath();X.moveTo(l[0],l[1]);X.lineTo(l[0]+20,l[1]-3);X.moveTo(l[0],l[1]);X.lineTo(l[0]-8,l[1]+9);X.stroke();if(l[2]){el(l[0]-4,l[1]-5,7,5,'#f8b0d0');el(l[0]-4,l[1]-7,4,3,'#fff0f8');}}
    const Z=[...this.items.map(i=>[i.y,()=>{const b=Math.sin(this.t*.05+i.i)*2;X.globalAlpha=.4;el(i.x,i.y+12,16,4,'#d8f4ff');X.globalAlpha=1;X.drawImage(lostPic(i.k),i.x-20,i.y-18+b,40,36);}]),[this.y,()=>{X.save();X.translate(this.x,this.y+20+Math.sin(this.t*.07)*1.5);X.scale(this.dir>0?-2:2,2);const f=Math.floor(this.t/14)%2;X.drawImage(pix('dk'+f,44,34,p=>{p.at(1,1);duckBoat(p,f);}),-22,-34);X.drawImage(pix('cap'+f,14,14,p=>tinyDuck(p,f)),-20,-39);Chars.draw(X,G.sprite||'player',3,-12,'left',0,{t:this.t});X.fillStyle='#f8f4e8';X.fillRect(-6,-14,19,6);X.fillStyle='#d8ccc0';X.fillRect(-6,-9,19,1);X.restore();}]];
    Z.sort((a,b)=>a[0]-b[0]).forEach(z=>z[1]());for(let i=0;i<14;i++){const x=i<7?16+i*9:404+(i-7)*9,y=GH-52-(i*37)%34;X.fillStyle='#3c7c3c';X.fillRect(x,y-22,3,40);X.fillStyle='#8a5830';X.fillRect(x-1,y-34,5,14);}
    UI.header('LOST AND FOUND',this.n+' of '+LOST.length);
    if(this.mt>0){const w=Math.min(456,textW(this.msg,22)+36);UI.panel((GW-w)/2,342,w,44,'box');T(this.msg,GW/2,371,22,INK,'center');}
    if(this.how){UI.panel(50,116,380,196,'box');H('THE DUCK BOAT',240,152,14,INK,'center');wrap((Input.mode==='touch'?'Tap where you want to go.':Input.mode==='pad'?'Steer with the stick or the d-pad.':'Steer with the arrow keys, or click where you want to go.')+' Ten years of lost things are out there.',330,22).forEach((l,i)=>T(l,76,184+i*26,22));if(UI.btn('go',150,254,180,44,'Cast off',{color:'#b0e4a0'})){this.how=false;Sfx('honk',{r:1.6});}}
    UI.footer(this.how?[['a','Cast off'],['b','Get out']]:[['b','Get out']]);}});

/** Once round. Everywhere you have been comes up over the trees. */
const SEEN=[['MOSSY WOODS','c2',30],['LILYPORT','c3',86],['MUSHROOM HOLLOW','c4',142],['HIGH, HIGH, HIGH','c5',206],['THE HIVE','c6',262],["JOAD'S REST",'c8',318],['MUSHI CITY','c9',378],['FORMICA (LOOK DOWN)','c12',436]];
const land=i=>pix('ld'+i,60,70,p=>{const b=68,D=(c,k=.25)=>mixHex(c,'#a898d0',k);
  if(i===0)for(const[x,h]of[[8,20],[18,28],[30,24],[42,30],[52,20]])p.ball(x,b-h/2,8,h/2+4,ramp(D('#3c8c50')));
  if(i===1){p.rect(4,b-5,52,5,D('#58a8e0'));p.poly([[25,b-4],[27,b-40],[33,b-40],[35,b-4]],D('#fff8f0'));for(const y of[34,22,11])p.rect(26,b-y,8,5,D('#e05858'));p.rect(26,b-47,8,7,'#fff0a0');p.poly([[24,b-47],[36,b-47],[30,b-54]],D('#d84848'));}
  if(i===2)for(const[x,h,r,c]of[[14,24,11,'#c868b0'],[32,38,15,'#e05868'],[48,20,9,'#8878d8']]){p.limb([[x,b],[x,b-h]],3,2.4,ramp(D('#f4e8d8')));p.ball(x,b-h,r,r*.6,ramp(D(c)));p.ell(x-r*.4,b-h-2,2,1.4,'#fff');p.ell(x+r*.3,b-h-1,1.6,1.2,'#fff');}
  if(i===3){p.limb([[30,b],[27,b-24],[32,b-44],[30,b-62]],7,2.4,ramp(D('#7c5c98')));for(const[y,s]of[[22,1],[34,-1],[46,1],[56,-1]]){p.ball(30+s*9,b-y,9,4,ramp(D('#58a868')));}p.rect(28,b-66,4,4,'#fff0a0');}
  if(i===4){for(const[y,r]of[[6,20],[15,19],[24,16],[32,12],[39,7]])p.ball(30,b-y,r,6,ramp(D('#f0b030',.12)));p.ell(30,b-8,4,5,'#7c4818');}
  if(i===5){p.ball(18,b,22,16,ramp(D('#e8c080')));p.ball(44,b+2,20,12,ramp(D('#d8a868')));p.rect(28,b-24,12,14,D('#c88858'));p.rect(26,b-26,16,3,D('#a86840'));p.rect(33,b-18,3,8,'#fff0a0');}
  if(i===6)for(const[x,h,w]of[[4,26,9],[14,44,10],[25,34,8],[34,58,11],[46,38,10]]){p.rect(x,b-h,w,h,D('#5868a8'));p.rect(x,b-h,2,h,D('#90a0e0'));for(let y=b-h+4;y<b-3;y+=5)for(let q=x+3;q<x+w-1;q+=3)if((q*7+y*3)%5)p.set(q,y,'#ffe890');}
  if(i===7){p.ball(30,b+2,26,22,ramp(D('#a87850')));p.ell(30,b-19,5,2.2,'#4c2c20');for(let q=0;q<9;q++)p.rect(30-q*3,b-17+q*2,2,1,'#302018');}
  p.outline('#4c447c');});
const VILLAGE=[['shop_general',-4,0],['shop_bakery',84,3],['school',172,-6],['museum',300,0],['house',408,2,{roof:'#5878c8'}]];
/** A map picture washed towards a colour: distance by day, dark by night */
function tinted(def,o,seed,c,a){const k='tn'+def.id+seed+c+a;let q=kept.get(k);if(q)return q;const im=objArt(def,{o,seed,def,w:def.w,h:def.h},0);q=makeCanvas(im.width,im.height);const g=q.getContext('2d');g.drawImage(im,0,0);if(a){g.globalCompositeOperation='source-atop';g.globalAlpha=a;g.fillStyle=c;g.fillRect(0,0,q.width,q.height);}kept.set(k,q);return q;}
Scenes.register('fund_ride',{
  enter(a){this.t=0;this.who=a.who;this.k=0;this.st='up';this.i=0;this.lt=0;this.line=0;this.places=SEEN.map((s,i)=>i).filter(i=>questReached(SEEN[i][1])||has('gameDone'));this.song=Audio2.song()&&Audio2.song().name;Music('memory');
    const L={jesse:['jesse',['You can see your bed from here.','(You know where your bed is.)']],pip:['pip',['I CAN SEE MY MOM! MOM! *MOM!*','She\'s waving! She\'s... she\'s pointing at the *dishes*.']],c1_plum:['c1_plum',['One. Two. Three. Four.','...Well, that\'s every *place* I know.']]}[this.who];this.L=L?L[1]:['It gets very quiet. The good kind.'];this.name=L?CAST[L[0]].name:'';},
  out(){if(this.song)Music(this.song);Scenes.pop({});},
  update(){if(Test.fast&&this.t>4)return this.out();if(Input.pressed('b')){Sfx('back');return this.out();}const go=Input.pressed('a')||Input.tap;if(Input.tap)Input.tap=null;
    if(this.st==='up'){this.k=Math.min(1,this.k+(go||this.fast?.02:1/420));if(go)this.fast=true;if(this.t%50===0&&this.k<.95)Sfx('click',{v:.3,r:.7});if(this.k>=1){this.st='look';this.lt=0;Sfx('squeak',{v:.5});}}
    else if(this.st==='look'){this.lt++;const n=Math.floor(this.lt/54);if(n<this.places.length&&this.lt%54===1)Sfx('chime',{r:TUNE[n%5],v:.6});if(go)this.lt=n<this.places.length?(n+1)*54:this.lt;if(n>=this.places.length){this.st='talk';this.lt=0;}}
    else if(this.st==='talk'){this.lt++;if(this.lt>30&&(go||this.lt>190)){this.lt=0;if(++this.line>=this.L.length){this.st='sit';}}}
    else if(this.st==='sit'){if(++this.lt>120||go){this.st='down';}}
    else{this.k-=go||this.fast2?.02:1/300;if(go)this.fast2=true;if(this.k<=0)this.out();}},
  draw(){const k=ease.inOut(clamp(this.k,0,1)),n=G.flags.fund_time==='night',day=G.flags.fund_time&&G.flags.fund_time!=='dusk'&&!n,C=n?['#141c48','#38407c','#6c5c94']:day?['#4ca8e8','#98d8f4','#e8f4e0']:['#5c58a8','#f09098','#ffd890'];
    const g=X.createLinearGradient(0,0,0,330);g.addColorStop(0,C[0]);g.addColorStop(.6,C[1]);g.addColorStop(1,C[2]);X.fillStyle=g;X.fillRect(0,0,GW,GH);
    if(!day)for(let i=0;i<40;i++){X.fillStyle='#fff';X.globalAlpha=(n?.8:.35)*(.5+.5*Math.sin(this.t*.05+i));X.fillRect((i*137)%GW,(i*53)%170,2,2);}X.globalAlpha=1;
    if(!day){cutRect(388,38,44,44,'#fff8d8',14);cutRect(396,46,8,8,'#e8dcb0',3);cutRect(412,60,10,10,'#e8dcb0',3);if(has('gameDone')){X.fillStyle='#d8505c';X.fillRect(410,26,10,7);X.fillStyle='#48405c';X.fillRect(409,26,2,14);}}
    for(let i=0;i<4;i++)cutRect(((i*160+this.t*.15)%620)-100,70+i*26+k*20,92,12,n?'#5058904c':'#ffffff66',6);
    X.imageSmoothingEnabled=false;const H0=190+(1-k)*24,D=1-k;
    // the far country, then the near woods, then the roofs
    X.fillStyle=n?'#3c4478':'#9c90c0';for(let i=0;i<8;i++){X.beginPath();X.ellipse(i*70,H0+66,64,34+(i*7)%16,0,0,7);X.fill();}
    this.places.forEach((i,j)=>{const s=SEEN[i],lit=this.st==='look'&&Math.floor(this.lt/54)===j,up=lit?Math.sin(clamp(this.lt%54/54,0,1)*Math.PI)*7:0;X.drawImage(land(i),s[2]-52*1,H0-52-up+(i%2)*8,96,112);});
    // the woods and the village are the real ones, seen from the front
    // each belt of trees is drawn once and kept; after that it only slides
    const wood=(y,z,tint,a,dx,rows,fill)=>{X.fillStyle=fill;X.fillRect(0,Math.round(y),GW,GH);const k='wood'+[z,tint,a,dx,rows,n],up=50*z;let c=kept.get(k);
      if(!c){c=makeCanvas(GW,up+rows*17*z+50*z);const g=c.getContext('2d');g.imageSmoothingEnabled=false;for(let r=0;r<rows;r++)for(let i=-1;i*24*z<GW+40;i++){const q=(i*7+r*5+9)%6,im=tinted(OBJ.tree,{},q*167,n?'#141c50':tint,n?.62:a);g.drawImage(im,Math.round(i*24*z+dx+(r%2)*12*z+(q%3)*3-20),Math.round(up+r*17*z-im.height*z*.55+(q%2)*4*z),im.width*z,im.height*z);}kept.set(k,c);}
      X.drawImage(c,0,Math.round(y)-up);};
    wood(H0+72-D*130,1,'#a0a8d8',.46,0,2,n?'#1c2c58':'#5c9088');wood(H0+104-D*170,1,'#7898b8',.18,9,4,n?'#182850':'#387850');
    const vy=H0+176-D*190;X.fillStyle=n?'#1c3458':'#7cc468';X.fillRect(0,vy-22,GW,GH);X.fillStyle=n?'#4c4c70':'#dcb880';X.fillRect(0,vy-4,GW,14);
    VILLAGE.forEach(([t,x,y,o])=>{if(!OBJ[t])return;const im=tinted(OBJ[t],n?Object.assign({lit:true},o):o||{},n?4:3,'#141c50',n?.34:0);X.drawImage(im,x,vy+y-im.height);});
    wood(vy+44-D*170,2,'#000000',0,0,7,n?'#142448':'#2c6c40');
    // your seat, from behind
    const sw=Math.sin(this.t*.03)*3*(this.st==='talk'||this.st==='sit'?.4:1);X.save();X.translate(GW/2+sw,GH+6);X.fillStyle='#48506c';X.fillRect(-122,-190,6,190);X.fillRect(116,-190,6,190);X.scale(4.4,4.4);const two=!!this.who;Chars.draw(X,G.sprite||'player',two?-10:0,-3,'up',0,{t:this.t});if(two)Chars.draw(X,this.who==='c1_plum'?'man5':this.who,10,-3,'up',0,{t:this.t});X.restore();
    X.fillStyle='#7c3040';X.fillRect(sw|0,GH-54,GW,60);X.fillStyle='#e85868';X.fillRect(sw|0,GH-54,GW,40);X.fillStyle='#f88c94';X.fillRect(sw|0,GH-54,GW,5);X.fillStyle='#f8d458';for(let x=16;x<GW;x+=44){X.beginPath();X.arc(x+sw,GH-38,4,0,7);X.fill();}
    if(this.st==='look'){const j=Math.floor(this.lt/54),i=this.places[j];if(i!==undefined){const s=SEEN[i],w=textW(s[0],20,'bold')+24,x=clamp(s[2]-w/2,8,GW-w-8);UI.panel(x,H0-92,w,34,'dark');T(s[0],x+w/2,H0-69,20,'#fff8d8','center','bold');}}
    if(this.st==='talk'){const l=this.L[this.line],W=420,ln=wrap(l,W-40,22);UI.panel(30,20,W,40+ln.length*26+(this.name?16:0),'box');if(this.name)H(this.name,50,46,12,'#a04838');ln.forEach((q,i)=>T(q,50,(this.name?72:52)+i*26,22));}
    UI.footer([['a',this.st==='up'||this.st==='down'?'Faster':'Next'],['b','Skip']]);}});
if(typeof window!=='undefined')window.FUND={F,LIST,up,pot,rem,offers,pay,meet,giving,opening};
})();
