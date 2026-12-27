'use strict';
// ─────────────────────────────────────────────────────────────
// Chapter 8 · MUSHI CITY
// The big city. Three aliens in hats, one empty butterfly house,
// a toaster that is slightly ahead of itself, and the worst night so far.
// Clues planted: the core purrs next to the pillbug, the postcard in handwriting
// CMD knows, the light at the top of the tower, "MIND THE DOOR",
// "It doesn't work on him", and a very, very old delivery slip.
// (The Bug Dome, the arcade and the cafe live in ch08b.js.)
// ─────────────────────────────────────────────────────────────
(()=>{
Object.assign(CAST,{
  cabnav:{name:'CAR NINE',sprite:'nav_taxi',v:.9},toasteng:{name:'REPAIR PERSON',sprite:'eng_repair',v:.8},postcmd:{name:'"COLIN"',sprite:'cmd_post',v:.8},
  nav8:{name:'NAV',sprite:'nav_taxi',v:.9},eng8:{name:'ENG',sprite:'eng_repair',v:.8},cmd8:{name:'CMD',sprite:'cmd_post',v:.8},
  murmur:{name:'INSPECTOR MURMUR',sprite:'guard',v:.6},marge:{name:'MARGE, DISPATCH',sprite:'woman4',v:1.1},denise:{name:'BIG DENISE',sprite:'woman5',v:.8},
  proudfoot:{name:'MR. PROUDFOOT',sprite:'ch08_proudfoot',v:.8},crisp:{name:'MR. CRISP, LANDLORD',sprite:'ch08_crisp',v:.65},tully:{name:'MISS TULLY, 3B',sprite:'old1',v:1.1},oller:{name:'MR. OLLER, KEEPER',sprite:'old2',v:.7},
  gus8:{name:'GUS, ROOF',sprite:'fisher',v:.8},static:{name:'STATIC',sprite:'punk',v:1},fuzz:{name:'FUZZ',sprite:'ch08_fuzz',v:1.3},geoff:{name:'GEOFF',sprite:'man3',v:.9},
  navradio:{name:'CAR NINE, SOMEWHERE',v:.9},tannoy:{name:'THE LOUDSPEAKER',v:.75},blessyou:{name:'A WINDOW, HIGH UP',v:1.15},
  bo:{name:'BO',sprite:'musician',v:1},perkins:{name:'ELEVATOR OPERATOR',sprite:'guard',v:.8},
});

defChar('ch08_fuzz',Object.assign({},CHARS.punk,{skin:'#8a5434',hair:'#58c878',hairStyle:'afro',innerC:'#f8d048',topC:'#4a3458',bottomC:'#38343f',lash:false,eyes:'round',build:'slim',extra:[],backdrop:['#58c878','bolts']}));
defChar('ch08_rivet',Object.assign({},CHARS.punk,{skin:'#e8b880',hair:'#50a8f0',topC:'#7a2c3c',innerC:'#f8f0e0',eyeC:'#3a2018',backdrop:['#50a8f0','bolts']}));
defChar('ch08_proudfoot',Object.assign({},CHARS.old2,{hat:'visor',hatC:'#48b070',hatC2:'#2a6a48',top:'vest',topC:'#a83c50',innerC:'#f0ece0',sleeveC:'#f0ece0',bottomC:'#4a4458',backdrop:['#c8a878','letters']}));
defChar('ch08_shopgirl',Object.assign({},CHARS.woman2,{top:'vest',topC:'#b83858',innerC:'#f8f0e8',sleeveC:'#f8f0e8',bottomC:'#4a3448'}));
defChar('ch08_crisp',Object.assign({},CHARS.man1,{hat:'brim',hatC:'#6a4c50',hatC2:'#3a2830',top:'coat',topC:'#b8986c',topC2:'#7c5c44',innerC:'#e8e0d0',bottomC:'#5a4a4c',beard:'stache',backdrop:['#b8986c','plain']}));
defChar('ch08_teen',Object.assign({},CHARS.man1,{skin:'#8a5434',hair:'#2a2028',hairStyle:'flat',top:'hoodie',topC:'#e88848',bottomC:'#3a4a68',beard:undefined}));
defChar('ch08_mac',Object.assign({},CHARS.woman3,{skin:'#f4c49c',hat:'none',hair:'#d8a850',hairStyle:'bob',topC:'#d85a6c',bottomC:'#38405c'}));
defChar('ch08_suit',Object.assign({},CHARS.business,{skin:'#6e4228',hair:'#2a2028',topC:'#8a5a78',bottomC:'#6a4460',tieC:'#58c0b0',glasses:undefined}));
defChar('ch08_porter',Object.assign({},CHARS.man2,{skin:'#f4c49c',hair:'#8a8a98',top:'vest',topC:'#3a7a88',innerC:'#f0ece0',sleeveC:'#f0ece0',bottomC:'#38405c'}));
// ── rooms with their own colours ────────────────────────────
const tint=(id,from,o)=>{THEMES[id]=Object.assign({},THEMES[from],o);delete THEMES[id]._r;};
tint('ch08_lab','lab',{floor:'#dccdb0',floor2:'#94c4c4',rug:'#d87848',wall:['#f0d898','#a87444'],wallstyle:'office'});
tint('ch08_store','tower',{floor:'#f4e4d4',floor2:'#ecbcb8',rug:'#b83858',wall:['#f8dcd4','#b46478'],wallstyle:'paper'});
tint('ch08_toys','tower',{floor:'#dcecdc',floor2:'#f0d490',rug:'#5078c0',wall:['#cce0f4','#5474ac'],wallstyle:'paper'});
tint('ch08_hotel','home',{floor:'#c08c5c',floor2:'#d8c49c',rug:'#2c6858',wall:['#5c9c84','#2c5c50']});
tint('ch08_cab','depot',{floor:'#b4a894',floor2:'#e4c460',rug:'#38384c',wall:['#f0cc68','#7c5438']});
tint('ch08_toast','home',{floor:'#b07c58',floor2:'#d8b078',rug:'#c84c5c',wall:['#f0b878','#84485c']});
tint('ch08_roof','tower',{floor:'#c49880',floor2:'#a87c6c',planks:'#c09468',wall:['#d8c8c0','#8c7078']});
// ── art for this chapter ────────────────────────────────────
const G35={A:[2,5,7,5,5],B:[6,5,6,5,6],C:[3,4,4,4,3],D:[6,5,5,5,6],E:[7,4,6,4,7],F:[7,4,6,4,4],G:[3,4,5,5,3],H:[5,5,7,5,5],I:[7,2,2,2,7],J:[1,1,1,5,2],K:[5,5,6,5,5],L:[4,4,4,4,7],M:[5,7,7,5,5],N:[6,5,5,5,5],O:[2,5,5,5,2],P:[6,5,6,4,4],Q:[2,5,5,6,3],R:[6,5,6,5,5],S:[3,4,2,1,6],T:[7,2,2,2,2],U:[5,5,5,5,7],V:[5,5,5,5,2],W:[5,5,7,7,5],X:[5,5,2,5,5],Y:[5,5,2,2,2],Z:[7,1,2,4,7],'1':[2,6,2,2,7],'2':[6,1,2,4,7],'3':[6,1,2,1,6],'4':[5,5,7,1,1],'9':[3,5,3,1,6],'?':[6,1,2,0,2],'!':[2,2,2,0,2],'.':[0,0,0,0,2]};
const tx=(p,s,x,y,c)=>{for(const ch of s){const g=G35[ch];if(g)g.forEach((r,j)=>{for(let i=0;i<3;i++)if(r>>(2-i)&1)p.set(x+i,y+j,c);});x+=4;}};
/** The chunky toaster everything here is built from. */
function toasterArt(p,x,y,w,h,r,pop,L){p.ell(x+w/2,y+h,w/2+1,h*.12+1,'#1e14324d');
  if(pop){const b=ramp('#d89848');p.gpoly([[x+w*.18,y-h*.42],[x+w*.42,y-h*.5],[x+w*.46,y+h*.2],[x+w*.18,y+h*.2]],b);p.gpoly([[x+w*.54,y-h*.42],[x+w*.8,y-h*.36],[x+w*.8,y+h*.2],[x+w*.54,y+h*.2]],b);p.rect(x+w*.24,y-h*.3,w*.14,h*.3,b[4]);p.rect(x+w*.6,y-h*.24,w*.14,h*.3,b[4]);}
  p.ball(x+w*.2,y+h*.3,w*.2,h*.3,r);p.ball(x+w*.8,y+h*.3,w*.2,h*.3,r);p.grect(x,y+h*.28,w,h*.68,r,{horiz:true});p.rect(x+w*.18,y,w*.64,h*.4,r[3]);p.rect(x+w*.18,y,w*.64,Math.max(1,h*.08),r[4]);
  p.rect(x+w*.2,y+h*.14,w*.6,Math.max(1,h*.1),r[0]);p.rect(x+w*.1,y+h*.42,Math.max(1,w*.06),h*.36,'#ffffffb0');p.rect(x+1,y+h*.86,w-2,Math.max(1,h*.1),r[1]);p.rect(x+w,y+h*.4,Math.max(1,w*.06),h*.12,'#38304c');p.ell(x+w*.76,y+h*.66,Math.max(1,w*.07),Math.max(1,h*.09),'#f8f0d8');}
/** The small, important toaster. o.c colour, o.pop */
defObj('ch08_toaster',{w:1,h:1,size:[22,26],art(p,o){toasterArt(p,3,13,15,11,ramp(o.c||'#4890e0'),o.pop);p.outline();}});
/** A shelf of patients */
defObj('ch08_toastshelf',{w:3,h:1,variants:2,size:[50,46],art(p,o,s){const w=ramp('#9a6a48');p.rect(1,4,48,41,w[1]);p.rect(3,6,44,37,'#3a2438');for(const y of[17,30,43])p.rect(2,y,46,2,w[3]);p.rect(1,2,48,3,w[4]);
  const C=['#e85858','#f0c040','#c8d0d8','#58b888','#e888b0','#b0a0e0','#f0903c','#c8d0d8','#78c8e0'];for(let i=0;i<9;i++){const x=5+(i%3)*15,y=9+Math.floor(i/3)*13;if(s===0&&i===4&&o.gap){p.rect(x,y+7,11,1,'#8a7088');continue;}toasterArt(p,x,y,11,7.5,ramp(C[(i*4+s*2)%9]),false);}
  if(o.gap)tx(p,'?',24,23,'#f8e8a0');p.outline();}});
/** Taxi office: a yellow garage with somebody's cab on the roof. */
defObj('ch08_taxis',{w:5,h:3,doorX:1,size:[90,118],get light(){return[{x:20,y:-20,r:40,c:'#ffd890'},{x:44,y:-70,r:50,c:'#ffe070'}];},art(p,o,s){const L=litNow(o),y=ramp('#ecb83c'),b=ramp('#8c5a50'),d=ramp('#585468');p.ell(47,114,42,4,'#1e14324d');
  // body
  p.rect(5,50,80,65,b[2]);for(let j=0;j<16;j++)for(let i=0;i<12;i++){const x=5+i*7+(j%2?3:0);if(x<84&&(i*5+j*3)%7<3)p.rect(x,51+j*4,6,3,b[(i+j)%2?3:1]);}
  for(let j=54;j<112;j+=4)p.rect(5,j,80,1,b[1]);
  p.rect(3,44,84,9,y[2]);p.rect(3,44,84,2,y[4]);p.rect(3,52,84,2,y[0]);for(let i=0;i<14;i++)for(let j=0;j<2;j++)if((i+j)%2)p.rect(4+i*6,55+j*3,6,3,'#2c2840');else p.rect(4+i*6,55+j*3,6,3,'#f8f4e4');
  // cab on the roof, on a pole
  p.rect(42,34,6,11,d[2]);p.stamp(cabPx(),18,6);
  // roller door
  p.rect(38,66,42,47,d[0]);for(let j=0;j<11;j++){p.rect(40,68+j*4,38,3,ramp('#b8c0cc')[j%2?2:3]);p.rect(40,68+j*4,38,1,'#e8eef4');}p.rect(39,111,40,2,'#e8c040');for(let i=0;i<7;i++)p.rect(39+i*6,111,3,2,'#2c2840');p.rect(56,88,8,2,d[1]);
  // office door and window
  p.rect(13,84,16,29,'#f8f0dc');p.rect(15,86,12,27,'#d85848');p.rect(15,86,12,1,'#f0907c');p.rect(17,89,8,9,L?'#ffe8a0':'#90d0f0');p.rect(17,89,3,4,'#ffffff');p.set(25,101,'#f8d860');p.rect(12,113,18,2,'#a8a0b8');
  p.rect(9,64,24,14,'#f8f0dc');p.rect(11,66,20,10,L?'#ffe090':'#80c4ec');p.rect(11,66,20,1,'#4c7898');p.line(14,74,20,67,'#ffffff',1);p.rect(20,66,1,10,'#f8f0dc');
  // sign
  p.rect(44,58,32,9,'#2c2840');tx(p,'TAXIS',50,60,L?'#ffe860':'#f8d048');
  p.outline();}});
let _cab=null;const cabPx=()=>{if(_cab)return _cab;const q=new Px(52,36);OBJ.taxi.art(q,{},0,0,0);return _cab=q;};
const litNow=o=>o.lit!==undefined?o.lit:(typeof World!=='undefined'&&World.map&&(()=>{const l=World.map.light,v=typeof l==='function'?l():l;return v==='night'||v==='neon'||v==='dusk';})());
/** The toaster shop: you can smell it from the stairs. */
defObj('ch08_toastshop',{w:5,h:3,doorX:2,size:[92,132],frames:4,fps:3,light:[{x:46,y:-24,r:48,c:'#ffb060'},{x:46,y:-96,r:60,c:'#ff9850'},{x:16,y:-30,r:30,c:'#ffd080'},{x:76,y:-30,r:30,c:'#ffd080'}],art(p,o,s,f){const w=ramp('#6c4a7c'),t=ramp('#c84c5c'),m=ramp('#c8d4e4');p.ell(47,127,43,4,'#1e143266');
  p.rect(5,62,82,65,w[2]);for(let j=66;j<126;j+=5){p.rect(5,j,82,1,w[1]);p.rect(5,j+1,82,1,w[3]);}for(const x of[5,84]){p.rect(x,62,3,65,w[4]);p.rect(x+2,62,1,65,w[0]);}
  // roof slab and the giant toaster on it
  p.rect(2,56,88,8,w[1]);p.rect(2,56,88,2,w[4]);p.rect(2,63,88,1,w[0]);
  toasterArt(p,22,22,46,34,m,true);const up=[0,-2,-3,-1][f];p.rect(31,4+up,12,2,'#ffe8b0');p.rect(49,6+up,11,2,'#ffe8b0');for(let i=0;i<3;i++)p.curve(34+i*11,2+((f+i)%4),37+i*11,-3,33+i*11,-7,'#f8f0e8a0',1);
  p.rect(30,40,30,10,'#2c1c3c');p.rect(31,41,28,8,'#401c38');tx(p,'TOAST',36,43,['#ffd060','#ffe890','#ffd060','#ffb840'][f]);
  // awning
  for(let i=0;i<9;i++){const x=6+i*9;p.gpoly([[x,68],[x+9,68],[x+10,80],[x-1,80]],i%2?ramp('#f8ecd8'):t);p.ball(x+4.5,80,4.6,2.6,i%2?'#e8d8c0':t[1]);}p.rect(5,66,82,3,t[3]);
  // door, windows full of warm light
  p.rect(36,86,20,40,w[0]);p.rect(38,88,16,38,'#d89040');p.rect(38,88,16,1,'#f8c880');p.rect(41,92,10,14,'#ffe8a0');p.rect(41,92,4,6,'#ffffff');p.set(51,110,'#fff0b0');p.rect(35,125,22,3,'#8078a0');
  for(const x of[9,61]){p.rect(x,88,23,23,w[0]);p.rect(x+1,89,21,21,'#ffd070');p.rect(x+1,103,21,7,'#8a4a50');toasterArt(p,x+3,97,8,6,ramp(x<20?'#e85858':'#58b888'),x<20);toasterArt(p,x+13,97,7,6,ramp(x<20?'#c8d0d8':'#f0c040'),x>20);p.rect(x+1,89,21,1,'#fff4c8');p.rect(x-1,111,25,3,w[4]);}
  p.outline();}});
/** A SWATCO loudspeaker, one on every corner. Nobody has heard one in ages. That's the point of them. */
defObj('ch08_tannoy',{w:1,h:1,frames:2,fps:1,size:[36,58],light:{y:-46,r:16,c:'#ff5a5a',a:.5},art(p,o,s,f){const m=ramp('#7c88a4'),h=ramp('#dfe4ee'),i=ramp('#3a4460');p.ell(18,55,8,2.4,'#1e14324d');p.rect(16,18,4,37,m[2]);p.rect(16,18,1,37,m[4]);p.rect(19,18,1,37,m[0]);p.rect(13,51,10,4,m[1]);p.rect(13,51,10,1,m[3]);
  for(const d of[-1,1]){const a=x=>18+d*x;p.gpoly([[a(2),15],[a(8),12],[a(16),6],[a(16),25],[a(8),19],[a(2),17]],h);p.ell(a(15),15.5,2.4,9.4,h[4]);p.ell(a(15.4),15.5,1.7,7.6,i[1]);p.ell(a(15),15.5,.8,2.4,h[2]);}
  p.rect(14,10,8,12,h[2]);p.rect(14,10,8,1,h[4]);p.rect(14,21,8,1,h[0]);p.rect(16,12,4,1,i[2]);p.rect(18,13,1,1,i[2]);p.rect(17,14,1,1,i[2]);p.rect(16,15,4,1,i[2]);p.outline();p.rect(17,18,2,2,f?'#ff5a5a':'#7a3040');}});
/** Somebody's umbrella, held over somebody */
defObj('ch08_brolly',{w:1,h:1,solid:false,zoff:.75,size:[30,42],art(p,o){const c=ramp(o.c),c2=ramp(o.c2||o.c);p.rect(20,12,1,17,'#e8e4f0');p.rect(19,28,2,2,'#8a5038');
  for(let x=0;x<27;x++){const u=(x-13)/13.2,y=2+u*u*10.5,k=Math.floor((x+1)/7)%2?c2:c;for(let j=Math.round(y);j<=13-(Math.abs((x+1)%7-3)>2?0:1);j++)p.set(x+1,j,k[u<-.35?4:u>.45?1:j<5?4:3]);}
  p.rect(14,0,1,3,'#e8e4f0');p.outline();}});
/** Anti-gravity core on its stand. o.empty after the robbery. */
defObj('ch08_core',{w:1,h:1,frames:4,fps:4,size:[30,46],get light(){return{y:-26,r:46,c:'#80ffe8',a:.7};},art(p,o,s,f){const m=ramp('#8890b0');p.ell(15,43,11,3,'#1e14324d');p.gpoly([[6,42],[9,28],[21,28],[24,42]],m);p.rect(8,26,14,3,m[4]);p.rect(6,41,18,2,m[1]);for(let i=0;i<3;i++)p.rect(11+i*3,34,2,2,o.empty?'#584860':['#60f0c0','#f8d048','#f07088'][(i+f)%3]);
  if(o.empty){p.ell(15,26,6,1.6,'#d8c8b0');p.ell(15,26,3.6,.9,m[4]);p.outline();return;}
  const y=14+[0,-1,-1,0][f];p.ring(15,y,12,5,'#60d8d0',1.4);p.ball(15,y,7,7,ramp('#58c8c0'),{spec:true});p.ball(15,y,3.6,3.6,'#d8fff4');p.rect(8,y-.5,14,1,'#308898');p.ring(15,y,12,5,'#b0fff0',.7);p.outline();p.ring(15,y,13.4,13.4,['#80ffe830','#80ffe850','#80ffe870','#80ffe850'][f],1);}});
/** One lab door, off its hinges */
defObj('ch08_door',{w:2,h:1,solid:false,size:[42,24],art(p){const r=ramp('#d86848');p.ell(21,20,20,3,'#1e14324d');p.gpoly([[3,13],[31,3],[39,9],[11,21]],r);p.poly([[8,13],[18,9.5],[21,12],[11,15.5]],r[1]);p.poly([[21,8.5],[30,5.2],[34,8.2],[25,11.5]],r[1]);p.poly([[3,13],[11,21],[11,23],[3,15]],r[0]);p.poly([[11,21],[39,9],[39,11],[11,23]],r[1]);p.ball(29,12,1.6,1.4,'#f8d860');
  p.poly([[14,14],[17,13],[18,17],[15,18]],'#302838');p.rect(18,12,3,2,'#302838');p.outline();}});
/** A taxi-shaped hole */
defObj('ch08_hole',{w:2,h:4,solid:false,flat:true,size:[40,80],art(p){p.poly([[14,3],[26,0],[40,4],[40,76],[24,79],[12,70],[8,54],[13,40],[6,26]],'#a8d4f0');p.poly([[20,34],[40,32],[40,76],[24,79],[12,70],[16,52]],'#c8c0d4');p.poly([[40,50],[40,70],[22,74],[18,60]],'#585870');for(const[x,y]of[[14,3],[26,0],[13,40],[6,26],[8,54],[12,70],[24,77]]){p.ball(x,y,4,3,ramp('#b86858'));p.ball(x+3,y+3,3,2,ramp('#d08070'));}p.outline();}});
defObj('ch08_rubble',{w:1,h:1,solid:false,variants:3,size:[22,16],art(p,o,s){p.ell(11,13,9,2.4,'#1e143240');const r=ramp('#c07060'),B=[[[6,10,4,3],[13,11,4,3],[10,6,3,2.4]],[[7,11,4,2.6],[15,9,3,2.4]],[[5,9,3,2.4],[11,11,4,3],[17,11,3,2]]][s%3];for(const b of B)p.ball(...b,r);p.rect(B[0][0]-1,B[0][1]-1,3,1,r[4]);p.outline();}});
/** SWATCO's hush box. The lamp breathes. */
defObj('ch08_hush',{w:1,h:1,frames:4,fps:2,size:[26,30],art(p,o,s,f){const m=ramp('#a8acb8');p.ell(13,27,11,2.6,'#1e14324d');p.grect(3,9,20,17,m);p.rect(3,9,20,2,m[4]);p.rect(3,24,20,2,m[0]);for(let j=0;j<4;j++)p.rect(6,13+j*3,9,1,m[0]);p.ball(19,16,2,2,f<2?'#f8f8ff':'#585c70');p.curve(7,9,13,1,19,9,m[1],1.6);p.outline();}});
/** Shoeboxes. Something in there is looking at you. */
defObj('ch08_shoes',{w:2,h:1,variants:3,frames:4,fps:1,size:[40,42],art(p,o,s,f){const C=[['#e8a060','#c85858','#78a8c8'],['#88b878','#e8c868','#b888b8'],['#d88890','#80b8b0','#e8b878']][s%3];p.ell(20,39,18,3,'#1e14324d');[[3,28,17,10],[20,29,17,9],[7,17,17,11],[23,19,13,10],[11,7,15,10]].forEach(([x,y,w,h],i)=>{const r=ramp(C[i%3]);p.rect(x,y,w,h,r[2]);p.rect(x-1,y,w+2,3,r[3]);p.rect(x-1,y,w+2,1,r[4]);p.rect(x,y+h-1,w,1,r[0]);p.rect(x+w-1,y+3,1,h-3,r[1]);if((i+s+f)%3){p.rect(x+4,y+5,7,2,'#201828');if((i*3+f)%4){p.set(x+5,y+5,'#ffffff');p.set(x+9,y+5,'#ffffff');}}});p.outline();}});
/** The wall of letters that nobody could deliver, and one that says thank you */
defObj('ch08_letters',{w:3,h:1,size:[52,42],art(p){const w=ramp('#8a6448');p.rect(0,1,52,40,w[1]);p.rect(2,3,48,36,'#d8b888');for(let i=0;i<17;i++){const x=4+(i%6)*8+(i%3),y=5+Math.floor(i/6)*11+(i*5%3),c=['#fffdf0','#f0f4ff','#fff0d8','#ffe4e8'][i%4];p.rect(x,y,7,5,c);p.line(x,y,x+3,y+3,'#b8a890',1);p.line(x+6,y,x+3,y+3,'#b8a890',1);p.set(x+6,y-1,['#e04858','#4888d8','#48a868'][i%3]);}p.outline();}});
/** Cave painting, in the metro. */
defObj('ch08_cave',{w:4,h:1,size:[66,54],art(p){const r=ramp('#b08868');p.poly([[2,50],[4,12],[14,4],[34,1],[54,5],[63,16],[64,50]],r[2]);p.poly([[4,14],[14,5],[34,2],[52,6],[34,8],[14,10]],r[3]);for(const[x,y]of[[9,40],[50,44],[56,22],[24,46]])p.ell(x,y,5,2,r[1]);const o='#7c2c1c',k='#3c2018';
  // a deer, two hunters, and somebody with a very big head and a clipboard
  p.line(9,24,19,23,o,2);p.line(10,25,9,31,o,1);p.line(18,25,19,31,o,1);p.line(19,23,22,18,o,1);p.line(22,18,20,14,o,1);p.line(22,18,25,14,o,1);p.line(20,15,17,14,o,1);p.line(9,24,7,26,o,1);
  p.ell(48,17,6,5,o);p.ell(46,17,1.6,2,r[4]);p.ell(51,17,1.6,2,r[4]);p.line(48,22,48,32,o,2);p.line(48,32,45,38,o,1);p.line(48,32,51,38,o,1);p.line(48,25,41,27,o,1);p.rect(37,23,5,8,k);p.rect(38,24,3,1,r[4]);p.rect(38,26,3,1,r[4]);p.rect(38,28,2,1,r[4]);
  for(const[x,y]of[[27,34],[33,39]]){p.ell(x,y,2.6,2.6,o);for(let i=0;i<4;i++)p.line(x-2+i*1.4,y-2,x-3+i*2,y-6,o,1);}
  p.outline();}});
/** Dispatcher's map and radio */
defObj('ch08_radio',{w:3,h:1,frames:2,fps:2,size:[52,44],art(p,o,s,f){const w=ramp('#a87850');p.ell(26,41,24,3,'#1e14324d');p.rect(1,22,50,20,w[1]);p.rect(0,19,52,5,w[3]);p.rect(0,19,52,1,w[4]);for(const x of[5,28])p.rect(x,27,18,11,w[2]);p.rect(12,31,4,1,'#f0d070');p.rect(35,31,4,1,'#f0d070');
  const m=ramp('#707890');p.rect(4,4,22,16,m[2]);p.rect(4,4,22,1,m[4]);p.rect(6,7,10,6,'#203830');p.line(7,10,15,f?8:11,'#70f0a0',1);for(let i=0;i<3;i++)p.ball(19+i*2.6,8,1,1,['#f07060','#f8d048','#70d080'][(i+f)%3]);for(let i=0;i<4;i++)p.rect(6+i*4,15,2,3,m[0]);p.line(24,4,27,-3,'#38304c',1);
  p.curve(30,18,34,8,40,10,'#38304c',1);p.ball(41,10,3,3.4,ramp('#404458'));p.rect(39,12,4,7,m[1]);p.rect(44,15,6,4,'#f8f4e8');p.rect(45,14,4,1,'#c85858');p.outline();}});
/** Rack of umbrellas, hats or perfume for the big store */
defObj('ch08_rack',{w:2,h:1,variants:4,size:[36,44],art(p,o,s){const k=o.k===undefined?s%4:o.k,g=ramp('#d8b060'),w=ramp('#a8705c');p.ell(18,41,16,3,'#1e14324d');
  if(k===0){for(const x of[4,31])p.limb([[x,40],[x,8]],1.4,1.2,g);p.rect(3,8,30,2,g[3]);['#e06070','#5890d8','#f0c040','#68b880','#b078c8'].forEach((c,i)=>{const x=6+i*5.4,r=ramp(c);p.poly([[x,12],[x+5,12],[x+6,32],[x-1,32]],r[2]);p.rect(x,12,2,19,r[3]);p.poly([[x,12],[x-2,20],[x,21]],r[1]);p.line(x+2,9,x+2,12,'#605870',1);});}
  if(k===1){p.rect(2,20,32,21,w[2]);p.rect(1,18,34,4,'#f8f0e0');p.rect(1,21,34,1,'#c0b0a8');for(let i=0;i<5;i++){const r=ramp(['#f090b0','#90d0e8','#f0c860','#b0a0f0','#90d8a0'][i]);p.ball(6+i*6,14,2.4,3.4,r,{spec:true});p.rect(5+i*6,8,2,3,'#f0d070');}p.rect(5,27,26,9,w[1]);tx(p,'SMELL',9,29,'#f8d870');}
  if(k===2){p.limb([[18,40],[18,8]],1.6,1.4,g);p.ell(18,40,8,2,g[1]);[[9,10,'#e05868'],[27,10,'#5878c8'],[8,21,'#f0c848'],[28,21,'#68b078'],[18,5,'#f8f0e0']].forEach(([x,y,c])=>{const r=ramp(c);p.line(18,y+4,x,y+3,g[2],1);p.ell(x,y+2,6,1.8,r[1]);p.ball(x,y,3.8,3.2,r);p.rect(x-3,y+1,7,1,r[0]);});}
  if(k===3){p.rect(3,24,30,16,w[2]);p.rect(3,24,30,2,w[4]);p.rect(3,32,30,1,w[0]);[['#e06070',7],['#5890d8',13],['#f0c040',19],['#68b880',25],['#b078c8',30]].forEach(([c,x],i)=>{const r=ramp(c);p.line(x,26,x-1+i%2*2,6,'#8a6048',1);p.poly([[x-2,8],[x+2,8],[x+1,22],[x-1,22]],r[2]);p.line(x-1,9,x-1,20,r[4],1);});}
  p.outline();}});
/** Toy display: a very large plush beetle and friends */
defObj('ch08_toys',{w:3,h:1,size:[54,48],art(p){const r=ramp('#58a068'),y=ramp('#f0c048');p.ell(27,45,25,3,'#1e14324d');p.rect(2,34,50,11,'#c85868');p.rect(2,34,50,2,'#f08898');p.ball(20,24,14,12,r);p.line(20,13,20,35,r[0],1);p.ball(20,13,8,6,ramp('#406878'));p.ball(17,12,2,2.4,'#ffffff');p.ball(24,12,2,2.4,'#ffffff');p.set(18,12,'#181828');p.set(24,12,'#181828');p.limb([[17,8],[12,2]],1.6,1,'#406878');p.limb([[23,8],[28,2]],1.6,1,'#406878');for(const x of[6,34])p.ball(x,28,3,2,'#406878');p.rect(17,27,7,5,'#fff8e8');tx(p,'99',17,27,'#c83848');
  p.ball(42,28,7,6,y);for(let i=0;i<3;i++)p.rect(38+i*4,23,2,11,'#483048');p.ball(38,21,3.4,3,'#483048');p.set(37,20,'#fff');p.ell(46,20,4,2.6,'#e8f8ffc0');p.outline();}});
/** Canal railing, any width: {w:3}. {v:true,h:4} for the sides of the avenue bridge */
defObj('ch08_rail',{w:3,h:1,size:o=>o&&o.v?[16,((o.h)||3)*16+10]:[((o&&o.w)||3)*16,26],art(p,o){const r=ramp('#4c6c84'),st=ramp('#c8c0d0');
  if(o.v){const H=p.h;p.rect(4,6,8,H-8,st[2]);p.rect(4,6,2,H-8,st[4]);p.rect(10,6,2,H-8,st[1]);for(let y=6;y<H-6;y+=16){p.rect(3,y,10,5,st[3]);p.rect(3,y,10,1,st[4]);p.rect(3,y+5,10,1,st[0]);}p.outline();return;}
  for(let x=0;x<p.w;x++){p.set(x,9,r[4]);p.set(x,10,r[2]);p.set(x,21,r[2]);p.set(x,22,r[1]);}for(let x=2;x<p.w;x+=4)p.rect(x,11,1,10,r[1]);for(let x=0;x<p.w;x+=16){p.rect(x+6,6,4,19,r[2]);p.rect(x+6,6,1,19,r[4]);p.rect(x+9,6,1,19,r[0]);p.ball(x+8,5,2.4,2.4,ramp('#e8c868'),{spec:true});}p.outline();}});
/** Bottom of the pier: a coin telescope */
defObj('ch08_scope',{w:1,h:1,size:[26,34],art(p){const m=ramp('#5890b0');p.ell(13,31,8,2.4,'#1e14324d');p.limb([[13,31],[13,17]],2.4,2,ramp('#606880'));p.ell(13,31,6,2,'#606880');p.ball(12,12,8,6,m,{rot:-.3});p.ball(20,8,3.4,3.6,m);p.ball(21,8,2,2.2,'#d8f4ff');p.rect(9,17,7,5,'#e8c048');p.rect(12,18,1,3,'#584020');p.outline();}});
/** Doves' worth of paper flowers and notes left at the butterfly house */
defObj('ch08_notes',{w:2,h:1,solid:false,size:[36,24],art(p){p.ell(18,21,16,2.4,'#1e143240');[[4,12,'#fffdf0'],[13,9,'#ffe8f0'],[22,12,'#f0f4ff'],[29,10,'#fff4d0']].forEach(([x,y,c],i)=>{p.rect(x-2,y,8,10,c);for(let j=0;j<3;j++)p.rect(x-1,y+2+j*2,j===2?3:5,1,'#a898b0');});for(const[x,y,c]of[[8,20,'#f080a8'],[18,20,'#f0c040'],[27,21,'#80a8f0'],[12,21,'#f8f8f8']])for(let i=0;i<5;i++)p.set(x+Math.cos(i*1.26)*2,y+Math.sin(i*1.26)*1.6,c);p.outline();}});
/** A van from behind, going away */
defObj('ch08_vanback',{w:2,h:2,frames:2,fps:6,size:[44,50],light:[{x:4,y:-12,r:22,c:'#ff5050'},{x:28,y:-12,r:22,c:'#ff5050'}],art(p,o,s,f){const g=ramp('#8c94a8');p.ell(22,46,19,3,'#1e143266');p.rect(5,12+f*0,34,30,g[2]);p.rect(5,12,34,2,g[4]);p.rect(37,14,2,28,g[1]);p.rect(8,16,28,11,'#283048');p.rect(9,17,10,4,'#5870a0');p.rect(21,15,1,24,g[0]);p.rect(6,34,5,4,'#ff4848');p.rect(33,34,5,4,'#ff4848');p.rect(13,30,18,6,'#f8f8f8');tx(p,'HUSH',14,31,'#c83848');p.rect(4,40,36,3,g[0]);p.rect(8,43,6,4,'#282838');p.rect(30,43,6,4,'#282838');
  p.gpoly([[8,6],[36,3],[38,8],[10,11]],ramp('#d86848'));p.line(6,12,12,5,'#e8e0c8',1);p.line(37,12,32,3,'#e8e0c8',1);p.outline();}});
/** NOW SERVING */
defObj('ch08_now',{w:3,h:1,solid:false,frames:2,fps:2,size:[48,28],oy:-3,art(p,o,s,f){const d=ramp('#4a4460');p.rect(0,2,48,24,d[2]);p.rect(0,2,48,2,d[4]);p.rect(3,6,42,17,'#1c1830');tx(p,'NOW',5,8,'#8890b8');tx(p,'SERVING',18,8,'#8890b8');const n=o.n||'42';for(let k=0;k<n.length;k++)(G35[n[k]]||[]).forEach((r,j)=>{for(let i=0;i<3;i++)if(r>>(2-i)&1)p.rect(17+k*8+i*2,14+j*1.6,2,2,f?'#ff9858':'#ffb070');});p.outline();}});
/** The poster over the tea towels */
defObj('ch08_poster',{w:1,h:1,solid:false,size:[24,32],oy:-2,art(p){p.rect(1,1,22,30,'#d83c50');p.rect(1,1,22,2,'#f8d048');p.rect(1,29,22,2,'#f8d048');tx(p,'BUG',7,5,'#fff0b0');const g=ramp('#e8b430');p.ball(12,18,7,6,g);p.limb([[12,13],[15,7],[19,9]],1.8,1,g);p.ball(9,17,1.6,1.4,'#ffffff');p.ball(15,17,1.6,1.4,'#ffffff');p.set(9,17,'#201828');p.set(15,17,'#201828');p.rect(9,21,7,1,'#584010');tx(p,'KING',5,24,'#fff0b0');p.outline();}});
/** Upper half of a shop dummy with opinions */
defObj('ch08_dummy',{w:1,h:1,variants:3,size:[24,44],art(p,o,s){const c=ramp(['#e06078','#5890d0','#f0c048'][s%3]),k=ramp('#f0e4d8');p.ell(12,41,8,2.4,'#1e14324d');p.rect(11,30,2,11,'#887898');p.ell(12,40,6,2,'#887898');p.ball(12,8,4.4,5,k);p.rect(10,12,4,4,k[2]);p.gpoly([[5,16],[19,16],[18,32],[6,32]],c);p.limb([[6,18],[4,28]],2,1.8,c);p.limb([[18,18],[20,28]],2,1.8,c);p.rect(11,17,1,14,c[1]);if(s%3===1){p.ell(12,4,8,2,c[1]);p.ball(12,3,4.4,3,c);}if(s%3===2)p.poly([[7,16],[17,16],[12,22]],'#fff8e8');p.outline();}});

// ── quests ──────────────────────────────────────────────────
// ch08b's DOME runs the tournament between c8_dome and c8_lab.
const dome=(k,alt)=>typeof DOME!=='undefined'&&DOME&&DOME[k]?DOME[k]():alt;
const LET=['c8_l1','c8_l2','c8_l3'],letters=()=>LET.filter(flag).length,crew=()=>['c8_nav','c8_eng','c8_cmd'].filter(flag).length;
const here=()=>typeof World!=='undefined'&&World.map?World.map.id:'';
/** Who is still out there, and where: one line each. Whoever talks first says the next one. */
const LOST={nav:()=>'One drives a *taxi*. Ask *Denise*, at the taxi stand next to the *Bug Dome*.',
  eng:()=>'One fixes *toasters* on *Neon Row*. Green *METRO* stairs, by the *beetle statue*, '+plazaWay()+'.',
  cmd:()=>'One is *"Colin"*, at the *Post Office*: *north* to the tower, then *west* to the end.'};
/** Where whoever is talking stands: the statue and the lab, told from right there. */
const spot=()=>here()==='mushicity'?[World.player.x,World.player.y]:DOOR[here()]||[50,54];
const plazaWay=()=>{const[x,y]=spot();return y<44?'*south* over the bridge':x>56?'*west* of here':'in the plaza';};
const labWay=()=>{const[x,y]=spot();return/neon|toaster/.test(here())?'up the green stairs, then *east* to the end of the street':y<44?'*south* over the bridge, then *east* to the end':'the *east* end of this street';};
function whereNext(){
  if(crew()===3)return'That\'s all *three!* To the *lab*: '+labWay()+'.';
  if(callWaiting())return'The *pay phone* in the plaza keeps ringing. It\'s for *you*.';
  const k=['nav','eng','cmd'].find(k=>!flag('c8_'+k));return k==='cmd'&&flag('c8_letters')?lettersNext():LOST[k]();
}
/** The same for Colin's three letters. */
const LETTER={c8_l1:'*Apartment 3B, Cocoon Court*: the brick building just *west* of the tower.',c8_l2:'*The Butterflies*: the *glass house* in the park, across from the *Mushi Store*.',c8_l3:'*The Roof*: on top of the *Mushi Store*, *east* of the tower.'};
const delivering=()=>!!flag('c8_letters')&&!flag('c8_cmd');
const lettersNext=()=>{const k=LET.find(k=>!flag(k));return k?LETTER[k]:'All delivered! Tell *"Colin"*, at the *Post Office*, far *west* of the tower.';};
/** Where the arrow goes while you look for three aliens in any order you like. */
function crewStep(){
  const nav=()=>!flag('beat_denise')?['Ask Big Denise at the taxi stand','mushicity','denise']:['Help Marge bring Car Nine home','taxioffice','marge'];
  const eng=()=>flag('c8_gotToaster')?['Take the blue toaster to the repair shop','toastershop','toasteng']:flag('c8_blue')?['Get the blue toaster from the Earwigs','neonrow','static']:['Find the toaster repair shop on Neon Row','toastershop','toasteng'];
  const cmd=()=>!flag('c8_ticket')?['Take a number at the Post Office','postoffice','machine']:!flag('c8_letters')?['Number 43: go to window one','postoffice','postcmd']:!flag('c8_l1')?['Letter 1: Apartment 3B, Cocoon Court','cocoonflat','tully']:!flag('c8_l2')?['Letter 2: The Butterflies, The Park','mushicity','oller']:!flag('c8_l3')?['Letter 3: The Roof, Mushi Store','storeroof','gus8']:['Tell "Colin" the letters are delivered','postoffice','postcmd'];
  if(crew()>=2&&!flag('c8_call1')&&!/office|shop|neon|flat|store|lab/.test(here()))return['Answer the pay phone in the plaza','mushicity','phone'];
  if(crew()===3)return['Everyone back to Felix\'s lab','felixlab','felix'];
  const m=here();if(!flag('c8_eng')&&/neonrow|toastershop/.test(m))return eng();if(!flag('c8_cmd')&&/postoffice|cocoonflat|mushistore|storeroof/.test(m))return cmd();
  return!flag('c8_nav')?nav():!flag('c8_eng')?eng():cmd();
}
/** The city is big, and there is a canal in it, so the arrow follows the streets like a sensible person:
 *  over the bridge and along the avenue, one corner at a time. Returns [map, at] for a quest. */
const DOOR={felixlab:[91,54],taxioffice:[59,54],postoffice:[12,19],cocoonflat:[32,19],mushistore:[71,19],mushistore2:[71,19],storeroof:[71,19],neonrow:[57,47],toastershop:[57,47],cafe:[33,33],arcade:[80,54],bugdome:[69,54],swatlobby:[50,17]};
const CORNER={s10:[10,56],s30:[30,56],s50:[50,55],s72:[72,56],s90:[89,56],bridge:[50,42],ave:[50,31],n50:[50,26],n32:[32,21],n12:[12,21],n71:[71,21],n88:[88,21],lane:[12,39],park:[61,34]};
const STREET=[['s10','s30'],['s30','s50'],['s50','s72'],['s72','s90'],['s50','bridge'],['bridge','ave'],['ave','n50'],['n50','n32'],['n32','n12'],['n50','n71'],['n71','n88'],['ave','park'],['s10','lane'],['lane','n12']];
const side=(x,y)=>x<29&&y>27?'w':y>=40?'s':'n',near=(a,b)=>Math.abs(a[0]-b[0])+Math.abs(a[1]-b[1]),leg=(a,b)=>near(a,b)*(near(a,b)>25?9:1.2);
function cityWay(map,at){
  if(here()!=='mushicity'||(map!=='mushicity'&&!DOOR[map]))return[map,at];
  let t=map==='mushicity'?at:DOOR[map];if(typeof t==='string'){const e=World.ent(t)||World.objs.find(o=>o.o.id===t);if(!e)return[map,at];t=[e.x,e.y];}
  const p=[World.player.x,World.player.y],a=side(...p),b=side(...t);
  if((a===b||a==='w'||b==='w')&&Math.abs(p[0]-t[0])<34&&Math.abs(p[1]-t[1])<34)return[map,at];
  const d={},from={},todo=new Set(Object.keys(CORNER)),ok=(r,k)=>{const q=side(...CORNER[k]);return r===q||r==='w'||k==='lane';};
  for(const k of todo)d[k]=ok(a,k)?leg(p,CORNER[k]):1e6;
  while(todo.size){let u=null;for(const k of todo)if(!u||d[k]<d[u])u=k;todo.delete(u);for(const e of STREET){const v=e[0]===u?e[1]:e[1]===u?e[0]:null;if(v&&todo.has(v)){const c=d[u]+near(CORNER[u],CORNER[v]);if(c<d[v]){d[v]=c;from[v]=u;}}}}
  const cost=k=>d[k]+leg(CORNER[k],t);let end=null;for(const k in CORNER)if(ok(b,k)&&(!end||cost(k)<cost(end)))end=k;
  const path=[];for(let k=end;k;k=from[k])path.unshift(k);
  for(const k of path)if(Math.max(Math.abs(CORNER[k][0]-p[0]),Math.abs(CORNER[k][1]-p[1]))>7)return['mushicity',CORNER[k]];
  return[map,at];
}
const quest=(id,text,f)=>defQuest(id,{text,map:()=>cityWay(...f())[0],at:()=>cityWay(...f())[1]});
quest('c8',"Follow the street to Felix's lab",()=>['felixlab','felix']);
quest('c8_crew',()=>crewStep()[0],()=>crewStep().slice(1));
quest('c8_dome',()=>dome('text','Win the Bug Dome'),()=>[dome('map','mushicity'),dome('at',[69,55])]);
quest('c8_lab',"Tell the crew! Back to Felix's lab",()=>['felixlab','felix']);
quest('c8_chase','Chase the van north to the tower',()=>['mushicity',[50,20]]);

// ── time of day: the city goes from noon to the longest night ─
const robbed=()=>!!flag('c8_robbed')&&!questReached('c10'),lateNight=()=>robbed()||G.quest==='c8_lab'||G.quest==='c8_chase';
const cityLight=()=>lateNight()?'night':G.quest==='c8_dome'?'dusk':'day';
const after=()=>questReached('c10')||flag('gameDone');
/** Pick the line for now: v(day, sinceTheDome, afterTheTower, gameDone) */
const L4=(a,b,c,d)=>flag('gameDone')&&d?d:after()&&c?c:(lateNight()||G.quest==='c8_dome')&&b?b:a;
const chat=(id,...v)=>s=>s.say(id,L4(...v));

// ── the streets are busy ────────────────────────────────────
// Real traffic on the two long roads. It stops for you, and it isn't happy about it.
const CARS=[];
/** Traffic and people hold still for a scene, but not for a chat. */
const staged=()=>typeof Script!=='undefined'&&Script.running&&Fx.barsTo>0&&!LIVE;
function carsReset(){for(const c of CARS){for(const k of c.b||[])if(World.block.get(k)===c.ob)World.block.delete(k);World.objs=World.objs.filter(o=>o!==c.ob);}CARS.length=0;const C=['#e05858','#58a0e0','#58b878','#f0b840','#b080d8','#e8e4dc','#e88858'];let i=0;
  for(const[lane,dir,n]of[[22,'right',4],[24,'left',4],[57,'right',4],[59,'left',4]])for(let k=0;k<n;k++){const type=k===1?'taxi':k===3&&lane<40?'swatco_van':'car',c=C[(i++*3)%7];
    const o=type==='swatco_van'?{dir}:type==='taxi'?{dir}:{dir,color:c};CARS.push({x:(k*25+lane*7+(k%2)*9)%112-6,y:lane,v:(dir==='left'?-1:1)*(type==='taxi'?.085:type==='car'?.07+(i%3)*.006:.06),stop:0,ob:{type,def:OBJ[type],x:0,y:lane,o,w:3,h:2,seed:i}});}}
function traffic(world){
  if(Test.fast||G.quest==='c8_chase'){return;}
  if(!CARS.length)carsReset();
  const busy=staged(),ents=[world.player,...world.ents.filter(e=>e.solid!==false)];
  for(const c of CARS){
    for(const k of c.b||[])if(world.block.get(k)===c.ob)world.block.delete(k);c.b=[];
    const s=Math.sign(c.v),front=s<0?c.x:c.x+3;let go=!busy;
    for(const e of ents){if(e.y<c.y||e.y>c.y+1)continue;const d=s<0?front-(e.x+1):e.x-front;if(d>-3.2&&d<1.7)go=false;}
    if(PARKED&&PARKED.y===c.y&&s>0&&PARKED.x-front>-7&&PARKED.x-front<1.2)go=false;
    for(const o of CARS)if(o!==c&&o.y===c.y){const d=(o.x-c.x)*s;if(d>0&&d<4.4)go=false;}
    if(go){c.x+=c.v;c.stop=0;}else if(!busy&&++c.stop===70){c.stop=-500;if(Math.abs(c.x-world.player.x)<9)Sfx('honk',{v:.4});}
    if(c.x<-7)c.x=106;if(c.x>106)c.x=-7;
    c.ob.x=c.x;if(!world.objs.includes(c.ob))world.objs.push(c.ob);
    if(!busy)for(let i=Math.floor(c.x);i<=Math.ceil(c.x+2);i++)for(let j=0;j<2;j++){const k=i+','+(c.y+j);if(!world.block.has(k)&&!(world.player.x===i&&world.player.y===c.y+j)){world.block.set(k,c.ob);c.b.push(k);}}
  }
}
/** The crowd. None of them are in the story. They come on at one side of the screen and go off at the other, and the city would be a model village without them. */
let LIVE=false,HOLD=false,HERE=null,cardN=0,PARKED=null;
const WALKERS=[],BROLLY=[['#e05868','#f8e8d0'],['#50a8e0'],['#f0c040','#f8f0e0'],['#58b888','#e8f8d8'],['#a878d8']];
// a pavement: h = it runs left to right, r = the rows (or columns) you may walk on, a..b = where it ends, n = most people at once.
// Two of them stop short of the tower. Nobody walks past the tower if they can help it.
const LANES=[{h:1,r:[20,21],a:1,b:42,n:3,near:1},{h:1,r:[20,21],a:58,b:98,n:3,near:1},{h:1,r:[20,21],a:1,b:98,n:4,free:1},{h:1,r:[26,27],a:1,b:98,n:4},{h:1,r:[55,56],a:1,b:98,n:5},{h:1,r:[61,62],a:1,b:98,n:3},{h:0,r:[48,49,50,51,52],a:28,b:46,n:4},{h:1,r:[34,35],a:57,b:98,n:2},{h:0,r:[11,12,13],a:29,b:53,n:1}];
const DAYFOLK=[['business','MAN WITH A BRIEFCASE',['I\'ve been late since *March*. I\'m getting pretty good at it.']],['ch08_mac','WOMAN IN A HURRY',['Keep *moving*, hon. If you slow down you notice how tired you are.']],['ch08_teen','STUDENT',['I slept for *nine minutes* on the bus! Best nine minutes of my life!']],
  ['woman1','LADY WITH SHOPPING BAGS',['I bought four new pillows and I still can\'t sleep. It isn\'t the *pillows*.']],['man1','SOMEBODY\'S DAD',['Have you seen a stroller? It\'s got my *coffee* in it. ...And my *son*.']],['ch08_porter','NIGHT DOORMAN',['Good night! ...Good *morning!* ...I\'ll just say *hello*.']],
  ['kid2','GIRL ON HER WAY HOME',['My teacher read us a story and *she* cried, because there was a caterpillar in it.']],['man4','MAN WITH A PLANT',['It\'s never had an aphid. Not *one*. I keep telling it "good boy".']],['woman5','WOMAN ON THE PHONE',['No, I\'m by the *other* bank. ...The other *other* bank.']],
  ['ch08_suit','LEASING AGENT',['It\'s a cute little apartment. It has a fold-out bed and a *door*. You can\'t open both.']],['old2','OLD MAN WITH A JAR',['It\'s for a *ladybug*. I like to have it with me. Just in case.']],['man5','COURIER',()=>flag('c8_nav')?['I\'ve got a new *wall* for the taxi office. It won\'t fit in the mailbox.']:['A yellow cab just passed me. On the *canal*.']],
  ['kid1','BOY ON HIS WAY HOME',['I\'m not stepping on the cracks. I\'ve been walking home from school since *Tuesday*.']],['man3','A MAILMAN',()=>flag('c8_cmd')?['Colin\'s *gone?* Who\'s going to do my route? ...*Me?*']:['The new guy did my whole route. I was still looking for my *hat*.']]];
const NIGHTFOLK=[['ch08_mac','WOMAN WITH AN UMBRELLA',['Can\'t stop, hon. I\'m soaked to the *socks*.']],['ch08_porter','MAN WITH AN UMBRELLA',['It\'s raining, and I can\'t *hear* it. I could a minute ago.']],['business','MAN WITH A WET BRIEFCASE',['A van went by with its lights off. It almost got my *toes*.']],['ch08_teen','TEEN IN A PAPER MASK',['*CHAMPION!* Mom! Mom, it\'s the *CHAMPION!* ...She\'s not with me.']],['woman1','NIGHT NURSE',['I\'m going to work. Or I\'m coming *home* from work. It\'s one of those.']]];
const DAWNFOLK=[['business','MAN WITH A BRIEFCASE',['I was *two days* late this morning. Nobody noticed. They were all in *bed*.']],['woman1','LADY WITH SHOPPING',['I bought *three* SWATCO pillows. I\'m taking them *back*.']],['man4','MAN WITH A PLANT',['It\'s got *aphids!* Look! Dozens! Who\'s a *lucky* boy?']],['ch08_mac','WOMAN IN A HURRY',['I\'m not in a hurry. It turns out I just *walk* like this.']],
  ['ch08_teen','STUDENT',['There was a moth in the library. We all stopped reading to watch it read.']],['man1','SOMEBODY\'S DAD',['He slept! Eight hours! I stood there the *whole time*, checking.']],['old2','OLD MAN WITH A JAR',['A ladybug came! She looked around the jar, and she *left*. I couldn\'t be happier.']],['kid2','GIRL WALKING A BEETLE',['His name is *Sir*. He goes where he likes. I just hold the string.']],['ch08_suit','LEASING AGENT',['"Cozy. Quiet. Comes with *forty thousand ants*." I *rented it out* in an hour!']],
  ['kid1','BOY WITH A SCAB',()=>flag('gameDone')?['Is *he* with you? The *King?* ...Can I see his feet? *All* of them?']:['A bee landed on me and I didn\'t *move*. I was so brave. Ask *anyone*.']]];
const PETS=['ladybug','pillbug','cricket','stag','larva','monarch','aphid'];
const inView=(w,x,y,m=0)=>x>=w.cam.x/TS-m-1&&x<=w.cam.x/TS+VW/TS+m&&y>=w.cam.y/TS-m-1&&y<=w.cam.y/TS+VH/TS+m;
const laneOf=(e,x,y)=>e.lane.h?{at:x,row:y}:{at:y,row:x};
/** Somewhere a new person could come on: just off the screen (edge), or anywhere on it */
function crowdSpots(w,edge){
  const cx=w.cam.x/TS,cy=w.cam.y/TS,W=VW/TS,H=VH/TS,out=[];
  for(const L of LANES){if(L.near&&after()||L.free&&!after())continue;
    const c0=L.h?cx:cy,len=L.h?W:H,r0=L.h?cy:cx,rl=L.h?H:W,at=edge?[Math.floor(c0)-1,Math.ceil(c0+len)+1]:Array.from({length:Math.floor(len)},(_,i)=>Math.ceil(c0)+i);
    const here=WALKERS.filter(e=>e.lane===L).length;if(here>=Math.ceil(L.n*(lateNight()?.6:1)))continue;
    for(const r of L.r){if(r<r0-.6||r>r0+rl+.4)continue;for(const a of at){if(a<=L.a||a>=L.b)continue;const x=L.h?a:r,y=L.h?r:a;if(!w.free(x,y)||WALKERS.some(e=>Math.abs(e.x-x)+Math.abs(e.y-y)<3))continue;
      const fwd=edge?a<c0:chance(.5);out.push({L,x,y,go:L.h?(fwd?'right':'left'):(fwd?'down':'up')});}}}
  return out;
}
function addWalker(w,q){
  const list=lateNight()?NIGHTFOLK:after()?DAWNFOLK:DAYFOLK;let c=null;for(let i=0;i<list.length&&!c;i++){const t=list[(cardN+i)%list.length];if(!WALKERS.some(e=>e.card===t)){c=t;cardN+=i+1;}}if(!c)return;
  const id='walker'+(++crowdId),e=w.mk({id,kind:'npc',sprite:c[0],name:c[1],x:q.x,y:q.y,dir:q.go,go:q.go,lane:q.L,card:c,solid:false,sp:rint(15,23),rest:0,stuck:0});
  e.quietDef={id,name:c[1]};e.talkDef={id,name:c[1],talk:s=>s.say(id,typeof c[2]==='function'?c[2]():c[2])};e.def=e.quietDef;
  if(lateNight()){const b=BROLLY[crowdId%5];e.brolly={type:'ch08_brolly',def:OBJ.ch08_brolly,x:q.x,y:q.y,o:{c:b[0],c2:b[1]},w:1,h:1,seed:0};}
  if(after()&&(c[1]==='GIRL WALKING A BEETLE'||crowdId%3===0)){const back=DIRS[OPP[q.go]];e.pet=w.mk({id:id+'b',kind:'npc',sprite:'pillbug',bugSprite:c[1]==='GIRL WALKING A BEETLE'?'stag':PETS[crowdId%PETS.length],x:q.x+back[0],y:q.y+back[1],dir:q.go,solid:false});}
  WALKERS.push(e);
}
let crowdId=0;
/** Put n people round a place the camera is about to look at */
function crowdAt(x,y,n){const w=World,c=w.cam;w.cam={x:x*TS-VW/2,y:y*TS-VH/2};for(let i=0;i<n;i++){const q=crowdSpots(w);if(q.length)addWalker(w,pick(q));}w.cam=c;}
function crowdClear(x,y,r=5){for(let i=WALKERS.length-1;i>=0;i--){const e=WALKERS[i];if(Math.abs(e.x-x)>r||Math.abs(e.y-y)>r)continue;WALKERS.splice(i,1);World.ents=World.ents.filter(k=>k!==e&&k!==e.pet);if(e.brolly)World.objs=World.objs.filter(o=>o!==e.brolly);}}
function crowd(w){
  if(Test.fast)return;
  const p=w.player,run=typeof Script!=='undefined'&&Script.running,busy=staged();
  if(HERE!==p){HERE=p;WALKERS.length=0;HOLD=false;for(let i=0;i<14;i++){const q=crowdSpots(w).filter(q=>Math.abs(q.x-p.x)+Math.abs(q.y-p.y)>2);if(q.length)addWalker(w,pick(q));}}
  if(!run)HOLD=LIVE=false;
  if(!run){for(let i=WALKERS.length-1;i>=0;i--)if(!inView(w,WALKERS[i].x,WALKERS[i].y,3)){const e=WALKERS[i];WALKERS.splice(i,1);w.ents=w.ents.filter(k=>k!==e&&k!==e.pet);}
    if(w.t%16===0){const q=crowdSpots(w,true);if(q.length)addWalker(w,pick(q));}}
  for(const e of WALKERS){
    if(!w.ents.includes(e))w.ents.push(e);if(e.pet&&!w.ents.includes(e.pet))w.ents.push(e.pet);
    if(e.brolly){e.brolly.x=e.px/TS;e.brolly.y=e.py/TS-(e.z||0)/TS;if(!w.objs.includes(e.brolly))w.objs.push(e.brolly);}
    if(HOLD){if(!e.moving&&!e.held){e.held=true;e.moving=true;e.fx=e.x;e.fy=e.y;e.step=0;e.dur=1e9;e.anim=.5;}continue;}
    if(e.held){e.held=false;e.moving=false;}
    if(busy||e.moving)continue;
    const[fx,fy]=DIRS[p.dir],met=p.x+fx===e.x&&p.y+fy===e.y;e.def=met?e.talkDef:e.quietDef;
    if(met&&!p.moving){if(e.rest<=0)e.rest=1;if(!run)e.met=(e.met||0)+1;if(run||e.met<150)continue;}else e.met=0;
    if(e.rest>0){if(--e.rest===0)e.dir=e.go;continue;}
    const[dx,dy]=DIRS[e.go],L=e.lane,taken=(x,y)=>!w.free(x,y)||(p.x===x&&p.y===y)||WALKERS.some(o=>o!==e&&o.x===x&&o.y===y),n=laneOf(e,e.x+dx,e.y+dy),fromX=e.x,fromY=e.y;
    let went=false;
    if(n.at<=L.a||n.at>=L.b){e.go=OPP[e.go];e.dir=e.go;e.rest=20;continue;}
    if(!taken(e.x+dx,e.y+dy))went=w.tryStep(e,e.go,e.sp);
    else for(const d of L.h?['up','down']:['left','right']){const x=e.x+DIRS[d][0],y=e.y+DIRS[d][1];if(L.r.includes(laneOf(e,x,y).row)&&!taken(x,y)&&!taken(x+dx,y+dy)){went=w.tryStep(e,d,e.sp);break;}}
    if(went){e.stuck=0;if(e.pet)w.tryStep(e.pet,dirTo(e.pet.x,e.pet.y,fromX,fromY),e.sp,true);if(chance(.012)){e.rest=rint(50,130);e.dir=pick(DIRN);if(chance(.5)&&inView(w,e.x,e.y))e.emote={k:after()?pick(['note','heart']):lateNight()?'sweat':pick(['...','...','?']),t:50};}}
    else if(++e.stuck>5){e.stuck=0;e.go=OPP[e.go];}else{e.dir=e.go;e.rest=rint(8,20);}
  }
}
/** The phone box in the plaza rings until you answer it, and you can hear it from the next street. */
let ringT=0;
const callWaiting=()=>(G.quest==='c8_crew'||G.quest==='c8_dome')&&crew()>=2&&!flag('c8_call1');
function ringing(w){
  const o=w.objs.find(o=>o.o.id==='phone');if(!o)return;
  if(!callWaiting()||Script.running){o.hurt=0;return;}
  ringT=(ringT+1)%150;const d=Math.hypot(w.player.x-o.x,w.player.y-o.y);if((ringT===1||ringT===26)&&d<26)Sfx('phone',{v:Math.max(.12,.8-d/32)});o.hurt=ringT<20||(ringT>26&&ringT<46)?1:0;
}
const closed=(...t)=>({text:t}),sneezed=()=>flag('c8_hush4')&&!crew()&&!lateNight();
const rep=(id,pts,o={})=>pts.map((p,i)=>[id,p[0],p[1],Object.assign({},typeof o==='function'?o(i):o,p[2]||{})]);

defMap('mushicity',{
  name:'MUSHI CITY',theme:'city',bg:'city',start:[8,56],startDir:'right',fastTravel:[50,54],
  music:()=>lateNight()?'night':'city',light:cityLight,weather:()=>lateNight()?'rain':after()?'petals':'clouds',
  gates:{truck:[8,56],lab:[91,55],tower:[50,18],dome:[69,55],row:[56,49],cafe:[33,35],arcade:[80,55],post:[12,20],store:[71,20],flat:[32,20],taxi:[61,55],hotel:[80,20]},
  rows:[
    '------------------------------------------hTTTTTTTTTTTTTTTh-----------------------------------------',
    '------------------------------------------hTTTTTTTTTTTTTTTh-----------------------------------------',
    '------------------------------------------hTTTTTTTTTTTTTTTh-----------------------------------------',
    '------------------------------------------hTTTTTTTTTTTTTTTh-----------------------------------------',
    '------------------------------------------hTTTTTTTTTTTTTTTh-----------------------------------------',
    '------------------------------------------hTTTTTTTTTTTTTTTh-----------------------------------------',
    '------------------------------------------hTTTTTTTTTTTTTTTh-----------------------------------------',
    '------------------------------------------hTTTTTTTTTTTTTTTh-----------------------------------------',
    '------------------------------------------hTTTTTTTTTTTTTTTh-----------------------------------------',
    '------------------------------------------hTTTTTTTTTTTTTTTh-----------------------------------------',
    '------------------------------------------hTTTTTTTTTTTTTTTh-----------------------------------------',
    '------------------------------------------hTTTTTTTTTTTTTTTh-----------------------------------------',
    '------------------------------------------hTTTTTTTTTTTTTTTh-----------------------------------------',
    '------------------------------------------hhhh.........hhhh-----------------------------------------',
    '------------------------------------------h---------------h-----------------------------------------',
    '------------------------------------------h---------------h-----------------------------------------',
    '------------------------------------------h---------------h-----------------------------------------',
    '------------------------------------------h---------------h-----------------------------------------',
    '----------------------------------------------------------------------------------------------------',
    '----------------------------------------------------------------------------------------------------',
    '----------------------------------------------------------------------------------------------------',
    '----------------------------------------------------------------------------------------------------',
    'rrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrr',
    'rrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrr',
    'rrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrr',
    'rrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrr',
    '----------------------------------------------------------------------------------------------------',
    '----------------------------------------------------------------------------------------------------',
    'ht...tt...t===tt....t....tt--t.t.t.t.t.t.---------------hhhhhhhhhhhhhhh===hhhhhhhhhhhhhhhh==hh,hhhhh',
    'h..........===.............--............---------------hT.T........T..===T.*.t.~~~~~.T*..==.,,,,T.h',
    'h==========================--............---------------h..*.*........T===.*..~~~~~~~~~..T==.,,,,,.h',
    'h==========================--.-----..-------------------hT.............===.T..~~~~~~~::t..==,,,,,,,h',
    'h==========================--.-----..-------------------h.t..........T.===....~::::::::.*.==,,,,,,,h',
    'h==========================--t-----t*-------------------==..*......*...===...*.:::::::....==t,,,.,Th',
    'h====*====t=========t====*t-----------------------------==========================================.h',
    'h==========================-----------------------------==========================================.h',
    'h====*====t===t=====t====*=-----------------------------h.............,.,....................,,,..Th',
    'h==========================-----------------------------h.,,.....*...,,,,,............*...t,,,,,,,.h',
    '===========================-----------------------------h.,,,,.......,,,,,,.T.t.*...T..*T.,,,,,,,,,h',
    '===========================-----------------------------h.............,,...................,,.,,,,.h',
    'hhhhhhhhhh======hhhhhhhhhh=--~~~~~~~~~~~~~~~~-----------~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~',
    'h....t....=====*.........*=--~~~~~~~~~~~~~~~~-----------~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~',
    'h==========================--~~~~~~~~~~~~~~~~-----------~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~',
    'h==========================--~~~~~~~~~~~~~~~~-----------~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~',
    'h=========t================--~~~~------------------------------hhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhh',
    'h=========*================--~~~~----------------""""----------h....................................',
    'h==========================--~~~~--------------""""""""--------h............T.......T........T...T..',
    'h==========================--~~~~-------------""""""""""-------h...............................T...T',
    'h..*......=================--~~~~------------""""""""""""------h.............T.......T............T.',
    'h.......*.=====..*....*...=--~~~~------------""""""""""""------.............T.......T...........T...',
    'h==========================--~~~~------------""""""""""""-------------------------------------------',
    'h=========*====t===========--~~~~------------""""""""""""-------------------------------------------',
    'h====*==============t=====t--~~~~-------------""""""""""--------------------------------------------',
    'h====t====*====t==========*--~~~~--------------""""""""---------------------------------------------',
    'h==========================--~~~~----------------""""-----------------------------------------------',
    '----------------------------------------------------------------------------------------------------',
    '----------------------------------------------------------------------------------------------------',
    'rrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrr',
    'rrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrr',
    'rrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrr',
    'rrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrr',
    '----------------------------------------------------------------------------------------------------',
    '----------------------------------------------------------------------------------------------------',
    '------------------------------------------------bbbbb-----------------------------------------------',
    '~~~~~~~~bb~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~bbbbb~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~',
    '~~~~~~~~bb~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~bbbbb~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~',
    '~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~bbbbb~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~',
    '~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~bbbbbbbbb~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~',
    '~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~bbbbbbbbb~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~',
    '~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~',
  ],
  quietZone:(x,y)=>after()?0:x>43&&x<58&&y<21?.6:0,
  update(w){traffic(w);crowd(w);ringing(w);},
  objects:[
    // the skyline behind the first row
    ...[[1,0],[8,2],[15,1],[22,3],[29,0],[36,2],[59,1],[66,3],[73,0],[80,2],[87,1],[94,3]].map(([x,s])=>['tower_a',x,6,{seed:s}]),
    // Corporation Street
    ['office',1,16,{seed:2,sign:'EXO INC',text:['*EXO INC.*','"We make the outsides of things."']}],['post_office',9,16,{door:{to:'postoffice',at:'door'}}],
    ['tower_a',17,16,{seed:0,...closed('*THE PILLBOX*. Luxury one-room apartments.','"Compact" is written on the sign four times.')}],['tower_b',24,16,{seed:2,...closed('Everybody in the lobby is tiptoeing around in *socks*.')}],
    ['apartment',30,16,{seed:0,door:{to:'cocoonflat',at:'door',need:()=>flag('c8_letters'),no:async s=>{await s.read(['*COCOON COURT.* You press the buzzer for 3B.','"Nobody lives here!" says a voice, very quickly. "Unless you\'ve got *mail!*"']);}}}],
    ['tower_a',36,16,{seed:2,...closed('*LARVA LOANS*. "Borrow small. Owe big."')}],
    ['swatco_tower',46,13,{driver:true,door:{to:'swatlobby',at:'door',need:'c9_open',no:async s=>{await s.read(after()?['The doors don\'t open. The lights are out, and somebody has left flowers.']:['The doors are glass, a foot thick. There is no handle on this side.','A small sign: *PLEASE DO NOT KNOCK. PLEASE DO NOT ANYTHING.*']);}}}],
    ['office',59,16,{seed:0,...closed('*PUPA CO.* "We\'ll be something else soon."')}],['department_store',67,16,{door:{to:'mushistore',at:'door'}}],
    ['tower_c',77,16,{seed:0,door:{to:'cocoonhotel',at:'door'}}],['tower_a',85,16,{seed:3,...closed('A dentist, a dentist, a dentist, and *GRUB GYM*.')}],['office',92,16,{seed:1,...closed('*ANT & SONS.* The bell has eleven million names on it.')}],
    // forecourt
    ['plant_corp',46,18,{}],['plant_corp',54,18,{}],['street_lamp_city',44,18,{}],['street_lamp_city',56,18,{}],['planter_city',43,20,{}],['planter_city',56,20,{}],
    ['phone_booth',47,19,{id:'phone2',label:'Phone',usable:()=>true,talk:async s=>{if(flag('c8_done')&&!after()){await s.read('The line is dead. The receiver is still warm.');return;}await s.read('A pay phone. A sign says *"PLEASE WHISPER"*.');if(!flag('c8_nav')||G.quest==='c8_chase')return;if(await s.yes(null,'The number of the taxi office is on the wall. So is Denise\'s opinion of *whispering*.','Call a cab','Hang up'))await cabRide(s,'denise');}}],
    ['swatco_van',55,19,{if:()=>!lateNight()&&!after(),dir:'left',text:'*SWATCO. HUSH NOW.* The engine is running. You can only tell by the exhaust.'}],
    // Butterfly Avenue
    ...rep('tree_city',[[47,28],[53,28],[47,31],[53,31],[47,34],[53,34],[47,37],[53,37]],{blossom:true}),
    ...rep('street_lamp_city',[[45,27],[55,27],[45,39],[55,39],[45,44],[55,44]]),
    ...rep('bench_city',[[45,33],[54,32],[54,36]]),['bench_city',45,28,{text:'A little brass plate. *"FOR WATCHING THE BUTTERFLIES."* You watch for a while. A plastic bag goes by.'}],
    ['planter_city',46,35,{}],['planter_city',53,29,{}],
    ['ch08_rail',45,40,{v:true,w:1,h:4}],['ch08_rail',55,40,{v:true,w:1,h:4}],
    ['billboard_swatco',41,28,{seed:0,text:['*CAN\'T SLEEP? NEITHER CAN WE.*','SWATCO. *Hush now.*']}],
    
    ['sign',54,45,{text:'North: the *TOWER*, *POST OFFICE*, *MUSHI STORE*. East: *NEON ROW*, taxis, *BUG DOME*, arcade. West: *OLD QUARTER*.'}],
    // old quarter
    ['house_tall',1,34,{seed:0,...closed('Knock knock. "We gave at the office," says a voice. "We *are* the office."')}],['house_tall',6,34,{seed:2,...closed('A sign in the window: *PIANO LESSONS*. Underneath, somebody has written *"QUIET ONES?"*')}],
    ['shop_bakery',15,34,{text:()=>after()?'*THE UPPER CRUST.* The loaf in the window has pushed the window *open*.':'*THE UPPER CRUST.* The bread in the window is very flat. It has a note: *SORRY.*'}],['house_tall',21,34,{seed:1,...closed('Nine doorbells. Eight are labeled, and the ninth says "NO".')}],
    ['shop_general',1,43,{door:{to:'cornershop',at:'door'}}],['house_small',6,43,{seed:2,...closed('Somebody is practicing the trombone very, very softly.')}],
    ['pharmacy',1,51,{...closed('There\'s a line out the back door. Everybody wants something to help them *sleep*.')}],['bookshop',6,51,{...closed('*BOOKWORM.* Closed for lunch. There are small holes in the sign.')}],
    ['house_small',16,51,{seed:0,...closed('The mat says *WIPE YOUR FEET*. Under it, smaller: *ALL OF THEM*.')}],['house',21,51,{seed:1,...closed('It smells like soup.')}],
    ['well',19,44,{text:'The oldest well in the city. Somebody has scratched *mushi* into the stone. It just means "bug".'}],
    ['market_stall',15,42,{seed:0,text:'Turnips, eight ways.'}],['market_stall',23,42,{seed:1,text:'"Fresh! Ish!"'}],['market_stall',23,47,{seed:2,text:'Honey, from *before the bugs left*. It costs more than the stall.'}],
    ['string_lights',15,45,{w:12,lanterns:true}],['banner_bunting',10,30,{}],
    ['tree_city',13,43,{blossom:true}],['planter_city',13,46,{seed:1}],['cart',13,49,{text:'A cart of paving stones. Somebody\'s written *"BACK IN FIVE MINUTES"* on it, in very old handwriting.'}],['tree_city',13,52,{}],['crate_stack',14,42,{}],['barrel',22,42,{}],['crate',22,47,{}],['flowerbed',19,49,{}],
    ...rep('lamp',[[10,39],[15,39],[27,34],[10,48],[27,44],[27,51]]),['barrel',4,46,{}],['crate',10,46,{}],['flowerpot',5,46,{}],['bike',16,37,{}],['bench',18,47,{text:'Somebody has left a cushion on it. Somebody else has left a *review* of the cushion.'}],['flowerpot',9,46,{}],['flowerpot',15,54,{}],
    // cafe terrace
    ['cafe',30,31,{door:{to:'cafe',at:'door'}}],['noodle_bar',37,31,{...closed('*RAMEN.* The line has its own line.')}],
    ['umbrella_table',29,36,{}],['umbrella_table',35,36,{seed:1}],['umbrella_table',40,36,{seed:2}],['street_lamp_city',34,38,{}],['street_lamp_city',43,38,{}],['planter_city',32,38,{}],['planter_city',38,38,{}],
    ['ch08_rail',29,39,{w:16}],['ch08_rail',29,54,{w:4}],['rowboat',37,41,{solid:false,text:'The boat is named *UNSINKABLE III*.'}],['rowboat',72,41,{solid:false}],['rowboat',90,42,{solid:false}],
    // plaza
    ['train_station',34,48,{...closed('*MUSHI CITY CENTRAL.* All trains are delayed by a leaf on the tracks. It has been the same leaf since March.')}],
    ['statue_beetle',49,48,{text:'A bronze beetle, twelve feet tall. *"THE KING OF BUGS. Kindly donated by KING COLA."*'}],
    ['subway_entrance',56,46,{door:{to:'neonrow',at:'stairs'}}],
    ['ch08_taxis',58,52,{door:{to:'taxioffice',at:'door',need:()=>flag('beat_denise'),no:s=>questReached('c8_crew')?deniseTalk(s):s.say('denise','*Hey!* That\'s *my* office.')}}],
    ['phone_booth',46,53,{id:'phone',label:'Answer',talk:s=>phoneBox(s),usable:()=>true}],
    ['newsstand',36,54,{id:'news',label:'Read',usable:()=>true,talk:s=>news(s)}],['street_lamp_city',44,46,{}],['street_lamp_city',44,53,{}],['street_lamp_city',56,52,{}],
    ['bus_stop',39,54,{text:'The bus schedule just says *"SOON"*.'}],['bench_city',47,46,{}],['bench_city',52,46,{}],['planter_city',53,53,{}],['bin',55,53,{}],['ch08_rail',56,44,{w:7}],['bench_city',60,47,{}],['tree_city',59,45,{blossom:true}],['tree_city',62,45,{blossom:true}],['hydrant',63,55,{}],
    ['bug_dome',64,49,{door:{to:'bugdome',at:'door'}}],['arcade_hall',78,51,{door:{to:'arcade',at:'door'}}],['vending',77,54,{text:'*KING COLA.* "The King of Colas." It takes your coin, and thinks about it.'}],['scooter',75,54,{}],
    ['felix_lab',86,51,{door:{to:'felixlab',at:'door',need:()=>flag('beat_murmur')||questReached('c8_crew'),no:s=>murmurScene(s)}}],
    ['telescope_field',94,51,{text:'It\'s pointing at a window across the water. There\'s a man in it, pointing a telescope at *you*.'}],['planter_city',96,51,{seed:2}],['barrel',99,50,{}],['truck_felix',94,53,{if:()=>questReached('c8'),text:'Felix\'s truck. The front license plate says *ASTR0*. The back one says *ASTR1*, in case he loses the first one.'}],['crate_stack',98,52,{}],
    ['bridge_city',28,46,{}],
    // park
    ['greenhouse',62,31,{text:'*MUSHI CITY BUTTERFLY HOUSE.* Four hundred species. There is nothing on the other side of the glass.'}],['ch08_notes',67,34,{flat:true,text:'Letters, paper flowers, and a jar of sugar water. *"In case you are hungry on the way back."*'}],['bandstand',76,33,{...closed('Nobody has played here since the city passed the *Tuba Law*.')}],
    ...rep('bench',[[69,33],[80,36],[86,33]]),...rep('lamp',[[60,36],[74,33],[88,33],[93,36]]),['flowerbed',60,32,{}],['birdbath',73,37,{text:'Nine pigeons are taking a bath. Four more are waiting in line.'}],['ch08_rail',57,39,{w:42}],
    ['lilypad',81,31,{}],['lilypad',84,30,{}],['reeds',79,32,{}],
    // roads
    ['road_line',0,23.5,{w:48,h:1}],['road_line',52,23.5,{w:48,h:1}],['crosswalk',49,22,{w:3,h:4}],
    ['road_line',0,58.5,{w:48,h:1}],['road_line',52,58.5,{w:48,h:1}],['crosswalk',49,57,{w:3,h:4}],['traffic_light',48,27,{}],['traffic_light',52,56,{}],
    ...rep('street_lamp_city',[[8,21],[16,21],[29,21],[36,21],[60,21],[66,21],[77,21],[85,21],[94,21],[5,27],[20,27],[36,27],[63,27],[79,27],[95,27],[4,61],[14,61],[24,61],[34,61],[44,61],[56,61],[66,61],[76,61],[86,61],[96,61],[12,55],[76,55],[85,55]]),
    ...rep('hydrant',[[24,21],[90,21]]),...rep('bin',[[22,21],[74,21],[31,27],[70,61]]),['mailbox',8,20,{}],
    // promenade, pier and sea
    ['ch08_rail',0,63,{w:8}],['ch08_rail',10,63,{w:38}],['ch08_rail',53,63,{w:47}],...rep('bench_city',[[18,62],[29,62],[39,62],[61,62],[71,62],[81,62],[91,62]]),...rep('tree_city',[[21,62],[36,62],[58,62],[74,62],[88,62]],{blossom:true}),
    ['ch08_scope',54,67,{id:'scope0',label:'Look, 1 coin',usable:()=>true,talk:async s=>{s.sfx('coin');await s.read('Click. The *ocean*. A long way off, a very small *island* with a very large *light* on it.');}}],['bench',47,67,{text:'You sit and look at the water for a while. Behind you, the city hums: cars, fans, lights. Not one *cricket*.'}],['crab_pot',46,68,{}],['lantern_post',48,65,{}],['lantern_post',52,65,{}],['rowboat_moored',44,65,{solid:false,flip:true}],['buoy',30,67,{}],['buoy',70,66,{}],['buoy',12,68,{}],['rowboat',20,66,{solid:false}],['rowboat',84,67,{solid:false}],
    ['food_cart',64,62,{sign:'YUM',text:'*DUMPLINGS.* There\'s a long line, and a dog in it.'}],
    ...rep('ch08_tannoy',[[20,55],[50,54],[73,55],[53,41],[40,20],[62,20],[83,36]],{text:()=>after()?'A loudspeaker. Somebody has planted *geraniums* in it.':'A loudspeaker. *"FOUR O\'CLOCK. EVERY DAY. ONE MINUTE OF NOTHING. - SWATCO."*'}),
    // things lying about
    ['pickup',55,67,{item:{id:'honeynet',n:2,flag:'c8_i1'},if:'!c8_i1'}],['pickup',61,31,{item:{id:'nectar',n:1,flag:'c8_i2'},if:'!c8_i2'}],['pickup',25,38,{item:{id:'coffee',n:2,flag:'c8_i3'},if:'!c8_i3'}],['pickup',98,50,{item:{id:'growjelly',n:1,flag:'c8_i4'},if:'!c8_i4'}],['pickup',8,65,{item:{money:350,flag:'c8_i7'},if:'!c8_i7'}],
  ],
  npcs:[
    {id:'murmur',x:93,y:57,dir:'up',if:()=>G.quest==='c8'&&!flag('beat_murmur'),talk:s=>murmurScene(s)},
    {id:'denise',x:62,y:56,dir:'down',talk:s=>deniseTalk(s)},
    {id:'oller',x:66,y:35,dir:'down',talk:s=>ollerTalk(s)},
    {id:'tg1',sprite:'guard',name:'TOWER GUARD',x:49,y:18,dir:'down',if:()=>!lateNight()&&!after(),talk:s=>s.say('tg1','(No entry. No *shoes*, either.)')},
    {id:'tg2',sprite:'guard',name:'OTHER TOWER GUARD',x:51,y:18,dir:'down',if:()=>!lateNight()&&!after(),talk:s=>s.say('tg2','(It\'s *always* night in there. She keeps the curtains closed.)')},
    {id:'bo',if:()=>flag('c8_bo')||!lateNight(),x:()=>flag('c8_bo')?47:46,y:()=>flag('c8_bo')?51:20,dir:'down',talk:s=>boTalk(s)},
    {id:'waiter8',sprite:'man1',name:'MAN AT THE CROSSING',x:49,y:27,dir:'up',talk:s=>s.say('waiter8',L4('I\'m waiting for the *WALK* sign. I\'ve been here since *Sunday*. I packed a lunch.','The rain got into the sign. Now it says *WALRUS*. Does that count?','It said *WALK!* In the middle of the night! ...I was asleep.','I crossed. It\'s the same on that side. I came *back*.'))},
    {id:'ck1',sprite:'kid3',name:'KID WITH A NET',x:46,y:41,dir:'right',talk:s=>s.say('ck1',sneezed()?'Was that *you?* Do it again! Do it at my *school!*':L4('I\'ve had this net a whole *year*. All I\'ve caught is a *hat*.','I\'m going to have a *mask*, like you.','I caught a *bug!* I looked at it forever. Then I let it go. It looked *busy*.'))},
    {id:'cw1',sprite:'woman4',name:'COMMUTER',x:19,y:21,dir:'right',move:'wander',range:3,talk:s=>s.say('cw1',L4('I don\'t start work until *Thursday*. I don\'t sleep, so I might as well be early.','You\'re out late. *I\'m* out early. It\'s the same time.','I overslept! I missed a *meeting!* It was *wonderful!*'))},
    {id:'cb1',sprite:'business',name:'EXECUTIVE',x:39,y:19,dir:'down',talk:s=>s.say('cb1',L4('I\'m down nine points. I should feel something.','I\'m down nine points. I should feel something.','My money\'s all gone. I took a *nap*. I\'m going to grow *beans*.')),
      trainer:{sight:4,if:()=>!lateNight(),team:[['silverfish',33],['clothesmoth',34],['bedbug',34]],bg:'city',money:900,get before(){return after()?'I sold all my SWATCO. I have nothing left but *time*. Battle?':'Buy SWATCO. Nobody can sleep. What are *you* worth?';},won:'*Sell!* Sell everything!'}},
    {id:'cw2',sprite:'woman2',name:'WINDOW SHOPPER',x:69,y:21,dir:'up',talk:s=>s.say('cw2',L4('A man on this roof used to *sing*. You could hear him in the *glove* department.','The man on the roof went *quiet*. I don\'t like it.','He\'s singing again! It\'s *awful!* I brought my mom!'))},
    {id:'co1',sprite:'old2',name:'MR. FINCH',x:18,y:46,dir:'right',talk:s=>s.say('co1',L4('This was a field once. The grasshoppers were so loud, I hated it. I\'d give you my *house* to hear it now.','My grandson says the vans are out tonight. They never have their lights on.','There was a *grasshopper* on my pillow! I said "good morning" to it. I felt like a *fool*. I said it again.'))},
    {id:'co4',sprite:'man4',name:'TURNIP MAN',x:18,y:42,dir:'down',talk:s=>s.say('co4',L4('No bees, no strawberries. You know what doesn\'t need a bee? *Turnips.* I have never felt so popular. Or so *alone*.','I came out to check on the turnips. They\'re fine. They\'re *turnips*.','*One strawberry!* It\'s not for *sale*. I just want to show people.'))},
    {id:'co5',sprite:'old1',name:'HONEY SELLER',x:26,y:47,dir:'down',talk:s=>s.say('co5',L4('That\'s the last jar of honey in the city. I don\'t sell it. I just *stand* next to it.','I\'m staying up to guard the jar. You hear things about those *vans*.','A bee came and looked at the jar. Then it looked at *me*. I think I owe it some money.'))},
    {id:'co2',sprite:'woman1',name:'BAKER JOSÉPHINE',x:17,y:38,dir:'down',talk:s=>s.say('co2',L4('It won\'t *rise*. Yeast is alive, you know. I think it\'s *sulking*.','I\'ve left a loaf out for whoever\'s up. It\'s flat, but it\'s *warm*.','Three feet *tall!* I had to take the shelf out! Then I had to take the *oven* out!','I named a loaf after you. It\'s round, and it\'s mostly *crust*.'))},
    {id:'co3',sprite:'kid4',name:'LITTLE GIRL',x:21,y:46,dir:'left',talk:s=>s.say('co3',L4('Mom says there used to be things that went *cri-cri-cri*. She does it for me at bedtime. She\'s not very good at it.','Mom forgot to do the cri-cri tonight. She said she couldn\'t remember how it *went*.','There\'s a real one! It\'s behind the *bathtub!* It does it *all night!*'))},
    
    {id:'cc1',sprite:'chef',name:'NOODLE CHEF',x:39,y:35,dir:'down',talk:s=>s.say('cc1',L4('No flies in my kitchen for a *year*. I don\'t like it. What do the *flies* know?','The *steam* went quiet. I didn\'t know steam could.','Four drain flies! In the sink! I gave them a *bowl!*'))},
    {id:'geoff',x:43,y:51,dir:'right',if:()=>flag('c8_call1'),talk:s=>s.say('geoff',L4('You\'re Jesse\'s friend? I\'m *Geoff*. I only picked up that phone to ask what *time* it was. We talked for an hour.','I\'ve been standing by this phone all night. Now it\'s the one up by the *tower* that\'s ringing.','Jesse came to my wedding! They danced with a *duck!*'))},
    {id:'cp1',sprite:'pigeon',name:'PIGEON',x:52,y:52,dir:'left',move:'wander',range:2,solid:false,talk:s=>s.read('The pigeon walks around you once, like someone buying a car.')},{id:'cp2',sprite:'pigeon',name:'PIGEON',x:47,y:48,dir:'right',move:'wander',range:2,solid:false,talk:s=>s.read('*Coo.* It sounds like an *insult*.')},{id:'cp3',sprite:'pigeon',name:'PIGEON',x:75,y:37,dir:'right',move:'wander',range:2,solid:false,talk:s=>s.read('It looks hungry. It looks like it has always been hungry.')},
    {id:'ct1',sprite:'hiker',name:'TOURIST',x:52,y:50,dir:'left',talk:s=>s.say('ct1',callWaiting()?'That *pay phone* won\'t stop ringing. Somebody should get it. I\'m on *vacation*.':sneezed()?'I got a *photo* of it! That\'s a pigeon, leaving. That blur is *you*.':L4('I came to see the *King of Bugs!* Is there a *smaller* one?','I\'m soaked, I can\'t find my hotel, and I\'ve taken nine hundred pictures of a *beetle*.','I went to see the museum in Mosswick! There\'s a *bed* in it!'))},
    {id:'cj1',sprite:'man3',name:'JOGGER',x:88,y:35,dir:'left',trainer:{sight:4,team:[['housefly',33],['cockroach',33],['jewel',34]],bg:'city',money:520,before:'Can\'t stop! Can\'t stop! ...*Battle?*',won:'Oh, thank goodness. I get to *sit down*.',after:'Eleven laps. The ducks have started holding up *scores*. I got a four.'}},
    {id:'cg1',sprite:'woman3',name:'TEACHER, CLASS 2B',x:63,y:36,dir:'left',talk:s=>s.say('cg1',flag('c8_l2')?L4('Someone *read* it to them? Out *loud?* I have to tell Class 2B. I have to go *sit down*.','2B is making a banner. It says *"SHH, BUT IN A NICE WAY"*.','The butterflies are back! We\'re doing a *project!* It\'s mostly glitter!'):'They ask when the butterflies are coming back. I say *"when it\'s warmer"*. It *is* warmer.')},
    {id:'cf1',sprite:'fisher',name:'PIER FISHERMAN',x:50,y:66,dir:'down',talk:s=>s.say('cf1',L4('First the flies go, then the fish. Then the *fishermen*.','The fish have gone to the bottom and turned their backs. I\'ve never seen a fish *sulk*.','They\'re *jumping!* I don\'t even have my rod! I only came to *watch!*'))},
    {id:'cm1',sprite:'man5',name:'DUMPLING LINE, FRONT',x:67,y:62,dir:'left',talk:s=>s.say('cm1','You can\'t hurry a dumpling. We tried, in *spring*. We don\'t talk about it.')},{id:'cm2',sprite:'old2',name:'DUMPLING LINE, MIDDLE',x:68,y:62,dir:'left',talk:s=>s.say('cm2','I don\'t even *like* dumplings. I like standing in *line*.')},{id:'cd1',sprite:'dog',name:'DOG',x:69,y:62,dir:'left',talk:s=>s.read('The dog is next. The dog has *exact change*.')},
    {id:'ck2',sprite:'kid1',name:'BOY IN A PAPER MASK',x:72,y:56,dir:'left',talk:s=>s.say('ck2',L4('EL REY once pinned a *vending machine!* I only ever pinned my *brother*.','*Champion!* Can you sign my arm? The other arm. *Both* arms.','My name\'s going to be *THE ROLY-POLY*. They roll up. *Nobody can pin a ball!*')),
      trainer:{sight:4,if:()=>!lateNight(),team:[['cockroach',31],['jewel',32]],bg:'city',money:310,get before(){return after()?'I\'m *THE ROLY-POLY!* Nobody can pin a *ball!* Fight me!':'EL REY fights *tonight!* I\'m in training. *Fight me!*';},won:'Have you ever pinned a *vending machine?*'}},
  ],
  exits:[
    {x:0,y:20,w:1,h:8,need:()=>false,no:'*TO THE AIRPORT.* Not today.'},{x:0,y:55,w:1,h:9,need:()=>false,no:'That way is a *whole lot* of sand. You just came from there.'},{x:0,y:38,w:1,h:2,need:()=>false,no:'A very old lane. It ends at somebody\'s *laundry*.'},
    {x:99,y:20,w:1,h:8,need:()=>false,no:'*CITY LOOP.* Somebody got lost on it once. They\'re still going *around*.'},{x:99,y:55,w:1,h:9,need:()=>false,no:'*TO THE BEACH, 40 MILES.* Somebody has written *"WE\'RE HERE"* in the dust on the sign.'},
  ],
  triggers:[
    {x:48,y:20,w:3,h:44,if:()=>G.quest==='c8'&&!flag('c8_hush4'),run:fourOClock},
    {x:45,y:39,w:11,h:1,once:'c8_avenue',if:()=>G.quest==='c8_chase',run:avenueSight},
    {x:43,y:20,w:15,h:2,if:()=>G.quest==='c8_chase',run:atTheTower},
    {x:43,y:20,w:15,h:1,once:'c8_hushed',if:()=>G.quest==='c8_crew'||G.quest==='c8',run:async s=>{await s.read('You can see the traffic. You just can\'t *hear* it.');}},
  ],
  wild:{n:6,list:[['cockroach',31,33,8],['housefly',31,33,9],['silverfish',31,33,7],['termite',31,33,6],['drainfly',32,34,4],['jewel',33,34,1]]},
  onLoad(){if(G.quest==='c8'&&!flag('c8_in')||G.quest==='c8_chase'&&!flag('c8_vanGone'))Script.run(s=>MAPS.mushicity.onEnter(s));},
  onEnter:async s=>{if((G.quest==='c8'||(flag('c7_done')&&!questReached('c8')))&&!flag('c8_in'))await arrive(s);else if(G.quest==='c8_chase'&&!flag('c8_vanGone'))await vanGoes(s);},
});

/** THE FOUR O'CLOCK HUSH. One minute a day the whole city stops, by order. One petal, one nose, nine million witnesses.
 *  Works wherever you happen to be standing. Pays off with Murmur at the lab, with Miss Tully in 3B, and in tomorrow's paper. */
async function fourOClock(s){
  const p=World.player,near=()=>World.ents.filter(e=>e.kind==='npc'&&inView(World,e.x,e.y)&&!e.id.endsWith('b')),dirs=new Map(near().map(e=>[e,e.dir]));
  const look=f=>{for(const e of near()){const d=typeof f==='string'?f:dirTo(e.x,e.y,p.x,p.y);e.dir=d;}};
  s.bars(true);s.sfx('chime');await s.wait(30);
  await s.say('tannoy','It is *four o\'clock*. Enjoy *one minute of nothing*. With love, SWATCO.');
  HOLD=true;s.sfx('powerdown');s.quiet(true);await s.wait(40);
  await s.read('Everything stops. A man stands with one *foot* in the air.');await s.wait(20);
  // here it comes
  World.quietTo=.88;const q={k:'petal',x:p.px+60,y:p.py-60,vx:0,vy:0,g:0,t:0,life:9999,c:'#ff4c98',s:3},drift=async(x,y,n)=>{const a=q.x,b=q.y;for(let i=1;i<=n;i++){const k=i/n;q.x=lerp(a,x,k)+Math.sin(k*9)*9*(1-k);q.y=lerp(b,y,k);q.t=0;await s.wait(1);}};
  World.parts.push(q);p.dir='down';await drift(p.px+8,p.py-1,Test.fast?1:90);await s.emote('player','...',30);
  await s.read('One pink petal. It has the whole city to land on. It picks your *nose*.');await s.wait(70);
  q.life=0;s.sfx('explode');s.sfx('thunder');s.flash('#ffd8e8',12);s.shake(9,46);World.quiet=0;s.burst('player','leaf',40,{v:3.4,c:'#ff9cc4',life:70});
  HOLD=false;for(const e of WALKERS){e.held=false;e.moving=false;}
  for(const e of near()){if(e.sprite==='pigeon'){s.burst(e.id,'puff',5);e.vz=3.4;e.z=.01;}else{e.vz=2.1;e.z=.01;e.emote={k:'!',t:60};}}look();
  await s.wait(30);await s.read('*AH-CHOOO!*');
  await s.read('It goes around the corner. You can hear it get on a *bus*.');
  World.quietTo=1;look();await s.wait(70);
  await s.say('blessyou','*Bless you!*');look('up');for(const e of near())if(e.sprite!=='pigeon')e.emote={k:'!',t:40};s.sfx('emote');p.dir='up';await s.wait(60);
  await s.say('blessyou','...Sorry.');s.sfx('close');await s.wait(30);
  await s.say('tannoy','*We heard that.*');
  s.quiet(false);s.sfx('chime');s.mapMusic();s.sfx('honk');for(const[e,d]of dirs)if(!e.go)e.dir=d;
  setFlag('c8_hush4');s.bars(false);
}

// ── 1 · arrival ─────────────────────────────────────────────
async function arrive(s){
  setFlag('c8_in');setFlag('noTravel',0);const T={type:'truck_felix',def:OBJ.truck_felix,x:11,y:57,o:{dir:'right'},w:4,h:2,seed:0};World.objs.push(T);
  await s.fadeOut(0);s.bars(true);s.music(null);s.sfx('engine');await s.wait(40);
  await s.chapter(8,'MUSHI CITY','ACT THREE - THE CITY');s.mapMusic();crowdClear(9,56,6);
  s.spawn({id:'felix',x:9,y:55,dir:'right'});s.face('player','right');
  await s.fadeIn(40);
  if(!Test.fast){PARKED=T;carsReset();for(let i=CARS.length-1;i>=0;i--)if(CARS[i].y===57&&(CARS[i].x<22||CARS[i].x>60))CARS.splice(i,1);LIVE=true;for(const[x,y,n]of[[50,38,5],[50,24,2]])crowdAt(x,y,n);}
  await s.pan(50,14,190);await s.wait(40);await s.camBack(50);LIVE=false;
  await s.say('felix','*Nine million people!* And listen.');s.face('felix','down');s.music(null);await s.wait(110);
  await s.say('felix','Not one *cricket*. They used to be louder than the *traffic*.');
  s.mapMusic();await s.say('felix','My lab is at the *east* end of this street. Do *not* lean on the rocket.');
  s.despawn('felix');s.sfx('door');await s.wait(14);s.sfx('engine');s.sfx('honk');
  for(let i=0;i<50;i++){T.x+=.06+i*.01;await s.wait(1);}
  PARKED=null;World.objs=World.objs.filter(o=>o!==T);s.bars(false);s.rest('mushicity',8,56,'right');
}
async function murmurScene(s){
  if(flag('beat_murmur')){await s.say('murmur','(...)');return;}
  s.bars(true);if(World.player.y!==56||World.player.x!==91)await s.walk('player',[91,56]);crowdClear(92,56,4);LIVE=true;s.place('murmur',93,56,'left');s.face('player','right');
  await s.say('murmur','(Inspector Murmur, SWATCO. There has been a *sneeze*. It was *wet*.)');
  s.bars(false);
  await s.battle({name:'INSPECTOR MURMUR',sprite:'guard',who:'murmur',team:[['silverfish',32],['clothesmoth',33],['housefly',33],['silverfish',34]],bg:'city',money:640,lose:'(...ow.)'});
  setFlag('beat_murmur');
  s.sfx('explode');s.shake(3,20);await s.emote('murmur','!');
  await s.say('felix','I\'M FINE! COME IN! THE BANG IS *NORMAL!*',{pic:'felix'});
  await s.say('murmur','(I have *asked* for a transfer.)');
  await s.walk('murmur','r4 d1 r3',{speed:9});s.despawn('murmur');
}

// ── 2 · the lab ─────────────────────────────────────────────
async function labIntro(s){
  s.bars(true);s.rest('felixlab',12,12,'up');await s.walk('player','u3');
  await s.emote('felix','heart');await s.say('felix','All twelve pieces *fit!* Now, the *Grav Core*. Do you have it?');
  if(G.bag.gravcore)s.take('gravcore',99);
  setFlag('c8_core');s.refresh();s.sfx('powerup');await s.pan(16,8,30);
  await s.say('felix','It\'s dead. I even *sang* to it.');
  if(hasKing()){
    s.spawn({id:'roly',bugSprite:'pillbug',x:World.player.x+1,y:World.player.y,dir:'right'});await s.walk('roly',[19,8],{speed:12});
    s.sfx('hum');await s.hum(70);
    await s.emote('felix','!');await s.say('felix','It\'s *on!* ...Hello, small person. What did *you* do?');
    await s.read('The pillbug has found a cookie.');s.despawn('roly');
  }else{s.sfx('hum');await s.hum(50);await s.say('felix','Oh! It\'s *on*. It was waiting for you, I think.');}
  setFlag('c8_felix');await s.camBack(20);
  s.face('felix','player');await s.say('felix','Now the ship needs her *crew*: three aliens, in disguise. One drives a *taxi*. Ask *Denise*, *west* of here, past the *Bug Dome*.');
  s.bars(false);s.quest('c8_crew');
}
async function pinboard(s){
  await s.read(flag('c8_felix')?'A newspaper clipping: *TAXI "ALMOST THERE" AFTER SIX DAYS*. "He drove me to a *mountain*," says customer. "Five stars."':'Three newspaper clippings, joined up with red yarn. The yarn also goes around the kettle.');
}
async function felixTalk(s){
  if(G.quest==='c8'){await labIntro(s);return;}
  if(G.quest==='c8_crew'){if(crew()===3)await crewMeets(s);else await s.say('felix',whereNext());return;}
  if(G.quest==='c8_lab'){await theft(s);return;}
  await s.say('felix',G.quest==='c8_dome'?'The *Bug Dome* is just *west* of here. I\'ll guard the core. It\'s a very good *door*.':G.quest==='c8_chase'?'The *tower!* *West* to the plaza, then *north* up the avenue!':flag('gameDone')?'I keep the lab window open now. The crickets come in. They\'ve eaten my notes. I don\'t *mind!*':'I\'ve put the door back. I\'ve put *four* doors back. You have to do them in the right order.');
}
async function crewMeets(s){
  s.bars(true);await s.walk('player',[12,10]);s.face('player','up');
  await s.say('cmd8','You are *late*.');s.face('nav8','cmd8');
  await s.say('felix','Is that everyone? The ship has *four* chairs.');
  s.music(null);await s.say('nav8','Three.');await s.say('eng8','Four.');await s.say('cmd8','*Three.*');await s.wait(50);
  s.music('lab');await s.say('cmd8','The parcel must be signed for by the *RULER OF ALL INSECTS*.');
  s.face('felix','right');await s.pan(19,5,30);
  await s.read('*BUG DOME! TONIGHT! EL REY HÉRCULES, KING OF ALL BUGS!*');
  await s.camBack(14);for(const k of['cmd8','nav8','eng8'])s.face(k,'right');await s.wait(40);
  await s.say('cmd8','...Well, that was *easy*.');
  await s.say('felix','You\'d have to *beat* him! The *Bug Dome* is just *west*. I\'ll guard the core. It\'s a very good *door*.');
  setFlag('c8_meet');s.bars(false);s.quest('c8_dome');
}

// ── 3a · NAV ────────────────────────────────────────────────
async function deniseTalk(s){
  if(!questReached('c8_crew')){await s.say('denise','*Felix\'s lab?* Far *east* end of this street. You can *walk* it, hon.');return;}
  if(!flag('beat_denise')){
    await s.emote('denise','anger',30);await s.say('denise',['*Car Nine?* He\'s never arrived *once*, and he\'s got *five stars!*','You want him? Beat *me*. *Meter\'s running!*']);
    await s.battle({name:'BIG DENISE',sprite:'woman5',who:'denise',team:[['cockroach',33],['housefly',33],['drainfly',34],['cockroach',34]],bg:'city',money:680,lose:'My first loss in *twenty-two years*.'});
    setFlag('beat_denise');}
  if(!flag('c8_nav')){await s.say('denise','Go in the *red door*. *Marge* has him on the radio.');return;}
  if(lateNight()&&G.quest==='c8_chase'){await s.say('denise','That *van?* *West*, then *north* up the avenue, like it stole something. It had a *door* on the roof.');return;}
  if(G.quest==='c8_crew')await s.say('denise',whereNext());
  await cabRide(s,'denise');
}
async function cabRide(s,who){
  const P=[['The plaza','row',56,50],['The tower','tower',50,20],['The Post Office','post',12,21],['Mushi Store','store',71,21],['The old quarter','old',13,50],['Felix\'s lab','lab',91,56]];
  const c=await s.choose(who,L4('Hop in. On the house. And *I* know where things are.','Where to? Watch the puddle on the seat.','I *slept* last night. Where to?','There are *crickets* in my glove box. Where to?'),[...P.map(p=>p[0]),'Nowhere'],{cancel:6});
  if(c<0||c>5)return;s.sfx('door');await s.fadeOut(14);s.sfx('engine');await s.wait(20);s.place('player',P[c][2],P[c][3],'down');s.sfx('honk');await s.fadeIn(14);
}
async function margeTalk(s){
  if(flag('c8_nav')){await s.say('marge',G.quest==='c8_crew'?whereNext():L4('I hung a picture over the hole. It\'s a picture of a *wall*.','There\'s a strange *van* on our radio channel. All it says is *"shh"*.','You can hear *owls* on channel four. I didn\'t know we *had* a channel four.','Nine sent a postcard of Saturn. It says *"ALMOST THERE"*.'));return;}
  s.bars(true);await s.walk('player',[5,5]);s.face('player','up');
  await s.say('marge','Six days I\'ve been trying to get Nine home. *You* try.');s.sfx('static');
  const c=await s.choose('navradio','Car Nine. I am at a corner. It has several directions.',['Turn left','Turn right','Go straight']);
  s.sfx('engine');await s.wait(24);s.sfx(c===1?'applause':'splash');await s.wait(16);
  await s.say('navradio',c===1?'I have done that. I am at a *wedding*. They are throwing *rice* at me.':c===2?'I have done that. I am in the *canal*.':'I have done that. There is a *duck* in the car.');
  s.sfx('engine');await s.wait(24);
  await s.say('navradio','I see a yellow building. Somebody in the window looks *exactly like you*.');s.music(null);s.sfx('engine');
  await s.emote('player','!');await s.walk('player','l2',{speed:5});s.face('player','right');
  s.sfx('explode');s.shake(10,50);s.flash('#fff',14);setFlag('c8_crash');s.refresh();for(let i=0;i<4;i++){s.burst([11+i%3,5+i],'dust',12,{c:'#d8b8a8',v:2});await s.wait(6);}
  await s.wait(50);s.sfx('honk');await s.wait(20);
  await s.say('cabnav','*We\'re here!*');s.music('shop');
  s.spawn({id:'cabnav',sprite:'nav_taxi',x:9,y:8,dir:'left'});s.sfx('door');await s.wait(10);await s.walk('cabnav',[6,6]);s.face('cabnav','player');s.face('player','cabnav');
  await s.say('cabnav','...Oh. It is *you*. Say nothing. I am in *disguise*.');
  await s.say('marge','He told us on the first day, hon.');
  await s.say('cabnav','Get in. I know *exactly* where the ship is.');
  await taxiTrip(s);
  // the drink machine lets go of every drink anybody ever paid for
  s.sfx('rumble');s.shake(2,24);for(let i=0;i<4;i++){s.burst([11,4],'dust',10,{c:'#8a5a3c',v:2});await s.wait(6);}s.sfx('eat');s.heal();
  setFlag('c8_nav');s.refresh();s.bars(false);s.save();crewTicked(s);
  await s.say('marge',whereNext());
}
/** The scenic route: one real place, one parked cab, and back again before anything is saved. */
async function taxiTrip(s){
  const at=MAPS.mosswick&&MAPS.mosswick.gates&&MAPS.mosswick.gates.museum;s.sfx('door');s.despawn('cabnav');await s.fadeOut(16);s.sfx('engine');await s.wait(30);
  if(at){const[a,b]=at;World.load('mosswick',a,b+1,'down');World.tail=[];World.player.hidden=true;s.hide('player');World.objs.push({type:'taxi',def:OBJ.taxi,x:a-3,y:b+1,o:{},w:3,h:2,seed:0});s.mapMusic();await s.fadeIn(20);s.sfx('honk');await s.wait(14);
    await s.say('cabnav','*We\'re here!*');await s.read('This is your own *house*. It\'s *110 miles* away.');await s.fadeOut(16);s.sfx('engine');await s.wait(30);}
  World.load('taxioffice',5,7,'right');s.hide('player',false);s.music('shop');await s.fadeIn(20);s.sfx('honk');s.face('player','up');
  await s.say('marge','He\'s *walking* the rest. ...He went left.');
}
function crewTicked(s){s.toast(`Crew found: ${crew()} of 3`,{life:160,color:'#3a6a50'});}

// ── 3b · ENG ────────────────────────────────────────────────
async function engTalk(s){
  if(flag('c8_eng')){await s.say('toasteng','...');return;}
  if(!questReached('c8_crew')){await s.say('toasteng','Closed. Open. It depends on the *toaster*.');return;}
  if(!flag('c8_blue')){
    s.bars(true);await s.emote('toasteng','!');await s.say('toasteng','You. The one who touches things. I will come. With the *blue toaster*.');
    s.face('toasteng','up');await s.wait(50);await s.say('toasteng','Where is the blue toaster.');
    await s.read('A toaster-shaped gap, and an empty *chip bag*.');s.face('toasteng','player');
    await s.say('toasteng','The *Earwigs* took it. The loud band, *east* end of the Row.');
    setFlag('c8_blue');s.bars(false);s.refresh();return;}
  if(!flag('c8_gotToaster')){await s.say('toasteng','The *Earwigs* have it. *East* end of the Row. Hold it *level*.');return;}
  // the blue one comes home
  s.bars(true);setFlag('c8_toastBack');s.refresh();await s.wait(20);s.sfx('click');await s.say('toasteng','Do not have *expectations*.');
  s.music(null);await s.wait(60);s.sfx('ding');s.burst('toasteng','spark',10);await s.wait(20);
  await s.read('The toast says *WATCH THE DOOR.*');
  await s.say('toasteng','It makes toast about *tomorrow*. Or tonight.');
  s.face('player','down');s.face('toasteng','down');await s.wait(40);
  s.sfx('squeak');await s.wait(30);s.sfx('explode');s.shake(6,20);s.burst([8,11],'dust',16,{c:'#d8c8b0'});setFlag('c8_doorfell');s.refresh();await s.wait(50);
  await s.say('toasteng','Ah. It meant the *shop* door.');s.music('neon');
  await s.give('jelly',2);
  setFlag('c8_eng');await s.walk('toasteng','l1 d3',{speed:9});s.sfx('door');s.bars(false);s.refresh();s.save();crewTicked(s);
  await s.say('toaster_lady',whereNext());
}
async function staticScene(s){
  if(flag('c8_gotToaster')){await s.say('static',after()?'We\'re a *choir* now. It turns out we were only shouting because it was so quiet.':!flag('c8_eng')?'Take it back to the shop. *West*, to the giant *toaster* on the roof.':'Next time I want toast that\'s just *toast*.');return;}
  if(!flag('c8_blue')){await s.say('static',['This end of the Row belongs to the *EARWIGS*.','No, we don\'t *have* an earwig. They\'re hard to get.']);return;}
  s.bars(true);await s.say('static','That toaster *writes* on the toast. Today it says *YOU WILL LOSE*. So come on.');
  s.sfx('eat');s.heal();await s.read('Your bugs eat it, crusts and all. They feel *much* better.');s.bars(false);
  await s.battle({name:'STATIC',sprite:'punk',who:'static',team:[['jumper',33],['centipede',33],['radiocockroach',35]].filter(t=>BUGS[t[0]]),bg:'neon',music:'boss',money:900,boss:true,lose:'Oh. It meant *me*.',
    events:[{when:'hp',index:1,below:.5,once:true,do:async ui=>{ui.sfx('ding');await ui.say('fuzz','Static! New toast! It says *"STILL"*!');}}]});
  setFlag('c8_gotToaster');s.refresh();await s.show('gift_toaster','You got the *BLUE TOASTER*! It isn\'t plugged in. It\'s *warm*.');
}

// ── 3c · CMD ────────────────────────────────────────────────
async function ticketMachine(s){
  s.sfx('click');await s.wait(10);s.sfx('paper');
  if(!questReached('c8_crew')||flag('c8_cmd')){await s.read('*Number 7.* They called number seven on *Tuesday*.');return;}
  if(flag('c8_ticket')){await s.read('You have a ticket: *43*. *WINDOW ONE*, says the board.');return;}
  await s.read('You take *number 43*. The board says *42*.');s.sfx('ding');setFlag('c8_ticket');s.refresh();await s.wait(20);await s.say('postcmd','*FORTY-THREE!* Window *one!*');
}
async function postTalk(s){
  if(!questReached('c8_crew')||!flag('c8_ticket')){await s.say('postcmd','No *ticket*, no window. The machine is by the *front door*.');return;}
  if(!flag('c8_letters')){
    s.bars(true);await s.say('postcmd','Good morning, human customer! Stamps, packages or... oh. *You*.');await s.emote('postcmd','...',30);
    await s.say('postcmd',['Our parcel is four hundred million years late. Here, I give a person a thing, and it is *done*.','Three letters are left. Deliver them, and I am *yours*.']);
    await s.show('gift_letters','*APARTMENT 3B, COCOON COURT.* *THE ROOF, MUSHI STORE.* *THE BUTTERFLIES, THE PARK.*');
    await s.say('postcmd','All three are *east* of here.');setFlag('c8_letters');s.bars(false);s.refresh();return;}
  if(letters()<3){await s.say('postcmd',lettersNext());return;}
  s.bars(true);s.sfx('eat');s.heal();await s.read('Three signatures. Colin gives you a warm *cookie*, and closes *WINDOW ONE*.');
  await s.emote('proudfoot','!');await s.walk('proudfoot',[11,7],{speed:8});s.face('proudfoot','player');s.face('player','right');
  await s.say('proudfoot','And where does *Colin* think he\'s going? It\'s ten minutes to *five!*');s.bars(false);
  await s.battle({name:'MR. PROUDFOOT',sprite:'ch08_proudfoot',who:'proudfoot',team:[['silverfish',35],['termite',34],['housefly',35],['clothesmoth',35]].filter(t=>BUGS[t[0]]),bg:'city',money:980,lose:'Stamped, sealed, and *defeated*.'});
  s.bars(true);await s.say('proudfoot','Fine. But take this. Nine years, and nobody knows who it\'s *for*.');
  s.sfx('paper');await s.read('*"To anyone still looking: I am quite well. The coffee is good. Please don\'t come. - D."*');
  s.music(null);await s.emote('postcmd','...',70);await s.say('postcmd','...That is a very common sort of handwriting.');s.mapMusic();
  setFlag('c8_cmd');s.sfx('door');await s.walk('postcmd','u1',{speed:12});s.bars(false);s.refresh();s.save();crewTicked(s);
  await s.say('proudfoot',whereNext());
}
async function tullyTalk(s){
  if(flag('c8_l1')){await s.say('tully',delivering()?lettersNext():L4('3C came over. We had *cake*. She\'s got a mantis in her linen closet!','My bugs have all gone quiet tonight. Something\'s *wrong* out there.','I opened the window. All fourteen went out for a look, and all fourteen came *home*.','They let me do the crickets for the block party. I *conducted*.'));return;}
  if(flag('c8_window')){await crispScene(s);return;}
  s.bars(true);await s.say('tully','There are no *bugs* in here.');s.sfx('chirp');await s.wait(40);await s.say('tully','That was *me*. I have a cough.');
  if(!flag('c8_letters')){s.bars(false);return;}
  s.sfx('paper');await s.read('*"Dear 3B. Your cricket is out of tune. On Sunday it stopped. Please start it again. - 3C"*');
  await s.walk('tully',[7,3],{speed:14});s.face('tully','up');s.sfx('open');setFlag('c8_window');s.refresh();await s.wait(20);s.sfx('chirp');await s.wait(20);s.sfx('chirp');await s.hum(40);
  await s.walk('tully',[7,6],{speed:14});s.face('tully','player');await crispScene(s);
}
/** The landlord. Starts again from the knock if you lose to him. */
async function crispScene(s){
  s.bars(true);
  if(!flag('c8_crisp')){
    const x=World.player.x===6?8:6;s.sfx('door');s.shake(2,8);await s.wait(20);s.sfx('door');s.shake(2,8);await s.emote('tully','!');
    await s.say('tully','The *landlord!* Look like a *lamp!*');
    s.spawn({id:'crisp',sprite:'ch08_crisp',x,y:9,dir:'up',solid:false});s.sfx('door');await s.walk('crisp',[x,7],{ghost:true,speed:14});s.face('crisp','player');s.face('player','crisp');
    await s.say('crisp','NO BUGS IN THIS BUILDING. It\'s in the *lease*.');
    s.spawn({id:'cm1',bugSprite:'clothesmoth',x,y:7,dir:'left',solid:false});s.sfx('chirp');await s.walk('cm1',x===6?'u2 l2':'u2 r2',{ghost:true,speed:16});await s.wait(30);
    await s.say('crisp','That\'s *dust*.');
    s.spawn({id:'cm2',bugSprite:'clothesmoth',x,y:7,dir:'right',solid:false});await s.walk('cm2',x===6?'u3':'u3 r1',{ghost:true,speed:12});await s.wait(40);
    await s.say('crisp','...You didn\'t see that. *Battle!*');s.bars(false);
    await s.battle({name:'MR. CRISP',sprite:'ch08_crisp',who:'crisp',team:[['silverfish',34],['clothesmoth',34],['bedbug',35],['clothesmoth',35]],bg:'city',money:860,lose:'They\'re all coming *out!*'});
    setFlag('c8_crisp');s.bars(true);
    await s.say('crisp','My wife thinks it\'s *dandruff*. The big one\'s *Susan*.');await s.wait(30);
    await s.say('tully','...Would Susan like a *shoebox?*');await s.emote('crisp','heart');
    s.face('crisp','down');await s.walk('crisp',[x,9],{ghost:true,speed:14});s.sfx('door');for(const k of['crisp','cm1','cm2'])s.despawn(k);s.sfx('eat');s.heal();
  }
  s.face('tully','player');
  await s.say('tully',flag('c8_hush4')?'Signed. ...I know that *nose*. You\'re the *sneeze!* I\'m the *"bless you"!*':'Signed. *With my real name.*');
  await s.bug('cockroach',33,{nick:'KEVIN',text:'*KEVIN* the cockroach joined you!'});
  setFlag('c8_l1');s.bars(false);s.refresh();
}
async function ollerTalk(s){
  if(flag('c8_l2')){await s.say('oller',delivering()?lettersNext():L4('Children still come and wave at the glass. I don\'t have the heart to tell them it\'s empty, so I wave *back*.','I heard a van go past. Then I didn\'t hear anything.','A butterfly came in this morning. A small white one. I sat down and *watched it for an hour*.','Four hundred and six species. I\'ve stopped counting. They keep *landing* on the pencil.'));return;}
  if(!flag('c8_letters')){await s.say('oller','We had four hundred kinds of butterfly. One morning in the spring they were gone. I still do the *watering*.');return;}
  s.bars(true);s.face('oller','player');s.sfx('paper');s.music(null);await s.wait(20);
  await s.read('*"Dear Butterflies. We are sorry we ran at you. We have stopped. Please come back. - Class 2B"*');await s.wait(50);
  const fly=G.party.find(b=>b.id==='monarch')||G.party.find(b=>['luna','clothesmoth','silkmoth','atlas','beanmoth','bluemorpho'].includes(b.id)),b=fly||G.party.find(b=>b.type==='FLYING')||G.party[0];
  await s.say('oller',`...Is that a *${b?BUGS[b.id].name:'BUG'}?* Could it go in? For a *minute?*`);
  await s.fadeOut(24);s.place('player',65,37,'up');s.place('oller',64,36,'up');const crowd=[['pk1','kid1',61,36],['pk2','kid3',62,37],['pk3','woman1',67,37],['pk4','business',68,36],['pk5','old2',63,38],['pk6','kid4',66,38],['pk7','man2',60,37]];
  crowd.forEach(([id,sp,x,y])=>s.spawn({id,sprite:sp,x,y,dir:'up'}));if(World.follower)World.follower.hidden=true;
  s.spawn({id:'flut',bugSprite:b?b.id:'monarch',x:64,y:33,dir:'left',solid:false});await s.fadeIn(30);s.music('memory');
  for(const[x,y]of[[63,32],[65,32],[66,33],[64,33],[62,33],[64,32]]){await s.walk('flut',[x,y],{speed:12,ghost:true});s.burst('flut','spark',4,{c:'#ffe8a0'});}
  await s.read('A very small girl whispers: *"Don\'t run."* Nobody runs.');await s.wait(50);
  await s.walk('flut',[65,36],{speed:14,ghost:true});s.despawn('flut');if(World.follower)World.follower.hidden=false;await s.emote('player','heart');
  await s.say('oller','I thought the *glass* kept them in. They just *liked* it here.');
  await s.give('silkpod');
  await s.fadeOut(16);for(const c of crowd)s.despawn(c[0]);s.mapMusic();await s.fadeIn(16);
  setFlag('c8_l2');s.bars(false);s.refresh();
}
async function gusTalk(s){
  if(flag('c8_l3')){await s.say('gus8',delivering()?lettersNext():L4('*Four* of the hives are humming now. The big one hums off-key. It gets that from *me*.','The bees all went in and closed the door. They do that when it rains. But this isn\'t *rain*.','You can hear us from the *sidewalk* now. A woman came up fifteen floors to *complain*. She stayed for lunch.','The *Queen* wrote again. She\'d like the recipe for *mac and cheese*.'));return;}
  if(!flag('c8_letters')){await s.say('gus8','Staff only up here. I\'m not staff. I came up to fix a pipe in *spring*, and nobody\'s asked for me back.');return;}
  s.bars(true);
  if(!flag('c8_pigeon')){
    await s.say('gus8','Mail? For the *Roof?* Give it he-');
    s.place('pig8',17,11,'left');s.sfx('gust');await s.walk('pig8',[15,10],{ghost:true,speed:3});s.jump('pig8');s.burst('player','dust',8,{c:'#c8ccdc'});s.sfx('paper');s.face('player','pig8');s.face('gus8','pig8');await s.emote('player','!');
    s.face('pig8','player');await s.read('The pigeon opens his *lunchbox*. His lunch climbs out, and lines up.');s.bars(false);
    await s.battle({name:'NORMAN',sprite:'pigeon',who:'pig8',team:[['termite',34],['housefly',35],['silverfish',35],['jewel',36]],bg:'city',money:12,lose:'*...Coo.*'});
    setFlag('c8_pigeon');s.bars(true);await s.read('*NORMAN* gives the letter back. He has *signed* for it.');
    s.face('gus8','player');
  }
  s.sfx('paper');await s.read('*"To the man on the roof. My bees miss your singing. Kindly start again. - The Queen"*');
  await s.wait(30);s.music(null);await s.emote('gus8','note');await s.read('Gus sings to a wooden box. He *isn\'t* very good.');
  await s.wait(40);s.sfx('buzz');await s.wait(30);s.sfx('buzz');await s.hum(60);s.burst([15,5],'spark',12,{c:'#f8d048'});
  await s.read('Somebody inside joins in.');s.mapMusic();
  await s.give('growjelly',1,{quiet:true});await s.give('honey',3,{text:'You got 3× *HONEY JAR* and a *GROW JELLY*!',desc:false});
  await s.say('gus8','Try the *telescope*. One light in that tower never goes *off*.');
  setFlag('c8_l3');s.bars(false);s.refresh();
}
let SCOPE=0;
/** What you see down the telescope: the top of the tower, wobbling, because you are holding your breath. */
function scopeView(X,cx,cy,t){
  if(!SCOPE)return;const wx=Math.sin(t*.021)*3,wy=Math.sin(t*.034)*2,R=70,mx=cx+120,my=cy+76,off=after();
  X.save();X.fillStyle='#08060f';X.fillRect(cx-2,cy-2,246,222);X.beginPath();X.arc(mx,my,R,0,7);X.clip();
  const g=X.createLinearGradient(0,my-R,0,my+R);g.addColorStop(0,'#1c2454');g.addColorStop(.6,'#5a4c8c');g.addColorStop(1,'#c87c8c');X.fillStyle=g;X.fillRect(mx-R,my-R,R*2,R*2);
  X.fillStyle='#fff';for(let i=0;i<14;i++)X.fillRect(Math.round(mx-R+(i*47)%140),Math.round(my-R+(i*31)%52),1,1);
  X.translate(Math.round(mx+wx),Math.round(my+wy));
  X.fillStyle='#3a3c64';for(const[x,h]of[[-74,30],[-58,44],[56,38],[70,24]]){X.fillRect(x,70-h,14,h+20);X.fillStyle='#f8d878';for(let k=0;k<h/7;k++)X.fillRect(x+3+(k*5)%8,74-h+k*7,2,2);X.fillStyle='#3a3c64';}
  X.fillStyle='#8c96b4';X.fillRect(-44,-34,88,130);X.fillStyle='#c4ccdc';X.fillRect(-44,-34,82,130);X.fillStyle='#e4eaf4';X.fillRect(-48,-40,96,7);X.fillStyle='#707a9c';X.fillRect(-48,-33,96,2);X.fillRect(-2,-70,3,30);
  X.fillStyle=t%70<35?'#ff5060':'#803040';X.fillRect(-3,-72,5,4);
  X.fillStyle='#3c4468';X.fillRect(-33,-24,60,56);
  if(off){X.fillStyle='#2a3050';X.fillRect(-31,-22,56,52);X.fillStyle='#8c5c74';X.fillRect(-31,-22,25,52);X.fillRect(0,-22,25,52);X.fillStyle='#a87088';for(let i=0;i<5;i++){X.fillRect(-30+i*5,-22,2,52);X.fillRect(1+i*5,-22,2,52);}}
  else{X.fillStyle='#f8e4a4';X.fillRect(-31,-22,56,52);X.fillStyle='#fff4cc';X.fillRect(-31,-22,56,14);X.fillStyle='#d8b878';X.fillRect(-31,24,56,6);X.fillStyle='#b08c5c';X.fillRect(10,10,13,3);X.fillRect(11,13,2,12);X.fillRect(20,13,2,12);X.fillStyle='#e8f0ff';X.fillRect(12,3,8,7);
    X.save();X.translate(-9,31);X.scale(2,2);Chars.draw(X,'winks',0,0,'down',0,{t});X.restore();X.fillStyle='#fff';X.fillRect(1,10,5,5);X.fillRect(6,11,2,2);if(t%40<28){X.fillStyle='#ffffff90';X.fillRect(2,6-(t%40>>3),1,2);X.fillRect(4,4-(t%40>>3),1,2);}
    X.fillStyle='#ffffff40';X.fillRect(-27,-20,5,48);X.fillRect(-18,-20,2,48);}
  X.fillStyle='#3c4468';X.fillRect(-4,-24,1,8);X.fillStyle='#707a9c';for(let r=0;r<3;r++)for(let i=0;i<6;i++)X.fillRect(-36+i*13,42+r*15,8,9);
  X.restore();X.save();X.lineWidth=7;X.strokeStyle='#120e1e';X.beginPath();X.arc(mx,my,R+2,0,7);X.stroke();X.lineWidth=1;X.strokeStyle='#5c5478';X.beginPath();X.arc(mx,my,R-1,.6,2.2);X.stroke();X.restore();
}
async function telescope(s){
  s.sfx('coin');await s.fadeOut(8);SCOPE=1;s.bars(true);setFlag('c8_scope');await s.fadeIn(8);s.sfx('click');await s.wait(50);
  if(after())await s.read('The top floor of the tower. The light is *off*. Somebody has drawn the curtains.');
  else{await s.read('The only window with a light on. A woman in a perfect suit is counting the lights of the city.');await s.wait(40);
    await s.read('She yawns. She waits, to see if it was a *real* one. It wasn\'t. She goes back to counting.');}
  await s.fadeOut(8);SCOPE=0;s.bars(false);await s.fadeIn(8);
}

// ── the phone ───────────────────────────────────────────────
async function phoneBox(s){
  if(callWaiting()){const J={pic:'jesse'};
    s.bars(true);s.sfx('phone');await s.wait(30);s.sfx('click');await s.say('jesse','*Finally.* I\'ve called every pay phone in town. How\'s the pillbug? Is he eating?',J);
    await s.say('jesse','Don\'t let people make him do tricks. Cities are *cold* at night. He won\'t *say*.',J);setFlag('c8_call1');
    await s.say('jesse','Felix called. '+whereNext(),J);
    await s.say('jesse','My last coin. Look after the-',J);s.sfx('click');s.bars(false);s.refresh();return;}
  if(flag('c8_robbed')&&!after()){await s.read('You pick it up. You don\'t know what you\'d say.');return;}
  await s.read(after()?'You dial the only number you know. Somebody picks up on the very first ring. They always do, now.':'You lift the receiver. *"Hello?"* says somebody. *"Is this the wedding?"*');
}

// ── 4 · the door ────────────────────────────────────────────
const hasKing=()=>[...G.party,...G.box].some(b=>b.key==='king');
function takeKing(){for(const list of[G.party,G.box]){const i=list.findIndex(b=>b.key==='king');if(i>=0){G.flags.kingBug=list.splice(i,1)[0];break;}}
  if(!G.party.length&&G.box.length)G.party.push(G.box.shift());if(G.bag.gravcore)addItem('gravcore',-G.bag.gravcore);World.spawnFollower();}
async function theft(s){
  if(flag('c8_robbed'))return;
  setFlag('c8_core',0);s.refresh();s.rest('mushicity',91,56,'down');s.bars(true);s.music(null);await s.walk('player','u2');
  if(!flag('c8_theftSeen')){
    await s.pan(19,8,40);await s.read('The door is gone. So is the *Grav Core*.');await s.camBack(20);
    await s.walk('player',[8,10]);s.face('player','left');
    await s.say('felix','Two people, with a *badge*. I said "what core?" And it *hummed*. It was so pleased.');
  }
  setFlag('c8_theftSeen');s.place('deet',13,9,'left');s.place('nella',13,10,'left');s.hide('deet',false);s.hide('nella',false);s.music('spotted');s.face('player','right');
  await s.walk('felix',[9,8],{ghost:true,speed:6});s.face('felix','right');s.face('deet','player');s.face('nella','player');await s.walk('player',[10,10]);s.face('player','right');
  await s.say('deet','We were *just leaving*.');await s.say('nella','For *twenty minutes*. I said *"get the door,"* Deet. Not *"take"* it.');s.bars(false);
  if(!flag('c8_dnwin')){await s.battle({name:'DEET & NELLA',name2:'DEET & NELLA',sprite:'deet',sprite2:'nella',who:'deet',team:[['cockroach',36],['mosquitoad',36],['centipede',37],['bedbug',37]],bg:'lab',music:'boss',money:1200,boss:true,lose:'Every time. *Every* time.'});setFlag('c8_dnwin');}
  s.bars(true);s.music(null);await s.say('nella','Deet. Turn on the *box*.');
  s.sfx('click');setFlag('c8_box');s.refresh();await s.wait(20);s.sfx('powerdown');s.quiet(true);await s.wait(70);
  await s.read('First the color goes. Then the sound of the rain. Then your *bugs* stop, one by one.');
  await s.wait(40);const p=World.player;if(World.follower)World.follower.hidden=true;
  s.spawn({id:'roly',bugSprite:'pillbug',x:p.x,y:p.y+1,dir:'right',solid:false});await s.walk('roly','r1 u1',{speed:24,ghost:true});s.face('roly','right');await s.emote('roly','anger',50);
  for(let i=0;i<7;i++){s.sfx(i%2?'tick':'alarm');await s.wait(18-i*2);}s.shake(4,24);s.sfx('alarm');
  await s.say('deet','It doesn\'t work on *him*. And the detector\'s pointing at him. Not at the *core*.');
  await s.say('nella','Boss said if anything does that, we *bring* it.');
  await s.walk('nella',[p.x+2,p.y],{speed:20});s.face('nella','roly');await s.wait(20);
  // you see him do it: a ball on the floor, then a ball in her hand, and the hand goes with her
  const K=s.ent('roly'),N=s.ent('nella');s.sfx('pop');s.burst('roly','dust',4,{c:'#888'});K.bugSprite=null;K.sprite='ch14_ball';await s.jump('roly',1.2);await s.wait(16);
  const kx=K.px,ky=K.py;for(let i=1;i<=18;i++){const u=i/18;K.px=lerp(kx,N.px-6,u);K.py=lerp(ky,N.py+1,u);K.z=u*6+Math.sin(u*Math.PI)*3;await s.wait(1);}s.sfx('blip',{v:.4});
  const beside={left:-6,right:6};Object.defineProperties(K,{px:{get:()=>N.px+(beside[N.dir]||0),set(){}},py:{get:()=>N.py+(N.dir==='up'?-1:1),set(){}},hidden:{get:()=>N.hidden,set(){}}});K.z=6;await s.wait(16);
  await s.read('You try to shout. Nothing comes out. He *rolls up*, right in the middle of her hand.');await s.wait(40);
  await s.say('nella','...He\'s *warm*. Sorry, kid.');
  setFlag('c8_robbed');setFlag('c8_core',0);takeKing();
  await s.all(s.walk('nella',[13,13],{speed:9}),(async()=>{await s.wait(10);await s.walk('deet',[12,13],{speed:8});})());s.hide('deet');s.hide('nella');s.despawn('roly');s.sfx('door');await s.wait(20);s.sfx('engine');await s.wait(40);
  s.sfx('powerdown');setFlag('c8_box',0);s.refresh();s.quiet(false);await s.wait(40);
  healParty();await s.read('The rain comes back. Your bugs look around. There\'s one *missing*.');await s.wait(40);
  await s.say('felix','They\'re going to the *tower! West* to the plaza, then *north* up the avenue! Run!');
  await s.walk('felix',[12,14],{speed:5,ghost:true});s.sfx('door');s.hide('felix');
  s.bars(false);await s.quest('c8_chase');
}
async function vanGoes(s){
  setFlag('c8_vanGone');s.bars(true);crowdClear(91,56,4);const V={type:'swatco_van',def:OBJ.swatco_van,x:84,y:59,o:{dir:'left'},w:3,h:2,seed:0},D={type:'ch08_door',def:OBJ.ch08_door,x:84.4,y:59,o:{},w:2,h:1,seed:0};World.objs.push(V,D);s.music('spotted');
  s.sfx('engine');s.sfx('honk');for(let i=0;i<70;i++){V.x-=.05+i*.007;D.x=V.x+.5;D.y=57.95;D.o.z=62;await s.wait(1);}World.objs=World.objs.filter(o=>o!==V&&o!==D);s.bars(false);
}
async function avenueSight(s){
  s.bars(true);await s.pan(50,22,50);s.sfx('rumble');s.shake(3,30);await s.wait(40);await s.camBack(24);s.bars(false);
}
async function atTheTower(s){
  s.bars(true);await s.walk('player',[50,18]);s.face('player','up');s.music(null);
  s.sfx('hit');s.shake(2,10);await s.wait(20);s.sfx('hit');s.shake(2,10);await s.wait(30);
  await s.read('It\'s cold. You reach into your pocket, to check that he\'s *warm* enough.');await s.wait(80);
  s.sfx('phone');await s.wait(36);s.sfx('phone');
  await s.walk('player',[48,19]);s.face('player','left');s.sfx('click');
  await s.say('jesse','There you are! I made *dumplings!* ...What\'s wrong?',{pic:'jesse'});await s.wait(70);
  await s.say('jesse','*Okay.* If he rolled up, he\'s all right. He can do that for *days*. I\'m coming. Don\'t *wait*.',{pic:'jesse'});s.sfx('click');await s.wait(40);
  // the cab
  const T={type:'taxi',def:OBJ.taxi,x:66,y:21.6,o:{},w:3,h:2,seed:0};World.objs.push(T);s.sfx('engine');for(let i=0;i<60;i++){T.x-=.28-i*.0018;await s.wait(1);}s.sfx('squeak');await s.wait(20);s.face('player','right');
  s.sfx('door');s.spawn({id:'nav8',sprite:'nav_taxi',x:48,y:21,dir:'left'});s.spawn({id:'eng8',sprite:'eng_repair',x:50,y:19,dir:'left'});s.spawn({id:'cmd8',sprite:'cmd_post',x:47,y:21,dir:'left'});s.spawn({id:'felix',x:49,y:20,dir:'left'});for(const k of['felix','nav8','eng8','cmd8'])s.face(k,'player');
  await s.say('eng8','The toast said *WATCH THE DOOR*. I should have asked *which* door.');
  await s.say('cmd8','There is a form for the core. There is no form for *him*.');await s.wait(40);
  await s.say('eng8','A shutter is only a big *toaster*. Come to the *doors*.');
  setFlag('c8_done');s.rest('mushicity',50,20,'up');s.bars(false);s.save();await s.fadeOut(16);s.despawn('nav8');s.despawn('eng8');s.despawn('cmd8');s.despawn('felix');World.objs=World.objs.filter(o=>o!==T);await s.quest('c9');s.sfx('click');await s.wait(30);await s.fadeIn(16);
}
async function caveTalk(s){
  if(flag('c8_slip')){await s.read('The deer still looks annoyed.');return;}
  s.bars(true);await s.read(['A cave painting, *30,000 years* old. Two hunters, an annoyed deer, and somebody with a very big head, holding a small square.','You brush off the dust. It says *SORRY WE MISSED YOU.*']);
  await s.give('slip',1,{desc:false,text:'There\'s a real one in the crack, too: *"SORRY WE MISSED YOU"*. It\'s as dry as an old leaf.'});setFlag('c8_slip');s.bars(false);
}
async function mysteryBox(s){
  if(flag('c8_gold')){await s.read('*SOLD OUT.* It looks relieved.');return;}
  if(!await s.yes(null,'A machine with no label, just a slot, and the words *"ARE YOU SURE?"* It costs *500 coins*.','I\'m sure','No')){return;}
  if(G.money<500){s.sfx('deny');await s.read('You are sure, but you aren\'t *rich*.');return;}
  G.money-=500;s.sfx('coin');await s.wait(20);s.sfx('lever');s.shake(3,40);s.sfx('rumble');await s.wait(50);await s.read('A capsule rolls out, and something inside it *knocks*.');
  const r=await s.wild('jumper',34,{gold:true,noRun:true,bg:'neon'});setFlag('c8_gold');if(r!=='caught')await s.read('It was *gold*. The machine says *"NO REFUNDS"*.');
}
async function boTalk(s){
  if(flag('c8_bo')||after()){await s.say('bo',L4('Listen to *that!* I can hear my own *mistakes!*','My strings are wet. I\'ll play anyway. It keeps the street *company*.','I\'ve got *backing singers* now. Six legs each.'));if(!lateNight())s.sfx('win');return;}
  s.emote('bo','sweat',30);
  if(await s.choose('bo','I\'ve been playing here for *four hours*, and nothing comes out! Is it the *violin?*',['It\'s the tower. Try the fountain','No, it sounds great!'])!==0){await s.say('bo','That is the *kindest* lie anybody ever told me.');return;}
  await s.fadeOut(16);setFlag('c8_bo');s.refresh();await s.fadeIn(16);s.sfx('win');await s.read('A long way down the avenue, somebody plays one long wobbly note. A coin rolls the whole street and stops at your *shoe*.');await s.money(400);
}
async function news(s){
  await s.read('*THE DAILY MUSHI.* '+(flag('c8_hush4')&&crew()===0?'FOUR O\'CLOCK HUSH *RUINED*. Police look for somebody "with a *nose*".':L4(crew()?'TAXI MARRIES COUPLE, LEAVES THROUGH WALL. "Best day of my life," says duck.':'HOTTEST SPRING IN YEARS. NOBODY SURE WHY IT FEELS *WRONG*.','NEW CHAMPION AT THE BUG DOME! Cut-out mask inside.','CITY OVERSLEEPS. Nine million people late for work, "don\'t mind at all".','*THE KING OF THE BUGS* IS ABOUT THIS BIG. (Actual size.)')));
}

// ── Felix's lab ─────────────────────────────────────────────
defMap('felixlab',{
  name:"DR. OKAFOR'S LAB",theme:'ch08_lab',bg:'lab',start:[12,14],startDir:'up',gates:{door:[12,14]},
  music:()=>lateNight()?'quiet':'lab',light:()=>lateNight()?'night':'day',
  rows:[
    '########################',
    '########################',
    '#______________________#',
    '#______________________#',
    '#______________________#',
    '#______________________#',
    '#______________________#',
    '#______________________#',
    '#_______""""""""""_____#',
    '#_______""""""""""_____#',
    '#_______""""""""""_____#',
    '#_______""""""""""_____#',
    '#_______""""""""""_____#',
    '#______________________#',
    '#______________________#',
    '###########cc###########',
  ],
  objects:[
    ['window',1,1,{}],['scrap_shelf',3,2,{seed:1}],['blackboard',5,2,{id:'board',label:'Look',seed:1,talk:s=>pinboard(s),usable:()=>true}],
    ['wreck_hull',9,3,{text:()=>crew()===3?'Somebody has already hung a pine-tree air freshener in her.':'It looks like a saucer that has been in a fight with a *drawer*.'}],
    ['ch08_poster',18,1,{text:'*BUG DOME! TONIGHT! EL REY HÉRCULES! KING OF ALL BUGS!* The horn is signed.'}],['clock_wall',17,1,{}],['scrap_shelf',19,2,{seed:2}],['tesla_coil',21,2,{text:'It crackles at you. It\'s only being friendly.'}],
    ['ch08_core',20,7,{id:'core',if:'c8_core',empty:false,text:'The core turns in the air. It *purrs* when the pillbug is near.'}],
    ['ch08_core',20,7,{id:'core0',if:()=>!flag('c8_core'),empty:true,text:()=>flag('c8_robbed')||flag('c8_theftSeen')?'A clean circle in the dust.':'A stand, polished and ready. A note says *"SOON!!!"*'}],
    ['workbench',18,11,{text:'Wrenches in order of size. One is labeled *"NO"*.'}],['computer',22,9,{text:'He has typed *"are toasters alive"* and got eleven thousand results.'}],['rocket_model',1,6,{text:'"DO NOT LEAN." There\'s a lean-shaped dent.'}],
    ['machine_heal',1,10,{label:'Rest',usable:()=>true,talk:async s=>{s.heal();s.rest('felixlab',3,12,'up');await s.read('The machine goes *ping*. So does the kettle.');}}],['bug_hotel',4,11,{label:'Open',usable:()=>true,talk:s=>s.scene('hotel')}],
    ['telescope',22,12,{text:'It\'s pointing at a very small patch of nothing. There\'s a chair next to it, and nine mugs.'}],['table_round',6,7,{text:'Tea, cookies, and a bolt in the sugar.'}],['stool',5,8,{}],['cable',14,12,{flat:true,solid:false}],
    ['ch08_hush',13,10,{if:'c8_box'}],['door_mat',11,15,{flat:true,solid:false}],
  ],
  npcs:[
    {id:'felix',x:()=>robbed()?6:11,y:()=>robbed()?10:9,dir:'down',if:()=>!['c8_chase','c9','c9_lobby'].includes(G.quest),talk:felixTalk},
    {id:'cmd8',x:9,y:9,dir:'down',sprite:'cmd_post',if:()=>flag('c8_cmd')&&!lateNight()&&!questReached('c9')&&!flag('c8_done'),talk:s=>crewChat(s,'cmd8')},
    {id:'nav8',x:14,y:9,dir:'left',sprite:'nav_taxi',if:()=>flag('c8_nav')&&!lateNight()&&!flag('c8_done')&&(crew()===3||G.quest==='c8_dome'),talk:s=>crewChat(s,'nav8')},
    {id:'eng8',x:15,y:10,dir:'left',sprite:'eng_repair',if:()=>flag('c8_eng')&&!lateNight()&&!flag('c8_done'),talk:s=>crewChat(s,'eng8')},
    {id:'deet',x:14,y:8,dir:'left',if:()=>G.quest==='c8_lab'&&!flag('c8_robbed'),noturn:true},{id:'nella',x:15,y:9,dir:'left',if:()=>G.quest==='c8_lab'&&!flag('c8_robbed'),noturn:true},
  ],
  exits:[{x:11,y:15,w:2,h:1,to:'mushicity',at:'lab',dir:'down',fixed:true,need:()=>G.quest!=='c8',who:'felix',no:'Wait! You haven\'t seen the best part!'}],
  // the game was closed in the middle of a scene: come in through the door again
  onLoad(){const q=G.quest;if(q==='c8'||q==='c8_lab'&&!flag('c8_robbed')||q==='c8_crew'&&crew()===3){World.place(World.player,12,14);World.player.dir='up';Script.run(s=>MAPS.felixlab.onEnter(s));}},
  async onEnter(s){if(G.quest==='c8_lab'&&!flag('c8_robbed')){s.hide('deet');s.hide('nella');await theft(s);}else if(G.quest==='c8')await labIntro(s);else if(G.quest==='c8_crew'&&crew()===3)await crewMeets(s);},
});
async function crewChat(s,id){
  if(id==='cmd8')await s.say(id,crew()<3?'I am on a *break*. It is my first. I have eaten a *donut*. Somebody had already taken the middle.':'Bring me the signature of a King, and I can go *home*.');
  else if(id==='nav8')await s.say(id,'I found it! I came in through a window, and then a *bank*, and then the door.');
  else await s.say(id,crew()<3?'I have fixed the lamp. It was not *broken*. Do not touch the lamp.':'The toast said *WATCH THE DOOR*. So I am watching it. I have *oiled* it.');
}

// ── the taxi office ─────────────────────────────────────────
defMap('taxioffice',{
  name:'CENTRAL CABS',theme:'ch08_cab',music:'shop',light:()=>lateNight()?'dusk':'day',start:[7,10],startDir:'up',gates:{door:[7,10]},
  rows:[
    '##############',
    '##############',
    '#____________#',
    '#____________#',
    '#____________#',
    '#____________#',
    '#____________#',
    '#____________#',
    '#____________#',
    '#____________#',
    '#____________#',
    '#######cc#####',
  ],
  objects:[
    ['ch08_radio',4,4,{text:'A radio and a street map. The map has one pin in it. It\'s in the *ocean*.'}],['window',2,1,{}],['clock_wall',5,1,{}],['noticeboard',8,2,{text:'*STAR DRIVERS.* Denise: 4.8. Ron: 4.6. Car Nine: *5.0*. "Took me somewhere better." - all of them.'}],
    ['filing_cabinet',1,2,{}],['filing_cabinet',1,3,{text:'LOST AND FOUND. Umbrellas, a tuba, one duck (picked up).'}],['plant_pot',1,10,{}],['bench',2,9,{}],['vending_coffee',11,2,{text:()=>flag('c8_nav')?'Empty. It looks *years* younger.':'It takes coins and gives nothing. Everyone here has made peace with it.'}],['tv',12,2,{text:'It\'s showing the traffic. There\'s a *yellow cab* on the wrong side of the river.'}],
    ['sofa_corp',9,6,{if:'!c8_crash',text:'A very nice sofa. There\'s still plastic on it. *"JUST DELIVERED."*'}],['lamp_floor',11,6,{if:'!c8_crash'}],['table_round',9,8,{if:'!c8_crash',text:'Dominoes. Somebody is about to win, and has been since *lunch*.'}],
    ['ch08_hole',12,4,{if:'c8_crash',z:8}],['ch08_rubble',11,4,{if:'c8_crash',seed:1}],['ch08_rubble',12,9,{if:'c8_crash',seed:2}],['ch08_rubble',9,8,{if:'c8_crash',seed:0}],['taxi',10,6,{if:'c8_crash',text:'Car Nine. It\'s still warm. There\'s a duck in the back.'}],
    ['door_mat',7,11,{flat:true,solid:false}],
  ],
  npcs:[
    {id:'marge',x:7,y:4,dir:'down',noturn:true,talk:margeTalk},{id:'ron',sprite:'man4',name:'RON',x:()=>flag('c8_crash')?3:11,y:()=>flag('c8_crash')?5:9,dir:'left',talk:s=>s.say('ron',flag('c8_crash')?L4('I was *sitting* there. I had just gotten up for a *cookie*.','Marge has the vans on the radio. They don\'t say anything. They *breathe*.','I slept through my alarm, my other alarm, and my *wife*.'):'Nice sofa, huh? It came *today*.')},
    {id:'fare',sprite:'old1',name:'A CUSTOMER',x:3,y:7,dir:'right',talk:s=>s.say('fare',L4('I ordered a cab in *April*. You meet *people*.','They offered me one. But I got used to the *chair*.','It came! I was *asleep*. First time in *years*.','I got to where I was going. It wasn\'t as good as *this*.'))},
  ],
  exits:[{x:7,y:11,w:2,h:1,to:'mushicity',at:'taxi',dir:'down',fixed:true}],
});

// ── the Post Office ─────────────────────────────────────────
defMap('postoffice',{
  name:'MUSHI CITY POST OFFICE',theme:'depot',music:'depot',light:()=>lateNight()?'dusk':'day',start:[10,14],startDir:'up',gates:{door:[10,14]},
  rows:[
    '####################',
    '####################',
    '#""""""""""""""""""#',
    '#""""""""""""""""""#',
    '#""""""""""""""""""#',
    '#""""""""""""""""""#',
    '#__________________#',
    '#__________________#',
    '#________cc________#',
    '#________cc________#',
    '#________cc________#',
    '#________cc________#',
    '#________cc________#',
    '#________cc________#',
    '#________cc________#',
    '#########cc#########',
  ],
  objects:[
    ['ch08_letters',2,2,{text:'A *THANK YOU* card. "Dear Colin, my package came. It was only socks. I cried."'}],['pigeonholes',5,2,{}],['pigeonholes',12,2,{}],
    ['ch08_now',9,1,{n:'42',if:()=>!flag('c8_ticket')}],['ch08_now',9,1,{n:'43',if:()=>flag('c8_ticket')}],['clock_wall',17,1,{}],['sorting_chute',17,2,{}],
    ['conveyor',11,4,{}],['conveyor',12,4,{}],['conveyor',13,4,{}],['conveyor',14,4,{}],['conveyor',15,4,{}],['parcel_stack',1,4,{}],['parcel',16,5,{}],
    ['counter_postal',1,6,{}],...[6,7,8,9,10,11].map(x=>['counter',x,6,{}]),['counter_postal',13,6,{}],
    ['queue_rope',6,9,{}],['queue_rope',12,9,{}],['queue_rope',6,11,{}],['queue_rope',12,11,{}],
    ['ticket_machine',14,12,{id:'machine',label:'Take a number',usable:()=>true,talk:ticketMachine}],['bench',2,9,{}],['bench',2,11,{}],['plant_pot',1,13,{}],['plant_pot',18,13,{}],['mailbox',17,9,{text:'IN. The slot marked OUT is taped over, and says *"HA"*.'}],
    ['door_mat',9,15,{flat:true,solid:false}],
  ],
  npcs:[
    {id:'postcmd',x:9,y:5,dir:'down',noturn:true,if:()=>!flag('c8_cmd'),talk:postTalk},
    {id:'proudfoot',x:17,y:7,dir:'left',talk:async s=>s.say('proudfoot',flag('c8_cmd')?G.quest==='c8_crew'?whereNext():L4('I took a number this morning. Just to *feel* something.','Eleven thousand letters came from SWATCO. They all just say *"shh"*.','Everyone\'s writing again! Real letters! It\'s *chaos!* I might cry!','He came back for the Christmas rush. He\'d brought his *own stamp*.'):questReached('c8_crew')&&!flag('c8_ticket')?'*Colin?* Window *one*. Take a *number* first. The machine is by the front door.':'That\'s Colin at window one. Employee of the Month. He started on *Tuesday*.')},
    {id:'q1',sprite:'woman2',name:'NUMBER 44',x:4,y:10,dir:'right',talkFirst:true,talk:(s,e)=>flag('c8_ticket')&&!flag('beat_q1')&&!flag('c8_cmd')?World.trainerFight(s,e):s.say('q1',flag('beat_q1')?'It\'s a very good book. The *bookmark* did it.':'I like it here. It\'s the only place in the city where you know when it\'s your turn.'),
      trainer:{sight:7,if:()=>flag('c8_ticket')&&!flag('c8_cmd'),team:[['silverfish',33],['termite',34]],bg:'city',money:440,before:'You cut in *line!* I brought a *book* and everything!',won:'I was at a good *part* anyway.'}},
    {id:'q2',sprite:'old2',name:'NUMBER 45',x:3,y:12,dir:'up',talk:s=>s.say('q2','I\'m only here for the *chairs*, dear.')},
    {id:'q3',sprite:'kid3',name:'A BOY WITH A BOX',x:8,y:12,dir:'up',talk:s=>s.say('q3',L4('I\'m mailing a *stick* to my cousin. It\'s a really good one.','They closed the whole street outside the tower.','My cousin mailed the stick *back*. With *improvements*.'))},
  ],
  exits:[{x:9,y:15,w:2,h:1,to:'mushicity',at:'post',dir:'down',fixed:true}],
});

// ── Flat 3B ─────────────────────────────────────────────────
defMap('cocoonflat',{
  name:'COCOON COURT, APARTMENT 3B',theme:'home',music:'shop',light:()=>lateNight()?'dusk':'day',start:[6,9],startDir:'up',gates:{door:[6,9]},
  rows:[
    '##############',
    '##############',
    '#____________#',
    '#____________#',
    '#____________#',
    '#____________#',
    '#____________#',
    '#____________#',
    '#____________#',
    '#____________#',
    '######cc######',
  ],
  objects:[
    ['window',6,1,{text:()=>flag('c8_window')?'Open, with a cushion on the sill.':'Closed, and taped, and curtained, and closed again.'}],['curtain',6,1,{if:'!c8_window',solid:false}],
    ...[[1,2,0],[3,2,1],[9,2,2],[11,2,0],[1,4,2],[11,4,1],[1,8,1]].map(([x,y,v])=>['ch08_shoes',x,y,{seed:v,text:pick(['*"SENSIBLE BROWN, SIZE 4."* It blinks.','*"WINTER BOOTS."* The winter boots are humming.','*"NOT BUGS."*'])}]),
    ['bed',11,6,{}],['fridge',5,2,{text:'There\'s a tiny, worn-out *doormat* in front of the gap underneath.'}],['tv',1,6,{text:'It\'s turned up loud, to cover the noise. It\'s playing a show about *moths*.'}],['rug_round',5,5,{flat:true,solid:false}],['plant_pot',12,9,{}],['door_mat',6,10,{flat:true,solid:false}],
  ],
  npcs:[{id:'tully',x:7,y:6,dir:'down',talk:tullyTalk}],
  exits:[{x:6,y:10,w:2,h:1,to:'mushicity',at:'flat',dir:'down',fixed:true}],
});

// ── The Mushi Store ─────────────────────────────────────────
const storeShop=s=>s.shop(['honey','jelly','honeynet','thornoil','waxcoat','coffee','citronella','growjelly',{gear:['jacket','neon']},{gear:['pants','black']},{gear:['hat','safari']},{gear:['tool','jar']}],{title:'MUSHI STORE',keeper:'clerk'});
defMap('mushistore',{
  name:'MUSHI STORE, GROUND FLOOR',theme:'ch08_store',music:'shop',light:()=>lateNight()?'dusk':'day',start:[11,14],startDir:'up',gates:{door:[11,14],lift:[5,4]},
  rows:[
    '######################',
    '######################',
    '#____________________#',
    '#____________________#',
    '#____________________#',
    '#____________________#',
    '#____________________#',
    '#____________________#',
    '#____________________#',
    '#______""""""""______#',
    '#______""""""""______#',
    '#______""""""""______#',
    '#______""""""""______#',
    '#______""""""""______#',
    '#______""""""""______#',
    '##########cc##########',
  ],
  objects:[
    ['elevator',4,2,{door:{to:'mushistore2',at:'lift',dir:'down'}}],['stairs_up',18,2,{solid:true,text:'*STAIRS.* Closed for cleaning since the elevator was invented.'}],
    ['ch08_rack',8,5,{k:1,text:'*EAU DE POND.* Smells exactly like Lilyport.'}],['ch08_rack',11,5,{k:1}],['ch08_rack',14,5,{k:1}],['ch08_rack',8,8,{k:3,text:'Umbrellas. *"Guaranteed against rain."* Not, it says, against *weather*.'}],['ch08_rack',14,8,{k:0}],
    ['counter',17,8,{}],['counter',18,8,{}],['cash_register',19,8,{label:'Shop',usable:()=>true,talk:storeShop}],['shelf_shop',19,5,{}],['shelf_shop',17,5,{}],
    ['ch08_dummy',2,5,{seed:0}],['ch08_dummy',2,8,{seed:1}],['ch08_dummy',4,8,{seed:2,text:'The mannequin is wearing your jacket. The card says *"ADVENTURER, SLIGHTLY USED"*.'}],['plant_corp',1,13,{}],['plant_corp',20,13,{}],['ch08_rack',2,11,{k:2,text:'You try on a hat. The salesclerk looks very politely at the *floor*.'}],['ch08_rack',17,11,{k:3}],['velvet_rope',7,11,{}],['velvet_rope',13,11,{}],['rug_round',9,10,{flat:true,solid:false}],['door_mat',10,15,{flat:true,solid:false}],
  ],
  npcs:[
    {id:'clerk8',sprite:'ch08_shopgirl',name:'SALESCLERK',x:18,y:7,dir:'down',noturn:true,talk:storeShop},
    {id:'perkins',x:7,y:4,dir:'down',talk:s=>s.say('perkins',delivering()&&!flag('c8_l3')?'The *roof?* Go up, then take the *other* elevator, at the *east* end of the toys.':L4('*Going up!* Toys, pants, regret.','*Going up.* I\'d stay home tonight.','*GOING UP!* They\'ve given me a *bell!*'))},
    {id:'sm1',sprite:'woman3',name:'SHOPPER',x:10,y:7,dir:'up',move:'look',talk:s=>s.say('sm1',L4('I\'ve been smelling the same bottle for twenty minutes. I\'m not *sleeping* well.','It\'s so *quiet* outside.','I bought an alarm clock! I *need* one now!'))},
  ],
  exits:[{x:10,y:15,w:2,h:1,to:'mushicity',at:'store',dir:'down',fixed:true}],
});
defMap('mushistore2',{
  name:'MUSHI STORE, TOYS AND PANTS',theme:'ch08_toys',music:'shop',light:()=>lateNight()?'dusk':'day',start:[5,4],startDir:'down',gates:{lift:[5,4],up:[17,4]},
  rows:[
    '######################',
    '######################',
    '#____________________#',
    '#____________________#',
    '#____________________#',
    '#____________________#',
    '#____________________#',
    '#______""""""""______#',
    '#______""""""""______#',
    '#______""""""""______#',
    '#______""""""""______#',
    '#______""""""""______#',
    '#______""""""""______#',
    '#______""""""""______#',
    '######################',
  ],
  objects:[
    ['elevator',4,2,{door:{to:'mushistore',at:'lift',dir:'down'}}],['elevator',16,2,{door:{to:'storeroof',at:'lift',dir:'down',need:()=>flag('c8_letters'),no:s=>s.read('*ROOF. STAFF AND DELIVERIES ONLY.*')}}],
    ['ch08_toys',8,4,{text:'*GIANT BEETLE, 99 COINS.* A very small boy is holding its leg and will not be moved.'}],['shelf_shop',12,2,{}],['rocket_model',14,2,{}],['ch08_rack',2,8,{k:2}],['ch08_rack',2,11,{k:0}],['ch08_rack',5,8,{k:0}],['ch08_dummy',8,8,{seed:1}],['ch08_dummy',10,8,{seed:2}],
    ['globe',12,8,{text:'A globe. Somebody has drawn a tiny *YOU ARE HERE* on the wrong country.'}],['display_case',15,8,{text:'*WIND-UP CRICKETS.* "All the charm, with an OFF switch." - *SWATCO HOME.*'}],['display_case',18,8,{text:'*"MY FIRST SPRAY."* Ages 4 and up. You put it back on the shelf facing the wall.'}],['sofa_corp',9,11,{}],['plant_corp',1,13,{}],['plant_corp',20,13,{}],['bike',16,11,{}],
    ['pickup',19,12,{item:{id:'citronella',n:2,flag:'c8_i5'},if:'!c8_i5'}],
  ],
  npcs:[
    {id:'boy8',sprite:'kid1',name:'A VERY SMALL BOY',x:11,y:5,dir:'left',talk:s=>s.say('boy8',L4('His name is *Trevor*. I\'m not *buying* him. I\'m just *with* him.','Trevor says something bad\'s happened. He won\'t say what.','Trevor came *home!* He\'s got his own *seat!*'))},
    {id:'husband',sprite:'man4',name:'BORED HUSBAND',x:10,y:12,dir:'up',trainer:{sight:3,team:[['cockroach',33],['clothesmoth',33]],bg:'city',money:420,before:'She said "five minutes". That was *Thursday*. Battle me. *Please.*',won:'That was the best part of my *week*.',after:'She\'s found another pair. They\'re the *same* pair.'}},
    {id:'intern',sprite:'business',name:'TOY TESTER',x:14,y:11,dir:'left',trainer:{sight:3,team:[['jumper',34],['housefly',33],['silverfish',33]],bg:'city',money:560,before:'I have not *smiled* since the yo-yo. Entertain me.',won:'I felt something! In my *face!*',after:'Rating: four stars. Points off for *ending*.'}},
  ],
  exits:[],
});
/** The city from above: the battle painting, slid down behind the parapet. */
const roofBackdrop=(X,cx,cy,t)=>{X.save();X.translate(-cx*.35,-cy*.5-8);X.scale(1.05,.72);Backdrop.draw(X,lateNight()?'night':'city',t);X.restore();};
defMap('storeroof',{
  name:'MUSHI STORE, THE ROOF',theme:'ch08_roof',music:()=>lateNight()?'night':'memory',start:[5,6],startDir:'down',gates:{lift:[5,6]},
  light:cityLight,weather:()=>lateNight()?'rain':null,backdrop:roofBackdrop,drawOver:scopeView,
  rows:[
    '                       ',
    '                       ',
    '                       ',
    '   ####                ',
    '   ####                ',
    '___#__#________________',
    '_______________________',
    '__________bbbbbbbbbb___',
    '__________bbbbbbbbbb___',
    '__________bbbbbbbbbb___',
    '__________bbbbbbbbbb___',
    '__________bbbbbbbbbb___',
    '_______________________',
    '_______________________',
    '_______________________',
  ],
  objects:[
    ['elevator',4,4,{door:{to:'mushistore2',at:'up',dir:'down'}}],['water_tank',1,4,{}],['hive_skep',14,5,{id:'hives',text:()=>flag('c8_l3')?'It\'s humming. One of the bees is off-key.':'A beehive wearing a flat cap. You put your ear to it. Nothing.'}],['hive_box',12,6,{}],['hive_box',17,6,{}],
    ['flowerbed',11,8,{}],['flowerbed',14,8,{}],['flowerbed',17,8,{}],['ac_unit',1,8,{}],['ac_unit',2,8,{}],['rooftop_vent',1,10,{}],['bench',8,5,{text:'You can see the whole city from here. Not one *cricket*.'}],
    ['ch08_scope',20,6,{id:'scope',label:'Look, 1 coin',usable:()=>true,talk:telescope}],['planter',7,9,{}],['clothesline',5,11,{text:'Two undershirts, and a very small knitted sweater with *six* sleeves.'}],
    ['pickup',21,12,{item:{id:'nectar',n:1,flag:'c8_i6'},if:'!c8_i6'}],['ch08_rail',0,14,{w:23}],['planter',9,13,{text:'Tomatoes. An ice-pop stick says *"PLEASE DON\'T WHISPER. THEY LIKE TO CHAT."*'}],['planter',13,13,{}],['planter',17,13,{}],['bench',2,12,{text:'Two thermoses, two sandwiches, one flat cap. The bees get the *crusts*.'}],
  ],
  npcs:[{id:'gus8',x:13,y:7,dir:'down',talk:gusTalk},{id:'pig8',sprite:'pigeon',name:'NORMAN',x:19,y:10,dir:'left',move:'wander',range:2,talk:s=>s.read(flag('c8_pigeon')?'Norman looks at your bug, and pulls his sandwich a little *closer*.':'The pigeon looks at your bug, and then at you. It\'s doing *math*.')}],
  exits:[],
});

// ── somewhere to buy turnips, somewhere to lie down ─────────
defMap('cornershop',{
  name:'THE CORNER STORE',theme:'home',music:'shop',light:()=>lateNight()?'dusk':'day',start:[6,9],startDir:'up',gates:{door:[6,9]},
  rows:[
    '#############',
    '#############',
    '#___________#',
    '#___________#',
    '#___________#',
    '#___________#',
    '#___________#',
    '#___________#',
    '#___________#',
    '#___________#',
    '######cc#####',
  ],
  objects:[['shelf_shop',1,2,{}],['shelf_shop',3,2,{}],['shelf_shop',9,2,{}],['cupboard',5,2,{}],['counter',8,4,{}],['counter',9,4,{}],['cash_register',10,4,{}],['barrel',1,5,{}],['crate',1,6,{}],['crate',1,8,{}],['shelf_shop',4,6,{text:'*EARPLUGS, TWO FOR ONE.* Next to them, handwritten: *"or just TALK to each other"*.'}],['shelf_shop',6,6,{}],['cat_bed',11,8,{}],['door_mat',6,10,{flat:true,solid:false}]],
  npcs:[{id:'corner',sprite:'shopkeep',name:'MRS. BAPTISTE',x:9,y:3,dir:'down',noturn:true,talk:async s=>{await s.shop(['berry','honey','leafwrap','silknet','honeynet','sugarwater','picnic','coffee'],{title:'CORNER STORE',keeper:'corner'});}},
    {id:'cat8',sprite:'cat',name:'CAT',x:11,y:7,dir:'left',talk:s=>s.read('The cat used to sit in the window and watch the moths. It still sits in the window.')}],
  exits:[{x:6,y:10,w:2,h:1,to:'mushicity',at:[4,46],dir:'down',fixed:true}],
});
defMap('cocoonhotel',{
  name:'HOTEL COCOON',theme:'ch08_hotel',music:'shop',light:()=>lateNight()?'dusk':'day',start:[8,11],startDir:'up',gates:{door:[8,11]},
  rows:[
    '##################',
    '##################',
    '#________________#',
    '#________________#',
    '#________________#',
    '#________________#',
    '#________________#',
    '#________________#',
    '#________________#',
    '#________________#',
    '#________________#',
    '#________________#',
    '########cc########',
  ],
  objects:[['desk_reception',7,4,{}],['window',2,1,{}],['window',13,1,{}],['clock_wall',5,1,{text:'*MUSHI: 4:10. LILYPORT: 4:10. THE MOON: 4:10.*'}],['bed_white',2,3,{text:'A display bed. A sign: *"FOR LOOKING AT."*'}],['sofa_corp',2,8,{}],['sofa_corp',13,8,{}],['plant_corp',1,11,{}],['plant_corp',16,11,{}],['bug_hotel',13,3,{label:'Open',usable:()=>true,talk:s=>s.scene('hotel')}],['rug_round',7,7,{flat:true,solid:false}],['door_mat',8,12,{flat:true,solid:false}]],
  npcs:[{id:'hotelier',sprite:'business',name:'NIGHT MANAGER',x:8,y:3,dir:'down',noturn:true,talk:async s=>{if(await s.yes('hotelier',L4('Welcome to the Cocoon. You go in one thing and come out *another*. A bed? On the house.','You look *awful*. A bed? On the house.','Full, every night! They *sleep in!* A bed? For you, always.'),'Yes please','No thanks')){await s.fadeOut(20);s.heal();s.rest('cocoonhotel',9,8,'down');await s.wait(20);await s.fadeIn(20);await s.read('Clean sheets, tucked in on *all six sides*.');}}},
    {id:'guest8',sprite:'woman1',name:'A GUEST',x:4,y:9,dir:'right',talk:s=>s.say('guest8',L4('It\'s the *quietest hotel in the world*. I haven\'t closed my eyes since *Monday*.','Did you hear that? No. Me neither.','There\'s a cricket in the *elevator*. I slept eleven hours.'))}],
  exits:[{x:8,y:12,w:2,h:1,to:'mushicity',at:'hotel',dir:'down',fixed:true}],
});

// ── NEON ROW, under the bright bits ─────────────────────────
defMap('neonrow',{
  name:'NEON ROW',theme:'neon',music:'neon',light:'neon',weather:'neonrain',bg:'neon',start:[3,14],startDir:'down',gates:{stairs:[3,14],shop:[23,14]},
  rows:[
    '##################################################',
    '##################################################',
    '##################################################',
    '##################################################',
    '##################################################',
    '##################################################',
    '##################################################',
    '##################################################',
    '##################################################',
    '##################################################',
    '#------------------------------------------------#',
    '#------------------------------------------------#',
    '#------------------------------------------------#',
    '#------------------------------------------------#',
    '#------------------------------------------------#',
    '#------------------------------------------------#',
    '#rrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrr#',
    '#rrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrr#',
    '#------------------------------------------------#',
    '#------------------------------------------------#',
    '#---------------------bbbb---------------bbb-----#',
    '#~~~~~~~~~~~~~~~~~~~~~bbbb~~~~~~~~~~~~~~~bbb~~~~~#',
    '#~~~~~~~~~~~~~~~~~~~~~bbbb~~~~~~~~~~~~~~~bbb~~~~~#',
    '#:::::::::::::::::~~~~bbbb~::::::::::::~~bbb~~~~~#',
    '#..::::::::::::..............::::::.......==.,...#',
    '#..mmmmmmm..........t...==.,,,,,,.........==.,,,,#',
    '#.mmmmmmmmmmmmmmm....t..==,,,,,,,,...t....==.,,,,#',
    '#.mmmmmmmmmmmmmmm.......==..,.,,.......==.===,,,.#',
    '#..mmmmmmmmm====================,=============,,.#',
    '#..mmmmmmmmm======,,==========,,,,,,,,========...#',
    '#...mmmmmmmmmm.,,,,,,.......t,,,,,,,,,t..====....#',
    '#...mmmmmmmm..t,,,,,,,........,,,,,,,,.........t.#',
    '##################################################',
    '##################################################',
  ],
  objects:[
    ['subway_entrance',2,12,{door:{to:'mushicity',at:'row',dir:'down'}}],
    // the lit side
    ['tower_b',5,10,{seed:1,text:'*HUM*. A private club for people who can\'t sleep. The sign says *"FULL"*.'}],['noodle_bar',11,11,{lit:1,text:'*OPEN 25 HOURS.* "We found an extra one behind the freezer."'}],['pharmacy',16,11,{sign:'TEETH',color:'#5c7cb0',...closed('*TEETH.* It doesn\'t say what it does to them.')}],
    ['ch08_toastshop',21,11,{door:{to:'toastershop',at:'door'}}],['arcade_hall',27,10,{sign:'KARAOKE',color:'#7c3c74',...closed('*KARAOKE.* By order of SWATCO, all songs are to be *mouthed*.')}],['bookshop',34,11,{sign:'TAROT',color:'#4c5c94',...closed('*FORTUNES.* Closed due to *unforeseen circumstances*.')}],['tower_c',39,10,{seed:1,...closed('*GRUB GYM*, back door. Somebody inside is lifting something, and *regretting* it.')}],
    ['neon_sign',26,13,{icon:'arrow',color:'#ff9850'}],['neon_sign',33,13,{icon:'moth',color:'#60e8ff'}],['neon_sign',38,13,{icon:'star',color:'#ff60c0'}],['neon_sign',46,13,{icon:'beetle',color:'#80ff90'}],
    // the street
    ...[[8,15,0],[19,19,1],[29,15,2],[36,19,0],[13,18,2],[44,18,1],[3,19,1]].map(([x,y,v])=>['puddle_neon',x,y,{seed:v}]),['manhole',17,16,{}],['manhole',34,17,{open:false}],['scooter',10,14,{}],['scooter',37,14,{}],['vending',4,14,{text:'*KING COLA.* It hums. It\'s the only thing down here that\'s allowed to.'}],
    ['string_lights',5,19,{w:12,lanterns:true}],['string_lights',28,19,{w:12,lanterns:true}],['food_cart',6,19,{sign:'BUNS',text:'Steamed buns, three for a yawn.'}],['umbrella_table',9,18,{}],['crate_stack',1,18,{}],['pipes',18,20,{}],['pipes',30,20,{}],['ac_unit',20,20,{}],['ac_unit',33,20,{}],['bin',28,14,{}],...[4,17,27,40].map(x=>['street_lamp_city',x,19,{color:'#7c5ca8'}]),
    // the Earwigs' end
    ['campfire',45,17,{text:'A fire in half a barrel. There are crusts all around it. One of them says *"ELBOWS"*.'}],['sofa_corp',46,15,{text:'Somebody\'s sofa. It\'s been out in the rain, and it has *enjoyed* it.'}],['amp',48,17,{text:'All the knobs are on eleven. The plug is on *none*.'}],['crate_stack',48,19,{}],['ch08_toaster',44,15,{if:'!c8_gotToaster',c:'#4890e0',text:'It\'s warm. It goes *ding* when you look at it.'}],
    // over the drain: the dig
    ['ch08_cave',5,26,{id:'cave',label:'Look',usable:()=>true,talk:caveTalk}],['crate_stack',2,27,{}],['scrap_pile',2,29,{text:'A subway sign: *PURPLE LINE, OPENING SOON*. It\'s holding up a tarp.'}],['lantern_post',4,26,{}],['lantern_post',10,26,{}],['fence',11,30,{}],['barrel',12,25,{}],['pipes',14,25,{}],
    ['vending',46,29,{id:'mystery',color:'#604890',label:'500 coins',usable:()=>true,talk:mysteryBox}],['bench',26,26,{text:'Nice and dark. You can see the whole Row in the water, *upside down*.'}],['shroom_lamp',39,26,{}],['shroom_lamp',18,26,{}],
    // the dark side, where the Row goes to sit down
    ['ch08_rail',1,32,{w:48}],['neon_sign',29,25,{icon:'star',color:'#ff60c0'}],['vending',31,25,{text:'*KING COLA.* The Crown edition. It says *"NOW WITH LESS CROWN"*.'}],['food_cart',17,30,{sign:'TEA',text:'Free tea. The urn is chained to the cart. The cart is chained to the *river*.'}],['umbrella_table',20,30,{seed:1}],['puddle_neon',22,28,{seed:1}],['puddle_neon',35,28,{seed:2}],['puddle_neon',14,28,{seed:0}],['lantern_post',21,26,{}],['lantern_post',44,25,{}],['neon_sign',41,30,{icon:'arrow',color:'#60e8ff'}],['glowshroom',31,31,{}],['glowshroom',36,28,{}],['web',47,25,{solid:false}],
    ['pickup',1,31,{item:{id:'shinyrock',n:1,flag:'c8_i9'},if:'!c8_i9'}],['pickup',36,31,{item:{id:'jelly',n:1,flag:'c8_i10'},if:'!c8_i10'}],['pickup',48,14,{item:{id:'coffee',n:2,flag:'c8_i11'},if:'!c8_i11'}],
  ],
  npcs:[
    {id:'static',x:43,y:16,dir:'left',talk:staticScene},{id:'fuzz',x:43,y:18,dir:'left',talk:s=>s.say('fuzz',flag('c8_gotToaster')?'I kept the crusts. One says *"FUZZ: 7/10"*. I\'m having it framed.':'Talk to Static. I only do the *hair*.')},
    {id:'rivet',sprite:'ch08_rivet',name:'RIVET',x:35,y:15,dir:'down',trainer:{sight:4,team:[['housefly',33],['jumper',34],['drainfly',34]],bg:'neon',money:620,before:'This is *Earwig* territory. What\'s your favorite *band?*',won:'You didn\'t even *name* one. *Cool*.',after:'One night the amp just went *mm*. Now that\'s all it does.'}},
    {id:'n2',sprite:'old1',name:'BUN LADY',x:8,y:19,dir:'down',talk:async s=>{s.sfx('eat');s.heal();await s.say('n2',L4('Nobody sleeps, down here. Have a *bun*. Share it with your bugs.','You look like you need two buns. *Sit*.','I only sold *nine* last night! They were all in *bed!* Here, have a bun.'));}},
    {id:'n3',sprite:'business',name:'MAN IN YESTERDAY\'S SUIT',x:12,y:19,dir:'left',talk:s=>s.say('n3',L4('I used to sell the pills. "Hush Now, One a Night." They don\'t make you sleep. They just make you not *mind*.','It\'s very quiet up there tonight, isn\'t it? I made that. A little of it.','I went up. There was a *sunrise*. They\'ve still got those!'))},
    {id:'n4',sprite:'woman3',name:'SILENT SINGER',x:31,y:15,dir:'down',talk:s=>s.say('n4',after()?'*LAAAAAAAAA!* ...I\'ve been saving that one.':'(Her mouth is moving. It\'s a big number. There\'s a *key change*.)')},
    {id:'foreman',sprite:'scientist',name:'FOREMAN',x:10,y:28,dir:'left',talk:s=>s.say('foreman',flag('c8_slip')?'I told my boss the painting is a *very* old ad.':'We were digging a subway, and the drill broke into *that* cave. A professor looked at the painting and had to go lie down.')},
    {id:'ncat',sprite:'cat',name:'CAT',x:29,y:26,dir:'down',talk:s=>s.read('The cat has been watching a crack in the wall for a *year*. It hasn\'t given up.')},
  ],
  exits:[],
  wild:{n:5,list:[['jumper',31,34,8],['clothesmoth',31,33,8],['cockroach',31,34,8],['drainfly',32,34,6],['centipede',33,35,3]]},
});
defMap('toastershop',{
  name:'NEON ROW TOASTERS',theme:'ch08_toast',music:'neon',light:'dusk',start:[8,11],startDir:'up',gates:{door:[8,11]},
  rows:[
    '################',
    '################',
    '#______________#',
    '#______________#',
    '#______________#',
    '#______________#',
    '#______________#',
    '#______________#',
    '#______________#',
    '#______________#',
    '#______________#',
    '#______________#',
    '########cc######',
  ],
  objects:[
    ['ch08_toastshelf',1,2,{seed:0}],['ch08_toastshelf',5,2,{seed:0,gap:true,text:()=>flag('c8_blue')?'A toaster-shaped gap, and an empty chip bag.':'*DO NOT TOUCH THE BLUE ONE.* There isn\'t a blue one.'}],['ch08_toastshelf',11,2,{seed:1}],
    ['workbench',9,4,{text:'Springs, sorted by *mood*.'}],['stool',4,5,{if:'c8_toastBack'}],['ch08_toaster',4,5,{if:'c8_toastBack',z:10,c:'#4890e0',pop:true,text:'The blue one. It\'s humming, slightly ahead of the tune.'}],
    ['ch08_toastshelf',12,7,{seed:1}],['stool',3,7,{}],['stool',3,9,{}],['ch08_door',7,11,{if:'c8_doorfell',flat:true}],['door_mat',8,12,{flat:true,solid:false}],
    ['rug_round',5,8,{flat:true,solid:false}],['ch08_toastshelf',12,10,{seed:0}],['workbench',1,11,{seed:1,text:'Forty toasters, waiting. Each one has a label. *"SAYS IT IS FINE. IT IS NOT FINE."*'}],['crate_stack',1,6,{}],['plant_pot',11,11,{}],
  ],
  npcs:[
    {id:'toasteng',x:7,y:4,dir:'down',if:'!c8_eng',talk:engTalk},
    {id:'toaster_lady',sprite:'woman2',name:'LADY WITH TOASTER',x:10,y:7,dir:'up',talk:s=>s.say('toaster_lady',flag('c8_eng')?G.quest==='c8_crew'?whereNext():L4('He left a note. It says *"THEY ARE ALL FINE NOW. STOP."*','My toast says *"STAY IN"*. So I am.','I run the place now! I do *kettles* too!'):'He\'s *amazing*. I brought my toaster in for a new lever. Now it does *crosswords*.')},
    {id:'toaster_man',sprite:'man5',name:'MAN WITH TWO TOASTERS',x:4,y:8,dir:'right',talk:s=>s.say('toaster_man','One for me, and one for my *other* toaster.')},
  ],
  exits:[{x:8,y:12,w:2,h:1,to:'neonrow',at:'shop',dir:'down',fixed:true}],
});
// everybody with a name in the cast wears that face
for(const id of['mushicity','felixlab','taxioffice','postoffice','cocoonflat','mushistore','mushistore2','storeroof','cornershop','cocoonhotel','neonrow','toastershop'])for(const n of MAPS[id].npcs)if(!n.sprite&&CAST[n.id])n.sprite=CAST[n.id].sprite;
})();
