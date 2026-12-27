'use strict';
// ─────────────────────────────────────────────────────────────
// ch05.js — Chapter 5, LONG LIVE THE QUEEN
//   hivemeadow   the golden meadow, half of it gone Quiet: Honey Green and its
//                compass, the tulip polder, the orchard, the picnic, the grey
//                field, the barley hill with a hole flattened in it, the Hive
//   beehouse     Nora and August's (a bed, a kettle, two secrets)
//   honeyshop    THE JAR (honey tasting, honey, honey nets)
//   hive         forty thousand bees and one job ladder. You are called Brenda
//   sanctum      the Queen, the mosaic, a slip in a lump of amber
// The road through it: Jesse at four o'clock · five lost bees who know the way ·
// DEET & NELLA and a van that points at the wrong thing · one working life in
// stripes · the Queen · the oldest story, told in tiles · honey after dark.
// ─────────────────────────────────────────────────────────────
Object.assign(CAST,{
  ch05_north:{name:'NORTH',sprite:'bug:ch05_north',v:1.5},ch05_east:{name:'EAST',sprite:'bug:ch05_east',v:1.75},
  ch05_south:{name:'SOUTH',sprite:'bug:ch05_south',v:1.6},ch05_west:{name:'STING',sprite:'bug:ch05_west',v:1.4},
  ch05_keith:{name:'KEITH',sprite:'bug:ch05_keith',v:1.1},
  ch05_douglas:{name:'DOUGLAS',sprite:'bug:crabspider',v:.8},ch05_pauline:{name:'BIG PAULINE',sprite:'bug:hornet',v:.7},
  ch05_forebee:{name:'FOREBEE',sprite:'bug:ch05_forebee',v:1.25},ch05_mabel:{name:'SERGEANT MABEL',sprite:'bug:ch05_mabel',v:.75},
  ch05_matron:{name:'MATRON',sprite:'bug:ch05_matron',v:1.2},ch05_moth:{name:'"BRENDA"',sprite:'bug:ch05_moth',v:.65},
  ch05_brenda:{name:'BRENDA',sprite:'bug:honeybee',v:1.3},ch05_grub:{name:'GRUB',sprite:null,v:1.9},ch05_drone:{name:'BARRY',sprite:'bug:ch05_drone',v:.7},
  ch05_saffron:{name:'SAFFRON',sprite:'woman4',v:1.2},ch05_rye:{name:'FARMER RYE',sprite:'man3',v:.75},ch05_orla:{name:'ORLA',sprite:'old2',v:.9},
  ch05_plum:{name:'MRS. PLUM',sprite:'woman1',v:1.15},ch05_des:{name:'UNCLE DES',sprite:'man5',v:.8},ch05_clover:{name:'CLOVER',sprite:'woman5',v:1.05},
  ch05_buzz:{name:'BUZZ',sprite:'kid1',v:1.6},ch05_fennel:{name:'APPRENTICE FENNEL',sprite:'kid4',v:1.35},ch05_perry:{name:'PICKER PERRY',sprite:'man2',v:.9},ch05_wren:{name:'HIKER WREN',sprite:'hiker',v:1},
});

// ══ ART ═══════════════════════════════════════════════════════
const CH5=(()=>{
const V=window.VILLAGE_KIT,K=window.WEIRD_KIT,TAU=Math.PI*2,mix=(a,b,t)=>mix32(a,b,t);
const HON=['#7c3c10','#b8661c','#e8981c','#ffc040','#ffec9c'],WX=['#a87434','#d8a850','#f4d890','#fff0c4','#fffdf0'];

THEMES.ch05_gold=Object.assign({},THEMES.meadow,{ground:['grass','#b4cc58'],tall:'#e8b848',path:'#ecd29c',cliff:['#b8c858','#b0804c'],pave:'#f0d6a0',water:'#4aa4e4',moss:'#98c050',flower:['#f8d048','#f89848','#fffbe8','#f07080'],scatter:1.3});delete THEMES.ch05_gold._r;
THEMES.ch05_house=Object.assign({},THEMES.home,{floor:'#dca85c',floor2:'#f4dca0',rug:'#e0983c',wall:['#fff0c8','#c8944c']});delete THEMES.ch05_house._r;
THEMES.ch05_jarin=Object.assign({},THEMES.home,{ground:['wood','#e8a838'],floor:'#e8b04c',floor2:'#f8d888',rug:'#e86860',wall:['#ffd468','#c07818']});delete THEMES.ch05_jarin._r;
THEMES.ch05_hive=Object.assign({},THEMES.honey,{floor2:'#ffe08c',rug:'#a83c74',path:'#fbdc88'});delete THEMES.ch05_hive._r;

// ── five bees with five hats, and some colleagues ──
const over=(p,fn,n)=>{const q=new Px(n,n);fn(q);q.outline();p.at(0,0).unclip();p.behind=false;p.stamp(q,0,0);};
const kid=(id,big,small,base='honeybee')=>defBug('ch05_'+id,{draw(p,f){BUGART[base].draw(p,f);over(p,q=>big(q,f?1:0),64);},mini(p,f,d){BUGART[base].mini(p,f,d);if(small)over(p,q=>small(q,f?1:0),16);}});
const NC=['#1c2c64','#2c4c98','#4c78d0','#88b0f0','#c8e0ff'];
kid('north',(q,f)=>{q.poly([[7,30],[12,21],[20,20],[25,27],[24,31],[14,30]],NC[2]);q.poly([[16,20],[24,15],[33,18],[37,27],[33,28],[29,23],[24,24]],NC[2]);q.poly([[18,19],[24,16],[32,19],[34,24],[28,20],[22,22]],NC[3]);q.limb([[7,31],[15,32],[25,31]],2,2,['#a0a8c0','#d0d4e4','#ffffff','#ffffff','#ffffff']);q.ball(36,30+f,3.4,3.4,'#ffffff');
  q.rect(14,31+f,7,5,'#784428');q.line(14,34+f,20,34+f,'#2a1418');q.rect(7,31+f,4,4,'#784428');q.line(7,33+f,10,33+f,'#2a1418');},
  q=>{q.poly([[2,7],[4,4],[8,4],[10,7],[7,6],[6,7]],NC[2]);q.set(10,8,'#fff');q.set(11,8,'#fff');q.line(2,7,6,7,'#fff');});
const petal=(q,x,y,s,c)=>{const r=ramp(c);q.poly([[x-7*s,y],[x-8*s,y-9*s],[x-4*s,y-5*s],[x,y-11*s],[x+4*s,y-5*s],[x+8*s,y-9*s],[x+7*s,y]],r[2]);q.poly([[x-6*s,y-1],[x-7*s,y-7*s],[x-4*s,y-3*s],[x-2*s,y-1]],r[3]);q.poly([[x+2*s,y-1],[x+4*s,y-4*s],[x+7*s,y-7*s],[x+6*s,y-1]],r[1]);};
kid('east',(q,f)=>{petal(q,16,27+f,1.15,'#f05c88');q.ell(16,27+f,8.6,2.4,'#5cac48');q.ell(12,37+f,1.6,1,'#f0808c');q.ell(20,38+f,1.8,1,'#f0808c');},q=>{q.poly([[1,6],[1,2],[3,4],[4,1],[6,4],[8,2],[8,6]],'#f05c88');q.line(1,6,8,6,'#5cac48');});
kid('south',(q,f)=>{q.limb([[21,43+f],[28,45+f],[36,42+f],[40,37+f]],2.4,2,['#90a0c0','#b8c8dc','#e4f0fc','#fff','#fff']);for(let i=0;i<4;i++)q.line(23+i*4,42+f,25+i*4,47+f,'#90a0c0');q.limb([[26,46+f],[24,52+f],[27,56+f]],1.6,1,['#90a0c0','#b8c8dc','#e4f0fc','#fff','#fff']);
  q.ell(9,42+f,3,3.4,'#401420');q.ell(9,44+f,2,1.2,'#f07080');},q=>{q.line(6,11,10,11,'#e4f0fc');q.line(7,12,8,14,'#e4f0fc');});
kid('west',(q,f)=>{q.poly([[20,40+f],[23,29+f],[31,25+f],[40,29+f],[43,38+f],[38,45+f],[28,46+f]],'#282038');q.poly([[23,31+f],[31,26+f],[36,28+f],[28,33+f],[26,42+f]],'#4c4064');q.line(29,33+f,30,45+f,'#e8e8f8');for(const[x,y]of[[35,33],[38,38],[34,42]])q.rect(x,y+f,2,2,'#e8e8f8');
  q.poly([[6,30+f],[23,29+f],[23,33+f],[19,37+f],[15,35+f],[12,33+f],[10,36+f],[7,35+f]],'#181428');q.line(8,31+f,11,31+f,'#8888b8');q.line(16,31+f,20,31+f,'#8888b8');q.rect(8,41+f,3,2,'#d02848');q.rect(12,42+f,4,2,'#d02848');},
  q=>{q.rect(2,8,5,2,'#181428');q.set(3,8,'#8888b8');q.rect(6,7,4,5,'#282038');q.set(8,8,'#e8e8f8');q.set(8,10,'#e8e8f8');});
kid('keith',(q,f)=>{q.ball(17,23+f,10,4.6,'#a03058');q.rect(16,16+f,2,4,'#a03058');q.limb([[21,43+f],[29,45+f],[38,40+f]],2.8,2.4,ramp('#e8dcc8'));q.limb([[25,45+f],[21,52+f],[25,58+f]],2.2,1.4,ramp('#e8dcc8'));q.poly([[20,38+f],[22,42+f],[20,44+f],[18,42+f]],'#78c8f8');q.set(20,40+f,'#fff');
  q.line(14,28+f,20,30+f,'#2a1418');q.line(7,30+f,11,28+f,'#2a1418');},q=>{q.ell(5,5,3.6,1.6,'#a03058');q.set(5,3,'#a03058');q.line(6,12,10,12,'#f0e4d0');q.set(7,13,'#f0e4d0');});
const hat=(q,x,y,c,b)=>{q.poly([[x-9,y],[x-8,y-6],[x+8,y-7],[x+9,y]],c);q.rect(x-11,y,22,3,b);q.rect(x-8,y-4,16,2,b);};
kid('forebee',(q,f)=>{q.poly([[6,27+f],[8,20+f],[17,17+f],[25,21+f],[26,27+f]],'#f8f4e8');q.poly([[8,25+f],[10,21+f],[16,19+f],[16,25+f]],'#ffffff');q.rect(4,27+f,24,2,'#c8ccd8');q.rect(15,18+f,3,9,'#e85048');q.poly([[2,48+f],[14,46+f],[16,58+f],[4,60+f]],'#a8703c');q.poly([[4,49+f],[13,48+f],[14,56+f],[5,58+f]],'#fffbea');for(let i=0;i<3;i++)q.line(6,51+i*2+f,12,50+i*2+f,'#8890b0');},q=>{q.rect(2,4,6,3,'#f8f4e8');q.set(5,4,'#e85048');q.line(1,7,8,7,'#c8ccd8');});
kid('mabel',(q,f)=>{hat(q,16,27+f,'#3c4c8c','#26305c');q.sprite(13,20+f,['.g.','ggg','.g.'],{g:'#f8d048'});q.line(12,29+f,20,31+f,'#2a1418');q.line(7,31+f,11,30+f,'#2a1418');for(let i=0;i<3;i++){q.line(30,32+i*3+f,34,35+i*3+f,'#f8d048');q.line(34,35+i*3+f,38,32+i*3+f,'#f8d048');}},q=>{q.rect(2,4,6,2,'#3c4c8c');q.line(1,6,8,6,'#26305c');q.set(5,4,'#f8d048');});
kid('matron',(q,f)=>{q.poly([[6,27+f],[5,19+f],[16,15+f],[27,19+f],[26,27+f]],'#ffffff');q.rect(6,26+f,20,2,'#c8d0e4');q.rect(14,18+f,4,8,'#3a9c78');q.rect(12,20+f,8,4,'#3a9c78');},q=>{q.rect(2,3,6,4,'#fff');q.rect(4,4,2,3,'#3a9c78');q.rect(3,5,4,1,'#3a9c78');});
kid('drone',(q,f)=>{q.poly([[5,30+f],[24,29+f],[24,34+f],[19,37+f],[15,34+f],[11,36+f],[6,35+f]],'#403460');q.line(8,31+f,11,31+f,'#c8a0f0');q.line(17,31+f,21,31+f,'#c8a0f0');q.limb([[20,44+f],[29,46+f],[37,42+f]],2,2,ramp('#f070a0'));},q=>{q.rect(2,8,5,2,'#403460');});
// the hawk moth, in a stripy jumper it knitted itself
// the second one is for facing the other way, so the badge still says what it says
for(const back of[0,1])defBug('ch05_moth'+(back?'r':''),{draw(p,f){BUGART.hawkmoth.draw(p,f);over(p,q=>{q.poly([[4,17],[8,12],[12,12],[13,17]],'#f8c030');q.path([[6,12],[3,6]],'#282038',1);q.path([[11,12],[13,5]],'#282038',1);q.ball(3,5,1.6,1.6,'#f8c030');q.ball(13,4,1.6,1.6,'#f8c030');q.rect(14,43+f,29,11,'#403048');q.rect(15,44+f,27,9,'#fffbea');q.rect(15,44+f,27,2,'#e85048');const t=new Px(64,64);K.txt(t,'BRENDA',29,47+f,'#403048',K.TINY);q.stamp(t,back?-6:0,0,{flip:!!back});},64);},mini(p,f,d){BUGART.hawkmoth.mini(p,f,d);over(p,q=>{q.rect(5,9,2,4,'#f8c030');q.rect(8,9,2,4,'#f8c030');q.set(3,5,'#f8c030');q.set(6,4,'#f8c030');},16);}});

// ── buildings ──
const wood='#8a5636';
// THE GREAT LODGE: a hall of round logs with a net for a weathervane and a cup over the door
V.building('ch05_lodge',{w:7,h:4,size:[136,140],frames:8,fps:5,paint(p,o,{lit}){const yb=137,r=ramp('#3a8c78'),lc='#c08850',tr='#fff2d4';
  V.chimney(p,24,24,12,30,'#a49890');
  V.wall(p,12,84,112,yb,lc,'log',{eave:7});
  for(let k=0;k<7;k++)for(const x of[11,124]){p.ell(x,90+k*7,3.4,3.2,'#7a4c28');p.ell(x,90+k*7,2.6,2.4,'#ecc890');p.set(x,90+k*7,'#b88850');}
  V.slope(p,{y0:36,y1:86,xl0:24,xr0:112,xl1:3,xr1:132,r,kind:'shingle'});V.ridge(p,23,113,33,r);V.eave(p,3,132,86,r,tr);
  // the great front gable
  V.wall(p,44,90,48,yb+1,lc,'log',{eave:0});for(let j=88;j<yb;j++)for(let i=0;i<4;i++){const v=p.get(40+i,j);if(v>>>24===255)p.set(40+i,j,mix('#7a5030','#2a2050',.2));}
  V.gable(p,{cx:68,apex:34,eaveY:94,hw:36,back:22,r,trim:tr,face:(x,y)=>{const u=(x+60)%6;return u===5?'#9c6838':u===0?'#e0b078':'#c89458';}});
  for(const x of[42,91])V.beam(p,x,96,x,yb-3,4,wood);V.beam(p,40,94,96,94,4,wood);
  // crossed nets behind a gold cup
  for(const s of[-1,1]){p.line(68-s*13,86,68+s*9,58,'#6c4024',2);p.ring(68+s*12,54,6,6,'#fff8e4',1.6);for(let i=-3;i<=3;i+=3){p.line(68+s*12+i,49,68+s*12+i,59,'#fff8e480');p.line(68+s*12-5,54+i,68+s*12+5,54+i,'#fff8e480');}}
  {const G=K.GOLD;p.poly([[60,62],[76,62],[74,72],[70,77],[66,77],[62,72]],G[2]);p.poly([[61,63],[66,63],[66,75],[63,71]],G[4]);p.rect(59,60,18,3,G[3]);p.rect(66,77,4,5,G[1]);p.rect(62,82,12,3,G[2]);p.rect(62,82,12,1,G[4]);p.ring(58,67,3.4,4,G[1],1.4);p.ring(78,67,3.4,4,G[1],1.4);p.sprite(65,65,['.b.b.','bbbbb','.bbb.','b.b.b'],{b:'#a05c10'});}
  // double doors with glass, a lantern each side
  p.rect(53,107,30,yb-107,'#4c2c1c');p.rect(54,108,28,yb-108,'#b85038');p.rect(67,108,2,yb-108,'#6c2820');for(const x of[56,70]){p.rect(x,111,10,12,'#5c2018');p.rect(x+1,112,8,10,lit?'#ffe090':'#8cccf0');p.line(x+1,120,x+7,112,lit?'#fff4c0':'#d8f2ff');p.rect(x+4,112,1,10,'#5c2018');p.rect(x,126,10,8,'#94382a');p.rect(x,126,10,1,'#d87058');}p.rect(64,124,2,3,'#f8d860');p.rect(70,124,2,3,'#f8d860');p.rect(50,yb-1,36,2,'#e4dcd0');p.rect(48,yb+1,40,1,'#a89c98');
  V.lantern(p,47,110,lit);V.lantern(p,86,110,lit);
  for(const[x,b]of[[18,'#f8d048'],[104,'#f07088']])V.win(p,x,104,16,13,{lit,frame:tr,box:b,curtain:'#c8e8d8'});
  for(const x of[14,121]){V.shrub(p,x,yb-2,7,4,'#fff8f0');}
  // flags on the ridge
  for(const[x,c]of[[30,'#f05860'],[106,'#f8c838']]){p.line(x,33,x,14,'#6c4024');p.poly([[x+1,14],[x+13,18],[x+1,22]],c);p.line(x+1,14,x+1,22,mix(c,'#fff',.4));}
  p.outline();},live(p,o,f){V.smoke(p,30,22,f);}});

// THE JAR: a honey shop in a honey jar, lid on
V.building('ch05_jar',{w:5,h:3,size:[96,124],frames:8,fps:4,paint(p,o,{lit}){const yb=121,cx=48;
  // glass body, wide shoulders, honey three quarters up
  const hw=y=>y<40?0:y<54?26+(y-40)*.86:38;
  for(let y=40;y<yb;y++){const w=Math.min(38,hw(y))-(y>yb-4?(y-(yb-4))*1.2:0);for(let x=Math.round(-w);x<=w;x++){const u=(x+w)/(2*w);let c;
      if(y<58)c=u<.1?'#ffffff':u<.24?'#e8f8f4':u>.9?'#98c4c4':'#c4e8e4';
      else{const h=HON;c=u<.06?h[4]:u<.16?h[3]:u<.72?h[2]:u<.9?mix(h[2],h[1],.6):h[1];if(y<61)c=y<60?h[4]:h[3];if(hash2(x>>1,y>>1,5)>.985)c=h[4];}
      p.set(cx+x,y,c);}}
  for(let y=62;y<112;y++){p.set(17,y,'#fff8d8');p.set(18,y,'#ffe8a0');if(y<92)p.set(21,y,'#ffe8a0');}
  // gingham lid, tied with string
  for(let y=22;y<42;y++){const t=(y-22)/20,w=y<27?24+t*18:30+Math.min(6,(y-27)*.5);for(let x=Math.round(-w);x<=w;x++){const a=((x+80)>>2)&1,b=(y>>2)&1;let c=a&&b?'#d83c48':a||b?'#f08c90':'#fff8f0';if(x>w*.55)c=mix(c,'#5c2040',.24);else if(x<-w*.7)c=mix(c,'#fff',.35);p.set(cx+x,y,c);}}
  p.ell(cx,22,24,4.4,'#fff0ec');for(let x=-23;x<=23;x++)for(let y=-4;y<=4;y++)if((x/24)**2+(y/4.4)**2<.92){const a=((x+80)>>2)&1,b=((y+80)>>1)&1;p.set(cx+x,22+y,a&&b?'#e85860':a||b?'#f8a8a8':'#ffffff');}
  for(let x=-36;x<=36;x++){const y=37+Math.round((x*x)/500);p.set(cx+x,y,'#8a5a30');p.set(cx+x,y+1,'#c89858');if((x+60)%9<5)p.set(cx+x,42+((x+60)%9===2?1:0),'#d83c48');}
  p.line(cx+18,38,cx+25,48,'#c89858');p.line(cx+18,38,cx+14,49,'#c89858');p.ball(cx+18,38,2.6,2,'#c89858');
  // the wooden dipper, which is the chimney
  p.line(66,20,76,2,'#a8703c',3);p.line(65,19,75,2,'#d8a068',1);
  // label
  p.poly([[24,64],[72,64],[74,67],[74,82],[72,85],[24,85],[22,82],[22,67]],'#fffbea');p.poly([[25,66],[71,66],[72,68],[72,81],[71,83],[25,83],[24,81],[24,68]],'#f8e8c0');V.word(p,cx-Math.round(V.wordW('HONEY',2)/2),70,'HONEY','#a85818',2);
  // door and hexagon windows
  V.door(p,cx,yb,{col:'#c8503c',lit,w:14,h:23,frame:'#fff2d4'});
  for(const x of[24,72]){const h=K.hex(x,103,8,.5);p.poly(h,'#8a5636');p.poly(K.hex(x,103,6.4,.5),lit?'#ffe898':'#a8dcf4');p.line(x-3,106,x+3,99,lit?'#fffbe0':'#e8f8ff');V.beam(p,x-8,112,x+8,112,2,wood);for(let i=-6;i<=6;i+=3)p.rect(x+i,109+(i&1),2,2,['#f06078','#f8f8f0','#f8d048'][(i+9)%3]);}
  V.lantern(p,59,96,lit);V.shrub(p,14,yb-2,6,4,'#f8d048');V.shrub(p,83,yb-2,6,4,'#f07088');
  p.outline();},live(p,o,f){V.smoke(p,76,3,f,8,'#fff4d0');}});

// ── the Honey Green ──
/** The compass set into the square: N, E, S, W, and one for Keith. */
defObj('ch05_compass',{w:13,h:9,flat:true,solid:false,size:[208,144],art(p){const cx=104,cy=72,g=['#a8743c','#d8a458','#f4d08c','#ffe8b4','#fffbe8'];
  for(let y=0;y<144;y++)for(let x=0;x<208;x++){const dx=(x-cx)/100,dy=(y-cy)/68,d=Math.max(Math.abs(dy),Math.abs(dx)*.88+Math.abs(dy)*.44);if(d>1)continue;const hx=((x+((y/13|0)&1)*8)%16),hy=y%13;let c=d>.96?g[0]:d>.9?g[4]:d>.86?g[1]:null;if(!c){const e=hx===0||hy===0;c=e?mix('#f0d6a0','#c89450',.4):d>.55?'#f6deac':'#f0cc88';}p.set(x,y,c);}
  const star=(a,r,w,l,d)=>{const s=Math.sin(a),c=-Math.cos(a),X=cx+s*r*1.32,Y=cy+c*r*.92,px=c*w,py=-s*w;p.poly([[cx,cy],[cx+px*1.1,cy+py*.8],[X,Y]],l);p.poly([[cx,cy],[cx-px*1.1,cy-py*.8],[X,Y]],d);};
  for(let i=0;i<4;i++)star(i*TAU/4+TAU/8,40,9,'#f8c860','#c8842c');for(let i=0;i<4;i++)star(i*TAU/4,58,11,'#fff0b8','#e0902c');star(TAU*.905,64,6,'#f8a0c0','#b83c70');
  const med=(x,y,t,c)=>{p.poly(K.hex(x,y,13,0),g[0]);p.poly(K.hex(x,y,11.5,0),c||'#e8981c');p.poly(K.hex(x,y,9.5,0),mix(c||'#e8981c','#fff',.25));V.word(p,x-Math.round(V.wordW(t,2)/2)+1,y-4,t,'#7c3c10',2);V.word(p,x-Math.round(V.wordW(t,2)/2),y-5,t,'#fffdf0',2);};
  med(104,16,'N');med(104,128,'S');med(184,72,'E');med(24,72,'W');med(48,24,'K','#d85c90');p.ell(cx,cy,14,10,g[0]);p.ell(cx,cy,12.4,8.6,g[3]);p.ell(cx,cy,9,6,g[2]);}});
/** A golden bee on a post. o.spin: it has no idea. */
defObj('ch05_vane',{w:1,h:1,size:[48,64],frames:8,fps:10,light:{x:8,y:-46,r:34,c:'#ffd070',a:.7},art(p,o,s,f){const cx=24;K.drum(p,cx,50,58,9,3,K.WAX);K.drum(p,cx,46,50,6,2.2,HON);p.rect(cx-1,20,3,27,'#8a5c30');p.rect(cx-1,20,1,27,'#d8a860');p.ball(cx,30,3,2.4,HON);
  const a=o.spin?f/8*TAU:0,k=Math.cos(a),w=Math.max(.16,Math.abs(k)),d=k<0?1:-1,q=new Px(48,64);
  q.poly([[cx-d*2*w,15],[cx+d*9*w,5],[cx+d*16*w,4],[cx+d*12*w,11],[cx+d*4*w,16]],'#fff8d8');q.ell(cx+d*8*w,17,9*w+.6,5,HON[2]);for(const e of[4,8,12])q.rect(cx+d*e*w,13,Math.max(1,2*w),8,'#6c3410');q.ell(cx-d*3*w,16,5*w+.6,5,HON[3]);q.ell(cx-d*9*w,17,4*w+.6,4,HON[1]);q.set(Math.round(cx-d*10*w),16,'#fff');q.line(cx-d*11*w,13,cx-d*15*w,10,HON[1]);q.line(cx+d*16*w,17,cx+d*19*w,17,HON[1]);q.outline();p.stamp(q,0,0);p.outline();K.shade(p,cx,58,11,3);}});

/** Steps cut in honey stone, three wide. */
defObj('ch05_steps',{w:3,h:2,flat:true,solid:false,size:[48,32],art(p){for(let k=0;k<5;k++){const y=Math.round(k*6.4);p.rect(0,y,48,7,'#f4d490');p.rect(0,y,48,2,'#fff0c4');p.rect(0,y+5,48,2,'#b8803c');for(let x=(k&1)*7;x<48;x+=14)p.rect(x,y+2,1,3,'#d8a858');}p.rect(0,0,2,32,'#c89450');p.rect(46,0,2,32,'#a86c30');}});
/** Sunflower that has given up. After the Quiet lifts, use the ordinary one. */
defObj('ch05_droop',{w:1,h:1,variants:2,size:[24,38],art(p,o,v){const s=['#2c4c2c','#4c7440','#6c9850'];const d=v?1:-1,c=12;p.path([[c,36],[c,22],[c+d,14],[c+d*5,11],[c+d*7,15]],s[1],2);p.path([[c-1,36],[c-1,22]],s[2],1);p.poly([[c,28],[c-d*7,31],[c-d*8,36],[c-d*3,32]],s[1]);p.poly([[c,25],[c+d*5,29],[c+d*5,34],[c+d*2,30]],s[0]);p.ell(c+d*7,18,5,4,'#c89028');for(let i=-4;i<=4;i+=2)p.rect(c+d*7+i,20,1,4-(Math.abs(i)>>1),'#a87420');p.ell(c+d*7,18,3,2.4,'#5c3820');p.outline();K.shade(p,c+1,36,6,1.8);}});
/** The biggest sunflower in the meadow. o.up: head raised. Otherwise it is somebody's hammock. */
defObj('ch05_giant',{w:3,h:2,size:[144,150],frames:4,fps:2,light:o=>null,art(p,o,s,f){const cx=66,b=147,st=ramp(o.up?'#58a040':'#6c8450');
  p.limb([[cx+14,b],[cx+4,b-5],[cx-8,b-2]],3,2,st);p.limb([[cx-12,b],[cx-3,b-6],[cx+10,b-1]],3,2,st);
  const leaf=(x,y,d,l)=>{p.poly([[x,y],[x+d*l*.4,y-9],[x+d*l,y-2],[x+d*l*.6,y+7]],st[2]);p.poly([[x,y],[x+d*l*.4,y-9],[x+d*l,y-2]],st[3]);p.line(x,y,x+d*l*.9,y-1,st[1]);};
  if(o.up){p.limb([[cx,b],[cx-2,b-34],[cx+4,b-66],[cx+4,56]],5,4,st);leaf(cx+2,b-30,1,34);leaf(cx-3,b-48,-1,32);const X=70+[0,1,1,0][f],Y=46;
    for(let k=0;k<2;k++)for(let i=0;i<18;i++){const a=(i+k*.5)/18*TAU,r=k?39:43,c=k?'#ffd440':'#f0a020';p.poly([[X+Math.cos(a-.15)*22,Y+Math.sin(a-.15)*22],[X+Math.cos(a-.1)*r*.86,Y+Math.sin(a-.1)*r*.86],[X+Math.cos(a)*r,Y+Math.sin(a)*r],[X+Math.cos(a+.1)*r*.86,Y+Math.sin(a+.1)*r*.86],[X+Math.cos(a+.15)*22,Y+Math.sin(a+.15)*22]],c);p.line(X+Math.cos(a)*22,Y+Math.sin(a)*22,X+Math.cos(a)*(r-4),Y+Math.sin(a)*(r-4),k?'#ffec90':'#d08018');}
    p.ball(X,Y,24,23,['#4c2410','#6c3818','#8c5020','#b07430','#d8a048'],{dither:.4});for(let i=0;i<150;i++){const a=i*2.39996,r=Math.sqrt(i)*1.86;p.set(X+Math.cos(a)*r,Y+Math.sin(a)*r,i%3?'#3c1c0c':'#e0a850');}
  }else{p.limb([[cx,b],[cx-3,b-34],[cx-1,b-70],[cx+10,b-96],[cx+28,b-104],[cx+42,b-92]],5,3.4,st);leaf(cx,b-26,1,24);leaf(cx-3,b-50,-1,26);const X=110,Y=72+[0,0,1,1][f];
    for(let i=0;i<15;i++){const u=(i-7)/7,x=X+u*24,l=20-Math.abs(u)*6;p.poly([[x-3,Y-2],[x+4,Y-2],[x+2+u*5,Y+l],[x-1+u*5,Y+l+2]],i%2?'#d8a030':'#b88020');}
    p.ball(X,Y-3,27,13,st);p.ell(X,Y+3,24,7,'#4c2c18');p.ell(X,Y+3,20,5,'#6c4424');
    p.poly([[X-18,Y+2],[X+18,Y+2],[X+12,Y+12],[X-12,Y+12]],'#e0b040');p.line(X-17,Y+3,X+17,Y+3,'#f8dc88');}
  p.outline();K.shade(p,cx+3,b,24,4);}});
/** A web with ambitions, slung between two apple trees. */
defObj('ch05_web',{w:3,h:1,solid:false,size:[72,60],zoff:-2,art(p){const cx=36,cy=28,n=11,W='#ffffffe0',A=i=>i/n*TAU+.2,L=i=>[Math.cos(A(i))*(33+hash2(i,1)*3),Math.sin(A(i))*(25+hash2(i,2)*3)];for(let q=1;q<=6;q++)for(let i=0;i<n;i++){const[a,b]=L(i),[c,d]=L((i+1)%n),u=q/6.6;p.curve(cx+a*u,cy+b*u,cx+(a+c)*u*.42,cy+(b+d)*u*.42,cx+c*u,cy+d*u,'#eef6ffb0');}for(let i=0;i<n;i++){const[a,b]=L(i);p.line(cx,cy,cx+a,cy+b,W);}for(let i=0;i<9;i++){const[a,b]=L(i),u=.3+hash2(i,7)*.6;p.set(cx+a*u,cy+b*u,'#a8e8ff');}}});
/** The Plums' picnic, as rearranged by wasps. o.neat: after. */
defObj('ch05_picnic',{w:4,h:3,flat:true,solid:false,size:[72,54],art(p,o){const q=[[8,4],[66,2],[70,46],[3,50]];p.poly(q,'#8c2030');p.poly([[9,4],[65,3],[69,44],[5,48]],'#fff4ec');p.clip();for(let y=0;y<54;y++)for(let x=0;x<72;x++){const a=((x-y*.06+80)/8|0)&1,b=((y+x*.04)/8|0)&1;if(a||b)p.set(x,y,a&&b?'#d8404c':'#f0989c');}p.unclip();p.ell(36,24,13,8,'#5c4058');p.ell(36,23,12.4,7.4,'#fff');p.ell(36,23,9,5,'#e8e8f4');if(o.neat){p.ball(36,20,9,5,'#e0a048');p.ell(36,18,6,2,'#f8d888');}else{p.set(33,23,'#c87838');p.set(39,24,'#c87838');p.set(36,21,'#c87838');}
  const jar=(x,y,c)=>{p.rect(x,y,7,8,c);p.rect(x,y,2,8,mix(c,'#fff',.5));p.rect(x,y-2,7,2,'#fff8e8');p.rect(x,y+8,7,1,mix(c,'#201030',.5));};if(o.neat){jar(14,14,'#c82848');jar(52,30,'#f0a020');}else{p.ell(18,38,9,4,'#c82848');p.ell(15,37,3,1.4,'#f07088');p.rect(20,30,8,6,'#c82848');p.rect(26,30,2,6,'#fff8e8');}p.rect(50,10,11,8,'#b87838');p.rect(50,10,11,2,'#e0a868');p.rect(50,14,11,1,'#8c5428');p.ring(55.5,9,4,3,'#8c5428');}});
/** Keith's residence. */
defObj('ch05_cup',{w:1,h:1,size:[26,38],frames:4,fps:3,light:{x:8,y:-22,r:22,c:'#ffe080',a:.6},art(p,o,s,f){const G=K.GOLD;K.plate(p,3,26,20,9,K.WOOD||ramp('#a8703c'));p.poly([[5,6],[21,6],[19,17],[15,21],[11,21],[7,17]],G[2]);p.poly([[6,7],[10,7],[10,19],[8,16]],G[4]);p.rect(4,4,18,3,G[3]);p.rect(11,21,4,3,G[1]);p.rect(8,24,10,2,G[2]);p.ring(4,11,2.6,3.6,G[1],1.2);p.ring(22,11,2.6,3.6,G[1],1.2);if(!o.empty){p.ell(13,3+(f>1?1:0),4,2.4,'#a03058');p.rect(10,4+(f>1?1:0),2,1,'#fff');p.rect(14,4+(f>1?1:0),2,1,'#fff');}p.outline();K.shade(p,13,35,11,2.4);}});

// ── inside the Hive ──
/** A rail of stripy jackets. */
defObj('ch05_rail',{w:3,h:1,size:[52,44],art(p,o){p.rect(2,8,48,2,'#8a5a34');p.rect(2,8,48,1,'#d8a868');for(const x of[3,47]){p.rect(x,8,2,33,'#8a5a34');p.rect(x,8,1,33,'#d8a868');}for(let i=0;i<5;i++){if(o.gap&&i===2){p.line(26,10,23,14,'#a8a8b8');p.line(26,10,29,14,'#a8a8b8');continue;}const x=8+i*8.2;p.line(x+3,10,x+3,13,'#a8a8b8');for(let y=13;y<33;y++){const w=y<17?3.4:4;for(let k=-w;k<=w;k++)p.set(x+3+k,y,((y-13)>>2)&1?(k>1?'#241820':'#40303c'):(k>1?'#d89018':'#f8c030'));}p.rect(x+3,13,1,20,'#fff0b0');}p.outline();K.shade(p,26,41,24,2.6);}});
/** One bed in the wall. o.who: 'bee' | 'mess' | 'grub' | none (clean) */
defObj('ch05_bunk',{w:2,h:1,size:[36,40],frames:4,fps:2,art(p,o,s,f){const X=18,Y=21;p.poly(K.hex(X,Y,18,.5),WX[0]);p.poly(K.hex(X,Y,16.6,.5),WX[3]);p.poly(K.hex(X,Y,14.4,.5),WX[1]);p.poly(K.hex(X,Y,13,.5),'#6c3410');p.poly(K.hex(X,Y+2,11,.5),'#8c4c18');
  if(o.who==='bee'){p.ball(X+3,Y+3,8,5,HON);for(const x of[X+1,X+5,X+9])p.rect(x,Y-1,2,8,'#4c2414');p.ball(X-6,Y+4,4.4,4,'#b87838');p.line(X-9,Y+4,X-6,Y+4,'#2a1418');p.poly([[X-10,Y+1],[X-6,Y-3],[X+1,Y-4],[X-1,Y]],'#4c78d0');p.rect(X-10,Y+7+(f>>1),22,5,'#e86868');p.rect(X-10,Y+7+(f>>1),22,1,'#f8a8a0');}
  if(o.who==='mess'){for(const[x,y,c]of[[-6,6,'#5c4030'],[-2,8,'#7c5438'],[3,6,'#5c4030'],[6,9,'#8c6440'],[0,3,'#c8d048'],[-8,9,'#e8d8b8']]){p.ell(X+x,Y+y,3,2,c);p.set(X+x-1,Y+y-1,'#fff4d0');}p.path([[X-4,Y-2],[X-6,Y-6]],'#a8b05080',1);}
  if(o.who==='grub'){p.ball(X,Y+4,8,6,'#fff4e0');for(let i=-1;i<2;i++)p.path([[X+i*4,Y-1],[X+i*4+1,Y+9]],'#e0c8a0',1);p.set(X-4,Y+3,'#201020');p.set(X-1,Y+3,'#201020');p.rect(X-4,Y+6,4,1+(f&1),'#c04858');p.rect(X-5,Y+7,6,3,'#e8b040');}
  p.set(X-8,Y-10,'#fff');p.set(X-7,Y-11,'#fff');p.outline();K.shade(p,X,Y+17,15,2.4);}});
/** A nursery cot with a customer in it. */
defObj('ch05_cot',{w:1,h:1,variants:3,size:[22,30],frames:4,fps:4,art(p,o,s,f){const X=11,Y=16,u=[0,1,0,-1][(f+s)&3];p.poly(K.hex(X,Y+3,11,0),WX[0]);p.poly(K.hex(X,Y+3,9.6,0),WX[3]);p.poly(K.hex(X,Y+3,7.6,0),'#a86420');p.ball(X,Y+3+u*.6,6,6.4,'#fff6e4');p.path([[X-4,Y+6],[X,Y+7],[X+4,Y+6]],'#e4cca4',1);p.set(X-2,Y+1+u*.6,'#201020');p.set(X+2,Y+1+u*.6,'#201020');p.set(X-4,Y+3,'#f8b0a8');p.set(X+4,Y+3,'#f8b0a8');if(o.shout||s===1)p.ell(X,Y+4+u*.6,1.6,1+Math.abs(u),'#a83c50');else p.rect(X-1,Y+4,2,1,'#a83c50');p.outline();K.shade(p,X,Y+13,9,2);}});
/** The front desk of the Hive. */
defObj('ch05_desk',{w:3,h:1,counter:true,size:[54,36],art(p,o){p.rect(2,12,50,20,WX[2]);p.rect(2,12,50,2,WX[4]);p.rect(1,9,52,4,'#a8703c');p.rect(1,9,52,1,'#e0b078');for(let i=0;i<5;i++)p.poly(K.hex(8+i*10,23,5,0),i%2?HON[2]:HON[3]);p.rect(2,30,50,2,WX[0]);p.ball(12,7,3.4,2.6,K.GOLD);p.set(12,4,K.GOLD[4]);p.rect(24,5,14,5,'#fffbea');p.line(26,7,35,7,'#8890b0');p.rect(42,3,4,6,'#5c78c0');p.line(44,3,47,-1,'#f8d048');p.outline();K.shade(p,27,33,25,2.4);}});
/** The dance floor: where the way gets said out loud. o.on lights it. */
defObj('ch05_floor',{w:11,h:9,flat:true,solid:false,size:[176,144],frames:4,fps:4,light:o=>null,art(p,o,s,f){const R=11;for(let r=-7;r<=7;r++)for(let q=-9;q<=9;q++){const x=88+q*R*1.5,y=72+(r+(q&1?.5:0))*R*1.42;if(((x-88)/86)**2+((y-72)/70)**2>.86)continue;const d=Math.hypot(x-88,(y-72)*1.2),k=o.on?(Math.sin(d*.09-f*TAU/4)+1)/2:0,h=hash2(q+20,r+20,3);const c=o.on?mix(mix('#e89428','#ffe890',k),['#f07090','#70c8f0','#90d860','#c890f0'][(h*40|0)%4],h>.86?.7:0):mix('#a8702c','#c08838',h*.7);p.poly(K.hex(x,y,R,.5,.82),mix(c,'#6c3410',.55));p.poly(K.hex(x,y,R-1.4,.5,.82),mix(c,'#fff',.3));p.poly(K.hex(x,y+.7,R-2.4,.5,.82),c);}}});
/** Certificate for a very short career. */
defObj('ch05_amber',{w:2,h:1,size:[42,52],frames:4,fps:2,light:{x:16,y:-28,r:44,c:'#ffb040',a:1},art(p,o,s,f){K.drum(p,21,38,48,15,4,WX);K.drum(p,21,36,38,17,4.4,K.GOLD);const B=['#8c3c08','#c06410','#f09820','#ffc850','#fff0b0'];p.ball(21,20,14,16,B,{spec:true});p.poly([[13,14],[27,11],[31,24],[17,28]],'#fff8e0c0');p.line(15,16,27,13,'#4c5ca8c0');p.line(16,19,28,17,'#8878a8b0');p.line(17,22,25,20,'#8878a8b0');p.ell(27,29,3,2,'#4c200cc0');p.line(25,31,24,34,'#4c200cc0');p.line(29,31,30,33,'#4c200cc0');p.set(12,10,'#fff');p.set(13,9,'#fff');if(f===1)K.twinkle(p,10,12,2);p.outline();K.shade(p,21,49,18,3);}});
return{V,K,HON,WX,mix,van:null,trail:null};
})();

// ══ QUESTS ════════════════════════════════════════════════════
const c5Done=()=>!!flag('c5_done'),c5Over=()=>!!flag('gameDone');
const C5_KIDS=[['ch05_east','c5_f_east'],['ch05_keith','c5_bee_drama'],['ch05_south','c5_f_south'],['ch05_west','c5_f_west'],['ch05_north','c5_f_north']];
const c5Found=()=>C5_KIDS.filter(k=>flag(k[1])).length;
const c5Next=()=>!flag('c5_f_east')?'east':!flag('c5_bee_drama')?'keith':!flag('c5_f_south')?'south':!flag('c5_f_west')?'west':'north';
const c5Contest=()=>typeof CONTEST!=='undefined'&&CONTEST&&typeof CONTEST.at==='function';
const c5Past=id=>c5Done()||questPast(id),c5R=id=>c5Done()||questReached(id);
/** From the honey in your bag until the ship: the meadow is dark. */
const c5Night=()=>G.quest==='c5_night';
/** Jesse is walking about with you from the front step to the door of the Hive. */
const c5WithJesse=()=>['c5_west','c5_keepers','c5_bees','c5_van','c5_hive'].includes(G.quest);
defQuest('c5',{text:'Jesse is waiting outside',map:'mosswick',at:'c5_jesse'});
defQuest('c5_west',{text:'Take the west road out of Mosswick',map:'hivemeadow',at:[57,31]});
defQuest('c5_keepers',{text:'Find the beekeepers by the big compass',map:'hivemeadow',at:'nora'});
defQuest('c5_bees',{
  text:()=>{const n=c5Found(),k=c5Next();if(k==='keith'&&c5Contest())return typeof CONTEST.text==='function'?CONTEST.text():CONTEST.text;return({east:'Find East in the tulips',keith:'Keith is in a cup at the lodge',south:'Find South in the orchard',west:'Find West at the picnic',north:'North is at the giant sunflower'})[k]+` (${n}/5)`;},
  map:()=>c5Next()==='keith'&&c5Contest()?(typeof CONTEST.map==='function'?CONTEST.map():CONTEST.map):'hivemeadow',
  at:()=>{const k=c5Next();if(k==='keith')return c5Contest()?CONTEST.at():'cup';return k==='east'?'tulip'+(+flag('c5_tulip')||0):k==='south'?'ch05_douglas':k==='west'?'ch05_west':'giant';}});
defQuest('c5_van',{text:'Meet the five at the compass',map:'hivemeadow',at:'vane'});
defQuest('c5_hive',{text:'Lead the five up to the Hive',map:'hivemeadow',at:[38,10]});
defQuest('c5_dance',{text:'Get the five to the dance floor',map:'hive',at:[22,28]});
defQuest('c5_job',{text:'Get a uniform in the coat room',map:'hive',at:'coats'});
defQuest('c5_clean',{text:()=>`First job: clean three beds (${c5Beds()}/3)`,map:'hive',at:()=>['bed1','bed2','bed3'].find(k=>!flag('c5_'+k))||'ch05_forebee'});
defQuest('c5_nurse',{text:'Second job: feed the babies',map:'hive',at:'ch05_matron'});
defQuest('c5_guard',{text:'Third job: guard the front desk',map:'hive',at:'ch05_mabel'});
defQuest('c5_queen',{text:'See the Queen',map:'sanctum',at:'queen'});
defQuest('c5_night',{text:'Take the honey to the barley hill',map:'hivemeadow',at:[12,9]});
const c5Beds=()=>['c5_bed1','c5_bed2','c5_bed3'].filter(flag).length;

// ══ FOUR O'CLOCK ══════════════════════════════════════════════
extendMap('mosswick',{
  npcs:[{id:'c5_jesse',sprite:'jesse',x:17,y:10,dir:'left',noturn:true,if:()=>G.quest==='c5',talk:c5Four}],
  // the ROAD CLOSED sign, turned round. And if you set off the wrong way, somebody walking next to you says so, once.
  objects:[['sign',3,23,{if:'c5_open',text:()=>c5Past('c5_keepers')?['*ROAD OPEN*','*WEST*: Hive Meadow. Honey, humming, and no idea why.','- The Beekeepers']:['*ROAD OPEN!*','*WEST*: Hive Meadow. Come *quick!*','- The Beekeepers']}]],
  triggers:[{x:24,y:0,w:38,h:45,once:'c5_wrongway',if:()=>G.quest==='c5_west'&&G.companion==='jesse',run:s=>s.say('jesse',['The bees are the *other* way.','Back *west*. Past the shop, and keep going. I\'m only saying it because I\'m walking next to you.'])}],
  enter:{if:()=>G.quest==='c5'&&!flag('c5_met'),run:c5Four}});
async function c5Four(s){
  const j='jesse',J='c5_jesse';
  if(!flag('c5_met')){
    s.music(null);await s.chapter(5,'LONG LIVE THE QUEEN');s.bars(true);
    await s.wait(20);await s.walk('player',[15,10]);s.face('player',J);await s.wait(30);
    await s.say(j,['Ten years asleep. Then you come back in through the *roof*.','People use the *door*. Like you just did. Good. Keep doing that.'],{who:J});
    await s.wait(20);await s.emote(J,'...',50);s.face(J,'up');await s.wait(30);
    await s.say(j,'It\'s four o\'clock.');
    await s.wait(50);
    await s.say(j,'I didn\'t know where else to *be*, at four o\'clock.');
    await s.wait(60);s.face(J,'player');await s.say(j,'Don\'t say anything.');
    const i=await s.choose(null,'You...',['Say nothing','Hold out half a sandwich'],{});
    if(i===1){s.sfx('item');await s.say(j,['Is that hospital *egg salad?*','...Give it here.']);}else await s.say(j,'Thanks. That was very well done.');
    setFlag('c5_met');
  }else{s.bars(true);await s.walk('player',[15,10]);s.face('player',J);await s.say(j,'I\'m still here. I wasn\'t *waiting*. I was standing.');}
  const N='c5n',A='c5a';s.spawn({id:N,sprite:'nora',x:6,y:21,dir:'right'});s.spawn({id:A,sprite:'august',x:5,y:21,dir:'right'});
  s.music('swatco');s.sfx('emote');const go=[13,12],go2=[14,12];
  await s.all(s.walk(N,go,{speed:8}),s.walk(A,go2,{speed:8}));s.face(N,'player');s.face(A,'player');s.face('player',N);s.face(J,N);
  await s.say('nora','Help! It\'s the bees! All of them! They\'ve stopped...');await s.say('august','*Singing!*');await s.say('nora','*Working*, August.');await s.say('august','*Working!*');
  await s.say('nora','Forty thousand of them, all standing in one long...');await s.say('august','*Lion!*');await s.say('nora','*Line*, August.');
  await s.say('nora',['Not a buzz out of them. We need the one who can talk to bugs.','The hospital says they\'re about so high, red cap, came in through the...']);await s.say('august','*Roof!*');
  await s.wait(40);await s.emote(N,'!',30);await s.say('nora','...That was *right*, August.');s.jump(A,2);await s.say('august','*Was it?*');
  s.face('player',J);await s.wait(20);await s.say(j,'Yep. That\'s them. That\'s the roof one.');
  s.face('player',N);await s.say('nora','We\'ll open the *west road*. It\'s just past the shop. Come quick!');
  setFlag('c5_open');s.refresh();s.sfx('open');
  await s.all(s.walk(N,[4,21],{speed:7}),s.walk(A,[5,20],{speed:7}));s.despawn(N);s.despawn(A);s.mapMusic();
  await s.wait(30);s.face(J,'down');await s.say(j,['I\'m not *coming* with you. I\'ve got stuff to do.','I\'m just going to walk *next* to you. Down the *west road*, past the shop. At the same speed.']);
  const e=s.ent(J),x=e?e.x:17,y=e?e.y:10;s.quest('c5_west');s.companion('jesse');s.refresh();const c=World.ent('jesse');if(c)World.place(c,x,y);s.bars(false);
}

// ══ THE GOLDEN MEADOW ═════════════════════════════════════════
/** 0 on the golden side, 1 in the grey, a few steps of neither in between. */
const c5Edge=y=>21.5+Math.sin(y*.7)*1.6+Math.sin(y*.31+2)*1.4;
const c5Quiet=(x,y)=>flag('c5_bloom')||y<19?0:clamp((c5Edge(y)-x)/3,0,1);
/** The colour that has gone out of the west half, as a mask you can lay over the picture. */
CH5.mask=null;CH5.hole=0;
/** The barley. It grows over the edges of its tiles, leans about in light and dark patches, and has poppies in it. */
CH5.barley=null;
CH5.drawBarley=(g,cx,cy)=>{
  if(!CH5.barley){
    const m=World.map,W=m.w,H=m.h,p=new Px(W*TS,H*TS),r=ramp(THEMES.ch05_gold.tall),K=(x,y)=>x<0||y<0||x>=W||y>=H?'T':m.rows[y][x],ring=(x,y)=>x>8&&x<16&&y>4&&y<12;
    const tall=(x,y)=>K(x,y)===','||ring(x,y),near=[];for(let y=0;y<H;y++)for(let x=0;x<W;x++){let n=0;for(let j=-1;j<2;j++)for(let i=-1;i<2;i++)if(tall(x+i,y+j))n=1;near.push(tall(x,y)?2:n&&'.*'.includes(K(x,y))?1:0);}
    const M=new Uint8Array(p.w*p.h),at=(x,y)=>x>=0&&y>=0&&x<p.w&&y<p.h&&M[y*p.w+x];
    for(let ty=0;ty<H;ty++)for(let tx=0;tx<W;tx++){const k=near[ty*W+tx];if(!k)continue;for(let j=0;j<TS;j++)for(let i=0;i<TS;i++){const x=tx*TS+i,y=ty*TS+j;let q=k===2;
      if(!q){let d=99;for(let b=-1;b<2;b++)for(let a=-1;a<2;a++)if(tall(tx+a,ty+b)){const X0=(tx+a)*TS,Y0=(ty+b)*TS;d=Math.min(d,Math.hypot(Math.max(X0-x,0,x-X0-15),Math.max(Y0-y,0,y-Y0-15)));}q=d<vnoise(x/13,y/13,21)*15-1.5;}
      if(q)M[y*p.w+x]=1;}}
    const dark=mix32(r[0],r[1],.7),mid=mix32(r[1],r[2],.75),low=mix32(r[1],r[2],.3);
    for(let y=0;y<p.h;y++)for(let x=0;x<p.w;x++)if(M[y*p.w+x]){const n=vnoise(x/30,y/20,8);p.d[y*p.w+x]=c32(!at(x,y+1)?r[0]:!at(x,y+2)||!at(x,y+3)?(x&1?dark:r[1]):n>.55?mid:hash2(x,y>>1,5)<.25?dark:low);}
    for(let j=0;j<p.h/5;j++)for(let i=0;i<p.w/4;i++){const x=i*4+(j&1)*2+Math.floor(hash2(i,j,1)*3),y=j*5+Math.floor(hash2(i,j,2)*4);if(!at(x,y)||!at(x,y+4))continue;
      const n=vnoise(x/30,y/20,8),lean=n>.5?1:-1,hi=n>.4?r[4]:r[3];p.rect(x,y+2,1,3,r[2]);p.set(x+1,y+3,dark);p.rect(x,y,1,3,r[3]);p.set(x+lean,y+1,r[3]);p.set(x+lean,y,r[2]);p.set(x+lean,y-1,hi);p.set(x+lean*2,y-2,n>.62?hi:r[3]);}
    for(let j=0;j<p.h/9;j++)for(let i=0;i<p.w/9;i++){const x=i*9+Math.floor(hash2(i,j,11)*7),y=j*9+Math.floor(hash2(i,j,12)*7);if(!at(x,y)||!at(x,y+3)||hash2(i,j,13)>clamp(vnoise(x/60,y/60,31)*1.5-.75,.02,.5)||ring(x>>4,y>>4))continue;
      const c=hash2(i,j,14)<.75?['#b82c38','#ec4a44','#ff8a70']:['#3c58b8','#6488ec','#a8c4ff'];p.rect(x-1,y,4,2,c[1]);p.rect(x,y-1,2,1,c[2]);p.rect(x,y+2,2,1,c[0]);p.set(x,y+1,'#3a2030');p.set(x-1,y,c[2]);}
    CH5.barley=p.canvas();}
  const x=Math.max(0,Math.floor(cx)),y=Math.max(0,Math.floor(cy)),w=Math.min(CH5.barley.width-x,VW+2),h=Math.min(CH5.barley.height-y,VH+2);if(w>0&&h>0)g.drawImage(CH5.barley,x,y,w,h,x,y,w,h);};
{ // and the same barley in front of anybody's shins
  const r=ramp(THEMES.ch05_gold.tall),p=new Px(16,8);for(let i=0;i<8;i++){const x=i*2+(i%3===1?1:0),h=[3,1,2,0,3,1,2,1][i],n=i&1?1:-1;p.rect(x,h,1,8-h,r[2]);p.rect(x,h,1,2,r[4]);p.set(x+n,h,r[3]);p.set(x+1,h+3,r[1]);p.set(x+1,h+4,r[1]);}
  _tf.ch05_gold=p.canvas();}
/** The trees out here are meadow trees. (A made-up colour theme gets city ones, in pots.) */
CH5.asMeadow=(f,k='meadow')=>{const m=World.map;if(!m)return f();const t=m.theme;m.theme=k;try{return f();}finally{m.theme=t;}};
defObj('ch05_oak',Object.assign({},OBJ.bigtree,{byTheme:undefined,_c:undefined,art(p,o,v){CH5.asMeadow(()=>OBJ.bigtree.art(p,o,v));}}));
CH5.drawGrey=(g,cx,cy)=>{
  if(flag('c5_bloom')&&!CH5.hole)return;const W=26*16,H=56*16;if(cx>W)return;
  if(!CH5.mask){const c=makeCanvas(W/2,H/2),k=c.getContext('2d'),im=k.createImageData(W/2,H/2);for(let y=0;y<H/2;y++)for(let x=0;x<W/2;x++){const wy=y/8;let q=clamp((c5Edge(wy)+1.6-x/8)/3.2,0,1);if(wy<20)q*=clamp((wy-18.6)/1.2,0,1);const d=hash2(x>>1,y>>1,4)*.34-.17;q=clamp(q+(q>0&&q<1?d:0),0,1);const i=(y*(W/2)+x)*4;im.data[i]=im.data[i+1]=im.data[i+2]=128;im.data[i+3]=Math.round(q*4)/4*255;}k.putImageData(im,0,0);CH5.mask=c;}
  g.save();if(CH5.hole){const[hx,hy,r]=CH5.hole;g.beginPath();g.rect(cx-10,cy-10,260,240);g.moveTo(hx+r,hy);g.arc(hx,hy,r,0,7,true);g.clip('evenodd');}
  const x0=Math.max(0,Math.floor(cx/2)),y0=Math.max(0,Math.floor(cy/2)),w=Math.min(CH5.mask.width-x0,124),h=Math.min(CH5.mask.height-y0,112);
  if(w>0&&h>0){g.imageSmoothingEnabled=false;g.globalCompositeOperation='saturation';g.drawImage(CH5.mask,x0,y0,w,h,x0*2,y0*2,w*2,h*2);g.globalCompositeOperation='source-over';g.globalAlpha=.2;g.fillStyle='#606878';g.drawImage(CH5.mask,x0,y0,w,h,x0*2,y0*2,w*2,h*2);}
  if(CH5.hole){const[hx,hy,r]=CH5.hole;g.globalCompositeOperation='source-over';g.globalAlpha=.8;g.strokeStyle='#fff8c8';g.lineWidth=4;g.beginPath();g.arc(hx,hy,r,0,7);g.stroke();g.globalAlpha=.35;g.strokeStyle='#f8d048';g.lineWidth=10;g.beginPath();g.arc(hx,hy,Math.max(1,r-8),0,7);g.stroke();}
  g.restore();};
{ // the SWATCO van, as something that can be driven about by a script
  const base=Chars.draw;Chars.draw=function(g,id,x,y,dir,fr,o){if(id!=='ch05van')return base.apply(Chars,arguments);const e=(o&&o.ent)||{},im=objArt(OBJ.swatco_van,{o:{},seed:3,w:3,h:2},(o&&o.t)||0),j=e.rock?Math.round(Math.sin(o.t*.9)*1.5):e.moving?(o.t>>2)&1:0;e.tall=30;g.save();if(dir==='right'){g.translate(Math.round(x),0);g.scale(-1,1);g.translate(-Math.round(x),0);}g.drawImage(im,Math.round(x-im.width/2),Math.round(y-im.height+4-j));g.restore();};
}
{ // two people in one bee
  const Y='#f0b428',D='#4c3428',leg=(p,x,y,up)=>{p.rect(x,y,4,9-up,'#e8b020');p.rect(x,y,1,9-up,'#fff0a0');p.rect(x-1,y+8-up,7,4,'#3c4464');p.rect(x-1,y+8-up,7,1,'#6c78a0');},mitt=(p,x,y)=>{p.rect(x,y,3,4,'#e4a0a8');p.ell(x+1,y+6,3,3.2,'#e86878');p.rect(x+4,y+4,2,3,'#e86878');p.set(x,y+5,'#ffb8c0');};
  const front=f=>{const p=new Px(44,48);leg(p,6,35,f?2:0);leg(p,16,35,f?0:2);mitt(p,13,33);p.ball(8,26,18,12,ramp(Y));p.clip();for(const x of[2,14])p.poly([[x,8],[x+6,8],[x+4,42],[x-2,42]],D);p.unclip();
    p.rect(20,28,6,5,'#6c9cd8');p.set(21,29,'#fff');p.set(23,31,'#fff');p.set(25,29,'#fff');p.rect(17,21,8,3,'#1c1420');p.set(19,22,'#fff');p.set(23,22,'#fff');
    p.poly([[2,16],[6,2],[17,1],[15,15]],'#d8a468');p.poly([[4,15],[7,4],[9,4],[6,15]],'#e8c08c');p.line(11,5,10,12,'#c03040');p.line(8,7,11,5,'#c03040');p.line(14,7,11,5,'#c03040');
    p.path([[29,12],[27,7],[31,5],[28,1]],'#8890a8',1);p.path([[36,12],[38,7],[35,5],[39,2]],'#8890a8',1);p.ball(28,3,2.6,2.6,'#e84878');p.ball(39,3,2.6,2.6,'#e84878');
    p.ball(32,21,10,10,ramp('#f0c468'));p.ell(31,18,3.6,4,'#fff');p.ell(38,18,3,3.6,'#fff');p.rect(32,19,2,2,'#201828');p.rect(37,17,2,2,'#201828');p.curve(28,26,34,31,40,25,'#c03050',1);p.ell(27,24,1.6,1.2,'#f49090');p.outline();return p.canvas();};
  const back=f=>{const p=new Px(44,48);leg(p,20,35,f?0:2);leg(p,30,35,f?2:0);mitt(p,27,33);p.ball(36,26,24,12,ramp(Y));p.clip();for(const x of[18,30])p.poly([[x,8],[x+6,8],[x+4,42],[x-2,42]],D);p.unclip();p.rect(24,22,7,6,'#78b870');p.set(25,23,'#fff');p.set(29,25,'#fff');p.set(26,27,'#fff');
    p.rect(3,25,11,2,'#a8703c');p.rect(3,25,11,1,'#d09858');p.ball(4,26,3,5,'#d03c40');p.poly([[27,16],[24,3],[35,1],[37,15]],'#d8a468');p.poly([[28,15],[26,4],[28,4],[30,15]],'#e8c08c');for(let i=0;i<3;i++)p.rect(30,5+i*3,5,1,'#8c6038');for(let i=0;i<5;i++)p.set(41,15+i*4,'#fff');p.outline();return p.canvas();};
  const C={},half=(k,f)=>C[k+f]||(C[k+f]=(k==='ch05pf'?front:back)(f));
  const base=Chars.draw;Chars.draw=function(g,id,x,y,dir,fr,o){if(id!=='ch05pf'&&id!=='ch05pb')return base.apply(Chars,arguments);const e=(o&&o.ent)||{},f=e.moving?(o.t>>3)&1:0,im=half(id,f);e.tall=40;g.fillStyle='rgba(60,30,10,.25)';g.beginPath();g.ellipse(x+(id==='ch05pf'?-6:6),y,15,3,0,0,7);g.fill();g.drawImage(im,Math.round(x-(id==='ch05pf'?20:24)),Math.round(y-im.height+2-f));};
  defBug('ch05_panto',{draw(p){const q=new Px(64,64);q.ball(10,56,34,22,ramp(Y));q.clip();q.poly([[8,30],[18,30],[24,64],[12,64]],D);q.unclip();q.rect(26,46,9,8,'#6c9cd8');q.set(28,48,'#fff');q.set(32,51,'#fff');q.path([[24,16],[20,9],[26,6],[22,1]],'#8890a8',1);q.path([[42,15],[46,9],[41,5],[46,1]],'#8890a8',1);q.ball(21,4,4,4,'#e84878');q.ball(47,4,4,4,'#e84878');q.ball(33,30,19,18,ramp('#f0c468'));q.ell(26,25,7,8,'#fff');q.ell(42,25,6.4,7.4,'#fff');q.ring(26,25,7,8,'#b0a0a8');q.ring(42,25,6.4,7.4,'#b0a0a8');q.rect(28,27,4,4,'#201828');q.rect(38,21,4,4,'#201828');q.set(28,27,'#fff');q.set(38,21,'#fff');q.curve(20,38,33,48,46,37,'#c03050',2);q.ell(18,34,3,2.4,'#f49090');q.ell(48,33,2.6,2.2,'#f49090');q.rect(30,12,8,3,'#d8d0b8');q.outline();p.at(0,0).unclip();p.stamp(q,0,0);},mini(p){p.ball(8,9,5,4,Y);}});
}
/** A bee has been found. Off it goes to stand on its letter; when there are five, that's a meeting. */
/** Jesse walks up next to you before they say anything, instead of standing on your head. */
function c5Beside(){const j=World.ent('jesse'),p=World.player;if(!j||j.kind==='npc'&&j.def)return;if(Math.abs(j.x-p.x)+Math.abs(j.y-p.y)===1)return;for(const d of['right','left','down','up']){if(d===p.dir)continue;const[dx,dy]=DIRS[d];if(World.free(p.x+dx,p.y+dy,p,d)){World.place(j,p.x+dx,p.y+dy);j.dir=OPP[d];return;}}}
async function c5Home(s,f){setFlag(f);s.refresh();await s.wait(6);s.toast(`Bees found: ${c5Found()} of 5`);s.sfx('chime');await c5Tell(s);if(c5Found()===5)s.quest('c5_van');}
/** Who's still missing, and where. True from anywhere in the meadow, because they can be found in any order. */
async function c5Tell(s){
  const n=5-c5Found();if(!n)return s.say('jesse','That\'s all *five*. They\'ll be on the big stone *compass* by now. Come on. It\'s back *east*.');
  await s.say('jesse',[`${['','One','Two','Three','Four'][n]} to go.`,{east:'*East* is in the *tulips*. Over the little bridge, *south* of the lodge.',keith:'*Keith\'s* at the *lodge*. That\'s the big log hall, *north* of the tulips, back over the little bridge.',south:'*South\'s* up in the *orchard*. That\'s *north* of the lodge. Follow the *talking*.',west:'*West\'s* at the *picnic*, by the pond. That\'s just *south* of the big compass.',north:'*North* went into the gray. That\'s all the way out *west*. Look for a really big *sunflower*.'}[c5Next()]]);}
/** A bee leaves the scene upward, in the general direction of the green. */
async function c5Fly(s,id,dx=6){const e=World.ent(id);if(!e)return;s.sfx('buzz');for(let i=0;i<44;i++){e.z=(e.z||0)+1.4+i*.12;e.px+=dx*.3;e.dir=dx>0?'right':'left';await s.wait(1);}s.despawn(id);e.gone=true;e.hidden=true;}

async function c5Arrive(s){
  const p=World.player;s.bars(true);s.music(null);if(p.x>57)await s.walk('player','l4',{speed:20});await s.wait(30);
  await s.pan(50,24,60);await s.wait(20);await s.pan(38,10,110);await s.wait(50);await s.pan(26,28,90);await s.wait(20);await s.pan(15,29,60);await s.wait(70);await s.camBack(50);
  s.face('jesse','player');s.face('player','jesse');await s.wait(20);
  await s.say('jesse','You hear that?');await s.wait(40);
  await s.choose(null,'You listen.',['"No."','"...No."','"Hear what?"'],{});await s.wait(30);
  await s.say('jesse','*Exactly.*');await s.wait(50);
  await s.say('jesse',['That\'s the biggest beehive in the world up there, and I can hear my own *knees*.','And look at the field, way out *west*. It\'s all gray. Like somebody turned the *color* off.','Come on. The beekeepers live down this road. *West*, by the big stone compass.']);
  setFlag('c5_arr');s.bars(false);s.quest('c5_keepers');s.mapMusic();
}
async function c5Nora(s){
  if(G.quest==='c5_keepers'){
    s.face('nora','player');s.face('august','player');
    await s.say('nora',['You came! Now, listen. The bees know *how* to work. That\'s not the trouble.','The trouble is, nobody can tell them which...']);await s.say('august','*Hat!*');await s.say('nora','...*way*.');
    await s.say('nora',['Five bees know the way. They fly out, they come home, and they *dance* it.','Everyone else goes where the dance points. That\'s the whole system.']);
    await s.say('august',['North! South! East! West!']);await s.wait(24);await s.say('nora','And *Keith*.');
    await s.emote('jesse','?',36);await s.say('jesse','Which way does Keith point?');await s.wait(40);
    await s.say('nora','...We\'ve never had the heart to ask.');
    await s.say('nora',['On Tuesday all five went to look at the gray field. Not one came home.','So there\'s forty thousand bees in there, waiting for somebody to say which way is...']);await s.say('august','*Out*.');
    await s.wait(40);await s.say('nora','...Yes, dear. Out.');
    await s.say('august','They\'re so *little*.');await s.wait(30);
    if(!G.gearOwned.beeveil){await s.say('nora','Take my spare veil. Wasps can\'t stand it. They like to see who they\'re being rude to.');await s.gear('hat','beeveil',false);}
    await s.pan(38,31,50);await s.say('nora','That\'s the big compass. Each bee stands on her own *letter*. Find all five, and send them back here.');await s.camBack(30);
    await s.say('august','Keith\'s in a *cup!*');await s.say('nora',['She is, actually. At the park lodge. She says it\'s her *residence*. But start with *East*. She\'s shy.','She\'s hiding in the *tulips*. *Southeast* of here, over the little bridge. Look for one that looks *back*.']);
    s.rest('beehouse',9,4,'left');s.quest('c5_bees');s.refresh();return;}
  if(!c5Past('c5_bees')){const k=c5Next();await s.say('nora',({east:'East is hiding in the *tulips*. *Southeast* of here, over the little bridge. Look for one that looks *back*.',keith:'Keith\'s at the *lodge*. That\'s the big log hall, *east* of here. She\'s moved into a trophy.',south:'South went up to the *orchard*. That\'s *northeast*, past the lodge. You\'ll hear her before you see her. You always do.',west:'West is at the *picnic*, *south* of here, by the pond. She\'s fallen in with a *bad crowd*.',north:'Only *North* is left. She went into the gray, out *west*. Try the *giant sunflower*. And she\'s the *sensible* one.'})[k]);await s.say('august',({east:'Tulips! I\'ve got *two lips!*',keith:'She\'s in a cup! She\'s *tea!*',south:'She once told me a story for *nine hours*. It was about a leaf.',west:'She said she\'s not my little bee anymore. She said it from inside a hug.',north:'She took her *nightcap*. It was *lunchtime*.'})[k]);return;}
  if(!c5Past('c5_queen')){await s.say('nora',G.quest==='c5_van'?'All five! I could kiss you, but I\'m wearing a veil. Go stand with them, in the middle of the *compass*.':G.quest==='c5_hive'?'They\'re all following you! Take them *north*, up the steps, to the *Hive*.':G.quest==='c5_dance'?'Are they in? Get them to the *dance floor*. It\'s right in the middle of the Hive.':'Listen to that! They\'re *buzzing* again! Now go see the *Queen*. She\'s at the very top of the Hive.');const w=({c5_van:['That\'s all of the... the...','*Bees*, August.','*Knees!*'],c5_hive:['Watch your... watch your...','*Step*, August.','*Sheep!*'],c5_dance:['Break a... break a...','*Leg*, August.','*Egg!*']})[G.quest]||['Give her our... our...','*Love*, August.','*Glove!*'];await s.say('august',w[0]);await s.say('nora',w[1]);await s.say('august',w[2]);return;}
  if(c5Night()){await s.say('nora',['Listen to them. Forty thousand bees, all complaining about the *line at the door*. It\'s *beautiful*.','The *barley hill?* Go *north*, up the steps, then *west*, to the very end of the path.']);return;}
  await c5Secret(s,'nora');
}
async function c5August(s){
  if(!c5Past('c5_keepers')&&G.quest!=='c5_keepers'){await s.say('august','You\'ll want to talk to Nora. I\'m more of a... of a...');await s.wait(40);await s.say('august','See? It only works if there\'s two of you.');return;}
  if(G.quest==='c5_keepers')return c5Nora(s);
  if(!c5Past('c5_queen'))return c5Nora(s);
  await c5Secret(s,'august');
}
/** Two people, thirty years, two secrets, both of them about bees. */
async function c5Secret(s,w){
  if(flag('c5_secret2')){await s.say(w,w==='nora'?(c5Over()?'Thirty-one years of jam sandwiches. I\'ve never been so happy.':'I had jam for breakfast. In front of *everybody*. Right at the window.'):(c5Over()?'I waved at a bee this morning. From behind a door. It waved back.':'She\'s known since our *wedding*. I look like a balloon in every single photo.'));return;}
  const other=w==='nora'?'august':'nora',mine='c5_sec_'+w,theirs='c5_sec_'+other;
  if(!flag(mine)){
    if(w==='nora')await s.say('nora',['Come here. Closer. Is he looking?','I can\'t *stand* honey. I never could. It\'s like eating a candle. I\'ve been hiding it in the begonias for *thirty years*.','Don\'t tell August. It\'d break his heart.']);
    else await s.say('august',['Psst. Is she looking? I\'m *allergic* to bees.','Thirty years. I swell up like a balloon. I tell her it\'s the cooking.','Don\'t tell Nora. It\'d break her heart.']);
    setFlag(mine);if(!flag(theirs))return;}
  if(flag('c5_sec_nora')&&flag('c5_sec_august')){
    const i=await s.choose(null,'You know *both* secrets now.',['Say something','Say nothing']);
    if(i!==0){await s.read('You turn a little red. Nobody notices. They\'re busy looking at each other.');return;}
    await s.read('You tell them. Both of them. At the same time. It all comes out at once.');await s.wait(40);
    await s.emote('nora','!',30);await s.emote('august','!',30);await s.wait(30);s.face('nora','august');s.face('august','nora');await s.wait(40);
    await s.say('nora','Oh, I *know*, dear. I\'ve been putting allergy medicine in your tea since the wedding.');await s.say('august','And I know about the *honey*. Who do you think waters the begonias?');
    await s.wait(40);await s.emote('august','heart',40);await s.say('august','For thirty years, we\'ve lived in...');await s.say('nora','...in *love*. Yes, dear.');await s.wait(30);await s.say('august','I was going to say *a shed*.');
    setFlag('c5_secret2');await s.say('nora','Take these. We\'ve got *so* much. It turns out *nobody\'s eating it*.');await s.give('honeynet',3);await s.give('nectar',2);return;}
  await s.say(w,w==='nora'?'Not a word to August. If he asks, I had three jars this morning.':'Not a word to Nora. If I puff up, say I\'m *proud*.');
}

// ── EAST: one tulip in a hundred ──
const C5_HIDE=[[50,43],[57,41],[47,47]];
async function c5Tulip(s,k){
  c5Beside();const T='ch05_east',[x,y]=C5_HIDE[k];
  if(k===0){await s.read(['This tulip is out of breath.','You look at the tulip. The tulip looks at a different tulip.']);await s.wait(20);}
  else if(k===1){await s.read('A tulip, holding a smaller tulip in front of its face.');await s.wait(20);await s.say(T,'...',{name:'A TULIP'});}
  if(k<2){
    setFlag('c5_tulip',k+1);s.refresh();const e=s.spawn({id:'tul',sprite:'tul',bugSprite:'ch05_east',x,y,dir:'right'});e.solid=false;await s.emote('tul','!',26);
    await s.say(T,k?'*Excuse me.*':'*Excuse me*,',{name:'A TULIP'});await s.read(k?'The tulip leaves again. It\'s a very *polite* tulip.':'says the tulip, and gets up, and leaves.');
    const[a,b]=C5_HIDE[k+1];s.sfx('whoosh');for(let i=0;i<40;i++){const t=i/39;e.px=lerp(x,a,t)*16;e.py=lerp(y,b,t)*16;e.z=Math.sin(t*Math.PI)*26;e.dir=a>x?'right':'left';e.moving=true;await s.wait(1);}s.despawn('tul');s.burst([a,b],'leaf',10,{c:'#f05c88'});
    if(k===0)await s.say('jesse',['Did that *tulip* just...','She went *east*. Don\'t run at her this time. You\'re all elbows.']);
    else await s.say('jesse','I saw her land. She\'s way over on the *west* side now, by the *canal*.');
    return;}
  await s.read('This one has its eyes shut *very* tight.');
  s.refresh();await s.wait(16);await s.say(T,['You can\'t see me.','If I can\'t see you, you can\'t see me. That\'s how it *works*.'],{name:'A TULIP'});
  await s.wait(20);s.face('jesse','player');await s.wait(26);
  await s.say('jesse','Shh. Let me.');await s.wait(20);s.sfx('step');s.face('jesse',World.player.dir);await s.read('Jesse puts both hands over their own eyes.');await s.wait(40);
  await s.say('jesse',['Oh no. Where\'d everybody *go*?','There was a field here a minute ago. I\'m *so* lost.']);await s.wait(50);
  await s.say(T,'...You\'re really bad at this.',{name:'A TULIP'});await s.say('jesse','I know. I could really use somebody who knows where things are.');await s.wait(50);
  await s.read('One eye opens. Then the other one.');s.music('memory');
  setFlag('c5_tulip',3);s.refresh();const e=s.spawn({id:'tul',sprite:'tul',bugSprite:'ch05_east',x,y,dir:'left'});e.solid=false;s.burst([x,y],'leaf',14,{c:'#f05c88'});s.sfx('buzz');await s.wait(20);
  await s.say(T,['It all went gray, and I couldn\'t hear anybody. So I hid. And then I was *too good at it*.','The big *compass* is that way. Your house is *that* way. And that\'s where the *sun* comes from.']);
  await s.wait(20);await s.say('jesse','See? I had no idea.');
  await s.wait(16);await c5Fly(s,'tul',-6);s.mapMusic();
  const i=await s.choose(null,'You look at Jesse.',['"You\'re good at that."','"Hands over the eyes?"'],{});
  await s.say('jesse',i?'It worked on *you*, when you were six.':'I used to know a kid who hid. You had to act stupid. I\'m a *natural*.');
  await c5Home(s,'c5_f_east');
}
// ── KEITH: the contest does this one (safari.js). This is only for when it isn't there. ──
async function c5Cup(s){
  if(c5Contest()){await s.read('A little brass plate: *THE GREAT BUG-OFF. FIRST PRIZE.* It should be in the lodge.');return;}
  if(flag('c5_bee_drama')){await s.read('An empty cup. It smells like *scarf*.');return;}
  await s.say('ch05_keith',['Leave me. I live in a *cup* now. It\'s the only thing in this meadow that\'s my size.','I will come out for a *competitor*.']);
  await s.say('jesse','Fine. Race you to the canal, Keith.');await s.wait(30);await s.say('ch05_keith','...I *accept*.');await c5Home(s,'c5_bee_drama');
}

// ── SOUTH: a hostage situation, in reverse ──
async function c5Orchard(s){
  const D='ch05_douglas',O='ch05_south';
  if(!c5R('c5_bees'))return s.read('A spider and a bee, up a tree. The bee is *talking*. The spider looks very tired.');
  if(flag('c5_f_south')){await s.say(D,c5Over()?['She comes over on Wednesdays. We\'re up to *leaf seven*.','I bought a second cushion.']:c5Past('c5_queen')?'She came back to finish the story! I baked a *cake*. I don\'t have an oven. I did it anyway.':'...Did she say anything? About the fourth leaf? Only if it comes up.');return;}
  c5Beside();if(!flag('c5_doug')){
    s.bars(true);s.pan(55,13,30);await s.say(O,['...and *another* thing about clover is, people say it\'s got four leaves, but *I* say...','and this is what I said to the *leaf*...']);
    s.face(D,'player');await s.wait(30);await s.say(D,'Please. *Please* take her.');await s.emote('jesse','?',30);
    await s.say(D,['It\'s not even my web. I\'m a *crab spider*. We don\'t do webs. I\'m just *renting* it.','Two weeks in a quiet orchard, they said. *Quiet!*']);
    await s.say(O,'He cries so *beautifully!*');
    await s.say(D,['She\'s been talking since *Tuesday*. I haven\'t eaten. She never stops to *breathe*.']);
    await s.say('jesse','So let her go.');await s.wait(20);
    await s.say(D,['I can\'t just let her *go*. I\'m a spider. The other spiders would hear about it.','It has to look like there was a *struggle*.']);setFlag('c5_doug');s.bars(false);await s.camBack(20);}
  else await s.say(D,'She\'s moved on to *hedges*. I\'m begging you.');
  const i=await s.choose(D,'So, would you mind? Just a *small* fight? For the neighbors?',['"Okay. How loud?"','"Give me a minute."'],{cancel:1});
  if(i===1){await s.say(O,'Ooh, take your time! We\'re only on *leaf two!*');return;}
  await s.battle({name:'DOUGLAS',sprite:'bug:crabspider',who:D,team:[['crabspider',22],['housefly',22,{nick:'LEFTOVERS'}],['crabspider',23,{nick:'DOUGLAS'}]],bg:'meadow',music:'trainer',money:320,intro:'*GRR!* (Was that okay? Was that too much?)',lose:'OH NO. MY *LUNCH*.',
    events:[{when:'hp',below:.5,once:true,do:async ui=>{await ui.say(O,'You\'re doing *so* well, Douglas! Keep your elbows in! All eight!');}}]});
  s.bars(true);await s.pan(55,13,20);await s.say(D,'*OH NO. I AM BEATEN. THERE GOES MY LUNCH, EVERYBODY.*');await s.wait(30);await s.say(D,'(Thank you.)');
  await s.say(O,'Am I *going?* But I wasn\'t finished! I didn\'t get to the part where the *leaf*...');s.hide('c5south');
  const e=World.ent('c5south');s.sfx('swing');if(e){e.hidden=false;for(let i=0;i<50;i++){e.z=(e.z||0)+1+i*.1;e.px-=1.6;await s.wait(1);}e.hidden=true;}
  await s.read('She talks the whole way back to the *compass*.');await s.wait(60);s.music(null);
  await s.say(D,'*Listen* to that.');await s.wait(100);await s.say(D,'Nothing. Not a thing.');await s.wait(110);await s.emote(D,'...',50);await s.wait(40);
  s.jump(D,3);s.sfx('hop');await s.say(D,'...*What about the leaf?!*',{mood:'shock'});await s.wait(20);s.mapMusic();
  await s.read('Douglas gives you some nets he isn\'t using. He looks at the hole in the web for a while.');await s.give('honeynet',2);await s.camBack(20);s.bars(false);await c5Home(s,'c5_f_south');
}

// ── WEST: she's not a bee, she's NEVER been a bee ──
async function c5Wasps(s){
  const W='ch05_west',P='ch05_pauline';
  if(!c5R('c5_bees'))return s.say(P,'This is *our* blanket. Buzz off.');
  if(flag('c5_f_west'))return;
  c5Beside();s.bars(true);s.face('player',W);
  if(!flag('c5_wasp1')){
    await s.say('c5sp','*Hey.* This blanket\'s *taken*. We\'re the *YELLOW JACKETS*.',{name:'SPIKE',pic:'bug:yellowjacket'});await s.say('c5ne','We\'re called that because of the *jackets*.',{name:'NEEDLE',pic:'bug:yellowjacket'});
    s.jump(W,2.4);await s.say(W,'Yeah! And I\'m *STING!* I\'m a *wasp!* I\'ve ALWAYS been a wasp!');await s.wait(40);
    await s.say('jesse','You\'ve got pollen on your legs.');await s.wait(30);await s.say(W,'That\'s *crime dust*.');await s.wait(40);
    await s.say('jesse','And that mustache is jam.');await s.say(W,'It\'s a *tattoo!*');await s.say('c5sp','Enough! Get \'em, Needle!',{name:'SPIKE',pic:'bug:yellowjacket'});
    await s.battle({name:'SPIKE & NEEDLE',sprite:'bug:yellowjacket',sprite2:'bug:yellowjacket',team:[['yellowjacket',23,{nick:'SPIKE'}],['yellowjacket',23,{nick:'NEEDLE'}]],bg:'meadow',music:'trainer',money:340,intro:'Say goodbye to your *muffins!*',lose:'Ow! *Ow!* Not the *jackets!*'});
    setFlag('c5_wasp1');await s.say('c5sp','Needle! You said you were the *tough* one!',{name:'SPIKE',pic:'bug:yellowjacket'});await s.say('c5ne','I said I was the *neat* one.',{name:'NEEDLE',pic:'bug:yellowjacket'});s.heal();await s.read('Jesse finds you a muffin under a napkin. Your bugs share the *crumbs*.');await s.wait(20);s.shake(2,14);s.sfx('slam');}
  await s.say(P,flag('c5_paul')?'Back again. You\'ve got some *sting* in you, I\'ll say that.':['Who\'s picking on my *girls?*','...Oh, it\'s a *person*. I\'ll be quick, then. I\'ve got a pie getting cold.']);setFlag('c5_paul');
  await s.battle({name:'BIG PAULINE',sprite:'bug:hornet',who:P,team:[['velvetant',22],['yellowjacket',22],['hornet',24]],bg:'meadow',music:'boss',boss:true,money:480,intro:'I was *hall monitor* at wasp school. Nobody was ever late *twice*.',lose:'Hah. *Good*. That\'s the most fun I\'ve had at *lunch* in years.',
    events:[{when:'hp',index:2,below:.5,once:true,do:async ui=>{await ui.say(W,'You can do it, Pauline! *HUG THEM!*');await ui.wait(20);await ui.say(P,'...Hug?');}}]});
  await s.wait(20);s.face(P,W);await s.say(P,'Come here, Sting. Turn around.');await s.wait(40);await s.say(P,'...Is she *fluffy?*');s.face(W,'right');await s.say(W,'*No!*');await s.say('c5sp','She does keep hugging us, Pauline.',{name:'SPIKE',pic:'bug:yellowjacket'});await s.say(W,'Those were *choke holds!*');
  await s.wait(40);await s.say(P,'They were *good* hugs. That\'s not the point.');await s.wait(20);
  await s.say(P,['Does your *mom* know where you are?']);await s.wait(50);await s.say(W,'...She has forty thousand of us. She won\'t even *notice*.');await s.wait(40);
  await s.say(P,['Kid. My mom had *six* thousand. I came home late *once*.','She took the whole *woods* apart, looking for me. Go home.']);await s.wait(40);
  await s.say(W,'...Can I keep the jacket?');await s.say(P,'You can keep the jacket.');await s.emote(W,'heart',40);
  await s.say(W,'I\'m still *Sting*. It\'s just West on the *paperwork*.');
  s.sfx('buzz');await c5Fly(s,W,5);await s.wait(20);
  await s.say(P,['Girls. Put the lady\'s pie back.','*Both* halves, Needle.']);await s.fadeOut(16);await s.wait(10);
  setFlag('c5_f_west');s.refresh();await s.wait(10);await s.fadeIn(16);s.bars(false);
  if(World.ent('ch05_plum')){await s.say('ch05_plum','They folded the *napkins*. Into *swans*. Sit down. You\'ve earned some *pie*.');s.heal();await s.read('Your bugs eat theirs off a *saucer*. She gives you the basket, too.');await s.give('picnic',1);}
  await c5Home(s,'c5_f_west');
}

// ── NORTH: charades, at the end of the world ──
/** They really do it, too. */
async function c5Mime(s,t,act){const j=World.ent('jesse');if(j&&act&&!(typeof Test!=='undefined'&&Test.fast)){const d=j.dir,n=act==='tiptoe'?64:52;for(let i=0;i<n;i++){if(act==='tiptoe'){j.z=Math.abs(Math.sin(i*.2))*3;j.dir=(i>>4)&1?'left':'right';}else{j.z=Math.abs(Math.sin(i*.48))*7;j.dir=DIRN[(i>>2)%4];}await s.wait(1);}j.z=0;j.dir=d;await s.wait(10);}await s.read(t);}
async function c5Grey(s){
  if(flag('c5_grey1'))return;setFlag('c5_grey1');c5Beside();
  s.bars(true);s.music(null);await s.wait(30);s.face('jesse','player');s.face('player','jesse');await s.wait(20);
  await s.say('jesse','...');await s.wait(20);await s.say('jesse','... ... *...!*');await s.wait(16);await s.read('Jesse is shouting. You can tell by the arms.');await s.wait(30);
  await s.read(['There isn\'t any sound in here. Not theirs. Not yours. Not your *feet*.']);await s.wait(30);await s.read('Jesse holds up one finger. Then two fingers. Then points at their ear.');
  const i=await s.choose(null,'It\'s charades.',['"Two words. Sounds like..."','"One bee, two bees, ear."'],{});await s.read('You say it out loud. No sound comes out.');await s.emote('jesse',i?'sweat':'heart',36);if(c5Found()===4)await s.read('Jesse points *west*. There\'s a sunflower over there as big as a *house*.');s.bars(false);
}
async function c5Giant(s){
  if(flag('c5_bloom')){await s.read(c5Over()?'It has turned to face your house. It\'s supposed to face the *sun*.':['It\'s the tallest thing in the meadow, and it follows you around with its whole head.','In the middle, the seeds go around and around in a spiral. You could look at that for *hours*.']);return;}
  if(!c5R('c5_bees')){await s.read('A sunflower as big as a house. It\'s hanging its head.');return;}
  if(!flag('c5_grey1'))await c5Grey(s);
  if(c5Found()<4){const n=4-c5Found();await s.read(['Up in the flower, in a nightcap, a small bee is asleep. You shout. No sound comes out.',`Jesse points back *east*, and holds up *${n}* finger${n>1?'s':''}. The other ${n>1?n+' bees':'bee'} first, then this one.`]);return;}
  if(G.companion!=='jesse')s.companion('jesse');c5Beside();s.bars(true);
  if(!flag('c5_char')){
    await s.read(['Up in the flower, in a nightcap, there\'s a small bee, fast asleep.','You call her name. You can\'t even hear yourself do it.']);await s.wait(20);s.face('player','jesse');s.face('jesse','player');
    await c5Mime(s,'Jesse points at the bee. Jesse *tiptoes* in place. Jesse puts a finger to their lips.','tiptoe');
    for(;;){const i=await s.choose(null,'What are they saying?',['The bee needs new shoes','Don\'t wake her suddenly','The bee is a burglar'],{});if(i===1){s.sfx('timing_good');await s.emote('jesse','star',36);await s.read('Jesse gives you a very small round of applause. You can\'t hear that either.');break;}s.sfx('deny');await s.emote('jesse',i?'anger':'sweat',30);await c5Mime(s,i?'Jesse shakes their head. Jesse does *tiptoe* again, bigger, with knees.':'Jesse looks at their shoes. Jesse looks at you. Jesse does it again, *slower*.','tiptoe');}
    await s.read('So you both sit down, and wait for her to wake up.');await s.wait(30);
    // the only honest thing anybody says all day
    s.face('jesse','down');s.face('player','down');await s.wait(90);
    const jj=World.ent('jesse'),me=World.player,jx=jj?jj.x:me.x+1,jy=jj?jj.y:me.y;if(jj){s.pan(13,30,90);await s.walk('jesse',[15,29],{speed:20,ghost:true});}s.face('jesse','up');s.face('player','jesse');await s.wait(50);
    await s.read(['After a while Jesse gets up, and goes and looks at the field.','They\'ve got their *back* to you.']);await s.wait(50);
    const hush=(n,w)=>s.say('jesse',Array(n).fill('...').join(' '),{pic:null,name:'JESSE'}).then(()=>s.wait(w));
    await hush(3,50);await s.emote('jesse','...',60);await hush(6,60);
    await s.read('They\'re *talking*. You can see it in their shoulders. It\'s a long one.');await s.wait(40);
    s.face('jesse','player');await s.wait(50);const k=await s.choose(null,'Jesse looks back at you.',['(point at your ears, shake your head)','(thumbs up)'],{});await s.wait(40);
    if(k===0){if(jj&&!(typeof Test!=='undefined'&&Test.fast))for(let i=0;i<32;i++){jj.z=-Math.abs(Math.sin(i*.2))*2;await s.wait(1);}if(jj)jj.z=0;await s.read('Jesse *nods*. Then they turn back around, and keep going.');}else await s.read('Jesse looks at your thumb for a while. Then they turn back around, and keep going.');
    s.face('jesse','up');await s.wait(60);await hush(4,90);await hush(2,130);await hush(1,90);
    if(jj)await s.walk('jesse',[jx,jy],{speed:16,ghost:true});await s.camBack(30);s.face('jesse','player');s.face('player','jesse');await s.wait(40);await s.read('Then they come back, and rub their nose, and it\'s just Jesse again.');setFlag('c5_unsaid');setFlag('c5_char');await s.wait(20);}
  s.face('player','jesse');await s.emote('jesse','!',30);
  await c5Mime(s,'Jesse flaps both arms. Jesse points *past* you. Jesse makes a terrible face.','flap');
  for(;;){const i=await s.choose(null,'What are they saying?',['You\'d like to be a chicken','I have beautiful ears','There\'s something behind me'],{});if(i===2)break;s.sfx('deny');await s.emote('jesse','anger',26);await c5Mime(s,'Jesse flaps *harder*. Jesse points with their whole body.','flap');}
  s.face('player','left');const p=World.player;s.shake(1,40);const e=s.spawn({id:'null5',sprite:'x',bugSprite:'nullmoth',x:p.x-3,y:p.y,dir:'right'});e.z=60;for(let i=0;i<40;i++){e.z=60*(1-i/39);await s.wait(1);}await s.emote('player','!',30);
  const tag=World.ent('jesse');s.flash('#000',10);
  await s.battle({name:'THE NOTHING',sprite:'bug:nullmoth',team:[['quietmite',21],['quietmite',21],['nullmoth',23]],bg:'quiet',music:'quiet',boss:true,money:0,intro:'...',lose:'...',
    events:[{when:'start',do:async ui=>{await ui.say(null,'Jesse is holding up a sandwich wrapper. It says *YOU GOT THIS!*');}},{when:'hp',index:2,below:.55,once:true,do:async ui=>{await ui.say(null,'Jesse turns the wrapper around. The other side says *DUCK!*');}}]});
  s.despawn('null5');await s.wait(60);
  // and then somebody turns over
  await s.read('(...zzz... mm.)');await s.wait(30);s.sfx('buzz',{vol:.4});await s.wait(50);await s.say('ch05_north','Is it *morning?*');await s.wait(40);
  await s.emote('jesse','!',30);await s.say('jesse','I *heard* that.');await s.say('jesse','I heard *me!*');s.sfx('buzz');await s.say('ch05_north','*Bzz.*');
  const HX=12.5*16,HY=26*16;s.pan(13,27,40);setFlag('c5_bloom');World.quietTo=0;CH5.hole=[HX,HY,4];s.sfx('bloom');s.flash('#fff8d8',24);s.refresh();s.hum&&s.hum(0);
  await s.wait(4);const fast=typeof Test!=='undefined'&&Test.fast;for(let r=4;r<430;r+=fast?60:2.6){CH5.hole=[HX,HY,r];if(!fast&&Math.floor(r)%5<2){const a=rnd(TAU5),q=Math.min(r,120);World.burst(HX+Math.cos(a)*q,HY+Math.sin(a)*q*.8,pick(['leaf','spark','note']),3,{c:pick(['#f8d048','#f06080','#70d0f8','#90e060','#fff'])});}await s.wait(1);}CH5.hole=0;CH5.mask=null;
  await s.bloom();s.mapMusic();await s.wait(40);
  await s.say('ch05_north',['I dreamed everybody stopped asking me the *way*.','It was *awful*.']);await s.wait(20);await s.camBack(30);
  await s.choose(null,'You ask her.',['"Which way\'s north?"'],{});await s.say('ch05_north','That way.');await s.read('She doesn\'t even look.');
  const n=s.spawn({id:'nn',sprite:'x',bugSprite:'ch05_north',x:12,y:27,dir:'right'});n.solid=false;n.z=40;await c5Fly(s,'nn',7);
  await s.wait(20);s.face('player','jesse');s.face('jesse','player');const i=await s.choose(null,'',['"What did you say, back there?"','"You were talking."'],{});await s.wait(30);
  await s.say('jesse','When?');await s.wait(60);await s.say('jesse','Oh. I said you\'ve got honey on your face.');await s.wait(40);await s.read('You check. There isn\'t any.');s.bars(false);await c5Home(s,'c5_f_north');
}
const TAU5=Math.PI*2;

// ── the five, on their letters, not getting on ──
const C5_SPOT={ch05_north:[38,27],ch05_south:[38,34],ch05_east:[43,31],ch05_west:[33,31],ch05_keith:[34,28]};
async function c5KidTalk(s,id){
  const n=c5Found(),after=c5Past('c5_queen');
  const L={ch05_east:after?'I waved at the *mailman*. He waved back. I only hid a little.':n<3?'I\'m standing on my letter. Everybody can *see* me here. It\'s very... *big*.':'If I stand very still, South forgets I\'m here.',
    ch05_keith:after?'I do the *announcements* now. I\'m wasted on it.':n<3?'You may look. No *photos*.':n<4?'They put me next to *South*. She has not stopped talking. My mother will hear about this. She\'s the *Queen*.':'They put me next to a *wasp*. My mother will hear about this. She hears about everything. She\'s the *Queen*.',
    ch05_south:after?'I told Douglas the end! He cried! He said *do it again!*':n<5?'...so then the *second* hedge says to the *first* hedge...':'North\'s got a *nightcap*. I have *so* much to say about it.',
    ch05_west:after?'Pauline\'s coming to dinner. Mom\'s hiding the *pie*.':'I\'m not *standing* on it. I\'m *guarding* it. From bees.',
    ch05_north:after?'North. North. *North*. I like it when people ask.':'Stand in the *middle*, please. Then we go *north*, to the Hive. It\'s been north the whole time.'};
  await s.say(id,L[id]);
}
async function c5Van(s){
  if(G.quest!=='c5_van')return;const W=World,first=!flag('c5_van1');
  s.bars(true);s.music(null);W.path=null;const near=(id,x,y)=>s.walk(id,[x,y],{speed:9});
  if(!W.ent('jesse'))s.companion('jesse');
  await s.walk('player',[39,32],{speed:12});s.face('player','right');const J=W.ent('jesse');if(J){W.place(J,38,32);J.dir='right';}
  if(first){
    s.face('player','up');await s.say('ch05_keith',['Ah. An *audience*.']);await s.say('ch05_west','I\'m not with them.');await s.say('ch05_south','*Yes* you are, you\'ve got the same *legs!*');await s.say('ch05_north','Hive\'s that way.');await s.say('ch05_east','...Somebody\'s coming.');
    await s.wait(20);s.sfx('honk');await s.wait(30);}
  const v=s.spawn({id:'van',sprite:'ch05van',x:59,y:31,dir:'left'});v.solid=false;s.face('player','right');if(J)J.dir='right';s.music('swatco');await s.walk('van','l14',{speed:5});s.shake(2,10);s.sfx('slam');await s.wait(10);
  s.spawn({id:'c5d',sprite:'deet',x:44,y:32,dir:'left'});s.spawn({id:'c5l',sprite:'nella',x:44,y:33,dir:'left'});s.sfx('door');await s.wait(10);await s.all(s.walk('c5d','l3',{speed:12}),s.walk('c5l','l3',{speed:12}));
  if(first){
    await s.say('deet',['Afternoon! *SWATCO Pest Solutions*. We got a report of...'],{who:'c5d'});await s.say('nella','Five bees, Deet. They\'re just *there*. On *letters*.');
    await s.wait(20);await s.say('deet','That is the *easiest* job we\'ve ever had.');await s.say('nella','We could go get *lunch*.');
    await s.wait(10);s.sfx('ding');await s.wait(20);s.sfx('ding');s.face('c5l','right');s.face('c5d','right');await s.wait(16);
    await s.say('deet','What\'s the dish on the *van* doing?');await s.say('nella','It\'s not pointing at the bees.');await s.wait(16);s.face('c5l','left');s.face('c5d','left');await s.wait(30);
    await s.say('nella','It\'s pointing at the kid\'s *bag*.');s.face('jesse','player');await s.wait(20);
    await s.read('In your bag, something small rolls itself up.');await s.wait(30);s.sfx('ding');s.sfx('ding',{pitch:1.4});
    await s.say('deet',['It just went around *twice*, Nella.','What did the boss say to do if it goes around twice?']);await s.say('nella','*Take it, and don\'t ask.*');await s.say('deet','What do we do if it only goes around *once?*');await s.say('nella','Same, but we can ask.');
    setFlag('c5_van1');}
  else await s.say('deet','You again! Good. We never got our *lunch*.');
  if(J){s.sfx('step');await s.walk('jesse',[40,32],{speed:10,ghost:true});s.face('jesse','right');}
  await s.wait(30);await s.say('jesse',first?'No.':'Still no.');await s.wait(40);
  if(first)await s.say('deet','...Is that it? People usually make a *speech*.');
  await s.battle({name:'DEET',name2:'NELLA',sprite:'deet',sprite2:'nella',who:'deet',team:[['stinkbug',23],['housefly',23],['cockroach',24],['mosquitoad',24]],bg:'meadow',music:'swatbattle',money:900,boss:true,intro:'Two of you, two of us. That\'s *fair*. We hate that.',lose:'Fall back! Fall *back!* To the *van!*',
    ally:{name:'JESSE',sprite:'jesse',bug:['hornet',25]},
    events:[{when:'start',do:async ui=>{await ui.say('jesse','I\'ll take the *short* one.');await ui.say('nella','We\'re the same *height!*');}},{when:'faint',index:1,once:true,do:async ui=>{await ui.say('deet','That was my *good* fly!');}}]});
  await s.all(s.walk('c5d',[44,32],{speed:7}),s.walk('c5l',[44,33],{speed:7}));s.despawn('c5d');s.sfx('door');await s.wait(16);s.despawn('c5l');s.sfx('door');v.rock=true;await s.wait(70);v.rock=false;await s.wait(40);
  await s.say('nella','Well? *Drive*.',{pic:null});await s.wait(20);await s.say('deet','I\'m in the *passenger* seat.',{pic:null});await s.say('nella','*I\'m* in the passenger seat.',{pic:null});await s.wait(50);
  await s.say('deet','...I thought *you* drove.',{pic:null});await s.wait(40);await s.say('nella','Then who drove *here?*',{pic:null});await s.wait(80);
  s.sfx('honk');v.dir='right';await s.wait(10);await s.walk('van','r16',{speed:3});s.despawn('van');s.music(null);await s.wait(50);
  if(J)s.face('jesse','player');s.face('player','jesse');await s.say('jesse','They\'re idiots.');await s.wait(60);s.face('jesse','down');
  await s.say('jesse',['That *dish* wasn\'t pointing at the bees.','It was pointing at *him*.']);await s.wait(30);
  await s.read('You open the bag. A pillbug looks up at you, and then goes back to his potato peel.');await s.wait(20);await s.say('jesse','He\'s just a pillbug.');await s.wait(50);await s.say('jesse','...He\'s *just* a pillbug.');await s.wait(40);
  s.sfx('buzz');await s.say('ch05_north',['*North*, please, everybody. Up the steps, to the *Hive*.','You go first. We\'ll follow *you*.']);s.mapMusic();const P=World.player;await s.all(...C5_KIDS.map(async([id],i)=>{await s.wait(i*7);await s.walk(id,[P.x,P.y],{speed:5,ghost:true});s.hide(id);}));CH5.trail=null;s.quest('c5_hive');s.refresh();s.bars(false);
}
async function c5Door(s){
  if(G.quest!=='c5_hive')return;s.bars(true);c5Beside();const J=World.ent('jesse');s.face('jesse','up');await s.wait(20);
  await s.say('jesse','This is as far as I go. I\'ll wait out here.');await s.wait(16);const i=await s.choose(null,'',['"Come in with me."','"Scared of bees?"'],{});
  await s.say('jesse',i?'I\'ve got a hornet called *Gravy*. No.':'Can\'t. Allergic to... wallpaper.');await s.wait(40);
  await s.say('jesse',['Queens look right *through* you. Everybody knows that. It\'s rude.','Go on. Get those five to the *dance floor*. It\'s right in the middle.']);
  const x=J?J.x:37,y=J?J.y:10;setFlag('c5_hive_ok');setFlag('c5_jx',x>38?41:35);s.companion(null);s.quest('c5_dance');s.refresh();const j=World.ent('c5_jesse2');if(j){World.place(j,x===38?37:x,y);await s.walk('c5_jesse2',[j.x>38?41:35,10],{speed:16});s.face('c5_jesse2','down');}
  await s.wait(10);await s.read('Jesse finds a flower to look at. They look at it *very* hard.');s.bars(false);
}
async function c5Jesse2(s){await s.say('jesse',G.quest==='c5_job'?['They\'re *humming* again. I can feel it in my shoes.','You need a *uniform?* In the *coat room?* ...Go. Go put it on. I have to *see* this.']:c5Past('c5_dance')?['Is that a *jacket?* Does it say BRENDA?','No. No, it looks *great*. I\'m not laughing. This is just my face.']:'Go *on*. In the door, and straight up to the *dance floor*. I\'m busy. This flower isn\'t going to look at itself.');}
/** What they left. */
defObj('ch05_note',{w:1,h:1,solid:false,size:[16,14],art(p){p.poly([[3,6],[12,4],[14,11],[5,13]],'#f8f4e4');p.line(5,8,11,7,'#8890b0');p.line(6,10,10,9,'#8890b0');p.ball(8,6,3.4,2.6,'#8c94a4');p.outline();}});
async function c5Note(s){
  if(flag('c5_note'))return;setFlag('c5_note');s.bars(true);await s.wait(30);s.face('player',flag('c5_jx')>38?'right':'left');await s.read('There\'s nobody by the flower.');await s.wait(20);
  await s.read(['There\'s a piece of paper under a rock.','*"Had to go sit by your bed. Habit. Then I remembered you weren\'t in it."*']);await s.wait(30);await s.read(['*"The peel is for HIM, not you.*','*- J. (Just me today.)"*']);await s.wait(40);s.sfx('item');await s.read('It\'s a very good piece of potato peel. The bag rustles.');await s.give('berry',2);s.bars(false);
}

// ══ AFTER DARK ════════════════════════════════════════════════
CH5.ship=null;
async function c5Eat(s){
  if(G.quest!=='c5_night')return;s.bars(true);World.path=null;
  await s.walk('player',[12,9],{speed:18});s.face('player','down');await s.wait(40);
  await s.read(['The barley\'s been flattened in rings. You\'re standing in the middle.','Nobody\'s around. Just the Hive, far away, humming in its sleep.']);
  const i=await s.choose(null,'The jar of *mad honey* is warm.',['Open it','Not yet'],{cancel:1});if(i!==0){await s.walk('player','d5',{speed:14});s.bars(false);return;}
  s.sfx('open');await s.wait(20);s.music(null);await s.read('It smells like the inside of a thunderstorm.');s.sfx('eat');await s.wait(30);await s.read(['It tastes like caramel.','Then smoke. Then *Tuesday*. Then a *color*.']);await s.wait(60);
  await s.scene('ch05_trip',{});
  // the lights go out, and two very large ones don't come on
  await s.fadeOut(1,'#000');const st=s.spawn({id:'c5st',sprite:'alien_cmd',x:12,y:6,dir:'down'});st.def={id:'c5st',light:{r:36,c:'#b0ffe4'}};s.face('player','down');s.music('aliens');World.draw();await s.fadeIn(50);await s.wait(40);
  await s.say('stranger',['Child.']);await s.wait(16);const pj=World.player;s.sfx('hop');for(let i=0;i<14;i++){pj.z=Math.sin(i/13*Math.PI)*9;await s.wait(1);}pj.z=0;s.face('player','up');await s.wait(30);await s.say('stranger','I have always been here.');await s.wait(40);await s.say('stranger',['You simply lacked the eyes to *see* me.']);await s.wait(50);
  s.sfx('slam');s.shake(3,12);await s.wait(20);await s.read('In the barley behind him, something large and metal falls over.');await s.wait(40);await s.emote('c5st','sweat',50);await s.wait(20);
  await s.say('stranger','That was the wind.');await s.wait(40);const k=await s.choose(null,'You look up at him.',['"You\'ve got barley on you."','"Are those your real eyes?"','"Was it *you* who flattened this?"'],{});
  await s.say('stranger',['It is part of the *ceremony*.','They are all my real eyes. Both of them.','The barley... *knelt*.'][k]);await s.wait(30);
  await s.say('stranger',['For a long age we have watched your world, in *silence*, and in *wisdom*.','Tonight, a door is open. Will you...']);await s.wait(20);s.sfx('ding');await s.say('stranger','...one moment.');s.face('c5st','right');await s.wait(40);await s.say('stranger','*(I\'m doing it now. I\'m doing it NOW. Yes. With the voice.)*');s.face('c5st','down');await s.wait(50);
  await s.say('stranger','...Will you *come?*');const y=await s.choose(null,'High over your head, something very *big* clears its throat.',['"Yes."','"Will I be back by morning?"'],{});if(y)await s.say('stranger',['*Time*, child, is a river.']),await s.wait(30),await s.say('stranger','...Probably.');
  // the ship
  s.music('ship');s.sfx('hum');CH5.ship={t:0,k:0,b:0};s.shake(2,90);World.panTo?World.panTo(12,6,60):0;for(let i=0;i<100;i++){CH5.ship.k=ease.inOut(Math.min(1,(i+1)/100));await s.wait(1);}CH5.ship.k=1;s.sfx('light');for(let i=0;i<30;i++){CH5.ship.b=(i+1)/30;await s.wait(1);}
  if(World.ent('ch05_orla')){}await s.wait(20);await s.read('Your *hair* floats up first.');const p=World.player,q=World.ent('c5st');s.sfx('warp');const up=[p,q,...(World.tail||[])].filter(Boolean);for(let i=0;i<110;i++){up.forEach((e,j)=>{e.z=Math.max(0,i-j*7)*(.6+i*.006);if(e.z>8)e.dir=DIRN[(i>>3)%4];if(e.z>e.py-72)e.hidden=true;});await s.wait(1);if(typeof Test!=='undefined'&&Test.fast)break;}
  await s.fadeOut(40,'#fff');CH5.ship=null;up.forEach(e=>{e.z=0;e.hidden=false;});s.take('madhoney');setFlag('c5_done');setFlag('c5_dusk');s.quest('c6');s.bars(false);
}

/** Up. Kept apart from the scene, so a save made in the white still ends up aboard. */
async function c5Up(s){if(!MAPS.ship)return s.fadeIn(20);await s.warp('ship','start','up','white');}

// ══ THE MAP ═══════════════════════════════════════════════════
const c5Gone='c5_bloom';
const C5_SUNS=[];for(const[x0,x1,y]of[[3,8,21],[3,8,23],[3,7,25],[3,7,27],[13,18,33],[12,18,35],[12,18,37],[3,6,33],[3,6,35],[3,6,37],[3,18,42],[4,18,44]])for(let x=x0;x<=x1;x+=2)C5_SUNS.push([x+(y>>1&1),y]);
const C5_ROWS=[[40,'#f05068'],[42,'#f8c838'],[44,'#f088c0'],[46,'#f8f4f0'],[48,'#a468e0'],[50,'#f87848']];
const C5_TULIPS=[];C5_ROWS.forEach(([y,c],r)=>{for(let x=47;x<=59;x++){if(x===53)continue;if(y>=48&&x>=55)continue;C5_TULIPS.push(['tulip',x,y,{color:c}]);}});
const c5Bq=()=>G.quest==='c5_bees';
const c5Say=(id,f)=>async s=>{const t=f();await s.say(id,t);};
defMap('hivemeadow',{
  name:'HIVE MEADOW',legend:{'A':{t:'grass',obj:'tree',o:{like:'honey'}}},theme:'ch05_gold',bg:'meadow',start:[60,31],startDir:'left',fastTravel:[41,34],
  music:()=>c5Night()?'night':!flag('c5_arr')?null:c5Past('c5_dance')?'hive':'mosswick',
  weather:()=>c5Night()?'fireflies':'pollen clouds',light:()=>c5Night()?'night':'day',
  gates:{east:[61,31],hive:[38,9],park:[55,29],house:[32,23],jar:[45,23],barley:[14,14],west:[25,30]},
  rows:[
    'TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT',
    'TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT',
    'TTT.TT.....TT.TT..TTT....TT.TT..TT..T..T.T...TT*....^T.T**T.T*TT',
    'TT........,,,,,,*.........t^............*........^..^.........TT',
    'TT......,,,,,,,,,......A...^.....................^.*^.........TT',
    'TT....,,,.....*.,,,*......*^.............*...t...^..^........oTT',
    'TT..,,,,,.......,,,,.......^..*............*.....^..^.........TT',
    'TT..,,,,,.......,,,,,o..A..^....*................^..^.........TT',
    'TT.,,,,,,.......,,,,,,.....^...---------------...^..^........TTT',
    'TTT,,,,,,.......,,,,,,.....^...---------------...^..^........TTT',
    'TT.,,,,,,*......,,,,,,.....^...---------------...^..^..*.....TTT',
    'TTT,,,,,,.......,,,,,..A...^^^^^^^^^^===^^^^^^^^^^..^.........TT',
    'TTT.,,,,,,,,==,,,..........^^^^^^^^^^===^^^^^^^^^^..^..,,.....TT',
    'TTT..,,,,,,,==,,,........*........***===**..........,,,,,,...TTT',
    'TTT...,,,,,,====================================....,,,,,,,..tTT',
    'TT.....*....====================================*...,,,,,,*...TT',
    'TTT.................==..*..........**===**......*...^.t,,.....TT',
    'TT^^^^^....^^^^^^^^^==^^^^^^^^^^^^^^^===^^^^^^^^^^^^^.........TT',
    'TT^^^^^vvvv^^^^^^^^^==^^^^^^^^^^^^^^^===^^^^^^^^^^^^^*.......TTT',
    'TT.................*==.............**===**....................TT',
    'TT..........,,.t....==..,,,,.......**===**.......========....TTT',
    'TT..*....,,,,,,.....==..,,,,,,.....**===**.......========....TTT',
    'TT.....t.,,,,,,,....==..,,,,,......**===**.......==...*.......TT',
    'TT.*.....,,,,,,.....==............***===**.......==....*.....TTT',
    'TTT.......,,.,,.....==...t...======================...........TT',
    'TT...*..............==.......======================..........TTT',
    'TT..................==..........=-----------=....==..........TTT',
    'TT*.................==.........=-------------=...==.......*...TT',
    'TT..................==.........=-------------=...==.*...........',
    'TTT.................==.......*=---------------=..==.............',
    'TT......=======================---------------==================',
    'TT.*....======================-----------------=================',
    'TT....*.==......*...==........=---------------==================',
    'TTT.*..t==..........==........=---------------=...==............',
    'TTT.....==..........==..*.*....=-------------=....==.......*..TT',
    'TTT.....==..*......*==....o....=-------------=....==..........TT',
    'TTT...*.==......o.*.==...*........--------~~~~~~~~bb~~~~~~~~~~~~',
    'TT......==...**.....==*........,,,,=======~~~~~~~~bb~~~~~~~~~~~~',
    'TT*.....==============.....*..,,,,,,.==.**~~.=================TT',
    'TT......==============.......,,,,,,,.==...~~.=================TT',
    'TTT.*.................*......,,,,....==...~~.=..*............=TT',
    'TT..........*..............*....*....==.*.~~.=.........*.....=TT',
    'TT........*....t.....................==...~~.=...............=TT',
    'TT...............,,,.*........=========...~~.=..*............=TT',
    'TTT..........,,,,,,,,.:::~~...=========...~~.=...............=TT',
    'TT..........t,,,,,,,:::::~~~~~..*.*.......~~.=...........*...=TT',
    'TT........t..,,,,,,:::::~~~~~~~...........~~.=............*..=TT',
    'TT.........t.,,,,,::::::~~~~~~~....*......~~*=...............=TT',
    'TTT...........,,,,:::::~~~~~~~~....*......~~*=...........*...=TT',
    'TTT.......t.*....,:::::~~~~~~~~...*.......~~.=*..............=TT',
    'TT...........*.....::::~~~~~~~~........*..~~.=........*......=TT',
    'TTT..................:::~~~~~~~~~~~~~~~~~~~~.=*..............=TT',
    'TT.*.........*........~~~.*~~.~~~~~~~~~~~~~~.=================TT',
    'TT.TTTT.......T..T..*T...TTT.*..T...TT.*.T.*..TT..T.T..T.*..TTTT',
    'TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT',
    'TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT',
  ],
  objects:[
    // the Hive, and the way up to it
    ['ch05_hivegate',35,4,{door:{to:'hive',at:'door',dir:'up',need:'c5_hive_ok',no:'A line of bees goes all the way in. Nobody\'s moving. They\'re waiting for the *five* who know the way.'}}],['bee_guard_statue',33,9,{}],['bee_guard_statue',43,9,{}],['honey_pool',28,6,{}],['honey_pool',46,6,{}],['hive_box',29,9,{}],['hive_box',47,9,{}],
    ['ch05_steps',37,11,{}],['ch05_steps',37,17,{}],
    ...[13,15,19,21].flatMap(y=>[['sunflower',35,y,{}],['sunflower',41,y,{}]]),
    // Honey Green
    ['ch05_compass',32,27,{}],['ch05_vane',38,31,{id:'vane',spin:1,if:()=>c5Found()<5,label:'Look',talk:s=>s.read(['A golden bee on a post. It\'s going around and around and around.','It looks like it\'s hoping somebody will *stop* it.'])}],['ch05_vane',38,31,{id:'vane',if:()=>c5Found()>=5,label:'Look',talk:s=>s.read('The golden bee has made up its mind. It points *north*, at the Hive.')}],
    ['beekeeper_house',29,20,{door:{to:'beehouse',at:'door',dir:'up'}}],['ch05_jar',43,20,{door:{to:'honeyshop',at:'door',dir:'up'}}],
    ['lamp',30,26,{}],['lamp',46,26,{}],['lamp',30,34,{}],['lamp',46,34,{}],
    ['bench',31,36,{text:['A bench with bees carved on it. The bees are *also* on a bench.']}],
    ['hive_skep',26,23,{}],['hive_box',27,26,{color:'#f8f0dc'}],['hive_box',25,26,{color:'#88c8e0'}],['hive_box',23,26,{color:'#f8c060'}],['hive_box',24,24,{color:'#f0a0b0'}],
    ['noticeboard',47,27,{id:'board',label:'Read',talk:s=>c5Board(s)}],['mailbox',35,23,{id:'post',label:'Look',talk:s=>c5Post(s)}],
    ['flowerbed',27,34,{color:'#f05068'}],['flowerbed',48,34,{color:'#f8c838'}],['tulip',29,33,{color:'#f088c0'}],['flowerbed',53,34,{color:'#f8f8f0'}],['flowerbed',59,34,{color:'#f05068'}],['bench',56,34,{text:()=>flag('c5_f_east')?['The canal, the tulips, and one very slow windmill.','None of the tulips wave. You check *twice*.']:['The canal, the tulips, and one very slow windmill.','One of the tulips *waves*. Then it remembers it\'s a tulip.']}],
    ['signpost',47,33,{text:['*NORTH*: The Hive. *EAST*: The lodge, and Mosswick. *SOUTH*: Tulips.','*WEST* has been painted over. Somebody drew a little *flower* on top.']}],
    // the lodge and its gate
    ['ch05_lodge',52,25,{door:{to:'safarilodge',at:'door',dir:'up',if:()=>!!MAPS.safarilodge}}],['banner_bunting',59,28,{}],['lamp',51,29,{}],['lamp',59,29,{}],['ch05_cup',57,29,{id:'cup',if:()=>!c5Contest(),label:'Knock',talk:c5Cup}],
    ['sign',52,29,{text:['*THE GREAT BUG-OFF*','One park. Six rivals. Bring a net and a *thick skin*.']}],
    // the orchard
    ...[[52,8],[56,7],[60,9],[59,13],[55,17],[59,17]].map(q=>['fruittree',q[0],q[1],{}]),['fruittree',52,12,{}],['fruittree',57,12,{}],['ch05_web',54,12,{}],['crate',58,20,{}],['barrel',59,20,{}],
    // tulips, canal, windmill
    ...C5_TULIPS,['windmill',56,48,{id:'mill',text:['*BACK SOON.* The miller\'s always back soon.','It\'s a windmill. He goes where the wind is.']}],
    ...C5_HIDE.map((q,k)=>['tulip',q[0],q[1],{id:'tulip'+k,color:'#f05c88',if:()=>c5Bq()&&!flag('c5_f_east')&&(+flag('c5_tulip')||0)===k,label:'Look at',talk:s=>c5Tulip(s,k)}]),
    ['reeds',44,38,{}],['reeds',41,41,{}],['reeds',44,46,{}],['lilypad',43,40,{}],['lilypad',42,45,{}],['lilypad',56,36,{}],['lilypad',60,37,{}],
    // the picnic and the pond
    ['ch05_picnic',31,44,{if:()=>!flag('c5_f_west')}],['ch05_picnic',31,44,{neat:1,if:'c5_f_west'}],['ch05_oak',26,40,{}],['umbrella_table',36,46,{}],['log',33,49,{}],['reeds',31,49,{}],['reeds',19,47,{}],['reeds',20,50,{}],['lilypad',24,46,{}],['lilypad',27,49,{}],
    
    // the grey half, before and after
    ...C5_SUNS.map(q=>['ch05_droop',q[0],q[1],{if:()=>!flag(c5Gone)}]),...C5_SUNS.map(q=>['sunflower',q[0],q[1],{if:c5Gone}]),
    ['ch05_giant',9,27,{id:'giant',if:()=>!flag(c5Gone),label:'Look up',talk:c5Giant}],['ch05_giant',9,27,{id:'giant',up:1,if:c5Gone,label:'Look up',talk:c5Giant}],
    ['scarecrow',12,20,{text:'A scarecrow. There hasn\'t been a crow in a year. He\'s let himself *go*.'}],['beehive_tree',4,30,{}],['boulder',2,39,{}],
    // the barley hill
    ['cropcircle',9,5,{}],['bench',19,12,{text:['You can see *everything* from here.','The Hive, the mill, the lodge, the road home. The hospital roof, with the hole in it.']}],['telescope_field',18,12,{id:'scope',label:'Look',talk:s=>c5Scope(s)}],['haystack',21,10,{}],['haystack',4,14,{}],['scarecrow',18,6,{}],
    ...[35,41].map(x=>['ch05_note',x,10,{if:()=>c5Night()&&!flag('c5_note')&&(+flag('c5_jx')||35)===x}]),
    // things left lying about
    ['pickup',60,10,{item:{id:'honey',n:1,flag:'it_hm1'},if:'!it_hm1'}],['pickup',46,51,{item:{id:'growjelly',n:1,flag:'it_hm2'},if:'!it_hm2'}],['pickup',3,46,{item:{id:'shinyrock',n:1,flag:'it_hm3'},if:'!it_hm3'}],['pickup',29,4,{item:{id:'nectar',n:1,flag:'it_hm4'},if:'!it_hm4'}],['pickup',38,49,{item:{id:'silknet',n:2,flag:'it_hm5'},if:'!it_hm5'}],['pickup',4,5,{item:{id:'sugarwater',n:1,flag:'it_hm6'},if:'!it_hm6'}],
    // whatever flattened the barley dropped a few things
    ['ch05_bit',8,12,{k:0,if:()=>flag('c5_rye')&&!flag('c5_bit0'),id:'bit0',label:'Pick up',talk:s=>c5Bit(s,0)}],['ch05_bit',17,8,{k:1,if:()=>flag('c5_rye')&&!flag('c5_bit1'),id:'bit1',label:'Pick up',talk:s=>c5Bit(s,1)}],['ch05_bit',7,4,{k:2,if:()=>flag('c5_rye')&&!flag('c5_bit2'),id:'bit2',label:'Pick up',talk:s=>c5Bit(s,2)}],
  ],
  npcs:[
    {id:'nora',x:33,y:24,dir:'down',talk:c5Nora},{id:'august',x:31,y:24,dir:'down',talk:c5August},
    ...C5_KIDS.map(([id,f])=>({id,sprite:'x',bugSprite:id,x:C5_SPOT[id][0],y:C5_SPOT[id][1],dir:C5_SPOT[id][0]<38?'right':'left',if:()=>flag(f)&&!c5Night()&&!['c5_hive','c5_dance'].includes(G.quest),talk:s=>c5KidTalk(s,id)})),
    {id:'ch05_douglas',sprite:'big:crabspider',x:55,y:14,dir:'left',noturn:true,if:()=>!c5Night(),talk:c5Orchard},
    {id:'c5north',sprite:'x',bugSprite:'ch05_north',x:12,y:28,dir:'right',solid:false,zoff:8,if:()=>!flag(c5Gone),talk:s=>c5Giant(s)},
    {id:'c5south',sprite:'x',bugSprite:'ch05_south',x:55,y:12,dir:'left',solid:false,if:()=>!flag('c5_f_south'),talk:s=>c5Orchard(s)},
    {id:'ch05_pauline',sprite:'big:hornet',x:33,y:43,dir:'right',noturn:true,if:()=>!flag('c5_f_west'),talk:c5Wasps},{id:'c5sp',name:'SPIKE',sprite:'x',bugSprite:'yellowjacket',x:32,y:45,dir:'right',if:()=>!flag('c5_f_west'),talk:c5Wasps},{id:'c5ne',name:'NEEDLE',sprite:'x',bugSprite:'yellowjacket',x:34,y:46,dir:'right',if:()=>!flag('c5_f_west'),talk:c5Wasps},{id:'ch05_west',sprite:'x',bugSprite:'ch05_west',x:35,y:44,dir:'right',if:()=>!flag('c5_f_west'),talk:c5Wasps},
    {id:'c5_jesse2',sprite:'jesse',x:()=>flag('c5_jx')||35,y:10,dir:'down',noturn:true,if:()=>['c5_dance','c5_job','c5_clean','c5_nurse','c5_guard','c5_queen'].includes(G.quest),talk:c5Jesse2},
    // people
    {id:'ch05_saffron',x:53,y:40,dir:'down',if:()=>!c5Night(),talk:c5Say('ch05_saffron',()=>c5Over()?'I sold the bee one! To a *bee!* She paid in honey. My brushes are stuck together forever.':flag('c5_f_east')?['She posed for me after all! She only hid *twice*.','I\'m calling it "Tulip, With Knees".']:['I\'ve painted this field every day for a year. I know every tulip in it.',`One of them has *feet*. ${c5Bq()?`It\'s ${['just *southwest* of me','just *east* of me now','way over by the *canal* now'][+flag('c5_tulip')||0]}. `:''}I didn\'t want to say anything.`])},
    {id:'ch05_buzz',x:41,y:35,dir:'up',talk:s=>c5Buzz(s)},
    {id:'ch05_plum',x:()=>flag('c5_f_west')?33:36,y:()=>flag('c5_f_west')?43:42,dir:'left',if:()=>!c5Night(),talk:c5Say('ch05_plum',()=>c5Over()?'The wasps came again on Sunday. They brought a *cake*.':flag('c5_f_west')?'They folded the napkins into *swans*. Des is still up the tree. He says he\'s got a system.':['They took the jam. Then they took the pie. Then they chased *Uncle Des* up a tree.','One of them keeps *hugging* people. I don\'t think she\'s a wasp.'])},
    {id:'ch05_des',x:28,y:42,dir:'right',solid:false,if:()=>!c5Night(),talk:c5Say('ch05_des',()=>c5Over()?'I can see the *sea* from up here. Turns out I\'m a tree person.':flag('c5_f_west')?'Down? What\'s down there? *Dishes*, that\'s what\'s down there.':['I\'m *FINE!*','I\'ve got a view, I\'ve got an apple, and nobody\'s asking me to cut the pie.'])},
    {id:'ch05_rye',x:20,y:11,dir:'left',if:()=>!c5Night(),talk:s=>c5Rye(s)},
    {id:'ch05_orla',x:17,y:13,dir:'left',talk:c5Say('ch05_orla',()=>c5Over()?'It\'s been very quiet up there since you got back. I waved, just in case.':c5Night()?['Nine fifteen. Shh. *Listen*. Over there, in the middle of the *barley*.','...There. It *coughed*.']:c5Done()?'They never found out who flattened the barley. I know who. He had a *hat*.':['I watch the sky. Every night at nine fifteen, something up there *coughs*.','My sister says it\'s a cow. I said, Bridget, it\'s *three miles up*.'])},
    {id:'c5_gudgeon',name:'OLD GUDGEON',sprite:'fisher',x:31,y:47,dir:'left',talk:c5Say('c5_gudgeon',()=>c5Night()?'Best time to fish. Nobody around but me and *whatever that is*.':c5Past('c5_queen')?'You beat the *Queen?* I got rained on by a duck once. We\'ve all had our moments.':['Bees? They can\'t stand *water*. One drop of rain and they\'re walking home.','There are water boatmen in the *shallow* water, over on the *west* side of this pond. You can walk right in. I wouldn\'t take on a whole Hive without one.'])},
    {id:'c5_bq1',name:'A BEE',sprite:'x',bugSprite:'honeybee',x:38,y:13,dir:'right',if:()=>!c5Past('c5_dance')&&G.quest!=='c5_dance'&&G.quest!=='c5_hive',talk:s=>s.say('c5_bq1','I\'m behind *her*.',{pic:'bug:honeybee'})},{id:'c5_bq2',name:'A BEE',sprite:'x',bugSprite:'honeybee',x:40,y:10,dir:'left',if:()=>!c5Past('c5_dance')&&G.quest!=='c5_dance',talk:s=>s.say('c5_bq2',['I\'m behind *him*. We\'ve been here since Tuesday.','...He\'s a *statue*, isn\'t he.'],{pic:'bug:honeybee'})},
    // anyone for a fight
    {id:'ch05_fennel',x:44,y:14,dir:'left',if:()=>!c5Night(),trainer:{sight:4,bg:'meadow',money:420,if:()=>c5R('c5_bees'),team:[['honeybee',22],['ladybug',22],['honeybee',23]],before:['I\'m going to be a *beekeeper!* I\'ve got the hat and everything!','I don\'t have any *bees* yet. They\'re all in line. I borrowed these.'],won:'Bees one, me zero. Same as every day.',after:'You lift the lid *slowly*. That\'s all I\'ve learned. It\'s been a year.'}},
    {id:'ch05_perry',x:53,y:17,dir:'right',if:()=>!c5Night(),trainer:{sight:4,bg:'meadow',money:400,if:()=>c5R('c5_bees'),team:[['stinkbug',22],['weevil',23]],get before(){return flag('c5_f_south')?'The spider up there finally stopped crying. Now it\'s *too* quiet. Fight me.':'There\'s a spider up there who\'s been *sobbing* all week. I need cheering up. Fight me.';},won:'That did it. I feel *much* better.',after:'There\'s a worm in every apple this year. I\'ve stopped picking and started *introducing* myself.'}},
    {id:'ch05_wren',x:17,y:39,dir:'up',if:()=>!c5Night(),trainer:{sight:6,get bg(){return flag(c5Gone)?'meadow':'quiet';},money:440,if:()=>c5R('c5_bees'),team:[['hawkmoth',23],['cicada',23]],get before(){return flag(c5Gone)?['Wren! My name is *WREN!* I\'ve been trying to tell people for a *week!*','I have a *slideshow*. But first, a battle. I want to hear *everything!*']:['...','(She\'s telling you her name. No sound comes out. Luckily, she brought a *slideshow*.)'];},get won(){return flag(c5Gone)?'I *lost!* And I heard every second of it!':'...!';}},talk:c5Wren},
  ],
  exits:[
    {x:63,y:30,w:1,h:3,to:'mosswick',at:'west',dir:'right'},
  ],
  triggers:[
    {x:0,y:19,w:19,h:32,if:()=>c5Bq()&&!flag('c5_grey1')&&!flag(c5Gone)&&G.companion==='jesse',run:c5Grey},
    {x:31,y:26,w:15,h:11,if:()=>G.quest==='c5_van',run:c5Van},
    {x:36,y:9,w:5,h:3,if:()=>G.quest==='c5_hive',run:c5Door},
    {x:34,y:9,w:9,h:3,if:()=>G.quest==='c5_night'&&!flag('c5_note'),run:c5Note},
    {x:11,y:8,w:3,h:3,if:()=>G.quest==='c5_night',run:c5Eat},
    {x:52,y:12,w:7,h:5,once:'c5_heard',if:()=>c5Bq()&&!flag('c5_f_south'),run:async s=>{await s.say('ch05_south','...and *that\'s* only the first leaf! So the *second* leaf...',{pic:null});await s.emote('ch05_douglas','sweat',36);}},
  ],
  quietZone:c5Quiet,
  wild:{n:7,if:()=>c5Past('c5_keepers')&&!c5Night()||c5Bq(),list:[['ladybug',20,22,10],['cricket',20,22,10],['boatman',21,23,10],['hawkmoth',21,23,6],['crabspider',20,22,6],['monarch',21,23,5],['honeybee',21,23,12,c5Gone],['yellowjacket',21,23,5,c5Gone]]},
  onEnter:async s=>{
    if(G.quest==='c5_west'&&!flag('c5_arr')){if(G.companion!=='jesse')s.companion('jesse');return c5Arrive(s);}
    if(c5WithJesse()&&G.companion!=='jesse')s.companion('jesse');
    if(c5Bq()&&flag('c5_bee_drama')&&!flag('c5_keith_in')){setFlag('c5_keith_in');await s.wait(16);await s.pan(34,28,40);s.burst([34,28],'star',12);s.sfx('chime');await s.wait(24);await s.say('ch05_keith',c5Contest()?['I have *arrived*.','I was *won*, you know. In front of a *crowd*.']:'I have *arrived*.');await s.camBack(24);s.toast(`Bees found: ${c5Found()} of 5`);await c5Tell(s);if(c5Found()===5){s.quest('c5_van');}}
    if(c5Bq()&&c5Found()===5)s.quest('c5_van');
  },
  update(w){if(G.quest==='c6'&&!Script.running&&!Dialog.active&&Scenes.top&&Scenes.top.name==='world'){Script.run(c5Up);return;}const d=w.ent('ch05_des');if(d){d.z=34;d.x=28;}const no=w.ent('c5north');if(no){no.z=66;no.zoff=10;if(w.t%260===0&&!Script.running)no.emote={k:'zzz',t:70};}const so=w.ent('c5south');if(so&&!Script.running)so.z=22+Math.sin(w.t*.05);
    if(G.quest==='c5_hive'){const p=w.player,T=CH5.trail||(CH5.trail=[]);const L=T[0];if(!L||Math.hypot(L[0]-p.px,L[1]-p.py)>3){T.unshift([p.px,p.py,p.dir]);T.length=Math.min(T.length,90);}}},
  drawUnder(g,cx,cy,t){CH5.drawBarley(g,cx,cy);if(!c5Past('c5_dance')&&G.quest!=='c5_dance')c5Queue(g,t);else c5Traffic(g,t);},
  drawOver(g,cx,cy,t){
    if(G.quest==='c5_hive'&&CH5.trail)C5_KIDS.forEach(([id],i)=>{const q=CH5.trail[Math.min(CH5.trail.length-1,10+i*7)];if(!q)return;const im=BugArt.mini(id,q[2]==='right'?'right':'left',(t>>3)&1);g.drawImage(im,Math.round(q[0]+Math.sin(t*.07+i*2)*5),Math.round(q[1]-22+Math.sin(t*.11+i)*3));});
    CH5.drawGrey(g,cx,cy);
    if(CH5.ship)c5Ship(g,t);},
  lights(glow,t){if(!c5Night())return;glow(38*16+8,7*16,120,'#ffb848',.9);glow(12.5*16,8.5*16,70,'#c8d8a0',.5);if(CH5.ship)glow(12.5*16,8*16,60+CH5.ship.k*90,'#a0f8d8',CH5.ship.k);for(let i=0;i<6;i++)glow((20+i*3.4)*16,14.6*16+Math.sin(t*.02+i*2)*10,22,'#f0ff90',.5+Math.sin(t*.05+i)*.3);},
});
/** Forty thousand bees, some of them, not going anywhere. */
function c5Queue(g,t){const Q=[[39,9],[40,11.5],[39,12],[38,12],[37,12.6],[37,13.5],[39,14.4],[39,15.5],[38,16],[37,16.6],[38,17.6],[39,18.4],[38,19.4],[37,20.3],[38,21.3],[39,22.2],[38,23.2],[36.4,24]];Q.forEach(([x,y],i)=>{g.fillStyle='rgba(20,16,50,.2)';g.beginPath();g.ellipse(x*16+8,y*16+14,5,2,0,0,7);g.fill();g.drawImage(BugArt.mini('honeybee',i%5===2?'left':'right',((t+i*37)>>6)&1),Math.round(x*16),Math.round(y*16-2+(((t+i*51)%160)<8?-1:0)));});}
/** And going. */
function c5Traffic(g,t){for(let i=0;i<26;i++){const u=((t*(.9+hash2(i,2)*.5)+i*97)%900)/900,out=i&1,k=out?u:1-u,a=hash2(i,5)*TAU5*.9+.3,R=70+k*420,x=38*16+8+Math.cos(a)*R*.95*k+Math.sin(t*.05+i)*6,y=8*16-10+k*k*300*(.4+hash2(i,8))+Math.sin(t*.09+i*2)*4;if(k>.97)continue;g.drawImage(BugArt.mini('honeybee',(Math.cos(a)>0)===!!out?'right':'left',(t>>2)&1),Math.round(x),Math.round(y-14));}}
defObj('ch05_hivegate',Object.assign({},OBJ.hive_gate,{w:7,doorX:3,_c:undefined,light:(Array.isArray(OBJ.hive_gate.light)?OBJ.hive_gate.light:[]).map(q=>Object.assign({},q,{x:q.x+8}))}));
/** The visitors' motor, coming down through the stars with its lights on. */
function c5Ship(g,t){const S=CH5.ship,im=objArt(OBJ.ship_exterior,{o:{},seed:1,w:9,h:6},t),x=12.5*16,y=8*16-50-(1-S.k)*190+Math.sin(t*.05)*2;
  if(S.b){g.save();g.globalCompositeOperation='lighter';for(let i=0;i<3;i++){g.globalAlpha=S.b*(.14+.05*Math.sin(t*.2+i));g.fillStyle='#90ffe0';g.beginPath();g.moveTo(x-14-i*7,y-6);g.lineTo(x+14+i*7,y-6);g.lineTo(x+30+i*10,9.8*16);g.lineTo(x-30-i*10,9.8*16);g.fill();}for(let i=0;i<14;i++){const k=((t*.012+hash2(i,3))%1);g.globalAlpha=S.b*(1-k);g.fillStyle='#e8fff8';g.fillRect(Math.round(x+(hash2(i,4)-.5)*50),Math.round(9.6*16-k*90),1,3);}g.restore();}
  g.drawImage(im,Math.round(x-im.width/2),Math.round(y-im.height+10));}
const C5_BITS=['A strip of brown tape. It\'s in a language you\'ve never seen. Somehow you know it says *FRAGILE*.','A tiny hat badge. A little wing, and a number: *1*.','A pen. It\'s been *chewed*. There are too many teeth in it.'];
defObj('ch05_bit',{w:1,h:1,solid:false,size:[16,14],art(p,o){if(o.k===0){p.path([[2,10],[6,6],[10,9],[14,5]],'#b87c40',2.4);p.path([[2,9],[6,5],[10,8]],'#e0b070',1);p.rect(7,7,2,1,'#c03040');}else if(o.k===1){p.ell(8,8,4.6,4,'#f0c040');p.line(4,8,12,7,'#3c60b0');p.set(6,6,'#fff');p.set(7,5,'#fff8c0');}else{p.line(3,11,12,4,'#50d8b0',2);p.line(3,10,11,4,'#c0ffe8',1);p.set(12,3,'#304060');p.set(3,11,'#304060');}p.outline();}});
async function c5Bit(s,k){setFlag('c5_bit'+k);s.refresh();await s.show(['gift_tape','gift_badge','gift_pen'][k],C5_BITS[k]);if([0,1,2].every(i=>flag('c5_bit'+i)))await s.read('That\'s three strange things. *Farmer Rye* should see these.');}
async function c5Rye(s){const R='ch05_rye';
  if(c5Over())return s.say(R,'I grow it in *rings* on purpose now. People pay to stand in it.');
  if(!flag('c5_rye')){await s.say(R,['Look at that. *Look* at it. That was going to be *toast*.','Who flattens a man\'s breakfast, in *circles*, and doesn\'t leave a note?']);await s.say(R,'If you see anything in there that isn\'t barley, bring it to me. I want *evidence*.');setFlag('c5_rye');s.refresh();return;}
  if(flag('c5_rye2'))return s.say(R,c5Done()?'Barley was warm this morning. In the middle. Like something had *sat* on it.':'I showed them to the sheriff. He had to *lie down*.');
  const n=[0,1,2].filter(i=>flag('c5_bit'+i)).length;if(n<3)return s.say(R,n?`${n===1?'One thing':'Two things'}. That's not evidence, that's *litter*. Keep looking.`:'Look around the edges. In the tall stuff. Anything that isn\'t *barley*.');
  await s.say(R,['Tape. A badge. A *pen*.','...It\'s the *town council*, isn\'t it. I knew it.']);await s.wait(20);await s.say(R,'You\'ve earned something. My wife makes this. It puts *hair* on a beetle.');await s.give('growjelly',1);await s.give('coffee',2);setFlag('c5_rye2');}
async function c5Scope(s){if(c5Night()){await s.read(['You look up. Something up there turns its lights *off*, a little too late.']);return;}if(c5Done()){await s.read('Stars, one moon, and a gap where something used to be parked.');return;}await s.read(['It\'s daytime. You can see a lot of *blue*.','There\'s a cloud that hasn\'t moved since you got here. All the others are going *around* it.']);}
async function c5Wren(s){if(!flag(c5Gone))return s.say('ch05_wren',['...','She offers you half a cookie. It has no crunch.']);if(!flag('c5_wrenok')){setFlag('c5_wrenok');await s.say('ch05_wren',['...and THAT was slide *forty*. Did you hear that? I can hear *me!*','You\'re a great audience. You didn\'t say a *word*.']);await s.give('honey',2);return;}return s.say('ch05_wren',c5Over()?'I added a slide. It\'s of *you*. You\'re a little blurry.':'Now I\'ve lost my place. I\'ll have to start over from slide *one*.');}
/** He's got the suit and everything. */
async function c5Buzz(s){const B='ch05_buzz';
  if(c5Night())return s.say(B,'It\'s past my bedtime. Bees don\'t *have* bedtimes. I\'m in a hurry, sorry.');
  if(G.quest==='c5_keepers')return s.say(B,['The *beekeepers?* They\'re by their house. *Northwest*, on the other side of the compass.','I\'m a *bee*, by the way. Nobody\'s noticed.']);
  if(!c5Past('c5_bees'))return s.say(B,flag('c5_buzz1')?'I\'ve been missing for *hours* now.':(setFlag('c5_buzz1'),['I\'m a missing bee too. I\'m number *six*.','Nobody\'s looked for me yet. I\'ve been standing right *here*.']));
  if(!flag('c5_buzz2')){await s.say(B,'You found *five*. I counted. Everybody clapped.');await s.wait(20);const i=await s.choose(null,'He\'s standing very still, in between the letters.',['"Found you."','"Aren\'t you a kid in a bee suit?"'],{});
    if(i===1){await s.say(B,'...I\'m in *disguise*.');return;}
    s.sfx('chime');s.burst(B,'star',14);s.jump(B,3);await s.say(B,'*YES! SIX!* Six out of FIVE!');setFlag('c5_buzz2');await s.say(B,'You can have my best rock. I was going to give it to whoever found me.');await s.give('shinyrock',1);return;}
  await s.say(B,c5Over()?'I\'m a *moth* now. Keep up.':'North says I can be *Down*.');}
async function c5Board(s){await s.read(c5Past('c5_queen')?['*LOST*: five bees. Somebody has written *FOUND* over it. Five times, in five different handwritings.','*FOUND*: half a bee. The *back* half. It has pockets. Please pick it up.','*WANTED*: a new sixth bee. Apply to Buzz.']:['*LOST*: five small bees. Answer to *North, South, East, West, KEITH*.','*FOR RENT*: web, apple orchard. Quiet. *VERY* quiet. (Somebody has crossed out "quiet".)']);}
async function c5Post(s){await s.read(c5Past('c5_queen')?'The mailbox is full of bees. They\'re *sorting*.':'Nora and August\'s mail. Sixteen catalogs for beekeeping hats, and one for *jam*.');}
// ── indoors ──
defMap('beehouse',{name:'THE BEEKEEPERS\'',theme:'ch05_house',music:'hive',bg:'lab',nofollow:false,start:[6,9],startDir:'up',gates:{door:[6,9]},light:'#fff0d0',
  rows:['##############','##############','#____________#','#____________#','#____cccc____#','#____cccc____#','#____cccc____#','#____________#','#____________#','######__######','##############'],
  objects:[['window',3,1,{}],['window',9,1,{}],['fireplace',6,1,{}],['bed_double',10,3,{id:'bed',label:'Rest',talk:c5Bed}],['shelf_jars',1,2,{text:'Thirty years of honey, by date. Every jar is *full*. Nobody has touched the honey.'}],['kitchen_counter',1,4,{}],['stove',1,5,{text:'A pan of something. It\'s jam. It\'s *hiding* behind a jar of honey.'}],['table_round',6,5,{text:'Two cups. One says *HERS*. The other one says *HIZ*. August painted it himself.'}],['stool',5,5,{}],['stool',8,5,{}],['plant_pot',12,8,{text:'Begonias. They\'re *enormous*. They\'re also kind of sticky.'}],['bookcase',11,1,{text:['*BEES: A LIFE*, by Nora. *BEES: A RASH*, by August.','He only got as far as the title.']}],['painting',4,1,{text:'Their wedding. Everyone\'s in veils. It might be somebody *else\'s* wedding.'}],['door_mat',6,8,{}],['door_mat',7,8,{}]],
  exits:[{x:6,y:9,w:2,h:1,to:'hivemeadow',at:'house',dir:'down'}],
  npcs:[{id:'c5cat',name:'WAX',sprite:'cat',x:4,y:7,dir:'right',move:'wander',range:2,talk:s=>s.say('c5cat','(blink) The cat has a tiny veil on.')}],
});
async function c5Bed(s){const i=await s.choose(null,'A big soft bed with bees on the quilt. A note says *HELP YOURSELF, DEAR*.',['Lie down','Not now'],{cancel:1});if(i)return;await s.fadeOut(24);s.heal();s.rest('beehouse',9,4,'left');await s.wait(40);await s.fadeIn(24);await s.read('You all took a nap. It smelled like *toast*.');}
const c5Stock=()=>['honey','nectar','jelly','berry','leafwrap','honeynet','silknet','waxcoat','sugarwater','citronella',{id:'growjelly',price:1000}].filter(e=>ITEMS[e.id||e]);
defMap('honeyshop',{name:'THE JAR',theme:'ch05_jarin',music:'shop',bg:'hive',start:[5,8],startDir:'up',gates:{door:[5,8]},light:'#ffe4a8',
  rows:['###########','###########','#_________#','#_________#','#_________#','#__"""""__#','#__"""""__#','#_________#','####___####','###########'],
  objects:[['shelf_jars',1,2,{}],['shelf_jars',3,2,{}],['comb_shelf',7,2,{}],['honey_wall_window',5,1,{}],['ch05_desk',4,4,{}],['barrel',1,7,{}],['barrel',2,7,{}],['honey_cell',8,4,{}],['honey_cell',8,5,{}],['honey_drip',8,3,{}],['table_round',8,6,{id:'taste',label:'Taste',talk:c5Taste}],['door_mat',5,7,{}]],
  exits:[{x:4,y:8,w:3,h:1,to:'hivemeadow',at:'jar',dir:'down'}],update(w){const c=w.ent('ch05_clover');if(c)c.z=9;},
  npcs:[{id:'ch05_clover',x:5,y:3,dir:'down',noturn:true,talk:async s=>{await s.say('ch05_clover',c5Over()?'We\'ve named one after you. It\'s *loud*, with a soft middle.':c5Past('c5_queen')?'Fresh in this morning! First new jar in a week. It tastes *relieved*.':['Welcome to The Jar. It\'s a jar. We\'re *in* it.','No fresh honey till the bees start up again. This is all *last week\'s*.']);await s.shop(c5Stock(),{title:'THE JAR',keeper:'woman5'});}}],
});
/** A honey tasting. There are right answers. There shouldn't be. */
async function c5Taste(s){const C='ch05_clover';
  if(flag('c5_taste'))return s.say(C,'You\'ve got a *gift*. Please stop, you\'re eating the profits.');
  await s.say(C,'Here for a *tasting?* Three spoons. Tell me what you *taste*. There are *no wrong answers*.');let n=0;
  for(const[t,o,k,g,b]of[['The first one\'s pale. It\'s cold at the edges.',['Clover, early, by a wall','Bee','Yellow'],0,'*By a wall!* The WEST wall! Who *are* you?','That was a wrong answer.'],['The second one\'s dark. It goes on for a while.',['Bee again','Heather, and somebody\'s bonfire','A shoe'],1,'It *was* a bonfire. It was my *shed*.','No. Not bee. Well. *Yes*, bee. But no.'],['The third one tastes of... you\'re not sure. A day of the week.',['Friday','Tuesday','Christmas'],1,'*TUESDAY!* The last one before they stopped. You can *taste* them wondering.','You\'re just saying days.']]){s.sfx('eat');const i=await s.choose(null,t,o,{});if(i===k){n++;s.sfx('timing_good');await s.say(C,g);}else{s.sfx('deny');await s.say(C,b);}}
  if(n>=2){setFlag('c5_taste');await s.say(C,'Take this. It\'s not honey. It\'s what honey wants to *be*.');await s.give('jelly',1);await s.give('honey',3);}else await s.say(C,'Okay. There are *some* wrong answers. Try again when your tongue\'s had a rest.');}

GEAR.jacket.ch05_brenda={name:'BRENDA JACKET'};
{ // it looks like Bee Stripes with somebody else's wings sewn on
  const fix=g=>{g=g||(typeof G!=='undefined'&&G.gear)||{};return g.jacket==='ch05_brenda'?Object.assign({},g,{jacket:'bee'}):g;},mine=g=>((g||(typeof G!=='undefined'&&G.gear)||{}).jacket==='ch05_brenda');
  for(const k of['portrait','battler','battlerBack']){const f=Chars[k];Chars[k]=function(id,o){return id==='player'&&mine(o&&o.gear)?f.call(Chars,id,Object.assign({},o,{gear:fix(o&&o.gear)})):f.apply(Chars,arguments);};}
  {const f=Chars.preview;if(f)Chars.preview=function(g){return f.call(Chars,mine(g)?fix(g):g);};}
  const W=['.oooo..','owwllo.','owlllbo','.ollbbo','..oooo.'],C={o:'#54708c',w:'#ffffff',l:'#dff2fb',b:'#b4d8ec'},wing=(g,x,y,d,up)=>{x=Math.round(x);y=Math.round(y-up);W.forEach((r,j)=>{for(let i=0;i<7;i++)if(r[i]!=='.'){g.fillStyle=C[r[i]];g.fillRect(d>0?x+i:x-1-i,y+j,1,1);}});};
  const f=Chars.draw;Chars.draw=function(g,id,x,y,dir='down',fr=0,o={}){if(id!=='player'||!mine(o.gear))return f.call(Chars,g,id,x,y,dir,fr,o);const q=Object.assign({},o,{gear:fix(o.gear)}),up=((o.t||0)%90<8?(o.t>>1)&1:0)+(fr?1:0),wy=y-11;
    if(dir==='down'){wing(g,x+5,wy,1,up);wing(g,x-5,wy,-1,up);f.call(Chars,g,id,x,y,dir,fr,q);}
    else if(dir==='up'){f.call(Chars,g,id,x,y,dir,fr,q);wing(g,x+1,wy,1,up);wing(g,x-1,wy,-1,up);}
    else{const d=dir==='right'?-1:1;f.call(Chars,g,id,x,y,dir,fr,q);wing(g,x+d*3,wy,d,up);}};
}

// ══ THE HIVE ══════════════════════════════════════════════════
/** Everybody in here has decided who you are. */
const c5Awake=()=>c5Past('c5_dance');
async function c5Dance(s){
  if(G.quest!=='c5_dance')return;s.bars(true);World.path=null;s.music(null);
  const F=[['ch05_north',[22,16]],['ch05_east',[26,20]],['ch05_south',[22,24]],['ch05_west',[18,20]],['ch05_keith',[22,20]]];
  await s.walk('player',[22,28],{speed:14});s.face('player','up');await s.wait(20);
  await s.pan(22,18,60);await s.read(['Forty thousand bees, all standing in line.','Somebody near the back coughs.']);await s.wait(20);await s.camBack(40);
  F.forEach(([id],i)=>{const e=s.spawn({id:'d_'+id,sprite:'x',bugSprite:id,x:21+(i%3),y:29+(i>2?1:0),dir:'right'});e.solid=false;e.z=16+i*3;});s.sfx('buzz');
  await s.say('ch05_keith','*Make way*. Artists.');World.panTo(22,20,50);
  await s.all(...F.map(async([id,[x,y]],i)=>{const e=World.ent('d_'+id);if(!e)return;const x0=e.px,y0=e.py;await s.wait(i*8);for(let k=1;k<=40;k++){const u=ease.inOut(k/40);e.px=lerp(x0,x*16,u);e.py=lerp(y0,y*16,u);await s.wait(1);}e.x=x;e.y=y;}));
  await s.wait(40);await s.say('ch05_north','*Ready?*');await s.wait(30);
  CH5.dance={k:{}};const dance=async(id,n=60)=>{const e=World.ent('d_'+id);if(!e)return;if(!CH5.dance)CH5.dance={k:{}};CH5.dance.k[id]=1;const x0=e.px,y0=e.py;for(let k=0;k<n;k++){const a=k/n*TAU5*2;e.px=x0+Math.sin(a)*9;e.py=y0+Math.sin(a*2)*4;e.dir=Math.cos(a)>0?'right':'left';e.z=6+Math.abs(Math.sin(k*.9))*3;if(k%10===0)World.burst(x0+8,y0+4,'note',2,{c:pick(['#f8d048','#f06080','#70d0f8','#90e060'])});await s.wait(1);}e.px=x0;e.py=y0;};
  s.sfx('slam');s.shake(1,8);await dance('ch05_north');await s.say('ch05_north','North! *Clover*. Nine minutes.');s.sfx('slam');
  await dance('ch05_east');await s.say('ch05_east','East. Um. *Tulips*. They\'re really nice.');s.sfx('slam');
  await dance('ch05_west');await s.say('ch05_west','West! *JAM!* ...I mean, thistles.',{name:'WEST'});s.sfx('slam');
  await dance('ch05_south');await s.say('ch05_south','South! So you go past the canal, and there\'s this *really nice* spider, and...');await s.say('ch05_north','*Apple trees*. Four minutes.');s.sfx('slam');
  await s.wait(30);await dance('ch05_keith',90);const k=World.ent('d_ch05_keith');if(k)for(let i=0;i<30;i++){k.z=6+i;await s.wait(1);}
  await s.say('ch05_keith','*UP!*');await s.wait(60);await s.say('ch05_forebee','...Up. Again. Thank you, Keith.');await s.say('ch05_keith','One day you will all be *very* embarrassed.');await s.wait(30);
  await s.read('And forty thousand bees, all at once, remember where they were going.');
  setFlag('c5_dance');s.sfx('bloom');s.flash('#ffe890',20);s.shake(2,40);s.quest('c5_job');s.refresh();s.music('hive');
  F.forEach(([id],i)=>{const e=World.ent('d_'+id);if(e)e.jam=true;});for(let i=0;i<90;i++){F.forEach(([id],j)=>{const e=World.ent('d_'+id);if(e)e.z=8+Math.abs(Math.sin(i*.16+j))*14;});if(i%8===0)World.burst(rnd(18,26)*16,rnd(16,24)*16,pick(['spark','note','star']),5,{c:pick(['#f8d048','#f06080','#70d0f8','#90e060'])});await s.wait(1);}
  CH5.dance=null;F.forEach(([id])=>s.despawn('d_'+id));s.refresh();await s.camBack(30);
  await s.walk('ch05_forebee',[23,28],{speed:9});s.face('ch05_forebee','player');s.face('player','ch05_forebee');
  await s.say('ch05_forebee',['*Okay!* Back to work! Wax to the left! Nectar to the right! *You!*','...Where are your *stripes?*']);
  if(G.gear.jacket==='bee')await s.say('ch05_forebee',['Oh. *Those* stripes. Those are *park* stripes, dear. Those are for *winning* things in.','You need the ones for *mopping* in.']);await s.choose(null,'',['"I\'m here to see the Queen."','"I\'m not a bee."'],{});await s.say('ch05_forebee',['Not without a *uniform*, you\'re not! We have *standards!*','There\'s a spare in the *coat room*. *West* side, down by the front door. Move it!']);
  const e=World.ent('ch05_forebee');s.bars(false);if(e)await s.walk('ch05_forebee',[26,27],{speed:10});
}
async function c5Coats(s){
  if(G.quest!=='c5_job'){await s.read(c5R('c5_job')?'Four jackets and a gap. The gap is *yours*.':'A rack of striped jackets. Nobody is wearing them, because nobody is *working*.');return;}
  await s.read(['Five little *striped* jackets. The middle one\'s almost your size.','There\'s a name sewn in the collar. It says *BRENDA*.']);await s.gear('jacket','ch05_brenda',true);s.quest('c5_clean');s.refresh();
  s.bars(true);const e=s.spawn({id:'pass',sprite:'x',bugSprite:'honeybee',x:11,y:33,dir:'left'});e.solid=false;await s.walk('pass','l3',{speed:7});s.face('player','right');await s.say('pass',['Morning, *Brenda*. You\'ve got three *beds* to clean. *Northeast* bedroom.','And *Forebee\'s* looking for you. She\'s up by the dance floor. You\'ll walk right past her.'],{name:'A BEE',pic:'bug:honeybee'});await s.walk('pass','r6',{speed:7});s.despawn('pass');await s.wait(30);s.bars(false);await s.read('Oh dear.');
}
async function c5Forebee(s){const F='ch05_forebee';
  if(c5Over())return s.say(F,'*Brenda!* I hear you got promoted to... *what?* Well. Don\'t let it get in the way of your sweeping.');
  if(c5Past('c5_queen'))return s.say(F,'You\'ve had a funny kind of career, Brenda. Straight up, and then *out through the roof*.');
  if(!c5Awake())return s.say(F,G.quest==='c5_dance'?'Are those *the five?* Don\'t show *me!* Get them on the *dance floor!*':'I\'d help you, but I\'m *forty-first in line*.');
  if(G.quest==='c5_job')return s.say(F,'Uniform! *Coat room!* *West* side, down by the front door! You\'re *naked*, dear!');
  if(G.quest==='c5_clean'){
    if(!flag('c5_fb1')){setFlag('c5_fb1');await s.say(F,'*Brenda!* There you are! Have you done something with your *hair?*');const i=await s.choose(null,'',['"I\'m not Brenda."','"Yes."'],{});await s.say(F,i?'I *love* it. And so many *fewer arms*.':'"Not Brenda," she says! Oh, you\'re *funny* today.');
      await s.say(F,['Every bee starts at the bottom. *Cleaner*. Then *nurse*. Then *guard*.','And if you\'re good, you see the Queen.']);await s.choose(null,'',['"How long does that take?"'],{});await s.say(F,'About *three weeks*. That\'s most of your *life*, Brenda. '+(c5Beds()<3?'So get going! *Three beds*, in the *northeast* bedroom!':'So get going! Three beds, in the... oh! You\'ve *done* them!'));if(c5Beds()<3)return;}
    if(c5Beds()<3)return s.say(F,`${3-c5Beds()} more, Brenda! *Northeast* bedroom, top row.`);
    await s.say(F,['Look at that! I can see my *face* in it! I can see all *five of my eyes!*','Cleaner of the Month, Brenda. That was your whole *youth*. Wasn\'t it *nice?*']);s.sfx('timing_good');s.quest('c5_nurse');await s.say(F,'You\'re on *babies* next. The nursery\'s *west*, across the dance floor. Ask for *Matron*. Take a deep breath first.');return;}
  await s.say(F,({c5_nurse:'Babies! *West*, across the dance floor! Just follow the *yelling!*',c5_guard:'Front desk, Brenda! *South*, by the front door. Ask for *Sergeant Mabel*. Look *fierce*.',c5_queen:'She\'s *expecting* you! Straight *north*, past the statues! Wipe your feet! All of them!'})[G.quest]||'Wax to the left! Nectar to the right!');
}
async function c5Bed_(s,k){
  if(!c5R('c5_clean')){await s.read('Somebody\'s bed. It\'s not *your* job, but it really needs cleaning.');return;}
  if(flag('c5_bed'+k)){await s.read(['It\'s so clean, you could eat off it.','Gary is tucked in. Gary is smiling.','She\'s asleep. She\'s saving some *crumbs* in her cheek for later.'][k-1]);return;}
  if(k===1){await s.read('Crumbs, lint, and one very small sock.');s.sfx('rustle');await s.wait(14);s.sfx('rustle');await s.wait(14);await s.read('You clean it all out, and polish the bed until it goes *ding*.');s.sfx('glass');}
  if(k===2){await s.read('This one\'s *filthy*. You give it a really good scrub.');s.sfx('rustle');await s.wait(16);s.sfx('rustle');await s.wait(20);await s.say(null,'Five more minutes, Mom.',{name:'THE DIRT'});await s.wait(30);await s.read('It isn\'t dirt. It\'s *Gary*.');const i=await s.choose(null,'Gary is very clean now.',['Tuck him in','Wash behind his ears'],{});await s.read(i?'He\'s got no ears. He giggles anyway.':'You tuck him in. He says *night, Brenda*.');}
  if(k===3){await s.read('The mess in this one is alive.');await s.say('ch05_grub','I ate the *other* mess.',{pic:null});await s.wait(16);await s.read('Well. That one\'s done, then.');}
  setFlag('c5_bed'+k);s.sfx('timing_good');s.burst([33+(k-1)*3,16],'spark',12);s.refresh();if(c5Beds()===3)await s.read('That\'s three beds! *Forebee* will want to see. She\'s back by the dance floor.');else s.toast(`Beds: ${c5Beds()} of 3`);
}
async function c5Matron(s){const M='ch05_matron',gr=(t,o)=>s.say('ch05_grub',t,Object.assign({pic:null},o));
  if(!c5Awake())return s.say(M,'Shh. If one of them starts, they *all* start.');
  if(G.quest!=='c5_nurse')return s.say(M,c5Over()?'That one with the question got her wings. First thing she did was go and look at the *sky*.':G.quest==='c5_guard'?'They want you on the *front desk*, Brenda. *South*, by the front door. Sergeant Mabel\'s waiting.':c5Past('c5_nurse')?'She\'s been telling the others about the sky. Now they *all* want to hear it. Thanks, Brenda.':G.quest==='c5_job'?'No *uniform?* Not near my babies, dear! Coat room! Down by the front door!':'You\'re not on babies till you\'ve done the *beds*, Brenda. *East* side. Ask Forebee.');
  await s.say(M,'*Brenda!* Thank goodness. They need feeding.');await s.choose(null,'',['"How often?"'],{});await s.say(M,'Oh, about *thirteen hundred times*.');await s.wait(40);await s.say(M,'A day.');await s.wait(50);await s.say(M,'*Each*.');await s.wait(30);
  const ask=async(t,opts,ok,no,help)=>{for(let n=0;;n++){s.sfx('squeak');await gr(t);const i=await s.choose(null,'What do you give her?',opts,{});if(i===ok)break;s.sfx('deny');await gr(no);if(n>2){await s.say(M,'Give it *here*, Brenda.');break;}if(n)await s.say(M,help);}s.sfx('eat');};
  await ask('BRENDA! BRENDA! I want the WHITE stuff! I\'m going to be a *QUEEN!*',['Flower dust','Royal jelly','A cookie'],1,'*NOOOOO!* WHITE! WHITE! *WHITE!*','The *jelly*, Brenda. When in doubt, it\'s always the jelly.');s.sfx('timing_good');await gr('*(gloop)* I can feel myself getting *important*.');
  await ask('I want the crunchy one! Made of FLOWERS! It\'s YELLOW!',['Royal jelly','Honey','Flower dust'],2,'That\'s not *CRUNCHY!* I\'m telling!','*Flower dust*, Brenda. The *yellow* stuff. It\'s all over your jacket.');s.sfx('timing_good');await gr('*(crunch crunch)* You\'re the best Brenda we\'ve had.');
  await s.wait(20);await gr('...I\'m not hungry.');await s.wait(30);await gr('What\'s it like *outside?*');
  const w=await s.choose(null,'She\'s very small. She\'s never been farther than the edge of the bed.',['"It\'s mostly sky."','"There\'s a field, and all of it hums."','"Somebody\'s waiting there for me."'],{});await s.wait(30);
  await gr(['How much sky?','...*All* of it?','Do they know you\'re coming back?'][w]);await s.wait(40);await s.read('You think about it.');await s.wait(40);await gr(['I\'m going to go *count* it.','I\'m going to do that. I\'m going to be a *hum*.','They do. You\'ve got that kind of face.'][w]);await s.wait(30);
  await s.say(M,'That\'s three! Only *one thousand two hundred and ninety-seven* to go!');
  await s.fadeOut(20);await s.title(['LATER'],{hold:50});await s.title(['LATER THAN THAT'],{hold:50});await s.title(['NO. LATER.'],{hold:60});await s.wait(10);s.face('player','down');s.heal();await s.fadeIn(20);await s.wait(30);
  await s.read('Your bugs are all in one crib. Somebody has tucked them *in*.');await s.say(M,['You\'ve got jelly in your eyebrows, Brenda. You\'re a *natural*.','And there\'s two jars left over. Take them. *I* never saw you.']);await s.give('growjelly',2);await gr('When I grow up I\'m going to be a *Brenda*.');
  await s.say(M,['They want you on *guard duty* next. You get to say *no* to people!','It\'s the front desk. *South*, by the front door. Ask for *Sergeant Mabel*.']);s.quest('c5_guard');
}
/** A bee comes in. It is a perfectly normal bee. */
async function c5Panto(s){
  const M='ch05_mabel',F='c5pf',B='c5pb',A={name:'A BEE',pic:'bug:ch05_panto'},O={name:'THE OTHER END',pic:null};
  const f=s.spawn({id:F,sprite:'ch05pf',x:20,y:38,dir:'right'}),b=s.spawn({id:B,sprite:'ch05pb',x:18,y:38,dir:'right'});f.solid=b.solid=false;f.py=b.py=39*16;
  const to=async(e,x,y,n)=>{const X0=e.px,Y0=e.py;e.moving=true;for(let i=1;i<=n;i++){e.px=lerp(X0,x*16,i/n);e.py=lerp(Y0,y*16,i/n);if(i%9===0)s.sfx('step',{vol:.6});await s.wait(1);}e.x=Math.round(x);e.y=Math.round(y);e.moving=false;};
  await s.wait(20);await s.say(M,'*Next!*');s.music('swatco');s.face('player','left');s.face(M,'left');await s.all(to(f,20,34,110),to(b,18,34,110));await s.wait(30);
  await s.read('It came in *sideways*. It\'s got boots on.');await s.wait(16);
  await s.say(F,'Buzz. We are *one* bee.',A);await s.wait(20);await s.say(B,'*Buzz.*',O);await s.wait(30);s.sfx('ding');await s.wait(18);s.sfx('ding',{pitch:1.4});await s.wait(36);await s.say(F,'...That was my *tummy*.',A);
  const i=await s.choose(null,'In, or out?',['In','Out','"Which end is the front?"'],{});
  if(i===2){await s.say(F,'*Me*.',A);await s.say(B,'*Me*.',O);await s.wait(50);}
  await s.say(M,['Look at the *shoulders* on him! Now that\'s what I call a bee.','*Out?* Him? Count the legs, Brenda. Six! That\'s more than *you\'ve* got.','Don\'t be *rude*, Brenda. He\'s a growing boy.'][i]);
  await s.read('You count them. Four boots and two *oven mitts*.');await s.say(M,'In you go, sir. Straight ahead. Watch the *traffic*.');
  World.panTo(20,29,70);await s.all(to(f,20,29,100),to(b,18,29,100));await s.wait(20);
  await s.say(B,'What can you see, Deet?',O);s.music(null);CH5.stare=[19,29];await s.wait(70);await s.say(F,'...*Bees*, Nella.',A);await s.wait(20);await s.say(B,'How many?',O);await s.wait(70);await s.say(F,'All of them.',A);await s.wait(30);
  await s.say(B,'What are they doing?',O);await s.wait(40);await s.say(F,'*Looking*.',A);await s.wait(50);
  s.jump(F,4);s.jump(B,4);s.music('swatbattle');await s.say(F,'*Back! Go back! GO BACK!*',A);await s.say(B,'I *AM* the back!',O);
  s.sfx('rustle');s.sfx('slash');s.burst([19,29],'leaf',18,{c:'#f0b428'});for(let i=0;i<8;i++){b.px-=1.5;f.px+=1;await s.wait(1);}await s.wait(34);CH5.stare=null;World.panTo(22,34,30);
  await s.all((async()=>{await to(f,20,34,34);await to(f,22,39,34);f.hidden=true;})(),(async()=>{await s.wait(10);await to(b,17,33,30);await to(b,13,34,26);s.sfx('slam');s.shake(3,14);b.hidden=true;await s.wait(50);b.hidden=false;s.sfx('clang');await to(b,20,34,50);await to(b,22,39,34);b.hidden=true;})());
  s.despawn(F);s.despawn(B);s.music(null);await s.camBack(20);await s.wait(50);s.face('player','right');await s.say(M,'...Aww.');await s.wait(50);await s.say(M,'He\'s had a *baby*.');await s.wait(40);s.mapMusic();
}
async function c5Mabel(s){const M='ch05_mabel';
  if(!c5Awake())return s.say(M,G.quest==='c5_dance'?['Halt. Get in line.','...Wait. Is that *the five?* Go! Go! Straight *north*, to the dance floor!']:'Halt. Get in line. This isn\'t the line. This is the *front* of the line.');
  if(G.quest!=='c5_guard')return s.say(M,c5Over()?'We let the moth in on *Thursdays* now. She does everybody\'s *elbows*.':G.quest==='c5_queen'?'Her Majesty\'s waiting, Brenda! Straight *north*. The big doors, with the *crown* on top.':c5Past('c5_guard')?'I\'ve got her *sweater pattern*. Knit one, purl one, *don\'t tell anyone*.':G.quest==='c5_job'?'No stripes, no loitering. The *coat room\'s* over there. *West* side.':'Move along, Brenda. No loitering. This is a *working* hive.');
  s.bars(true);await s.walk('player',[22,34],{speed:12});s.face('player','right');s.face(M,'player');
  if(!flag('c5_desk')){
    await s.say(M,['*Name?*']);await s.choose(null,'',['"...Brenda."'],{});await s.say(M,'Okay, Brenda. It\'s simple. If it\'s a bee, it comes *in*. If it\'s not a bee, it stays *out*.');await s.say(M,'And if you\'re not sure, *sniff* it.');
    const visit=async(id,spr,x)=>{const e=s.spawn({id,sprite:'x',bugSprite:spr,x:21,y:38,dir:'up'});e.solid=false;await s.walk(id,'u1 l2 u3',{speed:11,ghost:true});s.face(id,'right');s.face('player',id);s.face(M,id);return e;};
    await visit('v1','bee');await s.say('v1','Hello, dear. I\'ve got a *suitcase*.',{name:'A VERY ROUND LADY',pic:'bug:bee'});let i=await s.choose(null,'In, or out?',['In','Out'],{});
    if(i===0)await s.say(M,'That\'s a *bumblebee*, Brenda. She\'s the size of a *sofa*.');await s.say('v1','Oh, I\'ve got the wrong house! Mine\'s a *hole*.',{name:'A VERY ROUND LADY',pic:'bug:bee'});await s.walk('v1','d3 r2 d1',{speed:11,ghost:true});s.despawn('v1');
    await c5Panto(s);setFlag('c5_desk');}
  else await s.say(M,'That *bee* is back, Brenda. It says it\'s got all day.');
  const v=s.spawn({id:'v3',sprite:'big:ch05_moth',x:21,y:38,dir:'right'});v.solid=false;s.music(null);await s.walk('v3','u1 l2 u3',{speed:15,ghost:true});s.face('v3','right');v.sprite='big:ch05_mothr';s.face('player','v3');await s.wait(40);
  const T='ch05_moth';await s.say(T,'Hello. I am bee.');await s.wait(50);await s.say(M,'*Name?*');await s.wait(20);await s.read('She leans over and looks at the inside of your collar.');await s.wait(30);await s.say(T,'...*Brenda*.');await s.wait(40);await s.emote(M,'?',36);await s.say(M,'*Two* Brendas?');
  const q=await s.choose(null,'You have a few questions.',['"What do bees say?"','"What\'s your job here?"','(sniff her)'],{});if(q===2)await s.read('She smells like an old *closet*.');await s.say(T,['Bees say... *buzz*. And *honey*. And "I love standing in line".','My job is *licking*.','It is a perfume. It is called *sweater*.'][q]);await s.wait(30);
  await s.say(M,'...Brenda. That\'s not a bee.');await s.wait(16);s.sfx('whistle');s.shake(3,20);await s.say(T,'*SQUEEEEEAK!*',{mood:'shock'});await s.read('Every bee in the hall stops, and sighs, and gets a little *mushy*.');await s.say(M,'It\'s doing the *Queen\'s voice*... It\'s so *soothing*... Brenda... *stop it*...');
  await s.battle({name:'"BRENDA"',sprite:'bug:ch05_moth',who:T,team:[['hawkmoth',24],['hawkmoth',25],['hawkmoth',25]],bg:'hive',music:'trainer',money:520,boss:true,intro:'There can be only one Brenda, and it is *all of us*.',lose:'Okay. I am *not* bee. I am *moth*.',
    events:[{when:'hp',index:1,below:.5,once:true,do:async ui=>{await ui.say(T,'*Squeak?*');await ui.wait(10);await ui.say(M,'...Not falling for it twice. *Mostly* not.');}}]});
  await s.wait(20);await s.say(T,'I only wanted a *taste*. I\'ve been knitting this since *March*.');await s.wait(40);await s.emote(M,'...',40);await s.say(M,'You knitted the *wings*, too?');await s.say(T,'*Twice*. The first ones came out as *socks*.');await s.wait(50);await s.say(M,['...One lick. *ONE*.']);await s.emote('v3','heart',40);await s.say(M,'And you can show me how you did the *elbows*.');
  await s.fadeOut(12);s.despawn('v3');await s.fadeIn(12);s.mapMusic();
  await s.say(M,['Cleaner, nurse, guard. In one *shift*. You\'ll burn out, Brenda.','Here. Have some warm *honey*. Your bugs too.']);s.heal();await s.emote('player','note',36);await s.say(M,'Now. Her *Majesty* wants to see you. Straight *north*, past the dance floor. The big doors, with the *crown* on top.');s.quest('c5_queen');s.bars(false);
}
/** They lounge. It's the job. */
const c5DroneT={bg:'hive',money:600,team:[['honeybee',23],['honeybee',23],['honeybee',24]],get before(){return[(c5R('c5_clean')?'Hey, Brenda.':'Hey, kid with no stripes.')+' We\'re the *drones*. All the boys are. I\'m Barry, that\'s Larry, he\'s also Barry.','We don\'t work. We don\'t sting. We\'re here for the *atmosphere*. ...Oh, fine. *One* fight.'];},won:'I *moved* today. That\'s enough till next summer.'};
defMap('hive',{
  name:'THE HIVE',theme:'ch05_hive',bg:'hive',start:[22,37],startDir:'up',gates:{door:[22,37],sanctum:[22,8]},nohatch:false,
  music:()=>c5Awake()?'hive':'quiet',light:()=>c5Awake()?'#ffe6b0':'#a88878',weather:()=>c5Awake()?'motes':null,
  rows:[
    '############################################',
    '############################################',
    '############################################',
    '############################################',
    '############################################',
    '############################################',
    '##################...ccc...#################',
    '##################...ccc...#################',
    '##################...ccc...#################',
    '##################...ccc...#################',
    '##################...ccc...#################',
    '##################...ccc...#################',
    '##################...ccc...#################',
    '####______#######....ccc....######______####',
    '###________####...............###________###',
    '##__________##.................#__________##',
    '#____________..................____________#',
    '#____________..................____________#',
    '#___________....................___________#',
    '#___________....................___________#',
    '#___________....................___________#',
    '#___________....................___________#',
    '#____________..................____________#',
    '##__________#...................__________##',
    '###________##...................#________###',
    '####______####.................###______####',
    '###############...............##############',
    '#################...........################',
    '###################.......##################',
    '###################.......#######________###',
    '###################.......######__________##',
    '####_______########.......#####____________#',
    '###_________####___.......__###____________#',
    '##_________________________________________#',
    '##_________________________________________#',
    '##_________________________________________#',
    '##___________#________________##__________##',
    '###_________##________________###________###',
    '####_______####______________###############',
    '################____________################',
    '############################################',
    '############################################',
  ],
  objects:[
    ['ch05_floor',17,16,{if:()=>!c5Awake()}],['ch05_floor',17,16,{on:1,if:c5Awake}],
    // the hall and the desk
    ['ch05_desk',24,34,{}],['wax_pillar',16,32,{}],['wax_pillar',27,32,{}],['bee_guard_statue',17,37,{}],['bee_guard_statue',27,37,{}],['honey_wall_window',17,31,{}],['honey_wall_window',26,31,{}],['door_mat',22,37,{}],
    // coat room
    ['ch05_rail',5,31,{id:'coats',label:'Look',talk:c5Coats,if:()=>!c5R('c5_clean')}],['ch05_rail',5,31,{id:'coats',gap:1,label:'Look',talk:c5Coats,if:()=>c5R('c5_clean')}],['bench',4,35,{text:'A bench for putting your six boots on.'}],['wax_candle',3,32,{}],['comb_shelf',9,31,{text:()=>flag('c5_desk')?'Lost and found. Forty left gloves, and the front half of a *bee*. It\'s made of curtains.':'Lost and found. Forty left gloves. Nobody knows which *left*.'}],
    ['sign',11,32,{text:'*COAT ROOM*. If it isn\'t yours, it\'s *Brenda\'s*.'}],
    // honey store
    ['honey_pool',34,31,{}],['honey_pool',38,34,{}],['comb_shelf',33,29,{}],['comb_shelf',36,29,{}],['comb_shelf',39,29,{}],['honey_cell',40,32,{}],['honey_cell',33,36,{}],['honey_cell',34,36,{}],['honey_drip',37,32,{}],['honey_drip',36,36,{}],
    ['pickup',40,36,{item:{id:'honey',n:2,flag:'it_hm7'},if:'!it_hm7'}],
    // bedrooms
    ['ch05_bunk',33,15,{id:'bed1',who:'mess',if:()=>!flag('c5_bed1'),label:'Clean',talk:s=>c5Bed_(s,1)}],['ch05_bunk',33,15,{id:'bed1',if:'c5_bed1',label:'Look',talk:s=>c5Bed_(s,1)}],
    ['ch05_bunk',36,15,{id:'bed2',who:'bee',label:'Clean',talk:s=>c5Bed_(s,2)}],
    ['ch05_bunk',39,15,{id:'bed3',who:'grub',label:'Clean',talk:s=>c5Bed_(s,3)}],
    ...[[33,19,'bee'],[36,19,''],[39,19,'bee'],[33,23,''],[36,23,'bee'],[39,23,'']].map(q=>['ch05_bunk',q[0],q[1],{who:q[2]||undefined,text:q[2]?'Asleep. The night shift. There\'s a tiny pair of boots by the bed.':'A made bed. The corners are *six-sided*.'}]),
    ['pickup',37,25,{item:{id:'leafwrap',n:2,flag:'it_hm8'},if:'!it_hm8'}],
    // nursery
    ...[3,5,7,9].flatMap(x=>[15,18,22].map((y,i)=>['ch05_cot',x-(i&1),y,{shout:(x+y)%3===0?1:undefined,text:['BRENDA!','*BRENDA!*','(...zzz... brenda...)'][(x+y)%3]}])),['wax_candle',3,14,{}],['wax_candle',10,14,{}],['honey_cell',4,25,{}],['honey_cell',9,25,{}],
    // the way up
    ['bee_guard_statue',19,8,{}],['bee_guard_statue',25,8,{}],['wax_pillar',18,6,{}],['wax_pillar',26,6,{}],['wax_candle',20,6,{}],['wax_candle',24,6,{}],
    ['ch05_dais',21,4,{door:{to:'sanctum',at:'door',dir:'up',need:()=>c5R('c5_queen'),no:()=>!c5Awake()?'It\'s a very big door, and there are nine hundred bees in front of it. They\'re all waiting for the *dance*.':G.quest==='c5_job'?'"Hey! You can\'t just walk IN there! You don\'t even have a *uniform!*"':`"*Brenda!* You can\'t just walk IN there! You haven\'t even done the *${G.quest==='c5_clean'?'beds':G.quest==='c5_nurse'?'babies':'front desk'}!*"`}}],
    ['wax_pillar',13,17,{}],['wax_pillar',30,17,{}],['wax_pillar',13,23,{}],['wax_pillar',30,23,{}],['honey_drip',15,14,{}],['honey_drip',29,14,{}],
  ],
  npcs:[
    {id:'ch05_forebee',sprite:'x',bugSprite:'ch05_forebee',x:26,y:27,dir:'left',noturn:true,talk:c5Forebee},
    {id:'ch05_mabel',sprite:'x',bugSprite:'ch05_mabel',x:23,y:34,dir:'left',noturn:true,talk:c5Mabel},
    {id:'ch05_matron',sprite:'x',bugSprite:'ch05_matron',x:9,y:20,dir:'right',talk:c5Matron},
    {id:'ch05_barry',name:'BARRY',sprite:'x',bugSprite:'ch05_drone',x:36,y:34,dir:'left',if:c5Awake,trainer:c5DroneT,talk:s=>s.say('ch05_barry',c5Over()?'We went *outside*. Won\'t be doing that again.':'Still here. Still *atmosphere*.',{pic:'bug:ch05_drone'})},
    {id:'c5_larry',name:'LARRY',sprite:'x',bugSprite:'ch05_drone',x:37,y:31,dir:'down',if:c5Awake,talk:s=>s.say('c5_larry','I had a job once. It was *awful*. It had a Tuesday in it.',{pic:'bug:ch05_drone'})},
    {id:'c5_barry2',name:'ALSO BARRY',sprite:'x',bugSprite:'ch05_drone',x:34,y:34,dir:'right',if:c5Awake,talk:s=>s.say('c5_barry2','I\'m only here because I *live* here.',{pic:'bug:ch05_drone'})},
    {id:'c5_que',name:'A PATIENT BEE',sprite:'x',bugSprite:'honeybee',x:()=>c5Awake()?28:21,y:()=>c5Awake()?28:33,dir:'up',talk:s=>s.say('c5_que',c5Past('c5_queen')?'I got in another line. You get a *taste* for it.':c5Awake()?'I was at the front! Four days! It was the line for the *bathroom*.':['I\'ve been in this line since *Tuesday*.','I don\'t know what it\'s for. I\'ve come too far to ask.'],{pic:'bug:honeybee'})},
    {id:'c5_wax',name:'A BUILDER',sprite:'x',bugSprite:'honeybee',x:16,y:26,dir:'right',talk:s=>s.say('c5_wax',c5Awake()?'Six sides. Always six. I tried *seven* once. We don\'t talk about the east wing.':'Waiting on instructions. I\'ve been holding this wax since I was a *grub*. It\'s getting *personal*.',{pic:'bug:honeybee'})},
    {id:'c5_scout',name:'A SCOUT',sprite:'x',bugSprite:'honeybee',x:29,y:21,dir:'left',talk:s=>s.say('c5_scout',c5Awake()?'I don\'t like *rain*. Her Majesty can\'t *stand* it. One wet bug and the whole court\'s under a leaf.':'I know there\'s a flower. I know there\'s a *me*. It\'s the *middle part* I\'ve lost.',{pic:'bug:honeybee'})},
    {id:'ch05_brenda',sprite:'x',bugSprite:'honeybee',x:6,y:33,dir:'up',if:()=>c5R('c5_night'),talk:s=>s.say('ch05_brenda',c5Over()?['Everybody keeps telling me what I *did* last weekend.','I saved the *world*, apparently. I was in the bathtub.']:flag('c5_brn')?'Keep the jacket. It\'s nice, being two people. I get two *dinners*.':(setFlag('c5_brn'),['Has anyone seen my *jacket?* I was in the shower. It was a long shower.','Everybody keeps saying *great job*. What did I *do?*']))},
    ...C5_KIDS.map(([id],i)=>({id,sprite:'x',bugSprite:id,x:[26,18,24,20,22][i],y:[18,18,23,23,19][i],dir:i&1?'right':'left',solid:false,if:()=>c5Awake()&&!CH5.dance&&!c5R('c5_night'),talk:s=>s.say(id,{ch05_north:'Nine minutes, clover. *Next*.',ch05_east:'Somebody asked me the way. I *told* them.',ch05_south:'They let me do the *long* version at lunchtime.',ch05_west:'This is just my *day* job.',ch05_keith:'Up. It\'s *up*. Honestly, look at my *arm*.'}[id])})),
  ],
  exits:[{x:21,y:39,w:3,h:1,to:'hivemeadow',at:'hive',dir:'down'}],
  triggers:[{x:18,y:27,w:9,h:3,if:()=>G.quest==='c5_dance',run:c5Dance}],
  drawUnder(g,cx,cy,t){c5Comb(g,cx,cy,t);c5Beams(g,t);c5Lanes(g,t,c5Awake());},
  onEnter(){CH5.dance=null;CH5.stare=null;},onLoad(){CH5.dance=null;CH5.stare=null;},
  lights(glow,t){const D=CH5.dance;if(D)for(const id in D.k){const e=World.ent('d_'+id);if(e)glow(e.px+8,e.py+4,44,C5_HUE[id],.95);const[dx,dy]=C5_WAY[id];if(D.k[id]>1)for(let i=1;i<5;i++)glow(22.5*16+dx*i*34,20.5*16+dy*i*30,46,C5_HUE[id],Math.min(1,(D.k[id]-1)/20)*(.9-i*.12));}if(!c5Awake())return;glow(22.5*16,20*16,150,'#ffd070',.5+Math.sin(t*.05)*.08);},
});
/** Which way each of them points, and what colour that is. */
const C5_HUE={ch05_north:'#80c8ff',ch05_east:'#ff90b0',ch05_south:'#b8f088',ch05_west:'#ffb040',ch05_keith:'#fff0a8'},C5_WAY={ch05_north:[0,-1],ch05_east:[1,0],ch05_south:[0,1],ch05_west:[-1,0],ch05_keith:[0,0]};
/** A beam from the middle of the floor, all the way out of the building. */
function c5Beams(g,t){const D=CH5.dance;if(!D)return;const X0=22.5*16,Y0=20.5*16;for(const id in D.k){const v=++D.k[id],u=clamp((v-46)/26,0,1);if(!u)continue;const[dx,dy]=C5_WAY[id],c=C5_HUE[id];g.save();g.globalCompositeOperation='lighter';g.globalAlpha=.5+Math.sin(t*.12)*.08;
    if(!dx&&!dy){for(let r=0;r<3;r++){g.strokeStyle=c;g.lineWidth=2;const k=((t*.012+r/3)%1);g.globalAlpha=(1-k)*.7;g.beginPath();g.ellipse(X0,Y0,k*78,k*66,0,0,7);g.stroke();}}
    else{const L=u*230,a=[X0+dx*14,Y0+dy*12],b=[X0+dx*L,Y0+dy*L*.95],w0=7,w1=7+u*26,q=g.createLinearGradient(a[0],a[1],b[0]+dx,b[1]+dy);q.addColorStop(0,c);q.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=q;g.beginPath();g.moveTo(a[0]-dy*w0,a[1]-dx*w0);g.lineTo(a[0]+dy*w0,a[1]+dx*w0);g.lineTo(b[0]+dy*w1,b[1]+dx*w1);g.lineTo(b[0]-dy*w1,b[1]-dx*w1);g.closePath();g.fill();}
    g.restore();}}
/** Behind the walls there is more hive. Cells and cells of it, some full, some asleep, a few looking back. */
let c5CombC=null;
function c5Comb(g,cx,cy,t){const M=World.map;if(!c5CombC||c5CombC.m!==M){const W=M.w*16,H=M.h*16,p=new Px(W,H),K=CH5.K,open=(x,y)=>{const i=x/16|0,ty=y/16|0;for(let j=ty;j<=ty+2;j++){const r=M.rows[j];if(r&&r[i]&&r[i]!=='#')return true;}return false;};
    const eyes=[];for(let r=0,y=6;y<H;y+=12,r++)for(let x=(r&1)*7+7;x<W;x+=14){if(open(x-10,y-12)||open(x+10,y+8)||open(x+10,y-12)||open(x-10,y+8))continue;const h=hash2(x,y);p.poly(K.hex(x,y,8,.5,1),'#6c3818');p.poly(K.hex(x,y,6.6,.5,1),h<.42?'#3a1a12':h<.8?'#8c4c14':'#7a4420');
      if(h>=.42&&h<.8){p.poly(K.hex(x,y+1,5.4,.5,1),'#a86418');p.rect(x-3,y-3,3,1,'#d09038');}else if(h>=.8){p.ell(x,y,4,3.6,'#8c5428');p.rect(x-2,y-2,2,1,'#a87040');}else if(h<.09)eyes.push([x,y]);}
    c5CombC={m:M,c:p.canvas(),eyes};}
  g.drawImage(c5CombC.c,cx,cy,VW,VH,cx,cy,VW,VH);if(!c5Awake())return;for(const[x,y]of c5CombC.eyes){const q=(t+hash2(x,y,3)*400)%400;if(q<8)continue;g.fillStyle='#f8d048';const d=q>200?1:0;g.fillRect(x-3+d,y-1,2,2);g.fillRect(x+1+d,y-1,2,2);}}
/** The lanes: loops of tiles the workers walk, round the floor, out to every room and back. */
const C5_LANES=[[[20,38],[20,31],[18,29],[14,25],[13,20],[11,20],[4,20],[4,19],[11,19],[14,18],[16,14],[20,12],[20,9]],[[24,9],[24,12],[28,14],[30,18],[33,18],[41,18],[41,21],[33,21],[30,21],[29,26],[25,29],[24,31],[24,33],[23,38]],[[15,34],[11,34],[4,34],[4,33],[11,33],[15,32],[19,30],[25,30],[29,32],[33,33],[36,33]]];
function c5Lanes(g,t0,on){let t=t0-(CH5.lag||0);if(CH5.stare){t=CH5.stareT=CH5.stareT||t;on=false;}else if(CH5.stareT){CH5.lag=t0-CH5.stareT;t=CH5.stareT;CH5.stareT=0;}const eye=CH5.stareT?CH5.stare:null;C5_LANES.forEach((L,l)=>{let len=0;const S=[];for(let i=1;i<L.length;i++){const d=Math.hypot(L[i][0]-L[i-1][0],L[i][1]-L[i-1][1]);S.push([len,d,L[i-1],L[i]]);len+=d;}
  const n=Math.floor(len/1.7);for(let i=0;i<n;i++){let u=(i*1.7+(on||eye?t*.035:0))%len;const q=S.find(q=>u<q[0]+q[1])||S[S.length-1],k=(u-q[0])/q[1],x=lerp(q[2][0],q[3][0],k)*16,y=lerp(q[2][1],q[3][1],k)*16,dx=q[3][0]-q[2][0];const b=on?Math.abs(Math.sin(t*.2+i))*2:((t+i*37)%190<8?1:0);
    g.fillStyle='rgba(80,40,10,.22)';g.beginPath();g.ellipse(x+8,y+14,5,2,0,0,7);g.fill();g.drawImage(BugArt.mini('honeybee',(eye?eye[0]*16>=x:dx>=0)?'right':'left',on?((t+i*5)>>3)&1:0),Math.round(x),Math.round(y-1-b));if(on&&i%3===0){g.fillStyle=['#ffb830','#f8f0d0','#f07090'][(i/3|0)%3];g.fillRect(Math.round(x+6),Math.round(y-3-b),4,3);}}});}
/** Double doors in the comb, with a crown on. The Queen is in. */
defObj('ch05_dais',{w:3,h:2,doorX:1,size:[72,76],frames:4,fps:3,light:{x:24,y:-30,r:60,c:'#ffd070',a:.9},art(p,o,s,f){const cx=36,b=73,H=CH5.HON,W=CH5.WX,K=CH5.K;p.poly([[2,b],[2,28],[18,8],[54,8],[70,28],[70,b]],W[1]);p.poly([[4,b],[4,29],[19,10],[53,10],[68,29],[68,b]],W[3]);p.poly([[10,b],[10,32],[22,17],[50,17],[62,32],[62,b]],H[1]);p.poly([[12,b],[12,33],[23,19],[49,19],[60,33],[60,b]],'#6c1c50');
  for(let y=20;y<b;y+=9)for(let x=14;x<60;x+=9){if(p.get(x+4,y+4)>>>24!==255)continue;p.poly(K.hex(x+(y/9&1)*4+2,y+5,4,0),(x+y)%3?'#882860':'#a03878');}p.rect(cx-1,19,2,b-19,'#4c1038');for(const x of[cx-6,cx+4]){p.ell(x+1,50,2,3,H[3]);p.set(x,48,H[4]);}p.poly([[23,19],[49,19],[53,24],[19,24]],H[2]);p.rect(14,b-4,44,4,H[2]);p.rect(14,b-4,44,1,H[4]);
  p.sprite(cx-9,0,['g...g.g...g......','gg.ggg.ggg.gg....','ggggggggggggg....','grggbggrggbgg....'],{g:H[3],r:'#e83c68',b:'#58b8f0'});p.sprite(cx-7,0,['..'],{});if(f===1)K.twinkle(p,cx-8,3,2);for(const x of[7,65]){p.ell(x,40+(f&1),3,4,'#fff0a0');p.ell(x,41,2,2.4,'#fff');p.rect(x-2,45,4,3,H[1]);}p.outline();}});

// ══ THE SANCTUM ═══════════════════════════════════════════════
async function c5Queen(s){const Q='queenbee',E='queen';
  if(G.quest!=='c5_queen'){return s.say(Q,c5Over()?['So your pillbug was the *King*. ...Don\'t look so surprised, dear. I always knew.','I\'m only a *Queen*. But I know a King when one rolls past.']:c5Night()?['Out my front door, down the steps, and *west*, to the very end of the path. That\'s the *barley hill*.','Stand in the *middle*, open the jar, and hold on to your hat.']:'Come see me when you\'re back, dear. Bring *both* of you.');}
  s.bars(true);await s.walk('player',[9,10],{speed:18});s.face('player','up');
  if(!flag('c5_q1')){
    s.music(null);await s.wait(40);await s.say(Q,'Come closer, dear. I don\'t bite. I\'ve got *people* for that.');await s.walk('player','u1',{speed:24});await s.wait(30);
    await s.say(Q,'You are not Brenda.');await s.wait(60);await s.say(Q,'Brenda is *excellent*.');await s.wait(40);
    await s.say(Q,['But somebody found my five, and sent them home.','And somebody started at the *bottom* of my house, and worked all the way *up*.','Beds, babies, front desk. They tell me you were *bad* at all of it. But you did all of it.']);await s.wait(30);
    // and then she notices
    await s.emote(E,'!',40);await s.wait(20);await s.say(Q,'What\'s in the *bag*, dear?');await s.wait(50);
    const q=World.ent(E);await s.read('She stands up. It takes a while. There\'s a lot of her.');for(let i=0;i<16;i++){if(q)q.py+=1;await s.wait(3);}if(q){q.y=7;q.fy=7;q.py=7*16;}await s.wait(50);
    await s.read('And then the Queen of forty thousand bees, very slowly, *bows*.');s.sfx('hum');for(let i=0;i<=24;i++){if(q)q.z=-ease.inOut(i/24)*9;await s.wait(1);}for(let i=0;i<20;i++){for(const id of['att1','att2','att3','att4']){const a=World.ent(id);if(a)a.z=-Math.min(3,i/5);}await s.wait(2);}
    await s.read('So does everybody else in the room.');await s.wait(50);const i=await s.choose(null,'You...',['Bow back','Look behind you'],{});if(i){s.face('player','down');await s.wait(40);await s.read('There isn\'t anybody behind you.');s.face('player','up');}
    await s.say(Q,'Not to *you*, dear.');await s.wait(50);await s.read('Something rustles in the bag. It sounds like *potato peel*.');await s.wait(30);if(q)q.z=0;for(const id of['att1','att2','att3','att4']){const a=World.ent(id);if(a)a.z=0;}
    await s.wait(20);await s.say(Q,'Now. There\'s a young person at my gate, looking at a flower. They think I can\'t see them.');await s.wait(20);s.music('sad');
    await s.say(Q,['They\'ve come every summer for ten years, all the way up my steps, with an empty *jar*.','I thought it was for *toast*.']);await s.wait(20);
    await s.say(Q,'They wanted to know if there was any honey that would wake somebody *up*.');await s.wait(70);
    await s.say(Q,'I told them the truth. Honey couldn\'t wake you. You weren\'t only asleep, dear. You were *listening* to something.');await s.wait(60);await s.say(Q,'And the next summer, there they\'d be. With the jar.');await s.wait(80);
    setFlag('c5_q1');s.music(null);await s.say(Q,['Well! I don\'t hand out crests for being *kind*. I\'d have none left.','Let\'s see if you\'re any *good*.']);}
  else{const q=World.ent(E);if(q){q.y=7;q.fy=7;q.py=7*16;}await s.say(Q,hasCrest('honey')?'Now. Where *were* we, dear?':'Back again? *Good*. I just sat down.');}
  if(!hasCrest('honey')){await s.battle({name:'THE QUEEN BEE',sprite:'bug:queenbee',who:Q,team:[['honeybee',26],['ladybug',26],['honeybee',26],['queenbee',28]],bg:'sanctum',music:'boss',boss:true,money:1500,intro:'It\'s *Queen, dear*. Not "Your Majesty". We\'re not at a *wedding*.',lose:'Oh, *well done*. I haven\'t been hit like that since I was a *grub*.',
    events:[{when:'start',do:async ui=>{await ui.say('ch05_forebee','You show her, *BRENDA!* ...Wait. Who am I cheering for?');}},
      {when:'hp',index:3,below:.62,once:true,do:async ui=>{await ui.say(Q,'Tea, please, girls.');ui.sfx('heal');ui.burst('foe',['#fff8e0','#f8d048'],30);await ui.heal('foe',.3);await ui.msg('The attendants brought her a little cup of royal jelly!');}},
      {when:'hp',index:3,below:.3,once:true,do:async ui=>{ui.music('hum');ui.flash('#ffd060',14);ui.shake(3,50);await ui.msg('Forty thousand bees begin to hum. You can feel it in your *teeth*.');ui.stage('foe',{atk:1});ui.hum(30);await ui.say(Q,'Hear that? That\'s just *Tuesday*, dear. Hum *back*.');}}]});
  s.music('memory');await s.wait(30);await s.say(Q,['Come here. Stand up straight. There.','It was my mother\'s, and hers, and hers. Watch the *pin*.']);await s.crest('honey');}
  // the bee line
  s.mapMusic();await s.wait(20);
  const hop=async(id,x,y,i)=>{const e=s.spawn({id:'q_'+id,sprite:'x',bugSprite:id,x,y:15,dir:x<9?'right':'left'});e.solid=false;await s.wait(i*6);await s.walk('q_'+id,[x,y],{speed:5,ghost:true});s.face('q_'+id,'player');};
  s.sfx('buzz');await s.all(...C5_KIDS.map(([id],i)=>hop(id,[6,12,7,11,8][i],[9,9,10,10,11][i],i)));
  await s.say(Q,'My five have asked to carry you around. I said you were *heavy*. They said they\'d *noticed*.');
  await s.say('ch05_keith',['*Ahem*. Welcome aboard THE BEE LINE. I\'m Keith, and I\'ll be doing *all* of the talking.','We go anywhere you\'ve been. Open your *map*, pick a place, and keep your knees *inside* the bee.']);setFlag('fastTravel');s.sfx('crest');await s.read(['*THE BEE LINE is running!*','Open the menu, pick MAP, and choose any place you\'ve been. The five of them will take you.']);
  s.music('memory');await s.wait(20);
  await s.say(Q,['Sit. Not there, dear, that\'s a *footstool*.','...He says he doesn\'t mind.']);await s.wait(20);
  await s.say(Q,['You\'ve heard parts of this story already. The frogs know some. The mushrooms know some.','We\'ve got the *pictures*.']);
  await s.scene('ch05_tale',{});await s.wait(30);s.mapMusic();
  await s.say(Q,'A moss king\'s no good. A frog king\'s no good. It has to be somebody they\'d *all* follow.');await s.wait(30);await s.say(Q,'There must be a *King*, little one.');await s.wait(70);await s.say(Q,'I am only a *Queen*.');await s.wait(50);await s.read('She isn\'t looking at you when she says it.');await s.wait(40);
  await s.say(Q,'And this. *Don\'t* put it on toast.');s.sfx('open');await s.wait(10);await s.give('madhoney',1);await s.wait(10);
  await s.say(Q,['Some of my girls fly a long way out, to a flower that only grows where something once *fell* out of the sky.','This is what they bring back. We call it *mad honey*. One taste, and you can see who\'s been here *all along*.']);
  const w=await s.choose(null,'',['"Who\'s been here all along?"','"Does it taste good?"'],{});await s.say(Q,w?'For about a second, dear.':'I couldn\'t say, dear. Somebody who\'s running *late*, I think.');
  await s.say(Q,['Eat it after dark, up on the *barley hill*. Go down my front steps, then *west*, to the very end of the path.','Stand right in the *middle*. Off you go, dear. It\'s nearly dark now.']);
  await s.all(...C5_KIDS.map(async([id],i)=>{const k='q_'+id;await s.wait(i*8);await s.walk(k,[9,15],{speed:5,ghost:true});s.despawn(k);}));setFlag('c5_bq');s.rest('beehouse',9,4,'left');s.quest('c5_night');s.refresh();s.bars(false);
}
defMap('sanctum',{
  name:'THE SANCTUM',theme:'ch05_hive',music:()=>c5Past('c5_queen')?'hive':'memory',bg:'sanctum',light:'#ffd8a0',weather:'motes',nocompanion:false,start:[9,14],startDir:'up',gates:{door:[9,14]},
  rows:[
    '###################',
    '###################',
    '###################',
    '###_____________###',
    '##_______________##',
    '#______ccccc______#',
    '#______ccccc______#',
    '#_______ccc_______#',
    '#_______ccc_______#',
    '#_______ccc_______#',
    '#_______ccc_______#',
    '#_______ccc_______#',
    '#_______ccc_______#',
    '##______ccc______##',
    '###_____ccc_____###',
    '########ccc########',
    '###################',
  ],
  objects:[['throne_queen',7,3,{}],['wax_pillar',5,6,{}],['wax_pillar',13,6,{}],['wax_pillar',4,10,{}],['wax_pillar',14,10,{}],['wax_candle',6,5,{}],['wax_candle',12,5,{}],['honey_pool',1,7,{}],['honey_pool',15,7,{}],['honey_cell',2,4,{}],['honey_cell',16,4,{}],['bee_guard_statue',6,14,{}],['bee_guard_statue',12,14,{}],['honey_wall_window',3,1,{}],['honey_wall_window',14,1,{}],['honey_drip',5,3,{}],['honey_drip',13,3,{}],
    ['ch05_amber',2,11,{id:'amber',label:'Look',talk:c5Amber}],['ch05_stool',13,8,{text:'A footstool. It\'s for *feet*. It has six little dents.'}],['comb_shelf',15,11,{text:'Ten small jars, all empty, all washed. There\'s a label on each. They\'re *dates*. They\'re all in the summer.'}]],
  npcs:[{id:'queen',sprite:'big:queenbee',x:9,y:6,dir:'left',noturn:true,talk:c5Queen},...[['att1',6,8],['att2',12,8],['att3',6,10],['att4',12,10]].map(([id,x,y])=>({id,name:'AN ATTENDANT',sprite:'x',bugSprite:'ch05_matron',x,y,dir:x<9?'right':'left',noturn:true,talk:s=>s.say(id,c5Past('c5_queen')?'I bowed. I don\'t know *why* I bowed. I had a *tray*.':'Stand up straight. Not *that* straight. You\'ll frighten her.',{pic:'bug:ch05_matron'})}))],
  exits:[{x:8,y:15,w:3,h:1,to:'hive',at:'sanctum',dir:'down'}],
  triggers:[{x:7,y:10,w:5,h:2,if:()=>G.quest==='c5_queen',run:c5Queen}],
  lights(glow,t){glow(9.5*16,6*16,90,'#ffc860',.8);},
});
defObj('ch05_stool',{w:1,h:1,solid:false,size:[18,16],art(p){p.ball(9,7,8,5,'#a83c74');p.rect(2,8,15,3,'#f0b428');p.rect(3,11,2,3,'#a8703c');p.rect(13,11,2,3,'#a8703c');p.outline();}});
/** A lump of very old tree sap, with something in it that isn't a leaf. */
async function c5Amber(s){
  if(flag('c5_slip')){await s.read(['A lump of amber the size of a football. There\'s a small beetle in it, reading.','It\'s still on the first line. It\'s had a *long* time.']);return;}
  await s.read(['A big lump of old, old amber. There\'s a little beetle in it, and a *leaf*.','It has writing on it. Leaves don\'t *have* writing.']);await s.wait(20);s.music(null);
  await s.read(['*"SORRY WE MISSED YOU. We came by today, but you were..."* and then a word like *swamp*.','*"We will try again TOMORROW."*']);await s.wait(30);const a=World.ent('att3');if(a)await s.say('att3','That? It\'s been here since before the *Hive*. We built around it. We think it\'s a *poem*.',{pic:'bug:ch05_matron'});
  setFlag('c5_slip');addItem('slip');s.sfx('item');await s.read('You hold your own slip up next to it. It\'s the same *handwriting*.');s.mapMusic();
}

// ══ THE OLDEST STORY, IN TILES ════════════════════════════════
// The wall behind the throne is made of wax cells, and every cell knows eleven
// pictures. Each tableau is a 64×36 painting; each pixel of it is one hexagon.
const C5_TW=64,C5_TH=36;
const c5Tab=(()=>{const W=C5_TW,H=C5_TH,mk=f=>{let c=null;return()=>c||(c=(()=>{const p=new Px(W,H);f(p);return p;})());};
  const sky=(p,a,b,h=H)=>{for(let y=0;y<h;y++)p.rect(0,y,W,1,mix32(a,b,y/h));},stars=(p,n,h)=>{for(let i=0;i<n;i++)p.set(hash2(i,1)*W|0,hash2(i,2)*h|0,i%4?'#c8b8f0':'#fff8d0');};
  const ground=(p,y0,c,rough=2)=>{const r=ramp(c);for(let x=0;x<W;x++){const y=y0+Math.round(Math.sin(x*.17)*rough+Math.sin(x*.41+1)*rough*.5);for(let y1=y;y1<H;y1++)p.set(x,y1,y1===y?r[3]:hash2(x>>1,y1>>1,5)<.14?r[1]:r[2]);}};
  const box=(p,x,y,s,up=true)=>{p.rect(x,y,s,s,'#c08848');p.rect(x,y,s,1,'#e8b878');p.rect(x,y,1,s,'#e8b878');p.rect(x+s-1,y,1,s,'#8c5828');p.rect(x,y+s-1,s,1,'#8c5828');p.rect(x+(s>>1)-1,y,2,s,'#f0dca8');};
  const spire=(p,x,y,h,w)=>{for(let j=0;j<h;j++){const k=w*(j<w?Math.sqrt(1-Math.pow(1-j/w,2)):1)*(.8+.2*j/h);for(let i=-Math.ceil(k);i<=Math.ceil(k);i++)if(Math.abs(i)<=k)p.set(x+i,y-h+j,i<-k*.3?'#fff4e8':i<k*.4?'#e8d0dc':'#b898b8');}};
  const mother=(p,x,y,s=1)=>{p.rect(x-2*s,y-5*s,4*s+1,5*s,'#f0dce8');p.rect(x-2*s,y-5*s,1,5*s,'#fff');p.ell(x,y-7*s,6*s,3.6*s,'#e8a0c8');p.ell(x-1,y-8*s,4*s,2*s,'#f8c8e0');p.rect(x-6*s,y-5*s,12*s+1,1,'#b870a0');p.set(x-1,y-3*s,'#402040');p.set(x+1,y-3*s,'#402040');};
  const threads=(p,x,y,n,c='#f8f0ff')=>{for(let i=0;i<n;i++){let a=(i/n)*Math.PI*.9+.16,px=x,py=y;for(let k=0;k<44;k++){a+=(hash2(i,k)-.5)*.5;px+=Math.cos(a);py+=Math.sin(a)*.42;if(py>=H||px<0||px>=W)break;p.set(px,py,k%7===3?'#ffe890':c);}}};
  const bug=(p,x,y,c,d=1)=>{p.rect(x-1,y,3,2,c);p.set(x+d*2,y,'#2c1838');p.set(x+d*3,y-1,'#2c1838');p.set(x-1,y+2,'#2c1838');p.set(x+1,y+2,'#2c1838');};
  return[
    mk(p=>{sky(p,'#0c0a24','#3c2c54');stars(p,60,22);p.ell(52,7,4,3.4,'#e8e0f0');p.ell(50.6,6.4,3,2.6,'#fffaf4');ground(p,25,'#6c6474',2);for(const[x,y]of[[10,29],[30,31],[48,28],[20,33]]){p.ell(x,y,3,1.2,'#484058');p.rect(x-2,y-1,5,1,'#8c8494');}}),
    mk(p=>{sky(p,'#0c0a24','#4c3060');stars(p,50,24);ground(p,28,'#6c6474',1.4);for(let i=0;i<26;i++){const x=62-i,y=1+i*.62;p.rect(x-1,y-1,2,3,i>19?'#fff8d0':i>10?'#f8b848':'#c85840');}box(p,30,12,9);p.ell(34,17,0,0,'#fff');for(const[x,y]of[[27,15],[28,21],[41,24]])p.set(x,y,'#ffe890');}),
    mk(p=>{sky(p,'#2c2048','#a86878');stars(p,20,10);ground(p,27,'#7c6c74',1);p.ell(32,29,15,2.6,'#4c4054');box(p,24,13,16);const u='#d04048';p.rect(31,22,2,4,u);p.rect(29,24,6,1,u);p.rect(30,25,4,1,u);p.rect(31,26,2,1,u);p.rect(27,16,3,1,'#5c3c20');p.rect(33,17,4,1,'#5c3c20');p.set(44,22,'#fff8d0');p.set(20,18,'#fff8d0');}),
    mk(p=>{sky(p,'#3c2850','#d88c88');ground(p,24,'#8c7470',1);p.rect(38,16,10,9,'#c08848');p.rect(36,15,5,1,'#e8b878');p.rect(46,14,5,1,'#e8b878');p.rect(39,17,8,2,'#4c2c18');mother(p,24,25,1);for(let i=0;i<14;i++)p.set(24+Math.cos(i*2.4)*(6+i*.8),14-Math.abs(Math.sin(i*1.7)*9),i%2?'#ffe890':'#f8c8e0');threads(p,24,26,3);}),
    mk(p=>{sky(p,'#583c70','#f0b088');p.ell(50,14,6,5,'#ffe0a0');p.ell(50,14,4,3.4,'#fff8d8');for(const[x,h,w]of[[8,20,2],[17,27,3],[27,15,2],[56,24,3],[45,13,2]])spire(p,x,27,h,w);ground(p,26,'#94785c',1);mother(p,36,27,1.2);threads(p,36,28,7);}),
    mk(p=>{sky(p,'#486088','#f0c8a0');for(let y=20;y<H;y++)for(let x=0;x<34-(y-20)*.4;x++)p.set(x,y,(x+y*3)%11<2?'#a0e0f0':y%3?'#3c88b8':'#58a8d0');for(let y=22;y<H;y++)for(let x=Math.round(34-(y-20)*.4);x<W;x++)p.set(x,y,y===22?'#f0d8a0':hash2(x,y)<.1?'#b89060':'#d8b47c');spire(p,54,23,17,2.4);mother(p,47,24,1.2);bug(p,30,24,'#d86848');bug(p,24,27,'#58a868');bug(p,35,28,'#e0a040');bug(p,17,24,'#8868c0');}),
    mk(p=>{sky(p,'#2c2050','#7c4870');ground(p,30,'#6c5058',0);p.ell(32,18,20,14,'#a85878');p.ell(32,18,17,12,'#e88898');p.ell(32,18,13,9,'#ffd0a0');p.ell(32,18,8,6,'#fff4d0');p.limb([[0,28],[12,26],[22,21],[30,18]],2.4,1,['#8870a8','#c0a8d8','#f0e4ff','#fff','#fff']);p.limb([[64,27],[54,25],[44,21],[36,18]],2.4,1.1,['#3c1c20','#5c2c28','#8c4838','#c07050','#e8a070']);p.limb([[50,23],[48,28],[46,33]],1,.7,['#3c1c20','#5c2c28','#8c4838','#c07050','#e8a070']);p.rect(32,17,2,2,'#ffffff');for(let i=0;i<8;i++)p.rect(33+Math.cos(i*.785)*6,18+Math.sin(i*.785)*5,1,1,'#fff');}),
    mk(p=>{sky(p,'#68c0f0','#f8f0c0');p.ell(10,8,4,3.4,'#fff8d0');ground(p,23,'#68b850',2);for(let i=0;i<16;i++){const x=3+i*4,y=21+Math.round(Math.sin(x*.17)*2)-1;p.set(x,y+1,'#3c8c48');p.set(x,y,['#f05878','#f8d048','#fff','#c078f0'][i&3]);p.set(x,y-1,['#f05878','#f8d048','#fff','#c078f0'][i&3]);}for(let x=0;x<W;x++){p.set(x,28+Math.round(Math.sin(x*.3)*1.6),'#ffe890');p.set(x,31+Math.round(Math.sin(x*.22+2)*2),'#fff8e0');if(x%8===0)for(let y=24;y<30;y++)p.set(x+(y&1),y,'#ffe890');}for(const[x,y,c]of[[14,12,'#f8b830'],[26,8,'#e86878'],[38,13,'#8868d0'],[50,9,'#58b868'],[32,16,'#f8b830']]){bug(p,x,y,c);p.set(x,y-1,'#fff');p.set(x-1,y-2,'#fff');}}),
    mk(p=>{sky(p,'#241440','#54285c');p.ell(32,18,30,16.6,'#6c3868');p.ell(32,18,28,15,'#3c1c4c');['#5aa848','#3a90d0','#a860c0','#f0a0d0','#f0b428','#d08848','#40e0c0','#c84838'].forEach((c,i)=>{const a=i*Math.PI/4-Math.PI/2,x=32+Math.cos(a)*22,y=18+Math.sin(a)*12.4;p.ell(x,y,3.4,2.8,mix32(c,'#201030',.5));p.ell(x,y,2.6,2.1,c);p.set(x-1,y-1,'#fff');for(let k=0;k<7;k++)p.set(lerp(x,32,.25+k*.08),lerp(y,18,.25+k*.08),mix32(c,'#3c1c4c',.4));});p.rect(30,14,1,8,'#f0c860');p.rect(34,14,1,8,'#c08830');p.rect(30,18,5,2,'#e85878');p.rect(30,14,5,1,'#ffe8a0');p.set(30,22,'#c08830');p.set(34,22,'#c08830');}),
    mk(p=>{p.rect(0,0,W,H,'#241440');p.ell(32,20,26,15,'#4c2458');p.ell(32,21,17,10,'#7c3c6c');p.rect(26,14,2,17,'#f0c860');p.rect(36,14,2,17,'#c08830');p.rect(26,13,12,2,'#ffe8a0');p.rect(26,22,12,4,'#e85878');p.rect(26,22,12,1,'#f8a0b0');p.rect(28,7,8,3,'#f8d048');p.set(28,6,'#f8d048');p.set(30,6,'#f8d048');p.set(33,6,'#f8d048');p.set(35,6,'#f8d048');p.rect(28,9,8,1,'#c08820');p.set(26,4,'#fff');p.set(38,8,'#fff');}),
    mk(p=>{sky(p,'#68c0f0','#f8f0c0');ground(p,23,'#68b850',2);for(let i=0;i<16;i++){const x=3+i*4,y=20+Math.round(Math.sin(x*.17)*2);p.set(x,y+1,'#3c8c48');p.set(x,y,['#f05878','#f8d048','#fff','#c078f0'][i&3]);}for(let y=0;y<H;y++)for(let x=0;x<W;x++){const d=x+Math.sin(y*.5)*3+hash2(x,y)*5;if(d<40){const v=p.get(x,y),g=((v&255)*.3+((v>>8)&255)*.59+((v>>16)&255)*.11)*.8|0;p.set(x,y,rgbHex(g,g,Math.min(255,g+12)));}}}),
  ];})();
const C5_LINES=[
  'Once, there was nobody home. Just rock and rain and a very long *echo*.',
  'Then a star fell down. It was a funny kind of star. It had *corners*.',
  'It landed on the doorstep. It said *THIS WAY UP*. It was the wrong way up.',
  'What was inside was very small, and very hungry, and wanted to *meet* somebody.',
  'So she grew. Towers as tall as houses, and one long thread under all the world.',
  'Then the first bugs climbed out of the sea. They were cold, and they had nowhere to go.',
  'So they made a *bargain*. She would hold the world up from below. They would carry it around on top.',
  'That\'s the *Hum*, dear. It isn\'t a song. It\'s everybody *holding on*.',
  'Eight courts look after it. Moss, water, rot, cloud, honey, dust, drains, ants. You can\'t leave out the *ants*.',
  'And in the middle, there\'s a chair. It\'s been empty a good long while. People forget how *small* it is.',
  'And lately, a little at a time, somebody has been turning it all *down*.'];
Scenes.register('ch05_tale',{
  enter(){this.i=0;this.k=0;this.t0=0;this.a=0;this.R=5;this.cv=makeCanvas(GW,300);this.cur=[];this.anim=[];this.hexC=new Map();const g=this.cv.getContext('2d');g.fillStyle='#2c1420';g.fillRect(0,0,GW,300);for(let y=0;y<C5_TH;y++)for(let x=0;x<C5_TW;x++)this.cur.push(null);this.go(0);Music('memory');},
  /** A hexagon of wax, tinted. Kept by colour. */
  hex(c){let h=this.hexC.get(c);if(h)return h;h=makeCanvas(18,18);const g=h.getContext('2d'),P=(r,f)=>{g.fillStyle=f;g.beginPath();for(let i=0;i<6;i++){const a=i*Math.PI/3;g[i?'lineTo':'moveTo'](9+Math.cos(a)*r,9+Math.sin(a)*r*.94);}g.closePath();g.fill();};P(5.2,mix32(c,'#2c1020',.45));P(4.5,mix32(c,'#ffffff',.22));g.save();g.translate(0,.7);P(4,c);g.restore();if(this.hexC.size>900)this.hexC.clear();this.hexC.set(c,h);return h;},
  at(x,y){return[4+x*7.5,6+(y+(x&1?.5:0))*8.1];},
  put(x,y,c,sy=1){const g=this.cv.getContext('2d'),[px,py]=this.at(x,y);if(sy===1){g.drawImage(this.hex(c),px-9,py-9);}else{g.drawImage(this.hex('#4c2430'),px-9,py-9);g.drawImage(this.hex(c),px-9,py-9*sy,18,18*sy);}},
  go(i){this.i=i;this.k=0;const p=c5Tab[i](),ox=[32,34,32,24,36,30,33,14,32,32,0][i],oy=[34,16,20,24,28,24,18,30,18,20,18][i];this.anim=[];for(let y=0;y<C5_TH;y++)for(let x=0;x<C5_TW;x++){const v=p.get(x,y),c=v>>>24?rgbHex(v&255,(v>>8)&255,(v>>16)&255):'#2c1420',n=y*C5_TW+x;if(this.cur[n]===c)continue;this.anim.push({x,y,c,o:this.cur[n]||'#4c2430',d:Math.hypot(x-ox,(y-oy)*1.3)*1.5+hash2(x,y)*8});this.cur[n]=c;}Sfx(i?'chime':'open');},
  update(){this.t0++;this.k++;if(Test.fast){if(this.k>1){if(this.i>=C5_LINES.length-1)Scenes.pop();else this.go(this.i+1);}return;}
    this.anim=this.anim.filter(q=>{const u=(this.k-q.d)/12;if(u<0)return true;if(u>=1){this.put(q.x,q.y,q.c);return false;}this.put(q.x,q.y,u<.5?q.o:q.c,Math.max(.12,Math.abs(Math.cos(u*Math.PI))));if(this.k%5===0&&hash2(q.x,this.k)<.004)Sfx('tick',{vol:.2});return true;});
    if(this.k>24&&(Input.pressed('a')||Input.pressed('b')||Input.tap)){Input.tap=null;if(this.k<100&&this.anim.length>200){for(const q of this.anim)this.put(q.x,q.y,q.c);this.anim=[];return;}if(this.i>=C5_LINES.length-1){Scenes.pop();return;}this.go(this.i+1);}},
  draw(){X.fillStyle='#1c0c18';X.fillRect(0,0,GW,GH);X.drawImage(this.cv,0,14);const t=this.t0;
    // a slow glint wandering over the tiles, and candlelight at the edges
    X.save();X.globalCompositeOperation='lighter';const gx=(t*2.2)%900-200,l=X.createLinearGradient(gx,0,gx+130,60);l.addColorStop(0,'rgba(255,230,160,0)');l.addColorStop(.5,'rgba(255,230,160,.13)');l.addColorStop(1,'rgba(255,230,160,0)');X.fillStyle=l;X.fillRect(0,14,GW,300);X.restore();
    const v=X.createRadialGradient(240,150,150,240,150,330);v.addColorStop(0,'rgba(40,10,30,0)');v.addColorStop(1,`rgba(28,8,24,${.75+Math.sin(t*.09)*.05})`);X.fillStyle=v;X.fillRect(0,0,GW,320);X.fillStyle='#c88828';X.fillRect(0,312,GW,3);X.fillStyle='#f8d078';X.fillRect(0,315,GW,1);
    const a=clamp((this.k-10)/16,0,1);X.globalAlpha=a;UI.panel(18,321,GW-36,84,'box');X.globalAlpha=1;const s=C5_LINES[this.i].replace(/\*/g,'');X.globalAlpha=a;{const w=wrap(s,408,21);TW_(w,36,w.length>2?345:357,w.length>2?23:26,21);}X.globalAlpha=1;UI.footer([['a',this.i<C5_LINES.length-1?'Next picture':'...']]);},
});

// ══ MAD HONEY ═════════════════════════════════════════════════
Scenes.register('ch05_trip',{
  enter(){this.t0=0;Music('dream');Sfx('hum');this.st=Array.from({length:110},(_,i)=>[hash2(i,1)*480,hash2(i,2)*330,hash2(i,3)]);},
  update(){this.t0++;if(Test.fast&&this.t0>2){Scenes.pop();return;}if(this.t0>60&&Input.pressed('b')){this.t0=Math.max(this.t0,1010);}if(this.t0===620)Sfx('chime');if(this.t0===840)Sfx('open');if(this.t0===250)Sfx('whoosh');if(this.t0>=1130)Scenes.pop();},
  draw(){const t=this.t0,cx=240,cy=196;
    if(t<330){ // down the honeycomb
      const PAL=['#f8b830','#e85888','#8850d0','#38a0d8','#48c090','#f8e8a0','#e87838'],q0=Math.floor(t*.02),HX=(r,rot)=>{X.beginPath();for(let i=0;i<6;i++){const q=i*Math.PI/3+rot;X[i?'lineTo':'moveTo'](Math.cos(q)*r,Math.sin(q)*r);}X.closePath();};X.fillStyle=PAL[q0%7];X.fillRect(0,0,GW,GH);const N=17;
      for(let k=0;k<=N;k++){const z=k-(t*.02)%1+.001,r=620/Math.pow(z+.55,1.3),c=PAL[(k+q0+1)%7],A=70*(1-1/(z*.35+1)),w=t*.018+z*.2;X.save();X.translate(cx+Math.cos(w)*A,cy+Math.sin(w)*A);const rot=z*.16+Math.sin(t*.01)*.8;HX(r,rot);X.fillStyle=c;X.fill();X.lineWidth=Math.max(1,r*.045);X.strokeStyle='#fff0b8';X.stroke();
        HX(r*.9,rot);X.lineWidth=Math.max(1,r*.02);X.strokeStyle=mix32(c,'#2c1040',.35);X.stroke();if(r>16)for(let i=0;i<6;i++){const q=(i+.5)*Math.PI/3+rot,u=r*.76;X.save();X.translate(Math.cos(q)*u,Math.sin(q)*u);HX(r*.07,rot+t*.05);X.fillStyle=PAL[(k+q0+3+(i&1))%7];X.fill();X.restore();}X.restore();}
      for(let i=0;i<30;i++){const u=((t*.007+hash2(i,4))%1),a=hash2(i,5)*7+t*.01,r=u*u*360;X.fillStyle='#fff4c0';X.globalAlpha=u;const s=2+u*8;X.fillRect(cx+Math.cos(a)*r-s/2,cy+Math.sin(a)*r-s/2,s,s);X.globalAlpha=1;}
    }else{ // and then you can see what was always there
      const q=X.createLinearGradient(0,0,0,GH);q.addColorStop(0,'#0c0c34');q.addColorStop(.6,'#2c2468');q.addColorStop(1,'#54307c');X.fillStyle=q;X.fillRect(0,0,GW,GH);
      const door=clamp((t-620)/150,0,1);for(let i=0;i<this.st.length;i++){const[sx,sy,h]=this.st[i];let x=sx,y=sy;if(i<56){const u=i/56,P=u<.3?[196,300-u/.3*190]:u<.5?[196+(u-.3)/.2*88,110-Math.sin((u-.3)/.2*Math.PI)*30]:u<.8?[284,110+(u-.5)/.3*190]:[284-(u-.8)/.2*88,300],k=ease.inOut(clamp(door*1.6-h*.6,0,1));x=lerp(sx,P[0],k);y=lerp(sy,P[1],k);}const w=h>.8?3:2,tw=.6+.4*Math.sin(t*.1+i);X.globalAlpha=tw;X.fillStyle=i<56&&door>.4?'#ffe890':'#fff';X.fillRect(x,y,w,w);}X.globalAlpha=1;
      // the threads, and everything that holds one end
      const g0=300;X.fillStyle='#141040';X.beginPath();X.moveTo(0,GH);for(let x=0;x<=480;x+=16)X.lineTo(x,g0+Math.sin(x*.014+1)*16);X.lineTo(480,GH);X.fill();const gr=clamp((t-340)/160,0,1);for(let i=0;i<16;i++){X.strokeStyle=['#ffe890','#a0f8d8','#f8a8d8','#a8c8ff'][i&3];X.lineWidth=2;X.globalAlpha=.75;X.beginPath();for(let k=0;k<=30*gr;k++){const x=i*32+Math.sin(k*.5+i*2)*20+(k-15)*(hash2(i,6)-.5)*9,y=g0+4+k*5+Math.sin(k*.9+i)*5;X[k?'lineTo':'moveTo'](x,y);}X.stroke();const k=(t*.3+i*7)%30;if(k<30*gr){const x=i*32+Math.sin(k*.5+i*2)*20+(k-15)*(hash2(i,6)-.5)*9,y=g0+4+k*5+Math.sin(k*.9+i)*5;X.globalAlpha=1;X.fillStyle='#fff';X.fillRect(x-2,y-2,5,5);}}X.globalAlpha=1;
      // a door that was never locked
      const op=ease.inOut(clamp((t-840)/110,0,1));if(op>0){X.save();X.beginPath();X.moveTo(196,300);X.lineTo(196,110);X.quadraticCurveTo(240,60,284,110);X.lineTo(284,300);X.closePath();X.clip();X.fillStyle='#fffbe0';X.fillRect(196,60,88*op,250);X.fillStyle='#000';X.globalAlpha=op;X.fillRect(196,60,88*op,250);X.restore();
        const s=op*op;X.globalAlpha=1;for(const d of[-1,1]){X.fillStyle='#05050c';X.beginPath();X.ellipse(240+d*20*s,180,15*s,24*s*(t%150<5?.1:1),d*.3,0,7);X.fill();X.strokeStyle='#7ce8c8';X.lineWidth=1.5;X.stroke();X.fillStyle='#fff';X.fillRect(235+d*20*s,168,5*s,7*s);}}
      if(gr>.5)['honeybee','ladybug','monarch','cricket','firefly','pillbug'].forEach((id,i)=>{const x=54+i*74,y=g0-26+Math.sin(x*.014+1)*16+Math.sin(t*.06+i)*3;X.globalAlpha=(gr-.5)*2;X.strokeStyle='#ffe890';X.lineWidth=1.5;X.beginPath();X.arc(x+16,y+16,20+Math.sin(t*.08+i)*4,0,7);X.stroke();X.imageSmoothingEnabled=false;X.drawImage(BugArt.mini(id,i&1?'right':'left',(t>>4)&1),x,y,32,32);X.globalAlpha=1;});
    }
    const fl=t>300&&t<360?1-Math.abs(t-330)/30:t<30?1-t/30:0;if(fl>0){X.fillStyle=`rgba(255,248,216,${fl})`;X.fillRect(0,0,GW,GH);}if(t>1040){X.fillStyle=`rgba(0,0,0,${clamp((t-1040)/80,0,1)})`;X.fillRect(0,0,GW,GH);}
    const L=t<150?'':t<300?'Down is a color now.':t<430?'':t<600?'Everything is holding hands with everything.':t<800?'':t<860?'It was never locked.':'';if(L){X.globalAlpha=.95;TO(L,GW/2,398,22,'#fff8d8','center');X.globalAlpha=1;}},
});
