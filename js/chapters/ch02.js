'use strict';
// ─────────────────────────────────────────────────────────────
// Chapter 2 · WEEDS
// A pond with a king, a town on stilts, one very important rake,
// and the first really big clue that somebody up there is lost.
// Clues planted: the perfect circle, slip #2, the courier who already tried Sal,
// the light with its indicator on, "J. (+1 small)" in the guest book.
// ─────────────────────────────────────────────────────────────
(()=>{
// ── art for this chapter ────────────────────────────────────
// A town of its own colour: honey planks over green-blue water, and a palace made of leftovers.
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

/** A market barge: deck you can walk on, painted hull, tyres and a name. */
defObj('ch02_barge',{w:6,h:4,flat:true,solid:false,size:[108,84],art(p,o){const h=ramp(o.c||'#d05848'),d=ramp('#d0a068'),t=ramp('#f4ead0');
  p.ell(56,74,52,9,'#10285059');
  p.poly([[2,14],[8,6],[100,6],[106,14],[106,62],[98,76],[10,76],[2,62]],h[1]);p.poly([[2,60],[106,60],[98,76],[10,76]],h[2]);p.rect(3,60,103,2,h[4]);p.rect(4,66,100,2,t[3]);for(let x=10;x<100;x+=9)p.line(x,69,x+1,75,h[1]);
  p.poly([[6,14],[10,9],[98,9],[102,14],[102,56],[98,60],[10,60],[6,56]],d[2]);p.clip();
  for(let y=9;y<60;y+=6){p.rect(5,y,98,1,d[0]);p.rect(5,y+1,98,1,d[3]);for(let k=0;k<3;k++){const x=8+((y*7+k*37)%90);p.rect(x,y+1,1,5,d[1]);}}p.unclip();
  p.rect(6,55,96,2,d[4]);p.rect(6,57,96,3,h[3]);p.rect(6,9,96,2,h[3]);p.rect(4,12,3,46,h[3]);p.rect(101,12,3,46,h[3]);
  for(const x of[22,54,86]){p.ring(x,70,4.4,4.4,'#3a3a48',2.4);p.ring(x,70,4,4,'#585868',.8);}
  p.outline();for(const x of[4,40,78,98])p.rect(x,78,8,1,'#d8f4ff');}});

/** THE DRY SOCK: two storeys of inn, one sock. Built out of the same planks as its neighbours. */
defObj('ch02_inn',{w:8,h:4,doorX:4,oy:3,size:[156,182],frames:4,fps:4,art(p,o,s,f){const lit=!!o.lit,q=new Px(96,122);OBJ.stilt_house.art(q,{roof:'#c85878',wall:'#f4e0a8',shutter:'#4c9088',doorCol:'#3f7ca0',bloom:'#f0a0d0',v:1,lit},1,f*2);
  const crop=(sx,sy,w,h,x,y,flip)=>{for(let j=0;j<h;j++)for(let i=0;i<w;i++){const v=q.get(sx+(flip?w-1-i:i),sy+j);if(v>>>24){const c=[v&255,v>>8&255,v>>16&255];p.set(x+i,y+j,hx(c));}}};
  const W=ramp('#f4e0a8'),R=ramp('#c85878'),T=ramp('#a8784c');
  crop(0,8,96,97,30,22);                                       // the house, promoted to the first floor
  // ground floor
  p.rect(12,126,132,38,W[2]);for(let y=126;y<164;y+=5){p.rect(12,y,132,1,W[1]);p.rect(12,y+1,132,1,W[3]);}
  for(const x of[12,141]){p.rect(x,122,3,42,'#fff8ec');p.rect(x+2,122,1,42,'#c8a898');}
  for(const x of[17,45,86,114]){crop(10,79,27,22,x,138);}
  for(let j=0;j<24;j++)crop(66,j%8+99,1,1,0,0);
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
defObj('ch02_arch',{w:5,h:1,solid:['#...#'],size:[88,60],art(p){const r=['#e04c50','#fff8f0'];for(const x of[4,79]){for(let y=10;y<57;y++)p.rect(x,y,4,1,r[Math.floor((y+x)/6)%2]);p.ball(x+2,8,3.4,3.4,ramp('#f0c040'),{spec:true});p.rect(x-1,55,6,3,'#8a5a38');}
  p.poly([[7,12],[79,12],[79,27],[43,30],[7,27]],'#fff8ec');p.poly([[7,25],[43,28],[79,25],[79,27],[43,30],[7,27]],'#3a88c0');p.rect(7,12,73,2,'#e04c50');sign3(p,'ROYAL',14,17,'#7c3a98');sign3(p,'REGATTA',42,17,'#c8372c');p.outline();}});

/** A lantern somebody has let go out */
defObj('ch02_deadlamp',{w:1,h:1,size:[24,44],art(p){const q=new Px(24,44);OBJ.lantern_post.art(q,{},0,0);for(let y=0;y<44;y++)for(let x=0;x<24;x++){const v=q.get(x,y);if(!(v>>>24))continue;let r=v&255,g=v>>8&255,b=v>>16&255;if(r>200&&g>150&&x<13){r=70;g=78;b=104;}p.set(x,y,hx([r,g,b]));}}});

/** Fourteen odd socks, moved into */
defObj('ch02_sockpile',{w:1,h:1,frames:2,fps:2,size:[30,24],art(p,o,s,f){p.ell(15,21,13,2.6,'#14283c4d');const C=['#e05060','#58a0d8','#f0c040','#78c070','#c078d0','#f8f0e0'];[[6,17],[12,18],[18,18],[23,16],[9,13],[15,13],[20,12],[13,9]].forEach(([x,y],i)=>{const r=ramp(C[i%6]);p.limb([[x-2,y-3],[x,y],[x+4,y+1]],2.4,2.2,r);p.line(x-3,y-1,x,y-3,'#ffffff');});const h=ramp('#7a5a38');p.ball(3+f,17,3,2.6,h);p.set(2+f,16,'#fff8e0');p.limb([[4+f,19],[2+f,22]],.9,.6,h);p.limb([[6+f,19],[5+f,22]],.9,.6,h);p.outline();}});

/** Coloured laundry line that reaches over water */
defObj('ch02_washing',{w:4,h:1,frames:4,fps:3,solid:['#..#'],size:[70,44],art(p,o,s,f){const w=ramp('#9c6c44');for(const x of[4,65]){p.limb([[x,40],[x,8]],1.8,1.6,w);p.rect(x-3,8,7,2,w[3]);}p.curve(4,9,35,15,65,9,'#f0e8d8',1);
  const set=o.v===1?[['#58a0d8',9],['#fff8f0',14],['#f0c040',9],['#e8788c',12]]:[['#fff8f0',14],['#e05060',9],['#78c0a0',12],['#c090e0',9]];let x=10;set.forEach(([c,wd],i)=>{const r=ramp(c),sw=[0,1,2,1][(f+i)%4]*.6,h=i%2?14:19;for(let j=0;j<h;j++){const dx=Math.round(sw*j/h);p.rect(x+dx,13+j,wd,1,j===h-1?r[1]:r[2]);p.set(x+dx,13+j,r[4]);p.set(x+dx+wd-1,13+j,r[1]);}if(i%2){p.rect(x-2,14,3,5,r[2]);p.rect(x+wd-1,14,3,5,r[1]);}p.rect(x+1,11,1,3,'#c8a060');p.rect(x+wd-2,11,1,3,'#c8a060');x+=wd+3;});p.outline();}});

defMap('murkypond',{name:'MURKY POND',theme:'pond',music:'pond',bg:'pond',weather:'mist',start:[1,22],gates:{west:[1,21],south:[23,45],north:[17,1]},
  rows:[
    'TTTTTTTTTTTTTTTT===TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT',
    'TTTTTTTTTTTTTTTT===TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT',
    'TTT*.T.TTTT~~~TT===TtTT...T..TTo.tTT..T...T...TTT.TT.TTT',
    'TT..*......~~~..===,,,,.....t...........*......**....TTT',
    'TT..*......~~~..===,,,,..t.................*..........TT',
    'TT.........~~~..===,,,,...............................TT',
    'TT.....===bbbbb=====.....**.........................tTTT',
    'TT..,,.===bbbbb=====..*....ggggggggggg................TT',
    'TT,,,,,==~~~~~~..t==....~~~ggggggggggg~~..*...........TT',
    'TT,,,,,==~~~~~~~..bb~~~~~~~ggggggggggg~~~~~......t....TT',
    'TT.,,,*==~~~~~~...bb~~~~~~~ggggggggggg~~~~~~~......t..TT',
    'TT..,,.==.~~~~~..~bbbbbbbbggggggggggggg~~~~~~~..t..t.TTT',
    'TT.....==....*..~~bbbbbbbbggggggggggggg~~~~~~~........TT',
    'TT.*..bb=.*....~~~~~~~~~~~ggggggggggggg~~~~~~~~...*...TT',
    'T~~~~~bb=~~~~~~~~~~~~~~~~~~ggggggggggg~~~~~~~~~....*..TT',
    'T~~~~~bb=~~~~~~~~~~~~~~~~~~ggggggggggg~~~~~~~~~...,,.*TT',
    'T~~~~~bb=~~~~~~~~~~~~~~~~~~ggggggggggg..,,,~~~~~.t,,,,TT',
    'TT....bb=,,~~~~~~~~~~~~~~~~~*.ggggg....,,,,,~~~~.,,,,,TT',
    'TT.,,,.==,,~~~~~~~~~~~~~~~~..t==.......,,,,,~~~~.,,,,,TT',
    'TT.,,,.==,,~~~~~~~~~~~~~~~....==........,,,..~~...,,..TT',
    'TT.....==.~~~~~~~~~~~~~~~~....==*...t...,,,..~~.......TT',
    '==========~~~~~~~~~~~~~~~~....==...........bbbbbbbt.o.TT',
    '==========bbbbbbbbbbbbbbb~...*==....t*.....bbbbbbb....TT',
    '==========bbbbbbbbbbbbbbb~....==....*...o...~~~.......TT',
    'TT.....==.~~~~~~~~~~~~~bb~~..*==...==..*....~~~...,,,.TT',
    'TT..,,.==.~~~~~~~~~~~~~bb~~~..==...==...*..~~~~...,,,.TT',
    'TT.,,,.==.~~~~~~~~~~~~~bbbb==========.....~~~~~..,,,,,TT',
    'TT,,,,,==.~~~~~~~~~~~~~bbbb==========.....~~~~~..,,,,,TT',
    'TT,,,,,==.~~~~~~~~~~~~~~~~~~~~o....==....~~~~~~...,,o.TT',
    'TT,,,,.==,,~~~~~~~~~~~~~~~~~~~.....==....~~~~~~.......TT',
    'TT.,,,.==,,~~~~~~~~~~~~~~~~~~~~....bb.t.~~~~~~~......TTT',
    'TT..,,.==,,..~~~~~~~~~~~~~~~~~~~~..bb.~~~~~~~~.*.....*TT',
    'TT.,...==,,...~~~~~~~~~~~~~~~~~~~~~bb~~~~~~~~~......o.TT',
    'T,,,,,.==,,....~~~~~~~~~~~~~~~~~~~~bb~~~~~~~~~.**t....TT',
    'T,,,,,.==......~~~~~~~~~~~~~~~~~~~~bb~~~~~~~~........TTT',
    'TT,,,..==....~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~...*.....TTT',
    'TT,,,.t==..~~,,,,~~~~~~~~~~~~~~~~~~~~~~~~~~~.o.TTTTTTTTT',
    'TT.*...==.~,,,,,,,~~~~~~~~~~~~~~~~~~~~~~~~~....TTTTTTTTT',
    'TT.....=====,,,,,======bb~~~~~~~~~~~~~~~~~~....TTTTTTTTT',
    'TT.t...================bb~~~~~~~~~~~~~~~~~~~...TTTTTTTTT',
    'TT........~~~~~~~~~~~~~bb~~~~~~~~~~~~~~~~~~~...TTTTTTTTT',
    'TTTTTTTTT~~~~~~~~~~~~~~bb~~~~~~~~~~~~~~~~~~~...TTTTTTTTT',
    'TTTTTTTTT.~~~~~~~~~~~~~bb~~~~~~~~~~~~~~~~~~....TTTTTTTTT',
    'TTTTTTTTT.~~~~~~~~~~~bbbbbb~~~~~~~~~~~~~~~~.t..TTTTTTTTT',
    'TTTTTTTTTTTTTT~~~~~~~bbbbbb~~~~~~~~~~~~~~~~.TTTTTTTTTTTT',
    'TTTTTTTTTTTTTT~~~~~~~bbbbbb~~~~~~~~~~~~~~~~.TTTTTTTTTTTT',
    'TTTTTTTTTTTT~~~~~~~~~~~bb~~~~~~~~~~~~~~~~~~~~TTTTTTTTTTT',
    'TTTTTTTTTTTT~~~~~~~~~~~bb~~~~~~~~~~~~~~~~~~~~TTTTTTTTTTT',
    'TTTTTTTTTTTT~~~~~~~~~~~bb~~~~~~~~~~~~~~~~~~~~TTTTTTTTTTT',
    'TTTTTTTTTTTT~~~~~~~~~~~bb~~~~~~~~~~~~~~~~~~~~TTTTTTTTTTT',
  ],
  objects:[['palace_sal',32,20,{}],['cropcircle',29,8,{flat:true,solid:false}],['ch02_chain',11,22,{}],['ch02_weeds',7,14,{v:0}],['ch02_weeds',11,6,{v:1}],['ch02_weeds',18,10,{v:2}],['ch02_weeds',23,11,{v:3}]]});
defMap('lilyport',{name:'LILYPORT',theme:'ch02_lily',music:'lilyport',bg:'pond',light:'dusk',start:[27,3],gates:{north:[27,2],dock:[46,41]},
  rows:[
    '~~~~~~~~~~~~~~~~~~~~~~~~~bbbb~~~~~~~~~~~~~~~~~~~~~~~~~',
    '~~~~~~~~~~~~~~~~~~~~~~~~~bbbb~~~~~~~~~~~~~~~~~~~~~~~~~',
    '~~~~~~~~~~~~~~~~~~~~~~~~~bbbb~~~~~~~~~~~~~~~~~~~~~~~~~',
    '~~~~~~~~~~~~~~~~~~~~~~~~~bbbb~~~~~~~~~~~~~~~~~~~~~~~~~',
    '~~~~~~~~~~~~~~~~~~~~~~~~~bbbb~~~~~~~~~~~~~~~~~~~~~~~~~',
    '~~~~~~~~~~~~~~~~~~~~~~~~~bbbb~~~~~~~~~~~~~~~~~~~~~~~~~',
    '~~~~~~~~~~~~~~~~~~~~~~~~~bbbb~~~~~~~~~~~~~~~~~~~~~~~~~',
    '~~~~~~~~~~~~~~~~~~~~~~~~~bbbb~~~~~~~~~~~~~~~~~~~~~~~~~',
    '~~~~~~~~~~~~~~~~~~~~~~~~~bbbb~~~~~~~~~~~~~~~~~~~~~~~~~',
    '~~~~~~~~~~~~~~~~~~~~~~~~~bbbb~~~~~~~~~~~~~~~~~~~~~~~~~',
    '~~~~~~~~~~~~~~~~~~~~~~~~~bbbb~~~~~~~~~~~~~~~~~~~~~~~~~',
    '~~~~~~~~~~~~~~~~~~~~~~~~~bbbb~~~~~~~~~~~~~~~~~~~~~~~~~',
    '~~~~~~~~~~~~~~bbbbbbbbbbbbbbbbbbbbbbbbbbb~~~~~~~~~~~~~',
    '~~~~~~~~~~~~~~bbbbbbbbbbbbbbbbbbbbbbbbbbb~~~~~~~~~~~~~',
    '~~~~~~~~~~~~~~bb~~~~~~~~~bbbb~~~~~~~~~~bb~~~~~~~~~~~~~',
    '~~~~~~~~~~~~~~bb~~~~~~~~~bbbb~~~~~~~~~~bb~~~~~~~~~~~~~',
    '~~~~~~~~~~~~~~bb~~~~~~~~~bbbb~~~~~~~~~~bb~~~~~~~~~~~~~',
    '~~~~~~~~~~~~~~bb~~~~~~~~~bbbb~~~~~~~~~~bb~~~~~~~~~~~~~',
    '~~~~~~~~~~~~~~bb~~~~~~bbbbbbbbbb~~~~~~~bb~~~~~~~~~~~~~',
    '~~~~~~~~~~~~~~bb~~~~~~bbbbbbbbbb~~~~~~~bb~~~~~~~~~~~~~',
    '~~~~bbbbbbbbbbbb~~~~~~bbbbbbbbbb~~~~~~~bb~~~~~~~~~~~~~',
    '~~~~bbbbbbbbbbbb~~~~~~bbbbbbbbbb~~~~~~~bb~~~~~~~~~~~~~',
    '~~~~~~~~bb~~~~bb~~~~~~bbbbbbbbbb~~~~~~~bb~~~~~~~~~~~~~',
    '~~~~~~~~bb~~~~bb~~~~~~bbbbbbbbbb~~~~~~~bb~~~~~~~~~~~~~',
    '~~~~~~~~bb~~~~bb~~~~~~bbbbbbbbbb~~~~~~~bb~~~~~~~~~~~~~',
    '~~~~~~~~bb~~~~bb~~~~~~~~~bbbb~~~~~~~~~~bb~~~~~~~~~~~~~',
    '~~~~~~~~bb~~~~bb~~~~~~~~~bbbb~~~~~~~~~~bb~~~~~~~~~~~~~',
    '~~~~~~~~bb~~~~bb~~~~~~~~~bbbb~~~~~~~~~~bb~~~~~~~~~~~~~',
    '~~~~~~~~bb~~~~bb~~~~~~~~~bbbb~~~~~~~~~~bb~~~~~~~~~~~~~',
    '~~~~bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb~~~~~~~~~~~~~',
    '~~~~bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb~~~~~~~~~~~~~',
    '~~~~~~~~~~~~~~bb~~~~~~~~~bbbb~~~~~~~~~~~~~~~~~~~~~~~~~',
    '~~~~~~~~~~~~~~bb~~~~~~~~~bbbb~~~~~~~~~~~~~~~~~~~~~~~~~',
    '~~~~~~~~~~~~~~bb~~~~~~~~~bbbb~~~~~~~~~~~~~~~~~~~~~~~~~',
    '~~~~~~~~~~~~~~bb~~~~~~~~~bbbb~~~~~~~~~~~~~~~~~~~~~~~~~',
    '~~~~~~~~~~~~~~~~~~~~~~~~~bbbb~~~~~~~~~~~~~~~~~~~~~~~~~',
    '~~~~~~~~~~~~~~~~~~~~~~~~~bbbb~~~~~~~~~~~~~~~~~~~~~~~~~',
    '~~~~~~~~...~~~~~~~~~~~~~~bbbb~~~~~~~~~~~~~~~~~~~~~~~~~',
    '~~~~~~.......~~~~~~~~~~~~bbbb~~~~~~~~~~~~~~~~~~~~~~~~~',
    '~~~~~.........~~~~~~~~~~~bbbb~~~~~~~~~~~~~~~~~~~~~~~~~',
    '~~~~~.........~~~~~~~~bbbbbbbbbbbbbbbbbbbbbbbbbbbb~~~~',
    '~~~~~.........~~~~~~~~bbbbbbbbbbbbbbbbbbbbbbbbbbbb~~~~',
    '~~~~~~.......~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~bbb~~~~~~',
    '~~~~~~~~...~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~bbb~~~~~~',
    '~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~bbb~~~~~~',
    '~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~bbb~~~~~~',
    '~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~',
    '~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~',
  ],
  objects:[['lighthouse',26,19,{}]]});

})();
