'use strict';
// ─────────────────────────────────────────────────────────────
// Chapter 2 · WEEDS
// A pond with a king, a town on stilts, one very important rake,
// and the first really big clue that somebody up there is lost.
// Clues planted: the perfect circle, slip #2, the courier who already tried Sal,
// the light with its blinker on, "J. (+1 small)" in the guest book.
// ─────────────────────────────────────────────────────────────
(()=>{
// ── art for this chapter ────────────────────────────────────
// A town of its own color: honey planks over green-blue water, and a palace made of leftovers.
THEMES.ch02_lily=Object.assign({},THEMES.pond,{ground:['grass','#7cc46c'],water:'#3a94c4',planks:'#c8925c',cliff:['#a8b0a0','#7c7c80'],flower:['#f8f8f0','#f0a0d0','#f8d860']});delete THEMES.ch02_lily._r;
THEMES.ch02_palace=Object.assign({},THEMES.home,{rug:'#8c3aa8',floor:'#d8b080',floor2:'#e8e0f0',wall:['#dcc4ec','#7c5a94']});delete THEMES.ch02_palace._r;
THEMES.ch02_hut=Object.assign({},THEMES.home,{rug:'#3f86a8',floor:'#cf9c62',wall:['#cfe4dc','#6c8c8c']});delete THEMES.ch02_hut._r;
const hx=c=>"#"+c.map(v=>v.toString(16).padStart(2,"0")).join("");
const FONT={A:'.#.#.####.##.#',B:'##.#.###.#.###.',C:'.###..#..#...##',D:'##.#.##.##.###.',E:'####..##.#..###',G:'.###..#.##.#.##',I:'###.#..#..#.###',K:'#.##.###.#.##.#',N:'###.##.##.##.##.#',O:'.#.#.##.##.#.#.',P:'##.#.###.#..#..',R:'##.#.###.#.##.#',S:'.###...#...###.',T:'###.#..#..#..#.',Y:'#.##.#.#..#..#.',W:'#.##.######.##.#',L:'#..#..#..#..###',F:'####..##.#..#..',U:'#.##.##.##.####'};
/** Tiny 3x5 capitals, for painted signs */
const sign3=(p,t,x,y,c)=>{for(const ch of t){const g=FONT[ch];if(g)for(let i=0;i<15;i++)if(g[i]==='#')p.set(x+i%3,y+Math.floor(i/3),c);x+=4;}};
FONT.A='.#.#.#####.##.#';FONT.N='##.#.##.##.##.#';FONT.W='#.##.##.#####.#';FONT.C='.###..#..#...##';FONT.E='####..##.#..###';FONT.S='.###...#...###.';FONT.D='##.#.##.##.###.';

/** A heap of pond weed that nobody has argued with for nine years. v picks what is sticking out of it. */
defObj('ch02_weeds',{w:2,h:2,size:[46,42],frames:2,fps:1.4,art(p,o,s,f){const g=ramp('#3f8a48'),d=ramp('#2c6a48'),l=ramp('#78b850');
  p.ell(23,35,21,6,'#18283247');
  p.ball(12,29,11,8,d,{dither:.4});p.ball(34,29,11,8.5,d,{dither:.4});p.ball(23,24,15,12-f*.5,g,{dither:.4});p.ball(16,20+f*.5,8,6,g);p.ball(30,19,8,6,g);
  p.clip();for(const[a,b,c,e,q,h]of[[4,34,8,20,18,14],[12,38,14,24,26,12],[22,38,20,26,33,14],[40,36,40,24,30,14],[30,38,34,28,24,20],[8,24,14,18,22,26]]){p.curve(a,b,c,e,q,h,g[0],1.6);p.curve(a+1,b-1,c+1,e-1,q+1,h-1,l[2],1);}p.unclip();
  for(const[x,y,x2]of[[4,30,1],[9,36,6],[37,36,41],[43,30,46],[20,37,18],[29,38,31]])p.curve(x,y,(x+x2)/2,y+4,x2+(f?1:0),y+5,g[1],1.8);
  for(const[x,y]of[[12,15],[31,13],[22,11]]){p.limb([[x,y+3],[x+(f?1:0),y-3]],1.4,.6,l);}
  const v=o.v||0;
  if(v===0){const b=ramp('#a86838');p.limb([[27,15],[28,7],[27,3]],3.6,3.2,b);p.limb([[27,4],[33,3]],2.6,2.2,b);p.rect(24,12,7,2,b[4]);p.set(28,7,b[0]);p.set(28,9,b[0]);}
  if(v===1){p.poly([[14,13],[18,4],[22,13]],'#cfe8f0');p.rect(17,1,3,5,'#a8d0e0');p.rect(17,0,3,2,'#c8925c');p.line(17,6,16,11,'#ffffff');p.gpoly([[27,10],[31,5],[36,8],[35,13],[29,14]],'#58c8d8');p.line(30,7,33,8,'#ffffff');}
  if(v===2){const m=ramp('#e88aa8');for(let a=0;a<5;a++){const q=a*1.256-1.57;p.ball(30+Math.cos(q)*3.4,11+Math.sin(q)*3,2,1.8,m);}p.ball(30,11,1.5,1.4,'#f8d848');p.ball(16,14,3,3,'#a8c8d8');p.set(15,13,'#ffffff');}
  if(v===3){p.poly([[18,3],[29,1],[31,9],[20,12]],'#fff8e8');p.line(20,5,27,4,'#e85040',1);p.line(21,7,28,6,'#8890a8',1);p.line(18,3,29,1,'#ffffff');p.set(28,2,'#ffffff');p.set(20,10,'#a8d8f0');}
  p.outline();for(const[x,y]of[[10,25],[25,17],[35,24]])p.set(x+(f?1:0),y,'#e8fff0');}});

/** Invisible. Tells tools/mapview.js that a heap of weeds is a way through, once you have the rake. */
defObj('ch02_way',{w:1,h:1,flat:true,solid:false,draw(){}});

/** The royal chain: across a two-tile boardwalk that runs left to right. */
defObj('ch02_chain',{w:1,h:2,size:[26,56],art(p){const w=ramp('#8a5a38'),m=ramp('#a8b0c0');
  for(const y of[12,50]){p.limb([[13,y+3],[13,y-9]],3,2.6,w);p.ball(13,y-10,3.2,2.6,ramp('#f0c040'),{spec:true});p.rect(10,y-4,6,1,w[0]);}
  for(let i=0;i<13;i++){const t=i/12,y=7+t*38,x=13+Math.sin(t*Math.PI)*3;p.ring(x,y,i%2?1.2:2,i%2?2.2:1.8,m[i%3===0?4:2],1.1);}
  p.ball(16,26,8.5,8.5,ramp('#f4e8c8'));p.ring(16,26,7.4,7.4,'#c8372c',1.2);p.sprite(12,22,['y...y...y','yy.yyy.yy','yyyyyyyyy','yryyryyry','yyyyyyyyy'],{y:'#e0a020',r:'#c83058'});p.rect(12,29,9,2,'#7c4a98');p.outline();}});

/** A rope with something on the end of it: post, line, bobbing cork. o.flip: the water is on the left. */
defObj('ch02_rope',{w:1,h:1,frames:4,fps:4,size:[46,30],art(p,o,s,f){const w=ramp('#9c6a40'),X=x=>o.flip?45-x:x,b=[0,1,2,1][f],pull=o.up?0:1;
  p.limb([[X(23),26],[X(23),10]],3.6,3.2,w);p.ell(23+(o.flip?-.5:0),9,3.4,2,w[4]);p.rect(X(23)-4,14,8,3,'#e8dcb8');p.rect(X(23)-4,16,8,1,'#a89878');
  p.poly([[X(20),12],[X(16),13],[X(17),18],[X(20),16]],'#e04848');
  if(pull){p.curve(X(26),15,X(33),13+b*.5,X(39),23+b,'#e8dcb8',1.2);p.curve(X(26),16,X(33),14+b*.5,X(39),24+b,'#8c7a58',.8);p.ball(X(40),23+b,3,2.8,ramp('#e85040'),{spec:true});p.rect(X(40)-2,23+b,5,1,'#fff8f0');}
  p.outline();if(pull){p.ring(X(40),26,5,1.6,'#d8f4ff',.8);}}});

/** Victoria pads: big enough to stand on, with a turned-up rim. */
defObj('ch02_pad',{w:2,h:2,flat:true,solid:false,size:[38,34],variants:3,art(p,o,s){const g=ramp('#5aa850'),r=ramp('#a8cc68');
  p.ell(20,19,17.5,13.5,'#10325a59');p.ell(19,16,17.5,13.5,r[1]);p.ell(19,15.5,16.5,12.6,r[3]);p.ell(19,16,15,11.2,g[2]);
  p.clip();for(let i=0;i<11;i++){const a=i/11*6.283+s;p.line(19,16,19+Math.cos(a)*16,16+Math.sin(a)*12,g[3],1);}p.ell(12,11,5,2.6,g[3]);p.unclip();
  const a=.6+s*1.9;p.poly([[19,16],[19+Math.cos(a)*19,16+Math.sin(a)*15],[19+Math.cos(a+.3)*19,16+Math.sin(a+.3)*15]],'#3a94c4');
  p.ball(19,16,1.6,1.2,r[4]);p.outline();if(s===2){for(let k=0;k<7;k++){const q=k*.9;p.ball(28+Math.cos(q)*3.4,9+Math.sin(q)*2.2,2,1.6,ramp('#f098c0'));}p.ball(28,8.6,1.6,1.2,'#f8e070');}}});

/** A market barge: deck you can walk on, painted hull, tires and a name. */
defObj('ch02_barge',{w:6,h:4,flat:true,solid:false,oy:11,size:[108,84],art(p,o){const h=ramp(o.c||'#d05848'),d=ramp('#d0a068'),t=ramp('#f4ead0');
  p.ell(56,74,52,9,'#10285059');
  p.poly([[2,14],[8,6],[100,6],[106,14],[106,62],[98,76],[10,76],[2,62]],h[1]);p.poly([[2,60],[106,60],[98,76],[10,76]],h[2]);p.rect(3,60,103,2,h[4]);p.rect(4,66,100,2,t[3]);for(let x=10;x<100;x+=9)p.line(x,69,x+1,75,h[1]);
  p.poly([[6,14],[10,9],[98,9],[102,14],[102,56],[98,60],[10,60],[6,56]],d[2]);p.clip();
  for(let y=9;y<60;y+=6){p.rect(5,y,98,1,d[0]);p.rect(5,y+1,98,1,d[3]);for(let k=0;k<3;k++){const x=8+((y*7+k*37)%90);p.rect(x,y+1,1,5,d[1]);}}p.unclip();
  p.rect(6,55,96,2,d[4]);p.rect(6,57,96,3,h[3]);p.rect(6,9,96,2,h[3]);p.rect(4,12,3,46,h[3]);p.rect(101,12,3,46,h[3]);
  for(const x of[22,54,86]){p.ring(x,70,4.4,4.4,'#3a3a48',2.4);p.ring(x,70,4,4,'#585868',.8);}
  p.outline();for(const x of[4,40,78,98])p.rect(x,78,8,1,'#d8f4ff');}});

/** THE DRY SOCK: two stories of inn, one sock. Built out of the same planks as its neighbors. */
defObj('ch02_inn',{w:8,h:4,doorX:4,oy:3,size:[156,182],frames:4,fps:4,art(p,o,s,f){const lit=!!o.lit,q=new Px(96,122);OBJ.stilt_house.art(q,{roof:'#c85878',wall:'#f4e0a8',shutter:'#4c9088',doorCol:'#3f7ca0',bloom:'#f0a0d0',v:1,lit},1,f*2);
  const crop=(sx,sy,w,h,x,y,flip)=>{for(let j=0;j<h;j++)for(let i=0;i<w;i++){const v=q.get(sx+(flip?w-1-i:i),sy+j);if(v>>>24){const c=[v&255,v>>8&255,v>>16&255];p.set(x+i,y+j,hx(c));}}};
  const W=ramp('#f4e0a8'),R=ramp('#c85878'),T=ramp('#a8784c');
  crop(0,8,96,97,30,22);                                       // the house, promoted to the first floor
  // ground floor
  p.rect(12,126,132,38,W[2]);for(let y=126;y<164;y+=5){p.rect(12,y,132,1,W[1]);p.rect(12,y+1,132,1,W[3]);}
  for(const x of[12,141]){p.rect(x,122,3,42,'#fff8ec');p.rect(x+2,122,1,42,'#c8a898');}
  for(const x of[17,45,86,114]){crop(10,79,27,22,x,138);}
  crop(37,82,22,24,67,140);
  // skirt roof between the floors
  for(let j=0;j<17;j++){const x0=12-j*.55,x1=144+j*.55;for(let x=Math.round(x0);x<x1;x++){const row=Math.floor(j/4),u=(x+row*4)%8;p.set(x,115+j,j%4===3?R[1]:u===0?R[1]:j%4===0?R[3]:R[2]);}}p.rect(3,131,151,2,'#fff8ec');p.rect(3,133,151,1,'#a06868');p.rect(12,134,132,3,'#3c28504d');
  // balcony rail
  for(let x=14;x<142;x+=5)p.rect(x,107,2,9,'#fff8ec');p.rect(12,105,132,2,'#fffdf4');p.rect(12,107,132,1,'#c8a898');p.rect(12,114,132,2,'#e8d0b8');
  // deck and stilts
  crop(4,104,34,18,4,162);crop(4,104,34,18,38,162);crop(62,104,30,18,90,162);crop(4,104,34,18,120,162);crop(36,104,28,18,64,162);
  // the sign
  p.rect(140,84,2,22,T[1]);p.rect(118,84,24,2,T[2]);p.rect(120,87,20,16,'#7a4a30');p.rect(121,88,18,14,'#f8ecc8');sign3(p,'INN',125,95,'#7a4a30');p.sprite(126,89,['..rr..','..ww..','..rrr.','..wwww'],{r:'#d84858',w:'#ffffff'});
  // the sock itself, out to dry
  p.line(104,34,150,52,'#8c7a68',1);p.rect(149,48,3,58,T[2]);p.rect(149,48,1,58,T[4]);const sw=[0,1,0,-1][f];
  for(let j=0;j<24;j++){const c=Math.floor(j/4)%2?'#ffffff':'#e05060',x=124+Math.round(j/24*sw);p.rect(x,43+j,9,1,c);p.set(x+8,43+j,Math.floor(j/4)%2?'#c8c8dc':'#a83048');}p.ball(131+sw,69,8.5,5,ramp('#e05060'));p.ball(136+sw,70,4,4,'#ffffff');p.rect(125,41,3,3,'#e8c888');p.rect(130,43,3,3,'#e8c888');
  p.outline();
  // paper lanterns under the eave
  [20,40,60,96,116,136].forEach((x,i)=>{const c=['#f8a848','#f07088','#78d0c0'][i%3];p.rect(x+2,133,1,2,'#584050');p.ball(x+2.5,138,3.4,3.6,lit?ramp(mixHex(c,'#fff0b0',.45)):ramp(c));p.rect(x+1,141,4,1,'#584050');if(lit)p.rect(x+1,136,2,3,'#fffbe0');});},
  get light(){return[{x:24,y:-34,r:44,c:'#ffb860',a:.7},{x:62,y:-34,r:44,c:'#ff9c80',a:.7},{x:100,y:-34,r:44,c:'#ffd080',a:.7},{x:132,y:-34,r:44,c:'#90e0c0',a:.5},{x:64,y:-84,r:40,c:'#ffd890',a:.5}];}});

/** The throne. It folds. */
defObj('ch02_throne',{w:2,h:2,size:[44,60],art(p){const w=ramp('#b07c48'),g=ramp('#e8b430'),v=ramp('#8c3aa8');p.ell(22,55,19,4,'#1e14324d');
  p.limb([[7,54],[12,8]],2.4,2,w);p.limb([[37,54],[32,8]],2.4,2,w);
  for(let y=12;y<42;y++)for(let x=13;x<32;x++)p.set(x-(y>12?0:0),y,Math.floor((x-13)/4)%2?'#fff4e4':['#c83c58','#d84c68'][x%4===1?1:0]);p.rect(12,40,21,2,w[4]);
  p.ball(22,43,13,4.5,v,{dither:.4});p.rect(9,46,26,6,v[1]);p.rect(9,46,26,1,v[4]);for(const x of[9,34])p.ball(x,43,2,2,g,{spec:true});
  p.limb([[6,36],[12,36]],2.4,2.4,w);p.limb([[32,36],[38,36]],2.4,2.4,w);p.ball(6,35,3,3,g,{spec:true});p.ball(38,35,3,3,g,{spec:true});
  p.poly([[8,12],[8,3],[13,8],[17,1],[22,7],[27,1],[31,8],[36,3],[36,12]],g[2]);p.rect(8,10,29,3,g[3]);p.rect(8,12,29,1,g[1]);for(const[x,c]of[[13,'#e84060'],[22,'#48b0e0'],[31,'#58c868']])p.ball(x,10,1.7,1.7,c,{spec:true});for(const[x,y]of[[8,3],[17,1],[27,1],[36,3]])p.ball(x,y,1.6,1.6,'#c0c8d0',{spec:true});
  p.outline();}});

/** Palace portraits. who: sal | side | frog | friends | feet */
defObj('ch02_portrait',{w:1,h:1,solid:false,size:[22,26],oy:-3,art(p,o){const g=ramp('#d8a030');p.rect(1,1,20,23,g[2]);p.rect(1,1,20,1,g[4]);p.rect(1,1,1,23,g[4]);p.rect(20,1,1,23,g[1]);p.rect(1,23,20,1,g[0]);const bg={sal:'#6a4a90',side:'#3f7c90',frog:'#c89858',friends:'#e8e0d0',feet:'#8c4860'}[o.who];p.rect(3,3,16,19,bg);p.clip();const s=ramp('#f0b890');
  if(o.who==='sal'||o.who==='side'){const dx=o.who==='side'?-1:0;p.ball(11,23,7,5,'#d83c50');p.ball(11+dx,14,4.4,4.6,s);p.ball(11+dx,18,4.2,2.6,'#e0783c');p.poly([[6,11],[6,5],[9,8],[11,4],[13,8],[16,5],[16,11]],'#f0c040');p.set(9+dx,14,'#302038');if(!dx)p.set(13,14,'#302038');}
  if(o.who==='frog'){const f=ramp('#58b048');p.ball(11,18,7,5,f);p.ball(7,12,2.6,2.6,f);p.ball(15,12,2.6,2.6,f);p.set(7,12,'#201828');p.set(15,12,'#201828');p.curve(6,18,11,21,16,18,f[0]);p.poly([[8,9],[8,5],[11,7],[14,5],[14,9]],'#f0c040');}
  if(o.who==='feet'){p.rect(6,5,4,12,s[2]);p.rect(12,5,4,12,s[2]);p.ball(6,18,3.4,2,s);p.ball(15,18,3.4,2,s);}
  if(o.who==='friends'){p.line(5,20,17,5,'#d8d0c0');}
  p.unclip();p.outline();}});

/** The lamp of Lilyport light: a glass beehive. */
defObj('ch02_lamp',{w:2,h:2,size:[44,64],frames:4,fps:4,light:{y:-34,r:120,c:'#fff0c0',flicker:true},art(p,o,s,f){const b=ramp('#c89030'),g=ramp('#a8dce8');p.ell(22,59,18,4,'#1e14324d');
  p.poly([[8,58],[12,46],[32,46],[36,58]],b[2]);p.rect(12,46,20,2,b[4]);p.rect(8,56,28,2,b[1]);
  p.ell(22,28,13,18,g[2]);p.clip();for(let y=10;y<47;y+=4){p.rect(8,y,28,1,g[1]);p.rect(8,y+1,28,1,g[4]);}p.ball(22,28,6+f%2,9,'#fff4a0');p.ell(22,28,3,5,'#ffffff');p.rect(9+f*7,10,3,40,'#ffffff8c');p.unclip();
  for(const x of[9,35])p.rect(x-1,12,2,35,b[2]);p.poly([[10,12],[22,3],[34,12]],b[3]);p.rect(9,11,26,2,b[1]);p.ball(22,3,2,2,b,{spec:true});p.outline();}});

/** Bucket of consequences */
defObj('ch02_bucket',{w:1,h:1,frames:2,fps:2,size:[20,24],art(p,o,s,f){const m=ramp('#9cb0c0');p.ell(10,21,8,2.4,'#1e14324d');p.poly([[3,9],[17,9],[15,21],[5,21]],m[2]);p.rect(4,12,2,7,m[4]);p.rect(3,13,14,1,m[1]);p.ell(10,9,7,2.4,m[4]);p.ell(10,9,5.6,1.7,'#3a88b8');
  for(let i=0;i<(o.n||1);i++){const x=6+i*3.6;p.limb([[x,9],[x-1,4+((f+i)%2)]],1.3,.7,'#8a6a40');p.limb([[x+1,9],[x+2,4+((f+i+1)%2)]],1.3,.7,'#8a6a40');}p.outline();}});

/** Start arch for the regatta */
defObj('ch02_arch',{w:5,h:1,solid:['#...#'],size:[88,60],art(p,o){const r=['#e04c50','#fff8f0'];for(const x of[4,79]){for(let y=10;y<57;y++)p.rect(x,y,4,1,r[Math.floor((y+x)/6)%2]);p.ball(x+2,8,3.4,3.4,ramp('#f0c040'),{spec:true});p.rect(x-1,55,6,3,'#8a5a38');}
  p.poly([[7,12],[79,12],[79,27],[43,30],[7,27]],'#fff8ec');p.poly([[7,25],[43,28],[79,25],[79,27],[43,30],[7,27]],'#3a88c0');p.rect(7,12,73,2,'#e04c50');if(o.t)sign3(p,o.t,43-o.t.length*2,17,'#3a6a98');else{sign3(p,'ROYAL',14,17,'#7c3a98');sign3(p,'REGATTA',42,17,'#c8372c');}p.outline();}});

/** A lantern somebody has let go out */
defObj('ch02_deadlamp',{w:1,h:1,size:[24,44],art(p){const q=new Px(24,44);OBJ.lantern_post.art(q,{},0,0);for(let y=0;y<44;y++)for(let x=0;x<24;x++){const v=q.get(x,y);if(!(v>>>24))continue;let r=v&255,g=v>>8&255,b=v>>16&255;if(r>200&&g>150&&x<13){r=70;g=78;b=104;}p.set(x,y,hx([r,g,b]));}}});

/** Fourteen odd socks, moved into */
defObj('ch02_sockpile',{w:1,h:1,frames:2,fps:2,size:[30,24],art(p,o,s,f){p.ell(15,21,13,2.6,'#14283c4d');const C=['#e05060','#58a0d8','#f0c040','#78c070','#c078d0','#f8f0e0'];[[6,17],[12,18],[18,18],[23,16],[9,13],[15,13],[20,12],[13,9]].forEach(([x,y],i)=>{const r=ramp(C[i%6]);p.limb([[x-2,y-3],[x,y],[x+4,y+1]],2.4,2.2,r);p.line(x-3,y-1,x,y-3,'#ffffff');});const h=ramp('#7a5a38');p.ball(3+f,17,3,2.6,h);p.set(2+f,16,'#fff8e0');p.limb([[4+f,19],[2+f,22]],.9,.6,h);p.limb([[6+f,19],[5+f,22]],.9,.6,h);p.outline();}});

/** Colored laundry line that reaches over water */
defObj('ch02_washing',{w:4,h:1,frames:4,fps:3,solid:['#..#'],size:[70,44],art(p,o,s,f){const w=ramp('#9c6c44');for(const x of[4,65]){p.limb([[x,40],[x,8]],1.8,1.6,w);p.rect(x-3,8,7,2,w[3]);}p.curve(4,9,35,15,65,9,'#f0e8d8',1);
  const set=o.v===1?[['#58a0d8',9],['#fff8f0',14],['#f0c040',9],['#e8788c',12]]:[['#fff8f0',14],['#e05060',9],['#78c0a0',12],['#c090e0',9]];let x=10;set.forEach(([c,wd],i)=>{const r=ramp(c),sw=[0,1,2,1][(f+i)%4]*.6,h=i%2?14:19;for(let j=0;j<h;j++){const dx=Math.round(sw*j/h);p.rect(x+dx,13+j,wd,1,j===h-1?r[1]:r[2]);p.set(x+dx,13+j,r[4]);p.set(x+dx+wd-1,13+j,r[1]);}if(i%2){p.rect(x-2,14,3,5,r[2]);p.rect(x+wd-1,14,3,5,r[1]);}p.rect(x+1,11,1,3,'#c8a060');p.rect(x+wd-2,11,1,3,'#c8a060');x+=wd+3;});p.outline();}});

/** What a lot of evenings looks like. o.n: how many are left on the pegs. */
defObj('ch02_crowns',{w:3,h:1,solid:false,oy:-2,size:[52,30],art(p,o){const w=ramp('#a87848'),g=ramp('#f0c848');for(const y of[2,16]){p.rect(1,y,50,2,w[3]);p.rect(1,y+2,50,1,w[0]);}
  let n=0;for(const y of[4,18])for(let i=0;i<6;i++){if(y===18&&i===4)continue;const x=3+i*8,c=[g,ramp('#e8e0d0'),ramp('#f0b0c0'),g,ramp('#a8d0e8'),g][(i+(y>9?3:0))%6];p.rect(x+3,y-1,1,2,w[1]);p.sprite(x,y+1,['m..m..m','mm.m.mm','mmmmmmm','dddrddd','ddddddd'],{m:c[3],d:c[2],r:'#d84858'});n++;}p.outline();}});

/** The whale. It is not a whale. */
defObj('ch02_whale',{w:2,h:2,flat:true,solid:false,size:[56,38],frames:4,fps:1.2,art(p,o,s,f){const g=ramp('#4c9850'),r=ramp('#a0c060'),b=ramp('#6a8c50'),up=o.up?1:0;
  p.ell(27,21,18.5,13.5,'#10325a59');
  if(up){const h=f===1?1:0;p.limb([[40,18],[47,14+h]],4,3.6,b);p.ball(49,12+h,5,4.4,b);p.ball(48,10+h,1.4,1.4,f===3?b[1]:'#f8f0d0');if(f!==3)p.set(49,10+h,'#201828');p.line(50,15+h,53,14+h,b[0]);p.poly([[12,26],[6,31],[13,30]],b[1]);p.poly([[38,28],[44,33],[36,31]],b[1]);p.poly([[10,14],[4,11],[11,11]],b[1]);}
  p.ell(26,17,17.5,13,r[1]);p.ell(26,16.5,16.5,12.2,r[3]);p.ell(26,17,15,10.8,g[2]);p.clip();for(let i=0;i<11;i++){const a=i/11*6.283+.3;p.line(26,17,26+Math.cos(a)*16,17+Math.sin(a)*12,g[3],1);}p.ell(19,12,5,2.4,g[3]);for(const[x,y]of[[33,12],[36,20],[22,23]]){p.ball(x,y,1.8,1.4,'#c8b8a0');}p.unclip();p.ball(26,17,1.6,1.2,r[4]);p.outline();}});

/** THE DUCK. Winner, 1961. */
defObj('ch02_duck',{w:1,h:1,frames:4,fps:2,size:[24,26],art(p,o,s,f){const w=ramp('#f4ecd8'),y=ramp('#f0a030'),h=f===2?1:0;p.ell(12,23,8,2,'#1e143240');
  p.limb([[10,19],[10,23]],1.2,1.2,y);p.limb([[14,19],[14,23]],1.2,1.2,y);p.ball(12,16,7.5,5.5,w);p.poly([[4,14],[1,10],[7,12]],w[2]);p.ball(11,16,4.6,3,w[1]);p.limb([[16,13],[17,8+h]],3,2.8,w);p.ball(17,7+h,4,3.6,w);p.poly([[20,6+h],[24,8+h],[20,9+h]],y[2]);p.set(18,6+h,'#201828');
  p.line(14,11,18,12,'#c8372c',1.4);p.ball(16,15,2,2,ramp('#f0c840'),{spec:true});p.outline();}});

/** One sock, dropped in a hurry */
defObj('ch02_sock',{w:1,h:1,flat:true,solid:false,variants:4,size:[16,16],art(p,o,s){const c=['#e05060','#58a0d8','#f0c040','#78c070'][s%4],r=ramp(c);p.limb([[5,4],[6,9]],2.4,2.2,r);p.limb([[6,10],[11,11]],2.4,2.2,r);p.rect(3,3,5,2,'#fff8f0');p.rect(4,7,4,1,'#fff8f0');p.ball(11,11,1.6,1.8,'#fff8f0');p.outline();}});

/** The dad. Eighty eggs, no sleep. o.eggs:'awake' and they are all looking at you. */
defObj('ch02_dad',{w:2,h:1,solid:false,oy:1,size:[36,28],frames:4,fps:3,art(p,o,s,f){const b=ramp('#a8763c'),d=ramp('#7c5228'),g=f%2;p.ell(19,24,14,2.8,'#1e14324d');
  for(const[a,c,q]of[[12,19,8],[20,20,17],[26,19,28]])p.limb([[a,c-3],[a-2,c+1],[q-(g?1:0),25]],1.1,.8,d);
  p.limb([[9,16],[3,14-g],[5,20]],2.2,1.2,d);p.limb([[11,18],[7,22],[12,25]],2,1,d);
  p.ball(21,15,12,7.6,b,{dither:.35});p.ball(9,15,5.2,5,b);p.poly([[32,14],[35,15],[32,17]],d[1]);
  p.clip();p.curve(12,20,21,25,32,18,d[1],1.2);p.unclip();
  for(let j=0;j<4;j++)for(let i=0;i<7;i++){const x=13+i*2.9+(j%2)*1.4,y=7.4+j*2.6-Math.sin((i+.5)/7*Math.PI)*2;if(x>32)continue;p.ball(x,y,1.6,1.7,['#a89878','#d8ccb0','#f4ecd8','#fffaf0','#ffffff']);if((i*3+j*5+f)%7!==0)p.set(x,y,'#302038');}
  p.rect(5,12,3,1,'#5a3c20');p.rect(5,13,2,2,'#201828');p.set(5,13,'#ffffff');p.set(5,16,'#7c5228');p.set(7,16,'#7c5228');
  p.outline();}});

/** One pixel at a time, so that a line stays a line at any angle. */
const pxLine=(X,x0,y0,x1,y1,c,w=1)=>{const n=Math.max(1,Math.ceil(Math.hypot(x1-x0,y1-y0)));X.fillStyle=c;for(let i=0;i<=n;i++)X.fillRect(Math.round(lerp(x0,x1,i/n)),Math.round(lerp(y0,y1,i/n)),w,w);};
/** A rowboat with people sitting in it. x,y = the middle of the waterline. o:{c,flip,who,flag,wake,bow} */
function drawBoat(X,x,y,o,t){
  const im=objArt(OBJ.rowboat,o._q||(o._q={o:{c:o.c},seed:0,w:2,h:1}),t),f=o.flip?-1:1;
  if(o.wake){X.save();X.globalAlpha=.55;X.fillStyle='#d8f4ff';for(let i=1;i<6;i++){const u=(t*.4+i*7)%36;X.fillRect(Math.round(x-f*(20+u)-4),y-3+Math.round(Math.sin(i*2.4)*5),Math.round(9-u*.18),1);}X.restore();}
  const put=(sy,sh)=>{X.save();X.translate(x,y);X.scale(f,1);X.drawImage(im,0,sy,im.width,sh,-im.width/2,-im.height+sy+3,im.width,sh);X.restore();};
  put(0,im.height);
  if(o.flag){const fx=x-f*18;pxLine(X,fx,y-8,fx,y-29,'#8a5a38',1);X.fillStyle=o.flag;for(let i=0;i<9;i++)X.fillRect(Math.round(fx+(f>0?1:-1)*i-(f>0?0:0)),y-29+Math.round(Math.sin(t*.12+i*.7)*1)+Math.floor(i/3),1,7-Math.floor(i*.7));}
  const n=o.who.length;o.who.forEach((w,i)=>Chars.draw(X,w,x+(n===1?2:i?9:-9)*f,y-4,o.flip?'left':'right',0,{t,ent:{}}));put(im.height-13,13);
  if(o.bow)Chars.draw(X,o.bow,x+f*21,y-7,o.flip?'left':'right',0,{t,ent:{}});
}
/** Somebody who has come to race. */
defObj('ch02_crew',{w:2,h:1,solid:false,draw(X,x,y,t,o){drawBoat(X,x+16,Math.round(y+Math.sin(t*.06+o.seed)*1.1),o.o,t);}});

/** A window in a town with no ground: the lake is outside, at whatever time of day it is out there. Now and then a boat goes by. */
const WINDOW={day:[['#88ccf4','#88ccf4'],['#68b4ec','#68b4ec'],['#b8e8fc','#4ea4d0'],['#58a858','#2f86b8'],['#78c868','#3a94c4']],dusk:[['#88ccf4','#f4b088'],['#68b4ec','#e08c98'],['#ffffff','#ffe0b0'],['#b8e8fc','#d88878'],['#58a858','#58589c'],['#78c868','#7c68a8']],night:[['#1c3850','#182c60'],['#28506c','#203a78']]};
const windowPhase=()=>World.map.id==='lily_inn'&&flag('c2_night')?'night':lilyLight()==='day'?'day':lilyLight()==='dusk'?'dusk':'night',windowPic={};
function windowArt(ph){if(windowPic[ph])return windowPic[ph];const q=new Px(34,26);OBJ.window.art(q,{night:ph==='night'},0,0);const glass=new Set(),im=pxCanvas(34,26,p=>{for(let y=0;y<26;y++)for(let x=0;x<34;x++){const v=q.get(x,y);if(!(v>>>24))continue;const c=hx([v&255,v>>8&255,v>>16&255]),m=y>2&&y<16&&WINDOW[ph].find(m=>m[0]===c);p.set(x,y,m?m[1]:c);if(y>2&&y<16&&(m||c==='#28386c'||c==='#38508c'))glass.add(x+y*34);}
    for(const[x,y,w]of[[8,14,3],[22,13,3],[13,15,2],[25,15,2]])for(let i=0;i<w;i++)if(glass.has(x+i+y*34))p.set(x+i,y,ph==='day'?'#c8f0ff':ph==='dusk'?'#ffc890':'#ffd070');});
  const sun=pxCanvas(50,34,p=>{const c={day:'#fff8c8',dusk:'#ffb878',night:'#90b0ff'}[ph],a=ph==='night'?['26','14']:['3c','20'];for(let j=0;j<30;j++){const u=2+j*.42;for(let i=0;i<28;i++){if(i===13||i===14||j===14)continue;p.set(u+i,j,c+(i<1||i>26||j>28?a[1]:a[0]));}}});
  return windowPic[ph]={im,sun,glass};}
defObj('ch02_window',{w:2,h:1,wall:true,flat:true,draw(X,x,y,t,o){const w=windowArt(windowPhase()),ix=x-1,iy=y-26;X.drawImage(w.sun,x,y+1);X.drawImage(w.im,ix,iy);
  const bx=Math.floor((t*.07+o.seed*37)%90)-8,B=[[0,3,'#c04838'],[1,3,'#c04838'],[2,3,'#c04838'],[3,3,'#c04838'],[4,3,'#c04838'],[1,4,'#8c3028'],[2,4,'#8c3028'],[3,4,'#8c3028'],[2,2,'#5c3c28'],[2,1,'#fff4e0'],[3,1,'#fff4e0'],[2,0,'#fff4e0'],[3,2,'#fff4e0'],[4,2,'#fff4e0']];
  for(const[a,b,c]of B){const px=bx+a,py=8+b;if(px>3&&px<30&&w.glass.has(px+py*34)){X.fillStyle=c;X.fillRect(ix+px,iy+py,1,1);}}}});

/** A bed with somebody in it. Asleep they face the pillow; o.up() sits their eyes up. */
defObj('ch02_sleeper',{w:1,h:2,draw(X,x,y,t,o){const im=objArt(OBJ.bed,o._q||(o._q={o:{},seed:o.o.v||0,w:1,h:2}),t),ix=x-2,iy=y-im.height+(OBJ.bed.oy||0),up=o.o.up&&o.o.up(),k=o.o.who==='frog'?25:36;
  X.drawImage(im,ix,iy);X.save();X.beginPath();X.rect(ix+1,iy,18,24);X.clip();Chars.draw(X,o.o.who,x+8,iy+k,up?'down':'up',0,{t,ent:{}});X.restore();const c=23;X.drawImage(im,0,c,im.width,im.height-c,ix,iy+c,im.width,im.height-c);
  if(!up){const u=(t*.5+o.seed*13)%60,zx=Math.round(x+11+Math.sin(u*.1)*2),zy=Math.round(iy+8-u*.35);X.globalAlpha=1-u/60;X.fillStyle='#fffdf0';X.fillRect(zx,zy,4,1);X.fillRect(zx+2,zy+1,1,1);X.fillRect(zx+1,zy+2,1,1);X.fillRect(zx,zy+3,4,1);X.globalAlpha=1;}}});

// ── people ──────────────────────────────────────────────────
Object.assign(CAST,{
  c2_frog:{name:'THE LORD CHANCELLOR',sprite:'frog',v:.45},c2_mo:{name:'SPLASH KID MO',sprite:'kid3',v:1.5},c2_june:{name:'ANGLER JUNE',sprite:'fisher',v:1.05},c2_wyn:{name:'REEDCUTTER WYN',sprite:'man2',v:.85},c2_enid:{name:'ENID',sprite:'old2',v:1.1},
  c2_dennis:{name:'ROYAL GUARD DENNIS',sprite:'kid1',v:1.45},c2_rod:{name:'ANGLER ROD',sprite:'man5',v:.7},c2_pru:{name:'HARBORMASTER PRU',sprite:'woman4',v:.95},c2_fitz:{name:'KEEPER FITZ',sprite:'old1',v:.65},c2_duck:{name:'MRS. DUCKETT',sprite:'woman3',v:1.05},
  c2_tess:{name:'BIG TESS',sprite:'woman5',v:.8},c2_lou:{name:'LAUNDRY LOU',sprite:'woman1',v:1.15},c2_hal:{name:'HALF-PRICE HAL',sprite:'man4',v:.95},c2_gill:{name:'GILL',sprite:'chef',v:.9},c2_mei:{name:'MEI',sprite:'woman2',v:1.2},c2_seasick:{name:'TOURIST',sprite:'man3',v:1},c2_squeeze:{name:'ACCORDION BO',sprite:'musician',v:.9},c2_finn:{name:'FINN',sprite:'man1',v:1},c2_briggs:{name:'CAPTAIN BRIGGS',sprite:'old1',v:.6},c2_bea:{name:'PAD-HOPPER BEA',sprite:'kid2',v:1.55},c2_dot:{name:'DIVER NESS',sprite:'woman2',v:1.1},c2_olive:{name:'OLIVE',sprite:'old2',v:1.15},c2_bubs:{name:'BUBS',sprite:'kid4',v:1.6},
});

// ── quests ──────────────────────────────────────────────────
const ROPES=['c2_rope1','c2_rope2','c2_rope3'],RAKES=['c2_rk1','c2_rk2','c2_rk3','c2_rk4'],INV=['c2_inv_barb','c2_inv_tomi','c2_inv_pru'];
const count=l=>l.filter(k=>flag(k)).length,nextOf=l=>l.find(k=>!flag(k));
// What is still to do, in words, for whoever is telling you
const andList=l=>l.length<2?l.join(''):l.slice(0,-1).join(', ')+' and '+l[l.length-1];
const PLACE={c2_rope1:'by the *lighthouse* in the middle of town',c2_rope2:'in the *lily garden* in the southwest',c2_rope3:'by the *fish barge* on the east side',c2_inv_barb:'*Barb* in the pink house on the west side',c2_inv_tomi:'the *Scout* by the tackle shop up north',c2_inv_pru:'the *Harbormaster* in the boathouse down south'};
const left=l=>andList(l.filter(k=>!flag(k)).map(k=>PLACE[k])),many=l=>['No','One','Two','Three'][l.length-count(l)];
/** Whoever you ask knows where the story is. Otherwise, whatever they always say. */
const ask=(o,usual)=>o[G.quest]||usual;
defQuest('c2',{text:'Go east, onto the boardwalk',map:'murkypond',at:[9,22]});
defQuest('c2_ferry',{text:'Take the ferry, at the south pier',map:'murkypond',at:'clyde'});
defQuest('c2_barb',{text:"Find Barb. Pink roof, west side",map:'barbs',at:'barb'});
defQuest('c2_ropes',{text:()=>`Pull up Barb's ropes (${count(ROPES)} of 3)`,map:'lilyport',at:()=>{const n=nextOf(ROPES);return n==='c2_rope3'&&!flag('beat_c2_rod')?'c2_rod':n||'c2_rope1';}});
defQuest('c2_bucket',{text:'Take the full bucket to Barb',map:'barbs',at:'barb'});
defQuest('c2_rake',{text:()=>`Rake the pond weeds (${count(RAKES)} of 4)`,map:'murkypond',at:()=>nextOf(RAKES)||'c2_rk4'});
defQuest('c2_circle',{text:'Step into the flattened reeds',map:'murkypond',at:[32,10]});
defQuest('c2_king',{text:'Go in the front door of the palace',map:'salpalace',at:'sal'});
defQuest('c2_invite',{text:()=>`Deliver the invitations (${count(INV)} of 3)`,map:()=>({c2_inv_barb:'barbs',c2_inv_pru:'lily_boats'})[nextOf(INV)]||'lilyport',at:()=>({c2_inv_barb:'barb',c2_inv_tomi:'tomi',c2_inv_pru:'c2_pru'})[nextOf(INV)]||'tomi'});
defQuest('c2_inn',{text:'Sleep at the Dry Sock Inn',map:'lily_inn',at:'c2_duck'});
defQuest('c2_race',{text:()=>flag('c2_raced')?'Go to the palace garden':'Go to the race dock, at the east end',map:()=>flag('c2_raced')?'murkypond':'lilyport',at:()=>flag('c2_raced')?[35,30]:[46,53]});
defQuest('c2_sal',{text:'Follow the King into the palace',map:'salpalace',at:'sal'});

// What time is it? Afternoon at the pond, sunset over the town, lanterns for the invitations, then a bright race day.
const isMorning=()=>flag('c2_morning'),pondLight=()=>isMorning()?'day':questReached('c2_rake')?'dusk':'#cfdcec';
const lilyLight=()=>flag('chapter')>=3?'dusk':isMorning()?'day':questReached('c2_invite')?'#7c80c0':'dusk';
const raceDay=()=>isMorning()&&!flag('c2_raced'),party=()=>flag('c2_raced'),after=()=>flag('c2_done'),guests=()=>party()&&!after();

// The Lord Chancellor comes along to see the invitations delivered. He walks behind you; to act in a scene he has to step out.
const chancellor=()=>G.companion==='frog';
async function frogOut(s){if(!chancellor())return false;const f=(World.tail||[]).find(e=>e.id==='companion'),p=World.player;if(!f)return false;f.hidden=true;s.spawn({id:'c2_frog',sprite:'frog',x:f.x,y:f.y,dir:p.dir});const e=World.ent('c2_frog');
  if(e.x===p.x&&e.y===p.y||World.entAt(e.x,e.y,e)){const d=['left','right','down','up'].find(d=>World.free(p.x+DIRS[d][0],p.y+DIRS[d][1],e,d));if(d){World.place(e,p.x,p.y);await s.walk('c2_frog',d[0]+'1',{speed:9});}}return true;}
function frogIn(s){const e=World.ent('c2_frog'),f=(World.tail||[]).find(e=>e.id==='companion');if(e&&f){World.place(f,e.x,e.y);f.dir=e.dir;f.hidden=false;}s.despawn('c2_frog');}

// everyone wears what the cast list says they wear
const place=(id,m)=>{for(const n of m.npcs||[])if(!n.sprite&&CAST[n.id]&&CAST[n.id].sprite)n.sprite=CAST[n.id].sprite;return defMap(id,m);};
// ── Murky Pond ──────────────────────────────────────────────
place('murkypond',{
  name:'MURKY POND',theme:'pond',music:'pond',bg:'pond',weather:()=>questReached('c2_rake')&&!isMorning()?'mist fireflies':after()?'pollen clouds':'mist',start:[1,22],startDir:'right',
  get light(){return pondLight();},get lantern(){return pondLight()==='dusk'?44:1;},
  drawOver(X,cx,cy,t){drawRake(X);pondFog(X,cx,cy,t);},
  gates:{west:[1,21],south:[23,45],north:[17,1],palace:[35,24],jetty:[35,34]},
  rows:[
    'TTTTTTTTTTTTTTTT===TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT',
    'TTTTTTTTTTTTTTTT===TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT',
    'TTTt.T*TTTT~~~TT===T.TT..TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT',
    'TT...t.....~~~..===.,,,,.TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT',
    'TT...o.....~~~..===*,,,,....t............TT.T.TTTTT..TTT',
    'TT.........~~~..===.,,,,.......ggg.......T..TT.TT.T.TTTT',
    'TT.....===bbbbb====.....**...ggggggg......TT.TT.TTT..TTT',
    'TT..,,.===bbbbb=====........ggggggggg....TT..T.TT*.TTTTT',
    'TT,,,,,==.~~~~~...==..*.....ggggggggg....T.T..TTTT...TTT',
    'TT,,,,,==.:::~~...bb.......ggggggggggg...............*TT',
    'TT.,,,.==.::::~t..bb.......ggggggggggg..~......t......TT',
    'TT..,,.==.:::~...*bbbbbbbbbggggggggggg..~~~...t......TTT',
    'TT.....==........~bbbbbbbbbgggggggggg...~~~~........o.TT',
    'TT....~bb.......~~~~~~~~~~..ggggggggg..~~~~::::..*....TT',
    'T~~~~~~bb~~~~~~~~~~~~~~~~~...ggggggg...~~~~::::...,,..TT',
    'T~~~~~~bb~~~~~~~~~~~~~~~~~~....ggg..*.~~~~~~::::*.,,,,TT',
    'TT....~bb..*.~~~~~~~~~~~~~~~.==.......t..~~~:::t.,,,,,TT',
    'TT.....==,,.~~~~~~~~~~~~~~~~~==.*........*.~~::::,,,,,TT',
    'TT.,,,.==,,t~~~~~~~~~~~~~~~~.==..*.......*..~::::.,,..TT',
    'TT.,,,.==::::::~~~~~~~~~~~~..==.....*.......~~~.......TT',
    'TT.....==.::::~~~~~~~~~~~~...==..............~~.......TT',
    '==========.~~~~~~~~~~~~~~~...==..t.*.........~~.......TT',
    '=========bbbbbbbbbbbbbbbbbbt.==...........=bbbbbb.....TT',
    '=========bbbbbbbbbbbbbbbbbb..==........*..==bbbbb.....TT',
    'TT.....==..~~~~~~~~~~~~~~bb..==.*..==.....==~~~.......TT',
    'TT..,,.==..~~~~~~~~~~~~~~bb..=.hhh.==.hhh.==~~~...,,,.TT',
    'TT.,,,.==..::~~~~~~~~~~~~bb.t=.***.==.***.==~~:::.,,,.TT',
    'TT,,,,,==.::::~~~~~~~~~~~bb=================~~:::::,,,TT',
    'TT,,,,,==..::::~~~~~~~~~~bb=================~~::::::,,TT',
    'TT,,,,.==.:::::~~~~~~~~~~~~~~~.hhh.==.hhh...~~:::::,,.TT',
    'TT.,,,.==::::::~~~~~~~~~~~~~~......==.......~~::......TT',
    'TT..,,.==::::::~~~~~~~~~~~~~~~.....==....~~~~~~.......TT',
    'TT..,,.==::m:::~~~~~~~~~~~~~~~~~...bb..~~~~~~~........TT',
    'TT,,,,,==,:::::~~~~~~~~~~~~~~~~~~~~bb~~~~~~~~~....*...TT',
    'TT,,,,,==...::::::~~~~~~~~~~~~~~~~bbbb~~~~~~~........TTT',
    'TT.,,,.==...,::::::::~~~~~~~~~~~~~bbbb~~~~~~**.......TTT',
    'TT..,,.==..t,:::::~~:::~~~~~~~~~~~~~~~~~~~~...........TT',
    'TT.....==*.o........~~~~~~~~~~~~~~~~~~~~~~...*o......TTT',
    'TT.....================bb~~~~~~~~~~~~~~~~~~.t........TTT',
    'TT.....================bb~~~~~~~~~~~~~~~~~~...........TT',
    'TTTTTTTTTTT~~~~~~~~~~~~bb~~~~~~~~~~~~~~~~~~..TTTTTTTTTTT',
    'TTTTTTTTTTT~~~~~~~~~~~~bb~~~~~~~~~~~~~~~~~~..TTTTTTTTTTT',
    'TTTTTTTTTTTT~~~~~~~~~~~bb~~~~~~~~~~~~~~~~~~..TTTTTTTTTTT',
    'TTTTTTTTTTTT~~~~~~~~~bbbbbb~~~~~~~~~~~~~~~~..TTTTTTTTTTT',
    'TTTTTTTTTTTT~~~~~~~~~bbbbbb~~~~~~~~~~~~~~~~..TTTTTTTTTTT',
    'TTTTTTTTTTTT~~~~~~~~~bbbbbb~~~~~~~~~~~~~~~~t.TTTTTTTTTTT',
    'TTTTTTTTTTTT.~~~~~~~~~~bb~~~~~~~~~~~~~~~~~~..TTTTTTTTTTT',
    'TTTTTTTTTTT~~~~~~~~~~~~bb~~~~~~~~~~~~~~~~~~~~TTTTTTTTTTT',
    'TTTTTTTTTTT~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~TTTTTTTTTTT',
    'TTTTTTTTTTT~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~TTTTTTTTTTT',
  ],
  objects:[
    ['palace_sal',32,20,{door:{to:'salpalace',at:'door',dir:'up',need:()=>questReached('c2_king'),no:async s=>s.read(['The curtain is pinned shut. A note says: *"The King is busy being King."*',...(G.quest==='c2_circle'?['Through the gap, you can see him at the *north* window. He is staring at the flat *reeds*.']:[])])}}],
    ['cropcircle',29,7,{flat:true,solid:false}],
    ['ch02_chain',11,22,{id:'c2_chain',if:'!c2_gate',label:'Look',talk:async s=>s.read(World.player.x>11?'From this side, you can see that the chain is just hanging on a *coat hook*.':['*CLOSED BY ORDER OF THE KING.*','Underneath, in smaller writing: *"please"*.'])}],
    ['ch02_weeds',7,14,rakeable('c2_rk1',0)],['ch02_weeds',11,6,rakeable('c2_rk2',1)],['ch02_weeds',18,9,rakeable('c2_rk3',2)],['ch02_weeds',23,11,rakeable('c2_rk4',3)],
    ...[[7,16,7,13],[10,7,13,7],[18,8,18,11],[22,11,25,11]].map(([x,y,...hop],i)=>['ch02_way',x,y,{hop,if:'!c2_rk'+(i+1)}]),
    // the west shore
    ['sign',4,20,{text:['*MURKY POND*','Light water: *shallow*. The water bugs live there. Go on in.','Dark water: *not shallow*. Murk: seasonal.']}],['signpost',6,24,{text:['*NORTH* Mushroom Hollow','*SOUTH* Ferry to Lilyport','*EAST* The Palace. (Somebody has added "of what?")']}],
    ['bench',9,26,{text:"You sit. The palace is out there in the mist, all by itself, with its one light on."}],['log_mossy',2,17,{}],['stump',6,31,{}],['bigtree',2,35,{}],['rock',10,28,{}],['rock',11,32,{}],
    ['lantern_post',9,21,{}],['lantern_post',25,21,{}],['lantern_post',22,41,{}],['lantern_post',21,42,{}],['lantern_post',26,42,{}],
    // the ferry
    ['rowboat',21,46,{if:()=>true}],['net_rack',18,36,{}],['crab_pot',21,43,{}],['barrel',22,43,{}],['signpost',22,37,{text:['*FERRY TO LILYPORT*','Walk to the end of the pier. If you get wet, you have gone too far.']}],
    ['cattail',13,40,{}],['cattail',15,41,{}],['reeds',12,40,{}],['reeds',19,40,{}],['reeds',26,39,{}],['cattail',27,40,{}],
    // water things
    ...[[13,19],[16,17],[15,26],[19,29],[14,31],[21,33],[18,14],[24,17],[27,32],[30,38],[33,42],[38,40],[29,45],[17,44],[41,36],[22,20],[20,25],[13,28],[44,33],[31,35],[24,36]].map(([x,y],i)=>[i%3===1?'lilyflower':'lilypad',x,y,{flat:true,solid:false}]),
    ['buoy',30,33,{}],['buoy',28,40,{}],['buoy',40,37,{}],['buoy',33,46,{}],
    // reeds round the circle, the ones that are still standing
    ...[[26,9],[27,14],[37,9],[38,12],[26,10],[37,14],[36,15],[28,15],[33,16],[34,16],[27,7],[37,7],[28,6],[36,6],[30,5],[34,5],[32,5],[39,10],[39,11]].map(([x,y],i)=>[i%4===1?'cattail':'reeds',x,y,{}]),
    // the royal garden
    ['flowerbed',32,30,{if:'!c2_raced'}],['flowerbed',38,30,{if:'!c2_raced'}],['birdbath',41,25,{text:()=>flag('c2_duckTold')?'The birdbath is occupied.':'A birdbath, with a tiny towel folded on the side.'}],['ch02_duck',40,24,{if:'c2_duckTold',label:'Talk',text:()=>null,talk:async s=>{s.sfx('honk',{r:1.6});await s.read(['The *DUCK*. It has been here twenty minutes and it is already in charge.','There is a sign. *"DEFENDED."*']);}}],['bench',31,31,{text:'*ROYAL BENCH.* It faces the water. One side of it is worn. The other side is brand new.'}],
    ['sign',37,24,{text:['*ROYAL GARDEN. KEEP OFF THE GRASS. BY ORDER.*','Unless you want to sit on it. You can sit on it.']}],['mailbox',33,24,{v:0,text:()=>null,talk:async s=>s.read(after()?"There's a postcard in it. It's from Barb. She lives ten minutes away.":'ROYAL POST. A spider lives in here. She has put up curtains.')}],
    ['umbrella_table',31,26,{if:'c2_raced',v:0,text:'Sandwiches. Barb has cut them into little crowns.'}],['umbrella_table',39,25,{if:'c2_raced',v:1}],['banner_bunting',33,33,{solid:false,if:'c2_raced'}],
    ['rowboat_moored',33,33,{if:'c2_raced'}],['rowboat_moored',38,35,{if:'c2_raced'}],['rowboat_moored',32,36,{if:'c2_raced'}],['rowboat_moored',38,33,{if:'c2_raced'}],
    ['lantern_post',34,31,{}],['lantern_post',42,21,{}],['lantern_post',48,21,{}],
    // the east bank
    ['bench',50,22,{text:"The whole pond, from one seat. Somebody has carved *J* into it. Next to the *J* is a very small circle."}],['stump',52,19,{}],['fruittree',51,13,{fruit:'#d868a0'}],['log_mossy',50,30,{}],['mushroom_m',49,32,{}],['mushroom_s',53,31,{}],
    ...[[3,37,'berry',3,'it_p1'],[22,3,'thornoil',1,'it_p2'],[52,14,'growjelly',1,'it_p3'],[40,18,'honey',2,'it_p4'],[38,5,'silknet',3,'it_p5'],[11,34,'scrap',1,'it_p6'],[50,33,'sugarwater',1,'it_p7']].map(([x,y,id,n,f])=>['pickup',x,y,{item:{id,n,flag:f},if:'!'+f}]),
  ],
  npcs:[
    {id:'clyde',x:()=>party()?36:raceDay()?-5:24,y:()=>party()?28:44,dir:()=>party()?'left':'up',talk:clydeTalk,if:()=>!raceDay()},
    {id:'barb',x:33,y:27,dir:'left',if:party,talk:async s=>s.say('barb',after()?["He invited us over on Sunday. He invited us over *every* Sunday. He has a chart.",'Clyde says the soup is mostly pond. I say it\'s *all* pond, and it\'s delicious.']:"The King went inside. I bet he's *cleaning*. Go in after him, hon, before he starts *vacuuming*.")},
    {id:'c2_mo',x:9,y:28,dir:'left',if:()=>!raceDay()&&!party(),trainer:{sight:3,team:[['backswim',8],['boatman',8]],bg:'pond',money:90,before:["I can hold my breath for *ONE MINUTE*.","Well. I can hold it till I count to sixty. I count really fast."],won:'I was holding my breath that whole time. That\'s why I lost.',reward:async s=>{await s.say('c2_mo','You can have my sandwich. I dropped it in the pond. It\'s *better* now.');s.sfx('eat');s.heal();await s.read('Your bugs eat all of it. *All better!*');},get after(){return ask({c2:"The King? Go out on the boardwalk, just *north* of here! He *HONKS!*",c2_ferry:"The ferry's *that* way! Keep going *south!* I fell off it *TWICE!*",c2_rake:"The weeds start up *north*, past the King's chain! They're so *GROSS!*"},["The water bugs are in the *SHALLOW* part! Where all the little *REEDS* are! You can walk right IN!",'And they hate BEETLES. You can splash a beetle all day long, and it just stands there getting *cleaner*.']);}}},
    {id:'c2_june',x:19,y:37,dir:'down',if:()=>!raceDay()&&!party(),trainer:{sight:2,team:[['whirligig',8],['caddis',8]],bg:'pond',money:110,before:['I\'ve been fishing in this pond for nine years. Do you know what I\'ve caught?','*Weeds.*'],won:'There goes my best one. And my other one.',get after(){return ask({c2:"The King? Back up the path, *north*, and out on the boardwalk. He's the one in the paper hat.",c2_ferry:"The ferry? That's *Clyde's* boat, at the end of this pier. He never leaves on time.",c2_rake:"Is that a *RAKE?* The weeds start up the *west* shore, north of the chain. Oh, get them *all*."},"It used to be busy here. Boats, picnics. Then the weeds came up, and then that *chain* went up. Nobody ever asked the King *why*.");}}},
    {id:'c2_wyn',x:9,y:13,dir:'left',if:()=>questReached('c2_rake'),trainer:{sight:3,team:[['worm',11],['raft',11],['strider',12]],bg:'pond',money:140,before:["Before you ask: it wasn't *me*.",'Everybody asks. "Wyn, did you make that circle in the reeds?" I *cut* reeds. I do not *fold* them.'],won:'I bet whoever made that circle never has to do *this*.',reward:async s=>{await s.say('c2_wyn',"Here. Reed tea. It tastes like *reeds*, but bugs go crazy for it.");s.heal();s.sfx('bubble');await s.read('Your bugs drink every drop. *All better!*');},get after(){return ask({c2_rake:"That's a good *rake*. There are four heaps of weeds. Go *north*, then follow the boards *east*.",c2_circle:"The circle's *east* of here, across the boards. Go stand in it. Then tell everybody it wasn't *me*.",c2_king:"The King's door is on the *south* side of the palace. Go around.",c3:"The *north* road? It's right up there, past the little bridge."},["I measured that circle. It's the same distance across, whichever way you go. *Exactly* the same.","And there are no footprints. I'd be proud of that, if I did it. I didn't do it."]);}}},
    {id:'c2_dennis',x:()=>party()?40:37,y:()=>party()?30:25,dir:'left',if:()=>questReached('c2_circle'),trainer:{sight:2,if:()=>questReached('c2_king'),team:[['ladybug',12],['whirligig',12]],bg:'pond',money:120,before:['HALT! Who goes there?','...Sorry. Nobody ever goes there. Hold on, I have a card.','It just says "HALT! Who goes there?" again.'],won:'You may pass. I only get paid in *cookies*, anyway.',get after(){return ask({c2_circle:"Did you see the *flat reeds*, just *north* of here? I can't go look. I'm *guarding*.",c2_king:"The King's inside. The door's right *there*. Nobody ever *uses* it.",c2_invite:"You can take the front boardwalk now, *west*. The ferry's down at the *south* pier.",c3:"The north road? Go around *behind* the palace, across the boards, then *north*. HALT! ...I just like saying it."},"I'm nine. I've been Captain of the Royal Guard since I was *six*. I've never had to guard the King from anybody.");}}},
    {id:'c2_dot',x:49,y:17,dir:'left',if:()=>questReached('c2_king'),trainer:{sight:2,team:[['larva',12],['diver',13]],bg:'pond',money:150,before:["I'm looking for the plug. There has to be a *plug*.",'Nobody has this much water *on purpose*.'],won:"All right. *You* look for the plug.",after:"I found something down there. Under the reeds. It was round, and it was *warm*. It wasn't the plug."}},
    {id:'c2_enid',x:()=>guests()?38:52,y:()=>guests()?31:24,dir:()=>'left',talk:enidTalk},
    // the garden party: count them. (Nobody on y 28 beside the hedges, x 31 to 33 and 38 to 42: that is the only way to the front door.)
    {id:'c2_pru3',sprite:'woman4',name:'HARBORMASTER PRU',x:41,y:27,dir:'left',if:()=>guests(),talk:async s=>s.say('c2_pru3',"Forty started. Forty *finished*. One of them finished in a tree, but it still counts.")},
    {id:'c2_bubs3',sprite:'kid4',name:'BUBS',x:37,y:30,dir:'left',if:()=>guests(),talk:async s=>s.say('c2_bubs3',"HE HAS A BATHTUB! *OUTSIDE!* FOR *BIRDS!*")},
    {id:'c2_bo3',sprite:'musician',name:'ACCORDION BO',x:30,y:30,dir:'right',if:()=>guests(),talk:async s=>{s.sfx('song');await s.emote('c2_bo3','note');await s.say('c2_bo3',"He asked if I knew the royal anthem. There isn't one. I've played it *twice*.");}},
    {id:'c2_mei3',sprite:'woman2',name:'MEI',x:32,y:30,dir:'up',if:()=>guests(),talk:async s=>s.say('c2_mei3',"Barb cut the sandwiches into little *crowns*. I've been cutting mine into *squares*, like an animal.")},
    {id:'c2_mo2',sprite:'kid3',name:'SPLASH KID MO',x:36,y:33,dir:'down',if:party,talk:async s=>s.say('c2_mo2',"I've been in the *MOAT!* The King has a *MOAT!* It's like a swimming pool that goes all the way AROUND!")},
    {id:'c2_june2',sprite:'fisher',name:'ANGLER JUNE',x:29,y:27,dir:'left',if:party,talk:async s=>s.say('c2_june2',"No more weeds! I caught two real *fish!* I put them back. I didn't know what to say to them.")},
    {id:'tomi',x:39,y:27,dir:'down',if:party,talk:async s=>s.say('tomi',flag('gameDone')?"They're putting you in the handbook. *Page one*. I had to move the part about knots.":after()?["Badges: forty-one. Boat races: one. I had to start a *folder*.","I looked up your crest. *The Court of Still Water.* It's older than the handbook. It's older than *paper*."]:['The King left his own party. There is no rule for that. I checked twice.','Somebody should go *in* and get him.'])},
    {id:'c2_frogs',sprite:'frog',name:'FROG',x:41,y:24,move:'wander',range:1,if:after,talk:async s=>{s.sfx('blip',{r:.4});await s.say('c2_frogs',"Ribbit. (It's a different frog. He's here for the sandwiches.)");}},
  ],
  exits:[
    {x:0,y:21,w:1,h:3,to:'mossywoods',at:'east',dir:'left',fixed:true},
    {x:23,y:47,w:2,h:1,to:'lilyport',at:'north',dir:'down',fixed:true,if:()=>G.quest==='c2_invite'&&chancellor()&&!flag('c2_frogRide'),run:frogRide},
    {x:23,y:47,w:2,h:1,to:'lilyport',at:'north',dir:'down',fixed:true,need:'c2_ferried',who:'clyde',no:"Whoa, whoa! That's the end of the pier, friend. The *boat* is over here. Come talk to me."},
    {x:16,y:0,w:3,h:1,to:'hollow',at:'south',dir:'up',fixed:true,need:()=>hasCrest('ripple'),no:async s=>{await s.read(['There\'s a chain across the road. This one has a *bow* on it.','*"NORTH ROAD. FRIENDS OF THE KING ONLY. (I am looking for friends.)"*']);}},
  ],
  triggers:[
    {x:9,y:22,w:2,h:2,if:()=>G.quest==='c2',run:meetSal},
    {x:7,y:30,w:2,h:1,if:()=>G.quest==='c2_rake'&&!flag('c2_bonk'),run:bonk},
    {x:27,y:9,w:4,h:6,if:()=>G.quest==='c2_circle'&&!flag('c2_circle1'),run:async s=>{setFlag('c2_circle1');s.music(null);await s.emote('player','...',50);await s.read('Every frog on the pond has stopped croaking.');}},
    {x:31,y:9,w:3,h:3,if:()=>G.quest==='c2_circle',run:theCircle},
    {x:33,y:28,w:6,h:3,if:()=>G.quest==='c2_race'&&flag('c2_raced'),run:garden},
  ],
  wild:{n:6,list:[['backswim',9,11,8],['boatman',9,11,8],['whirligig',9,11,6],['stinkbug',9,11,8],['worm',9,11,8],['waterbug',10,12,3],['larva',10,12,3],['stag',9,11,3],['strider',9,11,4],['diver',12,14,4,()=>flag('c2_raced')],['mosquito',9,11,4,()=>flag('c2_rk3')]]},
  onEnter:async s=>{if(G.quest==='c2'&&!flag('c2_card')){setFlag('c2_card');await s.chapter(2,'WEEDS');await s.read(["The path runs out of trees and into fog.","To the *east*, out on the water, somebody is playing a kazoo. Badly, but with *confidence*."]);}},
});
function rakeable(id,v){return{id,v,if:'!'+id,get label(){return questReached('c2_rake')?'Rake':'Look';},talk:s=>rake(s,id,v)};}

// ── Lilyport ────────────────────────────────────────────────
const PADS=[[12,42],[10,43],[8,42],[6,41],[4,41],[2,43],[1,45],[10,45],[9,50],[11,51]],BARGES=[[41,22],[41,27],[41,32]],HAL=[[16,24],[30,43],[7,54]];
const LAMPS=[['c2_l1',13,24],['c2_l2',13,34],['c2_l3',20,39],['c2_l4',41,38],['c2_l5',35,22]];
const halAt=()=>HAL[(flag('c2_hal')||0)%3];
const WHALE=[2,41],WHALE2=[42,9];
const Dinner={on:false};
const padSet=new Set();for(const[x,y]of PADS)for(const[a,b]of[[0,0],[1,0],[0,1],[1,1]])padSet.add((x+a)+','+(y+b));
for(const[x,y]of BARGES)for(let j=0;j<3;j++)for(let i=0;i<6;i++)padSet.add((x+i)+','+(y+j));
const onHal=(x,y)=>{const[a,b]=halAt();return x>=a&&x<a+6&&y>=b&&y<b+3;};
place('lilyport',{
  name:'LILYPORT',theme:'ch02_lily',music:'lilyport',bg:'pond',weather:()=>isMorning()?'clouds':'fireflies',start:[27,11],startDir:'down',fastTravel:[27,34],
  get light(){return lilyLight();},
  gates:{north:[27,11],dock:[46,52]},
  open:{has(k){if(padSet.has(k))return true;const[x,y]=k.split(',').map(Number);return onHal(x,y)||(!flag('c2_whaleAt')&&x>=WHALE[0]&&x<WHALE[0]+2&&y>=WHALE[1]&&y<WHALE[1]+2);}},
  rows:[
    '~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~',
    '~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~',
    '~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~',
    '~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~',
    '~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~',
    '~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~...~~~~~',
    '~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~.......~~~',
    '~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~.........~~',
    '~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~.........~~',
    '~~~~~~~~~~~~~~~~~~~~~~~~~bbbbb~~~~~~~~~~~~~.........~~',
    '~~~~~~~~~~~~~~~~~~~~~~~~~bbbbb~~~~~~~~~~~~~~.......~~~',
    '~~~~~~~~~~~~~~~~~~~~~~~~~bbbbb~~~~~~~~~~~~~~~~...~~~~~',
    '~~~~~~~~~~~~~~~~~~~~~~~~~bbbbb~~~~~~~~~~~~~~~~~~~~~~~~',
    '~~~~~~~~~~~~~~~~~~~~~~~~~bbbbb~~~~~~~~~~~~~~~~~~~~~~~~',
    '~~~~~~~~~~~~~~~~~~~~~~~~~bbbbb~~~~~~~~~~~~~~~~~~~~~~~~',
    '~~~~~~~~~~~~~~~~~~~~~~~~~bbbbb~~~~~~~~~~~~~~~~~~~~~~~~',
    '~~~~~~~~~~~~~~~~~~~~~~~~~bbbbb~~~~~~~~~~~~~~~~~~~~~~~~',
    '~~~~~~~~~~~~~~~~~~~~~~~~~bbbbb~~~~~~~~~~~~~~~~~~~~~~~~',
    '~~~~~~~~~~~~~~~~~~~~~bbbbbbbbbbbb~~~~~~~~~~~~~~~~~~~~~',
    '~~~~~~~~~~~~~~~~~~~~~bbbbbbbbbbbb~~~~~~~~~~~~~~~~~~~~~',
    '~~~~~~~~~~~~~~bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb~~~~~~~~',
    '~~~~~~~~~~~~~~bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb~~~~~~~~',
    '~~~~~~~~~~~~~~bb~~~~~~~~~bbbbb~~~~~~~~~bb~~~~~~~~~~~~~',
    '~~~~~~~~~~~~~~bb~~~~~~~~~bbbbb~~~~~~~~~bb~~~~~~~~~~~~~',
    '~~~~~~~~~~~~~~bb~~~~~~~~~bbbbb~~~~~~~~~bb~~~~~~~~~~~~~',
    '~~~~~~~~~~~~~~bb~~~~~~~~~bbbbb~~~~~~~~~bb~~~~~~~~~~~~~',
    '~~~~~~~~~~~~~~bb~~~~~~bbbbbbbbbbb~~~~~~bb~~~~~~~~~~~~~',
    '~~~~~~~~~~~~~~bb~~~~~~bbbbbbbbbbb~~~~~~bb~~~~~~~~~~~~~',
    '~~~bbbbbbbbbbbbb~~~~~~bbbbbbbbbbb~~~~~~bb~~~~~~~~~~~~~',
    '~~~bbbbbbbbbbbbb~~~~~~bbbbbbbbbbb~~~~~~bb~~~~~~~~~~~~~',
    '~~~~~~~~bb~~~~bb~~~~~~bbbbbbbbbbb~~~~~~bb~~~~~~~~~~~~~',
    '~~~~~~~~bb~~~~bb~~~~~~bbbbbbbbbbb~~~~~~bb~~~~~~~~~~~~~',
    '~~~~~~~~bb~~~~bb~~~~~~bbbbbbbbbbb~~~~~~bb~~~~~~~~~~~~~',
    '~~~~~~~~bb~~~~bb~~~~~~~~~bbbbb~~~~~~~~~bb~~~~~~~~~~~~~',
    '~~~~~~~~bb~~~~bb~~~~~~~~~bbbbb~~~~~~~~~bb~~~~~~~~~~~~~',
    '~~~~~~~~bb~~~~bb~~~~~~~~~bbbbb~~~~~~~~~bb~~~~~~~~~~~~~',
    '~~~~~~~~bb~~~~bb~~~~~~~~~bbbbb~~~~~~~~~bb~~~~~~~~~~~~~',
    '~~~bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb~~~~~~~~~~~~~',
    '~~~bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb~~~~~~~~~~~~~',
    '~~~~~~~~~~~~~~bb~~~~~~~~~bbbbb~~~~~~~~~~~~~~~~~~~~~~~~',
    '~~~~~~~~~~~~~~bb~~~~~~~~~bbbbb~~~~~~~~~~~~~~~~~~~~~~~~',
    '~~~~~~~~~~~~~~bb~~~~~~~~~bbbbb~~~~~~...~~~~~~~~~~~~~~~',
    '~~~~~~~~~~~~~~bb~~~~~~~~~bbbbb~~~~~.....~~~~~~~~~~~~~~',
    '~~~~~~~~~~~~~~bb~~~~~~~~~bbbbb~~~~~.....~~~~~~~~~~~~~~',
    '~~~~~...~~~~~~~~~~~~~~~~~bbbbb~~~~~~...~~~~~~~~~~~~~~~',
    '~~~.......~~~~~~~~~~~~~~~bbbbb~~~~~~~~~~~~~~~~~~~~~~~~',
    '~~~.......~~~~~~~~~~~~~~~bbbbb~~~~~~~~~~~~~~~~~~~~~~~~',
    '~~~.......~~~~~~~~~~~~~~~bbbbb~~~~~~~~~~~~~~~~~~~~~~~~',
    '~~~..===..~~~~~~~~~~~~~~~bbbbb~~~~~~~~~~~~~~~~~~~~~~~~',
    '~~~...==..~~~~~~~~~~~~~~~bbbbb~~~~~~~~~~~~~~~~~~~~~~~~',
    '~~~~~.==~~~~~~~~~~~~~~~~~bbbbb~~~~~~~~~~~~~~~~~~~~~~~~',
    '~~~~~~~~~~~~~bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb~~~~',
    '~~~~~~~~~~~~~bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb~~~~',
    '~~~~~~~~~~~~~~~~~~~~~~~bbbbbbbbb~~~~~~~~~~~~bbbbb~~~~~',
    '~~~~~~~~~~~~~~~~~~~~~~~~bbbbbbb~~~~~~~~~~~~~bbbbb~~~~~',
    '~~~~~~~~~~~~~~~~~~~~~~~~~bbbbb~~~~~~~~~~~~~~bbbbb~~~~~',
    '~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~bbbbb~~~~~',
    '~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~bbbbb~~~~~',
    '~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~bbbbb~~~~~',
    '~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~bbbbb~~~~~',
    '~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~',
    '~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~',
  ],
  objects:[
    ['lighthouse',26,27,{door:{to:'lily_light',at:'door',dir:'up'}}],
    // laundry row
    ['stilt_house',9,25,{v:2,roof:'#d86890',wall:'#f8e8c0',door:{to:'barbs',at:'door',dir:'up'}}],['stilt_house',3,25,{v:1,text:'Nobody\'s home. The laundry is out, though. Two of everything, and one *sock*.'}],['stilt_house',3,34,{v:0,text:"LAUNDRY LOU'S. *\"If it's wet, that's the pond. If it's folded, that's me.\"*"}],
    ['stilt_house',16,17,{v:1,roof:'#4c8c74',wall:'#f0d8b8',text:['A brass plate: *CAPTAIN BRIGGS, RETIRED*.','And under that: *"No, I will not tell you about the whale."*']}],
    // round the ring
    ['stilt_house',17,34,{v:2,roof:'#e0a040',wall:'#f8ecd8',text:['*THE HENDERSONS.* There is a second doorbell, down at water level.','It is labeled *"Otters."*']}],['stilt_house',33,34,{v:0,roof:'#7878c0',wall:'#f0e0e8',text:"*ACCORDION LESSONS.* Underneath: *\"The neighbors have asked me to add: at low tide only.\"*"}],['stilt_house',41,17,{v:1,roof:'#c86848',wall:'#e8ecc8',text:['*LILYPORT POST OFFICE.* Closed.','A sign says: *"Somebody already delivered all the mail. At night. We are not mad. We just want to know WHO."*']}],
    ['ch02_washing',10,31,{v:0}],['ch02_washing',10,34,{v:1}],['ch02_washing',4,30,{v:1}],
    ['stilt_shop',34,17,{door:{to:'lily_tackle',at:'door',dir:'up'}}],
    // the south quay
    ...[false,true].map(lit=>['ch02_inn',15,47,{lit,if:()=>(lilyLight()==='day')!==lit,door:{to:'lily_inn',at:'door',dir:'up'}}]),
    ['boathouse',33,48,{door:{to:'lily_boats',at:'door',dir:'up'}}],['ch02_arch',44,55,{}],['buoy',42,57,{}],['buoy',50,57,{}],['buoy',42,60,{}],['buoy',50,60,{}],
    ['bench',26,54,{text:"The end of the boardwalk. Water, then sky, then more water. Somebody left a cushion here."}],['lantern_post',24,53,{}],['lantern_post',31,53,{}],
    // the market
    ...BARGES.map(([x,y],i)=>['ch02_barge',x,y,{c:['#4c88c0','#d8685c','#58a078'][i]}]),['fish_stall',42,22,{}],['market_stall',42,27,{color:'#e07898'}],['market_stall',42,32,{color:'#e0a840'}],
    ['barrel',46,27,{}],['crate',46,32,{}],
    ...HAL.map(([x,y],i)=>['ch02_barge',x,y,{c:'#9868b0',if:()=>(flag('c2_hal')||0)%3===i}]),...HAL.map(([x,y],i)=>['cart',x+3,y+1,{if:()=>(flag('c2_hal')||0)%3===i,text:'HALF-PRICE. (Half of *what* is not discussed.)'}]),
    // the lily garden
    ...PADS.map(([x,y])=>['ch02_pad',x,y,{}]),['gazebo',5,45,{text:'A gazebo in a garden with no ground. The bench inside has a view of nothing but lilies.'}],['tulip',4,46,{}],['tulip',9,46,{}],['tulip',8,50,{if:()=>false}],['sign',9,48,{text:['*THE LILY GARDEN*','Please stay on the pads. If a pad sinks, that was not a pad.']}],
    ...[[2,48],[1,51],[4,52],[7,43],[12,47],[13,46],[12,49],[6,38],[13,54],[9,57],[4,56],[17,42],[20,42],[19,33],[20,23],[34,24],[36,34],[34,31],[31,42],[33,45],[37,46],[52,17],[50,46],[51,40],[49,30],[23,8],[31,6],[18,12],[38,11],[12,9],[6,13],[2,20],[40,57],[21,58],[33,59]].map(([x,y],i)=>[i%3===0?'lilyflower':'lilypad',x,y,{flat:true,solid:false}]),
    ...[[8,38],[13,38],[14,41],[12,43],[10,45],[8,47],[5,49],[3,47]].map(([x,y],i)=>['ch02_sock',x,y,{seed:i,if:()=>flag('c2_socks')===1}]),['ch02_sockpile',1,45,{if:()=>flag('c2_socks')===1,label:'Look',talk:sockThief}],
    // ropes
    ['ch02_rope',22,29,{id:'c2_rope1',flip:true,if:()=>questReached('c2_ropes')&&!flag('c2_rope1'),label:'Pull',talk:s=>pullRope(s,1)}],['ch02_rope',3,49,{id:'c2_rope2',flip:true,if:()=>questReached('c2_ropes')&&!flag('c2_rope2'),label:'Pull',talk:s=>pullRope(s,2)}],['ch02_rope',46,24,{id:'c2_rope3',if:()=>questReached('c2_ropes')&&!flag('c2_rope3'),label:'Pull',talk:s=>pullRope(s,3)}],
    // lamps: five of them have gone out
    ...LAMPS.flatMap(([f,x,y])=>[['ch02_deadlamp',x,y,{if:'!'+f,label:'Light',talk:s=>lightLamp(s,f)}],['lantern_post',x,y,{if:f}]]),
    ...[[24,12],[30,12],[24,17],[30,17],[33,26],[21,32],[33,32],[24,41],[30,41],[24,47],[30,47],[46,22],[13,28],[2,38],[41,50],[49,50],[13,41],[2,28],[43,54],[49,54],[16,39]].map(([x,y])=>['lantern_post',x,y,{}]),
    ['lantern_string',24,23,{}],['lantern_string',24,43,{}],['lantern_string',24,48,{}],
    ['ch02_dad',43,24,{if:()=>Dad.on}],
    // the pier
    ['ch02_arch',25,10,{t:'LILYPORT'}],['buoy',12,5,{}],['buoy',18,3,{}],['buoy',7,8,{}],['ch02_pad',2,7,{}],['ch02_pad',4,9,{}],['ch02_pad',36,3,{}],['ch02_pad',38,5,{}],
    ['signpost',30,10,{solid:true,text:['*LILYPORT.* Population: 212. Ground: none.','Ferry to Murky Pond: north end of this pier.']}],['noticeboard',23,31,{text:()=>null,talk:board}],['bench',30,31,{text:'The lighthouse lamp goes around. Every eleven seconds, the whole town turns gold.'}],
    ['umbrella_table',25,41,{v:0,text:'Two cups, two saucers, and a menu. The menu says *"soup"*. Twice.'}],['umbrella_table',25,45,{v:1,text:'Somebody left half a crossword here. *Seven down: "Not a whale." Six letters.*'}],['flowerpot',29,43,{}],['flowerpot',29,36,{}],['flowerpot',25,36,{}],['barrel',25,16,{}],['crate',29,18,{}],['flowerpot',25,19,{}],['flowerpot',29,19,{}],
    ['net_rack',21,18,{}],['net_rack',23,18,{}],['crate_stack',32,18,{}],['crab_pot',30,18,{}],['flowerpot',22,26,{}],['flowerpot',32,26,{}],['planter',23,26,{}],['planter',30,26,{}],['flowerpot',14,27,{}],['flowerpot',3,29,{solid:true}],['barrel',40,21,{}],['crate',40,37,{}],
    ['rowboat_moored',37,29,{}],['rowboat_moored',10,30,{}],['rowboat_moored',30,14,{}],['rowboat_moored',42,40,{}],['rowboat_moored',22,54,{}],['rowboat_moored',41,55,{if:raceDay}],
    // forty boats, give or take twenty-two
    ...[[38,55,'woman5'],[35,57,'man1','kid1'],[39,59,'chef'],[31,55,'old2','man2'],[31,59,'camper'],[36,61,'kid3','woman1'],[27,57,'man4'],[24,59,'fisher'],[20,56,'woman2','man5'],[17,59,'old1'],[14,55,'scientist'],[11,58,'kid2','woman3'],[46,61,'man3'],[52,53,'musician'],[52,60,'woman1'],[51,49,'kid4','man1'],[38,46,'woman2'],[42,44,'man5']].map(([x,y,...who],i)=>['ch02_crew',x,y,{who,flip:i%3===1,c:['#4c88c0','#d8685c','#58a078','#e0a840','#9868b0'][i%5],flag:['#f0c040','#e05060','#58a0d8','#f8f0e0'][i%4],if:raceDay}]),
    ['banner_bunting',26,51,{solid:false,if:isMorning}],['banner_bunting',38,52,{solid:false,if:isMorning}],['lantern_string',24,36,{}],
    ['ch02_whale',WHALE[0],WHALE[1],{hop:[44,9],if:()=>!flag('c2_whaleAt')&&!Ferry.whale}],['ch02_whale',WHALE2[0],WHALE2[1],{up:1,if:()=>flag('c2_whaleAt')&&!Ferry.whale,id:'c2_whale2',label:'Climb on',talk:s=>whaleRide(s,0)}],['pine',49,6,{}],['pine',45,6,{}],['bush',47,6,{}],['reeds',50,9,{}],['ch02_duck',48,8,{id:'c2_duck',label:'Talk',if:'!c2_duckTold',talk:theDuck}],['bench',46,8,{text:'A bench, facing the lighthouse. Somebody has scratched *W* for *WHALE* into it, a very long time ago.'}],['pickup',50,8,{item:{id:'growjelly',n:1,flag:'it_l6'},if:'!it_l6'}],['tree',37,42,{}],['bush',36,43,{}],['reeds',35,44,{}],['cattail',38,44,{}],['rock',39,43,{}],
    ...[[24,38,'berry',2,'it_l1'],[2,44,'honey',1,'it_l2'],[48,59,'silknet',3,'it_l3'],[14,38,'leafwrap',2,'it_l4']].map(([x,y,id,n,f])=>['pickup',x,y,{item:{id,n,flag:f},if:'!'+f}]),
    ['pickup',49,52,{item:{gear:['tool','magnifier'],flag:'it_l5'},if:'!it_l5'}],
  ],
  npcs:[
    {id:'c2_rod',x:45,y:()=>flag('beat_c2_rod')?23:24,dir:'left',if:()=>questReached('c2_ropes'),trainer:{sight:3,if:()=>questReached('c2_ropes'),team:[['diver',10],['raft',10]],bg:'pond',money:150,before:["That rope? That rope is in *my* spot. I've stood in this spot since before it was a *spot*.","I met my wife in this spot. She told me to move."],won:"Fine. Pull it. But I'm standing *near* my spot.",reward:async s=>{if(World.player.x===45&&World.player.y===23){await s.walk('player','l1');s.face('player','c2_rod');}await s.walk('c2_rod',[45,23]);s.face('c2_rod','down');},after:["I've heard those frogs every night for nine years. Then, one night last month: *nothing*.",'And then they all started up again, like somebody told them it was *okay*.']}},
    {id:'tomi',x:36,y:21,dir:'down',move:'look',if:()=>questReached('c2_invite')&&!party(),talk:tomiTalk},
    {id:'c2_gill',x:45,y:22,dir:'down',talk:async s=>s.say('c2_gill',after()?'A royal order! Forty fish! The King came *himself*. He shook my hand. He tried to shake the *fish\'s* hand.':G.quest==='c2_ropes'&&!flag('c2_rope3')?"Barb's rope? It's right off the end of my barge. But you'll have to get past *Rod*. He's *next* to it.":["Fresh fish! Don't look at the cat. The cat is an *employee*.",'She works nights.'])},
    {id:'c2_cat',name:'CAT',sprite:'cat',x:41,y:22,dir:'right',talk:async s=>{await s.emote('c2_cat','note');await s.read('The cat is on her break.');}},
    {id:'c2_mei',x:45,y:27,dir:'down',if:()=>!guests(),talk:async s=>{await s.say('c2_mei',flag('c2_meiFed')?pick(['Noodles on a lily pad! You eat the plate! Everyone asks. *Yes*, you eat the plate.','The barge rocks, so I cut everything small. That\'s the whole secret.']):["Noodles on a lily pad! It's called *pad*... no. My lawyer says I can't call it that.",'Here. First one is free. You eat the plate.']);if(!flag('c2_meiFed')){setFlag('c2_meiFed');await s.give('leafwrap',2);}else{await s.shop(['berry','honey','leafwrap','coffee'],{title:"MEI'S NOODLE BARGE",keeper:'woman2'});}}},
    {id:'c2_briggs',x:20,y:20,dir:'down',trainer:{team:[['diver',12],['waterbug',12]],bg:'pond',money:180,before:["You're going to ask about the *whale*. Everybody asks about the whale.","All right. Beat me, and I'll tell you about it. Lose, and I'll tell you to *scram*."],won:"...Fine. It was nineteen sixty-one. The day of the big *boat race*. Ask me again, and I'll tell you the rest.",talk:0,after:"nope"},talk:whaleTalk},
    {id:'c2_finn',x:29,y:15,dir:'right',talk:async s=>s.say('c2_finn',G.quest==='c3'?"*Mushroom Hollow?* That's back on the pond side. Take the boat, then the *north* road. Bring a pillow.":after()?"I haven't caught anything since the weeds went away. It turns out I was catching the *weeds*. I was very good at it.":["Shh. I'm fishing for *peace and quiet*. I caught some last month. Every frog on the lake went silent, all at once.",ask({c2_barb:"Barb? Go down this pier, then *west*. It's the house with the *pink roof*.",c2_ropes:`Barb's ${count(ROPES)===2?'last rope? It\'s':'ropes? They\'re'} ${left(ROPES)}.`,c2_bucket:"That bucket is *looking* at me. Barb's house is the pink one, on the *west* side. Hurry.",c2_rake:"Going back to the pond? The boat's at the *north* end of this pier. The weeds are on the *west* shore.",c2_circle:"You want the pond side. The boat's at the *north* end of this pier.",c2_king:"The King? He's back on the pond side. The boat's at the *north* end of this pier.",c2_invite:`Mail? You still need ${left(INV)}.`,c2_inn:"The inn's all the way *south*. Look for the giant *sock*. Good night.",c2_race:"The race? It starts at the dock, way down *southeast*. I'll watch from here. *Quietly*."},'...Shh.')])},
    {id:'c2_bea',x:5,y:50,dir:'up',move:'look',trainer:{team:[['whirligig',12],['strider',12]],bg:'pond',money:130,before:["I can do the whole garden in *ELEVEN HOPS*.","I've only fallen in *twice*. Since *lunch*."],won:"That's not hopping! That's just *winning!*",get after(){return G.quest==='c2_ropes'&&!flag('c2_rope2')?"Barb's rope is right *there*, next to me! I tried to pull it. It pulled *ME!*":"There's one pad that *breathes*. It's the far one, up in the *northwest* corner. I don't hop on that one.";}}},
    {id:'c2_olive',x:45,y:32,dir:'down',talk:async s=>{
      if(flag('c2_fog'))return s.say('c2_olive',after()?'Now it\'s *royal* fog. Same fog. New label.':"No refunds. It's *fog*. It's supposed to be hard to see.");
      if(await s.yes('c2_olive',['Genuine *pond fog*. Bottled this morning, before it got away.','*Forty coins*, and I throw in the jar.'],"I'll take one",'No thank you')){if(G.money<40)return s.say('c2_olive',"Come back when you have forty coins. Fog isn't *free*.");s.money(-40);setFlag('c2_fog');await s.read(['You open it to check. There is a very small *pfff*.','You now own an excellent jar.']);await s.gear('tool','jar',false);}else await s.say('c2_olive','Suit yourself. It\'ll be *gone* by lunch.');}},
    {id:'c2_lou',x:5,y:38,dir:'up',move:'look',talk:louTalk},
    {id:'c2_hal',x:()=>halAt()[0]+2,y:()=>halAt()[1]+1,dir:'down',talk:halTalk},
    {id:'c2_seasick',x:23,y:21,dir:'left',talk:async s=>s.say('c2_seasick',after()?"I feel better now, thank you. It turns out the town doesn't move. *I* was moving.":["Does this town ever stop going up and down?","...It *isn't* going up and down? Then who is? Is it *me?*"])},
    {id:'c2_squeeze',x:31,y:30,dir:'down',if:()=>!guests(),talk:async s=>{s.sfx('song');await s.emote('c2_squeeze','note');await s.say('c2_squeeze',after()?"I wrote a song about the race. It has nine verses. Seven of them are about the *start*.":["I used to play with the frogs. They did the low part.",'Lately they go quiet at odd times. All at once. Like they\'re listening to something else.']);}},
    {id:'c2_bubs',x:28,y:45,dir:'left',move:'wander',range:2,if:()=>!guests(),talk:async s=>s.say('c2_bubs',after()?"I'm going to be a KING when I grow up! Sal says you just need *paper*!":["I dropped a cookie between the boards. I'm waiting to see if it comes back.",'My brother is a ROYAL GUARD. He gets PAID.'])},
    {id:'c2_dog',name:'DOG',sprite:'dog',x:9,y:33,move:'look',talk:async s=>{s.sfx('blip',{r:.8});await s.read('The dog is guarding a *clothespin*.');}},
    // race day
    {id:'clyde',x:43,y:52,dir:'down',if:raceDay,talk:async s=>s.say('clyde',"Forty boats, friend. *Forty*. I counted 'em twice, because it's my job, and because I liked it.")},
    {id:'c2_pru2',sprite:'woman4',name:'HARBORMASTER PRU',x:48,y:56,dir:'left',if:raceDay,talk:async s=>s.say('c2_pru2','Racers through the arch, please! Spectators, lean *evenly*.')},
    {id:'c2_cr1',sprite:'man1',name:'SPECTATOR',x:40,y:52,dir:'down',if:raceDay,talk:async s=>s.say('c2_cr1',"My grandma won this in '61. On a *duck*. They had to make a new rule.")},
    {id:'c2_cr2',sprite:'kid2',name:'SPECTATOR',x:41,y:52,dir:'down',if:raceDay,talk:async s=>s.say('c2_cr2',"Is the King coming? Is he REAL? My mom said he was just a *lighthouse*.")},
    {id:'c2_cr3',sprite:'old2',name:'SPECTATOR',x:39,y:52,dir:'down',if:raceDay,talk:async s=>s.say('c2_cr3','I came for the sandwiches. I\'m not going to lie.')},
    {id:'c2_june3',sprite:'fisher',name:'ANGLER JUNE',x:37,y:52,dir:'down',if:raceDay,talk:async s=>s.say('c2_june3','You can see the *bottom*! I dropped a hook in 1998. There it is! There it *is!*')},
  ],
  exits:[{x:25,y:9,w:5,h:1,to:'murkypond',at:'south',dir:'up',fixed:true}],
  triggers:[
    {x:44,y:53,w:5,h:2,if:()=>G.quest==='c2_race',run:regatta},
    // the one plank between the boathouse and everybody else, so he always gets his snack
    {x:30,y:51,w:1,h:2,if:()=>G.quest==='c2_invite'&&chancellor()&&count(INV)>0&&!!nextOf(INV)&&!flag('c2_stamp'),run:stamped},
    {x:WHALE[0],y:WHALE[1],w:2,h:2,if:()=>!flag('c2_whaleAt'),run:s=>whaleRide(s,1)},
  ],
  onEnter:async s=>{if(flag('c2_whaleAt')&&(World.player.x<43||World.player.y>11))setFlag('c2_whaleAt',0);if(!flag('c2_landed')||onHal(World.player.x,World.player.y))return;setFlag('c2_hal',((flag('c2_hal')||0)+1)%3);s.refresh();},
  onStep(x,y){if(padSet.has(x+','+y)&&x<20){Sfx('drop');World.parts.push({k:'ring',x:x*TS+8,y:y*TS+13,t:0,life:24});if(World.player&&!World.player.z)World.player.vz=.9,World.player.z=.01;}},
  lights(glow){if(lilyLight()==='day')return;if(Ferry.on&&!Ferry.whale)glow(Ferry.x*TS,Ferry.y*TS-10,46,'#e8b868',.9);for(const o of World.objs)if(o.def===OBJ.lantern_post)glow(o.x*TS+3,(o.y+1)*TS+16,24,'#d09850',.8);else if(o.def===OBJ.lantern_string)glow(o.x*TS+47,(o.y+1)*TS+4,46,'#c88860',.7);},
  drawUnder:reflections,drawOver(X,cx,cy,t){drawFerry(X,cx,cy,t);drawLick(X,t);},
});
place('barbs',{
  name:"BARB & CLYDE'S",theme:'ch02_hut',music:'lilyport',start:[7,10],startDir:'up',gates:{door:[7,10]},onEnter:async()=>{Dinner.on=false;},onLoad(){Dinner.on=false;World.refresh();},
  rows:[
    '###############',
    '###############',
    '#_____________#',
    '#_____________#',
    '#_____________#',
    '#____cccccc___#',
    '#____cccccc___#',
    '#____cccccc___#',
    '#____cccccc___#',
    '#_____________#',
    '#_____________#',
    '#######cc######',
  ],
  objects:[['ch02_dad',8,4,{if:()=>Dinner.on}],['stove',1,2,{}],['kitchen_counter',2,2,{}],['sink',4,2,{}],['ch02_window',6,1,{}],['aquarium',9,2,{text:['Giant water bugs, a whole family. The little ones wave.','A label: *"PLEASE DO NOT TAP. THEY TAP BACK."*']}],['bed_double',12,8,{label:'Rest',talk:async s=>{s.heal();s.rest('barbs',11,8,'left');await s.read("You borrow a corner of the quilt. Your bugs borrow the rest. *All better!*");}}],['painting',5,1,{v:2,text:['A framed photo. A young man in a boat is screaming. There is a water bug on his toe.','A young woman is laughing so hard that she is out of focus. *"THE DAY WE MET."*']}],
    ['table_round',7,5,{v:1,id:'c2_table',text:()=>null,talk:async s=>s.read(flag('c2_dinnerDone')?'Three little plates, licked clean. One of them has been bitten.':'The table is set for five. Three of the plates are very small.')}],['chair',6,6,{if:()=>!Dinner.on}],['chair',9,6,{if:()=>!Dinner.on}],['shelf_jars',1,5,{text:'Jam, jam, pickled pond weed, jam, and one *toenail*. There must be a story there.'}],['plant_pot',1,10,{}],['lamp_floor',12,7,{}],['ch02_window',11,1,{if:()=>false}],['bookcase',12,2,{text:'"Boats." "More Boats." "Your Husband And You: A Handbook." That one has never been opened.'}],['rug_round',2,7,{flat:true}],['sofa_corp',2,8,{text:'The sofa has a Clyde-sized dent and a Barb-sized dent. Between them, there\'s a very small dent.'}],['net_rack',4,10,{}],['ch02_bucket',11,5,{n:3,if:()=>questReached('c2_rake'),text:()=>null,talk:async s=>s.read(after()?'An empty bucket, polished.':'Three giant water bugs, full of *cake*.')}],['door_mat',7,11,{flat:true,solid:false}]],
  npcs:[{id:'barb',x:7,y:4,dir:'down',if:()=>!raceDay()&&!party(),talk:barbTalk},
    // still at the table for as long as you stay in the room
    {id:'clyde',x:7,y:7,dir:'up',noturn:true,if:()=>Dinner.on&&flag('c2_dinnerDone'),talk:async s=>s.say('clyde','Best Tuesday I ever had.')},...[['c2_g1',6,'right'],['c2_g2',9,'left']].map(([id,x,dir])=>({id,name:'A GUEST',bugSprite:'waterbug',x,y:6,dir,noturn:true,if:()=>Dinner.on&&flag('c2_dinnerDone'),talk:s=>s.read('The guest is wearing a napkin. It is having *seconds*.')}))],
  exits:[{x:7,y:11,w:2,h:1,to:'lilyport',at:[11,28],dir:'down',fixed:true}],
});
place('lily_tackle',{
  name:'BAIT & SWITCH',theme:'ch02_hut',music:'shop',start:[6,8],startDir:'up',gates:{door:[6,8]},
  rows:[
    '#############',
    '#############',
    '#___________#',
    '#___________#',
    '#___________#',
    '#___________#',
    '#___cccc____#',
    '#___cccc____#',
    '#___________#',
    '######cc#####',
  ],
  objects:[['shelf_shop',1,2,{v:1}],['shelf_shop',3,2,{v:0}],['shelf_shop',9,2,{v:2}],['counter',5,4,{}],['counter',6,4,{}],['counter',7,4,{}],['cash_register',7,4,{solid:false}],['barrel',11,5,{text:'BAIT. It is looking at you.'}],['barrel',11,6,{text:'SWITCH. It is a barrel of light switches. Nobody has ever explained it.'}],['net_rack',1,5,{}],['crab_pot',1,8,{}],['crab_pot',2,8,{}],['aquarium',9,8,{}],['painting',8,1,{v:1}],['ch02_window',5,1,{}],['door_mat',6,9,{flat:true,solid:false}]],
  npcs:[{id:'c2_tess',x:6,y:3,dir:'down',noturn:true,talk:async s=>{await s.say('c2_tess',flag('c2_tessHi')?pick(['Nets, hooks, raincoats. Everything is waterproof except the *receipts*.','If it floats, I sell it. If it sinks, I *sold* it.']):['Welcome to *Bait & Switch*. The fish on the roof is not for sale.','The fish on the roof is *management*.']);setFlag('c2_tessHi');await s.shop(['berry','honey','silknet','leafwrap','citronella','thornoil','waxcoat',...(hasCrest('ripple')?['honeynet','sugarwater']:[]),{gear:['jacket','raincoat']},{gear:['pants','brown']},{gear:['hat','beanie']}],{title:'BAIT & SWITCH',keeper:'woman5'});}}],
  exits:[{x:6,y:9,w:2,h:1,to:'lilyport',at:[36,20],dir:'down',fixed:true}],
});
// The night before a regatta there is somebody in every bed.
const BEDS=[[1,0,'man4','He is asleep with his arms around an *oar*.'],[3,2,'fisher','She brought her own pillow. It\'s made of *pond weeds*.'],[5,3,'kid2','He is wearing his life jacket. In *bed*.'],[14,0,'frog'],[16,1,'player'],[18,2,'woman5','A note on her pillow: *"DO NOT WAKE ME UP BEFORE THE RACE."*']];
const abed=who=>who==='player'?!!flag('c2_night'):who==='frog'?!!flag('c2_night')&&chancellor():questReached('c2_inn')&&!isMorning();
place('lily_inn',{
  name:'THE DRY SOCK INN',theme:'ch02_hut',music:'lilyport',start:[9,12],startDir:'up',gates:{door:[9,12]},nohatch:true,
  get light(){return flag('c2_night')?'#3c4684':'day';},get lantern(){return flag('c2_night')?1:44;},lights:glow=>nightLights(glow),update(){if(Night.on)nightStep();},
  rows:[
    '####################',
    '####################',
    '#__________________#',
    '#__________________#',
    '#______ccccccc_____#',
    '#______ccccccc_____#',
    '#______ccccccc_____#',
    '#__________________#',
    '#""""""______""""""#',
    '#""""""______""""""#',
    '#""""""______""""""#',
    '#""""""______""""""#',
    '#""""""______""""""#',
    '#########cc#########',
  ],
  objects:[['counter',8,4,{}],['counter',9,4,{}],['counter',10,4,{}],['counter',11,4,{}],['desk',2,4,{id:'c2_book',label:'Read',text:()=>null,talk:guestBook}],['fireplace',15,2,{text:"A row of socks, drying. Each one has a name tag. Nobody has *two*."}],['ch02_window',4,1,{}],['ch02_window',12,1,{}],['painting',7,1,{v:2}],['clock_wall',11,1,{text:'Somebody has written "ish" under it.'}],['shelf_books',5,2,{text:'"Knots." "Knots II." "Why Is It Wet? A Lilyport Childhood."'}],['bookcase',12,2,{}],
    ...BEDS.flatMap(([x,v,who,text])=>[['bed',x,8,Object.assign({v,if:()=>!abed(who)},who==='player'?{id:'c2_bed',label:'Rest',talk:async s=>{s.heal();s.rest('lily_inn',15,10,'down');await s.read('You take a quick nap. The floor rocks a little. *All better!*');}}:{})],['ch02_sleeper',x,8,{v,who,text,if:()=>abed(who),up:()=>Night.up&&(who==='player'||who==='frog')}]]),['lamp_floor',13,11,{if:'!c2_night'}],['sofa_corp',14,5,{}],['rug_round',14,4,{flat:true}],['plant_pot',1,12,{}],['plant_pot',18,12,{}],['bug_hotel',17,4,{label:'Open',talk:s=>s.scene('hotel')}],['door_mat',9,13,{flat:true,solid:false}]],
  npcs:[{id:'c2_duck',x:9,y:3,dir:'down',noturn:true,if:'!c2_night',talk:duckTalk}],
  exits:[{x:9,y:13,w:2,h:1,to:'lilyport',at:[19,51],dir:'down',fixed:true}],
  drawOver:drawIndicator,
});
place('lily_light',{
  name:'LILYPORT LIGHT',theme:'ch02_hut',music:'lilyport',start:[7,11],startDir:'up',gates:{door:[7,11]},get light(){return lilyLight()==='day'?'day':'#a8a0c8';},
  rows:[
    '###############',
    '###############',
    '#_____________#',
    '#_____________#',
    '#___"""""""___#',
    '#___"""""""___#',
    '#___"""""""___#',
    '#___"""""""___#',
    '#___"""""""___#',
    '#___"""""""___#',
    '#_____________#',
    '#_____________#',
    '#######cc######',
  ],
  objects:[['ch02_lamp',6,6,{text:'The lighthouse lamp. It hums while it works.'}],['ch02_window',2,1,{}],['ch02_window',5,1,{}],['ch02_window',8,1,{}],['ch02_window',11,1,{}],['telescope',12,3,{label:'Look',text:()=>null,talk:async s=>s.read(questReached('c2_rake')?['You put your eye to it. The palace. The island. And behind it, in the reeds...','A circle. From up here it looks less like a pattern and more like a *signature*.']:['You put your eye to it. Fog. A palace with a crown on it. One small light in one small window.'])}],['desk',2,3,{label:'Read',text:()=>null,talk:logBook}],['shelf_books',4,2,{text:'Forty years of logbooks. Mostly weather. One of them just says *"Gull."*'}],['bed',1,9,{v:1}],['barrel',13,11,{}],['crate',12,11,{}],['map_table',10,9,{text:'A chart of the lake. Where the island should be, it says *"Him."*'}],['door_mat',7,12,{flat:true,solid:false}]],
  npcs:[{id:'c2_fitz',x:4,y:6,dir:'right',talk:fitzTalk}],
  exits:[{x:7,y:12,w:2,h:1,to:'lilyport',at:[27,30],dir:'down',fixed:true}],
});
place('lily_boats',{
  name:'THE BOATHOUSE',theme:'ch02_hut',music:'lilyport',start:[8,10],startDir:'up',gates:{door:[8,10]},
  rows:[
    '#################',
    '#################',
    '#_______________#',
    '#_______________#',
    '#_________bbbbbb#',
    '#________b~~~~~~#',
    '#________b~~~~~~#',
    '#________b~~~~~~#',
    '#________b~~~~~~#',
    '#________b~~~~~~#',
    '#_______________#',
    '########cc#######',
  ],
  objects:[['workbench',2,2,{text:'Nine buoys, freshly painted. Each one has a year on it.'}],['scrap_shelf',6,2,{}],['blackboard',10,1,{text:()=>null,talk:async s=>s.read(after()?['*ROYAL REGATTA RESULTS*','1st: {name}. 2nd: everybody else. They all had a great time.']:['*DAYS SINCE LAST REGATTA*','3,287. Somebody comes in and changes it every single day.'])}],['ch02_window',4,1,{}],['cupboard',14,2,{text:['THE ROYAL REGATTA CUP, for the winner of the boat race.','The names on it stop nine years ago. There\'s a lot of space left.']}],['rowboat',10,6,{}],['rowboat',13,8,{}],['ch02_deadlamp',9,5,{if:()=>false}],['barrel',1,5,{}],['crate',1,6,{}],['net_rack',2,9,{}],['crab_pot',1,9,{}],['buoy',5,9,{}],['buoy',6,9,{if:()=>false}],['door_mat',8,11,{flat:true,solid:false}]],
  npcs:[{id:'c2_pru',x:6,y:5,dir:'down',if:()=>!raceDay()&&!guests(),talk:pruTalk}],
  exits:[{x:8,y:11,w:2,h:1,to:'lilyport',at:[36,51],dir:'down',fixed:true}],
});
place('salpalace',{
  name:'THE PALACE',theme:'ch02_palace',music:()=>party()&&!after()?'sad':'pond',start:[9,15],startDir:'up',gates:{door:[9,15]},
  rows:[
    '###################',
    '###################',
    '#_________________#',
    '#_____""cccc""____#',
    '#_____""cccc""____#',
    '#_____""cccc""____#',
    '#_______cccc______#',
    '#_______cccc______#',
    '#_______cccc______#',
    '#_______cccc______#',
    '#_______cccc______#',
    '#_______cccc______#',
    '#_______cccc______#',
    '#_______cccc______#',
    '#_______cccc______#',
    '#_______cccc______#',
    '#########cc########',
  ],
  objects:[['ch02_throne',9,2,{text:"A throne. It folds up. There's a cup holder."}],['curtain',7,1,{}],['curtain',11,1,{}],
    ['ch02_portrait',1,1,{who:'sal',text:'*KING SAL I.* Oil on cardboard.'}],['ch02_portrait',2,1,{who:'side',text:'*KING SAL I, FROM THE SIDE.*'}],['ch02_portrait',3,1,{who:'feet',text:'*THE ROYAL FEET.* Nobody told him when to stop.'}],
    ['ch02_crowns',4,1,{text:()=>null,talk:async s=>s.read(after()?'Thirty-eight paper crowns. There is a sign now: *"PLEASE TAKE ONE."*':['Paper crowns, on hooks. You stop counting at *thirty*.','Every one of them has been tried on.'])}],
    ['ch02_portrait',14,1,{who:'frog',text:'*THE LORD CHANCELLOR.* He held still for this one. He holds still for most things.'}],['ch02_portrait',16,1,{who:'friends',text:()=>null,talk:async s=>s.read(after()?['The frame that said *FRIENDS*. There is a drawing in it now.',"It's you. You have been given a very noble nose."]:['An empty frame. The label says *FRIENDS*.','It has been dusted.'])}],
    ['desk',2,6,{id:'c2_visitors',label:'Read',text:()=>null,talk:async s=>s.read(after()?["THE ROYAL GUEST BOOK. Thirteen signatures. One of them is a wet footprint.",'The last line says *"{name}. Came in the back."*']:party()?"THE ROYAL GUEST BOOK. Somebody has taken the pen out of its wrapper.":["THE ROYAL GUEST BOOK. Volume One. It is empty.",'The pen is still in its wrapper.'])}],
    ['table',14,6,{v:1,text:'A game of *Go Fish*, half finished. The side with no hands is winning.'}],['chair',13,6,{}],['stool',16,6,{}],['plant_pot',1,3,{}],['plant_pot',17,3,{}],['lamp_floor',7,6,{}],['lamp_floor',12,6,{}],['lamp_floor',7,14,{}],['lamp_floor',12,14,{}],
    ...[[5,9],[6,9],[13,9],[14,9],[5,11],[6,11],[13,11],[14,11]].map(([x,y])=>['chair',x,y,{if:()=>!(after()&&x===6),text:()=>null,talk:async s=>s.read(after()?'The card says *RESERVED*. Underneath, somebody has written *"Barb"*.':['A chair for a guest. There are eight. Each has a little card that says *RESERVED*.','None of the cards has a name on it.'])}]),
    ['bed',1,11,{v:3,text:['The royal bed. There\'s a stuffed *duck* on the pillow.','Next to it is a much smaller bed. The blanket is a lily pad.']}],['lilypad',3,12,{flat:true,solid:false}],['stove',17,11,{text:'Soup. It is green. It was not green on purpose.'}],['kitchen_counter',15,13,{}],['barrel',17,14,{}],['crate',1,15,{}],['door_mat',9,16,{flat:true,solid:false}]],
  npcs:[
    {id:'sal',x:9,y:4,dir:'down',if:()=>!raceDay(),talk:salTalk},{id:'c2_frog',x:11,y:4,dir:'down',if:()=>!raceDay()&&!chancellor(),talk:frogTalk},
    {id:'c2_v1',sprite:'kid4',name:'BUBS',x:6,y:9,dir:'right',if:after,talk:async s=>s.say('c2_v1',"I'm sitting on the KING'S CHAIR. He said I could. He said I could sit on *ALL* of them.")},{id:'c2_v2',sprite:'old2',name:'VISITOR',x:6,y:11,dir:'right',if:after,talk:async s=>s.say('c2_v2',['I only came for the sandwiches. That was hours ago.','The frog is very good company.'])},
  ],
  exits:[{x:9,y:16,w:2,h:1,to:'murkypond',at:'palace',dir:'down',fixed:true}],
});

// ── the pond ────────────────────────────────────────────────
async function meetSal(s){
  s.bars(true);s.music(null);await s.wait(20);
  s.spawn({id:'c2_frog',sprite:'frog',x:21,y:23,dir:'left'});s.spawn({id:'sal',sprite:'sal',x:23,y:22,dir:'left'});
  await s.pan(18,22,40);s.sfx('honk');await s.wait(36);s.sfx('honk',{r:1.3});await s.wait(26);
  s.music('pond');await s.all(s.walk('sal','l10',{speed:11}),s.walk('c2_frog','l8',{speed:11}),s.pan(12,22,110));
  await s.emote('c2_frog','note',40);await s.say('c2_frog','Ribbit.');
  await s.say('sal','The Lord Chancellor says *HALT!*');
  await s.say('sal','This boardwalk is closed, by order of *THE KING*.');
  const c=await s.choose('sal','Any questions? People usually have questions.',["There's a king?",'Is that crown paper?','Is that a frog?']);
  await s.say('sal',["You're *looking* at him. People can usually tell from the *hat*.","It's *cardboard*. It was paper, until it rained.","That's the *Lord Chancellor*. He has never once been wrong. He has also never said anything."][c]);
  await s.say('sal',['I am *SAL THE FIRST*. King of the Pond, Lord of the Reeds, Defender of the Ducks.',"There aren't any ducks. That is how *good* I am."]);
  await s.choose('sal','Nobody may cross without an invitation. And I don\'t give those out, because nobody ever asks.',["I'm asking",'May I come in, please?']);
  await s.emote('sal','!',30);s.face('sal','c2_frog');s.face('c2_frog','sal');await s.wait(50);
  await s.say('c2_frog','Ribbit.');s.face('sal','left');
  await s.say('sal',["He says you aren't *noble* enough. And I can't have people *over*. The whole moat is full of *weeds*.",'So go away. There\'s a *ferry* at the *south* pier. It goes to *Lilyport*. Everybody likes Lilyport.']);
  await s.wait(30);await s.say('sal','You can come *back*. But you have to go away first.');
  await s.all(s.walk('sal','r8',{speed:9}),(async()=>{await s.wait(40);await s.walk('c2_frog','r7',{speed:9});})(),s.pan(17,22,70));
  s.despawn('sal');s.despawn('c2_frog');await s.pan(35,20,110);await s.wait(20);await s.read('The King lives out there, all by himself. One light is on, in one window.');await s.camBack(50);s.bars(false);
  await s.read(['There\'s a *chain* across the boardwalk. You can\'t get to him from here.','Maybe somebody in *Lilyport* knows another way. The path to the ferry goes *south*.']);
  s.quest('c2_ferry');
}
async function clydeTalk(s){
  if(G.quest==='c2_ferry'){
    await s.say('clyde',["So you met His Majesty. He's harmless. He's mostly *hat*.","Going to Lilyport? Hop in! Don't move the bucket. It's sitting on the *hole*."]);
    setFlag('c2_ferried');await s.fadeOut(16);await rideIn(s);return;
  }
  if(flag('gameDone'))return s.say('clyde',["Barb wants to have the *King* over for dinner. The little gray fella you brought to the hearing.",'He can have the *fourth* small plate.']);
  if(G.quest==='c3')return s.say('clyde','*Mushroom Hollow?* Go around behind the palace, across the boards, then up the *north* road. Bring a pillow.');
  if(after())return s.say('clyde',pick(["I set an alarm for our next anniversary. Then I forgot what it was for. So I set an alarm for the *alarm*.","I've rowed two boatloads out here since breakfast. I had to buy a second *oar*."]));
  if(party())return s.say('clyde',["Eleven visitors! That's eleven more than in the last nine *years*.","The King went inside to hide. Somebody should go *in* there. I'd do it, but I'm holding a sandwich."]);
  const q=G.quest;
  if(q==='c2')return s.say('clyde','The palace? It\'s chained off, friend. Go back *north*, to the boardwalk, and see for yourself. The King likes it when people look.');
  if(q==='c2_rake'||q==='c2_circle'||q==='c2_king')return s.say('clyde',q==='c2_rake'?"The weeds start up the *west* shore, just north of the King's chain. Rake through them, and you can walk around *behind* him.":q==='c2_circle'?'The reeds fell over *flat?* North of the palace? I\'d go look at that, if I were you.':'You got *behind* him? Then go say hello! The palace door\'s on the *south* side.');
  await s.say('clyde',[...(q==='c2_barb'?["Barb's house has the *pink roof*, on the *west* side of town. You don't know me. We never met."]:q==='c2_ropes'||q==='c2_bucket'?["Did Barb say anything? About what day it is? Don't tell me. *Is it bad?*"]:[]),'Going back to Lilyport? Just step off the end of the pier. I mean, into the *boat*.']);
}
// The crossing. The boat, Clyde and you are drawn by hand, because none of you are walking.
const Ferry={on:false,x:0,y:0,flip:false,who:[],c:'#4c88c0'};
function drawFerry(X,cx,cy,t){
  if(!Ferry.on)return;
  if(Ferry.whale){const im=objArt(OBJ.ch02_whale,{o:{up:1},seed:0,w:2,h:2},t),b=Math.round(Math.sin(t*.05)),x=Math.round(Ferry.x*TS),y=Math.round(Ferry.y*TS)+b;X.save();X.globalAlpha=.5;X.fillStyle='#d8f4ff';for(let i=0;i<5;i++){const u=(t*.3+i*9)%44;X.fillRect(Math.round(x+(Ferry.flip?1:-1)*(16+u)-4),y-8+Math.round(Math.sin(i*2.4)*7),Math.round(10-u*.18),1);}X.restore();
    X.save();X.translate(x,y);if(Ferry.flip)X.scale(-1,1);X.drawImage(im,-27,-26);X.restore();Chars.draw(X,'player',x,y-7,Ferry.flip?'left':'right',0,{t,ent:{}});return;}
  drawBoat(X,Math.round(Ferry.x*TS),Math.round(Ferry.y*TS)+Math.round(Math.sin(t*.07)*1.2),{c:Ferry.c,flip:Ferry.flip,who:Ferry.who,bow:Ferry.bow,wake:true},t);
}
async function sail(s,pts,sp=.045){let[x,y]=[Ferry.x,Ferry.y];for(const[a,b]of pts){const n=Test.fast?1:Math.max(1,Math.round(Math.hypot(a-x,b-y)/sp));if(Math.abs(a-x)>.2)Ferry.flip=a<x;for(let i=1;i<=n;i++){Ferry.x=lerp(x,a,i/n);Ferry.y=lerp(y,b,i/n);const c=World.cam;if(!c.pan&&!Ferry.free){c.follow=false;c.x=Ferry.x*TS-VW/2;c.y=Ferry.y*TS-VH/2;World.clampCam();}if(i%30===0)Sfx('drop',{v:.4});await s.wait(1);}[x,y]=[a,b];}}
const hideAll=v=>{World.player.hidden=v;for(const f of World.tail||[])f.hidden=v;};
async function rideIn(s){
  await s.warp('lilyport',25,13,'right','none');setFlag('c2_landed');G.quest='c2_barb';s.rest('lilyport',25,13,'right');hideAll(true);
  Object.assign(Ferry,{on:true,x:2,y:6.4,flip:false,who:['clyde','player'],c:'#4c88c0',free:false});World.cam.follow=false;World.cam.x=0;World.cam.y=0;World.banner=null;s.bars(true);
  await s.fadeIn(40);
  await s.all(sail(s,[[9,6.8]],.035),s.say('clyde',["There used to be forty boats out here every Sunday. Then the weeds came up.","Now it's just me. And on Sundays, it's *still* just me."]));
  await s.all(sail(s,[[14,6.2]],.035),(async()=>{await s.say('clyde',"Something's bothering me, friend. Today is a *special day*.");const c=await s.choose('clyde',"I *know* it is. I just can't remember which one.",['Tuesday?','Your birthday?','Ask your wife']);
    await s.say('clyde',c===2?["Ask *BARB?* Then she'd know I forgot!",'No. No, *you* ask her.']:["No... I've got a funny feeling about it in my *toe*.",'My wife would know. Could you go ask *Barb* for me?']);})());
  await s.say('clyde',"Don't tell her I sent you. Be *casual*.");
  Ferry.free=true;await s.all(s.pan(27,29,150),sail(s,[[19,8.4]],.04));await s.wait(30);
  await s.say('clyde','And that\'s *Lilyport!* Two hundred people, forty-one houses, and no *ground*.',{pic:'clyde'});await s.wait(20);
  await s.all(s.pan(22,13,90),sail(s,[[22,10],[23.4,13.6]],.05));Ferry.free=false;s.sfx('bump');await s.wait(16);
  hideAll(false);s.place('player',25,13,'right');Ferry.who=['clyde'];await s.jump('player');s.bars(false);
  World.cam.follow=true;await s.say('clyde',["Barb's house has a *pink roof*. It's on the *west* side of town. Ask her what day it is.","And remember: *you don't know me.*"]);
  await sail2(s);Ferry.on=false;G.quest='c2_ferry';s.quest('c2_barb');
}
async function sail2(s){Ferry.free=true;await sail(s,[[21,10]],.05);}

// The second crossing, with a government official on board.
async function frogRide(s){
  await s.fadeOut(16);await s.warp('lilyport',25,13,'right','none');hideAll(true);
  Object.assign(Ferry,{on:true,x:1.6,y:6.4,flip:false,who:['clyde','player'],bow:'frog',c:'#4c88c0',free:false});World.cam.follow=false;World.cam.x=0;World.cam.y=0;World.banner=null;s.bars(true);await s.fadeIn(30);
  await s.all(sail(s,[[7,6.6]],.05),(async()=>{const c=await s.choose('clyde','Is that the *Lord Chancellor?* In my *boat?*',["He's official",'He followed me']);await s.say('clyde',c?"Yep, he does that. He followed *Sal* home, and look what happened.":"Then he should sit in the *front*. ...Oh. He already is.");})());
  await s.wait(20);await s.say('c2_frog','Ribbit.');await s.say('clyde',"He says I'm going the wrong way.");await s.wait(40);
  await s.say('clyde',"I've rowed this lake for *thirty years*, Your Lordship.");await s.wait(20);await s.say('c2_frog','Ribbit.');await s.wait(50);
  await sail(s,[[5.4,5.2]],.05);await s.wait(16);await sail(s,[[10,3.4],[15,6.4]],.07);await s.wait(10);
  await s.say('clyde',"...That *was* quicker.");s.bars(false);
  await s.all(s.pan(22,13,80),sail(s,[[22,10],[23.4,13.6]],.075));s.sfx('bump');await s.wait(12);
  hideAll(false);Ferry.bow=null;Ferry.who=['clyde'];s.place('player',25,13,'right');{const f=(World.tail||[]).find(e=>e.id==='companion');if(f){World.place(f,26,13);f.dir='right';}}World.cam.follow=true;await s.jump('player');setFlag('c2_frogRide');await sail2(s);Ferry.on=false;
}

const Dad={on:false};

// ── raking ──────────────────────────────────────────────────
// A proper two-handed rake: up, down, and drag. f counts through one stroke; bonk is the other end of it.
const Rake={on:false,f:0,bonk:false};
function drawRake(X){
  if(!Rake.on||!World.player)return;const p=World.player,f=Rake.f,k=(a,b)=>clamp((f-a)/(b-a),0,1),[dx,dy]=DIRS[p.dir];let ox=p.px+8+dx*3,oy=p.py+7,ux,uy,len;
  if(Rake.bonk){const a=(1-ease.in(k(0,7)))*1.7*(f>22?1:1)+(f>22?k(22,30)*1.7:0),sx=dx||1;ox=p.px+8+sx*7;oy=p.py+15;ux=Math.sin(a)*sx;uy=-Math.cos(a);len=25;}
  else if(dx){const a=lerp(lerp(1,-.6,ease.out(k(0,6))),1.75,ease.in(k(6,10)));ux=Math.sin(a)*dx;uy=-Math.cos(a);len=22-9*k(11,20);}
  else{ux=0;uy=dy;ox+=4;oy=p.py+(dy<0?6:9);len=f<6?16-6*k(0,6):f<10?lerp(10,24,k(6,10)):24-11*k(11,20);}
  const tx=ox+ux*len,ty=oy+uy*len,vx=-uy,vy=ux,T=(i,l,w,c)=>pxLine(X,tx+vx*i-(w>1?1:0),ty+vy*i-(w>1?1:0),tx+vx*i+ux*l-(w>1?1:0),ty+vy*i+uy*l-(w>1?1:0),c,w);
  const bar=(w,c)=>pxLine(X,tx-vx*5-(w>1?1:0),ty-vy*5-(w>1?1:0),tx+vx*5-(w>1?1:0),ty+vy*5-(w>1?1:0),c,w);
  pxLine(X,ox-1,oy-1,tx-1,ty-1,'#4a2c1c',3);bar(3,'#2c3448');for(const i of[-5,-2.5,0,2.5,5])T(i,4,3,'#2c3448');
  pxLine(X,ox,oy,tx,ty,'#c08a54',1);bar(1,'#a8b4c4');for(const i of[-5,-2.5,0,2.5,5])T(i,4,1,'#dce4ec');
}
async function bonk(s){
  const hit=async()=>{s.sfx('whoosh');Rake.on=Rake.bonk=true;for(Rake.f=0;Rake.f<30;Rake.f++){if(Rake.f===7){s.sfx('thud');s.shake(4,12);const p=World.player;p.vz=2;p.z=.01;s.burst('player','star',12,{c:'#f8d048'});}await s.wait(1);}Rake.on=Rake.bonk=false;};
  World.player.dir='up';await hit();await s.wait(24);await s.read('You stepped on your rake. You have now met the *other end* of it.');setFlag('c2_bonk');
  if(!World.ent('c2_mo'))return;await s.emote('c2_mo','!',30);s.face('c2_mo','player');
  if(await s.choose('c2_mo','DO IT *AGAIN!*',['No','...All right'])){s.face('player','up');await hit();await s.wait(20);await s.say('c2_mo','This is the best day of my *LIFE*.');}
  else await s.say('c2_mo',"I'll *wait*.");
}
async function rake(s,id,v){
  if(!questReached('c2_rake')){await s.read(['Pond weeds, piled up as high as your waist. There\'s no way through.',"You would need a *rake* for this. A really *big* one."]);return;}
  const o=World.objs.find(o=>o.o.id===id),x=o.x+1,y=o.y+1;
  s.face('player',dirTo(World.player.x,World.player.y,...[[o.x,o.x+1],[o.y,o.y+1]].map((r,i)=>clamp(i?World.player.y:World.player.x,...r))));
  for(let i=0;i<3;i++){Rake.on=true;for(Rake.f=0;Rake.f<22;Rake.f++){if(Rake.f===4)s.sfx('swing');if(Rake.f===10){o.hurt=true;s.sfx(i===2?'splash':'grass');s.burst([x-.5,y-.5],'leaf',10+i*8,{c:pick(['#3f8a48','#78b850'])});s.shake(1+i,8);}await s.wait(1);}o.hurt=false;Rake.on=false;}
  s.sfx('splash');s.burst([x-.5,y-.5],'drop',22,{c:'#a8dcf0',v:1.4});
  if(v===0){setFlag(id);s.refresh();await s.read(["Out comes a boot, and then about a hundred feet of *LAKE WEED*.",'You put the boot back. It looked happy there.']);await s.give('lakeweed');}
  if(v===1){await s.read('Something was *living* in that.');await s.wild('raft',12,{noRun:true,bg:'pond'});setFlag(id);s.refresh();await s.read('Something shiny is stuck between the boards.');await s.give('shinyrock');}
  if(v===2){setFlag(id);s.refresh();await s.read(['Something tiny is hanging upside down from the last weed. It is breathing through its *bottom*.',"It lets go of the weed, and grabs on to your sleeve instead."]);if(!flag('c2_larva')){setFlag('c2_larva');await s.bug('mosquito',11,{text:'A *MOSQUITO LARVA* has moved in with you!'});}}
  if(v===3){
    await s.read('*Tonk.* Weeds do not go *tonk*.');setFlag(id);s.refresh();
    await s.read(["It's a little card. This one has been *laminated*.",'*SORRY WE MISSED YOU!* We tried to deliver your item *last month*. Please have a RULER ready to sign.']);
    await s.read(['REASON: ( ) Nobody home. ( ) Ruler asleep. (X) *Paperwork not in order.*','And under NOTES, in green pen: *"nice crown though"*.']);
    await s.give('slip',1,{desc:false});
  }
  if(G.quest==='c2_rake'&&!nextOf(RAKES)){
    s.music(null);await s.wait(20);await s.emote('player','!');s.bars(true);await s.pan(32,10,70);await s.wait(40);
    await s.read(['Just *east* of here, a big patch of reeds is lying *flat*. It looks like somebody *combed* it.',"You should go take a look at that."]);await s.camBack(40);s.bars(false);s.mapMusic();s.quest('c2_circle');
  }else if(G.quest==='c2_rake')await s.read(['','The path is clear. You can see the next heap up *north*, on the little bridge. (1 of 4)','The bridge is clear. The next heap is *east* of here, on the path. (2 of 4)','One heap to go. It\'s just *east* of here, on the boardwalk. (3 of 4)'][count(RAKES)]);
}
async function theCircle(s){
  s.bars(true);s.music(null);await s.walk('player',[32,10]);s.face('player','down');await s.wait(50);
  await s.read('Every reed is bent at exactly the same height. Not one of them is broken.');
  await s.walk('player',[29,10]);await s.walk('player','r6');await s.wait(20);await s.read('You walk across it. *Seven* steps.');
  await s.walk('player',[32,7]);await s.walk('player','d6');await s.wait(20);await s.read('You walk across it the other way. *Seven* steps. It\'s a perfect *circle*.');
  const f=World.follower;if(f){s.face('player','up');await s.walk(f.id,[32,10],{speed:14});for(const d of['left','up','right','down','left','up','right','down']){f.dir=d;await s.wait(9);}await s.jump(f.id,1.6);await s.wait(30);await s.read('Your bug sits down in the exact middle, as if somebody had asked it to *wait here*.');}
  await s.read('The ground is warm.');await s.wait(50);
  s.sfx('honk');await s.emote('player','!');s.face('player','down');s.mapMusic();
  await s.say('sal',["WHO'S THAT IN MY *REEDS?*","I can SEE you! I've got a *WINDOW!*"],{name:'A VOICE FROM THE PALACE'});await s.wait(40);
  await s.say('sal',['...Are you here to *visit?*','The door\'s on the *south* side. I mean, GO AWAY! ...But that\'s where the door is.'],{name:'A VOICE FROM THE PALACE'});
  if(f)await s.walk(f.id,[32,12],{speed:9});
  s.bars(false);s.quest('c2_king');
}
async function enidTalk(s){
  if(guests())return s.say('c2_enid',['I came for the *sandwiches*. And to ask the King if he got any of those little "sorry" cards.','He got *two*. He keeps them with the good spoons.']);
  if(after()&&flag('c2_enid'))return s.say('c2_enid',"A light flew over last night. I waved. It turned on its *blinker*.");
  if(!flag('c2_enid')){
    await s.say('c2_enid',["Shh. I'm watching for something. Not birds, hon. *Circles*.","The one in the reeds is the third this month. *Somebody* lands at night, squashes everything flat, and leaves a *card*."]);
    await s.say('c2_enid',["I have a whole drawer full of those cards. They all say sorry. My *grandmother* got one.",'What are they so *sorry* about? That\'s what I want to know.']);
    setFlag('c2_enid');await s.give('sugarwater',1,{text:"She presses a bottle into your hand. *SUGAR WATER*. \"It's for *golden* bugs, hon. They go nuts for it.\"",desc:false});return;
  }
  await s.say('c2_enid',"They always come at night, and they always go the wrong way first. I think the driver's *new*.");
}

// ── Lilyport ────────────────────────────────────────────────
async function barbTalk(s){
  const q=G.quest;
  if(q==='c2_barb'){
    await s.say('barb',"If you're selling oars, hon, we've got oars. We've got nothing *but* oars.");
    const c=await s.choose('barb','What can I do for you?',['Clyde says hello','What day is it today?','Nice bugs']);
    await s.say('barb',c===0?'Does he? And what did he *forget* this time?':c===1?"...Oh, that sweet man. He *sent* you. He forgot what day it is.":"*Giant water bugs!* Best bugs there are. Big, wet, and *loyal*. ...Wait. Did Clyde *send* you?");
    await s.say('barb',["It's our *anniversary*. We've been married twenty-six years. He's forgotten it *every time*.","He almost forgot the *wedding*."]);
    await s.say('barb',["Don't you dare tell him! I love his *face* when he remembers. I look forward to that face all *year*."]);
    await s.say('barb',["We always have the same three dinner guests: *giant water bugs*. One of them bit his toe the day we met.",'He screamed so loud I rowed over to see who it was.']);
    await s.say('barb',["I put out *three ropes*, with ham on them. Go pull them up, and bring my guests home in this *bucket*.","One's by the *lighthouse*, in the middle of town. One's by the *fish barge*, on the east side.","And one's in the *lily garden*, southwest. Just walk on the big pads. They'll hold you."]);
    await s.show('gift_bucket',['You got a *BUCKET*!','Soon it will have three very large bugs in it.']);s.heal();s.sfx('eat');await s.read('Your own bugs each get some *ham*, so nobody feels left out. *All better!*');s.rest('lilyport',11,28,'down');s.quest('c2_ropes');return;
  }
  if(q==='c2_ropes')return s.say('barb',[`${many(ROPES)} more, hon: ${left(ROPES)}.`,'Watch your toes. I mean it. They *measure* you.']);
  if(q==='c2_bucket')return dinner(s);
  if(q==='c2_rake')return s.say('barb',["The weeds are over at the *pond*, up the west shore. Take *Clyde's boat*. It's at the *north* pier.","And use some elbow grease!"]);
  if(q==='c2_invite'&&!flag('c2_inv_barb')){
    await s.read('You hand her an envelope with a wax seal. The seal is a potato print.');
    await s.say('barb',['A *royal* invitation? From little Sal, on the island?','We thought he wanted to be left alone. He put up a *chain*.']);
    await s.wait(30);const c=await s.choose('barb','How many people is he expecting?',['Everybody',"He didn't say","I think he was scared to count"]);
    await s.wait(30);await s.say('barb',c===0?"Well then, he's getting *everybody*.":"Well, all right. Then I'm making sandwiches for *two hundred*.");
    await s.say('barb',"And I'm racing. Don't look at me like that. I've got *elbows*.");
    if(await frogOut(s)){s.face('c2_frog','barb');await s.say('barb','Good evening, Your Lordship. Would you like some *ham?*');await s.wait(20);await s.say('c2_frog','Ribbit.');await s.jump('c2_frog');await s.say('barb',"Somebody raised him *right*.");frogIn(s);}
    setFlag('c2_inv_barb');await invited(s);return;
  }
  if(flag('gameDone'))return s.say('barb',["Next year is number twenty-seven. Clyde already *remembered!*","I don't know what to do with myself. Maybe *I'll* forget it this time, just for fun."]);
  const now=ask({c2_circle:"You cleared out the *weeds?* Then get back over there and look around, hon! Clyde's boat is at the *north* pier.",c2_king:"The King's back on the *pond* side, hon. Clyde's boat is at the *north* pier.",c2_invite:`${many(INV)} more to deliver, hon: ${left(INV)}.`,c2_inn:"The race is at *dawn!* Go get some sleep, hon. The *Dry Sock* is on the south side. Look for the giant *sock*."});if(now)return s.say('barb',now);
  await s.say('barb',after()?"Sal's coming over for dinner. He asked what to bring. I said, *just yourself*. He said, *\"All of me?\"*":pick(["One of our guests is asleep in the *sink*. Please don't turn on the water.",'Clyde wrote *"26"* on his hand, so he wouldn\'t forget. Then he took a bath. Now it says *"2"*.']));
}
async function dinner(s){
  s.bars(true);await s.say('barb',["All three! And look, that one's carrying his *babies!* Oh, his tired little *face*.","Sit down, sit down! Clyde gets home at six. He *always* gets home at six."]);
  await s.fadeOut(16);Dinner.on=true;s.refresh();s.place('player',8,7,'up');s.spawn({id:'c2_g1',bugSprite:'waterbug',x:6,y:6,dir:'right'});s.spawn({id:'c2_g2',bugSprite:'waterbug',x:9,y:6,dir:'left'});s.place('barb',7,4,'down');await s.wait(20);await s.fadeIn(16);
  s.sfx('door');s.spawn({id:'clyde',sprite:'clyde',x:7,y:10,dir:'up',talk:async s=>s.say('clyde','Best Tuesday I ever had.')});await s.walk('clyde','u3',{speed:14});s.face('player','left');
  await s.say('clyde',"Evening, sweetheart. Why is the *good* tablecloth out?");await s.wait(50);
  await s.emote('clyde','...',60);await s.emote('c2_g1','...',40);await s.emote('clyde','sweat',50);await s.wait(20);await s.emote('clyde','!',50);
  await s.say('clyde',"...It's *today*.");await s.say('barb',"It's been today *all day*, sweetheart.");
  await s.wait(20);await s.say('clyde',["I got you something! It's... it's outside. It's in the boat.","It's the *boat*."]);
  s.sfx('caught');await s.emote('barb','heart',60);s.burst('barb','heart',10);await s.wait(20);
  await s.say('barb',['*Twenty-six* times. It never gets old.',"And *you*, hon. This is for you. It was a wedding present, from his mother."]);
  G.gearOwned.rake=1;G.gear.tool='rake';await s.give('lakerake',1,{desc:false});await s.read(`It rakes things out of ponds. Face the weeds and press *${Input.label('a')}*.`);
  await s.say('barb',"It's a rake. For my *wedding*. I smiled so hard my face hurt.");
  await s.say('clyde',["You could clear out the *pond weeds* with that! Then you could walk around *behind* the King's chain!",'Take my *boat* over to the pond. It\'s at the *north* pier. The weeds start on the *west* shore, just north of his chain.']);
  setFlag('c2_dinnerDone');s.heal();s.rest('barbs',11,8,'left');s.bars(false);for(const id of['clyde','c2_g1','c2_g2'])s.despawn(id);s.quest('c2_rake');s.refresh();
}
async function pullRope(s,n){
  const id='c2_rope'+n;if(flag(id))return;
  if(n===3&&!flag('beat_c2_rod'))return s.say('c2_rod',"Ah ah ah. *My* spot. You'll have to battle me for it. Come around to the front.");
  if(n===1){
    await tug(s,2);await s.read(['You pull. Something pulls *back*. It has done this before.']);await tug(s,3);
    const r=await s.wild('waterbug',11,{noRun:true,sure:true,bg:'pond'});setFlag(id);s.refresh();s.sfx('splash');
    await s.read(r==='caught'?["That one is yours now.",'A second one climbs up the rope and gets into the *bucket*, to see where its friend went.']:'The water bug gives you a long look. Then it gets into the *bucket* by itself, like somebody getting into a taxi.');
    s.heal();s.sfx('splash');await s.read('Your own bugs all take a quick swim in the *bucket*. *All better!*');
  }
  if(n===2){
    await tug(s,2);await s.read('You pull up a boot.');await tug(s,2);await s.read('You pull up the other boot.');await tug(s,2);await s.wait(20);await s.read(["There's no *person*. You check twice.",'Then the rope goes tight, and stays tight.']);
    for(let falls=0;;){const c=await s.choose(null,['Something down there is holding on to the lilies.','It is still holding on.','It is *humming*.'][falls],falls<2?['Pull harder','Ask nicely','Let go a little']:['Ask nicely','Let go a little'])+(falls<2?0:1);
      if(c===0){falls++;await tug(s,3);s.shake(4,12);s.sfx('thud');s.face('player','down');await s.wait(20);await s.read(falls<2?'You fall over. The water bug does not.':'You fall over again. The water bug is starting to *enjoy* this.');continue;}
      await s.wait(50);if(c===1)await s.read(['"Please?"','...']);await s.wait(30);
      await s.read([c===1?'Nobody has ever said that to it before.':'It was only holding on because *you* were.','It comes up the rope hand over hand over hand over hand over hand over hand, and gets in the *bucket*.']);break;}
    setFlag(id);s.refresh();
  }
  if(n===3){
    await tug(s,3);await s.read("This one doesn't pull back. It's *heavy*.");await tug(s,2);s.sfx('splash');
    s.spawn({id:'c2_dad',bugSprite:'waterbug',x:43,y:24,dir:'left'}).hidden=true;Dad.on=true;s.refresh();s.face('player','left');s.shake(3,10);s.burst([43.4,24.2],'spark',14,{c:'#d8f4ff'});await s.wait(40);await s.emote('c2_dad','sweat',50);
    await s.read(['It\'s a *dad*. He has about *eighty eggs* glued to his back. He looks like he hasn\'t slept in weeks.','With giant water bugs, the dads carry the babies. All of them. All the time.']);
    await s.emote('c2_dad','heart',40);await s.read('You lift him into the *bucket* with both hands. He gives you a nod.');s.despawn('c2_dad');Dad.on=false;setFlag(id);s.refresh();
  }
  if(!nextOf(ROPES)&&G.quest==='c2_ropes'){await s.read(['The bucket is full. All three guests are looking at your *toes*.','Time to take them home to *Barb*, in the pink house on the *west* side.']);s.quest('c2_bucket');}else await s.read(`${count(ROPES)} of 3 guests in the bucket. The other ${count(ROPES)===2?'rope is':'ropes are'} ${left(ROPES)}.`);
}
async function tug(s,n){for(let i=0;i<n;i++){s.sfx('grass');s.shake(1,6);const p=World.player,[dx,dy]=DIRS[p.dir];World.parts.push({k:'ring',x:(p.x+dx)*TS+8,y:(p.y+dy)*TS+14,t:0,life:26});await s.wait(16);}}
async function tomiTalk(s){
  if(flag('c2_inv_tomi'))return s.say('tomi',G.quest==='c2_inn'?['The race is at *dawn*. You should be asleep. The *Dry Sock* is on the *south* side, by the giant sock.','I sleep in a tent. *Correctly*.']:["I'm getting ready. I laminated the *rules*. I laminated my *strider*. No. That was a joke. People tell me to make more of those.",`You have more mail to deliver: ${left(INV)}.`]);
  await s.say('tomi',['Scout Tomi. Badges: forty-one. Boats: zero.','I came for my *Rowing* badge. Nobody here will let me row. They say I *count too loud*.']);
  await s.read('You hand over an envelope. Tomi checks the back of it for a serial number.');
  await s.say('tomi',["A *ROYAL REGATTA?* That isn't in the handbook. That's *above* the handbook.",'I can\'t accept it unless the messenger is *certified*. I\'m going to have to certify you. *Right now.*']);
  if(await frogOut(s)){s.face('tomi','c2_frog');await s.say('tomi','And the *frog* will need a form 12...');await s.wait(20);await s.say('c2_frog','Ribbit.');await s.wait(50);await s.emote('tomi','sweat',40);await s.say('tomi',"The frog *outranks* me.");s.face('tomi','player');frogIn(s);}
  await s.battle({name:'SCOUT TOMI',sprite:'tomi',who:'tomi',team:[['ladybug',10],[flag('starter')==='strider'?'cricket':'stag',11],['boatman',12]],bg:'pond',money:220,lose:"You're certified. I am... *re-reading* my certificate."});
  await s.say('tomi',['I accept. I will race. By the book. The *whole* book.','Is there a badge? It doesn\'t matter if there isn\'t. *Is there a badge?*']);
  s.heal();s.sfx('heal');await s.read('Tomi has a badge in *First Aid*. Your bugs are all bandaged, including the ones that were fine. *All better!*');
  setFlag('c2_inv_tomi');await invited(s);
}
async function pruTalk(s){
  if(G.quest==='c2_invite'&&!flag('c2_inv_pru')){
    await s.read(`You hand her ${['an','the second','the third'][count(INV)]} envelope. She reads it standing up. Then she reads it sitting down.`);
    if(flag('c2_stamp'))await s.say('c2_pru',"It's *damp*. That's how you know it's official.");
    await s.say('c2_pru',["Somebody cleared out the *weeds?*","I still paint the race buoys, every spring. Nine springs in a row. My husband says, *Pru, what are you painting those for?*"]);
    await s.say('c2_pru',["Now, the house rule. Nobody races from my dock till I've seen them get *splashed*."]);
    if(await frogOut(s)){s.face('c2_pru','c2_frog');await s.wait(30);await s.say('c2_pru',"The *frog's* fine. He came pre-splashed.");s.face('c2_pru','player');frogIn(s);}
    await s.say('c2_pru','Bugs out!');
    await s.battle({name:'HARBORMASTER PRU',sprite:'woman4',who:'c2_pru',team:[['diver',13],['raft',13]],bg:'pond',money:260,lose:'You pass. You\'re *soaked*, but you pass.'});
    await s.say('c2_pru',["The race is at *dawn*, then. I'll ring the bell. The bell's *rusty*. I'll yell.",'Any bug can enter. That\'s the rule. You wouldn\'t believe what my *grandma* tried to race.']);
    setFlag('c2_inv_pru');await invited(s);return;
  }
  await s.say('c2_pru',flag('gameDone')?"We put your little fella's name on the cup. He came in last. He *rolled* the whole way. The crowd went *wild*.":after()?'We\'re racing again next year. The King already sent out *four hundred* invitations. There are only two hundred of us.':G.quest==='c2_invite'?`Keep going! You still need to invite ${left(INV)}.`:flag('c2_inv_pru')?"Get some sleep! The *Dry Sock* is just *west* of here. Look for the giant sock. Dawn comes *early*. There's nothing in the way of it.":["I'm *Harbormaster* Pru. If it's wet, I'm in charge of it.","We used to have a big boat race. Now it's all *weeds*, from here to the island."]);
}
// A mosquito has a good idea. The Lord Chancellor has a better one.
const Lick={on:false,k:0,mail:0};
function drawLick(X,t){
  const f=World.ent('c2_frog'),p=World.player;if(!Lick.on||!f||!p)return;const d=f.dir==='left'?-1:f.dir==='right'?1:0,x0=f.px+8+d*4,y0=f.py+9,mx=p.px+8,my=p.py-19+Math.round(Math.sin(t*.08)),x=lerp(x0,mx,Lick.k),y=lerp(y0,my+4,Lick.k);
  if(Lick.k>0){pxLine(X,x0-1,y0-1,x-1,y-1,'#7c1c3c',4);pxLine(X,x0,y0,x,y,'#f07890',2);X.fillStyle='#7c1c3c';X.fillRect(Math.round(x)-3,Math.round(y)-3,7,7);X.fillStyle='#ff9cac';X.fillRect(Math.round(x)-2,Math.round(y)-2,5,5);}
  if(Lick.mail){const own=Lick.mail===1,ex=Math.round(own?mx:x)-6,ey=Math.round(own?my:y-4);X.fillStyle='#2c2438';X.fillRect(ex-1,ey-1,14,10);X.fillStyle='#fdf6e4';X.fillRect(ex,ey,12,8);X.fillStyle='#d8c8a8';for(let i=0;i<6;i++){X.fillRect(ex+i,ey+Math.floor(i*.7),1,1);X.fillRect(ex+11-i,ey+Math.floor(i*.7),1,1);}X.fillStyle=Lick.done?'#3c9c54':'#c03040';X.fillRect(ex+5,ey+3,3,3);}
}
async function stamped(s){
  if(!await frogOut(s))return;s.bars(true);const pl=World.player,f=World.ent('c2_frog');setFlag('c2_stamp');
  if(Math.abs(f.x-pl.x)+Math.abs(f.y-pl.y)<2){const d=['left','right','up','down'].find(d=>World.free(f.x+DIRS[d][0],f.y+DIRS[d][1],f,d)&&Math.abs(f.x+DIRS[d][0]-pl.x)+Math.abs(f.y+DIRS[d][1]-pl.y)>1);if(d)await s.walk('c2_frog',d[0]+'1',{speed:10});}
  s.face('c2_frog','player');s.face('player','c2_frog');Object.assign(Lick,{on:true,k:0,mail:1,done:false});s.sfx('paper');
  await s.read('You hold up the next envelope, to check the name.');s.sfx('buzz');await s.wait(30);await s.emote('c2_frog','!',40);
  s.sfx('whoosh');for(let i=1;i<=5;i++){Lick.k=i/5;await s.wait(1);}s.sfx('hit');await s.wait(6);Lick.mail=2;for(let i=8;i>=0;i--){Lick.k=i/8;await s.wait(1);}Lick.mail=0;s.sfx('eat');await s.jump('c2_frog');
  await s.wait(60);await s.emote('player','!',50);await s.read('The Lord Chancellor has eaten the *invitation*.');await s.wait(50);await s.emote('c2_frog','...',70);await s.wait(20);
  s.sfx('stamp');s.shake(2,8);await s.wait(40);Lick.done=true;Lick.mail=2;for(let i=0;i<=10;i++){Lick.k=i/10;await s.wait(1);}Lick.mail=1;s.sfx('paper');for(let i=8;i>=0;i--){Lick.k=i/8;await s.wait(1);}Lick.k=0;await s.wait(30);
  await s.read(["He gives it back. It's very *wet*.",'It has a stamp on it now. The stamp says *APPROVED*.']);await s.say('c2_frog','Ribbit.');
  Lick.on=false;frogIn(s);s.bars(false);
}
async function invited(s){
  if(nextOf(INV)){await s.read(`${count(INV)} of 3 delivered. Next: ${left(INV)}.`);return;}
  await s.wait(20);await s.read(['That was the last one. All along the boardwalk, windows are opening.','*"Did you hear? The King is having PEOPLE over!"*']);
  await s.say('c2_lou',['The race is at *DAWN!* Everybody get some SLEEP!','You too, kid! Go to the *DRY SOCK!* It\'s the inn on the *south* side, with the giant *SOCK!*'],{pic:null,name:'A VOICE FROM A WINDOW'});s.quest('c2_inn');
}
async function louTalk(s){
  const k=flag('c2_socks')||0;
  if(!k){
    await s.say('c2_lou',["Forty-one houses. Forty-one clotheslines. And somebody stole *one sock* from every single one of them.",'Not a *pair*. I could respect a pair.']);
    if(await s.yes('c2_lou',"They dropped a few on the way out. The trail goes *south*, over the lily pads. Would you follow it for me?","I'm on it",'Maybe later')){setFlag('c2_socks',1);s.refresh();if(Opts.help)s.toast('Follow the socks!');}
    return;
  }
  if(k===1)return s.say('c2_lou','Follow the socks! They go *south*, over the big lily pads. Whoever it is, they\'re *small*, and they\'re *damp*.');
  if(k===2){
    await s.say('c2_lou',["A *bug* took them? He sewed them into a *house?*","...Is that my Derek's golf sock? He used it for the *porch*. Oh, he has good taste."]);
    await s.say('c2_lou',"Let him keep them. I'll tell the others it was the wind. Here, somebody left this on my line. Nobody ever came back for it.");
    setFlag('c2_socks',3);await s.gear('jacket','raincoat',false);await s.give('growjelly',1);return;
  }
  await s.say('c2_lou',after()?"Everyone's leaving *one sock* out now, on purpose. In case he wants to build a *garage*.":'That bug made his roof out of *argyle*. I went and looked. I cried a little.');
}
async function sockThief(s){
  await s.read(['A small heap of socks.','It has *legs*.']);await s.wait(20);
  await s.read(["It's a *CADDISFLY LARVA*. They build themselves a house out of whatever is lying around: sand, twigs, shells.",'This one found *laundry*.']);
  await s.wild('caddis',12,{gold:true,noRun:true,sure:true,bg:'pond'});setFlag('c2_socks',2);s.refresh();
  await s.read('It pulls all fourteen socks up around its ears. Somebody should tell *Lou*.');
}
async function halTalk(s){
  await s.say('c2_hal',flag('c2_halHi')?pick(["Prices are falling! So is the barge, slightly.",'Everything half price! Except the things that aren\'t! Quick, I\'m *passing!*']):["No, my boat isn't tied to anything. The rope came loose last spring.",'I thought, do I tie it back up? Or do I call it a *delivery service?*']);setFlag('c2_halHi');
  await s.shop(['honeynet','sugarwater','thornoil','waxcoat','jelly',{gear:['tool','jar']},{gear:['hat','safari']}],{title:'HALF-PRICE HAL',keeper:'man4'});
}
async function lightLamp(s,f){
  s.sfx('fire');await s.wait(14);setFlag(f);s.refresh();s.sfx('light');s.burst('player','spark',12,{c:'#ffd870'});const n=LAMPS.filter(l=>flag(l[0])).length;await s.wait(20);
  if(n===1&&!flag('c2_fitz'))await s.read(['The lamp lights up. So does the water under it. Two for one!','There are *four* more dark lamps around town.']);
  else if(n<5)UI.toast(`Lamps lit: ${n} of 5`);else await s.read(['That\'s the fifth lamp. Now the whole boardwalk is glowing.','Up in the lighthouse, somebody is *clapping*.']);
}
async function fitzTalk(s){
  const n=LAMPS.filter(l=>flag(l[0])).length;
  if(n===5&&!flag('c2_fitz')){
    await s.say('c2_fitz',["You lit my *lamps!* All five! My knees gave out the year the weeds came up.",'I\'ve kept this light for forty years. Nobody ever lit one for *me*.']);
    setFlag('c2_fitz');await s.give('growjelly',2);await s.give('honeynet',2);return;
  }
  if(!flag('c2_fitzHi')){
    setFlag('c2_fitzHi');await s.say('c2_fitz',["Forty years up here. I've seen *everything* that goes over. I write it all down.","*Gull. Gull. Gull.*"]);
    await s.say('c2_fitz',["Ten years ago, the sky over the Hollow went *white*. A lady stopped her car on the shore road, right under it.","Very fancy. Very good shoes. She had both hands over her *ears*. And there wasn't a sound."]);return;
  }
  await s.say('c2_fitz',flag('gameDone')?["Big ship. Low. Slow. Blinked *left*. Went *left*.",'I underlined it.']:n<5&&!flag('c2_fitz')?`Five of my lamps went out, around the boardwalk. ${n?`You've lit *${n}*. `:'Could you light them? '}I'm not allowed on *ladders* anymore.`:isMorning()?["Did you see it? Last night? Just after *three* in the morning?","It was low and slow, and its *blinker* was on. It blinked left, and it went *right*. I wrote *RUDE* next to it."]:'If you ever see something fly over that isn\'t a seagull, come tell me.');
}
async function logBook(s){await s.read(['*Tuesday.* Gull. *Wednesday.* Gull. *Thursday.* Two gulls. (Same gull?)',...(isMorning()?['*Last night, 3:04 a.m.* Large object. No sound. Blinked LEFT. Went RIGHT.']:['*Last month, 3:04 a.m.* Large object over the reeds. Stopped. Somebody got out. Somebody got back in.']),'*Ten years ago.* Sky over the Hollow: white. Eleven seconds. Then dark. Then somebody small, *shouting a name*.']);}
async function board(s){await s.read([after()?'*ROYAL GARDEN PARTY.* Every Sunday. Bring a chair. The King only has one.':isMorning()?"*TODAY: THE ROYAL REGATTA!* The first boat race in nine years. Somebody has added a lot of exclamation points.":'*BY ORDER OF THE KING:* the Royal Regatta boat race is canceled. (This has been up for nine years. There\'s *moss* on the thumbtack.)','*FROGS KEEPING YOU AWAKE?* Not for long. SWATCO is looking at a site near YOU. *A quieter tomorrow.*','*LOST:* one sock. *LOST:* one sock. *LOST:* one sock. *FOUND:* a pattern.']);}

// ── the whale ───────────────────────────────────────────────
async function whaleTalk(s){
  const k=flag('c2_whale');
  if(k===2)return s.say('c2_briggs',after()?"I wave at it every morning now. It doesn't wave back. It's a *turtle*.":"A *turtle*. Sixty years. I've been reading the wrong *book*.");
  if(k===1){
    await s.say('c2_briggs',["You *found* it? You were *ON* it?"]);const c=await s.choose('c2_briggs','What kind of whale is it?',["It's a turtle",'A small green one']);
    await s.wait(60);await s.emote('c2_briggs','...',60);await s.say('c2_briggs',c?['Green. With a *shell* on it? ...And little legs?','...That is a *turtle*.']:'...With a *shell* and everything?');
    await s.wait(40);await s.say('c2_briggs',["Sixty years I've told people that was a whale. They all *laughed* at me.","They're never going to let me *forget* this. Here. You never saw me."]);
    setFlag('c2_whale',2);await s.give('sugarwater',1);await s.gear('hat','safari',false);return;
  }
  await s.say('c2_briggs',['Something came up under my boat, out past the lily garden. Big as a table. And it *sighed*.',"It's still out there. It's the last pad, in the *northwest* corner. I haven't been back. I've been *busy*."]);
}
async function whaleRide(s,out){
  if(out&&flag('c2_whale')&&!await s.yes(null,'The pad looks at you. Go for a ride?','Yes','Not now')){await s.walk('player',[4,42]);return;}
  if(!out&&!await s.yes(null,'The turtle waited for you. Go back to town?','Climb on','Stay here'))return;
  s.bars(true);s.music(null);const a=out?[WHALE[0]+1,WHALE[1]+1.6]:[WHALE2[0]+1,WHALE2[1]+1.6];
  if(out){await s.wait(20);if(!flag('c2_whale')){await s.read('The pad *sighs*.');await s.wait(30);await s.emote('player','!',40);}}
  hideAll(true);Object.assign(Ferry,{on:true,whale:true,x:a[0],y:a[1],flip:!out,free:false});s.refresh();s.sfx('splash');World.cam.follow=false;
  if(out&&!flag('c2_whale')){await s.wait(40);await s.read(['It has a *head*. It looks around at you, slowly, the way a bus driver does.','Then it starts to swim.']);}
  s.music('quiet');const over=[[3,39.6],[2.4,34],[1.6,24],[4,14],[14,7],[30,6],[38,7],[43,10.6]];await sail(s,out?over:[...over].reverse().slice(1).concat([[3,42.6]]),out?.075:.09);
  s.sfx('bump');setFlag('c2_whaleAt',out?1:0);Ferry.on=Ferry.whale=false;hideAll(false);
  if(out)s.place('player',44,9,'right');else s.place('player',4,42,'right');World.cam.follow=true;s.refresh();s.mapMusic();s.bars(false);
  if(out&&!flag('c2_whale')){setFlag('c2_whale',1);await s.wait(20);await s.read("You have been across the whole lake on a *turtle*. It smells like mint.");}
}
async function theDuck(s){
  s.sfx('honk',{r:1.6});await s.read('"Quack."');
  if(!flag('c2_duckMet')){setFlag('c2_duckMet');await s.wait(20);await s.read(['It is wearing a little medal. *ROYAL REGATTA, 1961. FIRST PLACE.*',"Somebody once told you there weren't any ducks. *That's how good I am*, he said."]);await s.emote('player','bulb',50);}
  else await s.read('You know a certain *king* who would really like to hear about this.');
}
async function duckNews(s){
  await s.choose('sal','You look like somebody with *news*.',["There's a duck",'You should sit down']);
  await s.wait(50);await s.say('sal','A...');await s.wait(40);await s.say('sal','A *duck* duck?');await s.emote('sal','!',40);
  await s.say('sal',["I'm *Defender* of those! I've been Defender of the Ducks for nine years, with *none!*",'I thought I just had to be very, very *brave* about it.']);
  s.sfx('door');await s.walk('sal','d2 l1');s.face('sal','down');await s.say('sal','What do they *eat?* Never mind. I\'ve got soup.');
  setFlag('c2_duckTold');await s.money(500);await s.give('honeynet',2,{text:'The *ORDER OF THE DUCK*, second class. It comes with two *HONEY NETS*.'});await s.walk('sal','r1 u2');s.face('sal','down');
}

// ── the inn ─────────────────────────────────────────────────
async function guestBook(s){
  await s.read(['*THE DRY SOCK: GUEST BOOK.* Most people wrote about the weather.','But once a year, always on the same night, somebody signed: *"J. (+1 small)."*']);
  await s.read(['*Bed:* the one that faces the Hollow. *Requests:* potato peel, please.','Nine years in a row. Same night, same bed, same potato peel.']);
  if(!flag('c2_bookJ')){setFlag('c2_bookJ');await s.wait(30);await s.emote('player','...',60);await s.read('The J has a little hat on it. *Jesse* used to draw it like that.');}
}
async function duckTalk(s){
  if(G.quest==='c2_inn')return sleepOver(s);
  if(raceDay())await s.say('c2_duck','The race, hon! Go out the door and head *east*, all the way to the end! They\'re all *waiting* for you!');
  else if(!flag('c2_duckHi')){setFlag('c2_duckHi');await s.say('c2_duck',['I\'m Mrs. Duckett. Welcome to the *Dry Sock*. Bed, breakfast, and one dry sock.','You bring your own second sock.']);}
  else await s.say('c2_duck',flag('gameDone')?["That *J* came back, and brought *two* friends. They took the whole row, and kept the window open.",'I put out a whole *plate* of peel.']:after()?["We're full again! The King's cousin is here. The King doesn't *have* a cousin. It's *Sal*, in a different hat."]:pick(["Guest book's on the desk. Everybody signs. It says *\"WOBBLES\"* forty-one times.",'Your bugs look worn out. Go on. No charge for anything with more than four legs.']));
  s.heal();s.rest('lily_inn',9,6,'up');await s.read('She gives each of your bugs a warm washcloth. *All better!*');
}
async function sleepOver(s){
  await s.say('c2_duck',["You're here for the *race!* We're FULL. We've never been full before. I had to look up what to *say*."]);
  if(await frogOut(s)){s.face('c2_frog','c2_duck');await s.say('c2_frog','Ribbit.');await s.say('c2_duck',"And a wet *towel* for you, sir. Right away, sir.");frogIn(s);}
  await s.say('c2_duck',["There's *one* bed left. The same person takes it every year, this same week. They never miss it.",'But this time, they sent a note. *"Not this year. My friend woke up."*']);
  await s.wait(40);await s.emote('player','...',50);
  await s.say('c2_duck',"Isn't that nice? I don't even know what it *means*. Sign the book, hon. Everybody signs the book.");
  await s.walk('player',[4,5]);s.face('player','up');await guestBook(s);
  s.sfx('type');await s.wait(20);await s.read('You sign underneath. There is just enough room.');
  await s.fadeOut(40);setFlag('c2_night');s.refresh();s.music(null);s.place('player',16,8,'up');hideAll(true);const frog=chancellor();Night.up=false;await s.wait(50);await s.fadeIn(60);await s.wait(110);
  await s.read(['*3:04 a.m.*','All at once, every frog on the lake stops.']);if(frog)await s.read('Even the one in the next bed.');await s.wait(20);Night.up=true;await s.emote('player','!',40);
  s.sfx('rumble',{v:.5});Night.t=0;Night.on=true;await s.wait(150);
  await s.read('Something enormous is going past the window. It is very slow, and it makes no sound at all.');
  await s.wait(50);await s.read('It has its *blinker* on.');for(let i=0;i<3;i++){s.sfx('click');await s.wait(22);}
  await s.read("It's blinking *left*.");for(let i=0;i<3;i++){s.sfx('click');await s.wait(22);}Night.go=true;await s.wait(110);
  await s.read('It goes *right*.');await s.wait(40);Night.on=Night.go=false;await s.emote('player','?',50);if(frog)await s.say('c2_frog','...Ribbit.');s.sfx('chirp');await s.wait(20);await s.read('The frogs start up again, as if nothing had happened.');Night.up=false;
  await s.fadeOut(50);if(frog)s.companion(null);hideAll(false);setFlag('c2_night',0);setFlag('c2_morning');s.heal();s.rest('lily_inn',9,6,'up');s.place('player',9,6,'up');s.refresh();s.music('lilyport');await s.wait(40);await s.fadeIn(50);
  s.quest('c2_race');s.sfx('crowd');
  if(frog)await s.say('c2_duck',"The *frog* went on ahead, hon. He made his own bed. Then he made *yours*. You were still in it.");
  await s.say('c2_duck',["Did you sleep? Nobody else did. There are *forty boats* out there, and every one of them has a *horn*.",'Here\'s breakfast. It\'s only a little wet. The race starts at the *dock*: go out the door and head *east*, all the way to the end!']);await s.give('honey',2);
}
const Night={on:false,go:false,up:false,t:0,x:20,a:0};
const nightStep=()=>{const n=++Night.t;if(n===1){Night.x=20;Night.a=0;}Night.a=Math.min(1,Night.a+.012);Night.x+=Night.go?1.9:Night.x<176?.62:.06;};
// It comes in through the back windows and slides across the floor, with something orange winking on one side.
function nightLights(glow){
  if(!Night.on)return;const x=Night.x,a=Night.a;for(let k=0;k<9;k++)glow(x+k*3,18+k*25,34+k*7,'#a8e0ff',a*(1-k*.05));
  if(Math.floor(Night.t/22)%2)for(let k=0;k<8;k++)glow(x-46-k*9,22+k*27,30+k*6,'#ff8a20',a);
}
function drawIndicator(X,cx,cy){
  if(!Night.on)return;const x=Night.x;X.save();X.globalCompositeOperation='lighter';X.globalAlpha=.16*Night.a;X.fillStyle='#a8e0ff';
  for(const w of[1,.6]){X.beginPath();X.moveTo(x-22*w,0);X.lineTo(x+22*w,0);X.lineTo(x+24+66*w,230);X.lineTo(x+24-66*w,230);X.fill();}
  if(Math.floor(Night.t/22)%2){X.globalAlpha=.3*Night.a;X.fillStyle='#ff8a20';X.beginPath();X.moveTo(x-56,0);X.lineTo(x-34,0);X.lineTo(x-78,230);X.lineTo(x-150,230);X.fill();}X.restore();
}

// ── race day ────────────────────────────────────────────────
async function regatta(s){
  if(flag('c2_raced'))return;
  s.bars(true);await s.walk('player',[46,56]);s.face('player','down');
  s.spawn({id:'barb',sprite:'barb',x:45,y:57,dir:'down'});s.spawn({id:'tomi',sprite:'tomi',x:47,y:57,dir:'down'});await s.wait(20);
  await s.say('c2_pru2',["RACERS! Go across the lake, around the lilies, and through the reeds. First one to the *Palace steps* wins.",'Any bug may enter! *Any bug at all!* But it has to be a *bug!* We are not doing the *duck* thing again!']);
  await s.say('tomi','I have studied the map twice. I have *also* packed a lunch.');
  s.music(null);s.sfx('engine');await s.wait(50);await s.emote('barb','?',30);await s.pan(48,58,30);
  Object.assign(Ferry,{on:true,x:57,y:58.4,flip:true,who:['sal','frog'],c:'#8c3aa8',free:true});s.music('lilyport');await s.all(sail(s,[[50,58.4]],.05),(async()=>{for(let i=0;i<3;i++){s.sfx('engine');await s.wait(45);}})());
  await s.say('sal','MAKE WAY! Make way for the *KING!*',{pic:'sal'});await s.say('tomi','We are all riding *water striders*. That is a *motorboat*.');
  await s.say('sal',"It's a *royal* strider! The royal ones have *engines*.",{pic:'sal'});
  s.sfx('crowd');await s.pan(42,53,50);await s.wait(30);await s.pan(48,58,40);
  await s.wait(30);await s.say('sal',"...There are a *lot* of you.",{pic:'sal'});await s.say('barb',"Morning, Sal! We brought *sandwiches!*");await s.wait(40);
  await s.say('sal',"Okay. Yes. Um. *RACE!*",{pic:'sal'});await s.say('c2_frog','Ribbit.',{pic:'frog'});
  await s.read('That was the starting gun.');Ferry.on=false;Ferry.free=false;s.bars(false);
  const r=await s.mini('strider',{must:true});
  setFlag('c2_raced');setFlag('c2_won',r&&!r.skipped?1:0);
  await s.warp('murkypond','jetty',undefined,'up','fade');await garden(s);
}
async function garden(s){
  if(G.quest!=='c2_race'||!flag('c2_raced'))return;
  World.player.dir='up';s.bars(true);s.despawn('sal');s.spawn({id:'sal',sprite:'sal',x:35,y:28,dir:'down'});s.spawn({id:'c2_frog',sprite:'frog',x:36,y:29,dir:'down'});
  s.sfx('crowd');await s.walk('player',[35,30]);
  await s.say('sal',flag('c2_won')?['You *won*. How did you win?','I had a *motorboat*.']:["It was so *close!* But I think *you* won. I drove into a *tree*.",'I had a *motorboat*, and I drove it into a tree.']);
  s.sfx('applause');await s.wait(20);s.face('sal','left');await s.wait(24);s.face('sal','right');await s.wait(24);s.face('sal','down');
  await s.say('sal','...nine, ten, eleven.');await s.wait(40);
  await s.say('sal','There are *eleven people* in my garden.');
  await s.say('barb','Where do you want these sandwiches, hon?');await s.wait(60);await s.emote('sal','...',60);
  await s.say('sal','I have to go check on a thing.');await s.walk('sal','u4',{run:true});s.sfx('door');s.despawn('sal');
  await s.wait(40);await s.say('c2_frog','Ribbit.');await s.say('clyde',"He says to go in after the King. I think. It's hard to tell. The door's right *there*.");
  s.despawn('c2_frog');s.bars(false);s.quest('c2_sal');
}

// ── the King ────────────────────────────────────────────────
async function frogTalk(s){s.sfx('blip',{r:.4});await s.say('c2_frog','Ribbit.');if(after())await s.say('sal',"He says you're his favorite. He says that to *everyone*, but he *means* it with you.");else if(questPast('c2_king'))await s.say('sal','He says good luck. Or he wants a fly. He has a very strong accent.');}
async function salTalk(s){
  const q=G.quest;
  if(q==='c2_king')return decree(s);
  if(q==='c2_sal')return kingFight(s);
  if(flag('c2_duckMet')&&!flag('c2_duckTold'))return duckNews(s);
  const roly=()=>s.say('sal',["So the real King was the *roly-poly*. The whole time. In your *pocket*.","I'm not mad. I checked. I went and looked at the pond for a while, and I'm not mad at all."]);
  if(flag('gameDone')&&!flag('c2_roly')){await roly();setFlag('c2_roly');return;}
  if(after()&&flag('c2_rematch')!==flag('chapter')&&flag('chapter')>2){
    if(await s.yes('sal',"I've been *practicing*. The Lord Chancellor held the stopwatch. Want to battle me again?",'EN GARDE!','Just visiting')){const l=clamp(partyLevel(),16,60);
      await s.battle({name:'POND KING SAL',sprite:'sal',who:'sal',team:[['diver',l-2],['raft',l-1],['whirligig',l-1],['waterbug',l]],bg:'pond',music:'champion',money:300+l*10,boss:true,lose:"Splendid. *Splendid*. Same time next chapter? I don't know why I said it like that."});setFlag('c2_rematch',flag('chapter'));return s.say('sal',"I almost had you, in the part before I started losing. That was a good part.");}
    return s.say('sal',"*Visiting!* Even better. I'll get the coaster.");}
  if(flag('gameDone'))return roly();
  if(G.quest==='c3')return s.say('sal','*Mushroom Hollow?* Go around behind the palace, across the boards, then up the *north* road. Come back and *visit!*');
  if(after())return s.say('sal',pick(["I had eleven guests, and then I had *fourteen*. I bought a second *coaster*.",'I kept the chain. It\'s a coat hook now. People have *coats!*',"If that man with the clipboard comes back, I'm going to offer him a sandwich."]));
  if(chancellor()){await frogOut(s);s.face('c2_frog','sal');await s.say('sal','Is the messenger behaving?');await s.say('c2_frog','Ribbit.');await s.say('sal','*Good*. I was talking to him about *you*.');await s.say('sal',[`You still have to invite ${left(INV)}.`,'That\'s all in *Lilyport*. Take the ferry!']);frogIn(s);return;}
  await s.say('sal',q==='c2_inn'?["They said *yes?* All of them? ...What do people *eat?*","Go to *bed!* The race is at dawn! There's an inn in *Lilyport*, on the south side."]:"Did you give them out? Did they laugh? They're *allowed* to laugh.");
}
async function decree(s){
  s.bars(true);await s.say('c2_frog','Ribbit.');await s.say('sal',["Got any sevens? ...*Go fish?* AGAIN? How is he *doing* this?",'...AAH! How did you get IN?']);
  await s.choose('sal','There is a CHAIN!',['Around the back','I raked the weeds']);
  await s.say('sal',"There's a *BACK?*");s.face('sal','c2_frog');await s.wait(30);await s.say('sal','Did you know about the back?');await s.say('c2_frog','Ribbit.');await s.wait(20);await s.say('sal','He knew about the back.');s.face('sal','down');
  await s.say('sal',['You raked the whole moat? All *nine years* of it?','...On *purpose?*']);await s.wait(40);
  if(await s.choose('sal','What do you want?',['A battle, Your Majesty','The north road, please','I just came to visit'])===2){await s.wait(40);await s.say('sal',"Nobody has ever picked that one.");await s.wait(20);await s.say('sal',"...We'd better have a battle. I don't know what you do on a *visit*.");}
  await s.say('sal',"I can't battle just *anyone*. My challenger has to be *NOBLE*. It's in the Royal Decree.");
  s.sfx('paper');await s.say('sal','*"Item one. The challenger shall have a noble nose."*');await s.emote('sal','...',50);await s.say('sal',"...It'll do.");
  await s.say('sal','*"Item two. The challenger shall have noble ankles."*');await s.walk('c2_frog','d1 l1');s.face('c2_frog','player');await s.jump('c2_frog');await s.say('c2_frog','Ribbit.');await s.say('sal','He says the *left* one is fine.');
  await s.say('sal','*"Item three. The challenger shall win the ROYAL REGATTA."*');await s.wait(30);
  await s.say('sal',["That's a boat race. We haven't had one in nine years, because of the weeds. But if the water's *clear*...",'We could have it. With people in it. If there were people.']);
  await s.wait(30);await s.say('sal','Do you *know* any people?');await s.wait(40);
  await s.read('He opens a drawer. It slides out very easily. He must open it a *lot*.');await s.show('gift_invites','You got *THREE ROYAL INVITATIONS*!');
  await s.say('sal',"They've been ready for a while. You'll have to cross out the *year*.");
  await s.wait(20);await s.say('sal',"And take the *Lord Chancellor*. A delivery doesn't count unless he *sees* it.");await s.say('c2_frog','Ribbit.');await s.say('sal','He says he was going out *anyway*.');
  s.companion('frog');frogIn(s);s.sfx('gotcha');await s.read(['The *LORD CHANCELLOR* is coming with you!','You have to give him *back*.']);
  await s.say('sal',["They're all in *Lilyport*. One's for *Barb*, in the pink house, on the *west* side.","One's for the *Harbormaster*, in the boathouse, on the *south* side.","And one's for that *Scout* by the tackle shop, up *north*, who keeps shouting numbers.","Take the front boardwalk to the ferry. I'll have the chain taken off. It's only a *hook*."]);
  setFlag('c2_gate');s.heal();s.bars(false);s.quest('c2_invite');
}
async function kingFight(s){
  s.bars(true);await s.say('sal',["I vacuumed. I vacuumed *twice*.","Do they want coasters? I only have *one* coaster."]);
  const c=await s.choose('sal',"They'll go home in a minute, won't they? They'll take one look, and then they'll go home.",['They came to see you','Barb cut the sandwiches into crowns','You owe me a battle']);
  await s.wait(40);await s.say('sal',['To see *me*.','Into *crowns?*','I do. I do owe you that.'][c]);await s.wait(50);
  await s.say('sal',"I only put that chain up so that somebody would come and ask me to take it *down*.");await s.wait(40);await s.say('sal',"It turned out to be a very good chain.");
  await s.wait(40);await s.say('c2_frog','Ribbit.');await s.say('sal',["He's right. He says a king who won't battle is just a man in a *hat*.","EN GARDE! Is that what you say? I've never had to *say* it!"]);
  s.bars(false);
  await s.battle({name:'POND KING SAL',sprite:'sal',who:'sal',team:[['boatman',13],['whirligig',13],['raft',14],['waterbug',15]],bg:'pond',music:'champion',money:600,boss:true,snacks:0,lose:'That was... that was *amazing!* Is it always like that?',
    events:[{when:'start',once:true,do:async ui=>{await ui.say('sal','BEHOLD! ...I have always wanted to say *behold*.');}},
      {when:'hp',index:3,below:.5,once:true,do:async ui=>{await ui.say('c2_frog','Ribbit.');await ui.say('sal','The Lord Chancellor calls a *ROYAL SNACK BREAK!*');await ui.heal('foe',.4);await ui.wait(20);}}]});
  await s.say('sal',["The pond says *yes* to you! It doesn't say that to me very often.","It says it very *quietly*. Listen."]);
  await s.crest('ripple');
  await s.say('sal','And you should have one of *these*. I\'d like somebody else to have one.');await s.gear('hat','papercrown',false,{text:["You got *SAL'S PAPER CROWN*!",'Wear it, and you win *more prize money*. Change clothes in the menu.']});
  await s.wait(20);s.sfx('paper');await s.read('He opens a drawer, takes out another paper crown, and puts it on.');await s.say('sal','I made *forty*. There were a lot of evenings.');
  await s.wait(30);await s.say('sal',"You weren't my first visitor, you know. Somebody came last month.");s.music(null);
  await s.say('sal',["It was the middle of the night. There was a great big *light* in the reeds. And a man with a *clipboard*.",'He said, *"Are you a king?"* I said YES. I said it really *loud*.']);
  await s.say('sal','Then he asked to see my *paperwork*.');await s.wait(50);await s.say('sal','So I showed him the crown.');await s.wait(50);await s.emote('c2_frog','...',40);
  const d=await s.choose('sal',"It *is* paper.",['What did he want?','What did he say?','Did he sign the guest book?']);
  await s.say('sal',[['He wanted my *autograph*. On a form. He asked who was in charge of the whole thing.','I said, *"The whole POND?"* He sort of sighed.'],['He wrote something down. He said, "We\'ll keep trying." He said it to *himself*, mostly.'],["He said he wasn't *allowed* to sign for things. He said that was the whole *problem*."]][d]);
  s.mapMusic();await s.say('sal',["You can take the *north road* now, by royal... no. It's a *road*. Just go up it. It goes to *Mushroom Hollow*.",'They say nobody up there sleeps very well. They all have the *same dream*. It\'s about something *round*.','Go around behind the palace, across the boards, and then *north*.']);
  setFlag('c2_done');s.rest('salpalace',9,14,'up');s.refresh();
  s.sfx('door');s.spawn({id:'c2_b2',sprite:'barb',name:'BARB',x:9,y:14,dir:'up'});await s.walk('c2_b2','u4',{speed:10});await s.say('barb',"Are you coming *out*, hon, or are we all coming *in?*");
  await s.wait(50);await s.emote('sal','!',30);await s.emote('sal','heart',40);await s.say('sal','...I\'ll get the coaster.');
  await s.say('pip',"YOU GOT *ANOTHER ONE!* I felt it from HERE! THAT'S *TWO!* Now go NORTH! MUSHROOM HOLLOW is NEXT!",{name:'PIP, FROM THE VILLAGE',pic:'pip'});
  s.quest('c3');
}
// Tomi can't be in two places. He would file a complaint.
{const t=MAPS.mossywoods&&MAPS.mossywoods.npcs.find(n=>n.id==='tomi');if(t){const old=t.if;t.if=()=>cond(old)&&!questReached('c2_invite');}}

// ── lamplight on the water ──────────────────────────────────
function reflections(X,cx,cy,t){
  if(lilyLight()==='day')return;const m=World.map,wet=(x,y)=>KN[Terrain.kindAt(m,x,y)]==='water'&&!m.open.has(x+','+y),night=lilyLight()!=='dusk';
  X.save();
  // the last of the sun, on the open water north of town
  if(!night&&cy<150)for(let i=0;i<60;i++){const u=hash2(i,7),v=hash2(i,19),y=8+i*2.5,x=150+(u-.5)*(50+i*2.6)+Math.sin(t*.03+i)*4,k=.5+.5*Math.sin(t*.06+i*2.1);if(!wet(Math.floor(x/TS),Math.floor(y/TS)))continue;X.globalAlpha=.25+.55*k*(1-i/75);X.fillStyle=i%5===0?'#ffe8b0':i%2?'#ffb070':'#ff8a78';X.fillRect(Math.round(x),Math.round(y),Math.round(4+v*13*(1-i/90)),1);}
  for(const o of World.objs){const L=o.def===OBJ.lantern_post?[[3,'#ffc050',6,11]]:o.def===OBJ.lantern_string?[[20,'#ff7088',4,8],[34,'#ffb848',4,8],[47,'#58e0c8',4,8],[60,'#ff88c0',4,8],[74,'#ffe060',4,8]]:o.def===OBJ.ch02_inn?[[30,'#ffb048',8,12],[60,'#ff8070',8,12],[96,'#ffc850',8,12],[124,'#60d8b8',8,12]]:o.def===OBJ.stilt_house||o.def===OBJ.stilt_shop?[[24,'#ffd070',9,8],[58,'#ffb868',6,7]]:0;if(!L)continue;
    const px=o.x*TS,py=(o.y+o.h)*TS;if(px>cx+VW+30||px<cx-150||py>cy+VH||py<cy-60)continue;
    for(const[ox,c,w0,n]of L){X.fillStyle=c;for(let i=0;i<n;i++){const y=py+1+i*4,x=px+ox+Math.sin(t*.05+i*1.3+o.x)*(1+i*.3),w=w0*(1-i/n*.65);if(!wet(Math.floor(x/TS),Math.floor(y/TS)))continue;X.globalAlpha=(night?.9:.75)*(1-i/n);X.fillRect(Math.round(x-w/2),Math.round(y),Math.max(1,Math.round(w)),i<3?2:1);}}}
  X.restore();
}

// ── fog, until somebody has a party in it ───────────────────
let fogBlob=null;
function pondFog(X,cx,cy,t){
  if(party())return;if(!fogBlob){fogBlob=makeCanvas(128,40);const g=fogBlob.getContext('2d');for(let j=0;j<40;j+=2)for(let i=0;i<128;i+=2){const u=(i-64)/64,v=(j-20)/20,d=1-(u*u+v*v);if(d<=0)continue;g.globalAlpha=Math.min(1,d*1.1);g.fillStyle='#e4eef4';g.fillRect(i,j,2,2);}}
  X.save();const k=questReached('c2_rake')?.2:.42;for(let i=0;i<34;i++){const w=150+hash2(i,3)*130,h=26+hash2(i,5)*26,y=60+hash2(i,11)*690,x=((hash2(i,17)*1300+t*(.05+hash2(i,23)*.1))%1300)-250;if(x>cx+VW||x+w<cx||y>cy+VH||y+h<cy)continue;const shore=x+w*.5<130?.45:1;X.globalAlpha=k*shore*(.75+.25*Math.sin(t*.01+i));X.drawImage(fogBlob,Math.round(x),Math.round(y),w,h);}X.restore();
}

})();
