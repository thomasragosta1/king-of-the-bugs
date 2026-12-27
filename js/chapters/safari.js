'use strict';
// ─────────────────────────────────────────────────────────────
// safari.js · THE SAFARI and THE GREAT BUG-OFF
// One park, two ways to spend an afternoon in it, and a lodge (safarilodge) to come home to.
// THE SAFARI: a ticket, some steps, some nets, and everything you catch is yours. Once a visit the bell rings and
// everybody in the park is in a short contest (BELLS). THE GREAT BUG-OFF: one jar each, a theme and a judge.
//   BO.saf    the visit going on now (steps, nets, got, bell). Never resumed: close the game and you wake in the lodge with your bugs
//   BO        the running contest (never saved: close the game and you wake up in the lodge with nothing lost)
//   CONTEST   {text,map,at} what the guide says while the first contest is still to be done (used by ch05)
//   scenes    saf_net (the encounter) · saf_keep (which bug stays in the jar) · saf_judge (points) · saf_wall (records) · saf_page (the old entry book)
// Rivals are simulated: they see the same bugs you see, walk to them, and use the same catchOdds() and points() as you.
// Your team stays in G.party the whole time, so nothing can be lost.
// ─────────────────────────────────────────────────────────────
Object.assign(CAST,{
  saf_steward:{name:'MR. BUNTING',sprite:'saf_steward',v:.95},saf_judge:{name:'JUDGE QUILL',sprite:'saf_judge',v:.85},saf_shop:{name:'WINNIE',sprite:'woman4',v:1.25},
  saf_dora:{name:'DORA, 105',sprite:'old2',v:.8},saf_ollie:{name:'OLLIE, 5',sprite:'kid3',v:1.7},
  saf_lost:{name:'MR. LOWE',sprite:'camper',v:.9},saf_loud:{name:'LOUDSPEAKER',sprite:'item:saf_loud',v:.75},saf_paint:{name:'PAINTER',sprite:'woman3',v:1.05},
});
defChar('saf_steward',{skin:'#8a5a3c',hair:'#3a2a24',hairStyle:'side',beard:'bigstache',hat:'straw',hatC:'#f4e2a0',hatC2:'#2f7a50',top:'vest',topC:'#2f7a50',innerC:'#fbf6ea',sleeveC:'#fbf6ea',bottomC:'#c8b088',shoes:'#5a3a28',build:'tall',eyeC:'#4a2c1c',age:1,extra:[['bowtie','#e8483c']],backdrop:['#8ac878','leaves'],pose:'ledger'});
defChar('saf_judge',{skin:'#f2d0b8',hair:'#e8e4ec',hairStyle:'bun',glasses:'small',glassesC:'#c89838',top:'suit',topC:'#7a3a5c',tieC:'#f0c850',bottom:'skirt',bottomC:'#7a3a5c',shoes:'#3a2430',build:'old',age:2,eyes:'sharp',eyeC:'#5a6a88',backdrop:['#d8a8b8','frame'],pose:'ledger'});

defItemArt('saf_loud',p=>{p.rect(0,0,24,24,'#9cd0ec');p.rect(0,17,24,7,'#7cc060');p.rect(11,12,3,12,'#7a8490');p.poly([[13,5],[13,13],[2,18],[1,1]],'#dfe4e8');p.line(12,6,3,3,'#ffffff');p.line(1,1,2,18,'#fbfdff',2);p.ell(2,9.5,1.6,7.6,'#5c6672');p.ball(14.5,9,3.6,4.4,ramp('#5a8a68'));for(const[r,c]of[[4,'#fff6c0'],[7,'#f8d048']]){p.line(20,9-r*.5,22,9-r,c);p.line(20,9+r*.5,22,9+r,c);}p.line(20,9,23,9,'#fff6c0');});

(()=>{
const L=id=>typeof id==='string'?ramp(id):id;
/** Cached picture with optional lettering on top */
const pics=new Map();
function pic(k,w,h,fn,after){let c=pics.get(k);if(!c){const p=new Px(w,h);fn(p);c=p.canvas();if(after)after(c.getContext('2d'));pics.set(k,c);}return c;}
const put=(g,im,x,y)=>g.drawImage(im,Math.round(x),Math.round(y));
/** 3×5 capitals, drawn as real pixels so signs stay crisp at any zoom */
const GL={A:['.#.','#.#','###','#.#','#.#'],B:['##.','#.#','##.','#.#','##.'],C:['.##','#..','#..','#..','.##'],D:['##.','#.#','#.#','#.#','##.'],E:['###','#..','##.','#..','###'],F:['###','#..','##.','#..','#..'],G:['.##','#..','#.#','#.#','.##'],H:['#.#','#.#','###','#.#','#.#'],I:['#','#','#','#','#'],J:['..#','..#','..#','#.#','.#.'],K:['#.#','#.#','##.','#.#','#.#'],L:['#..','#..','#..','#..','###'],M:['#...#','##.##','#.#.#','#...#','#...#'],N:['#..#','##.#','#.##','#..#','#..#'],O:['.#.','#.#','#.#','#.#','.#.'],P:['##.','#.#','##.','#..','#..'],Q:['.#.','#.#','#.#','.#.','..#'],R:['##.','#.#','##.','#.#','#.#'],S:['.##','#..','.#.','..#','##.'],T:['###','.#.','.#.','.#.','.#.'],U:['#.#','#.#','#.#','#.#','###'],V:['#.#','#.#','#.#','#.#','.#.'],W:['#...#','#...#','#.#.#','##.##','#...#'],X:['#.#','#.#','.#.','#.#','#.#'],Y:['#.#','#.#','.#.','.#.','.#.'],Z:['###','..#','.#.','#..','###'],'-':['...','...','##.','...','...'],'!':['#','#','#','.','#'],'.':['.','.','.','.','#'],"'":['#','#','.','.','.'],'1':['.#','##','.#','.#','.#'],'2':['##.','..#','.#.','#..','###'],'3':['##.','..#','.#.','..#','##.'],'5':['###','#..','##.','..#','##.'],'0':['.#.','#.#','#.#','#.#','.#.'],'?':['##.','..#','.#.','...','.#.'],'6':['.##','#..','##.','#.#','.#.'],' ':['..','..','..','..','..']};
const lw=(s,k=1)=>[...s].reduce((n,c)=>n+((GL[c]||GL[' '])[0].length+1)*k,0)-k;
function letters(p,s,cx,y,c,k=1){let x=Math.round(cx-lw(s,k)/2);for(const ch of s){const g=GL[ch]||GL[' '];g.forEach((r,j)=>{for(let i=0;i<r.length;i++)if(r[i]==='#')p.rect(x+i*k,y+j*k,k,k,c);});x+=(g[0].length+1)*k;}}
/** A string of little flags from (x0,y0) to (x1,y1), sagging by s */
const FLAGS=['#e8504a','#f8d048','#4aa8d8','#fbf6ea','#58b858'];
function bunting(p,x0,y0,x1,y1,s,step=7){const f=u=>[lerp(x0,x1,u),lerp(y0,y1,u)+Math.sin(u*Math.PI)*s],n=Math.round(Math.abs(x1-x0)/step);let a=f(0);for(let i=1;i<=40;i++){const b=f(i/40);p.line(a[0],a[1],b[0],b[1],'#fbf6ea');a=b;}
  for(let i=0;i<n;i++){const[x,y]=f((i+.5)/n),c=ramp(FLAGS[i%5]);p.poly([[x-2.6,y+1],[x+2.6,y+1],[x,y+6]],c[2]);p.line(x-2,y+1,x-.4,y+5,c[3]);}}

// ═════════════ PROPS ═════════════
const WOOD=ramp('#a8703c'),PALE=ramp('#d8a868'),CREAM=ramp('#fbf2dc'),GREEN=ramp('#3f8a58'),GOLD=ramp('#f0b830'),RED=ramp('#d8483c'),IRON=ramp('#f4f8f4'),BRICK=ramp('#c0705c');
/** The judging stage: striped curtain, gold trim, the name in lights */
defObj('saf_stage',{w:11,h:1,frames:2,fps:2,size:[196,98],light:[{x:28,y:-70,r:30},{x:88,y:-78,r:50},{x:148,y:-70,r:30}],art(p,o,s,f){
  // back wall and curtain
  p.grect(14,34,168,62,ramp('#5a3a5c'));
  for(let x=14;x<182;x++){const w=((x-14)%12)/12,c=((x-14)/12|0)&1?CREAM:GREEN,k=w<.2?1:w<.45?2:w<.75?3:2;p.rect(x,36,1,60,c[k]);}
  p.rect(14,92,168,4,'#3a2438');for(let x=14;x<182;x+=6)p.poly([[x,90],[x+6,90],[x+3,94]],GOLD[2]);
  // tied-back side drapes
  for(const d of[0,1]){const m=d?v=>195-v:v=>v;p.poly([[m(12),32],[m(44),32],[m(34),52],[m(24),64],[m(20),96],[m(12),96]],RED[2]);p.poly([[m(12),32],[m(24),32],[m(20),54],[m(16),66],[m(15),96],[m(12),96]],RED[1]);p.line(m(36),34,m(27),56,RED[3]);p.line(m(41),34,m(31),54,RED[4]);p.rect(d?m(27):15,62,12,3,GOLD[3]);p.ball(m(25),67,2,3,GOLD);}
  // posts
  for(const x of[8,182]){p.grect(x,26,7,72,WOOD,{horiz:1});p.rect(x+1,28,1,68,WOOD[4]);p.rect(x-1,92,9,5,WOOD[1]);p.ball(x+3,24,5,5,GOLD,{spec:true});}
  // valance
  for(let i=0;i<14;i++){const x=15+i*12;p.ell(x+6,38,6,5,i&1?RED[2]:GOLD[2]);p.rect(x,32,12,6,i&1?RED[2]:GOLD[2]);p.rect(x+1,33,4,2,i&1?RED[4]:GOLD[4]);}
  p.rect(11,29,174,4,WOOD[1]);p.rect(11,29,174,1,WOOD[4]);
  // sign: an arched board
  const top=x=>4+Math.pow((x-98)/70,2)*7;for(let x=30;x<=166;x++){const t=Math.round(top(x));p.rect(x,t,1,24,WOOD[1]);p.rect(x,t+2,1,20,'#fff4d0');p.set(x,t,GOLD[3]);p.set(x,t+1,GOLD[2]);p.set(x,t+22,GOLD[1]);p.set(x,t+23,WOOD[0]);}
  letters(p,'THE GREAT',98,9,'#3f7a50',1);letters(p,'BUG-OFF',98,16,'#c8372c',2);
  for(const[x,b]of[[42,0],[154,1]]){p.ball(x,17,5,4,ramp(b?'#d8483c':'#f0b830'));p.line(x,13,x,21,'#3a2430');p.set(x-4,18,'#3a2430');for(const d of[-1,0,1]){p.line(x-3+(d*2),21,x-5+(d*2),23,'#3a2430');}}
  p.outline();
  for(let i=0;i<18;i++){const x=32+i*7.8,y=Math.round(top(x))-1,on=(i+f)&1;p.ell(x,y,1.2,1.2,on?'#fff8c8':'#d8983c');}
}});
/** The boards people stand on, with a painted front */
defObj('saf_deck',{w:11,h:3,flat:true,solid:false,oy:10,size:[188,58],art(p){
  for(let y=0;y<48;y++)for(let x=6;x<182;x++){const b=(x-6)%11,n=((x-6)/11|0),j=(y+n*17)%31;p.set(x,y,b===0?PALE[1]:j===0?PALE[1]:b===1?PALE[4]:hash2(n,y>>3,4)<.25?mixHex(PALE[2],PALE[1],.35):PALE[3]);}
  p.rect(6,46,176,2,PALE[4]);p.rect(6,48,176,8,WOOD[1]);for(let x=8;x<180;x+=10){const c=((x/10)|0)&1?RED:CREAM;p.poly([[x,48],[x+10,48],[x+5,55]],c[2]);p.line(x+1,49,x+4,53,c[3]);}p.rect(6,56,176,1,WOOD[0]);
  p.rect(80,48,28,9,PALE[1]);p.rect(80,48,28,3,PALE[3]);p.rect(80,52,28,3,PALE[2]);p.outline();}});
defObj('saf_podium',{w:3,h:1,size:[58,30],art(p){
  const box=(x,w,y,n,c)=>{const r=ramp(c);p.grect(x,y,w,29-y,r);p.rect(x,y,w,3,r[4]);p.rect(x,y+3,w,1,r[1]);p.rect(x+w-2,y+4,2,25-y,r[1]);letters(p,n,x+w/2,y+6,'#fffaf0',1);};
  box(1,19,11,'2','#a8b4c8');box(38,19,16,'3','#c8804c');box(19,20,4,'1','#f0b830');p.outline();}});
/** The Cup, on its plinth. The bee is drawn by draw() so she can pop up. o.bare: no plinth */
const cupArt=(p,bare)=>{const b=bare?0:0;
  if(!bare){p.grect(6,40,24,16,ramp('#7a4a34'));p.rect(5,38,26,4,'#a8703c');p.rect(5,38,26,1,'#e0a868');p.rect(5,54,26,3,'#5a3424');p.rect(10,45,16,6,GOLD[2]);p.rect(10,45,16,1,GOLD[4]);letters(p,'CUP',18,46,'#6a4210');}
  for(const d of[-1,1]){p.curve(18+d*9,13,18+d*17,13,18+d*15,20,GOLD[2],2);p.curve(18+d*15,20,18+d*13,25,18+d*6,26,GOLD[1],2);}
  p.gpoly([[8,10],[28,10],[26,22],[22,28],[14,28],[10,22]],GOLD,{from:[8,8],to:[28,28]});p.rect(16,28,4,5,GOLD[1]);p.rect(17,28,1,5,GOLD[4]);p.gpoly([[11,37],[25,37],[21,32],[15,32]],GOLD,{from:[11,32],to:[25,37]});p.rect(10,36,16,3,GOLD[1]);p.rect(10,36,16,1,GOLD[4]);
  p.line(12,14,13,22,'#fffbe0',1);p.set(14,24,'#fffbe0');p.ell(18,10,10,3,GOLD[0]);p.ell(18,10,8,2,'#6a4210');p.ring(18,10,10,3,GOLD[4],1);
  p.gpoly([[18,15],[19.4,18],[22,18],[20,20],[21,23],[18,21.4],[15,23],[16,20],[14,18],[16.6,18]],ramp('#d88818'));p.outline();};
defObj('saf_cup',{w:1,h:1,size:[36,58],light:{y:-40,r:36,c:'#ffe8a0'},draw(g,x,y,t,o){
  const im=pic('cup'+(o.o.bare?1:0),36,58,p=>cupArt(p,o.o.bare)),up=o.o.bee&&cond(o.o.bee)?SafCup.up:0,wob=up>0&&up<1||SafCup.buzz>0?Math.sin(t*.9)*1:0,X0=x+8-18+wob,Y0=y-58+(o.o.lift||0);
  g.drawImage(im,X0,Y0);
  if(SafCup.up>0&&o.o.bee&&cond(o.o.bee)){const b=BugArt.mini(KID(),'left',(t>>3)&1),h=Math.round(11*up);g.save();g.beginPath();g.rect(X0,Y0-20,36,31);g.clip();g.drawImage(b,X0+10,Y0+10-h);g.restore();}
}});
/** The bee in the cup is KEITH, one of the Queen's five (ch05.js draws the scarf) */
if(!CAST.ch05_keith)CAST.ch05_keith={name:'KEITH',sprite:'bug:honeybee',v:1.1};
const KID=()=>BUGART.ch05_keith?'ch05_keith':'honeybee';
const SafCup={up:0,buzz:0};
/** The entry book on its stand */
defObj('saf_book',{w:1,h:1,size:[26,36],light:{y:-20,r:26,c:'#fff0c8'},art(p){
  p.limb([[13,34],[13,18]],2,1.6,WOOD);p.ell(13,33,6,2.4,WOOD[1]);p.ell(13,32,5,1.8,WOOD[3]);
  p.gpoly([[2,19],[24,19],[22,9],[4,9]],WOOD);p.poly([[3,17],[12.6,18],[12.6,8],[5,7]],'#fff8e4');p.poly([[13.4,18],[23,17],[21,7],[13.4,8]],'#f4e6c4');p.line(13,8,13,18,'#c8a878');
  for(let i=0;i<4;i++){p.line(5.6,10+i*2,11,10.4+i*2,'#a898a8');p.line(15,10.4+i*2,20.4,10+i*2,'#a898a8');}p.rect(20,16,2,7,'#d8483c');p.outline();}});
/** Past winners. o.b species, o.c wall colour, o.odd: a photo of something that isn't a bug */
defObj('saf_win',{w:1,h:1,solid:false,size:[18,24],draw(g,x,y,t,o){const im=pic('win'+(o.o.c||'')+(o.o.odd||'')+(o.o.b||''),18,24,p=>{p.grect(1,1,16,18,GOLD);p.rect(3,3,12,14,o.o.c||'#bcd8c8');p.rect(3,3,12,3,mixHex(o.o.c||'#bcd8c8','#ffffff',.35));p.rect(5,20,8,3,GOLD[2]);p.rect(5,20,8,1,GOLD[4]);
    if(o.o.odd==='empty'){p.line(5,6,12,14,'#a8988c');p.line(12,6,5,14,'#a8988c');}
    if(o.o.odd==='jar'){p.rect(7,7,5,8,'#e8f8fc');p.rect(7,6,5,1,'#c8804c');p.rect(8,8,1,5,'#ffffff');}
    if(o.o.odd==='duck'){const w=ramp('#fbf6ea');p.ball(9,13,4,3,w);p.ball(7,9,2,2,w);p.rect(4,9,2,1,'#f0a030');p.set(7,8,'#1c2030');}
    if(o.o.odd==='pigeon'){const w=ramp('#8c98ac');p.ball(9,13,4,3,w);p.ball(6.4,9,2,2,w);p.rect(4,9,1,1,'#f0a030');p.set(6,8,'#e84838');}
    p.outline();},g=>{if(o.o.b){const b=BugArt.mini(o.o.b,'left',0);g.drawImage(b,0,0,16,16,2,3,14,14);}});put(g,im,x-1,y-26);}});
/** The record board: green baize, gold letters */
defObj('saf_board',{w:3,h:1,size:[52,44],light:{y:-26,r:34,c:'#fff0c0'},art(p){p.grect(1,3,50,36,WOOD);p.rect(4,6,44,30,GREEN[1]);p.rect(4,6,44,2,GREEN[0]);p.rect(8,1,36,7,GOLD[2]);p.rect(8,1,36,1,GOLD[4]);letters(p,'RECORDS',26,2,'#6a3a10');for(let i=0;i<5;i++){p.rect(8,12+i*4,3,2,i?'#c8d0c0':GOLD[3]);p.rect(13,12+i*4,18-i*2,1,'#e8f0d8');p.rect(38,12+i*4,6,1,GOLD[3]);}p.rect(6,39,3,5,WOOD[0]);p.rect(43,39,3,5,WOOD[0]);p.outline();}});
/** A-board with the poster on it */
defObj('saf_poster',{w:1,h:1,size:[26,36],art(p){p.gpoly([[5,34],[3,34],[7,4],[9,4]],WOOD);p.gpoly([[21,34],[23,34],[19,4],[17,4]],WOOD);p.rect(4,3,18,26,'#fff6dc');p.rect(4,3,18,9,GREEN[2]);p.rect(4,3,18,1,GREEN[4]);letters(p,'BUG',13,5,'#fff8e0');p.rect(4,28,18,1,'#d8b888');
  const b=ramp('#e8a020');p.ball(13,18,4.4,4,b);p.rect(12,14,1,8,'#3a2430');p.rect(10,15,1,6,'#3a2430');for(const y of[16,18,20]){p.line(8,y,6,y+1,'#3a2430');p.line(18,y,20,y+1,'#3a2430');}p.ell(9,13,1.6,1,'#e8f4fc');p.ell(17,13,1.6,1,'#e8f4fc');p.rect(7,25,12,1,'#d8483c');p.outline();}});
/** Stepping stone */
defObj('saf_stone',{w:1,h:1,flat:true,solid:false,variants:3,size:[20,18],art(p,o,v){const r=ramp(['#b8b4a8','#c4bca8','#a8acb0'][v]);p.ell(10,11,8.4,6,'#2c6c94');p.ell(10,9.4,8.2,5.8,r[1]);p.ell(9.8,8.4,7.8,5,r[3]);p.ell(8.4,7.2,4.6,2.4,r[4]);p.line(6+v*2,11,10+v*2,12,r[2]);if(v===1)p.ell(14,11,2,1.2,'#6cb858');}});
/** Wooden steps up the lookout hill, 2 wide */
defObj('saf_steps',{w:2,h:2,flat:true,solid:false,size:[36,42],art(p){for(let i=0;i<7;i++){const y=2+i*5.6;p.rect(3,y,30,5,PALE[3]);p.rect(3,y,30,1,PALE[4]);p.rect(3,y+4,30,2,PALE[0]);p.line(12+(i%3)*5,y+1,12+(i%3)*5,y+3,PALE[2]);}for(const x of[1,32]){p.rect(x,0,3,41,WOOD[2]);p.rect(x,0,1,41,WOOD[4]);}p.outline();}});
/** Railing with a coin-less telescope at the lookout */
defObj('saf_rail',{w:3,h:1,size:[52,22],art(p){for(const x of[2,24,46]){p.grect(x,4,4,17,WOOD,{horiz:1});p.rect(x-1,3,6,2,WOOD[4]);}for(const y of[8,14]){p.rect(2,y,48,3,PALE[2]);p.rect(2,y,48,1,PALE[4]);p.rect(2,y+3,48,1,WOOD[0]);}p.outline();}});
/** A competitor's tent. o.c cloth, o.k what is on the flag */
defObj('saf_tent',{w:3,h:2,size:[58,58],art(p,o){const c=ramp(o.c||'#4a90c8'),k=ramp(mixHex(o.c||'#4a90c8','#fff4e0',.72));
  p.poly([[6,55],[52,55],[29,16]],c[1]);p.gpoly([[6,55],[29,16],[24,55]],c,{from:[6,30],to:[30,55]});p.gpoly([[52,55],[29,16],[35,55]],c,{from:[30,20],to:[54,56]});
  for(const[a,b]of[[10,.35],[17,.7]]){p.line(a,55,29-(29-a)*.12,20,k[2],2);p.line(58-a,55,29+(29-a)*.12,20,k[1],2);}
  p.poly([[23,55],[29,26],[35,55]],'#3a2a34');p.poly([[23,55],[29,26],[27,44],[24,55]],c[3]);p.poly([[35,55],[29,26],[31,44],[34,55]],c[1]);
  p.line(29,18,29,3,WOOD[1]);p.poly([[30,3],[42,3],[42,11],[30,11]],k[3]);p.rect(30,3,12,1,'#ffffff');
  const m=ramp(o.c||'#4a90c8')[1];({crown:()=>p.sprite(32,4,['#.#.#.#','#######','.#####.'],{'#':'#d89820'}),net:()=>{p.ring(37,6,2.6,2.6,m);p.line(35,8,32,10,m);},boot:()=>p.sprite(33,4,['##..','##..','####','####'],{'#':m}),badge:()=>p.sprite(33,4,['.#.','###','###','.#.'],{'#':'#d8483c'}),stache:()=>p.sprite(32,6,['##.##','.....'],{'#':m}),leaf:()=>{p.ell(36,7,3,2,'#48a058');p.line(33,9,39,5,'#2c6a40');}}[o.k]||(()=>{}))();
  for(const x of[4,53])p.line(x,56,x+(x<29?4:-4),50,'#f4ead0');p.outline();}});
/** The willow on the island */
defObj('saf_willow',{w:2,h:1,frames:2,fps:.8,size:[104,96],art(p,o,s,f){const t=ramp('#8a6444'),a=ramp('#5fae4c'),b=ramp('#86cc5c');
  p.limb([[50,92],[48,72],[52,52],[50,34]],6,4,t);p.limb([[51,58],[66,42],[72,30]],3,2,t);p.limb([[50,56],[36,42],[30,32]],3,2,t);for(const[x,q]of[[44,94],[56,94],[50,95]])p.limb([[50,86],[x,q]],3,1.6,t);
  p.ball(52,26,34,18,a);p.ball(32,30,20,13,a);p.ball(74,31,20,13,a);p.ball(48,18,24,12,b);p.ball(66,22,14,8,b);
  // hanging curtains of leaves
  for(let i=0;i<25;i++){const x=6+i*3.8,u=(x-52)/48,y0=34-Math.sqrt(Math.max(0,1-u*u))*10,len=26+Math.abs(u)*18+hash2(i,3)*14,sw=f?1.6:-.6,c=i%3?a:b;if(Math.abs(x-50)<9&&i%2)continue;let px=x,py=y0;for(let k=1;k<=8;k++){const q=k/8,nx=x+Math.sin(q*2.2+i)*1.4+sw*q*q*2,ny=y0+len*q;p.line(px,py,nx,ny,c[k<3?2:k<6?3:(i&1?4:3)],k<6?2:1);px=nx;py=ny;}}
  p.outline('auto',{k:.5});}});
/** Warm stacked slabs. Bugs sunbathe here. */
defObj('saf_slab',{w:4,h:2,size:[76,58],draw(g,x,y,t){const im=pic('slab',76,58,p=>{const a=ramp('#c88a5c'),b=ramp('#d8a070'),c=ramp('#b87450');
    p.gpoly([[4,56],[2,42],[14,34],[60,32],[74,42],[72,56]],c);p.poly([[2,42],[14,34],[60,32],[74,42],[56,46],[18,47]],c[4]);
    p.gpoly([[12,40],[10,28],[22,20],[52,19],[62,28],[60,40]],a);p.poly([[10,28],[22,20],[52,19],[62,28],[46,31],[24,32]],a[4]);
    p.gpoly([[24,24],[23,13],[32,7],[48,8],[52,15],[50,24]],b);p.poly([[23,13],[32,7],[48,8],[52,15],[42,18],[30,18]],'#f8d8a0');
    p.line(18,50,30,51,c[1]);p.line(48,50,58,49,c[1]);p.line(20,36,28,37,a[1]);p.line(44,35,50,34,a[1]);p.line(66,46,68,52,c[1]);p.line(36,20,38,23,b[1]);p.ell(66,54,4,2,'#b8a058');p.outline();});put(g,im,x-6,y-57);
  g.fillStyle='#fff4d0';for(let i=0;i<4;i++){const k=((t*.012+i*.27)%1),X0=x+14+i*11;g.globalAlpha=Math.sin(k*Math.PI)*.45;for(let j=0;j<3;j++)g.fillRect(Math.round(X0+Math.sin(k*7+j+i)*2),Math.round(y-46-k*20+j*3),1,2);}g.globalAlpha=1;}});

// ── the fallen giant: a hollow log you can walk through ──
const inBox=(x,y,w,h)=>{const p=World.player;if(!p)return false;const X0=p.px/16,Y0=p.py/16;return X0>x-.7&&X0<x+w-.3&&Y0>y-.7&&Y0<y+h-.3;};
const Fade={};const fade=(k,on,lo=.14)=>{const v=Fade[k]===undefined?1:Fade[k];return Fade[k]=clamp(v+(on?-.07:.07),Math.min(v,lo),1);};
defObj('saf_loghole',{w:9,h:1,flat:true,solid:false,size:[164,30],art(p){const r=ramp('#6a4630');p.grect(2,2,160,27,r);p.rect(2,2,160,5,'#3a2620');p.rect(2,22,160,7,r[1]);for(let i=0;i<11;i++){const x=8+i*14.5;p.line(x,8,x+7,8.5,r[1]);p.line(x+5,15,x+12,15,r[3]);p.line(x-2,20,x+4,20,r[0]);}
  for(const[x,y,c]of[[24,9,'#8fe8d0'],[30,7,'#c8fff0'],[78,8,'#8fe8d0'],[118,9,'#c8fff0'],[126,7,'#8fe8d0']]){p.ell(x,y,2.4,1.4,c);p.rect(x,y+1,1,3,'#e8dcc8');}
  for(const x of[52,98]){for(let j=0;j<20;j++)p.rect(x+j*.4,3+j,6,1,j%2?'#ffe8a01c':'#ffe8a030');}}});
defObj('saf_log',{w:9,h:3,solid:['#########','.........','#########'],size:[172,84],draw(g,x,y,t,o){const im=pic('log',172,84,p=>{const b=ramp('#8a5f3e'),m=ramp('#6cb24e'),d=ramp('#6a4630');
    // root plate on the left
    for(const[x1,y1]of[[2,18],[0,34],[3,74],[8,8],[1,56]])p.limb([[18,46],[(18+x1)/2+2,(46+y1)/2],[x1+2,y1]],5,1.6,d);
    // trunk
    for(let y0=14;y0<80;y0++){const u=(y0-47)/33,k=u<-.72?4:u<-.3?3:u<.34?2:u<.74?1:0;const e=Math.sqrt(Math.max(0,1-u*u))*8;p.rect(14-e*.4,y0,146+e*.3,1,b[k]);}
    for(let i=0;i<26;i++){const x0=18+hash2(i,1)*132,y0=20+hash2(i,2)*54,l=8+hash2(i,3)*18;p.line(x0,y0,Math.min(158,x0+l),y0+(hash2(i,4)-.5)*2,hash2(i,5)<.5?b[1]:b[0]);if(i%3===0)p.line(x0+2,y0-1,Math.min(156,x0+l-3),y0-1,b[3]);}
    // knot holes you can be seen through
    for(const[x0,y0]of[[58,48],[104,46]]){p.ell(x0,y0,6,4.4,b[3]);p.ell(x0,y0,4.4,3,'#241618');p.ring(x0,y0,6,4.4,b[0]);}
    // cut end on the right, and the way in
    p.ell(160,47,9.6,33,PALE[1]);p.ell(161,47,8.4,30,PALE[3]);p.ring(161,47,7,25,PALE[1]);p.ell(162,48,6,17,'#241618');p.ell(163,50,4.4,13,'#3a2620');
    p.ell(15,50,6,15,'#241618');p.ring(15,50,6.6,16,d[3]);
    // moss, ferns, mushrooms on top
    for(const[x0,w,h]of[[26,16,6],[46,22,8],[78,18,6],[108,24,8],[140,14,5]]){p.ell(x0+w/2,17,w/1.6,h,m[2]);p.ell(x0+w/2-2,15,w/2,h*.6,m[3]);p.ell(x0+w/2-4,14,w/4,h*.3,m[4]);for(let i=0;i<4;i++){const q=x0+i*w/4+2;p.line(q,18,q+1,24+hash2(i,x0)*6,m[1]);}}
    for(const[x0,y0,c,s]of[[70,12,'#d8504a',5],[79,14,'#e89048',3.6],[132,11,'#d8504a',4],[38,9,'#f0c060',3]]){p.rect(x0-1,y0-2,3,7,'#f4e6d0');p.ball(x0,y0-3,s,s*.7,ramp(c));p.set(x0-2,y0-4,'#fff');p.set(x0+1,y0-5,'#fff');}
    for(const x0 of[96,150]){const l=ramp('#4fa850');for(const a of[-1.9,-1.4,-1,-2.3])p.curve(x0,16,x0+Math.cos(a)*7,16+Math.sin(a)*10,x0+Math.cos(a)*15,16+Math.sin(a)*9+5,l[3],1);}
    p.outline();});
  g.save();g.globalAlpha=fade('log',inBox(o.x,o.y+1,9,1));put(g,im,x-13,y-82);g.restore();}});

// ── the butterfly greenhouse: walk in, the roof gets out of your way ──
const GW0=11,GH0=10;
defObj('saf_glass_in',{w:GW0,h:GH0,flat:true,solid:Array.from({length:GH0},(_,j)=>j===0?'###########':j===5?'...........':j===GH0-1?'#####.#####':'#.........#'),size:[180,188],art(p){
  const g1='#c8f0ec',g2='#a4dcdc',fr=ramp('#e8f4ec');
  // back wall, seen from inside
  p.rect(2,2,176,30,g2);for(let x=2;x<178;x++){const u=(x-2)%16;if(u<9)p.rect(x,2,1,30,mixHex(g1,'#ffffff',u<3?.4:.1));}
  for(let x=2;x<=178;x+=16)p.rect(x-1,0,3,34,fr[2]),p.rect(x-1,0,1,34,fr[4]);p.rect(2,0,176,3,fr[3]);p.rect(2,16,176,2,fr[2]);p.rect(2,31,176,9,BRICK[2]);p.rect(2,31,176,2,CREAM[3]);for(let x=2;x<178;x+=8){p.rect(x,36,1,4,BRICK[1]);p.rect(x+4,33,1,3,BRICK[1]);}p.rect(2,36,176,1,BRICK[1]);
  // side walls
  for(const x of[2,170]){for(let y=40;y<172;y+=1){if(y>106&&y<126)continue;p.rect(x,y,8,1,y%20<2?fr[2]:mixHex(g1,'#ffffff',.3));p.rect(x+(x<9?7:0),y,1,1,fr[1]);p.rect(x+(x<9?0:7),y,1,1,fr[4]);}for(const y of[104,126]){p.rect(x-1,y-2,10,5,CREAM[3]);p.rect(x-1,y+2,10,1,CREAM[1]);}}
}});
defObj('saf_glass',{w:GW0,h:GH0,solid:false,size:[16,16],draw(){},light:[{x:88,y:-70,r:70,c:'#d8fff0',a:.5}],over(g,x,y,t,o){
  const inside=inBox(o.x,o.y,GW0,GH0),a=fade('glass',inside);if(x>World.cam.x+VW+20||x+GW0*16<World.cam.x-20||y>World.cam.y+VH+80||y+GH0*16<World.cam.y-10)return;
  const front=pic('glassF',180,60,p=>{const fr=ramp('#f0f8f0');
    for(let q=0;q<176;q++){const u=q%11;p.rect(2+q,2,1,42,u<1?'#f4fff8d0':u<4?'#e0fcf890':'#a8e4e068');}
    for(let q=0;q<=176;q+=11){p.rect(1+q,0,2,46,fr[2]);p.rect(1+q,0,1,46,fr[4]);}p.rect(1,0,178,3,fr[3]);p.rect(1,3,178,1,fr[0]);p.rect(1,20,178,2,fr[2]);
    p.rect(1,44,178,14,BRICK[2]);p.rect(1,43,178,3,CREAM[3]);p.rect(1,46,178,1,CREAM[0]);for(let j=0;j<3;j++)for(let q=0;q<178;q+=8)p.rect(1+q+(j&1)*4,48+j*4,1,3,BRICK[1]);for(const j of[51,55])p.rect(1,j,178,1,BRICK[1]);p.rect(1,57,178,1,BRICK[0]);
    // the doorway
    for(let j=0;j<58;j++)for(let i=80;i<100;i++)p.d[j*180+i]=0;p.rect(77,-2,4,60,fr[3]);p.rect(99,-2,4,60,fr[3]);p.rect(80,-2,1,60,fr[1]);p.rect(102,-2,1,60,fr[1]);
    for(let i=0;i<=20;i++){const h=Math.round(Math.sqrt(Math.max(0,1-Math.pow((i-10)/10,2)))*12);p.rect(80+i,0,1,14-h,'#d0f8f0b0');p.rect(80+i,14-h,1,2,fr[2]);}});
  const roof=pic('glassR',188,128,p=>{const fr=ramp('#f4fbf4'),cx=94;
    // front slope: from the ridge (y 34) to the eaves (y 124)
    for(let j=34;j<=124;j++){const k=(j-34)/90,x0=lerp(16,2,k),x1=lerp(172,186,k);for(let i=Math.round(x0);i<=x1;i++){const u=((i-x0)/(x1-x0)*18)%1,d=(i*.9+j*1.6)%96;p.set(i,j,d<9?'#ffffffc8':d<15?'#f0fffcb0':u<.3?'#dcf8f4a0':'#a0dcdc98');}}
    for(let k=0;k<=18;k++){const a=lerp(16,172,k/18),b=lerp(2,186,k/18);p.line(a,34,b,124,fr[k%3?2:3],k%3?1:2);if(k%3===0)p.line(a+1,34,b+1,124,fr[1]);}
    for(const j of[34,52,72,96,122]){const k=(j-34)/90;p.rect(lerp(16,2,k),j,lerp(156,184,k)+1,j===122?4:2,fr[3]);p.rect(lerp(16,2,k),j+(j===122?4:2),lerp(156,184,k)+1,1,'#5c9c9c90');}
    // back slope and ridge cresting
    for(let j=26;j<34;j++)p.rect(18,j,152,1,j<28?fr[2]:'#c0e8e4b0');for(let i=18;i<170;i+=6){p.line(i,26,i+2,22,fr[3]);p.line(i+4,26,i+2,22,fr[2]);p.set(i+2,21,fr[4]);}
    // the dome
    for(let j=0;j<44;j++){const v=(j-40)/34;if(Math.abs(v)>1)continue;const w=Math.sqrt(1-Math.max(0,-v)**2)*30;for(let i=-w;i<=w;i++){const u=i/w;p.set(cx+i,j+6,u<-.35&&u>-.62?'#ffffffd8':u<0?'#d4f8f4b8':'#98d4d8b0');}}
    for(const u of[-1,-.62,-.22,.22,.62,1]){let L=null;for(let j=6;j<=48;j+=2){const v=(j-46)/34,w=Math.sqrt(Math.max(0,1-Math.max(0,-v)**2))*30,q=[cx+w*u,j];if(L)p.line(L[0],L[1],q[0],q[1],fr[Math.abs(u)>.9?1:3]);L=q;}}
    p.rect(cx-31,46,63,4,fr[3]);p.rect(cx-31,50,63,1,'#5c9c9cb0');p.rect(cx-24,28,49,1,fr[2]);p.line(cx,12,cx,4,fr[3],2);p.ball(cx+.5,4,3,3,GOLD,{spec:true});
    p.outline('auto',{k:.55});});
  g.save();g.globalAlpha=inside?Math.max(a,.3):1;if(!inside||a>.32)g.globalAlpha=Math.max(a,.3);put(g,front,x-2,y+GH0*16-58);g.globalAlpha=a<.2?0.1:a;put(g,roof,x-6,y+GH0*16-58-124+2);g.restore();}});
/** Butterflies that live under the glass (not for catching: they are staff) */
function flutter(g,cx,cy,t,i,R=30){const a=t*.011*(1+i*.13)+i*2.4,x=cx+Math.sin(a)*R+Math.sin(a*2.7)*8,y=cy+Math.cos(a*1.6)*R*.55+Math.sin(t*.13+i)*3,o=(t>>3)+i&1,c=['#f890b8','#78c8f8','#f8d860','#c8a0f8','#fff4e0','#f8a048'][i%6];g.fillStyle='#3a2c38';g.fillRect(Math.round(x),Math.round(y),1,3);g.fillStyle=c;if(o){g.fillRect(Math.round(x)-3,Math.round(y)-1,3,2);g.fillRect(Math.round(x)+1,Math.round(y)-1,3,2);g.fillRect(Math.round(x)-2,Math.round(y)+1,2,2);g.fillRect(Math.round(x)+1,Math.round(y)+1,2,2);}else{g.fillRect(Math.round(x)-1,Math.round(y)-2,1,4);g.fillRect(Math.round(x)+1,Math.round(y)-2,1,4);}}
defObj('saf_jungle',{w:2,h:1,variants:3,size:[42,46],art(p,o,v){const a=ramp('#3f9c54'),b=ramp('#6cc060'),c=ramp(['#f078a8','#f8b040','#b070e0'][v]);p.ell(21,43,17,3,ramp('#8a5e40')[1]);
  for(let i=0;i<9;i++){const q=-2.8+i*.31,l=20+hash2(i,v)*12;p.limb([[21,42],[21+Math.cos(q)*l*.55,42+Math.sin(q)*l*.9],[21+Math.cos(q)*l*.95,42+Math.sin(q)*l*.8+5]],2.6,.8,i&1?a:b);}
  for(const[x,y]of[[12,22],[30,18],[21,28]]){p.limb([[21,40],[x,y]],1,1,a);for(let i=0;i<5;i++){const q=i*1.257;p.ball(x+Math.cos(q)*3,y+Math.sin(q)*3,2.2,2.2,c);}p.ell(x,y,1.4,1.4,'#fff4a0');}p.outline();}});


// A drift of wild flowers: c 0 poppies · 1 lavender · 2 buttercups · 3 daisies · 4 cornflowers · 5 pinks
defObj('saf_drift',{w:3,h:2,flat:true,solid:false,variants:18,size:[58,42],art(p,o,v){const c=o.c!==undefined?o.c:v%6,s=(o.seed||0)*17+c*7+3,G2=['#4f9c44','#6cb854','#3c8640'],F=[['#e84838','#f87858','#8c2428'],['#8a68d0','#b498f0','#5c4498'],['#f8cc30','#fff080','#c08818'],['#ffffff','#f8d048','#c8d0d8'],['#4878e0','#88b0f8','#2c4c9c'],['#f078a8','#ffb8d0','#a83c68']][c];
  const L=[];for(let i=0;i<105;i++){const a=hash2(i,s)*6.283,r=Math.sqrt(hash2(i,s+1)),x=29+Math.cos(a)*r*(25+3*Math.sin(a*3+s)),y=23+Math.sin(a)*r*(16+2*Math.sin(a*2+s));L.push([Math.round(x),Math.round(y),hash2(i,s+2)]);}L.sort((q,w)=>q[1]-w[1]);
  for(const[x,y,h]of L){p.rect(x,y+1,1,4,G2[h>.6?1:0]);p.set(x-1,y+3,G2[2]);p.set(x+1,y+2,G2[1]);}
  for(const[x,y,h]of L){if(h<.16)continue;const big=h>.5;if(c===1){p.rect(x,y-3,1,4,F[0]);p.set(x-1,y-2,F[1]);p.set(x+1,y-1,F[0]);p.set(x,y-3,F[1]);p.set(x,y+1,F[2]);continue;}
    if(big){p.rect(x-1,y-1,3,3,F[2]);p.rect(x-1,y-2,3,3,F[0]);p.set(x-1,y-2,F[1]);p.set(x,y-2,F[1]);p.set(x,y-1,c===3?F[1]:c===0?'#3a1820':'#fff4b0');if(c===3){p.set(x-1,y-2,'#fff');p.set(x,y-2,'#fff');}}else{p.rect(x,y-1,2,2,F[0]);p.set(x,y-1,F[1]);}}}});
// The painter's easel. The picture is of the pond, then of the pond and you, then only of the duck
defObj('saf_easel',{w:1,h:1,size:[24,30],art(p){const r=ramp('#a87848');p.limb([[6,28],[10,4]],1.2,1,r);p.limb([[18,28],[14,4]],1.2,1,r);p.limb([[12,26],[12,4]],1,1,r);p.rect(3,7,18,13,'#fffaf0');p.rect(4,8,16,6,'#98d0f0');p.rect(4,13,16,6,'#4c9cd0');p.ell(9,13,3,2,'#6cb854');p.rect(15,15,3,2,'#fffaf0');p.set(14,14,'#f0a030');p.rect(4,17,5,2,'#5cb050');p.rect(2,20,20,2,r[3]);p.outline();}});

defObj('saf_buffet',{w:3,h:1,size:[52,36],art(p){const c=CREAM;p.rect(2,18,48,16,c[2]);p.rect(1,14,50,6,c[4]);p.rect(1,19,50,1,c[1]);for(let i=0;i<8;i++){p.rect(5+i*6,21,1,12,c[1]);p.rect(6+i*6,21,1,12,c[3]);}for(let i=0;i<8;i++)p.ell(4+i*6.4,33,3,1.6,c[3]);
  // melon, honey tower, a jelly with somebody in it, leaves
  p.ball(9,12,6,4,ramp('#58b058'));p.ell(9,10,5,2,'#f06868');for(const x of[6,9,12])p.set(x,10,'#2a1c20');p.ball(22,14,6,2,ramp('#f0d8b0'));p.ball(22,11,4.6,2,ramp('#f0b030'));p.ball(22,8,3.2,2,ramp('#f0d8b0'));p.ball(22,5.4,2,1.6,ramp('#f0b030'));p.rect(20,8,1,4,'#f8c840');
  p.poly([[30,15],[31,8],[38,8],[39,15]],'#f078a8c8');p.rect(31,8,7,1,'#ffc0d8');p.set(34,11,'#5c2040');p.set(35,11,'#5c2040');p.set(34,10,'#5c2040');p.ball(45,13,4.6,2.4,ramp('#58a848'));p.ell(44,11,3,1.6,'#8cd068');p.ell(47,11,2,1.2,'#e84838');p.outline();}});

defObj('saf_card',{w:1,h:1,solid:false,size:[14,10],art(p){p.poly([[1,3],[11,1],[13,7],[2,9]],'#d8b888');p.line(3,5,9,4,'#7a5234');p.line(4,7,11,5,'#7a5234');p.rect(4,3,3,1,'#c8483c');p.outline();}});

/** Tall things you can walk behind turn to gauze while you do: [object, first tile, size of the hidden patch] */
const seeThrough=(id,dx,dy,w,h)=>{OBJ[id].draw=(g,x,y,t,o)=>{const im=objArt(OBJ[id],o,t);g.save();g.globalAlpha=fade(id,inBox(o.x+dx,o.y+dy,w,h),.38);g.drawImage(im,Math.round(x+(o.w*TS-im.width)/2),Math.round(y-im.height));g.restore();};};
seeThrough('saf_stage',0,-5,11,5);seeThrough('saf_willow',-1,-5,5,5);
// ═════════════ SAFARI PROPS ═════════════
/** The ticket office. Striped roof, one window, one duck */
defObj('saf_hut',{w:3,h:1,size:[58,62],light:{y:-24,r:40,c:'#fff0b8'},draw(g,x,y,t,o){put(g,pic('hut'+((t>>5)%5===0?1:0),58,62,p=>{const f=(t>>5)%5===0?1:0;
    // walls and counter
    p.grect(7,22,44,38,CREAM);for(let i=0;i<7;i++)p.rect(9+i*6,24,1,34,CREAM[1]);p.rect(7,56,44,4,WOOD[1]);p.rect(7,56,44,1,WOOD[3]);
    p.rect(14,28,30,19,WOOD[1]);p.rect(16,30,26,16,'#3a4a5c');p.rect(16,30,26,4,'#2a3648');p.rect(11,46,36,4,WOOD[3]);p.rect(11,46,36,1,WOOD[4]);p.rect(11,50,36,1,WOOD[0]);
    p.stamp(duckPx(f),19,29);p.rect(16,45,26,1,'#3a4a5c');p.rect(11,46,36,2,WOOD[3]);p.rect(11,46,36,1,WOOD[4]);
    p.rect(38,41,4,5,GOLD[3]);p.rect(39,40,2,1,GOLD[2]);p.rect(14,42,6,4,'#fff');p.rect(15,43,4,1,'#c8d0d8');
    // striped awning
    for(let i=0;i<9;i++){const c=i&1?CREAM:RED,x0=3+i*5.8;p.poly([[x0+(i-4)*-.9+4,8],[x0+5.8+(i-3)*-.9+3.4,8],[x0+5.8,24],[x0,24]],c[2]);p.ell(x0+2.9,24,2.9,2.6,c[i&1?3:1]);}p.rect(3,22,52,1,RED[0]);p.rect(6,8,46,1,'#fff6e0');
    // sign
    p.grect(12,1,34,10,GREEN);p.rect(12,1,34,1,GREEN[4]);letters(p,'TICKETS',29,4,'#fff8e0');p.outline();}),x+24-29,y-62);}});
/** A turnstile: three arms and a slot */
defObj('saf_turn',{w:1,h:1,size:[20,28],draw(g,x,y,t){const k=BO.turn>0?(BO.turn--,(BO.turn>>1)&3):0;put(g,pic('turn'+k,24,30,p=>{p.grect(5,10,9,18,GREEN);p.rect(5,10,9,2,GREEN[4]);p.rect(4,26,11,3,GREEN[0]);p.grect(4,6,11,5,GOLD);p.rect(4,6,11,1,GOLD[4]);p.rect(8,14,3,1,'#1c2030');p.ball(9.5,19,2.4,2.4,IRON);for(let i=0;i<3;i++){const a=i*2.094+k*.5+.3;p.limb([[9.5,19],[9.5+Math.cos(a)*9,19+Math.sin(a)*7]],1,.8,IRON);}p.ell(9.5,19,1.6,1.6,IRON[1]);p.outline();}),x-2,y-30);}});
/** The park bell: a proper brass one, under its own little roof */
defObj('saf_bell',{w:2,h:1,size:[38,56],light:{y:-26,r:26,c:'#ffe8a8'},draw(g,x,y,t){const r=BO.ring>0?BO.ring:0,a=r?Math.sin(r*.34)*Math.min(.62,r/110):0;put(g,pic('bellpost',40,56,p=>{for(const q of[5,31]){p.grect(q,14,4,40,WOOD,{horiz:1});p.rect(q-1,51,6,4,WOOD[1]);}p.poly([[0,15],[20,2],[40,15]],RED[2]);p.poly([[0,15],[20,2],[20,6],[6,15]],RED[3]);p.line(0,15,40,15,RED[0]);p.rect(18,0,4,4,GOLD[3]);p.rect(5,16,30,3,WOOD[3]);p.rect(5,18,30,1,WOOD[0]);p.outline();}),x-4,y-56);
    g.save();g.translate(Math.round(x+16),y-37);g.rotate(a);put(g,pic('bellb',24,26,p=>{p.rect(11,0,2,3,WOOD[1]);p.gpoly([[8,3],[16,3],[18,9],[19,15],[22,19],[2,19],[5,15],[6,9]],GOLD,{from:[2,0],to:[22,0]});p.rect(9,4,2,12,GOLD[4]);p.rect(2,18,20,2,GOLD[1]);p.rect(3,17,18,1,GOLD[4]);p.ball(12,22,2,2,ramp('#8a5a20'));p.outline();}),-12,-1);g.restore();
    if(r>20)for(const s of[-1,1])for(let i=0;i<2;i++){g.strokeStyle=(r>>2)&1?'#fff4b8':'#f8d048';g.lineWidth=1.5;g.beginPath();g.arc(x+16,y-26,16+i*5+(r%8)*.5,s>0?-.5:Math.PI-.5,s>0?.5:Math.PI+.5);g.stroke();}}});
/** Two tin horns on a pole. Mr. Bunting lives in the other end */
defObj('saf_speaker',{w:1,h:1,size:[30,50],draw(g,x,y,t){const on=BO.loud>0;put(g,pic('spk',32,50,p=>{p.grect(14,14,3,34,ramp('#8a94a0'),{horiz:1});p.rect(12,46,7,3,'#5a6470');for(const d of[0,1]){const m=d?v=>31-v:v=>v;p.poly([[m(14),9],[m(14),14],[m(4),19],[m(3),4]],ramp('#d8dce0')[2]);p.line(m(13),10,m(5),6,'#fbfdff');p.line(m(3),4,m(4),19,'#f4f6f8',2);p.ell(m(3),11.5,1.6,7,'#6a7480');}p.ball(15.5,11,3.4,4,ramp('#5a8a68'));p.rect(14,5,3,3,'#5a6470');p.outline();}),x-8,y-50+(on&&(t>>2)&1?-1:0));
    if(on)for(const s of[-1,1])for(let i=0;i<3;i++){const k=(t*.35+i*4)%12;g.globalAlpha=1-k/12;g.strokeStyle='#fffbe0';g.lineWidth=1.5;g.beginPath();g.arc(x+8+s*12,y-38,3+k,s>0?-.7:Math.PI-.7,s>0?.7:Math.PI+.7);g.stroke();}g.globalAlpha=1;}});
/** What is in season: a blackboard on legs, chalked fresh for every visit */
const chalked=(id,c='#f4f8e8')=>{const im=BugArt.mini(id,'left',0,{}),q=makeCanvas(im.width,im.height),g=q.getContext('2d');g.drawImage(im,0,0);const D=g.getImageData(0,0,q.width,q.height),d=D.data,h=parseInt(c.slice(1),16);for(let i=0;i<d.length;i+=4){if(d[i+3]<40)continue;const l=(d[i]*.3+d[i+1]*.59+d[i+2]*.11)/255,k=l<.22?1:.34+l*.5;d[i]=(h>>16)*k+30*(1-k);d[i+1]=((h>>8)&255)*k+56*(1-k);d[i+2]=(h&255)*k+48*(1-k);}g.putImageData(D,0,0);return q;};
defObj('saf_season',{w:1,h:1,size:[32,38],light:{y:-18,r:24,c:'#fff0c0'},draw(g,x,y,t){const Q=season(),id=Q.id;put(g,pic('season'+id,32,38,p=>{p.gpoly([[5,37],[2,37],[7,4],[10,4]],WOOD);p.gpoly([[27,37],[30,37],[25,4],[22,4]],WOOD);p.grect(3,2,26,30,WOOD);p.rect(5,4,22,26,'#2f4a40');p.rect(5,4,22,1,'#243a32');letters(p,'TODAY',16,6,'#f8e8a0');p.line(8,28,24,28,'#8ab0a0');p.rect(8,31,5,1,'#fff');p.outline();},c=>{c.imageSmoothingEnabled=false;c.drawImage(chalked(id),8,12,16,16);}),x-8,y-38);}});
/** The Spotter's Card, framed: one dot of colour for every kind you have stamped */
defObj('saf_spotter',{w:1,h:1,solid:false,size:[18,28],light:{y:-16,r:24,c:'#fff4d0'},draw(g,x,y,t){const S=stamps().st,n=CARD.filter(id=>S[id]).length;put(g,pic('spotter'+n,18,28,p=>{p.grect(1,1,16,24,GOLD);p.rect(3,3,12,20,'#fff8e4');CARD.forEach((id,i)=>{p.rect(3+(i%6)*2,5+Math.floor(i/6)*2,2,2,S[id]?HCOL[CARDH[id]]:(i+Math.floor(i/6))&1?'#d8ccb0':'#eadfc4');});p.rect(3,3,12,2,RED[2]);p.ell(9,24,2.4,2.4,RED[2]);p.ell(8.6,23.6,1,1,RED[4]);p.rect(7,26,1,2,RED[1]);p.rect(10,26,1,2,RED[1]);p.outline();}),x-1,y-30);}});
/** The hot spot: a ring of flags on the grass */
defObj('saf_ring',{w:1,h:1,flat:true,solid:false,size:[8,8],draw(g,x,y,t,o){const R=(o.o.r+.5)*TS,cx=x+8,cy=y-8;g.save();g.globalAlpha=.20+Math.sin(t*.08)*.06;g.fillStyle='#fff06a';g.beginPath();g.ellipse(cx,cy,R,R,0,0,7);g.fill();g.globalAlpha=.9;const n=24;for(let i=0;i<n;i++){const a=i/n*Math.PI*2+t*.006;g.fillStyle=i&1?'#ffffff':'#f05a4a';g.fillRect(Math.round(cx+Math.cos(a)*R)-2,Math.round(cy+Math.sin(a)*R)-2,4,4);}g.restore();}});
// ═════════════ SPECIES IN THE PARK ═════════════
// id:[rarity 0–3, how big the kind is 0–15, cm, nerves 0–1, how it moves]
const SP={
  ladybug:[0,2,.8,.2,'fly'],bee:[0,5,2.2,.35,'fly'],honeybee:[0,3,1.4,.4,'fly'],cricket:[0,5,2.5,.6,'hop'],tentcat:[0,6,5,.12,'crawl'],monarch:[1,9,10,.4,'fly'],crabspider:[1,3,1,.25,'crawl'],hawkmoth:[1,8,6,.7,'fly'],mantis:[2,11,8,.5,'crawl'],hornet:[2,8,3.5,.6,'fly'],
  strider:[0,4,1.6,.7,'swim'],boatman:[0,3,1.2,.4,'swim'],backswim:[0,3,1.5,.5,'swim'],caddis:[0,4,3,.1,'swim'],mosquitoad:[0,2,.7,.5,'fly'],whirligig:[1,2,.8,.8,'swim'],diver:[1,7,3.5,.4,'swim'],raft:[1,7,5,.55,'swim'],waterbug:[2,13,10,.35,'swim'],dragonfly:[2,12,8,.75,'fly'],
  stinkbug:[0,3,1.6,.2,'crawl'],millipede:[0,8,6,.15,'crawl'],slug:[0,8,7,.05,'crawl'],fungus:[0,4,1.8,.25,'crawl'],stag:[1,11,7,.3,'crawl'],cicada:[1,9,5,.6,'fly'],firefly:[1,3,1.5,.45,'fly'],stickbug:[1,12,12,.1,'crawl'],glowworm:[1,4,2,.1,'crawl'],luna:[2,13,11,.5,'fly'],hercules:[3,15,15,.4,'crawl'],
  darkbeetle:[0,5,2.6,.15,'crawl'],desertant:[0,2,.9,.75,'crawl'],dlocust:[0,8,6,.7,'hop'],velvetant:[1,5,2.5,.5,'crawl'],scarab:[1,7,3,.25,'crawl'],scorpion:[2,10,8,.45,'crawl'],jewel:[3,6,3,.5,'fly'],
  lacewing:[0,4,2,.35,'fly'],silkmoth:[0,8,5,.1,'fly'],leafcutter:[0,3,1.2,.3,'crawl'],treehopper:[1,3,1.2,.6,'hop'],orchid:[2,8,6,.4,'crawl'],atlas:[2,15,25,.2,'fly'],
  bombardier:[1,4,1.5,.6,'crawl'],trapdoor:[2,9,4,.3,'crawl'],antlionfly:[1,8,5,.4,'fly'],weevil:[2,6,2.5,.4,'crawl'],rhino:[2,14,6,.35,'crawl'],elephant:[2,15,12,.2,'crawl'],bullet:[2,6,2.5,.7,'crawl'],
  isopod:[3,15,35,.1,'swim'],cometfly:[3,9,4,.8,'fly'],beanmoth:[2,8,5,.5,'fly'],potato:[0,9,9,0,'sit'],
};
const an=(n,g)=>(/^[AEIOU]/.test(n)?'an ':'a ')+(g?'*'+n+'*':n),NUMW=['no','one','two','three','four','five','six','seven','eight','nine','ten','eleven','twelve'];
const nameOf=b=>b.id==='potato'?'POTATO':BUGS[b.id].name;
// habitat: name, battle picture, [species, weight, cups it turns up in (nothing = all)]
const HAB={
  meadow:{bd:'meadow',list:[['bee',20],['honeybee',12],['ladybug',16],['cricket',16],['tentcat',10],['monarch',12],['crabspider',8],['hawkmoth',6],['hornet',3],['mantis',4,'sk']]},
  pond:{bd:'pond',list:[['strider',18],['boatman',14],['backswim',10],['caddis',8],['mosquitoad',8],['whirligig',8],['diver',9],['raft',8],['waterbug',4],['dragonfly',5],['isopod',2,'k']]},
  wood:{bd:'forest',list:[['stinkbug',15],['millipede',12],['slug',12],['fungus',10],['stag',10],['cicada',9],['firefly',9],['stickbug',6],['glowworm',6],['luna',3],['elephant',4,'sk'],['trapdoor',4,'sk']]},
  rocks:{bd:'desert',list:[['darkbeetle',16],['desertant',12],['dlocust',12],['velvetant',9],['scarab',8],['scorpion',4],['antlionfly',5],['bombardier',6,'sk'],['rhino',4,'sk'],['bullet',3,'k']]},
  glass:{bd:'meadow',list:[['lacewing',14],['silkmoth',12],['leafcutter',12],['monarch',10],['hawkmoth',7],['treehopper',8],['orchid',4],['atlas',5],['weevil',4,'sk'],['beanmoth',4,'k']]},
  look:{bd:'sky',list:[['ladybug',12],['lacewing',10],['cicada',8],['dragonfly',4],['hawkmoth',6]]},
};
const RARES={s:[['hornet',4],['dragonfly',4],['luna',4],['atlas',4],['orchid',4],['scorpion',3],['waterbug',4],['jewel',1.4],['hercules',1.2]],
  k:[['jewel',3],['hercules',3],['isopod',2],['cometfly',2],['beanmoth',2],['atlas',2],['rhino',3],['mantis',3],['luna',2]]};
const homeOf=id=>{for(const h in HAB)if(HAB[h].list.some(l=>l[0]===id))return h;return id==='jewel'?'rocks':id==='hercules'?'wood':id==='cometfly'?'look':'meadow';};

// ═════════════ TODAY'S THEME ═════════════
const TH=[
  {id:'stripes',name:'ANYTHING WITH STRIPES',short:'STRIPES',ok:'bee honeybee hornet boatman tentcat raft velvetant mosquitoad millipede potato',hint:'*Bees* and *caterpillars*, in the flower meadow. That\'s *west*. *Millipedes* in the woods. *Water boatmen* on the pond.',tip:'Bees. Caterpillars. Millipedes, because a ring is a stripe that kept going.'},
  {id:'wings',name:'LOVELY WINGS',short:'WINGS',ok:'monarch hawkmoth luna silkmoth atlas dragonfly lacewing antlionfly beanmoth cicada',hint:'*Moths* and *butterflies*. The greenhouse is full of them.',tip:'The greenhouse. Obviously the greenhouse.'},
  {id:'hats',name:'HARD HATS',short:'HARD HATS',ok:'ladybug stag scarab darkbeetle fungus jewel hercules rhino elephant diver whirligig weevil bombardier stinkbug',hint:'*Beetles*, mostly. Knock politely and see if it sounds like a helmet.',tip:'Anything that would survive a dropped *wrench*.'},
  {id:'wet',name:'WET ALL OVER',short:'WET',ok:'strider boatman backswim caddis whirligig diver raft waterbug isopod slug',hint:'The *pond*. A *slug* counts. There was a vote.',tip:'The pond. Or a slug. Slugs are wet all over by choice.'},
  {id:'legs',name:'GREAT LEGS',short:'LEGS',ok:'cricket dlocust strider raft millipede stickbug mantis scorpion desertant orchid crabspider',hint:'*Jumpers*, *striders*, or a *millipede* if you are counting.',tip:'Jumpers. Striders. Or something with sixty of them.'},
  {id:'pretend',name:'PRETENDING TO BE SOMETHING ELSE',short:'PRETENDERS',ok:'orchid stickbug treehopper crabspider atlas backswim hawkmoth caddis silkmoth trapdoor potato',hint:'A stick that *walks*. A flower that *looks back*. A thorn with *opinions*.',tip:"If it's a stick, look again. If it's still a stick, it's a stick."},
  {id:'glow',name:'SHINY THINGS',short:'SHINY',ok:'firefly glowworm jewel dragonfly scarab whirligig ladybug luna cometfly fungus',hint:'*Fireflies*, *glowworms*, anything you could *see your face* in.',tip:'Fireflies after four o\'clock. Anything you can see your own nose in.'},
];
TH.forEach(t=>{t.set=new Set(t.ok.split(' '));});
const CUPS={sprout:{name:'SPROUT CUP',k:'s',lvl:[22,25],skill:0,col:'#6cc060'},silver:{name:'SILVER CUP',k:'sk',lvl:[32,38],skill:.12,col:'#c4d0e0'},kings:{name:"KING'S CUP",k:'k',lvl:[44,50],skill:.2,col:'#f0b830'}};

// ═════════════ THE RULES (the same for you and for them) ═════════════
const RAR=[5,12,20,30],RARN=['COMMON','UNUSUAL','RARE','LEGENDARY'];
/** Points out of 100 (a golden one can go over) */
function points(b,th=BO.theme){if(b.id==='potato')return{size:12,rare:0,cond:4*b.cond,theme:0,gold:0,total:12+4*b.cond-20};
  const s=SP[b.id],size=Math.round(s[1]+b.sz*15),rare=RAR[s[0]],cond=b.cond*4,theme=th.set.has(b.id)?20:0,gold=b.gold?10:0;return{size,rare,cond,theme,gold,total:size+rare+cond+theme+gold};}
const about=b=>Math.max(0,Math.round(points(b).total/5)*5);
/** Chance that the net closes on it. calm 0–100, near 0–2 */
const catchOdds=(b,calm,near,extra=0)=>clamp(.2+calm*.0042+near*.17-SP[b.id][0]*.1+extra,.06,.97);
const fleeOdds=(b,calm,turn)=>clamp(.02+SP[b.id][0]*.035+(1-calm/100)*.24+turn*.012,0,.5);
/** What an afternoon in a jar does to it: 1 cosy (shines up) · -1 restless (fades) · 0 neither. Same for everybody's jar. */
const moodOf=b=>b.id==='potato'?0:SP[b.id][3]<=.2?1:SP[b.id][3]>=.5?-1:0,MOODT=60*32;
/** Seconds of the afternoon that each thing takes */
const COST={nectar:3,creep:3,net:2},BCOST={nectar:2,creep:2,net:4,box:2,bush:4},RUSH={nectar:0,creep:2,net:4,box:2};
/** What a move costs while the bell is on. In the race to three, nectar is free and it is missing that takes the time */
const bcost=()=>BO.bell&&BO.bell.kind==='three'?RUSH:BCOST;
const cmOf=b=>{const c=SP[b.id][2]*(.75+b.sz*.5);return c>=10?Math.round(c)+' cm':c.toFixed(1)+' cm';};
/** The level at which each grown-up grew up: on safari you never meet one younger than that */
const GROWN={};for(const id in BUGS){const v=BUGS[id].evo;if(Array.isArray(v))GROWN[v[1]]=v[0];}
const mkBug=(id,o={})=>Object.assign({id,lv:BO.saf?Math.max(BO.level(),GROWN[id]||0):BO.level(),gold:false,sz:Math.pow(Math.random(),.9),cond:wpick([[3,2],[4,4],[5,3]])},o);
/** One meeting between a person and a bug. The scene draws it, the rivals live it, the test bot plays it. */
class Meeting{
  constructor(b,o={}){this.b=b;this.wild=o.wild||1;this.slip=o.slip||0;this.one=!!o.one;this.near=0;this.turn=0;this.drops=3;this.over=null;this.calm=clamp(o.calm!==undefined?o.calm:58-SP[b.id][3]*36+rnd(-6,8)-(o.ran?8:0),8,100);}
  /** With only one swing at it, being close is worth more */
  odds(e=0){return catchOdds(this.b,this.calm,this.near,e-this.slip-(this.one?(2-this.near)*.07:0));}
  react(m=1){this.turn++;if(this.b.id!=='potato'&&!this.tame&&chance(fleeOdds(this.b,this.calm,this.turn)*m*this.wild)){this.over='fled';return true;}return false;}
  nectar(){if(this.drops<=0)return'none';this.drops--;this.calm=clamp(this.calm+36-(2-this.drops)*5,0,100);return this.react(.4)?'fled':'ok';}
  creep(){if(this.near>=2)return'there';const s=chance((1-this.calm/100)*.5+SP[this.b.id][3]*.08);if(s&&!this.tame){this.calm=clamp(this.calm-20,0,100);return this.react(1.4)?'fled':'spook';}this.near++;this.calm=clamp(this.calm-3,0,100);return this.react(.5)?'fled':'ok';}
  /** q: how good the swing was, 0 wild · 1 good · 2 perfect */
  net(q){const ok=this.tame||chance(this.odds([-.16,.05,.2][q]));if(ok){this.over='caught';return'ok';}this.b.cond=Math.max(1,this.b.cond-1);this.calm=clamp(this.calm-22,0,100);if(this.one){this.over='fled';return'fled';}return this.react(1.5)?'fled':'miss';}
}

// ═════════════ WHO YOU ARE UP AGAINST ═════════════
// spd frames per tile · see how far · skill 0–1 · want(b,d) how much they'd like it · keep which one stays in the jar · go favorite places
const est=b=>points(b).total;
const WHO={
  pip:{spd:9,see:6,skill:.34,want:(b,d)=>60-d*6,keep:(n,o)=>true,go:['meadow','pond','meadow','wood','rocks'],
    spot:['I SEE ONE!','HEY! BUG!','THERE!'],got:['GOT IT! GOT IT!','IT LIKES ME!','LOOK! LOOK! LOOK!'],miss:['COME BACK!','SO FAST!','MY SHOE!'],lost:['AW! GOOD ONE!',"YOU'RE SO QUICK!"],mine:['HAHA! MINE!'],idle:['BUGS BUGS BUGS',"WHERE'S THE DUCK?"]},
  margo:{spd:14,see:9,skill:.5,want:(b,d)=>SP[b.id][1]*7+b.sz*30-d*2-52,keep:(n,o)=>SP[n.id][1]+n.sz*15>SP[o.id][1]+o.sz*15,go:['wood','rocks','pond','wood','glass'],
    spot:['Now THAT is a bug.','Hello, big guy.','Shh. Nobody breathe.'],got:['HA! Look at the SIZE!','Come here. *Hug*.'],miss:['Bah! Slippery!','It winked at me.'],lost:['Fair catch, kid!'],mine:['Too slow, kid!'],idle:['Something HUGE lives here.','Boots off? No. Boots on.']},
  sal:{spd:11,see:7,skill:.36,cheat:true,want:(b,d)=>b.id==='potato'?200:50+est(b)*.2-d*4+BO.nearYou(b)*30,keep:(n,o)=>n.id==='potato'||o.id!=='potato'&&est(n)-points(n).theme>est(o)-points(o).theme,go:['you','camp','you','pond','you'],
    spot:['That one is *royal property*.','I saw it first. Yesterday.'],got:['The crown is pleased!','I arrested it.'],miss:['It has been banished.','I let it go. Out of mercy.'],lost:['Treason!','I shall write to myself about this.'],mine:['The King takes his share!','Ha! Thank you!'],idle:['Nothing to see. No glue here.','Kings do not sweat. This is dew.']},
  tomi:{spd:13,see:7,skill:.64,want:(b,d)=>(BO.theme.set.has(b.id)?70:12)+est(b)*.25-d*3,keep:(n,o)=>est(n)>est(o),go:['pond','wood','look','rocks','glass','meadow'],
    spot:['Page twelve!','Approach from *downwind*.','Bug sighted. 14:07.'],got:['Textbook!','That is a badge.'],miss:['That is not in the book.','I followed ALL the steps.'],lost:['A legal catch. I checked.'],mine:['Rule six! First to net!'],idle:['Checkpoint clear.','Forty-one badges. Forty-two soon.']},
  pettibone:{spd:20,see:8,skill:.42,want:(b,d)=>BO.ease?-99:(b.gold?90:[-60,BO.k()>.6?26:-14,70,120][SP[b.id][0]])-d*2,keep:(n,o)=>points(n).rare+points(n).gold>=points(o).rare+points(o).gold,go:['glass','look','rocks','wood'],
    spot:['Oh my. Oh my *word*.','Is that...? It *is*.'],got:['For the museum!','Exquisite. *Hello*.'],miss:['My glasses!','I blinked. I always blink.'],lost:['Oh, well *spotted*.'],mine:['Forgive me! Rare ones first!'],idle:['Common. Common. Leaf.','I have a frame ready.']},
  jesse:{spd:11,see:8,skill:.74,want:(b,d)=>est(b)-d*2.4-6,keep:(n,o)=>est(n)>est(o),go:['pond','look','meadow','wood','glass'],kind:true,
    spot:['There you are.','Easy. Easy.'],got:['Hi.','Still got it.'],miss:['Yeah. I would too.','Fair enough.'],lost:['Knew you would.','Show-off.'],mine:['Too slow.'],idle:['You always did go for the pond.','Watch your feet.']},
  // ── the cups later on ──
  iris:{spd:14,see:8,skill:.72,want:(b,d)=>est(b)+(BUGS[b.id]&&BUGS[b.id].type==='MOLD'?26:0)-d*3-10,keep:(n,o)=>est(n)>est(o),go:['wood','glass','wood','pond'],spot:['(it hasn\'t heard us)'],got:['(thank you)'],miss:['(that\'s fair)'],lost:['(nice one)'],mine:['(sorry)'],idle:['(listen)']},
  barb:{spd:13,see:9,skill:.7,want:(b,d)=>est(b)+(BUGS[b.id]&&BUGS[b.id].type==='AQUATIC'?30:0)-d*3-14,keep:(n,o)=>est(n)>est(o),go:['pond','pond','meadow','glass'],spot:['Ooh, look at *you*.'],got:['Come to Barb, gorgeous.'],miss:['Playing hard to get!'],lost:['Good hands, sugar!'],mine:['You snooze, you lose!'],idle:['Clyde! CLYDE! Thermos!']},
  clyde:{spd:17,see:9,skill:.78,want:(b,d)=>est(b)-d*5,keep:(n,o)=>est(n)>est(o),go:['pond','meadow','pond','look'],spot:['Mm. There.'],got:['Mm.'],miss:['Mm?'],lost:['Mm-hm.'],mine:['Tide waits for nobody.'],idle:['Nice day for it.']},
  nora:{spd:11,see:8,skill:.74,want:(b,d)=>est(b)+(/bee|hornet/.test(b.id)?26:0)-d*3-8,keep:(n,o)=>est(n)>est(o),go:['meadow','glass','meadow','look'],spot:['August would sneeze now.'],got:['Got her. Hello, honey.'],miss:['August would laugh.'],lost:['Ooh, neat.'],mine:['Beekeeper hands!'],idle:['August finishes my...']},
  zara:{spd:9,see:9,skill:.72,want:(b,d)=>est(b)-d*3-4,keep:(n,o)=>est(n)>est(o),go:['rocks','look','rocks','wood'],spot:['Tracks. Fresh.'],got:['Never saw me.'],miss:['Good ears.'],lost:['You learn fast.'],mine:['Desert rules!'],idle:['So much *water*.']},
  felix:{spd:12,see:7,skill:.66,want:(b,d)=>est(b)+(BO.theme.set.has(b.id)?16:0)-d*3-6,keep:(n,o)=>est(n)>est(o),go:['look','pond','glass','rocks'],spot:['Oh! Oh, look at its KNEES!'],got:['Data!'],miss:['Also data!'],lost:['Bravo! BRAVO!'],mine:['For science! Sorry!'],idle:['Wave *and* particle. Like Tuesdays.']},
  elrey:{spd:10,see:8,skill:.7,want:(b,d)=>SP[b.id][1]*6+est(b)*.4-d*3-30,keep:(n,o)=>est(n)>est(o),go:['rocks','wood','rocks','meadow'],spot:['HÉRCULES SEES YOU.'],got:['HÉRCULES IS GENTLE.'],miss:['HÉRCULES RESPECTS IT.'],lost:['HÉRCULES CLAPS.'],mine:['HÉRCULES WAS FIRST.'],idle:['HÉRCULES SMELLS A FLOWER.']},
  winks:{spd:15,see:9,skill:.8,want:(b,d)=>est(b)-d*2-14,keep:(n,o)=>est(n)>est(o),go:['glass','look','pond','meadow'],spot:['I used to hate these.'],got:['Hello. I\'m... sorry.'],miss:['I deserved that.'],lost:['Well played.'],mine:['Old habits.'],idle:['I slept *nine hours*.']},
  fern:{spd:14,see:7,skill:.7,want:(b,d)=>est(b)-d*4,keep:(n,o)=>est(n)>est(o),go:['meadow','look','pond'],spot:['Hold still. Won\'t hurt.'],got:['See? Brave.'],miss:['They all do that.'],lost:['Very good. Drink water.'],mine:['I work nights. I\'m fast.'],idle:['First day off in ten years.']},
  doc:{spd:15,see:8,skill:.72,want:(b,d)=>est(b)-d*3-6,keep:(n,o)=>est(n)>est(o),go:['glass','wood','look','pond'],spot:['Remarkable. It has *knees*.'],got:['Please do not sign for this.'],miss:['Delivery failed.'],lost:['Excellent grasp!'],mine:['Expedited!'],idle:['I have eaten a sandwich. Correctly.']},
};
const REG=['pip','margo','sal','tomi','pettibone','jesse'];
/** Half-time, by theme: whose fault, what happened, who comes pouring out, and the prize among them */
const SCR={stripes:['margo','$ leaned on a beehive!',['bee','honeybee','hornet'],'hornet'],wings:['pip','$ left the greenhouse open!',['monarch','silkmoth','lacewing','hawkmoth'],'atlas'],hats:['sal','$ dropped a whole picnic!',['ladybug','darkbeetle','scarab','stinkbug','stag'],'rhino'],
  wet:['','It is raining water bugs!',['boatman','diver','slug','raft','strider'],'waterbug'],legs:['tomi','$ blew the wrong whistle!',['cricket','dlocust','desertant','crabspider'],'mantis'],pretend:['pettibone','A bush got up and walked off!',['stickbug','treehopper','crabspider','silkmoth'],'orchid'],glow:['jesse','$ found the firefly switch!',['firefly','ladybug','glowworm','scarab'],'luna']};
/** They drop in on a meeting. calm: what it does to the bug · near: a step closer for nothing */
const VISIT={
  pip:{run:1,say:'HI! BYE!',calm:-16,msg:'That was *Pip*. The bug needs a *minute*.'},margo:{say:'Don\'t mind m... *A-CHOO!*',calm:-20,shake:1,msg:'That was her *quiet* sneeze.'},sal:{say:'It may look at my *crown*.',calm:24,msg:'It stares at the crown. It forgot about *you*.'},
  tomi:{say:'Page forty. *Breathe out.*',near:1,calm:6,msg:'You breathe out. You are somehow *closer*.'},pettibone:{say:'Is it *rare?* Ah. *Carry on.*',calm:14,msg:'He raised his hat to it. It stands *taller*.'},jesse:{say:'It watches your *left* foot.',near:1,calm:8,msg:'You move the *right* one.'},
  duck:{say:'Quack.',calm:90,msg:'The duck has *vouched* for you.'},
  iris:{say:'(it likes a hum)',calm:22,msg:'She hums at it. It hums *back*.'},barb:{say:'Smile at it, sugar!',calm:16,msg:'You smile. It thinks that *over*.'},clyde:{say:'Mm.',calm:30,msg:'He looked at it. It *lay down*.'},nora:{say:'Slow hands, honey.',near:1,calm:8,msg:'You slow down. So does the *bug*.'},
  zara:{say:'*Downwind.* Always.',near:1,calm:0,msg:'You walk around the *smell* of yourself.'},felix:{say:'It has SIX KNEES!',calm:-14,msg:'It has noticed the *shouting*. And the *knees*.'},elrey:{say:'HÉRCULES *WHISPERS!*',calm:-22,shake:1,msg:'That was the *whisper*.'},
  winks:{say:'...I was never here.',calm:18,msg:'She backs away on the *sides* of her shoes.'},fern:{say:'Just a little scratch.',calm:22,msg:'It holds out a *leg*. It feels very *brave*.'},doc:{say:'Have you tried *asking?*',calm:26,msg:'You ask. It is *touched*.'},
};
const rosterFor=(cup,n)=>{if(cup==='sprout')return flag('gameDone')?['jesse','pip','sal','tomi','margo','fern']:flag('c5_done')?['pip','sal','tomi','pettibone','margo','barb']:REG;const all=cup==='silver'?['margo','tomi','iris','barb','clyde','nora','zara','pettibone']:['winks','elrey','doc','fern','felix','sal','pip','zara','nora','tomi','margo'];
  const out=cup==='kings'?['jesse']:[];for(let i=0;out.length<6;i++)out.push(all[(n*3+i)%all.length]);return out;};
// two people meet on a path
const PAIRS=[['margo','pip','Slow DOWN, kid!',"CAN'T!"],['sal','tomi','I am exempt from rules.','Page nine says no.'],['jesse','sal','Is that *glue*?','It is ROYAL glue.'],['pettibone','pip','Is it rare?','IT IS GREEN!'],['margo','pettibone','Seen anything big?','Seen anything *small*?'],['tomi','pip','No running!','NO WALKING!'],['jesse','margo','Lost?','Never. ...Which way is out?'],['jesse','tomi','Nice sash.','It is *regulation*.'],['sal','margo','You may bow.','You may move.'],['pettibone','sal','Your Majesty.','FINALLY.'],['jesse','pettibone','Try the hill.','You are too kind.'],['jesse','pip','Boo.','AAAA! Again!'],['winks','fern','You look rested.','You look *awake*.'],['elrey','pip','HÉRCULES.','PIP!!!'],['doc','felix','How are your bones?','My... fine?'],['barb','clyde','Hat!','Mm.']];
const recs=()=>flag('saf_rec')||{n:0,wins:0,best:0,last:0,by:{},cups:{}};

// ═════════════ THE CONTEST ITSELF ═════════════
const DUR=180*60,WAL={};
const BO={
  on:false,dusk:false,theme:TH[0],cup:'sprout',t:0,total:DUR,nets:20,jar:null,bugs:[],riv:[],feed:[],bot:null,conf:[],
  k(){return this.on?clamp(this.t/this.total,0,1):this.dusk?1:0;},
  light(){if(this.dusk)return'#e8a89c';if(!this.on)return'day';const k=this.k(),S=['#ffffff','#fffaf0','#fff0d4','#ffd8a8','#f0b098'];const u=clamp((k-.25)/.75,0,1)*3.99,i=Math.floor(u);return mixHex(S[i],S[i+1],u-i);},
  level(){const c=CUPS[this.cup],p=partyLevel();if(this.saf)return clamp(Math.round(p-2+rnd(-1.6,1)),c.lvl[0]-2,Math.max(c.lvl[1],p-1));return clamp(Math.round(p-1+rnd(-1.4,1.4)),c.lvl[0],this.cup==='sprout'?c.lvl[1]:Math.max(c.lvl[1],p));},
  nearYou(b){const e=this.bugs.find(e=>e.b===b),p=World.player;return e&&Math.abs(e.x-p.x)+Math.abs(e.y-p.y)<8?1:0;},
  // ── getting ready ──
  begin(o){Object.assign(this,{on:true,dusk:false,t:0,nets:20,jar:null,bugs:[],riv:[],feed:[],conf:[],seq:0,rareT:900,mercy:false,yields:0,pairT:300,sock:0,caught:0,seen:0,warn:0,potato:null,whistle:0},o);this.total=Test.on&&Test.fast&&!this.bot?420:DUR;
    this.scr=false;this.golden=false;this.visits=0;this.since=9;this.tip=!flag('contest_done')?1:0;this.ease=recs().lastWas?1:0;this.pines=!recs().n||chance(.6);setFlag('saf_on',this.cup);setFlag('noTravel',1);this.map();
    const spots=[[26,38],[34,38],[24,39],[36,39],[25,41],[35,41]];const who=rosterFor(this.cup,recs().n);if(this.ease&&!who.includes('pettibone'))who[5]='pettibone';who.forEach((id,i)=>{const w=WHO[id],[x,y]=spots[i],c=CAST[id];const e=this.add({id,name:c.name,sprite:c.sprite,noturn:true,talk:s=>rivalTalk(s,e)},{sprite:c.sprite,x,y,dir:'down',r:w,rid:id,jar:null,st:'think',wait:20+i*14,go:i,skill:clamp(w.skill+CUPS[this.cup].skill+(this.ease?-.16:this.cup!=='sprout'?0:/jesse|tomi/.test(id)?.05:-.14),.16,.95),shy:{},n:0});this.riv.push(e);});
    for(const h in HAB)for(let i=0;i<(h==='look'?2:h==='glass'?4:5);i++)this.spawn(h,{first:true});
    if(this.ease)this.spawn('meadow',{id:pick([...this.theme.set].filter(i=>SP[i]&&i!=='potato'&&SP[i][0]<2)),lucky:true});},
  /** Which tiles belong to which place, and a fast walkability grid */
  map(){const m=World.map,W=m.w,H=m.h;this.W=W;this.H=H;this.grid=new Uint8Array(W*H);const T={meadow:[],pond:[],wood:[],rocks:[],glass:[],look:[]};this.tiles=T;
    for(let y=0;y<H;y++)for(let x=0;x<W;x++){const g=World.ground(x,y);this.grid[y*W+x]=g&&!World.exitAt(x,y)?1:0;}
    for(const e of World.ents)if(e.solid&&e.def)this.grid[e.y*W+e.x]=0;
    const near=(x,y)=>[[1,0],[-1,0],[0,1],[0,-1]].some(([a,b])=>this.grid[(y+b)*W+x+a]);
    // only places you can really walk to
    const seen=new Uint8Array(W*H),q=[30*1+43*W];seen[q[0]]=1;while(q.length){const c=q.pop();for(const d of[1,-1,W,-W]){const n=c+d;if(n<0||n>=W*H||seen[n]||!this.grid[n])continue;seen[n]=1;q.push(n);}}this.reach=seen;
    for(let y=2;y<H-3;y++)for(let x=2;x<W-2;x++){const k=World.kind(x,y),g=seen[y*W+x];
      if(x>=46&&x<=54&&y>=21&&y<=28){if(g)T.glass.push([x,y]);}
      else if(k==='water'||k==='shallow'&&x>18&&x<42){if(y>14&&y<32&&x>18&&x<42&&[[1,0],[-1,0],[0,1],[0,-1]].some(([a,b])=>seen[(y+b)*W+x+a]))T.pond.push([x,y]);}
      else if(!g||k==='pave'||k==='planks')continue;
      else if(x<=20&&y<=18)(k==='path'?chance(.3):1)&&T.wood.push([x,y]);
      else if(x>=43&&y<=17&&(k!=='path'||chance(.3)))T.rocks.push([x,y]);
      else if(x>=25&&x<=42&&y<=10)T.look.push([x,y]);
      else if(x<=19&&y>=20&&(k!=='path'||chance(.25)))T.meadow.push([x,y]);}
  },
  habAt([x,y]){for(const h in this.tiles)if(this.tiles[h].some(t=>t[0]===x&&t[1]===y))return h;return null;},
  /** Which place are you standing nearest to */
  around(){const p=World.player,n=[];for(const h in this.tiles){let c=0;for(const[x,y]of this.tiles[h]){const d=Math.abs(x-p.x)+Math.abs(y-p.y);if(d>=5&&d<=12)c++;}if(c>4)n.push([h,c]);}return n.length?wpick(n):null;},
  /** Half-time. Something goes wrong somewhere near you and everybody runs for it. */
  open(p,R){const all=[],inG=this.habAt([p.x,p.y])==='glass';for(let y=p.y-Math.min(R,8)+1;y<=p.y+R-1;y++)for(let x=p.x-R;x<=p.x+R;x++)if(x>2&&y>2&&x<this.W-3&&y<this.H-4&&this.reach[y*this.W+x]&&Math.abs(x-p.x)+Math.abs(y-p.y)>=3&&!(x>24&&x<37&&y>27&&y<37)&&(this.habAt([x,y])==='glass')===inG)all.push([x,y]);return all;},
  scramble(w,all){this.scr=true;const p=w.player,q=SCR[this.theme.id],who=this.riv.find(e=>e.rid===q[0]),name=who?CAST[q[0]].name.split(' ').pop():'SOMEBODY';Sfx('whistle');Fx.shake(3,20);this.big={s:'SCRAMBLE!',sub:q[1].replace('$',name)};
    // a stream of them, coming in from one side of the screen

    const ok=q[2].filter(id=>SP[id]);for(let i=0;i<10&&all.length;i++){const at=all.splice(Math.floor(Math.random()*all.length),1)[0],id=i===0?q[3]:ok[i%ok.length],e=this.spawn('meadow',{id,at,rare:i===0,gold:i===7&&chance(.5)});if(e){e.z=70+i*16;e.vz=0;e.fall=1;e.life=rint(1500,2400);e.hidden=e.hide=false;e.wait=20+i*8;e.hx=at[0];e.hy=at[1];}}
    for(const e of this.riv){if(e.st==='work')continue;const d=Math.abs(e.x-p.x)+Math.abs(e.y-p.y);if(d>26)continue;e.tgt=null;e.wait=rint(6,40);e.st='walk';e.emote={k:'!',t:40};const tx=p.x+rint(-5,5),ty=p.y+rint(-4,4);e.path=this.path(e.x,e.y,(x,y)=>Math.abs(x-tx)+Math.abs(y-ty)<=1);}},
  /** Who drops in while you are trying to be quiet: somebody who really is close by */
  guest(hab){this.since++;if(this.since<2||this.visits>3)return null;const p=World.player,c=this.riv.filter(e=>VISIT[e.rid]&&!e.seenYou&&e.st!=='work'&&Math.abs(e.x-p.x)+Math.abs(e.y-p.y)<=(this.visits?11:18)).sort((a,b)=>Math.abs(a.x-p.x)+Math.abs(a.y-p.y)-Math.abs(b.x-p.x)-Math.abs(b.y-p.y))[0];
    if(hab==='pond'&&!this.duckIn&&chance(.4)){this.duckIn=true;this.since=0;this.visits++;return'duck';}if(!c||!chance(this.visits?.6:1))return null;c.seenYou=1;c.wait=Math.max(c.wait,90);this.since=0;this.visits++;return c.rid;},
  add(def,o){MAPS.safaripark.npcs.push(def);const e=World.mk(Object.assign({id:def.id,kind:'npc',def,hx:o.x,hy:o.y,solid:false,wait:0},o));World.ents.push(e);return e;},
  drop(e){if(!e||e.gone)return;e.gone=true;const n=MAPS.safaripark.npcs,i=n.indexOf(e.def);if(i>=0)n.splice(i,1);this.bugs=this.bugs.filter(b=>b!==e);},
  /** Everything the contest put on the map goes away again */
  clear(){for(const e of[...this.bugs,...this.riv])this.drop(e);this.bugs=[];this.riv=[];this.on=false;if(this.saf){this.saf=null;this.near=null;World.objs=World.objs.filter(o=>o.type!=='saf_ring');}setFlag('saf_on',0);setFlag('noTravel',0);},
  // ── bugs ──
  spawn(h,o={}){const c=CUPS[this.cup].k,list=this.lists(h,c);const id=o.id||wpick(list),p=World.player;let T=o.at?[o.at]:this.tiles[h];if(o.near){const N=T.filter(([x,y])=>{const d=Math.abs(x-p.x)+Math.abs(y-p.y);return d>=5&&d<=12;});if(N.length)T=N;}if(!T.length)return null;if(o.at)h=this.habAt(o.at)||h;let x,y;
    for(let i=0;i<30;i++){[x,y]=pick(T);const d=Math.abs(x-p.x)+Math.abs(y-p.y);if(o.at||((o.near?d>=5&&d<=(i<20?12:22):d>=4)&&!this.bugs.some(b=>Math.abs(b.x-x)+Math.abs(b.y-y)<2)))break;}
    const gold=o.gold!==undefined?o.gold:chance((hasPerk('golden')?2:1)*(this.saf?1/90:o.rare?.12:.02)),b=mkBug(id,{gold});if(o.lucky){b.sz=.8;b.cond=5;}
    const w=SP[id],hide=!o.rare&&!o.lucky&&!o.bell&&World.kind(x,y)==='tall'&&chance(.6);const e=this.add({id:'sb'+(++this.seq),name:nameOf(b),label:'Net',noturn:true,talk:s=>meet(s,e)},{bugSprite:id,sprite:'pip',gold,b,hab:h,x,y,dir:pick(['left','right']),hidden:hide,hide,wait:rint(10,70),life:o.rare?rint(1300,1900):o.first?99999:rint(3600,7200),rare:!!o.rare,lucky:!!o.lucky});this.bugs.push(e);if(!hide)markSeenOnce(id);
    if(!o.first)World.burst(x*16+8,y*16+8,o.rare||gold?'star':'leaf',o.rare?10:5,o.rare||gold?{c:'#ffe860'}:{c:'#8cd06c'});return e;},
  bugTick(e){if(e.fall&&!(e.z>0)){e.fall=0;World.burst(e.px+8,e.py+8,'star',7);Sfx('hop',{v:.4});}const w=SP[e.b.id],p=World.player;if(e.held)return;if(--e.life<=0){World.burst(e.px+8,e.py+8,'leaf',6);this.drop(e);return;}
    if((e.rare||e.gold)&&this.t%10===0)World.parts.push({k:'spark',x:e.px+rnd(16),y:e.py+rnd(14)-2,t:0,life:22,c:e.gold?'#ffe860':'#ffffff'});
    const dx=p.x-e.x,dy=p.y-e.y,d=Math.abs(dx)+Math.abs(dy);
    if(e.hide){if(this.t%26===(e.x*7+e.y)%26){World.parts.push({k:'leaf',x:e.px+4+rnd(8),y:e.py+6,vx:rnd(-.5,.5),vy:-.7,t:0,life:20,c:'#2c8444'});e.shake=10;}if(d<=1){e.hide=false;e.hidden=false;e.emote={k:'!',t:30};e.wait=50;markSeenOnce(e.b.id);Sfx('rustle');World.burst(e.px+8,e.py+10,'leaf',7,{c:'#2c8444'});}return;}
    if(e.moving)return;if(e.prize&&!e.held&&this.t%4===0){// the golden one: two good hops, then it has to get its breath back
      if(e.puff>0){e.puff-=4;if(e.puff<=0)e.dodge=2;}else{const who=[p,...this.riv].find(q=>Math.abs(q.x-e.x)+Math.abs(q.y-e.y)<=2);if(who&&e.dodge-->0){e.emote={k:'!',t:24};Sfx('hop',{v:.5});this.hop(e,who,3);}else if(who){e.puff=240;e.emote={k:'sweat',t:120};e.wait=240;}}if(e.moving)return;}
    if(--e.wait>0)return;
    if(e.lucky&&d>1){const dir=Math.abs(dx)>Math.abs(dy)?(dx>0?'right':'left'):(dy>0?'down':'up');World.tryStep(e,dir,14,true);e.wait=6;return;}
    // nervous ones hop away once if you come running
    if(!e.shied&&p.run&&p.moving&&d<=3&&chance(w[3]*.9)){e.shied=true;e.emote={k:'sweat',t:30};this.hop(e,p,rint(2,3));return;}
    const mv=w[4];let dir=pick(DIRN);if(Math.abs(e.x-e.hx)+Math.abs(e.y-e.hy)>3)dir=dirTo(e.x,e.y,e.hx,e.hy);const[ax,ay]=DIRS[dir],nx=e.x+ax,ny=e.y+ay;if(ax)e.dir=dir;if(!this.okFor(e,nx,ny)){e.wait=rint(10,40);return;}
    const slow={fly:15,crawl:30,hop:12,swim:20}[mv]||30;const od=e.dir;World.tryStep(e,dir,slow,true);if(!ax)e.dir=od;if(mv==='hop')e.jump=8;e.wait=mv==='fly'?rint(8,46):rint(26,90);},
  okFor(e,x,y){if(x<2||y<2||x>this.W-3||y>this.H-4)return false;const i=y*this.W+x;if(SP[e.b.id][4]==='swim'){const k=World.kind(x,y);return(k==='water'||k==='shallow')&&this.tiles.pond.some(t=>t[0]===x&&t[1]===y);}
    if(e.hab==='glass')return x>=46&&x<=54&&y>=21&&y<=28&&!!this.reach[i];if(e.hab==='pond')return this.tiles.pond.some(t=>t[0]===x&&t[1]===y)||!!this.reach[i];return !!this.reach[i];},
  /** Startled: a few quick tiles away from whoever it was */
  hop(e,from,n){const go=()=>{if(e.gone||n--<=0){e.onArrive=null;e.wait=60;return;}const dx=e.x-from.x,dy=e.y-from.y;const c=DIRN.map(d=>[d,DIRS[d][0]*Math.sign(dx)*Math.abs(dx)+DIRS[d][1]*Math.sign(dy)*Math.abs(dy)+rnd(1.2)]).sort((a,b)=>b[1]-a[1]);for(const[d]of c){if(this.okFor(e,e.x+DIRS[d][0],e.y+DIRS[d][1])){World.tryStep(e,d,7,true);e.jump=6;e.onArrive=go;return;}}e.onArrive=null;e.wait=60;};go();},
  // ── rivals ──
  path(sx,sy,goal,max=2600){const W=this.W,G=this.grid,from=(this._f||(this._f=new Int32Array(W*this.H))).fill(-1),q=(this._q||(this._q=new Int32Array(W*this.H)));let a=0,b=0;const s=sy*W+sx;q[b++]=s;from[s]=s;while(a<b&&a<max){const c=q[a++];if(goal(c%W,c/W|0)&&c!==s){const out=[];let n=c;while(n!==s){out.push(n);n=from[n];}return out.reverse();}for(const d of[1,-1,W,-W]){const n=c+d;if(n<0||n>=W*this.H||from[n]>=0||!G[n])continue;from[n]=c;q[b++]=n;}}return null;},
  bub(e,txt,t=100){if(txt)e.bub={txt:txt.replace(/\*/g,''),t};},
  line(e,k){const l=e.r[k];if(l&&!(this.saf&&this.saf.qual&&!this.saf.got.length))this.bub(e,pick(l));},
  news(txt,c){this.feed.push({txt,t:0,c});if(this.feed.length>2)this.feed.shift();},
  rivTick(e){const r=e.r;if(e.bub&&--e.bub.t<=0)e.bub=null;if(e.moving)return;if(e.wait>0){e.wait--;return;}
    switch(e.st){
      case'think':{// look around for something worth it
        let best=null,bv=4;for(const b of this.bugs){if(b.held||b.hide||b.lucky||b.yours||e.shy[b.id]||b.b.id==='potato'&&!this.wantsPotato(e))continue;const d=Math.abs(b.x-e.x)+Math.abs(b.y-e.y);if(d>this.sight(e))continue;const v=this.wants(e,b,d)+rnd(-4,4);if(v>bv){bv=v;best=b;}}
        if(best&&this.chase(e,best)){if(chance(.5)){this.line(e,'spot');if(e.rid==='pip')for(const b of this.bugs)if(b!==best&&!b.held&&!b.hide&&Math.abs(b.x-e.x)+Math.abs(b.y-e.y)<4)this.hop(b,e,2);}else e.emote={k:'!',t:30};e.wait=12;return;}
        if(!e.path||!e.path.length)this.roam(e);e.st='walk';return;}
      case'walk':case'chase':{
        if(e.st==='chase'){const b=e.tgt;if(!b||b.gone||(b.held&&b.held!==e)||b.hide){if(b&&b.gone&&b.by==='you')this.line(e,'lost');e.tgt=null;e.path=null;e.st='think';e.wait=24;return;}
          const d=Math.abs(b.x-e.x)+Math.abs(b.y-e.y);
          if(r.kind&&this.cup==='sprout'&&!this.bell&&this.yields<2&&Math.abs(b.x-World.player.x)+Math.abs(b.y-World.player.y)<=3&&d<=4){this.yields++;e.shy[b.id]=1;this.bub(e,this.yields===1?'Go on. Yours.':"I didn't see it.");e.dir=dirTo(e.x,e.y,World.player.x,World.player.y);e.tgt=null;e.path=null;e.st='think';e.wait=100;return;}
          if(d<=1){e.dir=d?dirTo(e.x,e.y,b.x,b.y):e.dir;b.held=e;e.st='work';e.m=new Meeting(b.b,{calm:b.prize?puffed(b,e.rid).calm:58-SP[b.b.id][3]*36+rnd(-8,8),wild:b.prize?puffed(b,e.rid).wild:this.wild(),slip:this.slip(),one:b.prize});if(b.prize&&this.bell)this.news(`${sName(e.rid)} got to it *first!*`,e.rid);e.wait=this.saf?30:70;e.emote={k:'...',t:60};return;}
          if(++e.age>420||(!e.path||!e.path.length)&&!this.chase(e,b,true)){e.shy[b.id]=1;e.tgt=null;e.path=null;e.st='think';return;}}
        else if(this.t-(e.lk||0)>40){e.lk=this.t;const near=this.bugs.some(b=>!b.held&&!b.hide&&!b.lucky&&!b.yours&&!e.shy[b.id]&&(b.b.id!=='potato'||this.wantsPotato(e))&&Math.abs(b.x-e.x)+Math.abs(b.y-e.y)<=this.sight(e)&&this.wants(e,b,Math.abs(b.x-e.x)+Math.abs(b.y-e.y))>10);if(near){e.st='think';return;}}
        if(!e.path||!e.path.length){e.path=null;e.st='think';e.wait=this.saf&&!this.bell?rint(50,260):rint(20,70);if(chance(.3))this.line(e,'idle');return;}
        const n=e.path[0],nx=n%this.W,ny=n/this.W|0,dir=dirTo(e.x,e.y,nx,ny);if(World.player.x===nx&&World.player.y===ny&&(e.bk=(e.bk||0)+1)<3){e.dir=dir;e.wait=14;return;}e.bk=0;e.path.shift();e.run=r.spd<11||e.st==='chase';World.tryStep(e,dir,e.st==='chase'?Math.max(8,r.spd-2):r.spd,true);return;}
      case'work':{const b=e.tgt,m=e.m;if(!b||b.gone){e.st='think';e.tgt=null;return;}
        if(e.act==='net'){e.act=null;const q=chance(e.skill)?(chance(e.skill*.5)?2:1):0,res=m.net(q);if(res==='ok'){this.rivCatch(e,b);return;}this.line(e,'miss');e.emote={k:'sweat',t:50};if(res==='fled'){World.burst(b.px+8,b.py+8,'leaf',8);this.lose(b);e.st='think';e.tgt=null;e.wait=this.saf?this.bell?(bcost().net+(b.prize?BCOST.bush:0))*60:rint(120,300):60;}else{e.wait=this.saf?bcost().net*60-15:50;}return;}
        // the same choices you have
        const o=m.odds();let res='ok';if(o<.28+e.skill*.5&&m.turn<1+e.skill*4){if(m.calm<30+e.skill*45&&m.drops>0&&e.skill>.3){res=m.nectar();World.parts.push({k:'note',x:b.px+8,y:b.py,vy:-.4,g:0,t:0,life:26,c:'#f8a8d0'});e.wait=this.saf?Math.max(24,bcost().nectar*60):46;}else if(m.near<2){res=m.creep();e.wait=this.saf?bcost().creep*60:40;if(res==='spook')b.emote={k:'!',t:30};}else{e.act='net';}}else e.act='net';
        if(e.act==='net'){e.dir=dirTo(e.x,e.y,b.x,b.y);e.swing=14;Sfx('swing',{v:.4});e.wait=15;}
        if(res==='fled'){this.line(e,'miss');World.burst(b.px+8,b.py+8,'leaf',8);this.lose(b);e.st='think';e.tgt=null;e.act=null;e.wait=70;}return;}
    }},
  chase(e,b,again){const p=this.path(e.x,e.y,(x,y)=>Math.abs(x-b.x)+Math.abs(y-b.y)<=1);if(!p&&!(Math.abs(e.x-b.x)+Math.abs(e.y-b.y)<=1))return false;e.path=p||[];e.tgt=b;e.st='chase';if(!again)e.age=0;return true;},
  wantsPotato(e){return e.rid==='sal'&&this.pines&&this.k()>.5&&!!this.potato&&!this.potato.gone;},
  roam(e){const r=e.r;if(this.wantsPotato(e)){const q=this.potato;e.path=this.path(e.x,e.y,(x,y)=>Math.abs(x-q.x)+Math.abs(y-q.y)<=1)||null;if(e.path){this.bub(e,'...I miss it.',90);return;}}let g=r.go[e.go++%r.go.length];if(g==='camp'||g==='you'&&!this.reach[World.player.y*this.W+World.player.x])g='meadow';const T=g==='you'?null:this.tiles[g];const[tx,ty]=T?pick(T):[World.player.x+rint(-3,3),World.player.y+rint(-3,3)];e.path=this.path(e.x,e.y,(x,y)=>Math.abs(x-tx)+Math.abs(y-ty)<=1)||null;},
  rivCatch(e,b){e.n++;if(this.saf){e.last=b.b;e.mine.push(b.b.id);this.tally(e.rid,b);Sfx('net',{v:.4});World.burst(b.px+8,b.py+6,'star',10);this.line(e,this.want===b&&BO.nearYou(b.b)?'mine':'got');e.vz=2.4;e.z=.1;b.by=e.rid;this.drop(b);e.tgt=null;e.st='think';e.wait=this.bell?(bcost().net+bcost().box)*60:rint(260,680);
      if(!this.bell&&(b.b.gold||b.rare||chance(.3)))this.news(`${sName(e.rid)} has ${an((b.b.gold?'GOLDEN ':'')+nameOf(b.b))}`,e.rid);return;}if(e.rid==='margo'&&this.cup==='sprout'){b.b.cond=Math.max(1,b.b.cond-2);b.b.hug=1;}if(e.rid==='pettibone')e.admire=500;const kept=!e.jar||e.r.keep(b.b,e.jar),was=e.jar;if(kept)e.jar=b.b;Sfx('net',{v:.4});World.burst(b.px+8,b.py+6,'star',10);if(this.want===b&&BO.nearYou(b.b)){this.line(e,'mine');}else this.line(e,'got');e.vz=2.4;e.z=.1;b.by=e.rid;this.drop(b);e.tgt=null;e.st='think';e.wait=e.admire||100;e.admire=0;
    if(kept||b.gold||chance(.2))this.news(`${CAST[e.rid].name.split(' ').pop()} ${kept?was?'switched to':'has':'let go of'} ${an((b.gold?'GOLDEN ':'')+nameOf(b.b))}`,e.rid);},
  // ── one frame ──
  tick(w){if((this.on||this.saf||this.dusk)&&this.G!==G)this.wipe();// a save was opened over the top of this: what is on the grass belongs to the other game
    duckTick(w);for(const e of this.riv)if(this.dusk&&e.bub&&--e.bub.t<=0)e.bub=null;
    if(this.ring>0)this.ring--;if(this.loud>0)this.loud--;
    if(!this.on&&!this.saf){if(flag('saf_on')&&!this.dusk&&!Script.running&&w.map.id==='safaripark')Script.run(wakeUp);return;}
    for(const f of this.feed)f.t++;this.feed=this.feed.filter(f=>f.t<260);if(Script.running||w.lock>0)return;
    if(this.saf){if(this.safTick(w))return;}else if(this.t+1>=this.total){this.t=this.total;Script.run(judging);return;}this.step(w,false);},
  /** Time goes by while you are busy with a bug: everybody else keeps walking, looking and netting */
  pass(n){const w=World;for(;n>0&&(this.on&&this.t<this.total-1||this.bell&&this.bell.t<this.bell.total);n--){w.t++;duckTick(w);for(const e of[...this.bugs,...this.riv]){if(w.moveEnt(e)){if(e.onArrive)e.onArrive();}if(e.emote&&--e.emote.t<=0)e.emote=null;}for(const f of this.feed)f.t++;this.feed=this.feed.filter(f=>f.t<260);this.step(w,true);}},
  /** What a jar does to a bug */
  age(b,me){if(!b||!moodOf(b))return;b.age=(b.age||0)+1;if(b.age%MOODT)return;const c=clamp(b.cond+moodOf(b),1,5);if(c===b.cond)return;b.cond=c;if(me)this.news(c>3&&moodOf(b)>0?`${nameOf(b)} took a bath. Shinier!`:moodOf(b)>0?`${nameOf(b)} is settling in. Shinier!`:`${nameOf(b)} is restless. Less shiny.`);},
  step(w,busy){this.t++;const p=w.player,left=this.total-this.t;this.age(this.jar,true);for(const e of this.riv)this.age(e.jar);if(this.saf)this.safStep(w,busy);
    if(!this.golden&&left<=60*50&&this.total>999){this.golden=true;this.warn=1;Sfx('bell');this.rareT=60;this.big={s:'GOLDEN HOUR',sub:'The rare ones come out at dusk.'};}
    if(!this.scr&&this.k()>.4&&this.total>999&&!busy&&this.t%12===0){const all=this.open(p,6);if(all.length>=42||this.k()>.58)this.scramble(w,all.length<20?this.open(p,10):all);}if(this.warn===1&&left<=30*60&&this.total>999){this.warn=2;Sfx('horn',{v:.5});this.news('THIRTY SECONDS!');}
    for(const e of[...this.bugs])this.bugTick(e);for(const e of this.riv)this.rivTick(e);
    if(this.saf?!this.bell&&this.t%120===0&&this.bugs.length<16:this.t%45===0&&this.bugs.length<30){const here=chance(this.saf?.35:.55)&&this.around(),h=here||wpick([['meadow',5],['pond',5],['wood',5],['rocks',4],['glass',3.4],['look',1]]);if(this.bugs.filter(b=>b.hab===h).length<(this.saf?4:here?9:7))this.spawn(h,{near:!!here});}
    if(--this.rareT<=0){this.rareT=this.golden?rint(420,640):rint(1000,1500);const id=wpick(RARES[this.cup==='sprout'?'s':'k']),h=homeOf(id),e=this.spawn(h,{id,rare:true});if(e){Sfx('chime');this.news(`Something *sparkled* near ${NAMES[h]}`);}}
    // nobody goes home with an empty jar: with a minute left, one comes to you
    if(!this.mercy&&!this.jar&&left<60*70&&this.total>999){this.mercy=true;const T=[p.x+rint(-6,6),p.y-6];const e=this.spawn('meadow',{at:T,id:pick([...this.theme.set].filter(i=>SP[i]&&SP[i][0]===0&&SP[i][4]==='fly').concat('ladybug')),lucky:true});if(e)this.news('Something is following you');}
    if(--this.pairT<=0){this.pairT=60;for(const[a,b,x,y]of PAIRS){const A=this.riv.find(e=>e.rid===a),B=this.riv.find(e=>e.rid===b);if(!A||!B||A.bub||B.bub||A.st==='work'||B.st==='work'||this['p'+a+b]===this.t)continue;if(Math.abs(A.x-B.x)+Math.abs(A.y-B.y)<=2){this.bub(A,x,110);A.dir=dirTo(A.x,A.y,B.x,B.y);A.wait=B.wait=70;B.dir=OPP[A.dir];setTimeoutF(()=>this.bub(B,y,110),45);this.pairT=900;break;}}}
    if(busy)return;
    if(p.run&&p.moving&&!this.whistle){const T=this.riv.find(e=>e.rid==='tomi');if(T&&Math.abs(T.x-p.x)+Math.abs(T.y-p.y)<=3){this.whistle=1;Sfx('whistle');this.bub(T,'NO RUNNING! Section four!',120);T.dir=dirTo(T.x,T.y,p.x,p.y);T.wait=50;}}
    if(this.on&&this.cup==='sprout'&&!this.potato&&this.t>1500){const S=this.riv.find(e=>e.rid==='sal');if(S&&!S.moving&&S.st!=='work'&&World.kind(S.x,S.y)!=='pave'&&Math.abs(S.x-p.x)+Math.abs(S.y-p.y)>5&&this.reach[S.y*this.W+S.x]){const e=this.spawn('meadow',{id:'potato',at:[S.x,S.y],gold:false});if(e){e.life=99999;e.hide=false;e.hidden=true;e.b.sz=.6;e.wait=1e9;this.potato=e;S.wait=40;this.bub(S,'Nobody saw that.',90);}}}
    if(this.t>400&&p.moving)for(const e of this.riv)if(!e.bub&&!e.bump&&Math.abs(e.px-p.px)<7&&Math.abs(e.py-p.py)<7){e.bump=1;this.bub(e,{pip:'OOF! HI!',margo:'Watch the boots!',sal:'You TOUCHED a king!',tomi:'Collision. Noting it down.',pettibone:'Oh! Excuse *me*.',jesse:'Subtle.'}[e.rid]||'Oop!',70);}
    // did you walk into one?
    const loose=this.bell&&this.bell.gold&&!this.bell.gold.gone;// with the golden one about, the others get out of your way. Point at one to net it anyway
    let hit=null;for(const e of this.bugs){if(e.skip>this.t)continue;if(loose&&!e.prize){if(!e.moving&&!e.held&&!e.hide&&Math.abs(e.px-p.px)<18&&Math.abs(e.py-p.py)<18&&p.moving){this.hop(e,p,1);e.skip=this.t+40;}continue;}const dx=Math.abs(e.px-p.px),dy=Math.abs(e.py-p.py),wet=!this.reach[e.y*this.W+e.x];if(e.hide?(dx<5&&dy<5):wet?dx+dy<20&&(dx<6||dy<6):dx<11&&dy<11){hit=e;break;}}
    if(hit){w.path=null;Script.run(s=>meet(s,hit));}
    let wn=null,wd=6;for(const e of this.bugs){const d=Math.abs(e.x-p.x)+Math.abs(e.y-p.y);if(d<wd){wd=d;wn=e;}}this.want=wn;
  },
  // ── drawn in the world, under the evening light ──
  drawWorld(g,cx,cy,t){const d=World.ent('saf_duck');if(d&&d.hidden)drawDuck(g,d.px+8,d.py+14,d.dir,t);if(this.potato&&!this.potato.gone){const e=this.potato;put(g,potatoPic(),e.px,e.py+3+(Math.sin(t*.2)>.9?-1:0));}},
};
/** Frame-counted delays that only run while the park does */
const later=[];const setTimeoutF=(fn,n)=>later.push([World.t+n,fn]);
const potatoPic=()=>pic('potato',18,14,p=>{p.ball(9,8,7,4.6,ramp('#d0a060'));p.clip();for(const x of[4,8,12])p.rect(x,2,2,11,'#3a2c30');p.unclip();p.set(4,7,'#1c1420');p.set(3,7,'#ffffff');p.line(5,3,3,1,'#3a2c30');p.line(7,3,7,0,'#3a2c30');p.outline();});
const bigPotato=()=>pic('potato64',64,64,p=>{p.ball(32,42,24,16,ramp('#d0a060'));p.clip();for(const x of[14,24,34,44])p.poly([[x,22],[x+5,22],[x+3,60],[x-2,60]],'#3a2c30');p.unclip();for(const[x,y]of[[22,50],[40,36],[48,46]])p.ell(x,y,1.6,1,'#8a6038');p.ell(14,38,3,3,'#fff');p.ell(13,38,1.4,1.4,'#1c1420');p.line(18,27,12,16,'#3a2c30',2);p.line(26,25,25,13,'#3a2c30',2);p.rect(24,58,3,5,'#e8e0d0');p.outline();});
const bugPic=(b,f=0)=>b.id==='potato'?bigPotato():BugArt.get(b.id,{frame:f,gold:b.gold});
const bugMini=(b,f=0)=>b.id==='potato'?potatoPic():BugArt.mini(b.id,'left',f,{gold:b.gold});

// ── the duck of 1961 ──
const duckPaint=(p,f)=>{const w=ramp('#fbf4e4'),y=ramp('#f0a030');p.ball(12,12,7.6,5,w);p.poly([[17,8],[21,6],[19,12]],w[3]);p.ball(6,6+(f?1:0),3.6,3.6,w);p.rect(0,6+(f?1:0),4,2,y[3]);p.rect(1,8+(f?1:0),3,1,y[1]);p.set(5,5+(f?1:0),'#1c1420');p.curve(9,11,14,15,18,11,w[1]);p.rect(9,8,3,1,'#d8a838');p.ell(9,10,1.6,1.6,'#f0c030');p.outline();},duckPic=f=>pic('duck'+f,22,20,p=>duckPaint(p,f)),duckPx=f=>{const p=new Px(22,20);duckPaint(p,f);return p;};
function drawDuck(g,x,y,dir,t){const im=duckPic((t>>4)&1),b=Math.sin(t*.07)*.8;g.save();if(dir==='right'){g.translate(Math.round(x)*2,0);g.scale(-1,1);}put(g,im,x-11,y-17+b);g.restore();g.globalAlpha=.5;g.fillStyle='#e8fbff';g.fillRect(Math.round(x-9),Math.round(y+1+b),18,1);g.globalAlpha=1;}
function duckTick(w){for(let i=later.length-1;i>=0;i--)if(later[i][0]<=w.t){const f=later[i][1];later.splice(i,1);f();}
  const d=w.ent('saf_duck');if(!d||d.def.id!=='saf_duck')return;d.hidden=true;d.mv=null;if(d.moving||Script.running||--d.wait>0)return;const c=DIRN.filter(k=>w.kind(d.x+DIRS[k][0],d.y+DIRS[k][1])==='water'&&!w.objs.some(o=>o.x===d.x+DIRS[k][0]&&o.y===d.y+DIRS[k][1]&&o.type!=='lilypad'&&o.type!=='lilyflower'));if(!c.length)return;
  // the duck eats what it likes
  if(BO.on&&BO.t>1200&&!BO.duckAte){const e=BO.bugs.find(e=>!e.held&&!e.rare&&!e.lucky&&e.hab==='pond'&&Math.abs(e.x-d.x)+Math.abs(e.y-d.y)<=1);if(e){BO.duckAte=1;BO.news(`THE DUCK has ${an(nameOf(e.b))}. Had.`);Sfx('eat');World.burst(e.px+8,e.py+8,'drop',8,{c:'#c8f0ff'});e.by='duck';BO.drop(e);d.emote={k:'heart',t:60};d.wait=90;return;}}
  const k=pick(c);if(k==='left'||k==='right')d.dir=k;const od=d.dir;w.tryStep(d,k,34,true);d.dir=od;d.wait=rint(20,110);}
// ═════════════ THE SAFARI: a ticket, some steps, some nets, and everything you catch is yours ═════════════
//   BO.saf    the visit going on now, or null. Runs on the same park, the same bugs and the same people as the contest.
//   BO.bell   the contest inside a visit, while it runs
//   G.flags.saf_sp  what the park remembers about you: stamps, visits, bells
/** Everything that lives here, in the order of the Spotter's Card, and the ticket that shows it to you */
const TIER={mantis:1,elephant:1,trapdoor:1,bombardier:1,rhino:1,weevil:1,hercules:1,antlionfly:1,isopod:2,bullet:2,beanmoth:2,cometfly:2};
const CARDH={},CARD=[],HCOL={meadow:'#f0b830',pond:'#4aa0d8',wood:'#58a050',rocks:'#d8884a',glass:'#d878b0',look:'#8a78d0'};
for(const h in HAB)for(const[id]of HAB[h].list)if(!CARDH[id]&&h!=='look'){CARDH[id]=h;CARD.push(id);}
for(const[id,h,after]of[['hercules','wood','trapdoor'],['jewel','rocks','bullet'],['cometfly','look','beanmoth']]){CARDH[id]=h;CARD.splice(CARD.indexOf(after)+1,0,id);}
const DAYPAGE=CARD.filter(id=>!TIER[id]);
const TICK={sprout:{name:'DAY TICKET',price:600,steps:180,nets:10,tier:0,if:()=>true,say:'*A hundred and eighty steps* and *ten nets*.'},
  silver:{name:'SILVER TICKET',price:1000,steps:200,nets:11,tier:1,if:()=>!!flag('c9_done'),say:'That opens the *back gate*. Eight kinds of bug in there don\'t get up for a day ticket.'},
  kings:{name:"KING'S TICKET",price:1600,steps:220,nets:12,tier:2,if:()=>!!flag('gameDone'),say:'You get the *good* gate. It squeaks, but it squeaks *politely*.'}};
const bestTicket=()=>['kings','silver','sprout'].find(k=>TICK[k].if());
const stamps=()=>{const s=flag('saf_sp');return s&&s.st?s:{st:{},n:0,dry:0,bells:0,won:0,lost:0,last:'',by:{}};};
const plural=n=>/FLY$/.test(n)?n.slice(0,-1)+'IES':/(S|CH)$/.test(n)?n+'ES':n+'S';
const WHERE={wood:'in the old woods',pond:'on the pond',meadow:'in the flower meadow',rocks:'on the hot rocks',glass:'in the greenhouse',look:'up at the lookout'};
// what can be in season (every ticket has these): a different place each time
const SEAS=['stag','dragonfly','hawkmoth','scarab','orchid','firefly','raft','crabspider','atlas','velvetant','diver','luna','monarch','scorpion','treehopper','waterbug','cicada','hornet','whirligig','stickbug','glowworm'];
/** Today's swarm. Read from what is saved, so the board, the man and the park always agree. Kinds you still lack come first */
function season(){const S=stamps(),r=S.n%SEAS.length,L=[...SEAS.slice(r),...SEAS.slice(0,r)],id=L.find(i=>!S.st[i])||L[0],h=CARDH[id];return{id,h,name:plural(BUGS[id].name)};}
const rot=(a,n)=>a.length?[...a.slice(n%a.length),...a.slice(0,n%a.length)]:a;
/** The odd ones out for this visit, two on a day ticket and three on a dearer one: kinds this ticket is for that you still lack, then other kinds you lack, then anybody */
function rarities(cup){const S=stamps(),t=TICK[cup].tier,tr=id=>TIER[id]||0,all=CARD.filter(id=>tr(id)<=t&&(SP[id][0]>=2||TIER[id])&&id!==season().id),need=all.filter(id=>!S.st[id]);
  return[...rot(need.filter(id=>tr(id)===t),S.n),...rot(need.filter(id=>tr(id)!==t),S.n),...rot(all.filter(id=>S.st[id]),S.n*2)].slice(0,(cup==='sprout'?2:3)+(CARD.filter(id=>!S.st[id]).length<=18?1:0));}
/** The five contests the bell can call. val: what a score says on the strip */
const BELLS={
  three:{name:'FIRST TO THREE',line:'First to net *any three bugs* wins. *Nectar* calms a bug, and it won\'t slow you down.',short:'Any three bugs. Be first!',secs:75,val:v=>v+' of 3'},
  big:{name:'THE BIG ONE',line:'Longest *single bug* wins. In centimeters. No stretching.',short:'Longest single bug wins',secs:60,val:v=>v?(v>=10?Math.round(v):v.toFixed(1))+' cm':'-'},
  sorts:{name:'ALL SORTS',line:'Most *different kinds* wins. Two of the same count as *one*.',short:'Most different kinds wins',secs:65,val:v=>v+(v===1?' kind':' kinds')},
  spot:{name:'HOT SPOT',line:'Every bug is *one* point. Inside the *ring*, it\'s *two*.',short:'In the ring, bugs count double',secs:65,val:v=>v+(v===1?' pt':' pts')},
  gold:{name:'THE GOLDEN ONE',line:'One *golden* bug is loose. *One swing* each, then it runs. Whoever nets it *keeps* it.',short:'Net the golden bug!',secs:80,val:v=>v>=100?'GOLD!':v?v+' bug'+(v>1?'s':''):'-'},
};
/** What each place wins. None of it can be sold for more than the ticket cost */
/** So few steps, and no net thrown, that the ticket still counts as new */
const HARDLY=20,asNew=g=>!g.qual&&!g.got&&!g.belled&&!g.net&&(g.used||0)<HARDLY,keep=()=>{if(currentSlot!==null&&!Test.on)Save.write();},ticketBack=cup=>{const t=Object.assign({},flag('saf_tk'));t[cup]=(t[cup]||0)+1;setFlag('saf_tk',t);};
const PRIZE={sprout:[['parknet',3],['parknet',2],['parknet',1],['berry',1]],silver:[['parknet',4],['parknet',3],['parknet',2],['honey',1]],kings:[['growjelly',1],['parknet',4],['parknet',2],['honey',1]]};
ITEMS.parknet={name:'LONG NET',kind:'net',rate:3,desc:'The good kind, with the long handle. It says PROPERTY OF THE PARK, so no shop will buy it.'};
/** On the way up the Spotter's Card */
const REWARDS=[
  {n:8,what:'3 LONG NETS',say:n=>n>8?'That\'s *eight* stamps and then some! Here, new nets. Off the *good* hook.':'*Eight* stamps! Here, new nets. Off the *good* hook.',give:s=>s.give('parknet',3)},
  {n:18,what:'GROW JELLY',say:n=>(n>18?'Past *eighteen!*':'*Eighteen!*')+' This is the jelly the buffet doesn\'t know about.',give:s=>s.give('growjelly',1)},
  {n:30,what:"SPOTTER'S HAT",say:n=>(n>30?'Past *thirty* kinds!':'*Thirty* kinds!')+' That gets you the *hat*. It is mostly leaves. A robin tried to move in.',give:s=>s.gear('hat','saf_spotter',true)},
  {n:DAYPAGE.length,page:DAYPAGE,what:'2 ROYAL JELLIES',say:'That is *everything* a day ticket can show you. I had to sit down. I sat on my *mustache*.',give:s=>s.give('jelly',2)},
  {n:CARD.length,what:'THE DUCK HAT',say:['Full. *Full*. Every kind in the park.','Only one other person ever filled the card. It was the *duck*. It would like you to have this.'],give:s=>s.gear('hat','saf_duck',true)},
];
const rewardsDue=()=>{const S=stamps().st,n=CARD.filter(id=>S[id]).length;return REWARDS.filter((r,i)=>!flag('saf_rw'+i)&&(r.page?r.page.every(id=>S[id]):n>=r.n));};
const NOTH={id:'safari',name:'',short:'',set:new Set(),hint:'',tip:''};
const cmN=b=>SP[b.id][2]*(.75+b.sz*.5);
// ── the people who are here for the day ──
Object.assign(WHO,{
  saf_lost:{spd:20,see:5,skill:.3,want:(b,d)=>46-d*5,keep:()=>true,go:['wood','pond','rocks','look','glass','meadow'],spot:['Is that the gift shop?','Excuse me. Do you live here?'],got:['Oh! It was in my *hat*.','It seems to know the way.'],miss:['It said *left*.','I was only asking.'],lost:['You know your way around!'],mine:['I was aiming for the *exit*.'],idle:['I have seen that tree before.','Nine days. *Nice* weather for it.']},
  saf_dora:{spd:26,see:10,skill:.86,want:(b,d)=>40+SP[b.id][0]*12-d*4,keep:()=>true,go:['meadow','pond','glass','meadow'],spot:['Hello, dear. Hold *still*.'],got:['Hundred and five. Still got it.','Into the *purse*.'],miss:['Naughty.'],lost:['Nice swing, dear.'],mine:['Age before beauty!'],idle:['I knew this pond when it was a *puddle*.','Ollie! Not in your *mouth!*']},
  saf_ollie:{spd:9,see:5,skill:.42,want:(b,d)=>58-d*6,keep:()=>true,go:['meadow','you','pond','meadow'],spot:['THAT ONE\'S MINE!','DORA! LOOK!'],got:['I GOT IT! I\'M FIVE!','It\'s called STEVE.'],miss:['STEVE! COME BACK!'],lost:['I saw it SECOND!'],mine:['TOO SLOW, GRANDPA!'],idle:['Are we at the bugs YET?','I\'ve got a SANDWICH.']},
});
Object.assign(VISIT,{saf_lost:{say:'Is this the *gift shop?*',calm:18,msg:'The bug gives him *directions*. It relaxes.'},saf_dora:{say:'Tickle its chin, dear.',calm:26,msg:'It *has* a chin. Who knew. *Dora* knew.'},saf_ollie:{say:'DOES IT BITE?!',calm:-14,msg:'It had not *thought* of biting. Now it has.'}});
const CROWDS={sprout:[['pip','margo','saf_lost','saf_ollie'],['sal','tomi','saf_dora','saf_ollie'],['pettibone','pip','saf_lost','tomi'],['margo','sal','saf_dora','pip'],['tomi','pettibone','saf_ollie','margo'],['sal','saf_lost','pip','pettibone']],
  silver:[['barb','clyde','saf_lost','tomi'],['iris','zara','pip','saf_dora'],['nora','margo','saf_ollie','sal'],['clyde','pettibone','iris','saf_lost']],
  kings:[['jesse','winks','pip','saf_lost'],['elrey','fern','saf_dora','sal'],['doc','felix','jesse','saf_ollie'],['zara','barb','margo','winks']]};
const crowdFor=(cup,n)=>{const L=CROWDS[cup][n%CROWDS[cup].length].slice();if(cup==='sprout'&&flag('gameDone'))L[n%4]='jesse';return L;};

/** The contest inside a visit, while it is running */
Object.defineProperty(BO,'bell',{get(){const B=this.saf&&this.saf.bell;return B&&B.live&&!B.over?B:null;}});
Object.assign(BO,{
  saf:null,ring:0,loud:0,turn:0,
  /** On a paid visit they are not used to people: every move is a bit more of a risk. The same for everybody's net */
  wild(){return this.saf&&!this.saf.qual?this.bell?1.6:2.8:1;},
  /** What comes off the odds of a net on a paid visit: you want to get it calm and get close first */
  slip(){return this.saf&&!this.saf.qual&&!this.bell?.2:0;},
  freeNets(){return !!(this.saf&&(this.bell||this.saf.qual));},
  useNet(){if(this.freeNets())return;this.nets--;const g=this.saf&&flag('saf_go');if(g&&!g.net){g.net=1;keep();}},
  /** A new visit. Call before the map loads, then openPark() on the map */
  newVisit(cup,o={}){const T=TICK[cup],S=stamps();this.theme=NOTH;this.cup=cup;this.saf=Object.assign({cup,qual:false,steps:T.steps,steps0:T.steps,nets0:T.nets,got:[],bell:null,belled:false,n:S.n,season:season(),rares:rarities(cup),who:crowdFor(cup,S.n),at:rnd(.52,.65),lone:0},o);if(this.saf.qual){this.saf.who=['jesse','pip','margo','sal'];this.saf.rares=[];}return this.saf;},
  openPark(){const V=this.saf;Object.assign(this,{on:false,dusk:false,t:0,total:1e9,nets:V.qual?12:V.nets0,jar:null,bugs:[],riv:[],feed:[],conf:[],seq:0,rareT:1e9,mercy:true,yields:0,pairT:300,sock:0,caught:0,seen:0,warn:0,potato:null,whistle:0,scr:true,golden:true,visits:0,since:9,tip:V.qual?1:0,ease:0,pines:false,crowd:[]});
    this.map();const spots=[[27,43],[34,42],[25,41],[35,45],[31,40],[29,41]];V.who.forEach((id,i)=>{const w=WHO[id],[x,y]=spots[i],c=CAST[id];const e=this.add({id,name:c.name,sprite:c.sprite,noturn:true,talk:s=>visitorTalk(s,e)},{sprite:c.sprite,x,y,dir:'up',r:w,rid:id,jar:null,st:'think',wait:20+i*24,go:i,skill:clamp(w.skill+CUPS[this.cup].skill-.1,.16,.9),shy:{},n:0,mine:[]});this.riv.push(e);});
    for(const h in HAB)for(let i=0;i<(h==='look'||h==='glass'?1:2);i++)this.spawn(h,{first:true});
    if(!V.qual){for(let i=0;i<3;i++)this.spawn(V.season.h,{id:V.season.id,first:true});for(const id of this.lacking())this.spawn(CARDH[id],{id,first:true});V.few=CARD.filter(id=>!stamps().st[id]).length<=18;}// a card nearly full: the odd ones are out early
    else{const e=this.spawn('meadow',{id:'ladybug',first:true,at:[30,42],gold:false});if(e){e.wait=1e9;e.yours=1;}// three steps straight ahead, and it has all day
      this.spawn('meadow',{id:'bee',first:true,at:this.open(World.player,9).filter(([x,y])=>Math.abs(x-30)>3).sort(()=>Math.random()-.5)[0]});}},
  /** Kinds you still lack that are certain to be about today: one in each place, two when the card is nearly full. The card says where */
  lacking(){const V=this.saf,S=stamps().st,t=TICK[V.cup].tier,L=CARD.filter(id=>!S[id]&&(TIER[id]||0)<=t&&id!==V.season.id&&!V.rares.includes(id)&&id!=='cometfly'),out=[];for(const h in HAB)out.push(...rot(L.filter(id=>CARDH[id]===h),V.n).slice(0,L.length<28?2:1));return out;},
  /** How likely a kind is to turn up. The longer you go without a new stamp, the more the missing ones show themselves */
  luck(id,w){const V=this.saf;if(!V)return w;const S=stamps();if(V.qual)return SP[id][0]>1?0:w;let k=S.st[id]?.45:4+Math.min(6,S.dry||0)*2;if(id===V.season.id)k*=4;return w*k;},
  lists(h,c){const V=this.saf;return V?HAB[h].list.filter(l=>(TIER[l[0]]||0)<=TICK[V.cup].tier).map(l=>[l[0],this.luck(l[0],l[1])]):HAB[h].list.filter(l=>!l[2]||l[2].includes(c==='s'?'s-':c==='sk'?'s':'k')).map(l=>[l[0],l[1]*(SP[l[0]][0]>1&&this.k()<.1?.5:1)]);},
  /** What somebody wants just now: on a stroll, whatever they like; when the bell has rung, whatever wins */
  wants(e,b,d){if(!this.saf)return e.r.want(b.b,d);const B=this.bell;if(!B)return b.rare&&e.rid!=='pettibone'||e.mine.length>3+e.n%3&&b.rare?-99:Math.min(60,e.r.want(b.b,d)*.6+18)-d*2;
    const id=b.b.id,q=B.sc[e.rid];if(b.prize)return 220-d;switch(B.kind){case'big':{const c=SP[id][2];return c>q.v*1.05?24+Math.min(60,(c-q.v)*5)-d*3:-99;}case'sorts':return q.sp.has(id)?-99:64-d*5;case'spot':return this.inRing(b.x,b.y)?92-d*3:34-d*6;case'gold':return 12-d*4;default:return 66-d*6;}},
  sight(e){return this.bell?(this.bell.kind==='gold'?70:e.r.see+3):e.r.see;},
  inRing(x,y){const B=this.saf&&this.saf.bell;return!!(B&&B.spot&&Math.hypot(x-B.spot[0],y-B.spot[1])<=B.r+.3);},
  /** One you lack got away from you: it will know you next time, and mind you less */
  shy(id,n=0){const S=stamps(),m=S.away||{};if(S.st[id]||!CARDH[id])return 0;if(n){S.away=Object.assign({},m,{[id]:(m[id]||0)+n});setFlag('saf_sp',S);}return(m[id]||0);},
  /** Somebody lost it. The golden one is only gone for a moment, and comes back somewhere else */
  lose(b,who){const B=this.bell;if(!b.prize||!B){if(b.by===''&&!this.saf.qual)this.shy(b.b.id,1);this.drop(b);return;}
    const k=who||b.held&&b.held.rid;b.knows=Object.assign({},b.knows,{[k]:((b.knows||{})[k]||0)+1});b.held=null;World.burst(b.px+8,b.py+8,'star',12,{c:'#ffe860'});this.drop(b);B.old=b;B.gold=null;B.goldAt=B.t+6*60;this.news('It *slipped* off! Listen...','saf_loud');},
  // ── the bell ──
  /** Line everything up: people just out of sight, bugs just in it */
  setBell(kind){const V=this.saf,p=World.player,K=BELLS[kind],W=this.W,B=V.bell={kind,t:0,total:(fastT()&&!this.bot?4:V.qual?55:K.secs)*60,sc:{},live:false,over:false,spot:null,r:3,gold:null};
    for(const id of['you',...this.riv.map(e=>e.rid)])B.sc[id]={who:id,v:0,at:1e9,sp:new Set(),bugs:[]};
    const S=stamps(),ease=V.qual?-.16:(S.lost||0)>=1?-.14:(S.streak||0)>=2?.08:0;
    const near=(a,b,o={})=>{const T=[];for(let y=Math.max(3,p.y-b);y<=Math.min(this.H-5,p.y+b);y++)for(let x=Math.max(3,p.x-b);x<=Math.min(W-4,p.x+b);x++){const d=Math.abs(x-p.x)+Math.abs(y-p.y);if(d>=a&&d<=b&&this.reach[y*W+x]&&(!o.off||Math.abs(x-p.x)>8||Math.abs(y-p.y)>7)&&(!o.on||Math.abs(x-p.x)<=7&&Math.abs(y-p.y)<=6))T.push([x,y]);}return T;};this.near=near;
    const T=near(8,13,{off:true});this.riv.forEach((e,i)=>{if(e.tgt){e.tgt.held=e.tgt.held===e?null:e.tgt.held;}e.tgt=null;e.path=null;e.act=null;e.st='think';e.shy={};e.wait=rint(14,60);e.skill=clamp(e.r.skill+CUPS[this.cup].skill+BELLSKILL[kind]+ease,.14,.92);const vis=Math.abs(e.x-p.x)<=8&&Math.abs(e.y-p.y)<=7;if(!vis&&T.length){const[x,y]=T.splice(Math.floor(Math.random()*T.length),1)[0];Object.assign(e,{x,y,px:x*16,py:y*16,fx:x,fy:y,moving:false,dir:dirTo(x,y,p.x,p.y)});}});
    if(kind==='spot'){let best=null,bv=-1;for(const[x,y]of near(6,11)){let n=0;for(let b=-3;b<=3;b++)for(let a=-3;a<=3;a++)if(Math.hypot(a,b)<=3.3&&this.reach[(y+b)*W+x+a]&&this.habAt([x+a,y+b])!=='glass')n++;n+=rnd(4);if(n>bv){bv=n;best=[x,y];}}B.spot=best||[p.x,p.y];const o={type:'saf_ring',def:OBJ.saf_ring,x:B.spot[0],y:B.spot[1],w:1,h:1,o:{r:B.r,flat:true},seed:1};B.obj=o;World.objs.push(o);}
    for(let i=0;i<(kind==='three'?6:8);i++)this.bellBug(true);
    if(kind==='gold')B.goldAt=B.total>999?8*60:30;
    return B;},
  /** The golden one makes an entrance: everybody is up and looking by then. As far from you as from the nearest of them, so it is a race every time */
  goldIn(){const V=this.saf,B=V.bell,p=World.player,o=B.old,L=this.near(8,12).sort(()=>Math.random()-.5).slice(0,8),far=([x,y])=>Math.abs(Math.abs(x-p.x)+Math.abs(y-p.y)-2-Math.min(...this.riv.map(r=>Math.abs(x-r.x)+Math.abs(y-r.y)))),at=L.length?L.sort((a,b)=>far(a)-far(b))[0]:[p.x,p.y-5],id=o?o.b.id:!V.season||SP[V.season.id][4]==='swim'?'monarch':V.season.id,e=this.spawn('meadow',{id,at,gold:true,rare:true});if(!e)return;e.life=1e9;e.prize=1;e.t0=o?o.t0:B.t;e.knows=o&&o.knows;e.dodge=o?1:3;e.hide=e.hidden=false;B.gold=e;e.b.sz=.9;e.b.cond=5;Sfx('chime');World.burst(e.px+8,e.py+8,'star',14,{c:'#ffe860'});this.news(!o?'There it *is!* The *golden one!*':puffed(e).n>1?'*There!* It is getting *tired!*':'*There!* It is back!','saf_loud');},
  /** The right sort of bug, close enough to run for */
  bellBug(first){const V=this.saf,B=V.bell;if(!B||!this.near)return;const tier=TICK[V.cup].tier,p=World.player;let T=this.near(first?3:4,first?9:8,{on:true});if(B.spot&&chance(.6))T=[...Array(49)].map((_,i)=>[B.spot[0]-3+i%7,B.spot[1]-3+Math.floor(i/7)]).filter(([x,y])=>this.inRing(x,y)&&this.reach[y*this.W+x]&&Math.abs(x-p.x)+Math.abs(y-p.y)>2);else if(chance(.4)&&this.riv.length){const e=pick(this.riv);T=[...Array(49)].map((_,i)=>[e.x-3+i%7,e.y-3+Math.floor(i/7)]).filter(([x,y])=>x>2&&y>2&&x<this.W-3&&y<this.H-4&&this.reach[y*this.W+x]);}// and some of them come up by somebody else: it is their park too
    T=T.filter(([x,y])=>!this.bugs.some(b=>Math.abs(b.x-x)+Math.abs(b.y-y)<2));if(!T.length)return;
    const w={big:id=>{const c=SP[id][2];return c<3?1.5:c<8?5:c<20?3.4:1.2;},sorts:id=>this.bugs.some(b=>b.b.id===id)?.2:[5,4,2,.3][SP[id][0]],gold:id=>[4,1,0,0][SP[id][0]]}[B.kind]||(id=>[5,2,.3,0][SP[id][0]]);
    const L=CARD.filter(id=>(TIER[id]||0)<=tier&&SP[id][4]!=='swim'&&(!V.qual||!SP[id][0])).map(id=>[id,w(id)*(stamps().st[id]?1:1.5)]);this.spawn('meadow',{id:wpick(L),at:pick(T),bell:true});},
  /** A catch while the bell is on */
  tally(who,b){const B=this.bell,q=B&&B.sc[who];if(!q)return;const v0=q.v,top=Math.max(...Object.values(B.sc).map(r=>r.v));q.bugs.push(b.b);switch(B.kind){case'big':q.v=Math.max(q.v,cmN(b.b));break;case'sorts':q.sp.add(b.b.id);q.v=q.sp.size;break;case'spot':q.v+=this.inRing(b.x,b.y)?2:1;break;case'gold':if(b.prize){q.v=100;}else q.v++;break;default:q.v++;}
    if(q.v>v0)q.at=B.t;if(B.kind==='three'&&q.v>=3||b.prize){B.over=true;B.by=who;Sfx('whistle');this.big={s:'STOP!',sub:who==='you'?'You did it!':`${sName(who)} did it!`};}
    else if(who!=='you'&&q.v>v0){const nm=sName(who),v=BELLS[B.kind].val(q.v);Sfx('pop',{v:.5});if(B.kind==='three')this.news(q.v===2?`${nm} needs *one more!*`:`${nm} has *one*`,who);else if(B.kind!=='gold'&&q.v>top)this.news(B.kind==='big'?`${nm} has a *bigger* one! ${v}`:`${nm} is in front: *${v}*`,who);}},
  standings(){const B=this.saf.bell,L=Object.values(B.sc);L.sort((a,b)=>b.v-a.v||a.at-b.at||(b.who==='you')-(a.who==='you'));const n=L.filter(r=>r.v>0).length;L.forEach((r,i)=>{r.place=r.v>0?i+1:Math.max(2,n+1);});return L;},
  // ── one frame of a visit ──
  /** Is it time for something? True if a scene took over */
  safTick(w){const V=this.saf,B=V.bell,p=w.player;if(B){if(B.over||B.t>=B.total){Script.run(bellEnd);return true;}return false;}
    if(this.big&&this.big.t<50)return false;const quick=fastT()&&!this.bot,busy=()=>{if(!p.moving)return false;w.lock=1;w.path=null;return true;};// due: finish the step you are on, even with the button held down
    if(V.qual){if(V.got.length>=2){if(busy())return false;Script.run(V.belled?goHome:ringBell);return true;}return false;}
    const out=V.steps<=0||this.nets<=0||quick&&V.belled&&this.t>420;
    if(!V.belled&&(out||quick&&this.t>120||this.t>60*6&&(V.steps<=V.steps0*V.at||this.nets<=V.nets0*.58))){if(busy())return false;Script.run(ringBell);return true;}
    if(out){if(busy())return false;Script.run(goHome);return true;}return false;},
  safStep(w,busy){const V=this.saf,B=this.bell,p=w.player;
    if(B){B.t++;if(B.goldAt&&!B.gold&&B.t>=B.goldAt)this.goldIn();if(B.t%24===0&&this.bugs.filter(b=>!b.held&&!b.hide&&Math.abs(b.x-p.x)<=8&&Math.abs(b.y-p.y)<=7).length<(B.kind==='gold'||B.kind==='three'?4:6))this.bellBug();if(B.t===B.total-10*60&&B.total>999){Sfx('horn',{v:.5});this.news('Ten seconds!','saf_loud');}return;}
    // the odd ones out turn up once each, and stay a while
    const used=Math.max(1-V.steps/V.steps0,1-this.nets/V.nets0);if(!V.qual&&V.rares.length&&!busy&&(V.seenR||0)<=(V.belled?1:0)+(used>=.7?1:0)+(V.few?2:0)&&this.t>(V.few?120:240)&&this.t-(V.lastR||-9e9)>60*(V.few?5:20)){V.seenR=(V.seenR||0)+1;V.lastR=this.t;const id=V.rares.shift(),h=homeOf(id),e=this.spawn(h,{id,rare:true});if(e){e.life=60*110;Sfx('chime');this.news(`Something *odd* ${WHERE[h]}`,'saf_loud');}}
    // on the first visit, one comes to find you
    if(V.qual&&!busy&&!V.belled&&++V.lone>60*22&&!this.bugs.some(b=>b.lucky)){V.lone=0;const T=this.near?this.near(5,8):this.open(p,8);if(T.length){this.spawn('meadow',{at:pick(T),id:'ladybug',lucky:true});this.news('Something is following you');}}},
  /** Every step on the grass comes off the ticket. Not while the bell is on: running is free */
  stepped(){const V=this.saf;if(!V||V.qual||this.bell||Script.running)return;V.steps=Math.max(0,V.steps-1);const g=flag('saf_go');if(g){g.used=V.steps0-V.steps;if(g.used===HARDLY)keep();}if(V.steps===50||V.steps===20){Sfx('ding');this.news(`*${V.steps}* steps left`,'saf_loud');this.loud=120;}},
});
/** The golden one starts out fresh and nobody's first go is a good one. The longer it has been running, the more out of breath it is; but it remembers whoever has missed it. The same for everybody */
const puffed=(b,who='you')=>{const B=BO.saf&&BO.saf.bell,n=B&&b.t0!==undefined?clamp(Math.floor((B.t-b.t0)/(60*14)),0,3):0;const k=(b.knows||{})[who]||0;return{n,calm:Math.max(8,32+n*12-k*12),wild:[2.6,1.9,1.4,1.1][n],say:'You get *one swing*. '+(k>1?'It *knows* you by now.':['It is not even *tired*.','It is getting *tired*.','It is out of *breath*.','It has sat *down*.'][n])};};
const BELLSKILL={three:.11,big:.1,sorts:.36,spot:.24,gold:.6};
const sName=id=>id==='you'?'You':CAST[id].name.replace(/,.*/,'').split(' ').pop().replace(/^(LOWE)$/,'MR. LOWE');
// ═════════════ SCENE: A MEETING ═════════════
const PINK='#f8b8d8',INKY='#1c2030';
const stars=(x,y,n,m,c='#f0b830')=>{for(let i=0;i<m;i++){X.fillStyle=i<n?'#1c2030':'#a8a498';X.fillRect(x+i*15,y,12,12);X.fillStyle=i<n?c:'#d8d2c0';X.fillRect(x+2+i*15,y+2,8,8);if(i<n){X.fillStyle='#fff8d0';X.fillRect(x+2+i*15,y+2,8,2);}}};
const dropPic=()=>pic('drop',12,16,p=>{p.poly([[6,1],[10,9],[2,9]],'#f898c8');p.ball(6,10,4.4,4.4,ramp('#f078b0'));p.set(4,9,'#fff');p.set(4,10,'#fff');p.outline();});
const netPic=()=>pic('bignet',64,96,p=>{const m='#e8f8ff';p.limb([[32,34],[32,93]],2.6,2.2,ramp('#c08a50'));p.ell(32,26,25,14,'#d0ecf890');for(let i=-24;i<=24;i+=6){const h=Math.sqrt(Math.max(0,1-(i/25)**2))*13;p.line(32+i,26-h,32+i,26+h,m);}for(let j=-12;j<=12;j+=5){const w=Math.sqrt(Math.max(0,1-(j/14)**2))*24;p.line(32-w,26+j,32+w,26+j,m);}p.ring(32,26,26,15,'#3a80c0',3);p.outline();});
const NETSAY={fled:{fly:"It's gone. *Up*, mostly.",crawl:'It walked away. For this bug, that was *fast*.',hop:'It *hopped*. Twice. Goodbye.',swim:'A *plop*. Then nothing.',sit:'...'},
  miss:['You netted some very nice *air*.','A leaf! You caught a leaf.','So close. It *felt* the breeze.','It sidestepped. It looked *bored*.'],
  nectar:['It has a taste. It has *another* taste.','It wipes its face with a foot.','It has decided you are a *flower*.','Sticky. Happy.'],
  creep:['One step. *Quietly*.','You are nearly a *bush*.','You could count its knees from here.'],
  spook:['A twig went *CRACK*. It heard.','Your stomach rumbled. It *stared*.','You breathed on it.'],
  there:'Any closer and you would be *wearing* it.',none:'The nectar bottle is *empty*.'};
const openers={fly:['It hovers. It is thinking about *leaving*.','It lands. It takes off. It lands.'],crawl:["It hasn't seen you. *Probably*.",'It is busy with a leaf.'],hop:['Its legs are *folded*. That means something.','It looks ready to *leave*.'],swim:['It dents the water. It feels you *coming*.','Rings on the water. Six feet. Maybe *eight*.'],sit:['It does not move. It has *stripes*.','It smells like wet paint. And *french fries*.']};
Scenes.register('saf_net',{
  enter(a){this.a=a;const b=a.b;this.m=a.m||new Meeting(b,{calm:a.calm,ran:a.ran,one:a.e&&a.e.prize,wild:a.practice||a.e&&a.e.lucky?1:a.e&&a.e.prize?puffed(a.e).wild:BO.wild()/(1+(a.know||0)*.6+(a.e&&a.e.rare?.6:0)),slip:a.practice||a.e&&a.e.lucky||BO.saf&&BO.saf.few&&!stamps().st[b.id]?0:BO.slip()});if(a.tame)this.m.tame=true;this.bd=a.hab==='night'?'forest':(HAB[a.hab]||HAB.meadow).bd;this.phase='in';this.pt=0;this.msg=a.first||pick(openers[SP[b.id][4]]);this.zoom=1;this.shake=0;this.fx=[];this.shown=this.m.calm;this.help=a.help||null;UI.setFocus(a.practice||a.help?'nectar':'net','saf_net');Sfx('spot');
    if(Test.on&&Test.fast||BO.bot)this.auto=true;},
  go(p){this.phase=p;this.pt=0;},
  /** Every move takes a few seconds of the afternoon, and the others don't wait */
  spend(k){if(this.a.practice||!BO.on&&!BO.bell||Test.on&&Test.fast&&!BO.bot)return;const n=(BO.bell?bcost():COST)[k]*60;if(!n)return;if(this.auto)BO.pass(n);else this.debt=(this.debt||0)+n;},
  out(){return !this.a.practice&&BO.on&&BO.total>999&&BO.t>=BO.total-1;},
  /** Something happened: show it, then carry on or end */
  after(res,txt,then){this.msg=txt;this.res=res;this.then=then;this.go('react');},
  act(k){const m=this.m,b=this.a.b,mv=SP[b.id][4];if(this.phase!=='choose')return;
    if(k==='leave'){Sfx('back');this.end('left');return;}
    if(k==='nectar'){const r=m.nectar();if(r==='none'){Sfx('deny');this.msg=NETSAY.none;return;}Sfx('drop');this.spend(k);this.fx.push({k:'drop',t:0});this.after(r,r==='fled'?NETSAY.fled[mv]:pick(NETSAY.nectar));return;}
    if(k==='creep'){const r=m.creep();if(r==='there'){Sfx('deny');this.msg=NETSAY.there;return;}Sfx('grass');this.spend(k);if(r==='spook'){this.shake=24;Sfx('rustle');}this.after(r,r==='fled'?NETSAY.fled[mv]:r==='spook'?pick(NETSAY.spook):NETSAY.creep[m.near===2?2:rint(0,1)]);return;}
    if(k==='net'){if(this.a.practice!==1&&BO.nets<=0&&!BO.freeNets()){Sfx('deny');this.msg='No nets left. All you can do is *LEAVE*.';return;}this.msg='Press when the ring meets the bug!';this.go('aim');Input.edge={};}},
  swing(){const d=Math.abs(this.ringR()-56),q=d<11?2:d<28?1:0;if(this.a.practice!==1)BO.useNet();this.spend('net');this.q=q;this.r=this.m.net(q);if(this.r==='ok')this.spend('box');else if(this.m.one)this.spend('bush');Sfx('swing');if(q===2)Sfx('timing_perfect');else if(q===1)Sfx('timing_good');this.go('swing');},
  ringR(){const k=(this.pt%96)/96;return lerp(150,18,k);},
  visit(){const v=VISIT[this.v],m=this.m;m.calm=clamp(m.calm+v.calm,8,100);if(v.near)m.near=Math.min(2,m.near+1);if(v.shake){this.shake=26;Sfx('thud');}},
  end(r){this.result=r;if(this.debt>0){BO.pass(this.debt);this.debt=0;}Scenes.pop({r,b:this.a.b});},
  /** On safari, the last net has missed: nothing left to do here but wave */
  dry(){return !this.a.practice&&BO.saf&&!BO.bell&&BO.nets<=0;},
  /** Back to the four buttons, unless somebody drops in or the horn has gone */
  again(){const m=this.m,a=this.a;if(this.dry()){this.end('left');return;}if(this.out()){if(this.last||BO.nets<=0){this.end('left');return;}this.last=1;Sfx('horn');this.msg='The *horn!* One last swing!';this.go('aim');return;}
    if(!a.practice&&(BO.on||BO.saf&&!BO.bell&&!BO.saf.qual)&&!this.v&&(this.res==='ok'||this.res==='spook')&&!m.tame){const g=BO.guest(a.hab);if(g){this.v=g;this.va=VISIT[g];Sfx(g==='duck'?'honk':'rustle');this.go('guest');return;}}
    this.go('choose');const f=UI.focus.saf_net;if(a.practice||a.help)UI.setFocus(m.drops===3&&m.calm<70?'nectar':m.near<1?'creep':'net','saf_net');else if(f==='nectar'&&(!m.drops||m.calm>88)||f==='creep'&&m.near>1)UI.setFocus('net','saf_net');},
  update(){this.pt++;if(this.debt>0&&!this.auto){const n=Math.min(this.debt,5);this.debt-=n;BO.pass(n);}const m=this.m,a=this.a;this.shown+=(m.calm-this.shown)*.12;this.zoom+=([1,1.28,1.6][m.near]-this.zoom)*.12;if(this.shake>0)this.shake--;this.fx=this.fx.filter(f=>++f.t<50);
    if(this.auto){// somebody who presses the obvious button, for the story bot
      const p=BO.bot||{};let g=0;while(!m.over&&g++<12){const c=p.choose?p.choose(m,a):m.odds()<.5&&m.drops?'nectar':m.near<1?'creep':'net';if(c==='leave'){this.end('left');return;}if(c==='nectar')m.nectar();else if(c==='creep')m.creep();else{if(!a.practice)BO.useNet();m.net(p.time?p.time():1);if(BO.nets<=0&&!BO.freeNets())break;}this.spend(c);if(m.over==='caught')this.spend('box');else if(m.over&&m.one)this.spend('bush');if(this.out())break;
      if(BO.bot&&!m.over&&!this.v&&c!=='net'&&(this.v=BO.guest(a.hab)))this.visit();}this.end(m.over||'left');return;}
    if(this.phase==='in'&&this.pt>22)this.go('choose');
    else if(this.phase==='react'&&this.pt>(this.res==='fled'?80:46)){if(m.over)this.end(m.over);else this.again();}
    else if(this.phase==='guest'){if(this.pt===70){this.visit();this.msg=this.va.msg;}if(this.pt>158||this.pt>90&&(Input.pressed('a')||Input.tap)){Input.tap=null;this.go('choose');}}
    else if(this.phase==='aim'){if(this.last&&this.pt>420){this.end('left');return;}if(this.pt>8&&(Input.pressed('a')||Input.tap)){Input.tap=null;this.swing();}else if(this.pt>8&&!this.last&&Input.pressed('b')){this.go('choose');this.msg='You wait. So does it.';}}
    else if(this.phase==='swing'){if(this.pt===12){Sfx('net');Fx.shake(3,8);}
      if(this.r==='ok'){if(this.pt===34||this.pt===56)Sfx('wobble');if(this.pt===78){Sfx('caught');Fx.flash('#fff8d8',10);for(let i=0;i<16;i++)this.fx.push({k:'star',t:0,a:i*.39,v:2+rnd(3)});this.msg=`Got it! ${nameOf(a.b)}, *${cmOf(a.b)}*.`;}if(this.pt>118&&(this.pt>200||Input.pressed('a')||Input.tap)){Input.tap=null;this.end('caught');}}
      else if(this.pt>30)this.after(this.r,this.m.one?pick(['You land in a *bush*. It takes a moment.','You net a small *tree*. It wants its leaf back.']):this.r==='fled'?NETSAY.fled[SP[a.b.id][4]]:this.dry()?'That was the last *net*. The bug gives you a small *wave*.':pick(NETSAY.miss));}},
  /** Top right on a visit: how long it is, whether you have one, and what the bell makes of it */
  yours(b){const V=BO.saf,B=V.bell,have=(G.caught[b.id]||0),st=stamps().st[b.id];UI.panel(318,8,154,B?92:66,'box');T('Lv '+b.lv,332,30,18,'#5a6078');T(cmOf(b),458,30,18,INKY,'right','bold');cutRect(332,38,126,20,st?'#d0c8b8':'#d8483c',3);T(st?`you have ${have}`:CARDH[b.id]?'NEW STAMP!':'NEW!',395,54,18,st?'#6a6458':'#fff','center','bold');
    if(B){const q=B.sc.you,e=this.a.e,[g,tx]=B.kind==='big'?[cmN(b)>q.v,q.v?`best: ${BELLS.big.val(q.v)}`:'first one!']:B.kind==='sorts'?[!q.sp.has(b.id),q.sp.has(b.id)?'got that kind':'new kind!']:B.kind==='spot'?[e&&BO.inRing(e.x,e.y),e&&BO.inRing(e.x,e.y)?'counts DOUBLE':'counts once']:B.kind==='gold'?[e&&e.prize,e&&e.prize?'THE ONE!':'not that one']:[true,`${q.v} of 3 so far`];cutRect(332,64,126,22,B.over?'#8a8478':g?'#48a860':'#b89868',3);T(B.over?'bell is over':tx,395,81,18,'#fff','center','bold');}},
  draw(){const m=this.m,b=this.a.b,t=this.t,s=SP[b.id];X.fillStyle='#1a2030';X.fillRect(0,0,GW,GH);
    const z=this.zoom,sx=this.shake?Math.sin(t*2)*4:0;X.save();X.beginPath();X.rect(0,0,480,304);X.clip();X.translate(240+sx,200);X.scale(1+(z-1)*.35,1+(z-1)*.35);X.translate(-240,-200);Backdrop.draw(X,this.bd,t);X.restore();
    X.save();X.beginPath();X.rect(0,0,480,304);X.clip();
    if(this.a.hab==='glass'){X.fillStyle='rgba(224,252,248,.18)';X.fillRect(0,0,480,304);X.fillStyle='rgba(248,255,252,.75)';for(let i=0;i<=6;i++)X.fillRect(i*80-3,0,5,150);for(const y of[2,62,122])X.fillRect(0,y,480,4);X.fillStyle='rgba(120,176,176,.5)';for(let i=0;i<=6;i++)X.fillRect(i*80+2,0,2,150);}
    const L=BO.on?BO.light():'day';if(L!=='day'){X.save();X.globalCompositeOperation='multiply';X.fillStyle=L;X.fillRect(0,0,480,304);X.restore();}
    // the bug
    const k=z*(.86+b.sz*.3)*2.05,W=64*k,fly=s[4]==='fly',calm=this.shown,gone=this.res==='fled'&&this.phase==='react'?ease.in(this.pt/46):0,inn=this.phase==='in'?ease.out(this.pt/22):1;
    let x=240+(1-inn)*260,y=262+(z-1)*16;const nerv=calm<34?Math.sin(t*.9)*2.4:calm<60?(t%70<8?Math.sin(t*1.1)*2:0):0;let hov=fly?16+Math.sin(t*.09)*(calm<34?9:5):s[4]==='hop'&&t%90<16?Math.sin((t%90)/16*Math.PI)*12:0;
    if(gone){if(fly)hov+=gone*340;x-=gone*(fly?120:380);}const caught=this.phase==='swing'&&this.r==='ok'&&this.pt>12;
    X.fillStyle='rgba(20,16,50,.24)';X.beginPath();X.ellipse(x,y-2,W*.32*(1-gone*.5),W*.07,0,0,7);X.fill();
    if(!caught||this.pt>78){const im=bugPic(b,(t>>(calm<34?3:4))&1),sq=calm>70?1+Math.sin(t*.06)*.012:1;X.imageSmoothingEnabled=false;X.drawImage(im,Math.round(x+nerv-W/2),Math.round(y-hov-W*.95*sq),Math.round(W),Math.round(W*sq));
      if(b.gold&&t%5===0)this.fx.push({k:'gl',t:20,x:x+rnd(-W/2,W/2)*.8,y:y-hov-rnd(W*.8)});}
    // how it feels: a bubble over its head
    if(!gone&&this.phase!=='swing'){const em=calm<34?'!':calm<62?'?':calm<84?'note':'heart';X.save();X.translate(x-W*.22,y-hov-W*.86);X.scale(2.4,2.4);drawBubble(X,0,Math.sin(t*.1)*1,em,t);X.restore();}
    // leaves you are hiding behind
    const lf=(z-1)*46;for(const d of[-1,1])for(let i=0;i<5;i++){const lx=240+d*(214-lf+i*16),ly=310-i*4+Math.sin(t*.04+i+d)*2;X.fillStyle=i%2?'#2f7a48':'#3f9658';X.beginPath();X.ellipse(lx,ly,16,62-i*5,d*(.5-i*.09),0,7);X.fill();X.fillStyle='rgba(255,255,255,.12)';X.fillRect(lx-1,ly-44,2,60);}
    if(this.phase==='aim'){const r=this.ringR(),cy=y-hov-W*.42,good=Math.abs(r-56);X.lineWidth=6;X.strokeStyle='rgba(28,32,48,.8)';X.beginPath();X.arc(x,cy,56,0,7);X.stroke();X.lineWidth=3;X.strokeStyle='#f8d048';X.stroke();X.lineWidth=8;X.strokeStyle='rgba(28,32,48,.75)';X.beginPath();X.arc(x,cy,r,0,7);X.stroke();X.lineWidth=5;X.strokeStyle=good<11?'#78f090':good<28?'#ffffff':'#f8a0a0';X.stroke();}
    if(this.phase==='swing'){const p=this.pt,im=netPic(),q=clamp(p/12,0,1),nx=x+lerp(150,0,ease.out(q)),ny=y-hov-W*.42+lerp(-190,0,ease.in(q)),wob=caught&&p<78?Math.sin(p*.5)*Math.max(0,1-((p-12)%22)/16)*.14:0;X.save();X.translate(nx,ny);X.rotate(lerp(1.1,0,q)+wob);X.imageSmoothingEnabled=false;const o=this.r!=='ok'&&p>18?clamp(1-(p-18)/12,0,1):p>78?clamp(1-(p-78)/16,0,1):1;X.globalAlpha=o;X.drawImage(im,-96,-78,192,288);X.restore();
      if(p<34){const w=['TOO SOON',"GOOD!",'PERFECT!'][this.q],yy=146-Math.min(12,p);TO(this.q===0?'WILD!':w,240,yy,34,this.q===2?'#78f090':this.q?'#fff':'#f8b0a0','center','head');}}
    for(const f of this.fx){if(f.k==='drop'){const q=clamp(f.t/26,0,1);if(q<1)X.drawImage(dropPic(),lerp(120,x-W*.3,q)-12,lerp(300,y-hov-W*.3,q)-Math.sin(q*3.14)*90,24,32);else{X.fillStyle='#f898c8';for(let i=0;i<5;i++)X.fillRect(x-W*.3+Math.cos(i*1.3)*(f.t-26)*1.6,y-hov-W*.3+Math.sin(i*1.3)*(f.t-26)*1.6,4,4);}}
      if(f.k==='star'){X.fillStyle=f.t%4<2?'#fff8c0':'#f8d048';X.fillRect(x+Math.cos(f.a)*f.t*f.v-3,y-hov-W*.4+Math.sin(f.a)*f.t*f.v-3,6,6);}if(f.k==='gl'){X.fillStyle='#ffe860';X.fillRect(f.x-1,f.y-4,3,9);X.fillRect(f.x-4,f.y-1,9,3);}}
    X.restore();
    // somebody has dropped in
    if(this.phase==='guest'){const p=this.pt,g=this.va,run=g.run,duck=this.v==='duck',sl=clamp(p<18?p/18:p>140?(158-p)/18:1,0,1),gx=run?lerp(500,-160,clamp(p/96,0,1)):lerp(490,duck?372:340,ease.out(sl)),gy=304-(run?Math.abs(Math.sin(p*.35))*16:duck?18+Math.sin(p*.08)*2:0);X.imageSmoothingEnabled=false;
      if(duck)X.drawImage(duckPic((p>>4)&1),gx,gy-80,88,80);else X.drawImage(Chars.battler(CAST[this.v].sprite),gx,gy-150,128,160);
      if(p>12&&p<(run?96:140)){const tx=g.say.replace(/\*/g,''),w=textW(tx,19,'bold')+22,bx=clamp(gx+(duck?20:64)-w/2,6,GW-w-6),by=gy-(duck?104:172);cutRect(bx,by,w,30,INKY,4);cutRect(bx+2,by+2,w-4,26,'#fffaf0',3);X.fillStyle=INKY;X.fillRect(clamp(gx+(duck?20:60),bx+8,bx+w-16),by+30,8,4);T(tx,bx+w/2,by+21,19,INKY,'center','bold');}}
    // the afternoon goes on without you
    const bell=BO.saf&&BO.saf.bell,clk=BO.on||bell;
    if((BO.on||BO.saf)&&!this.a.practice){const left=Math.max(0,Math.ceil((bell?bell.total-bell.t:BO.total-BO.t)/60)),low=left<=30;if(!clk){if(!BO.saf.qual){UI.panel(244,8,70,36,'dark');X.drawImage(ItemArt.get('bugnet'),252,15,22,22);T('×'+BO.nets,277,33,18,BO.nets<=3?'#f8a060':'#fff');}}else{UI.panel(244,8,70,54,'dark');H(Math.floor(left/60)+':'+String(left%60).padStart(2,'0'),279,30,14,low&&(t>>3)&1||this.debt>0?'#f8b050':'#fff','center');X.drawImage(ItemArt.get('bugnet'),252,34,22,22);T(bell?'free':'×'+BO.nets,277,52,18,!bell&&BO.nets<=3?'#f8a060':'#fff');}
      if(bell)bellStrip(264,32);const fy=bell?230:272,f=BO.feed[BO.feed.length-1];if(f&&f.t<230){const tx=f.txt.replace(/\*/g,'');X.globalAlpha=clamp(Math.min(f.t/10,(230-f.t)/20),0,1);cutRect(8,fy,textW(tx,18)+(f.c?40:20),25,'rgba(20,24,40,.85)',4);if(f.c){X.save();face(f.c,11,fy+1,22);X.restore();}T(tx,f.c?38:18,fy+18,18,'#fff');X.globalAlpha=1;}}
    // who it is
    UI.panel(8,8,232,92,'box');const nm=nameOf(b);T((b.gold?'GOLDEN ':'')+nm,22,32,textW((b.gold?'GOLDEN ':'')+nm,20,'bold')>204?18:20,b.gold?'#b87808':INKY,'left','bold');
    T('CALM',22,55,18,'#5a6078');UI.bar(70,44,154,11,this.shown/100,calm<34?'#e8503c':calm<62?'#f0b828':'#58c858');T('WINGS & LEGS',22,80,18,'#5a6078');stars(140,69,b.cond,5,'#58b8e8');
    if(BO.saf&&!this.a.practice){this.yours(b);}else{
    // what it is worth today
    UI.panel(318,8,154,this.a.practice?40:92,'box');T(this.a.practice?'just practice':'worth about',332,this.a.practice?33:30,18,'#5a6078');const ab=about(b);if(!this.a.practice)H(String(ab),458,33,15,ab>=(BO.jar?about(BO.jar):0)?'#2f8a48':'#a87838','right');
    if(!this.a.practice){const on=BO.theme.set.has(b.id);X.fillStyle=on?'#58c070':'#c8c0b0';cutRect(332,38,126,20,on?'#48a860':'#d0c8b8',3);T((on?'YES: ':'NOT ')+BO.theme.short,395,54,18,on?'#fff':'#7a7468','center','bold');if(BO.jar){X.drawImage(bugMini(BO.jar),332,64,24,24);T('in jar: '+about(BO.jar),458,82,18,'#5a6078','right');}else T('jar: empty',458,82,18,'#5a6078','right');}}
    // what you can do
    X.fillStyle='#20263a';X.fillRect(0,300,GW,GH-300);X.fillStyle='#f8d048';X.fillRect(0,300,GW,3);
    const txt=this.help&&this.phase==='choose'?this.help(m):this.msg;cutRect(10,310,460,42,'#fffaf0',4);Dialog.rich(wrap(txt,438,20).slice(0,1),22,337,999,t);
    UI.begin('saf_net');if(this.auto)return;
    if(this.phase==='choose'||this.phase==='react'||this.phase==='in'||this.phase==='guest'){const o=m.odds(.05),word=o>.8?'GREAT':o>.62?'GOOD':o>.42?'FAIR':'POOR',dis=this.phase!=='choose',Y=364,h=60,sub=(x,tx,c,b)=>T(tx,x,Y+h/2+16,b?19:18,c,'center',b?'bold':'body');
      if(UI.btn('nectar',12,Y,106,h,'NECTAR',{color:PINK,size:19,sub:' ',disabled:!m.drops&&!dis})&&!dis)this.act('nectar');sub(65,m.drops?`calms ×${m.drops}`:'all gone','#8a3a68');
      if(UI.btn('creep',128,Y,106,h,'CREEP',{color:'#b8e0a0',size:19,sub:' '})&&!dis)this.act('creep');sub(181,m.near<2?'get closer':'near now','#3c6a30');
      if(UI.btn('net',244,Y,116,h,'NET',{color:'#90d0f8',size:22,sub:' '})&&!dis)this.act('net');sub(302,word,{GREAT:'#1c7a3c',GOOD:'#1f5a98',FAIR:'#8a5a10',POOR:'#b03028'}[word],1);
      if(UI.btn('leave',370,Y,98,h,'LEAVE',{color:'#e8e0d0',size:19,sub:' '})&&!dis)this.act('leave');sub(419,'next one','#6a6458');}
    else if(this.phase==='aim'){const b1=Math.sin(t*.2)*3;TO(Input.mode==='touch'?'TAP!':'PRESS '+Input.label('a')+'!',240,404+b1,34,'#f8d048','center','head');}
  }});

// ═════════════ SCENE: ONE JAR, TWO BUGS ═════════════
const jarPic=()=>pic('jar96',104,128,p=>{p.poly([[14,24],[90,24],[98,38],[98,112],[90,122],[14,122],[6,112],[6,38]],'#d8f0f460');p.rect(6,40,3,72,'#ffffffd0');p.rect(12,44,3,50,'#ffffffa0');p.rect(94,40,3,72,'#90c0ccb0');p.rect(12,119,80,3,'#90c0ccc0');p.grect(10,6,84,16,ramp('#c8804c'));p.rect(10,6,84,3,'#f0b480');for(let i=0;i<5;i++)p.rect(24+i*14,12,4,3,'#6a3a20');p.rect(14,22,76,2,'#ffffffc0');p.outline('auto',{k:.5});});
/** Going up, going down */
const arrowUD=(x,y,m,t)=>{const d=(t>>4)&1;X.fillStyle=m>0?'#48a860':'#d8743c';for(let i=0;i<6;i++){const w=2+i*2;X.fillRect(Math.round(x-w/2),y+(m>0?i*2-d:12-i*2+d),w,2);}};
Scenes.register('saf_keep',{
  enter(a){this.a=a;UI.setFocus(about(a.b)>=about(a.a)?'b':'a','saf_keep');Sfx('open');if(Test.on&&Test.fast||BO.bot)this.auto=true;},
  update(){if(this.auto){const p=BO.bot;Scenes.pop(p&&p.keep?p.keep(this.a.a,this.a.b):est(this.a.b)>est(this.a.a)?'b':'a');}},
  card(x,b,id,title){const t=this.t,on=UI.isFocus(id),pt=points(b),y=58;cutRect(x,y+4,220,306,'#161a28',6);cutRect(x,y,220,306,on?'#f8c838':'#2b3044',6);cutRect(x+3,y+3,214,300,'#fffaf0',5);cutRect(x+3,y+3,214,28,on?'#f8d878':'#e8e0cc',5);T(title,x+110,y+23,19,INKY,'center','bold');
    X.fillStyle='#d4ecc4';X.fillRect(x+12,y+38,196,118);X.fillStyle='#b8dca4';X.fillRect(x+12,y+128,196,28);const im=bugPic(b,(t>>4)&1),k=1.25+b.sz*.4;X.drawImage(im,x+110-32*k,y+142-60*k-(BUGS[b.id]&&BUGS[b.id].type==='FLYING'?6+Math.sin(t*.1)*3:0),64*k,64*k);X.drawImage(jarPic(),x+110-62,y+36,124,122);
    const n=nameOf(b);T(n,x+110,y+180,textW(n,20,'bold')>200?18:20,b.gold?'#b87808':INKY,'center','bold');
    const row=(l,v,m,c,yy)=>{T(l,x+16,yy+10,18,'#5a6078');UI.bar(x+92,yy,82,9,v/m,c);T(String(v),x+206,yy+10,18,INKY,'right');};row('size',pt.size,30,'#f0a848',y+188);row('rarity',pt.rare+pt.gold,30,'#a878d8',y+204);row('condition',pt.cond,20,'#58b8e8',y+220);row('theme',pt.theme,20,'#58c070',y+236);
    const m=moodOf(b);cutRect(x+12,y+251,196,22,m>0?'#48a860':m<0?'#d8743c':'#b0a898',3);T(m>0?'COZY: shines up in a jar':m<0?'RESTLESS: fades in a jar':'STEADY: stays as it is',x+110,y+267,18,'#fff','center','bold');
    T('about',x+70,y+298,18,'#5a6078');H(String(about(b)),x+146,y+301,22,'#c8372c','center');if(m)arrowUD(x+192,y+284,m,this.t);},
  draw(){const left=Math.max(0,Math.ceil((BO.total-BO.t)/60));UI.backdrop('#3f7a58','#387050');UI.begin('saf_keep');UI.header('ONE JAR. WHICH ONE?',BO.theme.short);
    if(UI.hit('a',14,58,220,346))this.done='a';if(UI.hit('b',246,58,220,346))this.done='b';this.card(14,this.a.a,'a','IN THE JAR');this.card(246,this.a.b,'b','IN THE NET');
    for(const[id,x,l]of[['a',14,'KEEP THIS ONE'],['b',246,'TAKE THIS ONE']]){const on=UI.isFocus(id);cutRect(x+20,370,180,32,'#161a28',4);cutRect(x+22,372,176,28,on?'#a8e0a0':'#e0d8c8',3);T(l,x+110,392,19,INKY,'center','bold');if(on)UI.cursor(x+30,386);}
    T(`The other one goes free. The horn blows in ${Math.floor(left/60)}:${String(left%60).padStart(2,'0')}.`,240,422,18,'#e8f4e0','center');if(this.done&&!this.auto){const d=this.done;this.done=null;Sfx('select');Scenes.pop(d);}}});

// ═════════════ SCENE: THE JUDGING ═════════════
const QUIPS={potato:['This is a *potato*.','You *had* a bug. You swapped it for a *potato*.'],none:['An empty jar. *Beautifully* clean.'],
  big:['Good heavens. Does it pay *rent?*','I will need a bigger pencil.','That is not a bug, that is a *lodger*.'],small:['I have my glasses on. *There* it is.','Small. But it *means* it.'],
  rare:['I have waited years to write that name down.','I would like a moment. ...Thank you.'],gold:['It is *gold*. Somebody hold my hat.'],mint:['Not a hair out of place.','It has better hair than *I* do.'],tatty:['It has had a *long* afternoon.','Somebody chased this one.'],
  theme:['Right on theme. Bless you.','Exactly what the poster said.'],off:['Very nice. Not what the *poster* said.','Did you *read* the poster?'],plain:['A good, honest bug.','I have nothing against it.']};
const quip=(b,pt,who)=>{if(!b)return QUIPS.none[0];if(b.id==='potato')return QUIPS.potato[who==='sal'?1:0];const o=[];if(b.hug&&who==='margo')return pick(['This one has been *hugged*.','It is a little *flat*, dear. Did you *hug* it?']);if(b.gold)return QUIPS.gold[0];if(pt.rare>=20)o.push(...QUIPS.rare);if(b.sz>.8&&SP[b.id][1]>7)o.push(...QUIPS.big);if(SP[b.id][2]<1.3)o.push(...QUIPS.small);if(b.cond<=2)o.push(...QUIPS.tatty);if(b.cond===5)o.push(...QUIPS.mint);o.push(...(pt.theme?QUIPS.theme:QUIPS.off));return pick(o);};
const jarPoints=b=>b?points(b):{size:0,rare:0,cond:0,theme:0,gold:0,total:3};
Scenes.register('saf_judge',{modal:false,
  enter(a){this.rows=a.rows;this.i=-1;this.st=0;this.board=[];this.next();if(Test.on&&Test.fast||BO.bot)Scenes.pop();},
  next(){this.i++;this.st=0;this.shown=0;const r=this.rows[this.i];if(!r){Scenes.pop();return;}r.pt=jarPoints(r.jar);if(r.secret)r.q=this.i===this.rows.length-1?'And this one. *Nobody* breathe.':'I will finish this one *in my head*.';r.q=r.q||quip(r.jar,r.pt,r.who);this.parts=[['SIZE',r.pt.size,30,'#f0a848'],['RARITY',r.pt.rare+r.pt.gold,30,'#a878d8'],['CONDITION',r.pt.cond,20,'#58b8e8'],['THEME',r.pt.theme,20,'#58c070']];Sfx('paper');},
  update(){const r=this.rows[this.i];if(!r)return;this.st++;const s=this.st,quick=Input.held('b')||Input.held('a')&&s>30;if(quick&&s<170)this.st+=2;
    if(s>34&&s<150&&s%5===0)Sfx('count');if(s>=152&&!r.done){r.done=1;this.board.push(r);const v=q=>q.secret?-1:q.pt.total;this.board.sort((a,b)=>v(b)-v(a));this.board.forEach((q,i)=>{if(q.y===undefined)q.y=i;});Sfx(r.secret?'paper':r.who==='you'?'applause':'ding');}
    for(const[i,q]of this.board.entries())q.y+=(i-q.y)*.15;
    if(s>230&&!r.go||s>158&&(Input.pressed('a')||Input.pressed('b')||Input.tap)){Input.tap=null;r.go=1;this.next();}},
  draw(){const t=this.t,r=this.rows[Math.min(this.i,this.rows.length-1)];UI.begin('saf_judge');UI.backdrop('#5a3452','#523048');UI.header('THE JUDGING',BO.theme.short);if(!r)return;const s=this.st,you=r.who==='you',c=CAST[r.who];
    cutRect(12,48,280,318,'#161a28',6);cutRect(14,50,276,312,you?'#f8d878':'#fffaf0',5);cutRect(20,56,264,300,'#fffaf0',4);
    cutRect(28,64,82,82,'#262a3c',4);X.drawImage(Chars.portrait(you?'player':c.sprite,{mood:s>160?(r.pt.total>60?'happy':''):'',talk:0}),31,67,76,76);T(you?G.name:c.name.replace(/^(HIKER|BUG KID|SCOUT|POND KING|MYCOLOGIST|BEEKEEPER|BOATMAN|DUNE SCOUT|DR\.) /,''),116,86,20,INKY,'left','bold');
    const b=r.jar;if(b){const n=(b.gold?'GOLDEN ':'')+nameOf(b);T(n,116,108,18,'#5a6078');T(cmOf(b)+'  Lv '+b.lv,116,130,18,'#8a8478');const im=bugPic(b,(t>>4)&1),k=1.3+b.sz*.3;X.drawImage(jarPic(),32,150,100,116);X.drawImage(im,82-32*k*.9,260-58*k*.9,64*k*.9,64*k*.9);}else{T('nothing',116,108,18,'#5a6078');X.drawImage(jarPic(),32,150,100,116);}
    this.parts.forEach(([l,v,m,col],i)=>{const k=clamp((s-34-i*28)/24,0,1),n=Math.round(v*k),y=166+i*25;if(r.secret&&i===2){T(l,142,y+10,18,'#5a6078','left','bold');cutRect(210,y-1,66,20,k>0?'#c8372c':'#e8e0cc',2);if(k>0)T('hidden',243,y+15,18,'#fff','center','bold');return;}T(l,142,y+10,18,'#5a6078','left','bold');UI.bar(142,y+13,100,7,n/m,col);T(k>0?String(n):'',276,y+18,19,INKY,'right','bold');});
    const tot=Math.round(this.parts.reduce((q,[,v],i)=>q+v*clamp((s-34-i*28)/24,0,1),0))+(b?0:s>140?3:0);cutRect(30,280,244,66,'#f4e8cc',4);T('TOTAL',46,320,20,'#8a7a5c','left','bold');H(r.secret&&s>62?'??':String(tot),196,326,34,'#c8372c','center');T('points',262,340,18,'#8a7a5c','right');
    // the table
    cutRect(302,48,166,318,'#161a28',6);cutRect(304,50,162,314,'#2f5a44',5);T('SO FAR',385,72,18,'#f8d878','center','bold');for(const q of this.board){const y=82+q.y*40,me=q.who==='you';cutRect(310,y,150,36,me?'#f8d878':'#fffaf0',3);X.save();X.beginPath();X.rect(313,y+2,32,32);X.clip();X.drawImage(Chars.portrait(me?'player':CAST[q.who].sprite,{}),18,8,44,44,313,y+2,32,32);X.restore();T(me?'YOU':CAST[q.who].name.split(' ').pop().slice(0,9),348,y+24,18,INKY,'left','bold');H(q.secret?'??':String(q.pt.total),457,y+25,14,'#c8372c','right');}
    cutRect(12,372,456,48,'#161a28',5);cutRect(14,374,452,44,'#fffaf0',4);X.drawImage(Chars.portrait('saf_judge',{talk:s>150&&s<190&&(s>>2)&1}),6,2,64,58,18,376,44,40);if(s<150)T(s<34?`${this.i+1} of ${this.rows.length}. Hush, please.`:'Judge Quill counts under her breath...',74,402,19,INKY);else{const L=wrap(r.q,300,20);Dialog.rich(L.slice(0,2),74,L.length>1?392:402,999,t);}
    if(s>158&&(t>>4)&1)UI.hint(400,403,'a','Next','#5a6078');}});

// ═════════════ SAFARI SCENES ═════════════
/** A little face in a box: people, or the loudspeaker */
function face(id,x,y,s){X.save();X.beginPath();X.rect(x,y,s,s);X.clip();const sp=id==='you'?'player':CAST[id].sprite;if(sp.startsWith('item:'))X.drawImage(ItemArt.get(sp.slice(5)),x,y,s,s);else X.drawImage(Chars.portrait(sp,{}),14,4,50,50,x,y,s,s);X.restore();}
const bootPic=()=>pic('boot',22,22,p=>{const b=ramp('#a86a38');p.gpoly([[6,2],[13,2],[13,11],[19,14],[20,18],[5,18]],b);p.rect(4,18,17,3,'#4a2c1c');p.rect(6,2,7,3,b[4]);for(let i=0;i<3;i++)p.rect(10,7+i*3,4,1,'#f4e8c8');p.outline();});
const stampPic=(c,n='')=>pic('stamp'+c,24,24,p=>{p.ring(12,12,10,10,c,2);p.ring(12,12,7,7,c,1);p.ball(12,13,3.4,4,ramp(c));p.line(12,9,9,5,c);p.line(12,9,15,5,c);for(const d of[-1,1])for(const y of[11,13,16])p.line(12+d*3,y,12+d*5,y+(y-13)*.5,c);});
const tip=(x,y,c)=>{X.fillStyle=c;X.beginPath();X.moveTo(x,y);X.lineTo(x-9,y-9);X.lineTo(x+9,y-9);X.fill();};
const TICKN=['DAY TICKET','SILVER TICKET',"KING'S TICKET"];

// the winner, on the spot
const PLACESAY=['','You win! A small *crowd* goes wild.','Second! So close. The duck *saw*.','Third! You get the *short* step.','Fourth. So *close* to a medal.','Fifth. The bugs still *like* you.'].map(t=>t.replace(/\*/g,''));
Scenes.register('saf_rank',{
  enter(a){this.a=a;Sfx('open');if(fastT()||BO.bot)Scenes.pop();},
  update(){const t=this.t,n=this.a.rows.length;for(let i=0;i<n;i++)if(t===18+i*16)Sfx(i===n-1?'fanfare':'pop');if(t===18+n*16&&this.a.me.place===1)confetti(60);if(t>30+n*16&&(Input.pressed('a')||Input.pressed('b')||Input.tap)){Input.tap=null;Sfx('select');BO.conf=[];Scenes.pop();}else if(t<18+n*16&&(Input.pressed('a')||Input.tap)){Input.tap=null;this.t=18+n*16-1;}},
  draw(){const{rows,kind,me,prize}=this.a,t=this.t,K=BELLS[kind],n=rows.length;UI.begin('saf_rank');UI.backdrop('#a8483c','#9c4036');UI.header(K.name,'THE BELL');
    rows.forEach((r,i)=>{const at=18+(n-1-i)*16,k=ease.back(clamp((t-at)/12,0,1));if(t<at)return;const y=50+i*50,x=14+(1-k)*300,you=r.who==='you';cutRect(x,y,452,46,'#161a28',5);cutRect(x+2,y+2,448,42,you?'#ffe9a0':i?'#fffaf0':'#fff2c0',4);
      cutRect(x+8,y+7,34,32,['#f0b830','#c4ccd8','#d08a50'][i]||'#b8b0a0',4);H(String(r.place),x+25,y+30,16,INKY,'center');cutRect(x+50,y+5,36,36,'#48587c',3);face(r.who,x+51,y+6,34);{const nm=you?G.name:CAST[r.who].name.replace(/,.*/,'');T(nm,x+94,y+30,textW(nm,20,'bold')>112?18:20,INKY,'left','bold');}
      r.bugs.slice(-4).forEach((b,j)=>{X.drawImage(bugMini(b,(t>>4)&1),x+210+j*25,y+9,28,28);});H(K.val(r.v),x+440,y+31,K.val(r.v).length>7?13:16,i?'#5a6078':'#c8372c','right');});
    if(t>18+n*16){const y=50+n*50+6;cutRect(14,y,452,60,'#161a28',5);cutRect(16,y+2,448,56,'#e4f4d8',4);T(rows[0].v>0?PLACESAY[me.place]||PLACESAY[5]:'Nobody caught a thing. The duck is thrilled.',96,y+26,20,'#2f7a50','left','bold');X.drawImage(ItemArt.get(prize[0]),34,y+8,44,44);T(`${prize[1]>1?prize[1]+' × ':''}${ITEMS[prize[0]].name}`,96,y+49,19,INKY);if(this.a.gold)T('...and the bug is GOLD.',452,y+49,18,'#b87808','right','bold');
      if(this.a.say){const w=textW(this.a.say,18,'bold')+24,k2=ease.back(clamp((t-26-n*16)/12,0,1));if(t>26+n*16){cutRect(16,y+68,36,36,'#48587c',3);face(this.a.from,17,y+69,34);X.save();X.translate(62,y+86);X.scale(k2,k2);cutRect(0,-16,w,32,INKY,4);cutRect(2,-14,w-4,28,'#fffaf0',3);X.fillStyle='#fffaf0';X.fillRect(-4,-4,8,8);T(this.a.say,w/2,6,18,INKY,'center','bold');X.restore();}}
      if((t>>5)&1)UI.hint(424,420,'a','','#fff');}
    for(const c of BO.conf){c.y+=c.v;c.x+=Math.sin(c.y*.03+c.s)*1.2;X.fillStyle=c.c;X.fillRect(c.x,c.y,8*Math.abs(Math.sin(c.y*.06+c.s))+2,6);}
  }});

// home again: everything that came with you
Scenes.register('saf_sum',{
  enter(a){this.a=a;Sfx('paper');const L=a.got;this.best=[...L].sort((x,y)=>this.val(y)-this.val(x))[0];this.list=[...L];if(fastT()||BO.bot)Scenes.pop();},
  val:b=>(b.gold?200:0)+SP[b.id][0]*30+(b.fresh?20:0)+SP[b.id][1]+b.sz*4,
  update(){const t=this.t,n=Math.min(24,this.list.length);if(t>20&&t<20+n*6&&t%6===0)Sfx('pop',{v:.5});if(t===30+n*6&&this.a.fresh)Sfx('stamp');if(t>44+n*6&&(Input.pressed('a')||Input.pressed('b')||Input.tap)){Input.tap=null;Sfx('select');Scenes.pop();}else if(t>16&&t<40+n*6&&(Input.pressed('a')||Input.tap)){Input.tap=null;this.t=40+n*6;}},
  draw(){const a=this.a,t=this.t,L=this.list,n=L.length;UI.begin('saf_sum');UI.backdrop('#3f7a58','#387050');UI.header('HOME WITH YOU',TICK[a.cup].name);
    // best find
    cutRect(12,48,168,238,'#161a28',6);cutRect(14,50,164,234,'#fffaf0',5);cutRect(14,50,164,26,'#f8d878',5);T('BEST FIND',96,69,18,INKY,'center','bold');X.fillStyle='#d4ecc4';X.fillRect(24,84,144,120);X.fillStyle='#b8dca4';X.fillRect(24,174,144,30);
    if(this.best){const b=this.best,im=bugPic(b,(t>>4)&1),k=1.5+b.sz*.4;X.imageSmoothingEnabled=false;X.drawImage(im,96-32*k,196-60*k,64*k,64*k);if(b.gold&&t%40<20)for(const[x,y]of[[40,100],[150,120],[60,170]]){X.fillStyle='#ffe860';X.fillRect(x,y-5,3,12);X.fillRect(x-5,y,12,3);}const nm=nameOf(b);T(nm,96,226,textW(nm,19,'bold')>150?18:19,b.gold?'#b87808':INKY,'center','bold');T(`Lv ${b.lv}   ${cmOf(b)}`,96,250,18,'#5a6078','center');T(RARN[SP[b.id][0]],96,273,18,['#7a8a80','#3f8ac0','#9a58c0','#d08a10'][SP[b.id][0]],'center','bold');}else{T('Fresh air.',96,150,20,'#5a7a60','center','bold');}
    // everybody else
    cutRect(188,48,280,238,'#161a28',6);cutRect(190,50,276,234,'#fffaf0',5);if(!n){wrap('No bugs. They have voted it their *favorite* visit so far.'.replace(/\*/g,''),230,20).forEach((l,i)=>T(l,328,140+i*26,20,'#5a6078','center'));}
    const big=n<=12,W=n>20?45:big?68:54,C=n>20?6:big?4:5,HH=n>20?45:big?74:56,M=big?44:32;L.slice(0,C*(n>20?5:big?3:4)).forEach((b,i)=>{const at=20+i*6;if(t<at)return;const k=ease.back(clamp((t-at)/10,0,1)),x=194+(i%C)*W+W/2,y=54+Math.floor(i/C)*HH+HH/2;X.save();X.translate(x,y);X.scale(k,k);cutRect(-W/2+2,-HH/2+2,W-4,HH-4,b.gold?'#ffe9a0':b.fresh?'#ffe0d4':'#ece6d4',4);X.drawImage(bugMini(b,(t>>4)&1),-M/2,big?-26:n>20?-24:-20,M,M);T('Lv '+b.lv,0,HH/2-(big?7:5),18,'#5a6078','center');X.restore();if(b.fresh){if(big){cutRect(x-W/2+1,y-HH/2,40,20,'#d8483c',3);T('NEW',x-W/2+21,y-HH/2+16,18,'#fff','center','bold');}else X.drawImage(stampPic('#d0402c'),x-W/2,y-HH/2-1,20,20);}});
    // the three numbers
    const box=(x,l,v,c)=>{cutRect(x,294,148,58,'#161a28',5);cutRect(x+2,296,144,54,'#fffaf0',4);T(l,x+74,314,18,'#5a6078','center');H(v,x+74,343,17,c,'center');};box(12,n===1?'bug':'bugs',String(n),'#2f7a58');box(166,a.fresh===1?'new stamp':'new stamps',String(a.fresh),'#c8372c');box(320,'the bell',a.place?ORD(a.place):'-','#c88a10');
    const m=a.team&&a.hotel?`${a.team} in your team, ${a.hotel} in the BUG HOTEL`:a.hotel?'All in the BUG HOTEL':a.team?'All in your team':'';if(m)T(m,240,376,18,'#e8f4e0','center');T(`Spotter's Card: ${a.stamps} of ${CARD.length}`,240,400,18,'#f8e8a0','center');if(t>44+n*6&&(t>>5)&1)UI.hint(400,422,'a','','#fff');}});

// the Spotter's Card
Scenes.register('saf_spot',{
  enter(){const S=stamps().st;UI.setFocus('c'+Math.max(0,CARD.findIndex(id=>!S[id])),'saf_spot');Sfx('paper');this.at=Math.max(0,CARD.findIndex(id=>!S[id]));if(fastT())Scenes.pop();},
  update(){if(Input.pressed('b')){Sfx('back');Scenes.pop();}},
  draw(){const S=stamps(),t=this.t,n=CARD.filter(id=>S.st[id]).length;UI.begin('saf_spot');UI.backdrop('#b85a48','#ac5040');UI.header("SPOTTER'S CARD",`${n} of ${CARD.length}`);
    // the next thing it gets you
    const nx=REWARDS.find((r,i)=>!(r.page?r.page.every(id=>S.st[id]):n>=r.n));cutRect(10,46,460,30,'#161a28',4);cutRect(12,48,456,26,'#fff4d0',3);if(nx){const c=nx.page?nx.page.filter(id=>S.st[id]).length:n;UI.bar(20,57,130,10,c/nx.n,'#58b868');T(nx.page?`Every DAY kind, ${c} of ${nx.n}: ${nx.what}`:`${c} of ${nx.n}: ${nx.what}`,160,68,18,INKY);}else T('Full. The duck has been told.',240,68,19,'#2f7a50','center','bold');
    CARD.forEach((id,i)=>{const x=10+(i%9)*51.2,y=82+Math.floor(i/9)*46,on=UI.isFocus('c'+i),have=S.st[id];if(on)this.at=i;cutRect(x,y,49,44,on?'#fff':'#161a28',4);cutRect(x+2,y+2,45,40,have?mixHex(HCOL[CARDH[id]],'#fffaf0',.62):mixHex(HCOL[CARDH[id]],'#6a5a50',.72),3);
      const im=BugArt.mini(id,'left',have&&on?(t>>4)&1:0,{});if(have){X.drawImage(im,x+7,y+4,36,36);X.save();X.globalAlpha=.85;X.drawImage(stampPic('#d0402c'),x+28,y+22,20,20);X.restore();}else X.drawImage(shade(id),x+9,y+6,32,32);
      if(TIER[id]&&!have){X.fillStyle=TIER[id]>1?'#f0b830':'#d8e0ec';X.fillRect(x+39,y+5,6,6);}if(UI.hit('c'+i,x,y,49,44,{sfx:'tick'}))this.at=i;});
    const id=CARD[this.at],have=S.st[id],y=362;cutRect(10,y,460,40,'#161a28',4);cutRect(12,y+2,456,36,'#fffaf0',3);T(have?BUGS[id].name:'???',22,y+26,20,have?INKY:'#8a8078','left','bold');T((have?'':'Look '+WHERE[CARDH[id]]+'. ')+(have?`${WHERE[CARDH[id]]}`:TIER[id]?TICKN[TIER[id]]+'.':''),460,y+26,18,'#5a6078','right');
    UI.footer([['b','Back']]);}});
/** The outline of something you haven't met yet */
const shades=new Map();function shade(id){let c=shades.get(id);if(!c){const im=BugArt.mini(id,'left',0,{});c=makeCanvas(im.width,im.height);const g=c.getContext('2d');g.drawImage(im,0,0);g.globalCompositeOperation='source-in';g.fillStyle='#4a3a34';g.fillRect(0,0,c.width,c.height);shades.set(id,c);}return c;}

/** An arrow at the edge of the screen, or over the thing itself when you can see it */
function pointTo(x,y,cx,cy,t,c='#f8d048'){const b=Math.sin(t*.12)*3,dx=x*16+8-cx,dy=y*16+8-cy,far=dx<14||dy<44||dx>VW-14||dy>VH-36;if(far){const a=Math.atan2(dy-VH/2,dx-VW/2),X0=clamp(240+Math.cos(a)*200,40,440),Y0=clamp(216+Math.sin(a)*150,120,340);X.save();X.translate(X0+Math.cos(a)*b,Y0+Math.sin(a)*b);X.rotate(a);X.fillStyle=INKY;X.beginPath();X.moveTo(20,0);X.lineTo(-13,-17);X.lineTo(-13,17);X.fill();X.fillStyle=c;X.beginPath();X.moveTo(15,0);X.lineTo(-10,-12);X.lineTo(-10,12);X.fill();X.restore();}
  else{const Y0=dy*2-34+b;X.fillStyle=INKY;X.beginPath();X.moveTo(dx*2,Y0+15);X.lineTo(dx*2-15,Y0-10);X.lineTo(dx*2+15,Y0-10);X.fill();X.fillStyle=c;X.beginPath();X.moveTo(dx*2,Y0+10);X.lineTo(dx*2-10,Y0-7);X.lineTo(dx*2+10,Y0-7);X.fill();}}
/** Everybody's score, all the time: along the bottom of the park, and across the picture while you are busy with a bug */
function bellStrip(y0,h){const B=BO.saf.bell,K=BELLS[B.kind],L=BO.standings(),n=L.length,W=Math.floor(464/n),f=h-8;['you',...BO.riv.map(e=>e.rid)].forEach((id,i)=>{const q=B.sc[id];if(!q)return;if(q.sv!==q.v){q.vt=q.sv===undefined?-99:UI.t;q.sv=q.v;}
  const a=UI.t-q.vt,hot=a>=0&&a<44,x=8+i*W,you=id==='you',y=y0-(hot?Math.sin(a/44*Math.PI)*9:0),lead=L[0]===q&&q.v>0,e=you?null:BO.riv.find(r=>r.rid===id);cutRect(x,y,W-4,h,hot&&(a>>2)&1?'#fff':lead?'#f8d048':'#141828',4);cutRect(x+2,y+2,W-8,h-4,you?'#3c5a88':'rgba(36,42,62,.96)',3);cutRect(x+4,y+4,f,f,e&&e.st==='work'?'#f8a060':'#48587c',3);face(id,x+5,y+5,f-2);
  const mid=x+5+f+(W-10-f)/2;if(B.kind==='three'){for(let k=0;k<3;k++){X.fillStyle='#0c101c';X.fillRect(mid-20+k*14,y+h/2-6,12,12);X.fillStyle=k<q.v?'#f8d048':'#50587a';X.fillRect(mid-18+k*14,y+h/2-4,8,8);}}else{let v=K.val(q.v);if(textW(v,18,'bold')>W-12-f)v=v.split(' ')[0];T(v,mid,y+h/2+7,18,lead?'#f8e080':'#fff','center','bold');}});}
/** Over the park on a visit: three numbers. When the bell is on: a clock, the rule, and everybody's score */
function safHud(cx,cy,t){const V=BO.saf,B=V.bell&&V.bell.live?V.bell:null;
  if(!B){const w=V.qual?176:250;UI.panel(8,8,w,34,'dark');let x=16;if(!V.qual){X.drawImage(bootPic(),x,13,24,24);T(String(V.steps),x+30,32,20,V.steps<=50?'#f8a060':'#fff');x+=84;X.drawImage(ItemArt.get('bugnet'),x,13,24,24);T('×'+BO.nets,x+27,32,20,BO.nets<=3?'#f8a060':'#fff');x+=74;}
    X.drawImage(jarPic(),x,11,22,27);T(V.qual?`bugs: ${Math.min(2,V.got.length)} of 2`:String(V.got.length),x+30,32,20,'#f8e8a0');
    if(V.qual&&BO.tip&&!BO.big&&!Script.running){const q=CONTEST.at();TO('WALK INTO A BUG!',240,370+Math.sin(t*.12)*3,24,'#f8d048','center','head');if(Opts.guide==='on')pointTo(q[0],q[1],cx,cy,t);}}
  else{const K=BELLS[B.kind],left=Math.max(0,Math.ceil((B.total-B.t)/60)),low=left<=10;UI.panel(8,8,424,34,'dark');H(Math.floor(left/60)+':'+String(left%60).padStart(2,'0'),46,31,16,low&&(t>>3)&1?'#f86858':'#fff','center');cutRect(86,13,340,24,'#c8483c',3);T(B.goldAt&&!B.gold?'Listen... here it comes...':K.short,256,32,18,'#fff','center','bold');
    if(!B.over&&!Script.running&&!Dialog.active){if(B.spot&&!BO.inRing(World.player.x,World.player.y))pointTo(B.spot[0],B.spot[1]-2,cx,cy,t);if(B.gold&&!B.gold.gone&&B.gold.held!=='you')pointTo(B.gold.x,B.gold.y,cx,cy,t,'#ffe860');}
    if(!Dialog.active)bellStrip(GH-40,36);}
}
// ═════════════ SCENE: RECORDS ═════════════
Scenes.register('saf_wall',{enter(){Sfx('open');if(Test.on&&Test.fast)Scenes.pop();},update(){if(Input.pressed('b')||Input.pressed('a')||Input.tap){Input.tap=null;Sfx('back');Scenes.pop();}},
  draw(){UI.begin('saf_wall');UI.backdrop('#2f5a44','#2a523e');const r=recs();UI.header('THE RECORD BOARD','THE GREAT BUG-OFF');const box=(x,l,v,c)=>{cutRect(x,48,108,60,'#161a28',5);cutRect(x+2,50,104,56,'#fffaf0',4);T(l,x+54,68,18,'#5a6078','center');H(String(v),x+54,98,20,c,'center');};
    box(12,'contests',r.n,INKY);box(128,'first places',r.wins,'#c88a10');box(244,'best score',r.best,'#c8372c');box(360,'last time',r.last?r.last+(['','st','nd','rd'][r.last]||'th'):'-','#2f7a58');
    TH.forEach((th,i)=>{const y=116+i*39,q=r.by[th.id];cutRect(12,y,456,36,'#161a28',4);cutRect(13,y+1,454,34,q?'#fffaf0':'#d8d8c4',3);T(th.short,54,y+24,18,q?INKY:'#8a9080','left','bold');if(q){X.drawImage(q.id==='potato'?potatoPic():BugArt.mini(q.id,'left',(this.t>>4)&1,{gold:q.gold}),18,y+2,32,32);T((q.gold?'GOLDEN ':'')+(q.id==='potato'?'POTATO':BUGS[q.id].name),190,y+24,18,'#5a6078');H(String(q.pts),456,y+25,15,'#c8372c','right');}else{T('?',34,y+25,20,'#8a9080','center','bold');T('still to come',456,y+24,18,'#8a9080','right');}});
    UI.footer([['b','Back']]);}});

// ═════════════ SCENE: THE LAST PAGE OF THE OLD BOOK ═════════════
/** Children's handwriting: every letter a little off the line */
function kidHand(s,x,y,sz,c,seed,flipS){let cx=x;[...s].forEach((ch,i)=>{const r=(hash2(i,seed)-.5)*.22,dy=(hash2(i,seed+1)-.5)*5,w=textW(ch,sz,'bold');X.save();X.translate(cx+w/2,y+dy);X.rotate(r);if(flipS&&ch==='S'&&i%2)X.scale(-1,1);T(ch,0,0,Math.max(18,sz+Math.round((hash2(i,seed+2)-.5)*4)),c,'center','bold');X.restore();cx+=w+1.5;});return cx;}
Scenes.register('saf_page',{enter(a){this.a=a||{};this.step=0;Sfx('paper');if(Test.on&&Test.fast)Scenes.pop();},
  update(){const t=this.t;if(t===70||t===150||t===230)Sfx('paper');if(t>300&&(Input.pressed('a')||Input.pressed('b')||Input.tap)){Input.tap=null;Sfx('paper');Scenes.pop();}else if(t<300&&t>20&&(Input.held('a')||Input.held('b')))this.t+=1;},
  draw(){const t=this.t,k=ease.out(Math.min(1,t/26));UI.begin('saf_page');X.fillStyle='#2a1c18';X.fillRect(0,0,GW,GH);X.fillStyle='#3a2820';for(let y=0;y<GH;y+=36)X.fillRect(0,y,GW,2);X.save();X.translate(0,(1-k)*300);
    cutRect(14,20,452,382,'#5a2f28',8);cutRect(20,26,440,370,'#7a4038',6);cutRect(28,30,424,360,'#f0e2c0',5);cutRect(32,30,416,356,'#fbf0d4',4);X.fillStyle='#e8d6ac';X.fillRect(32,380,416,6);X.fillStyle='rgba(120,80,40,.08)';X.beginPath();X.ellipse(392,96,34,30,.3,0,7);X.fill();X.fillStyle='rgba(120,80,40,.12)';X.beginPath();X.arc(392,96,30,0,7);X.arc(392,96,27,0,7,true);X.fill();
    T('THE GREAT BUG-OFF',240,62,22,'#6a4a30','center','bold');T('Entries for *tomorrow morning*, ten o\'clock'.replace(/\*/g,''),240,86,18,'#8a6a48','center');X.fillStyle='#c8a878';X.fillRect(56,96,368,2);
    T('No.',58,118,18,'#a08058');T('NAME',100,118,18,'#a08058');T('BUG',228,118,18,'#a08058');for(let i=0;i<8;i++){X.fillStyle='#e0cc9c';X.fillRect(56,128+i*30,368,1);}
    T('29',60,148,18,'#7a6048');T('D. Plum',100,148,19,'#5a4a68');T('stag beetle (Gerald)',228,148,19,'#5a4a68');T('30',60,178,18,'#7a6048');T('A Duck',100,178,19,'#5a4a68');T('refuses to say',228,178,19,'#5a4a68');
    if(t>60){X.globalAlpha=Math.min(1,(t-60)/20);T('31',60,214,18,'#7a6048');kidHand(this.a.name||G.name,98,214,24,'#d04038',3);}
    if(t>100){X.globalAlpha=Math.min(1,(t-100)/20);T('32',60,274,18,'#7a6048');kidHand('JESSE',98,274,24,'#2c8a80',11,true);}
    if(t>150){X.globalAlpha=Math.min(1,(t-150)/20);kidHand('KING.',228,212,24,'#d04038',21);kidHand('small. round. gray.',228,242,19,'#d04038',31);kidHand('same one. we share',228,276,18,'#2c8a80',41);}
    if(t>230){X.globalAlpha=Math.min(1,(t-230)/30);X.save();X.translate(60,318);X.rotate(-.025);T('Pillbug? Technically not eligible.',0,0,20,'#7c7c88');T('Let them enter anyway.   Q.',0,26,20,'#7c7c88');X.restore();}
    X.globalAlpha=1;X.restore();if(t>320&&(t>>5)&1)UI.hint(390,418,'a','','#fff');}});

// ═════════════ OVER THE PARK: clock, jar, news, what people shout ═════════════
const _hud=World.hud;
World.hud=function(cx,cy){if(!this.map||this.map.id!=='safaripark'||!(BO.on||BO.dusk||BO.saf))return _hud.call(this,cx,cy);
  // what people are saying
  for(const e of BO.riv){if(!e.bub||e.gone)continue;const x=(e.px+8-cx)*2,y=(e.py-22-cy)*2;if(x<-60||x>GW+60||y<40||y>GH+30)continue;const a=Math.min(1,e.bub.t/10),w=textW(e.bub.txt,18,'bold')+18,bx=clamp(x-w/2,4,GW-w-4);X.globalAlpha=a;cutRect(bx,y-22,w,25,INKY,4);cutRect(bx+2,y-20,w-4,21,'#fffaf0',3);X.fillStyle=INKY;X.fillRect(x-4,y+3,8,4);X.fillStyle='#fffaf0';X.fillRect(x-2,y+1,4,4);T(e.bub.txt,bx+w/2,y-4,18,INKY,'center','bold');X.globalAlpha=1;}
  for(const c of BO.conf){c.y+=c.v;c.x+=Math.sin(c.y*.03+c.s)*1.2;X.fillStyle=c.c;const q=Math.abs(Math.sin(c.y*.06+c.s));X.fillRect(c.x,c.y,8*q+2,6);if(c.y>GH+10)c.y=c.stop?9999:-20;}
  if(BO.big){const b=BO.big;if(b.t0===undefined)b.t0=UI.t;b.t=UI.t-b.t0;const L=b.s.length>5,E=L?116:40,k=ease.back(Math.min(1,b.t/12)),o=clamp((E-b.t)/10,0,1);if(b.t>=E)BO.big=null;else{X.save();X.globalAlpha=o;X.translate(GW/2,GH/2-(L?112:30));X.scale(k,k);if(L){X.rotate(-.04);}TO(b.s,0,20,L?Math.min(44,Math.floor(430/b.s.length)):72,'#f8d048','center','head');if(b.sub){const w=textW(b.sub,22,'bold')+24;cutRect(-w/2,34,w,32,'rgba(20,24,40,.88)',4);T(b.sub,0,56,22,'#fff','center','bold');}X.restore();}}
  if((BO.on||BO.saf)&&!Dialog.active)for(const e of BO.riv){// whose bug is that? the face of whoever is running for it
    const b=e.tgt;if(!b||b.gone||b.hide||b.held==='you'||e.bub||e.st!=='chase'&&e.st!=='work')continue;const x=(b.px+8-cx)*2,y=(b.py-10-cy)*2-(e.st==='work'?18:0)+Math.sin(this.t*.15)*3;if(x<20||x>GW-20||y<100||y>GH-40)continue;cutRect(x-15,y-30,30,30,INKY,4);cutRect(x-13,y-28,26,26,e.st==='work'?'#f8a060':'#fffaf0',3);X.save();X.beginPath();X.rect(x-12,y-27,24,24);X.clip();X.drawImage(Chars.portrait(CAST[e.rid].sprite,{}),14,4,50,50,x-12,y-27,24,24);X.restore();X.fillStyle=INKY;X.fillRect(x-4,y,8,3);X.fillRect(x-2,y+3,4,3);}
  if(BO.saf){if(Dialog.active&&!Scenes.has('saf_net')||Scenes.top.name!=='world')return;if(this.banner)this.banner=null;safHud(cx,cy,this.t);feed(46);menuBtn();return;}
  if(!BO.on||Dialog.active&&!Scenes.has('saf_net'))return;
  // everybody's jar, along the bottom
  if(!Dialog.active){const n=BO.riv.length,W=62,x0=Math.round((GW-n*W+4)/2);BO.riv.forEach((e,i)=>{const x=x0+i*W,b=e.jar,q=b&&b!==e.sj;if(q){e.sj=b;e.jt=60;}if(e.jt>0)e.jt--;const up=e.jt>0?Math.sin(e.jt/60*Math.PI)*7:0,y=GH-34-up;cutRect(x,y,58,30,e.jt>0&&(this.t>>2)&1?'#f8d048':'rgba(20,24,40,.8)',4);cutRect(x+2,y+2,26,26,e.st==='work'?'#f8a060':'#48587c',3);X.save();X.beginPath();X.rect(x+3,y+3,24,24);X.clip();X.drawImage(Chars.portrait(CAST[e.rid].sprite,{}),14,4,50,50,x+3,y+3,24,24);X.restore();if(b)X.drawImage(bugMini(b,(this.t>>4)&1),x+30,y+2,26,26);else T('?',x+43,y+21,18,'#8c98b8','center','bold');});}
  if(BO.tip&&!Script.running){const b=Math.sin(this.t*.12)*3;TO('WALK INTO A BUG!',240,356+b,24,'#f8d048','center','head');const q=CONTEST.at(),dx=q[0]*16+8-cx,dy=q[1]*16+8-cy,far=dx<14||dy<30||dx>VW-14||dy>VH-30;if(Opts.guide!=='on'){}else if(far){const a=Math.atan2(dy-VH/2,dx-VW/2),x=clamp(240+Math.cos(a)*200,40,440),y=clamp(216+Math.sin(a)*150,110,330);X.save();X.translate(x+Math.cos(a)*b,y+Math.sin(a)*b);X.rotate(a);X.fillStyle=INKY;X.beginPath();X.moveTo(20,0);X.lineTo(-13,-17);X.lineTo(-13,17);X.fill();X.fillStyle='#f8d048';X.beginPath();X.moveTo(15,0);X.lineTo(-10,-12);X.lineTo(-10,12);X.fill();X.restore();}else{const y=dy*2-34+b;X.fillStyle=INKY;X.beginPath();X.moveTo(dx*2,y+15);X.lineTo(dx*2-15,y-10);X.lineTo(dx*2+15,y-10);X.fill();X.fillStyle='#f8d048';X.beginPath();X.moveTo(dx*2,y+10);X.lineTo(dx*2-10,y-7);X.lineTo(dx*2+10,y-7);X.fill();}}
  if(this.banner)this.banner=null;const left=Math.max(0,Math.ceil((BO.total-BO.t)/60)),k=BO.k(),low=left<=30;
  // sun clock
  UI.panel(8,8,424,34,'dark');X.save();X.beginPath();X.rect(14,12,56,26);X.clip();X.fillStyle=mixHex('#78c0f0','#f09868',k);X.fillRect(14,12,56,26);const a=Math.PI*(1-k);X.fillStyle=mixHex('#fff0a0','#ff8848',k);X.beginPath();X.arc(42+Math.cos(a)*20,36-Math.sin(a)*18,5,0,7);X.fill();X.fillStyle=mixHex('#58b058','#3a5a48',k);X.fillRect(14,33,56,5);X.restore();
  H(Math.floor(left/60)+':'+String(left%60).padStart(2,'0'),112,31,16,low&&(this.t>>3)&1?'#f86858':'#fff','center');X.drawImage(ItemArt.get('bugnet'),146,13,24,24);T('×'+BO.nets,172,32,20,BO.nets<=3?'#f8a060':'#fff');
  cutRect(212,13,214,24,BO.theme.id==='glow'?'#8a6ac0':'#48a860',3);T('TODAY: '+BO.theme.short,319,32,18,'#fff','center','bold');
  // the jar
  UI.panel(8,46,96,38,'dark');X.fillStyle='rgba(200,240,248,.25)';cutRect(14,50,30,30,'#4a5a78',3);if(BO.jar){X.drawImage(bugMini(BO.jar,(this.t>>4)&1),14,50,30,30);T('~'+about(BO.jar),70,72,20,'#f8d878','center','bold');if(moodOf(BO.jar))arrowUD(94,59,moodOf(BO.jar),this.t);}else T('empty',72,71,18,'#a8b0c8','center');
  feed(46,110);menuBtn();
};
/** The last two things that happened */
function feed(y0,x0=8){BO.feed.forEach((f,i)=>{const s=f.t<10?f.t/10:f.t>240?(260-f.t)/20:1,tx=f.txt,y=y0+i*26;X.globalAlpha=clamp(s,0,1);const w=Math.min(472-x0,textW(tx.replace(/\*/g,''),18)+(f.c?40:20));cutRect(x0,y,w,24,'rgba(20,24,40,.82)',4);if(f.c)face(f.c,x0+3,y+1,22);T(tx.replace(/\*/g,''),x0+(f.c?30:10),y+17,18,'#fff');X.globalAlpha=1;});}
function menuBtn(){if(Input.mode!=='touch'||!Touch.on){cutRect(GW-40,8,32,28,'#12141f',4);cutRect(GW-38,10,28,24,'#2c3a5c',3);X.fillStyle='#fff';for(let i=0;i<3;i++)X.fillRect(GW-31,16+i*5,14,2);}}
const LOBBY=[['jesse',11,4,'right'],['pip',8,9,'up'],['margo',4,4,'left'],['sal',7,6,'left'],['tomi',13,2,'up'],['pettibone',5,3,'up']];
const inLobby=id=>!flag('contest_done')?true:id!=='jesse'&&!flag('c5_done');
// ═════════════ THE PARK ═════════════
// W the old woods · N the lookout · E the hot rocks and the greenhouse · S the flower meadow, the stage and the camp · middle: the pond
THEMES.saf_park=Object.assign({},THEMES.meadow,{ground:['grass','#84cc62'],tall:'#38964c',moss:'#4f9e54',sand:'#ecc890',path:'#e6c894',water:'#46a4dc',cliff:['#94c468','#a8805c'],pave:'#dcd2bc',flower:['#f06078','#f8d048','#ffffff','#b488f0','#f89048']});delete THEMES.saf_park._r;
const HILL=new Set();for(let y=3;y<=7;y++)for(let x=25;x<=35;x++)HILL.add(x+','+y);HILL.add('30,8').add('31,8');
const NAMES={wood:'THE OLD WOODS',pond:'LILY POND',meadow:'THE FLOWER MEADOW',rocks:'HOT ROCKS',glass:'THE GREENHOUSE',look:'THE LOOKOUT'};
// Scenery picks its shape by the map's theme. Here: tall trees in the deep wood, round ones on the grass (o.like to choose)
for(const id of['tree','pine','bigtree','fruittree','bush','rock','boulder','reeds','cattail','stump','log_mossy']){const d=OBJ[id];if(!d||!('byTheme' in d))continue;const as=(o,f)=>{const m=World.map;if(!m||m.theme!=='saf_park')return f();m.theme=(o&&o.like)||'meadow';try{return f();}finally{m.theme='saf_park';}};
  if(d.art){const art=d.art;d.art=function(p,o,...r){return as(o,()=>art.call(this,p,o,...r));};}if(typeof d.size==='function'){const size=d.size;d.size=function(o){return as(o,()=>size.call(this,o));};}}
const sgn=(x,y,t)=>['signpost',x,y,{text:t}];
const strew=(id,list,o={})=>list.map(([x,y],i)=>[id,x,y,Object.assign({seed:i},o)]);
defMap('safaripark',{
  name:'THE PARK',theme:'saf_park',music:()=>BO.on||BO.saf&&BO.saf.bell?'regatta':BO.dusk?'party':'mosswick',bg:'meadow',weather:()=>BO.dusk||BO.on&&BO.k()>.72?'fireflies':'pollen clouds',light:()=>BO.light(),lantern:1,
  start:[30,46],startDir:'up',gates:{start:[30,46],stage:[30,40]},get nocompanion(){return !!(BO.on||BO.dusk||BO.saf||BO.prep);},get nofollow(){return !!(BO.on||BO.dusk||BO.saf||BO.prep);},get nohatch(){return !!BO.saf;},onStep:()=>BO.stepped(),
  get fastTravel(){return flag('contest_done')?[30,43]:undefined;},
  open:HILL,rows:[
    'TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT',
    'TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT',
    'TTTT..T.ggggTTgg.....TT...^^^^^^^^^...T.T.......ssss....TTTT',
    'TTT...gggggggggggg....T.^^^^^^^^^^^^^..T.......sssssss...TTT',
    'TT..ggg===========g.....^^^^^^^^^^^^^.........========s...TT',
    'TT.gg==============g,...^^^^^^^^^^^^^........===========s.TT',
    'TTgg====,,,,,ggg===g,,..^^^^^^^^^^^^^.......====ssss=====sTT',
    'TTgg===,,,,,,gggg===,,,.^^^^^^^^^^^^^......====,,,ssss===sTT',
    'TTg===ggg,,,ggggg===,,..^^^^^^^^^^^^^.....s===,,,,sssss==sTT',
    'TTg===gggggggggggg==,.........==.........ss==ss,,ssssss===TT',
    'TTg==================.........==.........s===sss::::ssss==TT',
    'TTgg==================........==.........s===sss::::ssss==TT',
    'TTgg==gggggggggggg=====.=============..======ssssssssss===TT',
    'TTgg===,,,,gg,,,ggg=========================ss,s,ss,,,,===TT',
    'TT.g===,,,,,g,,,,gg=======....==...======.==ss,,,ss,,,===sTT',
    'TT..====,gggg,,,ggg====.....::S::::...======sss,sss,s====sTT',
    'TT..=======ggg========.,,:::~~S~~~~::.*==================TTT',
    'TT..=================,:::~~~~~S~~~~~~::*==================TT',
    'TT..==.gg=======g===.:~~~~~~~~S~~~~~~~~:.====...........==TT',
    'TT..==...........===:~~~~~~~~~S~~~~~~~~:.===............==TT',
    'TTT.==.,....**...==:~~~~~~~~~~S~~~~~~~~~:.==.............=TT',
    'TTT.==.,,,,*****.==:~~~~~~~~.....~~~~~~~:.==.."""""""""..=TT',
    'TT.===.,,,,******==:~~~~~~~.......~~~~~~:.==.."""""""""..=TT',
    'TT.===.,,,.**======:~~~~~~~~.....~~~~~~~:.==.."""""""""..=TT',
    'TT.==..,..=========.:~~~~~~~~~S~~~~~~~~:..==.."""""""""..=TT',
    'TT.===...======..==.::~~~~~~~~S~~~~~~~~:..==="""""""""""==TT',
    'TT..==..====.,...==..::~~~~~~~S~~~~~~~:...===="""""""""===TT',
    'TT..==.====***,,,===..::~~~~~~S~~~~~~::..===.."""""""""..=TT',
    'TT..======****,,,===****:::~~~S~~~~~::,..===.."""""""""..=TT',
    'TT**=====*****,,,,====**....::S:::::,,,====.......".....==TT',
    'TT**====******,,...=====.............=======.......==..===TT',
    'TT***==...***,,,....=====================.===......=======TT',
    'TT**.==....*........=====================================.TT',
    'TT**==========......==....****..*****..===.============..TTT',
    'TT**============...====...***....***...===....====.=====..TT',
    'TT..===.....===========..bbbbbbbbbbb...===..*....,...===..TT',
    'TT..==..***...==========.bbbbbbbbbbb..===..**.,,,,....===.TT',
    'TT,.==.*****,,.......===.bbbbbbbbbbb..===.****.,,,....===.TT',
    'TT,,==.*****,,,.......-----------------...****.........==.TT',
    'TT,,===.**,,,,,,,*...-------------------...............==.TT',
    'TT,,.==..*,,,,,,,,...-------------------...............==.TT',
    'TT,,.===..,,,,,,,,.==-------------------====...........==.TT',
    'TT,,.===........=====-------------------=======......====.TT',
    'TT,,..===...=========-------------------..=======..=====..TT',
    'TT,,..============....-----------------......==========...TT',
    'TTT....=======...........-----------...........======....TTT',
    'TT.T...................T.-----------..T..................TTT',
    'TTT...........TT.......T.-----------.T...T....TT........T.TT',
    'TTTTTTTTTTTTTTTTTTTTTTTTT-----------TTTTTTTTTTTTTTTTTTTTTTTT',
    'TTTTTTTTTTTTTTTTTTTTTTTTT...........TTTTTTTTTTTTTTTTTTTTTTTT',
  ],
  legend:{S:{t:'shallow',obj:'saf_stone'}},
  objects:[
    // the stage and the square in front of it
    ['saf_deck',25,35],['saf_stage',25,34],['saf_podium',29,35,{solid:false}],['saf_cup',34,36,{bare:true,lift:-2,if:()=>BO.dusk,solid:true}],
    ...strew('bench',[[23,40],[26,40],[33,40],[36,40],[23,42],[26,42],[33,42],[36,42]]),['lantern_post',22,38],['lantern_post',38,38],['lantern_post',24,46],['lantern_post',36,46],
    ['flowerbed',22,44],['flowerbed',37,44],['planter',34,44],['saf_hut',25,46,{label:'Tickets',talk:s=>hutTalk(s)}],['umbrella_table',33,46],['saf_turn',28,47],['saf_turn',32,47],['saf_bell',32,44,{label:'Look',text:()=>BO.bell?'It is still *humming*.':['*THE PARK BELL.* When it rings, everybody in the park is in a contest.','There is a rope. There is a sign on the rope. It says *NO, SAL*.']}],
    ...[[16,33],[40,19],[27,14],[38,12],[40,27],[43,39],[24,15]].slice(0,6).map(([x,y])=>['saf_speaker',x,y,{text:'A loudspeaker on a pole. If you listen closely, Mr. Bunting is *eating a cookie*.'}]),
    ['noticeboard',37,45,{text:['*PARK RULES.* 1. One jar. 2. One bug. 3. Walk near the shy ones. 4. Do not feed the duck.','*4b.* Do not feed the duck *your bug*.']}],
    // the pond
    ['saf_easel',31,5,{text:'The pond, in oils. The duck has been painted out, and has come back.'}],['saf_willow',28,22],['bench',31,21,{text:'A bench facing the water. *FOR OTTILIE, WHO ONLY CAME TO SIT.*'}],
    ...strew('lilypad',[[22,20],[24,23],[25,18],[26,26],[35,18],[36,21],[37,24],[34,26],[23,25],[33,19],[27,17],[38,20]]),...strew('lilyflower',[[23,21],[35,25],[34,17],[25,25],[37,19]]),
    ...strew('reeds',[[20,20],[21,26],[24,28],[36,28],[39,24],[38,17],[23,17],[33,28]]),...strew('cattail',[[21,19],[22,27],[37,27],[39,21],[25,16],[34,15]]),
    // the old woods
    ['saf_loghole',7,10],['saf_card',11,10,{label:'Read',text:['A card, wedged in the bark. It is *made* of bark.','*SORRY WE MISSED YOU.* We came to: *THE TOP.* You were: *FALLING.*','*We left your package with: THE GROUND.*']}],['saf_log',7,9],...strew('bigtree',[[8,5],[13,6],[6,14],[14,12],[1,17]]),...strew('pine',[[2,5],[2,8],[2,11],[17,3],[11,3],[6,3],[2,14],[20,4],[21,6],[18,18],[7,18],[12,19]]),
    ...strew('tree',[[4,2],[9,2],[15,2],[19,2],[11,14],[17,19]],{like:'forest'}),...strew('mushroom_m',[[7,7],[16,8],[10,13],[12,16]]),...strew('mushroom_s',[[17,8],[9,13],[3,16],[13,15]]),['fairyring',12,13],['stump',16,13],['stump',7,13],['log_mossy',9,18],...strew('rock',[[17,14],[6,8]]),
    // the lookout
    ['saf_steps',30,8],['telescope_field',28,3,{label:'Look',talk:s=>telescope(s)}],['bench',33,4],['saf_rail',25,3],['saf_rail',33,3],...strew('tulip',[[25,6],[26,6],[35,6],[34,6]]),['fruittree',26,5],['picketfence',25,4],['banner_bunting',28,7,{solid:false}],
    ...strew('fruittree',[[38,4],[41,5],[39,7],[42,8]]),['cart',36,6,{seed:1}],['crate',40,4],
    // the hot rocks
    ['saf_slab',46,6],['saf_slab',50,13],...strew('boulder',[[53,7],[45,13],[52,3],[56,14]]),...strew('cactus',[[48,12],[53,10],[45,10]]),...strew('cactus_flower',[[52,12],[47,3],[54,14],[51,6]]),...strew('rock',[[50,8],[46,11],[52,9]]),['palm',48,9],['palm',52,11],['dune_grass',47,10],['dune_grass',51,9],['bones',53,12],
    // the greenhouse
    ['saf_glass_in',45,20],['saf_glass',45,20],...strew('saf_jungle',[[46,21],[52,21],[46,27],[52,27],[49,21]]),...strew('palm',[[48,22],[53,23],[47,26]]),['birdbath',50,24,{text:'Sugar water, with a stone to stand on. Somebody here cares about butterflies.'}],...strew('bigflower',[[48,28],[52,25],[47,23],[54,26]]),...strew('flowerpot',[[51,28],[49,28]]),
    // the flower meadow
    ...[[7,23,3],[10,21,5],[13,23,2],[7,29,0],[10,30,1],[13,28,4],[15,31,3],[7,36,0],[10,37,5],[13,37,2],[16,38,1],[8,40,4],[12,41,3],[15,41,0],[11,24,0],[2,29,4],[2,37,2]].map(([x,y,c],i)=>['saf_drift',x,y,{c,seed:i}]),
    ...strew('sunflower',[[8,27],[9,27],[10,27],[11,27],[12,27]]),...strew('bigflower',[[13,23],[11,21],[7,37],[9,41],[2,32],[18,40],[15,23]]),...strew('tulip',[[3,29],[2,30],[3,33],[2,33],[17,40],[16,39],[10,41],[8,42]]),
    ['hive_skep',12,31],['scarecrow',14,38,{text:['A scarecrow in a straw hat. It has a number pinned to its shirt. *COMPETITOR 8.*','Nobody has had the heart to tell it.']}],['haystack',10,43],['umbrella_table',13,34],['fruittree',7,21],['fruittree',14,20],['tree',9,23],['tree',2,24],['tree',18,37],['bush',19,37],
    // the camp
    ['campfire',49,40,{text:'A campfire with six mugs around it. One has a crown drawn on.'}],['saf_tent',45,38,{c:'#a03878',k:'crown',text:['*HIS MAJESTY\'S SUMMER PALACE.*','The price tag is still on. It is from a toy shop.']}],['saf_tent',51,37,{c:'#48a048',k:'boot',text:'A tent that has been up mountains. It smells like soup and being right.'}],['saf_tent',45,44,{c:'#e0a030',k:'badge',text:['Every peg is at *forty-five degrees*. There is a laminated card about it.']}],['saf_tent',53,43,{c:'#8a6a44',k:'stache',text:['A tent with a doorbell.']}],
    ['log',48,42],['stump',51,40],['stump',47,40],['clothesline',50,46],['crate',48,38],['barrel',55,38],['tree',56,46],['tree',44,46],['tree',43,35],['bush',47,35],
    // round and about
    ...strew('tree',[[22,33],[38,33],[23,12],[37,14],[43,28],[42,21],[42,3],[44,2],[23,46],[37,46],[20,37],[40,37],[57,35]]),...strew('bush',[[23,33],[36,32],[24,8],[37,8],[43,29],[41,8]]),
    ['picketfence',24,45],['picketfence',36,45],
    sgn(16,14,'*THE OLD WOODS.* The giant tree fell in 1903. Walk right through it. Everybody does.'),sgn(24,30,'*LILY POND.* Watch out for the ninth stone. It isn\'t loose. It is just the ninth.'),sgn(32,11,'*THE LOOKOUT.* Free telescope. Look with your *eyes*, not with your sandwich.'),
    sgn(43,17,'*HOT ROCKS.* Warm from ten to six. Bugs with armor sunbathe here.'),sgn(43,24,'*THE GREENHOUSE.* Please close the door. Then please make sure nobody is on your *hat*.'),sgn(19,42,'*THE FLOWER MEADOW.* Bees have the right of way.'),sgn(41,44,'*COMPETITORS\' CAMP.* No bugs in the tents. This means you, Sal.'),
    ['pickup',12,22,{item:{id:'nectar',n:1,flag:'saf_p1'},if:'!saf_p1'}],['pickup',55,33,{item:{id:'honeynet',n:1,flag:'saf_p2'},if:'!saf_p2'}],['pickup',21,9,{item:{id:'growjelly',n:1,flag:'saf_p3'},if:'!saf_p3'}],
  ],
  npcs:[
    {id:'saf_duck',sprite:'kid1',name:'THE DUCK',x:33,y:20,dir:'left',move:'wander',range:2,if:()=>!BO.dusk,talk:s=>duck(s)},
    {id:'saf_paint',x:32,y:5,dir:'left',noturn:true,if:()=>!BO.dusk,talk:s=>painter(s)},
    {id:'saf_lost',x:3,y:26,dir:'right',if:()=>!BO.dusk&&!(BO.saf&&BO.saf.who.includes('saf_lost')),talk:async s=>{await s.say('saf_lost',flag('saf_lost1')?['The gift shop is *behind* me now, I think.','I like it in here, honestly. The bees know me.']:["Is this the way to the *gift shop?*","I've been asking since Tuesday."]);setFlag('saf_lost1');}},
    {id:'saf_steward2',sprite:'saf_steward',name:'MR. BUNTING',x:28,y:39,dir:'down',if:()=>!BO.dusk,talk:s=>stewardPark(s)},
  ],
  exits:[{x:29,y:48,w:3,h:1,dir:'down',to:'safarilodge',at:'terrace',run:s=>leavePark(s)}],
  wild:{n:5,if:()=>!BO.on&&!BO.dusk&&!BO.saf&&!BO.prep&&flag('contest_done'),get list(){const a=clamp(partyLevel()-2,22,46);return[['bee',10],['cricket',10],['ladybug',9],['monarch',3]].map(([i,w])=>[i,a,a+2,w]);}},
  onEnter:s=>parkEnter(s),update:w=>BO.tick(w),
  drawOver:(g,cx,cy,t)=>{for(let i=0;i<9;i++)flutter(g,50*16+8,25*16,t,i,54);BO.drawWorld(g,cx,cy,t);},
  lights:(glow,t)=>{if(BO.dusk||BO.on&&BO.k()>.6){glow(88+7*16,11*16,34,'#ffb060',.7);glow(50*16+8,25*16,90,'#c8fff0',.8);}},
});

// ═════════════ THE LODGE ═════════════
THEMES.saf_lodge=Object.assign({},THEMES.home,{floor:'#cf9a5c',floor2:'#e8d8b8',rug:'#3f8a58',wall:['#dce8c8','#7a5a3c'],ground:['wood','#cf9a5c']});delete THEMES.saf_lodge._r;
defObj('saf_doors',{w:2,h:1,solid:false,size:[44,46],light:{y:-20,r:60,c:'#fff4c8'},art(p){p.grect(2,2,40,44,WOOD);p.rect(5,5,34,41,'#a8e4f0');p.rect(5,24,34,14,'#8cd070');p.rect(5,38,34,8,'#e6c894');p.ell(12,22,6,5,'#5cb050');p.ell(31,21,7,6,'#5cb050');p.rect(30,26,2,4,'#8a5c38');p.rect(5,5,34,5,'#d4f4f8');for(const x of[20,22])p.rect(x,5,2,41,CREAM[3]);for(const y of[18,32])p.rect(5,y,34,1,CREAM[3]);p.rect(12,5,1,41,CREAM[2]);p.rect(31,5,1,41,CREAM[2]);p.rect(18,27,2,3,GOLD[3]);p.rect(24,27,2,3,GOLD[3]);p.rect(1,0,42,3,WOOD[4]);p.line(8,12,14,6,'#ffffff');p.outline();}});
defObj('saf_cushion',{w:1,h:1,flat:true,solid:false,variants:4,size:[18,16],art(p,o,v){const r=ramp(['#e8685c','#58a8d0','#f0b840','#8a68c0'][v]);p.ell(9,10,8,5,r[1]);p.ball(9,8,7.6,5,r);p.ell(9,8,2,1.2,r[1]);p.outline();}});
defMap('safarilodge',{
  name:'BUG-OFF LODGE',get nocompanion(){return !flag('contest_done');},theme:'saf_lodge',music:'shop',bg:'home',weather:'none',light:'day',start:[9,12],startDir:'up',gates:{door:[9,12],terrace:[9,3]},
  rows:[
    '####################',
    '####################',
    '#__________________#',
    '#__________________#',
    '#__________________#',
    '#____cccc__________#',
    '#____cccc__________#',
    '#____cccc__________#',
    '#__________________#',
    '#__________________#',
    '#__________________#',
    '#""""""____________#',
    '#""""""____________#',
    '#########cc#########',
  ],
  legend:{},
  objects:[
    ['saf_doors',9,1,{}],['window',3,1,{sun:true}],['saf_spotter',14,1,{label:'Read',talk:s=>cardTalk(s)}],['saf_season',7,3,{label:'Read',talk:s=>seasonTalk(s)}],['door_mat',9,12],['door_mat',9,2],['fireplace',1,2],['clock_wall',7,1],
    ['saf_win',4,1,{odd:'pigeon',c:'#d0d8c0',text:'*1974.* "A VERY LARGE MOTH." It is a pigeon.'}],['saf_win',5,1,{b:'orchid',c:'#c8e0c8',text:['*1987.* An ORCHID MANTIS. It turned out to be an orchid.','They let it count anyway.']}],['saf_win',6,1,{b:'stag',c:'#d8c8a0',text:'*1998.* D. PLUM, with a STAG BEETLE. She is smiling. It is not.'}],['saf_win',8,1,{odd:'duck',c:'#a8d8e8',text:['*1961.* A DUCK.','People complained. The duck was asked to leave. The duck kept the medal.']}],
    ['saf_win',11,1,{odd:'empty',c:'#c8c0b8',text:['*TEN YEARS AGO.* An empty frame.','A little card says: *NOT HELD.* Somebody has dusted it.']}],['saf_win',12,1,{odd:'jar',c:'#e8d0b8',text:['*2009.* "NOTHING, IN A JAR." By Mr. Pettibone.',"It got *four points*, for being very well kept."]}],
    ['saf_win',13,1,{b:'firefly',c:'#384870',text:()=>recs().wins?['The newest frame. A photo of *you*, mid-blink.']:"*LAST YEAR.* SCOUT TOMI, with a FIREFLY. He signed it. He signed the *wall*, too."}],
    ['saf_cup',6,6,{bee:()=>!flag('c5_bee_drama'),label:'Look',talk:s=>cupTalk(s)}],
    ['velvet_rope',5,8,{solid:false}],['velvet_rope',7,8,{solid:false}],
    ['saf_book',12,4,{id:'saf_book',label:'Read',talk:s=>bookTalk(s)}],['saf_board',15,2,{label:'Read',talk:async s=>{await s.scene('saf_wall');}}],
    ['desk_reception',12,8,{label:'Talk',talk:s=>steward(s)}],['plant_pot',18,2],['plant_pot',18,12],
    ['shelf_shop',1,9,{seed:1}],['shelf_shop',3,9,{seed:0}],['counter',4,11],['counter',5,11],['cash_register',6,11,{solid:true}],['gift_rack',1,12],
    ['sofa_corp',1,5],['table_round',2,6,{seed:1}],
    ...strew('saf_cushion',[[16,10],[17,11],[16,12],[17,9],[15,12]]),['saf_buffet',12,11,{text:['*BUFFET. FOR TEAMS ONLY.*','Somebody is *in* the jelly. They look comfortable.']}],['bug_hotel',17,5,{label:'Hotel',talk:async s=>{await s.scene('hotel');}}],
  ],
  npcs:[
    {id:'saf_steward',x:13,y:7,dir:'down',noturn:true,talk:s=>steward(s)},
    {id:'saf_shop',x:4,y:10,dir:'down',noturn:true,talk:s=>kitShop(s)},
    {id:'saf_dora',x:2,y:4,dir:'down',talk:s=>dora(s)},{id:'saf_ollie',x:3,y:4,dir:'down',move:'look',talk:s=>ollie(s)},
    ...LOBBY.map(([id,x,y,dir])=>({id,x,y,dir,if:()=>inLobby(id),talk:s=>lobby(s,id)})),
  ],
  exits:[{x:9,y:13,w:2,h:1,fixed:true,dir:'down',to:'hivemeadow',at:'park'},{x:9,y:1,w:2,h:1,to:'safaripark',at:'start',run:s=>toPark(s)}],
  onEnter:s=>lodgeEnter(s),update:w=>lodgeTick(w),
});
// ═════════════ WHAT HAPPENS ═════════════
const ORD=n=>n+(['th','st','nd','rd'][n]||'th'),ORDW=['','first','second','third','fourth','fifth','sixth','seventh'];
const fastT=()=>Test.on&&Test.fast;
const nextTheme=()=>TH[recs().n%TH.length];

/** You reached a bug */
async function meet(s,e){
  const V=BO.saf;if(!BO.on&&!V||e.gone||e.held==='you'||Script.running>1)return;const p=World.player;p.dir=dirTo(p.x,p.y,e.x,e.y)||p.dir;const rival=e.held;
  if(e.hide){e.hide=false;e.hidden=false;Sfx('rustle');World.burst(e.px+8,e.py+10,'leaf',8,{c:'#2c8444'});markSeenOnce(e.b.id);await s.wait(14);}
  if(BO.nets<=0&&!BO.freeNets()){e.skip=BO.t+200;BO.news('Out of nets! Enjoy the view.');return;}
  if(rival&&e.prize){e.skip=BO.t+50;if(!e.told||BO.t-e.told>240){e.told=BO.t;BO.bub(rival,'Shh! *Mine!* ...Almost.',90);}return;}// the golden one: whoever got there first has a go, and you wait for it to go wrong
  if(rival){rival.tgt=null;rival.act=null;rival.st='think';rival.wait=120;}e.held='you';BO.tip=0;
  if(rival)BO.bub(rival,{sal:'I was ARRESTING that!',pip:'HEY! ...HI!',tomi:'No cutting in line!',margo:'Hey! Sneaky!',pettibone:'Oh my!',jesse:'Rude.'}[rival.rid]||'Hey!',120);
  e.emote={k:'!',t:20};await s.wait(10);BO.met=(BO.met||0)+1;
  const learn=V&&V.qual&&V.got.length===0&&!BO.bell,know=V&&!V.qual&&!e.prize?Math.min(3,BO.shy(e.b.id)):0,r=await s.scene('saf_net',{e,b:e.b,hab:e.hab,ran:p.run,help:learn?m=>m.drops===3&&m.calm<70?'*NECTAR* first. A calm bug stays put.':m.near<1?'Now *CREEP*. Closer is easier.':'Good. *NET!* Press when the ring meets the bug.':undefined,practice:0,calm:e.lucky?94:e.prize?puffed(e).calm:V&&V.qual?62+rnd(8):know?56-SP[e.b.id][3]*20+know*12:undefined,know,first:know?'It *remembers* you. It is less *surprised*.':e.prize?puffed(e).say:e.b.id==='potato'?undefined:e.lucky?'It has been following you. It *likes* you.':!flag('contest_done')&&BO.met===1?'*NECTAR* calms it. *CREEP* gets you closer.':undefined});
  e.held=null;if(r.r==='left'){e.skip=BO.t+170;e.wait=50;return;}
  e.by=r.r==='caught'?'you':'';if(V){if(r.r==='caught'){BO.tally('you',e);BO.drop(e);}else BO.lose(e,'you');}else BO.drop(e);if(rival&&r.r!=='caught')BO.bub(rival,'Now look what you did.',90);
  if(r.r!=='caught'){World.burst(e.px+8,e.py+8,'leaf',6);if(BO.nets===0)BO.news('That was the last net.');return;}
  if(V)return keepIt(s,r.b);
  BO.caught++;await jarIt(s,r.b);
}
async function jarIt(s,b){
  if(b.id==='potato'){await s.read(['It is a *potato*.','Somebody has painted *stripes* on it.','The paint is still wet.']);}
  if(!BO.jar){BO.jar=b;BO.news(`${nameOf(b)} is in the jar.`);}
  else if(await s.scene('saf_keep',{a:BO.jar,b})==='b')BO.jar=b;
  if(BO.jar===b&&b.id==='potato'){const S=BO.riv.find(e=>e.rid==='sal');if(S)BO.bub(S,'I have NEVER seen that potato.',150);}
}
const TALKR={pip:["CAN'T TALK! BUGS!","I've got a STRATEGY! It's RUNNING!"],margo:['Shh. There\'s something in that bush the size of a *badger*.','It\'s a badger.'],sal:["This isn't glue. It's *royal jelly*. For. Wings.",'Look! Over there! A distraction!'],tomi:['No helping. *Rule two*.','I will say this. *Walk*. Do not run.'],pettibone:['I have seen nineteen bugs, dear {name}. All of them *charming*. None of them *rare*.','I can wait. I once waited eleven years for a *stamp*.'],jesse:["I'm not telling you where the good one is. It's by the *water*.",'You still stick your tongue out when you sneak. I mean. *Everybody* does.']};
async function rivalTalk(s,e){const p=World.player;e.dir=OPP[p.dir];e.wait=40;const L=[...(e.rid==='jesse'&&!flag('contest_done')?['*Bees* have stripes. Flower meadow, *west* side of the park. ...Why am I *helping* you?']:[]),...(TALKR[e.rid]||WHO[e.rid].idle)];e.tk=(e.tk||0)+1;await s.say(e.rid,L[(e.tk-1)%L.length]);
  if(e.rid==='jesse'&&!e.tip&&BO.on){e.tip=1;const b=[...BO.bugs].filter(b=>!b.held&&!b.hide).sort((a,b)=>est(b.b)-est(a.b))[0];if(b){b.hx=b.x;b.life=Math.max(b.life,2400);BO.news(`Jesse nods at ${NAMES[b.hab]}`,'jesse');}}}

// ═════════════ ON SAFARI ═════════════
/** It is yours. One line, no fuss */
async function keepIt(s,b){const V=BO.saf,g=newBug(b.id,b.lv,{gold:!!b.gold}),where=gainBug(g),S=stamps(),fresh=CARDH[b.id]&&!S.st[b.id],go=Object.assign({},flag('saf_go'));go.got=(go.got||0)+1;setFlag('saf_go',go);
  if(V.qual)setFlag('saf_qn',(flag('saf_qn')||0)+1);V.got.push(Object.assign({},b,{fresh:!!fresh,where}));BO.caught++;
  const nm=(b.gold?'GOLDEN ':'')+nameOf(b);if(!V.bell)BO.news(where==='party'?`${nm} joins your *team*`:`${nm} checks in at the *BUG HOTEL*`);// with the bell on, that line belongs to the scores
  if(fresh){S.st[b.id]=1;setFlag('saf_sp',S);const n=CARD.filter(id=>S.st[id]).length;if(!V.bell)BO.news(`New stamp! *${n}* of ${CARD.length}`);Sfx('stamp');}
  if(b.gold)BO.big={s:'GOLDEN!',sub:'It is yours to keep.'};
  if(V.qual&&!BO.bell){const J=BO.riv.find(e=>e.rid==='jesse');if(J)BO.bub(J,V.got.length===1?'One.':'Show-off.',110);}
  if(V.qual&&!V.bell&&V.got.length===1){s.sfx('ding');await loud(s,'*Ahem.* Number *thirty-one* has a bug! *One* more, please. Any bug. They\'re all over the park.');}}
/** The golden bug of the day can wander in without a ticket. On safari nobody fights it: it is netted like the rest, and it waits if you miss */
async function goldenGuest(s,e,id){const V=BO.saf;if(!SP[id])return'ran';if(V.bell||BO.nets<=0){BO.news(V.bell?'It can wait. The *bell* can\'t.':'Out of nets! Enjoy the view.');return null;}
  const b=mkBug(id,{gold:true,sz:.85,cond:5}),r=await s.scene('saf_net',{e:{b,hab:'glass',x:e.x,y:e.y,rare:true},b,hab:'glass',ran:World.player.run,practice:0,calm:46,first:'It has *no* ticket. It is not sorry.'});
  if(r.r!=='caught')return'ran';await keepIt(s,r.b);return'caught';}
{const mk=World.mk;World.mk=function(o){const r=mk.call(this,o),d=r.def;if(r.id==='po_gold'&&d&&typeof d.talk==='function')r.def=Object.assign({},d,{talk:async(s,e)=>{if(!BO.saf)return d.talk(s,e);const t=Object.create(s);t.wild=async id=>{const k=await goldenGuest(s,e,id);if(k===null)throw new ScriptAbort();return k;};return d.talk(t,e);}});return r;};}
/** People have things to do */
const TALKV={pip:["I CAUGHT ONE! Then I caught ANOTHER ONE! Then I fell in the POND!","If you stand very still they come to you. I've never TRIED it."],margo:['No clock, no judge, no *Sal* shouting. This is the life, kid.','I let the small ones go. They\'ve got *growing* to do.'],sal:['I am on *vacation*. Kings get four a year. I have had eleven.','These are not wild. They are *visiting* me.'],
  tomi:['Safari badge needs *ten* bugs, a sketch, and a signature. Can you sign? Not like *that*.','I walk on the *outside* of my feet. Page thirty.'],pettibone:['I came for one *particular* moth. It came too. It left first.','Do you ever just look at one and forget the *net?* ...No? No. Me neither.'],jesse:['I\'m not racing you.','...I\'m racing you a *little*.'],
  saf_lost:['I bought a ticket so they\'d have to *look* for me.','A bug got in my hat. It seems to know where we\'re *going*.'],saf_dora:['I\'ve had more nets than *hips*, dear. And I\'ve had four hips.','Ollie does the running. I do the *catching*.'],saf_ollie:['I\'ve got THREE. They\'re all called STEVE.','Dora says if you eat one it doesn\'t COUNT.'],
  barb:['Clyde\'s got the thermos. If you see Clyde, tell him he\'s *lost*.','I caught a water beetle with my *hat*, sugar. It\'s his hat now.'],clyde:['Mm.','Bug on your shoulder. ...Gone now.'],iris:['(whisper. they can hear us thinking)','(the slug and I are taking turns)'],nora:['August stayed with the hives. He told me to tell you *jello*. He means *hello*.','You can tell a lot from how a bug *leaves*.'],zara:['You walk like a *parade*. Heel first.','Nothing here has tried to eat me. I find that *rude*.'],
  winks:['I used to have a van for this.','Ask it *first*. That\'s what I do now. Most of them say yes.'],elrey:['HÉRCULES CAUGHT A BUTTERFLY. HÉRCULES *APOLOGIZED*.','THE LADYBUG WON. *TWO FALLS*.'],fern:['Hold it by the *middle*. Same as everybody.','No bites? No stings? I brought *bandages*. I always bring bandages.'],doc:['I have a ticket, a stamp *and* a receipt. This is the best day of my life.','It would not sign for itself. I *respect* that.'],felix:['Six legs. THREE at a time. I could watch it all DAY!','I lost my net. I have been using *enthusiasm*.']};
async function visitorTalk(s,e){if(Script.running>1)return;const p=World.player,on=BO.bugs.find(b=>b.x===e.x&&b.y===e.y&&!b.hide&&!b.gone&&!(b.skip>BO.t));if(on)return meet(s,on);// standing on a bug: you meant the bug
  if(BO.bell){BO.bub(e,pick(['Can\'t talk! *Bell!*','After the *bell!*','Busy! *Busy!*']),80);return;}// nobody stops for a chat with the clock running
  e.dir=OPP[p.dir];e.wait=Math.max(e.wait,40);if(e.rid==='jesse'&&BO.saf&&BO.saf.qual)return s.say('jesse',twoBugs());const L=TALKV[e.rid]||WHO[e.rid].idle;e.tk=(e.tk||0)+1;
  if(e.last&&e.tk===3){await s.say(e.rid,`I've got ${an(nameOf(e.last),1)}. *${cmOf(e.last)}*. Do *not* ask to hold it.`);return;}
  await s.say(e.rid,L[(e.tk-1)%L.length]);}
const loud=(s,t)=>{BO.loud=240;return s.say('saf_loud',t);};
/** Jesse on the two bugs: at the lodge it starts with a ticket, in the park with a net */
const twoBugs=()=>{const n=flag('saf_qn')||0;return BO.saf||flag('saf_on')?n>1?'That\'s *two!* Now listen for the *bell*.':n?['One down. *One* to go. Any bug.','Walk right *into* it and swing.']:['You\'re in! Catch *two* bugs. Any two. They\'re all over the park.','Walk right *into* one and swing.']:n>1?'That\'s *two!* Go tell *Bunting*. He\'s at the desk.':n?'One bug down, *one* to go. Ask *Bunting* to let you back out. He\'s at the desk.':['Ask *Bunting* for a ticket, at the desk. Then catch two bugs in the park. *Any* two.','I\'ll race you. ...I won\'t. I might.'];};

// ── the bell ──
function nextBell(){const S=stamps(),K=Object.keys(BELLS).filter(k=>k!==S.last),m=Math.min(...K.map(k=>S.by[k]||0));return pick(K.filter(k=>(S.by[k]||0)<=m));}
async function ringBell(s){const V=BO.saf,first=!flag('saf_b1'),kind=V.kind||(V.qual?'three':nextBell()),K=BELLS[kind];V.belled=true;setFlag('saf_b1');const go=Object.assign({},flag('saf_go'));go.belled=1;setFlag('saf_go',go);World.path=null;
  BO.ring=150;BO.loud=300;s.sfx('bell');BO.big={s:'DING! DING!'};for(const e of BO.riv){e.emote={k:'!',t:50};e.bub=null;}if(!fastT()){await s.wait(34);s.sfx('bell');await s.wait(44);}BO.big=null;
  if(first)await loud(s,[V.qual?'That\'s *two!* You\'re in. And that noise is the *bell*.':'That noise is the *bell*.','When it rings, the whole park is in a *contest*. It says so on the back of the ticket.']);
  await loud(s,`*${K.name}!* ${K.line}`);
  BO.setBell(kind);if(!fastT())for(const n of['3','2','1']){s.sfx('count');BO.big={s:n};await s.wait(34);}
  V.bell.live=true;BO.tip=0;BO.big={s:'GO!'};s.sfx('horn');s.mapMusic();}
const WINSAY={pip:'I WON! I WON! I HAVEN\'T EVEN STOPPED RUNNING!',margo:'HA! Good clean fun.',sal:'The crown *provides*.',tomi:'I *planned* this. In March.',pettibone:'Goodness. Was that *me?*',jesse:'You\'ll get the next one.',saf_lost:'Did I? Does it come with a *map?*',saf_dora:'Hundred and *five*, thank you.',saf_ollie:'I BEAT EVERYBODY! I\'M FIVE!',clyde:'Mm!',iris:'(yay)',elrey:'HÉRCULES *BOWS*.'};
async function bellEnd(s){const V=BO.saf,B=V&&V.bell;if(!B)return;const fast=fastT();if(!B.over){B.over=true;s.sfx('horn');BO.big={s:'TIME!'};}
  const L=BO.standings(),me=L.find(r=>r.who==='you'),prize=PRIZE[V.cup][Math.min(3,me.place-1)],S=stamps();
  // written down before anybody is told, so closing the game here can neither lose the prize nor pay it twice
  S.bells++;if(me.place===1){S.won++;S.streak=(S.streak||0)+1;}else S.streak=0;S.lost=me.place===L.length?(S.lost||0)+1:0;S.last=B.kind;S.by=Object.assign({},S.by,{[B.kind]:(S.by[B.kind]||0)+1});setFlag('saf_sp',S);setFlag('saf_bl',{id:prize[0],n:prize[1]});if(currentSlot!==null&&!Test.on)Save.write();
  if(!fast)await s.wait(56);if(B.gold&&!B.gold.gone){World.burst(B.gold.px+8,B.gold.py+8,'star',14,{c:'#ffe860'});BO.drop(B.gold);}World.objs=World.objs.filter(o=>o!==B.obj);V.place=me.place;V.of=L.length;V.kindWas=B.kind;
  const nw=Reveal.isNew(prize[0]);addItem(prize[0],prize[1]);setFlag('saf_bl',0);{const none=!(L[0].v>0),from=me.place===1||none?L.find(r=>r.who!=='you').who:L[0].who,say=(none?'...Want to go *again?*':me.place===1?pick(WHO[from].lost):WINSAY[from]||'Well! Look at that.').replace(/\*/g,'');await s.scene('saf_rank',{rows:L,kind:B.kind,me,prize,from,say,gold:B.by==='you'&&B.kind==='gold'});if(nw)await Reveal.first(...prize);}
  V.bell=null;for(const e of BO.riv){if(e.tgt&&e.tgt.held===e)e.tgt.held=null;e.tgt=null;e.path=null;e.act=null;e.st='think';e.wait=rint(60,220);e.skill=clamp(e.r.skill+CUPS[V.cup].skill-.1,.16,.9);}
  s.mapMusic();{const e=BO.riv.find(e=>e.rid===L[0].who);if(e){e.vz=2.4;e.z=.1;}}
  if(!V.qual&&V.steps>0&&BO.nets>0)BO.news(`Back to it! *${V.steps}* steps and *${BO.nets}* nets left`,'saf_loud');
  if(V.qual)return goHome(s);}// that was all the first visit was for

// ── in, and out again ──
async function goSafari(s,cup,o={}){
  await s.fadeOut(14);s.sfx('door');BO.sweep();BO.G=G;BO.prep=true;BO.newVisit(cup,o);setFlag('saf_on','safari');setFlag('saf_go',{cup,qual:!!o.qual,got:0});setFlag('noTravel',1);
  await s.warp('safaripark',30,45,'up','none');BO.openPark();BO.prep=false;BO.turn=40;World.snapCam();await s.fadeIn(14);s.sfx('ding');
  const Q=BO.saf.season;BO.big=o.qual?{s:'SAFARI!',sub:'Two bugs. Any two.'}:{s:'SAFARI!',sub:`Today: ${Q.name} ${WHERE[Q.h]}`};BO.loud=150;const e=BO.riv[0];if(e)BO.line(e,'idle');}// on the first one nobody says a word until you have a bug
const BYE={steps:['*Ahem.* Your ticket is out of *steps*. Please stop walking. We will come *get* you.','*Ahem.* That was your last *step*. It was a good one. Everybody *saw*.'],nets:['*Ahem.* That was the last *net*. Please do not use your *hat*.','*Ahem.* Out of *nets*. The bugs would like to thank you for *coming*.'],gate:['*Ahem.* One guest is leaving *early*. Big plans, I bet.']};
async function goHome(s,why){const V=BO.saf;if(!V)return;why=typeof why==='string'?why:V.steps<=0?'steps':'nets';if(why==='gate'&&asNew(flag('saf_go')||{net:1}))return turnBack(s,V);const S=stamps(),fresh=V.got.filter(b=>b.fresh).length;
  if(!V.qual){S.n++;S.dry=fresh?0:(S.dry||0)+1;S.total=(S.total||0)+V.got.length;setFlag('saf_sp',S);}else setFlag('saf_qual');setFlag('saf_on',0);setFlag('saf_go',0);setFlag('noTravel',0);
  s.sfx('ding');await loud(s,V.qual?`*Ahem.* Number *thirty-one* to the lodge, please. You are now a *competitor*.`:pick(BYE[why]));
  await s.fadeOut(16);BO.wipe();BO.big=null;
  if(!V.qual){const q=s.scene('saf_sum',{got:V.got,cup:V.cup,fresh,place:V.place,team:V.got.filter(b=>b.where==='party').length,hotel:V.got.filter(b=>b.where!=='party').length,stamps:CARD.filter(id=>S.st[id]).length});await s.fadeIn(12);await q;await s.fadeOut(12);}
  await s.warp('safarilodge',12,10,'up','none');World.banner=null;World.refresh();await s.fadeIn(16);
  if(V.qual)return qualified(s,V);
  if(await rewards(s))return;
  await s.say('saf_steward',V.got.length?pick([`*${V.got.length}* of them! Please wipe their *feet*.`,V.got.some(b=>b.gold)?'Is that one *gold?* I need to sit down. I *am* sitting down.':'Beautiful. Come again. It\'ll be *different* bugs by then. Same duck.',`Next time it's *${season().name}*. Next time is whenever you *like*.`]):'Not one? The bugs are *thrilled*. They never win anything.');}
/** Out of the gate again before anything had happened: the ticket is as good as new */
async function turnBack(s,V){ticketBack(V.cup);setFlag('saf_on',0);setFlag('saf_go',0);setFlag('noTravel',0);await s.fadeOut(16);BO.wipe();BO.big=null;await s.warp('safarilodge',12,10,'up','none');World.banner=null;World.refresh();await s.fadeIn(16);await s.say('saf_steward','Back already? You hardly even *bent* the ticket. Keep it. It\'s still good.');}
/** Anything the Spotter's Card owes you */
async function rewards(s){const L=rewardsDue();for(const r of L){setFlag('saf_rw'+REWARDS.indexOf(r));await s.say('saf_steward',typeof r.say==='function'?r.say(CARD.filter(id=>stamps().st[id]).length):r.say);await r.give(s);}return L.length>0;}
/** The game was closed on safari. The bugs you had are yours. The ticket was good for one go */
async function wakeSafari(s){const go=flag('saf_go')||{},bl=flag('saf_bl'),cup=TICK[go.cup]?go.cup:'sprout';await s.fadeOut(1);BO.wipe();setFlag('saf_on',0);setFlag('noTravel',0);setFlag('saf_go',0);if(bl){addItem(bl.id,bl.n);setFlag('saf_bl',0);}
  await s.warp('safarilodge',12,10,'up','none');World.banner=null;World.refresh();await s.fadeIn(20);
  if(go.qual){const n=flag('saf_qn')||0;await s.say('saf_steward',['There you are! You nodded off in the *lawn chair*. We put a hat on you.',n>=2?'You had *two bugs* in your lap. So you\'re *qualified!*':n?'One bug so far. It saved your *seat*.':'No bugs yet. They were very *quiet* about it.']);
    if(n>=2){setFlag('saf_qual');return brief(s,true);}const k=await s.choose('saf_steward','Back out for the rest?',['Yes, back out','In a minute'],{cancel:1});if(k===0)await qualify(s);return;}
  if(go.got||go.belled){const S=stamps();S.n++;setFlag('saf_sp',S);await s.say('saf_steward',['There you are! You nodded off in the *lawn chair*. We put a hat on you.',go.got?`${go.got===1?'Your bug is':`Your *${go.got}* bugs are`} safe with *you*. The ticket\'s used up, though. It fell asleep *too*.`:'The ticket\'s used up, though. It fell asleep *too*.']);await rewards(s);}
  else{ticketBack(cup);await s.say('saf_steward',['There you are! You nodded off in the *lawn chair*.','Not *one* bug yet, so I haven\'t *torn* the ticket. It\'s still good.']);}
  const k=await s.choose('saf_steward','Out again?',[askTicket(),'In a minute'],{cancel:1});if(k===0)await buySafari(s);}
const freeFor=c=>((flag('saf_tk')||{})[c]||0)>0;
const openTickets=()=>['kings','silver','sprout'].filter(k=>TICK[k].if());
const askTicket=()=>{const L=openTickets();return L.some(freeFor)?'Safari (free ticket)':L.length>1?'Safari':`Safari (${TICK.sprout.price} coins)`;};
/** Any ticket, from wherever Mr. Bunting is standing */
async function buySafari(s){const L=openTickets().sort((a,b)=>freeFor(b)-freeFor(a));let cup=L[0];
  if(L.length>1){const k=await s.choose('saf_steward',`Today: *${season().name}* ${WHERE[season().h]}. Which ticket?`,[...L.map(c=>`${TICK[c].name.replace(' TICKET','')}: ${freeFor(c)?'free!':TICK[c].price}`),'Not now'],{cancel:L.length});if(k>=L.length)return false;cup=L[k];}
  const free=freeFor(cup),T=TICK[cup];if(!free&&G.money<T.price){await s.say('saf_steward',[`It's *${T.price} coins*, and you have ${G.money}. I can\'t. The *duck* does the accounts.`]);return false;}
  if(free){const t=Object.assign({},flag('saf_tk'));t[cup]--;setFlag('saf_tk',t);}else{G.money-=T.price;Sfx('coin');UI.toast(`-${T.price} coins`);}
  if(!flag('saf_i1')){setFlag('saf_i1');await s.say('saf_steward',[`*${{180:'A hundred and eighty',200:'Two hundred',220:'Two hundred and twenty'}[T.steps]} steps* and *${{10:'ten',11:'eleven',12:'twelve'}[T.nets]} nets*. No clock. Everything you catch is *yours*.`,'If the *bell* rings, it\'s a contest. The *card* on the wall keeps track of your stamps.']);}
  else if(cup!=='sprout'&&!flag('saf_i'+cup)){setFlag('saf_i'+cup);await s.say('saf_steward',T.say);}
  else await s.say('saf_steward',pick(['Off you go. If you get lost, ask Mr. Lowe. Then do the *opposite*.','One ticket. Don\'t *fold* it. It sulks.','Watch out for the duck. The duck asked me to say *watch out for the duck*.']));
  await goSafari(s,cup);return true;}

// ── chapter 5: two bugs before you may compete ──
async function qualify(s){const n=flag('saf_qn')||0;if(n>=2){setFlag('saf_qual');return brief(s,true);}
  if(!flag('saf_q1')){setFlag('saf_q1');await s.say('saf_steward',['To *compete*, you have to *qualify*. That means a *safari*.','It costs *six hundred coins*, but not for you. I put it on the buffet bill. You\'re down as a *pie*.','Now go catch *two bugs*. Any two, anywhere in the park. You keep them.','Walk right *into* a bug and swing your net.']);}
  else await s.say('saf_steward',n?'One down, *one* to go. Any bug in the park. Walk into it and net it. Back out you go.':'Catch two bugs. *Any* two, anywhere in the park. Walk into one and net it. The *pie* is still paying.');
  await goSafari(s,'sprout',{qual:true});for(let i=0;i<n;i++)BO.saf.got.push({id:'ladybug',old:1,sz:.5,cond:5,lv:20});}
async function qualified(s,V){await s.say('saf_steward',V.place===1?'*Qualified!* And you won the *bell*. Keith is pretending she didn\'t see.':'*Qualified!* '+(V.place?`And *${ORDW[V.place]}* in the bell. `:'')+'I\'ll go get your jar.');return brief(s,true);}

// ── the board and the card ──
async function seasonTalk(s){const Q=season(),R=rarities(bestTicket());await s.read([`*TODAY IN THE PARK:* ${Q.name}, ${WHERE[Q.h]}.`,R[0]?`Under it, in smaller chalk: *"Saw something ODD ${WHERE[CARDH[R[0]]]}. Had no pencil."*`:'Under it, in smaller chalk: *"Duck: present."*']);}
async function cardTalk(s){if(!flag('saf_c1')){setFlag('saf_c1');await s.read(['*THE SPOTTER\'S CARD.* Every kind of bug in the park.','Catch one on *safari* and it gets a *stamp*. There are *prizes*.','Somebody has written *"ARE THERE?"* Somebody else has written *"YES"*.']);}await s.scene('saf_spot');await rewards(s);}
async function hutTalk(s){if(BO.saf||BO.on)return stewardPark(s);if(!flag('saf_h1')){setFlag('saf_h1');s.sfx('honk');await s.read(['There is a duck in the ticket office. It is looking at the *cash register*.']);await s.say('saf_steward',['Here! I\'m here. I *ran*.','It doesn\'t work here. We\'ve *told* it.']);}return stewardPark(s);}

// ═════════════ THINGS TO WEAR ═════════════
Object.assign(GEAR.hat,{saf_spotter:{name:"SPOTTER'S HAT",perk:'catch',perkText:'Easier catches. They think you are a hedge'},saf_duck:{name:'THE DUCK HAT',perk:'golden',perkText:'More golden bugs. It has connections'}});
Object.assign(Chars.looks.hat,{saf_spotter:{hat:'bucket',hatC:'#6f9a4c',hatC2:'#8a5a34'},saf_duck:{}});
{const W=Scenes.defs.wardrobe;if(W&&W.HINTS)Object.assign(W.HINTS,{saf_spotter:'For people with thirty stamps.',saf_duck:'For a full Spotter\'s Card.'});}
{// A duck on your head, or half a hedge. Drawn over the finished person, in every size they come in
  const on=g=>{const h=((g||(typeof G!=='undefined'&&G.gear)||{}).hat);return h==='saf_duck'||h==='saf_spotter'?h:null;};
  const LF=['#3f7f3c','#58a048','#86c860'];
  const small=(h,dir)=>pic('hat'+h+dir,20,18,p=>{if(h==='saf_duck'){const w=ramp('#fbf4e4'),y=ramp('#f0a030');if(dir==='down'||dir==='up'){p.ball(10,12,5.6,3.8,w);p.ball(10,6,3,3,w);if(dir==='down'){p.rect(8,7,4,2,y[3]);p.rect(8,8,4,1,y[1]);p.set(8,5,'#1c1420');p.set(11,5,'#1c1420');p.rect(9,10,2,1,'#d8a838');p.set(9,11,'#f0c030');}else{p.poly([[8,14],[12,14],[10,17]],w[1]);}}
      else{p.ball(11,12,5.6,3.6,w);p.poly([[14,10],[18,7],[17,13]],w[3]);p.ball(6,6,3,3,w);p.rect(1,6,3,2,y[3]);p.rect(1,7,3,1,y[1]);p.set(5,5,'#1c1420');p.curve(9,11,12,14,15,11,w[1]);p.rect(7,9,3,1,'#d8a838');}}
    else{for(const[x,y,c]of[[4,12,1],[7,9,2],[10,8,1],[13,9,2],[16,12,0],[10,12,0],[6,12,2],[14,13,1]]){p.ell(x,y,2.2,1.4,LF[c]);p.set(x,y-1,LF[2]);}p.line(12,8,15,3,LF[0]);p.ell(15,3,1.8,1.4,LF[2]);p.ell(5,7,1.6,1.4,LF[1]);if(dir!=='up'){p.ball(9,11,1.7,1.5,ramp('#e0402f'));p.set(9,11,'#1c1420');}}
    p.outline();});
  const f=Chars.draw;Chars.draw=function(g,id,x,y,dir='down',fr=0,o={}){f.call(Chars,g,id,x,y,dir,fr,o);const h=id==='player'&&on(o.gear);if(!h)return;const im=small(h,dir==='right'?'left':dir),b=fr?1:0,px=Math.round(x)-10,py=Math.round(y)-(h==='saf_duck'?37:36)+b;if(dir==='right'){g.save();g.translate(Math.round(x)*2,0);g.scale(-1,1);g.drawImage(im,px,py);g.restore();}else g.drawImage(im,px,py);};
  const big=new Map(),over=(k,im,h,x,y,s,dir)=>{let c=big.get(k);if(c&&c.of===im)return c.im;const q=makeCanvas(im.width,im.height),g=q.getContext('2d');g.imageSmoothingEnabled=false;g.drawImage(im,0,0);if(h==='saf_duck'){if(dir==='up')g.drawImage(small(h,'up'),x-2*s,y-2*s,20*s,18*s);else if(k.startsWith('portrait'))g.drawImage(duckPic(0),im.width*.25,0,im.width*.44,im.width*.4);else g.drawImage(duckPic(0),x-3*s,y-3*s,22*s,20*s);}else g.drawImage(small(h,dir||'down'),x-2*s,y-1*s,20*s,18*s);if(big.size>60)big.clear();big.set(k,{of:im,im:q});return q;};
  for(const[k,x,y,s,d]of[['portrait',19,-6,2.2],['battler',19,-3,1.5],['battlerBack',14,-4,1.8,'up'],['preview',14,-2,1.5]]){const f=Chars[k];if(!f)continue;Chars[k]=function(...a){const im=f.apply(Chars,a),h=k==='preview'?on(a[0]):(a[0]===undefined||a[0]==='player')&&on(a[1]&&a[1].gear);if(!h||!im)return im;const o=a[1]||{};return over(k+h+(k==='preview'?'':(o.mood||'')+(o.talk?'t':'')+(o.blink?'b':'')),im,h,x,y,s,d);};}
}

// ── the lodge before, after, and between ──
const CHAT={
  pip:[["I'VE BEEN HERE SINCE SIX!","IN THE MORNING!"],["I'm going to catch the FIRST thing I see! And then the SECOND thing!"],['WAS THAT THE BEST DAY OR WHAT?!']],
  margo:[['Ha! Knew you\'d show up, kid.','Rules are simple. Big bug, big points. Big *bug*, kid.'],["I had a rhino beetle once. Biggest thing you ever saw. Paid its own bus fare."],['Good net arm, kid. We\'ll make you a *warden* yet.']],
  sal:[['I am *not* poking the bee.','The bee is poking *me*.'],["If anybody asks, I have never owned a can of *paint*."],['A king does not *lose*. A king lets others have a *turn*.']],
  tomi:[['LAST YEAR\'S WINNER. That\'s me. That\'s my photo.','And that\'s my signature. And that. And the wall.'],['I have a laminated map, a spare laminated map, and a *laminator*.'],['There is no badge for second. I wrote them a *letter*.']],
  pettibone:[['In 2009 I entered *nothing at all*. I could not find anything rare enough.','*Four points*. People still bring it up.'],['The duck\'s frame is crooked. I have straightened it nine times today. I think it *moves*.'],['I will need a bigger wing. For the museum, I mean. Not the moth.']],
  jesse:[['...'],["They haven't changed the carpet."],['...']]};
async function lobby(s,id){if(id==='jesse'){if(!flag('saf_signed'))return flag('saf_met')?bookTalk(s):s.say('jesse',['In a minute.','...Go talk to *Bunting* first. At the desk. With the mustache.']);return s.say('jesse',!flag('saf_qual')?twoBugs():flag('saf_j1')?['Go tell *Bunting* you\'re ready. Then get something with *stripes*.','*Bees*. Flower meadow, *west* side of the park. Come on, *thirty-one*.']:(setFlag('saf_j1'),['Bunting\'s got the rules. Listen to the part about the *jar*.','I never did.']));}
  const C=CHAT[id];if(flag('contest_done'))return s.say(id,C[2]);const k='saf_t_'+id,n=flag(k)||0;setFlag(k,n+1);await s.say(id,C[n%2]);}
async function dora(s){const n=flag('saf_dora')||0;setFlag('saf_dora',n+1);
  if(flag('contest_done')&&n%4===3)return s.say('saf_dora',['I filled a *Spotter\'s Card* in 1974. They asked me what I wanted for it.','I said *another card*.']);
  if(flag('contest_done')&&n%2)return s.say('saf_dora',['I clapped for you. I clap for everybody. But I clapped *left-handed* for you.','That one\'s the good one.']);
  await s.say('saf_dora',[["I'm a hundred and five. That's why the poster says *105*. They put it up every year, and I *show up* every year."],["In *1961*, I had a *stag beetle* as big as a dinner plate.",'...I came second. To a *duck*.'],['I don\'t blame the duck. It had a very good *afternoon*.']][n%3]);}
async function ollie(s){const n=flag('saf_ol')||0;setFlag('saf_ol',n+1);if(flag('contest_done')&&n%2)return s.say('saf_ollie',['I went on SAFARI! I caught a *SLUG!* It\'s called STEVE.','It lives at Dora\'s now. She doesn\'t KNOW yet.']);await s.say('saf_ollie',[["I'm FIVE. I'm the *smallest you're allowed*."],['She\'s my best friend. She\'s a hundred years older than me, but I\'ve got better *knees*.'],['Next year I\'ll be SIX and she\'ll be a hundred and six. We\'ve asked them to change the *poster*.']][n%3]);}
async function kitShop(s){if(!flag('saf_shop1')){setFlag('saf_shop1');await s.say('saf_shop',["Gear shop! Everything a bug catcher *needs*. And a lot of things they *don't*.",'In the park you use the *park\'s* nets. These are for real life.']);}
  await s.shop(['honeynet','silknet','nectar','honey','sugarwater','picnic',{gear:['jacket','field']},{gear:['jacket','vest']},{gear:['tool','magnifier']},{gear:['tool','jar']},{gear:['hat','safari']},{gear:['hat','straw']}],{title:'THE GEAR SHOP',keeper:'woman4'});}

// ── the cup, and who lives in it ──

async function cupTalk(s){
  if(flag('c5_bee_drama')){await s.read(['*THE GREAT BUG-OFF CUP.* Solid gold, or painted very seriously.','It is a little *sticky* inside.']);return;}
  Sfx('buzz');await beeUp(s,1);const n=flag('saf_cup')||0;setFlag('saf_cup',n+1);
  if(!flag('saf_signed'))await s.say('ch05_keith',[['A *visitor*. Without a *number*.','I gave up a *hive* for this cup. I had a *window*.'],['Are you a competitor?','No. You are the *wind*. Shoo.'],['I am not sulking. I *live* here now.']][n%3]);
  else await s.say('ch05_keith',['Is that a *number?* On your *chest?*','...Go *lose* at something. Then we\'ll talk.']);
  await beeUp(s,0);}
async function beeUp(s,v){const a=SafCup.up;if(fastT()){SafCup.up=v;return;}for(let i=1;i<=10;i++){SafCup.up=lerp(a,v,i/10);await s.wait(1);}}

// ── the steward ──
/** Games that had their Bug-Off before there were safaris get the free ticket the first time they ask anywhere */
async function firstFree(s){if(!flag('contest_done')||flag('saf_tk'))return;setFlag('saf_tk',{sprout:1});await s.say('saf_steward',['The *safari\'s* open to you too now. Any day. *You keep what you catch*.','First ticket\'s *free*. The buffet had some left over.']);}
async function steward(s){
  if(BO.on||flag('saf_on')){BO.clear();}
  if(!flag('contest_done')){
    if(!flag('saf_met')){
      await s.say('saf_steward','Welcome to *THE GREAT BUG-OFF!* Ages *five* to a *hundred and five*.');
      Sfx('buzz');SafCup.buzz=40;await s.wait(30);SafCup.buzz=0;await s.say('saf_steward','...Ignore the cup.');
      await s.choose('saf_steward','',["Is there a bee in that cup?","Is that Keith?"]);
      await s.say('saf_steward','That\'s *Keith*. She showed up on Tuesday, looked at the trophy, and *moved in*.');
      await s.pan(6,7,30);Sfx('buzz');await beeUp(s,1);await s.wait(10);await s.say('ch05_keith',['I will only come out for *a competitor*.','Somebody who has *tried*. In *public*.']);await s.wait(16);await s.say('ch05_keith','...Is *that* a competitor?');
      await s.say('saf_steward','Not yet, Keith.');await s.say('ch05_keith','Then I heard *nobody*. It was the *wind*.');await beeUp(s,0);await s.camBack();
      await s.say('saf_steward',['So to get Keith out, you have to *enter*. You don\'t have to *win*.','Go sign the *entry book*. It\'s *north* of my desk, by the garden doors.']);
      setFlag('saf_met');return;}
    if(!flag('saf_signed')){await s.say('saf_steward','Sign the *entry book*, north of my desk, by the garden doors. Your friend is hogging the pen.');return;}
    return brief(s,true);}
  await firstFree(s);
  if(await rewards(s))return;
  const Q=season(),k=await s.choose('saf_steward',`Today in the park: *${Q.name}*, ${WHERE[Q.h]}.`,[askTicket(),'The Great Bug-Off','How does it work?','Just looking'],{cancel:3});
  if(k===0){await buySafari(s);return;}if(k===1)return pickCup(s);
  if(k===2){const q=await s.choose('saf_steward','Which part?',['The safari','The Bug-Off','Practice with Colin','Never mind'],{cancel:3});if(q===0)await s.say('saf_steward',['A ticket buys *steps* and *nets*. Walk into a bug, net it, *keep* it. When one runs out, you come home.','Once a visit the *bell* rings: a quick contest, with *prizes*. New kinds get a stamp on the *card* by the record board.']);else if(q===1)await rules(s,nextTheme());else if(q===2)await practice(s);return;}
  await s.say('saf_steward','The garden doors are open all day. The duck has the evenings.');}
/** The short version is for the first time, when you have just been out there and want to get on with it. The judge says the theme */
async function rules(s,th,short){if(short)return s.say('saf_steward',['*Twenty nets*. One jar. Only *one bug* fits.','The judge likes *big*, *rare* and *shiny*. Scared bugs lose shine. So do *I*.']);
  await s.say('saf_steward',['The *Bug-Off* is a different animal. *Twenty nets*, one jar, and only *one bug* fits.','Slow bugs get *cozy* in a jar and shine up. Quick ones get *restless* and fade. So pick your moment.']);
  await s.say('saf_steward',['The judge wants *size*, *rarity* and *shine*. Scared bugs lose shine. So do *I*.']);
  await s.say('saf_steward',[`And the theme! Today: *${th.name}*. ${th.tip}`]);}
async function brief(s,first){const th=first?TH[0]:nextTheme();
  if(first&&!flag('saf_qual'))return qualify(s);
  if(!flag('saf_rules')){await rules(s,th,first);setFlag('saf_rules');}else await s.say('saf_steward',`The theme is *${th.name}*. One jar, twenty nets, home by *dusk*.`);
  for(;;){const k=await s.choose('saf_steward','Ready?',["I'm ready!",'Let me practice first','Not yet'],{cancel:2});if(k===2){await s.say('saf_steward','No rush. The sun waits for *you*. It\'s in the budget.');return;}if(k===1){await practice(s);continue;}break;}
  await s.say('saf_steward',['Your team can wait here with me. There\'s a *buffet*.']);
  if(!fastT()){for(const f of World.tail||[])f.hidden=true;const C=[[16,10],[17,11],[16,12],[17,9],[15,12],[14,10]];for(const[i,b]of G.party.slice(0,6).entries()){const e=World.mk({id:'saf_w'+i,kind:'npc',def:{id:'saf_w'+i},bugSprite:b.id,gold:b.gold,sprite:'pip',x:C[i][0],y:C[i][1],dir:'left',solid:false,wait:0});World.ents.push(e);World.burst(e.px+8,e.py+6,'star',6);e.vz=2.4;e.z=.1;s.sfx('hop');await s.wait(9);}await s.wait(26);}
  await start(s,'sprout',th);}
async function pickCup(s){const list=[['sprout','SPROUT CUP','The friendly one.']];if(flag('c9_done'))list.push(['silver','SILVER CUP','']);if(flag('gameDone'))list.push(['kings',"KING'S CUP",'']);let k=0;if(list.length>1){k=await s.choose('saf_steward','Which cup?',[...list.map(l=>l[1]),'Not now'],{cancel:list.length});if(k>=list.length)return;}
  const c=list[k][0];if(c==='silver'&&!flag('saf_s1')){setFlag('saf_s1');await s.say('saf_steward',['The *SILVER CUP*. Bigger bugs, quieter shoes. These people bring a *thermos*.']);}if(c==='kings'&&!flag('saf_k1')){setFlag('saf_k1');await s.say('saf_steward',["The *KING'S CUP*. We only hold it when there's a *king*.",'Things show up for it that I can\'t explain. One of them needed a *stamp*.']);}
  await s.say('saf_steward',`Theme: *${nextTheme().name}*. ${nextTheme().tip}`);const g=await s.choose('saf_steward','One jar, twenty nets, home by *dusk*.',["Let's go",'Not today'],{cancel:1});if(g===0)await start(s,c,nextTheme());}
async function practice(s){await s.say('saf_steward',['This is *Colin*. He is a ladybug and he has done this *four hundred times*.']);
  const m=new Meeting({id:'ladybug',lv:22,gold:false,sz:.6,cond:5},{calm:46});m.tame=true;
  await s.scene('saf_net',{b:m.b,m,hab:'meadow',practice:1,first:'Colin looks at his watch.',help:m=>m.drops===3&&m.calm<70?'*NECTAR* first. A calm bug stays put.':m.near<1?'Now *CREEP*. Closer is easier.':'Good. *NET!* Press when the ring meets the bug.'});
  await s.say('saf_steward',['*Got him!* That\'s all there is to it. Colin will be out in a minute. He does his own *lid*.']);}
/** Out through the garden doors */
async function toPark(s){
  if(!flag('contest_done')){if(!flag('saf_met')){await s.say('saf_steward','Competitors only past those doors! Come talk to me first, at the *desk*.');return stepBack(s);}if(!flag('saf_signed')){await s.say('saf_steward','Sign the *entry book* first! It\'s right by those doors.');return stepBack(s);}
    await s.walk('you',[13,10]).catch(()=>{});s.face('you','up');return brief(s,true);}
  await firstFree(s);const k=await s.choose('saf_steward','Safari, or just a *stroll?*',[askTicket(),'Just a stroll','Stay in here'],{cancel:2});if(k===2)return stepBack(s);if(k===0){if(!await buySafari(s))await stepBack(s);return;}
  await s.warp('safaripark','start','up','fade');}
async function stepBack(s){const p=World.player;if(World.free(p.x,p.y+1,p,'down')){await s.walk('you','d1');}}

// ── the book ──
async function bookTalk(s){
  if(!flag('saf_met')){await s.read('The entry book. There is a pen on a string.');await s.say('saf_steward','Ahem! Come talk to *me* first! Over here, at the desk!');return;}
  if(flag('saf_signed')){if(!flag('contest_done')){await s.read(['Today\'s page. *31* and *32*, one under the other.','The ink on both is still wet.']);return;}
    const k=await s.choose(null,'The old entry book.',['Turn to the last old page','Leave it'],{cancel:1});if(k===0)await s.scene('saf_page');return;}
  const p=World.player;if(p.x!==12||p.y!==5){if(!(p.x===12&&p.y===5))await s.walk('you',[12,5]).catch(()=>{});}s.face('you','up');s.face('jesse','right');
  await s.say('jesse',['...Oh. Hey. I was looking for a *pen*.']);await s.wait(20);await s.read('They are holding a pen.');await s.wait(16);
  await s.choose('jesse','',["What are you reading?",'(look at the page)']);s.music(null);await s.wait(24);
  await s.scene('saf_page');await s.wait(50);
  s.face('jesse','right');await s.wait(20);s.sfx('thud');await s.wait(50);await s.say('jesse',['Wrong book. That\'s the *old* one.','That\'s *us*. Ten years ago.']);await s.wait(40);
  const k=await s.choose('jesse','',['"Tomorrow morning." We never showed up.','"Same one. We share."','...']);await s.wait(20);
  await s.say('jesse',['It rained that day, *anyway*.','Somebody had to hold the *jar*.','...Yeah.'][k]);await s.wait(40);
  s.face('jesse','up');await s.wait(16);s.sfx('paper');await s.say('jesse',["Okay. *New* page. You're number *thirty-one*."]);await s.wait(24);await s.say('jesse','...What? It\'s the next number.');s.face('jesse','down');s.mapMusic();
  await s.say('jesse',['You have to *qualify* first. Two bugs. Ask *Bunting* for a ticket, at the desk.','Don\'t go easy on me.']);setFlag('saf_signed');World.refresh();}

// ── the park gate ──
async function start(s,cup,th){
  await s.fadeOut(14);s.sfx('door');BO.sweep();BO.G=G;BO.theme=th;BO.prep=true;await s.warp('safaripark',30,41,'up','none');BO.begin({theme:th,cup,G});BO.prep=false;const J=BO.add({id:'saf_judge',name:'JUDGE QUILL',sprite:'saf_judge',noturn:true,talk:s=>early(s)},{sprite:'saf_judge',x:30,y:37,dir:'down',solid:true});BO.crowd=[J];BO.grid[37*BO.W+30]=0;
  s.mapMusic();for(const e of BO.riv){e.dir='up';}World.snapCam();await s.pan(30,39,1);await s.fadeIn(14);
  if(!flag('contest_done')){await s.say('saf_judge',['Competitors. Spectators. *Sal*.',`Today it is *${th.name}*. *Bees* are good. The *flower meadow*, just *west* of here, is full of them.`,'Or go *north*, to the *pond*. Some of the bugs in there have stripes, too.','Walk into a bug, and net it. The horn blows at *dusk*.']);}
  else await s.say('saf_judge',[`The *${CUPS[cup].name}*. Theme: *${th.name}*. Behave.`]);
  if(!fastT())for(const n of['3','2','1']){s.sfx('count');BO.big={t:0,s:n};for(const e of BO.riv)if(n==='1')e.dir='down';await s.wait(34);}
  BO.big={t:0,s:'GO!'};s.sfx('horn');await s.camBack(12);for(const e of BO.riv)e.wait=rint(2,26);const P=BO.riv.find(e=>e.rid==='pip');if(P)BO.bub(P,'AAAAAAA!',70);}
/** Going home early: the others carry on without you until dusk */
async function callHorn(s){if(BO.total>999&&!fastT()){await s.fadeOut(16);while(BO.on&&BO.t<BO.total-2){BO.pass(200);await s.wait(1);}}BO.t=BO.total;}
async function early(s){if(!BO.on)return;const k=await s.choose('saf_judge',BO.jar?`${an(nameOf(BO.jar),1).replace(/^a/,'A')}. Is that your final bug?`:'Your jar is empty. Is that on *purpose?*',['Not yet','Blow the horn now'],{cancel:0});if(k===1)await callHorn(s);}
async function stewardPark(s){const V=BO.saf;if(V){const B=V.bell;await s.say('saf_steward',B?BELLS[B.kind].line:V.qual?'Catch two bugs. *Any* two. Walk *into* one. They don\'t mind. Well. They *do*.':[`*${V.season.name}* today, ${WHERE[V.season.h]}. You have *${V.steps}* steps and *${BO.nets}* nets.`]);return;}
  if(BO.on){await s.say('saf_steward',[BO.theme.hint],{name:'MR. BUNTING'});return;}await firstFree(s);const k=await s.choose('saf_steward',`Nice day for it. *${season().name}*, ${WHERE[season().h]}.`,[askTicket(),'The Great Bug-Off','Just walking'],{cancel:2});if(k===0)await buySafari(s);else if(k===1)await pickCup(s);else await s.say('saf_steward','Watch out for the duck.');}
async function leavePark(s){const V=BO.saf;if(V){if(V.qual||V.bell){await s.say('saf_steward',V.bell?'You can\'t leave in the middle of a *bell* contest! Go, go!':'*Two* bugs first! They\'re all *north* of here.');await s.walk('you','u1').catch(()=>{});return;}
    const k=await s.choose('saf_steward',`Off already? You have *${V.steps}* steps and *${BO.nets}* nets left.`,['Keep looking','Go home'],{cancel:0});if(k===1){await goHome(s,'gate');return;}await s.walk('you','u1').catch(()=>{});return;}
  if(BO.on){const k=await s.choose('saf_steward','Leaving early? I can blow the horn *now*, and the judge will look at your jar.',['Keep catching','Blow the horn'],{cancel:0});if(k===1){await callHorn(s);return;}await s.walk('you','u1').catch(()=>{});return;}await s.warp('safarilodge','terrace','down','fade');}
async function parkEnter(s){if(BO.G!==G&&(BO.on||BO.dusk||BO.saf)){BO.wipe();}if(!BO.on&&!BO.dusk&&!BO.saf&&flag('contest_done')&&!flag('saf_stroll')){setFlag('saf_stroll');}}
BO.wipe=function(){const f=[flag('saf_on'),flag('noTravel')];this.clear();for(const e of this.crowd||[])this.drop(e);this.crowd=[];this.dusk=false;setFlag('saf_on',f[0]);setFlag('noTravel',f[1]);World.refresh();};
/** Anything left standing from a game that was closed half-way */
BO.sweep=function(){if(this.on||this.saf||this.dusk||this.riv.length||this.bugs.length)this.wipe();};
async function lodgeEnter(s){
  if(G.companion!=='jesse'||flag('saf_in')||flag('contest_done'))return;setFlag('saf_in');const J=World.ent('jesse');if(!J)return;const px=World.player.x;await s.place('jesse',px===9?10:9,12,'up');
  await s.wait(30);await s.say('jesse',['...It smells exactly the *same*.']);await s.wait(20);await s.say('jesse',"You do the talking. I'll put our names down.");await s.walk('jesse',[11,5]).catch(()=>{});await s.place('jesse',11,4,'right');}
function lodgeTick(w){if(SafCup.up>0&&!Script.running)SafCup.up=Math.max(0,SafCup.up-.08);if(!flag('c5_bee_drama')&&!Script.running){const p=w.player,d=Math.abs(p.x-6)+Math.abs(p.y-6);if(d<4&&w.t%240===10){SafCup.buzz=24;Sfx('buzz',{v:.5});}}if(SafCup.buzz>0)SafCup.buzz--;if(flag('saf_on')&&!BO.on&&!Script.running){if(BO.saf)BO.wipe();setFlag('saf_on',0);setFlag('noTravel',0);}}
/** The game was closed in the middle of a contest */
async function wakeUp(s){if(flag('saf_on')==='safari')return wakeSafari(s);const cup=CUPS[flag('saf_on')]?flag('saf_on'):'sprout',res=flag('saf_fin');await s.fadeOut(1);BO.wipe();
  if(res){BO.theme=TH.find(t=>t.id===res.th)||TH[0];BO.cup=res.cup;await onStage(s,res.who);await s.say('saf_judge','Now. Where was I? *Yes.*');await afterwards(s,res);return;}setFlag('saf_on',0);setFlag('noTravel',0);await s.warp('safarilodge',12,10,'up','none');World.banner=null;World.refresh();await s.fadeIn(20);
  await s.say('saf_steward',['There you are! You nodded off in the *lawn chair*. We put a hat on you.','Nothing lost. Your team ate *most* of the buffet.']);
  const k=await s.choose('saf_steward','Want to start over from the top?',['Yes, start over','In a minute'],{cancel:1});if(k===0)await start(s,cup,flag('contest_done')?nextTheme():TH[0]);}

// ═════════════ DUSK ═════════════
const REACT={
  pip:['I WON?! I WON! I WON!','SECOND! That\'s NEARLY FIRST!','THIRD! I\'M ON THE BOX!'],margo:['HA! Told you. *Big bug*.','Second! That\'s going on the *fridge*.','Third! That\'s going *behind* the fridge.'],
  sal:['A KING on a BOX! At LAST!','Second. To somebody with no *crown*.','Third is the *royalest* number.'],tomi:['I followed the book. I would like to *thank* the book.','Second. I will be writing a *report*.','Third. It is still a *podium*. I checked.'],
  pettibone:['Oh my. Oh, I need to sit down. Is the box *sturdy?*','Second! I will frame the *certificate*.','Third! They will never mention 2009 again.'],jesse:['...Huh.','Second. Yeah, that\'s about right.','Third. I\'ll allow it.'],
  _:['Well! Look at that.','Second. Not bad at all.','Third! I\'ll take it.']};
const leap=async(s,e,x,y,h)=>{const x0=e.px,y0=e.py,a0=e.arc||0;if(!fastT())for(let i=1;i<=22;i++){const k=i/22;e.px=lerp(x0,x*16,k);e.py=lerp(y0,y*16,k);e.arc=lerp(a0,h,k)+Math.sin(k*Math.PI)*16;await s.wait(1);}e.x=x;e.y=y;e.px=x*16;e.py=y*16;e.fx=x;e.fy=y;e.arc=h;e.zoff=h?6:0;};
const confetti=n=>{for(let i=0;i<n;i++)BO.conf.push({x:rnd(GW),y:-rnd(260),v:1.6+rnd(1.8),s:rnd(9),c:pick(['#f86060','#f8d048','#60c8f8','#78d878','#f8a0d8','#fff'])});};
/** What everybody has to show */
function rows(){const R=BO.riv.map(e=>({who:e.rid,jar:e.jar,e}));
  const S=R.find(r=>r.who==='sal');if(S&&!S.jar&&BO.cup==='sprout'){S.jar=mkBug('potato',{sz:.4,cond:4});S.q='It has excellent posture. It is a *potato*.';}
  if(S&&S.jar&&S.jar.id!=='potato'&&!BO.theme.set.has(S.jar.id)&&BO.cup==='sprout'){S.jar=Object.assign({},S.jar,{cond:1});S.paint=true;S.q={stripes:'The stripes are coming off on my *hands*, Your Majesty.',wings:'Those wings are *paper*. One says *CHIPS*.',hats:'That is a *bottle cap*. It is tied on.',wet:'You poured a *drink* on it.',legs:'Two of these legs are *matchsticks*.',pretend:'It is wearing a little *mustache*.',glow:'This is *glitter*. It is on my hat now.'}[BO.theme.id];}
  const P=R.find(r=>r.who==='pettibone');if(P&&!P.jar)P.q='Mr. Pettibone. *Again*.';
  const me={who:'you',jar:BO.jar,e:World.player};const all=[...R,me];all.forEach(r=>{r.pt=jarPoints(r.jar);});
  // the two best come last, and the judge keeps their totals to herself until the podium
  const mix=()=>Math.random()-.5,top=rank(all).slice(0,2).sort(mix);top.forEach(r=>{r.secret=true;});const rest=R.filter(r=>!r.secret).sort(mix);if(!me.secret)rest.splice(rest.length-rint(0,1),0,me);return[...rest,...top];}
function rank(all){const o=[...all].sort((a,b)=>b.pt.total-a.pt.total||(b.who==='you')-(a.who==='you'));o.forEach((r,i)=>{r.place=i+1;});return o;}
async function judging(s){
  BO.t=BO.total;s.sfx('horn');if(!fastT()){BO.big={t:0,s:'TIME!'};await s.wait(60);}
  await s.fadeOut(20);const all=rows(),order=rank(all),me=all.find(r=>r.who==='you');
  await onStage(s);
  await s.say('saf_judge',['Jars on the table, please. *Lids on*. Pip, *breathe*.']);
  if(me.jar&&me.jar.id==='potato')await s.say('saf_judge','...I see somebody has brought *lunch*.');
  await s.scene('saf_judge',{rows:all});
  // third, second, first
  const POD=[[30,35,23],[29,35,16],[31,35,11]],nm=r=>r.who==='you'?G.name:CAST[r.who].name;
  await s.say('saf_judge',order[0].pt.total-order[1].pt.total<9?'The last two were *close*. I have added them up *twice*.':'I have added it up *twice*. It came out the *same*, which is always nice.');
  for(const i of[2,1,0]){const r=order[i];s.sfx('roll');if(!fastT())await s.wait(i?46:100);await s.say('saf_judge',`${['*First*','*Second*','*Third*'][i]}, with ${r.jar?(r.jar.gold?`a golden *${nameOf(r.jar)}*`:an(nameOf(r.jar),1)):'an empty jar'} and *${r.pt.total} points*... ${i?'':'^'}${nm(r)}${i?'.':'!^'}`);
    s.sfx(i?'applause':'fanfare');if(!i)confetti(90);await leap(s,r.e,...POD[i]);World.burst(r.e.px+8,r.e.py-10,'star',14);
    if(r.who!=='you')await s.say(r.who,i===2&&r.who==='margo'&&!r.jar?'Third! With *nothing!* Imagine if I\'d caught something.':(REACT[r.who]||REACT._)[i]);else{s.sfx('crowd');for(const c of BO.crowd)if(c.bugSprite){c.vz=2.4;c.z=.1;}await s.wait(30);}}
  const pl=me.place;
  if(pl>3)await s.say('saf_judge',{4:['And *fourth*, by a whisker. An actual whisker. I have it here.'],5:['*Fifth*. A solid, dependable *fifth*.'],6:['*Sixth*. Somebody has to hold up the fifth.'],7:['And *seventh*. Which is the only place with a view of *everybody*.']}[pl]);
  // records
  const r=recs(),by=Object.assign({},r.by),pts=me.pt.total;if(me.jar&&(!by[BO.theme.id]||by[BO.theme.id].pts<pts))by[BO.theme.id]={id:me.jar.id,gold:!!me.jar.gold,pts};
  const cups=Object.assign({},r.cups),firstWin=pl===1&&!cups[BO.cup];if(pl===1)cups[BO.cup]=(cups[BO.cup]||0)+1;
  setFlag('saf_rec',{n:r.n+1,wins:r.wins+(pl===1?1:0),best:Math.max(r.best,pts),last:pl,lastWas:pl===7,by,cups});
  const res={pl,pts,cup:BO.cup,th:BO.theme.id,who:order.map(r=>r.who),jar:me.jar||null,firstWin,best:pts>r.best};setFlag('saf_fin',res);if(currentSlot!==null&&!Test.on)Save.write();
  await afterwards(s,res);}
/** Everybody on the boards at dusk, the public on the benches */
async function onStage(s,who){
  BO.dusk=true;BO.on=false;BO.G=G;BO.big=null;for(const b of[...BO.bugs])BO.drop(b);BO.feed=[];
  if(who){BO.crowd=[BO.add({id:'saf_judge',name:'JUDGE QUILL',sprite:'saf_judge'},{sprite:'saf_judge',x:30,y:37,dir:'down',wait:1e9})];BO.riv=who.filter(w=>w!=='you').map(id=>BO.add({id,name:CAST[id].name,sprite:CAST[id].sprite},{sprite:CAST[id].sprite,x:30,y:37,dir:'down',r:WHO[id],rid:id,jar:null,shy:{}}));}
  const spots=[25,26,27,32,33,34];BO.riv.forEach((e,i)=>{Object.assign(e,{x:spots[i],y:37,px:spots[i]*16,py:37*16,fx:spots[i],fy:37,moving:false,dir:'down',st:'stage',wait:1e9,path:null,bub:null,z:0,vz:0,arc:0});});
  const p=World.player;p.moving=false;World.path=null;await s.place('you',28,37,'down');p.px=28*16;p.py=37*16;p.fx=28;p.fy=37;
  const seat=(def,x,y,o={})=>{const e=BO.add(def,Object.assign({x,y,dir:'up',wait:1e9},o));BO.crowd.push(e);return e;};
  seat({id:'saf_c1',name:'DORA, 105'},33,41,{sprite:'old2'});seat({id:'saf_c2',name:'OLLIE, 5'},34,41,{sprite:'kid3'});seat({id:'saf_c3',name:'MR. LOWE'},24,41,{sprite:'camper'});seat({id:'saf_c4',name:'WINNIE'},36,41,{sprite:'woman4'});seat({id:'saf_c5',name:'MR. BUNTING'},26,41,{sprite:'saf_steward'});
  G.party.slice(0,6).forEach((b,i)=>seat({id:'saf_b'+i},27+i,39,{bugSprite:b.id,sprite:'pip',gold:b.gold,dir:i%2?'left':'right'}));
  World.refresh();await s.pan(30,38,1);s.music('party');await s.fadeIn(20);}
/** Prizes and goodbyes. Every prize has its own flag, so closing the game half-way can neither lose one nor pay it twice. */
async function afterwards(s,res){const{pl,cup,jar,firstWin}=res,first=!flag('contest_done'),order=res.who.map(who=>({who,jar:who==='you'?jar:null})),all=order;
  const once=async(k,fn)=>{if(flag('saf_z'+k))return;setFlag('saf_z'+k);await fn();};
  if(first)await s.say('saf_judge',['And something for *every* competitor. The jacket.','We had them made in *one* size. Then we washed them.']);
  if(first){await once(1,()=>s.gear('jacket','bee',true));await once(2,()=>s.give('growjelly',1));}
  await once(3,async()=>{const purse={sprout:first?[600,400,250,120]:[300,200,120,60],silver:[600,400,250,120],kings:[900,600,400,200]}[cup][Math.min(3,pl-1)];await s.money(purse);UI.toast(`${ORDW[pl][0].toUpperCase()+ORDW[pl].slice(1)} prize: ${purse} coins`);});
  await once(4,()=>pl===1?s.give(cup==='sprout'?'honeynet':'silknet',2):pl<=3?s.give('honeynet',1):s.give('nectar',1));
  if(firstWin&&cup!=='sprout'){await s.say('saf_judge',cup==='kings'?["The *KING'S CUP*. There's only one name on it so far.",'It was scratched on with a *pin*. It says *KING*. Room for one more.']:['The *SILVER CUP* is silver all the way *through*. We checked. That is why it has a hole.']);await once(6,()=>s.give('jelly',2));}
  if(res.best&&!first)UI.toast('New best score: '+res.pts);
  if(first)await beeDrama(s,pl,all,order);
  // home
  if(jar&&jar.id==='potato'&&!flag('saf_z5'))await s.say('saf_judge','You may keep the *potato*.');
  if(jar)await once(5,async()=>{if(jar.id==='potato'){await s.give('picnic',1,{text:'You cooked the potato. It filled a whole *PICNIC BASKET*. The stripes washed off.'});}else if(G.party.length>=PARTY_MAX){gainBug(newBug(jar.id,jar.lv,{gold:jar.gold}));Sfx('caught');await Dialog.say(null,`The *${nameOf(jar)}* climbed out of the jar and checked in at the *BUG HOTEL*. It thinks it *won*.`,{pic:'bug:'+jar.id+(jar.gold?':gold':'')});}else await s.bug(jar.id,jar.lv,{gold:jar.gold,text:`The *${nameOf(jar)}* climbed out of the jar and into your team. It thinks it *won*.`});});
  if(first)await numbers(s,pl,order);
  await s.fadeOut(20);BO.wipe();setFlag('saf_on',0);setFlag('noTravel',0);if(first){setFlag('c5_bee_drama');setFlag('contest_done');}setFlag('saf_fin',0);for(let i=1;i<7;i++)setFlag('saf_z'+i,0);
  s.place('you',30,40,'down');await s.warp('safarilodge',12,10,'up','none');World.banner=null;World.refresh();await s.fadeIn(16);
  if(first){setFlag('saf_tk',{sprout:1});await s.say('saf_steward',['The *safari\'s* open to you now, any day, for good. Here: a *free ticket*. The buffet had one left over.','And there\'s a new *Bug-Off* theme every time. Next one is *'+nextTheme().name+'*.']);}
  if(first&&G.companion==='jesse'){await s.fadeOut(30);await s.wait(50);await s.fadeIn(30);await s.say('jesse',['You fell asleep in a *lawn chair*, right after the party. All night. I poked you, twice. Just to *check*.','Keith\'s on her way back. So come on. '+({south:'*South\'s* next. She\'s in the *orchard*, *north* of here.',west:'*West\'s* next. She\'s at the *picnic*, *southwest* of here, by the pond.',east:'*East\'s* next. She\'s in the *tulips*, *south* of here, over the little bridge.'}[c5Next()]||'*North\'s* next. She\'s all the way out *west*, by a really big *sunflower*.')]);}
  else await s.say('saf_steward',pl===1?['First! I bet a *sandwich* on you.']:pl===7?['Seventh! The bugs liked you, though. They *said*.']:[`${ORDW[pl][0].toUpperCase()+ORDW[pl].slice(1)}! Want to go again sometime?`]);
}
/** She comes out of the cup */
async function beeDrama(s,pl,all,order){
  const W=order[0],cup=World.objs.find(o=>o.type==='saf_cup');
  await s.say('saf_judge',`And now, the *CUP* itself, for ${W.who==='you'?G.name:CAST[W.who].name}. If somebody could just *lift* the...`);
  s.music(null);s.sfx('buzz');SafCup.buzz=80;await s.shake(2,30);await s.wait(30);await beeUp(s,1);await s.wait(20);
  const e=BO.add({id:'saf_beef',name:'KEITH',light:{r:30}},{bugSprite:KID(),sprite:'pip',x:34,y:36,dir:'left',wait:1e9,zoff:20});BO.crowd.push(e);SafCup.up=0;World.burst(e.px+8,e.py-20,'star',18);await leap(s,e,30,38,14);e.dir='left';s.music('trainer');
  await s.say('ch05_keith',['*SILENCE.*','Which of you is a *competitor?*']);await s.wait(20);for(const r of BO.riv){r.vz=2;r.z=.1;}World.player.vz=2;World.player.z=.1;s.sfx('hop');await s.wait(24);await s.read('Seven people put their hands up.');await s.wait(14);
  await s.say('ch05_keith',['...That is *more* than I prepared for.']);await s.wait(20);await leap(s,e,28,38,12);await s.say('ch05_keith',[`You. *Thirty-one*. You came in ${ORDW[pl]}.`,{1:'You *won*. How *embarrassing*. How *brave*.',7:'Out of *seven*. And you *stayed for the clapping*.'}[pl]||(all.find(r=>r.who==='you').jar?'And you ran around in front of *everybody*. With your *little net*.':'With an empty *jar*. In front of *everybody*.')]);
  if(all.find(r=>r.who==='you').jar&&all.find(r=>r.who==='you').jar.id==='potato')await s.say('ch05_keith','You entered a *potato*. I have never seen such *courage*.');
  await s.wait(24);const cr=G.party.length;await s.say('ch05_keith',['I left because nobody at home ever *watches*.',`You did all that for a crowd of *${NUMW[Math.min(12,5+cr)]}*. ${NUMW[Math.min(12,cr)][0].toUpperCase()+NUMW[Math.min(12,cr)].slice(1)} of them ${cr===1?'is a *bug*':'are *bugs*'}.`]);await s.wait(36);await s.say('ch05_keith','There are *four* at home. ...And a *mother*.');await s.wait(24);
  await s.say('ch05_keith',["Fine. I'll go *home*. Tell them I was *won*."]);await s.say('saf_judge',"You weren't the prize, dear.");await s.say('ch05_keith','I was *inside* the prize.');
  s.sfx('buzz');if(!fastT())for(let i=0;i<70;i++){e.px-=1.2+i*.06;e.arc=12+Math.sin(i*.2)*6+i*1.1;e.dir='left';await s.wait(1);}e.hidden=true;await s.wait(10);
  if(BO.riv.some(r=>r.rid==='sal'))await s.say('sal','Did the *cup* just leave?');s.sfx('fanfare');await s.read('*KEITH* is on the way back to the meadow. By the *scenic* route.');s.music('party');}
/** The judge kept something */
async function numbers(s,pl,order){
  await s.fadeOut(20);const J=World.ent('jesse');for(const e of BO.riv)if(e.rid!=='jesse')e.hidden=true;for(const c of BO.crowd)if(c.def.id!=='saf_judge')c.hidden=true;BO.conf=[];World.player.arc=0;World.player.zoff=0;s.place('you',30,40,'up');
  if(J)Object.assign(J,{x:31,y:40,px:31*16,py:640,fx:31,fy:40,arc:0,zoff:0,dir:'up'});const Q=World.ent('saf_judge');if(Q)Object.assign(Q,{x:30,y:38,px:480,py:38*16,fx:30,fy:38,dir:'down'});
  s.music('memory');await s.pan(30,39,1);await s.fadeIn(30);await s.wait(40);
  await s.say('saf_judge',['You two. A moment.']);await s.wait(20);await s.say('saf_judge',['I clean out my desk once every *ten years*.']);s.sfx('paper');await s.wait(20);
  await s.read(['She hands you two old cardboard numbers on string. *31* and *32*.','The loops are tiny. They were made for *little kids*.']);await s.wait(40);await s.say('saf_judge','It seemed rude to throw them out. You hadn\'t *lost*. You were only *late*.');await s.wait(50);
  if(J){s.face('jesse','right');await s.wait(40);await s.say('jesse',"...We'd have come in last. You know that.");await s.wait(20);s.face('jesse','up');}
  await s.say('saf_judge','You would have come in *second*. In the under-10s.');await s.wait(40);await s.say('saf_judge','The *duck* wins that one every year. It has been *nine years old* since 1961.');await s.wait(40);
  if(J){await s.read('Jesse puts number *32* in a pocket, and keeps their hand there.');await s.wait(50);await s.say('jesse','We only went out that night to *practice*.');if(Q)Q.dir='up';await s.wait(80);}
  await s.give('saf_number',1,{text:'You got *NUMBER 31*. It is a little small for you now.',desc:false});}

// ── odds and ends in the park ──
async function painter(s){const n=flag('saf_pa')||0;setFlag('saf_pa',n+1);await s.say('saf_paint',[["I've painted this pond *four hundred times*.",'The duck is in every one. I have never *once* put it there.'],["The light's going. It's always *going*. That's what light *does*."],["You were in today's. Bottom left. You were *sneaking*.",'I gave you better *shoes*.'],['People ask why I don\'t paint the bugs. They won\'t agree on a *price*.']][n%4]);}
async function duck(s){const n=flag('saf_dk')||0;setFlag('saf_dk',n+1);s.sfx('honk');
  if(BO.on&&BO.jar&&!BO.duckLook){BO.duckLook=1;await s.say('saf_duck',['...'],{name:'THE DUCK, 1961',pic:null});await s.read(['The duck looks into your jar for a long time.','It reaches in and *straightens* one of its legs.']);if(BO.jar.cond<5){BO.jar.cond++;BO.news(nameOf(BO.jar)+': condition up!');}await s.read('The duck knows what judges *like*.');return;}
  await s.say('saf_duck',['Quack.'],{name:'THE DUCK, 1961',pic:null});if(n===0)await s.read('It is wearing a tiny gold medal. It has been *polished*.');}
const VIEWS=['You see the lodge. Somebody has left a *buffet* unattended. It is being attended.','You see *Hivemeadow*. Half of it is very still.','You see a duck. The duck has a smaller telescope.','You see Mr. Lowe. He is asking a *tree* for directions.'];
async function telescope(s){if(BO.on||BO.saf){if(BO.scope&&BO.t-BO.scope<2400){await s.read('The lens has *steamed up*. Somebody was breathing on it. (You.)');return;}
    const b=[...BO.bugs].filter(e=>!e.hide&&e.b.id!=='potato'&&!e.lucky).sort((a,c)=>est(c.b)-est(a.b))[0];if(!b)return;BO.scope=BO.t;const x=b.x,y=b.y;b.wait=200;b.life=Math.max(b.life,1500);await s.pan(x,y,40);b.emote={k:'star',t:70};await s.wait(50);await s.read(`The best thing out there: ${an((b.b.gold?'GOLDEN ':'')+nameOf(b.b),1)}, in *${NAMES[b.hab]}*.`);await s.camBack();return;}
  const n=flag('saf_tel')||0;setFlag('saf_tel',n+1);await s.read(flag('gameDone')&&n%5===4?['You see the *Moon*. A small light goes on. Somebody up there is *waving*.']:VIEWS[n%VIEWS.length]);}
ITEMS.saf_number=ITEMS.saf_number||{name:'NUMBER 31',kind:'key',desc:'A square of cardboard on a loop of string. Ten years old. Yours.'};

// ═════════════ FOR CHAPTER 5: the way through the first contest ═════════════
window.CONTEST={
  text:()=>BO.on?`Net a bug with *stripes*`.replace(/\*/g,''):BO.saf?BO.saf.bell?'Net three bugs before anybody else':BO.saf.place?'Go back to the lodge':`Net any two bugs (${Math.min(2,BO.saf.got.length)}/2)`:!flag('saf_met')?'Ask Mr. Bunting about the bee':!flag('saf_signed')?'Sign the book by the garden doors':!flag('saf_qual')?'Ask Mr. Bunting for a ticket':'Tell Mr. Bunting you are ready',
  map:()=>BO.on||BO.dusk||BO.saf?'safaripark':'safarilodge',
  at:()=>{if(BO.on||BO.saf){const p=World.player;let b=null,d=1e9;for(const e of BO.bugs){if(e.skip>BO.t||e.b.id==='potato')continue;const q=Math.abs(e.x-p.x)+Math.abs(e.y-p.y)-(BO.theme.set.has(e.b.id)?5:0)+(BO.saf&&!BO.reach[e.y*BO.W+e.x]?9:0);if(q<d){d=q;b=e;}}return b?[b.x,b.y]:[30,43];}return !flag('saf_met')?'saf_steward':!flag('saf_signed')?'saf_book':'saf_steward';}};
// ═════════════ WORD GETS ROUND ═════════════
if(MAPS.mosswick)extendMap('mosswick',{objects:[['saf_poster',28,18,{text:()=>flag('contest_done')?['*BUG SAFARI*, next to the honey meadow. Ten nets, one *bell*. What you catch, you *keep*.','Somebody has added, in pencil: *"Under new management (duck)."*']:['*THE GREAT BUG-OFF.* Next to the honey meadow. Ages *5* to *105*.','And a *SAFARI*, all week. What you catch, you *keep*.']}]]});
Object.assign(CAST,{saf_plum:{name:'D. PLUM',sprite:'old1',v:.85},saf_nets:{name:'MAN WITH A NET',sprite:'camper',v:1.1}});
if(MAPS.lilyport)extendMap('lilyport',{npcs:[{id:'saf_plum',x:28,y:54,dir:'down',talk:async s=>{const n=flag('saf_pl')||0;setFlag('saf_pl',n+1);
  if(flag('contest_done'))return s.say('saf_plum',n%3===1?['Gerald sends his regards. He sends them *slowly*.']:n%3===2?['I filled my *card* on that safari. Every stamp. It took me *forty years*.','For thirty-nine of them, all I needed was the *comet fly*.']:['They canceled the Bug-Off once, ten years ago. I was number *twenty-nine*.','Two little ones were behind me in line with a *matchbox*. They kept saying *shh* to it.','...I always wondered.']);
  await s.say('saf_plum',[['I won the *BUG-OFF* in \'98, with my stag beetle, *Gerald*. He shook everybody\'s hand.','Gerald is retired now. That\'s his *boat*.'],['The BUG-OFF is next to the honey meadow, west of Mosswick. You\'d like it. There\'s a *buffet*.','There\'s a *safari* too, and you keep every bug you catch. In my day, all I caught was a *cold*.'],['If you ever enter the Bug-Off, watch out for the *duck*.']][n%3]);}}]});
if(MAPS.sporeham)extendMap('sporeham',{npcs:[{id:'saf_nets',x:42,y:37,dir:'left',talk:async s=>{const n=flag('saf_nm')||0;setFlag('saf_nm',n+1);const e=World.ent('saf_nets');if(e)e.swing=14;s.sfx('swing');await s.wait(16);
  await s.say('saf_nets',flag('contest_done')?(n%2?['I did the *safari*. Ten nets. I caught *nine people*.','One of them was very *rare*.']:["You've *done* it? The actual BUG-OFF? And they let you keep your *hat?*"]):[["I'm in training. For *THE GREAT BUG-OFF*. By the honey meadow.",'So far I have caught my own hat. *Four times*.'],['They say the secret is in the *wrist*. I checked. There\'s nothing in there.'],['I just caught my hat again. That\'s *five times*.']][Math.min(n,2)]);}}]});
if(typeof PLACES!=='undefined')PLACES.safaripark={at:[58,94],r:0,text:'One park, one jar, one very proud duck.'};
if(Test.on)window.SAF={BELLS,CARD,CARDH,DAYPAGE,TIER,TICK,PRIZE,REWARDS,SEAS,stamps,season,rarities,goSafari,goHome,buySafari,rewardsDue,cmN,moodOf,BO,SafCup,WHO,SP,TH,HAB,Meeting,points,est,catchOdds,rows,rank,recs,Script_start:start,MAPS};
})();
