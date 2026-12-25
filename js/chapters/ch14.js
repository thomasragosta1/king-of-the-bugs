'use strict';
// ─────────────────────────────────────────────────────────────
// Chapter 14 · KING OF THE BUGS
// One planet, blue, used. A form with eight boxes. Eight Crests that turn out
// to be doorbells. A vote taken in legs. A very big quiet, and what you press
// to end it. Then a small grey ball rolls all the way home, and signs.
// Pays off: "technically", "they're not badges", the sixth note, the letters
// from chapter 12, "never mind", the backwards K, "they can't hear you in
// Mosswick", another Tuesday, the lid.
// ─────────────────────────────────────────────────────────────
(()=>{
Object.assign(CAST,{
  ch14_kit:{name:'KIT, COURT USHER',sprite:'ch12_kit',v:1.5},ch14_doc:{name:'DOC',sprite:'doc',v:.8},ch14_m:{name:'DR. MARSHALL',sprite:'doctor',v:.8},
  ch14_left:{name:'RETURNS, LEFT',sprite:'ch12_ret',v:.5},ch14_right:{name:'RETURNS, RIGHT',sprite:'ch12_ret',v:.45},
  ch14_crate:{name:'A PARCEL',v:.9},ch14_env:{name:'A VERY SMALL ENVELOPE',v:.8},ch14_voice:{name:'SOMEBODY, A LONG WAY DOWN',v:.9},
  ch14_ant:{name:'THE OLD ANTLION',sprite:'bug:antlion',v:.5},ch14_steve:{name:'STEVE',sprite:'bug:weaver',v:1.5},
  ch14_spider:{name:'SPIDER, ROW TWO',sprite:'bug:crabspider',v:.8},ch14_milli:{name:'MILLIPEDE, ROWS TWO TO FIVE',sprite:'bug:millipede',v:.7},ch14_slug:{name:'SLUG, AT THE BACK',sprite:'bug:slug',v:.5},
  ch14_iso:{name:'ISOPOD, UNDER A SEAT',sprite:'bug:isopod',v:.8},ch14_cricket:{name:'A CRICKET',sprite:'bug:cricket',v:1.4},ch14_all:{name:'EVERYBODY',v:1},
  ch14_camel:{name:'STEINBECK',sprite:'camel',v:.5},ch14_agnes:{name:'MRS. DUCKETT',v:1.1},
});
const H14={};window.CH14=H14;
const K=window.WEIRD_KIT,{thing,shade,done,halo,twinkle,plate,box,txt,txtW,scrawl,badge,TINY,BOLD}=K,TAU=Math.PI*2,R=ramp;
const Q=id=>G.quest===id,Rch=id=>questReached(id),P=id=>questPast(id),testing=()=>typeof Test!=='undefined'&&Test.on;
const MARB=['#7484a8','#9cacc8','#c4d0e4','#e4ecf6','#ffffff'],DEEP=['#141a3c','#1e2858','#2c3a78','#4458a0','#7088cc'],BR=R('#e0a838'),RED=R('#d83c48');
const kingBug=()=>G.party.find(b=>b.key==='king')||G.box.find(b=>b.key==='king');
/** King has to be there for this. If he is up at the hotel, he comes down. */
function bringKing(){let k=kingBug();if(!k){k=newBug('pillbug',54,{nick:'KING',key:'king'});k.key='king';G.box.push(k);}
  const i=G.box.indexOf(k);let out=null;if(i>=0){G.box.splice(i,1);if(G.party.length>=PARTY_MAX){out=G.party.pop();G.box.push(out);}G.party.push(k);}return out;}
/** Black bars off for anything with buttons along the bottom, then back on. */
const fight=async(s,o)=>{s.bars(false);const r=await s.battle(o);s.bars(true);return r;};
const screen=async(s,name,a={})=>{s.bars(false);const r=await Scenes.push(name,a);s.bars(true);return r;};
const note=(i,v=1)=>i<5&&window.CH11?CH11.note(i,v):Sfx('ch14_n5',{v});
// The sixth note. It has been missing since chapter one.
defJingle('ch14_n5',{bpm:96,key:'F',vol:1.2,tracks:{a:{inst:'glass',vol:.55,verb:.6},b:{inst:'hum',vol:.4,verb:.6},c:{inst:'hum',vol:.3,verb:.6}},A:{bars:1,ch:'F',a:'F6:8 . .',b:'F4:8 . .',c:'A4:8 . .'},form:['A']},{});

// ══ ART ═══════════════════════════════════════════════════════
THEMES.ch14_court=Object.assign({},THEMES.tower,{ground:['tile','#d2dbec'],path:'#e8dcb8',pave:'#c0cce2',floor:'#d2dbec',floor2:'#b0bedc',rug:'#34488c',metal:'#8c98b4',moss:'#5cb054',tall:'#3f9f4c',mud:'#8c5c3c',sand:'#f0d494',water:'#4c9ce8',myc:'#e8dcf8',goo:'#f4ac1c',flower:['#f06070','#f8d048','#ffffff'],scatter:0});delete THEMES.ch14_court._r;
THEMES.ch14_paper=Object.assign({},THEMES.meadow,{pave:'#f2ead2',road:'#5b6078',scatter:.4});delete THEMES.ch14_paper._r;
const memo=new Map(),once=(k,f)=>{let v=memo.get(k);if(!v)memo.set(k,v=f());return v;};

thing('ch14_column',{w:1,h:1,solid:true,size:[34,112],light:{x:8,y:-84,r:40,c:'#d8e4ff',a:.8},paint(p){const M=MARB;
  box(p,5,98,24,3,9,M);box(p,8,92,18,2,5,M);
  for(let x=0;x<14;x++){const k=[3,4,3,2,3,4,3,2,3,3,2,1,1,0][x];p.rect(10+x,24,1,69,M[k]);}
  for(const y of[40,66])p.rect(10,y,14,1,M[1]+'60');
  box(p,7,18,20,2,5,M);box(p,9,13,16,2,3,M);p.ball(17,8,6,6,['#a8c4f0','#d0e4ff','#f0f8ff','#ffffff','#ffffff']);p.set(15,5,'#fff');
  done(p,17,107,15,3);}});
thing('ch14_lectern',{w:1,h:1,solid:true,size:[30,34],label:'Speak',paint(p){const M=MARB;box(p,8,26,14,2,5,M);p.rect(12,14,6,13,M[2]);p.rect(12,14,1,13,M[4]);p.rect(17,14,1,13,M[0]);
  p.poly([[4,10],[26,10],[24,17],[6,17]],M[3]);p.poly([[5,11],[25,11],[24,14],[6,14]],DEEP[2]);p.rect(4,9,22,1,BR[3]);
  for(let i=0;i<8;i++){const x=7+(i%4)*4.6,y=11+(i>>2)*2.2;p.rect(x,y,2,1,'#f0f4ff');}
  p.line(20,9,22,3,DEEP[1]);p.ball(22,3,1.8,1.8,DEEP);done(p,15,31,10,2.4);}});
// Crates that have come a long way. o.flip: this way up, the other way. o.s: small
const crateArt=(p,flip,burst)=>{const C=['#7c4c24','#a8703c','#cc9658','#e8bc80','#f8dcac'];
  box(p,5,burst?20:9,40,burst?0:9,burst?22:33,C);const y0=burst?20:18;
  for(const x of[5,24,43])p.rect(x,y0,2,24,C[1]);p.rect(5,y0+22,40,2,C[1]);
  p.rect(11,y0+6,14,10,'#fbf4e0');for(let i=0;i<3;i++)p.rect(13,y0+8+i*2,10-i*2,1,'#8c8478');p.rect(20,y0+7,4,4,'#d84850');
  const ax=35,ay=y0+11,d=flip?-1:1;p.poly([[ax,ay-7*d],[ax+5,ay-1*d],[ax-5,ay-1*d]],'#c43c40');p.rect(ax-1.5,d>0?ay-1:ay-4,4,6,'#c43c40');
  if(burst){for(const[a,b,c2,d2]of[[4,20,-1,12],[46,20,51,12],[16,20,13,14],[34,20,38,13]]){p.poly([[a,b],[a+(a<25?8:-8),b],[c2+(a<25?6:-6),d2],[c2,d2]],C[3]);}p.rect(6,20,38,2,'#5c3418');}
  else p.rect(5,13,40,2,'#e8d8a8');
  done(p,25,43,22,3);};
thing('ch14_crate',{w:2,h:1,solid:true,size:[52,48],paint(p,o){crateArt(p,o.flip,o.open);}});
// The petition. It goes all the way down the carpet and out of the door.
thing('ch14_scroll',{w:3,h:18,flat:true,solid:false,size:[52,292],paint(p){const P=['#a89878','#d8ccac','#f0e8d0','#fbf6e6','#ffffff'];
  for(let y=2;y<284;y++){const w=Math.round(Math.sin(y/31)*2.4);p.rect(5+w,y,40,1,P[3]);p.set(5+w,y,P[4]);p.set(44+w,y,P[1]);p.set(45+w,y,P[0]+'80');}
  for(let j=0;j<68;j++)for(let c=0;c<3;c++){const y=8+j*4,w=Math.round(Math.sin(y/31)*2.4),x=9+w+c*12;if(j===21&&c===1){p.rect(x-1,y-2,14,6,'#f8e070');txt(p,'STEVE',x+6,y-1,'#803828',TINY);}else p.rect(x,y,6+(hash2(j,c)*3|0),1,'#7c6c60');}
  p.ball(25,285,22,4,P);p.rect(4,284,42,1,P[1]);}});
// Red tape across the way. o.n tiles wide.
thing('ch14_tape',{w:1,h:1,solid:true,size:[20,26],frames:4,fps:4,paint(p){const T=RED;for(const[y0,y1,k]of[[6,17,2],[16,5,3],[12,20,2]])for(let x=0;x<20;x++){const y=Math.round(lerp(y0,y1,x/19)+Math.sin(x*.7+k)*1);p.rect(x,y,1,3,T[k]);p.set(x,y,T[4]);p.set(x,y+3,T[0]);}
  p.rect(6,9,8,5,'#fbf4e0');p.rect(7,10,6,1,'#c04048');p.rect(7,12,4,1,'#c04048');}});
// Where he has to go next.
thing('ch14_mark',{w:1,h:1,flat:true,solid:false,size:[34,26],frames:8,fps:8,live(p,o,f){const r=5+f*1.3;p.ring(17,14,r,r*.55,'#fff8d0',1);p.ring(17,14,(r+5)%15+1,((r+5)%15+1)*.55,'#f8d048',1);p.ell(17,14,3.4,2,'#fffbe0');},paint(p){}});
// The thing that hangs in the museum: whatever he wrote.
defObj('ch14_frame',{w:3,h:1,size:[52,40],solid:false,label:'Look',art(){},draw(g,x,y,t,o){const im=once('frame'+(G.flags.c14_sig||'').length,()=>pxCanvas(56,42,p=>{plate(p,1,1,54,40,BR);p.rect(4,4,48,34,'#8c6820');p.rect(5,5,46,32,'#fbf8ec');txt(p,'FORM 1-A',8,8,'#383c68',TINY,0);p.rect(8,15,38,1,'#a8b0cc');for(let i=0;i<20;i++)p.rect(8+i*2,31,1,1,'#383c68');drawSig(p,9,17,38,17,'#28285c');txt(p,'DELIVERED',46,8,'#d84850',TINY,1);}));g.drawImage(im,Math.round(x-4),Math.round(y-30));}});
/** The signature: a list of points, 0..1 across the form, kept in the save. */
const sigPts=()=>{const s=G.flags.c14_sig||H14.defsig||'2h2.',N='0123456789abcdefghijklmnopqrstuvwxyz',a=[];let pen=false;for(let i=0;i+1<s.length;i+=2){if(s[i+1]==='.'){pen=false;continue;}a.push([N.indexOf(s[i])/35,N.indexOf(s[i+1])/35,pen]);pen=true;}return a;};
const drawSig=(p,x,y,w,h,c)=>{const a=sigPts();for(let i=1;i<a.length;i++)if(a[i][2])p.line(x+a[i-1][0]*w,y+a[i-1][1]*h,x+a[i][0]*w,y+a[i][1]*h,c);};

/** The Earth, being put back in its wrapping. w: 0 bare … 1 half way up. */
const earthArt=w=>once('earth'+w,()=>pxCanvas(236,236,p=>{const C=118,RR=104,S=['#1c3c88','#2c60b8','#3c88dc','#64b0f0','#a8dcff'],L=['#2c6c44','#48984c','#74c058','#a4dc78','#d8f4a8'];
  p.behind=true;for(const[a,r]of[['20',116],['30',111],['48',107]])p.ell(C,C,r,r,'#90c8ff'+a);p.behind=false;
  for(let y=-RR;y<=RR;y++)for(let x=-RR;x<=RR;x++){const d=Math.hypot(x,y)/RR;if(d>1)continue;const z=Math.sqrt(1-d*d),lon=Math.atan2(x/RR,z)*46+30,lat=Math.asin(y/RR)*46;
    const n=vnoise(lon/19+3,lat/17,11)+vnoise(lon/8,lat/8,12)*.4,cl=vnoise(lon/22,lat/7,17)+vnoise(lon/9,lat/4,18)*.35,land=n>.79,lit=(-x*.55-y*.62)/RR+z*.5;let k=lit>.72?4:lit>.42?3:lit>.05?2:lit>-.32?1:0;const dith=((x+y)&1)&&Math.abs(lit-.42)<.06;if(dith)k=Math.min(4,k+1);
    let c=(land?L:S)[land?Math.max(0,k-(n<.83?1:0)):Math.max(0,k-(n>.72?-1:0))>4?4:Math.max(0,Math.min(4,k+(n>.72?1:0)))];if(cl>.92)c=['#8ca0d0','#b4c4e8','#dce8fc','#ffffff','#ffffff'][k];if(Math.abs(lat)>62)c=['#90a8d8','#c0d0f0','#e8f0ff','#ffffff','#ffffff'][k];p.set(C+x,C+y,c);}
  if(w){const top=w===1?20:-46,B=['#6c4420','#94602c','#c08848','#dca868','#f4d0a0'];for(let y=-RR-2;y<=RR+2;y++)for(let x=-RR-2;x<=RR+2;x++){const d=Math.hypot(x,y);if(d>RR+1.5)continue;const edge=top+Math.sin(x*.09)*6+Math.abs(((x+400)%34)-17)*.5-(Math.abs(x)*.12);if(y<edge)continue;const cr=vnoise(x/14+y/40,y/16-x/40,31),lit=(-x*.5-y*.5)/RR+Math.sqrt(Math.max(0,1-(d/RR)**2))*.6+(cr-.5)*.9;let k=lit>.62?4:lit>.34?3:lit>.02?2:lit>-.3?1:0;if(y<edge+2)k=4;p.set(C+x,C+y,B[k]);}
    for(let y=-RR;y<=RR;y++){const s=Math.sqrt(Math.max(0,RR*RR-y*y)),x=Math.round(s*-.22);if(y>top-6)for(const q of[0,1,2])p.set(C+x+q,C+y,q===2?'#a8242c':q?'#e04850':'#ff8088');}
    for(let x=-RR;x<=RR;x++){const y=Math.round(46+Math.sqrt(Math.max(0,1-(x/RR)**2))*12);if(Math.hypot(x,y)<RR+1)for(const q of[0,1,2])p.set(C+x,C+y+q,q===2?'#a8242c':q?'#e04850':'#ff8088');}
    p.ball(C-21,C+57,6,5,RED);p.limb([[C-26,C+54],[C-38,C+46],[C-34,C+60],[C-24,C+59]],2.4,1.6,RED);p.limb([[C-16,C+54],[C-4,C+45],[C-6,C+60],[C-18,C+59]],2.4,1.6,RED);
    const q=new Px(60,34);q.poly([[8,0],[59,0],[59,33],[8,33],[0,25],[0,8]],'#fbf4e0');q.rect(12,5,42,1,'#b0a890');txt(q,'1 OF 2',34,9,'#383c68',BOLD);txt(q,'TO: URTH',34,20,'#a04048',TINY);q.ell(5,16,2,2,'#4c4460');q.outline('#5c4830');p.stamp(q,C+14,C+62);}
}));
const SKY14=once('sky',()=>pxCanvas(VW,VH,p=>{for(let y=0;y<VH;y++)for(let x=0;x<VW;x++){const n=vnoise(x/60,y/44,5)+vnoise(x/20,y/18,6)*.4;p.set(x,y,n>1.02?'#3c3478':n>.84?'#2c2a64':n>.6?'#20224e':'#181a40');}for(let i=0;i<150;i++){const x=hash2(i,1)*VW,y=hash2(i,2)*VH,h=hash2(i,3);p.set(x,y,h>.8?'#ffffff':h>.5?'#a8b8f0':'#6070b0');if(h>.95)twinkle(p,Math.round(x),Math.round(y),1,'#ffffff');}}));
const wrap14=()=>P('c14_quiet')?0:Rch('c14_force')?2:1;
function courtBack(g,cx,cy,t){g.drawImage(SKY14,0,0);const e=earthArt(wrap14()),y=Math.round((-24-cy*.55+Math.sin(t*.008)*2)*2)/2;g.drawImage(e,Math.round(VW/2-118-(cx-(12.5*16-VW/2))*.4),y);}

// ── King, going somewhere ── a ball when he moves; the crown stays the right way up
const base14=Chars.draw,ballK=n=>once('kball'+n,()=>pxCanvas(20,20,p=>{const r=['#28304c','#48567c','#7084ac','#a0b4d4','#dce8f8'];p.ball(10,10,7.4,7.4,r);p.clip();const a=n/8*TAU;for(let i=0;i<5;i++){const b=a+i*TAU/5;p.line(10+Math.cos(b)*2,10+Math.sin(b)*2,10+Math.cos(b+.5)*8,10+Math.sin(b+.5)*8,r[1]);}p.ell(10+Math.cos(a)*3.4,10+Math.sin(a)*3.4,1.5,1.5,r[0]);p.set(6,5,r[4]);p.set(7,4,r[4]);p.unclip();p.outline('auto');}));
const crownIm=once('kcrown',()=>pxCanvas(11,8,p=>{p.poly([[1,6],[1,2],[3,4],[5,1],[7,4],[9,2],[9,6]],'#f8d048');p.rect(1,5,9,2,'#e0a030');p.set(5,1,'#fff8d0');p.set(1,2,'#fff');p.set(9,2,'#fff');p.outline('#7c4c14');}));
H14.rollK=(g,x,y,a,z=1,crown=true)=>{const im=ballK(((Math.round(a/TAU*8)%8)+8)%8);g.drawImage(im,Math.round((x-10*z)*2)/2,Math.round((y-18*z)*2)/2,20*z,20*z);if(crown)g.drawImage(crownIm,Math.round((x-5.5*z)*2)/2,Math.round((y-24*z)*2)/2,11*z,8*z);};
Chars.draw=function(g,id,x,y,dir='down',fr=0,o={}){if(id==='ch14_kingup'){id='ch14_king';y-=17;}if(id!=='ch14_king')return base14.call(Chars,g,id,x,y,dir,fr,o);const e=o.ent||{};
  if(e.moving||e.rollT>0){if(!e.moving)e.rollT--;else e.rollT=5;e.ra=(e.ra||0)+(dir==='left'||dir==='up'?-.32:.32);if(!e.def&&World.t%7===0)World.burst(x,y-1,'dust',1,{c:'#ffffff',v:.4});H14.rollK(g,x,y,e.ra,1);return;}
  const im=BugArt.mini('pillbug',dir==='left'?'left':'right',Math.floor((o.t||0)/26)%2);g.drawImage(im,Math.round(x-im.width/2),Math.round(y-im.height+1));g.drawImage(crownIm,Math.round(x-5.5),Math.round(y-im.height-1));};
const ROWS14={
court:["                         ","                         ","                         ","                         ","                         ","                         ","                         ","                         "," ----------------------- "," ----------------------- "," ----------------------- ","-------------------------","-------------------------","-------------------------","-------------------------","-\"\"\"\"---------------\"\"\"\"-","-\"\"\"\"---------------\"\"\"\"-","-\"\"\"\"---------------\"\"\"\"-","-\"\"\"\"---------------\"\"\"\"-","-\"\"\"\"---------------\"\"\"\"-","-\"\"\"\"---------------\"\"\"\"-","-\"\"\"\"---------------\"\"\"\"-","----------ccccc----------","----------ccccc----------","----------ccccc----------","----------ccccc----------","----------ccccc----------","----------ccccc----------","----------ccccc----------","----------ccccc----------","----------ccccc----------","----------ccccc----------","----------ccccc----------","----------ccccc----------","----------ccccc----------","----------ccccc----------"," ---------ccccc--------- ","  --------ccccc--------  ","           ccc           "],
every:["                        ","   ------------------   ","   ------------------   ","   ------------------   ","   ------------------   ","   ------------------   ","   ------------------   ","   ------------------   ","   ------------------   ","ttgggggggggg===ggggggggt","ttgggggggggg===gggggggtt","tggggggggggi===ggggggggt","ttggggggiiii===igggggggt","tgggggii=======iiigggggt","tggggiii=======iiiiggggt","tggggiii===iiiiiiiiiggtt","ttgggiii===iiiiiiiiggggt","tgg~~~ii===iiiiiiiigggtt","tg~~~~~i=======iiigggggt","tgg~~~gi=======iiggggggt","^^^^^^^^^^^^===^^^^^^^^^","TT..........===........T","T...........===........T","T...........===...,,,..T","T...........===..,,,,,.T","TT..........===.,,,,,,TT","T....,,.....======,,,,TT","TT,,,,,,....======,,..TT","TT,,,,,,.......===....TT","T.,,,,,,.......===**...T","T.....,,...=======***..T","TT.........=======**..TT","^^^^^^^^^^^===^^^^^^^^^^","ssssssssssssssssssssssss","ssssssssssssssssssssssss","ssssss~~~~~bbb~~~sssssss","~sss~~~~~~~bbb~~~sssssss","~~~bbbbbbbbbbb~~~~ss~~s~","~~~bbbbbbbbbbb~~~~~~~~~~","~~~bbbbbbbbbbbbbbbbb~~~~","~~~~~~~~~~~bbbbbbbbb~~~~","~sssss~~~~~bbbbbbbbb~~~~","sssssss~~~~bbb~~~~~~~~~~","ssssssssssssssssssssssss","^^^^^^^^^^^===^^^^^^^^^^","h..........===.........h","hh.........===........hh","h..........===........hh","hh.------------------.hh","h..------------------..h","h..------------------.hh","hh.------------------.hh","hh.------------------.hh","hh.------------------..h","h.............===.....hh","h.............===......h","^^^^^^^^^^^^^^===^^^^^^^","T.............===......T","T...****.========......T","T..******========......T","T********===..........TT","T********===..........TT","T********===......***.TT","TT.******===....******TT","T...*****===....*******T","TT%%%....=======*******T","TT%%%%...=======******TT","TT%%%........===******TT","^^^^^^^^^^^^^===^^^^^^^^","ossssssssssss===ssssssoo","ossssssssssss===ssssssoo","ossssssssssss===ssssssso","oosssssssssss===ssssssso","ossssssss=======ssssssso","ossssssss=======ssssssso","ossssssss===ssssssssssoo","oosssssss===ssssssssssoo","oosssssss===sssss~~~~~oo","ossssssss=======~~~~~~oo","ossssssss=======s~~~~~so","^^^^^^^^^^^^^===^^^^^^^^","------------------------","------------------------","------------------------","------------------------","------------------------","rrrrrrrrrrrrrrrrrrrrrrrr","rrrrrrrrrrrrrrrrrrrrrrrr","rrrrrrrrrrrrrrrrrrrrrrrr","------------------------","------------------------","------------------------","^^^^^^^^^^^^===^^^^^^^^^","^mmmmmmmmmmm===mmmmmmm^^","^mmmmmmmmmmm===mmmmmmm^^","^^mmmmmmmmmm===mmmmmmmm^","^^mmmmmmm======mmmmmmmm^","^^mm.....======mmmmmmmm^","^mm......===mmmmmmmmmmm^","^^.......===mmmmmmmmmmm^","^^.......===mmmmmm,,,mm^","^........===mmmm,,,,,,,^","^^.......=======,,,,,,^^","^^mmm...m=======,,,,,,,^","^^^^^^^^^^^^^===^^^^^^^^","TT...........===.......T","T............===.......T","T............===......TT","TT...........===.......T","TT...........===.......T","T............===...***TT","T............===..*****T","T.~~~........===.******T","T~~~~~.......===..****TT","TT~~~~~......===...***.T","T~~~~~.......===......TT","TT~~~........===......TT","T............===.......T"],
hill:["                          ","                          ","                          ","                          ","                          ","                          ","                          ","                          ","                          ","                          ","                          ","          ......          ","      ..............      ","   ....................   "," ........................ ","..........................",".....***..................","....*****...===....***....",".t...***....===...*****.t.","t...........===....***...t","..t.........===.........t."],
};
const crestIm=id=>once('cr'+id,()=>pxCanvas(32,32,p=>CRESTART[id](p)));
const EVE=['moss','spore','cloud','ripple','honey','neon','dune','colony'];
const WHO={moss:'Margo',ripple:'Sal',spore:'Iris',cloud:'Old Seventeen',honey:'Queen Bee',dune:'Old Antlion',neon:'El Rey',colony:'Ant Queen'};
const has14=id=>!!flag('c14_w_'+id),boxN=()=>EVE.filter(has14).length;

// ══ QUESTS: THE HEARING ═══════════════════════════════════════
defQuest('c14',{text:'Stand on the X. Not the one on the form.',map:'courtroom',at:[12,14]});
EVE.forEach((id,i)=>{defQuest('c14_b'+(i+1),{text:`Box ${i+1} of 8. Pick the Crest that answers it`,map:'courtroom',at:'lectern'});if(i===3)defQuest('c14_recess',{text:'Tea break. Two people would like a word',map:'courtroom',at:'ret_l'});});
defQuest('c14_doc',{text:'DOC has something written down',map:'courtroom',at:'docc'});
defQuest('c14_sign',{text:'All eight boxes. Take King to the dotted line',map:'courtroom',at:[12,19]});
defQuest('c14_force',{text:'It is taking the planet *anyway*. Stop the Auditor',map:'courtroom',at:'lectern'});
defQuest('c14_quiet',{text:'...',map:'courtroom',at:'lectern'});

// ══ THE CREST CASE ════════════════════════════════════════════
Scenes.register('ch14_present',{
  enter(a){UI.toasts.length=0;this.a=a;this.lines=wrap(a.claim,404,22);const first=EVE.find(id=>!a.used.includes(id));UI.setFocus('cr_'+(Object.keys(CRESTS).find(id=>!a.used.includes(id))||first),'ch14_present');Sfx('open');},
  update(){if(Test.fast){if(this.t>2)Scenes.pop(this.a.right);return;}if(Input.pressed('b'))Scenes.pop(null);},
  draw(){X.fillStyle='rgba(14,16,40,.72)';X.fillRect(0,0,GW,GH);const k=ease.out(clamp(this.t/14,0,1)),dy=Math.round((1-k)*-60);
    UI.panel(22,14+dy,436,112,'card',{bg:'#fbf8ec'});H(`BOX ${this.a.n} OF 8`,40,42+dy,14,'#383c68');X.fillStyle='#a8b0cc';X.fillRect(40,50+dy,400,2);this.lines.slice(0,3).forEach((l,i)=>T(l,40,74+i*22+dy,22,'#283058'));
    const ids=Object.keys(CRESTS);ids.forEach((id,i)=>{const x=22+(i%4)*110,y=138+Math.floor(i/4)*126,u=this.a.used.includes(id);
      if(UI.btn('cr_'+id,x,y,104,118,'',{color:u?'#a8a8b0':mixHex(CRESTS[id].col,'#ffffff',.62),disabled:u})&&!u){Sfx('select');Scenes.pop(id);return;}
      const f=UI.isFocus('cr_'+id)&&!u,b=f?Math.round(Math.sin(this.t*.14)*3):0;X.globalAlpha=u?.35:1;X.drawImage(crestIm(id),x+20,y+10+b,64,64);X.globalAlpha=1;T(WHO[id],x+52,y+94,18,u?'#74747c':'#2a2c44','center');if(u)T('Sitting down',x+52,y+110,15,'#74747c','center');else T(id[0].toUpperCase()+id.slice(1),x+52,y+110,15,'#5a5e78','center');});
    UI.footer([['a','Ring for them'],['b','Think about it']]);}});
const WRONG={moss:'THAT IS A HIKER. SHE HAS STARTED SHOUTING ALREADY. PLEASE PUT HER BACK.',ripple:'A MAN IN A PAPER HAT. THE QUESTION WAS NOT ABOUT HATS.',spore:'THE MUSHROOM SAYS "NOT YET, DEAR". THIS OFFICE IS NOT A DEAR.',cloud:'THAT WITNESS IS ASLEEP.',honey:'FORTY BEES. THEY WOULD LIKE TO KNOW WHY THEY WERE RUNG FOR.',dune:'THAT WITNESS SAYS HE WILL WAIT.',neon:'THAT WITNESS HAS ASKED FOR A SPOTLIGHT. THERE IS NO SPOTLIGHT.',colony:'ELEVEN MILLION PEOPLE JUST STOOD UP. PLEASE ASK THEM TO SIT DOWN.'};

// ══ THE COURTROOM ═════════════════════════════════════════════
// What each witness leaves behind. The room gets less and less like a room.
const el=(cx,cy,rx,ry)=>{const a=[];for(let y=Math.floor(cy-ry);y<=cy+ry;y++)for(let x=Math.floor(cx-rx);x<=cx+rx;x++)if(((x-cx)/(rx+.3))**2+((y-cy)/(ry+.3))**2<=1)a.push([x,y]);return a;};
const GROW={moss:[['moss',el(2,13,3,1.4)],['ground',[]]],spore:[['myc',el(3,23,3.2,1.4)]],cloud:[['mud',el(21,23,3,1.6)]],ripple:[['shallow',el(22,12,2,1.5)]],honey:[['flower',[...el(3,35,2.6,1.4),...el(20,24,1,.6),...el(15,21,1,.4)]]],dune:[['sand',el(8,13,1.6,1)]],neon:[['rug',el(20,35.5,3.4,1.4)]],colony:[['mud',[[9,24],[9,25],[15,24],[15,26],[9,29],[15,31],[9,33],[15,35]]]]};
function growAll(){const m=MAPS.courtroom;for(const id of EVE)for(const[k,L]of GROW[id])for(const[x,y]of L)if(m.rows[y]&&m.rows[y][x]&&m.rows[y][x]!==' ')Terrain.set(m,x,y,has14(id)?k:m.kind0[y*m.w+x]);}
async function grow(s,id){for(const[k,L]of GROW[id])for(let i=0;i<L.length;i++){const[x,y]=L[i],m=World.map;if(!m.rows[y]||m.rows[y][x]===' ')continue;Terrain.set(m,x,y,k);if(i%2===0){World.burst(x*16+8,y*16+8,'leaf',2,{c:CRESTS[id].col});if(i%4===0)Sfx('rustle',{v:.3});await s.wait(1);}}}
const C14=H14.C={crate:null};
const setCrate=(s,v)=>{C14.crate=v;World.refresh();};
async function drop(s,o={}){await s.pan(14,8,20);s.sfx('whoosh');await s.wait(26);setCrate(s,o.v||'shut');s.sfx('thud');s.shake(o.m||4,18);s.burst([18.5,10],'dust',18,{c:'#d8c8a8',v:1.6});await s.wait(24);}
async function pop14(s){s.sfx('crunch');s.shake(3,14);setCrate(s,'open');s.burst([18.5,9.6],'dust',10,{c:'#e8c890'});for(let i=0;i<10;i++)World.burst(18*16+12,9*16,'leaf',1,{c:'#d8a868',v:2});await s.wait(12);}
const aud=(s,t,o)=>s.say('auditor',t,o);
async function stamp14(s,t,c='#d02838'){await s.wait(14);s.sfx('stamp');s.shake(4,14);H14.st={t0:World.t,t:0,s:t,c};await s.wait(66);}
/** The eight that sat round him the first time, in the Hollow. They come down off the flags, and sit where they sat. */
const EIGHT=[['stag',-34,-6],['strider',34,-6],['millipede',-40,12],['honeybee',40,12],['luna',-29,27],['cockroach',29,27],['weaver',-10,35],['scarab',11,35]];
function ring14(g,t){const r=H14.ring;if(!r)return;const ke=World.ent('roly');if(ke){r.x=ke.px+8;r.y=ke.py+6;}const x0=r.x||200,y0=r.y||310;r.a=r.a===undefined?1:r.a+((r.dim?.3:1)-r.a)*.06;const u=t-r.t0;g.save();for(let i=0;i<8;i++){if(u<i*9)continue;const b=BAN[i],k=ease.out(clamp((u-i*9)/46,0,1)),x=Math.round(lerp(b[1]*16+16,x0+EIGHT[i][1],k)),y=Math.round(lerp(b[2]*16-24,y0+EIGHT[i][2]-13,k)-Math.sin(k*Math.PI)*26+Math.sin(t*.07+i*1.9)*1.6),p=(.72+.28*Math.sin(t*.09+i*2.3))*r.a,c=CRESTS[b[0]].col;
  g.fillStyle=c;for(const[R0,al]of[[8,.18],[5,.3]]){g.globalAlpha=al*p;g.beginPath();g.arc(x+.5,y+.5,R0,0,7);g.fill();}g.globalAlpha=.4+p*.6;g.fillStyle=mixHex(c,'#201c48',.35);g.fillRect(x-2,y-1,5,3);g.fillRect(x-1,y-2,3,5);g.fillStyle=c;g.fillRect(x-1,y-1,3,3);g.fillStyle='#fffde8';g.fillRect(x,y-1,1,2);g.fillRect(x-1,y,2,1);}g.restore();}
async function eight14(s){const k=World.ent('roly');H14.ring={t0:World.t};for(let i=0;i<8;i++){const b=BAN[i];s.burst([b[1]+.5,b[2]-2],'spark',6,{c:CRESTS[b[0]].col});note(i%5,.35);await s.wait(9);}await s.wait(20);
  for(let i=0;i<8;i++){const[id,dx,dy]=EIGHT[i],e=s.spawn({id:'eight'+i,sprite:'mini:'+id,x:k?k.x:12,y:k?k.y:19,dir:dx<0?'right':'left',solid:false,noturn:true});if(e&&k){e.px=k.px+dx;e.py=k.py+dy;e.vz=1.4;e.z=.01;World.burst(e.px+8,e.py+8,'spark',4,{c:CRESTS[BAN[i][0]].col});}await s.wait(7);}await s.wait(30);}
const eightOff=s=>{H14.ring=null;for(let i=0;i<8;i++)s.despawn('eight'+i);};
function drawStamp(g,cx,cy){const a=H14.st;if(!a)return;a.t=World.t-a.t0;if(a.t>74){H14.st=null;return;}const z=a.t<7?lerp(3,1,a.t/7):1,al=a.t<7?a.t/7:a.t>60?(74-a.t)/14:1;g.save();g.globalAlpha=al;g.translate(cx+VW/2,cy+70);g.rotate(-.09);g.scale(z,z);const w=Math.max(60,textW(a.s,16,'head')+22);g.lineWidth=2;g.strokeStyle=a.c;g.fillStyle='rgba(255,250,236,.92)';g.fillRect(-w/2,-15,w,30);g.strokeRect(-w/2+1,-14,w-2,28);g.strokeRect(-w/2+4,-11,w-8,22);g.fillStyle=a.c;g.font='16px "Press Start 2P"';g.textAlign='center';g.textBaseline='middle';g.fillText(a.s,0,2);g.restore();}
const seat14=async(s,id)=>{setFlag('c14_w_'+id);C14.crate=null;World.refresh();if(id!=='dune'){const L=GROW[id][0][1],[x,y]=L[L.length>>1];await s.pan(clamp(x,7,17),y,26);await grow(s,id);await s.wait(26);}};

/** One box of the form. Ask, ring, wrong ones first if you like. */
async function box14(s){
  const n=boxN(),id=EVE[n];if(n>7)return;const B=BOXES[id];UI.toasts.length=0;s.face('player','up');s.bars(true);
  await s.pan(12,8,26);if(!flag('c14_q'+n)){setFlag('c14_q'+n);s.sfx('paper');await aud(s,B.claim);}else await aud(s,B.claim.slice(-1));
  let k=null;for(;;){k=await screen(s,'ch14_present',{n:n+1,claim:B.ask,used:EVE.slice(0,n),right:id});if(k===null){await s.camBack(16);s.bars(false);return;}if(k===id)break;s.sfx('bell',{v:.5});await s.wait(16);await aud(s,WRONG[k]);}
  s.sfx('bell');const bx=BAN.find(b=>b[0]===id);await s.pan(12,14,24);s.burst([bx[1]+.5,bx[2]-3],'star',22,{c:CRESTS[id].col,v:1.6});s.burst([bx[1]+.5,bx[2]-3],'ring',2);H14.lit=id;World.refresh();s.sfx('chime');await s.wait(40);await s.pan(12,8,24);
  await B.run(s);H14.lit=null;await seat14(s,id);
  const next=n===3?'c14_recess':n===7?'c14_doc':'c14_b'+(n+2);await s.camBack(20);s.bars(false);s.quest(next);
  if(B.after)await B.after(s);
}
/** Eleven million names, out loud. Nearly all of them are the same name. */
const NAMES14=[['ANT','Here.'],['ANT','Here.'],['ANT','*Also* here.'],['STEVE','*Here!*'],['ANT','Here.'],['ANT','Which one?'],['ANT','He\'s *parking*.'],['STEVE','It\'s a different *hat*.'],['ANT','Here. ...Is there a *break?*']],NOTANT=['*Excuse* me.','It\'s *STEVE*. With an *STEVE*.'],NOTSTEVE=['I *wish*.','Do I *look* like a Steve?','*Oh!* Thank you!'];
Scenes.register('ch14_names',{
  enter(){UI.toasts.length=0;this.i=0;this.y=0;this.k=0;this.bub=null;this.bt=0;this.run=0;this.left=11000000;this.bad=0;this.end=0;this.hop=0;UI.setFocus('nm_ANT','ch14_names');Sfx('paper');},
  row(i){return i<9?NAMES14[i]:i===9999?['ANT','That\'s *me!* I\'m *last!*']:['ANT',''];},
  say(name){if(this.run||this.end||this.k>0)return;const r=this.cur=this.row(this.last?9999:this.i);if(name!==r[0]){this.bad++;Sfx('back');this.bub=name==='ANT'?NOTANT[this.bad%2]:NOTSTEVE[this.bad%3];this.bt=70;this.shk=14;return;}
    Sfx(name==='ANT'?'tick':'chime');this.bub=r[1];this.bt=80;this.hop=16;this.left--;if(this.last){this.end=1;this.left=0;Sfx('ding');return;}this.k=26;},
  update(){if(Test.fast){if(this.t>3)Scenes.pop({});return;}if(this.shk>0)this.shk--;if(this.hop>0)this.hop--;if(this.bt>0)this.bt--;if(this.end){if(++this.end>110)Scenes.pop({});return;}
    if(this.k>0&&--this.k===0){this.i++;if(this.i===9){this.run=1;this.bub=null;Sfx('whoosh');}}
    if(this.run){const u=++this.run;this.y+=Math.min(46,u*.55);if(u%4===0)Sfx('tick',{v:.35,r:1+u/240});this.left=Math.max(1,Math.round(11000000*Math.pow(1-clamp(u/210,0,1),1.6)));if(u>225){this.run=0;this.last=1;this.left=1;this.y=0;this.i=0;Sfx('squeak');Fx.shake(4,14);}}},
  draw(){const g=X;X.fillStyle='#20285c';X.fillRect(0,0,GW,GH);for(let i=0;i<9;i++){X.fillStyle=i%2?'#283270':'#242c66';X.fillRect(i*60-20,0,28,GH);}
    const px=52,pw=376,rh=62,cy=196,off=(this.k>0?ease.out(1-this.k/26):0)*rh+(this.y%rh);X.fillStyle='rgba(10,12,40,.4)';X.fillRect(px+7,0,pw,GH);X.fillStyle='#fbf6e4';X.fillRect(px,0,pw,GH);X.fillStyle='#ece4c8';X.fillRect(px,0,6,GH);X.fillRect(px+pw-6,0,6,GH);
    for(let d=-3;d<=3;d++){const y=cy+d*rh-off,run=this.run>8,idx=this.last?(d>0?-1:d===0?9999:20):this.i+d;if(y<40||y>350||(!run&&idx<0))continue;const done=d<0||d===0&&(this.k>0||this.end),r=run?['ANT','']:this.row(idx);X.fillStyle='#d8d0b4';X.fillRect(px+16,y+rh-6,pw-32,1);
      if(d===0&&!run&&!this.k){X.fillStyle='rgba(255,214,90,.38)';X.fillRect(px+10,y-2,pw-20,rh-6);}
      const st=r[0]==='STEVE',hp=d===0&&this.hop>0?Math.sin(this.hop/16*Math.PI)*12:0,sx=d===0&&this.shk>0?Math.sin(this.shk*1.6)*4:0,im=BugArt.get('weaver',{frame:((this.t>>3)+d)&1}),sz=this.last&&d===0?28:52;X.save();X.imageSmoothingEnabled=false;X.drawImage(im,px+24+sx+(52-sz)/2,y-2-hp+(52-sz),sz,sz);if(st){X.fillStyle='#d83c48';X.fillRect(px+34+sx,y+2-hp,26,6);X.fillRect(px+40+sx,y-6-hp,14,9);if(idx===7){X.fillStyle='#3868b8';X.fillRect(px+28+sx,y+2-hp,38,5);X.fillRect(px+38+sx,y-10-hp,18,13);}}X.restore();
      H(r[0],px+96,y+34,this.last&&d===0?10:20,st?'#c83048':'#383c68');for(let x=px+96+(st?112:72);x<px+pw-62;x+=8){X.fillStyle='#c8c0a4';X.fillRect(x,y+30,3,2);}
      X.fillStyle='#383c68';X.fillRect(px+pw-50,y+12,24,24);X.fillStyle='#fbf6e4';X.fillRect(px+pw-48,y+14,20,20);if(done){X.strokeStyle='#d02838';X.lineWidth=5;X.beginPath();X.moveTo(px+pw-46,y+24);X.lineTo(px+pw-39,y+32);X.lineTo(px+pw-22,y+4);X.stroke();}}
    UI.panel(22,8,436,52,'card',{bg:'#fbf8ec'});H('READ THEM OUT',40,42,12,'#383c68');T(String(this.left).replace(/\B(?=(\d{3})+$)/g,',')+' to go',440,42,20,'#c83040','right');
    if(this.bub&&this.bt>0){const w=textW(plain(this.bub),20)+28,x=px+92,y=cy-(this.k>0?off:0)-26;cutRect(x-3,y-3,w+6,34,'#20244c',4);cutRect(x,y,w,28,'#ffffff',3);X.fillStyle='#ffffff';X.fillRect(x-8,y+15,12,6);richLine(this.bub,x+13,y+20,20,'#20244c');}
    if(!this.run&&!this.end){for(const[j,n]of['ANT','STEVE'].entries())if(UI.btn('nm_'+n,26+j*218,GH-74,210,60,n,{color:j?'#f0a0a0':'#f8d878',size:24}))this.say(n);}else if(this.run){X.fillStyle='rgba(32,40,92,.9)';X.fillRect(0,GH-80,GW,80);H('ANT ANT ANT ANT ANT'.slice(0,19-(this.t>>2)%4),GW/2,GH-34,16,'#f8d878','center');}}});
const crossEx=async(s,o)=>fight(s,Object.assign({name:'THE AUDITOR',sprite:'auditor',who:'auditor',bg:'hearing',music:'boss',money:1400},o));

const BOXES={
  moss:{ask:'Does anybody live there? We called once. Nobody shouted back.',claim:['BOX 1. DOES ANYBODY LIVE THERE?','THIS OFFICE CALLED ONCE. NOBODY SHOUTED BACK.'],async run(s){
    await s.read('Nobody moves. Then, a long way off, somebody says *"Mind the step."*');await drop(s);
    await s.say('cmd',['We have a *delivery*.']);await s.say('nav',['Right *place*, too. I asked somebody.']);await s.say('eng',['First time in four hundred and nineteen million years. Don\'t *lean* on it.']);
    s.shake(2,20);s.sfx('knock');await s.wait(24);await s.say('ch14_crate','IS THIS IT? ARE WE *THERE?*');await pop14(s);
    s.spawn({id:'w',sprite:'margo',x:18,y:11,dir:'left'});await s.jump('w',2.6);await s.say('margo',['Is this *SPACE?* It\'s *TINY!* I\'ve been in bigger *sheds!*']);s.pan(10,8,50);await s.walk('w',[5,8],{speed:7});s.face('w','right');
    await aud(s,'KINDLY LOWER YOUR VOICE.');await s.say('margo','This *IS* lowered.');await s.wait(16);await aud(s,'DOES ANYBODY LIVE ON THE ITEM.');await s.say('margo','Hold on. I\'ll *ask*.');await s.wait(30);
    s.shake(7,60);s.sfx('roar');await s.say('margo','^HELLOOOOOOO!^');for(let i=0;i<8;i++){s.burst([5+i*2,9],'dust',5,{c:'#ffffff',v:1,g:.08});await s.wait(4);}
    s.music(null);await s.wait(110);await s.say('ch14_voice','*...What?*',{pic:null});await s.wait(30);s.music('hearing');await aud(s,'...');await stamp14(s,'OCCUPIED');
    await aud(s,['THIS OFFICE WOULD LIKE TO CROSS-EXAMINE THE WITNESS.','IT WILL ONLY TAKE A MOMENT. PLEASE HOLD OUT YOUR ARM.']);await s.say('margo','{name}! Get *up* here!');
    await crossEx(s,{team:[['stamptick',53,{nick:'EXHIBIT A'}],['cyberant',53,{nick:'EXHIBIT B'}]],ally:{name:'MARGO',sprite:'margo',bug:['hercules',53]},intro:'THIS IS A FORMALITY.',lose:'THE FORMALITY IS OVER.',events:[{when:'start',once:true,do:async ui=>{await ui.say('margo','Is it meant to have a *STAMP* for a face?');}}]});
    s.despawn('w');}},
  spore:{ask:'Is it damaged? The inspector says it has gone mouldy.',claim:['BOX 2. IS THE ITEM DAMAGED?','THE INSPECTOR REPORTS THAT IT HAS GONE MOULDY.'],async run(s){
    await s.wait(40);s.sfx('squeak');s.shake(1,40);await s.wait(30);await s.say('eng','That wasn\'t *us*.');for(const[x,y]of[[4,14],[6,13],[3,13],[5,14]]){s.sfx('pop');s.burst([x,y],'spark',8,{c:'#f0c0ff'});await s.wait(9);}
    s.spawn({id:'w',sprite:'iris',x:5,y:12,dir:'right'});await s.pan(9,9,24);await s.emote('w','sweat',34);await s.say('iris',['Sorry. Hello. I didn\'t come in the box. I came up by *root*.']);
    await aud(s,'IS THAT MOULD.');await s.say('iris',['Oh. No, no. It\'s the other way round.','The planet hasn\'t got *mould*. The mould\'s got a *planet*.']);await s.wait(24);await aud(s,'THE MOULD HAS BEEN IN THE BOX FOR 419 MILLION YEARS. IT WILL BE TIRED.');
    await s.say('iris','You could *ask* her.');s.music(null);await s.wait(50);s.sfx('hum');await s.say('mother','hello, dear.');await s.wait(40);await aud(s,'WHO IS SPEAKING.');await s.say('mother','the parcel.');await s.wait(80);
    await aud(s,'THE ITEM IS SPEAKING.');await s.say('mother','is there not a box for that?');await aud(s,'NO.');await s.say('mother','oh. i\'ll wait, then. i\'m good at it.');s.music('hearing');await stamp14(s,'NOT MOULDY','#7848b0');await s.wait(4);await aud(s,'BOX 2. NOT DAMAGED. CHATTY.');s.despawn('w');}},
  cloud:{ask:'Is it quiet? The label says QUIET. We have had a complaint.',claim:['BOX 3. IS THE ITEM QUIET?','IT WAS SOLD AS QUIET. THERE HAS BEEN ONE COMPLAINT.'],async run(s){
    await drop(s,{m:7});await s.say('nav','It\'s a *hole*. We had to deliver the *hole*.');await s.say('cmd',['There was a note on it. *"DO NOT WAKE. SIXTEEN YEARS TO GO."*']);await pop14(s);s.spawn({id:'w',sprite:'big:cicada',x:18,y:11,dir:'left',noturn:true});s.sfx('snore');await s.emote('w','zzz',50);await s.say('seventeen','Zzzzz.');
    await aud(s,'WAKE THE WITNESS.');const c=await s.choose(null,'',['WAKE UP!','(Whisper) Encore.']);if(c===0){await s.emote('w','zzz',40);await s.read('He turns over. The floor gets a new *crack*.');await s.wait(16);await s.read('You try again. This time you whisper *"Encore."*');}
    s.music(null);await s.wait(30);await s.emote('w','!',30);await s.say('seventeen',['...*One* song.']);const e=World.ent('w');if(e)e.jam=true;s.shake(6,150);s.music('cicada');for(let i=0;i<9;i++){s.burst('w','note',7,{c:pick(['#ffd048','#ff80b8','#70d0ff']),v:1.8});s.burst([5+i,8],'dust',2,{c:'#ffffff'});s.flash(['#ff80b8','#70d0ff','#ffd048'][i%3],8);await s.wait(16);}
    s.music(null);if(e)e.jam=false;await s.wait(40);await s.read('Every pen in the room has rolled off its desk.');await s.wait(16);await s.read(['The Auditor\'s *foot* is tapping.','It looks at the foot. The foot stops.']);
    await aud(s,['THERE WAS ONE COMPLAINT. FROM A MS. C. WINKS.','IT IS TEN YEARS OF LETTERS. THE LAST ONE READS, IN FULL, *"NEVER MIND."*']);await s.say('seventeen',['Never had a *bad* review I couldn\'t outlive.']);s.music('hearing');await stamp14(s,'WITHDRAWN','#d060a0');
    await aud(s,'THIS OFFICE WILL CROSS-EXAMINE THE WITNESS.');await s.emote('w','zzz',40);await s.say('eng','He\'s gone off again.');await aud(s,'THIS OFFICE WILL CROSS-EXAMINE HIM *ASLEEP*.');
    await crossEx(s,{team:[['mimic',53,{nick:'EXHIBIT C'}],['cometfly',54,{nick:'EXHIBIT D'}]],ally:{name:'OLD SEVENTEEN (ASLEEP)',sprite:'bug:cicada',bug:['cicada',55]},intro:'PLEASE TRY TO STAY AWAKE.',lose:'HE DID THAT IN HIS SLEEP.',events:[{when:'start',once:true,do:async ui=>{await ui.say('seventeen','Zzz. *Hit it.* Zzz.');}},{when:'faint',index:0,once:true,do:async ui=>{await ui.say('seventeen','Zzz. Thank you, *Mosswick*. Zzz.');}}]});s.despawn('w');}},
  ripple:{ask:'Who is in charge? Everybody we ask says "Me".',claim:['BOX 4. WHO IS IN CHARGE?','EVERYBODY ASKED SO FAR HAS SAID "ME".'],async run(s){
    await drop(s,{v:'flip'});await s.wait(16);await s.say('ch14_crate',['Is it *supposed* to be this way up?']);await s.say('cmd','NAV.');await s.say('nav','There\'s an *arrow!* I followed the *arrow!*');s.sfx('squeak');s.shake(3,20);setCrate(s,'shut');await s.wait(24);await pop14(s);
    s.spawn({id:'w',sprite:'sal',x:18,y:11,dir:'left'});await s.wait(20);await s.walk('w','l1 r1 l1',{speed:14});await s.say('sal',['The room\'s going *round*. Is it meant to go round?']);s.pan(10,8,50);await s.walk('w',[5,8],{speed:9});s.face('w','right');
    await s.say('sal',['KING SAL! Of the Pond! *I\'m* in charge. Me. I\'ve got the *hat*.']);await aud(s,'WHERE DID YOU GET THE HAT.');await s.say('sal','I *made* it.');await s.wait(40);
    await s.read('Something small hops up on to the lectern to see what\'s going on.');s.sfx('hop');await s.emote('king14','?',44);await s.emote('w','!',30);await s.say('sal',['Is that him? Is that the *roly-poly?*']);await s.wait(40);await s.say('sal',['...He hasn\'t *said* he\'s king. Has he. Not once.','I say it every *morning*.']);await s.wait(50);
    s.sfx('paper');await s.read('Sal takes the paper crown off. He folds it up small, and puts it in his pocket.');await s.wait(30);await s.say('sal',['I\'d go with him, if I was you. I\'ve *met* me.']);await stamp14(s,'THE SMALL ONE','#2878c0');await aud(s,'BOX 4. IN CHARGE: THE SMALL ONE.');s.despawn('w');},
    async after(s){s.bars(true);await s.wait(10);await aud(s,'COURT WILL RISE FOR FOUR MINUTES.');s.sfx('stamp');await s.say('ch14_kit',['That means *tea!* I\'ve only been told how to do *one* thing and it\'s tea!']);s.heal();s.sfx('heal');s.burst('player','spark',20,{c:'#f8f0c0'});await s.read('It\'s awful. Everybody feels a lot *better*.');s.bars(false);}},
  honey:{ask:'Is it any use? Please give one example.',claim:['BOX 5. IS THE ITEM ANY USE?','PLEASE GIVE ONE EXAMPLE.'],async run(s){
    s.sfx('buzz');await s.wait(40);await s.read('There\'s a hum on the stairs. It\'s carrying something.');for(let i=0;i<7;i++)s.spawn({id:'bz'+i,bugSprite:'honeybee',x:15+(i%4),y:11+(i>>2)*2,dir:'left',solid:false});await drop(s,{m:2});await s.say('eng','We didn\'t do that one. They wouldn\'t *let* us.');await pop14(s);
    s.spawn({id:'w',sprite:'big:queenbee',x:18,y:11,dir:'left',noturn:true});await s.say('queenbee',['Mind the *wings*, dears. Thank you, dears.']);await s.say('queenbee','One example? *Breakfast*, dear.');await aud(s,'WHICH PART.');await s.say('queenbee','*All* of it, dear.');
    s.sfx('ding');await s.read('Somebody very small has put a slice of toast on the bench. It\'s got *honey* on.');await aud(s,'THIS OFFICE MAY NOT ACCEPT GIFTS.');s.music(null);await s.wait(90);s.sfx('eat');await s.wait(50);await aud(s,'THIS OFFICE HAS NOT ACCEPTED A GIFT.');await s.wait(16);await s.read('There\'s a crumb on the *form*.');s.music('hearing');await stamp14(s,'USEFUL','#c88010');await s.wait(20);await aud(s,'IS THERE ANY MORE.');await s.say('queenbee','There\'s always *more*, dear.');
    for(let i=0;i<7;i++)s.despawn('bz'+i);s.despawn('w');}},
  neon:{ask:'Is anybody enjoying it? The brochure just says "pleasant".',claim:['BOX 6. IS ANYBODY *ENJOYING* IT?','THE BROCHURE SAYS "PLEASANT".'],async run(s){
    await s.wait(20);s.music(null);s.sfx('click');H14.dark=1;await s.pan(12,14,30);await s.wait(30);await s.say('ch14_kit','Was that the *bulb?*');await s.wait(20);s.sfx('fanfare');H14.dark=2;s.music('dome');s.shake(3,20);
    s.spawn({id:'w',sprite:'elrey',x:12,y:12,dir:'down'});World.refresh();s.burst('w','star',30,{c:'#ffd048',v:2});await s.jump('w',3);await s.say('elrey',['EL REY HÉRCULES DOES NOT TRAVEL BY *PARCEL*.','THE PARCEL TRAVELS BY *EL REY*.']);
    await s.read('He puts down the crate. He puts down CMD. He puts down NAV. He puts ENG down *carefully*.');await s.say('eng','...Thank you.');await s.pan(12,8,24);await aud(s,'DO YOU ENJOY THE PLANET.');await s.say('elrey','EL REY HAS *WRESTLED* IT. TWICE.');await aud(s,'WHO WON.');await s.wait(50);await s.say('elrey','...IT WAS *CLOSE*.');
    await s.say('elrey',['DO YOU ENJOY *ANYTHING*, TALL GREY MAN?']);await s.wait(60);await aud(s,'THIS OFFICE LIKES IT WHEN A PEN CLICKS.');await s.say('elrey',['THAT IS A *START!* COME! ONE ROUND! EL REY WILL LET YOU HOLD THE *FORM!*']);
    H14.dark=0;await crossEx(s,{team:[['cyberant',54,{nick:'THE LEFT ARM'}],['cyberant',54,{nick:'THE RIGHT ARM'}],['holebeetle',55,{nick:'THE HOLD'}]],ally:{name:'EL REY HÉRCULES',sprite:'elrey',bug:['hercules',56]},music:'champion',intro:'THIS OFFICE DOES NOT WRESTLE. THIS OFFICE *LEANS*.',lose:'THAT WAS... PLEASANT.',events:[{when:'faint',index:1,once:true,do:async ui=>{await ui.say('elrey','ONIONS. THERE ARE *ONIONS* IN THIS COURT. EL REY IS NOT CRYING.');}}]});
    s.music('hearing');await stamp14(s,'PLEASANT','#e04090');await aud(s,'BOX 6. YES. EVIDENTLY.');s.despawn('w');}},
  dune:{ask:'Has anybody been kept waiting? There may be a voucher.',claim:['BOX 7. HAS ANYBODY BEEN KEPT *WAITING?*','THERE MAY BE A VOUCHER.'],async run(s){
    await s.wait(20);await s.pan(9,13,24);await s.say('cmd','It\'s an envelope. It just says *"careful"*.');s.sfx('dig');await s.read('NAV opens a corner. Sand comes out. It keeps *coming* out.');await grow(s,'dune');s.sfx('rumble');s.shake(3,40);s.spawn({id:'w',sprite:'mini:antlion',x:8,y:13,dir:'left',noturn:true});await s.wait(40);
    await s.pan(12,8,20);await aud(s,'HAVE YOU BEEN WAITING LONG.');s.music(null);await s.pan(9,13,20);await s.wait(60);await s.emote('w','...',60);await s.wait(40);await s.read('The Old Antlion says nothing. The Auditor waits.');await s.pan(12,8,20);await s.wait(60);await s.read('The Old Antlion waits as *well*.');s.sfx('tick');await s.wait(40);s.sfx('tick');await s.wait(40);
    await s.title(['A BIT LATER'],{hold:50});await s.wait(30);await s.read(['Nobody has blinked. It\'s quite *tense*, for two people not doing anything.']);s.sfx('tick');await s.wait(50);await s.title(['A BIT LATER THAN THAT'],{hold:50});await s.wait(40);await aud(s,'...YES?');await s.pan(9,13,20);await s.wait(20);await s.jump('w',1.5);await s.say('ch14_ant',['*You* spoke first.']);await s.wait(30);
    await s.pan(12,8,20);await aud(s,'THIS OFFICE HAS NEVER LOST THAT BEFORE.');await s.say('ch14_ant',['No hiccups. *Eleven weeks*.']);s.music('hearing');await stamp14(s,'YES. SORRY.','#c06830');await aud(s,'PLEASE GIVE THIS PERSON A VOUCHER.');await s.say('ch14_ant','Give it to the *kid*. I\'m going to be a *fly*.');s.sfx('coin');await s.money(4190);s.despawn('w');}},
  colony:{ask:'Does anybody object? Please list ALL the names.',claim:['BOX 8. DOES ANYBODY OBJECT?','PLEASE LIST *ALL* OF THE NAMES.'],async run(s){
    await s.pan(17,12,24);await s.say('nav','This one\'s only *little!* Look! I can do it with one...');s.sfx('thud');s.shake(8,40);await s.wait(30);await s.read('It\'s a very small envelope. It has gone *through* the floor.');await s.say('ch14_env','One moment. We are *disembarking*.');
    for(let i=0;i<8;i++)s.spawn({id:'an'+i,bugSprite:'weaver',x:19-i,y:12,dir:'left',solid:false});s.sfx('swarm');await s.wait(30);s.spawn({id:'w',sprite:'big:antqueen',x:18,y:11,dir:'left',noturn:true});s.shake(2,20);await s.wait(30);await s.pan(14,8,24);await s.say('antqueen','We object.');await aud(s,'NAME.');await s.say('antqueen','We brought a *list*.');
    s.sfx('paper');H14.scroll=1;World.refresh();await s.pan(12,30,70);await s.wait(30);await s.read('It goes down the carpet and out of the door. The end of it hasn\'t *arrived* yet.');await s.pan(12,8,40);await aud(s,'IT HAS TO BE READ OUT *LOUD*. EVERY NAME.');await s.wait(30);await aud(s,'NOT BY THIS OFFICE.');await s.wait(16);await screen(s,'ch14_names');s.music(null);await s.title(['ELEVEN MILLION','NAMES LATER'],{hold:90});await s.wait(20);await s.emote('eng','zzz',50);await s.read('Kit has made four thousand cups of tea. Somebody has *knitted* something. You\'ve lost your *voice*.');await s.wait(30);await aud(s,'THAT IS ALL OF THEM.');await s.say('antqueen','We would like it noted that Steve *objects twice*.');s.music('hearing');await stamp14(s,'YES. ALL OF THEM.','#b83828');H14.scroll=0;for(let i=0;i<8;i++)s.despawn('an'+i);s.despawn('w');},
    async after(s){await s.wait(20);s.bars(true);await aud(s,['EIGHT BOXES. EIGHT ANSWERS.','DOES THE *DRIVER* HAVE ANYTHING TO ADD.']);await s.emote('docc','!',40);s.bars(false);}},
};

// ── who is where ──
const BAN=[['moss',6,19],['ripple',17,19],['spore',6,24],['honey',17,24],['cloud',6,29],['neon',17,29],['colony',6,34],['dune',17,34]];
const lit14=id=>has14(id)||H14.lit===id,hearing=()=>!P('c14_quiet'),after14=()=>Rch('c14_survey');
const frozen=()=>Q('c14_quiet'),dots=async(s,id)=>{await s.read('They\'ve *stopped*. Halfway through a word.');};
const wit=(id,sprite,x,y,dir,lines,o={})=>Object.assign({id:'s_'+id,sprite,x,y,dir,noturn:sprite.startsWith('big')||sprite.startsWith('mini'),if:()=>has14(id),talk:async s=>{if(frozen())return dots(s);const L=after14()?lines[2]:P('c14_sign')?lines[1]:lines[0];await s.say(o.who||id,L);}},o);
defMap('courtroom',{
  name:'THE HEARING ROOM',theme:'ch14_court',music:()=>Q('c14_quiet')?null:Q('c14_force')?'finalboss':after14()?'mother':'hearing',bg:'hearing',light:()=>H14.dark?'#5c5890':H14.ring&&!H14.ring.dim?'#6a68a8':Rch('c14_force')&&!P('c14_quiet')?'#b8a8c8':'#e4e6f6',voidColor:'#181a40',start:[12,37],startDir:'up',nocompanion:true,nofollow:true,
  gates:{start:[12,36],mark:[12,14],form:[12,19]},rows:ROWS14.court,backdrop:courtBack,quiet:()=>Q('c14_quiet'),
  drawUnder(g){g.drawImage(window.CH11?CH11.rim(this):once('nil',()=>makeCanvas(1,1)),0,0);},
  drawOver(g,cx,cy,t){if(H14.tapes)for(const q of H14.tapes)q(g,t);ring14(g,t);drawStamp(g,cx,cy);},
  lights(glow,t){if(H14.ring&&H14.ring.x&&!H14.ring.dim){glow(H14.ring.x,H14.ring.y,66+Math.sin(t*.05)*3,'#c89868',.42);}if(H14.dark===2){glow(12*16+8,12*16,80,'#fff4d0',1);glow(12*16+8,9*16,60,'#fff4d0',.8);}for(const[id,x,y]of BAN)if(lit14(id))glow(x*16+16,y*16-24,40+Math.sin(t*.05+x+y)*3,CRESTS[id].col,.8);},
  update(){if(Script.running)return;const k=EVE.filter(has14).join();if(H14.grown!==k){H14.grown=k;growAll();}},
  objects:[
    ['bench_judge',8,8,{id:'bench',talk:benchTalk}],['ch14_lectern',12,13,{id:'lectern',label:'Speak',z:13.9,talk:lectern}],['witness_stand',5,9,{}],
    ['form_giant',8,16,{}],
    ...BAN.flatMap(([id,x,y])=>[['banner_crest',x,y,{crest:id,if:()=>lit14(id),text:`${CRESTS[id].court}. The flag's *moving*. There isn't any wind.`}],['banner_crest',x,y,{crest:id,won:false,if:()=>!lit14(id),text:`${CRESTS[id].court}. It's gone a bit grey. Nobody's *rung* for them yet.`}]]),
    ['pigeonholes',20,8,{text:['Every form there\'s ever been. *"FORM 9: CHAIRS."* *"FORM 212: APOLOGY, UNSIGNED."*']}],['pigeonholes',1,8,{text:'Pigeonhole four hundred has a *pigeon* in it. It\'s wearing a lanyard.'}],
    ...[[0,14],[24,14],[0,24],[24,24],[0,35],[24,35]].map(([x,y])=>['ch14_column',x,y,{}]),
    ['gallery_seats',1,16,{dir:'down',c:'#4868a8'}],['gallery_seats',1,19,{dir:'down',c:'#4868a8'}],['gallery_seats',20,16,{dir:'down',c:'#4868a8'}],['gallery_seats',20,19,{dir:'down',c:'#4868a8'}],
    ...[26,28,30,32].flatMap(y=>[['gallery_seats',1,y,{}],['gallery_seats',20,y,{}]]),
    ['parcel_stack',22,11,{if:()=>!has14('ripple')}],['letter_bin',23,13,{}],
    ['ch14_crate',18,10,{if:()=>C14.crate==='shut'}],['ch14_crate',18,10,{flip:1,if:()=>C14.crate==='flip'}],['ch14_crate',18,10,{open:1,if:()=>C14.crate==='open'}],
    ['ch14_scroll',11,21,{if:()=>H14.scroll||has14('colony')&&!after14()}],
    // what they leave behind
    ['pine',1,12,{if:()=>has14('moss')}],['bush',3,13,{if:()=>has14('moss')}],['tulip',4,14,{if:()=>has14('moss')}],['mushroom_s',2,14,{if:()=>has14('moss')}],['bigflower',0,13,{if:()=>has14('moss'),solid:false}],
    ['mushroom_giant',2,22,{if:()=>has14('spore')}],['glow_cap',4,23,{c:'pink',if:()=>has14('spore')}],['glow_cap',3,25,{c:'mint',if:()=>has14('spore')}],['glowshroom',5,24,{if:()=>has14('spore')}],
    ['lilypad',21,12,{if:()=>has14('ripple')}],['lilyflower',23,12,{if:()=>has14('ripple')}],['cattail',23,11,{if:()=>has14('ripple')}],['reeds',21,11,{if:()=>has14('ripple')}],
    ['amp',19,22,{if:()=>has14('cloud')}],['amp',23,22,{if:()=>has14('cloud')}],
    ['sunflower',1,35,{if:()=>has14('honey')}],['sunflower',5,35,{if:()=>has14('honey')}],['hive_skep',2,34,{if:()=>has14('honey')}],['bigflower',4,36,{if:()=>has14('honey')}],
    ['cactus_flower',9,12,{if:()=>has14('dune')}],['bones',7,14,{if:()=>has14('dune')}],
    ['neon_sign',18,36,{if:()=>has14('neon')}],['spotlight',22,36,{if:()=>has14('neon')}],['speaker_none',0,0,{if:()=>false}],
    ['string_lights',2,24,{if:()=>has14('neon'),z:15}],['string_lights',17,25,{if:()=>has14('neon'),z:15}],
    ['ant_lamp',9,26,{if:()=>has14('colony')}],['ant_lamp',15,29,{if:()=>has14('colony')}],['ant_sign',15,32,{if:()=>has14('colony'),text:'*"STAIRS."* They\'ve been here twenty minutes and they\'ve built *stairs*.'}],
  ].filter(o=>o[0]!=='speaker_none'),
  npcs:[
    {id:'auditor',sprite:'auditor',x:12,y:5,dir:'down',noturn:true,if:()=>!H14.down&&!Rch('c14_survey')},
    {id:'king14',sprite:'ch14_kingup',x:12,y:13,dir:'down',noturn:true,solid:false,if:()=>Rch('c14_b1')&&!P('c14_doc')},
    {id:'docc',sprite:'doc',x:14,y:14,dir:'up',if:()=>flag('c14_in'),talk:docTalk},
    {id:'ch14_kit',sprite:'ch12_kit',x:10,y:13,dir:'down',if:()=>flag('c14_in'),talk:kitTalk},
    {id:'cmd',sprite:'cmd_post',x:17,y:12,dir:'left',talk:async s=>{if(frozen())return dots(s);await s.say('cmd',after14()?['We delivered a *parcel*. I keep saying it. We *delivered* a parcel.']:boxN()<4?['I\'ve got *eight* on the sheet. Don\'t say anything. I\'m not saying anything.']:['Seven for seven. I haven\'t *breathed*.']);}},
    {id:'nav',sprite:'alien_nav',x:20,y:12,dir:'left',talk:async s=>{if(frozen())return dots(s);await s.say('nav',after14()?'I didn\'t get lost *once*. I keep checking.':['You know what I did? I read the *address*. It\'s on the *front!*']);}},
    {id:'eng',sprite:'alien_eng',x:20,y:13,dir:'left',talk:async s=>{if(frozen())return dots(s);await s.say('eng',after14()?'What do we do *tomorrow?*':['Eight parcels, eight addresses, *no* explosions. It won\'t last. Don\'t touch that.']);}},
    wit('margo','margo',2,16,'down',['They\'ve asked me to stop three times! I\'ve NOT stopped!','He\'s one of *US!* That\'s all there IS to it!','I\'m *HOARSE!* I\'ve never BEEN hoarse! It\'s *BRILLIANT!*'],{if:()=>has14('moss'),who:'margo',id:'s_moss'}),
    wit('spore','iris',2,19,'down',['I brought a bit of her in my *hat*. Don\'t tell the usher.','I said it first, you know. *"Technically."* In my own kitchen. I\'ve felt dreadful for *weeks*.','She\'s humming. Put your ear to my hat. No, the *other* side.'],{who:'iris'}),
    wit('cloud','big:cicada',21,23,'down',['Zzz. *Two* sugars. Zzz.','Zzz. All of them. Zzz. *All* my legs.','Zzz. Good crowd.'],{who:'seventeen'}),
    wit('ripple','sal',4,16,'down',['My head\'s all *light*. It was only paper.','I put my hand up. Then I put the other one up as *well*.','He did it in one go! I had to *practise* mine!'],{who:'sal'}),
    wit('honey','big:queenbee',22,16,'down',['Sit up straight, dear. It\'s a *court*.','Crustacean, indeed. He\'s *family*, dear.','There now. Eat something, dear.'],{who:'queenbee'}),
    wit('neon','elrey',20,19,'down',['EL REY SITS *HERE*. THE CHAIR IS HONOURED.','SIX LEGS. FOURTEEN LEGS. EL REY ONLY COUNTS *HEARTS*. AND WINS.','EL REY HAS SOMETHING IN HIS EYE. IT IS *ANOTHER EYE*.'],{who:'elrey'}),
    wit('dune','mini:antlion',8,13,'left',['I\'m *waiting*. It\'s going very well.','Voted. Took my time. *Lovely*.','Back in spring. With *wings*.'],{who:'ch14_ant'}),
    wit('colony','big:antqueen',22,19,'down',['We are comfortable. All of us. In *one* chair.','We may have said "technically". We were *showing off*.','We have told everyone. It took *no time at all*.'],{who:'antqueen'}),
    // regulars
    {id:'reg1',sprite:'ch12_urn',x:3,y:30,dir:'up',talk:async s=>{if(frozen())return dots(s);await s.say('reg1',boxN()<4?['We come *every* week, love. It\'s the only place that\'s warm.','They\'ve never let one *off*. Still! Lovely biscuits.']:['Well! He\'s never had *music* in here before. Or *trees*.']);await s.say('reg1','You look peaky. Have a *biscuit*.');s.heal();s.sfx('heal');s.burst('player','spark',18,{c:'#f8f0c0'});},name:'MRS. URN, REGULAR'},
    {id:'reg2',sprite:'ch12_q1',x:4,y:30,dir:'up',name:'HER HUSBAND',talk:async s=>{if(frozen())return dots(s);await s.say('reg2',boxN()<6?['I was a *defendant* once. Parking. They took the *moon*.','It wasn\'t even my moon.']:'I think he might *win*, you know. Don\'t tell her I said. She\'s got a biscuit on it.');}},
    {id:'reg3',sprite:'ch12_mum',x:21,y:32,dir:'up',name:'A KNITTER',talk:async s=>{if(frozen())return dots(s);await s.say('reg3',has14('colony')?'It\'s a scarf. It was *meant* to be a scarf. I started at the first ant.':'I always knit through the *sad* ones. Do you want a hat?');}},
    {id:'ret_l',sprite:'ch12_ret',x:11,y:24,dir:'up',name:'RETURNS, LEFT',if:()=>Q('c14_recess')||has14('ripple')&&!P('c14_sign')&&flag('c14_ret'),talk:returns14},
    {id:'ret_r',sprite:'ch12_ret',x:13,y:24,dir:'up',name:'RETURNS, RIGHT',if:()=>Q('c14_recess')||has14('ripple')&&!P('c14_sign')&&flag('c14_ret'),talk:returns14},
    // the ones nobody ever counted
    ...[['ch14_spider','crabspider',20,28],['ch14_milli','millipede',2,26],['ch14_slug','slug',23,32],['ch14_iso','isopod',5,32],['ch14_cricket','cricket',22,26],['p1','ladybug',1,26],['p2','stinkbug',20,26],['p3','silverfish',21,28],['p4','mantis',1,32],['p5','luna',4,32],['p6','jewel',22,32],['p7','bedbug',1,28],['p8','weevil',2,28],['p9','stickbug',22,30],['p10','springtail',23,30],['p11','velvetworm',4,26],['p12','termite',3,28],['p13','lacewing',21,26],['p14','bombardier',23,26],['p15','firefly',22,28]].map(([id,b,x,y],i)=>({id,sprite:'mini:'+b,x,y,dir:i%2?'left':'right',noturn:true,if:()=>boxN()>=(i<5?8:1+(i%7)),talk:async s=>{if(frozen())return dots(s);await s.say(CAST[id]?id:null,CAST[id]?{ch14_spider:'Eight. *Eight*. Nobody\'s ever asked me to turn them round and show the *back* ones.',ch14_milli:'I\'ve lost count. I *always* lose count. I got to two hundred and somebody waved.',ch14_slug:'None. I\'ve got *none*. I\'ve been a bug my whole life.',ch14_iso:'Don\'t look at me. *Don\'t* look at me. I\'m also a you-know-what.',ch14_cricket:'I\'m being as quiet as I can! It\'s just my *legs!*'}[id]:pick(['It shuffles up to make room for you.','It\'s come all the way from *Mosswick*. It\'s brought sandwiches.','It says it had the day off *anyway*.','It wants to know if this is the queue for the *toilet*.']));}})),
  ],
  triggers:[{x:12,y:14,w:1,h:1,if:()=>Q('c14')&&flag('c14_in'),run:opening14},{x:8,y:17,w:8,h:4,if:()=>Q('c14_sign'),run:objection14}],
  onLoad(){Script.run(async s=>{if(flag('c14_won')&&!flag('c14_surv')&&(Q('c14_roll')||Q('c14_dot')))return s.warp('everywhere','start','down');if(flag('c14_tue'))return s.warp('mosswick',18,22,'up');return this.onEnter(s);});},   // Continue on the title screen
  async onEnter(s){C14.crate=null;H14.dark=0;H14.lit=null;H14.scroll=0;H14.st=null;H14.down=0;H14.tapes=null;H14.grown=null;H14.ring=null;growAll();
    if(!flag('c14_in'))await arrive14(s);else if(Q('c14_survey')&&!flag('c14_surv'))await delivered14(s);},
});
{const m=MAPS.courtroom;m.kind0=m.kind.slice?Array.from(m.kind):m.kind;for(let i=0;i<m.kind0.length;i++)m.kind0[i]=KN[m.kind0[i]];}

// ══ SCENES ════════════════════════════════════════════════════
async function arrive14(s){
  setFlag('noTravel');bringKing();s.companion(null);s.swarm([]);s.bars(true);s.music(null);s.rest('courtroom',12,31,'up');await s.chapter(14,'KING OF THE BUGS');
  await s.wait(10);s.sfx('stamp');await s.wait(50);s.sfx('stamp');await s.wait(50);s.music('hearing');await s.walk('player','u4',{speed:18});await s.pan(12,7,150);await s.wait(40);s.sfx('stamp');await s.wait(24);await aud(s,'*NEXT.*');await s.wait(30);await s.read(['There\'s nobody else in the queue. There\'s only you.','Behind the bench, somebody is already *wrapping* the Earth.']);await s.wait(20);await s.camBack(60);
  setFlag('c14_in');World.refresh();s.place('docc',12,38,'up');s.place('ch14_kit',10,28,'down');await s.walk('docc','u2 r1 u3',{speed:9}).catch(()=>{});s.place('docc',13,World.player.y,'left');s.face('player','right');
  await s.say('ch14_doc',['You\'re *up*. Good. Good. What did it offer you?']);const c=await s.choose(null,'',['A really nice bed','Nothing I wanted']);await s.say('ch14_doc',c?['It offered me a *pension*.']:['It offered *me* a bed. I said, I\'ve *seen* people in beds. It goes on for years.']);await s.wait(20);
  await s.say('ch14_doc',['Have you got him? Is he...']);s.sfx('hop');s.spawn({id:'roly',sprite:'ch14_king',x:12,y:World.player.y-1,dir:'down'});await s.jump('roly',1.6);await s.say('ch14_doc',['Hello, *you*.']);await s.wait(24);s.despawn('roly');
  await s.walk('ch14_kit',[11,World.player.y-1],{speed:9});s.face('ch14_kit','down');await s.say('ch14_kit',['Hi! Sorry! *Kit!* From the desk! They\'ve put me on *doors!*','Are you the *planet?*']);const d=await s.choose(null,'',['I\'m with the planet','It\'s the small one']);await s.say('ch14_kit',d?'*He\'s* the planet? He\'s so *neat!*':'Oh, nice! Are you *close?*');
  const f1=['It says *"one person"* on your label. You *are!* Nobody ever gets that right!','It says *"one person, one king"* on your label. Which one are *you?*','It says *"mostly sandwiches"* on your label. We don\'t get many *sandwiches*.'][G.flags.c12_f1];if(f1)await s.say('ch14_kit',f1);
  await s.say('ch14_kit',['You stand up the front. On the X. Not the X on the *form*. That\'s a different X. That one\'s the *end of the world*.']);s.bars(false);s.place('docc',14,14,'up');s.place('ch14_kit',10,13,'down');s.quest('c14');
}
async function opening14(s){
  s.bars(true);s.face('player','up');await s.pan(12,8,40);await s.wait(20);s.sfx('stamp');await aud(s,['GOOD EVENING. PLEASE DO NOT GET UP.','THIS IS FORM 1-A. *RETURN TO SENDER.*']);await aud(s,['THE ITEM IS ONE PLANET. BLUE. *USED*.','IT WENT TO THE WRONG ADDRESS 419 MILLION YEARS AGO. THIS OFFICE IS SORRY FOR THE DELAY.']);
  await aud(s,'IT WILL BE COLLECTED THIS EVENING, WITH EVERYTHING ON IT.');const c=await s.choose(null,'',['We object.','Can I have a chair?']);await aud(s,c?'CHAIRS ARE FORM 9.':'OBJECTIONS GO IN THE BOXES. THERE ARE EIGHT BOXES.');if(c)await aud(s,'THERE ARE EIGHT BOXES. AN EMPTY BOX COUNTS AS *YES, PLEASE TAKE IT*.');else await aud(s,'AN EMPTY BOX COUNTS AS *YES, PLEASE TAKE IT*.');
  await s.say('ch14_doc',['We haven\'t got any *witnesses*. Nobody\'s ever had any witnesses. It\'s the *sky*. How would they get *up* here?']);await s.wait(20);s.sfx('chime');s.burst('player','spark',20,{c:'#fff4c0'});await s.wait(16);await s.read(['The eight Crests are *warm*.','You get one out. You always thought that bit in the middle was a *pattern*. It goes in when you press it.']);await s.wait(16);await s.say('ch14_doc',['They\'re not badges.']);await s.wait(30);await s.say('ch14_doc',['They\'re *doorbells*.']);
  s.sfx('hop');await s.wait(10);await s.camBack(24);s.bars(false);s.quest('c14_b1');s.burst([12,13],'star',10,{c:'#ffe890'});World.refresh();
}
async function lectern(s){
  const q=G.quest;if(/^c14_b\d$/.test(q))return box14(s);if(q==='c14_force')return force14(s);if(q==='c14_quiet')return quiet14(s);
  if(q==='c14'){await s.read('A lectern. There\'s an *X* on the floor behind it.');return;}
  if(q==='c14_recess')await aud(s,'THIS OFFICE IS HAVING ITS TEA.');else if(q==='c14_doc')await s.read('DOC\'s standing next to you with a piece of paper. It\'s *shaking*. The paper is.');else if(q==='c14_sign')await s.read('The form\'s on the floor behind you. The *dotted line* is about as long as a bus.');else await s.read('A lectern. Somebody has scratched *"GOOD LUCK"* on it, four hundred million years ago.');
}
async function benchTalk(s){if(frozen())return s.read('It has stopped with its stamp in the *air*.');if(after14())return s.read('There\'s a mug on the bench now. It wasn\'t there before. It says *"YOU ARE HERE"*.');await aud(s,Q('c14')?'PLEASE STAND ON THE X.':Q('c14_recess')?'FOUR MINUTES. THIS OFFICE HAS TWO LEFT.':'PLEASE SPEAK AT THE LECTERN.');}
async function kitTalk(s){if(frozen())return dots(s);await s.say('ch14_kit',after14()?['They\'ve kept me *on!* I\'m going to be a *window!*']:Q('c14')?['It\'s that X. The *little* one. In front of the wobbly table thing.']:pick([['I counted your craters once. It was a *highlight*.'],['Have you seen its *briefcase?* I looked in. It\'s got a smaller *briefcase* in it.'],['Nobody\'s ever had a *second* witness before. I\'ve run out of chairs.']]));}
async function docTalk(s){if(Q('c14_doc'))return statement14(s);if(frozen())return dots(s);await s.say('ch14_doc',after14()?['It *signed*. He signed! It\'s... I\'ve got to fill in a form.','I\'ve never *wanted* to fill in a form.']:Q('c14')?'The X. In front. I\'ll be *here*.':Q('c14_sign')?'Go on. I\'ll watch from *here*. I might not watch.':pick([['She\'s got a very big voice, hasn\'t she? Margo. I used to turn the *radio* up.'],['I keep reading what I wrote. It doesn\'t get any *better*.'],['Whatever it says next, just press the *next* one.']]));}
async function returns14(s){
  if(!Q('c14_recess')){await s.say('ch14_left','WE ARE WRITING *ANOTHER* LETTER.');await s.say('ch14_right','A *LONGER* ONE.');return;}
  await s.say('ch14_left','WE DID SAY WE WOULD WRITE A LETTER.');await s.say('ch14_right','THIS IS THE *LETTER*.');s.sfx('paper');await s.read(['*"Dear Planet,"* it says. *"Please stop."*']);await s.wait(20);await s.say('ch14_left','IT TOOK ALL WEEK.');await s.say('ch14_right','WE WOULD LIKE A *REPLY*.');
  await fight(s,{name:'RETURNS, LEFT',sprite:'ch12_ret',who:'ch14_left',name2:'RETURNS, RIGHT',sprite2:'ch12_ret',team:[['stamptick',54,{nick:'YOURS'}],['radiocockroach',54,{nick:'SINCERELY'}],['mimic',55,{nick:'P.S.'}]],bg:'hearing',music:'trainer',money:1800,intro:'YOURS SINCERELY. IN THAT ORDER.',lose:'THAT IS A *VERY* CLEAR REPLY.',events:[{when:'faint',index:1,once:true,do:async ui=>{await ui.say('ch14_right','THERE IS A *P.S.*');}}]});
  setFlag('c14_ret');await s.say('ch14_left','WE WILL HAVE TO WRITE BACK.');s.heal();s.bars(false);s.quest('c14_b5');await s.wait(10);await aud(s,'COURT WILL SIT.');
}
async function statement14(s){
  s.bars(true);s.pan(10,8,50);await s.walk('docc',[5,8],{speed:16});s.face('docc','right');await s.pan(12,8,30);await s.wait(20);s.sfx('paper');await s.say('ch14_doc',['I\'ve got it *written down*.']);await s.wait(40);await s.say('ch14_doc','*"Good evening. You had better sit down."*');await aud(s,'THIS OFFICE IS SITTING DOWN.');await s.say('ch14_doc','Right. Yes. ...That was the good bit.');await s.wait(50);
  s.sfx('paper');await s.read('He folds the paper up. He puts it back in his pocket.');s.music(null);await s.wait(50);await s.say('ch14_doc',['There wasn\'t a mix-up.','I had the King, and I had the pen. I\'d had them for *ten years*. All I had to do was hand one to the other.']);await s.wait(30);await s.say('ch14_doc',['Then it would be finished, and we\'d go home. And I\'d never find out what thirteen across was.']);await s.wait(40);await s.say('ch14_doc',['So everybody waited. A whole *planet*. Because of me, and some coffee.']);await s.wait(60);
  await aud(s,'THE DELAY IS 419 MILLION YEARS.');await s.say('ch14_doc','Well. *Ten*. The rest was the others.');await s.wait(20);s.emote('nav','sweat',50);await s.emote('cmd','...',50);await aud(s,['THERE IS A NINTH BOX. IT IS ON THE BACK.','*"WHOSE FAULT WAS IT?"* IT HAS NEVER BEEN FILLED IN. BY ANYBODY.']);await s.wait(30);s.sfx('type');await s.wait(40);await aud(s,'...THANK YOU.');await s.wait(50);s.music('hearing');
  s.despawn('docc');World.refresh();await aud(s,['ALL OF THE BOXES HAVE SOMETHING IN THEM.','THE RULER OF THE ITEM MAY SIGN. ON THE DOTTED LINE. *IN INK.*']);await s.camBack(24);s.bars(false);s.quest('c14_sign');
}

// ══ THE OBJECTION ═════════════════════════════════════════════
const LEG14=c=>once('leg'+c,()=>pxCanvas(18,78,p=>{const L=R(c);p.limb([[9,76],[7,50],[12,28]],3.4,2.4,L);p.limb([[12,28],[8,14],[11,5]],2.2,1.4,L);p.ball(12,28,3,3,L);p.line(11,5,7,2,L[1]);p.line(11,5,15,2,L[1]);p.outline('auto');}));
const VOTES=[['THE COURT OF THE WOODS','412','moss',14],['THE COURT OF ROT','1,104 (MOSTLY ONE PERSON)','spore',26],['THE COURT OF SONG','6 (ASLEEP)','cloud',6],['THE COURT OF STILL WATER','388','ripple',14],['THE COURT OF HONEY','240,000','honey',22],['WALLS AND DRAINS','9,999','neon',18],['THE COURT OF DUST','6, EVENTUALLY','dune',6],['THE COURT OF WE','66,000,000, AND STEVE','colony',34]];
Scenes.register('ch14_vote',{
  enter(){this.f=0;this.k=0;this.legs=[];this.tot=0;this.show=0;this.sum=[412,1104,6,388,240000,9999,6,66000006];this.leg=0;this.lw=0;},
  update(){if(Test.fast){if(this.t>3)Scenes.pop({});return;}if(Input.pressed('a')||Input.tap)this.tapd=1;const fast=!this.leg&&(Input.held('a')||Input.drag&&!Input.drag.done)?3:1;for(let i=0;i<fast;i++)this.step();},
  step(){const D=58,n=VOTES.length;if(this.leg){for(const l of this.legs)l.t++;if(this.slug)this.slug++;if(this.leg<0){if(++this.lw>600||this.lw>20&&this.tapd){this.leg=1;this.tot++;this.show=this.tot;Sfx('squeak');Fx.shake(3,10);}this.tapd=0;return;}if(++this.leg<110)return;if(this.leg===110)this.f++;}const f=++this.f;if(this.k<n){const u=f-this.k*D-20;if(u===0){const v=VOTES[this.k];Sfx(['bump','bubble','snore','splash','buzz','zap','dig','stomp'][this.k],{v:.8});for(let i=0;i<v[3];i++)this.legs.push({x:rnd(-6,GW-20),c:CRESTS[v[2]].col,h:rnd(70,190),t:-rint(0,26),w:rnd(0,7),z:rnd(1.4,2.2)});this.tot+=this.sum[this.k];}if(u>=D-1)this.k++;}
    else{const u=f-n*D-20;this.end=u;if(u===20)Sfx('squeak');if(u===30){this.slug=1;}if(u===112&&!this.leg){this.leg=-1;this.show=this.tot;return;}if(u===120)Sfx('bell');if(u===210)Sfx('chirp');if(u===330){Sfx('fanfare');}if(u>400){Scenes.pop({});return;}}
    for(const l of this.legs)l.t++;this.legs=this.legs.sort((a,b)=>a.z-b.z);this.show+=Math.max(1,(this.tot-this.show)*.08);if(this.show>this.tot)this.show=this.tot;if(this.slug)this.slug++;},
  draw(){const g=X.createLinearGradient(0,0,0,GH);g.addColorStop(0,'#1c2050');g.addColorStop(1,'#4c5ca8');X.fillStyle=g;X.fillRect(0,0,GW,GH);X.save();X.scale(2,2);for(let i=0;i<9;i++){X.fillStyle=i%2?'#2c3678':'#262e68';X.fillRect(i*30-10,0,14,216);}X.restore();
    for(const l of this.legs){const k=ease.back(clamp(l.t/18,0,1));if(l.t<0)continue;const im=LEG14(l.c),h=78*l.z,w=18*l.z;X.save();X.translate(l.x+w/2,GH+20);X.rotate(Math.sin(this.f*.05+l.w)*.07);X.drawImage(im,-w/2,-h*.5*k-l.h*k,w,h);X.fillStyle=mixHex(l.c,'#1c1840',.35);X.restore();}
    if(this.slug){const k=ease.back(clamp(this.slug/24,0,1)),im=BugArt.get('slug',{frame:(this.f>>4)&1});X.drawImage(im,176,GH-20-150*k,128,128);}
    if(this.leg>0){const k=ease.back(clamp(this.leg/22,0,1)),im=once('myleg14',()=>pxCanvas(44,120,p=>{const J=R('#4468b0'),S=R('#e04848');p.limb([[14,118],[13,70],[15,34]],8,6.6,J);p.line(9,40,8,112,J[1]);p.rect(8,28,15,8,J[3]);p.rect(8,35,15,1,J[1]);p.rect(10,20,11,8,'#f4f0e8');p.rect(10,23,11,1,'#d84850');p.poly([[8,8],[20,6],[24,12],[38,13],[40,20],[8,21]],S[2]);p.rect(8,8,11,3,S[3]);p.line(22,12,36,14,S[4]);p.rect(7,20,34,3,'#f8f4e8');p.rect(18,10,2,4,'#ffffff');p.rect(22,12,2,4,'#ffffff');p.outline('#241c30');}));X.save();X.imageSmoothingEnabled=false;X.translate(300,GH+16);X.rotate(Math.sin(this.leg*.16)*.09);X.drawImage(im,-44,-236*k,88,240);X.restore();}
    X.translate(0,8);UI.panel(40,14,400,104,'card',{bg:'#fbf8ec'});const e=this.end||0,n=VOTES.length;H('THOSE IN FAVOUR',GW/2,40,12,'#383c68','center');
    const v=VOTES[Math.min(this.k,n-1)];if(this.k<n){if(this.f>this.k*58+16||this.k){T(v[0],GW/2,64,20,mixHex(CRESTS[v[2]].col,'#202040',.45),'center');T(v[1],GW/2,84,20,'#283058','center');}}
    else T(this.leg<0?'ANYBODY ELSE?':this.leg>0&&this.leg<110?'ONE PERSON. ONE LEG. HOPPING.':e<30?'ANY MORE?':e<120?'ONE SLUG. NO LEGS. HE HAS RAISED ALL OF HIM.':e<210?'THOSE AGAINST?':e<330?(e<230?'...':'"Sorry. That\'s just my *legs*."'.replace(/\*/g,'')):'THAT IS EVERYBODY.',GW/2,74,20,'#283058','center');
    H(String(Math.floor(this.show)).replace(/\B(?=(\d{3})+$)/g,',')+' LEGS',GW/2,109,12,'#c83040','center');if(this.leg<0){X.translate(0,-8);const w=172,x=GW/2-w/2,y=GH-62+Math.round(Math.sin(this.lw*.12)*2);cutRect(x-4,y-4,w+8,46,'#181c40',5);cutRect(x,y,w,38,'#f8d048',4);T('Raise a leg',GW/2+12,y+26,22,'#383028','center','bold');UI.hint(x+22,y+24,'a','');}}});

/** Page two: what you put your initial on, last chapter, and who went over it. */
Scenes.register('ch14_page2',{modal:true,
  enter(){this.n=0;Sfx('paper');},
  update(){const n=++this.n;if(Test.fast){if(n>3)Scenes.pop({});return;}if(n===84)Sfx('click');if(n===92)Sfx('roll');if(n>190&&(Input.pressed('a')||Input.tap)||n>900)Scenes.pop({});},
  draw(){const n=this.n,g=X,k=ease.out(clamp(n/20,0,1)),L=n>84?clamp((n-84)/8,0,1):0,x=80,y=26,w=320,h=330;g.fillStyle=`rgba(20,22,48,${k*.8})`;g.fillRect(0,0,GW,GH);g.save();g.translate(0,(1-k)*80);g.globalAlpha=k;
    if(L){g.save();g.globalAlpha=.16*L;g.fillStyle='#fff0b0';for(const r of[250,210,176]){g.beginPath();g.arc(GW/2,y+h*.55,r,0,7);g.fill();}g.restore();}
    g.fillStyle='rgba(10,12,30,.4)';g.fillRect(x+6,y+8,w,h);g.fillStyle=L?mixHex('#eceae2','#fffbe4',L):'#eceae2';g.fillRect(x,y,w,h);g.fillStyle='#d4d0c4';g.fillRect(x,y+h-4,w,4);const S=Scenes.defs.ch13_sheet;if(S&&S.form)S.form.call(S,x,y,w,h,200);
    const q=clamp((n-92)/76,0,1);if(q>0){const X1=x-26,len=(w+52)*q,Y=u=>y+288+Math.sin(u*.021)*13+Math.sin(u*.05)*3;for(let u=0;u<len;u+=2){const yy=Y(u);g.fillStyle='rgba(74,82,128,.34)';g.fillRect(X1+u,yy-9,2,18);if((u%16)<8){g.fillStyle='#4c5488';for(const d of[-13,9])g.fillRect(X1+u,Math.round((yy+d)/2)*2,2,4);}if((u%22)<2){g.fillStyle='rgba(60,68,112,.6)';g.fillRect(X1+u,yy-9,2,18);}}
      if(q<1){const u=len;H14.rollKscale(g,X1+u,Y(u)-4,u*.09);}}
    g.restore();if(n>190)UI.footer([['a','Give it back']]);}});
async function page14(s){
  await aud(s,'THERE IS ALSO *PAGE TWO*.');s.sfx('paper');await s.wait(30);await aud(s,['YOU AGREED TO ALL OF THIS. LAST NIGHT. IN BED.','YOU PUT YOUR *INITIAL* ON IT. FOUR TIMES.']);await s.pan(12,16,30);for(const e of World.ents)if(e.kind==='npc'&&!(e.def&&e.def.noturn)&&e.id!=='roly')e.dir=dirTo(e.x,e.y,World.player.x,World.player.y);await s.wait(50);await s.read('Everybody turns round and looks at *you*.');const c=await s.choose(null,'',['They said it was a recovery plan.','I thought it was for a drink.']);await s.pan(12,8,24);await aud(s,c?'IT WAS A VERY *BIG* DRINK.':'THE PLAN WAS THAT *WE* RECOVER IT.');
  await s.wait(16);await aud(s,'THIS OFFICE WILL HOLD IT UP TO THE LIGHT.');await screen(s,'ch14_page2');await s.wait(30);await aud(s,['...','SOMETHING HAS GONE *OVER* IT. ALL FOUR TIMES.']);await s.pan(12,19,30);const k=World.ent('roly');if(k)k.dir='left';await s.wait(24);await s.emote('roly','...',50);await s.read('King is looking at the *ceiling*.');await s.wait(20);await s.pan(12,8,30);await stamp14(s,'VOID','#5868a0');await aud(s,'PAGE TWO IS *VOID*.');await s.say('margo','^YEEEESSS AGAIN!^');s.shake(4,20);await s.wait(30);
}
async function objection14(s){
  if(flag('c14_voted')){return force14(s);}
  UI.toasts.length=0;s.bars(true);const p=World.player;s.face('player','down');await s.pan(12,19,30);s.sfx('hop');const e=s.spawn({id:'roly',sprite:'ch14_king',x:p.x,y:Math.min(21,p.y+1),dir:'down'});await s.jump('roly',2);if(p.x!==12){await s.walk('roly',[12,Math.min(21,p.y+1)],{speed:9,ghost:true}).catch(()=>{});}
  await s.wait(20);await s.pan(12,18,16);await eight14(s);await s.read('Eight small *lights* have come down off the flags. There\'s a *bug* under each one. They sit round him, in a ring.');await s.say('mother','same eight, dear. they wanted to see how it came *out*.');await s.wait(20);
  await s.read(['King has a look at the dotted line. It\'s a lot longer than he is.','He puts one foot on it. He\'s got *thirteen* more.']);await s.wait(20);s.music(null);s.sfx('stamp');s.shake(5,20);await aud(s,'*ONE MOMENT.*');await s.emote('roly','!',30);await s.pan(12,8,40);
  await aud(s,'THIS OFFICE HAS LOOKED HIM UP.');s.sfx('paper');await s.wait(30);await aud(s,['SPECIMEN HAS FOURTEEN LEGS.','SPECIMEN BREATHES THROUGH *GILLS*.']);await s.wait(20);await aud(s,['SPECIMEN IS A PILLBUG.','PILLBUGS ARE *CRUSTACEANS*.']);await s.wait(50);if(H14.ring)H14.ring.dim=1;await aud(s,'SPECIMEN IS NOT A BUG.');await s.wait(70);await aud(s,'SPECIMEN IS A SORT OF *PRAWN*.');await s.wait(60);
  await s.read('Nobody looks at anybody. Everybody in this room has said it at least once.');await s.pan(3,18,50);await s.say('iris','...*Technically*...');await s.say('margo','*Don\'t*, Iris.');await s.pan(21,18,60);await s.say('antqueen',['We *may* have brought it up. Once. When we were showing off.']);await s.pan(12,19,50);s.sfx('roll');await s.wait(10);const k=World.ent('roly');if(k)k.rollT=20;await s.wait(20);await s.read('King rolls up. He does it *quietly*.');await s.wait(50);
  const c=await s.choose(null,'',['He\'s the King of the Bugs.','What\'s a bug, then?']);await s.pan(12,8,30);await aud(s,c?'A BUG HAS SIX LEGS.':'THEN HE MUST BE A *BUG*. A BUG HAS SIX LEGS.');await s.wait(50);
  await s.pan(18,28,60);await s.say('ch14_spider',['...Eight.']);await s.wait(30);await s.jump('ch14_spider',1.6);await s.say('ch14_spider',['I\'ve got *eight*. I\'ve been coming to things for years. Nobody *said*.']);await s.pan(6,27,40);await s.say('ch14_milli',['Four hundred. Ish. I\'ve never got to the end.']);await s.pan(18,32,40);await s.say('ch14_slug','None.');await s.wait(40);await s.say('ch14_slug',['I\'ve got *none*.']);await s.pan(6,32,40);await s.wait(20);await s.say('ch14_iso',['...Um.']);await s.wait(40);await s.say('ch14_iso',['I\'m also one of the... the *prawn* thing. I wasn\'t going to say. I like it here.']);
  await s.pan(12,8,60);await aud(s,'HOW MANY OF YOU ARE THERE.');await s.wait(30);s.sfx('rustle');s.shake(2,30);await s.read('It sounds like a wood, when the wind gets up. It\'s *everybody shuffling*.');await aud(s,['THEN IT IS A MATTER FOR THE COURTS.','ALL THOSE WHO SAY HE IS A BUG. PLEASE RAISE A *LEG*.']);await s.wait(20);s.music('mother');await s.fadeOut(16);s.bars(false);const v=Scenes.push('ch14_vote',{});await s.fadeIn(16);await v;s.bars(true);await s.fadeOut(12);await s.fadeIn(20);
  await s.pan(12,14,20);if(H14.ring){H14.ring.dim=0;for(let i=0;i<8;i++)s.jump('eight'+i,1.8);}await s.wait(20);await s.say('antqueen','He\'s one of us.');await s.wait(30);const r=World.ent('roly');s.emote('roly','heart',60);await s.wait(60);await s.read('King unrolls. One foot at a time. It takes a while. He\'s got a lot to *unroll*.');await s.wait(20);await s.pan(12,8,40);await aud(s,'THE VOTE IS UNANIMOUS.');await s.say('margo','^YEEEESSS!^');s.shake(4,20);await aud(s,['THE VOTE HAS BEEN *NOTED*.']);s.music(null);await s.wait(60);await page14(s);
  await aud(s,['AS FOR THE VOTE. THERE IS NO *BOX* FOR IT.','THERE HAS NEVER BEEN A BOX FOR IT. THE VAN WAS BOOKED AT *LUNCHTIME*.']);await s.wait(30);await s.say('ch14_doc','It was never going to... You were never going to *stop?*');await aud(s,'THIS OFFICE DOES NOT STOP. THIS OFFICE HAS A FORM FOR STOPPING. IT IS ON *ORDER*.');
  setFlag('c14_voted');s.despawn('roly');G.quest='c14_force';World.refresh();await force14(s,true);
}
async function force14(s,first){
  eightOff(s);const FR=['IT SAYS *FRAGILE* ON YOUR LABEL. THIS OFFICE IS SORRY ABOUT THAT.','IT SAYS *NOT FRAGILE* ON YOUR LABEL. GOOD.','IT SAYS *"DEPENDS WHO\'S ASKING"* ON YOUR LABEL. THIS OFFICE IS ASKING.'][G.flags.c12_f2];
  if(!first&&World.player.y>15)await s.walk('player',[12,14]).catch(()=>{});s.bars(true);s.face('player','up');await s.pan(12,8,30);s.shake(4,60);s.sfx('rumble');s.music('finalboss');H14.tapes=[tapeDraw];
  if(!flag('c14_fsaid')){setFlag('c14_fsaid');await s.wait(40);await s.read('Behind the bench, the *wrapping paper* starts to move.');await aud(s,['THIS OFFICE REGRETS THE INCONVENIENCE.','PLEASE HOLD STILL. IT WILL BE OVER BY *THURSDAY*.']);}else await aud(s,'THIS OFFICE STILL REGRETS IT.');s.heal();
  await fight(s,{name:'THE AUDITOR',sprite:'auditor',who:'auditor',team:[['stamptick',57,{nick:'THE STAMP'}],['cyberant',57,{nick:'THE CLERK'}],['cometfly',57,{nick:'THE VAN'}],['holebeetle',58,{nick:'THE HOLE PUNCH'}],['redtape',59,{nick:'THE RED TAPE'}]],bg:'hearing',music:'finalboss',boss:true,noRun:true,money:4190,intro:FR||'PLEASE HOLD STILL. THIS WILL BE OVER BY *THURSDAY*.',lose:'THAT IS NOT IN THE *MANUAL*.',
    events:[{when:'faint',index:0,once:true,do:async ui=>{await ui.say('elrey','EL REY WOULD LIKE A *TURN*.');}},{when:'faint',index:2,once:true,do:async ui=>{await ui.say('auditor','THAT WAS A *RENTAL*.');}},{when:'faint',index:3,once:true,do:async ui=>{ui.shake(4,30);await ui.say('margo','^GO ON, {name}!^');await ui.heal('mine',.35);await ui.msg('Somebody in the third row threw a sandwich. It helped.');}},{when:'hp',index:4,below:.5,once:true,do:async ui=>{await ui.say('auditor','THIS OFFICE HAS NEVER HAD TO FILL IN THIS PART.');await ui.stage('foe',{atk:1});}}]});
  H14.tapes=null;setFlag('c14_forced');s.quest('c14_quiet');await quiet14(s,true);
}
const tapeDraw=(g,t)=>{for(let i=0;i<9;i++){const y0=20+i*26,s=i%2?-1:1,u=(t*2.2+i*70)%420;g.fillStyle=['#a8242c','#d83c48','#f06068'][i%3];for(let x=0;x<u;x+=2){const px=s>0?x-10:410-x,yy=y0+Math.sin(x*.035+i)*14;g.fillRect(px,yy,2,4);}}};
async function quiet14(s,first){
  bringKing();s.bars(true);s.face('player','up');await s.pan(12,8,first?20:30);
  if(!flag('c14_qsaid')){s.music(null);await s.wait(40);await aud(s,'THAT WAS ALL OF THE STAFF.');await s.wait(50);await aud(s,['THERE IS ONE MORE THING. IT IS IN THE *BOTTOM DRAWER*.','IT WAS HERE BEFORE THE OFFICE. WE ONLY DO ITS *PAPERWORK*.']);await s.wait(30);s.sfx('open');s.sfx('click');await s.wait(50);await s.read('It opens the drawer.');await s.wait(40);
    s.sfx('quiet');s.quiet(true);await s.wait(70);await s.pan(3,17,60);await s.read('Margo has stopped, halfway through a *word*.');await s.pan(21,17,70);await s.wait(20);await s.read('Eleven million people have stopped.');await s.pan(12,8,60);await s.wait(20);await s.read(['The Auditor has stopped as well. It looks a bit *surprised*.']);setFlag('c14_qsaid');}
  else{s.quiet(true);await s.wait(30);}
  await s.wait(30);s.heal();
  // everyone's level with each other for this one
  const k=kingBug(),top=Math.max(...G.party.map(b=>b.lv));while(k.lv<top)k.lv++;k.hp=statsOf(k).hp;
  let gone=false;const finale=async ui=>{if(gone)return;gone=true;await finale14(ui);};
  await fight(s,{name:'THE QUIET',sprite:null,team:[['nullmoth',63,{nick:'THE QUIET'}]],bg:'quiet',music:null,quiet:true,boss:true,snacks:0,noRun:true,money:0,intro:'...',lose:'...',
    events:[{when:'start',do:async ui=>{if(flag('c14_king')){gone=true;return kingUp(ui,1);}gone=false;ui.music(null);ui.quiet(1);await ui.wait(50);await ui.msg('It doesn\'t say anything. It isn\'t anybody.');await ui.msg('Everything you shout at it comes out small.');await ui.stage('foe',{def:2});}},
      {when:'turn',do:async ui=>{if(gone)return loudKing14(ui);if(ui.turn<2)return;const up=ui.fight.mine.filter(f=>f.hp>0&&!f.silent);if(up.length<=1)return finale(ui);await ui.silence();}},
      {when:'faint',side:'mine',do:async ui=>{const F=ui.fight;if(F.hushed&&!F.loud){await ui.msg('King has to have a sit down.');F.over={lost:true};return;}if(!gone&&!ui.fight.mine.some(f=>f.hp>0&&!f.silent))await finale(ui);}},
      {when:'hp',below:.4,once:true,do:finale},{when:'hp',below:.39,once:true,do:hushKing14}]});
  setFlag('c14_won');await afterQuiet(s);
}
async function finale14(ui){
  const F=ui.fight,b=kingBug();
  for(const f of F.mine)if(f.hp>0&&!f.silent&&f!==F.a)await ui.silence(f.index);if(!F.a.silent&&F.a.hp>0)await ui.silence();
  ui.music(null);ui.quiet(1);await ui.wait(60);await ui.msg('There isn\'t anybody left to send.');await ui.wait(50);await ui.msg('It\'s very quiet.');await ui.wait(60);
  await Scenes.push('ch14_hum',{});
  // and there he is
  b.id='king';b.nick='KING';b.hp=statsOf(b).hp;b.status=null;G.seen.king=(G.seen.king||0)+1;G.caught.king=(G.caught.king||0)+1;setFlag('c14_king');
  await kingUp(ui);
}
async function kingUp(ui,again){
  const F=ui.fight,b=kingBug();if(b.id!=='king'){b.id='king';b.nick='KING';b.hp=statsOf(b).hp;b.status=null;}for(const f of F.mine){if(f.bug===b)f.refresh();f.hp=f.max;f.bug.hp=f.max;f.out=false;}
  ui.flash('#fff8e0',50);ui.bg('heart');ui.quiet(0);ui.shake(5,40);ui.sfx('bloom');ui.music('finalking');await ui.unsilence();await ui.swap('mine',b);
  if(!again){await ui.msg('PILLBUG isn\'t a PILLBUG any more.');ui.sfx('fanfare');for(let i=0;i<4;i++){ui.burst('mine',['#f8d048','#f06080','#70d0f8','#90e060'],26);await ui.wait(8);}await ui.msg('It\'s KING. It was always King.');}
  await ui.stage('mine',{atk:1,def:1,spd:1});if(!again)await ui.stage('foe',{def:-2});ui.fight.d.hp=Math.max(ui.fight.d.hp,1);if(!again){await ui.msg('The Quiet has only been using half of it.');await ui.heal('foe',1);}await ui.say('ch14_all','^ALL HAIL KING!^');ui.hum(100);await ui.msg('The HUM is FULL. Everybody\'s waiting for you.');
}
/** Its last trick: it turns everybody down again, and King has to hold on until they come back, one voice at a time. */
async function hushKing14(ui){
  const F=ui.fight;if(kingBug().id!=='king')return;F.hushed=ui.turn;ui.hum(-100);ui.music(null);ui.quiet(1);ui.shake(2,30);await ui.wait(40);await ui.msg('The Quiet breathes in.');for(const f of F.mine)if(f.bug!==kingBug())f.silent=true;if(F.a.bug!==kingBug())await ui.swap('mine',kingBug());
  await ui.wait(30);await ui.msg('The shouting stops. All of it. King looks round to see where everybody went.');await ui.stage('mine',{atk:-1,def:-1});await ui.heal('foe',.5);await ui.stage('foe',{atk:2});await ui.msg('He\'ll have to hold on.');
}
async function loudKing14(ui){
  const F=ui.fight,n=F.hushed===undefined||F.loud?0:ui.turn-F.hushed;if(!n)return;
  if(n===1){await ui.wait(20);await ui.say('jesse','All hail King.');ui.hum(30);await ui.msg('It\'s only one person. It\'s quite a small voice.');}
  else if(n===2){await ui.say('pip','^ALL HAIL KING!^');ui.hum(30);await ui.msg('That\'s two.');}
  else if(n>=3){F.loud=true;await ui.say('ch14_slug','...All hail King.');await ui.wait(16);ui.quiet(0);ui.music('finalking');ui.shake(6,50);await ui.say('ch14_all','^ALL HAIL KING! ALL HAIL KING!^');await ui.unsilence();await ui.stage('mine',{atk:2});ui.hum(100);await ui.msg('The HUM is FULL. Now.');}
}

// ══ EVERYONE YOU EVER MET ═════════════════════════════════════
const CHOIR=[['jesse','JESSE'],['nurse','FERN'],['pip','PIP'],['margo','MARGO'],['doc','DOC'],['sal','SAL'],['iris','IRIS'],['pettibone','PETTIBONE'],['clyde','CLYDE'],['barb','BARB'],['tomi','TOMI'],['pig','THE PIG'],['nora','NORA'],['august','AUGUST'],['felix','FELIX'],['joad','JOAD'],['camel','STEINBECK'],['elrey','EL REY'],['rax','RAX'],['zara','ZARA'],['deet','DEET'],['nella','NELLA'],['alien_cmd','CMD'],['alien_nav','NAV'],['alien_eng','ENG'],['spore1','STU'],['spore2','GUS'],['nomad1','ABEL'],['nomad2','OOM'],['ch12_kit','KIT'],['ch12_urn','MRS. URN'],['ch12_ret','RETURNS, LEFT'],['ch12_ret','RETURNS, RIGHT'],['ch12_mum','A KNITTER'],['cat','THE CAT'],['dog','A DOG'],['frog','A FROG'],['pigeon','PIGEONHOLE 400'],['jessekin','JESSE\'S MUM'],['winks','WINKS (ASLEEP)']];
Scenes.register('ch14_hum',{
  enter(){this.n=0;this.f=0;this.wait=40;this.q=1;this.rings=[];this.notes=[];this.who=[];this.line='';this.lineT=0;this.phase='press';this.idle=0;
    const slots=[];for(let r=0;r<7;r++)for(let i=0;i<12;i++){const x=14+i*19.2+(r%2?9:0),y=84+r*19;if(x>232)continue;if(Math.abs(x-120)<24&&r>4)continue;slots.push([x,y,Math.hypot((x-120)*.8,(y-190)*1.2)]);}slots.sort((a,b)=>a[2]-b[2]);this.slots=slots;
    const caught=Object.keys(G.caught).filter(id=>BUGS[id]&&id!=='king'&&id!=='pillbug'),list=[...CHOIR];const bugs=(caught.length>8?caught:[...caught,...Object.keys(BUGS).slice(0,40)]).map(id=>['mini:'+id,BUGS[id].name]);const all=[];let bi=0;for(let i=0;i<slots.length;i++){if(i<6||i%2===0&&list.length>1||bi>=bugs.length){const c=list.length>1?list.shift():bugs[bi++%bugs.length];all.push(c);}else all.push(bugs[bi++]);}all[all.length-1]=list[list.length-1]||all[all.length-1];
    this.cast=all;this.plan=[0,0,1,4,6,10,14,18,30];},
  add(k){const names=[];for(let i=0;i<k&&this.who.length<this.slots.length;i++){const j=this.who.length,[x,y]=this.slots[j],[sp,nm]=this.cast[j];this.who.push({x,y,sp,t:-i*Math.max(1,Math.floor(22/k)),b:rnd(0,7)});names.push(nm);}if(names.length)this.line=names.slice(0,5).join('. ')+'.';},
  update(){this.f++;if(Test.fast){if(this.t>3)Scenes.pop({});return;}for(const r of this.rings)r.t++;this.rings=this.rings.filter(r=>r.t<80);for(const n of this.notes){n.t++;n.y-=.5;n.x+=Math.sin(n.t*.1+n.w)*.4;}this.notes=this.notes.filter(n=>n.t<70);for(const w of this.who)w.t++;this.lineT++;
    if(this.wait>0){this.wait--;return;}
    if(this.phase==='press'){this.idle++;if(Input.pressed('a')||Input.tap||this.idle>1200){this.idle=0;const n=this.n++;note(n%5,.9);this.ring(120,188,n);
        this.wait=[50,60,90,40,34,30,28,26,24][n]||24;this.lineT=0;if(n===0)this.line='It doesn\'t go very far.';else if(n===1)this.line='...';else if(n===2){this.back=1;this.line='';this.wait=130;}else this.add(this.plan[n]||30);
        this.q=clamp(1-this.who.length/this.slots.length*.75,.2,1);if(this.who.length>=this.slots.length){this.phase='tune';this.wait=70;this.f0=0;}}
      if(this.back){}}
    else if(this.phase==='tune'){const i=this.f0++;if(i%30===0&&i<150){note(i/30,1);const c=['#ff90c0','#ffd860','#90f0c0','#80c8ff','#d0a0ff'][i/30];this.who.forEach((w,j)=>{if(j%5===i/30){this.notes.push({x:w.x,y:w.y-26,t:0,w:w.b,c});w.hop=12;}});this.line='';}
      if(i===230){this.line='There\'s a gap at the end. There\'s always been a gap at the end.';this.lineT=0;}if(i===430){this.kup=1;this.line='';}if(i===480){note(5,1.2);this.phase='king';this.f0=0;Sfx('bloom',{v:.6});}}
    else{const i=this.f0++;if(i%14===0)this.ring(120,176,i/14);this.q=Math.max(0,this.q-.02);if(i===90)Fx.flash('#ffffff',60);if(i>104)Scenes.pop({});}},
  ring(x,y,i){this.rings.push({x,y,t:0,c:['#ff90c0','#ffd860','#90f0c0','#80c8ff','#d0a0ff'][Math.floor(i)%5]});},
  draw(){
    if(this.back&&this.t%1===0){if(this.back===1&&this.wait<70){this.back=2;note(3,.6);this.add(1);this.line='Somebody\'s humming it back. They\'re *terrible* at it.'.replace(/\*/g,'');this.lineT=0;}}
    X.save();X.scale(2,2);const g=X.createLinearGradient(0,0,0,216);g.addColorStop(0,'#141636');g.addColorStop(.42,'#3a3a78');g.addColorStop(.55,'#5a5490');g.addColorStop(1,'#2c4a50');X.fillStyle=g;X.fillRect(0,0,240,216);X.drawImage(SKY14,0,-120);X.fillStyle='#3a5a64';for(let x=0;x<240;x+=2){const h=66+Math.sin(x*.026)*7+Math.sin(x*.011+2)*6;X.fillRect(x,h,2,216);}X.fillStyle='#35605c';for(let x=0;x<240;x+=2){const h=96+Math.sin(x*.02+1)*6;X.fillRect(x,h,2,216);}
    const L=this.who.length/this.slots.length;if(L>0){const r=X.createRadialGradient(120,150,10,120,150,60+L*160);r.addColorStop(0,`rgba(255,220,140,${.1+L*.4})`);r.addColorStop(1,'rgba(255,200,120,0)');X.fillStyle=r;X.fillRect(0,0,240,216);}
    for(const r of this.rings){X.globalAlpha=(1-r.t/80)*.8;X.strokeStyle=r.c;X.lineWidth=1.5;X.beginPath();X.ellipse(r.x,r.y,6+r.t*2.2,3+r.t*1.1,0,0,7);X.stroke();}X.globalAlpha=1;
    const draw=[...this.who.filter(w=>w.t>0),{me:1,x:112,y:194},{k:1,x:130,y:198}].sort((a,b)=>a.y-b.y);
    for(const w of draw){if(w.me){Chars.draw(X,'player',w.x,w.y,'down',0,{t:this.f,ent:{}});continue;}if(w.k){const up=this.phase==='king'||this.kup;X.save();X.translate(w.x,w.y);X.scale(1.15,1.15);const e={};Chars.draw(X,'ch14_king',0,up?-1-Math.abs(Math.sin(this.f*.1))*2:0,'left',0,{t:up?this.f:0,ent:e});X.restore();if(this.phase==='king'){X.globalAlpha=.5;const q=X.createRadialGradient(w.x,w.y-8,2,w.x,w.y-8,60);q.addColorStop(0,'#fff8d0');q.addColorStop(1,'rgba(255,240,180,0)');X.fillStyle=q;X.fillRect(w.x-60,w.y-68,120,120);X.globalAlpha=1;}continue;}
      if(w.hop>0)w.hop--;const a=clamp(w.t/14,0,1),bob=Math.sin(this.f*.07+w.b)*1.2,h=w.hop?Math.sin(w.hop/12*Math.PI)*5:0;X.globalAlpha=a;Chars.draw(X,w.sp,w.x,w.y+bob-h+(1-a)*6,'down',0,{t:this.f,ent:w.e||(w.e={bob:w.b*20})});X.globalAlpha=1;if(w.sp==='winks'){drawBubble(X,w.x+6,w.y-34,'zzz',this.f);}}
    for(const n of this.notes){X.globalAlpha=1-n.t/70;X.fillStyle=n.c;X.fillRect(n.x,n.y,3,2);X.fillRect(n.x+2,n.y-6,1,7);X.fillRect(n.x+3,n.y-6,2,2);}X.globalAlpha=1;X.restore();
    if(this.q>0){X.save();X.globalCompositeOperation='saturation';X.globalAlpha=this.q;X.fillStyle='#808080';X.fillRect(0,0,GW,GH);X.restore();X.globalAlpha=1;}
    if(this.line){X.globalAlpha=clamp(this.lineT/16,0,1);wrap(this.line,430,24).slice(0,2).forEach((l,i)=>TO(l,GW/2,44+i*28,24,'#fff8e0','center'));X.globalAlpha=1;}
    if(this.phase==='press'&&this.wait<=0){const y=GH-30+Math.round(Math.sin(this.f*.12)*2);UI.hint(GW/2-46,y,'a',this.n>1?'Hum louder':'Hum');}
  }});

// ══ EVERYWHERE ════════════════════════════════════════════════
// The whole way home, as a form. Grey until he gets there.
const ZN=[
  {n:'THE HOLLOW',box:'1. OCCUPIED',y0:9,y1:21,m:[9,16]},{n:'THE WOODS',box:'2. NOT MOULDY',y0:21,y1:33,m:[16,28]},{n:'THE HARBOUR',box:'3. LOUD',y0:33,y1:45,m:[12,38]},
  {n:'THE HIGH',box:'4. IN CHARGE: SMALL ONE',y0:45,y1:57,m:[13,51]},{n:'HONEY',box:'5. USEFUL',y0:57,y1:69,m:[10,62]},{n:'THE DUNES',box:'6. PLEASANT',y0:69,y1:81,m:[10,76]},
  {n:'THE CITY',box:'7. WAITED',y0:81,y1:93,m:[14,87]},{n:'THE GRASS',box:'8. ALL OF THEM',y0:93,y1:105,m:[10,99]},{n:'HOME',box:'',y0:105,y1:118,m:[14,108]}];
const zOn=i=>!!flag('c14_z'+i),zN=()=>{let i=0;while(i<9&&zOn(i))i++;return i;};
defQuest('c14_roll',{text:()=>zN()<9?`Roll King home (${zN()} of 9)`:'Roll King home',map:'everywhere',at:()=>ZN[Math.min(8,zN())].m});
defQuest('c14_dot',{text:'Through the ink. Along the dotted line',map:'everywhere',at:[13,115]});
defQuest('c14_survey',{text:'It wants to ask you something',map:'courtroom',at:'aud2'});
const bloomR=[];
const zfolk=(i,id,sprite,x,y,dir,line,o={})=>Object.assign({id:'z_'+id,sprite,x,y,dir,noturn:true,name:o.name,talk:async s=>{if(!zOn(i))return s.read(pick(['They\'ve stopped. They\'re the same grey as the *paper*.','Stopped, in the middle of a *laugh*.']));await s.say(o.who||'z_'+id,line);}},o);
/** The top of the form. The world starts about half way down it. */
const paperTop=()=>once('ptop14',()=>pxCanvas(384,146,p=>{p.rect(0,0,384,144,'#f6eed8');for(let y=0;y<144;y+=16)p.rect(0,y,384,1,'#dcd6d0');p.rect(26,0,1,144,'#eeb0a8');for(let x=0;x<384;x+=2)for(let y=0;y<144;y+=2)if(hash2(x,y)<.03)p.set(x,y,'#e6dcc0');badge(p,120,33,15,'#d84850','#f6eed8','#d84850');txt(p,'FORM 1-A',140,24,'#383c68',BOLD,0,2);txt(p,'PART TWO: THE ITEM',140,46,'#8890b8',TINY,0);p.rect(48,58,288,1,'#383c68');p.rect(48,60,288,1,'#a8b0cc');
  p.rect(270,18,62,30,'#a8b0cc');p.rect(271,19,60,28,'#fbf8ec');txt(p,'1 OF 2',301,22,'#d02838',BOLD,.5);txt(p,'THIS WAY UP',301,38,'#8890b8',TINY,.5);txt(p,'PLEASE UNROLL ITEM. IT GOES DOWNHILL.',216,122,'#8890b8',TINY,.5);for(let x=0;x<384;x+=6){p.rect(x,143,3,1,'#c8bea0');}}));
defMap('everywhere',{
  name:'EVERYWHERE',theme:'ch14_paper',music:()=>zN()===0?null:zN()>=9?'mosswick':'hum',bg:'meadow',light:'#fffaf0',voidColor:'#e8e0c8',start:[13,3],startDir:'down',nocompanion:true,nofollow:true,nohatch:true,
  gates:{start:[13,3],dot:[13,111]},rows:ROWS14.every,
  backdrop(g,cx,cy,t){g.fillStyle='#f2ead4';g.fillRect(0,0,VW,VH);g.fillStyle='rgba(90,100,170,.16)';for(let y=-(cy%16);y<VH;y+=16)g.fillRect(0,y,VW,1);g.fillStyle='rgba(220,90,90,.3)';g.fillRect(14-cx,0,1,VH);},
  update(){for(let i=0;i<9;i++)if(bloomR[i]===undefined)bloomR[i]=zOn(i)?999:0;else if(zOn(i)&&bloomR[i]<420)bloomR[i]+=bloomR[i]<60?1.6:5;const p=World.player;if(p&&World.t%5===0&&p.moving&&G.quest==='c14_dot'&&H14.inky>0){H14.inky--;H14.trail.push([p.px+8,p.py+12]);}},
  drawUnder(g){g.drawImage(paperTop(),0,0);if(H14.trail){g.fillStyle='#28285c';for(const[x,y]of H14.trail){g.fillRect(Math.round(x)-2,Math.round(y)-1,5,3);}}},
  drawOver(g,cx,cy,t){
    for(let i=0;i<9;i++){const Z=ZN[i],r=zOn(i)?bloomR[i]:0;if(r>=420||Z.y0*16>cy+VH+10||Z.y1*16<cy-10)continue;const W=24*16,mx=Z.m[0]*16+8,my=Z.m[1]*16+8;
      const path=()=>{g.beginPath();g.moveTo(-2,Z.y0*16);for(let x=0;x<=W;x+=8)g.lineTo(x,Z.y0*16+(i?Math.sin(x*.05+i)*3:0));for(let x=W;x>=0;x-=8)g.lineTo(x,Z.y1*16+(i<8?Math.sin(x*.05+i+1)*3:0));g.closePath();if(r>0){g.moveTo(mx+r,my);g.ellipse(mx,my,r,r*.86,0,0,7);}};
      g.save();path();g.clip('evenodd');g.globalCompositeOperation='saturation';g.fillStyle='#808080';g.fillRect(cx,cy,VW,VH);g.globalCompositeOperation='source-over';g.fillStyle='rgba(244,236,214,.5)';g.fillRect(cx,cy,VW,VH);g.fillStyle='rgba(80,92,170,.2)';for(let y=Z.y0*16;y<Z.y1*16;y+=16)g.fillRect(0,y,W,1);
      g.strokeStyle='rgba(60,66,130,.5)';g.lineWidth=1;g.strokeRect(5.5,Z.y0*16+5.5,W-11,(Z.y1-Z.y0)*16-11);g.fillStyle='rgba(56,60,110,.72)';g.font='8px "Press Start 2P"';g.textAlign='left';g.textBaseline='alphabetic';g.textAlign='center';g.fillText('ITEM '+(i+1)+': '+Z.n,212,Z.y0*16+(i?34:24));
      g.save();g.translate(W/2+(i%2?-64:66),(Z.y0+8)*16);g.rotate(i%2?-.2:.16);g.globalAlpha=.42;g.strokeStyle='#d02838';g.lineWidth=2;g.strokeRect(-46,-13,92,26);g.fillStyle='#d02838';g.textAlign='center';g.textBaseline='middle';g.font='16px "Press Start 2P"';g.fillText('RETURN'.slice(0,6),0,2,84);g.restore();g.restore();
      if(r>0&&r<400){g.save();g.beginPath();g.rect(0,Z.y0*16,W,(Z.y1-Z.y0)*16);g.clip();g.globalAlpha=clamp(1-r/400,0,1);for(const[d,c,w]of[[0,'#ffffff',4],[6,'#ffe890',2],[-7,'#ff90c0',2],[-13,'#90e8ff',2]]){g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.ellipse(mx,my,Math.max(1,r+d),Math.max(1,(r+d)*.86),0,0,7);g.stroke();}g.restore();}}
    if(World.player&&!World.player.hidden)World.drawEnt(World.player);},
  objects:[
    ...[[20,12],[32,11],[44,11],[56,14],[68,13],[80,13],[92,12],[104,13]].flatMap(([y,x],i)=>[0,1,2].map(d=>['ch14_tape',x+d,y,{if:()=>!zOn(i),text:'*"RETURN."* It\'s stuck to both sides. King can\'t get *over* it.'}])),
    ...ZN.map((z,i)=>['ch14_mark',z.m[0],z.m[1],{if:()=>!zOn(i)&&zN()===i}]),
    // the hollow
    ['mushroom_giant',2,11,{}],['mushroom_giant',19,10,{}],['shroom_house_tall',17,13,{}],['spore_lamp',11,11,{}],['glow_cap',5,14,{c:'pink'}],['glow_cap',18,18,{c:'mint'}],['glow_cap',15,18,{c:'gold'}],['fairyring',12,15,{}],['mushroom_m',3,15,{}],['mushroom_s',20,18,{}],['lilypad',4,18,{}],
    // the woods
    ['log_cabin',3,22,{}],['bigtree',18,22,{}],['campfire',8,28,{}],['log_mossy',18,28,{}],['pine',10,23,{}],['pine',3,30,{}],['pine',20,30,{}],['mushroom_s',9,30,{}],['bush',4,26,{}],['stump',19,27,{}],['crate',9,25,{}],
    // the harbour
    ['lighthouse',18,33,{}],['fish_stall',4,34,{}],['rowboat',4,41,{}],['rowboat_moored',17,42,{}],['buoy',21,41,{}],['dock_post',3,39,{}],['dock_post',19,41,{}],['barrel',9,37,{}],['crab_pot',14,39,{}],['palm',2,34,{}],['net_rack',4,37,{}],
    // the high
    ['bandstand',4,49,{}],['drumkit',17,49,{}],['amp',15,50,{}],['amp',20,50,{}],['string_lights',15,47,{}],['pillar_balloon',9,49,{}],['balloon',4,54,{}],['balloon',19,54,{}],['star_lantern',9,50,{}],['star_lantern',16,54,{}],['banner_bunting',3,46,{}],
    // honey
    ['beekeeper_house',15,58,{}],['hive_box',4,59,{}],['hive_box',6,59,{}],['hive_skep',20,62,{}],['sunflower',3,63,{}],['sunflower',13,60,{}],['sunflower',18,66,{}],['bigflower',6,65,{}],['bigflower',16,67,{}],['honey_stall',4,67,{}],['jar_big',8,59,{}],
    // the dunes
    ['tent_nomad',16,71,{}],['cactus',4,71,{}],['cactus_flower',6,78,{}],['cactus',20,75,{}],['palm',17,78,{}],['palm',21,79,{}],['firepit_big',16,75,{}],['lantern_string',3,74,{}],['pottery',15,72,{}],['bones',4,77,{}],
    // the city
    ['noodle_bar',2,82,{}],['arcade_hall',17,82,{}],['cafe',7,82,{}],['neon_sign',6,84,{}],['neon_sign',16,84,{}],['taxi',4,87,{dir:'right'}],['bench_city',18,90,{}],['tree_city',4,90,{}],['tree_city',21,90,{}],['street_lamp_city',9,89,{}],['street_lamp_city',17,89,{}],['vending',12,84,{}],['bin',16,90,{}],
    // the grass
    ['ant_tower',3,94,{}],['lost_shoe',16,95,{}],['clover_giant',8,95,{}],['clover_giant',16,101,{}],['dandelion_giant',21,101,{}],['dandelion_giant',6,101,{}],['acorn',18,102,{}],['ant_lamp',11,95,{}],['ant_lamp',8,101,{}],['pebble_giant',3,102,{}],
    // home
    ['cottage_thatch',3,106,{}],['museum',16,106,{}],['well',9,107,{}],['lamp',11,106,{}],['lamp',17,111,{}],['bench',5,111,{}],['banner_bunting',11,106,{}],['tulip',8,111,{}],['mailbox',9,110,{}],
    ['ink_pool',12,111,{}],['form_giant',9,113,{}],
  ].filter(o=>OBJ[o[0]]),
  npcs:[
    zfolk(0,'pig','pig',16,17,'left',['One was *grey*. One has never been so insulted.'],{who:'pig'}),zfolk(0,'stu','spore1',6,13,'right','It\'s *HIM!* From the ring! He\'s so *small!*',{name:'STU'}),zfolk(0,'gus','spore2',6,14,'right',['He looks like a pebble with a *job*.'],{name:'GUS'}),
    zfolk(1,'tomi','tomi',18,29,'left',['There isn\'t a badge for this. I\'ll *make* a badge for this.'],{who:'tomi'}),zfolk(1,'dog','dog',7,29,'right','*Woof*.',{name:'A DOG'}),zfolk(1,'stag','mini:stag',14,24,'left','He takes his *horns* off to you. (He can\'t. He bows.)',{who:null}),
    zfolk(2,'clyde','clyde',9,38,'right',['Tide\'s back *in*, look. Hello, little man.'],{who:'clyde'}),zfolk(2,'barb','barb',15,40,'left',['We heard you from the *pier!* Clyde cried!'],{who:'barb'}),zfolk(2,'pigeon','pigeon',6,38,'down','It\'s eating a chip. It has *colour* again. The chip does.',{who:null}),
    zfolk(3,'luna','mini:luna',11,50,'right',['I heard it *hum back!* I heard it hum *BACK!*'],{name:'LUNA'}),zfolk(3,'tree','mini:treehopper',17,50,'left',['Best gig I\'ve *ever* been asleep for.'],{name:'A FAN'}),zfolk(3,'cric','mini:cricket',10,53,'right','*Five* stars. I only had *three* on me.',{name:'THE CRITIC'}),
    zfolk(4,'nora','nora',7,63,'right',['The bees are doing a...'],{who:'nora'}),zfolk(4,'august','august',7,64,'right',['...*loop the loop*. They\'re doing a loop the loop.'],{who:'august'}),zfolk(4,'bee','mini:honeybee',12,64,'left','*Bzz*. (That\'s the good one.)',{name:'A BEE'}),
    zfolk(5,'joad','joad',14,76,'left',['...Yep.'],{who:'joad'}),zfolk(5,'stein','camel',7,75,'right','Steinbeck goes down on one *knee*. It takes him ages.',{who:null}),zfolk(5,'rax','rax',10,73,'left',['I was gonna say something *cool*. Hang on.'],{who:'rax'}),zfolk(5,'zara','zara',5,73,'right',['The sand\'s *singing*. It hasn\'t done that since my gran.'],{who:'zara'}),
    zfolk(6,'felix','felix',11,85,'down',['It\'s FIVE NOTES! And then it was *SIX!* I need a bigger *PIECE OF PAPER!*'],{who:'felix'}),zfolk(6,'deet','deet',7,90,'right',['Is that the *pillbug?* From the van? We had him *in the van!*'],{who:'deet'}),zfolk(6,'nella','nella',8,90,'left',['*You* had him in the van.'],{who:'nella'}),zfolk(6,'winks','winks',18,91,'down','She\'s fast asleep. There\'s a butterfly on her *nose*. It\'s got its colour back first.',{who:null}),
    zfolk(7,'a1','mini:weaver',7,97,'right','We\'re *fine*. We\'re all fine. We *checked*.',{name:'ANT'}),zfolk(7,'a2','mini:weaver',13,100,'left','That\'s Steve\'s *desk*. He\'s in space.',{name:'ANT'}),zfolk(7,'a3','mini:leafcutter',14,97,'left','He\'s got the same number of legs as *two* of us. Nearly.',{name:'ANT'}),
    zfolk(8,'pip','pip',11,109,'down',['KING! You\'re ROLLING! Mr Pettibone, he\'s *ROLLING!*'],{who:'pip'}),zfolk(8,'fern','nurse',7,110,'right',['Mind the ink. *I* know who\'ll be washing that.'],{who:'fern'}),zfolk(8,'pett','pettibone',19,111,'left',['One pillbug, five coins. ...Oh, go *on*, then.'],{who:'pettibone'}),
    zfolk(8,'jesse','jesse',18,114,'left',['Go on. I\'ve still got our *place*.','It\'s only the end of the *line*.'],{who:'jesse'}),
  ],
  triggers:[...ZN.map((z,i)=>({x:z.m[0]-(i===2?1:0),y:z.m[1],w:i===2?3:1,h:1,if:()=>!zOn(i)&&zN()===i,run:s=>zoneUp(s,i)})),
    {x:12,y:111,w:3,h:2,if:()=>Q('c14_dot')&&!H14.inky,run:async s=>{H14.inky=60;H14.trail=[];s.sfx('splash');s.burst('player','drop',18,{c:'#38387c',v:1.6});await s.wait(6);UI.toasts.length=0;s.toast('King is very inky');}},
    {x:9,y:115,w:8,h:1,if:()=>Q('c14_dot'),run:sign14}],
  onLoad(){Script.run(s=>this.onEnter(s));},
  async onEnter(s){for(let i=0;i<9;i++)bloomR[i]=zOn(i)?999:0;H14.inky=0;H14.trail=null;s.playAs('ch14_king');s.companion(null);
    if(Q('c14_roll')&&!flag('c14_rollin')){setFlag('c14_rollin');s.bars(true);s.music(null);await s.wait(50);await s.jump('player',2);await s.wait(30);await s.read('There\'s nobody else here. There\'s just a lot of *paper*, going downhill.');s.bars(false);await s.read('*Roll.*');}},
});
async function zoneUp(s,i){
  setFlag('c14_z'+i);bloomR[i]=1;s.sfx('bloom');s.shake(2,16);const Z=ZN[i];s.burst('player','star',22,{c:'#ffe890',v:2});s.burst('player','ring',2);World.refresh();
  if(i===0)s.music('hum');if(i===8)s.music('mosswick');
  const folk=World.ents.filter(e=>e.y>=Z.y0&&e.y<Z.y1&&e.id&&e.id.startsWith('z_'));
  for(let j=0;j<=Math.min(4,i);j++){note((i-Math.min(4,i)+j)%5,.8);const e=folk[j%Math.max(1,folk.length)];if(e){e.vz=2.6;e.z=.01;World.burst(e.px+8,e.py-10,'note',4,{c:['#ff90c0','#ffd860','#50d890','#60b0ff','#c080ff'][j]});}await s.wait(12);}
  for(const[y,x]of[[20,12],[32,11],[44,11],[56,14],[68,13],[80,13],[92,12],[104,13]].slice(i,i+1)){for(const d of[0,1,2])World.burst((x+d)*16+8,y*16+8,'leaf',7,{c:'#e04848',v:1.8});s.sfx('slash');s.sfx('web');}
  UI.toasts.length=0;s.toast(['The Hollow','The woods','The harbour','The High','The hives','The dunes','The city','The long grass','Mosswick'][i]+(i===8?' is home':pick([' is back',' has come up lovely',' is itself again'])));
  if(i===8){s.quest('c14_dot');const l=G.flags.c13_line;await s.jump('z_pip',3);await s.say('pip',['^I\'M STILL EIGHT!^','^NOTHING\'S WRONG!^ ^I JUST LIKE SHOUTING IT!^','^MY FAVOURITE ANIMAL IS A PILLBUG!^'][l]||'^HE\'S ROLLING! HE\'S ROLLING!^');}else G.quest='c14_roll';
}
async function afterQuiet(s){s.bars(true);s.music(null);s.quiet(false);await s.wait(20);await s.read('The Quiet doesn\'t fall over. It just isn\'t there. It\'s as if somebody had been standing in front of a *window*.');await s.wait(20);await s.read('Then, a very long way down, something small starts to *roll*.');s.heal();s.quest('c14_roll');s.playAs('ch14_king');await s.fadeOut(50,'#fff8e4');await s.wait(16);await s.warp('everywhere','start','down','white');}

// ══ THE DOTTED LINE ═══════════════════════════════════════════
const GUIDE=[[[.2,.16],[.2,.86]],[[.05,.18],[.19,.5],[.05,.86]],[[.33,.16],[.33,.86]],[[.46,.86],[.46,.16],[.6,.86],[.6,.16]],[[.87,.26],[.79,.16],[.71,.34],[.71,.7],[.8,.88],[.89,.72],[.89,.56],[.8,.56]]];
const N36='0123456789abcdefghijklmnopqrstuvwxyz',enc14=L=>L.map(([x,y])=>N36[clamp(Math.round(x*35),0,35)]+N36[clamp(Math.round(y*35),0,35)]).join('');
const DEFSIG=H14.defsig=GUIDE.map(enc14).join('0.');
const formBig=()=>once('formbig',()=>pxCanvas(240,216,p=>{p.rect(0,0,240,216,'#7c5c44');for(let y=0;y<216;y+=18)p.rect(0,y,240,1,'#6c4c38');p.rect(9,7,226,206,'#3c2c3440');p.rect(6,4,226,206,'#fbf8ec');p.rect(6,4,226,1,'#ffffff');p.rect(6,209,226,1,'#c8c0a4');badge(p,26,17,16,'#d84850','#fbf8ec','#d84850');txt(p,'FORM 1-A',44,11,'#383c68',BOLD,0,2);txt(p,'RETURN TO SENDER',226,14,'#8890b8',TINY,1);p.rect(12,30,214,1,'#383c68');p.rect(12,32,214,1,'#a8b0cc');
  ['OCCUPIED','NOT MOULDY','WITHDRAWN','THE SMALL ONE','USEFUL','PLEASANT','YES. SORRY.','ALL OF THEM'].forEach((l,i)=>{const x=14+(i&1)*108,y=37+(i>>1)*11;p.rect(x,y,8,8,'#383c68');p.rect(x+1,y+1,6,6,'#fbf8ec');p.line(x+1,y+3,x+3,y+6,'#d02838');p.line(x+3,y+6,x+9,y-2,'#d02838');txt(p,(i+1)+'. '+l,x+14,y+2,'#383c68',TINY,0);});
  p.rect(12,84,214,1,'#a8b0cc');txt(p,'RULER OF THE ITEM TO SIGN HERE',14,88,'#8890b8',TINY,0);p.rect(12,96,214,104,'#f4eed8');p.rect(12,96,214,1,'#d8d0b4');for(let x=18;x<222;x+=4)p.rect(x,180,2,1,'#383c68');txt(p,'X',16,172,'#d02838',BOLD);}));
Scenes.register('ch14_sign',{
  enter(){UI.toasts.length=0;this.x=40;this.y=300;this.vx=this.vy=0;this.a=0;this.ink=1;this.len=0;this.pts=[];this.stroke=null;this.f=0;this.stamp=0;this.done=0;},
  update(){this.f++;if(Test.fast){if(this.t>3)Scenes.pop({sig:DEFSIG});return;}if(this.done){this.done++;if(this.done===40){Sfx('stamp');Fx.shake(9,30);this.stamp=1;}if(this.stamp)this.stamp++;if(this.done>150)Scenes.pop({sig:this.sig});return;}
    let dx=0,dy=0;if(Input.held('left'))dx--;if(Input.held('right'))dx++;if(Input.held('up'))dy--;if(Input.held('down'))dy++;const d=Input.drag;if(d&&!d.done&&d.x!==undefined){const tx=(d.x===undefined?this.x:d.x)-this.x,ty=d.y-this.y,l=Math.hypot(tx,ty);if(l>10){dx=tx/l;dy=ty/l;}}
    const l=Math.hypot(dx,dy)||1;this.vx=(this.vx+dx/l*.42)*.9;this.vy=(this.vy+dy/l*.42)*.9;const ox=this.x,oy=this.y;this.x=clamp(this.x+this.vx,34,444);this.y=clamp(this.y+this.vy,204,390);const m=Math.hypot(this.x-ox,this.y-oy);this.a+=(this.x-ox+this.y-oy)*.09;if(m>.1){this.len+=m;if(this.f%14===0)Sfx('rustle',{v:.12});const q=this.pts[this.pts.length-1];if(!q||Math.hypot(q[0]-this.x,q[1]-this.y)>9)this.pts.push([this.x,this.y]);}
    if((Input.pressed('a')&&this.len>140)||this.x>436&&this.len>380||this.pts.length>165)this.finish();},
  finish(){this.done=1;this.sig=enc14(this.pts.map(([x,y])=>[(x-34)/410,(y-204)/186]));Sfx('ding');},
  draw(){X.save();X.scale(2,2);X.drawImage(formBig(),0,0);X.restore();
    X.save();X.globalAlpha=.32;X.strokeStyle='#7880a8';X.lineWidth=5;X.setLineDash([7,6]);for(const s of GUIDE){X.beginPath();s.forEach(([x,y],i)=>i?X.lineTo(34+x*410,204+y*186):X.moveTo(34+x*410,204+y*186));X.stroke();}X.restore();
    X.fillStyle='#28285c';for(let i=1;i<this.pts.length;i++){const[a,b]=this.pts[i-1],[c,d]=this.pts[i],n=Math.ceil(Math.hypot(c-a,d-b)/3);for(let j=0;j<=n;j++){const x=lerp(a,c,j/n),y=lerp(b,d,j/n),w=6+((i*7+j)%3);X.fillRect(Math.round((x-w/2)/2)*2,Math.round((y-w/2)/2)*2,w,w);}}
    if(!this.stamp)H14.rollKscale(X,this.x,this.y+10,this.a);
    if(this.stamp){const k=clamp(this.stamp/7,0,1),z=lerp(3.4,1,k);X.save();X.translate(250,290);X.rotate(-.12);X.scale(z,z);X.globalAlpha=k;X.strokeStyle='#d02838';X.lineWidth=6;X.strokeRect(-172,-40,344,80);X.lineWidth=2;X.strokeRect(-162,-31,324,62);H('DELIVERED',0,14,32,'#d02838','center');X.restore();}
    if(!this.done){if(this.len<20)TO('Roll him along the line. Any way you like.',GW/2,402,22,'#fff','center');UI.hint(GW-150,GH-12,'a','That\'ll do');}}});
H14.rollKscale=(g,x,y,a)=>{g.save();g.scale(2,2);H14.rollK(g,x/2,y/2,a,1.5);g.restore();};
async function sign14(s){
  if(!H14.inky&&!testing()){await s.read('The dotted line. He needs to be *inky* first.');await s.walk('player','u2');return;}
  s.bars(true);s.music(null);await s.wait(16);await s.read(['There\'s something under the line already, in *pencil*. Somebody did it for him, ages ago, in case.','The K\'s backwards.']);await s.fadeOut(14);s.bars(false);const p=Scenes.push('ch14_sign',{});await s.fadeIn(14);const r=await p;G.flags.c14_sig=(r&&r.sig&&r.sig.length>5)?r.sig:DEFSIG;memo.forEach((v,k)=>{if(String(k).startsWith('frame'))memo.delete(k);});await s.fadeOut(20,'#ffffff');
  s.playAs(null);s.quest('c14_survey');UI.toasts.length=0;s.rest('courtroom',12,31,'up');await s.warp('courtroom','mark','up','white');
}

// ══ DELIVERED ═════════════════════════════════════════════════
const party14=(s,n)=>{for(let i=0;i<n;i++)s.burst([6+rnd(0,13),rnd(7,13)],pick(['star','leaf','spark']),3,{c:pick(['#f8d048','#f06080','#70d0f8','#90e060','#ff90d0']),v:1.6});};
/** Somebody has been keeping your place since chapter twelve. */
async function queue14(s){
  s.sfx('ding');await s.wait(30);await s.read('A loudspeaker, a long way down the stairs. *"NOW SERVING NUMBER 419,000,001."*');await s.wait(30);s.sfx('step');await s.wait(8);s.sfx('step');await s.wait(8);s.sfx('step');s.sfx('door');s.spawn({id:'jq',sprite:'jesse',x:12,y:38,dir:'up',solid:false,noturn:true});World.refresh();await s.pan(12,33,10);await s.say('jesse','That\'s *us!* That\'s our *NUMBER!*');s.sfx('jar');
  await Promise.all([s.walk('jq',[12,17],{speed:6,ghost:true}).catch(()=>{}),s.pan(12,14,120)]);await s.emote('jq','!',30);s.face('player','down');s.face('jq','left');await s.wait(36);s.face('jq','right');await s.wait(36);s.face('jq','up');await s.say('jesse',['...There\'s a *tree* in here.','What did I *miss?*']);const c=await s.choose(null,'',['Not much.','He signed it.']);await s.wait(16);await s.say('jesse',c?'With *what?*':'Right.');if(c)await s.emote('roly','heart',40);await s.wait(16);await s.say('jesse','I\'ve got the *kettle*.');await s.walk('jq',[11,14],{speed:14,ghost:true}).catch(()=>{});s.face('jq','right');s.face('player','left');
  const f=G.flags.c12_f3,A=['Home','Jesse','I hadn\'t thought about it'][f];if(A){await s.pan(12,12,20);await s.say('ch14_kit','Oh! And this is *yours!* It came off your *collar!*');s.sfx('paper');await s.read(['It\'s your label. *"IF UNDELIVERED, RETURN TO:"*',`And then, in your writing: *"${A.toUpperCase()}."*`]);await s.wait(30);await s.say('jesse',['That\'s *easy*. It\'s just *down*.','...I\'d have to *sign* for you.','...*I* had.'][f]);await s.wait(50);}else await s.pan(12,12,20);
}
async function delivered14(s){
  s.bars(true);s.playAs(null);s.place('player',12,14,'up');s.music(null);s.spawn({id:'aud2',sprite:'auditor',x:14,y:12,dir:'down',noturn:true});s.spawn({id:'roly',sprite:'ch14_kingup',x:12,y:13,dir:'down',solid:false,noturn:true});World.snapCam&&World.snapCam();await s.pan(12,11,10);await s.wait(50);await aud(s,'IT IS SIGNED.');await s.wait(60);await s.emote('cmd','?',30);await s.say('cmd',['It\'s...','ENG. Read me what it says on the form.']);await s.say('eng','*"Delivered."*');await s.wait(70);await s.say('cmd','Read it *again*.');await s.wait(20);
  s.music('victory');s.shake(4,40);s.sfx('crowd');for(let i=0;i<8;i++){party14(s,3);for(const e of World.ents)if(rnd()<.35&&!e.z&&e.id!=='aud2'){e.vz=2+rnd();e.z=.01;}await s.wait(9);}await s.say('margo','^HE SIGNED IT! WITH HIS WHOLE BODY!^');
  await s.read('CMD gets a party popper out of his jacket. The label says *"FOR WHEN WE DELIVER ONE."* It is four hundred and nineteen million years old.');await s.wait(16);s.sfx('pop');s.burst('cmd','dust',6,{c:'#c8b8a0'});await s.wait(40);await s.read('It goes *pff*.');await s.say('nav',['It still *goes!*']);await s.wait(20);s.music('mother');await s.wait(20);
  await aud(s,'BEFORE YOU GO.');await s.wait(20);await aud(s,'WOULD YOU LIKE TO TAKE A SHORT *SURVEY*.');await s.choose(null,'',['Go on, then','Is it really short?']);s.sfx('paper');
  let c=await s.choose('auditor','QUESTION 1. WOULD YOU RECOMMEND THIS PLANET TO A FRIEND?',['They already live there','Yes. Bring a coat']);await aud(s,c?'"*A COAT*." THANK YOU.':'THAT IS CONVENIENT.');
  c=await s.choose('auditor','QUESTION 2. DID THE ITEM ARRIVE AS DESCRIBED?',['No. It\'s much better','It arrived as a mushroom']);await aud(s,c?'YES. THERE HAS BEEN SOME *SETTLING*.':'THERE IS NO BOX FOR *BETTER*. THIS OFFICE WILL DRAW ONE.');
  await s.emote('docc','sweat',40);c=await s.choose('auditor','QUESTION 3. WAS YOUR DRIVER POLITE?',['He waited with me','He wore sunglasses indoors']);await s.wait(20);await aud(s,c?'THAT IS NOT A CRIME. IT IS A *SHAME*.':'FOR HOW LONG.');if(!c){await s.wait(40);await s.say('ch14_doc','...Just until they woke up.');}await s.wait(20);
  c=await s.choose('auditor','QUESTION 4. HOW WAS THE END OF THE WORLD, FROM ONE TO FIVE?',['One','Loved the singing']);await aud(s,c?'...THIS OFFICE ALSO LIKED THE SINGING.':'THIS OFFICE WILL PASS THAT ON.');await aud(s,'ANY OTHER COMMENTS.');await s.emote('roly','note',50);await s.read('King has eaten the *corner* of it.');await s.wait(20);await aud(s,'NOTED.');await s.wait(40);
  await aud(s,'NOBODY HAS EVER GOT TO THE END OF THE SURVEY.');await s.wait(30);s.sfx('paper');await s.read('It doesn\'t put it in the briefcase. It folds it up, and puts it in its *top pocket*.');await s.wait(20);s.sfx('click');await s.wait(30);s.sfx('click');await aud(s,'PLEASE KEEP THE PEN.');await s.wait(40);
  await aud(s,'AND THIS. IT IS FOR THE DOOR.');s.sfx('paper');await s.read(['It\'s one of the slips. *"SORRY WE MISSED YOU."*','Somebody has crossed out the *"ED"*.']);await s.wait(60);
  await aud(s,'HAVE A NICE DAY.');await s.wait(60);await aud(s,'THAT IS NOT ON THE *FORM*.');await s.wait(20);await s.walk('aud2',[15,15],{speed:16}).catch(()=>{});await s.camBack(1);World.cam.follow=false;s.pan(12,30,200);await s.walk('aud2',[12,26],{speed:14}).catch(()=>{});await s.walk('aud2','d11',{speed:16,ghost:true}).catch(()=>{});s.despawn('aud2');s.sfx('door');s.music(null);await s.wait(80);note(0,.5);await s.wait(26);note(1,.5);await s.wait(26);note(2,.4);await s.wait(60);await s.read('It\'s only on the *stairs*, though. You\'re probably not meant to have heard.');await s.wait(30);
  await queue14(s);
  await s.say('ch14_kit',['Do we... Is that *home time?* Nobody\'s ever told me when it\'s home time.']);await s.wait(20);await s.say('ch14_doc',['What day is it? Down there?']);await s.wait(30);await s.say('nav',['It\'ll be about... *Tuesday*.']);await s.wait(70);s.despawn('roly');s.despawn('jq');setFlag('c14_surv');await tuesday14(s);
}

// ══ TUESDAY ═══════════════════════════════════════════════════
const TUE=()=>!!flag('c14_tue')&&!flag('gameDone'),SAID=()=>PARTY14.filter(p=>flag('c14_p_'+p[0])).length;
const PARTY14=[['tomi',[26,27]],['sal',[33,27]],['clyde',[30,28]],['iris',[27,30]],['elrey',[38,20]],['joad',[33,14]],['felix',[29,12]],['kit',[36,34]]];
defQuest('c14_home',{text:'Someone is standing on the Dept. step',map:'mosswick',at:'ch14_doc'});
defQuest('c14_museum',{text:()=>flag('c14_sign2')?'See the new exhibit, in your house':'Mr Pettibone is up a ladder',map:()=>flag('c14_sign2')?'museum':'mosswick',at:()=>flag('c14_sign2')?'ch14_fr':'ch14_pett'});
defQuest('c14_party',{text:()=>`Say cheerio to everybody (${SAID()} of ${PARTY14.length})`,map:'mosswick',at:()=>{const p=PARTY14.find(p=>!flag('c14_p_'+p[0]));return p?'ch14_'+p[0]:'ch14_winks';}});
defQuest('c14_winks',{text:'There\'s somebody on the bench. Quietly',map:'mosswick',at:'ch14_winks'});
defQuest('c14_hill',{text:()=>World.map&&World.map.id==='kinghill'?'Up to the top':'Jesse\'s waiting, with a jar',map:()=>World.map&&World.map.id==='kinghill'?'kinghill':'mosswick',at:()=>World.map&&World.map.id==='kinghill'?[12,13]:'ch14_jes'});
defQuest('c14_end',{text:'Go home',map:'mosswick',at:'green'});

// the second post: three letters come back
const LETTERS14=[
  {bg:'lab',who:'felix',to:'DR. FELIX OKAFOR, THE LAB',re:'*Re: "Dear ANYBODY," sent every night for thirty years*',body:['Hello.','','Sorry. We were *out*.'],from:'ENG (and everybody)'},
  {bg:'meadow',who:'pip',to:'PIP, MOSSWICK, THE LOUD HOUSE',re:'*Re: eleven questions*',body:['1. Yes.  2. No.  3. We *wish*.  4. Dusty.','5. Not since the ladder.  6. Yes.','8. Ask your *mum*.  9. No.  10. Purple.','11. That one is *secret*.   (Where is 7?)'],from:'THE MOON'},
  {bg:'ship',who:'ch12_ret',to:'THE MONARCH, EARTH, 1 OF 2',re:'*This is the STERN letter*',body:['We have been hit with a *beetle*.','','It was the best day we have had at work.','We would like to book it *again*.'],from:'RETURNS (L. and R.)'}];
Scenes.register('ch14_post',{
  enter(){this.i=0;this.f=0;},
  update(){this.f++;if(Test.fast){if(this.t>3)Scenes.pop({});return;}if(this.f===12)Sfx('paper');if(this.f>70&&(Input.pressed('a')||Input.tap)||this.f>720){Sfx('next');this.i++;this.f=0;if(this.i>=LETTERS14.length){this.i=LETTERS14.length-1;this.f=999;Scenes.pop({});}}},
  draw(){const L=LETTERS14[this.i],f=this.f;X.save();X.scale(1.45,1.45);X.translate(-70,0);Backdrop.draw(X,L.bg,UI.t);X.restore();
    const im=Chars.battler(L.who),k=ease.out(clamp(f/26,0,1)),bob=f>40?Math.round(Math.sin(f*.07)*1.5)*2:0;X.save();X.imageSmoothingEnabled=false;X.globalAlpha=k;X.fillStyle='rgba(20,20,50,.25)';X.beginPath();X.ellipse(370,246,64,12,0,0,7);X.fill();X.drawImage(im,370-128,248-320+66-bob+0,256,320);X.restore();
    const y=lerp(GH+30,186,ease.back(clamp((f-10)/26,0,1)));X.save();X.translate(0,Math.round(y));X.rotate(-.012);X.fillStyle='rgba(20,20,50,.35)';X.fillRect(34,8,420,250);cutRect(28,0,420,252,'#fbf6e4',5);X.fillStyle='#e0d6b8';X.fillRect(28,246,420,5);for(let i=0;i<14;i++){X.fillStyle=i%2?'#3c70d0':'#e04848';X.fillRect(34+i*29.2,5,18,6);}
      T('TO: '+L.to,48,34,16,'#8088a8');richLine(L.re,48,58,20,'#5a6088');X.fillStyle='#d8cfb0';X.fillRect(48,68,380,1);L.body.forEach((l,j)=>{const n=f-34-j*16;if(n>0){X.globalAlpha=clamp(n/12,0,1);richLine(l,48,98+j*26,26,'#2a2c50');X.globalAlpha=1;}});if(f>110)richLine('Yours, *'+L.from+'*',430,206,20,'#5a6088','right');
      X.save();X.translate(392,112);X.rotate(.2);X.strokeStyle='#c83040aa';X.lineWidth=2;X.strokeRect(-32,-14,64,28);H('TUES',0,5,12,'#c83040aa','center');X.restore();X.restore();
    if(f>70)UI.hint(GW-88,GH-16,'a','Next');}});
/** One line with *highlights*. */
function richLine(s,x,y,sz,col,al){const parts=s.split('*');if(al==='right')x-=textW(parts.join(''),sz);parts.forEach((p,i)=>{if(!p)return;T(p,x,y,sz,i%2?'#c83048':col);x+=textW(p,sz);});}

async function tuesday14(s){
  s.bars(true);s.music(null);s.companion(null);s.playAs(null);await s.fadeOut(40,'#fff8e4');await s.wait(20);setFlag('c14_tue');setFlag('c14_winksmoved');setFlag('noTravel',false);s.quest('c14_home');s.rest('mosswick',14,12,'up');s.music('mosswick');
  s.bars(false);const p=Scenes.push('ch14_post',{});await s.fadeIn(24,'#fff8e4');await p;await s.warp('mosswick',18,22,'up','white');
}
async function wakeUp14(s){setFlag('c14_woke');s.bars(true);await s.wait(20);await s.title(['TUESDAY','Mosswick. Sunny. Bit of a breeze.'],{hold:90});s.sfx('ding');await s.wait(20);await s.say('ch14_len',['*Mosswick!* All change! Twelve million of you, and I\'ve sold *one ticket!*'],{name:'LEN, THE BUS',pic:null});await s.read('The van only had the one stop on it. So here\'s *everybody*.');s.bars(false);}

// wrap somebody who already lives here: elsewhere, or with something else to say, for today only
function today(map,id,o){const m=MAPS[map];if(!m)return;for(const n of m.npcs)if(n.id===id){const was=n.if,t=n.talk;if(o.hide)n.if=()=>!(TUE()&&o.hide())&&cond(was);if(o.talk)n.talk=s=>TUE()&&(!o.when||o.when())?o.talk(s):t(s);}}
today('dept','marshall',{hide:()=>Q('c14_home'),talk:s=>s.say('ch14_doc',pick(['There are *four* chairs. I have sat in all of them.','I have a *drawer*. It has got my *socks* in it.','I live *here*. I have been going round telling the furniture.']))});
today('dept','fern',{hide:()=>Q('c14_home'),talk:s=>s.say('fern',pick(['He\'s asked where the *towels* live. Nine years. He\'s been using the *curtains*.','I\'ve put him on the rota for *bins*. He\'s written it on his hand.']))});
today('museum','pettibone',{hide:()=>Q('c14_museum')&&!flag('c14_sign2')||Q('c14_home'),talk:s=>s.say('pettibone',['It\'s the most popular signature in the *village*.','Nobody can *read* it.'])});
today('mosswick','pip',{hide:()=>!P('c14_party')&&!Q('c14_party'),talk:s=>s.say('pip',flag('c14_seven')?'I don\'t need it back. I\'m going to do *EIGHTS* now.':'I\'m not saying GOODBYE. I\'m saying it at *SCHOOL*. It\'s for HOMEWORK.')});

/** The sun, and what sits on people in it. */
defObj('ch14_winks',{w:2,h:1,size:[48,44],solid:true,label:'Look',art(){},draw(g,x,y,t){
  const im=once('winks14',()=>pxCanvas(48,40,p=>{const G1=R('#7c8296'),D=R('#4c5268'),S=R('#f0d4c4'),HR=R('#ccd0dc');
    p.rect(3,24,42,3,'#a86c3c');p.rect(3,24,42,1,'#d09858');p.rect(3,28,42,3,'#94582c');p.rect(3,28,42,1,'#c08448');p.rect(4,31,3,7,'#5a5e70');p.rect(41,31,3,7,'#5a5e70');p.rect(4,31,1,7,'#8a90a4');p.rect(41,31,1,7,'#8a90a4');
    p.poly([[13,16],[30,15],[31,25],[13,25]],G1[2]);p.poly([[13,16],[30,15],[30,18],[13,19]],G1[3]);p.rect(14,16,10,1,G1[4]);p.limb([[29,20],[36,17],[42,22]],3.2,2.4,D);p.limb([[29,22],[38,22]],2.6,2,D);p.rect(40,20,5,3,'#2a2834');p.rect(43,17,3,5,'#2a2834');p.rect(43,17,1,3,'#5c5a70');p.limb([[17,20],[22,22],[25,20]],2,1.6,G1);p.rect(24,18,3,3,S[3]);
    p.ell(9,18,6,5.6,HR[2]);p.ell(8,17,5,4,HR[3]);p.rect(4,20,3,7,HR[2]);p.rect(3,23,2,5,HR[1]);p.ell(11,18.5,4,4.4,S[3]);p.ell(10.6,17.6,3,3,S[4]);p.rect(9,13,5,2,HR[3]);p.rect(9,18,2,1,'#6a4048');p.rect(12,18,2,1,'#6a4048');p.rect(10,21,3,1,'#a83a54');p.set(12,20,S[2]);p.set(7,20,'#e8f0f8');p.outline('#241c30');p.rect(30,6,17,10,'#8a7a58');p.rect(31,7,15,8,'#fbf6e4');txt(p,'SHH',33,9,'#c83048',TINY,0);p.rect(38,16,1,8,'#8a5a30');}));
  y-=8;g.drawImage(im,x-8,y-27);const F=[[2,-15,0],[7,-20,1],[14,-13,2],[19,-12,3],[23,-11,4],[29,-9,1],[34,-12,0],[11,-8,3],[-2,-9,4]],C=[['#f08828','#ffc868'],['#5090f0','#b0d8ff'],['#f0d040','#fff4a0'],['#e868a8','#ffc0e0'],['#a070e8','#dcc4ff']];
  F.forEach(([a,b,c],i)=>{const n=t+i*47,air=(n%620)<70,lift=air?Math.sin((n%620)/70*Math.PI)*14:0,o=air?(n>>2)&1:((n>>4)%9<1?1:0),X0=Math.round(x+a+(air?Math.sin(n*.09)*7:0)),Y0=Math.round(y+b-lift);g.fillStyle='#2c1c2c';g.fillRect(X0,Y0-1,1,4);g.fillStyle=C[c][0];if(o){g.fillRect(X0-1,Y0-2,1,3);g.fillRect(X0+1,Y0-2,1,3);}else{g.fillRect(X0-3,Y0-2,3,2);g.fillRect(X0+1,Y0-2,3,2);g.fillRect(X0-2,Y0,2,2);g.fillRect(X0+1,Y0,2,2);g.fillStyle=C[c][1];g.fillRect(X0-2,Y0-2,1,1);g.fillRect(X0+2,Y0-2,1,1);}});
  drawBubble(g,x+6,y-34+Math.sin(t*.03)*1.5,'zzz',t);}});
/** Hung over the old lettering on the front of your house. Mr Pettibone kept the nails. */
defObj('ch14_banner',{w:4,h:1,size:[62,30],solid:false,art(){},draw(g,x,y,t){const im=once('ban14',()=>pxCanvas(60,24,p=>{for(let x0=0;x0<56;x0++){const b=Math.round(Math.sin(x0/55*Math.PI)*2);p.rect(2+x0,2+b,1,17,x0%14<1?'#e8dcbc':'#fffaf0');p.set(2+x0,2+b,'#d83c48');p.set(2+x0,18+b,'#d83c48');p.set(2+x0,17+b,'#e0d4b4');}txt(p,'FORMERLY',30,6,'#c83048',TINY,.5);txt(p,'ASLEEP',30,13,'#3450a0',TINY,.5);p.rect(1,1,2,2,'#f8d048');p.rect(57,1,2,2,'#f8d048');p.outline('#5a3a28');}));const k=H14.banT!==undefined?Math.min(1,(t-H14.banT)/40):1,sw=k<1?(1-k)*Math.sin(k*18)*.35:Math.sin(t*.02)*.012;g.save();g.translate(x+43,y-46);g.rotate(sw);g.drawImage(im,-30,-2);g.restore();}});
/** The other shoe. It's been to the Moon and through customs. */
defObj('ch14_shoe',{w:1,h:1,label:'Look',size:[22,16],art(p){const r=R('#d85048');p.ell(11,14,9,2,'#4c8a3c');p.poly([[18,13],[18,5],[13,4],[11,8],[4,10],[3,13]],r[2]);p.rect(14,4,4,2,r[4]);p.line(11,8,5,10,r[4]);p.rect(3,12,16,2,'#f4f0e8');p.rect(9,7,3,1,'#fff');p.rect(7,9,3,1,'#fff');p.rect(14,8,3,1,'#f8d048');p.rect(15,7,1,3,'#f8d048');p.rect(12,10,5,3,'#fffaf0');p.outline();}});
defObj('ch14_ladder',{w:1,h:1,size:[16,46],solid:true,text:'Mr Pettibone\'s ladder. One rung, five coins.',art(p){for(const x of[2,12]){p.rect(x,2,2,42,'#c08448');p.rect(x,2,1,42,'#e8b878');}for(let y=6;y<42;y+=6){p.rect(3,y,10,2,'#a86c3c');p.rect(3,y,10,1,'#d8a060');}p.outline('#4c2c18');}});

const say14=(id,sprite,x,y,dir,talk,o={})=>Object.assign({id:'ch14_'+id,sprite,x,y,dir,if:TUE,talk},o);
const bye=(k,f)=>async s=>{const first=!flag('c14_p_'+k);if(!Q('c14_party')&&!P('c14_party')){return f(s,-1);}await f(s,first?0:1);if(first){setFlag('c14_p_'+k);s.sfx('star');if(Q('c14_party')){UI.toasts.length=0;s.toast(`Cheerio said: ${SAID()} of ${PARTY14.length}`);if(SAID()>=PARTY14.length)await partyDone(s);else World.refresh();}}};
async function partyDone(s){await s.wait(20);await s.emote('player','!',20);await s.read('That\'s everybody. No. Hang on.');s.quest('c14_winks');await s.pan(32,24,40);await s.wait(60);await s.camBack(20);}
const only=(s,k,l)=>s.say(k,l);
if(MAPS.mosswick)extendMap('mosswick',{
  enter:{if:()=>flag('c14_tue')&&!flag('c14_woke'),run:wakeUp14},
  objects:[['ch14_winks',31,24,{if:TUE,id:'ch14_winks',talk:winks14}],['ch14_banner',47,17,{if:'c14_sign2',z:40}],['ch14_ladder',46,19,{if:()=>TUE()&&!flag('c14_sign2')}],['ch14_shoe',30,32,{if:()=>TUE()||flag('gameDone'),text:['The *left* one. Somebody\'s put it next to the right one, so they\'re a *pair* again.','There\'s a card in the window. *"TO LET. SUIT SPIDER."*']}],['ch13_dan',54,19,{k:0,solid:false,if:()=>flag('c13_planted')&&(TUE()||flag('gameDone')),text:'A dandelion, by Jesse\'s step. You planted one *just here*. It was a different here.'}],
    ['balloon',24,27,{if:TUE}],['balloon',34,25,{if:TUE}],['party_food',29,27,{if:()=>TUE()&&!!OBJ.party_food}]].filter(o=>OBJ[o[0]]),
  npcs:[
    say14('doc','doctor',14,10,'up',home14,{if:()=>TUE()&&Q('c14_home')}),
    say14('pett','pettibone',47,20,'up',sign14b,{if:()=>TUE()&&!flag('c14_sign2')&&Rch('c14_museum'),noturn:true}),
    say14('tomi','tomi',26,27,'left',bye('tomi',async(s,n)=>{if(n)return s.say('tomi',n<0?'I\'m *busy*. I\'m cutting something out.':'It\'s in the handbook now. Page two. *How to Hum*.');await s.say('tomi',['I\'ve made him a *badge*.','It says HUMMING. It\'s a crisp packet. I\'ve only got the one *crisp packet*.']);await s.read('It\'s bigger than he is. King looks *extremely* pleased.');s.face('ch14_margo','player');await s.say('margo','^THAT WAS MY SANDWICH, YOU KNOW! AT THE HEARING!^');await s.wait(16);await s.say('margo','I\'d only had *one bite*.');})),
    say14('margo','margo',25,27,'right',async s=>{if(!flag('c14_p_tomi'))return MAPS.mosswick.npcs.find(n=>n.id==='ch14_tomi').talk(s);await s.say('margo','I\'ve lost my voice.');await s.wait(30);await s.say('margo','^NO! FOUND IT!^');}),
    say14('sal','sal',33,27,'left',bye('sal',async(s,n)=>{if(n)return s.say('sal','Just *Sal*. I\'ve had the towels done.');await s.say('sal',['I\'ve packed it in. The *king* thing. It\'s just *Sal* now.','What does *he* go by?']);await s.choose(null,'',['King.','King of the Bugs.']);await s.wait(20);await s.say('sal','Just... *King*. No number.');await s.wait(30);await s.say('sal','That\'s *classy*, that is.');s.face('ch14_sal','down');await s.wait(20);await s.read('He bows. His knees go. He stays down there a bit, so it looks as if he *meant* it.');})),
    say14('clyde','clyde',30,28,'down',bye('clyde',async(s,n)=>{if(n)return s.say('clyde','Second honeymoon. I\'ve packed a *net*.');await s.say('clyde',['We\'re off on our second honeymoon. I\'ll drop you a line.']);s.face('ch14_barb','player');await s.say('barb',['He writes in *capitals*. It\'s like getting a letter from a *boat*.']);await s.wait(20);await s.say('clyde','...DEAR ALL.');})),
    say14('barb','barb',31,28,'down',async s=>s.say('barb','I\'ve packed him a *sock*. He\'ll find it in about a week.')),
    say14('iris','iris',27,30,'right',bye('iris',async(s,n)=>{if(n)return s.say('iris','They say *see you Thursday*.');await s.say('iris',['The mushrooms think goodbye\'s a bit *dramatic*. You\'re only two fields away.']);await s.wait(16);s.face('ch14_pig','player');await s.say('pig','One has brought you a *truffle*.');await s.wait(50);await s.say('pig','One *had* brought you a truffle.');})),
    say14('pig','pig',28,30,'left',async s=>s.say('pig','One regrets nothing. It was *superb*.')),
    say14('elrey','elrey',38,20,'left',bye('elrey',async(s,n)=>{if(n)return s.say('elrey','EL REY IS NOT *GOING*. HE IS LEAVING *DRAMATICALLY*, IN A MINUTE.');await s.say('elrey',['EL REY HAS PAID FOR THE *WINDOWS*.','ALL ELEVEN.']);await s.wait(20);await s.say('elrey',['EL REY HAS SOMETHING IN HIS *EYE*. IT IS AN *ONION*.']);await s.wait(30);await s.read('There isn\'t an onion for a mile in any direction.');})),
    say14('joad','joad',33,14,'down',bye('joad',async(s,n)=>{if(n)return s.say('joad','*Lent*.');await s.say('joad','Got you somethin\'.');await s.wait(30);await s.read('It\'s the *good shovel*.');await s.wait(30);await s.say('joad',['*Lent*.']);await s.wait(20);s.face('ch14_rax','player');await s.say('rax','We did you a mixtape! It\'s two songs! One\'s the antlion *snoring!*');s.face('ch14_zara','player');await s.say('zara','That\'s the good one.');})),
    say14('stein','camel',34,14,'down',async s=>{s.sfx('chomp');await s.read(['Steinbeck looks at you for a long, long time.','He\'s eaten your *sleeve*.']);},{noturn:true}),
    say14('rax','rax',36,14,'left',s=>s.say('rax','Side B\'s just *wind*. It\'s really good wind.')),say14('zara','zara',37,14,'left',s=>s.say('zara','Sand gets in *everything*. Give it a year, you\'ll find some and think of us.')),
    say14('felix','felix',29,12,'down',bye('felix',async(s,n)=>{if(n)return s.say('felix','I\'m writing *back!* I\'ve got as far as *"Hello"!* It\'s going really WELL!');await s.say('felix',['They wrote *BACK!*','*"Hello. Sorry. We were out."* I\'ve had it *LAMINATED!*']);await s.wait(16);await s.say('felix','I\'ve had the *laminator* laminated.');await s.wait(16);s.face('ch14_deet','player');s.face('ch14_nella','player');await s.say('deet','We\'re openin\' a hotel. For *bugs*. There\'s a mint on every pillow.');await s.say('nella','They\'re leafcutters, Deet. They ate the *pillow*.');})),
    say14('deet','deet',30,12,'down',s=>s.say('deet','No nets. It\'s on the *sign*. Nella did the sign.')),say14('nella','nella',31,12,'down',s=>s.say('nella','He irons the *mints*.')),
    say14('kit','ch12_kit',36,34,'up',bye('kit',async(s,n)=>{if(n)return s.say('ch14_kit',n<0?'I\'m *waiting*. I\'m really good at it. I went to a *school*.':'Window *Two!* You have to come and *queue* at me!');await s.say('ch14_kit','They\'ve given me *WINDOW TWO!* It hasn\'t got a window! It\'s just a *TWO!*');await s.wait(16);s.face('ch14_cmd','player');await s.say('cmd',['We have to go. We are four hundred and nineteen million years *behind*.','Your parcel is marked *DELIVERED*. You will have to look after it now.']);await s.choose(null,'',['The King?','The planet?']);await s.say('cmd','There are no *returns*.');await s.wait(20);s.face('ch14_eng','player');await s.say('eng',['I made you a *blue thing*.']);await s.wait(40);await s.say('eng','You *can* touch this one.');})),
    say14('cmd','alien_cmd',37,34,'up',s=>s.say('cmd','He filed a *change of address*. We looked it up. It is only the *second* one we have ever had.')),say14('nav','alien_nav',38,34,'up',s=>s.say('nav','Is that duck going to *move?* It\'s on the ship. It\'s on the *handle*.')),say14('eng','alien_eng',39,34,'up',s=>s.say('eng','It doesn\'t *do* anything. It\'s just blue.')),
    say14('jes','jesse',55,20,'left',async s=>jesse14(s)),
  ]});
// her bench is facing the other way. Just for today, somebody has turned it round
if(MAPS.mosswick)for(const o of MAPS.mosswick.objects)if(o[0]==='bench'&&o[1]===31&&o[2]===24){const q=o[3]=o[3]||{},was=q.if;q.if=()=>!TUE()&&cond(was);}
// c14_winksmoved: she's asleep on the green, so the bed on floor forty is empty for the day
if(MAPS.swattop){const m=MAPS.swattop,b=m.objects.find(o=>o[0]==='ch09_bed'),W=()=>!!flag('c14_winksmoved');if(b){const q=b[3]=b[3]||{},was=q.if;q.if=()=>!W()&&cond(was);m.objects.push(['ch09_bed',b[1],b[2],{if:W,label:'Look',text:['The bed\'s empty. It\'s been *made*. There\'s a note on the pillow.','*"GONE TO SIT DOWN. DO NOT WAIT UP. C.W."*']}]);const f=m.drawOver;if(f)m.drawOver=function(...a){const k=G.flags.c9_tucked;if(W())G.flags.c9_tucked=0;try{f.apply(this,a);}finally{G.flags.c9_tucked=k;}};}}
if(MAPS.museum)extendMap('museum',{objects:[['ch14_easel',3,9,{if:'c14_sign2',id:'ch14_fr',talk:frame14}]]});

async function home14(s){
  s.bars(true);const D='ch14_doc';await s.walk('player',[14,11],{speed:12}).catch(()=>{});s.face('player','up');await s.wait(10);s.face(D,'down');await s.say(D,['Ah. I was just... I have been standing here since *six*.']);await s.wait(16);await s.say(D,['There is a form. *CHANGE OF ADDRESS*. It wants to know where I *live*.']);const c=await s.choose(D,'I have got as far as *"The"*.',['Where do you live?','Have you tried the door?']);await s.wait(16);await s.say(D,c?'I have got a key. It is for *work*.':['I have a desk, in a queue, in a room with no *sky*. I have been there twice since the ferns.']);
  await s.wait(20);s.sfx('door');s.spawn({id:'fernx',sprite:'nurse',x:13,y:9,dir:'down',solid:false});await s.walk('fernx','d1',{speed:12,ghost:true});s.face('fernx','right');s.face(D,'left');await s.say('fern','There\'s a *draught*. Are you in or out?');await s.wait(40);await s.say(D,'It is asking me for an *address*. Seven letters.');await s.wait(40);await s.read('Fern looks at the form. She looks at him. She looks at his *suitcase*, which is a biscuit tin.');await s.wait(16);await s.say('fern','Four.');await s.wait(80);
  s.face(D,'down');s.sfx('rustle');await s.wait(24);s.sfx('rustle');await s.wait(40);await s.read(['He writes it very slowly. *HOME*.','Then the form gets wet, and you can\'t read it any more.']);await s.wait(20);
  s.sfx('rustle');s.spawn({id:'kitx',sprite:'ch12_kit',x:19,y:11,dir:'left',solid:false});await s.walk('kitx','l3',{speed:7,ghost:true});await s.say('ch14_kit','It\'s all right! I\'ve got *another!* I brought a *box!*');await s.wait(16);s.face('kitx','up');await s.say('ch14_kit','Are you a *real* doctor?');s.face(D,'right');await s.say(D,'It\'s on the *mug*.');await s.wait(30);s.face(D,'left');await s.say('fern',['There\'s a fourth chair. I\'d put the *coats* on it.']);await s.wait(50);await s.say('fern','I\'ve moved the coats.');await s.wait(50);await s.walk('fernx','u1',{speed:14,ghost:true});s.despawn('fernx');s.sfx('door');await s.wait(30);
  s.face(D,'up');await s.read('He puts his sunglasses on, to go indoors.');await s.wait(40);await s.read('He takes them *off* again.');await s.walk(D,'u1',{speed:20,ghost:true});s.sfx('door');s.hide(D);await s.wait(40);await s.read('You can hear him, through the door. He\'s asking where the *towels* live.');s.despawn('kitx');s.bars(false);s.quest('c14_museum');World.refresh();
}
async function sign14b(s){
  if(!Q('c14_museum'))return s.say('pettibone','I\'m up a *ladder*. ...I\'m about to be up a ladder.');s.bars(true);s.face('ch14_pett','player');await s.say('pettibone',['I\'m finished, you know. Nobody pays five coins to look at somebody who\'s *up*.']);const c=await s.choose('pettibone','Fifteen years I\'ve sold that nap.',['I could lie down again.','What about the gift shop?']);await s.wait(16);await s.say('pettibone',c?'It was one *spoon*.':'Don\'t you *dare*.');await s.wait(30);await s.say('pettibone',['So I\'ve had a think. And I\'ve had a *bed sheet*.']);s.face('ch14_pett','up');await s.pan(48,16,24);await s.wait(16);setFlag('c14_sign2');H14.banT=World.t;World.refresh();const e=s.ent('ch14_pett')||s.spawn({id:'ch14_pett',sprite:'pettibone',x:47,y:20,dir:'up'});s.sfx('whoosh');await s.wait(40);s.sfx('timing_good');s.burst([48,16],'leaf',16,{c:'#f8d048',v:1.6});await s.wait(50);await s.camBack(20);
  await s.say('pettibone',['There\'s a new *exhibit*. No flash. No leaning. It\'s five coins.']);await s.wait(30);await s.emote('player','...',40);await s.say('pettibone','...It\'s free. *Today*.');await s.walk('ch14_pett',[48,19],{speed:12,ghost:true}).catch(()=>{});s.sfx('door');s.despawn('ch14_pett');s.bars(false);World.refresh();
}
async function frame14(s){
  if(!Q('c14_museum'))return s.read(['*FORM 1-A. THE ORIGINAL.* Signed by the King, in person, with all of his person.','Underneath: *"PLEASE STOP ASKING WHAT IT SAYS."*']);s.bars(true);s.face('player','up');await s.wait(16);await screen(s,'ch14_frameview');await s.read('It\'s in the good frame. The *spoon* used to be in that.');await s.say('pettibone',['Nobody can *read* it.','I\'ve had eleven people in. Three of them *cried*, and one asked if it was a map.']);const e=s.spawn({id:'roly',sprite:'ch14_king',x:World.player.x+1,y:World.player.y+1,dir:'left',solid:false});s.sfx('hop');await s.jump('roly',2);await s.wait(20);await s.read('King looks at it. He tips his head one way. He tips it the *other* way.');await s.wait(40);await s.emote('roly','heart',50);await s.say('pettibone','He says the *K\'s* wrong.');await s.wait(20);s.despawn('roly');s.quest('c14_party');World.refresh();await s.read('It\'s noisy out there. They\'re all leaving, and nobody\'s *going*.');
}
Scenes.register('ch14_frameview',{enter(){this.im=null;},update(){if(Test.fast&&this.t>3||this.t>40&&(Input.pressed('a')||Input.tap)||this.t>420)Scenes.pop({});},draw(){X.fillStyle='#8c3c34';X.fillRect(0,0,GW,GH);for(let i=0;i<16;i++){X.fillStyle=i%2?'#84342e':'#944238';X.fillRect(i*30,0,30,GH);}X.fillStyle='rgba(255,230,160,.12)';for(const w of[300,220,140]){X.beginPath();X.moveTo(GW/2,-40);X.lineTo(GW/2-w,GH);X.lineTo(GW/2+w,GH);X.fill();}
  X.fillStyle='rgba(30,8,8,.4)';X.fillRect(52,68,392,268);cutRect(44,56,392,268,'#8c6014',6);cutRect(48,60,384,260,'#e0b050',5);cutRect(56,68,368,244,'#a87420',3);X.fillStyle='#fbf8ec';X.fillRect(62,74,356,232);H('FORM 1-A',80,104,14,'#383c68');T('THE KING, HIS MARK',400,104,16,'#8890b8','right');X.fillStyle='#a8b0cc';X.fillRect(80,114,320,1);
  const a=sigPts(),n=Math.floor(clamp(this.t/70,0,1)*a.length);X.fillStyle='#28285c';for(let i=1;i<n;i++){if(!a[i][2])continue;const x0=92+a[i-1][0]*290,y0=128+a[i-1][1]*140,x1=92+a[i][0]*290,y1=128+a[i][1]*140,m=Math.ceil(Math.hypot(x1-x0,y1-y0)/3);for(let j=0;j<=m;j++)X.fillRect(Math.round(lerp(x0,x1,j/m)/2)*2-3,Math.round(lerp(y0,y1,j/m)/2)*2-3,6,6);}
  if(this.t>84){const k=clamp((this.t-84)/7,0,1);X.save();X.translate(330,270);X.rotate(-.14);X.scale(2-k,2-k);X.globalAlpha=k;X.strokeStyle='#d02838';X.lineWidth=3;X.strokeRect(-74,-17,148,34);H('DELIVERED',0,7,14,'#d02838','center');X.restore();}
  cutRect(150,344,180,40,'#e0b050',4);T('NO LEANING',GW/2,370,20,'#5a3a10','center');if(this.t>60)UI.hint(GW-110,GH-14,'a','Lovely');}});

async function winks14(s){
  if(!Q('c14_winks')){await s.emote('player','...',20);return s.read(flag('c14_seven')||P('c14_winks')?'Still asleep. There\'s a *tenth* one now.':['Cordelia Winks, asleep on a bench, in the sun. She\'s got *nine butterflies* on her.','There\'s a sign. *"SHH."* Everybody has signed it.']);}
  s.bars(true);s.music(null);await s.walk('player',[30,25],{speed:16}).catch(()=>{});s.face('player','right');await s.read(['Cordelia Winks. She used to sell *quiet*. Now she\'s just having some.','You count *nine* butterflies.']);const c=await s.choose(null,'',['Sit down for a minute.','Tuck the sign in.']);if(!c){await s.wait(150);}else{s.sfx('rustle');await s.wait(50);}
  await s.say('winks','...cancel my *four o\'clock*...');await s.wait(80);await s.say('winks','...cancel all the *clocks*...');await s.wait(80);const p=World.player;
  s.spawn({id:'pipx',sprite:'pip',x:27,y:26,dir:'right',solid:false});await s.walk('pipx',[p.x-1,p.y],{speed:22,ghost:true}).catch(()=>{});s.face('pipx','player');s.face('player','pipx');await s.say('pip','(...hello...)',{name:'PIP, WHISPERING'});await s.wait(40);await s.read('You didn\'t know Pip *could*.');await s.say('pip',['(...I\'ve got you something. I\'ve been *saving* it...)'],{name:'PIP, WHISPERING'});await s.wait(20);await s.read('Pip puts nothing at all in your hand, and closes your fingers round it.');await s.wait(40);await s.say('pip','(...it\'s *seven*...)',{name:'PIP, WHISPERING'});await s.wait(16);s.sfx('item');s.burst('player','star',14,{c:'#f8d048'});setFlag('c14_seven');await s.title(['7'],{hold:60});await s.say('pip','(...don\'t use it all at *once*...)',{name:'PIP, WHISPERING'});await s.wait(16);await s.walk('pipx','l4',{speed:16,ghost:true});s.despawn('pipx');await s.wait(30);s.bars(false);s.quest('c14_hill');World.refresh();s.mapMusic();
}
async function jesse14(s){
  if(!Q('c14_hill'))return s.say('jesse',flag('c14_woke')?['Go and do your *rounds*. I\'m looking for something.','It\'s in here somewhere. It\'s got a *lid*.']:'Morning.');s.bars(true);s.face('ch14_jes','player');await s.say('jesse','Found it.');s.sfx('jar');await s.wait(16);await s.read(['It\'s a jam jar. There are *holes* in the lid.','The label\'s half gone. It says *"-ING"*.']);await s.wait(24);
  s.sfx('rustle');await s.wait(20);s.sfx('rustle');await s.read('Jesse goes through every pocket they\'ve got. A paper *number 32*, on a loop of string. That goes round their neck.');await s.wait(16);s.sfx('paper');await s.read('Then a corner of a label, gone soft. There\'s a *K* on it. It\'s backwards.');await s.wait(30);s.sfx('timing_good');await s.wait(30);await s.say('jesse','Still *fits*.');await s.wait(30);const c=await s.choose('jesse','You doing anything?',['No.','It\'s Tuesday.']);await s.say('jesse',c?'*Good*. Nobody ever does anything on a Tuesday.':'*Good*.');await s.say('jesse','Hill?');await s.choose(null,'',['Hill.','Same hill?']);await s.wait(16);await s.fadeOut(40);s.bars(false);await s.warp('kinghill','start','up','fade');
}

// ══ THE HILL ══════════════════════════════════════════════════
defObj('ch14_kettle',{w:1,h:1,size:[24,24],solid:false,text:'A very good kettle. It\'s been to the *Moon*.',art(p){const B=R('#d84850');p.line(4,11,2,7,B[1]);p.line(5,12,3,7,B[3]);p.line(4,12,2,8,B[2]);p.rect(1,6,3,1,B[4]);p.poly([[7,9],[16,9],[19,18],[4,18]],B[2]);p.poly([[7,9],[11,9],[9,18],[4,18]],B[3]);p.rect(15,10,2,8,B[1]);p.rect(8,10,1,5,B[4]);p.rect(4,18,15,1,B[0]);p.rect(8,7,7,2,B[3]);p.rect(8,7,7,1,B[4]);p.rect(10,5,3,2,'#e8b040');p.line(17,9,19,6,'#383c58');p.line(19,6,16,3,'#383c58');p.line(16,3,7,3,'#383c58');p.line(7,3,6,7,'#383c58');p.outline('#241c30');}});
// a jam jar with a hole-punched lid. You can see through it, so he shows
defObj('ch14_jar',{w:1,h:1,size:[34,30],solid:false,art(){},draw(g,x,y){const im=once('jar14',()=>pxCanvas(34,28,p=>{p.ell(27,24,5,2.6,'#8a6a20');p.ell(27,23,5,2.6,'#d8a838');p.ell(27,22.6,4,1.8,'#f4d478');for(const[a,b]of[[25,22],[28,22],[27,24],[30,23]])p.set(a,b,'#6a4c18');p.outline('#3a2a18');}));
  const gl=once('jarg14',()=>pxCanvas(24,28,p=>{const C='#e8fbff';for(const[a,b,c,d]of[[4,3,15,1],[3,4,1,2],[19,4,1,2],[5,6,13,1],[2,9,1,14],[20,9,1,14],[4,25,15,1],[3,7,1,2],[19,7,1,2],[3,23,1,2],[19,23,1,2]])p.rect(a,b,c,d,C);p.rect(5,9,2,13,'#ffffff');p.rect(17,10,1,12,'#a8dce8');p.rect(8,9,1,5,'#d8f4fc');p.rect(8,17,10,6,'#fbf6e4');p.rect(8,17,10,1,'#fffef4');p.rect(8,22,10,1,'#d8ccb0');p.set(8,17,'#a8dce8');p.set(8,18,'#d8ccb0');p.rect(4,17,15,6,'#fbf6e4');p.rect(4,17,15,1,'#fffef4');p.rect(4,22,15,1,'#d8ccb0');p.rect(8,17,1,6,'#d8ccb0');for(const[a,b]of[[7,18],[7,19],[7,20],[7,21],[5,18],[6,19],[6,20],[5,21]])p.set(a,b,'#c83048');txt(p,'ING',10,18,'#c83048',TINY,0);}));
  g.globalAlpha=.3;g.fillStyle='#c8f0ff';g.fillRect(x+1,y-19,17,17);g.globalAlpha=1;g.drawImage(im,x-4,y-25);g.drawImage(gl,x-2,y-26);}});
defObj('ch14_easel',{w:3,h:1,size:[56,60],solid:true,label:'Look',art(){},draw(g,x,y,t){const im=once('easel'+(G.flags.c14_sig||'').length,()=>pxCanvas(56,58,p=>{const W=R('#a86c3c');p.line(14,30,8,55,W[2]);p.line(15,30,9,55,W[1]);p.line(41,30,47,55,W[2]);p.line(42,30,48,55,W[1]);p.rect(6,42,44,3,W[3]);p.rect(6,44,44,1,W[1]);plate(p,4,4,48,38,BR);p.rect(7,7,42,32,'#8c6820');p.rect(8,8,40,30,'#fbf8ec');txt(p,'FORM 1-A',10,10,'#383c68',TINY,0);p.rect(10,16,36,1,'#a8b0cc');drawSig(p,12,18,32,16,'#28285c');p.outline('#3a2418');}));g.drawImage(im,x-4,y-42);}});
const hillBack=()=>once('hill14',()=>pxCanvas(416,250,p=>{const C=['#1c2458','#2c3078','#4c3c90','#7c4c9c','#b45c98','#e87c84','#f8a878','#fcd098'];for(let y=0;y<200;y++){const u=y/196*(C.length-1),i=Math.min(C.length-2,Math.floor(u)),f=u-i;for(let x=0;x<416;x++){const b=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5][(y&3)*4+(x&3)]/16;p.set(x,y,f>b?C[i+1]:C[i]);}}
  for(let i=0;i<120;i++){const x=Math.floor(hash2(i,3)*416),y=Math.floor(hash2(i,4)**1.6*110);p.set(x,y,i%4?'#c8c8f8':'#ffffff');if(i%17===0){p.set(x-1,y,'#a8a8e8');p.set(x+1,y,'#a8a8e8');p.set(x,y-1,'#a8a8e8');p.set(x,y+1,'#a8a8e8');}}
  p.ell(330,46,13,13,'#fff4d0');p.ell(328,44,11,11,'#fffcf0');p.ell(333,50,3,2.4,'#ecdcb0');p.ell(324,42,2,2,'#ecdcb0');p.ell(335,40,1.6,1.6,'#ecdcb0');p.rect(323,57,4,1,'#8088a8');p.rect(324,55,2,2,'#c8d0e0');
  for(const[x,y,w]of[[60,112,60],[130,98,44],[286,120,70],[366,104,50],[20,132,40],[210,136,50]]){for(let i=0;i<w;i+=4){const h=3+Math.sin(i/w*Math.PI)*5;p.ell(x+i-w/2,y,5,h*.7,'#f8b0a0');p.ell(x+i-w/2,y-1,4,h*.45,'#ffd8b8');}}
  for(let x=0;x<416;x++){const h=150+Math.sin(x*.022)*10+Math.sin(x*.05+1)*4;p.rect(x,h,1,100,'#4c4488');p.set(x,h,'#a870a8');}for(let x=0;x<416;x++){const h=166+Math.sin(x*.017+2)*8+Math.sin(x*.061)*3+(vnoise(x/3,1,5)*4);p.rect(x,h,1,90,'#343870');}
  for(let x=0;x<416;x++){const h=186+Math.sin(x*.02+4)*5;p.rect(x,h,1,70,'#283460');}
  const hs=[[18,190,20,'#6c3850'],[48,186,16,'#38507c'],[76,192,22,'#704848'],[108,188,17,'#446070'],[300,188,18,'#6c3850'],[330,192,22,'#5c5038'],[364,186,16,'#38507c'],[390,190,18,'#704848']];for(const[x,y,w,c]of hs){p.rect(x,y,w,14,'#2c2c58');p.poly([[x-2,y+1],[x+w/2,y-10],[x+w+2,y+1]],c);p.line(x-2,y,x+w/2,y-10,'#c08098');}
  p.rect(134,172,9,30,'#2c2c58');p.poly([[132,173],[138,158],[145,173]],'#38507c');p.rect(284,176,3,26,'#2c2c58');for(let i=0;i<30;i++){const x=(i*29)%416;p.ell(x,204+hash2(i,8)*4,7,6,'#203058');}}));
const WIN14=[[23,195],[31,195],[53,191],[82,197],[91,197],[114,193],[136,177],[305,193],[312,193],[336,197],[345,197],[369,191],[396,195],[402,195]];
defMap('kinghill',{name:'THE HILL',theme:'meadow',music:null,light:'#c8b4e0',bg:'night',voidColor:'#1c2458',nohatch:true,norun:true,nocompanion:true,lantern:1,start:[13,20],startDir:'up',gates:{start:[13,20]},rows:ROWS14.hill,
  drawUnder(g,cx,cy,t){const top=x=>186+Math.pow((x-208)/208,2)*64;cx=cx===undefined?World.cam.x:cx;cy=cy===undefined?World.cam.y:cy;t=World.t;g.save();g.beginPath();g.moveTo(-20,-40);for(let x=-20;x<=440;x+=2)g.lineTo(x,Math.round(top(x)-(((x*7)%11)<4?2:0)));g.lineTo(440,-40);g.closePath();g.clip();const ox=Math.round(cx*.45-40),oy=Math.round(cy*.3-22);g.fillStyle='#1c2458';g.fillRect(cx-4,cy-4,VW+8,VH+8);g.drawImage(hillBack(),ox,oy);
    const n=H14.lit||0;WIN14.forEach(([x,y],i)=>{if(i>=n)return;const f=H14.wave?(Math.sin(t*.3+i)>0):1;g.globalAlpha=.28;g.fillStyle='#ffd070';g.fillRect(ox+x-2,oy+y-2,8,8);g.globalAlpha=1;g.fillStyle=f?'#fff0a8':'#e8a050';g.fillRect(ox+x,oy+y,4,4);});g.restore();
    g.fillStyle='#b8d878';for(let x=0;x<416;x+=2){const y=Math.round(top(x)-(((x*7)%11)<4?2:0));g.fillRect(x,y,2,1);}g.fillStyle='rgba(30,40,70,.18)';for(let x=0;x<416;x+=2)g.fillRect(x,Math.round(top(x))+1,2,2);},
  drawOver(g,cx,cy,t){const n=H14.fly||0;for(let i=0;i<n;i++){const a=t*.011*(1+i%3*.3)+i*2.4,x=208+Math.cos(a)*(22+i*7)+Math.sin(t*.02+i)*8,y=200+Math.sin(a*1.3)*(14+i*3)-(i%4)*12,b=.5+.5*Math.sin(t*.06+i*1.7);g.globalAlpha=.16*b;g.fillStyle='#fff0a0';g.beginPath();g.arc(x,y,8,0,7);g.fill();g.globalAlpha=.3*b;g.beginPath();g.arc(x,y,4,0,7);g.fill();g.globalAlpha=.35+.65*b;g.fillStyle='#fffbd0';g.fillRect(Math.round(x)-1,Math.round(y)-1,2,2);g.globalAlpha=1;}},
  objects:[['stump',15,12,{text:'A good stump. It\'s the right height for *important* things.'}],['ch11_blanket',12,14,{}],['ch14_kettle',11,13,{}],['ch14_jar',13,12,{z:3,if:()=>!!H14.jar}],['tulip',8,15,{}],['tulip',19,15,{}],['flowerbed',5,17,{}],['ch13_dan',20,16,{k:0,text:'A dandelion. It got here before you did.'}]].filter(o=>OBJ[o[0]]),
  triggers:[{x:9,y:13,w:9,h:4,if:()=>!flag('c14_hilldone'),run:hill14}],
  onLoad(){Script.run(s=>this.onEnter(s));},
  async onEnter(s){if(flag('c14_hilldone')&&!flag('gameDone'))return ending14(s);if(!flag('c14_hilldone')){H14.lit=0;H14.fly=0;H14.wave=0;H14.jar=0;const p=World.player;s.spawn({id:'jh',sprite:'jesse',x:p.x,y:Math.min(20,p.y),dir:'up',solid:false,noturn:true});s.place('jh',14,19,'up');}},
  exits:[]});
async function hill14(s){
  s.bars(true);const J='jh';if(!s.ent(J))s.spawn({id:J,sprite:'jesse',x:14,y:16,dir:'up',solid:false,noturn:true});await Promise.all([s.walk('player',[12,14],{speed:18}),s.walk(J,[13,14],{speed:18,ghost:true})]);s.face('player','up');s.face(J,'up');await s.pan(13,9.5,60);await s.wait(90);await s.pan(13,12,60);await s.wait(20);
  s.face(J,'left');await s.say('jesse','I brought the *kettle*.');await s.wait(70);s.face(J,'up');await s.wait(20);await s.say('jesse','There\'s no *plug* on a hill.');await s.wait(70);for(let i=1;i<=6;i++){H14.lit=i;s.sfx('click',{v:.15});await s.wait(16);}await s.wait(40);
  s.sfx('jar');H14.jar=1;World.refresh();await s.read('Jesse puts the jar down, and takes the *lid* off.');s.spawn({id:'roly',sprite:'ch14_king',x:12,y:13,dir:'right',solid:false});s.sfx('hop');await s.jump('roly',2);await s.wait(30);await s.walk('roly',[13,12],{speed:18,ghost:true});await s.wait(60);await s.read('King goes in. He has a good look round.');await s.wait(50);await s.walk('roly',[14,12],{speed:18,ghost:true});s.face('roly','left');await s.wait(20);await s.read('He comes out *again*.');await s.wait(40);await s.say('jesse','Yeah. It was always a bit *small*.');await s.wait(60);
  s.music('memory');s.sfx('chime',{v:.4});for(let i=1;i<=3;i++){H14.fly=i;await s.wait(34);}
  let c=await s.choose(null,'',['What were you going to tell me?','You owe me a letter.']);await s.say('jesse','When?');await s.wait(16);await s.read('Year ten. *"I\'ll tell you the minute I see you."*');await s.wait(50);await s.say('jesse','Oh.');await s.wait(70);if(flag('c5_unsaid')){s.face(J,'left');await s.say('jesse',['I *did* tell you. In that field, when it all went quiet.','I did the *whole thing*. It was *really good*.']);await s.wait(40);s.face('player','right');const u=await s.choose(null,'',['I couldn\'t hear you.','I could see your shoulders.']);await s.wait(30);await s.say('jesse',u?'Did they get it *across?*':'What, *none* of it?');await s.wait(70);s.face(J,'up');s.face('player','up');await s.wait(40);await s.say('jesse','Well, I\'ve *forgotten* it now.');}else await s.say('jesse','I\'ve *forgotten*.');await s.wait(80);s.face(J,'left');await s.say('jesse','I think it was mostly *hi*.');s.face('player','right');await s.wait(20);await s.choose(null,'',['Hi.','Hi, Jesse.']);await s.wait(40);await s.say('jesse','Hi.');await s.wait(90);s.face(J,'up');s.face('player','up');
  await s.say('jesse','One.');H14.fly=4;await s.wait(20);await s.say('jesse','Two. Three. That one\'s a *plane*.');H14.fly=6;await s.wait(20);await s.say('jesse','Four. Five. Six...');H14.fly=8;await s.wait(20);c=await s.choose(null,'',['Seven.','Eight.']);if(c===0){s.sfx('star');s.burst('player','star',10,{c:'#f8d048'});await s.wait(16);await s.say('jesse','...Where did you get *that?*');}else await s.say('jesse','You missed one. ...*Keep* it. You never know.');for(let i=9;i<=22;i++){H14.fly=i;await s.wait(5);}H14.lit=10;await s.wait(50);
  s.place('roly',14,12,'left');await s.wait(20);await s.say('jesse','All hail King.');await s.wait(40);await s.choose(null,'',['All hail King.','(mumble)']);await s.wait(30);s.face(J,'left');await s.say('jesse',['*Louder*.','They can\'t hear you in *Mosswick*.']);await s.wait(40);s.music(null);s.face(J,'up');await screen(s,'ch14_shout');s.shake(6,50);s.sfx('roar',{v:.5});s.sfx('crowd');s.jump(J,3);s.jump('player',3);await s.say('ch14_two','^ALL HAIL KING!^',{name:'THE TWO OF YOU',pic:null});await s.wait(100);
  H14.lit=14;H14.wave=1;s.sfx('crowd',{v:.4});s.sfx('applause',{v:.3});await s.say('ch14_all','all hail king!',{name:'A VILLAGE, A LONG WAY DOWN',pic:null});await s.wait(50);H14.wave=0;await s.say('jesse','...They *can*.');await s.wait(90);s.face(J,'left');s.face('player','right');await s.read('Jesse looks down at the number round their neck.');await s.wait(20);await s.say('jesse','Contest\'s in the *morning*.');const e=await s.choose(null,'',['We should get an early night.','Ten o\'clock.']);await s.wait(50);await s.say('jesse',e?'Don\'t be *late*.':'*You* are never sleeping again.');await s.wait(60);s.face(J,'up');s.face('player','up');await s.wait(50);
  for(let i=0;i<5;i++){note(i,.8);await s.wait(24);}await s.wait(60);const r=s.ent('roly');s.jump('roly',2);note(5,1);s.burst('roly','note',5,{c:'#ffe890'});await s.wait(130);
  setFlag('c14_hilldone');await ending14(s);
}
// one shout, held as long as you like
Scenes.register('ch14_shout',{modal:true,enter(){this.p=0;this.done=0;},update(){if(Test.fast){if(this.t>3)Scenes.pop({});return;}if(this.done){if(++this.done>14)Scenes.pop({});return;}const h=Input.held('a')||Input.drag&&!Input.drag.done;if(h){this.p=Math.min(1,this.p+.012);if(this.t%6===0)Sfx('tick',{v:.2+this.p*.5,r:1+this.p});}else if(this.p>.25||this.t>900)this.done=1;else this.p=Math.max(0,this.p-.02);if(this.p>=1)this.done=1;},
  draw(){const w=300,x=GW/2-w/2,y=GH-86;cutRect(x-5,y-5,w+10,30,'#181c38',4);cutRect(x,y,w,20,'#3c3c70',3);for(let i=0;i<w*this.p;i+=6){X.fillStyle=mixHex('#ffd860','#ff5078',i/w);X.fillRect(x+i,y+2,4,16);}H(this.p>.8?'LOUDER!!':this.p>.4?'LOUDER!':'LOUDER',GW/2,y-14,14,'#fff8e0','center');if(!this.done&&this.p<.05)UI.hint(GW/2-74,GH-34,'a','Hold. Breathe in.');}});

async function ending14(s){
  s.music(null);await s.fadeOut(70);setFlag('c14_hilldone');s.bars(false);await s.wait(40);const p=Scenes.push('credits');Fx.cover=0;await p;await second14(s);await free14(s);
}
// The ending visits two maps we've already met. Their own hellos can wait.
const hush14=async(s,id,...a)=>{const m=MAPS[id],f=m.onEnter;m.onEnter=null;try{await s.warp(id,...a);}finally{m.onEnter=f;}};
async function second14(s){
  if(!MAPS.shiphold)return;s.music(null);await s.fadeOut(1);await hush14(s,'shiphold',9,14,'down','none');s.hide('player');for(const id of['nav','eng','ch06_dot','ch06_orin','ch06_brisk','ch06_noll','ch06_cat'])if(s.ent(id))s.hide(id);s.spawn({id:'e2',sprite:'alien_eng',x:10,y:16,dir:'right',solid:false});s.spawn({id:'c2',sprite:'alien_cmd',x:7,y:15,dir:'right',solid:false});s.spawn({id:'n2',sprite:'alien_nav',x:7,y:16,dir:'right',solid:false});H14.sea=1;World.refresh();for(const id of['nav','eng'])if(s.ent(id))s.hide(id);await s.pan(8,15,1);s.bars(true);await s.fadeIn(50);
  await s.wait(50);await s.say('cmd','That is *everything*. For the first time in four hundred million years, the van is *empty*.');await s.wait(40);await s.say('eng','...Is it, though?');await s.pan(12,14,40);await s.wait(40);await s.read(['There\'s one more. It was behind the *door*.','It\'s sitting in a puddle.']);await s.say('nav','What does it say?');await s.walk('e2',[11,16],{speed:20,ghost:true}).catch(()=>{});s.face('e2','right');await s.wait(16);await s.say('eng','*"2 OF 2."*');await s.wait(50);for(let i=0;i<4;i++){s.sfx(i%2?'tick':'click',{v:.7});await s.wait(26);}await s.say('nav','Is it *ticking?*');await s.say('eng','It\'s addressed to the *sea*.');await s.wait(30);await s.say('cmd','Which sea?');await s.wait(30);await s.say('eng','*All* of it.');await s.wait(40);for(let i=0;i<4;i++){s.sfx(i%2?'tick':'click',{v:.8});await s.wait(22);}await s.wait(60);await s.read('It stops.');await s.wait(80);s.sfx('knock');await s.wait(60);await s.fadeOut(2);await s.wait(90);setFlag('c14_parcel');H14.sea=0;
}
async function free14(s){
  s.playAs(null);s.companion(null);s.heal();setFlag('noTravel',false);G.gearOwned.crown=G.gearOwned.royal=1;G.gear.hat='crown';G.gear.jacket='royal';G.flags.c14_dusk=(G.stats.steps||0)+700;setFlag('c14_done');setFlag('gameDone');setFlag('c14_winksmoved',false);G.quest=null;s.rest('mosswick',28,25,'down');await s.fadeOut(1);s.quiet(false,true);await hush14(s,'mosswick','green','down','none');const e=s.ent('player');if(e)e.hidden=false;s.bars(false);await s.camBack(1);await s.fadeIn(60);await s.wait(40);
  await s.title(['MOSSWICK','Still Tuesday'],{hold:80});await s.read(['There\'s a card on your front door. *"SORRY. WE\'LL MISS YOU."*','You\'re still in the *crown*. Somebody\'s found you a *ROYAL ROBE* to go with it. It says *BATHROOM* on the label.']);
}
{const m=MAPS.mosswick;if(m){const L=m.light;m.light=()=>flag('gameDone')&&G.flags.c14_dusk>(G.stats.steps||0)?'dusk':typeof L==='function'?L():L;}}
if(MAPS.shiphold)extendMap('shiphold',{objects:[['ch14_sea',12,14,{if:()=>!!H14.sea}]]});
defObj('ch14_sea',{w:2,h:1,size:[44,44],solid:true,art(){},draw(g,x,y,t){const im=once('sea14',()=>pxCanvas(44,40,p=>{p.behind=false;p.ell(20,34,19,5,'#3c88c8');p.ell(20,33,17,4,'#64b8ec');p.ell(14,32,5,1,'#c8ecff');const B=R('#c08848');p.rect(7,10,26,23,B[2]);p.rect(7,10,26,4,B[3]);p.rect(7,10,26,1,B[4]);p.rect(29,14,4,19,B[1]);p.rect(7,26,26,7,'#8c6440');p.rect(7,26,26,1,'#a87c50');p.rect(18,10,4,23,'#4c90d0');p.rect(18,10,1,23,'#90ccf8');p.rect(8,15,24,11,'#fbf6e4');p.rect(8,25,24,1,'#d8ccb0');txt(p,'2 OF 2',20,17,'#c83048',TINY,.5);p.rect(11,23,18,1,'#8890b8');p.outline('#3a2418');}));const k=(t%52)<4?((t>>1)&1):0;g.drawImage(im,x-4+k,y-24);for(let i=0;i<3;i++){const u=((t+i*30)%90)/90;g.globalAlpha=1-u;g.strokeStyle='#c8ecff';g.lineWidth=1;g.beginPath();g.ellipse(x+15,y+10,8+u*16,2+u*4,0,0,7);g.stroke();}g.globalAlpha=1;}});
})();
