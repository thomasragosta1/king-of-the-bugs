'use strict';
// ─────────────────────────────────────────────────────────────
// safari.js · THE SAFARI and THE GREAT BUG-OFF
// One park, two ways to spend an afternoon in it, and a lodge (safarilodge) to come home to.
// Every kind of bug has one weakness you can see (WAYS), every throw costs a net, and three people want the same bug.
// THE SAFARI: a ticket, some nets, one afternoon of sun, and everything you catch is yours. A row of the same kind ends in gold,
// a bell calls a short contest (BELLS), and at sunset there is THE LAST ONE. THE GREAT BUG-OFF: one jar each, a theme and a judge.
//   BO        the park while somebody is catching in it: bugs, people, nets, and one frame of it all (frame). Never saved:
//             close the game and you wake up in the lodge with your bugs, or with nothing lost
//   BO.saf    the visit going on now (sun, row, bell, last), or null · BO.on a Bug-Off · BO.me you · BO.riv the others
//   BO.gait   how the pad walks in the park: World.speed() and World.control() ask the map
//   CONTEST   {text,map,at} what the guide says while the first contest is still to be done (used by ch05)
//   scenes    saf_net (hold on to it: one ring per step of rarity) · saf_judge (points) · saf_wall (records) · saf_page (the old entry book)
// The others use the same noise(), odds(), swing() and done() as you, and see the same bugs. All numbers are in K, PLAY and CUPS.
// Your team stays in G.party the whole time, so nothing can be lost.
// ─────────────────────────────────────────────────────────────
Object.assign(CAST,{
  saf_steward:{name:'MR. BUNTING',sprite:'saf_steward',v:.95},saf_judge:{name:'JUDGE QUILL',sprite:'saf_judge',v:.85},saf_shop:{name:'WINNIE',sprite:'woman4',v:1.25},
  saf_dora:{name:'DORA, 105',sprite:'old1',v:.8},saf_ollie:{name:'OLLIE, 5',sprite:'kid3',v:1.7},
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
const an=(n,g)=>(/^[AEIOU]/.test(n)?'an ':'a ')+(g?'*'+n+'*':n);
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
/** The rare ones of a Bug-Off, one every twenty seconds */
const RARES={s:['hornet','dragonfly','luna','atlas','orchid','scorpion','waterbug','jewel','hercules'],sk:['jewel','hercules','rhino','mantis','atlas','luna','dragonfly','waterbug'],k:['jewel','hercules','isopod','cometfly','beanmoth','atlas','rhino','mantis','luna']};
const homeOf=id=>{for(const h in HAB)if(HAB[h].list.some(l=>l[0]===id))return h;return id==='jewel'?'rocks':id==='hercules'?'wood':id==='cometfly'?'look':'meadow';};

// ═════════════ THE SEVEN WAYS ═════════════
// Every kind has one weakness, and it shows. The name of the way is what works on it.
//   freeze  hunters see what moves: head down, head turns, both eyes on you. Walk while the head is down
//   song    a singer damps its own ears: run while it sings or glows, stand when it stops
//   chase   cold blood, short breath: three jumps in a row and it has to pant (the desert ant turns round to find its bearings)
//   scare   it plays dead: run at it, then pick it up
//   wait    it comes up for air, or out of its hole, where nobody moves
//   nectar  flits off from everybody, but not from sugar
//   walk    slow and sure of itself. Only running makes it hide in itself: a ball, wings folded flat, back into its tube
const WAYS={freeze:'mantis orchid crabspider dragonfly monarch lacewing antlionfly cometfly strider',song:'cricket cicada treehopper firefly glowworm',chase:'dlocust desertant velvetant bombardier',
  scare:'ladybug stinkbug fungus darkbeetle scarab weevil jewel stickbug',wait:'boatman backswim whirligig diver raft waterbug trapdoor scorpion',
  nectar:'bee honeybee mosquitoad hornet hawkmoth stag rhino elephant hercules bullet beanmoth',walk:'slug millipede tentcat silkmoth leafcutter caddis atlas luna isopod'};
const WAY={};for(const w in WAYS)WAYS[w].split(' ').forEach(id=>{WAY[id]=w;});
const GLOW=new Set(['firefly','glowworm']),PLANS=Object.keys(WAYS);
/** Frames and tiles. The same for you and for them: tune here */
const K={calm0:180,calm1:120,cue:36,look:45,near:3.2,far:4.2,grass:2,song:[90,140],hush:[90,150],songCue:26,ear:5.2,jump:3.2,breath:3,rest:24,pant:140,jumps:9,bang:3.2,dead:80,under:[110,190],ripple:24,up:80,still:60,call:7.5,wake:4.3,
  flit:[45,85],sip:7,drink:280,drop:600,curl:150,heavy:2.3,daze:180,wind:12,box:40,miss:30,ring:95,bugs:26,
  // chance at one tile and at two: ready · singing · it knows · it is looking at somebody else, or drinking · plays dead · out of breath · slow, and holds on · clings · up · on the wing
  // hurry: how much of what they know is left to the others in the last seconds, shut: when they stop opening a jar
  ready:[.9,.55],sing:[.84,.48],alert:[.3,.12],gift:[.97,.85],flat:[.63,.22],tired:[.85,.5],slow:[.73,.38],cling:[.4,.2],air:[.86,.6],wing:[.25,.1],deep:[.03,.03],rar:.05,hurry:.4,shut:5,row:.03,hat:.05};
/** How they leave: how far, and frames per tile */
const FLEE={fly:[5,6],hop:[4,6],crawl:[3,10],swim:[3,8],sit:[1,10]};
const man=(a,b)=>Math.abs(a.x-b.x)+Math.abs(a.y-b.y),hyp=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);

// ═════════════ TODAY'S THEME ═════════════
const TH=[
  {id:'stripes',name:'ANYTHING WITH STRIPES',short:'STRIPES',ok:'bee honeybee hornet boatman tentcat raft velvetant mosquitoad millipede potato'},
  {id:'wings',name:'LOVELY WINGS',short:'WINGS',ok:'monarch hawkmoth luna silkmoth atlas dragonfly lacewing antlionfly beanmoth cicada'},
  {id:'hats',name:'HARD HATS',short:'HARD HATS',ok:'ladybug stag scarab darkbeetle fungus jewel hercules rhino elephant diver whirligig weevil bombardier stinkbug'},
  {id:'wet',name:'WET ALL OVER',short:'WET',ok:'strider boatman backswim caddis whirligig diver raft waterbug isopod slug'},
  {id:'legs',name:'GREAT LEGS',short:'LEGS',ok:'cricket dlocust strider raft millipede stickbug mantis scorpion desertant orchid crabspider'},
  {id:'pretend',name:'PRETENDING TO BE SOMETHING ELSE',short:'PRETENDERS',ok:'orchid stickbug treehopper crabspider atlas backswim hawkmoth caddis silkmoth trapdoor potato'},
  {id:'glow',name:'SHINY THINGS',short:'SHINY',ok:'firefly glowworm jewel dragonfly scarab whirligig ladybug luna cometfly fungus'},
];
TH.forEach(t=>{t.set=new Set(t.ok.split(' '));});
/** know, hand, nerve: what a dearer cup adds to what they know, to how fast they stop, and to how nervous the bugs are · rest: the longest pause between two goes · cap: they stop opening a jar worth that much, until the last (late) seconds, when everybody who isn't in front does */
const CUPS={sprout:{name:'SPROUT CUP',k:'s',lvl:[22,25],know:-.05,hand:0,nerve:0,rest:340,cap:30,late:18,col:'#6cc060'},silver:{name:'SILVER CUP',k:'sk',lvl:[32,38],know:0,hand:.01,nerve:.08,rest:300,cap:33,late:18,col:'#c4d0e0'},kings:{name:"KING'S CUP",k:'k',lvl:[44,50],know:.03,hand:.02,nerve:.15,rest:260,cap:37,late:18,col:'#f0b830'}};
const RAR=[5,12,20,30],RARN=['COMMON','UNUSUAL','RARE','LEGENDARY'];
/** Points out of 100 (a golden one can go over). cond: 5 never scared, 1 scared */
function points(b,th=BO.theme){if(b.id==='potato')return{size:12,rare:0,cond:4*b.cond,theme:0,gold:0,total:12+4*b.cond-20};
  const s=SP[b.id],size=Math.round(s[1]+b.sz*15),rare=RAR[s[0]],cond=b.cond*4,theme=th.set.has(b.id)?20:0,gold=b.gold?10:0;return{size,rare,cond,theme,gold,total:size+rare+cond+theme+gold};}
const est=(b,th)=>points(b,th).total;
const cmOf=b=>{const c=SP[b.id][2]*(.75+b.sz*.5);return c>=10?Math.round(c)+' cm':c.toFixed(1)+' cm';};
/** The level at which each grown-up grew up: on safari you never meet one younger than that */
const GROWN={};for(const id in BUGS){const v=BUGS[id].evo;if(Array.isArray(v))GROWN[v[1]]=v[0];}
const mkBug=(id,o={})=>Object.assign({id,lv:BO.saf?Math.max(BO.level(),GROWN[id]||0):BO.level(),gold:false,sz:Math.pow(Math.random(),.9),cond:5},o);

// ═════════════ WHO YOU ARE UP AGAINST ═════════════
// What they shout.
const WHO={
  pip:{spot:['I SEE ONE!','HEY! BUG!','THERE!'],got:['GOT IT! GOT IT!','IT LIKES ME!','LOOK! LOOK! LOOK!'],miss:['COME BACK!','SO FAST!','MY SHOE!'],lost:['AW! GOOD ONE!',"YOU'RE SO QUICK!"],mine:['HAHA! MINE!'],idle:['BUGS BUGS BUGS',"WHERE'S THE DUCK?"]},
  margo:{spot:['Now THAT is a bug.','Hello, big guy.','Shh. Nobody breathe.'],got:['HA! Look at the SIZE!','Come here, you.'],miss:['Bah! Slippery!','It winked at me.'],lost:['Fair catch, kid!'],mine:['Too slow, kid!'],idle:['Something HUGE lives here.','Boots off? No. Boots on.']},
  sal:{spot:['That one is royal property.','I saw it first. Yesterday.'],got:['The crown is pleased!','I arrested it.'],miss:['It has been banished.','I let it go. Out of mercy.'],lost:['Treason!','I shall write to myself about this.'],mine:['The King takes his share!','Ha! Thank you!'],idle:['Nothing to see. No glue here.','Kings do not sweat. This is dew.']},
  tomi:{spot:['Page twelve!','Approach from downwind.','Bug sighted. 14:07.'],got:['Textbook!','That is a badge.'],miss:['That is not in the book.','I followed ALL the steps.'],lost:['A legal catch. I checked.'],mine:['Rule six! First to net!'],idle:['Checkpoint clear.','Forty-one badges. Forty-two soon.']},
  pettibone:{spot:['Oh my. Oh my word.','Is that...? It is.'],got:['For the museum!','Exquisite. Hello.'],miss:['My glasses!','I blinked. I always blink.'],lost:['Oh, well spotted.'],mine:['Forgive me! Rare ones first!'],idle:['Common. Common. Leaf.','I have a frame ready.']},
  jesse:{spot:['There you are.','Easy. Easy.'],got:['Hi.','Still got it.'],miss:['Yeah. I would too.','Fair enough.'],lost:['Knew you would.','Show-off.'],mine:['Too slow.'],idle:['You always did go for the pond.','Watch your feet.']},
  saf_lost:{spot:['Is that the gift shop?','Excuse me. Do you live here?'],got:['Oh! It was in my hat.','It seems to know the way.'],miss:['It said left.','I was only asking.'],lost:['You know your way around!'],mine:['I was aiming for the exit.'],idle:['I have seen that tree before.','Nine days. Nice weather for it.']},
  saf_dora:{spot:['Hello, dear. Hold still.'],got:['Hundred and five. Still got it.','Into the purse.'],miss:['Naughty.'],lost:['Nice swing, dear.'],mine:['Age before beauty!'],idle:['I knew this pond when it was a puddle.','Ollie! Not in your mouth!']},
  saf_ollie:{spot:["THAT ONE'S MINE!",'DORA! LOOK!'],got:["I GOT IT! I'M FIVE!","It's called STEVE."],miss:['STEVE! COME BACK!'],lost:['I saw it SECOND!'],mine:['TOO SLOW, {GRANDPA|GRANDMA}!'],idle:['Are we at the bugs YET?',"I've got a SANDWICH."]},
  barb:{spot:['Ooh, look at you.'],got:['Come to Barb, gorgeous.'],miss:['Playing hard to get!'],lost:['Good hands, sugar!'],mine:['You snooze, you lose!'],idle:['Clyde! CLYDE! Thermos!']},
  clyde:{spot:['Mm. There.'],got:['Mm.'],miss:['Mm?'],lost:['Mm-hm.'],mine:['Tide waits for nobody.'],idle:['Nice day for it.']},
  zara:{spot:['Tracks. Fresh.'],got:['Never saw me.'],miss:['Good ears.'],lost:['You learn fast.'],mine:['Desert rules!'],idle:['So much water.']},
  elrey:{spot:['HÉRCULES SEES YOU.'],got:['HÉRCULES IS GENTLE.'],miss:['HÉRCULES RESPECTS IT.'],lost:['HÉRCULES CLAPS.'],mine:['HÉRCULES WAS FIRST.'],idle:['HÉRCULES SMELLS A FLOWER.']},
  winks:{spot:['I used to hate these.'],got:["Hello. I'm... sorry."],miss:['I deserved that.'],lost:['Well played.'],mine:['Old habits.'],idle:['I slept nine hours.']},
};
/** How they play. know: does the right thing for this kind · hand: stops in time · ring: each ring · far: throws from two tiles · runs, or frames per tile · rest: factor on the pause · see: tiles · wild: never stops opening the jar
 *  want(e,b): how much they'd like it · open(e,b): worth letting the old one go? Your own bots are at the end of the file. */
/** The best jar that isn't yours */
const near=(e,b,k)=>man(e,b)*k,best=(e,g)=>Math.max(0,...g.all().filter(q=>q!==e&&q.jar).map(q=>q.jar.v));
const PLAY={
  pip:{wild:1,know:.35,hand:.15,ring:.6,far:.8,runs:1,rest:.7,wrong:['chase','chase','walk'],want:(e,b,g)=>60-near(e,b,4),open:()=>true},
  margo:{know:.75,hand:.85,ring:.8,far:.2,pace:15,see:13,rest:1.3,want:(e,b,g)=>SP[b.b.id][1]*5+b.b.sz*12-near(e,b,1),open:(e,b,g)=>SP[b.b.id][1]+b.b.sz*15>SP[e.jar.id][1]+e.jar.sz*15+2},
  sal:{know:.55,hand:.6,ring:.7,far:.6,runs:1,rest:.8,sal:1,want:(e,b,g)=>(b===g.me.tgt?75:est(b.b,g.theme)*.5)-near(e,b,2),open:(e,b,g)=>est(b.b,g.theme)>e.jar.v+3},
  tomi:{know:.9,hand:.92,ring:.85,far:0,pace:12,rest:1.3,round:['meadow','wood','look','rocks','glass','pond'],want:(e,b,g)=>(g.theme.set.has(b.b.id)?45:-10)+est(b.b,g.theme)*.4-near(e,b,2),open:(e,b,g)=>e.jar.v<60&&est(b.b,g.theme)>e.jar.v},
  pettibone:{wild:1,know:.8,hand:.9,ring:.55,far:.3,pace:16,rest:1.2,see:60,rare:1,want:(e,b,g)=>SP[b.b.id][0]>=2?95-near(e,b,.6):SP[b.b.id][0]===1&&!e.jar&&g.t>2400?30-near(e,b,2):-99,open:(e,b,g)=>SP[b.b.id][0]>SP[e.jar.id][0]},
  jesse:{know:.9,hand:.92,ring:.88,far:.15,runs:1,rest:1,kind:1,want:(e,b,g)=>est(b.b,g.theme)*1.2-near(e,b,2)-10,open:(e,b,g)=>{const top=best(e,g),v=est(b.b,g.theme);if(g.cup==='sprout'&&e.jar.v>=60)return false;return e.jar.v<=top?v>Math.max(top-6,e.jar.v+4):v>e.jar.v+15&&g.prog()<.6;}},
  saf_dora:{know:.95,hand:.98,ring:.9,far:.1,pace:24,rest:1.2,want:(e,b,g)=>60-near(e,b,4)},
  saf_ollie:{know:.3,hand:.2,ring:.6,far:.8,runs:1,rest:.7,wrong:['chase','walk'],want:(e,b,g)=>60-near(e,b,4)},
  saf_lost:{know:.35,hand:.5,ring:.6,far:.4,pace:18,rest:1.2,want:(e,b,g)=>50-near(e,b,4)},
  zara:{know:.85,hand:.9,ring:.85,far:.3,runs:1,rest:.9,gifts:70,want:(e,b,g)=>est(b.b,g.theme)-near(e,b,2),open:(e,b,g)=>est(b.b,g.theme)>e.jar.v+4},
  clyde:{know:.9,hand:.95,ring:.9,far:.6,pace:14,rest:.9,want:(e,b,g)=>50+est(b.b,g.theme)*.5-near(e,b,4),open:(e,b,g)=>est(b.b,g.theme)>e.jar.v+5},
  barb:{know:.6,hand:.4,ring:.75,far:.7,runs:1,rest:.8,want:(e,b,g)=>60+est(b.b,g.theme)*.2-near(e,b,4),open:(e,b,g)=>est(b.b,g.theme)>e.jar.v},
  winks:{know:.92,hand:.95,ring:.9,far:.15,runs:1,rest:1,want:(e,b,g)=>est(b.b,g.theme)*1.3-near(e,b,2),open:(e,b,g)=>e.jar.v<70&&est(b.b,g.theme)>e.jar.v+2},
  elrey:{wild:1,know:.7,hand:.6,ring:.85,far:.8,runs:1,rest:.9,see:13,want:(e,b,g)=>SP[b.b.id][1]*5+est(b.b,g.theme)*.3-near(e,b,1),open:(e,b,g)=>est(b.b,g.theme)>e.jar.v+3},
};
for(const k in PLAY)PLAY[k]=Object.assign({open:(e,b,g)=>est(b.b,g.theme)>e.jar.v+6,wrong:['walk','walk','freeze','chase'],see:9},PLAY[k]);
/** Scramble, by theme: whose fault, what happened, who comes pouring out, the prize among them, and where */
const SCR={stripes:['margo','$ leaned on a beehive!',['bee','honeybee','hornet'],'hornet','meadow'],wings:['pip','$ left the greenhouse open!',['monarch','silkmoth','lacewing','hawkmoth'],'atlas','meadow'],hats:['sal','$ dropped a whole picnic!',['ladybug','darkbeetle','scarab','stinkbug','stag'],'rhino','wood'],
  wet:['','It is raining water bugs!',['boatman','diver','raft','strider'],'waterbug','pond'],legs:['tomi','$ blew the wrong whistle!',['cricket','dlocust','desertant','crabspider'],'mantis','rocks'],pretend:['pettibone','A bush got up and walked off!',['stickbug','treehopper','crabspider','silkmoth'],'orchid','wood'],glow:['jesse','$ found the firefly switch!',['firefly','ladybug','glowworm','scarab'],'luna','wood']};
/** Three of the list, never the same three twice in a row. n: how many contests or visits there were. Lost two in a row: an easier crowd, and nobody says so */
const CAST3={sprout:['pip','margo','sal','tomi','pettibone','jesse'],silver:['margo','tomi','pettibone','zara','barb','clyde','sal'],kings:['tomi','margo','winks','elrey','zara','clyde','pettibone']},
  EASY3={sprout:['pip','margo','pettibone'],silver:['pettibone','barb','sal'],kings:['pettibone','elrey','margo']},
  VISIT3={sprout:['pip','margo','sal','tomi','pettibone','saf_dora','saf_ollie','saf_lost'],silver:['barb','clyde','zara','margo','tomi','pip','saf_dora'],kings:['jesse','winks','elrey','zara','clyde','margo']};
const draw3=(L,n)=>{const r=seeded(n*7919+13),a=L.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a.slice(0,3);};
/** Jesse is off on his own between chapter 5 and the end */
const here=id=>id!=='jesse'||!flag('contest_done')||!!flag('gameDone');
const rosterFor=(cup,n)=>{if(!flag('contest_done'))return['pip','margo','jesse'];if((recs().bad||0)>=2)return EASY3[cup];const L=CAST3[cup].filter(here);return cup==='kings'?['jesse',...draw3(L,n).slice(0,2)]:draw3(L,n);};
const crowdFor=(cup,n)=>(stamps().bad||0)>=2?cup==='sprout'?['pip','saf_lost','saf_ollie']:['pip','saf_ollie',cup==='kings'?'margo':'barb']:draw3(VISIT3[cup].filter(here),n+3);
// two people meet on a path
const PAIRS=[['margo','pip','Slow DOWN, kid!',"CAN'T!"],['sal','tomi','I am exempt from rules.','Page nine says no.'],['jesse','sal','Is that glue?','It is ROYAL glue.'],['pettibone','pip','Is it rare?','IT IS GREEN!'],['margo','pettibone','Seen anything big?','Seen anything small?'],['tomi','pip','No running!','NO WALKING!'],['jesse','margo','Lost?','Never. ...Which way is out?'],['jesse','tomi','Nice sash.','It is regulation.'],['sal','margo','You may bow.','You may move.'],['pettibone','sal','Your Majesty.','FINALLY.'],['jesse','pettibone','Try the hill.','You are too kind.'],['jesse','pip','Boo.','AAAA! Again!'],['elrey','winks','HÉRCULES.','Evening.'],['barb','clyde','Hat!','Mm.'],['saf_dora','saf_ollie','Not in your mouth!','MMF!']];
const recs=()=>flag('saf_rec')||{n:0,wins:0,best:0,last:0,by:{},cups:{}};

// ═════════════ THE PARK: bugs, people and nets ═════════════
// One set of rules. You and the three others go through the same noise(), odds(), swing() and done(); the test bots are the
// others' code with your name on it. A person is {x,y,p:how they play,lim:nets left,drops,jar,got,v:score,w:frames until the next
// thing,act:1 throwing · 2 in the close-up,still:frames without a step}. BO.me is you.
// A bug is a World ent with {b:{id,lv,gold,sz,cond},way,st,t}. st: calm cue look · song scue hush · under cue up · fly dazed pant dead drink curl
const DUR=120*60,LAST=45*60,SUN=150*60;
const HELD={up:1,pant:1,dead:1,drink:1},SIX=[1,2,4,1,5,2];
/** Frame-counted delays that only run while the park does */
const later=[];const setTimeoutF=(fn,n)=>later.push([World.t+n,fn]);
const BO={
  on:false,dusk:false,theme:TH[0],cup:'sprout',t:0,f:0,total:DUR,bugs:[],riv:[],drops:[],feed:[],bot:null,conf:[],saf:null,ring:0,loud:0,turn:0,me:{you:1,id:'you',rid:'you',got:[],shy:new Map(),sorts:new Set(),lim:0,drops:0},
  get jar(){return this.me.jar||null;},set jar(b){this.me.jar=b;},
  get nets(){return this.me.lim;},
  /** The contest inside a visit, while it is running */
  get bell(){const B=this.saf&&this.saf.bell;return B&&B.live&&!B.over?B:null;},
  all(){return[this.me,...this.riv];},
  /** off (the Great Bug-Off) · five sorts jar (the bell) · last (THE LAST ONE) · visit */
  mode(){const B=this.bell;return B?B.kind:this.on?'off':this.saf&&this.saf.last?'last':'visit';},
  jars(){const m=this.mode();return m==='off'||m==='jar';},
  /** The last seconds of a jar contest: you still see what the others have, but not what it is worth */
  covered(){return this.jars()&&this.left()<=(this.on?20:15);},
  /** Seconds until the horn */
  left(){const B=this.bell;return(B?B.total-B.t:this.total-this.t)/60;},
  prog(){const B=this.bell;return B?B.t/B.total:clamp(this.t/this.total,0,1);},
  k(){const V=this.saf;return this.on?clamp(this.t/this.total,0,1):this.dusk?1:V&&V.sky||0;},
  /** The sky goes by the sun or by the nets you have thrown, whichever is further on, and never in a jump. .8 is THE LAST ONE, 1 is night */
  dayEnds(V){if(V.qual||V.bell)return;const to=V.last?.8+.2*clamp(V.last.t/LAST,0,1):.8*Math.max(clamp(V.sun/(V.sun0-LAST),0,1),1-clamp(this.me.lim/(V.nets0+(V.plus||0)),0,1));V.sky=Math.max(V.sky,Math.min(to,V.sky+1/900));},
  light(){if(this.dusk)return'#e8a89c';const k=this.k();if(k<=.25)return'day';const S=['#ffffff','#fffaf0','#fff0d4','#ffd8a8','#f0b098'],u=clamp((k-.25)/.75,0,1)*3.99,i=Math.floor(u);return mixHex(S[i],S[i+1],u-i);},
  level(){const c=CUPS[this.cup],p=partyLevel();if(this.saf)return clamp(Math.round(p-2+rnd(-1.6,1)),c.lvl[0]-2,Math.max(c.lvl[1],p-1));return clamp(Math.round(p-1+rnd(-1.4,1.4)),c.lvl[0],this.cup==='sprout'?c.lvl[1]:Math.max(c.lvl[1],p));},
  // ── the ground ──
  /** Which tiles belong to which place, and a fast walkability grid */
  map(){const m=World.map,W=m.w,H=m.h;this.W=W;this.H=H;this.grid=new Uint8Array(W*H);const T={meadow:[],pond:[],wood:[],rocks:[],glass:[],look:[]};this.tiles=T;
    for(let y=0;y<H;y++)for(let x=0;x<W;x++)this.grid[y*W+x]=World.ground(x,y)&&!World.exitAt(x,y)?1:0;
    for(const e of World.ents)if(e.solid&&e.def)this.grid[e.y*W+e.x]=0;
    // only places you can really walk to
    const seen=new Uint8Array(W*H),q=[30+43*W];seen[q[0]]=1;while(q.length){const c=q.pop();for(const d of[1,-1,W,-W]){const n=c+d;if(n<0||n>=W*H||seen[n]||!this.grid[n])continue;seen[n]=1;q.push(n);}}this.reach=seen;
    for(let y=2;y<H-3;y++)for(let x=2;x<W-2;x++){const k=World.kind(x,y),g=seen[y*W+x];
      if(x>=46&&x<=54&&y>=21&&y<=28){if(g)T.glass.push([x,y]);}
      else if(k==='water'||k==='shallow'&&x>18&&x<42){if(y>14&&y<32&&x>18&&x<42&&[[1,0],[-1,0],[0,1],[0,-1]].some(([a,b])=>seen[(y+b)*W+x+a]))T.pond.push([x,y]);}
      else if(!g||k==='pave'||k==='planks')continue;
      else if(x<=20&&y<=18)(k==='path'?chance(.3):1)&&T.wood.push([x,y]);
      else if(x>=43&&y<=17&&(k!=='path'||chance(.3)))T.rocks.push([x,y]);
      else if(x>=25&&x<=42&&y<=10)T.look.push([x,y]);
      else if(x<=19&&y>=20&&(k!=='path'||chance(.25)))T.meadow.push([x,y]);}
    // nothing sits where a tree, a roof or a parasol is in the way
    const hid=this.hid=new Uint8Array(W*H);for(const o of World.objs||[]){const d=o.def;if(o.o.flat||d.flat||d.missing)continue;const s=typeof d.size==='function'?d.size(o.o):d.size||[o.w*TS,o.h*TS],cx=(o.x+o.w/2)*TS+(d.ox||0),by=(o.y+o.h)*TS+(d.oy||0);for(let y=Math.max(0,o.y+o.h-1-Math.ceil(s[1]/TS));y<o.y+o.h-1;y++)for(let x=Math.max(0,Math.floor((cx-s[0]/2)/TS)-1);x<=Math.min(W-1,(cx+s[0]/2)/TS+1);x++)if(Math.abs(x*TS+8-cx)<s[0]/2+2&&y*TS+10>by-s[1])hid[y*W+x]=1;if(d===OBJ.hive_skep||d===OBJ.haystack)for(let y=o.y;y<=o.y+o.h;y++)for(let x=o.x-1;x<=o.x+o.w;x++)hid[y*W+x]=1;}
    for(const h in T){const L=T[h].filter(([x,y])=>!hid[y*W+x]);if(L.length>12)T[h]=L;}
    this.pond=new Set(T.pond.map(([x,y])=>y*W+x));},
  ok(x,y){return x>1&&y>1&&x<this.W-2&&y<this.H-3&&!!this.reach[y*this.W+x];},
  inGlass:(x,y)=>x>=46&&x<=54&&y>=21&&y<=28,
  path(sx,sy,goal,max=2600){const W=this.W,G=this.grid,R=this.reach,N=W*this.H,from=(BO._f||(BO._f=new Int32Array(N))).fill(-1),q=(BO._q||(BO._q=new Int32Array(N)));let a=0,b=0;const s=sy*W+sx;q[b++]=s;from[s]=s;while(a<b&&a<max){const c=q[a++];if(goal(c%W,c/W|0)){const out=[];let n=c;while(n!==s){out.push(n);n=from[n];}return out.reverse();}for(const d of[1,-1,W,-W]){const n=c+d;if(n<0||n>=N||from[n]>=0||!G[n]||!R[n])continue;from[n]=c;q[b++]=n;}}return null;},
  // ── coming and going ──
  add(def,o){MAPS.safaripark.npcs.push(def);const e=World.mk(Object.assign({id:def.id,kind:'npc',def,hx:o.x,hy:o.y,solid:false,wait:0},o));World.ents.push(e);return e;},
  drop(e){if(!e||e.gone)return;e.gone=true;this.bugs=this.bugs.filter(b=>b!==e);if(this.mute)return;const n=MAPS.safaripark.npcs,i=n.indexOf(e.def);if(i>=0)n.splice(i,1);},
  /** Everything the contest put on the map goes away again */
  clear(){for(const e of[...this.bugs,...this.riv])this.drop(e);this.bugs=[];this.riv=[];this.drops=[];this.on=false;this.saf=null;this.star=null;this.ff=0;Object.assign(this.me,{jar:null,tgt:null,act:0,w:0,hold:null});setFlag('saf_on',0);setFlag('noTravel',0);},
  /** Somebody with a net */
  person(e,p,o={}){const C=CUPS[this.cup];return Object.assign(e,{p,w:rint(5,40),act:0,b:null,jar:null,old:null,got:[],v:0,at:1e9,drops:2,lim:undefined,still:0,tgt:null,path:null,stop:0,shy:new Map(),sorts:new Set(),know:e.you?p&&p.know:clamp(p.know+C.know,.05,.97),hand:e.you?p&&p.hand:clamp(p.hand+C.hand,.05,.98)},o);},
  // ── bugs ──
  lists(h){const k=CUPS[this.cup].k,V=this.saf;return V?HAB[h].list.filter(l=>(TIER[l[0]]||0)<=TICK[V.cup].tier).map(l=>[l[0],this.luck(l[0],l[1])]):HAB[h].list.filter(l=>!l[2]||l[2].includes(k==='s'?'!':k==='sk'?'s':'k'));},
  /** Which place are you standing nearest to */
  around(){const p=this.me,n=[];for(const h in this.tiles){let c=0;for(const[x,y]of this.tiles[h]){const d=Math.abs(x-p.x)+Math.abs(y-p.y);if(d>=5&&d<=12)c++;}if(c>4)n.push([h,Math.min(c,40)]);}return n.length?wpick(n):null;},
  spawn(h,o={}){const q=this.me;if(!h)h=o.id?homeOf(o.id):wpick([['meadow',5],['pond',4],['wood',5],['rocks',4],['glass',3],['look',2]]);const id=o.id||wpick(this.lists(h)),T=o.T||this.tiles[h],near=o.near||!o.first&&chance(.4);if(!T.length)return null;let x,y;
    for(let i=0;i<60;i++){[x,y]=pick(T);if(o.T&&i>20)break;const d=Math.abs(x-q.x)+Math.abs(y-q.y);if(d<4)continue;if(near&&i<35&&(d>12||d<5))continue;if(this.bugs.some(b=>Math.abs(b.x-x)+Math.abs(b.y-y)<2))continue;break;}
    const gold=o.gold!==undefined?o.gold:!this.mute&&chance((hasPerk('golden')?2:1)*(this.saf?1/90:o.rare?.12:.02)),b={id,lv:20,gold:!!gold,sz:Math.pow(Math.random(),.9),cond:5};if(!this.mute)Object.assign(b,mkBug(id,{gold:!!gold}));if(o.sz)b.sz=o.sz;
    const base={b,hab:h,x,y,way:WAY[id]||'walk',mv:SP[id][4],nv:clamp(SP[id][3]+CUPS[this.cup].nerve,.05,.95),r:0,st:'calm',t:0,sc:0,breath:K.breath,jumps:0,dis:0,fl:0,last:-999,held:null,rare:!!o.rare,seen:0};
    let e;if(this.mute)e=Object.assign({hx:x,hy:y},base);else{e=this.add({id:'sb'+(this.seq=(this.seq||0)+1),name:nameOf(b),noturn:true,safbug:1},Object.assign({bugSprite:id,sprite:'pip',gold:b.gold,dir:pick(['left','right'])},base));if(!o.first)World.burst(x*16+8,y*16+8,o.rare||gold?'star':'leaf',o.rare?10:5,o.rare||gold?{c:'#ffe860'}:{c:'#8cd06c'});}
    e.r=e.nv<.3?K.near:K.far;this.settle(e,1);this.bugs.push(e);return e;},
  /** Back to what it does when nobody bothers it */
  settle(b,first){const u=first?Math.random():1;b.st='calm';b.t=1e9;switch(b.way){case'freeze':b.t=(K.calm0-K.calm1*b.nv)*rnd(.75,1.25)*u;break;case'song':b.st=first&&chance(.5)?'hush':'song';b.t=rnd(...K[b.st])*u;break;case'wait':b.st='under';b.t=rnd(...K.under)*u;break;case'nectar':b.t=rnd(...K.flit)*u;}},
  fits(b,x,y){return b.mv==='swim'?this.pond.has(y*this.W+x):this.ok(x,y)&&!this.hid[y*this.W+x]&&(b.hab==='glass')===this.inGlass(x,y);},
  land(b,dx,dy,n){let best=null,bv=-9;for(let y=b.y-n;y<=b.y+n;y++)for(let x=b.x-n;x<=b.x+n;x++){const d=Math.hypot(x-b.x,y-b.y);if(d>n+.4||d<1||!this.fits(b,x,y))continue;const v=((x-b.x)*dx+(y-b.y)*dy)-Math.abs((x-b.x)*dy-(y-b.y)*dx)*.8+Math.random()*.4;if(v>bv){bv=v;best=[x,y];}}return best||[b.x,b.y];},
  go(b,to,sp,then){b.to=to;b.st='fly';b.then=then;b.t=b.n0=Math.max(10,Math.hypot(to[0]-b.x,to[1]-b.y)*sp);b.gl=0;if(!this.mute&&to[0]!==b.x)b.dir=to[0]>b.x?'right':'left';},
  away(b,e,n){const dx=b.x-e.x,dy=b.y-e.y,l=Math.hypot(dx,dy)||1;return this.land(b,dx/l,dy/l,n);},
  /** How many scares until it leaves the park */
  scares(){const V=this.saf;return V&&(V.eve||V.last)&&!this.bell?1:2;},
  startle(b,e){if(b.st==='fly'||b.held||b.gone)return;b.sc++;b.b.cond=1;b.by=e;if(e.you)this.n('scare');this.sfx(b,'squeak',.5);if(!this.mute){b.scared=1;if(e.you)Input.buzz(18);}
    if(b.sc>=(b.lastone?2:this.scares())&&!b.tame){this.leave(b);return;}const[n,sp]=FLEE[b.mv];this.go(b,this.away(b,e,n),sp,'dazed');},
  /** It has had enough of the park */
  leave(b){if(!this.mute){World.burst(b.px+8,b.py+8,b.mv==='swim'?'drop':'leaf',8);this.sfx(b,'rustle',.5);if(b===this.star)this.star=null;(this.ghosts=this.ghosts||[]).push({id:b.b.id,gold:b.b.gold,x:b.px,y:b.py,dir:b.dir,t:0,dx:b.by?Math.sign(b.x-b.by.x)||1:1,mv:b.mv});}this.drop(b);},
  bugTick(b){if(b.held)return;if(!this.mute&&!this.bot&&!Opts.timing&&HELD[b.st]&&this.minds(b)&&hyp(b,this.me)<=6)return;if(--b.t>0)return;const was=b.st;this.next(b);if(!this.mute&&b.st!==was)this.tell(b,was);},
  next(b){const st=b.st;
    if(st==='fly'){[b.x,b.y]=b.to;if(b.then==='dazed'){b.st='dazed';b.t=K.daze;}else if(b.then==='pant'){b.st='pant';b.t=K.pant;}else if(b.then==='drink'){b.st='drink';b.t=K.drink;}else this.settle(b);return;}
    if(st==='dazed'||st==='drink'){if(b.drop){b.drop.t=0;b.drop=null;}this.settle(b);return;}
    if(st==='pant'){b.breath=K.breath;b.st='calm';b.t=1e9;return;}
    if(st==='dead'){b.wise=1;b.st='calm';b.t=1e9;this.wander(b);return;}
    switch(b.way){
      case'freeze':if(st==='calm'){b.st='cue';b.t=K.cue;}else if(st==='cue'){b.st='look';b.t=K.look;}else{this.settle(b);if(chance(.3))this.wander(b);}return;
      case'song':if(st==='song'){b.st='scue';b.t=K.songCue;}else if(st==='scue'){b.st='hush';b.t=rnd(...K.hush);}else{b.st='song';b.t=rnd(...K.song);}return;
      case'wait':if(st==='under'){b.st='cue';b.t=K.ripple;this.rise(b);}else if(st==='cue'){b.st='up';b.t=K.up;}else{b.st='under';b.t=rnd(...K.under);}return;
      case'nectar':{const d=this.minds(b)&&this.drops.find(d=>d.t>0&&!d.b&&Math.hypot(d.x-b.x,d.y-b.y)<=K.sip);if(d){d.b=b;b.drop=d;this.go(b,[d.x,d.y],8,'drink');}else this.flit(b);return;}
      default:this.settle(b);}},
  /** It comes up where nobody moves: close to whoever has stood still for long enough */
  rise(b){const e=this.all().filter(e=>e.still>K.still&&hyp(e,b)<=K.call).sort((p,q)=>hyp(p,b)-hyp(q,b))[0];if(!e)return;let c=[];if(this.wet(b))c=this.tiles.pond.filter(([x,y])=>Math.hypot(x-e.x,y-e.y)<=2.1&&Math.hypot(x-b.x,y-b.y)<=K.call);else if(b.b.id==='scorpion')c=DIRN.map(d=>[e.x+DIRS[d][0]*2,e.y+DIRS[d][1]*2]).filter(([x,y])=>this.fits(b,x,y));if(c.length)this.shift(b,...pick(c),K.ripple);},
  /** A short way on foot, without a change of mind */
  shift(b,x,y,n){b.gx=b.x;b.gy=b.y;b.gn=b.gl=n;b.x=x;b.y=y;if(x!==b.gx)b.dir=x>b.gx?'right':'left';},
  wander(b){const[a,c]=DIRS[pick(DIRN)];if(this.fits(b,b.x+a,b.y+c))this.shift(b,b.x+a,b.y+c,26);},
  flit(b,e){b.fl+=e?1:0;if(b.fl>7){this.leave(b);return;}const a=rnd(0,6.28);this.go(b,e?this.away(b,e,3):this.land(b,Math.cos(a)*.6+(b.hx-b.x)*.2,Math.sin(a)*.6+(b.hy-b.y)*.2,3),7,'calm');},
  down(b){b.st='under';b.t=rnd(...K.under);},
  /** Somebody takes a step. Everything that matters about being quiet is in here */
  noise(e,run){for(const b of[...this.bugs]){if(b.held||b.st==='fly'||b.gone||b.tame)continue;if(Math.abs(b.x-e.x)>7||Math.abs(b.y-e.y)>7)continue;const d=hyp(b,e),was=b.st;if(was==='dazed'){if(b.by===e&&d<=4&&(run||chance(.5)))this.startle(b,e);continue;}
    switch(b.way){
      case'freeze':{const r=!run&&this.tall(e.x,e.y)?K.grass:this.eye(b,e);if(run&&d<=r+1||was==='look'&&d<=r)this.startle(b,e);break;}
      case'song':if(was==='hush'&&d<=K.ear)this.startle(b,e);break;
      case'chase':if(was==='calm'&&d<=K.jump){if(this.f-b.last>K.rest)b.breath=K.breath;b.breath--;b.jumps++;if(b.jumps>K.jumps){this.leave(b);break;}this.go(b,this.away(b,e,4),4,b.breath<=0?'pant':'calm');b.last=this.f+b.t;}break;
      case'scare':if(run&&d<=K.bang&&was==='calm'){if(b.wise)this.startle(b,e);else{b.st='dead';b.t=K.dead;}}break;
      case'wait':if(d<=K.wake){if(was==='up'||was==='cue'){this.down(b);if(++b.dis>4)this.leave(b);}else b.t=Math.max(b.t,70);}break;
      case'walk':if(run&&d<=K.heavy&&(was==='calm'||was==='curl')){b.st='curl';b.t=K.curl;b.b.cond=1;if(e.you&&!b.cu)this.n('scare');b.cu=1;}break;
      case'nectar':if(was==='calm'&&(run&&d<=3.2||d<=2.1))this.flit(b,e);}
    if(!this.mute&&b.st!==was&&!b.gone)this.tell(b,was);}},
  wet(b){return this.pond.has(b.y*this.W+b.x);},
  tall(x,y){return World.kind(x,y)==='tall';},
  /** In THE LAST ONE there is only one bug left that matters */
  minds(b){const V=this.saf;return!V||!V.last||!!this.bell||!!b.lastone;},
  /** Is somebody close enough to a watcher to go on tiptoe */
  wary(e){return this.bugs.some(b=>b.way==='freeze'&&this.minds(b)&&!b.held&&b.st!=='fly'&&b.st!=='dazed'&&hyp(b,e)<=this.eye(b,e)+1);},
  /** How far a watcher sees this one. A hat that bugs notice less counts here too */
  eye(b,e){return b.r-(this.worn('quiet',e)?.7:0);},
  worn(k,e){return!!e.you&&!this.mute&&!this.bot&&hasPerk(k);},
  // ── nets ──
  /** It is busy, tired or on its back: as good as in the net */
  gift(b,e){return b.st==='dazed'&&b.by!==e||b.st==='pant'||b.st==='dead'||b.st==='drink';},
  pair(b,e){if(b.st==='dead')return K.flat;if(b.st==='pant')return K.tired;if(this.gift(b,e))return K.gift;if(b.st==='dazed')return K.alert;switch(b.way){case'freeze':return b.st==='calm'?K.ready:K.alert;case'song':return b.st==='hush'?K.alert:K.sing;case'chase':return K.alert;case'scare':return b.wise?K.alert:K.cling;case'wait':return b.st==='up'?K.air:b.st==='cue'?K.alert:K.deep;case'nectar':return K.wing;}return b.st==='curl'?K.alert:K.slow;},
  odds(b,d,e){const V=this.saf,R=V&&V.row;if(b.tame)return 1;return clamp(this.pair(b,e)[d<=1.5?0:1]-SP[b.b.id][0]*K.rar-(e.you&&R&&R.id===b.b.id&&!this.bell?R.n*K.row:0)+(this.worn('catch',e)?K.hat:0),.03,.99);},
  swing(e,b){if(e.act||b.held||b.gone||b.st==='fly'||e.lim<=0)return false;if(e.lim!==undefined)e.lim--;b.held=e;e.b=b;e.thr=(e.thr||0)+1;e.act=1;e.res=chance(this.odds(b,hyp(e,b),e));e.w=K.wind;
    if(!e.you||this.bot){const r=SP[b.b.id][0];if(e.res&&r)for(let i=0;i<r;i++)if(!chance(e.p.ring))e.res=false;e.w+=(e.you?0:50)+(e.res&&r?r*K.ring*(e.you?1:.6):0);}
    if(this.jars()){e.old=e.jar;e.jar=null;}
    if(!this.mute){const q=e.you?World.player:e;q.dir=dirTo(e.x,e.y,b.x,b.y);q.swing=14;q.moving=false;q.px=q.x*16;q.py=q.y*16;Sfx('swing',{v:e.you?1:.35});e.stop=0;
      if(e.old)(this.ghosts=this.ghosts||[]).push({id:e.old.id,gold:e.old.gold,x:e.x*16,y:e.y*16-12,dir:'left',t:0,dx:-1,mv:'fly',jar:1});if(e.you){World.path=null;if(e.old&&!flag('saf_lid')){setFlag('saf_lid',1);this.big={s:"LID'S OFF!",sub:'It is leaving!'};}const g=flag('saf_go');if(this.saf&&g&&!g.net){setFlag('saf_go',Object.assign({},g,{net:1}));keep();}}}
    return true;},
  /** The net comes down. For you, anything better than common has to be held on to first: that is the close-up */
  done(e){const b=e.b;if(e.you&&!this.bot&&e.act===1&&e.res&&SP[b.b.id][0]&&!fastT()){e.act=2;const V=this.saf;Scenes.push('saf_net',{e:b,b:b.b,n:SP[b.b.id][0],hab:b.hab}).then(ok=>{if(e.b!==b||e.act!==2)return;e.res=!!ok;if(V===this.saf)this.end(e,b);});return;}this.end(e,b);},
  end(e,b){const m=this.mode(),jm=this.jars();e.act=0;e.b=null;e.path=null;b.held=null;e.tgt=null;const pz=e.you?0:rnd(.3,1)*CUPS[this.cup].rest*(e.p.rest||1)*(jm?1:m==='visit'?2:.6);
    if(e.res){b.by=e;b.net=1;b.b.v=est(b.b,this.theme);e.got.push(b.b);e.w=K.box+pz;const v0=e.v;if(jm){e.jar=b.b;e.v=b.b.v;}else if(m==='sorts'){e.sorts.add(b.b.id);e.v=e.sorts.size;}else e.v++;if(jm||e.v>v0)e.at=this.f;this.caught(e,b,m);this.drop(b);}
    else{if(jm)e.v=0;e.w=(e.you?K.miss:K.miss+30)+pz*.5;this.missed(e,b,m);
      for(const q of this.bugs)if(q!==b&&q.way==='freeze'&&!q.held&&q.st==='calm'&&hyp(q,e)<=3.2){q.st='look';q.t=K.look;if(!this.mute)this.tell(q,'calm');}
      const was=b.st;b.by=e;if(b.tame);else if(b.way==='walk'){b.b.cond=1;if(++b.sc>=3)this.leave(b);else{b.st='curl';b.t=K.curl;}}else if(b.way==='scare'&&!b.wise&&was!=='dead'){b.st='dead';b.t=K.dead;}else if(b.way==='chase'){b.b.cond=1;b.breath=1;b.last=this.f;this.go(b,this.away(b,e,4),4,'calm');}else if(b.way==='wait'){b.dis+=2;b.b.cond=1;this.down(b);if(b.dis>4)this.leave(b);}else if(b.way==='nectar'){b.fl+=3;b.b.cond=1;this.flit(b,e);}else this.startle(b,e);
      if(!this.mute&&!b.gone&&b.st!==was)this.tell(b,was);}
    e.old=null;if(b.drop){b.drop.t=0;b.drop=null;}},
  /** A drop of nectar on the grass, one step toward whoever is meant to smell it */
  pour(e,b){if(e.drops<=0)return false;e.drops--;const s=DIRN.map(d=>({x:e.x+DIRS[d][0],y:e.y+DIRS[d][1],d})).filter(q=>this.ok(q.x,q.y)).sort((p,q)=>b?hyp(p,b)-hyp(q,b):(q.d===World.player.dir)-(p.d===World.player.dir))[0]||{x:e.x,y:e.y};this.drops.push({x:s.x,y:s.y,t:K.drop,by:e});e.w=Math.max(e.w,16);if(e.you)this.n('drops');if(!this.mute){Sfx('drop',{v:e.you?1:.4});World.burst(s.x*16+8,s.y*16+9,'drop',5,{c:'#f898c8'});if(e.you&&s.d)World.player.dir=s.d;}return true;},
  n(k){if(this.log)this.log[k]=(this.log[k]||0)+1;},
  score(e){return this.jars()?e.jar?e.jar.v:0:e.v;},
  // ── the others ──
  /** The last seconds of a jar contest: whoever isn't in front opens the jar for the first thing that is better, and in a hurry a lot goes wrong */
  rush(e){const l=this.left();return this.jars()&&!e.you&&l<=CUPS[this.cup].late/(this.bell?3:1)&&(l>K.shut/(this.bell?2:1)||!e.jar)&&this.all().some(q=>q!==e&&this.score(q)>=this.score(e));},
  pickFor(e){const p=e.p,see=p.see||(e.you?8:9),m=this.mode(),jm=this.jars(),me=this.me,behind=jm&&this.rush(e);let best=null,bv=0;for(const b of this.bugs){if(b.held&&b.held!==e||b.yours&&!e.you)continue;const d=man(e,b),L=b.lastone;if(L?!e.you&&!e.fin:m==='last'&&(e.you||e.fin))continue;if(d>see&&!(L||p.rare&&SP[b.b.id][0]>=2))continue;if(e.you&&!L&&(Math.abs(b.x-e.x)>7||Math.abs(b.y-e.y)>6))continue;if((e.shy.get(b)||0)>this.f)continue;
      if(p.kind&&this.cup==='sprout'&&!L){const q=man(me,b);if(q<=3&&q<d)continue;}
      if(jm&&e.jar&&(behind?est(b.b,this.theme)<=e.jar.v+2:!e.you&&!p.wild&&e.jar.v>=CUPS[this.cup].cap||!p.open(e,b,this)))continue;let v;if(L)v=999;else if(behind)v=60-d*4;else if(jm||e.you||m==='visit'||m==='last')v=p.want(e,b,this);else if(m==='sorts')v=e.sorts.has(b.b.id)?-99:60-d*4;else v=60-d*4;
      if(!L&&this.gift(b,e)&&(e.you?p.gifts:chance(e.know)))v+=(p.gifts||30)*(b.st==='dead'?.4:1);if(b===e.tgt)v+=8;v+=Math.random()*4;if(v>bv){bv=v;best=b;}}return best;},
  roam(e){const p=e.p;if(e.you&&p.roam)return this.spot(p.roam(e,this),e);if(p.sal)return[clamp(this.me.x+rint(-3,3),3,this.W-4),clamp(this.me.y+rint(-3,3),3,this.H-5)];return this.spot(p.round?p.round[(e.rn=(e.rn===undefined?rint(0,5):e.rn)+1)%p.round.length]:pick(['meadow','pond','wood','rocks','glass','look']),e);},
  spot(h,e){const T=this.tiles[h],N=T.filter(t=>Math.abs(t[0]-e.x)+Math.abs(t[1]-e.y)<34);return pick(N.length?N:T);},
  quit(e,n){e.shy.set(e.tgt,this.f+n);e.tgt=null;},
  agent(e){const p=e.p;if(e.w>0){e.w--;if(!e.act&&!e.mvg)e.still++;return;}e.mvg=0;if(e.act)return this.done(e);
    if(e.lim!==undefined&&e.lim<=0){if(this.jars()&&!e.jar){e.lim=1;e.w=300;return;}e.w=60;e.still+=60;return;}
    if(!e.tgt||e.tgt.gone||e.tgt.held&&e.tgt.held!==e||(e.re||0)<this.f){e.re=this.f+rint(30,60);const b=this.pickFor(e),was=e.tgt;if(b!==was){if(was&&was.gone&&was.by===this.me&&was.net&&!this.mute&&!e.you)this.line(e,'lost');e.tgt=b;e.path=null;if(b){e.t0=this.f;e.plan=p.plan||(chance(e.know*(this.rush(e)?K.hurry:1))?b.way:pick(p.wrong||PLANS));if(e.plan==='nectar'&&(e.drops<=0||p.saves&&!p.saves(e,b,this)))e.plan=e.you?p.know>.9?'':'freeze':chance(e.know)?'':'freeze';if(!e.plan)this.quit(e,600);else{e.nec=0;e.pat=0;e.stop=0;e.rr=chance(p.far||.3)?2.1:1.5;if(!this.mute&&!e.you){if(chance(.4))this.line(e,'spot');else e.emote={k:'!',t:26};e.w=8;}}}}}
    const b=e.tgt;if(!b)return this.stroll(e);if(this.f-e.t0>(e.you?900:700))return this.quit(e,900);
    const d=hyp(e,b),g=this.gift(b,e),wet=b.mv==='swim',r=b.way==='wait'?2.1:b.st==='dead'?1.5:e.rr,plan=g?'grab':e.plan,wait=(n=4)=>{e.w=n-1;e.still++;e.pat+=n;};
    if(b.st==='fly'){if(plan==='chase'&&b.way==='chase')return this.toward(e,{x:b.to[0],y:b.to[1]},1.5,true);wait();return;}
    if(d<=r+.01){const st=b.st,now=g||plan==='chase'||plan==='scare'||(plan==='walk'?st!=='curl'||!!p.plan:plan==='freeze'?b.way==='freeze'?st==='calm':b.way==='song'?st!=='hush':b.way==='wait'?st==='up':true:plan==='song'?b.way!=='song'||st!=='hush':plan==='wait'?b.way==='wait'?st==='up':e.pat>200:b.way!=='nectar');
      if(now)return this.swing(e,b);if(b.way==='freeze'&&(st==='cue'||st==='look')&&!e.slip&&!chance(e.hand)){e.slip=1;return this.swing(e,b);}
      wait();if(e.pat>(b.way==='wait'&&plan!=='wait'?80:420)){if(b.way==='wait'&&plan!=='wait'&&chance(.5))return this.swing(e,b);this.quit(e,900);}return;}
    e.slip=0;if(plan==='grab')return this.toward(e,b,r,true);
    if(plan==='nectar'){if(!e.nec&&d<=5.5){e.nec=1;this.pour(e,b);return;}if(e.nec){wait();if(e.pat>360)this.quit(e,900);return;}return this.toward(e,b,5,false);}
    if(plan==='wait'){if(b.way==='wait'?wet?this.shore(e,b):d<=2.1:d<=3.2){wait();if(e.pat>430)this.quit(e,900);return;}return this.toward(e,b,wet?3.4:b.way==='wait'?2.1:3,false);}
    if(plan==='freeze'||plan==='song'){const bad=b.way==='freeze'?b.st==='look'||b.st==='cue':b.way==='song'&&(b.st==='hush'||b.st==='scue');if(bad&&d<=(plan==='song'?7:6)){if(!e.stop)e.stop=chance(e.hand)?1:-1;if(e.stop===1){e.w=2;e.still++;if(!this.mute&&!e.you&&!e.emote)e.emote={k:'...',t:9};return;}}else e.stop=0;return this.toward(e,b,r,plan==='song');}
    if(plan==='chase'||plan==='scare')return this.toward(e,b,r,true);return this.toward(e,b,r,!!p.runs&&chance(.5));},
  shore(e,b){return this.tiles.pond.some(([x,y])=>Math.hypot(x-e.x,y-e.y)<=2.1&&Math.hypot(x-b.x,y-b.y)<=5);},
  stroll(e){if(!e.path||!e.path.length||e.pb){e.pb=null;const g=this.roam(e);e.path=this.path(e.x,e.y,(x,y)=>Math.abs(x-g[0])+Math.abs(y-g[1])<=2)||[];if(!e.path.length){e.w=20;return;}if(!this.mute&&!e.you&&chance(.25))this.line(e,'idle');}this.step(e,!!e.p.runs);},
  toward(e,b,r,run){if(!e.path||!e.path.length||e.pb!==b||e.gx!==b.x||e.gy!==b.y){e.pb=b;e.gx=b.x;e.gy=b.y;e.path=this.path(e.x,e.y,(x,y)=>Math.hypot(x-b.x,y-b.y)<=r+.01);if(!e.path||!e.path.length){if(e.path){e.w=3;return;}if(e.tgt)this.quit(e,400);e.w=6;return;}}this.step(e,run);},
  step(e,run){const W=this.W,n=e.path.shift(),nx=n%W,ny=n/W|0,d=run?7:this.wary(e)?18:e.p.pace||12;this.noise(e,run);if(!this.mute){const q=e.you?World.player:e;q.run=run;World.tryStep(q,dirTo(e.x,e.y,nx,ny),d,true);}e.x=nx;e.y=ny;e.still=0;e.mvg=1;e.w=d-1;},
  // ── one frame of the park ──
  frame(){this.f++;const me=this.me;for(const b of[...this.bugs])this.bugTick(b);if(this.drops.length){for(const d of this.drops)if(!d.b)d.t--;this.drops=this.drops.filter(d=>d.t>0);}
    if(this.bot)this.agent(me);for(const e of this.riv)if(e.p&&(!this.calm||e.act))this.agent(e);
    if(this.f%90===0&&this.bugs.length<K.bugs&&!this.few)this.spawn();
    if(this.calm)return;const B=this.bell;if(B){B.t++;if(B.t%60===0&&this.bugs.filter(b=>Math.abs(b.x-me.x)<=8&&Math.abs(b.y-me.y)<=7).length<6)this.spawn(this.around(),{near:true});if(B.kind==='jar'&&B.t%1200===600)this.odd();}
    else if(this.on){this.t++;if(this.t===this.total-LAST)this.scramble();if(this.t%1200===600)this.odd();}
    else if(this.saf)this.rowStep();},
  /** A rare one, somewhere. Everybody hears about it */
  odd(){const V=this.saf,id=pick(RARES[CUPS[this.cup].k]),e=this.spawn(null,{id,first:1,rare:1});if(!e)return;this.hot={h:e.hab,t:this.f};if(this.mute)return;this.star=e;e.starT=this.f;this.sfx(null,'chime');this.news(`${nameOf(e.b)}! ${WHERE[e.hab]}`,'saf_loud');},
  /** Something goes wrong somewhere, and it all comes pouring out */
  scramble(){const q=SCR[this.theme.id]||SCR.stripes,h=q[4],T=this.tiles[h],c=pick(T),N=T.filter(t=>Math.abs(t[0]-c[0])+Math.abs(t[1]-c[1])<=9);this.hot={h,t:this.f};this.scr=1;const two=HAB[h].list.filter(l=>SP[l[0]][0]===2&&!l[2]&&l[0]!==q[3]).map(l=>l[0]);
    for(let i=0;i<10;i++){const e=this.spawn(h,{id:i===0?q[3]:i===1?pick(two.length?two:[q[3]]):q[2][i%q[2].length],T:N,first:1,rare:i<2});if(e&&!this.mute){e.z=60+i*14;e.vz=0;if(!i)this.star=e;}}
    if(this.mute)return;const who=this.riv.find(e=>e.rid===q[0]);Sfx('whistle');Fx.shake(3,20);this.big={s:'SCRAMBLE!',sub:q[1].replace('$',who?sName(q[0]).toUpperCase():'SOMEBODY')};for(const e of this.riv)if(!e.act)e.emote={k:'!',t:40};},
  /** A run of the same kind. From the second on there are always two of them about, and the fifth is gold */
  rowStep(){const V=this.saf,R=V.row,me=this.me;if(!R||R.n<2||this.f%60)return;const b=this.bugs.filter(q=>q.b.id===R.id&&man(q,me)<=9);if(b.length>=2)return;const h=homeOf(R.id),T=this.tiles[h].filter(([x,y])=>{const d=Math.abs(x-me.x)+Math.abs(y-me.y);return d>=4&&d<=9;});if(!T.length)return;const gold=R.n>=4&&!R.g,e=this.spawn(h,{id:R.id,T,gold});if(e&&gold){R.g=1;if(!this.mute){this.star=e;this.sfx(null,'chime');}}},
};
// ═════════════ WHAT YOU SEE AND HEAR OF IT ═════════════
Object.assign(BO,{
  /** A sound from the grass: louder the closer it is */
  sfx(b,n,v=.5,must){if(this.mute||this.ff||!n)return;const d=b?hyp(b,this.me):0;if(d<=8)Sfx(n,{v:v*(1-d/11),must});},
  bub(e,txt,t=100){if(txt&&!this.mute&&!e.you)e.bub={txt:txt.replace(/\*/g,''),t};},
  line(e,k){const l=WHO[e.rid]&&WHO[e.rid][k];if(l&&!this.ff&&!(this.saf&&this.saf.qual))this.bub(e,pick(l));},
  news(txt,c){if(this.mute)return;this.feed.push({txt,t:0,c});if(this.feed.length>2)this.feed.shift();},
  /** Something about it has changed: every change has its own short sound */
  tell(b,was){const n=b.st,w=b.way,wet=this.wet(b);if(n==='fly'){if(was!=='fly'&&b.then==='calm'&&w==='chase'||b.then==='pant')this.sfx(b,'hop',.5);return;}
    if(w==='freeze'&&n==='cue')this.sfx(b,'tick',.7,1);else if(n==='look')this.sfx(b,'spot',.55);else if(n==='song')this.sfx(b,GLOW.has(b.b.id)?'bubble':'chirp',.3);else if(n==='hush')this.sfx(b,'click',.4,1);else if(n==='pant')this.sfx(b,'whoosh',.35);
    else if(n==='dead'){this.sfx(b,'drop',.6);b.flip=8;}else if(w==='wait'&&n==='cue')this.sfx(b,'bubble',.5,1);else if(n==='up'){this.sfx(b,wet?'splash':'pop',.35);if(this.view(b))World.burst(b.x*16+8,b.y*16+11,wet?'drop':'dust',5,wet?{c:'#d8f4ff'}:{});}
    else if(n==='under'&&was!=='fly'){if(was==='up'||was==='cue')this.sfx(b,wet?'splash':'thud',.25);}else if(n==='drink')this.sfx(b,'eat',.5);else if(n==='curl'&&was!=='curl')this.sfx(b,'bounce',.5);},
  view(b){const p=World.player;return Math.abs(b.x-p.x)<=8&&Math.abs(b.y-p.y)<=7;},
  /** In the net */
  caught(e,b,m){const V=this.saf;if(e.you&&V&&m==='visit'){const R=V.row;if(R&&R.id===b.b.id)R.n++;else V.row={id:b.b.id,n:1};}if(m==='last'&&b.lastone)V.last.won=e.rid;
    if(this.mute)return;e.hold={b:b.b,t:e.you?52:40};if(this.ff)return;
    if(e.you){const row=V&&m==='visit'?V.row.n:1,fine=b.b.gold||SP[b.b.id][0]>1;Sfx('net');if(fine||row<2)Sfx(fine?'gotcha':'win',{v:.7});Input.buzz(26);World.burst(b.px+8,b.py+6,'star',b.b.gold?18:11);if(V)keepIt(b.b);if(row>1){if(row<5)Sfx('ding',{v:.5,r:1+row*.12});V.rowT=30;if(row>=5){Sfx('fanfare');Input.buzz(60);this.big={s:'FIVE IN A ROW!'};V.row=null;}}}
    else{Sfx('net',{v:this.view(b)?.4:.12});World.burst(b.px+8,b.py+6,'star',8);e.vz=2.4;e.z=.1;this.line(e,this.want===b?'mine':'got');
      if(this.jars()){const cov=this.covered(),top=this.all().every(q=>q===e||this.score(q)<=this.score(e));if(top||cov)this.news(`${sName(e.rid)} ${cov?'has':'leads with'} ${an((b.b.gold?'GOLDEN ':'')+nameOf(b.b))}`,e.rid);}
      else if(V&&!this.bell&&(b.b.gold||SP[b.b.id][0]>1))this.news(`${sName(e.rid)} has ${an((b.b.gold?'GOLDEN ':'')+nameOf(b.b))}`,e.rid);}},
  /** Air */
  missed(e,b,m){const V=this.saf;if(e.you&&V&&m==='visit'){if(!this.mute&&V.row&&V.row.n>1)Sfx('lower',{v:.7});V.row=null;V.rowT=0;}if(this.mute||this.ff)return;World.burst(b.x*16+8,b.y*16+10,b.mv==='swim'?'drop':'dust',5);if(e.you){Sfx('blip',{v:.6});Input.buzz(45);}else{this.line(e,'miss');e.emote={k:'sweat',t:44};}},
  /** Where everything is, one frame further */
  look(w){for(const b of this.bugs){if(b.st==='fly'){const k=clamp(1-b.t/b.n0,0,1),n=Math.max(1,Math.round(hyp({x:b.to[0],y:b.to[1]},b)/2));b.px=lerp(b.x,b.to[0],k)*16;b.py=lerp(b.y,b.to[1],k)*16;b.arc=b.mv==='fly'||b.then==='drink'?Math.sin(k*Math.PI)*(b.then==='calm'&&b.way==='nectar'?9:18):b.mv==='hop'||b.way==='chase'?Math.abs(Math.sin(k*Math.PI*n))*11:0;}
      else if(b.gl>0){const k=1-b.gl/b.gn;b.gl--;b.px=lerp(b.gx,b.x,k)*16;b.py=lerp(b.gy,b.y,k)*16;b.arc=0;}else{b.px=b.x*16;b.py=b.y*16;b.arc=0;}
      if(b.flip>0)b.flip--;if((b.rare||b.b.gold||b.lastone)&&(w.t+b.bob)%12===0&&b.st!=='under')w.parts.push({k:'spark',x:b.px+rnd(16),y:b.py+rnd(14)-2-b.arc,t:0,life:22,c:b.b.gold?'#ffe860':'#ffffff'});
      if(b.st==='song'&&(w.t+b.bob)%24===0&&this.view(b)&&!GLOW.has(b.b.id))w.parts.push({k:'note',x:b.px+8+rnd(-3,3),y:b.py-2,vx:rnd(-.25,.25),vy:-.42,g:0,t:0,life:34,c:pick(['#f8f070','#f8b0e0','#a8e8ff'])});
      if(!b.seen&&this.view(b)&&b.st!=='under'){b.seen=1;markSeenOnce(b.b.id);}}
    for(const e of this.all())if(e.hold&&--e.hold.t<=0)e.hold=null;if(this.ghosts)this.ghosts=this.ghosts.filter(g=>++g.t<44);
    const me=this.me;let wn=null,wd=5;for(const b of this.bugs){const d=man(me,b);if(d<=wd){wd=d;wn=b;}}this.want=me.tgt=wn;},
// ═════════════ YOUR HANDS AND FEET ═════════════
  /** Are you the one who is playing: a visit or a contest, and not a bot */
  live(){return!!((this.on||this.saf)&&!this.dusk&&!this.prep&&World.map&&World.map.id==='safaripark');},
  /** The bug that A would throw at: the nearest of those within two tiles, whatever has its head up before whatever hasn't */
  reachable(){const e=this.me;if(!(e.lim>0)||e.act||this.ff)return null;let best=null,bv=99;for(const b of this.bugs){if(b.held||b.gone||b.st==='fly'||b.z>0||!this.minds(b))continue;const d=hyp(e,b);if(d>2.15)continue;const v=d+(b.st==='under'?3:0);if(v<bv){bv=v;best=b;}}return best;},
  /** The one that would like a drop of nectar */
  sweet(){const e=this.me;if(!(e.drops>0)||e.act||this.ff)return null;const L=this.bugs.filter(b=>b.way==='nectar'&&!b.held&&this.minds(b)&&b.st!=='drink'&&b.then!=='drink'&&hyp(b,e)<=5.5&&!this.drops.some(d=>!d.b&&hyp(d,b)<=K.sip));return L.sort((a,b)=>hyp(a,e)-hyp(b,e))[0]||null;},
  /** It was in reach a moment ago: whoever presses A now meant the net, not the nectar */
  justGone(){return this.f-this.inReach<30;},
  /** A. True if it did something */
  press(){const e=this.me;if(e.w>0||e.act||this.ff)return true;const b=this.reachable();if(b)return this.swing(e,b);if(this.justGone())return true;const s=this.sweet();if(s)return this.pour(e,s);return false;},
  /** You walk right into one: that is a throw too, unless there is something in your jar to lose */
  bump(p,dir){const e=this.me,x=p.x+DIRS[dir][0],y=p.y+DIRS[dir][1];if(e.w>0||e.act||!(e.lim>0)||this.jars()&&e.jar)return false;e.x=p.x;e.y=p.y;const b=this.bugs.find(b=>!b.held&&this.minds(b)&&b.st!=='fly'&&b.st!=='under'&&!(b.z>0)&&(b.x===x&&b.y===y||b.x===p.x&&b.y===p.y));return b?this.swing(e,b):false;},
  /** Frames for the next step · -1 not now · 0 nothing to do with us. Asked by World.speed() and World.control() */
  gait(w){if(!this.live())return 0;const e=this.me,p=w.player,T=Opts.timing;if(this.bot||e.w>0||e.act||this.ff||this.halt)return -1;const wary=this.wary(e);let run=this.shoe||!!(Input.down.run||Input.down.b||Input.touchRun&&!wary);// the rim of the pad runs too, but never into somebody who is watching
    if(!T){if(wary)run=false;if(this.bugs.some(b=>!b.held&&!b.tame&&this.minds(b)&&(b.way==='freeze'&&b.st==='look'&&hyp(b,e)<=this.eye(b,e)+.2||b.way==='song'&&b.st==='hush'&&hyp(b,e)<=K.ear)))return -1;}
    p.run=run;return run?hasPerk('speed')?5:7:wary?18:12;},
  btns(){const L=[{k:'shoe',x:GW-54,y:GH-94}];if(this.me.drops>0||this.saf&&!this.saf.qual||this.on)L.push({k:'drop',x:GW-106,y:GH-94});return L;},
  onBtn(p){return this.live()&&!this.ff?this.btns().find(b=>p.x>=b.x-3&&p.x<=b.x+51&&p.y>=b.y-3&&p.y<=b.y+51):null;},
  hit(k){if(k==='shoe'){this.shoe=!this.shoe;Sfx(this.shoe?'step':'grass');this.shoeT=10;}else{const e=this.me;if(!(e.drops>0)||e.w>0||e.act){Sfx('deny');return;}this.pour(e,this.sweet());}},
  /** A finger on the grass, or on a bug */
  tapped(tile,steer){const w=World,p=w.player,e=this.me;if(steer){const s={x:(tile.px-w.cam.x)*2,y:(tile.py-w.cam.y)*2};if(this.onBtn(s))return true;this.led=1;return false;}
    let hit=null,hd=17;for(const b of this.bugs){if(b.held||b.z>0||!this.minds(b))continue;const d=Math.hypot(b.px+8-tile.px,b.py+8-(b.arc||0)-tile.py);if(d<hd){hd=d;hit=b;}}
    if(hit&&!p.moving&&hyp(e,hit)<=2.15&&e.lim>0&&hit.st!=='fly'){w.path=null;if(!(e.w>0||e.act))this.swing(e,hit);return true;}
    if(w.path||p.moving){w.path=null;w.pathDo=null;return true;}
    const cut=()=>{if(w.path&&this.bugs.some(b=>b.st!=='fly'&&this.minds(b)&&hyp(b,e)<=5))w.path=w.path.slice(0,3);};
    if(hit){const r=hit.way==='wait'?2.1:1.5,pa=w.findPath(p.x,p.y,(x,y)=>Math.hypot(x-hit.x,y-hit.y)<=r+.01);w.goal=null;if(pa){w.path=pa;w.pathDo=null;cut();w.ping(hit.x,hit.y);}return true;}
    w._cut=cut;return false;},
  /** You, for one frame. Steps are heard where they begin */
  you(w){const e=this.me,p=w.player;if(this.led&&!Input.hold){this.led=0;w.path=null;}if(p.moving&&p.step===1){e.x=p.fx;e.y=p.fy;this.noise(e,!!p.run);e.still=0;}e.x=p.x;e.y=p.y;if(p.moving)e.still=0;else e.still++;if(this.shoeT>0)this.shoeT--;if(e.act!==2&&e.w>0&&--e.w===0&&e.act)this.done(e);if(this.reachable())this.inReach=this.f;},
  /** With "Timing hits" off, the afternoon only goes on while you do something */
  busy(w){const e=this.me,p=w.player;return p.moving||e.w>0||!!e.act||!!w.path||!!Input.dir()||e.still<900&&this.bugs.some(b=>(b.way==='wait'||this.drops.length&&b.way==='nectar')&&hyp(b,e)<=6);},
// ═════════════ ONE FRAME ═════════════
  tick(w){if((this.on||this.saf||this.dusk)&&this.G!==G)this.wipe();// a save was opened over the top of this: what is on the grass belongs to the other game
    duckTick(w);for(const e of this.riv)if(e.bub&&--e.bub.t<=0)e.bub=null;if(this.ring>0)this.ring--;if(this.loud>0)this.loud--;
    if(!this.on&&!this.saf){if(flag('saf_on')&&!this.dusk&&!Script.running&&w.map.id==='safaripark')Script.run(wakeUp);return;}if(this.dusk)return;
    if(!this.big)for(const f of this.feed)f.t++;this.feed=this.feed.filter(f=>f.t<200);this.look(w);if(Script.running||w.lock>0||!this.me.p&&!this.me.ready)return;
    if(fastT()&&!this.bot){this.quick();return;}
    if(!this.bot)this.you(w);if(this.due(w))return;
    if(this.ff){this.calm=false;for(let i=0;i<36&&!this.over();i++)this.frame();for(const e of this.riv){e.moving=false;e.px=e.x*16;e.py=e.y*16;}if(this.over())this.ff=0;return;}
    this.calm=!Opts.timing&&!this.bot&&!this.busy(w);this.frame();const V=this.saf;if(V&&!V.qual&&!V.bell&&!this.calm){if(V.last)V.last.t++;else this.sun(V);}if(V&&V.qual)this.school(V);if(V)this.dayEnds(V);this.chat(w);},
  /** Everybody else goes on while you are holding on to the net */
  pass(n){const w=World;this.calm=false;for(;n>0;n--){w.t++;for(const e of this.riv)w.moveEnt(e);w.updParts();for(const f of this.feed)f.t++;this.frame();this.look(w);}},
  /** Is the contest over */
  over(){const B=this.saf&&this.saf.bell,fin=e=>e.lim<=0&&!e.act&&(!this.jars()||e.jar);return B?B.over||B.t>=B.total||this.all().every(fin):this.on?this.t>=this.total||this.all().every(fin):true;},
  /** Is it time for something? True if it took over */
  due(w){const V=this.saf,B=V&&V.bell,e=this.me,p=w.player,free=!e.act&&!(e.w>0)&&!p.moving,then=f=>{if(!free){w.path=null;this.halt=1;return false;}this.ff=0;this.halt=0;Script.run(f);return true;};
    if(B||this.on){if(this.over())return then(B?bellEnd:judging);if(this.ff)return false;
      if(e.lim<=0&&!e.act){if(this.jars()&&!e.jar){if(++e.patch>=300){e.patch=0;e.lim=1;Sfx('paper');Input.buzz(20);this.news(this.patched?'Here. Another *hole*.':'Here. It has a *hole*. So does my *hat*.','saf_steward');this.patched=1;}}else if(++e.patch>=(this.on?120:80)){e.patch=0;this.ff=1;w.path=null;}}else e.patch=0;return false;}
    if(V.qual)return V.got.length>=2?then(goHome):false;
    if(V.last){const L=V.last,F=L.e;if(L.won||L.b.gone||L.t>=LAST||e.lim<=0&&!e.act&&(!F||F.lim<=0&&!F.act))return then(goHome);if(e.lim<=0&&!e.act&&e.hold===null&&++L.wait>40&&!(this.calm=false))for(let i=0;i<5&&!L.won&&!L.b.gone&&(F.lim>0||F.act);i++){L.t++;this.frame();}return false;}
    if(!V.belled&&(V.nets0-e.lim>=V.nets0/2||V.sun>=V.at))return then(ringBell);
    if(e.lim<=0||V.sun>=V.sun0-LAST)return then(lastOne);return false;},
  /** The sun goes round. Late, or with three nets left, the bugs are sleepy: one scare is enough and it goes to bed */
  sun(V){V.sun++;if(V.sun%60===0){const g=flag('saf_go'),s=V.sun/60;if(g){g.used=s;if(s===HARDLY)keep();}}if(!V.eve&&(this.me.lim<=3||V.sun>V.sun0*2/3)){V.eve=1;Sfx('sleep',{v:.5});for(const b of this.bugs)if(b.st!=='under')b.emote={k:'zzz',t:70};}
    if(!V.odd&&V.rares.length>1&&V.sun>60*35){V.odd=1;const id=V.rares.pop(),e=this.spawn(null,{id,first:1,rare:1});if(e){Sfx('chime');this.news(`Something *odd* ${WHERE[e.hab]}`,'saf_loud');}}},
  /** The first two bugs of chapter 5: one that waits, one that watches */
  school(V){const n=V.got.length;if(n>1)return;const kind=n?'crabspider':'tentcat',p=World.player;if(!this.bugs.some(b=>b.lesson===n+1)){const T=n?this.near(5,7).filter(([x,y])=>World.kind(x,y)!=='planks'&&!this.hid[y*this.W+x]):[[30,40]],L=T.filter(([x,y])=>man(this.me,{x,y})>=3);if(L.length){const e=this.spawn('meadow',{id:kind,T:L,first:1,gold:false,sz:.7});e.lesson=n+1;e.yours=1;e.x=e.hx;e.y=e.hy;if(!n)e.tame=1;else{e.nv=.2;e.r=K.near;e.t=50;World.burst(e.x*16+8,e.y*16+8,'leaf',6);}}}
    const c=n&&this.bugs.find(b=>b.lesson===2);if(c&&c.st==='look'&&c.t>K.look-3&&!V.told&&hyp(c,this.me)<=7){V.told=1;World.path=null;Script.run(s=>loud(s,'*Ahem.* It\'s *looking*. Be a statue.'));}},
  /** Tiles you can walk to, a to b steps from where you stand and on the screen */
  near(a,b,off){const p=this.me,T=[];for(let y=Math.max(3,p.y-b);y<=Math.min(this.H-5,p.y+b);y++)for(let x=Math.max(3,p.x-b);x<=Math.min(this.W-4,p.x+b);x++){const d=Math.abs(x-p.x)+Math.abs(y-p.y),out=Math.abs(x-p.x)>8||Math.abs(y-p.y)>7;if(d>=a&&d<=b&&this.ok(x,y)&&(off?out:Math.abs(x-p.x)<=6&&Math.abs(y-p.y)<=5))T.push([x,y]);}return T;},
  /** Small talk between the others, and what they say when you run into them */
  chat(w){const p=w.player,R=this.riv;if(this.bell||this.f%40||this.saf&&(this.saf.qual||this.saf.last))return;if(this.f>(this.pairT||0))for(const[a,b,x,y]of PAIRS){const A=R.find(e=>e.rid===a),B=R.find(e=>e.rid===b);if(!A||!B||A.bub||B.bub||A.act||B.act||man(A,B)>2)continue;this.bub(A,x,100);if(!A.moving)A.dir=dirTo(A.x,A.y,B.x,B.y);setTimeoutF(()=>this.bub(B,y,100),45);this.pairT=this.f+900;break;}
    for(const e of R)if(!e.bub&&!e.bump&&Math.abs(e.px-p.px)<9&&Math.abs(e.py-p.py)<9){e.bump=1;this.bub(e,{pip:'OOF! HI!',margo:'Watch the boots!',sal:'You TOUCHED a king!',tomi:'Collision. Noting it down.',pettibone:'Oh! Excuse me.',jesse:'Subtle.'}[e.rid]||'Oop!',70);}},
  /** The tests skip the grass: three bugs, a bell, a last one, and home */
  quick(){const V=this.saf,B=V&&V.bell,e=this.me;this.qt=(this.qt||0)+1;if(this.qt<6||Script.running)return;this.qt=0;const any=()=>mkBug(pick(['ladybug','cricket','bee','slug']));
    if(this.on){const L=[...this.theme.set].filter(id=>SP[id]&&id!=='potato'&&SP[id][0]<2);for(const q of this.all())q.jar=q.jar||mkBug(pick(L),{v:0});this.t=this.total;Script.run(judging);return;}
    if(B){for(const q of this.all()){q.v=rint(0,4);q.at=rint(1,99);for(let i=0;i<q.v;i++)q.got.push(any());if(B.kind==='jar'&&(q.jar=q.got[0]||null))q.jar.v=est(q.jar,this.theme);}B.over=true;Script.run(bellEnd);return;}
    if(V.qual){while(V.got.length<2)keepIt(any());Script.run(goHome);return;}if(!V.got.length){for(let i=0;i<3;i++)keepIt(any());return;}
    if(!V.belled){Script.run(ringBell);return;}Script.run(V.last?goHome:lastOne);},
// ═════════════ GETTING READY ═════════════
  /** People on the grass: ids, and where they stand */
  crew(who,spots,talk){who.forEach((id,i)=>{const[x,y]=spots[i],c=CAST[id],e=this.add({id,name:c.name,sprite:c.sprite,noturn:true,talk:s=>talk(s,e)},{sprite:c.sprite,x,y,dir:'up',rid:id});this.person(e,PLAY[id]||PLAY.pip);this.riv.push(e);});},
  reset(o){Object.assign(this,{dusk:false,t:0,f:0,total:DUR,bugs:[],riv:[],drops:[],feed:[],conf:[],ghosts:[],seq:0,star:null,hot:null,scr:0,ff:0,shoe:false,patched:0,pairT:300,qt:0,calm:false,crowd:[],few:false,scope:0,halt:0,inReach:-99,early:0,duckAte:0,duckLook:0,ease:0},o);const p=World.player;this.person(this.me,this.bot?ME[this.bot]:null,{x:p.x,y:p.y,w:0,patch:0,ready:1,hold:null});},
  /** THE GREAT BUG-OFF */
  begin(o){this.reset(Object.assign({on:true},o));setFlag('saf_on',this.cup);setFlag('noTravel',1);this.map();this.crew(rosterFor(this.cup,recs().n),[[27,41],[33,41],[25,42]],rivalTalk);for(const e of this.all())e.lim=6;for(let i=0;i<K.bugs;i++)this.spawn(null,{first:1});},
  /** A new visit. Call before the map loads, then openPark() on the map */
  newVisit(cup,o={}){const T=TICK[cup],S=stamps();this.theme=TH[S.n%TH.length];this.cup=cup;this.saf=Object.assign({cup,qual:false,sun:0,sky:0,sun0:SUN,nets0:T.nets,got:[],bell:null,belled:false,last:null,row:null,n:S.n,season:season(),rares:rarities(cup),who:crowdFor(cup,S.n),at:rnd(.4,.55)*SUN},o);if(this.saf.qual)this.saf.who=['jesse','pip','margo'];return this.saf;},
  openPark(){const V=this.saf;this.reset({on:false});this.map();const me=this.me;me.lim=V.qual?1e9:V.nets0;me.drops=V.qual?0:3;this.crew(V.who,[[27,43],[34,42],[25,41]],visitorTalk);
    if(V.qual){this.few=true;this.school(V);for(const h of['meadow','meadow','wood','pond','rocks'])this.spawn(h,{first:1});return;}
    for(let i=0;i<3;i++)this.spawn(V.season.h,{id:V.season.id,first:1});for(const id of this.lacking())this.spawn(CARDH[id],{id,first:1});while(this.bugs.length<K.bugs)if(!this.spawn(null,{first:1}))break;},
  /** Kinds you still lack that are certain to be about today: one in each place, two when the card is nearly full. The card says where */
  lacking(){const V=this.saf,S=stamps().st,t=TICK[V.cup].tier,L=CARD.filter(id=>!S[id]&&(TIER[id]||0)<=t&&id!==V.season.id&&!V.rares.includes(id)&&id!=='cometfly'),out=[];for(const h in HAB)out.push(...rot(L.filter(id=>CARDH[id]===h),V.n).slice(0,L.length<28?2:1));return out;},
  /** How likely a kind is to turn up. The longer you go without a new stamp, the more the missing ones show themselves */
  luck(id,w){const V=this.saf;if(!V||this.mute)return w;const S=stamps();if(V.qual)return SP[id][0]?0:w;let k=S.st[id]?.6:2+Math.min(6,S.dry||0);if(id===V.season.id)k*=3;return w*k;},
  // ── the bell ──
  setBell(kind){const V=this.saf,p=World.player,B=V.bell={kind,t:0,total:BELLS[kind].secs*60,live:false,over:false,keep:{lim:this.me.lim,drops:this.me.drops,theme:this.theme}};if(kind==='jar')this.theme=NOTH;
    const T=this.mute?[]:this.near(8,13,true);for(const e of this.all()){if(e.tgt&&e.tgt.held===e)e.tgt.held=null;if(e.b)e.b.held=null;Object.assign(e,{act:0,b:null,jar:null,old:null,got:[],v:0,at:1e9,drops:2,lim:5,tgt:null,path:null,pb:null,stop:0,shy:new Map(),sorts:new Set(),w:e.you?0:rint(70,150),patch:0,hold:null});
      if(!e.you&&!this.view(e)&&T.length){const[x,y]=T.splice(Math.floor(Math.random()*T.length),1)[0];Object.assign(e,{x,y,px:x*16,py:y*16,fx:x,fy:y,moving:false,dir:dirTo(x,y,p.x,p.y)});}}
    this.patched=0;for(let i=0;i<4;i++)this.spawn(this.around(),{near:true});return B;},
  /** Best first. The same score is the same place, and a tie for the first is yours. Nothing at all is always last */
  standings(){const B=this.saf.bell,jm=B.kind==='jar',L=this.all().map(e=>({who:e.rid,v:jm?e.jar?e.jar.v:0:e.v,at:e.at,bugs:jm?e.jar?[e.jar]:[]:e.got}));L.sort((a,b)=>b.v-a.v||(b.who==='you')-(a.who==='you')||a.at-b.at);L.forEach(r=>{r.place=r.v>0?1+L.filter(q=>q.v>r.v).length:L.length;});return L;},
  endBell(won){const V=this.saf,B=V.bell;V.bell=null;this.ff=0;this.theme=B.keep.theme;for(const e of this.riv)Object.assign(e,{lim:undefined,jar:null,act:0,tgt:null,path:null,w:rint(60,200)});if(won)V.plus=2;Object.assign(this.me,{lim:B.keep.lim+(won?2:0),drops:B.keep.drops,jar:null,act:0,w:0,patch:0});},
  // ── the last one ──
  setLast(){const V=this.saf,me=this.me,id=V.rares[0]||pick(RARES[CUPS[this.cup].k]),h=homeOf(id),D=t=>Math.abs(t[0]-me.x)+Math.abs(t[1]-me.y);V.eve=1;let T=this.tiles[h].filter(t=>D(t)>=9).sort((a,b)=>D(a)-D(b)).slice(0,25);if(!T.length)T=this.tiles[h];const b=this.spawn(h,{id,T,first:1,rare:1});b.lastone=1;b.sc=0;
    const e=pick(this.riv),far=man(b,me),c=[].concat(this.tiles[h],this.tiles.meadow,this.tiles.wood,this.tiles.rocks).filter(t=>this.ok(...t)&&(h==='glass'||!this.inGlass(...t))&&Math.abs(Math.abs(t[0]-b.x)+Math.abs(t[1]-b.y)-far)<=3);
    for(const q of this.riv){Object.assign(q,{fin:q===e,lim:1,drops:1,act:0,tgt:null,path:null,w:20,shy:new Map()});if(q===e&&c.length){const[x,y]=pick(c);Object.assign(q,{x,y,px:x*16,py:y*16,fx:x,fy:y,moving:false});}}Object.assign(me,{lim:1,drops:Math.max(1,me.drops),jar:null,tgt:null,hold:null});this.star=b;V.last={b,e,t:0,won:null,wait:0};return V.last;},
});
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
  if(BO.on&&BO.t>1200&&!BO.duckAte){const e=BO.bugs.find(e=>!e.held&&!e.rare&&e.hab==='pond'&&e.st!=='fly'&&Math.abs(e.x-d.x)+Math.abs(e.y-d.y)<=1);if(e){BO.duckAte=1;BO.news(`THE DUCK has ${an(nameOf(e.b))}. Had.`);Sfx('eat');World.burst(e.px+8,e.py+8,'drop',8,{c:'#c8f0ff'});BO.drop(e);d.emote={k:'heart',t:60};d.wait=90;return;}}
  const k=pick(c);if(k==='left'||k==='right')d.dir=k;const od=d.dir;w.tryStep(d,k,34,true);d.dir=od;d.wait=rint(20,110);}
// ═════════════ THE SAFARI: a ticket, some nets, one afternoon, and everything you catch is yours ═════════════
//   BO.saf    the visit going on now, or null. Runs on the same park, the same bugs and the same people as the contest.
//   BO.bell   the contest inside a visit, while it runs
//   G.flags.saf_sp  what the park remembers about you: stamps, visits, bells
/** Everything that lives here, in the order of the Spotter's Card, and the ticket that shows it to you */
const TIER={mantis:1,elephant:1,trapdoor:1,bombardier:1,rhino:1,weevil:1,hercules:1,antlionfly:1,isopod:2,bullet:2,beanmoth:2,cometfly:2};
const CARDH={},CARD=[],HCOL={meadow:'#f0b830',pond:'#4aa0d8',wood:'#58a050',rocks:'#d8884a',glass:'#d878b0',look:'#8a78d0'};
for(const h in HAB)for(const[id]of HAB[h].list)if(!CARDH[id]&&h!=='look'){CARDH[id]=h;CARD.push(id);}
for(const[id,h,after]of[['hercules','wood','trapdoor'],['jewel','rocks','bullet'],['cometfly','look','beanmoth']]){CARDH[id]=h;CARD.splice(CARD.indexOf(after)+1,0,id);}
const DAYPAGE=CARD.filter(id=>!TIER[id]);
const TICK={sprout:{name:'DAY TICKET',price:600,nets:10,tier:0,if:()=>true},
  silver:{name:'SILVER TICKET',price:1000,nets:11,tier:1,if:()=>!!flag('c9_done'),say:'That opens the *back gate*. Some bugs don\'t get *up* for a day ticket.'},
  kings:{name:"KING'S TICKET",price:1600,nets:12,tier:2,if:()=>!!flag('gameDone'),say:'You get the *good* gate. It squeaks, but it squeaks *politely*.'}};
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
/** The three contests the bell can call, one minute each. val: what a score says in the results */
const BELLS={
  five:{name:'FIVE NETS',line:'Five nets *each*. Most bugs wins.',short:'MOST BUGS',secs:60,val:v=>v+(v===1?' bug':' bugs')},
  sorts:{name:'ALL SORTS',line:'Five nets *each*. Most *different* bugs wins.',short:'MOST DIFFERENT BUGS',secs:60,val:v=>v+(v===1?' kind':' kinds')},
  jar:{name:'ONE JAR',line:'One jar. *Best* bug wins.',short:'BEST BUG',secs:60,val:v=>v+' pts'},
};
/** What each place wins. None of it can be sold for more than the ticket cost */
/** So few seconds, and no net thrown, that the ticket still counts as new */
const HARDLY=20,asNew=g=>!g.qual&&!g.got&&!g.belled&&!g.net&&(g.used||0)<HARDLY,keep=()=>{if(currentSlot!==null&&!Test.on)Save.write();},ticketBack=cup=>{const t=Object.assign({},flag('saf_tk'));t[cup]=(t[cup]||0)+1;setFlag('saf_tk',t);};
const PRIZE={sprout:[['parknet',3],['parknet',2],['parknet',1],['berry',1]],silver:[['parknet',4],['parknet',3],['parknet',2],['honey',1]],kings:[['growjelly',1],['parknet',4],['parknet',2],['honey',1]]};
ITEMS.parknet={name:'LONG NET',kind:'net',rate:3,desc:'It says PROPERTY OF THE PARK. No shop will buy it.'};
/** On the way up the Spotter's Card */
const REWARDS=[
  {n:8,what:'3 LONG NETS',say:'Look at all those *stamps!* Here, new nets. Off the *good* hook.',give:s=>s.give('parknet',3)},
  {n:18,what:'GROW JELLY',say:'*More* stamps! This is the jelly the buffet doesn\'t know about.',give:s=>s.give('growjelly',1)},
  {n:30,what:"SPOTTER'S HAT",say:'*Thirty* kinds! That gets you the *hat*.',give:s=>s.gear('hat','saf_spotter',true,{text:'You got the *SPOTTER\'S HAT*! It is mostly leaves. A *robin* tried to move in.'})},
  {n:DAYPAGE.length,page:DAYPAGE,what:'2 ROYAL JELLIES',say:'That\'s *every* bug on a day ticket! I had to sit down. I sat on my *mustache*.',give:s=>s.give('jelly',2)},
  {n:CARD.length,what:'THE DUCK HAT',say:'*Every* kind in the park! Only the *duck* ever filled its card before. It wants you to have this.',give:s=>s.gear('hat','saf_duck',true,{text:'You got *THE DUCK HAT*! It is a hat. It is *also* a duck.'})},
];
const rewardsDue=()=>{const S=stamps().st,n=CARD.filter(id=>S[id]).length;return REWARDS.filter((r,i)=>!flag('saf_rw'+i)&&(r.page?r.page.every(id=>S[id]):n>=r.n));};
const NOTH={id:'safari',name:'',short:'',set:new Set()};
const sName=id=>id==='you'?'You':CAST[id].name.replace(/,.*/,'').split(' ').pop().replace(/^(LOWE)$/,'MR. LOWE');
// ═════════════ THE TELLS: a bug shows what it is up to ═════════════
const EYE_W='#fffdf4';
/** Somebody ran. A slug or a millipede makes a ball. These don't: wings folded flat, down on its belly, back into the tube. (wide, high, dark) */
const CURL={luna:[1.12,.6,.24],atlas:[1.12,.6,.24],silkmoth:[1.12,.6,.24],leafcutter:[1.16,.62,.14],caddis:[.66,.84,.3]};
/** Two eyes over its head. open 0–1 · on: who it looks at */
function eyes(g,x,y,open,b,on,red){const a=on?Math.atan2(on.y-b.y,on.x-b.x):Math.PI/2,dx=Math.round(Math.cos(a)*1.4*2)/2,dy=Math.round(Math.sin(a)*1.6*2)/2;for(const s of[-4,4]){const X0=x+s,h=Math.max(1,Math.round(7*open*2)/2);g.fillStyle=INKY;g.fillRect(X0-4,y-h/2-1,8,h+2);g.fillRect(X0-3,y-h/2-2,6,h+4);g.fillStyle=red?'#fff0e4':EYE_W;g.fillRect(X0-3,y-h/2,6,h);if(h>2)g.fillRect(X0-2,y-h/2-1,4,h+2);if(h>=3){g.fillStyle=red?'#d02818':INKY;g.fillRect(X0-1.5+dx,y-1.5+(h>5?dy:0),3,3);}else{g.fillStyle=INKY;g.fillRect(X0-3,y-.5,6,1);}}}
/** A patch of light on the grass: this far it notices. c the light, e the dashes round it */
function ringOn(g,x,y,r,c,e,a,t){x=Math.round(x);y=Math.round(y);g.fillStyle=c;g.globalAlpha=a*.2;g.beginPath();g.arc(x,y,r,0,7);g.fill();const n=Math.max(10,Math.round(r*.62));for(const[w,col,o]of[[4,INKY,.55],[3,e,1]]){g.fillStyle=col;g.globalAlpha=a*o;for(let i=0;i<n;i++){const q=i/n*6.283+t*.004;g.save();g.translate(x+Math.cos(q)*r,y+Math.sin(q)*r);g.rotate(q);g.fillRect(-w/2+.5,-w/2-.5,w-1,w+1);g.restore();}}g.globalAlpha=1;}
const waveOn=(g,x,y,r,c,a)=>{g.strokeStyle=c;g.globalAlpha=a;g.lineWidth=1.5;g.beginPath();g.arc(x,y,r,0,7);g.stroke();g.globalAlpha=1;};
const NET2=()=>pic('minet',18,14,p=>{p.ell(9,6,8,5.4,'#e8f8ff70');for(let i=-6;i<=6;i+=3)p.line(9+i,1,9+i,11,'#e8f8ff');for(let j=2;j<=10;j+=3)p.line(2,j,16,j,'#e8f8ff');p.ring(9,6,8.4,5.8,'#3a80c0',1.6);});
Object.assign(BO,{
  /** On the grass, under everybody's feet: how far it sees, how far it sings, what lies there */
  ground(g,t){if(!this.on&&!this.saf||this.dusk)return;const me=this.me,p=World.player,q={x:p.px/16,y:p.py/16};
    for(const b of this.bugs){if(b.held||b.st==='fly')continue;const d=hyp(b,q),x=b.px+8,y=b.py+9;
      if(b.way==='freeze'&&b.st!=='dazed'&&d<b.r+2.6){const v=this.eye(b,me),r=(p.run?v+1:this.tall(me.x,me.y)?K.grass:v)*16;if(b.st==='look')ringOn(g,x,y,r,'#ff4030','#ff7058',1,t);else if(b.st==='cue')ringOn(g,x,y,r*ease.out(clamp(1-b.t/K.cue,.1,1)),'#ffe860','#fff4a0',.95,t);}
      else if(b.way==='song'&&d<K.ear+2.6){if(b.st==='hush')ringOn(g,x,y,K.ear*16,'#5040c0','#a8a0ff',.7+.2*Math.sin(t*.12),t);else if(b.st==='song'||(t>>2)&1){const c=GLOW.has(b.b.id)?'#e8ff90':'#fff4b0';for(const o of[0,.5]){const k=((t+(b.bob||0))/70+o)%1;waveOn(g,x,y,4+k*K.ear*14,c,(1-k)*.85);}}}
      const wet=b.way==='wait'&&this.pond.has(b.y*this.W+b.x);
      if(b.way==='wait'){if(b.st==='under'){if(wet){g.fillStyle='rgba(12,40,72,.5)';g.beginPath();g.ellipse(x,y+1,6.5+Math.sin(t*.06+(b.bob||0)),3.4,0,0,7);g.fill();for(let i=0;i<3;i++){const k=((t+(b.bob||0)*7)/46+i*.33)%1;g.globalAlpha=1-k*k;const r=2+(i&1),X1=Math.round(x-4+i*3+Math.sin(k*8+i)),Y1=Math.round(y+1-k*11);g.fillStyle='#e4fbff';g.fillRect(X1,Y1,r+1,r+1);g.fillStyle='#4a9ad8';g.fillRect(X1+.5,Y1+.5,r,r);g.fillStyle='#fff';g.fillRect(X1+.5,Y1+.5,1,1);}g.globalAlpha=1;}
          else{g.fillStyle='rgba(60,36,20,.5)';g.beginPath();g.ellipse(x,y+2,7,4,0,0,7);g.fill();g.fillStyle='#8a5c34';g.beginPath();g.ellipse(x,y+1.4,5.6,3,0,0,7);g.fill();g.fillStyle='#b88850';g.fillRect(x-4,y-.6,8,1);g.fillStyle='#4a2e1c';g.fillRect(x-4,y+3.4,8,1);}}
        else if(b.st==='cue'){for(const o of[0,.5]){const k=((K.ripple-b.t)/K.ripple+o)%1;g.strokeStyle=wet?'#f0fdff':'#fff0c0';g.globalAlpha=1-k;g.lineWidth=1.5;g.beginPath();g.ellipse(x,y+2,3+k*11,1.6+k*5.5,0,0,7);g.stroke();}g.globalAlpha=1;}
        else if(b.st==='up'){g.strokeStyle=wet?'#f0fdff':'#d8b078';g.globalAlpha=.8;g.lineWidth=1;const w=((t>>3)&1);g.beginPath();g.ellipse(x,y+5,8+w,3+w*.5,0,0,7);g.stroke();g.globalAlpha=1;}}}
    for(const d of this.drops){const x=d.x*16+8,y=d.y*16+9,s=clamp(d.t/90,.4,1),w=Math.sin(t*.12)*.6;g.fillStyle='rgba(120,20,70,.3)';g.beginPath();g.ellipse(x,y+1.5,6*s,2.8*s,0,0,7);g.fill();g.fillStyle='#e858a0';g.beginPath();g.ellipse(x,y,5.4*s+w*.4,3.2*s,0,0,7);g.fill();g.fillStyle='#ffb0d8';g.beginPath();g.ellipse(x-.6,y-.8,3.6*s,1.7*s,0,0,7);g.fill();g.fillStyle='#fff';g.fillRect(x-3*s,y-1.6,1.5,1);if(!d.b){const k=(t/50)%1;waveOn(g,x,y,5+k*16,'#ff9ad0',(1-k)*.6);}}
    for(const e of this.all())if(e.mvg===0&&e.stop===1&&!e.you){const x=e.px+8,y=e.py+14;g.fillStyle='rgba(255,255,255,.35)';g.fillRect(x-9,y,3,1);g.fillRect(x+6,y,3,1);}},
  /** One bug, as it is just now. The pose says it all */
  body(g,e,t){const b=e.b,id=b.id,st=e.st,w=e.way,q=t+(e.bob||0),wet=this.pond&&this.pond.has(e.y*this.W+e.x)&&st!=='fly',fl=BUGS[id].type==='FLYING';if(w==='wait'&&st==='under'&&!e.held)return;const lift=(e.arc||0)+(e.z||0);let sx=1,sy=1,rot=0,ox=0,oy=0,dir=e.dir,f=(q>>4)&1,hov=fl&&!wet?2+Math.sin(q*.12)*1.2:0,dim=0,flip=0,al=1;const me=this.me,dirOf=o=>o.x*16>e.px?'right':'left';
    if(st==='fly'){f=(q>>2)&1;if(e.mv==='crawl'||e.mv==='swim')rot=Math.sin(q*.6)*.12;}
    else if(st==='dazed'){dir=e.by?dirOf(e.by):dir;ox=Math.sin(t*1.1)*.7;f=0;sy=1.08;}
    else switch(w){
      case'freeze':{const c=st==='cue'?ease.out(clamp(1-e.t/K.cue,0,1)):0;hov*=.4;if(st==='calm'){sy=.84;oy=((q>>3)&3)===1?1:0;rot=(dir==='right'?1:-1)*.1;}else{dir=dirOf(e.gz||me);f=0;sy=lerp(.84,1.18,st==='look'?1:c);sx=lerp(1,.94,st==='look'?1:c);}break;}
      case'song':if(st==='song'){sy=1+Math.sin(q*.55)*.09;sx=1-Math.sin(q*.55)*.05;}else if(st==='scue'){if((t>>2)&1)sy=1.07;dim=.12;}else{sy=.86;f=0;dim=.34;}break;
      case'chase':if(st==='pant'&&id==='desertant'){const c=Math.cos(t*.16);dir=c>0?'left':'right';sx=Math.max(.3,Math.abs(c));f=(q>>3)&1;}else if(st==='pant'){sy=1+Math.sin(t*.34)*.13;sx=1-Math.sin(t*.34)*.08;f=0;}else{oy=-Math.abs(Math.sin(q*.13))*2.4;sy=1+Math.sin(q*.26)*.05;}break;
      case'scare':if(st==='dead'){flip=1;f=(q>>4)&1;ox=e.t<44?Math.sin(t*1.3)*.9:0;rot=Math.sin(q*.05)*.07;hov=0;if(e.flip>0)oy=-e.flip;}else if(e.wise){dir=dirOf(e.by||me);f=0;}else{sy=.7;sx=1.14;f=0;hov=0;}break;
      case'wait':if(st==='cue'){al=.45;sy=.6;oy=3;}else{sy=1.04;oy=Math.sin(q*.1)*.8;}break;
      case'nectar':if(st==='drink'){rot=(dir==='right'?1:-1)*.62;oy=1+((q>>3)&1);hov=0;f=0;}else{ox=Math.sin(q*.7)*1.1;hov+=1.5;f=(q>>2)&1;}break;
      default:if(st==='curl'){const c=CURL[id];f=0;if(c){[sx,sy,dim]=c;hov=0;}}else{sx=1+Math.sin(q*.08)*.05;sy=1-Math.sin(q*.08)*.05;}}
    const S=b.sz<.3?.88:b.sz<.75?1:1.22,X0=e.px+8+ox,Y0=e.py+14-lift-hov+oy;
    if(!wet||fl){g.fillStyle='rgba(20,16,50,.24)';g.beginPath();g.ellipse(e.px+8,e.py+14,5.4*S*(1-Math.min(.5,lift*.02)),2.3,0,0,7);g.fill();}
    if(wet&&!fl&&w!=='wait'){const k=((t+(e.bob||0))/60)%1;g.strokeStyle='#e8fbff';g.lineWidth=1;g.globalAlpha=(1-k)*.8;g.beginPath();g.ellipse(e.px+8,e.py+13.5,4+k*5,1.8+k*2.2,0,0,7);g.stroke();g.globalAlpha=1;}
    if(w==='song'&&GLOW.has(id)&&(st==='song'||st==='scue'&&(t>>2)&1)){const r=11+Math.sin(q*.1)*2,G2=g.createRadialGradient(X0,Y0-5,0,X0,Y0-5,r);G2.addColorStop(0,'rgba(236,255,120,.95)');G2.addColorStop(1,'rgba(220,255,90,0)');g.fillStyle=G2;g.fillRect(X0-r,Y0-5-r,r*2,r*2);}
    const draw=(im,dx=0,dy=0)=>{const W=16*S*sx,H2=16*S*sy;g.save();g.translate(Math.round((X0+dx)*2)/2,Math.round((Y0+dy)*2)/2);if(flip){g.translate(0,-H2*.86);g.scale(1,-1);g.translate(0,0);g.rotate(rot);g.drawImage(im,-W/2,-H2+H2*.0+0,W,H2);}else{if(rot){g.translate(0,-H2*.45);g.rotate(rot);g.translate(0,H2*.45);}g.drawImage(im,-W/2,-H2+1,W,H2);}g.restore();};
    g.globalAlpha=al;const o={gold:b.gold};
    if(st==='curl'&&!CURL[id]){const r=5.2*S,sil=BugArt.mini(id,'left',0,o);if(e===this.aim){g.fillStyle='#fff';g.beginPath();g.arc(X0,Y0-r+1,r+1.4,0,7);g.fill();}g.save();g.beginPath();g.arc(X0,Y0-r+1,r,0,7);g.clip();g.fillStyle='#2a2430';g.fillRect(X0-9,Y0-14,18,18);g.translate(X0,Y0-r+1);g.rotate(1.2);g.drawImage(sil,-9,-9,18,18);g.rotate(2.6);g.drawImage(sil,-9,-7,18,18);g.restore();g.strokeStyle=INKY;g.lineWidth=1;g.beginPath();g.arc(X0,Y0-r+1,r,0,7);g.stroke();}
    else{if(e===this.aim){const wh=BugArt.mini(id,dir,f,{sil:'#ffffff'});for(const[a,c]of[[-1,0],[1,0],[0,-1],[0,1]])draw(wh,a,c);}draw(BugArt.mini(id,dir,f,o));if(dim){g.globalAlpha=al*dim;draw(BugArt.mini(id,dir,f,{sil:'#141a30'}));}}
    g.globalAlpha=1;
    if(w==='chase'&&id!=='desertant'){const n=st==='pant'?3:st==='fly'?0:Math.max(0,K.breath-e.breath)*(this.f-e.last<K.rest?1:0);for(let i=0;i<n;i++){const k=((t*1.4+i*13)%34)/34;g.fillStyle='#50b8f0';g.globalAlpha=1-k*.7;const sd=i%2?1:-1;g.fillRect(X0+sd*(5+k*5)-1,Y0-11-Math.sin(k*3.14)*6+k*4,2,3);g.fillStyle='#e8faff';g.fillRect(X0+sd*(5+k*5)-1,Y0-11-Math.sin(k*3.14)*6+k*4,1,1);}g.globalAlpha=1;}
    if(e.held&&e.held.act!==2){const n=NET2(),hw=11*S;g.drawImage(n,X0-hw,Y0-11*S-1+Math.sin(t*.8)*.8,hw*2,13*S);}
    if(World.kind(e.x,e.y)==='tall'&&st!=='fly'&&lift<2&&!(w==='freeze'&&st==='look')){g.drawImage(tuftFront(World.map.theme),Math.round(e.px),Math.round(e.py)+8);}},
  /** Over everybody's heads: the signs that must never be hidden by a tree */
  signs(g,t){for(const q of this.ghosts||[]){const k=q.t/44,im=BugArt.mini(q.id,q.dx>0?'right':'left',(q.t>>2)&1,{gold:q.gold}),fly=q.mv==='fly'||q.mv==='hop';g.globalAlpha=1-Math.max(0,k-.5)*2;g.drawImage(im,q.x+q.dx*k*70,q.y-(fly?ease.in(k)*90:0)+(q.jar?-6:0));g.globalAlpha=1;}
    if(this.on||this.saf)for(const b of this.bugs){if(b.held||b.z>4)continue;const x=Math.round((b.px+8)*2)/2,y=b.py-5-(b.arc||0),d=hyp(b,this.me);
      if(b.st==='dazed'){const s=b.by&&b.by.you;eyes(g,x,y-1,1,b,b.by?{x:(b.by.you?World.player.px:b.by.px)/16,y:(b.by.you?World.player.py:b.by.py)/16}:null,!!s);g.fillStyle=INKY;g.fillRect(x+9,y-9,5,11);g.fillStyle='#ffe040';g.fillRect(x+10,y-8,3,5);g.fillRect(x+10,y-2,3,3);}
      else if(b.way==='freeze'){const o=this.nearest(b);if(b.st==='cue')eyes(g,x,y,.12+.38*clamp(1-b.t/K.cue,0,1),b,o);else if(b.st==='look'){const k=clamp((K.look-b.t)/6,0,1);eyes(g,x,y-1-Math.sin(k*3.14)*3,1,b,o,d<=b.r+.6);}}
      else if(b.way==='song'&&b.st==='hush'&&d<K.ear+3)drawBubble(g,x,y+1,'...',t);
      else if(b.st==='drink'&&(t+(b.bob||0))%30<18){g.fillStyle='#f06080';g.fillRect(x-3,y+2,3,3);g.fillRect(x+1,y+2,3,3);g.fillRect(x-2,y+4,5,2);g.fillRect(x-1,y+6,3,1);}
      else if(b.wise&&b.st==='calm')eyes(g,x,y,.8,b,this.nearest(b));
      if(b===this.star||b.lastone){const u=Math.sin(t*.14)*2,yy=y-13+u;g.fillStyle=INKY;starAt(g,x,yy,7.5);g.fillStyle='#ffe050';starAt(g,x,yy,5.4);}}
    for(const e of this.all()){if(!e.hold)continue;const q=e.you?World.player:e,n=e.you?52:40,k=ease.back(clamp((n-e.hold.t)/9,0,1)),b=e.hold.b,im=b.id==='potato'?potatoPic():BugArt.mini(b.id,'left',(t>>3)&1,{gold:b.gold}),x=q.px+8,y=q.py-13-k*8-(q.z||0);g.drawImage(im,x-9,y-9,18,18);for(let i=0;i<6;i++){const a=i*1.047+t*.06,r=11+Math.sin(t*.2+i)*1.5;g.fillStyle=i&1?'#fff':'#ffe050';g.fillRect(x+Math.cos(a)*r-.5,y+Math.sin(a)*r-.5,1.5,1.5);}}
    const d=World.ent('saf_duck');if(d&&d.hidden)drawDuck(g,d.px+8,d.py+14,d.dir,t);},
  nearest(b){let o=null,m=1e9;for(const e of this.all()){const q=e.you?World.player:e,d=Math.hypot(q.px/16-b.x,q.py/16-b.y)-(e.you?1:0);if(d<m){m=d;o={x:q.px/16,y:q.py/16};}}return o;},
});
const starAt=(g,x,y,r)=>{g.beginPath();for(let i=0;i<10;i++){const a=-1.571+i*.6283,q=i&1?r*.48:r;g.lineTo(x+Math.cos(a)*q,y+Math.sin(a)*q);}g.fill();};

// ═════════════ THE PARK HAS ITS OWN HANDS AND FEET ═════════════
{const W=World,over=(k,f)=>{const old=W[k];W[k]=function(...a){return BO.live()?f.call(this,old.bind(this),...a):old.apply(this,a);};};
  over('interact',old=>BO.press()||old());
  over('findPrompt',function(old){const b=BO.aim=BO.reachable();if(b){this.promptAt=null;return'Net';}if(BO.me.w>0||BO.me.act){this.promptAt=null;return'';}const t=this.findTarget();if(t){this.promptAt=t;return t.label;}this.promptAt=null;return!BO.justGone()&&BO.sweet()?'Drop':'';});
  over('tapTo',function(old,tile,steer,again){if(!again&&BO.tapped(tile,steer))return;old(tile,steer,again);if(this._cut){this._cut();this._cut=null;}});
  over('hudTap',(old,p)=>{const b=BO.onBtn(p);if(b){Input.tap=null;BO.hit(b.k);return true;}return old(p);});
  over('tryStep',function(old,e,dir,dur,force){if(e===this.player&&!force&&!Script.running&&BO.bump(e,dir))return true;return old(e,dir,dur,force);});
  over('earlyA',()=>false);
  // a treetop, a roof or a big mushroom lets you see who is behind it: you, and the bug your net is after
  const behind=(o,w,h,x,y)=>y<(o.y+o.h)*TS-2&&y>(o.y+o.h)*TS-h+7&&Math.abs(x-(o.x+o.w/2)*TS-(o.def.ox||0))<w/2+1;
  over('drawObj',function(old,o){const d=o.def;if(d.missing||d.draw&&d!==OBJ.tree||d.flat||o.o.flat)return old(o);const im=d.draw?{width:38,height:47}:objArt(d,o,this.t);if(im.height<30)return old(o);const p=this.player,b=BO.aim,on=behind(o,im.width,im.height,p.px+8,p.py+14)||b&&!b.gone&&behind(o,im.width,im.height,b.px+8,b.py+12),a=o._see=clamp((o._see===undefined?1:o._see)+(on?-.07:.07),.4,1);if(a>=1)return old(o);X.save();X.globalAlpha=a;old(o);X.restore();});
  const de=W.drawEnt;W.drawEnt=function(e){if(e.b&&e.def&&e.def.safbug&&BO.pond&&BO.bugs.includes(e))return BO.body(X,e,this.t);return de.call(this,e);};}

// ═════════════ SCENE: THE NET IS ON IT ═════════════
// Better than common: hold on. One ring for every step of rarity, and the others don't wait.
const INKY='#1c2030';
const netPic=()=>pic('bignet',64,96,p=>{const m='#e8f8ff';p.limb([[32,34],[32,93]],2.6,2.2,ramp('#c08a50'));p.ell(32,26,25,14,'#d0ecf890');for(let i=-24;i<=24;i+=6){const h=Math.sqrt(Math.max(0,1-(i/25)**2))*13;p.line(32+i,26-h,32+i,26+h,m);}for(let j=-12;j<=12;j+=5){const w=Math.sqrt(Math.max(0,1-(j/14)**2))*24;p.line(32-w,26+j,32+w,26+j,m);}p.ring(32,26,26,15,'#3a80c0',3);p.outline();});
Scenes.register('saf_net',{
  enter(a){this.a=a;this.n=Math.max(1,a.n||1);this.i=0;this.pt=0;this.st='in';this.fx=[];this.hist=[];this.bd=(HAB[a.hab]||HAB.meadow).bd;const S=stamps().st;this.new1=!CARD.some(id=>S[id]&&SP[id][0]);Sfx('net');Fx.shake(2,6);if(Test.on&&Test.fast||BO.bot)Scenes.pop(true);},
  go(s){this.st=s;this.pt=0;},
  ringR(){return lerp(150,18,(this.pt%96)/96);},
  hit(){const d=Math.abs(this.ringR()-56),q=!Opts.timing&&d>=28?1:d<11?2:d<28?1:0;this.q=q;this.hist.push(q);if(!q){Sfx('blip');Input.buzz(60);this.go('lost');return;}Sfx(q===2?'timing_perfect':'timing_good');Input.buzz(q===2?30:16);for(let i=0;i<8;i++)this.fx.push({t:0,a:i*.785,v:2+q});this.i++;this.go(this.i>=this.n?'won':'next');},
  update(){this.pt++;if(Opts.timing)BO.pass(1);this.fx=this.fx.filter(f=>++f.t<34);const press=()=>{const p=Input.pressed('a')||Input.tap;Input.tap=null;return p;};
    if(this.st==='in'){press();if(this.pt>16)this.go('ring');}
    else if(this.st==='ring'){if(this.pt>4&&press())this.hit();else if(this.pt>=95&&Opts.timing){this.hist.push(0);this.q=0;Sfx('blip');Input.buzz(60);this.go('lost');}}
    else if(this.st==='next'){press();if(this.pt>12)this.go('ring');}
    else if(this.st==='won'){if(this.pt===4)Sfx('wobble');if(this.pt===20){Fx.flash('#fff8d8',8);for(let i=0;i<16;i++)this.fx.push({t:0,a:i*.39,v:3+rnd(3)});}if(this.pt>34)Scenes.pop(true);}
    else if(this.st==='lost'){if(this.pt===10)Sfx('escape');if(this.pt>40)Scenes.pop(false);}},
  draw(){const b=this.a.b,t=this.t,s=SP[b.id],p=this.pt;X.save();X.imageSmoothingEnabled=false;X.translate(240,0);X.scale(1.44,1.44);X.translate(-240,0);Backdrop.draw(X,this.bd,t);X.restore();
    if(this.a.hab==='glass'){X.fillStyle='rgba(224,252,248,.18)';X.fillRect(0,0,480,432);X.fillStyle='rgba(248,255,252,.7)';for(let i=0;i<=6;i++)X.fillRect(i*80-3,0,5,190);for(const y of[60,124])X.fillRect(0,y,480,4);}
    const L=BO.light();if(L!=='day'){X.save();X.globalCompositeOperation='multiply';X.fillStyle=L;X.fillRect(0,0,480,432);X.restore();}
    const k=(2.5+s[1]*.05+b.sz*.5),W=64*k,lost=this.st==='lost'?ease.in(clamp((p-8)/30,0,1)):0,fly=s[4]==='fly',wr=this.st==='ring'||this.st==='next'?Math.sin(t*(.3+this.i*.12))*(4+this.i*2):0,x=240+wr-lost*(fly?160:420),y=372-lost*(fly?420:-10),cy=y-W*.42;
    X.fillStyle='rgba(20,16,50,.26)';X.beginPath();X.ellipse(240-lost*300,370,W*.34*(1-lost*.6),W*.07,0,0,7);X.fill();
    X.save();X.translate(x,cy);X.rotate(wr*.012);X.drawImage(bugPic(b,(t>>2)&1),-W/2,-W*.53,W,W);X.restore();
    // the net over it
    {const q=this.st==='in'?ease.out(clamp(p/12,0,1)):1,o=this.st==='lost'?clamp(1-(p-8)/14,0,1):1,z=3.4+b.sz*.5;X.save();X.globalAlpha=o;X.translate(240+wr*.6+lerp(200,0,q),372-W*.42+lerp(-260,0,q));X.rotate(lerp(1.1,0,q)+wr*.01+lost*.6);X.drawImage(netPic(),-32*z,-26*z,64*z,96*z);X.restore();}
    if(this.st==='ring'){const r=this.ringR(),g=Math.abs(r-56),cx=240,c2=372-W*.42;X.lineWidth=7;X.strokeStyle='rgba(28,32,48,.85)';X.beginPath();X.arc(cx,c2,56,0,7);X.stroke();X.lineWidth=4;X.strokeStyle='#f8d048';X.stroke();X.lineWidth=9;X.strokeStyle='rgba(28,32,48,.75)';X.beginPath();X.arc(cx,c2,r,0,7);X.stroke();X.lineWidth=6;X.strokeStyle=g<11?'#78f090':g<28?'#ffffff':'#f8a0a0';X.stroke();}
    for(const f of this.fx){X.fillStyle=f.t%4<2?'#fff8c0':'#f8d048';X.fillRect(240+Math.cos(f.a)*(56+f.t*f.v)-3,372-W*.42+Math.sin(f.a)*(56+f.t*f.v)-3,6,6);}
    if(p<26&&this.hist.length&&this.st!=='ring'){const w=this.q===2?'PERFECT!':this.q?'GOOD!':'IT SLIPPED OUT!';TO(w,240,150-Math.min(10,p),this.q?34:28,this.q===2?'#78f090':this.q?'#fff':'#f8b0a0','center','head');}
    // who it is, and how many rings
    const nm=(b.gold?'GOLDEN ':'')+nameOf(b),w=Math.max(120,textW(nm,20,'bold')+28);UI.panel(8,8,w,36,'box');T(nm,8+w/2,33,20,b.gold?'#b87808':INKY,'center','bold');if(BO.saf&&!stamps().st[b.id]&&CARDH[b.id]){cutRect(16+w,12,58,26,'#d8483c',3);T('NEW',45+w,31,19,'#fff','center','bold');}
    for(let i=0;i<this.n;i++){const X0=240-(this.n-1)*20+i*40,Y0=96;X.fillStyle=INKY;X.beginPath();X.arc(X0,Y0,15,0,7);X.fill();X.fillStyle=this.hist[i]?this.hist[i]===2?'#78f090':'#f8d048':i===this.i&&this.st==='ring'&&(t>>3)&1?'#8898c0':'#48587c';X.beginPath();X.arc(X0,Y0,11,0,7);X.fill();}
    // said until you have held on to one. After that the ring says it
    if(this.new1&&this.st==='ring'&&Math.abs(this.ringR()-56)<28)TO('NOW!',240,416+Math.sin(t*.5)*3,30,'#f8d048','center','head');}});
const jarPic=()=>pic('jar96',104,128,p=>{p.poly([[14,24],[90,24],[98,38],[98,112],[90,122],[14,122],[6,112],[6,38]],'#d8f0f460');p.rect(6,40,3,72,'#ffffffd0');p.rect(12,44,3,50,'#ffffffa0');p.rect(94,40,3,72,'#90c0ccb0');p.rect(12,119,80,3,'#90c0ccc0');p.grect(10,6,84,16,ramp('#c8804c'));p.rect(10,6,84,3,'#f0b480');for(let i=0;i<5;i++)p.rect(24+i*14,12,4,3,'#6a3a20');p.rect(14,22,76,2,'#ffffffc0');p.outline('auto',{k:.5});});
// ═════════════ SCENE: THE JUDGING ═════════════
const QUIPS={potato:['This is a *potato*.','You *had* a bug. You swapped it for a *potato*.'],none:['An empty jar. *Beautifully* clean.'],
  big:['Good heavens. Does it pay *rent?*','I will need a bigger pencil.','That is not a bug, that is a *lodger*.'],small:['I have my glasses on. *There* it is.','Small. But it *means* it.'],
  rare:['I have waited years to write that name down.','I would like a moment. ...Thank you.'],gold:['It is *gold*. Somebody hold my hat.'],mint:['Not a hair out of place.','It has better hair than *I* do.'],tatty:['It has had a *long* afternoon.','Somebody chased this one.'],
  theme:['Right on theme. Bless you.','Exactly what the poster said.'],off:['Very nice. Not what the *poster* said.','Did you *read* the poster?'],plain:['A good, honest bug.','I have nothing against it.']};
const quip=(b,pt,who)=>{if(!b)return QUIPS.none[0];if(b.id==='potato')return QUIPS.potato[who==='sal'?1:0];const o=[];if(b.gold)return QUIPS.gold[0];if(pt.rare>=20)o.push(...QUIPS.rare);if(b.sz>.8&&SP[b.id][1]>7)o.push(...QUIPS.big);if(SP[b.id][2]<1.3)o.push(...QUIPS.small);if(b.cond<=2)o.push(...QUIPS.tatty);if(b.cond===5)o.push(...QUIPS.mint);o.push(...(pt.theme?QUIPS.theme:QUIPS.off));return pick(o);};
const jarPoints=b=>b?points(b):{size:0,rare:0,cond:0,theme:0,gold:0,total:3};
Scenes.register('saf_judge',{modal:false,
  enter(a){this.rows=a.rows;this.i=-1;this.st=0;this.board=[];this.next();if(Test.on&&Test.fast||BO.bot)Scenes.pop();},
  next(){this.i++;this.st=0;this.shown=0;const r=this.rows[this.i];if(!r){Scenes.pop();return;}r.pt=jarPoints(r.jar);if(r.secret)r.q=this.i===this.rows.length-1?'And this one. *Nobody* breathe.':'I will finish this one *in my head*.';r.q=r.q||quip(r.jar,r.pt,r.who);this.parts=[['SIZE',r.pt.size,30,'#f0a848'],['RARITY',r.pt.rare+r.pt.gold,30,'#a878d8'],['CONDITION',r.pt.cond,20,'#58b8e8'],['THEME',r.pt.theme,20,'#58c070']];Sfx('paper');},
  update(){const r=this.rows[this.i];if(!r)return;this.st++;const s=this.st,quick=Input.held('b')||Input.held('a')&&s>30||r.who!=='you'&&!r.secret&&s<150;if(quick&&s<170)this.st+=2;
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
const stampPic=(c,n='')=>pic('stamp'+c,24,24,p=>{p.ring(12,12,10,10,c,2);p.ring(12,12,7,7,c,1);p.ball(12,13,3.4,4,ramp(c));p.line(12,9,9,5,c);p.line(12,9,15,5,c);for(const d of[-1,1])for(const y of[11,13,16])p.line(12+d*3,y,12+d*5,y+(y-13)*.5,c);});
const TICKN=['DAY TICKET','SILVER TICKET',"KING'S TICKET"];

// the winner, on the spot
const PLACESAY=['','You win! A small *crowd* goes wild.','Second! So close. The duck *saw*.','Third! You get the *short* step.','Fourth. So *close* to a medal.'].map(t=>t.replace(/\*/g,''));
Scenes.register('saf_rank',{
  enter(a){this.a=a;Sfx('open');if(fastT()||BO.bot)Scenes.pop();},
  update(){const t=this.t,n=this.a.rows.length;for(let i=0;i<n;i++)if(t===18+i*16)Sfx(i===n-1?'fanfare':'pop');if(t===18+n*16&&this.a.me.place===1)confetti(60);if(t>30+n*16&&(Input.pressed('a')||Input.pressed('b')||Input.tap)){Input.tap=null;Sfx('select');BO.conf=[];Scenes.pop();}else if(t<18+n*16&&(Input.pressed('a')||Input.tap)){Input.tap=null;this.t=18+n*16-1;}},
  draw(){const{rows,kind,me,prize}=this.a,t=this.t,K=BELLS[kind],n=rows.length;UI.begin('saf_rank');UI.backdrop('#a8483c','#9c4036');UI.header(K.name,'THE BELL');
    rows.forEach((r,i)=>{const at=18+(n-1-i)*16,k=ease.back(clamp((t-at)/12,0,1));if(t<at)return;const y=50+i*50,x=14+(1-k)*300,you=r.who==='you';cutRect(x,y,452,46,'#161a28',5);cutRect(x+2,y+2,448,42,you?'#ffe9a0':i?'#fffaf0':'#fff2c0',4);
      cutRect(x+8,y+7,34,32,['#f0b830','#c4ccd8','#d08a50'][r.place-1]||'#b8b0a0',4);H(String(r.place),x+25,y+30,16,INKY,'center');cutRect(x+50,y+5,36,36,'#48587c',3);face(r.who,x+51,y+6,34);{const nm=you?G.name:CAST[r.who].name.replace(/,.*/,'');T(nm,x+94,y+30,textW(nm,20,'bold')>112?18:20,INKY,'left','bold');}
      r.bugs.slice(-5).forEach((b,j)=>{X.drawImage(bugMini(b,(t>>4)&1),x+207+j*22,y+9,28,28);});H(K.val(r.v),x+440,y+31,K.val(r.v).length>7?13:16,i?'#5a6078':'#c8372c','right');});
    if(t>18+n*16){const y=50+n*50+6;cutRect(14,y,452,60,'#161a28',5);cutRect(16,y+2,448,56,'#e4f4d8',4);T(!rows[0].v?'Nobody caught a thing. The duck is thrilled.':me.v?PLACESAY[me.place]:'Nothing at all. The bugs say thanks.',96,y+26,20,'#2f7a50','left','bold');X.drawImage(ItemArt.get(prize[0]),34,y+8,44,44);T(`${prize[1]>1?prize[1]+' × ':''}${ITEMS[prize[0]].name}`,96,y+49,19,INKY);if(this.a.plus)T('+2 nets',452,y+49,20,'#2f6a9a','right','bold');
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
/** An arrow at the edge of the screen, or over the thing itself when you can see it (o.over: there is a sign over it already) */
function pointTo(x,y,cx,cy,t,c='#f8d048',o={}){const b=Math.sin(t*.12)*3,dx=x*16+8-cx,dy=y*16+8-cy,far=dx<14||dy<26||dx>VW-14||dy>VH-36;if(far){const a=Math.atan2(dy-VH/2,dx-VW/2),X0=clamp(240+Math.cos(a)*200,40,440),Y0=clamp(216+Math.sin(a)*150,112,322);X.save();X.translate(X0+Math.cos(a)*b,Y0+Math.sin(a)*b);X.save();X.rotate(a);X.fillStyle=INKY;X.beginPath();X.moveTo(36,0);X.lineTo(10,-17);X.lineTo(-14,-17);X.lineTo(-14,17);X.lineTo(10,17);X.fill();X.fillStyle=c;X.beginPath();X.moveTo(29,0);X.lineTo(8,-13);X.lineTo(-10,-13);X.lineTo(-10,13);X.lineTo(8,13);X.fill();X.restore();if(o.star){X.fillStyle=INKY;starAt(X,-2,0,9);X.fillStyle='#fff';starAt(X,-2,0,6);}X.restore();}
  else if(!o.over){const Y0=dy*2-34+b;X.fillStyle=INKY;X.beginPath();X.moveTo(dx*2,Y0+15);X.lineTo(dx*2-15,Y0-10);X.lineTo(dx*2+15,Y0-10);X.fill();X.fillStyle=c;X.beginPath();X.moveTo(dx*2,Y0+10);X.lineTo(dx*2-10,Y0-7);X.lineTo(dx*2+10,Y0-7);X.fill();}}
/** Everybody's score, all the time, and the nets they have left */
function strip(t){const L=BO.all(),jm=BO.jars(),top=Math.max(...L.map(e=>BO.score(e))),N=BO.on?6:5,cov=BO.covered();L.forEach((e,i)=>{const v=BO.score(e);if(e.sv!==v){e.vt=e.sv===undefined?-99:t;e.sv=v;}
  const a=t-e.vt,hot=a>=0&&a<40,lead=!cov&&v>0&&v===top,x=8+i*116,h=36,y=GH-40-(hot?Math.sin(a/40*Math.PI)*8:lead?Math.abs(Math.sin(t*.09))*3:0);cutRect(x,y,112,h,hot&&(a>>2)&1?'#fff':lead?'#f8d048':'#141828',4);cutRect(x+2,y+2,108,h-4,e.you?'#3c5a88':'rgba(36,42,62,.96)',3);cutRect(x+4,y+4,28,28,e.act?'#f8a060':'#48587c',3);
  if(jm&&e.jar)X.drawImage(bugMini(e.jar,(t>>4)&1),x+66,y+6,25,25);if(e.you&&BO.on){X.drawImage(jarPic(),x+6,y+4,24,28);}else face(e.rid,x+5,y+5,26);
  T(cov&&!e.you&&v?'?':String(v),x+51,y+25,20,lead?'#f8e080':'#fff','center','bold');const n=clamp(e.lim===undefined?0:e.lim,0,N);for(let k=0;k<N;k++){const X0=x+(jm?94:76)+(k>>1)*(jm?0:11)+(jm?(k&1)*8:0),Y0=jm?y+7+(k>>1)*9:y+9+(k&1)*11;if(jm&&X0>x+106)continue;X.fillStyle='#0c101c';X.fillRect(X0,Y0,7,7);X.fillStyle=k<n?'#8ce0ff':'#50587a';X.fillRect(X0+1,Y0+1,5,5);}});}
/** How far round the sun has got. No numbers: you can see it */
function sunArc(x,y,k,t,low){cutRect(x-62,y,124,36,'#12141f',5);X.save();X.beginPath();X.rect(x-59,y+3,118,30);X.clip();X.fillStyle=mixHex(mixHex('#78c0f0','#f8b868',clamp(k*1.5,0,1)),'#c85868',clamp(k*2-1.1,0,1));X.fillRect(x-59,y+3,118,30);X.fillStyle='rgba(255,255,255,.4)';for(let i=1;i<12;i++){const a=Math.PI*(1-i/12);X.fillRect(Math.round(x+Math.cos(a)*48)-1,Math.round(y+34-Math.sin(a)*25)-1,2,2);}
  const a=Math.PI*(1-k),sx=x+Math.cos(a)*48,sy=y+34-Math.sin(a)*25,r=7+(low?Math.sin(t*.2)*1.4:0);X.fillStyle=k>.7?'rgba(255,150,80,.4)':'rgba(255,248,190,.45)';X.beginPath();X.arc(sx,sy,r+4,0,7);X.fill();X.fillStyle=mixHex('#fff4a0','#ff6a38',k);X.beginPath();X.arc(sx,sy,r,0,7);X.fill();X.fillStyle=mixHex('#58b058','#2c4438',k);X.fillRect(x-59,y+29,118,5);X.restore();}
function netBox(x,n,free){UI.panel(x,8,n>9||free?86:72,36,'dark');X.drawImage(ItemArt.get('bugnet'),x+8,13,26,26);T(free?'':String(n),x+40,34,22,n<=3?'#f8a060':'#fff','left','bold');}
const clockAt=(x,left,t)=>H(Math.floor(left/60)+':'+String(left%60).padStart(2,'0'),x,32,16,left<=10&&(t>>3)&1?'#f86858':'#fff','center');
/** The shoe and the drop, where a thumb is */
function buttons(t){for(const b of BO.btns()){const x=b.x+24,y=b.y+24,pop=b.k==='shoe'&&BO.shoeT>0?Math.sin(BO.shoeT/10*Math.PI)*3:0,n=BO.me.drops;if(b.k==='drop'&&n<=0)continue;X.fillStyle=INKY;X.beginPath();X.arc(x,y+2,25,0,7);X.fill();X.fillStyle=b.k==='drop'?'#6a3458':BO.shoe?'#c87820':'#3a4a72';X.beginPath();X.arc(x,y,24,0,7);X.fill();X.fillStyle=b.k==='drop'?'#a8588c':BO.shoe?'#f0a830':'#5870a4';X.beginPath();X.arc(x,y-1,20,0,7);X.fill();
  if(b.k==='shoe'){X.drawImage(shoePic(BO.shoe?1:0),x-17,y-16-pop,34,34);}else{X.drawImage(dropPic(),x-17,y-15,21,28);TO(String(n),x+12,y+9,20,'#fff','center','bold');}}}
const dropPic=()=>pic('drop',12,16,p=>{p.poly([[6,1],[10,9],[2,9]],'#f898c8');p.ball(6,10,4.4,4.4,ramp('#f078b0'));p.set(4,9,'#fff');p.set(4,10,'#fff');p.outline();});
const shoePic=r=>pic('shoe'+r,20,20,p=>{const b=ramp(r?'#f05038':'#f0a048');const o=r?-2:0;p.gpoly([[5,4+o],[10,4+o],[11,8+o],[17,11+o],[18,14+o],[4,14+o]],b);p.rect(4,14+o,15,2,'#fff');p.rect(5,4+o,5,2,b[4]);for(let i=0;i<2;i++)p.rect(9+i*2,8+i+o,3,1,'#fff');p.outline();for(const[x,y,w]of r?[[0,5,4],[0,9,4],[0,13,3]]:[[1,7,3],[0,10,4],[1,13,2]])p.rect(x,y+o,w,1,'#fff');});
/** Seven things at most, and none of them is a sentence */
function parkHud(cx,cy,t){const V=BO.saf,B=V&&V.bell&&V.bell.live?V.bell:null,me=BO.me,busy=Script.running||Dialog.active;
  if(B||BO.on){const left=Math.max(0,Math.ceil((B?B.total-B.t:BO.total-BO.t)/60));UI.panel(8,8,424,36,'dark');clockAt(46,left,t);X.drawImage(ItemArt.get('bugnet'),84,13,26,26);T(String(Math.max(0,me.lim)),114,34,22,me.lim<=1?'#f8a060':'#fff','left','bold');cutRect(140,13,286,26,B?'#c8483c':BO.theme.id==='glow'?'#8a6ac0':'#48a860',3);T(B?BELLS[B.kind].short:BO.theme.name,283,33,textW(B?BELLS[B.kind].short:BO.theme.name,19,'bold')>276?18:19,'#fff','center','bold');if(!Dialog.active)strip(t);}
  else if(V.last){netBox(8,Math.max(0,me.lim));sunArc(240,8,V.sky,t,1);}
  else if(V.qual){UI.panel(8,8,72,36,'dark');for(let i=0;i<2;i++){X.fillStyle=INKY;X.beginPath();X.arc(28+i*32,26,13,0,7);X.fill();X.fillStyle=i<V.got.length?'#f8d048':'#48587c';X.beginPath();X.arc(28+i*32,26,10,0,7);X.fill();if(V.got[i])X.drawImage(bugMini(V.got[i]),16+i*32,14,24,24);}}
  else{netBox(8,Math.max(0,me.lim));sunArc(240,8,V.sky,t,V.eve);const R=V.row;if(V.rowT>0)V.rowT--;if(R&&R.n>1){const k=V.rowT>0?Math.sin(V.rowT/30*Math.PI)*5:0,x=168;cutRect(x,48,144,30,'#12141f',5);cutRect(x+2,50,140,26,R.n>=4?'#8a5a18':'#2c3a5c',4);X.drawImage(BugArt.mini(R.id,'left',(t>>4)&1,{gold:R.n>=4}),x+5,49-k,28,28);for(let i=0;i<5;i++){const u=i===R.n-1?k*.5:0;X.fillStyle=INKY;X.beginPath();X.arc(x+48+i*20,63,8+u,0,7);X.fill();X.fillStyle=i<R.n?'#f8d048':i===4?'#a88a40':'#50587a';X.beginPath();X.arc(x+48+i*20,63,5.5+u,0,7);X.fill();}}}
  if(busy)return;
  const S=V&&V.last&&!V.last.b.gone?V.last.b:BO.star;if(S&&!S.gone&&!S.held)pointTo(S.b&&S.st==='fly'?S.px/16:S.x,S.st==='fly'?S.py/16:S.y,cx,cy,t,'#ffe050',{star:1,over:1});
  if(V&&V.qual&&V.got.length<2&&Opts.guide==='on'){const q=CONTEST.at(),e=BO.bugs.find(b=>b.x===q[0]&&b.y===q[1]);pointTo(q[0],q[1]-(e&&/cue|look|dazed/.test(e.st)?.9:0),cx,cy,t);}
  // the one in your jar, against the one at your feet
  const b=BO.aim;if(b&&!b.gone&&me.jar&&BO.jars()&&!me.act){const o=me.jar.v,n=est(b.b,BO.theme),x=clamp((b.px+8-cx)*2,64,GW-64),y=Math.max(96,(b.py-14-cy)*2),up=n>o;cutRect(x-58,y-28,116,34,INKY,5);cutRect(x-56,y-26,112,30,'#fffaf0',4);T(String(o),x-34,y-4,20,'#6a6478','center','bold');X.fillStyle=up?'#38a050':'#d84838';X.beginPath();X.moveTo(x+10,y-11);X.lineTo(x-6,y-20);X.lineTo(x-6,y-2);X.fill();T(String(n),x+34,y-3,22,up?'#2f8a48':'#c8372c','center','bold');}
  buttons(t);}

// ═════════════ OVER THE PARK: what people shout, the sun, the news ═════════════
const _hud=World.hud;
World.hud=function(cx,cy){if(!this.map||this.map.id!=='safaripark'||!(BO.on||BO.dusk||BO.saf))return _hud.call(this,cx,cy);
  for(const e of BO.riv){if(!e.bub||e.gone)continue;const x=(e.px+8-cx)*2,over=x>GW-150&&!BO.dusk;let y=(e.py-22-cy)*2;if(x<-60||x>GW+60||y<40||y>GH+30)continue;if(over&&y>GH-104)y=GH-104;const a=Math.min(1,e.bub.t/10),w=textW(e.bub.txt,18,'bold')+18,bx=clamp(x-w/2,4,GW-w-4);X.globalAlpha=a;cutRect(bx,y-22,w,25,INKY,4);cutRect(bx+2,y-20,w-4,21,'#fffaf0',3);X.fillStyle=INKY;X.fillRect(x-4,y+3,8,4);X.fillStyle='#fffaf0';X.fillRect(x-2,y+1,4,4);T(e.bub.txt,bx+w/2,y-4,18,INKY,'center','bold');X.globalAlpha=1;}
  for(const c of BO.conf){c.y+=c.v;c.x+=Math.sin(c.y*.03+c.s)*1.2;X.fillStyle=c.c;const q=Math.abs(Math.sin(c.y*.06+c.s));X.fillRect(c.x,c.y,8*q+2,6);if(c.y>GH+10)c.y=c.stop?9999:-20;}
  if((BO.on||BO.saf)&&!Dialog.active&&!BO.ff)for(const e of BO.riv){// whose bug is that? the face of whoever is after it
    const b=e.tgt;if(!b||b.gone||b.held===BO.me||e.bub)continue;const x=(b.px+8-cx)*2,y=(b.py-17-cy)*2-(b.arc||0)*2+Math.sin(this.t*.15)*3;if(x<20||x>GW-20||y<84||y>GH-60)continue;cutRect(x-14,y-28,28,28,INKY,4);cutRect(x-12,y-26,24,24,e.act?'#f8a060':'#fffaf0',3);X.save();X.beginPath();X.rect(x-11,y-25,22,22);X.clip();X.drawImage(Chars.portrait(CAST[e.rid].sprite,{}),14,4,50,50,x-11,y-25,22,22);X.restore();X.fillStyle=INKY;X.fillRect(x-4,y,8,3);X.fillRect(x-2,y+3,4,3);}
  if(BO.big){const b=BO.big;if(b.t0===undefined)b.t0=UI.t;b.t=UI.t-b.t0;const L=b.s.length>5,E=L?110:40,k=ease.back(Math.min(1,b.t/12)),o=clamp((E-b.t)/10,0,1);if(b.t>=E)BO.big=null;else{X.save();X.globalAlpha=o;X.translate(GW/2,GH/2-(L?100:30));X.scale(k,k);if(L)X.rotate(-.04);TO(b.s,0,20,L?Math.min(44,Math.floor(430/b.s.length)):72,'#f8d048','center','head');if(b.sub){const w=textW(b.sub,22,'bold')+24;cutRect(-w/2,34,w,32,'rgba(20,24,40,.88)',4);T(b.sub,0,56,22,'#fff','center','bold');}X.restore();}}
  if(this.banner)this.banner=null;if(BO.dusk||Scenes.top.name!=='world'||Dialog.active&&!Scenes.has('saf_net'))return;parkHud(cx,cy,this.t);if(!BO.big)feed(BO.saf&&!BO.bell?84:50);menuBtn();};
/** The last two things that happened */
function feed(y0,x0=8){BO.feed.forEach((f,i)=>{const s=f.t<10?f.t/10:(200-f.t)/20,tx=f.txt.replace(/\*/g,''),y=y0+i*28;X.globalAlpha=clamp(s,0,1);const w=Math.min(472-x0,textW(tx,18)+(f.c?40:20));cutRect(x0,y,w,26,'rgba(20,24,40,.82)',4);if(f.c)face(f.c,x0+3,y+2,22);T(tx,x0+(f.c?30:10),y+19,18,'#fff');X.globalAlpha=1;});}
function menuBtn(){if(Input.mode!=='touch'||!Touch.on){cutRect(GW-40,8,32,28,'#12141f',4);cutRect(GW-38,10,28,24,'#2c3a5c',3);X.fillStyle='#fff';for(let i=0;i<3;i++)X.fillRect(GW-31,16+i*5,14,2);}}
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
  update(){const t=this.t;if(t>20&&t<300)this.t++;if([70,150,230].some(n=>t===n||t===n+1))Sfx('paper');if(t>300&&(Input.pressed('a')||Input.pressed('b')||Input.tap)){Input.tap=null;Sfx('paper');Scenes.pop();}else if(t<298&&t>20&&(Input.held('a')||Input.held('b')))this.t+=2;},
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
  name:'THE PARK',theme:'saf_park',music:()=>BO.on||BO.saf&&(BO.saf.bell||BO.saf.last)?'regatta':BO.dusk?'party':'mosswick',bg:'meadow',weather:()=>BO.dusk||BO.k()>.72?'fireflies':'pollen clouds',light:()=>BO.light(),lantern:1,
  start:[30,46],startDir:'up',gates:{start:[30,46],stage:[30,40]},get nocompanion(){return !!(BO.on||BO.dusk||BO.saf||BO.prep);},get nofollow(){return !!(BO.on||BO.dusk||BO.saf||BO.prep);},get nohatch(){return !!BO.saf;},gait:w=>BO.gait(w),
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
    ['flowerbed',22,44],['flowerbed',37,44],['planter',34,44],['saf_hut',25,46,{label:'Tickets',talk:s=>hutTalk(s)}],['umbrella_table',33,46],['saf_turn',28,47],['saf_turn',32,47],['saf_bell',32,44,{label:'Look',text:()=>BO.bell?'It is still *humming*.':'When it rings, the whole park is in a *contest*. There is a sign on the rope. It says *NO, SAL*.'}],
    ...[[16,33],[40,19],[27,14],[38,12],[40,27],[43,39],[24,15]].slice(0,6).map(([x,y])=>['saf_speaker',x,y,{text:'A loudspeaker on a pole. If you listen closely, Mr. Bunting is *eating a cookie*.'}]),
    ['noticeboard',37,45,{text:'*RULES.* 1. One jar. 2. One bug. 3. Do not feed the duck. 4. Do not feed the duck *your bug*.'}],
    // the pond
    ['saf_easel',31,5,{text:'The pond, in oils. The duck has been painted out, and has come back.'}],['saf_willow',28,22],['bench',31,21,{text:'A bench facing the water. *FOR OTTILIE, WHO ONLY CAME TO SIT.*'}],
    ...strew('lilypad',[[22,20],[24,23],[25,18],[26,26],[35,18],[36,21],[37,24],[34,26],[23,25],[33,19],[27,17],[38,20]]),...strew('lilyflower',[[23,21],[35,25],[34,17],[25,25],[37,19]]),
    ...strew('reeds',[[20,20],[21,26],[24,28],[36,28],[39,24],[38,17],[23,17],[33,28]]),...strew('cattail',[[21,19],[22,27],[37,27],[39,21],[25,16],[34,15]]),
    // the old woods
    ['saf_loghole',7,10],['saf_card',11,10,{label:'Read',text:'A card made of bark. *SORRY WE MISSED YOU!* You were *falling*. We left your package with the *GROUND*.'}],['saf_log',7,9],...strew('bigtree',[[8,5],[13,6],[6,14],[14,12],[1,17]]),...strew('pine',[[2,5],[2,8],[2,11],[17,3],[11,3],[6,3],[2,14],[20,4],[21,6],[18,18],[7,18],[12,19]]),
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
    ['hive_skep',12,31],['scarecrow',14,38,{text:'A scarecrow with a number on its shirt. *COMPETITOR 8*. Nobody has had the heart to *tell* it.'}],['haystack',10,43],['umbrella_table',13,34],['fruittree',7,21],['fruittree',14,20],['tree',9,23],['tree',2,24],['tree',18,37],['bush',19,37],
    // the camp
    ['campfire',49,40,{text:'A campfire with six mugs around it. One has a crown drawn on.'}],['saf_tent',45,38,{c:'#a03878',k:'crown',text:'*HIS MAJESTY\'S SUMMER PALACE.* The price tag is still on.'}],['saf_tent',51,37,{c:'#48a048',k:'boot',text:'A tent that has been up mountains. It smells like soup and being right.'}],['saf_tent',45,44,{c:'#e0a030',k:'badge',text:'Every peg is at *forty-five degrees*. There is a laminated card about it.'}],['saf_tent',53,43,{c:'#8a6a44',k:'stache',text:'A tent with a *doorbell*.'}],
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
    {id:'saf_lost',x:3,y:26,dir:'right',if:()=>!BO.dusk&&!(BO.saf&&BO.saf.who.includes('saf_lost')),talk:async s=>{await s.say('saf_lost',flag('saf_lost1')?'I think the gift shop is *behind* me now. The bees know me by *name*.':"Is this the way to the *gift shop?* I've been asking since *Tuesday*.");setFlag('saf_lost1');}},
    {id:'saf_steward2',sprite:'saf_steward',name:'MR. BUNTING',x:28,y:39,dir:'down',if:()=>!BO.dusk,talk:s=>stewardPark(s)},
  ],
  exits:[{x:29,y:48,w:3,h:1,dir:'down',to:'safarilodge',at:'terrace',run:s=>leavePark(s)}],
  wild:{n:5,if:()=>!BO.on&&!BO.dusk&&!BO.saf&&!BO.prep&&flag('contest_done'),get list(){const a=clamp(partyLevel()-2,22,46);return[['bee',10],['cricket',10],['ladybug',9],['monarch',3]].map(([i,w])=>[i,a,a+2,w]);}},
  onEnter:s=>parkEnter(s),update:w=>BO.tick(w),drawUnder:(g,cx,cy,t)=>BO.ground(g,t),
  drawOver:(g,cx,cy,t)=>{for(let i=0;i<9;i++)flutter(g,50*16+8,25*16,t,i,54);BO.signs(g,t);},
  lights:(glow,t)=>{if(BO.dusk||BO.k()>.6){glow(88+7*16,11*16,34,'#ffb060',.7);glow(50*16+8,25*16,90,'#c8fff0',.8);}},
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
    ['saf_win',4,1,{odd:'pigeon',c:'#d0d8c0',text:'*1974.* "A VERY LARGE MOTH." It is a pigeon.'}],['saf_win',5,1,{b:'orchid',c:'#c8e0c8',text:'*1987.* An ORCHID MANTIS. It turned out to be an *orchid*. They let it count.'}],['saf_win',6,1,{b:'stag',c:'#d8c8a0',text:'*1998.* D. PLUM, with a STAG BEETLE. She is smiling. It is not.'}],['saf_win',8,1,{odd:'duck',c:'#a8d8e8',text:'*1961.* A DUCK. The duck was asked to leave. The duck kept the *medal*.'}],
    ['saf_win',11,1,{odd:'empty',c:'#c8c0b8',text:'*TEN YEARS AGO.* An empty frame. *NOT HELD.* Somebody has *dusted* it.'}],['saf_win',12,1,{odd:'jar',c:'#e8d0b8',text:'*2009.* "NOTHING, IN A JAR." By Mr. Pettibone. *Four points*, for being very well kept.'}],
    ['saf_win',13,1,{b:'firefly',c:'#384870',text:()=>recs().wins?'The newest frame. A photo of *you*, mid-blink.':"*LAST YEAR.* SCOUT TOMI, with a FIREFLY. He signed it. He signed the *wall*, too."}],
    ['saf_cup',6,6,{bee:()=>!flag('c5_bee_drama'),label:'Look',talk:s=>cupTalk(s)}],
    ['velvet_rope',5,8,{solid:false}],['velvet_rope',7,8,{solid:false}],
    ['saf_book',12,4,{id:'saf_book',label:'Read',talk:s=>bookTalk(s)}],['saf_board',15,2,{label:'Read',talk:async s=>{await s.scene('saf_wall');}}],
    ['desk_reception',12,8,{label:'Talk',talk:s=>steward(s)}],['plant_pot',18,2],['plant_pot',18,12],
    ['shelf_shop',1,9,{seed:1}],['shelf_shop',3,9,{seed:0}],['counter',4,11],['counter',5,11],['cash_register',6,11,{solid:true}],['gift_rack',1,12],
    ['sofa_corp',1,5],['table_round',2,6,{seed:1}],
    ...strew('saf_cushion',[[16,10],[17,11],[16,12],[17,9],[15,12]]),['saf_buffet',12,11,{text:'*BUFFET. FOR BUGS ONLY.* Somebody is *in* the jelly. They look comfortable.'}],['bug_hotel',17,5,{label:'Hotel',talk:async s=>{await s.scene('hotel');}}],
  ],
  npcs:[
    {id:'saf_steward',x:13,y:7,dir:'down',noturn:true,talk:s=>steward(s)},
    {id:'saf_shop',x:4,y:10,dir:'down',noturn:true,talk:s=>kitShop(s)},{id:'saf_judge',x:11,y:12,dir:'left',noturn:true,if:()=>flag('saf_nums')===1,talk:numbers},
    {id:'saf_dora',x:2,y:4,dir:'down',talk:s=>dora(s)},{id:'saf_ollie',x:3,y:4,dir:'down',move:'look',talk:s=>ollie(s)},
    ...LOBBY.map(([id,x,y,dir])=>({id,x,y,dir,if:()=>inLobby(id),talk:s=>lobby(s,id)})),
  ],
  exits:[{x:9,y:13,w:2,h:1,fixed:true,dir:'down',to:'hivemeadow',at:'park'},{x:9,y:1,w:2,h:1,to:'safaripark',at:'start',run:s=>toPark(s)}],
  triggers:[{x:9,y:12,w:2,h:1,if:()=>flag('saf_nums')===1,run:numbers}],
  onEnter:s=>lodgeEnter(s),update:w=>lodgeTick(w),
});
// ═════════════ WHAT HAPPENS ═════════════
const ORD=n=>n+(['th','st','nd','rd'][n]||'th'),ORDW=['','first','second','third','fourth','fifth','sixth','seventh'];
const fastT=()=>Test.on&&Test.fast;
const nextTheme=()=>TH[recs().n%TH.length];

const TALKR={pip:["CAN'T TALK! BUGS!","I've got a STRATEGY! It's RUNNING!"],margo:['Shh. There\'s something in that bush the size of a *badger*. ...It\'s a badger.'],sal:["This isn't glue. It's *royal jelly*. For. Wings.",'Look! Over there! A distraction!'],tomi:['No helping. *Rule two*.','I will say this. *Walk*. Do not run.'],pettibone:['I have seen nineteen bugs. All of them *charming*. None of them *rare*.','I can wait. I once waited eleven years for a *stamp*.'],jesse:["I'm not telling you where the good one is. It's by the *water*.",'You still stick your tongue out when you sneak. I mean. *Everybody* does.']};
async function rivalTalk(s,e){const p=World.player;e.dir=OPP[p.dir];const L=TALKR[e.rid]||WHO[e.rid].idle;e.tk=(e.tk||0)+1;await s.say(e.rid,L[(e.tk-1)%L.length]);}

// ═════════════ ON SAFARI ═════════════
/** It is yours. One line, no fuss */
function keepIt(b){const V=BO.saf,g=newBug(b.id,b.lv,{gold:!!b.gold}),where=gainBug(g),S=stamps(),fresh=CARDH[b.id]&&!S.st[b.id],go=Object.assign({},flag('saf_go'));go.got=(go.got||0)+1;setFlag('saf_go',go);
  if(V.qual)setFlag('saf_qn',(flag('saf_qn')||0)+1);V.got.push(Object.assign({},b,{fresh:!!fresh,where}));
  const nm=(b.gold?'GOLDEN ':'')+nameOf(b);if(!V.bell)BO.news(where==='party'?`${nm} joins your *team*`:`${nm} checks in at the *BUG HOTEL*`);// with the bell on, that line belongs to the scores
  if(fresh){S.st[b.id]=1;setFlag('saf_sp',S);const n=CARD.filter(id=>S.st[id]).length;if(!V.bell)BO.news(`New stamp! *${n}* of ${CARD.length}`);Sfx('stamp');}
  if(b.gold&&!(V.row&&V.row.n>=5))BO.big={s:'GOLDEN!',sub:'It is yours to keep.'};
  if(V.qual&&!BO.bell){const J=BO.riv.find(e=>e.rid==='jesse');if(J)BO.bub(J,V.got.length===1?'One.':'Show-off.',110);}}
/** The golden bug of the day can wander in without a ticket. On safari nobody fights it: it is netted like the rest, and it waits if you miss */
async function goldenGuest(s,e,id){const V=BO.saf;if(!SP[id])return'ran';if(V.bell||V.last||BO.me.lim<=0){BO.news(V.bell?'It can wait. The *bell* can\'t.':V.last?'It can wait. The *sun* can\'t.':'Out of *nets!*');return null;}
  const b=mkBug(id,{gold:true,sz:.85});World.player.swing=14;Sfx('swing');BO.me.lim--;await s.wait(12);if(!await s.scene('saf_net',{b,hab:'glass',n:Math.max(1,SP[id][0])}))return'ran';keepIt(b);return'caught';}
{const mk=World.mk;World.mk=function(o){const r=mk.call(this,o),d=r.def;if(r.id==='po_gold'&&d&&typeof d.talk==='function')r.def=Object.assign({},d,{talk:async(s,e)=>{if(!BO.saf)return d.talk(s,e);const t=Object.create(s);t.wild=async id=>{const k=await goldenGuest(s,e,id);if(k===null)throw new ScriptAbort();return k;};return d.talk(t,e);}});return r;};}
/** People have things to do */
const TALKV={pip:["I CAUGHT ONE! Then I caught ANOTHER ONE! Then I fell in the POND!","If you stand very still they come to you. I've never TRIED it."],margo:['No judge, no *Sal* shouting. This is the life, kid.','I let the small ones go. They\'ve got *growing* to do.'],sal:['I am on *vacation*. Kings get four a year. I have had eleven.','These are not wild. They are *visiting* me.'],
  tomi:['Safari badge needs *ten* bugs, a sketch, and a signature. Can you sign? Not like *that*.','I walk on the *outside* of my feet. Page thirty.'],pettibone:['I came for one *particular* moth. It came too. It left first.','Do you ever just look at one and forget the *net?* ...No? No. Me neither.'],jesse:['I\'m not racing you.','...I\'m racing you a *little*.'],
  saf_lost:['I bought a ticket so they\'d have to *look* for me.','A bug got in my hat. It seems to know where we\'re *going*.'],saf_dora:['I\'ve had more nets than *hips*, dear. And I\'ve had four hips.','Ollie does the running. I do the *catching*.'],saf_ollie:['I\'ve got THREE. They\'re all called STEVE.','Dora says if you eat one it doesn\'t COUNT.'],
  barb:['Clyde\'s got the thermos. If you see Clyde, tell him he\'s *lost*.','I caught a water beetle with my *hat*, sugar. It\'s his hat now.'],clyde:['Mm.','Bug on your shoulder. ...Gone now.'],iris:['(whisper. they can hear us thinking)','(the slug and I are taking turns)'],nora:['August stayed with the hives. He told me to tell you *jello*. He means *hello*.','You can tell a lot from how a bug *leaves*.'],zara:['You walk like a *parade*. Heel first.','Nothing here has tried to eat me. I find that *rude*.'],
  winks:['I used to have a van for this.','Ask it *first*. That\'s what I do now. Most of them say yes.'],elrey:['HÉRCULES CAUGHT A BUTTERFLY. HÉRCULES *APOLOGIZED*.','THE LADYBUG WON. *TWO FALLS*.'],fern:['Hold it by the *middle*. Same as everybody.','No bites? No stings? I brought *bandages*. I always bring bandages.'],doc:['I have a ticket, a stamp *and* a receipt. This is the best day of my life.','It would not sign for itself. I *respect* that.'],felix:['Six legs. THREE at a time. I could watch it all DAY!','I lost my net. I have been using *enthusiasm*.']};
async function visitorTalk(s,e){const p=World.player;if(BO.bell||BO.saf&&BO.saf.last){BO.bub(e,pick(['Can\'t talk!','Later! LATER!','Busy! BUSY!']),80);return;}// nobody stops for a chat with the clock running
  e.dir=OPP[p.dir];if(e.rid==='jesse'&&BO.saf&&BO.saf.qual)return s.say('jesse',twoBugs());const L=TALKV[e.rid]||WHO[e.rid].idle;e.tk=(e.tk||0)+1;const b=e.got[e.got.length-1];
  if(b&&e.tk===3){await s.say(e.rid,`I've got ${an(nameOf(b),1)}. *${cmOf(b)}*. Do *not* ask to hold it.`);return;}
  await s.say(e.rid,L[(e.tk-1)%L.length]);}
const loud=(s,t)=>{BO.loud=240;return s.say('saf_loud',t);};
/** Jesse on the two bugs, at the lodge and in the park */
const twoBugs=()=>{const n=flag('saf_qn')||0,out=!(BO.saf||flag('saf_on'));return n>1?'That\'s *two!* Back out the *garden doors!*':(n?'One down, *one* to go. ':'Two bugs. *Any* two. ')+(out?'Out the *garden doors*.':'Walk right *into* one.');};

// ── the bell ──
function nextBell(){const S=stamps(),L=Object.keys(BELLS).filter(k=>k!==S.last),m=Math.min(...L.map(k=>S.by[k]||0));return pick(L.filter(k=>(S.by[k]||0)<=m));}
async function ringBell(s){const V=BO.saf,first=!flag('saf_b1'),kind=V.kind||nextBell(),Q=BELLS[kind];V.belled=true;setFlag('saf_b1');const go=Object.assign({},flag('saf_go'));go.belled=1;setFlag('saf_go',go);World.path=null;
  BO.ring=150;BO.loud=300;s.sfx('bell');Input.buzz(40);BO.big={s:'DING! DING!'};for(const e of BO.riv){e.emote={k:'!',t:50};e.bub=null;}if(!fastT())await s.wait(44);BO.big=null;
  await loud(s,(first?'The *bell!* That means a *contest*. ':`*${Q.name}!* `)+Q.line);
  BO.setBell(kind);if(!fastT())for(const n of['3','2','1']){s.sfx('count');BO.big={s:n};await s.wait(20);}
  V.bell.live=true;BO.big={s:'GO!'};s.sfx('horn');s.mapMusic();}
const WINSAY={pip:'I WON! I WON! I HAVEN\'T EVEN STOPPED RUNNING!',margo:'HA! Good clean fun.',sal:'The crown *provides*.',tomi:'I *planned* this. In March.',pettibone:'Goodness. Was that *me?*',jesse:'You\'ll get the next one.',saf_lost:'Did I? Does it come with a *map?*',saf_dora:'Hundred and *five*, thank you.',saf_ollie:'I BEAT EVERYBODY! I\'M FIVE!',clyde:'Mm!',iris:'(yay)',elrey:'HÉRCULES *BOWS*.'};
async function bellEnd(s){const V=BO.saf,B=V&&V.bell;if(!B)return;const fast=fastT();B.over=true;s.sfx('horn');BO.big={s:'TIME!'};
  const L=BO.standings(),me=L.find(r=>r.who==='you'),won=me.place===1,prize=PRIZE[V.cup][Math.min(3,me.place-1)],S=stamps();
  // written down before anybody is told, so closing the game here can neither lose the prize nor pay it twice
  S.bells++;if(won){S.won++;S.streak=(S.streak||0)+1;}else S.streak=0;S.bad=won?0:(S.bad||0)+1;S.lost=me.place===L.length?(S.lost||0)+1:0;S.last=B.kind;S.by=Object.assign({},S.by,{[B.kind]:(S.by[B.kind]||0)+1});setFlag('saf_sp',S);setFlag('saf_bl',{id:prize[0],n:prize[1]});if(currentSlot!==null&&!Test.on)Save.write();
  if(!fast)await s.wait(56);V.place=me.place;V.of=L.length;V.kindWas=B.kind;
  const nw=Reveal.isNew(prize[0]);addItem(prize[0],prize[1]);setFlag('saf_bl',0);{const none=!(L[0].v>0),from=won||none?L.find(r=>r.who!=='you').who:L[0].who,say=(none?'...Want to go *again?*':won?pick(WHO[from].lost):WINSAY[from]||'Well! Look at that.').replace(/\*/g,'');Input.buzz(won?70:20);await s.scene('saf_rank',{rows:L,kind:B.kind,me,prize,from,say,plus:won});if(nw)await Reveal.first(...prize);}
  BO.endBell(won);s.mapMusic();{const e=BO.riv.find(e=>e.rid===L[0].who);if(e){e.vz=2.4;e.z=.1;}}}

// ── the last one ──
async function lastOne(s){World.path=null;const L=BO.setLast();s.sfx('whistle');Input.buzz(40);BO.big={s:'LAST ONE!',sub:'One net each.'};s.mapMusic();if(fastT())return;await s.pan(L.b.x,L.b.y,34);L.b.emote=null;await s.wait(44);await s.camBack(26);s.sfx('horn');}

// ── in, and out again ──
async function goSafari(s,cup,o={}){
  await s.fadeOut(14);s.sfx('door');BO.sweep();BO.G=G;BO.prep=true;BO.newVisit(cup,o);setFlag('saf_on','safari');setFlag('saf_go',{cup,qual:!!o.qual,got:0});setFlag('noTravel',1);
  await s.warp('safaripark',30,45,'up','none');BO.openPark();BO.prep=false;BO.turn=40;World.snapCam();await s.fadeIn(14);s.sfx('ding');
  const Q=BO.saf.season;BO.big=o.qual?{s:'SAFARI!',sub:'Two bugs. Any two.'}:{s:'SAFARI!',sub:`Today: ${Q.name} ${WHERE[Q.h]}`};BO.loud=150;}
const BYE={sun:['*Ahem.* That was the *sun*. Everybody *out*.','*Ahem.* We are *closed*. The bugs would like their *park* back.','*Ahem.* Good night. Please leave the *duck* as you found it.'],gate:['*Ahem.* One guest is leaving *early*. Big plans, I bet.']};
async function goHome(s,why){const V=BO.saf;if(!V)return;if(V.qual)return qualified(s);
  why=why==='gate'?why:'sun';if(V.last&&!fastT()){const L=V.last;if(!L.won||L.won==='you')await s.wait(L.won?70:24);else await s.wait(80);}if(why==='gate'&&asNew(flag('saf_go')||{net:1}))return turnBack(s,V);const S=stamps(),fresh=V.got.filter(b=>b.fresh).length;
  S.n++;S.dry=fresh?0:(S.dry||0)+1;S.total=(S.total||0)+V.got.length;setFlag('saf_sp',S);setFlag('saf_on',0);setFlag('saf_go',0);setFlag('noTravel',0);
  s.sfx('ding');await loud(s,pick(BYE[why]));
  await s.fadeOut(16);BO.wipe();BO.big=null;
  const q=s.scene('saf_sum',{got:V.got,cup:V.cup,fresh,place:V.place,team:V.got.filter(b=>b.where==='party').length,hotel:V.got.filter(b=>b.where!=='party').length,stamps:CARD.filter(id=>S.st[id]).length});await s.fadeIn(12);await q;await s.fadeOut(12);
  await s.warp('safarilodge',12,10,'up','none');World.banner=null;World.refresh();await s.fadeIn(16);
  if(await rewards(s))return;
  if(!V.got.length)await s.say('saf_steward','Not one? The bugs are *thrilled*. They never win anything.');else if(V.got.some(b=>b.gold))await s.say('saf_steward','Is that one *gold?* I need to sit down. I *am* sitting down.');}
/** Out of the gate again before anything had happened: the ticket is as good as new */
async function turnBack(s,V){ticketBack(V.cup);setFlag('saf_on',0);setFlag('saf_go',0);setFlag('noTravel',0);await s.fadeOut(16);BO.wipe();BO.big=null;await s.warp('safarilodge',12,10,'up','none');World.banner=null;World.refresh();await s.fadeIn(16);await s.say('saf_steward','Back already? You hardly even *bent* the ticket. It\'s still good.');}
/** Anything the Spotter's Card owes you */
async function rewards(s){const L=rewardsDue();for(const r of L){setFlag('saf_rw'+REWARDS.indexOf(r));await s.say('saf_steward',r.say);await r.give(s);}return L.length>0;}
/** The game was closed on safari. The bugs you had are yours. The ticket was good for one go */
async function wakeSafari(s){const go=flag('saf_go')||{},bl=flag('saf_bl'),cup=TICK[go.cup]?go.cup:'sprout';await s.fadeOut(1);BO.wipe();setFlag('saf_on',0);setFlag('noTravel',0);setFlag('saf_go',0);if(bl){addItem(bl.id,bl.n);setFlag('saf_bl',0);}
  await s.warp('safarilodge',12,10,'up','none');World.banner=null;World.refresh();await s.fadeIn(20);
  if(go.qual){const n=flag('saf_qn')||0;if(n>=2)setFlag('saf_qual');const k=await s.choose('saf_steward',`You nodded off out there. We put a *hat* on you. ${n>=2?'Two bugs, so you\'re *in!* Ready for the real one?':'Back out for '+(n?'the *other* bug?':'your *two bugs?*')}`,['Yes!','In a minute'],{cancel:1});if(k===0)await brief(s);return;}
  let used='The ticket\'s still *good*, though.';if(go.got||go.belled){const S=stamps();S.n++;setFlag('saf_sp',S);used=go.got?`Your ${go.got===1?'bug is':`*${go.got}* bugs are`} safe.`:'The ticket\'s used *up*, though.';await rewards(s);}else ticketBack(cup);
  const k=await s.choose('saf_steward',`You nodded off out there. We put a *hat* on you. ${used} Out again?`,[askTicket(),'In a minute'],{cancel:1});if(k===0)await buySafari(s);}
const freeFor=c=>((flag('saf_tk')||{})[c]||0)>0;
const openTickets=()=>['kings','silver','sprout'].filter(k=>TICK[k].if());
const askTicket=()=>{const L=openTickets();return L.some(freeFor)?'Safari (free ticket)':L.length>1?'Safari':`Safari (${TICK.sprout.price} coins)`;};
/** Any ticket, from wherever Mr. Bunting is standing */
async function buySafari(s){const L=openTickets().sort((a,b)=>freeFor(b)-freeFor(a));let cup=L[0];
  if(L.length>1){const k=await s.choose('saf_steward',`Today: *${season().name}* ${WHERE[season().h]}. Which ticket?`,[...L.map(c=>`${TICK[c].name.replace(' TICKET','')}: ${freeFor(c)?'free!':TICK[c].price}`),'Not now'],{cancel:L.length});if(k>=L.length)return false;cup=L[k];}
  const free=freeFor(cup),T=TICK[cup];if(!free&&G.money<T.price){await s.say('saf_steward',`It's *${T.price} coins*, and you have ${G.money}. I can't. The *duck* does the accounts.`);return false;}
  if(free){const t=Object.assign({},flag('saf_tk'));t[cup]--;setFlag('saf_tk',t);}else{G.money-=T.price;Sfx('coin');UI.toast(`-${T.price} coins`);}
  if(!flag('saf_i1')){setFlag('saf_i1');await s.say('saf_steward',`*${{10:'Ten',11:'Eleven',12:'Twelve'}[T.nets]}* nets, one *afternoon*. What you catch is *yours*.`);}
  else if(cup!=='sprout'&&!flag('saf_i'+cup)){setFlag('saf_i'+cup);await s.say('saf_steward',T.say);}
  await goSafari(s,cup);return true;}
// ── chapter 5: two bugs before you may compete ──
async function qualify(s){const n=flag('saf_qn')||0;if(n>=2){setFlag('saf_qual');return brief(s);}
  setFlag('saf_q1');await s.say('saf_steward',n?'One down, *one* to go.':'Catch *two bugs*, and you may *compete*.');
  await goSafari(s,'sprout',{qual:true});for(let i=0;i<n;i++)BO.saf.got.push({id:'ladybug',old:1,sz:.5,cond:5,lv:20});}
async function qualified(s){setFlag('saf_qual');setFlag('saf_rules');setFlag('saf_on',0);setFlag('saf_go',0);setFlag('noTravel',0);BO.big=null;return start(s,'sprout',TH[0]);}

// ── the board and the card ──
async function seasonTalk(s){const Q=season(),R=rarities(bestTicket());await s.read(`*TODAY:* ${Q.name}, ${WHERE[Q.h]}. In pencil: ${R[0]?`*"Saw something ODD ${WHERE[CARDH[R[0]]]}."*`:'*"Duck: present."*'}`);}
async function cardTalk(s){if(!flag('saf_c1')){setFlag('saf_c1');await s.read('*THE SPOTTER\'S CARD.* Every new bug you catch on *safari* gets a *stamp*. There are *prizes*.');}await s.scene('saf_spot');await rewards(s);}
async function hutTalk(s){if(BO.saf||BO.on)return stewardPark(s);if(!flag('saf_h1')){setFlag('saf_h1');s.sfx('honk');await s.read('There is a duck in the ticket office. It is looking at the *cash register*.');}return stewardPark(s);}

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
  pip:["I'VE BEEN HERE SINCE SIX IN THE MORNING!","I'm going to catch the FIRST thing I see! And then the SECOND thing!",'WAS THAT THE BEST DAY OR WHAT?!'],
  margo:['Big bug, big points. Big *bug*, kid.','I had a rhino beetle once. It paid its own *bus fare*.','Good net arm, kid. We\'ll make you a *warden* yet.'],
  sal:['I am *not* poking the bee. The bee is poking *me*.','If anybody asks, I have never owned a can of *paint*.','A king does not *lose*. A king lets others have a *turn*.'],
  tomi:['That\'s my photo. That\'s my signature. And that. And the *wall*.','I have a laminated map, a spare laminated map, and a *laminator*.','There is no badge for second. I wrote them a *letter*.'],
  pettibone:['In 2009 I entered *nothing at all*, in a jar. I got *four points*.','The duck\'s frame is crooked. I have straightened it nine times. I think it *moves*.','I will need a bigger *wing*. For the museum, I mean. Not the moth.']};
async function lobby(s,id){if(id==='jesse')return !flag('saf_signed')?flag('saf_met')?bookTalk(s):s.say('jesse','Talk to the *mustache*. At the *desk*. I\'m looking for a pen.'):s.say('jesse',flag('saf_qual')?'Out the *garden doors*, thirty-one. Get something with *stripes*.':twoBugs());
  const C=CHAT[id];if(flag('contest_done'))return s.say(id,C[2]);const k='saf_t_'+id,n=flag(k)||0;setFlag(k,n+1);await s.say(id,C[n%2]);}
async function dora(s){const n=flag('saf_dora')||0;setFlag('saf_dora',n+1);
  await s.say('saf_dora',flag('contest_done')&&n%2?n%4===3?'I filled a *Spotter\'s Card* in 1974. They asked what I wanted for it. I said *another card*.':'I clap for everybody. But I clapped *left-handed* for you. That\'s the good one.':["I'm a hundred and five. That's why the poster says *105*.",'In *1961* I had a *stag beetle* as big as a dinner plate. I came second. To a *duck*.','I don\'t blame the duck. It had a very good *afternoon*.'][n%3]);}
async function ollie(s){const n=flag('saf_ol')||0;setFlag('saf_ol',n+1);await s.say('saf_ollie',flag('contest_done')&&n%2?'I went on SAFARI! I caught a *SLUG!* It lives at Dora\'s now. She doesn\'t KNOW yet.':["I'm FIVE. I'm the *smallest you're allowed*.",'She\'s a hundred years older than me. But I\'ve got better *knees*.','Next year I\'ll be SIX, and she\'ll be a hundred and SIX. They have to change the *poster*.'][n%3]);}
async function kitShop(s){if(!flag('saf_shop1')){setFlag('saf_shop1');await s.say('saf_shop',"Everything a bug catcher *needs*. And a lot of things they *don't*.");}
  await s.shop(['honeynet','silknet','nectar','honey','sugarwater','picnic',{gear:['jacket','field']},{gear:['jacket','vest']},{gear:['tool','magnifier']},{gear:['tool','jar']},{gear:['hat','safari']},{gear:['hat','straw']}],{title:'THE GEAR SHOP',keeper:'woman4'});}
// ── the cup, and who lives in it ──

async function cupTalk(s){
  if(flag('c5_bee_drama')){await s.read('Solid gold, or painted very seriously. It is a little *sticky* inside.');return;}
  Sfx('buzz');await beeUp(s,1);const n=flag('saf_cup')||0;setFlag('saf_cup',n+1);
  await s.say('ch05_keith',flag('saf_signed')?'Is that a *number?* On your *chest?* ...Go *lose* at something. Then we\'ll talk.':['I gave up a *hive* for this cup. I had a *window*.','Are you a *competitor?* No. You are the *wind*. Shoo.','I am not *sulking*. I *live* here now.'][n%3]);
  await beeUp(s,0);}
async function beeUp(s,v){const a=SafCup.up;if(fastT()){SafCup.up=v;return;}for(let i=1;i<=10;i++){SafCup.up=lerp(a,v,i/10);await s.wait(1);}}

// ── the steward ──
/** Games that had their Bug-Off before there were safaris get the free ticket the first time they ask anywhere */
async function firstFree(s){if(!flag('contest_done')||flag('saf_tk'))return;setFlag('saf_tk',{sprout:1});await s.say('saf_steward','The *safari\'s* open to you now, any day. You *keep* what you catch. First one\'s *free*.');}
async function steward(s){
  if(BO.on||flag('saf_on')){BO.clear();}
  if(!flag('contest_done')){
    if(!flag('saf_met')){
      Sfx('buzz');SafCup.buzz=40;await s.say('saf_steward','Welcome to *THE GREAT BUG-OFF!* Ignore the *cup*.');
      Sfx('buzz');await beeUp(s,1);await s.say('ch05_keith','I will only come out for a *competitor*. Is *that* one?');
      await s.say('saf_steward','Not *yet*, Keith. ...To get her out, somebody has to *enter*. The *entry book*, just *north* of me. Quick!');await beeUp(s,0);
      setFlag('saf_met');return;}
    if(!flag('saf_signed')){await s.say('saf_steward','The *entry book*, just *north* of my desk. Your friend is hogging the *pen*.');return;}
    return brief(s);}
  await firstFree(s);
  if(await rewards(s))return;
  const Q=season(),k=await s.choose('saf_steward',`Today in the park: *${Q.name}*, ${WHERE[Q.h]}.`,[askTicket(),'The Great Bug-Off','Just looking'],{cancel:2});
  if(k===0)await buySafari(s);else if(k===1)await pickCup(s);else await s.say('saf_steward','The garden doors are open all day. The duck has the *evenings*.');}
/** Entered, and by the doors: out for the two bugs, or straight to the start */
async function brief(s){if(!flag('saf_qual'))return qualify(s);
  setFlag('saf_rules');await s.say('saf_steward','One *jar*, one *bug*. *Stripes* score extra. Go, go!');await start(s,'sprout',TH[0]);}
async function pickCup(s){const list=[['sprout','SPROUT CUP']];if(flag('c9_done'))list.push(['silver','SILVER CUP']);if(flag('gameDone'))list.push(['kings',"KING'S CUP"]);let k=0;if(list.length>1){k=await s.choose('saf_steward','Which cup?',[...list.map(l=>l[1]),'Not now'],{cancel:list.length});if(k>=list.length)return;}
  const c=list[k][0];if(c==='silver'&&!flag('saf_s1')){setFlag('saf_s1');await s.say('saf_steward','Bigger bugs. Quieter *shoes*. These people bring a *thermos*.');}if(c==='kings'&&!flag('saf_k1')){setFlag('saf_k1');await s.say('saf_steward',"Things show up for the *KING'S CUP* that I can't explain. One of them needed a *stamp*.");}
  const g=await s.choose('saf_steward',`Today it's *${nextTheme().name}*.`,["Let's go",'Not today'],{cancel:1});if(g===0)await start(s,c,nextTheme());}
/** Out through the garden doors */
async function toPark(s){
  if(!flag('contest_done')){if(!flag('saf_met')){await steward(s);return stepBack(s);}return flag('saf_signed')?brief(s):bookTalk(s);}
  await firstFree(s);const k=await s.choose('saf_steward','Safari, or just a *stroll?*',[askTicket(),'Just a stroll','Stay in here'],{cancel:2});if(k===2)return stepBack(s);if(k===0){if(!await buySafari(s))await stepBack(s);return;}
  await s.warp('safaripark','start','up','fade');}
async function stepBack(s){const p=World.player;if(World.free(p.x,p.y+1,p,'down')){await s.walk('you','d1');}}

// ── the book ──
async function bookTalk(s){
  if(!flag('saf_met'))return steward(s);
  if(flag('saf_signed')){if(!flag('contest_done'))await s.read('*31* and *32*, one under the other. The ink on both is still *wet*.');else await s.scene('saf_page');return;}
  const p=World.player;if(p.x!==12||p.y!==5)await s.walk('you',[12,5]).catch(()=>{});s.face('you','up');s.face('jesse','right');
  s.music(null);await s.scene('saf_page');s.sfx('thud');await s.wait(30);
  await s.say('jesse','Wrong book. That\'s the *old* one. That\'s *us*, ten years ago.');await s.wait(24);await s.say('jesse','We never showed up. It rained that day, *anyway*.');await s.wait(30);
  s.face('jesse','up');s.sfx('paper');await s.wait(16);s.face('jesse','down');s.mapMusic();await s.say('jesse','*New* page. You\'re *thirty-one*, again. Come on! Out the *garden doors!*');setFlag('saf_signed');World.refresh();}
// ── the park gate ──
async function start(s,cup,th){
  await s.fadeOut(14);s.sfx('door');BO.sweep();BO.G=G;BO.theme=th;BO.prep=true;await s.warp('safaripark',30,41,'up','none');BO.begin({theme:th,cup,G});BO.prep=false;const J=BO.add({id:'saf_judge',name:'JUDGE QUILL',sprite:'saf_judge',noturn:true,talk:s=>early(s)},{sprite:'saf_judge',x:30,y:37,dir:'down',solid:true});BO.crowd=[J];BO.grid[37*BO.W+30]=0;
  s.mapMusic();for(const e of BO.riv){e.dir='up';}World.snapCam();await s.pan(30,39,1);await s.fadeIn(14);
  if(!flag('contest_done'))await s.say('saf_judge','One *jar*, one *bug*. *STRIPES* score extra.');
  else await s.say('saf_judge',`The *${CUPS[cup].name}*. *${th.name}*. Behave.`);
  if(!fastT())for(const n of['3','2','1']){s.sfx('count');BO.big={t:0,s:n};for(const e of BO.riv)if(n==='1')e.dir='down';await s.wait(20);}
  BO.big={t:0,s:'GO!'};s.sfx('horn');await s.camBack(12);const P=BO.riv.find(e=>e.rid==='pip');if(P)BO.bub(P,'AAAAAAA!',70);}
/** Too early for the purse. The first contest always pays */
const soon=()=>flag('contest_done')&&BO.t<BO.total/2;
/** Going home early: the others carry on without you until dusk */
async function callHorn(s){BO.early=BO.t<BO.total/2?1:0;if(!fastT()){await s.fadeOut(16);for(let i=0;i<60&&BO.on&&BO.t<BO.total-2;i++){BO.pass(200);await s.wait(1);}}BO.t=BO.total;}
async function early(s){if(!BO.on)return;const k=await s.choose('saf_judge',soon()?'So *soon?* There is no *purse* before half-time.':BO.jar?`${an(nameOf(BO.jar),1).replace(/^a/,'A')}. Is that your final bug?`:`Your jar is empty. Is that on *purpose?* Today it's *${BO.theme.short}*.`,['Not yet','Blow the horn now'],{cancel:0});if(k===1)await callHorn(s);}
async function stewardPark(s){const V=BO.saf;if(V){const B=V.bell;await s.say('saf_steward',B?BELLS[B.kind].line:V.qual?'Two bugs. *Any* two.':`*${V.season.name}* today, ${WHERE[V.season.h]}.`);return;}
  if(BO.on){await s.say('saf_steward',`*${BO.theme.name}*. It says so on my *tie*.`);return;}await firstFree(s);const k=await s.choose('saf_steward',`Nice day for it. *${season().name}*, ${WHERE[season().h]}.`,[askTicket(),'The Great Bug-Off','Just walking'],{cancel:2});if(k===0)await buySafari(s);else if(k===1)await pickCup(s);else await s.say('saf_steward','Watch out for the duck. The duck asked me to say *watch out for the duck*.');}
async function leavePark(s){const V=BO.saf;if(V){if(V.qual||V.bell){await s.say('saf_steward',V.bell?'Not in the middle of a *bell!* Go, go!':'*Two* bugs first! They\'re all *behind* you.');await s.walk('you','u1').catch(()=>{});return;}
    const k=await s.choose('saf_steward',`Off already? You have *${BO.me.lim}* net${BO.me.lim===1?'':'s'} left.`,['Keep looking','Go home'],{cancel:0});if(k===1){await goHome(s,'gate');return;}await s.walk('you','u1').catch(()=>{});return;}
  if(BO.on){const k=await s.choose('saf_steward','Leaving early? Then the judge looks at your jar *now*.'+(soon()?' No *purse* before half-time.':''),['Keep catching','Blow the horn'],{cancel:0});if(k===1){await callHorn(s);return;}await s.walk('you','u1').catch(()=>{});return;}await s.warp('safarilodge','terrace','down','fade');}
async function parkEnter(s){if(BO.G!==G&&(BO.on||BO.dusk||BO.saf)){BO.wipe();}if(!BO.on&&!BO.dusk&&!BO.saf&&flag('contest_done')&&!flag('saf_stroll')){setFlag('saf_stroll');}}
BO.wipe=function(){const f=[flag('saf_on')||0,flag('noTravel')||0];this.clear();for(const e of this.crowd||[])this.drop(e);this.crowd=[];this.dusk=false;setFlag('saf_on',f[0]);setFlag('noTravel',f[1]);World.refresh();};
/** Anything left standing from a game that was closed half-way */
BO.sweep=function(){if(this.on||this.saf||this.dusk||this.riv.length||this.bugs.length)this.wipe();};
async function lodgeEnter(s){
  if(G.companion!=='jesse'||flag('saf_in')||flag('contest_done'))return;setFlag('saf_in');const J=World.ent('jesse');if(!J)return;const px=World.player.x;await s.place('jesse',px===9?10:9,12,'up');
  await s.wait(16);await s.say('jesse','...It smells exactly the *same*. You talk. I\'ll sign us in.');await s.walk('jesse',[11,5],{speed:7}).catch(()=>{});await s.place('jesse',11,4,'right');}
function lodgeTick(w){if(SafCup.up>0&&!Script.running)SafCup.up=Math.max(0,SafCup.up-.08);if(!flag('c5_bee_drama')&&!Script.running){const p=w.player,d=Math.abs(p.x-6)+Math.abs(p.y-6);if(d<4&&w.t%240===10){SafCup.buzz=24;Sfx('buzz',{v:.5});}}if(SafCup.buzz>0)SafCup.buzz--;if(flag('saf_on')&&!BO.on&&!Script.running){if(BO.saf)BO.wipe();setFlag('saf_on',0);setFlag('noTravel',0);}}
/** The game was closed in the middle of a contest */
async function wakeUp(s){if(flag('saf_on')==='safari')return wakeSafari(s);const cup=CUPS[flag('saf_on')]?flag('saf_on'):'sprout',res=flag('saf_fin');await s.fadeOut(1);BO.wipe();
  if(res){BO.theme=TH.find(t=>t.id===res.th)||TH[0];BO.cup=res.cup;await onStage(s,res.who);await s.say('saf_judge','Now. Where was I? *Yes.*');await afterwards(s,res);return;}setFlag('saf_on',0);setFlag('noTravel',0);await s.warp('safarilodge',12,10,'up','none');World.banner=null;World.refresh();await s.fadeIn(20);
  const k=await s.choose('saf_steward','You nodded off out there. We put a *hat* on you. Start over from the top?',['Yes, start over','In a minute'],{cancel:1});if(k===0)await start(s,cup,flag('contest_done')?nextTheme():TH[0]);}
// ═════════════ DUSK ═════════════
/** Whoever wins it, if it isn't you */
const REACT={pip:'I WON?! I WON! I WON!',margo:'HA! Told you. *Big bug*.',sal:'A KING on a BOX! At LAST!',tomi:'I followed the book. I would like to *thank* the book.',pettibone:'Oh my. I need to sit down. Is the box *sturdy?*',jesse:'...Huh.',_:'Well! Look at that.'};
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
/** A tie is yours, unless there is nothing in your jar: then everybody else comes first */
function rank(all){const o=[...all].sort((a,b)=>b.pt.total-a.pt.total||((b.who==='you')-(a.who==='you'))*(a.jar?1:-1));o.forEach((r,i)=>{r.place=i+1;});return o;}
async function judging(s){
  BO.t=BO.total;s.sfx('horn');if(!fastT()){BO.big={t:0,s:'TIME!'};await s.wait(40);}
  await s.fadeOut(20);const all=rows(),order=rank(all),me=all.find(r=>r.who==='you'),pl=me.place,first=!flag('contest_done');
  await onStage(s);
  await s.say('saf_judge','Jars on the table. *Lids on*. '+(me.jar&&me.jar.id==='potato'?'...I see somebody has brought *lunch*.':`${BO.riv.some(e=>e.rid==='pip')?'Pip':'Everybody'}, *breathe*.`));
  await s.scene('saf_judge',{rows:all});
  // third and second in one breath, then first
  const POD=[[30,35,23],[29,35,16],[31,35,11]],nm=r=>r.who==='you'?G.name:CAST[r.who].name,W=order[0];
  const up=async i=>{const r=order[i];s.sfx(i?'applause':'fanfare');if(!i)confetti(90);await leap(s,r.e,...POD[i]);World.burst(r.e.px+8,r.e.py-10,'star',14);if(r.who==='you'){s.sfx('crowd');for(const c of BO.crowd)if(c.bugSprite){c.vz=2.4;c.z=.1;}}};
  await s.say('saf_judge',`*Third*, ${nm(order[2])}. *Second*, ${nm(order[1])}.`);await up(2);await up(1);
  s.sfx('roll');if(!fastT())await s.wait(60);await s.say('saf_judge',`And *first*, with ${W.jar?(W.jar.gold?`a golden *${nameOf(W.jar)}*`:an(nameOf(W.jar),1)):'an empty jar'}... ^${nm(W)}!^`);await up(0);
  if(!first)await(W.who==='you'?0:s.say(W.who,REACT[W.who]||REACT._));
  if(!first&&pl>3)await s.say('saf_judge','You were *fourth*, by a whisker. An actual whisker. I have it here.');
  // records
  const r=recs(),by=Object.assign({},r.by),pts=me.pt.total;if(me.jar&&(!by[BO.theme.id]||by[BO.theme.id].pts<pts))by[BO.theme.id]={id:me.jar.id,gold:!!me.jar.gold,pts};
  const cups=Object.assign({},r.cups),firstWin=pl===1&&!cups[BO.cup];if(pl===1)cups[BO.cup]=(cups[BO.cup]||0)+1;
  setFlag('saf_rec',{n:r.n+1,wins:r.wins+(pl===1?1:0),best:Math.max(r.best,pts),last:pl,bad:pl===1?0:(r.bad||0)+1,by,cups});
  const res={pl,pts,none:!me.jar?1:BO.early&&pl>1?2:0,cup:BO.cup,th:BO.theme.id,who:order.map(r=>r.who),jar:me.jar||null,firstWin,best:pts>r.best};setFlag('saf_fin',res);if(currentSlot!==null&&!Test.on)Save.write();
  await afterwards(s,res);}
/** Everybody on the boards at dusk, the public on the benches */
async function onStage(s,who){
  BO.dusk=true;BO.on=false;BO.G=G;BO.big=null;for(const b of[...BO.bugs])BO.drop(b);BO.feed=[];
  if(who){BO.crowd=[BO.add({id:'saf_judge',name:'JUDGE QUILL',sprite:'saf_judge'},{sprite:'saf_judge',x:30,y:37,dir:'down',wait:1e9})];BO.riv=who.filter(w=>w!=='you').map(id=>BO.add({id,name:CAST[id].name,sprite:CAST[id].sprite},{sprite:CAST[id].sprite,x:30,y:37,dir:'down',r:WHO[id],rid:id,jar:null,shy:{}}));}
  const spots=BO.riv.length>3?[25,26,27,32,33,34]:[26,32,33];BO.riv.forEach((e,i)=>{Object.assign(e,{x:spots[i],y:37,px:spots[i]*16,py:37*16,fx:spots[i],fy:37,moving:false,dir:'down',st:'stage',wait:1e9,path:null,bub:null,z:0,vz:0,arc:0});});
  const p=World.player;p.moving=false;World.path=null;await s.place('you',28,37,'down');p.px=28*16;p.py=37*16;p.fx=28;p.fy=37;
  const seat=(def,x,y,o={})=>{const e=BO.add(def,Object.assign({x,y,dir:'up',wait:1e9},o));BO.crowd.push(e);return e;};
  seat({id:'saf_c1',name:'DORA, 105'},33,41,{sprite:'old1'});seat({id:'saf_c2',name:'OLLIE, 5'},34,41,{sprite:'kid3'});seat({id:'saf_c3',name:'MR. LOWE'},24,41,{sprite:'camper'});seat({id:'saf_c4',name:'WINNIE'},36,41,{sprite:'woman4'});seat({id:'saf_c5',name:'MR. BUNTING'},26,41,{sprite:'saf_steward'});
  G.party.slice(0,6).forEach((b,i)=>seat({id:'saf_b'+i},27+i,39,{bugSprite:b.id,sprite:'pip',gold:b.gold,dir:i%2?'left':'right'}));
  World.refresh();await s.pan(30,38,1);s.music('party');await s.fadeIn(20);}
/** Prizes and goodbyes. Every prize has its own flag, so closing the game half-way can neither lose one nor pay it twice. */
async function afterwards(s,res){const{pl,cup,jar,firstWin}=res,first=!flag('contest_done'),place=ORDW[pl][0].toUpperCase()+ORDW[pl].slice(1);
  const once=async(k,fn)=>{if(flag('saf_z'+k))return;setFlag('saf_z'+k);await fn();};
  if(first){await once(2,()=>s.give('growjelly',1,{quiet:true}));await once(1,()=>s.gear('jacket','bee',true,{text:'Everybody gets a *BUG-OFF JACKET*! It was one *size*. Then it was *washed*.'}));}
  await once(3,async()=>{const purse={sprout:first?[600,400,250,120]:[200,90,50,30],silver:[400,180,90,50],kings:[600,270,130,70]}[cup][Math.min(3,pl-1)];if(!first&&res.none){UI.toast(res.none===1?'No purse for an empty jar':'No purse before half-time');return;}G.money+=purse;Sfx('coin');UI.toast(`${place} prize: ${purse} coins`);});
  await once(4,()=>s.give(!first&&res.none?'berry':pl>3?first?'nectar':'honey':pl===1&&cup!=='sprout'?'silknet':'honeynet',pl===1?2:1,{quiet:first}));
  if(firstWin&&cup!=='sprout'){await s.say('saf_judge',cup==='kings'?"There's only one name on the *KING'S CUP*. It was scratched on with a *pin*. Room for one more.":'The *SILVER CUP* is silver all the way *through*. We checked. That is why it has a *hole*.');await once(6,()=>s.give('jelly',2));}
  if(res.best&&!first)UI.toast('New best score: '+res.pts);
  if(first)await beeDrama(s);
  // home
  if(jar)await once(5,async()=>{const team=G.party.length<PARTY_MAX,o={gold:jar.gold,text:`The *${nameOf(jar)}* climbed out of the jar and into ${team?'your *team*':'the *BUG HOTEL*'}. It thinks it *won*.`};
    if(jar.id==='potato')await s.give('picnic',1,{text:'You cooked the potato. It filled a whole *PICNIC BASKET*. The stripes washed off.'});else if(team)await s.bug(jar.id,jar.lv,o);else{gainBug(newBug(jar.id,jar.lv,{gold:jar.gold}));Sfx('caught');await Dialog.say(null,o.text,{pic:'bug:'+jar.id+(jar.gold?':gold':'')});}});
  await s.fadeOut(20);BO.wipe();setFlag('saf_on',0);setFlag('noTravel',0);if(first){setFlag('c5_bee_drama');setFlag('contest_done');setFlag('saf_nums',1);}setFlag('saf_fin',0);for(let i=1;i<7;i++)setFlag('saf_z'+i,0);
  s.place('you',30,40,'down');await s.warp('safarilodge',12,10,'up','none');World.banner=null;World.refresh();await s.fadeIn(16);
  if(!first&&pl===1)await s.say('saf_steward','First! I bet a *sandwich* on you.');}
/** She comes out of the cup */
async function beeDrama(s){
  s.music(null);s.sfx('buzz');SafCup.buzz=80;await s.shake(2,30);await beeUp(s,1);await s.wait(16);
  const e=BO.add({id:'saf_beef',name:'KEITH',light:{r:30}},{bugSprite:KID(),sprite:'pip',x:34,y:36,dir:'left',wait:1e9,zoff:20});BO.crowd.push(e);SafCup.up=0;World.burst(e.px+8,e.py-20,'star',18);await leap(s,e,30,38,14);e.dir='left';s.music('trainer');
  await s.say('ch05_keith','*SILENCE*. Which of you is a *competitor?*');for(const r of BO.riv){r.vz=2;r.z=.1;}World.player.vz=2;World.player.z=.1;s.sfx('hop');await s.wait(16);await s.read('*Four* people put their hands up.');await leap(s,e,28,38,12);
  await s.say('ch05_keith',['...That is *more* than I prepared for.','Fine. I\'ll go *home*. Tell them I was *won*.']);
  s.sfx('buzz');if(!fastT())for(let i=0;i<46;i++){e.px-=1.6+i*.08;e.arc=12+Math.sin(i*.2)*6+i*1.5;e.dir='left';await s.wait(1);}e.hidden=true;s.sfx('fanfare');s.music('party');}
/** The judge kept something. She waits by the way out, so the prize-giving is over before this begins */
async function numbers(s){
  if(flag('saf_nums')!==1)return;setFlag('saf_nums',2);const J=World.ent('jesse');s.bars(true);World.path=null;s.face('saf_judge','player');s.face('player','saf_judge');await s.emote('saf_judge','!',30);
  s.music('memory');await s.say('saf_judge','You two. I found these in my *desk*.');s.sfx('paper');
  await s.give('saf_number',1,{text:'Two old numbers on string, *31* and *32*. The loops are tiny. They were made for *little kids*.',desc:false});await s.wait(20);
  await s.say('saf_judge','You hadn\'t *lost*. You were only *late*.');s.face('saf_judge','up');await s.wait(30);
  if(J){s.face('jesse','player');await s.say('jesse','We only went out that night to *practice*.');await s.wait(30);}s.bars(false);s.mapMusic();World.refresh();}
// ── odds and ends in the park ──
async function painter(s){const n=flag('saf_pa')||0;setFlag('saf_pa',n+1);await s.say('saf_paint',["I've painted this pond *four hundred times*. I have never *once* put the duck in.","The light's going. It's always *going*. That's what light *does*.","You were in today's. *Sneaking*. I gave you better *shoes*.",'People ask why I don\'t paint the bugs. They won\'t agree on a *price*.'][n%4]);}
async function duck(s){const n=flag('saf_dk')||0;setFlag('saf_dk',n+1);s.sfx('honk');
  if(BO.on&&BO.jar&&!BO.duckLook){BO.duckLook=1;await s.read('The duck looks into your jar for a long time. Then it *straightens* one of the legs.');if(BO.jar.cond<5){BO.jar.cond++;BO.jar.v=est(BO.jar,BO.theme);}return;}
  if(n===0)await s.read('It is wearing a tiny gold *medal*. It has been *polished*.');else await s.say('saf_duck','Quack.',{name:'THE DUCK, 1961',pic:null});}
const VIEWS=['You see the lodge. Somebody has left a *buffet* unattended. It is being attended.','You see *Hivemeadow*. Half of it is very still.','You see a duck. The duck has a smaller telescope.','You see Mr. Lowe. He is asking a *tree* for directions.'];
async function telescope(s){if(BO.on||BO.saf){if(BO.scope&&BO.f-BO.scope<2400){await s.read('The lens has *steamed up*. Somebody was breathing on it. (You.)');return;}
    const b=[...BO.bugs].filter(e=>!e.held).sort((a,c)=>est(c.b)-est(a.b))[0];if(!b)return;BO.scope=BO.f;const x=b.x,y=b.y;await s.pan(x,y,40);b.emote={k:'star',t:70};await s.wait(50);await s.read(`The best thing out there: ${an((b.b.gold?'GOLDEN ':'')+nameOf(b.b),1)}, in *${NAMES[b.hab]}*.`);await s.camBack();return;}
  const n=flag('saf_tel')||0;setFlag('saf_tel',n+1);await s.read(flag('gameDone')&&n%5===4?['You see the *Moon*. A small light goes on. Somebody up there is *waving*.']:VIEWS[n%VIEWS.length]);}
ITEMS.saf_number=ITEMS.saf_number||{name:'NUMBER 31',kind:'key',desc:'A square of cardboard on a loop of string. Ten years old. Yours.'};

// ═════════════ THE TEST PLAYERS ═════════════
// Three people who play with your hands (BO.bot), and a contest with nobody watching (BO.lab), for tools/safari.js.
const homeW=(g,h)=>{const L=HAB[h].list.filter(l=>!l[2]);return L.reduce((a,l)=>a+(g.theme.set.has(l[0])?l[1]*(1+SP[l[0]][0]*.6):0),0)/L.reduce((a,l)=>a+l[1],0);},bestHabs=g=>g._bh&&g._bh.th===g.theme?g._bh.L:(g._bh={th:g.theme,L:['meadow','pond','wood','rocks','glass'].map(h=>[h,homeW(g,h)]).sort((a,b)=>b[1]-a[1]).map(q=>q[0])}).L;
const WRONG=['walk','walk','freeze','chase','wait'],COSTW={walk:-2,scare:0,song:8,freeze:6,chase:0,nectar:4,wait:-8};
const wantIn=(e,b,g)=>{const m=g.mode(),r=SP[b.b.id][0];if(m==='visit'){if(e.know<.9)return 50;const V=g.saf,left=V?(V.sun0-LAST-V.sun)/60/Math.max(1,e.lim):0;if(e.row&&V&&V.row&&V.row.n)return b.b.gold?200:b.b.id===V.row.id?90:V.row.n>=2&&e.lim>1?-99:20;return left>14&&!r?-60:40+r*22+b.b.sz*8;}if(m==='sorts')return e.sorts.has(b.b.id)?-99:55;return g.jars()?est(b.b,g.theme)*.8:50;};
const ME={
  careless:{know:0,plan:'walk',hand:0,ring:.7,far:.5,want:(e,b,g)=>60-near(e,b,5),open:(e,b)=>{if(b.co===undefined)b.co=chance(.3);return b.co;}},
  normal:{know:.67,wrong:WRONG,hand:.82,ring:.85,far:.35,runs:1,gifts:15,want:(e,b,g)=>wantIn(e,b,g)-near(e,b,2),open:(e,b,g)=>est(b.b,g.theme)>e.jar.v+(chance(.5)?4:14)&&g.prog()<.9,
    roam:(e,g)=>!g.jars()?pick(['meadow','wood','rocks']):g.hot&&chance(.3)?g.hot.h:chance(.6)?bestHabs(g)[0]:pick(['meadow','wood','pond','rocks','glass'])},
  good:{know:.95,wrong:WRONG,hand:.95,ring:.93,far:.1,runs:1,gifts:25,saves:(e,b,g)=>g.mode()!=='visit'||SP[b.b.id][0]>0||e.drops>1,
    want:(e,b,g)=>{const jm=g.jars();let v=wantIn(e,b,g)*(jm?1.35:1)-near(e,b,2)+COSTW[b.way]-(g.riv.some(q=>q.tgt===b&&man(q,b)<man(e,b)-2)?14:0);if(b.way==='nectar'&&!e.drops)v-=40;if(g.mode()==='five'||g.mode()==='sorts')v-=SP[b.b.id][0]*12;if(jm&&e.jar&&est(b.b,g.theme)<=best(e,g))v-=50;return v;},
    open:(e,b,g)=>{const top=best(e,g),v=est(b.b,g.theme),left=(1-g.prog())*(g.on?7200:3600);return e.jar.v>=top?v>e.jar.v+5&&left>600:v>top||v>e.jar.v+5&&left>600;},
    roam:(e,g)=>!g.jars()?pick(['meadow','wood','rocks']):g.hot&&g.f-g.hot.t<1200&&(!e.jar||e.jar.v<60)?g.hot.h:chance(.8)?bestHabs(g)[0]:bestHabs(g)[1]},
};
/** One contest, or a whole visit, played out in a blink: kind five sorts jar off visit · fix: one way for everything */
BO.lab=function(o){const g=Object.create(this),P=Object.assign({},ME[o.bot],o.fix?{plan:o.fix,gifts:0}:{},o.off?{hand:1,ring:1}:{}),cup=o.cup||'sprout',at=o.at||pick([[10,24],[8,12],[50,9],[14,34],[30,41]]),n=o.n||rint(0,999);
  Object.assign(g,{mute:true,bot:o.bot,on:o.kind==='off',dusk:false,cup,t:0,f:0,total:DUR,bugs:[],riv:[],drops:[],feed:[],star:null,hot:null,ff:0,calm:false,few:false,theme:TH[n%TH.length],log:{},saf:null,ghosts:null,me:{you:1,id:'you',rid:'you'}});
  const sum=()=>{const L=[...g.all()].sort((a,b)=>g.score(b)-g.score(a)||(b.you||0)-(a.you||0));return{first:L[0]===g.me&&g.score(g.me)>0,place:L.indexOf(g.me)+1,empty:g.jars()&&!g.me.jar,score:g.score(g.me),won:L[0].rid,thr:g.me.thr||0,hit:g.me.got.length,all:g.all().map(e=>[e.rid,g.score(e)]),t:g.t||B&&B.t,log:g.log};};let B=null;
  const seat=(who,spots)=>{g.person(g.me,P,{x:at[0],y:at[1],w:rint(5,40)});if(o.row)g.me.row=1;who.forEach((id,i)=>g.riv.push(g.person({rid:id,x:spots[i][0],y:spots[i][1]},PLAY[id])));};
  const byYou=(a,b)=>{const L=g.near(a,b,true);return[0,1,2].map(()=>L.length?pick(L):[30,41]);};
  g.me.x=at[0];g.me.y=at[1];
  if(o.kind==='off'){at[0]=30;at[1]=41;g.me.x=30;g.me.y=41;seat(o.who||(cup==='kings'?['jesse',...draw3(CAST3.kings,n).slice(0,2)]:draw3(CAST3[cup],n)),[[27,41],[33,41],[25,42]]);for(const e of g.all())e.lim=6;for(let i=0;i<K.bugs;i++)g.spawn(null,{first:1});while(!g.over()&&g.f<9000)g.frame();return sum();}
  const T=TICK[cup];g.saf={cup,sun:0,sun0:SUN,nets0:T.nets,got:[],bell:null,last:null,row:null,rares:[],who:[],at:rnd(.4,.55)*SUN,season:season()};const V=g.saf,ring=(kind)=>{B=g.setBell(kind);if(o.kind!=='visit'){const L=byYou(8,13);g.riv.forEach((e,i)=>{e.x=L[i][0];e.y=L[i][1];});}g.me.w=rint(5,30);B.live=true;const th=g.theme;if(kind==='jar')g.theme=NOTH;while(!g.over()&&B.t<4000)g.frame();const r=sum();g.theme=th;return r;};
  seat(o.who||draw3(VISIT3[cup],n),o.kind==='visit'?[[27,43],[34,42],[25,41]]:byYou(8,13));for(let i=0;i<K.bugs;i++)g.spawn(null,{first:1});if(o.kind!=='visit')return ring(o.kind);
  // a visit: the same order as in due() and sun()
  const r={got:0,rare:0,bell:0,last:0,row:0,gold:0,sun:0};g.me.lim=T.nets;g.me.drops=3;const cnt=()=>{const L=g.me.got;r.got+=L.length;r.rare+=L.filter(b=>SP[b.id][0]).length;r.gold+=L.filter(b=>b.gold).length;};
  while(g.f<30000){if(!g.me.act){if(!V.belled&&(T.nets-g.me.lim>=T.nets/2||V.sun>=V.at)){V.belled=true;const L=g.me.got,h=ring(pick(['five','sorts','jar']));r.bell=h.first?1:0;r.got+=h.hit;g.endBell(h.first);g.me.got=L;continue;}
      if(!V.last&&(g.me.lim<=0||V.sun>=V.sun0-LAST)){cnt();g.me.got=[];V.rares=[pick(RARES[CUPS[cup].k])];g.setLast();r.sun=V.sun;}}
    if(V.last){const Q=V.last;if(Q.won||Q.b.gone||++Q.t>LAST||g.me.lim<=0&&!g.me.act&&Q.e.lim<=0&&!Q.e.act){r.last=Q.won==='you'?1:0;r.stolen=Q.won&&Q.won!=='you'?1:0;r.got+=g.me.got.length;break;}}else{V.sun++;if(!V.eve&&(g.me.lim<=3||V.sun>SUN*2/3))V.eve=1;if(V.row)r.row=Math.max(r.row,V.row.n);}
    g.frame();}
  r.log=g.log;return r;};

// ═════════════ FOR CHAPTER 5: the way through the first contest ═════════════
window.CONTEST={
  text:()=>BO.on?`Net a bug with *stripes*`.replace(/\*/g,''):BO.saf?`Net any two bugs (${Math.min(2,BO.saf.got.length)}/2)`:!flag('saf_met')?'Ask Mr. Bunting about the bee':!flag('saf_signed')?'Sign the book by the garden doors':'Go out the garden doors',
  map:()=>BO.on||BO.dusk||BO.saf?'safaripark':'safarilodge',
  at:()=>{if(BO.on||BO.saf){const p=World.player;let b=null,d=1e9;for(const e of BO.bugs){const q=Math.abs(e.x-p.x)+Math.abs(e.y-p.y)-(BO.theme.set.has(e.b.id)?5:0)-(e.lesson?99:0)+(BO.reach[e.y*BO.W+e.x]?0:9);if(q<d){d=q;b=e;}}return b?[b.x,b.y]:[30,43];}return !flag('saf_met')?'saf_steward':!flag('saf_signed')?'saf_book':[9,1];}};
// ═════════════ WORD GETS ROUND ═════════════
if(MAPS.mosswick)extendMap('mosswick',{objects:[['saf_poster',28,18,{text:()=>flag('contest_done')?'*BUG SAFARI*, next to the honey meadow. You *keep* what you catch. Under new management *(duck)*.':'*THE GREAT BUG-OFF.* Next to the honey meadow. Ages *5* to *105*.'}]]});
Object.assign(CAST,{saf_plum:{name:'D. PLUM',sprite:'old1',v:.85},saf_nets:{name:'MAN WITH A NET',sprite:'camper',v:1.1}});
if(MAPS.lilyport)extendMap('lilyport',{npcs:[{id:'saf_plum',x:28,y:54,dir:'down',talk:async s=>{const n=flag('saf_pl')||0;setFlag('saf_pl',n+1);
  await s.say('saf_plum',(flag('contest_done')?['Ten years ago, two little ones stood behind me in line, saying *shh* to a *matchbox*. I always wondered.','Gerald, my beetle, sends his regards. He sends them *slowly*.','I filled my *card* on that safari. It took me *forty years*. Thirty-nine were for the *comet fly*.']:['I won the *BUG-OFF* in \'98 with *Gerald*, my stag beetle. He shook everybody\'s hand.','The BUG-OFF is next to the *honey meadow*, west of Mosswick. There\'s a *buffet*.','If you ever enter the Bug-Off, watch out for the *duck*.'])[n%3]);}}]});
if(MAPS.sporeham)extendMap('sporeham',{npcs:[{id:'saf_nets',x:42,y:37,dir:'left',talk:async s=>{const n=flag('saf_nm')||0;setFlag('saf_nm',n+1);const e=World.ent('saf_nets');if(e)e.swing=14;s.sfx('swing');await s.wait(16);
  await s.say('saf_nets',flag('contest_done')?n%2?'I did the *safari*. I caught *nine people*. One of them was very *rare*.':'You were in the actual *BUG-OFF?* And they let you keep your *hat?*':['I\'m in training for *THE GREAT BUG-OFF*. So far I have caught my own hat. *Four times*.','They say the secret is in the *wrist*. I checked. There\'s nothing in there.','I just caught my hat again. That\'s *five times*.'][Math.min(n,2)]);}}]});
if(typeof PLACES!=='undefined')PLACES.safaripark={at:[58,94],r:0,text:'One park, one jar, one very proud duck.'};
if(Test.on)window.SAF={WAYS,WAY,K,PLAY,ME,CUPS,CAST3,EASY3,VISIT3,PLANS,BELLS,CARD,CARDH,DAYPAGE,TIER,TICK,PRIZE,REWARDS,SEAS,RARES,stamps,season,rarities,goSafari,goHome,buySafari,rewardsDue,homeOf,mkBug,BO,SafCup,WHO,SP,TH,HAB,SCR,points,est,rows,rank,recs,start,MAPS};
})();
