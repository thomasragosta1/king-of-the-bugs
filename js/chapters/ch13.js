'use strict';
// ─────────────────────────────────────────────────────────────
// Chapter 13 · WAKE UP
// A white room, a nice doctor, and a Mosswick with nothing in it to swat.
// Everybody is fine. You go for a walk, have a warm water, and put your
// initial on a recovery plan. Then something very small rolls under the door.
// Pays off: "how many fingers", the jar for pens, the crossword ("home", seven
// letters), the bench with a view, the tin-can string, "don't sign any-",
// "give me your hand", and why every villager sounds like the same typist.
// Plants: FORM 1-A page 2 of 2, with a small rolling track straight through it.
//
// While you are under, your team, bag, clothes and hotel are packed away in
// G.flags.c13_team. goUnder() and rise() are the only two that touch them.
// ─────────────────────────────────────────────────────────────
(()=>{
const K=window.WEIRD_KIT,{TAU,thing,shade,done,dim,box,plate,txt,txtW,BOLD,TINY}=K;
const Q=id=>G.quest===id,R=id=>questReached(id);
const ck=()=>!!flag('c13_cracked'),kk=()=>G.flags.c13_k||0,eve=()=>!!flag('c13_eve')&&!ck(),day=()=>!flag('c13_eve')&&!ck();
const ticks=()=>G.flags.c13_t||0;

// ── people: the ones you know, with the colour let out ──────
const luma=h=>{const n=parseInt(h.slice(1),16);return((n>>16)*.3+((n>>8)&255)*.59+(n&255)*.11)|0;};
const drain=(v,k=.84)=>typeof v==='string'?(/^#[0-9a-f]{6}$/i.test(v)?mixHex(v,(l=>'#'+l+l+l)(luma(v).toString(16).padStart(2,'0')),k):v):Array.isArray(v)?v.map(x=>drain(x,k)):v&&typeof v==='object'?Object.fromEntries(Object.entries(v).map(([a,b])=>[a,drain(b,k)])):v;
const grey=(id,from,o={})=>defChar(id,Object.assign(drain(CHARS[from]||{}),{backdrop:['#ccd0d6','plain'],pose:'clasp'},o));
grey('ch13_pip','pip');grey('ch13_wen','old2');grey('ch13_agn','old1');grey('ch13_plum','man5');grey('ch13_baker','chef');grey('ch13_dot','shopkeep');grey('ch13_miss','woman4');
grey('ch13_ned','kid1');grey('ch13_ott','kid3');grey('ch13_fig','kid4');grey('ch13_pet','pettibone');grey('ch13_fern','nurse');grey('ch13_w1','man2');grey('ch13_w2','woman1');grey('ch13_horn','musician');
defChar('ch13_typ',Object.assign({},CHARS.clerk,{glasses:'round',backdrop:['#f0d8a8','letters'],pose:'soft'}));
Object.assign(CAST,{
  ch13_m:{name:'DR. MARSHALL',sprite:'doctor_human',v:.86},ch13_fern:{name:'NURSE FERN',sprite:'ch13_fern',v:1.1},ch13_pip:{name:'PIP',sprite:'ch13_pip',v:1.25},
  ch13_wen:{name:'WENDELL',sprite:'ch13_wen',v:.7},ch13_agn:{name:'AGNES',sprite:'ch13_agn',v:1},ch13_plum:{name:'BANDMASTER PLUM',sprite:'ch13_plum',v:.8},ch13_horn:{name:'SECOND TRUMPET',sprite:'ch13_horn',v:1.1},
  ch13_baker:{name:'BAKER',sprite:'ch13_baker',v:.9},ch13_dot:{name:'SHOPKEEPER DOT',sprite:'ch13_dot',v:1.05},ch13_miss:{name:'MISS MARROW',sprite:'ch13_miss',v:1.05},
  ch13_ned:{name:'NED',sprite:'ch13_ned',v:1.4},ch13_ott:{name:'OTTIE',sprite:'ch13_ott',v:1.5},ch13_fig:{name:'FIG',sprite:'ch13_fig',v:1.35},ch13_pet:{name:'MR. PETTIBONE',sprite:'ch13_pet',v:.9},
  ch13_w1:{name:'MAN AT THE BUS STOP',sprite:'ch13_w1',v:.75},ch13_w2:{name:'WOMAN AT THE BUS STOP',sprite:'ch13_w2',v:1.1},ch13_all:{name:'EVERYBODY',v:.95},
  ch13_typ:{name:'???',sprite:'ch13_typ',v:1.15},ch13_typ2:{name:'THE TYPIST',sprite:'ch13_typ',v:1.15},ch13_tin:{name:'A TIN CAN',v:1.05},ch13_doc:{name:'DOC',sprite:'doc',v:.8},ch13_page:{name:'THE PAGE',v:.6},ch13_spare:{name:'PIP (SPARE)',sprite:'ch13_pip',v:.6},
  a_pip:{name:'BUG KID PIP',sprite:'pip',v:1.6},a_wen:{name:'WENDELL',sprite:'old2',v:.7},a_agn:{name:'AGNES',sprite:'old1',v:1},a_plum:{name:'BANDMASTER PLUM',sprite:'man5',v:.8},a_horn:{name:'SECOND TRUMPET',sprite:'musician',v:1.1},a_baker:{name:'BAKER',sprite:'chef',v:.9},
  a_dot:{name:'SHOPKEEPER DOT',sprite:'shopkeep',v:1.05},a_miss:{name:'MISS MARROW',sprite:'woman4',v:1.05},a_ned:{name:'NED',sprite:'kid1',v:1.5},a_ott:{name:'OTTIE',sprite:'kid3',v:1.65},a_fig:{name:'FIG',sprite:'kid4',v:1.4},a_pet:{name:'MR. PETTIBONE',sprite:'pettibone',v:.9},
  a_w1:{name:'MAN AT THE BUS STOP',sprite:'man2',v:.8},a_w2:{name:'WOMAN AT THE BUS STOP',sprite:'woman1',v:1.15},
});

// ── colours. The real ones: drawOver takes them away again ──
const tone=(id,from,o)=>{THEMES[id]=Object.assign({},THEMES[from],o);delete THEMES[id]._r;};
tone('ch13_fine','meadow',{path:'#d8d4cc',pave:'#e2e0dc',road:'#8c9098',planks:'#c8b898',water:'#58a8e0',cliff:['#a8c890','#b0a898'],flower:['#f8d048','#f06070','#f8f8f0','#b080f0'],scatter:0});
tone('ch13_ward','lab',{floor:'#f0f3f5',floor2:'#e2e8ec',rug:'#c4ccd4',wall:['#e8ecf0','#b0bac4']});
tone('ch13_home','home',{floor:'#dcd8d0',floor2:'#e8e4dc',rug:'#b8b4b0',wall:['#eceae6','#a8a49e']});
tone('ch13_away','depot',{floor:'#c89c68',floor2:'#a85858',rug:'#a85858',wall:['#e8c890','#8c6040'],ground:['grass','#86cc5e'],tall:'#3f9f4c',sand:'#f4dc98',water:'#4c9ce8',flower:['#f06070','#f8d048','#f8f8f0','#b080f0'],scatter:1});

// ── the song: Mosswick's tune, with the Hum taken out of it ─
defSong('ch13_fine',{bpm:88,key:'G',vol:1.1,echo:{t:1,fb:.2,lp:2200},
  tracks:{keys:{inst:'soft',vol:.42,verb:.3},box:{inst:'box',vol:.13,pan:.35,verb:.45},pad:{inst:'strings',vol:.07,at:'D3',verb:.3,pat:'x:8'},bass:{inst:'sub',vol:.3,at:'D2',pat:'b:4 5:4'},clock:{kit:1,vol:.16,verb:.2,pat:{i:'x.......o.......'}}},
  A:{bars:8,ch:'G | D/F# | Em7 | Bm7 | C | G/B | Am7 | D7',keys:'G4 - B4 - D5 - . . | D5:3 B4 .:4 | G4 - B4 - . . . . | .:8 | E5 - G5 - E5 - . . | D5:3 . .:4 | A4 - C5 - . . . . | .:8',box:'.:8 *3 | . . . . F#5:4 | .:8 *3 | . . . . D5:4'},
  A2:{like:'A',ch:'G | D/F# | Em7 | Bm7 | C | G/B | D7 | G',keys:'G4 - B4 - D5 - . . | D5:3 B4 .:4 | G4 - B4 - . . . . | .:8 | E5 - G5 - E5 - . . | D5:3 . .:4 | A4 - F#4 - . . . . | G4:6 . .'},
  B:{bars:4,ch:'G | G | Am7 | D7',keys:'.:8 *4',box:'.:8 | D5:8 | .:8 | A4:8'},
  form:['A','A2','B']});

// ══ PROPS ═════════════════════════════════════════════════════
const LEAF=ramp('#6cb058'),WHITE=['#a8acb4','#c4c8ce','#dcdfe3','#eef0f2','#ffffff'],INK='#4a4e5a',WOOD=['#5a4034','#7c5a44','#a07a58','#c49c74','#e4c49c'];
/** Clipped into a perfect ball. They all are. */
thing('ch13_tree',{w:1,h:1,label:'Look',size:[24,42],paint(p){p.rect(10,26,4,13,WOOD[1]);p.rect(10,26,1,13,WOOD[3]);p.rect(13,26,1,13,WOOD[0]);p.rect(6,37,12,3,WHITE[1]);p.rect(6,37,12,1,WHITE[4]);
  p.ell(12,16,11,11,LEAF[1]);p.ell(11.4,15,10,10,LEAF[2]);p.ell(10,12.5,7.6,7.4,LEAF[3]);p.ell(8.5,10.5,4,3.6,LEAF[4]);
  for(let y=6;y<27;y+=3)for(let x=2+(y%2);x<22;x+=4)if(Math.hypot(x-12,y-16)<9.5)p.set(x,y,LEAF[y<14?2:1]);done(p,12,39,8,2);}});
/** The Green Oak, after the council had been. */
thing('ch13_cube',{w:4,h:2,label:'Look',size:[78,88],paint(p){const W=ramp('#7c5a44');p.rect(33,62,12,22,W[2]);p.rect(33,62,3,22,W[3]);p.rect(42,62,3,22,W[1]);p.poly([[29,85],[34,76],[44,76],[49,85]],W[1]);
  p.rect(5,4,68,18,LEAF[3]);p.rect(5,4,68,1,LEAF[4]);p.rect(5,22,68,42,LEAF[2]);p.rect(5,22,68,1,LEAF[4]);p.rect(5,22,2,42,LEAF[3]);p.rect(70,22,3,42,LEAF[1]);p.rect(5,61,68,3,LEAF[1]);
  for(let y=7;y<62;y+=5)for(let x=8+(y%2)*3;x<70;x+=6){const t=y<22;p.set(x,y,LEAF[t?4:3]);p.set(x+1,y,LEAF[t?4:3]);p.set(x+1,y+1,LEAF[t?2:1]);p.set(x+2,y+1,LEAF[t?2:1]);}
  done(p,39,85,30,3);}});
/** Small white signs. o.s = lines of text. o.w = how wide. */
const signW=o=>Math.max(...(o.s||[' ']).map(l=>txtW(l)))+9;
thing('ch13_sign',{w:1,h:1,label:'Read',size:o=>[Math.max(16,signW(o||{})+2),12+(((o||{}).s||[' ']).length*8)+6],paint(p,o){const L=o.s||[' '],W=signW(o),x=(p.w-W)>>1,H=L.length*8+4;p.rect((p.w>>1)-1,H,3,p.h-H-2,o.c?WOOD[1]:WHITE[0]);plate(p,x,1,W,H,o.c?ramp(o.c):WHITE);L.forEach((l,i)=>txt(p,l,p.w>>1,4+i*8,o.c?'#fff8e8':INK));done(p,p.w>>1,p.h-2,5,1.4);}});
/** The board by the Department, and the one at the edge of the village. */
thing('ch13_board',{w:3,h:1,label:'Read',size:[62,46],paint(p,o){for(const x of[8,50]){p.rect(x,20,4,23,WHITE[1]);p.rect(x,20,1,23,WHITE[4]);p.rect(x+3,20,1,23,WHITE[0]);}plate(p,2,3,58,28,WHITE);p.rect(4,5,54,24,'#f8f9fa');
  if(o.n!==undefined){txt(p,'DAYS SINCE',31,8,'#8a8e98');txt(p,String(o.n),31,17,INK,BOLD);}else(o.s||[]).forEach((l,i)=>txt(p,l,31,9+i*9,INK));done(p,31,43,24,2);}});
/** A bench, from behind. */
thing('ch13_bench',{w:2,h:1,label:'Sit',size:[36,26],paint(p){for(const x of[4,29]){p.rect(x,8,3,15,'#6a6e78');p.rect(x,8,1,15,'#9a9ea8');}for(const y of[4,9,14]){p.rect(2,y,32,4,WOOD[3]);p.rect(2,y,32,1,WOOD[4]);p.rect(2,y+3,32,1,WOOD[1]);}done(p,18,23,15,2);}});
/** The wall the bench faces. o.n: 0 whole, 1 cracked, 2 letting the light in, 3 open. */
const CRACKS=[[[70,62],[64,50],[69,42],[58,30],[60,20]],[[70,62],[80,52],[78,44],[90,36],[88,22]],[[64,50],[50,48],[42,38]],[[80,52],[94,54],[104,46]],[[58,30],[48,24],[46,14]]];
thing('ch13_wall',{w:8,h:1,label:'Look',size:[140,84],light:undefined,paint(p,o){const n=o.n||0,W=['#9a9ea8','#c0c4ca','#dadde1','#e8eaec','#f8f9fa'];
  p.rect(4,8,132,72,W[2]);p.rect(4,8,132,1,W[4]);for(let y=16;y<78;y+=9){p.rect(4,y,132,1,W[1]);for(let x=4+((y/9|0)%2)*8;x<136;x+=16)p.rect(x,y-8,1,8,W[1]);}p.rect(4,76,132,4,W[1]);p.rect(2,3,136,6,W[3]);p.rect(2,3,136,1,W[4]);p.rect(2,8,136,1,W[0]);p.rect(4,10,2,68,W[3]);p.rect(133,10,3,68,W[1]);
  if(n>=3){const hole=[[34,79],[30,60],[38,44],[34,28],[50,16],[66,20],[80,13],[98,22],[108,38],[102,54],[110,66],[106,79]];p.poly(hole.map(([x,y])=>[x+(x<70?-2:2),y-(y<60?2:0)]),W[4]);p.clip();
    const q=new Px(140,84);q.poly(hole,'#000000');const S=['#58b0f0','#78c4f4','#a0d8f4','#c8e8f0','#f8ecc8','#fcdca0'];
    for(let y=8;y<80;y++)for(let x=28;x<112;x++){if(!q.get(x,y))continue;let c=S[clamp((y-12)/8|0,0,5)];const d=Math.hypot(x-84,y-36);if(d<7)c='#fff8d8';else if(d<9.5)c='#ffe890';
      if(y>50+Math.sin(x*.09)*5)c='#78b8a0';if(y>56+Math.sin(x*.07+2)*4)c='#78c860';if(y>62+Math.sin(x*.11+4)*3)c=(x+y*2)%7<2?'#f8dc78':'#ecc050';if(y>69+Math.sin(x*.08)*2)c=(x*7+y*3)%11<2?'#a8e070':'#58b050';p.set(x,y,c);}
    for(const[x,y,c]of[[50,72,'#f06070'],[58,75,'#f8f8f0'],[66,71,'#f8d048'],[78,74,'#f06070'],[90,72,'#c088f0'],[98,75,'#f8f8f0'],[44,76,'#f8d048']]){p.rect(x-1,y,3,1,c);p.rect(x,y-1,1,3,c);}
    for(const[x,y,c]of[[52,34,'#f08838'],[62,42,'#f8f8f0'],[74,28,'#f08838'],[94,44,'#80a0f8']]){p.rect(x-2,y-1,2,2,c);p.rect(x+1,y-1,2,2,c);p.set(x,y,'#3a2440');}
    p.unclip();}
  else if(n){for(const l of CRACKS.slice(0,n===1?2:5)){p.path(l.map(([x,y])=>[x+1,y+1]),W[4],1);p.path(l,n===1?'#50545e':'#e89838',1);if(n===2)p.path(l.map(([x,y])=>[x,y-1]),'#fff0a0',1);}}
  done(p,70,80,66,2.4);}});
/** AWAY. A box with a shutter. o.open lets the lamplight out underneath. */
thing('ch13_shed',{w:5,h:3,doorX:2,label:'Look',size:[88,86],paint(p,o){const S=ramp('#b8bec6');p.rect(4,20,80,62,S[2]);for(let x=4;x<84;x+=4){p.rect(x,20,1,62,S[3]);p.rect(x+3,20,1,62,S[1]);}p.rect(2,14,84,8,S[3]);p.rect(2,14,84,1,S[4]);p.rect(2,21,84,1,S[0]);
  p.rect(26,44,36,38,S[0]);p.rect(28,46,32,36,WHITE[2]);for(let y=48;y<80;y+=4){p.rect(28,y,32,1,WHITE[4]);p.rect(28,y+3,32,1,WHITE[0]);}
  if(o.open>1){p.rect(28,46,32,36,'#4a2c28');p.rect(28,46,32,5,WHITE[3]);p.rect(28,51,32,1,WHITE[0]);p.rect(28,52,32,3,'#38201c');p.rect(28,72,32,10,'#a8683c');p.rect(28,72,32,1,'#d89858');p.rect(28,78,32,4,'#e0a860');for(const[x,y,c]of[[33,78,'#d86838'],[47,74,'#58b848'],[54,79,'#f06070'],[40,80,'#f8d048']])p.rect(x,y,3,2,c);}
  else if(o.open){p.rect(28,70,32,12,'#4a2c28');p.rect(28,72,32,10,'#f8b850');p.rect(28,76,32,6,'#fff0a8');}
  plate(p,22,25,44,15,WHITE);txt(p,'AWAY',44,28,INK,BOLD);p.rect(70,50,8,10,WHITE[1]);p.rect(72,53,4,4,'#d85848');done(p,44,82,40,2.4);}});
/** The dandelion. o.k: 0 in flower, 1 gone to seed, 2 blown. */
thing('ch13_dan',{w:1,h:1,solid:false,size:[16,18],paint(p,o){const g=ramp('#58a048');p.curve(8,15,7,11,8,6,g[2]);p.line(8,15,3,13,g[3]);p.line(8,15,13,13,g[2]);p.line(8,15,4,16,g[1]);p.line(8,15,12,16,g[1]);
  if(!o.k){p.ell(8,5,4,3.4,'#e8a020');p.ell(8,4.4,3.4,2.8,'#f8d030');p.ell(7.4,3.8,1.8,1.4,'#fff090');}else if(o.k===1){for(let i=0;i<14;i++){const a=i/14*TAU;p.set(8+Math.cos(a)*4.4,5+Math.sin(a)*4.4,'#ffffff');p.set(8+Math.cos(a)*2.6,5+Math.sin(a)*2.6,'#f0f4f8d0');}p.ell(8,5,1.2,1.2,'#c8b890');}else p.ell(8,5,1.2,1,'#c8b890');p.outline('auto',{k:.5});}});
thing('ch13_barrow',{w:2,h:1,label:'Look',size:[38,28],paint(p){const S=ramp('#a8b0b8');p.poly([[8,8],[32,8],[27,19],[13,19]],S[2]);p.rect(7,7,26,2,S[4]);p.line(13,18,27,18,S[0]);p.line(26,17,37,12,WOOD[2],2);p.rect(24,19,2,6,WOOD[1]);p.ell(12,22,4,4,'#3a3e48');p.ell(12,22,1.8,1.8,'#c8ccd4');done(p,19,25,14,2);}});
thing('ch13_binx',{w:1,h:1,label:'Look',size:[28,18],paint(p){const S=ramp('#8c94a0');p.grect(5,5,17,11,S);p.ell(6,10.5,2.6,5.4,S[0]);p.ell(6,10.5,1.8,4.2,'#30343e');for(const x of[11,15,19])p.rect(x,5,1,11,S[1]);p.ell(24,13,3,2.6,S[3]);done(p,13,16,10,1.8);}});
thing('ch13_puddle',{w:2,h:1,flat:true,solid:false,label:'Look',size:[32,16],paint(p){p.ell(16,8,14,6,'#7cb8dc');p.ell(15,7,11,4.4,'#a0d4ec');p.ell(11,6,4,1.4,'#e0f4fc');p.rect(20,9,4,1,'#e0f4fc');}});
/** A trail: crumbs, one bite, and the line something round leaves in the dew. */
thing('ch13_nib',{w:1,h:1,flat:true,solid:false,label:'Look',variants:3,size:[16,16],paint(p,o,v){for(let i=0;i<5;i++)p.rect(1+i*3,12-((i*(v+1))%3),2,1,'#8a7050');p.ell(8,7,4,3,'#78b850');p.ell(7,6,2.4,1.6,'#a0d870');p.ell(11,5,1.8,1.8,null);p.set(10,8,'#f8d048');p.outline('auto',{k:.5});}});
thing('ch13_easel',{w:2,h:1,label:'Read',size:[40,44],paint(p,o){p.line(8,42,14,4,WOOD[1],2);p.line(32,42,26,4,WOOD[1],2);p.rect(3,6,34,25,WOOD[2]);p.rect(3,6,34,1,WOOD[4]);p.rect(5,8,30,21,'#4a5a58');p.rect(5,8,30,1,'#38464a');p.rect(5,31,30,2,WOOD[3]);
  if(o.k){const c='#f4f8f0';p.ring(20,19,5,6,c);p.line(20,13,20,25,c);for(const y of[15,19,23]){p.line(15,y,10,y-2,c);p.line(25,y,30,y-2,c);}p.line(18,13,15,9,c);p.line(22,13,25,9,c);}
  else{txt(p,'1. SHEEP',20,11,'#e8f0ec');p.rect(9,19,14,1,'#e8f0ec60');p.rect(9,24,10,1,'#e8f0ec40');}done(p,20,42,14,1.8);}});
thing('ch13_urn',{w:2,h:1,label:'Look',size:[38,38],paint(p){p.rect(2,20,34,4,WHITE[3]);p.rect(2,20,34,1,WHITE[4]);p.rect(3,24,32,11,WHITE[2]);for(let x=5;x<34;x+=5)p.rect(x,24,1,11,WHITE[1]);const S=ramp('#b0b8c4');p.grect(5,5,11,15,S,{horiz:true});p.ell(10.5,5,5.5,2,S[4]);p.rect(9,2,3,2,S[1]);p.rect(9,18,3,2,S[0]);for(let i=0;i<4;i++){p.rect(19+i*4,16,3,4,WHITE[4]);p.rect(19+i*4,19,3,1,WHITE[1]);}done(p,19,35,16,2);}});
/** Where all the leaves went. Nothing here has ever rotted, because nobody was there to do it. */
thing('ch13_heap',{w:9,h:4,label:'Look',size:[158,112],paint(p){const C=['#d86838','#e8a030','#c84838','#f0c848','#a85830','#88a840'],r=seeded(41);const mass=[[79,84,74,24],[60,64,50,26],[98,66,46,24],[78,42,38,24],[72,24,20,16]];for(const[x,y,a,b]of mass)p.ell(x,y,a,b,'#7c3c2c');for(const[x,y,a,b]of mass)p.ell(x-1,y-3,a-2,b-2,'#a85030');
  p.clip();for(let i=0;i<950;i++){const x=r()*158,y=2+r()*106,c=ramp(C[r()*6|0]),l=y<46?3:y<80?2:1,k=l+(r()<.4?1:0);p.rect(x,y,3,1,c[k]);p.rect(x+1,y-1,2,1,c[k]);p.set(x+3,y+1,c[Math.max(0,k-2)]);}p.unclip();
  p.rect(108,50,3,14,'#e8e8f0');p.rect(104,48,11,3,'#d84848');for(const[x,y,c]of[[36,70,'#4878c8'],[122,78,'#f8f8f0']]){p.ell(x,y,4,3,c);p.ell(x-1,y-1,1.6,1,'#ffffff');}done(p,79,106,74,4);}});
/** Painted flats, leaning in a row. */
thing('ch13_sky',{w:3,h:1,label:'Look',variants:3,size:[54,62],paint(p,o,v){p.poly([[3,58],[7,4],[51,4],[51,58]],WOOD[1]);const c=[['#68b8f0','#a0d8f8'],['#f8a868','#f8d890'],['#303c78','#5060a8']][v];for(let y=6;y<56;y++)p.rect(9-((y/14)|0),y,41+((y/14)|0),1,y<30?c[0]:c[1]);
  if(v===2){for(const[x,y]of[[16,14],[28,20],[40,12],[22,34],[44,30],[34,44]]){p.set(x,y,'#fff');p.set(x+1,y,'#c0c8f0');}p.ell(36,26,5,5,'#f8f0c8');p.ell(38,25,4,4,c[0]);}else{p.ell(24,26,9,5,'#fff');p.ell(31,28,9,4,'#fff');p.ell(19,29,7,3,'#f0f4f8');if(v===1)p.ell(38,44,5,5,'#fff0b0');}
  plate(p,17,47,28,9,WHITE);txt(p,'SPARE',31,49,INK);done(p,28,58,23,2);}});
/** Shelves with the best things in them. o.k = what. */
thing('ch13_shelf',{w:2,h:1,label:'Look',size:[36,50],paint(p,o){const D=ramp('#8c5a3c');p.rect(1,3,34,45,D[1]);p.rect(1,3,34,2,D[4]);p.rect(1,3,2,45,D[3]);p.rect(33,3,2,45,D[0]);for(const y of[17,31,45]){p.rect(3,y,30,2,D[3]);p.rect(3,y+2,30,1,D[0]);}
  const r=seeded(((o.k||'a').charCodeAt(0))*7),P={choc:['#6c3c28','#8c5030','#d8a050','#e06878'],sound:['#58b8e0','#f0c040','#e06888','#80d080'],smell:['#c890e8','#f0a0b8','#a8d868','#f8d868'],name:['#f0e0b8','#e8d0a0','#f8ecd0','#d8c090'],hum:['#ffe080','#80ffe0','#f0a0ff','#ffd0a0']}[o.k]||['#f0c040'];
  for(const y of[17,31,45])for(let x=4;x<31;x+=5){const c=ramp(P[r()*4|0]),h=6+(r()*4|0);if(o.k==='choc'){p.rect(x,y-h,4,h,c[2]);p.rect(x,y-h,4,2,c[4]);p.rect(x,y-3,4,1,c[1]);}else if(o.k==='name'){p.rect(x,y-7,4,7,c[2]);p.rect(x,y-7,4,1,c[4]);p.rect(x+1,y-4,2,1,'#8a6a50');}else{p.rect(x,y-h,4,h,'#e8f4f8');p.rect(x+1,y-h+2,3,h-2,c[3]);p.rect(x+1,y-h+3,1,h-4,'#ffffff');p.rect(x,y-h-1,4,1,c[1]);}}
  done(p,18,48,16,2);}});
thing('ch13_gram',{w:1,h:1,label:'Listen',size:[30,42],frames:6,fps:4,paint(p){box(p,5,27,20,3,9,ramp('#a8683c'));p.ell(15,27,8,2.4,'#2c2430');p.ell(15,27,2.4,.8,'#d84848');p.curve(23,27,27,20,18,16,'#c89030',2);const g=ramp('#e8b040');p.poly([[19,18],[2,12],[4,2],[14,1]],g[2]);p.ell(6,7,5.4,6.6,g[1]);p.ell(6,7,4.4,5.4,g[3]);p.ell(5.6,7,2.6,3.6,g[0]);done(p,15,39,11,2);},
  live(p,o,f){p.set(15+Math.round(Math.cos(f/6*TAU)*5),27+Math.round(Math.sin(f/6*TAU)*1.4),'#f8f0d8');}});
/** The other end of the string. */
/** The view, in a frame. There's a wall where it used to be. */
thing('ch13_view',{w:5,h:1,solid:false,label:'Look',size:[78,44],oy:-14,paint(p){const W=ramp('#c89030');p.rect(2,3,74,38,W[2]);p.rect(2,3,74,2,W[4]);p.rect(2,3,2,38,W[3]);p.rect(2,39,74,2,W[0]);p.rect(74,3,2,38,W[1]);p.clip();for(let y=6;y<38;y++)p.rect(6,y,66,1,y<11?'#78c0f0':y<16?'#a0d8f8':y<20?'#f8e8b8':'#f0c850');
  p.ell(58,12,4.4,4.4,'#fff4b0');p.ell(22,20,18,6,'#78b060');p.ell(50,21,20,5,'#88c068');p.rect(6,21,66,18,'#f0c850');for(let y=22;y<38;y+=2)for(let x=6+(y%4);x<72;x+=4){p.rect(x,y,2,1,'#d8a030');p.set(x+1,y-1,'#fce890');}p.poly([[34,21],[40,21],[34,29],[46,33],[40,38],[28,38],[36,33],[26,29]],'#58a8e8');p.rect(30,30,6,1,'#c0e8ff');p.rect(18,24,2,5,'#8a5430');p.ball(19,21,5,4.4,'#58a848');p.unclip();p.rect(5,5,68,1,'#7a5018');p.rect(5,5,1,34,'#7a5018');done(p);}});
thing('ch13_duck',{w:1,h:1,variants:1,size:[22,24],frames:4,fps:3,paint(p,o){},live(p,o,f){const y=[0,1,1,0][f],B=ramp(o.v?'#f8f4e8':'#b08050');p.ell(11,21,8,1.6,'#bfe4fa');p.ball(10,16+y,7,4.6,B);p.poly([[3,13+y],[1,10+y],[7,13+y]],B[3]);p.ball(15,9+y,3.8,3.8,o.v?B:ramp('#2f8a5c'));p.rect(18,9+y,4,2,'#f0a030');p.set(16,8+y,'#1c2030');p.ell(9,16+y,3.4,2,B[1]);if(!o.v)p.rect(12,12+y,6,1,'#ffffff');p.outline('auto');}});
thing('ch13_frog',{w:1,h:1,size:[18,18],paint(p){const G=ramp('#58b848');p.ell(4,14,3,1.8,G[1]);p.ell(14,14,3,1.8,G[1]);p.ball(9,11,5.6,4.2,G);p.ball(6,6.6,2.4,2.4,G);p.ball(12,6.6,2.4,2.4,G);p.rect(6,6,1,2,'#1c2030');p.rect(12,6,1,2,'#1c2030');p.rect(6,12,6,1,G[0]);done(p,9,16,6,1.4);}});
defObj('ch13_can',{w:1,h:1,label:'Pick up',size:[22,64],frames:8,fps:5,light:{r:34,c:'#ffd890',a:.7},art(p,o,s,f){const d=Math.round(Math.sin(f/8*TAU)*1.4);p.curve(11,0,11+d*.4,20,11+d,38,'#f0e0b8');p.curve(12,0,12+d*.4,20,12+d,38,'#b09870');const S=ramp('#c8ccd8');p.grect(6+d,38,11,13,S,{horiz:true});p.rect(6+d,43,11,4,'#4878c8');p.rect(6+d,43,11,1,'#80a8e8');p.ell(11.5+d,51,5.4,1.8,'#4a4e58');p.outline('auto',{k:.5});p.behind=true;p.ell(11,61,6,1.6,'#14103240');p.behind=false;}});
thing('ch13_hole',{w:2,h:1,solid:false,label:'Look',size:[30,24],oy:-13,light:{y:-22,r:40,c:'#fff0a0',a:.9},paint(p){const e=[[9,19],[8,14],[11,12],[10,9],[14,7],[17,9],[20,7],[22,11],[21,14],[23,19]];p.poly(e.map(([x,y])=>[x,y-1]),'#6c4430');p.poly(e.map(([x,y])=>[x+(x<15?1:-1),y]),'#fff4b0');p.ell(15,16,3.6,3.2,'#ffffff');for(const[x,y]of[[6,21],[12,22],[19,21],[25,22],[15,20]])p.rect(x,y,2,1,'#e8d0a0');}});
/** One typewriter. One village. */
thing('ch13_desk',{w:4,h:2,label:'Read',size:[74,66],frames:4,fps:6,light:{x:52,y:-44,r:56,c:'#ffd890',a:.9},paint(p){const D=ramp('#9a6440');p.rect(4,34,66,9,D[3]);p.rect(4,34,66,1,D[4]);p.rect(4,43,66,19,D[2]);p.rect(4,43,66,2,D[1]);for(const x of[7,50]){plate(p,x,47,17,12,D);p.rect(x+6,52,5,2,'#e8c060');}p.rect(26,47,22,15,D[0]);
    const S=ramp('#48505c');p.poly([[22,40],[25,28],[45,28],[48,40]],S[2]);p.rect(25,28,20,2,S[4]);for(let y=32;y<39;y+=3)for(let x=26;x<44;x+=3)p.rect(x,y,2,1,'#e8ecf0');p.rect(20,25,30,4,S[1]);p.rect(20,25,30,1,S[3]);
    p.rect(27,4,16,22,'#fffaf0');for(let y=6;y<24;y+=3)p.rect(29,y,7+(y*5)%6,1,'#8a8478');
    for(let i=0;i<5;i++){p.rect(6+(i%2),30-i*2,14,3,'#f4ecd8');p.rect(6+(i%2),32-i*2,14,1,'#c8b898');}p.rect(60,18,2,16,'#c89838');p.poly([[53,19],[57,9],[66,9],[70,19]],'#48a070');p.rect(57,9,9,1,'#a0e0b8');p.rect(54,19,15,2,'#fff4c0');
    p.curve(43,8,62,2,72,26,'#f0e8d4',3);p.rect(69,26,5,36,'#f4ecd8');p.rect(69,26,1,36,'#ffffff');for(let y=30;y<60;y+=4)p.rect(70,y,3,1,'#a89c88');done(p,37,62,33,2.4);},
  live(p,o,f){p.rect(18+f*3,24,3,3,'#e8ecf0');p.rect(33+(f%2)*3,24,2,3,'#c8ccd4');}});
/** What it says over the Department, where there used to be a ladybird. */
const PLAQUE=()=>_plq||(_plq=pxCanvas(60,48,p=>{p.ell(30,17,14,14,'#8a8e98');p.ell(30,17,12.4,12.4,'#fbfbf8');for(let i=0;i<12;i++)p.rect(30+Math.sin(i/12*TAU)*10.4,17-Math.cos(i/12*TAU)*10.4,1,1,'#5a5e68');p.line(30,17,26,20,INK,2);p.line(30,17,33,9,INK);plate(p,4,35,52,11,WHITE);txt(p,'HOSPITAL',30,38,INK);}));let _plq=null;
// indoors
thing('ch13_chart',{w:1,h:1,solid:false,oy:-3,label:'Read',size:[22,28],paint(p){plate(p,1,1,20,26,WHITE);txt(p,'I',11,3,INK,BOLD);txt(p,'AM',11,13,INK);txt(p,'FINE',11,20,INK);}});
/** A white table with nothing on it, or one of something. o.k: 'plate' | 'mugs' */
thing('ch13_table',{w:2,h:1,label:'Look',size:[36,30],paint(p,o){p.rect(1,9,34,8,WHITE[3]);p.rect(1,9,34,1,WHITE[4]);p.rect(1,17,34,3,WHITE[1]);for(const x of[3,30]){p.rect(x,20,3,8,WHITE[1]);p.rect(x,20,1,8,WHITE[3]);}
  if(o.k==='plate'){p.ell(18,12,5,2.4,'#c8ccd2');p.ell(18,11.6,4,1.8,'#ffffff');p.rect(11,9,1,6,'#9aa0aa');p.rect(25,8,3,5,'#d8e8f0');}if(o.k==='mugs')for(const[x,c]of[[9,'#d8604c'],[24,'#e8eaee']]){p.rect(x,6,6,7,c);p.rect(x,6,6,1,'#4a3028');p.rect(x+6,8,2,3,c);p.rect(x+4,7,2,6,'#00000020');p.set(x+2,3,'#ffffffa0');p.set(x+3,1,'#ffffff70');}done(p,18,28,15,1.8);}});
thing('ch13_gap',{w:2,h:2,flat:true,solid:false,label:'Look',size:[32,32],paint(p){p.rect(2,4,28,26,'#ffffff80');p.rect(2,4,28,1,'#c8d0d8');p.rect(2,29,28,1,'#ffffff');}});
thing('ch13_pens',{w:1,h:1,label:'Look',size:[16,30],paint(p){p.rect(2,18,12,10,WHITE[2]);p.rect(2,18,12,1,WHITE[4]);p.rect(3,8,10,11,'#e8f0f4');p.rect(3,8,1,11,'#ffffff');p.rect(12,8,1,11,'#b8c4cc');for(const[x,h]of[[5,8],[7,10],[9,7],[11,9]])p.rect(x,12-h,1,h+4,INK);p.rect(4,12,8,4,'#ffffff');done(p,8,28,6,1.6);}});
thing('ch13_photo',{w:2,h:1,solid:false,oy:-4,label:'Look',size:[34,26],paint(p){plate(p,1,1,32,24,ramp('#c8c4bc'));p.rect(4,4,26,18,'#d8e4d8');p.rect(4,15,26,7,'#a8bca0');p.ell(12,10,3,3.2,'#e8c8a8');p.rect(9,6,6,2,'#a84840');p.rect(9,13,6,7,'#a84840');p.rect(16,13,5,7,'#f0f8fc');p.rect(16,12,5,1,'#98a4ac');p.rect(17,14,1,5,'#ffffff');p.rect(24,5,1,17,'#c0ccc0');}});
thing('ch13_clock',{w:1,h:1,solid:false,oy:-8,label:'Look',size:[18,18],paint(p){p.ell(9,9,8,8,'#8a8e98');p.ell(9,9,6.6,6.6,'#fbfbf8');for(let i=0;i<12;i++)p.set(9+Math.sin(i/12*TAU)*5.6,9-Math.cos(i/12*TAU)*5.6,'#5a5e68');p.line(9,9,7,11,INK);p.line(9,9,11,5,INK);}});
thing('ch13_cal',{w:1,h:1,solid:false,oy:-4,label:'Read',size:[24,26],paint(p){plate(p,1,1,22,24,WHITE);p.rect(2,2,20,5,'#a0a4ac');txt(p,'TODAY',12,10,INK);txt(p,'TODAY',12,17,'#a0a4ac');}});
thing('ch13_books',{w:2,h:1,label:'Look',size:[36,46],paint(p){const D=ramp('#b8b0a4');p.rect(1,2,34,42,D[1]);p.rect(1,2,34,2,D[4]);p.rect(1,2,2,42,D[3]);p.rect(33,2,2,42,D[0]);for(const y of[15,28,41]){p.rect(3,y,30,2,D[3]);for(let x=4;x<32;x+=4){p.rect(x,y-10,3,10,'#d0d2d6');p.rect(x,y-10,1,10,'#eef0f2');p.rect(x,y-7,3,1,'#8a8e98');}}done(p,18,44,16,2);}});
thing('ch13_spud',{w:2,h:1,label:'Look',size:[38,34],paint(p){const D=ramp('#d0ccc4');p.rect(2,14,34,5,D[4]);p.rect(2,19,34,12,D[2]);p.rect(2,19,34,1,D[1]);for(const x of[4,31])p.rect(x,19,3,13,D[1]);p.ell(19,12,8,3,'#ffffff');p.ell(19,12,6,2,'#e4e8ec');p.ell(19,9,5,3.4,'#c8a068');p.ell(18,8,3.4,2,'#e8c890');p.ell(23,7,1.6,1.6,'#fff4d8');done(p,19,32,15,2);}});

// ══ PACKED AWAY ═══════════════════════════════════════════════
const PACK=['party','box','bag','gear','gearOwned','hatching'];
/** Everything you own goes in one box. Safe to call twice, and it survives saving. */
function goUnder(){
  setFlag('noTravel');if(flag('c13_team'))return;const t={};for(const k of PACK)t[k]=G[k];if(G.swarm)t.swarm=G.swarm;G.flags.c13_team=t;
  G.party=[];G.box=[];G.bag={};G.hatching=[];G.repel=0;G.lure=0;delete G.swarm;delete G.companion;G.gear={hat:'none',jacket:'red',pants:'pajama',tool:'backpack'};G.gearOwned={none:1,red:1,pajama:1,backpack:1};World.spawnFollower&&World.player&&World.spawnFollower();
}
/** And out of it again, exactly as it was, plus whatever you picked up down here. */
function rise(){
  const t=G.flags.c13_team;if(!t)return;const bag=G.bag||{},box=G.box||[],mine=G.party||[];for(const k of PACK)if(t[k]!==undefined)G[k]=t[k];if(t.swarm)G.swarm=t.swarm;
  for(const k in bag)G.bag[k]=(G.bag[k]||0)+bag[k];for(const b of mine)(G.party.length<6?G.party:G.box).push(b);G.box.push(...box);delete G.flags.c13_team;
}
const team=()=>(G.flags.c13_team||{party:G.party}).party||[],kingBug=()=>[...team(),...((G.flags.c13_team||G).box||[])].find(b=>b&&b.key==='king'),kingId=()=>{const b=kingBug();return b&&BUGS[b.id]?b.id:'pillbug';};
// The menu, while there is nothing to put in it
const PAGES={party:['BUGS','We looked under *B*.','There is *bread*.'],hotel:['BUG HOTEL','There is no hotel.','Nobody goes anywhere.'],dex:['BUGDEX','Two hundred blank pages.','The *paper* is lovely.'],
  bag:['BAG',()=>flag('c13_tin')?'One piece of string.':'One bag.',()=>flag('c13_tin')?'It is still *warm*.':'It is empty. It is *fine*.'],wardrobe:['WARDROBE','You are dressed.','That is *all* there is to it.'],travel:['MAP','MOSSWICK. That is the whole map.','It goes *around*.']};
const push0=Scenes.push;
Scenes.push=function(name,args){return push0.call(this,flag('c13_team')&&PAGES[name]?'ch13_page':name,flag('c13_team')&&PAGES[name]?{id:name}:args);};
const bye=()=>Input.pressed('a')||Input.pressed('b')||Input.pressed('start')||Input.tap||(typeof Test!=='undefined'&&Test.fast);
Scenes.register('ch13_page',{
  enter(a){this.p=PAGES[a.id]||PAGES.party;},update(){if(this.t>8&&bye()){Input.tap=null;Input.edge={};Sfx('back');Scenes.pop();}},
  draw(){X.fillStyle='#d8dade';X.fillRect(0,0,GW,GH);X.fillStyle='#cfd2d6';for(let y=0;y<GH;y+=24)X.fillRect(0,y,GW,1);cutRect(56,70,368,260,'#b8bcc4',6);cutRect(56,66,368,260,'#fbfbfa',6);X.strokeStyle='#d0d3d8';X.strokeRect(70.5,80.5,339,231);
    const p=this.p,v=x=>typeof x==='function'?x():x;H(p[0],GW/2,124,18,'#8a8e98','center');X.fillStyle='#d0d3d8';X.fillRect(190,142,100,2);p.slice(1).forEach((l,i)=>T(v(l).replace(/\*/g,''),GW/2,200+i*36,24,i?'#4a4e5a':'#7a7e88','center'));
    T('PAGE 1 OF 1',GW/2,302,18,'#a8acb4','center');UI.footer([['b','Close']]);}});

// ══ THE RECOVERY PLAN ═════════════════════════════════════════
// args {n} lines initialled so far, {ink:true} the last one goes on now, {ask:true} and it waits for you to do it, {last:true} unfold the bottom, {back:true} turn it over
const PLAN=['Wake up.','Say hello to somebody.','Have a nice drink.','Go home. Sit down.'],PEN=['It\'s only an initial.','It isn\'t a signature.','There\'s no hurry.','It\'s a nice pen.'];
Scenes.register('ch13_sheet',{modal:true,
  enter(a){this.a=a;this.n=0;this.at=a.ask?0:30;this.no=0;this.nt=0;Sfx('paper');},
  update(){this.n++;this.nt++;const F=typeof Test!=='undefined'&&Test.fast;if(F)this.n+=30;
    if(!this.at){if(F||(this.n>30&&(Input.pressed('a')||Input.tap))){Input.tap=null;Input.edge={};this.at=this.n;this.no=0;Sfx('paper');}else if(Input.pressed('b')||Input.pressed('start')){this.no++;this.nt=0;Sfx('tick');}return;}
    if(this.a.ask&&this.n<this.at+44)return;if(this.a.ink&&!this.a.ask&&this.n===46)Sfx('type');if(this.a.last&&this.n===40)Sfx('paper');if(this.n>(this.a.last?80:70)&&bye()){Input.tap=null;Input.edge={};Scenes.pop();}},
  draw(){const a=this.a,n=this.n,k=ease.out(clamp(n/22,0,1)),g=X;g.fillStyle=`rgba(40,44,56,${k*.55})`;g.fillRect(0,0,GW,GH);g.save();g.translate(0,(1-k)*70);g.globalAlpha=k;
    const fold=a.last?clamp((n-34)/22,0,1):0,h=a.back?330:270+Math.round(ease.out(fold)*62),x=80,y=34,w=320;g.fillStyle='rgba(20,22,34,.35)';g.fillRect(x+5,y+7,w,h);g.fillStyle='#fdfdfb';g.fillRect(x,y,w,h);g.fillStyle='#e8eaee';g.fillRect(x,y+h-4,w,4);
    if(a.back){this.form(x,y,w,h,n);}
    else{H('RECOVERY PLAN',x+w/2,y+38,15,'#5a5e6a','center');T('Just an initial, wherever it\'s dotted.',x+w/2,y+62,18,'#9a9ea8','center');
      PLAN.forEach((l,i)=>{const yy=y+104+i*40;T((i+1)+'.',x+26,yy,22,'#9a9ea8');T(l,x+48,yy,22,'#4a4e5a');for(let q=0;q<9;q++){g.fillStyle='#b0b4bc';g.fillRect(x+238+q*6,yy+2,3,2);}
        if(i<a.n){const on=!(a.ink&&i===a.n-1)?1:this.at?clamp((n-this.at-4)/18,0,1):0;if(!this.at&&i===a.n-1&&n%50<30){g.fillStyle='#f8d048';g.fillRect(x+230,yy-24,64,3);g.fillRect(x+230,yy+8,64,3);}if(on>0)this.mark(x+262,yy,on,i);}});
      if(a.last&&fold>0){g.save();g.beginPath();g.rect(x,y+270,w,h-270);g.clip();g.fillStyle='rgba(120,126,140,.18)';g.fillRect(x,y+270,w,3);T('5.',x+26,y+304,22,'#9a9ea8');T('Stay.',x+48,y+304,22,'#4a4e5a');for(let q=0;q<9;q++){g.fillStyle='#b0b4bc';g.fillRect(x+238+q*6,y+306,3,2);}g.restore();}
      else if(!a.last){g.fillStyle='#eceef1';g.beginPath();g.moveTo(x,y+h);g.lineTo(x+w,y+h);g.lineTo(x+w,y+h-14);g.lineTo(x,y+h-10);g.fill();g.fillStyle='#d4d7dc';g.fillRect(x,y+h-14,w,2);}}
    if(!this.at&&this.no&&this.nt<130)T(PEN[(this.no-1)%PEN.length],x+w/2,y+h+30,22,'#ffffff','center');g.restore();if(!this.at)UI.footer([['a','Initial it']]);else if(n>70&&n>=this.at+44)UI.footer([['a','Put it down']]);},
  mark(x,y,on,i){const g=X,c=(G.name||'Y')[0].toUpperCase();g.save();g.translate(x,y-4);g.rotate(-.12+i*.07);g.globalAlpha*=on;T(c,0,6,34,'#2c4a9c','center','bold');g.fillStyle='#2c4a9c';g.fillRect(-14,10,Math.round(28*on),2);g.restore();},
  form(x,y,w,h,n){const g=X,I='#3a3e4a';g.fillStyle=I;g.fillRect(x+14,y+14,w-28,2);g.fillRect(x+14,y+h-20,w-28,2);H('FORM 1-A',x+w/2,y+46,18,I,'center');T('RETURN TO SENDER. PAGE 2 OF 2.',x+w/2,y+72,18,'#6a6e7a','center');
    ['THE CUSTOMER HAS BEEN SHOWN A NICE TIME.','THE CUSTOMER DOES NOT REQUIRE:','A PLANET. EVERYTHING ON IT. A PILLBUG.','THE CUSTOMER IS FINE.'].forEach((l,i)=>T(l,x+22,y+108+i*28,18,i===3?'#b83c34':I));
    T('INITIALED, FOUR TIMES, ON THE FRONT:',x+22,y+238,18,'#6a6e7a');for(let i=0;i<4;i++){g.fillStyle='#b0b4bc';g.fillRect(x+30+i*70,y+294,50,2);if(n>30+i*9)this.mark(x+55+i*70,y+290,1,i);}},
});

// ══ THE LIGHT ═════════════════════════════════════════════════
// An eye test. Follow the pen light, only the light. Something small goes along the edge of the desk. Pops {saw}
const ROLL=[],rollArt=i=>ROLL[i=((i%12)+12)%12]||(ROLL[i]=pxCanvas(20,20,p=>{const a=i/12*TAU,hx=10+Math.cos(a)*5,hy=10+Math.sin(a)*5;p.ball(10,10,8,8,ramp('#7088a8'));p.clip();for(let q=0;q<7;q++){const b=a+Math.PI+(q-3)*.52;p.line(hx,hy,10+Math.cos(b)*10,10+Math.sin(b)*10,'#3c4a66');}p.ell(hx,hy,1.6,1.6,'#a8bcd4');p.unclip();p.outline('auto');}));
let _pen=null,_fog=null;const penArt=()=>_pen||(_pen=pxCanvas(34,54,p=>{const S=ramp('#f2ceae'),W=ramp('#eef0f4');p.rect(15,8,5,20,'#c8ced8');p.rect(15,8,1,20,'#ffffff');p.rect(19,8,1,20,'#8a92a0');p.ell(17,7,4.6,4.6,'#f8e8a0');p.ell(17,7,3,3,'#ffffff');
  p.grect(7,38,20,16,W);p.rect(6,37,22,4,W[3]);p.rect(6,40,22,1,W[1]);p.ball(17,29,9,8,S);for(const y of[25,29,33]){p.rect(9,y,12,3,S[3]);p.rect(9,y+3,12,1,S[1]);}p.ell(22,24,3,4,S[3]);p.outline('auto');}));
Scenes.register('ch13_eyes',{
  enter(){this.x=240;this.y=170;this.f=0;this.saw=0;this.on=0;this.look=0;this.say='Look at the light. Just your eyes.';this.st=0;this.kx=520;this.moved=0;},
  line(t){this.say=t;this.st=this.f;Sfx('blip',{r:.86});},
  light(){const f=this.f;return[240+Math.sin(f*.0175)*156,176+Math.sin(f*.031)*30];},
  update(){
    const f=++this.f;if(typeof Test!=='undefined'&&Test.fast){if(f>4)Scenes.pop({saw:f%2===1});return;}
    const v=5.2;for(const[d,dx,dy]of[['left',-1,0],['right',1,0],['up',0,-1],['down',0,1]])if(Input.held(d)){this.x+=dx*v;this.y+=dy*v;this.moved=1;}
    if(Input.hold){this.x+=(Input.hold.x-this.x)*.16;this.y+=(Input.hold.y-this.y)*.16;this.moved=1;}else if(Input.tap){this.x=Input.tap.x;this.y=Input.tap.y;this.moved=1;}
    this.x=clamp(this.x,30,GW-30);this.y=clamp(this.y,40,316);const[lx,ly]=this.light(),near=Math.hypot(this.x-lx,this.y-ly)<84;if(near)this.on++;
    // he comes along the edge of the desk, stops in the middle, has a look at you, and goes
    if(f>330){this.kx=f<440?lerp(520,240,(f-330)/110):f<560?240:lerp(240,-60,(f-560)/110);if((f<440||f>560)&&f%22===0&&f<670)Sfx('step',{v:.35,r:1.5});}
    if(f>345&&f<665&&Math.hypot(this.x-this.kx,this.y-300)<78&&++this.look===12){this.saw=1;Sfx('emote');}
    if(f===170)this.line(near?'That\'s it. *Lovely*.':'This one. The *light*.');if(f===330)Sfx('roll',{v:.35});if(f===560)Sfx('roll',{v:.35});
    if(this.saw===1&&this.look>40){this.saw=2;this.line('Not down there. The *light*, please.');}if(this.saw)this.look++;
    if(f===700)this.line(this.saw?'We\'ll call that a *pass*.':'Perfect. Nothing wrong with *those*.');
    if(f>730&&(bye()||f>880)){Input.tap=null;Input.edge={};Scenes.pop({saw:!!this.saw});}
  },
  draw(){
    const g=X,f=this.f,[lx,ly]=this.light();g.fillStyle='#ccd2da';g.fillRect(0,0,GW,GH);g.fillStyle='#d6dbe2';for(let y=0;y<300;y+=48)g.fillRect(0,y,GW,2);g.imageSmoothingEnabled=false;
    g.drawImage(Chars.portrait('doctor_human',{blink:f%170>162}),108,36,264,264);
    g.fillStyle='#fafbfc';g.fillRect(0,292,GW,GH);g.fillStyle='#ffffff';g.fillRect(0,292,GW,4);g.fillStyle='#dfe3e9';g.fillRect(0,322,GW,GH);g.fillStyle='#c4cad4';g.fillRect(0,322,GW,3);
    // King, if it's him
    if(f>330&&f<675){const still=f>=440&&f<560,q=f-440,x=Math.round(this.kx);g.fillStyle='rgba(60,70,90,.28)';g.beginPath();g.ellipse(x,314,22,5,0,0,7);g.fill();
      if(still&&q>12&&q<108){const im=BugArt.mini(kingId(),'left',(f>>4)&1),hop=this.saw&&this.look<34?Math.abs(Math.sin(this.look*.3))*14:0;g.drawImage(im,x-32,314-60-hop,64,64);}else g.drawImage(rollArt(-Math.floor(this.kx/13)),x-30,314-56,60,60);}
    // the pen
    const im=penArt();for(let i=4;i;i--){g.globalAlpha=.14;g.fillStyle='#fff4b0';g.beginPath();g.arc(lx,ly,14*i+Math.sin(f*.1)*2,0,7);g.fill();}g.globalAlpha=1;g.drawImage(im,Math.round(lx-51),Math.round(ly-21),102,162);
    // everything you aren't looking at
    const F=_fog||(_fog=makeCanvas(GW/2,GH/2)),q=F.getContext('2d');q.globalCompositeOperation='source-over';q.clearRect(0,0,GW/2,GH/2);q.fillStyle='#dde1e7';q.fillRect(0,0,GW/2,GH/2);q.globalCompositeOperation='destination-out';for(const[r,a]of[[74,.35],[64,.45],[54,.6],[46,1]]){q.globalAlpha=a;q.beginPath();q.arc(this.x/2,this.y/2,r,0,7);q.fill();}q.globalAlpha=1;
    g.globalAlpha=.9*ease.out(clamp(f/40,0,1));g.drawImage(F,0,0,GW,GH);g.globalAlpha=1;
    // what he says
    UI.panel(8,GH-88,GW-16,80,'box');const nw=textW('DR. MARSHALL',18,'bold')+24;cutRect(22,GH-101,nw,24,'#262a3c',4);T('DR. MARSHALL',22+nw/2,GH-83,18,'#fff','center','bold');Dialog.rich([this.say],30,GH-46,Math.floor((f-this.st)*1.2),f);
    if(!this.moved&&f>50&&(f>>4)%4)T(Input.mode==='touch'?'Slide a finger to look around':Input.mode==='pad'?'Stick or d-pad to look around':'Arrow keys look around',GW/2,24,20,'#4a4e5a','center');
  }});

// ══ THE BLOTS ═════════════════════════════════════════════════
const blots=[],blotArt=i=>blots[i]||(blots[i]=pxCanvas(120,88,p=>{const c='#23242e',m='#4a4c5a',r=seeded(i*17+3);
  if(i===0){p.ell(36,28,22,17,c);p.ell(24,20,12,9,c);p.ell(40,58,15,15,c);p.ell(34,68,8,9,c);p.poly([[48,34],[60,30],[60,64],[50,56]],c);p.ell(59,42,3,22,c);p.curve(58,22,52,8,44,6,c,2);p.ell(43,6,2.4,2.4,c);p.ell(32,28,8,6,m);p.ell(40,58,5,6,m);}
  if(i===1){p.ell(58,56,13,22,c);p.ell(56,32,12,9,c);p.ell(56,21,8,5,c);p.curve(54,20,34,18,38,2,c,4);p.line(38,8,45,11,c,3);p.curve(48,38,32,34,26,22,c,3);p.curve(46,54,30,54,18,46,c,3);p.curve(48,68,34,72,26,84,c,3);p.ell(52,56,5,14,m);}
  if(i===2){p.ell(59,46,20,14,c);p.ell(52,46,16,13,c);for(let q=0;q<7;q++){p.line(56-q*3,56,52-q*4,63+(q%2),c,2);p.curve(58-q*3,34,56-q*3,46,57-q*3,58,m,1);}p.curve(44,38,34,32,30,34,c,2);p.poly([[50,30],[50,21],[54,26],[60,19],[60,30]],c);}
  for(let q=0;q<26;q++){const x=6+r()*52,y=6+r()*76,s=r()*1.6+.3;p.ell(x,y,s,s,c);}p.mirror(59.5);}));
Scenes.register('ch13_blot',{enter(a){this.i=a.i;Sfx('paper');},update(){},
  draw(){X.fillStyle='#e4e7ea';X.fillRect(0,0,GW,GH);X.fillStyle='#d8dce0';X.fillRect(0,250,GW,GH);X.fillStyle='#c8ccd2';X.fillRect(0,250,GW,3);const k=ease.out(clamp(this.t/16,0,1)),y=22+(1-k)*-40;X.globalAlpha=k;X.fillStyle='rgba(60,66,80,.25)';X.fillRect(96,y+8,296,236);X.fillStyle='#fdfdfa';X.fillRect(90,y,300,236);X.fillStyle='#eceef0';X.fillRect(90,y+232,300,4);X.fillRect(239,y,1,236);
    X.imageSmoothingEnabled=false;const im=blotArt(this.i);X.drawImage(im,120,y+28,240,176);T((this.i+1)+' of 3',378,y+224,18,'#a8acb4','right');X.globalAlpha=1;}});

// ══ YOUR TURN TO TYPE ═════════════════════════════════════════
// The village machine. Stays up under the questions; type(i,text) has the player hammer line i in.
const LEAD=['THE WEATHER IS ','THE HOUSE HAS ','PIP: '],WX=['RAINING BUNS.','SNOWING UPWARD.','RAINING FROGS.'],HS=['A HAT ON.','SIX LEGS.','A MUSTACHE.'],PIPS=["I'M EIGHT!","SOMETHING'S WRONG!",'MY FAVORITE ANIMAL IS A BEETLE!'];
let _mach=null;const KEYAT=(r,i)=>[45+i*16+r*5,47+r*13],machArt=()=>_mach||(_mach=pxCanvas(240,96,p=>{
  const C=ramp('#4a8a78'),M=ramp('#8890a0');p.grect(20,6,200,11,ramp('#3a3e4c'));p.rect(20,8,200,2,'#6a7088');for(const x of[10,220]){p.grect(x,3,11,17,M,{horiz:true});for(let y=5;y<19;y+=3)p.rect(x,y,11,1,M[1]);}
  p.poly([[34,16],[206,16],[226,40],[232,94],[8,94],[14,40]],C[2]);p.poly([[34,16],[206,16],[212,24],[28,24]],C[3]);p.rect(34,16,172,1,C[4]);p.poly([[14,40],[226,40],[227,43],[13,43]],C[1]);p.rect(8,90,224,4,C[1]);
  p.poly([[92,18],[148,18],[140,36],[100,36]],'#22303a');for(let i=0;i<13;i++)p.line(97+i*3.8,19,106+i*2.3,35,i%2?'#c8ccd8':'#7a8090');p.ell(50,31,9,5,C[1]);p.ell(50,30.4,8,4,'#f0e4c0');p.rect(45,30,10,1,C[1]);p.ell(190,31,6,5,'#c84848');p.ell(189,29.6,3,1.6,'#f09090');
  for(let r=0;r<3;r++)for(let i=0;i<10;i++){const[x,y]=KEYAT(r,i);p.ell(x,y+2,6,5,'#1c3a34');p.ell(x,y,6,5,'#c8b890');p.ell(x,y,5,4,'#f8f0dc');p.rect(x-1,y-2,3,3,'#5a5468');}p.rect(76,83,92,6,'#1c3a34');p.rect(76,81,92,6,'#f8f0dc');p.rect(76,86,92,1,'#c8b890');p.outline('auto');}));
Scenes.register('ch13_type',{
  enter(){this.L=[null,null,null];this.i=-1;this.txt='';this.n=0;this.res=null;this.k=0;this.hit=0;this.end=0;this.idle=0;this.dx=0;Sfx('paper');},
  type(i,txt){this.i=i;this.txt=txt;this.n=0;this.end=0;this.idle=0;this.L[i]='';return new Promise(r=>this.res=r);},
  update(){
    if(this.k>0)this.k--;const len=this.txt.length;this.dx+=((this.res?lerp(26,-26,len?this.n/len:0):0)-this.dx)*.3;if(!this.res||Dialog.active)return;const F=typeof Test!=='undefined'&&Test.fast;
    if(this.n<len){let h=0;if(F)h=99;else if(Input.pressed('a')||Input.pressed('b')||Input.tap||['up','down','left','right'].some(d=>Input.pressed(d))){h=Math.max(2,Math.ceil(len/8));Input.tap=null;Input.edge={};}else if(++this.idle>13)h=1;
      if(h){this.idle=0;this.n=Math.min(len,this.n+h);this.k=6;this.hit=(this.hit*7+11)%30;this.L[this.i]=this.txt.slice(0,this.n);Sfx('type',{r:.9+(this.hit%7)*.04});if(this.n>=len)Sfx('chime');}}
    else if(++this.end>(F?1:52)){const r=this.res;this.res=null;r();}
  },
  draw(){
    const g=X,t=this.t,ink='#33303c';g.fillStyle='#6a4634';g.fillRect(0,0,GW,GH);g.fillStyle='#7c5440';for(let y=0;y<GH;y+=54)g.fillRect(0,y,GW,50);g.fillStyle='#8c6048';for(let y=0;y<GH;y+=54)g.fillRect(0,y,GW,2);
    for(let i=4;i;i--){g.globalAlpha=.07;g.fillStyle='#ffe0a0';g.beginPath();g.arc(400,20,70*i,0,TAU);g.fill();}g.globalAlpha=1;
    const k=ease.out(clamp(t/18,0,1)),x=Math.round(52+this.dx),y=Math.round(6+(1-k)*170);g.fillStyle='rgba(30,16,20,.3)';g.fillRect(x+7,y+7,376,250);g.fillStyle='#fffaf0';g.fillRect(x,y,376,250);g.fillStyle='#efe4cc';g.fillRect(x,y,2,250);g.fillRect(x+374,y,2,250);
    T('PAGE FORTY-ONE.  MOSSWICK.  EVENING.',x+20,y+30,18,'#a09a90');for(let i=0;i<3;i++){const yy=y+64+i*32,L=this.L[i],w=textW(LEAD[i],22);T(LEAD[i],x+20,yy,22,ink);if(L===null){g.fillStyle='#c8bca4';for(let q=0;q<20;q++)g.fillRect(x+20+w+q*8,yy+1,5,2);}else{T(L,x+20+w,yy,i===2?20:22,'#c8372c');if(this.res&&i===this.i&&this.n<this.txt.length&&(t>>3)&1){g.fillStyle='#c8372c';g.fillRect(x+22+w+textW(L,i===2?20:22),yy-15,9,17);}}}
    g.imageSmoothingEnabled=false;const my=240+(this.k>3?2:0),im=machArt();g.drawImage(im,0,my,480,192);
    if(this.k>0){g.strokeStyle='#e8ecf4';g.lineWidth=4;g.beginPath();g.moveTo(240+(this.hit%13-6)*4,my+66);g.lineTo(240,my-14);g.stroke();const[kx,ky]=KEYAT(this.hit/10|0,this.hit%10);g.fillStyle='#f8d048';g.beginPath();g.ellipse(kx*2,ky*2+my+3,11,9,0,0,TAU);g.fill();g.fillStyle='#5a5468';g.fillRect(kx*2-3,ky*2+my-1,6,6);}
    if(this.res&&this.n<this.txt.length){const s='Hammer the keys!';if((t>>4)%4){UI.panel(150,GH-46,180,38,'dark');T(s,240,GH-21,20,'#fff','center');}}
  }});
const DROP=[],dropArt=k=>DROP[k]||(DROP[k]=pxCanvas(k===2?7:15,k===2?7:13,p=>{
  if(k===1){p.ball(7,7,5.4,4,ramp('#d08838'));p.ell(5.6,5,2.4,1.2,'#f8d890');p.line(6,8,10,6,'#8a4c20');p.outline('auto');}
  if(k===2){p.rect(3,0,1,7,'#ffffff');p.rect(0,3,7,1,'#ffffff');p.rect(2,2,3,3,'#ffffff');p.outline('#7aa8e0');}
  if(k===3){const G=ramp('#58b848');p.ell(3,10,3,1.6,G[1]);p.ell(12,10,3,1.6,G[1]);p.ball(7.5,8,4.8,3.4,G);p.ball(5,4.6,1.9,1.9,G);p.ball(10,4.6,1.9,1.9,G);p.set(5,4,'#1c2030');p.set(10,4,'#1c2030');p.rect(6,9,4,1,G[0]);p.outline('auto');}}));
/** Tonight's weather, as typed. It goes over the wash: nobody told it to be grey. */
function falling(g,cx,cy,t){
  const k=G.flags.c13_wx;if(!k)return;const ox=Math.floor(cx),oy=Math.floor(cy),W=VW+40,H=VH+40,wr=(v,m)=>((v%m)+m)%m,im=dropArt(k);
  if(k===2){for(let i=0;i<64;i++){const h=hash2(i,3,7);g.globalAlpha=.6+h*.4;const s=h>.6?7:h>.3?5:3;g.drawImage(im,Math.round(wr(i*83+Math.sin(t*.02+i)*10-ox,W)-20+ox),Math.round(wr(i*59-t*(.35+h*.5)-oy,H)-20+oy),s,s);}g.globalAlpha=1;return;}
  for(let i=0;i<20;i++){const q=t+i*31,c=Math.floor(q/330),p=q%330,sx=wr(hash2(i,c,5)*W*3-ox,W)-20+ox,sy=wr(hash2(i,c,9)*H*3-oy,H)-20+oy;let x=sx,z=0,a=1;
    if(p<64)z=(1-(p/64)**2)*180;else if(p<84)z=Math.sin((p-64)/20*Math.PI)*7;else if(k===3&&p>130){const h=p-130;x+=(i%2?1:-1)*h*.34;z=Math.abs(Math.sin(h*.13))*9;}if(p>300)a=(330-p)/30;
    g.globalAlpha=a*.25;g.fillStyle='#1c2030';g.beginPath();g.ellipse(x+7,sy+11,p<64?2+p/20:5,2,0,0,TAU);g.fill();g.globalAlpha=a;g.drawImage(im,Math.round(x),Math.round(sy-z));}
  g.globalAlpha=1;
}
/** What you typed about the house. */
defObj('ch13_onhouse',{w:5,h:3,solid:false,size:[150,132],frames:8,fps:6,art(p,o,s,f){const u=Math.sin(f/8*TAU);
  if(o.k===1){const R=ramp('#e05848'),Y=ramp('#f8d048'),b=Math.round(u);p.gpoly([[46,36+b],[104,36+b],[82,4+b],[76,0+b]],R,{from:[50,6],to:[104,36]});p.clip();for(const[x,y]of[[62,28],[78,20],[90,30],[74,9]])p.ell(x,y+b,3.4,3,Y[3]);p.unclip();p.grect(40,34+b,70,8,Y);p.ball(78,3+b,5,5,ramp('#ffffff'));p.outline('auto');}
  if(o.k===2){const L='#6a3428',H='#d88858';for(const[sd,n]of[[-1,0],[-1,1],[-1,2],[1,0],[1,1],[1,2]]){const w=Math.round(Math.sin(f/8*TAU+n*2+(sd>0?1:0))*2.4),x0=sd<0?32:118,y0=94+n*9,x1=x0+sd*(13+n),y1=y0-13-w+n*2,x2=x0+sd*(22+n*2),y2=122+(n-2)*3-Math.max(0,w);p.path([[x0,y0],[x1,y1],[x2,y2]],L,5);p.path([[x0,y0-1],[x1,y1-1],[x2,y2-1]],H,2);p.rect(x2-3,y2,6,3,L);}for(const sd of[-1,1]){p.curve(75+sd*12,26,75+sd*20,2,75+sd*(34+u),8,L,3);p.ball(75+sd*(34+u),8,3.4,3.4,ramp('#d88858'));}p.outline('auto');}
  if(o.k===3){const B=ramp('#6c4430'),y=90+Math.round(u*.8);for(const sd of[-1,1]){p.poly([[75,y-5],[75+sd*14,y-7],[75+sd*28,y],[75+sd*38,y-7],[75+sd*34,y+5],[75+sd*20,y+8],[75+sd*6,y+5],[75,y+2]],B[2]);p.curve(75+sd*6,y-3,75+sd*20,y-4,75+sd*30,y+2,B[4],1);p.curve(75+sd*5,y+1,75+sd*18,y+4,75+sd*30,y+3,B[1],1);}p.outline('auto');}}});

// ══ TAKING THE COLOUR OUT ═════════════════════════════════════
const WASH={c:null,king:0,me:0,seen:null};
/** Drain the picture by k, except inside the round pockets [x,y,r]. */
function wash(g,cx,cy,k,pockets=[]){
  if(k<=.01)return;const c=WASH.c||(WASH.c=makeCanvas(VW+2,VH+2)),q=c.getContext('2d');q.globalCompositeOperation='source-over';q.clearRect(0,0,VW+2,VH+2);q.fillStyle='#d4d8e0';q.fillRect(0,0,VW+2,VH+2);q.globalCompositeOperation='destination-out';
  const ox=Math.floor(cx),oy=Math.floor(cy);for(const[x,y,r]of pockets){if(r<1)continue;for(const[f,a]of[[1,.45],[.88,.6],[.76,1]]){q.globalAlpha=a;q.fillStyle='#000';q.beginPath();q.arc(Math.round(x-ox),Math.round(y-oy),r*f,0,TAU);q.fill();}}q.globalAlpha=1;
  g.save();g.globalAlpha=k;g.globalCompositeOperation='saturation';g.drawImage(c,ox,oy);g.globalAlpha=k*.16;g.globalCompositeOperation='source-over';g.drawImage(c,ox,oy);g.restore();
}
const pocketsHere=()=>{const a=[];for(const o of World.objs)if(o.o.warm)a.push([o.x*TS+o.w*8,o.y*TS+(o.h*16-8)-(o.o.up||0),o.o.warm+Math.sin(World.t*.05+o.x)*1.2]);return a;};

// ══ THE LAY OF THE LAND ═══════════════════════════════════════
/*ROWS*/
const R13={
 village:[
  'TTTTTTTTTTTTTTTTTTTTTTTTTTTT--TTTTTTTTTT~~~TTTTTTTTTTTTTTTTT',
  'TTTTTTTTTTTTTTTTTTTTTTTTTTTT--TTTTTTTTTT~~~TTTTTTTTTTTTTTTTT',
  'TTTT......................^.--........h.~~~.h.............TT',
  'TTTT......................^.--........h.~~~.hhhhhhhhhhhhhhTT',
  'TTTT......................^Y--Y..Y..Y.h.~~~.h.............TT',
  'TTTT......................^.--........h.~~~.h.Y..Y..Y..Y..TT',
  'TTTT..............--------^.--........h.~~~.h.............TT',
  'TTTT..............--------^Y--Y.......h.~~~.h.............TT',
  'TTTT.....-----------------^.--........h.~~~.h.........Y.Y.TT',
  'TTTT.........--...........^.--........h.~~~.h.............TT',
  'TTTT.........--...........^Y--Y.......h.~~~.h..-----......TT',
  'TT^^^^^^^^^^^--^^^^^^^^^^^^.--..........~~~.h..-----......TT',
  'TT...........--.............--.--------.~~~.h.....--......TT',
  'TThhhhhhhhhhh--.hhhhhhhhhhh.--.-------..~~~.h.....--.hhhhhTT',
  'TT...........--.............--.-------..~~~.h.....--......TT',
  'TT...........--.............--.-------..~~~.h.....--......TT',
  'TT...........--............Y--Y-------..~~~.h.....--......TT',
  'TT...........--.............--.....-....~~~.h.....--......TT',
  'TT...........--.............--.....-....~~~.h.....--......TT',
  '----------------------------------------bbb-----------------',
  '----------------------------------------bbb-----------------',
  '----------------------------------------bbb-----------------',
  'hh.............--...................--..~~~............--.hh',
  'hh.............--...................--..~~~............--.hh',
  'TT.............--.hhhhhhhh..hhhhhhh.--..~~~............--YTT',
  'TT.............--.h...............h.--Y.~~~............--.TT',
  'TT.............--.h...............h.--..~~~............--.TT',
  'TT.............--.h...............h.--..~~~~~~~~~~~~~~.--.TT',
  'TT.............--.h...............h.--Y.~~~~~~~~~~~~~~.--YTT',
  'TT....-----------.h...............h.--..~~~~~~~~~~~~~~.--.TT',
  'TT....-----------.h...............h.--..~~~~~~~~~~~~~~.--.TT',
  'TT.............--.h...............h.--Y.~~~~~~~~~~~~~~.--.TT',
  'TT.rrrrrrrrrrr.--.h...............h.--..~~~~~~~~~~~~~~.--YTT',
  'TT.rrrrrrrrrrr.--.h...............h.--..~~~~~~~~~~~~~~.--.TT',
  'TT.rrrrrrrrrrr.--.h...............h.--Y.~~~~~~~~~~~~~~.--.TT',
  'TT.rrrrrrrrrrr.--.hhhhhhhhhhhhhhhhh.--..~~~~~~~~~~~~~~.--.TT',
  'TT.rrrrrrrrrrr.--...................--.................--YTT',
  'TT.rrrrrrrrrrr.------------------------------------------.TT',
  'TT.............------------------------------------------.TT',
  'TT........................................................TT',
  'TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT',
  'TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT',
 ],
 ward:[
  '####################',
  '####################',
  '#__________________#',
  '#__________________#',
  '#__________________#',
  '#__________________#',
  '#______""""""""____#',
  '#______""""""""____#',
  '#______""""""""____#',
  '#__________________#',
  '#__________________#',
  '#__________________#',
  '#########cc#########',
 ],
 house:[
  '##############',
  '##############',
  '#____________#',
  '#____________#',
  '#____________#',
  '#____""""____#',
  '#____""""____#',
  '#____""""____#',
  '#____________#',
  '#____________#',
  '######cc######',
 ],
 away:[
  '########################################',
  '########################################',
  '#_________________""""_________________#',
  '#_________________""""_________________#',
  '#_________________""""_________________#',
  '#_________________""""_________________#',
  '#_________________""""_________________#',
  '#_________________""""_________________#',
  '#_________________""""_________________#',
  '#_________________""""_________________#',
  '#_________________""""_______sssss_____#',
  '#_________________""""______sssssss____#',
  '#_________________""""_______sssss_____#',
  '#_""""""""""""""""""""""""""""""""""""_#',
  '#_""""""""""""""""""""""""""""""""""""_#',
  '#_""""""""""""""""""""""""""""""""""""_#',
  '#_________________""""_________________#',
  '#_________________""""_.******.........#',
  '#_________________""""_******..........#',
  '#_________________""""_.******.........#',
  '#_________________""""_****..........**#',
  '#____________...._""""__............***#',
  '#___________......""""_....~~~~~.......#',
  '#___________......""""_..~~~~~~~~......#',
  '#___________**..**""""_..~~~~~~~~.****.#',
  '#____________...._""""__..~~~~~..******#',
  '#_________________""""___..............#',
  '###################cc###################',
 ],
};
/*END*/

// ══ QUESTS ════════════════════════════════════════════════════
const ACTS=['bin','lawn','puddle','easel','well','dan','urn','pip'],SPOT={bin:[31,22],lawn:[26,24],puddle:[38,22],easel:[33,13],well:[13,28],dan:[22,22],urn:[12,19],pip:[20,20]};
const N=()=>ACTS.filter(a=>flag('c13_u_'+a)).length,UNT=4;
/** The nearest thing nobody has been untidy with yet. */
const nextAct=()=>{const p=World.player||{x:49,y:12};let b=null,d=1e9;for(const a of ACTS){if(flag('c13_u_'+a))continue;const[x,y]=SPOT[a],q=Math.abs(x-p.x)+Math.abs(y-p.y);if(q<d){d=q;b=a;}}return b||'bin';};
const actAt=()=>{const a=nextAct();return a==='lawn'?SPOT.lawn:a==='pip'?'ch13_pip':a==='dan'?'ch13_agn':a==='urn'?'ch13_baker':'u_'+a;};
defQuest('c13',{text:'Wake up',map:'quietward',at:'ch13_m'});
defQuest('c13_blots',{text:'Sit down at Dr. Marshall\'s desk',map:'quietward',at:'ch13_m'});
defQuest('c13_hello',{text:'Recovery plan: say hello to Pip',map:'quietvillage',at:'ch13_pip'});
defQuest('c13_drink',{text:'Recovery plan: have a nice drink at the baker\'s',map:'quietvillage',at:'ch13_baker'});
defQuest('c13_home',{text:()=>World.map&&World.map.id==='quiethouse'?'Recovery plan: sit down in the chair':'Recovery plan: go home',map:'quiethouse',at:'chair'});
defQuest('c13_sound',{text:'Something small rolled out of your front door',map:'quietvillage',at:()=>flag('c13_n3')?'ch13_wen':flag('c13_n2')?'nib3':flag('c13_n1')?'nib2':'nib1',hint:'It went around your house, up toward the big metal door.'});
defQuest('c13_untidy',{text:()=>`Be untidy (${N()} of ${UNT})`,map:'quietvillage',at:actAt,hint:'Lawns, trash cans, puddles. Anything that\'s too neat.'});
defQuest('c13_away',{text:()=>flag('c13_tin')?'Find out who is typing':'Something in here is talking',map:'quietaway',at:()=>flag('c13_tin')?'ch13_typ':'can'});
defQuest('c13_offer',{text:"Go home. Dr. Marshall is waiting",map:'quiethouse',at:'ch13_m'});
defQuest('c13_king',{text:()=>kk()>=6?'Look at the wall with King':'Follow King',map:'quietvillage',at:()=>kk()>=6?'wall':'c13king'});

// ══ 1. THE WHITE ROOM ═════════════════════════════════════════
const typed=async s=>{s.sfx('type');if(!flag('c13_ding')&&flag('c13_out')){G.flags.c13_heard=(G.flags.c13_heard||0)+1;}};
/** Everybody in the false village talks like this: a clatter first, then the line. */
const folk=fn=>async s=>{await typed(s);await fn(s);if(!flag('c13_ding')&&(G.flags.c13_heard||0)>=3){setFlag('c13_ding');delete G.flags.c13_heard;await s.wait(24);s.sfx('tick');await s.wait(20);await s.read('(Somewhere, very faintly, a *typewriter* goes *ding*.)');}};
defMap('quietward',{
  name:'WARD ONE',theme:'ch13_ward',music:'ward',bg:'lab',nofollow:true,nohatch:true,start:[4,6],startDir:'down',gates:{bed:[4,6],door:[10,11]},rows:R13.ward,
  objects:[
    ['window_white',3,1,{text:'A window. It is daytime. It won\'t say *which* day.'}],['window_white',12,1,{}],['ch13_chart',8,1,{text:['*I AM FINE.*','You can read every line. Everybody can.']}],
    ['xray_lightbox',5,1,{text:['An x-ray of a hand. Five fingers.','There\'s a very small *smudge* in the corner. Somebody has tried to wipe it off.']}],['ch13_clock',10,1,{text:'Four minutes past seven.'}],
    ['bed_white',3,3,{text:'Your bed. It has been made. You were in it a *minute* ago.'}],['iv_stand',2,3,{}],['medical_curtain',1,5,{}],
    ['desk',9,3,{text:['Coffee, black. That\'s *all* that\'s in it.','And a crossword. Seven letters, "home". He\'s filled it in, in pen. *NOWHERE.*']}],['ch13_pens',11,3,{text:'A jar for pens. It has *pens* in it.'}],
    ['ch13_books',15,2,{text:'Forty copies of the same book. *FINE.* You open one. It has a very happy ending. It\'s on every page.'}],['filing_cabinet',17,2,{text:'PATIENTS, A to Z. One file. One page. *"Slept well."*'}],['filing_cabinet',18,2,{}],
    ['ch13_gap',16,5,{text:'A square of floor that\'s cleaner than the rest. Something big and *warm* used to stand here.'}],['ch13_gap',2,8,{text:'Another square. About the size of a hotel, if you were very small.'}],
    ['ch13_table',9,8,{text:'A tray with nothing on it. It\'s been polished *three times*, to be sure.'}],['chair_white',12,9,{}],['chair_white',8,9,{}],['wheelchair',5,10,{text:'You push it across the floor. It doesn\'t squeak. You don\'t push it twice.'}],
    ['ch13_sign',17,9,{s:['TOAST','NO'],text:['*TOAST: NO.*','Underneath, it says *CRUMBS: NO.*']}],['door_mat',9,12,{flat:true,solid:false}],
  ],
  npcs:[
    {id:'ch13_m',sprite:'doctor_human',x:()=>R('c13_blots')?10:6,y:()=>R('c13_blots')?6:5,dir:()=>R('c13_blots')?'down':'left',if:day,talk:marshallWard},
    {id:'ch13_fern',sprite:'ch13_fern',x:15,y:8,dir:'left',if:day,talk:fernWard},
  ],
  exits:[{x:9,y:12,w:2,h:1,to:'quietvillage',at:'dept',dir:'down',fixed:true,need:'c13_plan',who:'ch13_fern',no:s=>s.say('ch13_fern',Q('c13')||Q('c13_blots')?'The doctor would like a word first, at his *desk*. It\'s a *nice* word.':'One moment.')}],
  update(){},drawOver(g,cx,cy){wash(g,cx,cy,.72);},
  async onEnter(s){goUnder();s.rest('quietward',4,6,'down');if(!flag('c13_in'))await wake(s);},
});
async function wake(s){
  setFlag('c13_in');await s.fadeOut(0,'#ffffff');s.music(null);s.bars(true);s.place('player',4,6,'down');s.place('ch13_m',6,5,'left');s.place('ch13_fern',7,6,'left');
  await s.wait(50);s.sfx('tick');await s.wait(50);s.sfx('tick');await s.wait(50);
  await s.say('ch13_fern','Doctor. The patient in bed one is awake.',{pic:null});await s.wait(20);await s.say('ch13_m','Thank you, Nurse.',{pic:null});await s.wait(50);await s.read('(She said *patient*. Fern always says *pupa*.)');
  await s.chapter(13,'WAKE UP');s.music('ward');await s.fadeIn(70);await s.wait(50);
  await s.say('ch13_m','Good morning. There\'s no need to be alarmed. How many fingers am I holding up?');
  const a=await s.choose('ch13_m','',['Three.','How many do you have?','Is there breakfast?']);
  if(a===0)await s.say('ch13_m','*Three.* Very good.');
  if(a===1)await s.say('ch13_m','Ten. Five on each. The usual.');
  if(a===2)await s.say('ch13_fern','There\'s no toast. Toast is *loud*.');
  await s.wait(20);await s.read('He *is* holding up three.');await s.wait(40);
  await s.say('ch13_m',['I\'m Dr. Marshall. You\'re in the hospital. You\'re perfectly safe.','You\'ve been in a *coma*. For ten years.']);await s.wait(70);await s.emote('player','...',60);
  await s.read('He has no glasses on. His eyes are *blue*. They\'re very kind. There are two of them.');await s.wait(20);
  const L=['Where\'s King?','Where\'s Doc?','Where are my bugs?'],left=[0,1,2];while(left.length){
    const c=left.splice(await s.choose('ch13_m',['Yes?','Anything else?','You\'ll have questions.'][left.length-1],left.map(i=>L[i])),1)[0];
    if(c===2)break;
    if(c===0){await s.say('ch13_m','I don\'t think I know a king.');await s.wait(20);await s.say('ch13_m','Was he a *friend* of yours?');}
    if(c===1)await s.say('ch13_m','I\'m a *doctor*. Is that close enough?');
  }
  s.music(null);await s.wait(30);await s.say('ch13_m','Bugs?');await s.wait(90);
  await s.say('ch13_m','What\'s a *bug?*');await s.wait(110);s.face('ch13_m','right');s.face('ch13_fern','left');await s.wait(50);await s.read('He looks at the nurse. The nurse looks at the clock.');s.face('ch13_m','left');s.music('ward');
  await s.choose(null,'',['Small. Six legs. They hum.','They hold up the world.','You are joking.']);
  await s.say('ch13_m','Six *legs*.');await s.wait(40);await s.say('ch13_m','And where did you keep them?');
  const d=await s.choose(null,'',['In jars. With air holes.','In my hat.','They kept me, really.']);
  await s.say('ch13_m',['That sounds *lovely*.','That can\'t have been comfortable. It sounds lovely, though.','They did? How *nice* of them.'][d]);
  await s.wait(30);await s.say('ch13_m','A mind doesn\'t like to be *empty*. Leave it alone for ten years, and it makes things *up*.');
  await s.wait(30);await s.say('ch13_m','Come sit at my *desk*, across the room. There\'s no hurry. There never *is*.');
  await Promise.all([s.walk('ch13_m',[10,6],{speed:18}),s.walk('ch13_fern',[15,8],{speed:18})]);s.face('ch13_m','down');s.face('ch13_fern','left');s.bars(false);s.quest('c13_blots');
}
async function marshallWard(s){
  if(Q('c13')){s.quest('c13_blots');}
  if(Q('c13_blots'))return blotTest(s);
  s.face('ch13_m','player');
  if(Q('c13_sound'))return s.say('ch13_m','Something rolled out of your front door? I\'m sure it was *nothing*. We have a lot of that here.');
  if(Q('c13_untidy'))return s.say('ch13_m','The Tidy Man\'s wheelbarrow? No, no. That\'s only for things that are *untidy*.');
  if(ticks()>=3)return s.say('ch13_m','You\'re doing very well. Now go *home* and sit down. East along the road, over the bridge.');
  if(Q('c13_drink'))return s.say('ch13_m','A nice *drink* next. The baker has one. He\'s on the road, at the *west* end.');
  await s.say('ch13_m',flag('c13_mm')?'Still here? That\'s all right. So am I. *Pip* is out that door, down on the road.':['Go on out and say hello to *Pip*. He\'s down on the road. Get some air. It\'s the same air.','And the bugs, you\'ll see. After a day or two, they *go away*.']);setFlag('c13_mm');
}
async function fernWard(s){
  if(!flag('c13_plan'))return s.say('ch13_fern','He\'s waiting at his desk. He doesn\'t mind. He\'s never *minded* anything.');
  const n=G.flags.c13_f||0;G.flags.c13_f=n+1;
  if(n===0)return s.say('ch13_fern',['Nine years I\'ve worked here.','It\'s been very... It\'s been nine *years*.']);
  if(n===1){await s.say('ch13_fern','I had something to tell him. I wrote it down somewhere.');await s.wait(50);await s.emote('ch13_fern','...',50);return s.say('ch13_fern','It can\'t have been important. Nothing *is*.');}
  if(n===2){await s.read('She\'s about to hum something. Her foot has already started.');await s.wait(40);s.sfx('type');await s.wait(20);return s.say('ch13_fern','Take care, now.');}
  await s.say('ch13_fern','Take care, now.');
}
async function blotTest(s){
  s.bars(true);s.face('ch13_m','player');
  if(!flag('c13_eye')){
    await s.say('ch13_m','Eyes first. I\'m going to hold up a light. Look at the *light*. Only the light.');const r=await s.scene('ch13_eyes');setFlag('c13_eye',r&&r.saw?2:1);
    if(flag('c13_eye')===2){const e=await s.choose(null,'',['There was something on the desk.','He had a *hat* on.','(Say nothing.)']);await s.say('ch13_m',['There\'s nothing on the desk. It\'s been *polished*.','On the *desk?*','People do see things out of the corner of their eye. It\'s only the *corner*.'][e]);}
    else await s.read('(Something went along the edge of the desk. You were looking at the *light*.)');
  }
  await s.say('ch13_m',['Now, three pictures. Tell me the first thing you see.','There are no wrong answers. There\'s *one right one*.']);
  Scenes.push('ch13_blot',{i:0});await s.wait(24);const a=await s.choose('ch13_m','What\'s this?',['A butterfly.','A stain.','Is it a test?']);
  await s.say('ch13_m',[['A butter *fly*.','No. It\'s a stain. It\'s the same on both sides, that\'s all. It\'s very *restful*.'],'Yes. Good. Same on both sides. Isn\'t that restful?','Only if you\'re worried about it. It\'s a *stain*.'][a]);Scenes.pop();
  Scenes.push('ch13_blot',{i:1});await s.wait(24);const b=await s.choose('ch13_m','And this one?',['A stag beetle. A big one.','A stain with a lot of legs.','A friend of mine.']);
  await s.say('ch13_m',[['That\'s very *detailed*.','It\'s a stain. I made it myself. I folded the paper.'],'That\'s it. You\'re getting the hang of it.','It\'s ink. But that\'s nice. People *do* get fond of things.'][b]);if(b!==1)await s.say('ch13_fern','I see a coat hanger.');Scenes.pop();
  Scenes.push('ch13_blot',{i:2});await s.wait(24);s.music(null);await s.wait(30);await s.choose('ch13_m','And the last one is just a...',['King.','That\'s King.','He\'s wearing his crown.']);await s.wait(60);
  await s.say('ch13_m','...');await s.wait(30);await s.read('He looks at it. He turns it over and looks at the *back*.');await s.say('ch13_m','That isn\'t one of mine.');Scenes.pop();
  s.sfx('click');await s.read('He puts it in the drawer and shuts the drawer.');await s.wait(50);s.sfx('roll',{v:.5});await s.wait(40);await s.emote('player','!',40);await s.read('*Tk. Tk. Tk.*');await s.wait(30);await s.say('ch13_m','Old building.');s.music('ward');
  await s.wait(30);await s.say('ch13_m','It was a *dream*. A long one, with a lot of legs in it.');
  await s.say('ch13_m',['You must have been very lonely, to make up so many *friends*.']);await s.wait(70);
  await s.say('ch13_m','This is your recovery plan. Four little things and you\'re done. An *initial* by each one.');
  await s.scene('ch13_sheet',{n:0});const c=await s.choose('ch13_m','You\'ve *woken up*, so that\'s the first one already. Just there, where it\'s dotted.',['(Take the pen.)','Somebody told me not to sign anything.','What\'s folded under at the bottom?']);
  if(c===1)await s.say('ch13_m','That\'s good advice. But this isn\'t *signing*. This is *initialing*. Signing has a line.');
  if(c===2)await s.say('ch13_m','Nothing to worry about. That\'s for *later*.');
  await s.scene('ch13_sheet',{n:1,ink:true,ask:true});setFlag('c13_t',1);await s.say('ch13_m','Lovely. That\'s *lovely* handwriting.');
  await s.say('ch13_fern','Your belongings. There hasn\'t been any mix-up.');await s.wait(20);await s.read('One sweater. Gray. Folded.');await s.wait(40);await s.emote('player','?',40);await s.read('You look in the sleeves.');await s.wait(20);await s.say('ch13_m','Number two. Say hello to somebody. Try *Pip*. Go out the door and *down* to the road.');
  setFlag('c13_plan');s.bars(false);s.quest('c13_hello');
}

// ══ 2. MOSSWICK, TIDIED ═══════════════════════════════════════
const all=(s,text)=>s.say('ch13_all',text,{pic:null});
/** Every head in the village turns. */
const stare=()=>{const p=World.player;for(const e of World.ents)if(e!==p&&e.kind==='npc'&&e.id!=='c13king')e.dir=dirTo(e.x,e.y,p.x,p.y);};
const unstare=()=>{for(const e of World.ents){const d=e.def&&e.def.dir;if(d)e.dir=typeof d==='function'?d():d;}};
/** What the village would rather you didn't do next: the two nearest, and where they are. */
const DONT={bin:['kick the *trash can*. It\'s ',', next to the big lawn'],lawn:['walk on the big *lawn*. It\'s ',', in the middle of town'],puddle:['jump in the *puddle*. It\'s ',', by the river'],easel:['draw on the *easel*. It\'s ',', by the school'],well:['hum into the *well*. It\'s ',' of here'],dan:['blow on Agnes\'s *dandelion*. She\'s ',', by the road'],urn:['ask the *baker* for a crumb. He\'s ',', at the end of the road'],pip:['ask *Pip* to shout. He\'s ',', on the road']};
/** Which way (x,y) is from where you stand, in a word. */
const way13=([x,y])=>{const p=World.player,dx=x-p.x,dy=y-p.y,a=Math.abs(dx),b=Math.abs(dy);return(b*2>=a?dy<0?'north':'south':'')+(a*2>=b?dx<0?'west':'east':'')||'right here';};
const dont=()=>{const p=World.player,L=ACTS.filter(a=>!flag('c13_u_'+a)).sort((a,b)=>Math.abs(SPOT[a][0]-p.x)+Math.abs(SPOT[a][1]-p.y)-Math.abs(SPOT[b][0]-p.x)-Math.abs(SPOT[b][1]-p.y));const no=k=>DONT[k][0]+'*'+way13(SPOT[k])+'*'+DONT[k][1]+'.';return['Please don\'t '+no(L[1]),'And please don\'t '+no(L[0])];};
let BLINK=0;
/** One untidy thing. Returns true if it counted. */
async function act(s,id){
  if(!Q('c13_untidy')||flag('c13_u_'+id)||N()>=UNT)return false;setFlag('c13_u_'+id);const n=N();await s.wait(20);s.music(null);stare();s.sfx('type');await s.wait(50);
  if(n===1)await all(s,'That\'s *fine*.');
  else if(n===2){BLINK=26;s.sfx('click');await s.wait(30);await all(s,'That\'s...');s.sfx('type');await s.wait(50);await all(s,'...*fine*.');}
  else if(n===3)await crowd(s);
  else{s.shake(2,30);BLINK=60;s.sfx('type');await s.wait(16);s.sfx('type');await s.wait(16);s.sfx('type');await s.wait(16);await all(s,'^THAT\'S FINE.^');await s.wait(60);await barrow(s);return true;}
  await s.wait(20);await all(s,[`That's *${['','one','two','three'][n]}*. Please don't do *${['','three','two','one'][n]}* more.`,...dont()]);unstare();s.mapMusic();s.toast(`Untidy things: ${n} of ${UNT}`,{color:'#5a6478'});return true;
}
/** The lights go out for half a second. When they come back, the whole village is standing round you. */
async function crowd(s){
  const p=World.player,F=World.ents.filter(e=>e.kind==='npc'&&/^ch13_/.test(e.id)&&!e.hidden),was=F.map(e=>[e.id,e.x,e.y,e.dir]),at=[];
  for(const r of[2,3])for(let i=0;i<16;i++){const a=(i*5%16)/16*TAU,x=p.x+Math.round(Math.cos(a)*r),y=p.y+Math.round(Math.sin(a)*r);if(World.inside(x,y)&&World.ground(x,y)&&!at.some(q=>q[0]===x&&q[1]===y))at.push([x,y]);}
  await s.say('ch13_dot','Fine.');await s.say('ch13_plum','Fine.');await s.say('ch13_pip','I am eight.');await s.wait(20);
  s.sfx('click');await s.fadeOut(4,'#14161e');await s.wait(26);F.forEach((e,i)=>{if(at[i])s.place(e.id,at[i][0],at[i][1],dirTo(at[i][0],at[i][1],p.x,p.y));});s.sfx('type');await s.fadeIn(4);await s.wait(70);await s.emote('player','!',40);await all(s,'It\'s all *fine*.');await s.wait(50);
  s.sfx('click');await s.fadeOut(4,'#14161e');await s.wait(26);for(const[id,x,y,d]of was)s.place(id,x,y,d);s.sfx('type');await s.fadeIn(4);await s.wait(30);await s.read('(Nobody *moved*.)');
}
/** The Tidy Man comes for whatever doesn't go with anything. */
async function barrow(s){
  s.bars(true);const p=World.player;let spot=null;for(const[dx,dy]of[[4,0],[-4,0],[3,0],[-3,0],[0,3],[0,-3],[2,0],[-2,0]]){const x=p.x+dx,y=p.y+dy;if(World.inside(x,y)&&World.ground(x,y)&&!World.entAt(x,y)){spot=[x,y,dx,dy];break;}}
  const w=s.ent('ch13_wen');if(w)w.hidden=true;s.sfx('squeak');await s.wait(40);s.sfx('squeak');
  if(spot){s.spawn({id:'c13_tidy',sprite:'ch13_wen',x:spot[0],y:spot[1],dir:spot[2]>0?'left':spot[2]<0?'right':spot[3]>0?'up':'down',solid:false});await s.walk('c13_tidy',(spot[2]>0?'l':spot[2]<0?'r':spot[3]>0?'u':'d')+(Math.max(Math.abs(spot[2]),Math.abs(spot[3]))-1),{ghost:true,speed:24});s.face('player','c13_tidy');}
  await s.wait(30);await s.say('ch13_wen','Hm.');await s.wait(40);await s.say('ch13_wen','This one doesn\'t go with *anything*.');await s.wait(30);
  await s.choose('ch13_wen','All right. In you go. Watch the *handles*.',['(Get in the wheelbarrow.)','(Get in the wheelbarrow, untidily.)']);s.sfx('hop');await s.jump('player',2.6);await s.fadeOut(24);
  for(let i=0;i<4;i++){s.sfx('squeak',{v:.7});await s.wait(26);}await s.read(['It\'s a pretty *comfortable* wheelbarrow. That\'s the worst part.']);await s.say('ch13_wen','Nobody\'s ever asked me what\'s *in* there.',{pic:null});await s.wait(20);await s.say('ch13_wen','I just do the pushing.',{pic:null});
  s.sfx('slam');s.despawn('c13_tidy');s.bars(false);setFlag('c13_in2');s.quest('c13_away');await s.warp('quietaway','door','up','fade');
}
// the way King goes, at the end
const KP=[[44,20],[39,20],[31,20],[21,20],[14,17],[14,9],[21,6]],KR=[30,64,96,300,340,380,420];
const POPS=[];for(const[x,y,k]of[[46,24,1],[45,22,1],[37,18,2],[39,22,2],[33,22,2],[30,18,2],[26,22,3],[24,22,3],[22,23,3],[19,23,3],[17,18,3],[19,18,3],[12,22,3],[10,22,3],[6,22,3],[20,14,3],[34,18,3],[33,14,3],[38,15,3],[46,22,3],[52,14,3],[12,18,3],[12,15,4],[15,14,4],[12,9,5],[17,11,5],[20,11,5],[26,11,5],[23,11,5],[21,27,3],[30,29,3],[31,26,3],[22,32,3],[28,32,3],[25,33,3],[44,25,2],[49,24,2],[9,31,3],[12,27,3]])POPS.push([x,y,k]);
// identical answers for the bits of village nobody needs to go into
const shut=t=>({text:t});
const wrapN=()=>G.flags.c13_wrap||0,SIGNS=[['WELCOME TO','MOSSWICK'],['WELCOME BACK','TO MOSSWICK'],['STILL','MOSSWICK'],['MOSSWICK ALL','THE WAY AROUND'],['PLEASE','STOP']];
async function wrapped(s){
  const n=wrapN()+1;G.flags.c13_wrap=n;await s.wait(30);
  if(n===1){await s.read(['You leave Mosswick.','You arrive in *Mosswick*.']);await s.emote('player','?',40);}
  else if(n===2)await s.read('You leave Mosswick, *quickly*. It doesn\'t help.');
  else if(n===5&&!flag('c13_wrapgift')){setFlag('c13_wrapgift');await s.read(['There\'s a small parcel under the sign. The label says *"FOR YOUR TROUBLE."*','Whoever typed it leaned pretty hard on the period.']);await s.give('growjelly',1);}
  else if(n>5&&n%4===0)await s.read('It\'s a very *small* world.');
}
const twoway=o=>Object.assign({to:'quietvillage',fixed:true},o);
defMap('quietvillage',{
  name:'MOSSWICK VILLAGE',theme:'ch13_fine',bg:'meadow',nofollow:true,nohatch:true,start:[14,9],startDir:'down',
  music:()=>ck()?(kk()>=3?'mosswick':kk()===2?'hum':null):'ch13_fine',light:()=>eve()?'#b8b8d0':null,
  gates:{dept:[14,9],door:[14,9],north:[28,1],west:[1,20],east:[58,20],home:[47,19],away:[49,11]},rows:R13.village,legend:{Y:{t:'grass',obj:'ch13_tree'}},
  objects:[
    // the terrace
    ['hospital_dept',9,4,{roof:'#a8b0b8',over:(g,x,y)=>{if(!ck())g.drawImage(PLAQUE(),x+42,y-24);},door:{to:'quietward',at:'door',dir:'up',need:day,no:s=>s.read(ck()?'The door was painted on. You can see that, now. The *brushwork* is beautiful.':'Locked. A note says *"Everybody has gone home. So should you."*')}}],
    ['ch13_board',16,9,{n:3652,if:()=>!ck(),text:['*DAYS SINCE ANYTHING: 3652*']}],['ch13_board',16,9,{n:0,if:ck,text:['*DAYS SINCE ANYTHING: 0*','Somebody has drawn a very small party hat on the zero. You didn\'t see who.']}],
    ['lamp',12,10,{}],['lamp',15,10,{}],
    ...[0,1,2,3].map(n=>['ch13_wall',18,5,{n,id:'wall',light:n>1?{y:-30,r:n>2?90:40,c:'#ffe8a0',a:.9}:undefined,if:()=>(G.flags.c13_w||0)===n,label:n>2?'Climb':'Look',talk:wallTalk}]),
    ['ch13_bench',21,8,{id:'bench',talk:benchTalk}],
    // High Street, in order of height
    ['shop_general',2,16,{roof:'#8898a0',bloom:'#6a9a60',...shut('SHOP. It sells *one thing*. It has a lot of it.')}],['shop_bakery',7,16,{roof:'#a8a0a0',bloom:'#6a9a60',...shut('BAKERY. The loaf on the roof has been *straightened*.')}],
    ['house_small',16,15,{roof:'#a09888',bloom:'#6a9a60',...shut('PIP\'S HOUSE. There\'s a small round mark by the door where a *bell* was. It used to ring.')}],
    ['bandstand',22,15,{text:'THE BANDSTAND. People come from all over the village to stand on it.'}],['ch13_urn',12,18,{id:'u_urn',label:'Look',text:'Four cups, all the same. You count the drips from the spout. There aren\'t *any*.'}],
    ['ch13_sign',27,18,{s:['NO MUSIC','AT ANY TIME'],if:()=>!ck()||kk()<3,text:'*NO MUSIC AT ANY TIME.* Under it, in the same neat type: *THANK YOU FOR NOT ASKING.*'}],['ch13_sign',27,18,{s:['MUSIC','AT ANY TIME'],if:()=>ck()&&kk()>=3,text:'Somebody has *colored in* the NO.'}],
    // school
    ['school',32,8,{roof:'#8890a0',...shut('SCHOOL. There used to be a *"Quiet please"* sign. Nobody needs it now.')}],
    ['ch13_easel',32,12,{id:'u_easel',if:()=>!flag('c13_u_easel')&&!ck(),label:'Look',talk:easelTalk}],['ch13_easel',32,12,{k:1,if:()=>!!flag('c13_u_easel')||ck(),text:()=>ck()?'Your drawing. It has a frame around it now, and a gold star, and a *name*.':'Your drawing. Somebody has added *two more legs* and got the number right.'}],
    // where the statue was
    ['ch13_board',30,17,{s:['STATUE OF','NOBODY'],if:()=>!ck(),text:'*STATUE OF NOBODY.* You look around for the statue. You look back at the sign.'}],['statue_kid',30,16,{if:ck,text:['It\'s you. Asleep, with a net.','There\'s a new bit, on your shoulder. It\'s very small. It\'s wearing a *hat*.']}],
    // your street
    ['house',45,16,{roof:'#909098',bloom:'#6a9a60',door:{to:'quiethouse',at:'door',dir:'up',need:()=>ticks()>=3&&!ck(),no:s=>s.read(ck()?'The front of a house. There isn\'t a *back*.':['It\'s your house. It isn\'t time for it yet.','The plan says '+(ticks()<2?'to say hello to *Pip* first. He\'s west, back along the road.':'to have a nice *drink* first. The baker is at the west end of the road.')])}}],
    ...[1,2,3].map(k=>['ch13_onhouse',45,16,{k,z:19.05,warm:k===1?52:k===2?76:46,up:k===1?96:k===2?56:40,if:()=>!day()&&G.flags.c13_hs===k}]),
    ['ch13_sign',53,14,{s:['NOTHING','HERE'],id:'lot',if:()=>!ck(),label:'Look',talk:lotTalk}],['mailbox',53,14,{if:ck,text:'JESSE. It wasn\'t here this morning. It\'s stuffed *full*.'}],
    ['ch13_dan',55,17,{k:0,warm:16,if:()=>!!flag('c13_planted'),text:()=>ck()?'It told its friends.':'It\'s holding on. It\'s *good* at that.'}],...[[54,16],[56,16],[54,18],[56,18],[55,18],[53,17],[57,17],[53,16]].map(([x,y],i)=>['ch13_dan',x,y,{k:i%4===3?1:0,solid:false,if:()=>ck()&&!!flag('c13_planted')}]),['pickup',56,17,{item:{id:'growjelly',n:2,flag:'c13_p3'},if:()=>ck()&&!!flag('c13_planted')&&!flag('c13_p3')}],
    ['ch13_shed',47,7,{open:2,if:ck,text:'It\'s open. It\'s *all* open. There\'s nothing left in there to put away.'}],['ch13_shed',47,7,{open:0,if:day,door:{to:'quietaway',at:'door',dir:'up',need:()=>false,no:shutterTalk}}],['ch13_shed',47,7,{open:1,if:eve,text:'The big metal door has stopped a few inches off the ground. There\'s lamplight under it. It *smells like flowers*.'}],
    ['ch13_barrow',52,12,{if:()=>!ck(),text:'It has a neat label on the handle. *WHEELBARROW.* It squeaks. It\'s the only thing in the village that does.'}],
    ...[['nib1',48,20,'c13_n1'],['nib2',51,17,'c13_n2'],['nib3',50,13,'c13_n3']].map(([id,x,y,f],i)=>['ch13_nib',x,y,{id,warm:9,if:()=>R('c13_sound')&&day(),talk:s=>nib(s,f,i)}]),
    // the green
    ['ch13_cube',24,33,{text:['The Green Oak. It\'s a *cube* now.','Somebody has measured it. There\'s a little brass plate on it to say so.']}],['ch13_sign',25,23,{s:['KEEP ON','THE GRASS'],if:()=>ck()&&kk()>=3,text:'*KEEP ON THE GRASS.* It\'s been changed in *crayon*.'}],['ch13_sign',25,23,{s:['KEEP OFF','THE GRASS'],if:()=>!ck()||kk()<3,text:'*KEEP OFF THE GRASS.* It\'s the best grass you have ever seen. Every blade of it is the same blade.'}],
    ['bin',31,23,{id:'u_bin',if:()=>!flag('c13_u_bin'),label:'Look',talk:binTalk}],['ch13_binx',31,23,{if:'c13_u_bin',text:'It\'s on its side. It looks *surprised*.'}],
    ['ch13_puddle',38,22,{id:'u_puddle',talk:puddleTalk}],['lamp',17,24,{}],['lamp',35,23,{}],['lamp',17,34,{}],['lamp',35,36,{}],['ch13_bench',29,23,{text:'It faces a hedge.'}],
    // south
    ['windmill',3,26,{text:'It goes around once a minute. It looks as if it\'s waiting to be told to stop.'}],['cottage_thatch',8,25,{bloom:'#6a9a60',...shut('AGNES. You could eat off the step. There\'s a sign asking you *not* to.')}],['well',13,26,{id:'u_well',label:'Look',talk:wellTalk}],
    ['ch13_sign',14,31,{s:['PARKING'],text:['*PARKING.* Twenty-four spaces. It\'s very popular.','Nobody ever *leaves*. That\'s why.']}],['ch13_barrow',7,34,{text:'Space eleven. A wheelbarrow, parked. It\'s *between* the lines.'}],
    ['bus_stop',51,24,{text:'*BUSES: NO.*'}],['gazebo',54,31,{text:'A place to look at the pond. There\'s a sign to say the pond is *over there*.'}],
    ['ch13_sign',47,38,{s:['POND'],text:['*POND.* No ducks. No frogs. Nothing on top, and nothing underneath.','You can see every inch of the bottom. It\'s been *vacuumed*.']}],
    ['ch13_board',30,2,{s:SIGNS[0],if:()=>wrapN()<1,text:'*WELCOME TO MOSSWICK.* The other side says exactly the same.'}],...[1,2,3,4].map(n=>['ch13_board',30,2,{s:SIGNS[n],if:()=>Math.min(4,wrapN())===n,text:'*'+SIGNS[n].join(' ')+'.*'}]),
    // the dandelion
    ['ch13_dan',22,22,{id:'dan',warm:11,k:0,if:()=>!ck()&&!flag('c13_u_dan')&&!flag('c13_dan'),talk:danTalk}],['ch13_dan',22,22,{k:2,if:()=>!ck()&&!!flag('c13_u_dan'),text:'A stalk. It\'s *trying*.'}],
    ['ch13_dan',22,22,{warm:9,k:0,if:()=>!ck()&&!!flag('c13_dan')&&!flag('c13_u_dan'),text:'There\'s another one. It wasn\'t here when you went past before.'}],
    // and everything that comes up afterwards
    ...POPS.map(([x,y,k],i)=>[['tulip','ch13_dan','sunflower','tulip','ch13_dan','tulip'][i%6],x,y,{solid:false,if:()=>ck()&&kk()>=k}]),
    ['pickup',33,25,{item:{id:'nectar',n:2,flag:'c13_p1'},if:()=>ck()&&!flag('c13_p1')}],['pickup',10,33,{item:{id:'jelly',n:2,flag:'c13_p2'},if:()=>ck()&&!flag('c13_p2')}],
  ],
  npcs:[
    {id:'ch13_pip',x:()=>eve()?52:20,y:()=>eve()?13:19,dir:()=>eve()?'left':'down',if:()=>!ck(),talk:folk(pipTalk)},
    {id:'ch13_dot',x:()=>eve()?43:5,y:()=>eve()?22:19,dir:()=>eve()?'up':'down',if:()=>!ck(),talk:folk(s=>eve()?good(s,'ch13_dot'):twice(s,'ch13_dot',['Welcome to the shop. We have the *item*.','Would you like the item?'],['It\'s in stock. It\'s always in stock. Nobody has ever *needed* one.']))},
    {id:'ch13_baker',x:()=>eve()?45:10,y:()=>eve()?22:19,dir:()=>eve()?'up':'down',if:()=>!ck(),talk:folk(bakerTalk)},
    {id:'ch13_plum',x:()=>eve()?52:23,y:()=>eve()?15:18,dir:()=>eve()?'left':'down',if:()=>!ck(),talk:folk(s=>eve()?good(s,'ch13_plum'):twice(s,'ch13_plum',['We don\'t play. It\'s a band*stand*.','We just stand here. We\'re up to four hours.'],['There was a tune once. It went...'],plumStop))},
    {id:'ch13_horn',x:25,y:18,dir:'down',if:day,talk:folk(s=>twice(s,'ch13_horn',['This is my trumpet. You hold it *here*, and here.'],['Is there more to it? I\'ve always thought there might be *more to it*.']))},
    {id:'ch13_agn',x:()=>eve()?52:21,y:()=>eve()?17:22,dir:()=>eve()?'left':'right',if:()=>!ck(),talk:folk(agnTalk)},
    {id:'ch13_wen',x:()=>eve()?52:51,y:()=>eve()?19:12,dir:'left',if:()=>!ck(),talk:folk(wenTalk)},
    {id:'ch13_miss',x:()=>eve()?49:35,y:()=>eve()?22:13,dir:()=>eve()?'up':'down',if:()=>!ck(),talk:folk(missTalk)},
    {id:'ch13_ned',x:33,y:15,dir:'up',if:day,talk:folk(nedTalk)},{id:'ch13_ott',x:35,y:15,dir:'up',if:day,talk:folk(s=>twice(s,'ch13_ott',['What does a bird *eat?*'],['I asked Miss Marrow. She said there aren\'t any birds, so it\'s *fine*.']))},{id:'ch13_fig',x:37,y:15,dir:'up',if:day,talk:folk(s=>twice(s,'ch13_fig',['When I grow up, I\'m going to be *exactly the same*.'],['Do you hear that? *Listen*. ...No. Me neither. That\'s what I mean.']))},
    {id:'ch13_pet',x:()=>eve()?47:33,y:()=>eve()?22:18,dir:()=>eve()?'up':'left',if:()=>!ck(),talk:folk(s=>eve()?good(s,'ch13_pet'):twice(s,'ch13_pet',['I keep the museum. Well. I keep a *room*.','Nothing has ever happened here. I have it all on *display*.'],['There was going to be a spoon. I don\'t know why I think that.']))},
    {id:'ch13_w1',x:51,y:25,dir:'down',if:day,talk:folk(s=>twice(s,'ch13_w1',['We\'re waiting for the bus.'],['Eleven years. There *isn\'t* one. We\'re fine here.']))},{id:'ch13_w2',x:53,y:25,dir:'down',if:day,talk:folk(s=>twice(s,'ch13_w2',['He\'s my husband, I think.'],['We\'ve been standing next to each other for *so* long. It would be rude to ask.']))},
    {id:'cat13',name:'CAT',sprite:'cat',x:()=>ck()&&kk()>=5?20:55,y:()=>ck()&&kk()>=5?6:16,dir:'left',talk:catTalk},
    {id:'c13king',name:'KING',bugSprite:'pillbug',sprite:null,x:()=>KP[Math.min(6,kk())][0],y:()=>KP[Math.min(6,kk())][1],dir:'left',if:ck,noturn:true,solid:false,talk:s=>kk()>=6?wallTalk(s):roll(s)},
    // the same people, afterwards
    ...[['a_w1',43,18,'right',1],['a_w2',43,19,'left',1],['a_pet',33,18,'left',2],['a_miss',35,13,'down',2],['a_ned',33,15,'down',2],['a_ott',35,15,'down',2],['a_fig',37,15,'down',2],['a_pip',20,19,'down',0],['a_agn',21,22,'down',3],['a_wen',24,20,'left',3],['a_plum',23,18,'down',3],['a_horn',25,18,'down',3],['a_baker',10,19,'down',3],['a_dot',5,19,'down',3]].map(([id,x,y,dir,k])=>({id,x,y,dir,if:()=>ck()&&(k===0?kk()>=3:kk()>=k),move:id==='a_ned'||id==='a_ott'||id==='a_fig'?'wander':undefined,talk:s=>awake(s,id)})),
    {id:'stiff_pip',name:'PIP',sprite:'ch13_pip',x:20,y:19,dir:'down',if:()=>ck()&&kk()<3,talk:s=>s.say('ch13_pip','Good evening. I am...')},
    {id:'ch13_m2',name:'DR. MARSHALL',sprite:'doctor_human',x:13,y:9,dir:'right',if:()=>ck()&&!flag('c13_left'),talk:s=>lastWord(s)},
    {id:'ch13_typ3',name:'THE TYPIST',sprite:'ch13_typ',x:49,y:11,dir:'down',if:ck,talk:s=>s.say('ch13_typ2',flag('c13_typbye')?'I\'m going to go *stand* in it. Is that allowed? I\'m going to go stand in it.':(setFlag('c13_typbye'),['I didn\'t write any of this.','It\'s *good*, isn\'t it?']))},
  ],
  exits:[twoway({x:28,y:0,w:2,h:1,at:'west',dir:'right'}),twoway({x:0,y:19,w:1,h:3,at:'east',dir:'left'}),twoway({x:59,y:19,w:1,h:3,at:'north',dir:'down'})],
  triggers:[{x:26,y:24,w:2,h:1,run:lawnTalk}],
  update(){
    if(BLINK>0)BLINK--;const k=ck();if(!k)return;const r=KR[Math.min(6,kk())];WASH.king+=clamp(r-WASH.king,-6,2.2);
    if(Script.running||Scenes.top.name!=='world'||Dialog.active)return;const e=World.ent('c13king'),p=World.player;if(e&&!e.moving&&kk()<6&&Math.abs(e.x-p.x)+Math.abs(e.y-p.y)<=2)Script.run(roll);
  },
  drawUnder(g){
    for(let i=0;i<8;i++){g.fillStyle=i%2?'rgba(255,255,255,.13)':'rgba(30,70,30,.08)';g.fillRect((19+i*2)*TS-8*(i>0?1:0),25*TS,i===7?24:32,10*TS);}
    g.fillStyle='rgba(255,255,255,.75)';for(let i=0;i<=5;i++){g.fillRect((3+i*2)*TS+8,32*TS+4,1,34);g.fillRect((3+i*2)*TS+8,36*TS-6,1,34);}
    if(!ck()){g.fillStyle='rgba(255,255,255,.2)';g.fillRect(53*TS+4,15*TS,70,58);g.fillStyle='rgba(255,255,255,.3)';g.fillRect(55*TS-6,18*TS-4,26,6);}
  },
  drawOver(g,cx,cy,t){
    const pk=pocketsHere();if(ck()){const e=World.ent('c13king'),p=World.player;if(e)pk.push([e.px+8,e.py+8,WASH.king]);pk.push([p.px+8,p.py+4,20]);for(const a of World.ents)if(a.id&&a.id[0]==='a'&&a.id[1]==='_')pk.push([a.px+8,a.py+4,22]);
      cracks(g,cx,cy,t);if(!(kk()>=3&&WASH.king>250))wash(g,cx,cy,.94,pk);if(kk()>=3&&kk()<5)falling(g,cx,cy,t);}
    else{const c=World.ent('cat13');if(c)pk.push([c.px+8,c.py+6,13]);wash(g,cx,cy,BLINK>0&&(BLINK>>2)%2?.35:eve()?.94:.88,pk);if(eve())falling(g,cx,cy,t);}
  },
  /** Picking a save up again: the colour is as far out as he'd got it. */
  onLoad(){WASH.king=ck()?KR[Math.min(6,kk())]:0;ROLLING=false;BLINK=0;},
  async onEnter(s){
    if(!flag('c13_team')&&!ck())goUnder();if(!flag('c13_out')){await arrive(s);return;}
    const p=World.player;if((p.x===1&&p.y===20)||(p.x===58&&p.y===20)||(p.x===28&&p.y===1))await wrapped(s);
  },
});
/** Lines through the sky, once it has been rolled on. */
const RIFT=(()=>{const r=seeded(97),L=[];for(let i=0;i<26;i++){let x=r()*960,y=r()*672;const a=r()*TAU,l=[[x,y]];for(let j=0;j<5;j++){const b=a+(r()-.5)*1.5,d=14+r()*26;x+=Math.cos(b)*d;y+=Math.sin(b)*d*.8;l.push([x,y]);}L.push(l);}return L;})();
function cracks(g,cx,cy,t){
  const n=Math.max(4,18-kk()*2);g.save();g.lineJoin='bevel';for(let i=0;i<Math.min(RIFT.length,n);i++){const l=RIFT[i];if(l[0][0]<cx-90||l[0][0]>cx+VW+90||l[0][1]<cy-90||l[0][1]>cy+VH+90)continue;
    for(const[o,c,w]of[[1,'rgba(30,34,50,.5)',2],[0,'#ffffff',1.5]]){g.strokeStyle=c;g.lineWidth=w;g.beginPath();l.forEach(([x,y],j)=>j?g.lineTo(x+o,y+o):g.moveTo(x+o,y+o));g.stroke();}}
  g.restore();
}

// ── the people in it ────────────────────────────────────────
/** One thing the first time, another every time after. */
async function twice(s,id,first,again,after){const k='c13_x_'+id;if(!flag(k)){setFlag(k);return s.say(id,first);}await s.say(id,again);if(after)await after(s);}
const plumStop=async s=>{await s.wait(40);s.sfx('type');await s.wait(50);await s.say('ch13_plum','We don\'t play. It\'s a band*stand*.');};
/** Evening. They have all been given the same line. */
const good=async(s,id)=>{await s.say(id,'Good evening. We\'ve kept your place. He\'s waiting at your *house*.');if(!flag('c13_goods')){setFlag('c13_goods');await s.wait(20);await s.read('They all said it. *All* of them. At once.');}
  const w=(NIGHT[G.flags.c13_wx]||{})[id],k='c13_g_'+id;if(w&&!flag(k)){setFlag(k);await s.wait(30);await s.say(id,w);}};
const NIGHT={1:{ch13_baker:'(A bun lands on his hat.) ...That isn\'t one of *mine*. Mine don\'t *fall*.',ch13_wen:'I can\'t take all this *Away*. It\'s still *warm*.',ch13_miss:'The weather today is *lunch*.',ch13_dot:'I\'m told it\'ll be *jam* later.',ch13_agn:'They\'re getting on the *step*.'},
  2:{ch13_baker:'I left a loaf out. It\'s gone *up*.',ch13_wen:'I can\'t sweep it. It won\'t *settle*.',ch13_miss:'Snow comes down, class. That\'s snow going *home*.',ch13_dot:'It\'s landing on the *bottoms* of things.',ch13_agn:'Well, it\'s not landing on *my* step.'},
  3:{ch13_baker:'One of them asked if I have anything with *flies* in it.',ch13_wen:'They won\'t stay in the wheelbarrow. They keep getting *out*.',ch13_miss:'That isn\'t on the list. I\'ll need a longer *list*.',ch13_dot:'They\'re very... Do they all have *feet?*',ch13_agn:'There\'s one on the step. It\'s wiped its *feet*.'}};
async function arrive(s){
  setFlag('c13_out');s.bars(true);await s.wait(40);await s.pan(20,20,100);await s.wait(20);await s.read('It\'s *Mosswick*.');await s.pan(40,20,130);await s.wait(20);await s.read('It looks as if it\'s had a *haircut*.');await s.pan(26,29,90);await s.wait(50);await s.camBack(50);
  await s.read('No flowers. No laundry on the lines. Nobody\'s *late* for anything.');await s.wait(40);await s.read('You listen for a while. You can hear yourself *listening*.');await s.wait(20);await s.read('Down on the road, a small boy is standing very still. It\'s *Pip*.');s.bars(false);
}
async function pipTalk(s){
  if(eve())return pipEve(s);
  if(Q('c13_hello')){
    s.bars(true);s.face('player','ch13_pip');await s.say('ch13_pip','Good morning. I am eight.');await s.wait(50);await s.read('He says it *quietly*. His hands are behind his back.');
    const c=await s.choose('ch13_pip','What would you like to talk about?',['Bugs!','PIP. It\'s ME.','Are you all right?']);
    if(c===0){await s.say('ch13_pip','Is that a kind of *oatmeal?*');}
    if(c===1){await s.say('ch13_pip','We use our *indoor* voices.');await s.wait(20);await s.read('You are outdoors.');}
    if(c===2)await s.say('ch13_pip','I\'m fine, thank you. Everyone\'s fine.');
    await s.wait(40);s.face('ch13_pip','left');await s.wait(20);s.face('ch13_pip','right');await s.wait(20);s.face('ch13_pip','player');await s.say('ch13_pip','Can I ask you something?');await s.wait(30);
    await s.say('ch13_pip','Do you ever want to be...');await s.wait(60);await s.say('ch13_pip','...*louder?*');await s.wait(70);s.sfx('type');await s.wait(60);await s.say('ch13_pip','Good morning. I am eight.');await s.wait(30);await s.emote('player','?',40);
    await s.read('He has the plan in his hand. You don\'t remember giving it to him. He\'s holding out the *pen*.');await s.scene('ch13_sheet',{n:2,ink:true,ask:true});setFlag('c13_t',Math.max(2,ticks()));await s.say('ch13_pip','The *baker* has a nice drink. He is on this road. He is *west*.');s.bars(false);s.quest('c13_drink');return;
  }
  if(Q('c13_untidy')&&!flag('c13_u_pip')){
    const c=await s.choose('ch13_pip','Good morning. I am eight.',['Shout something with me.','Good morning.'],{cancel:1});if(c)return;
    s.bars(true);await s.say('ch13_pip','Shout *what?*');const w=await s.choose(null,'',['BEETLES!','BEST DAY EVER!','I\'M EIGHT!']);await s.wait(30);await s.say('ch13_pip',['beetles','best day ever','i\'m eight'][w]+'.');await s.wait(20);await s.read('It\'s the smallest shout you have ever heard. A hedge *flinches*.');s.bars(false);await act(s,'pip');return;
  }
  if(flag('c13_ned')&&!flag('c13_nedgift')){
    setFlag('c13_nedgift');s.sfx('paper');await s.read('You give him Ned\'s drawing.');await s.wait(40);await s.say('ch13_pip','It\'s got too many legs.');await s.wait(90);await s.say('ch13_pip','...Can I *keep* it?');await s.wait(20);await s.read('It\'s already under his sweater.');return;
  }
  if(Q('c13_drink'))return s.say('ch13_pip','Good morning. The *baker* has a nice drink. He is on this road. He is *west*.');
  if(Q('c13_home'))return s.say('ch13_pip','Good morning. Your *house* is east. It is over the bridge.');
  if(Q('c13_sound'))return s.say('ch13_pip','Good morning. I did *not* see it roll north, past your house. I am eight.');
  await s.say('ch13_pip',flag('c13_nedgift')?['Good morning. I am eight.','(His sweater *rustles*.)']:'Good morning. I am eight.');
}
async function pipEve(s){
  const l=G.flags.c13_line;if(l===undefined||flag('c13_said'))return s.say('ch13_pip','Good evening. We\'ve kept your place. He\'s waiting at your *house*.');
  setFlag('c13_said');s.bars(true);await s.say('ch13_pip','Good evening. We\'ve kept your pl-');await s.wait(40);s.sfx('type');await s.wait(50);await s.jump('ch13_pip',3);
  await s.say('ch13_pip',['^I\'M EIGHT!^','^SOMETHING\'S WRONG!^','^MY FAVORITE ANIMAL IS A BEETLE!^'][l]);s.music(null);stare();for(const e of World.ents)if(e.kind==='npc'&&e.id!=='ch13_pip'&&e.id!=='cat13')e.dir=dirTo(e.x,e.y,52,13);await s.wait(100);
  await s.read('He puts both hands over his mouth. Above them, his eyes are *enormous*.');await s.wait(40);await s.read('That was your line. He *said* it.');unstare();s.mapMusic();s.bars(false);
}
async function bakerTalk(s){
  if(eve())return good(s,'ch13_baker');
  if(Q('c13_hello'))return s.say('ch13_baker',['We\'ve got bread. We\'ve got oatmeal.','Say hello to *Pip* first, though. It\'s on your plan. He\'s just east of here.']);
  if(Q('c13_drink')){
    s.bars(true);const c=await s.choose('ch13_baker','Good morning. What would you like? We\'ve got it.',['Hot chocolate, please.','Anything with honey in it?','An apple bun?']);
    if(c===0){await s.say('ch13_baker','Hot *what?*');await s.wait(20);await s.read(['You explain chocolate. You use your *hands*.']);await s.wait(20);await s.say('ch13_baker',['And somebody has to visit all the flowers, or there\'s no *beans?*','Teeny little flies? Called *midges?*']);await s.wait(40);await s.say('ch13_baker','You\'ve got a lovely imagination.');}
    if(c===1){await s.say('ch13_baker',['Honey. Who makes that?']);await s.wait(20);await s.read('You tell him.');await s.wait(60);await s.say('ch13_baker','And they just *let* you have it?');}
    if(c===2){await s.say('ch13_baker','An apple comes off a... *tree*. After a flower. After a *visit*.');await s.wait(30);await s.say('ch13_baker','That\'s a lot of steps, for a bun.');}
    await s.wait(30);await s.say('ch13_baker',['There\'s *water*. We do it *warm*.']);s.sfx('drip');await s.wait(30);await s.read('You drink it. It\'s exactly as warm as you are. You can\'t tell when it\'s *finished*.');await s.wait(30);
    setFlag('c13_t',Math.max(3,ticks()));await s.read('You reach for the plan. It already has your initial on it. It\'s *your* handwriting.');await s.scene('ch13_sheet',{n:3});await s.say('ch13_baker','Now you go *home*. East along the road, over the bridge. First house. *Lovely*.');s.bars(false);s.quest('c13_home');return;
  }
  if(Q('c13_home'))return s.say('ch13_baker','Home is *east*. Along the road, over the bridge. First house. Have a nice sit.');
  if(Q('c13_untidy')&&!flag('c13_u_urn')){
    const c=await s.choose('ch13_baker','Good morning. More water?',['Could I have a crumb?','No, thank you.'],{cancel:1});if(c)return;
    s.bars(true);await s.say('ch13_baker','Just *one?*');await s.wait(20);await s.read(['You eat a slice of bread, looking him in the eye.','You drop a crumb on the counter. You drop a crumb on the *floor*.']);await s.wait(50);await s.say('ch13_baker','There\'s a...');s.bars(false);await act(s,'urn');return;
  }
  await twice(s,'ch13_baker',['Bread, oatmeal and warm water. It\'s all most people *need*.'],['I dream about a color. It\'s brown. You can *eat* it.']);
}
async function agnTalk(s){
  if(eve())return good(s,'ch13_agn');
  if(Q('c13_untidy')&&!flag('c13_u_dan'))return danBlow(s);
  if(!flag('c13_agn')){setFlag('c13_agn');await s.say('ch13_agn',['It\'s back.','I pull it up every morning, and every morning it\'s *back*.']);await s.wait(20);await s.read('It\'s a dandelion. It is the most *yellow* thing you have ever seen.');return;}
  await s.say('ch13_agn',flag('c13_dan')?'That\'s not the same one. That\'s *another* one.':['It doesn\'t match anything. I keep meaning to pull it up.','I keep meaning to.']);
}
async function danTalk(s){
  if(Q('c13_untidy'))return danBlow(s);
  await s.read('A dandelion, in a crack in the path. It\'s *yellow*. It didn\'t ask first.');if(!flag('c13_agn'))return;
  const c=await s.choose(null,'Agnes looks at it. She looks at *you*. She looks away, on purpose.',['Leave it there.','Dig it up, very gently.'],{cancel:0});if(!c)return;
  setFlag('c13_dan');s.sfx('grass');s.refresh();await s.wait(30);await s.read('You\'ve got it, roots and *everything*. It goes in your top pocket, looking out.');await s.say('ch13_agn',['Where are you going to put it?','Somewhere there\'s *nothing*, I hope.']);
}
async function danBlow(s){
  s.bars(true);await s.say('ch13_agn','It turned *white*. I think it\'s almost done being a *flower*.');const c=await s.choose(null,'It\'s gone to seed. There must be two hundred on there.',['Pick it, and blow.','Leave it.'],{cancel:1});if(c){s.bars(false);return;}
  s.sfx('gust');for(let i=0;i<5;i++){World.burst(22*TS+8,22*TS,'spark',12,{v:1.8,c:'#ffffff',g:-.01,life:90});await s.wait(8);}await s.wait(40);await s.read('They go *everywhere*.');await s.wait(30);await s.say('ch13_agn','Two *hundred*.');await s.emote('ch13_agn','heart',40);s.bars(false);await act(s,'dan');
}
async function wenTalk(s){
  if(eve())return good(s,'ch13_wen');
  if(Q('c13_sound'))return shutterTalk(s);
  if(Q('c13_untidy'))return s.say('ch13_wen',[N()?`I heard. That's *${['','one','two','three'][N()]}*. If it gets to *four*, you go in the wheelbarrow.`:'*Four* untidy things, and you go in the *wheelbarrow*. I don\'t make the rules. I just push.',...dont()]);
  await twice(s,'ch13_wen',['I\'m the Tidy Man. If it doesn\'t go with anything, I take it *Away*.','Not that there\'s ever anything. It\'s a very light *wheelbarrow*.'],['I used to sneeze, I think. There\'s nothing here to sneeze *at*.']);
}
async function missTalk(s){
  if(eve())return good(s,'ch13_miss');
  await twice(s,'ch13_miss',['We\'re learning the names of all the animals.','*Sheep.*'],['That\'s the end of the list. It used to be a longer lesson.','There\'s nothing for the others to *eat*, you see.']);
}
async function nedTalk(s){
  if(!flag('c13_x_ch13_ned'))return twice(s,'ch13_ned',['Miss Marrow said draw an animal, so I drew a sheep. So did everyone.'],[]);
  if(!flag('c13_ned')){setFlag('c13_ned');await s.read('He looks at Miss Marrow. He looks at you. He passes you a piece of paper, *low down*.');s.sfx('paper');await s.read('It isn\'t a sheep. It\'s got six legs, and it looks very pleased about it.');await s.say('ch13_ned','I don\'t know what it *is*. Give it to someone who\'d look after it.');return;}
  await s.say('ch13_ned',flag('c13_nedgift')?'Did they like it? Don\'t *say* if they did. Blink.':'Someone who\'d look after it. Someone small. Like *Pip*.');
}
async function catTalk(s){
  if(ck()){s.sfx('blip',{r:2});await s.emote('cat13','heart',30);await s.read(kk()>=5?'The cat got here first. The cat has been waiting for you to *notice* the wall.':'The cat isn\'t surprised.');return;}
  if(!flag('c13_cat')){setFlag('c13_cat');await s.read(['A cat, sitting in the middle of the empty lawn. About where a *doorstep* would be.','Everybody else here is fine. The cat has never once been *fine*. It\'s a cat.']);s.sfx('blip',{r:2});return;}
  await s.read(Q('c13_sound')||Q('c13_untidy')?'The cat is staring at the big metal *door*. Its tail is swishing.':'The cat looks at you as if you\'re the first *real* thing it\'s seen in a while.');
}
async function lotTalk(s){
  if(flag('c13_dan')&&!flag('c13_planted')){
    s.bars(true);await s.read('*NOTHING HERE.*');await s.wait(40);const c=await s.choose(null,'You\'ve still got the dandelion.',['Plant it.','Keep it a little longer.'],{cancel:1});if(c){s.bars(false);return;}
    await s.walk('player',[54,17],{speed:16});s.face('player','right');s.sfx('grass');await s.wait(40);setFlag('c13_planted');s.refresh();s.burst([55,17],'spark',8,{c:'#f8d048'});await s.wait(50);await s.read('There. Now there\'s *something* here.');await s.wait(40);s.sfx('blip',{r:2});await s.emote('cat13','heart',50);s.bars(false);return;
  }
  if(flag('c13_planted'))return s.read('The sign says *NOTHING HERE*. The dandelion hasn\'t *read* it.');
  await s.read(['A square of lawn, next door to yours. The grass is a slightly different *gray*.','The sign says *NOTHING HERE*.']);if(flag('c13_lot'))return;setFlag('c13_lot');await s.wait(30);await s.emote('player','...',60);await s.read('There\'s a whole *house* that isn\'t here.');
}
async function wellTalk(s){
  if(Q('c13_untidy')&&!flag('c13_u_well')){
    const c=await s.choose(null,'The well. It\'s very clean. Even the *bucket* has been polished.',['Hum into it.','Leave it.'],{cancel:1});if(c)return;
    s.bars(true);await s.read('Just five notes. You know how it goes.');s.music(null);for(let i=0;i<4;i++){Sfx('c13_h'+i);s.burst([13,26],'note',2);await s.wait(24);}await s.wait(60);await s.read('Nothing hums back.');await s.wait(80);Sfx('c13_h4',{v:.35});await s.wait(70);await s.emote('player','!',50);s.bars(false);await act(s,'well');return;
  }
  await s.read(flag('c13_wl')?'You shout *hello*. It says hello. It\'s only *you*, though.':['You lean over the well. You wait for it to hum.','You wait a pretty long time.']);setFlag('c13_wl');
}
async function easelTalk(s){
  if(Q('c13_untidy')){
    const c=await s.choose(null,'*THE ANIMALS. 1. SHEEP.* There\'s a piece of chalk.',['Draw number two.','Put the chalk down.'],{cancel:1});if(c)return;
    s.bars(true);for(let i=0;i<3;i++){s.sfx('type',{r:1.4});await s.wait(18);}await s.read('A round body. Six legs. Two feelers, *waving*.');await act(s,'easel');s.bars(false);return;
  }
  await s.read(['*THE ANIMALS.*','*1. SHEEP.*','There\'s a lot of board left over.']);
}
async function binTalk(s){
  if(Q('c13_untidy')){
    const c=await s.choose(null,'A trash can. It\'s never had any trash in it. It gets emptied *every day*.',['Kick it over.','Leave it alone.'],{cancel:1});if(c)return;
    await s.jump('player',2);s.sfx('slam');s.shake(2,10);await s.wait(10);s.sfx('roll');await act(s,'bin');return;
  }
  await s.read('A trash can, for show. There\'s a sticker inside. *"THANK YOU FOR NOT."*');
}
async function puddleTalk(s){
  if(Q('c13_untidy')&&!flag('c13_u_puddle')){const c=await s.choose(null,'The only puddle in Mosswick. It doesn\'t *rain* here. It must have snuck in.',['Jump in it.','Walk around it.'],{cancel:1});if(c)return;
    await s.jump('player',3.4);s.sfx('splash');World.burst(39*TS,22*TS+8,'ring',5,{c:'#a0d4ec'});World.burst(39*TS,22*TS,'spark',22,{v:2,c:'#c0e8f8'});await s.wait(20);await s.jump('player',3.4);s.sfx('splash');await s.wait(10);await act(s,'puddle');return;}
  await s.read(flag('c13_u_puddle')?'There\'s less of it now. It\'s mostly on *you*.':'A puddle. Somebody has put a small cone next to it, and then put the *cone* away.');
}
async function lawnTalk(s){
  if(Q('c13_untidy')&&!flag('c13_u_lawn')){s.bars(true);setFlag('c13_lawn');await s.walk('player','d2');await s.wait(20);await s.read('Your feet are on the *grass*.');for(let i=0;i<3;i++){await s.jump('player',2.6);s.sfx('grass');World.burst(World.player.px+8,World.player.py+12,'leaf',8,{c:'#a8c8a0'});}s.bars(false);await act(s,'lawn');return;}
  if(flag('c13_lawn')||!day())return;setFlag('c13_lawn');await s.wait(10);await all(s,'...');await s.wait(20);await s.read('Everybody has noticed. Nobody has *said* anything. Everybody\'s fine.');
}
async function benchTalk(s){
  s.sfx('step');await s.read(['You sit for a moment.']);await s.wait(70);await s.read(flag('c13_bench')?'You look at the wall. Somebody worked really *hard* on this wall.':'It\'s the bench with the view. The view is a *wall*.');if(!flag('c13_bench')){setFlag('c13_bench');await s.wait(40);await s.read('Somebody has worn a groove in one end of the bench. They couldn\'t *clean* that off. You can\'t clean off a groove.');}
}
// ── the trail, and the shutter ──────────────────────────────
async function nib(s,f,i){
  const T3=[['A crumb of potato. And a line in the dew, about a thumb wide, perfectly *straight*.','Something round was in a *hurry*. It went northeast, up the path beside your house.'],['A leaf, with a bite out of it. One small, neat bite.','Nothing in this village *bites*. The line goes on, straight *north*.'],['Another bite. And a very small *skid mark*.','It goes under a big metal *door*. The *Tidy Man* is standing right next to it.']][i];
  if(flag(f))return s.read(['It went *northeast*, up the path beside your house.','It went *north*, up the path.','It went under the big metal *door*, just *north* of here.'][i]);setFlag(f);await s.read(T3);if(i===0)setFlag('c13_n1');if(i===2){setFlag('c13_n1');setFlag('c13_n2');}
  if(i<2){s.sfx('roll',{v:.4});await s.wait(20);await s.read('*Tk. Tk. Tk.*');}else await s.wait(10);
}
async function shutterTalk(s){
  if(!Q('c13_sound')){return s.read(Q('c13_untidy')?'A big metal door. *AWAY.* You can\'t get in on your own. Somebody has to *put* you Away.':['A big metal door with one word on it. *AWAY.*','So this is where things go when people put them *away*.']);}
  if(!flag('c13_n3'))return s.say('ch13_wen',['I haven\'t seen anything. I was asked *not* to.','If I had, it\'d be very small. It\'d have left a mark on the *ground*, right by my feet.'][flag('c13_x_sh')?1:(setFlag('c13_x_sh'),0)]);
  s.bars(true);if(s.ent('ch13_wen'))s.face('ch13_wen','player');await s.say('ch13_wen','You can\'t go in there. That\'s *Away*.');await s.choose('ch13_wen','',['Something small just went in.','What\'s in there?']);
  await s.say('ch13_wen','Things go Away. *People* don\'t. People are fine.');await s.wait(30);await s.choose(null,'',['What if a person wasn\'t fine?']);await s.wait(50);await s.emote('ch13_wen','...',50);
  await s.say('ch13_wen',['Well. Then they\'d be *untidy*.','One untidy thing, I can ignore. *Four*, and I come with the wheelbarrow. Then you go *Away*.','So stay off the big lawn. Don\'t kick the *trash can*. Don\'t jump in the *puddle*.','And don\'t draw on the *easel*, by the school. They\'re all *west*, over the bridge.']);await s.wait(60);await s.emote('player','bulb',50);for(const f of['c13_n1','c13_n2','c13_n3'])setFlag(f);s.bars(false);s.quest('c13_untidy');
}

// ══ 3. YOUR HOUSE ═════════════════════════════════════════════
defMap('quiethouse',{
  name:'YOUR HOUSE',theme:'ch13_home',music:null,bg:'lab',nofollow:true,nohatch:true,start:[6,9],startDir:'up',gates:{door:[6,9]},rows:R13.house,light:()=>eve()?'#d8ccc8':null,
  objects:[
    ['window_white',2,1,{text:'The window is painted on. There\'s a nice day painted *in* it.'}],['ch13_photo',5,1,{text:['Mushroom Hollow, ten years ago. One child, holding up a jar.','The jar\'s empty. The child is standing a little to the *left*, as if somebody else should be in it.']}],['ch13_cal',8,1,{text:'*TODAY. TODAY. TODAY.* You turn the page. *TODAY.*'}],['ch13_clock',4,1,{text:'Four minutes past seven. You wait. It\'s *still* four minutes past seven.'}],
    ['bed_white',1,3,{text:'A bed. It\'s already been slept in, and made, by somebody who *knew how you like it*.'}],['ch13_sign',3,3,{s:['NOTHING'],text:'You look under the bed. There\'s a label, so you don\'t worry. *NOTHING.*'}],
    ['ch13_books',9,2,{text:'*FINE*, volumes one to forty. There\'s a bookmark at the end of every one.'}],['fridge',12,2,{text:'Water. Some *spare* water.'}],['ch13_spud',10,5,{id:'spud',talk:spudTalk}],
    ['ch13_table',5,5,{k:'plate',if:()=>!eve(),text:'Set for one. One plate, one fork, one glass. They\'ve thought of *everybody*.'}],['ch13_table',5,5,{k:'mugs',if:eve,text:'Two mugs. One of them is yours. It\'s the *right* mug.'}],['chair_white',7,6,{id:'chair',label:'Sit',talk:chairTalk}],['chair_white',4,5,{text:'This one\'s been pushed all the way in. The one on the *other* side of the table is for you.'}],['lamp_floor',12,8,{}],['plant_pot',1,8,{text:'A flowerpot. No flower. It\'s growing *nothing*, very neatly.'}],['door_mat',6,10,{flat:true,solid:false}],
  ],
  npcs:[{id:'ch13_m',sprite:'doctor_human',x:5,y:4,dir:'down',if:eve,talk:offer}],
  exits:[{x:6,y:10,w:2,h:1,to:'quietvillage',at:'home',dir:'down',fixed:true,need:()=>!Q('c13_home'),no:s=>s.read('You only just got home. The plan says *sit down*. There\'s a chair by the table.')}],
  drawOver(g,cx,cy){wash(g,cx,cy,.8,pocketsHere());},
  async onEnter(s){goUnder();if(!flag('c13_hm')){setFlag('c13_hm');s.bars(true);await s.wait(50);await s.read('It\'s your house. There\'s no rope. There\'s no *gift shop*.');await s.wait(30);await s.read('Nobody\'s put your spoon in a case. It\'s in the *drawer*, with one other spoon.');await s.wait(20);await s.read('The plan says *sit down*. There\'s a chair by the table, pulled out for you.');s.bars(false);}
    else if(eve()&&!flag('c13_ev')){setFlag('c13_ev');await s.wait(30);await s.say('ch13_m','There you are. Come sit with me.');}},
});
async function chairTalk(s){
  if(eve())return s.read('Your chair. It\'s been pulled *out* for you.');
  if(!Q('c13_home'))return s.read(Q('c13_sound')?'You could sit down. But something small is rolling around right *outside*.':'It\'s a chair. You\'ve *done* that one.');
  s.bars(true);await s.walk('player',[6,6],{speed:20});s.face('player','right');await s.wait(20);s.sfx('step');await s.read('You sit down.');await s.wait(120);s.sfx('tick');await s.wait(60);s.sfx('tick');await s.wait(60);await s.read('It\'s very...');await s.wait(60);await s.read('It\'s very *quiet*.');await s.wait(110);
  s.sfx('roll',{v:.5});await s.wait(50);await s.emote('player','!',50);await s.read('*Tk. Tk. Tk.*');await s.wait(40);s.sfx('pop',{v:.6});await s.read('*Crunch.*');await s.wait(30);s.face('player','right');await s.pan(10,5,30);await s.read(['There\'s a potato on the counter. There\'s a *bite* out of it.','The bite is the size of a grain of rice.']);await s.wait(30);await s.camBack(20);
  s.spawn({id:'c13_blur',sprite:null,bugSprite:kingId(),x:8,y:7,dir:'down',solid:false});s.sfx('roll');await s.walk('c13_blur','d2',{ghost:true,speed:7});await s.walk('c13_blur','l1 d1',{ghost:true,speed:7});s.despawn('c13_blur');s.sfx('click');await s.wait(30);await s.read('Something very small went under the front door.');
  setFlag('c13_t',4);await s.wait(30);await s.read('On the table, all by itself, the plan has *four* initials on it.');await s.scene('ch13_sheet',{n:4,ink:true});s.sfx('roll',{v:.3});await s.wait(20);await s.read('*Tk. Tk. Tk.* It\'s right *outside* your front door.');s.bars(false);s.quest('c13_sound');
}
async function spudTalk(s){
  if(!R('c13_sound'))return s.read('One boiled potato, on a plate, in the exact middle. No *salt*. There\'s a card. "Salt: by appointment."');
  await s.read(flag('c13_spud')?'You leave it where it is. He might be back for the rest.':['You look at the bite. You\'ve seen that bite before. In buns. In lettuces. In a *hat*.']);setFlag('c13_spud');
}

// ══ 4. AWAY ═══════════════════════════════════════════════════
const HN=['F5','C6','D6','A5','G5'];HN.forEach((n,i)=>defJingle('c13_h'+i,{bpm:96,key:'F',vol:1.1,tracks:{a:{inst:'glass',vol:.5,verb:.5},b:{inst:'hum',vol:.34,verb:.5}},A:{bars:1,ch:'F',a:n+':6 . .',b:n.replace(/\d/,d=>d-1)+':6 . .'},form:['A']},{}));
const typName=()=>flag('c13_typ')?'ch13_typ2':'ch13_typ';
defMap('quietaway',{
  name:'AWAY',theme:'ch13_away',music:'mosswick',bg:'lab',nofollow:true,nohatch:true,start:[19,25],startDir:'up',gates:{door:[19,25]},rows:R13.away,light:'#e8c8a8',
  objects:[
    // the avenue
    ...[[17,12],[22,12],[17,16],[22,16],[17,20],[22,21]].map(([x,y])=>['lantern_post',x,y,{}]),...[[24,12],[31,12]].map(([x,y])=>['string_lights',x,y,{z:17}]),
    // along the back wall
    ['bookcase',2,2,{text:'*STORIES (THE ONES WHERE SOMETHING HAPPENS).*'}],['shelf_jars',5,2,{text:'*SNEEZES.* You hold one up to the light. It\'s one of *Wendell\'s*.'}],['bookcase',8,2,{text:'*JOKES, KNOCK KNOCK.* You put your ear to the glass. *"Who\'s there?"* it says. *"Who\'s there? Who\'s there?"*'}],
    ['ch13_shelf',11,2,{k:'hum',text:['*A HUM. ONE.*','It\'s the only jar on the shelf that\'s warm. You can feel it in your *teeth*.']}],
    ['ch13_shelf',14,2,{k:'name',text:['*NAMES, NOT NEEDED.* Little cards. *DEET. MARGO. SEVENTEEN. HER MANYNESS (EST. 11,000,000).*','There\'s one that\'s been handled so often it\'s gone soft. *KING.*']}],
    ['ch13_shelf',23,2,{k:'name',text:'*DRAFTS.* Page after page. *"Good morning. I am eight."* There\'s a whole box of just that.'}],
    ['ch13_shelf',26,2,{k:'choc',text:['*CHOCOLATE (ALL).*','You have one. You have another one. You put one in your *sleeve*, in case.']}],['ch13_shelf',29,2,{k:'sound',text:['*SOUNDS (LOOSE).* Little jars. You open one. *Rain on a tent.* You shut it, quickly.','You open it again.']}],['ch13_shelf',32,2,{k:'smell',text:'*SMELLS.* Cut grass. Old books. *Dog, wet.* Somebody has kept them in order of how much they\'d be missed.'}],
    // what they took off the green
    ['rug_round',2,7,{}],['banner_bunting',2,5,{}],['drumkit',3,7,{text:'The Mosswick Silver Band. *All* of it.'}],['ch13_gram',6,8,{text:'A gramophone, playing to itself. It\'s *that* tune. You\'d know it anywhere.'}],['balloon',1,9,{}],['balloon',8,5,{seed:4}],['balloon',1,5,{seed:1}],
    ['clothesline',9,6,{text:'*LAUNDRY (ALL).* It\'s still wet. It\'s still got the *wind* in it.'}],['scarecrow',14,6,{text:'It\'s still wearing your old school sweater.'}],['umbrella_table',8,9,{}],['bike',3,11,{text:'The bakery bike. Somebody has taken the sock off the bell. You ring it. *Ding.* You ring it *eleven times*.'}],
    ['statue_kid',12,9,{text:'It\'s you, asleep. Somebody has been dusting the *nose*. You can tell who. There\'s ink on it.'}],['ch13_sign',15,10,{s:['SOMEBODY'],c:'#8c6040',text:'*STATUE OF SOMEBODY.* They sent the *some* Away, too.'}],
    // spares
    ['ch13_sky',23,7,{v:0,text:'A sky, spare. It says *THIS WAY UP* on it. Twice.'}],['ch13_sky',26,7,{v:1,text:'An evening, spare. It\'s hardly been used.'}],['ch13_sky',29,7,{v:2,text:['A night. It\'s been painted by somebody who had only had stars *described* to them.','They\'ve put one in the wrong place, and then gone back and made it a *moth*.']}],
    ['honey_stall',34,6,{text:'*HONEY (ALL).* It\'s lit from the inside. Nobody has put a lid on it. Nobody had the *heart* to.'}],['pastry_case',36,9,{text:'Napper buns. They\'re still *sighing*.'}],
    ['parcel_stack',23,10,{text:['*BIRTHDAYS (10).* Ten parcels. They\'ve all got *your* name on them.','Nobody has opened them. They\'ve been kept *wrapped*.']}],['crate_stack',26,11,{text:'*BEING LATE (ALL).* It was supposed to get here on Tuesday.'}],
    ['umbrella_table',30,10,{text:'*SUMMER VACATION.* There\'s still sand in it. There\'ll *always* be sand in it.'}],['balloon',35,11,{seed:2}],['birdbath',37,11,{text:'*BIRDS (1).* It\'s having a bath. It doesn\'t want to talk about it.'}],
    ['ch13_view',17,2,{text:['*VIEW (FROM BENCH).* Barley, all the way down to the river.','It\'s been hung a tiny bit *crooked*. On *purpose*, you think.']}],['ch13_desk',18,6,{id:'desk',talk:deskTalk}],
    // leaves, and what they fell off
    ['ch13_heap',2,18,{text:['Every leaf that ever fell in Mosswick. They\'re all *here*. They\'re all still leaves.','You\'d think something would have come along and *dealt* with them.']}],['ch13_sign',12,17,{s:['LEAVES'],c:'#8c6040',text:'*LEAVES (ALL).* A note: *"Where does it GO, normally?"* Another note, under it: *"Nobody left to ask."*'}],['leaf_pile',1,23,{}],['leaf_pile',10,23,{}],['leaf_pile',8,25,{}],
    ['bigtree',13,22,{text:['The Green Oak. The real one. The one outside is a *cube*. This is where the rest of it went.','Somebody has left the swing on.']}],['haystack',3,24,{text:'Hay fever. In its original packaging.'}],['crate_stack',1,26,{}],['crate',6,26,{}],['crate_stack',17,26,{}],
    // flowers, by the armful
    ...[[24,17],[26,17],[28,17],[25,19],[27,19],[29,19],[37,21],[34,25],[36,25],[23,20]].map(([x,y])=>['tulip',x,y,{}]),...[[23,18],[25,18],[27,18],[29,18],[24,20],[26,20],[38,25]].map(([x,y])=>['sunflower',x,y,{}]),['bigflower',37,24,{}],['bigflower',23,24,{}],
    ['ch13_sign',22,19,{s:['FLOWERS'],c:'#c05878',text:['*FLOWERS (ALL).* Reason: *"No visitors."*','They\'re all facing the *door*.']}],
    ['ch13_sign',33,23,{s:['POND','TOP OF'],c:'#4878c8',text:'*POND (TOP OF).* The bottom is still at the pond.'}],['ch13_duck',27,24,{text:'A duck. It has a label on it. The label says *DUCK*. It keeps trying to eat the label.'}],['ch13_duck',30,23,{v:1}],['ch13_duck',29,25,{v:1}],['lilypad',26,23,{}],['lilypad',32,24,{}],['lilyflower',28,22,{}],['ch13_frog',24,25,{text:'A frog. It looks at you as if you\'re *late*.'}],
    // the house that isn't there, the string, and the hole
    ['house',31,17,{roof:'#5878c8',text:['It\'s *Jesse\'s house*. The blue one. All of it.','The front step has gone down in the middle, where somebody *sat*.']}],['ch13_sign',30,20,{s:['JESSE'],c:'#4878c8',text:['*JESSE (1).* The label\'s been typed very *fast*.','"Would not go in the box."']}],
    ['ch13_can',37,19,{id:'can',talk:canTalk}],['ch13_hole',36,2,{id:'hole',talk:holeTalk}],['parcel',38,17,{}],['crate_stack',38,22,{}],['door_mat',19,26,{flat:true,solid:false}],
  ],
  npcs:[
    {id:'ch13_typ',name:'THE TYPIST',sprite:'ch13_typ',x:20,y:8,dir:'up',talk:typistTalk},
    ...[4,6,8].map((x,i)=>({id:'spare'+i,name:'PIP (SPARE)',sprite:'ch13_pip',x,y:14,dir:'down',noturn:true,talk:s=>s.say('ch13_spare',[['...','(He isn\'t plugged in.)'],['Good m-','(That\'s all there is in him.)'],['...','(You straighten his collar.)']][i])})),
    {id:'cat13b',name:'CAT',sprite:'cat',x:30,y:14,dir:'right',talk:async s=>{s.sfx('blip',{r:2});await s.emote('cat13b','heart',30);await s.read(['The cat again. You didn\'t see it come in. Nobody *put* it Away. It just goes where it likes.']);}},
  ],
  exits:[{x:19,y:27,w:2,h:1,to:'quietvillage',at:'away',dir:'down',fixed:true,need:'c13_eve',no:s=>s.read(['The big metal door won\'t open from this side. That\'s what *Away* means.','Maybe somebody in here can send you *back*.'])}],
  async onEnter(s){goUnder();if(!flag('c13_aw')){setFlag('c13_aw');s.rest('quietaway',19,25,'up');s.music(null);s.bars(true);await s.wait(60);await s.emote('player','!',40);s.music('mosswick',{restart:true});s.flash('#fff4d0',30);await s.pan(9,20,90);await s.wait(20);await s.pan(31,20,120);await s.wait(20);await s.pan(20,7,110);await s.wait(30);await s.camBack(60);
      await s.read('*Color.* It\'s all here. They didn\'t get rid of it. They just put it *Away*.');await s.wait(20);await s.read('A tiny voice is saying, *"Hello?"* It\'s to the *east*, past the blue house.');s.bars(false);}},
});
async function canTalk(s){
  if(flag('c13_tin'))return s.read(['A tin can on a string. The string goes up into the dark. It\'s still *warm*.','Somebody is *typing*, over to the west, at the top of the red carpet.']);
  // every time Jesse says something the string jumps, and a bit of colour comes back round the can
  const can=World.objs.find(o=>o.o.id==='can'),line=async()=>{if(!can)return;can.o=Object.assign({},can.o,{warm:Math.min(76,(can.o.warm||14)+7),up:10});World.burst((can.x+.5)*TS,(can.y-1.4)*TS,'note',2,{v:.5,g:-.02,life:44,c:'#ffe8a0'});for(let i=0;i<12;i++){can.x=can.x0+(i%4<2?.09:-.09)*(1-i/12);await s.wait(1);}can.x=can.x0;};if(can)can.x0=can.x;
  s.bars(true);await s.read('A tin can, on a string. The string goes up through the ceiling. It\'s *twitching*.');await s.read('You hold it to your ear.');s.music(null);await s.wait(30);s.pan(37,18,240);await s.wait(40);
  const j=async(t,o)=>{for(const p of Array.isArray(t)?t:[t]){line();await s.say('ch13_tin',p,Object.assign({pic:null},o));}};
  await j('...ello? *Hello?* Is this... How do you *tell* if...');await s.wait(40);await j('{name}. It\'s me. I\'ve got the other *end*.',{name:'JESSE'});await s.wait(50);await s.emote('player','!',40);
  const J=t=>j(t,{name:'JESSE'});await J('They\'ve got you in a *chair*. You\'re asleep. You\'re *smiling*. I don\'t like it.');await J('Doc\'s shouting at somebody with a clipboard. He\'s really bad at it. He keeps saying *sorry*.');
  const c=await s.choose('ch13_tin','',['I can hear you!','It\'s nice here. It\'s horrible.','Is King there?'],{name:'JESSE',pic:null});await s.wait(40);await J(['I don\'t know if you can hear me. I\'m going to keep going. I\'m *good* at that.','I don\'t know if you can hear me. I\'ll keep going. I did ten years of it *last* time.','I can\'t... You\'ve gone all crackly.'][c]);
  await s.wait(30);await J('King went in after you. He just walked at the wall. He kept on walking at it till there was a *hole*.');await J('He\'s the size of a *grape*, {name}.');await s.wait(50);
  await J('So whatever they give you, don\'t sign it. Don\'t *initial* anyth-');s.sfx('click');if(can)for(let i=0;i<30;i++){can.o.warm*=.9;await s.wait(1);}if(can)can.o.warm=0;await s.wait(60);await s.read('The string goes slack.');await s.wait(50);await s.choose(null,'',['...I initialed it four times.']);await s.wait(30);
  setFlag('c13_tin');s.sfx('type');await s.wait(40);s.sfx('type');await s.wait(40);s.sfx('tick');await s.read('Somebody is *typing*. It\'s coming from the west, at the top of the red carpet.');await s.camBack(30);s.mapMusic();s.bars(false);
}
async function holeTalk(s){
  await s.read(['A hole in the baseboard. It\'s been *chewed*. It\'s exactly as wide as a grape.','There\'s light on the other side. It\'s a color you\'d forgotten to *miss*.']);
  if(!flag('c13_hole')){setFlag('c13_hole');await s.wait(20);await s.read('You put your eye to it. You put your ear to it. Somewhere, a very long way off, somebody is *arguing about a chair*.');}
}
async function deskTalk(s){
  await s.say('ch13_page',['PIP: Good morning. I am eight.','BAKER: We\'ve got it.','WENDELL: Hm.'],{pic:null});
  await s.say('ch13_page','THE PATIENT walks up to the desk.',{pic:null});await s.say('ch13_page','THE PATIENT reads this.',{pic:null});await s.wait(40);await s.say('ch13_page','THE PATIENT looks up.',{pic:null});await s.wait(50);await s.emote('player','!',50);
  if(!flag('c13_desk')){setFlag('c13_desk');s.sfx('type');await s.wait(20);await s.say('ch13_page','CAT: (declined.)',{pic:null});}
}
async function typistTalk(s){
  if(flag('c13_eve'))return s.say('ch13_typ2','You\'re on! He\'s waiting at your *house*. I\'ve got to do everybody\'s good evenings.');
  if(!flag('c13_tin'))return s.say('ch13_typ',['...*"Lovely,"*... period... New line...','(They haven\'t seen you. Something is *talking*, over on the east side, past the blue house.)']);
  s.bars(true);s.face('ch13_typ','up');await s.say('ch13_typ','...*looks... up.* New line.');await s.wait(40);s.face('ch13_typ','player');await s.emote('ch13_typ','!',50);
  await s.say('ch13_typ','Oh! You\'re not supposed to be here till *page forty!*');setFlag('c13_typ');await s.say('ch13_typ2',['I do the village. All of it. I\'m in Returns, technically.','They said it needed somebody who could *spell*.']);
  const c=await s.choose('ch13_typ2','',['You do *everybody?*','Where did the bugs go?']);
  if(c===0)await s.say('ch13_typ2',['All the voices. I do a pretty good *Wendell*.','I tried to do the cat. The cat just *looked* at me.']);
  await s.say('ch13_typ2',c?'Crossed out. Page one. Somebody from upstairs did it with a *ruler*.':'I used to do bugs. They\'re crossed out. Page one. Somebody from upstairs did it with a *ruler*.');
  await s.say('ch13_typ2',['Have you ever tried to write a *breakfast* with no bugs in it?','I lost the birds by lunchtime.']);
  await s.wait(30);await s.say('ch13_typ2','Is it... Is it any *good?*');const g=await s.choose('ch13_typ2','',['It\'s very tidy.','Pip should be shouting.','I\'d like to go home.']);
  if(g===0){await s.say('ch13_typ2','Thank you.');await s.wait(40);await s.say('ch13_typ2','That\'s what I was *afraid* of.');}
  if(g===1){await s.say('ch13_typ2','I *had* him shouting. They put a line through it.');await s.wait(30);await s.read('The Typist takes out a piece of paper, folded very small. *"BEST! DAY! EVER!"*');await s.say('ch13_typ2','I kept it.');}
  if(g===2)await s.say('ch13_typ2','That\'s the last page. It\'s *kind*. They were very firm about that. It had to be kind.');
  // and now it's your go
  await s.wait(30);await s.say('ch13_typ2',['I\'ve still got tonight to do.','...*You* do it.']);await s.walk('player',[19,8],{speed:16});s.face('player','up');s.music(null);
  const m=Scenes.push('ch13_type')&&Scenes.top;await s.wait(24);const w=await s.choose('ch13_typ2','Weather first. Just hit the keys. I always put *"fine"*.',['Raining buns.','Snowing upward.','Raining frogs.']);await m.type(0,WX[w]);G.flags.c13_wx=w+1;await s.say('ch13_typ2',['Can it *do* that?','It only comes *down*. I think. I\'ve never typed it to see.','What\'s a... No. I\'ll look it *up*.'][w]);
  const h=await s.choose('ch13_typ2','Your house. I usually just put *"house"*.',['It\'s got a hat on.','It\'s got six legs.','It\'s got a mustache.']);await m.type(1,HS[h]);G.flags.c13_hs=h+1;await s.say('ch13_typ2',['I guess that\'ll keep it *warm*.','Six. Is that the right *number?*','I\'ll want the wide *paper*.'][h]);
  const l=await s.choose('ch13_typ2','And one line for *Pip*. They never read it back.',["I'M EIGHT!","SOMETHING'S WRONG!",'MY FAVORITE ANIMAL IS A BEETLE!']);await m.type(2,PIPS[l]);G.flags.c13_line=l;
  await s.say('ch13_typ2',['Capitals. *Goodness*.','Capitals. *Goodness*. Well. He\'d know.','What\'s a *beetle?* No. Don\'t tell me. I\'ll only want one.'][l]);Scenes.pop();s.face('ch13_typ','player');s.face('player','ch13_typ');await s.wait(20);
  s.music(null);s.sfx('chime');await s.wait(50);await s.read('A telephone. The Typist picks it up, and stands up *straight*.');await s.say('ch13_typ2',['Yes. Yes, they\'re here. No. No, they just *showed up*.','Yes. The doctor is *kind*. I know. I typed it in *capitals*.']);await s.wait(30);
  await s.say('ch13_typ2','That\'s your cue. The doctor\'s waiting for you at your *house*. It\'s late.');await s.wait(20);await s.say('ch13_typ2','It gets late when I *type* it.');setFlag('c13_eve');s.sfx('type');await s.wait(20);await s.fadeOut(24);await s.wait(20);s.bars(false);s.rest('quietvillage',49,11,'down');s.quest('c13_offer');await s.warp('quietvillage','away','down','fade');
  await s.wait(30);await s.read('It\'s evening. Everybody has come out to see you *home*. Your house is just south of here.');
  if(G.flags.c13_wx){s.bars(true);await s.wait(40);await s.emote('player','!',40);await s.read(['It\'s raining *buns*.','It\'s snowing. It\'s going the *wrong way*.','A frog lands on your foot. It looks as surprised as *you* are.'][G.flags.c13_wx-1]);await s.pan(47,16,60);await s.wait(70);await s.read(['Your house has a *hat* on.','Your house has *legs*. It\'s being very good about it.','Your house has a *mustache*.'][G.flags.c13_hs-1]);await s.wait(20);await s.camBack(30);await s.read('Everybody is being very *polite* about it.');s.bars(false);}
}

// ══ 5. THE KINDEST OFFER ══════════════════════════════════════
async function offer(s){
  s.bars(true);await s.walk('player',[6,6],{speed:18});s.face('player','up');s.face('ch13_m','down');s.music('ward');await s.say('ch13_m','I\'ve made coffee.');await s.wait(20);await s.read('It\'s the right color. It\'s the right *temperature*. There\'s no *dirt* in it.');await s.wait(40);
  if(G.flags.c13_wx)await s.say('ch13_m',[['It\'s raining *buns*. That\'s nobody\'s fault.','It\'s snowing *up*. I\'m sure it\'ll stop when it gets there.','There was a frog on the step. I\'ve told him we\'re *full*.'][G.flags.c13_wx-1],['And the house has a hat on. We\'ll have it *off* by morning.','And I felt the house *stand up*, a minute ago. We\'ll have a word with it.','And the house has a mustache. I said good evening to it, to be *safe*.'][G.flags.c13_hs-1]]);
  await s.say('ch13_m',['You\'ve seen what\'s behind the big metal *door*, I imagine. People do.','I\'m not going to tell you this is *real*. You\'re too smart for that.']);await s.wait(50);
  await s.say('ch13_m',['It\'s just *finished*. There\'s nothing left that can go *wrong*.','Nobody\'s late. Nobody\'s mad. Nobody has ever sat on a step for ten years, waiting for anybody.']);await s.wait(60);
  await s.say('ch13_m',['It\'s very *loud*, where you\'ve been. And things get taken away from you.','You\'ve lost ten years already. What if it\'s *more?*']);await s.wait(50);
  await s.say('ch13_m','Nothing can be taken away from you here. We checked. There isn\'t *anything*.');await s.wait(80);
  await s.say('ch13_m','You could just... stop. You must be so *tired*.');await s.wait(60);await s.say('ch13_m','There\'s only the last line left. It\'s not a hard one.');s.music(null);await s.scene('ch13_sheet',{n:4,last:true});
  let c=await s.choose('ch13_m','You don\'t have to say anything *clever*.',['I\'ll stay.','I want to go home.','Where\'s King?']);
  if(c===2){await s.wait(30);await s.read('He looks for him on the list. He looks *carefully*. He turns the page over, to be sure.');await s.wait(40);await s.say('ch13_m','I\'m so sorry. There isn\'t a King.');await s.wait(50);s.sfx('roll',{v:.4});await s.wait(40);await s.read('*Tk. Tk. Tk.*');await s.wait(60);await s.say('ch13_m','...Old house.');await s.wait(20);c=await s.choose('ch13_m','So. Will you?',['I\'ll stay.','I want to go home.']);}
  await s.wait(30);if(c===0){await s.say('ch13_m','Thank you.');await s.wait(40);await s.say('ch13_m','It\'s very *restful*, when somebody says yes.');}
  else{await s.say('ch13_m','But you *are* home.');await s.wait(40);await s.read('He isn\'t mad. He says it the way you\'d tell somebody their *shoelace* was undone.');}
  await s.wait(40);await s.say('ch13_m','It doesn\'t really matter which you say. We never needed your *signature*.');await s.wait(30);await s.read('He turns the plan over. There\'s something on the *back*.');await s.scene('ch13_sheet',{back:true});await s.wait(20);
  await s.say('ch13_m','You\'ve been very *thorough*.');await s.wait(50);await s.say('ch13_m','I do regret the inconvenience.');await s.fadeOut(80,'#f0f0ee');await s.wait(40);
  await s.title(['You stayed.','Nothing else happened.'],{bg:'#f0f0ee',color:'#8a8c94',hold:230});
  await s.scene('credits',{fake:true});
  // whatever happens next, it isn't tidy
  setFlag('c13_cracked');G.flags.c13_k=0;WASH.king=0;s.music(null);s.rest('quietvillage',47,20,'down');s.quest('c13_king');await s.warp('quietvillage',47,20,'left','white');s.music(null);await afterwards(s);
}
async function afterwards(s){
  s.bars(true);await s.wait(70);await s.emote('player','...',50);s.sfx('roll');await s.wait(30);for(let i=0;i<3;i++){await s.jump('c13king',1.6);}await s.wait(20);s.face('player','left');await s.emote('player','!',40);
  const k=World.ent('c13king');if(k){await s.walk('c13king',[46,20],{speed:20});}await s.wait(20);await s.emote('c13king','heart',60);await s.wait(20);await s.read('It\'s *King!* He rolled right through *THE END*. There\'s a piece of the N stuck to his back.');await s.wait(40);
  await s.read(['There\'s a sheet of paper on the ground. *FORM 1-A, PAGE 2 OF 2.*','Your four initials are on it. There\'s a neat *rolling track* straight through every one of them.']);setFlag('c13_page');await s.wait(30);
  await s.choose(null,'',['King!','You came.','(Pick the N off him.)']);await s.wait(20);for(let i=0;i<4;i++){if(k)k.dir=DIRN[i%4];await s.wait(7);}await s.read('He\'s off along the road, *west*. He keeps stopping, to see if you\'re coming.');
  s.sfx('roll');await s.walk('c13king',[44,20],{speed:7,ghost:true});s.face('c13king','right');s.bars(false);
}

// ══ 6. NOT FINE ═══════════════════════════════════════════════
let ROLLING=false;
async function roll(s){
  const k=kk();if(k>=6||ROLLING||!s.ent('c13king'))return;ROLLING=true;try{
  const n=k+1,[x,y]=KP[n];s.bars(true);s.sfx('roll');s.burst('c13king','spark',6,{c:'#f8e070'});
  if(n===1){await s.walk('c13king',[x,y],{speed:7,ghost:true});G.flags.c13_k=1;s.refresh();await s.wait(20);s.face('a_w1','a_w2');s.face('a_w2','a_w1');await s.emote('a_w1','!',30);await s.say('a_w1','We\'ve been waiting for a bus for *ELEVEN YEARS!*');await s.say('a_w2','There isn\'t a BUS!');await s.say('a_w1','There\'s no ^BUS!^');await s.jump('a_w1');await s.jump('a_w2');s.burst('a_w1','heart',5);}
  else if(n===2){await s.walk('c13king',[x,y],{speed:7,ghost:true});await s.pan(33,17,24);G.flags.c13_k=2;s.refresh();s.sfx('pop');s.burst([31,17],'star',12);await s.wait(30);await s.emote('a_pet','!',40);await s.say('a_pet','It\'s *SOMEBODY!* It\'s a statue of SOMEBODY! I\'ve got something to *DUST!*');await s.say('a_ned','MISS MARROW! It\'s got SIX LEGS! It was on the BOARD! It\'s *REAL!*');await s.say('a_miss','Two. Two animals. *Class*. We\'re going to need more *chalk*.');s.mapMusic();await s.camBack(24);}
  else if(n===3){
    s.music(null);await s.walk('c13king',[x,y],{speed:7,ghost:true});await s.wait(30);await s.pan(20,20,30);await s.say('ch13_pip','Good evening. I am...');await s.wait(40);s.sfx('type');await s.wait(40);await s.say('ch13_pip','Good evening. I am...');await s.wait(40);
    await s.walk('c13king','l1 u1',{speed:10,ghost:true});s.sfx('pop');s.shake(1,6);await s.read('King bumps into his shoe.');await s.wait(50);if(s.ent('stiff_pip'))s.ent('stiff_pip').dir='down';await s.emote('stiff_pip','...',50);await s.say('ch13_pip','...i\'m eight');await s.wait(50);await s.say('ch13_pip','I\'m eight.');await s.wait(40);
    G.flags.c13_k=3;WASH.king=96;s.refresh();s.place('c13king',20,20);await s.say('a_pip','^I\'M EIGHT!^');s.shake(4,30);s.flash('#fff4c0',24);s.sfx('bloom');s.music('mosswick',{restart:true});for(const e of World.ents)if(e.kind==='npc'&&e.id!=='c13king'&&e.id[0]==='a')s.jump(e.id,3);
    for(let i=0;i<6;i++){World.burst(rnd(14,27)*TS,rnd(17,24)*TS,pick(['petal','star','leaf','note']),14,{v:1.8,c:pick(['#f8d048','#f06080','#70d0f8','#90e060','#fff'])});await s.wait(9);}
    await s.say('a_pip',['I\'M EIGHT AND I\'M *NOT FINE!*','I\'M ^AWESOME!^']);await s.wait(20);await s.say('a_baker','I\'M *STARVING!* I\'ve been starving for *YEARS!* It was *BROWN!* It was *CHOCOLATE!*');await s.say('a_wen','Ah. Ah. *Ah-*');await s.wait(30);s.sfx('explode');s.shake(8,30);World.burst(24*TS,20*TS,'leaf',40,{v:2.6,c:'#8ac858'});await s.say('a_wen','^CHOO!^ Oh, that\'s *MARVELOUS*.');
    await s.say('a_agn','Leave it! Leave ALL of it! Look at this *beautiful MESS!*');s.camBack(20);await s.walk('c13king',[x,y],{speed:8,ghost:true});
  }
  else if(n===4){await s.walk('c13king',[x,y],{speed:7,ghost:true});G.flags.c13_k=4;s.refresh();}
  else if(n===5){await s.walk('c13king',[x,y],{speed:7,ghost:true});G.flags.c13_k=5;s.refresh();if(!flag('c13_left'))await lastWord(s);}
  else{await s.walk('c13king',[x,y],{speed:7,ghost:true});G.flags.c13_k=6;s.refresh();s.face('c13king','up');await s.wait(20);await s.pan(21,6,40);await s.read('King has stopped to the *northeast*, at the big white *wall*. He looks at it. He looks at *you*.');await s.camBack(20);}
  s.bars(false);}finally{ROLLING=false;}
}
async function lastWord(s){
  if(flag('c13_left'))return;s.bars(true);const m=s.ent('ch13_m2');if(m){await s.walk('player',[14,10],{speed:16});s.face('player','ch13_m2');s.face('ch13_m2','player');}
  await s.say('ch13_m','So. You\'re going.');await s.wait(30);await s.say('ch13_m',['It won\'t be like this. Somebody will be *late*. Something will get lost.','You\'ll get your heart broken by something with *six legs*.']);
  const c=await s.choose('ch13_m','',['I know.','Come with us.','Are you all right?']);await s.wait(30);
  if(c===0)await s.say('ch13_m','Yes. I thought you\'d say that.');if(c===1){await s.say('ch13_m','Oh, I don\'t... I\'m only on *this* page.');await s.wait(30);await s.say('ch13_m','That was a nice thing to say, though.');}if(c===2){await s.say('ch13_m','I\'m f-');await s.wait(60);await s.say('ch13_m','...Hang on. That isn\'t in *here*.');}
  await s.wait(50);await s.read('King rolls up to his shoe, and looks him over.');s.face('ch13_m2','down');await s.wait(40);await s.say('ch13_m','So *that\'s* a bug.');await s.wait(80);await s.emote('ch13_m2','heart',50);if(flag('c13_eye'))await s.say('ch13_m',flag('c13_eye')===2?'You *did* see him. On the desk.':'He went right across my *desk*, you know. I didn\'t want to *say*.');await s.say('ch13_m','He\'s much smaller than I\'d have thought.');await s.wait(40);
  await s.say('ch13_m','What\'s coffee like, with the *dirt* in it?');await s.wait(30);await s.choose(null,'',['The coffee? Awful.','He loves it.']);await s.wait(30);await s.say('ch13_m','I would have liked to *try* that.');await s.wait(30);await s.read('He steps to one side. He holds an *invisible door* open for you.');setFlag('c13_left');await s.walk('ch13_m2','l2',{speed:22});s.face('ch13_m2','right');await s.wait(20);s.bars(false);
}
async function awake(s,id){
  const L={a_w1:'I\'m going to WALK! In a DIRECTION!',a_w2:'He\'s called *Gerald!* I ASKED!',a_pet:'I\'m going to need a *rope*. And a *ticket booth*. And a SPOON!',a_miss:'*Three!* The cat counts! We\'d been *stepping over* it!',a_ned:'I drew it a FRIEND!',a_ott:'WHAT DOES A BIRD EAT? *THOSE!* IT EATS *THOSE!*',a_fig:'I\'m going to be something DIFFERENT! I\'m going to be a *DIGGER!*',
    a_pip:kk()>=6?['He\'s STUCK! He\'s at the big white *WALL!* Up NORTH, by the bench! Go HELP him!','THIS IS THE BEST DAY! It\'s the only day! *IT\'S STILL THE BEST ONE!*']:flag('c13_nedgift')?['LOOK! It\'s on my SWEATER! It\'s got TOO MANY LEGS!','It\'s the RIGHT AMOUNT of too many!']:['GO AFTER HIM! He\'s getting AWAY! He\'s got a HAT!','THIS IS THE BEST DAY! It\'s the only day! *IT\'S STILL THE BEST ONE!*'],a_agn:'Two hundred! I *counted!* I\'m going to let them get *everywhere!*',a_wen:'Nine more, I think. I can feel them *lining up*. Glorious.',a_plum:'It goes *UP!* The tune! It went UP! I *KNEW* it!',a_horn:'You *BLOW* in it! That\'s what the hole\'s for!',a_baker:'It\'s the *MIDGES!* It was the midges the WHOLE TIME! Bless their tiny *knees!*',a_dot:'It\'s all *different!* I have no idea what ANY of it is! I RAISED the prices!'}[id];
  const e=s.ent(id);if(e)s.jump(id,2);await s.say(id,L);
}
/** DOC's arm, in at the top of the hole. Whoever wears the sprite is the hand. */
const A13={grip:0};
{const draw=Chars.draw,SX=367,SY=18,disc=(g,x,y,r,c)=>{g.fillStyle=c;for(let j=-r;j<=r;j++){const w=Math.floor(Math.sqrt(r*r+r*.6-j*j));g.fillRect(Math.round(x)-w,Math.round(y)+j,w*2+1,1);}};
  Chars.draw=function(g,id,x,y,dir='down',fr=0,o={}){if(id!=='ch13_arm')return draw.call(Chars,g,id,x,y,dir,fr,o);
    const L=Math.hypot(x-SX,y-SY)||1,ux=(x-SX)/L,uy=(y-SY)/L,n=Math.ceil(L/1.5),P=[];for(let i=0;i<=n;i++){const k=i/n*(1-7/Math.max(L,14)),b=Math.sin(k*Math.PI)*L*.09;P.push([SX+(x-SX)*k+b,SY+(y-SY)*k]);}
    g.save();g.beginPath();g.moveTo(286,28);g.lineTo(361,26);g.lineTo(380,36);g.lineTo(424,130);g.lineTo(286,130);g.closePath();g.clip();
    for(const[X1,Y1]of P)disc(g,X1,Y1,6,'#3a3c58');disc(g,x,y,5,'#3a3c44');
    const F=A13.grip?[[-5,3],[-2,5],[2,5],[5,3]]:[[-6,4],[-2,7],[2,7],[6,3]];for(const[a,b]of F){g.fillStyle='#3a3c44';g.fillRect(Math.round(x)+a-2,Math.round(y)+b-4,4,6);}
    disc(g,x,y,4,'#ccd2b4');for(const[a,b]of F){g.fillStyle='#ccd2b4';g.fillRect(Math.round(x)+a-1,Math.round(y)+b-4,2,5);}g.fillStyle='#a4ac90';g.fillRect(Math.round(x)-2,Math.round(y)+2,5,1);g.fillStyle='#e4e8d0';g.fillRect(Math.round(x)-2,Math.round(y)-2,3,1);
    for(const[X1,Y1]of P)disc(g,X1,Y1,5,'#c4cbdc');for(const[X1,Y1]of P)disc(g,X1-1,Y1,4,'#f2f4f8');const[ex,ey]=P[P.length-1];disc(g,ex,ey,5,'#2c3f80');disc(g,ex-ux*2,ey-uy*2,5,'#f2f4f8');g.restore();};
}
/** The wall the bench has been looking at. */
async function wallTalk(s){
  if(!ck())return s.read(flag('c13_wt')?'The wall. It\'s the only thing in Mosswick that *doesn\'t* want you to look at it.':(setFlag('c13_wt'),['A wall, where the view was. It has been cleaned so often there\'s a *shine* on it.','You knock. It sounds as if there\'s an awful lot *behind* it.']));
  if(flag('c13_done'))return s.read('The wall is gone. There\'s the *view*. Barley, all the way down.');
  if(kk()<6)return s.read('It\'s only a wall. King isn\'t here yet. He\'s still on the road.');
  const at=G.flags.c13_w||0;s.bars(true);await s.walk('player',[22,6],{speed:14});s.face('player','up');const K0='c13king';
  if(at<1){s.place(K0,21,7,'up');await s.wait(30);await s.read('King looks at the wall. He backs up a little.');await s.walk(K0,'d1',{speed:26,ghost:true});await s.wait(20);s.sfx('roll');await s.walk(K0,'u2',{speed:5,ghost:true});s.sfx('slam');s.shake(3,14);G.flags.c13_w=1;s.refresh();await s.wait(40);await s.emote(K0,'star',40);await s.wait(20);}
  if(at<2){s.place(K0,21,6,'up');await s.read('He backs up a *lot*.');await s.walk(K0,'d2',{speed:22,ghost:true});await s.wait(30);s.sfx('roll');await s.walk(K0,'u2',{speed:4,ghost:true});s.sfx('slam');s.sfx('glass');s.shake(5,20);G.flags.c13_w=2;s.refresh();await s.wait(50);await s.read('There\'s light in the cracks. It\'s *warm*. It smells like barley.');}
  s.place(K0,21,6,'up');const c=await s.choose(null,'It\'s a very big wall. King is a very small *bug*.',['Push it with him.','Get a running start with him.']);if(c===1){await s.walk('player','d2',{speed:20});s.face('player','up');}await s.walk(K0,'d1',{speed:20,ghost:true});await s.wait(30);await s.read('You look at King. King looks at you.');s.sfx('roll');await Promise.all([s.walk(K0,'u1',{speed:4,ghost:true}),c===1?s.walk('player','u2',{speed:7,ghost:true}):s.jump('player',2)]);
  s.music(null);s.sfx('explode');s.sfx('glass');s.shake(9,46);s.flash('#fff8e0',40);G.flags.c13_w=3;s.refresh();for(let i=0;i<5;i++){World.burst(rnd(19,25)*TS,4*TS,'spark',16,{v:2.4,c:pick(['#ffffff','#e8eaee','#f8e8b0'])});await s.wait(7);}await s.wait(90);
  await s.read('Oh.');await s.wait(50);await s.read('The wall is gone. There\'s the *view*.');await s.wait(90);s.music('memory');
  // everyone you brought, out of the hole, one at a time
  const T0=team().filter(b=>b&&b.key!=='king').slice(0,5),spots=[[19,7],[20,7],[23,7],[24,7],[24,6]];for(let i=0;i<T0.length;i++){const b=T0[i];s.sfx('pop');s.spawn({id:'c13_t'+i,sprite:null,bugSprite:BUGS[b.id]?b.id:'beetle',x:21,y:6,dir:'down',solid:false});await s.walk('c13_t'+i,[spots[i][0],spots[i][1]],{speed:9,ghost:true});await s.jump('c13_t'+i,2.2);s.burst('c13_t'+i,'spark',6,{c:'#ffe890'});await s.wait(8);}
  await s.wait(20);if(T0.length){await s.read(T0.map(b=>'*'+bugName(b)+'*').join('. ')+'.');await s.read('You count them. You count them *again*.');}
  rise();s.sfx('heal');for(let i=0;i<T0.length;i++)s.emote('c13_t'+i,'heart',50);await s.emote(K0,'heart',60);await s.read('Your bag is heavy. Your hat\'s back on. It\'s got a small *bite* out of it.');await s.wait(40);
  await s.say('ch13_doc','{name}! There\'s a *hole* in this! Is that you? Give me your hand!',{pic:null});await s.wait(30);
  const K=s.ent(K0),me=World.player,arm=s.spawn({id:'c13_arm',sprite:'ch13_arm',x:22,y:6,dir:'down',solid:false}),hand=s.ent('c13_arm')||arm;A13.grip=0;hand.zoff=60;const at13=(x,y)=>{hand.px=x-8;hand.py=y-15;},go13=async(x,y,n,f)=>{const a=hand.px+8,b=hand.py+15;for(let i=1;i<=n;i++){const k=ease.inOut(i/n);at13(lerp(a,x,k),lerp(b,y,k));if(f)f(k);await s.wait(1);}},pat=async(x,y)=>{for(let i=0;i<2;i++){await go13(x,y,5);s.sfx('tick');World.burst(x,y+2,'dust',4);await go13(x,y-6,7);}};
  at13(367,24);s.sfx('whoosh');World.burst(367,34,'spark',10,{v:1.6,c:'#e8eaee'});await go13(330,94,30);await pat(326,108);await go13(360,82,16);await pat(360,88);
  await s.read('An arm comes through, up to the elbow. It feels around.');await go13(344,96,18);A13.grip=1;s.sfx('pop');await s.wait(14);await go13(344,84,24,k=>{K.arc=k*12;});await s.read('It gets hold of King, very *gently*.');await go13(357,92,18,k=>{K.px=336+k*13;K.arc=12-k*8;});s.sfx('pop');await s.jump('player',1.4);await s.read('And then it gets hold of you.');
  const h=await s.choose('ch13_doc','Is this a hand? I\'m never *sure*.',['That\'s my foot.','That\'s a hand.','That\'s King.'],{pic:null});await s.say('ch13_doc',['It\'ll *do*.','Good! Good. Hold on to it.','Then hold on to *him*.'][h],{pic:null});await s.wait(30);s.sfx('whoosh');s.shake(2,10);s.burst('player','spark',14,{v:2,c:'#fff8e0'});
  await Promise.all([go13(367,22,34,k=>{me.arc=K.arc=k*70;}),s.fadeOut(50,'#ffffff')]);me.arc=K.arc=0;K.px=K.x*TS;s.despawn('c13_arm');s.music(null);await s.wait(60);for(let i=0;i<T0.length;i++)s.despawn('c13_t'+i);await s.say('ch13_doc','You\'ve been *smiling*. For an hour. It was awful.',{pic:null});await s.wait(20);await s.say('ch13_tin','Did you sign anything?',{pic:null,name:'JESSE'});await s.choose(null,'',['No.','King took care of it.','...Define sign.']);await s.wait(20);await s.say('ch13_tin',['Okay. I\'m going back to the *line*.','I left the *kettle* holding our place.'],{pic:null,name:'JESSE'});await s.wait(20);await s.say('ch13_doc','On your feet. They\'re calling *us*.',{pic:null});await s.wait(20);
  s.bars(false);setFlag('c13_done');if(QUESTS.c14)s.quest('c14');else G.quest='c14';
  if(MAPS.courtroom){const[x,y]=arrival('courtroom','start');s.rest('courtroom',x,y,'up');await s.warp('courtroom','start','up','white');}
  else{s.rest('quietvillage',22,6,'down');await s.fadeIn(30);await s.read('*(To be continued.)*');}
}
})();
