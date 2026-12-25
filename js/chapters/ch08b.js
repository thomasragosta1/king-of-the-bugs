'use strict';
// ─────────────────────────────────────────────────────────────
// Chapter 8b · THE BUG DOME, the arcade and the cafe
// Three rounds, one lunchbox and a man who is King of All Bugs until about ten past nine.
// Clues planted: the masked doctor who only came in out of the rain, DOC on every
// high-score table, whoever sits in the dark box and can't bear the noise,
// Campeón bowing to something very small, and rule one: BUGS ONLY.
// After the credits: the BUG DOME CHAMPIONSHIP (levels 60 to 75, everybody you know).
// Global: DOME={text,map,at}, used by the quest c8_dome in ch08.js.
// ─────────────────────────────────────────────────────────────
const DOME=(()=>{
Object.assign(CAST,{
  d_dolores:{name:'DOLORES, FRONT DESK',sprite:'ch08b_dolores',v:.75},d_barry:{name:'BARRY BOOM',sprite:'ch08b_barry',v:.95},d_maureen:{name:'MAUREEN',sprite:'ch08b_maureen',v:.85},
  d_dentist:{name:'THE DENTIST',sprite:'ch08b_dentist',v:.8},d_nan:{name:'LA TORMENTA',sprite:'ch08b_nan',v:1.15},d_mgmt:{name:'THE MANAGEMENT',sprite:'ch08b_mgmt',v:.7},
  d_mgmt2:{name:'JUST KEITH',sprite:'ch08b_keith',v:1},d_doug:{name:'DOUG, REFEREE',sprite:'ch08b_doug',v:.7},d_norbert:{name:'NORBERT, AGE 8',sprite:'ch08b_norbert',v:1.5},
  d_unseen:{name:'THE UNSEEN',sprite:'ch08b_unseen',v:.6},d_tango:{name:'TANGO, LIGHTS AND SMOKE',sprite:'ch08b_tango',v:1.1},d_campeon:{name:'CAMPEÓN',sprite:'bug:hercules',v:.4},
  d_mo:{name:'MO, ARCADE',sprite:'ch08b_mo',v:1.05},d_otto:{name:'OTTO, THE CAFE',sprite:'ch08b_otto',v:.75},d_writer:{name:'THE NOVELIST',sprite:'ch08b_writer',v:.95},
  d_ines:{name:'INES',sprite:'ch08b_ines',v:1},d_walt:{name:'WALT',sprite:'ch08b_walt',v:.65},d_crowd:{name:'THE CROWD',pic:null,v:1},
});

// ── people ──────────────────────────────────────────────────
const look=(id,from,o)=>defChar(id,Object.assign({},CHARS[from],o));
look('ch08b_dolores','old1',{hair:'#c8402c',hairStyle:'bun',glassesC:'#40b8a8',topC:'#d84888',topC2:'#f8d048',bottomC:'#3a3458',extra:[],pose:'clasp',build:'round',backdrop:['#e8a040','burst']});
look('ch08b_barry','man2',{hair:'#5a2c20',hairStyle:'side',beard:'bigstache',beardC:'#5a2c20',top:'suit',topC:'#f0b030',innerC:'#fff8e8',tieC:'#d83c50',bottomC:'#f0b030',grin:'big',build:'round',extra:[],backdrop:['#e05060','burst'],pose:'joy'});
look('ch08b_maureen','old1',{skin:'#7a4a30',hair:'#d8d4e0',hairStyle:'bob',glasses:'half',glassesC:'#e0a840',topC:'#3c7c80',topC2:'#f0e8d8',bottomC:'#3c4460',extra:[],pose:'clasp',backdrop:['#7088b0','plain']});
look('ch08b_dentist','wrestler1',{maskC:'#f2f8fa',mask2C:'#48c0b0',top:'coat',topC:'#f6fafc',innerC:'#a8e4dc',sleeve:'long',bottom:'pants',bottomC:'#a8dcd4',shoes:'#e8f0f4',boots:false,build:'wide',eyeC:'#38708c',backdrop:['#78d0c4','plain'],pose:'clasp'});
look('ch08b_nan','old1',{mask:true,maskC:'#7c3c98',mask2C:'#f8d048',topC:'#7c3c98',topC2:'#f8d048',bottomC:'#54287c',glasses:'none',extra:[['cape','#e84878','#f8d048'],['cane']],backdrop:['#5c50a8','bolts']});
look('ch08b_mgmt','business',{mask:true,maskC:'#8c94a8',mask2C:'#e4e8f0',glasses:'none',topC:'#646c80',innerC:'#f4f6fa',tieC:'#aeb6c6',bottomC:'#646c80',extra:[],backdrop:['#9aa2b4','plain'],pose:'clasp'});
look('ch08b_keith','man1',{hair:'#8a6a48',hairStyle:'messy',top:'tee',topC:'#f08848',print:'#fff0b0',bottomC:'#646c80',extra:[],grin:'big',backdrop:['#f8c060','burst'],pose:'joy'});
look('ch08b_doug','man4',{beard:'stache',beardC:'#5a4038',top:'stripes',topC:'#f8f8f4',topC2:'#282430',bottomC:'#282430',shoes:'#282430',build:'round',short:true,extra:[],backdrop:['#c0b8c8','plain'],pose:'clasp'});
look('ch08b_norbert','kid3',{hair:'#c8702c',hairStyle:'bowl',skin:'#f8d0ac',top:'stripes',topC:'#4878c8',topC2:'#f8f0d8',bottomC:'#6a5038',extra:[],backdrop:['#a8d0f0','plain']});
look('ch08b_unseen','man5',{hair:'#4c8a48',hairStyle:'messy',skin:'#a8c088',hat:'bucket',hatC:'#5c9850',hatC2:'#38643c',glasses:'none',top:'coat',topC:'#6ca050',innerC:'#8a6a44',bottomC:'#7c5c3c',shoes:'#5c4430',extra:[],backdrop:['#80b868','plain']});
look('ch08b_tango','punk',{hair:'#f0f0f8',hairStyle:'spiky',skin:'#c08860',topC:'#28242e',innerC:'#40e0c0',bottomC:'#28242e',extra:[],backdrop:['#383050','bolts']});
look('ch08b_mo','woman2',{hair:'#40b8c8',hairStyle:'pony',skin:'#a86c48',top:'hoodie',topC:'#5c3c9c',topC2:'#f860a8',bottomC:'#38304c',extra:[],backdrop:['#f860a8','bolts']});
look('ch08b_otto','chef',{hat:'none',hair:'#e8e0d8',hairStyle:'balding',beardC:'#f0ece4',topC:'#c87848',backdrop:['#e8b070','plain']});
look('ch08b_writer','man5',{hair:'#3a2c38',hairStyle:'long',skin:'#c89070',hat:'beret',hatC:'#a83c50',top:'turtle',topC:'#383848',glasses:'round',glassesC:'#c0c0d0',extra:[['scarf','#d8a848']],backdrop:['#907898','plain']});
look('ch08b_ines','old1',{hair:'#f0ecf0',hairStyle:'waves',skin:'#a87048',topC:'#48886c',topC2:'#f0d080',glasses:'none',bottomC:'#345c54',extra:[],backdrop:['#90b898','plain'],pose:'clasp'});
look('ch08b_walt','old2',{skin:'#f0c8a8',topC:'#8c4448',innerC:'#e8dcc8',hat:'flat',hatC:'#6c6058',extra:[],backdrop:['#c8a888','plain'],pose:'clasp'});

// ── small letters for signs and screens ─────────────────────
const F35={A:'25755',B:'65656',C:'34443',D:'65556',E:'74647',F:'74644',G:'34553',H:'55755',I:'72227',J:'11152',K:'55655',L:'44447',M:'57755',N:'65555',O:'25552',P:'65644',Q:'25563',R:'65655',S:'34216',T:'72222',U:'55557',V:'55552',W:'55775',X:'55255',Y:'55222',Z:'71247',0:'75557',1:'26227',2:'61247',3:'61216',4:'55711',5:'74616',6:'34757',7:'71222',8:'75757',9:'75716','!':'22202','?':'61202','-':'00700','.':'00002','+':'02720','/':'11244',"'":'22000',':':'02020'};
const norm=s=>String(s).toUpperCase().replace(/É/g,'E').replace(/Ó/g,'O');
/** On a Px */
const px=(p,s,x,y,c,al=0)=>{s=norm(s);x=Math.round(x-(s.length*4-1)*al);for(const ch of s){const g=F35[ch];if(g)for(let j=0;j<5;j++)for(let i=0;i<3;i++)if(+g[j]>>(2-i)&1)p.set(x+i,y+j,c);x+=4;}};
/** On a canvas, any size k */
const gx=(g,s,x,y,k,c,al=.5)=>{s=norm(s);x=Math.round(x-(s.length*4-1)*k*al);g.fillStyle=c;for(const ch of s){const f=F35[ch];if(f)for(let j=0;j<5;j++)for(let i=0;i<3;i++)if(+f[j]>>(2-i)&1)g.fillRect(x+i*k,y+j*k,k,k);x+=4*k;}};

// ── rooms with their own colours ────────────────────────────
const tint=(id,from,o)=>{THEMES[id]=Object.assign({},THEMES[from],o);delete THEMES[id]._r;};
tint('ch08b_foyer','home',{floor:'#d8a878',floor2:'#e8d0a0',rug:'#b03050',wall:['#8c3454','#e0a840'],wallstyle:'paper'});
tint('ch08b_arena','tower',{floor:'#54487c',floor2:'#6c5c98',rug:'#c03050',metal:'#443c68',pave:'#4c4270',planks:'#7c5c70',wall:['#3c305c','#241c3c'],wallstyle:'panel'});
tint('ch08b_locker','lab',{floor:'#b8c4c0',floor2:'#98b0b0',rug:'#b03050',wall:['#6c9c98','#3c6468'],wallstyle:'lab'});
tint('ch08b_hall','home',{floor:'#a87850',floor2:'#c89868',rug:'#6c3c98',wall:['#4c3c74','#c89840'],wallstyle:'paper'});
tint('ch08b_arcade','tower',{floor:'#3c3468',floor2:'#4c3c80',rug:'#7c3ca0',wall:['#3c2c68','#201840'],wallstyle:'panel'});
tint('ch08b_cafe','home',{floor:'#b87c50',floor2:'#e0c090',rug:'#3c7c6c',wall:['#e8c890','#a0603c'],wallstyle:'paper'});

// ── the crowd, which has feelings ───────────────────────────
/** v = how excited they are (0 silent, 1 on their feet). wave = a Mexican wave going round. */
const HYPE={v:.35,to:.35,wave:-99,hush:false,phones:false};
const RING={dim:0,to:0,tron:{m:'idle'},vip:0,flames:0,spot:null,conf:0};
const ringName=()=>flag('c8b_name')||'THE NEW ONE';
const NAMES=[['THE TEN-YEAR NAP','NAP!'],['SLEEPING BEAUTY','ZZZ!'],['THE PATIENT','ILL!'],['KID PYJAMAS','PJ!']];
const mySign=()=>(NAMES.find(n=>n[0]===ringName())||['','YOU!'])[1];
/** What they have written on their cardboard. It changes its mind about you as the night goes on. */
function signs(){
  if(flag('gameDone'))return[mySign(),'BUG','KING','YAY!'];if(flag('c8b_won'))return[mySign(),'MUM','WOW!','AAH!'];
  if(HYPE.hush)return['FINE','OK.','GOOD','YES.'];if(flag('c8b_r3'))return[mySign(),'REY','AAA!',mySign()];if(flag('c8b_r2'))return[mySign(),'OOH!',mySign(),'NAN!'];if(flag('c8b_r1'))return['HUH?','NAN!','OH?','NAN!'];return['WHO?','REY','BUG','WHO?'];
}
const BAR='#6c3ca8',barArt=new Map();
function barrier(w){let im=barArt.get(w);if(!im){const c=ramp(BAR);im=pxCanvas(w,17,p=>{p.rect(0,1,w,3,c[3]);p.rect(0,1,w,1,c[4]);p.rect(0,4,w,10,c[2]);p.rect(0,4,w,1,c[1]);p.rect(0,13,w,2,c[0]);for(let i=0;i<w;i+=16){p.rect(i,2,1,12,c[0]);p.rect(i+1,4,1,9,c[3]);p.poly([[i+4,12],[i+8,6],[i+11,6],[i+7,12]],'#f8d048');p.poly([[i+8,12],[i+12,6],[i+13,6],[i+13,8],[i+11,12]],'#f8d048');}p.outline();});barArt.set(w,im);}return im;}
const fake=new Map();
defObj('ch08b_crowd',{w:4,h:1,draw(g,x,y,t,o){
  const sg=signs(),k=o.x+','+o.y+sg.join();let f=fake.get(k);if(!f){f={x:o.x,y:o.y,w:o.w,h:o.h,seed:o.seed,o:{w:o.o.w||4,h:o.o.h||1,dir:o.o.dir||'down',signs:sg,barrier:false}};fake.set(k,f);}
  const back=f.o.dir==='up',calm=HYPE.v<.12,im=objArt(OBJ.crowd,f,calm?0:t);
  const wv=t-HYPE.wave-(o.x*2.2+(o.y>20?(40-o.x)*4:0)),up=wv>0&&wv<22?Math.sin(wv/22*Math.PI)*7:0,hop=HYPE.v>.55?Math.abs(Math.sin(t*.17+o.x*1.3+o.y))*3.4*HYPE.v:0;
  if(back)g.drawImage(barrier(f.o.w*16),x,y-f.o.h*16-4);
  g.drawImage(im,Math.round(x+(f.o.w*16-im.width)/2),Math.round((y-im.height-up-hop)*2)/2);
  if(!back)g.drawImage(barrier(f.o.w*16),x,y-15);
  if(HYPE.phones)for(let i=0;i<f.o.w*2;i++){const h=hash2(o.x+i,o.y,5);if(h<.4)continue;g.fillStyle=(t+h*200)%50<40?'#fff8d0':'#ffe0a0';g.fillRect(Math.round(x+4+i*8+Math.sin(t*.04+h*9)*2),Math.round(y-30-h*12),2,3);}
}});

// ── the big screen ──────────────────────────────────────────
const TW=176,TH=74;let tronFrame=null;
defObj('ch08b_tron',{w:11,h:3,draw(g,x,y,t){
  if(!tronFrame)tronFrame=pxCanvas(TW+20,TH+18,p=>{const m=ramp('#4c446c'),d=ramp('#30284c');for(const a of[14,TW+2])p.rect(a,0,5,TH+16,d[2]);p.rect(2,6,TW+16,TH+8,m[1]);p.rect(2,6,TW+16,2,m[4]);p.rect(2,TH+12,TW+16,2,m[0]);p.rect(6,10,TW+8,TH,'#0c0818');for(let i=0;i<24;i++){p.rect(5+i*8,7,3,2,'#f8d048');p.rect(5+i*8,TH+11,3,2,'#f8d048');}p.outline();});
  const X0=Math.round(x-0),Y0=y-TH-10;g.drawImage(tronFrame,X0-10,Y0-10);
  g.save();g.beginPath();g.rect(X0,Y0,TW,TH);g.clip();
  const m=RING.tron,cx=X0+TW/2,burst=(a,b)=>{g.fillStyle=a;g.fillRect(X0,Y0,TW,TH);g.fillStyle=b;for(let i=0;i<10;i++){const q=i/10*6.283+t*.006;g.beginPath();g.moveTo(cx,Y0+TH/2);g.lineTo(cx+Math.cos(q)*150,Y0+TH/2+Math.sin(q)*150);g.lineTo(cx+Math.cos(q+.3)*150,Y0+TH/2+Math.sin(q+.3)*150);g.fill();}};
  const face=(id,a,b)=>{const im=id.startsWith('bug:')?BugArt.get(id.slice(4),{frame:Math.floor(t/24)%2}):Chars.portrait(id,{});if(im)g.drawImage(im,a,b,im.width,im.height);};
  if(m.m==='vs'){burst('#5c1838','#8c2848');face(m.a||'player',X0+4,Y0+2);face(m.b,X0+TW-80,Y0+2);g.fillStyle='#0c0818c0';g.fillRect(X0,Y0+58,TW,16);gx(g,m.t||'',cx,Y0+61,2,'#ffe890');const k=2+(t%40<4?1:0);gx(g,'VS',cx+1,Y0+25,k*2,'#200818');gx(g,'VS',cx,Y0+23,k*2,'#ffffff');}
  else if(m.m==='name'){burst(m.c||'#18386c',m.d||'#285898');face(m.b,X0+8,Y0-1);const L=String(m.t).split('|');L.forEach((s,i)=>{const k=s.length>11?2:s.length>8?2:3,yy=Y0+(L.length>1?18+i*20:26);gx(g,s,X0+132,yy+2,k,'#0c0818');gx(g,s,X0+132,yy,k,i?'#ffe890':'#ffffff');});}
  else if(m.m==='word'){g.fillStyle=m.c||'#0c0818';g.fillRect(X0,Y0,TW,TH);const L=String(m.t).split('|'),k=m.k||4;L.forEach((s,i)=>gx(g,s,cx,Y0+TH/2-(L.length*(k*5+4)-4)/2+i*(k*5+4),k,m.f||'#ffe890'));}
  else if(m.m==='hush'){g.fillStyle='#d8dce4';g.fillRect(X0,Y0,TW,TH);gx(g,'SWATCO',cx,Y0+14,4,'#5c6478');gx(g,'PLEASE ENJOY QUIETLY',cx,Y0+46,2,'#8c94a8');g.fillStyle='#8c94a8';g.fillRect(X0+20,Y0+62,TW-40,1);}
  else{const k=Math.floor(t/200)%3;if(k===1&&!flag('gameDone')&&!questReached('c10')){g.fillStyle='#d8dce4';g.fillRect(X0,Y0,TW,TH);gx(g,'SWATCO',cx,Y0+20,4,'#5c6478');gx(g,'A QUIETER TOMORROW',cx,Y0+50,2,'#8c94a8');}
    else{burst('#2c1858','#3c2474');const im=BugArt.get('hercules',{frame:Math.floor(t/24)%2});g.drawImage(im,X0+6,Y0+4);const a=k===2&&flag('c8b_won')?['KING OF|ALL BUGS','VACANT']:['BUG DOME','TONIGHT'];a[0].split('|').forEach((s,i,l)=>gx(g,s,X0+122,Y0+(l.length>1?10+i*18:20),3,'#ffd848'));gx(g,a[1],X0+122,Y0+52,2,t%60<40?'#ff80b0':'#ffe0f0');}}
  g.fillStyle='rgba(255,255,255,.05)';for(let j=0;j<TH;j+=2)g.fillRect(X0,Y0+j,TW,1);g.restore();
}});

/** The private box. It is always dark in there, and there is always a cup on the rail. */
let vipFrame=null;
defObj('ch08b_vip',{w:5,h:2,draw(g,x,y,t){
  if(!vipFrame)vipFrame=pxCanvas(92,68,p=>{const m=ramp('#5c5478'),c=ramp('#8c3454');p.rect(4,6,84,54,m[1]);p.rect(4,6,84,3,m[4]);p.rect(8,11,76,36,'#140e24');p.rect(4,46,84,15,m[2]);p.rect(4,46,84,2,m[4]);p.rect(4,59,84,2,m[0]);for(let i=0;i<5;i++)p.gpoly([[8+i*2.4,11],[14+i*2.6,11],[12+i*1.6,46],[8,46]],c);for(let i=0;i<5;i++)p.gpoly([[78-i*2.4,11],[84,11],[84,46],[80-i*1.6,46]],c);p.rect(6,9,80,3,'#e0a840');p.rect(6,9,80,1,'#f8e090');px(p,'PRIVATE',46,51,'#c8c0dc',.5);p.outline();});
  g.drawImage(vipFrame,x-6,y-66);
  const s=RING.vip,cx=x+40,b=y-20;if(s){g.save();g.globalAlpha=.86;g.fillStyle='#3c3c5c';const up=s===2?-7:0;g.fillRect(cx-7,b-16+up,14,18-up);g.fillRect(cx-8,b-12+up,16,3);g.fillStyle='#8c90ac';g.beginPath();g.ellipse(cx,b-21+up,5.4,6,0,0,7);g.fill();g.fillStyle='#b8bccc';g.fillRect(cx-6,b-27+up,12,4);if(s===2){g.fillStyle='#8c90ac';g.fillRect(cx-9,b-24+up,3,8);g.fillRect(cx+6,b-24+up,3,8);}
    if(t%190>12){g.fillStyle='#e8f0ff';g.fillRect(cx-3,b-21+up,2,1);g.fillRect(cx+1,b-21+up,2,1);}g.restore();}
  g.fillStyle='#f0ece8';g.fillRect(x+60,y-24,5,4);g.fillRect(x+65,y-23,1,2);if(t%60<44){g.fillStyle='#ffffff50';g.fillRect(x+62,y-28-(t%60>>4),1,2);}
}});

// ── furniture for people who hit each other for a living ────
/** Commentary: two microphones, one crossword. */
defObj('ch08b_desk',{w:3,h:1,counter:true,frames:2,fps:2,size:[52,34],light:{r:34,c:'#ffd890',a:.6},art(p,o,s,f){const w=ramp('#8c3454'),g=ramp('#e0a840'),k=ramp('#484460');p.ell(26,31,24,3,'#1e14324d');p.rect(1,14,50,17,w[2]);p.rect(1,14,50,3,w[4]);p.rect(1,17,50,1,w[1]);p.rect(1,29,50,2,w[0]);p.rect(3,20,46,7,'#241838');px(p,o.t||'BUG DOME TV',26,21,f?'#ffe890':'#f8c848',.5);
  for(const x of[12,40]){p.line(x,14,x+2,7,k[3],1);p.ball(x+2,5,2.6,3,k);p.rect(x-3,13,7,2,k[2]);}p.rect(20,9,11,6,k[2]);p.rect(21,10,9,4,'#60d8e8');p.poly([[31,13],[39,12],[38,16],[31,16]],'#fff8e8');p.set(34,14,'#404050');p.set(36,13,'#404050');p.rect(5,10,4,4,'#f8f4ec');p.rect(4,11,1,2,'#f8f4ec');p.rect(1,13,50,1,g[3]);p.outline();}});
/** The bell */
defObj('ch08b_bell',{w:1,h:1,size:[20,30],art(p){const w=ramp('#8a5c44'),g=ramp('#f0c040');p.ell(10,28,8,2,'#1e14324d');p.rect(4,16,12,12,w[2]);p.rect(4,16,12,2,w[4]);p.rect(4,26,12,2,w[0]);p.ball(10,11,6,5.6,g,{spec:true});p.rect(4,14,13,2,g[1]);p.ball(10,17,1.6,1.6,g[0]);p.line(16,8,19,3,w[1],1);p.ball(19,3,1.6,1.6,w);p.outline();}});
/** A row of lockers with names on. o.v picks which three. */
defObj('ch08b_lockers',{w:3,h:1,variants:3,size:[50,50],art(p,o,s){const v=o.v===undefined?s%3:o.v,c=ramp(['#4c98a8','#d06850','#6c70b8'][v]);p.ell(25,47,23,3,'#1e14324d');for(let i=0;i<3;i++){const x=1+i*16;p.rect(x,2,16,46,c[1]);p.rect(x+1,3,14,43,c[2]);p.rect(x+1,3,14,1,c[4]);p.rect(x+1,3,1,43,c[3]);for(let j=0;j<4;j++)p.rect(x+4,7+j*2,8,1,c[0]);p.rect(x+3,17,10,5,'#f8f0dc');p.rect(x+4,19,[7,5,6][(i+v)%3],1,'#685c70');p.rect(x+12,27,2,5,c[0]);p.rect(x+12,27,1,4,'#e8e8f0');}
  if(v===0){p.rect(20,32,9,7,'#fff8e8');px(p,'OW',21,33,'#d84848');p.poly([[35,24],[41,22],[40,30],[34,31]],'#f8d048');}
  if(v===1){p.ell(9,35,4,4,'#f090b0');p.set(8,34,'#402030');p.set(10,34,'#402030');p.rect(35,33,9,9,'#e8f4f8');p.line(37,38,42,35,'#4878b0',1);p.rect(18,40,6,6,'#f8f0dc');}
  if(v===2){p.line(20,26,29,34,'#f8d048',2);p.line(29,26,20,34,'#f8d048',2);p.rect(36,30,7,9,'#f8f4ec');p.ell(39,34,2,2,'#e05858');}
  p.outline();}});
/** Dressing-table mirror with bulbs, on the wall */
defObj('ch08b_mirror',{w:2,h:1,solid:false,frames:4,fps:2,size:[36,34],oy:-2,light:{y:-14,r:34,c:'#ffe8b0',a:.8},art(p,o,s,f){const w=ramp('#a8583c');p.rect(1,1,34,28,w[2]);p.rect(1,1,34,2,w[4]);p.rect(6,6,24,18,'#a8d8e8');p.poly([[8,22],[18,6],[23,6],[13,24],[8,24]],'#d0f0f8');for(let i=0;i<6;i++)for(const y of[3,26])p.ball(4+i*5.6,y,1.6,1.6,(i+f)%5?'#fff0b0':'#e8b858');for(const y of[10,18])for(const x of[3.4,32.6])p.ball(x,y,1.6,1.6,'#fff0b0');p.outline();}});
/** Punch bag. Somebody has drawn a face on it. */
defObj('ch08b_bag',{w:1,h:1,frames:4,fps:2,size:[26,54],art(p,o,s,f){const r=ramp('#c84848'),m=ramp('#606880'),d=[-1,0,1,0][f];p.ell(13,51,8,2.4,'#1e14324d');p.rect(9,0,8,3,m[2]);p.line(13,3,13+d,14,m[3],1);p.line(11,3,11+d,14,m[1],1);p.limb([[13+d,18],[13+d*1.6,42]],6.4,6.8,r);p.rect(7+d,20,13,2,r[0]);p.rect(7+d*1.4,38,13,2,r[0]);p.set(10+d,27,'#301020');p.set(11+d,27,'#301020');p.set(15+d,27,'#301020');p.set(16+d,27,'#301020');p.curve(10+d,33,13+d,31,16+d,33,'#301020',1);p.outline();}});
defObj('ch08b_weights',{w:2,h:1,size:[38,28],art(p){const m=ramp('#585c78'),r=ramp('#d85858'),b=ramp('#4888d0');p.ell(19,25,17,2.6,'#1e14324d');p.rect(3,16,32,3,m[3]);p.rect(3,24,32,2,m[1]);for(const x of[4,32])p.rect(x,8,3,18,m[2]);[[9,12,r],[19,12,b],[28,12,r]].forEach(([x,y,c])=>{p.rect(x-3,y,7,2,m[4]);p.ball(x-3,y+1,2.4,3,c);p.ball(x+4,y+1,2.4,3,c);});p.rect(11,20,16,2,m[4]);p.ball(10,21,3,3.6,m);p.ball(28,21,3,3.6,m);p.outline();}});
/** Ice bath, with a duck. */
defObj('ch08b_bath',{w:2,h:1,frames:2,fps:1,size:[38,34],art(p,o,s,f){const w=ramp('#a87048'),i=ramp('#a8e0f0');p.ell(19,31,17,3,'#1e14324d');p.gpoly([[2,14],[36,14],[33,31],[5,31]],w);for(let k=0;k<6;k++)p.rect(6+k*5,15,1,15,w[1]);p.rect(3,19,32,2,'#686c80');p.rect(4,27,30,2,'#686c80');p.ell(19,14,16.6,5,w[1]);p.ell(19,14,15,4,i[2]);for(const[x,y]of[[9,13],[15,16],[23,13],[29,15]])p.gpoly([[x-2,y-2],[x+2,y-2],[x+2,y+1],[x-2,y+1]],i);p.ball(19,11+f,3.4,2.6,ramp('#f8d048'));p.ball(21.4,8.4+f,2,2,ramp('#f8d048'));p.rect(23,8+f,2,1,'#f08830');p.set(22,8+f,'#302030');p.outline();}});
/** Massage table with a towel folded into a swan, and one that isn't */
defObj('ch08b_table',{w:3,h:1,size:[52,32],art(p){const m=ramp('#8890a8'),t=ramp('#58b8a8');p.ell(26,29,24,3,'#1e14324d');for(const x of[5,44])p.rect(x,16,3,13,m[2]);p.rect(1,10,50,7,t[2]);p.rect(1,10,50,2,t[4]);p.rect(1,16,50,1,t[0]);p.ball(8,9,6,3,ramp('#f0f4f4'));p.poly([[30,10],[42,10],[40,4],[34,6]],'#fffdf4');p.curve(40,5,45,0,42,-1,'#fffdf4',2);p.rect(20,7,7,3,'#e8ecf0');p.outline();}});
/** El Rey in gold, doing what El Rey does. */
defObj('ch08b_statue',{w:3,h:2,frames:8,fps:4,size:[58,98],light:{y:-60,r:56,c:'#ffe090',a:.8},art(p,o,s,f){const g=['#6c3c10','#b87818','#e8b430','#f8dc70','#fff8d0'],st=ramp('#8c84a4');p.ell(29,94,27,4,'#1e143266');p.gpoly([[6,72],[52,72],[55,94],[3,94]],st);p.rect(4,69,50,5,st[3]);p.rect(4,69,50,1,st[4]);p.rect(14,79,30,9,'#3c2c54');px(p,'EL REY',29,81,'#ffe080',.5);
  // legs, trunks, cape
  p.gpoly([[14,36],[44,36],[50,70],[8,70]],[g[0],g[0],g[1],g[1],g[2]]);p.limb([[24,52],[21,68]],5,4.4,g);p.limb([[34,52],[38,68]],5,4.4,g);p.rect(16,66,9,4,g[1]);p.rect(34,66,9,4,g[1]);p.ball(29,51,9,5.6,g);p.rect(20,48,19,3,g[4]);
  p.ball(29,38,12,10.6,g,{spec:true});p.ball(23.6,36,5.6,5,g);p.ball(34.4,36,5.6,5,g);p.rect(27,42,1,5,g[1]);
  // arms up
  p.limb([[18,34],[8,30],[9,18]],4.6,3.4,g);p.limb([[40,34],[50,30],[49,18]],4.6,3.4,g);p.ball(9,15,4,4,g);p.ball(49,15,4,4,g);
  // head and horn
  p.ball(29,21,7.4,7.6,g,{spec:true});p.limb([[29,15],[31,6],[40,1]],3,1,g);p.limb([[30,20],[37,15],[41,8]],1.8,.8,g);p.ball(26,21,1.8,1.6,g[4]);p.ball(33,21,1.8,1.6,g[4]);p.set(26,21,g[0]);p.set(33,21,g[0]);p.rect(26,25,7,1,g[0]);
  const k=[[12,28],[36,33],[25,16],[47,14],[31,50],[20,44],[40,3],[10,64]][f];p.outline();p.rect(k[0]-1,k[1],3,1,'#fff');p.rect(k[0],k[1]-1,1,3,'#fff');}});
/** Tonight's bracket. It keeps itself up to date. */
let brk=null;
defObj('ch08b_bracket',{w:4,h:1,solid:false,oy:-2,draw(g,x,y,t){
  if(!brk)brk=pxCanvas(68,36,p=>{p.rect(1,1,66,33,'#241838');p.rect(1,1,66,2,'#e0a840');p.rect(1,32,66,2,'#a87020');p.rect(1,1,2,33,'#e0a840');p.rect(65,1,2,33,'#c89030');px(p,'TONIGHT',34,5,'#ffe890',.5);p.outline();});
  g.drawImage(brk,x-2,y-38);const n=(flag('c8b_r1')?1:0)+(flag('c8b_r2')?1:0)+(flag('c8b_r3')?1:0)+(flag('c8b_won')?1:0),nm=['DENTIST','NAN','MGMT','EL REY'];
  nm.forEach((s,i)=>{const done=i<n,now=i===n&&flag('c8b_in'),c=done?'#806c98':now&&t%40<26?'#ffffff':'#c0a8e0',yy=y-26+i*6;gx(g,s,x+6,yy,1,c,0);if(done){g.fillStyle='#ff6070';g.fillRect(x+5,yy+2,s.length*4,1);gx(g,mySign().slice(0,3),x+44,yy,1,'#80f0c0',0);}else if(now)gx(g,'NEXT',x+44,yy,1,'#ffd848',0);});
}});
/** Doors into other rooms. o.c colour, o.t what it says over the top, o.star, o.big */
defObj('ch08b_door',{w:2,h:1,doorX:0,size:o=>[o&&o.big?70:38,o&&o.big?58:52],art(p,o){const W=p.w,c=ramp(o.c||'#a83c58'),g=ramp('#e0a840');p.rect(1,10,W-2,p.h-11,g[2]);p.rect(1,10,W-2,2,g[4]);p.rect(1,10,2,p.h-11,g[3]);p.rect(W-3,10,2,p.h-11,g[1]);const mid=W/2;
  for(const[a,b]of[[4,mid-1],[mid,W-4]]){p.rect(a,13,b-a,p.h-15,c[2]);p.rect(a,13,b-a,1,c[4]);p.rect(a,13,1,p.h-15,c[3]);p.rect(a+3,18,b-a-6,11,o.glass?'#f8e0a0':c[1]);if(o.glass)p.rect(a+3,18,3,6,'#fffbe0');p.rect(a+3,33,b-a-6,p.h-38,c[1]);}
  p.rect(mid-4,31,2,6,g[4]);p.rect(mid+2,31,2,6,g[4]);p.rect(mid-1,13,1,p.h-15,c[0]);if(o.star)p.sprite(mid-5,18,['....s....','...sss...','sssssssss','.sssssss.','..sssss..','.sss.sss.','.ss...ss.'],{s:'#f8d848'});
  const t=o.t||'';p.rect(Math.max(0,mid-t.length*2-4),0,Math.min(W,t.length*4+7),9,'#241838');p.rect(Math.max(0,mid-t.length*2-4),0,Math.min(W,t.length*4+7),1,g[3]);px(p,t,mid,2,'#ffe080',.5);p.outline();}});
/** Framed things on the wall of the Hall of Champions */
defObj('ch08b_frame',{w:2,h:1,solid:false,oy:-3,size:[36,32],art(p,o){const g=ramp(o.dull?'#8c7860':'#d8a030');p.rect(1,1,34,28,g[2]);p.rect(1,1,34,2,g[4]);p.rect(1,27,34,2,g[0]);p.rect(1,1,2,28,g[3]);const k=o.k,b={first:'#c8b090',doctor:'#a8a0a8',many:'#5c4c80',names:'#f0e4c8',you:'#5c1838',vacant:'#30244c',youth:'#b8c8a0'}[k]||'#c0b0a0';p.rect(4,4,28,22,b);
  if(k==='first'){p.rect(4,20,28,6,'#a08868');p.limb([[14,25],[14,17]],3.4,3,'#785c48');p.ball(14,12,3.6,4,'#a8683c');p.rect(10,9,8,3,'#3c6a3c');p.rect(17,11,3,3,'#3c6a3c');p.limb([[17,17],[23,16]],1.4,1.2,'#a8683c');p.ball(25,14,2.4,1.8,'#f4ecd8');p.set(23,14,'#a86838');}
  if(k==='doctor'){p.rect(4,19,28,7,'#888088');p.gpoly([[9,25],[10,14],[17,14],[18,25]],ramp('#f4f6fa'));p.ball(13.5,10,3.4,4,'#ead0b0');p.rect(10,6,7,2,'#4a4654');p.rect(10,9,7,2,'#16121c');p.limb([[21,24],[29,23]],2.4,2,'#c86050');p.ball(30,22,2.2,2.2,'#d8a078');p.rect(18,18,5,3,'#f4f6fa');p.rect(22,17,3,3,'#f8f8f0');}
  if(k==='many')for(let j=0;j<4;j++)for(let i=0;i<6;i++){const q=(i*7+j*5)%6;p.rect(5+i*4.6,5+j*5.2,4,4.4,['#e8d8b8','#d8c8e0','#c8d8e0'][q%3]);p.ball(6.6+i*4.6,7.4+j*5.2,1,1.2,['#c88858','#8a5638','#f0c8a0'][q%3]);p.set(6+i*4.6,5+j*5.2,['#a83848','#4868b0','#58a058'][(q+j)%3]);}
  if(k==='names'){for(let j=0;j<7;j++){const w=[18,22,14,20,9,24,12][j];p.rect(6,6+j*2.8,w,1,'#584868');if(j%2===0)p.rect(5,6+j*2.8,w+2,1,'#c84858');}}
  if(k==='you'){for(let i=0;i<8;i++){const a=i*.785;p.poly([[18,15],[18+Math.cos(a)*22,15+Math.sin(a)*22],[18+Math.cos(a+.35)*22,15+Math.sin(a+.35)*22]],'#8c2848');}p.rect(4,4,28,1,g[4]);p.gpoly([[12,25],[13,18],[23,18],[24,25]],ramp('#d84848'));p.ball(18,13,4.4,5,'#f4c49c');p.rect(13,7,10,3,'#e03c30');p.rect(12,10,5,1,'#e03c30');p.set(16,13,'#302030');p.set(20,13,'#302030');p.rect(16,16,4,1,'#a04840');p.limb([[23,19],[28,12]],1.8,1.6,'#d84848');p.limb([[13,19],[8,12]],1.8,1.6,'#d84848');}
  if(k==='vacant'){px(p,'KING OF',18,7,'#ffe080',.5);px(p,'ALL BUGS',18,13,'#ffe080',.5);p.rect(8,20,20,4,'#c8bcd8');p.rect(10,21,16,2,'#30244c');}
  p.outline();}});
/** A vending machine, pinned, with a plaque */
defObj('ch08b_vend',{w:3,h:2,size:[54,46],art(p){const r=ramp('#d83c48'),w=ramp('#8a5c44');p.ell(27,43,25,3,'#1e14324d');p.rect(2,32,50,11,w[2]);p.rect(2,32,50,2,w[4]);p.rect(2,41,50,2,w[0]);p.rect(18,35,18,5,'#e8c048');px(p,'1-2-3',18,35,'#584010');
  p.gpoly([[5,16],[46,12],[50,28],[8,32]],r);p.poly([[5,16],[46,12],[46,14],[5,18]],r[4]);p.poly([[10,19],[34,17],[36,27],[13,29]],'#382040');for(let i=0;i<4;i++)for(let j=0;j<2;j++)p.rect(12+i*6,20-i*.5+j*5,4,3,['#f8d048','#58b8e0','#70c868','#f080a8'][(i+j)%4]);p.rect(39,16,5,4,'#e8e0e8');p.rect(40,23,6,3,'#301828');p.line(14,31,12,36,r[0],2);
  p.line(22,13,26,30,'#e8d8b0',2);p.line(36,12,38,29,'#e8d8b0',2);p.poly([[46,14],[53,22],[49,26]],r[1]);p.outline();p.set(20,10,'#ffe860');p.set(28,7,'#ffe860');p.set(36,9,'#ffe860');}});
/** Foam fingers, masks for children, EL REY tea towels */
defObj('ch08b_merch',{w:3,h:1,counter:true,size:[52,50],light:{y:-20,r:34,c:'#ffd890',a:.6},art(p){const w=ramp('#5c3c8c'),t=ramp('#e0a840');p.ell(26,47,24,3,'#1e14324d');p.rect(1,30,50,17,w[2]);p.rect(1,30,50,2,w[4]);p.rect(1,45,50,2,w[0]);px(p,'FANS',26,36,'#ffe080',.5);for(const x of[2,47])p.rect(x,6,3,26,t[2]);p.gpoly([[0,8],[52,8],[52,1],[0,1]],ramp('#d83c50'));px(p,'EL REY',26,2,'#fff0c0',.5);
  const y=ramp('#f8c838');for(const x of[8,17]){p.rect(x,20,6,9,y[2]);p.rect(x+1,13,2,8,y[2]);p.rect(x,20,1,9,y[4]);p.rect(x+3,23,2,2,'#d84040');}
  [['#3c6a3c','#f0c030',27],['#d83c48','#f4f0e8',35],['#5048b8','#48e0d0',43]].forEach(([a,b,x])=>{p.ball(x,24,3.6,4.4,ramp(a));p.rect(x-1,20,2,8,b);p.set(x-2,24,'#fff');p.set(x+1,24,'#fff');});p.rect(6,29,42,2,w[4]);p.outline();}});

// ── the arcade ──────────────────────────────────────────────
/** One cabinet per game. o.g which, o.off a dust sheet */
const CABC={runner:'#e860a0',cicada:'#f0903c',strider:'#3ca0e0',sudoku:'#8c98a8',dungball:'#a8703c',dragonfly:'#38b878',flight:'#5c60d0',sorting:'#d8b040',crane:'#e05058'};
const SCR={
  runner:(p,x,y,f)=>{p.rect(x,y,14,12,'#582878');p.rect(x,y+9,14,3,'#e888c0');p.ell(x+11,y+3,2,2,'#fff0b0');p.rect(x+3+f%2,y+6-(f===1?2:0),2,3,'#f84040');p.rect(x+10-f*2,y+7,2,2,'#80f0a0');},
  cicada:(p,x,y,f)=>{p.rect(x,y,14,12,'#241848');for(let i=0;i<4;i++){p.rect(x+1+i*3.4,y+((i*4+f*3)%10),3,2,['#ff6080','#ffd040','#60e080','#60b0ff'][i]);}p.rect(x,y+10,14,1,'#fff');},
  strider:(p,x,y,f)=>{p.rect(x,y,14,12,'#2c78c0');for(let j=0;j<3;j++)p.rect(x+(j*5+f*2)%11,y+2+j*4,4,1,'#a0e0ff');p.line(x+4,y+5,x+9,y+8,'#182848',1);p.line(x+9,y+5,x+4,y+8,'#182848',1);p.rect(x+5,y+6,4,1,'#182848');},
  sudoku:(p,x,y,f)=>{p.rect(x,y,14,12,'#f0f0e0');for(let i=1;i<4;i++){p.rect(x+i*3.5,y,1,12,'#8890a0');p.rect(x,y+i*3,14,1,'#8890a0');}p.rect(x+2+f*3,y+4,1,2,'#d84050');p.rect(x+5,y+7,2,1,'#4060c0');},
  dungball:(p,x,y,f)=>{p.rect(x,y,14,12,'#d8b070');p.ball(x+8+f*.6,y+6,3,3,ramp('#7a5030'));p.rect(x+3+f*.6,y+7,2,3,'#302840');p.ell(x+12,y+10,1.6,1,'#584028');},
  dragonfly:(p,x,y,f)=>{p.rect(x,y,14,12,'#181038');p.poly([[x,y+12],[x+6,y+5],[x+8,y+5],[x+14,y+12]],'#30305c');p.rect(x+1,y+2,2,6,['#ff60c0','#60f0ff'][f%2]);p.rect(x+11,y+1,2,7,['#ffe060','#80ff90'][f%2]);p.rect(x+6,y+8,2,3,'#50e080');p.rect(x+3,y+8+(f%2),8,1,'#c0f8ff');},
  flight:(p,x,y,f)=>{p.rect(x,y,14,12,'#100c30');for(let i=0;i<6;i++)p.set(x+(i*5)%14,y+(i*3+f*2)%12,'#fff');p.ell(x+11,y+3,2.4,2.4,'#e0e0d0');p.ell(x+6,y+8,3.4,1.6,'#60e0c0');p.rect(x+5,y+6,2,1,'#c0fff0');},
  sorting:(p,x,y,f)=>{p.rect(x,y,14,12,'#584838');p.rect(x,y+7,14,2,'#282430');for(let i=0;i<3;i++)p.rect(x+(i*6+f*1.5)%13,y+4,3,3,['#f0505c','#3c9cf0','#f8c030'][i]);},
  crane:(p,x,y,f)=>{p.rect(x,y,14,12,'#a8e8f0');p.line(x+4+f,y,x+4+f,y+4,'#606880',1);p.rect(x+2+f,y+4,5,1,'#606880');for(let i=0;i<5;i++)p.ball(x+2+i*2.6,y+10-(i%2),1.8,1.8,['#f080a8','#f8d048','#80d088','#8898f0','#f09050'][i]);}};
defObj('ch08b_cab',{w:1,h:1,frames:4,fps:3,size:[24,50],get light(){return{y:-26,r:30,c:'#c8b0ff',a:.75};},art(p,o,s,f){const c=ramp(CABC[o.g]||'#888');p.ell(12,47,10,2.6,'#1e143266');
  if(o.off){const w=ramp('#d8d0dc');p.gpoly([[4,8],[20,8],[23,46],[1,46]],w);for(const x of[6,11,16])p.curve(x,10,x+1,28,x-1,45,w[1],1);p.rect(5,20,14,8,'#f8f0dc');px(p,'SOON',12,22,'#a04858',.5);p.outline();return;}
  p.rect(2,8,20,38,c[1]);p.rect(3,8,18,37,c[2]);p.rect(3,8,1,37,c[4]);p.rect(2,1,20,8,c[3]);p.rect(3,2,18,6,'#241838');px(p,{runner:'RUN',cicada:'LOUD',strider:'ROW',sudoku:'FORM',dungball:'ROLL',dragonfly:'FLY',flight:'MOON',sorting:'POST',crane:'GRAB'}[o.g]||'?',12,2.5,['#ffe860','#ffffff','#ffe860','#ffd040'][f],.5);
  p.rect(4,11,16,14,'#100c20');SCR[o.g]&&SCR[o.g](p,5,12,f);p.poly([[5,12],[9,12],[5,16]],'#ffffff40');
  p.gpoly([[1,28],[23,28],[21,24],[3,24]],c);p.rect(1,28,22,3,c[1]);p.line(7,27,7,24,'#383048',1);p.ball(7,23.4,1.4,1.4,'#e84050');p.rect(13,25,2,2,'#60e0a0');p.rect(17,25,2,2,'#f8d048');p.rect(8,34,8,6,c[0]);p.rect(11,35,2,3,'#f8c848');p.rect(3,44,18,2,c[0]);p.outline();}});
/** Prizes. The one on the top shelf has been there since they opened. */
defObj('ch08b_prizes',{w:4,h:1,counter:true,frames:4,fps:1,size:[68,58],light:{y:-26,r:46,c:'#ffb0e0',a:.8},art(p,o,s,f){const w=ramp('#5c3c9c');p.ell(34,55,32,3,'#1e14324d');p.rect(2,2,64,40,w[1]);p.rect(4,4,60,36,'#2c1c50');for(const y of[17,30])p.rect(3,y,62,2,w[4]);p.rect(1,36,66,19,w[2]);p.rect(1,36,66,3,w[4]);p.rect(1,53,66,2,w[0]);px(p,'PRIZES',34,44,'#ffe080',.5);
  if(!o.sold){const a=ramp('#c87848');p.gpoly([[24,16],[10,6],[12,14],[20,17]],a);p.gpoly([[44,16],[58,6],[56,14],[48,17]],a);p.ball(34,12,5,5,a);p.set(20,10,'#fff0c0');p.set(48,10,'#fff0c0');if(f!==2){p.rect(31,11,2,2,'#201828');p.rect(36,11,2,2,'#201828');}else{p.rect(31,12,2,1,'#201828');p.rect(36,12,2,1,'#201828');}}
  ['#f080a8','#58b8e0','#f8d048','#80d088'].forEach((c,i)=>{p.ball(11+i*15,25,4,4,ramp(c));p.set(9+i*15,24,'#201828');p.set(12+i*15,24,'#201828');});for(let i=0;i<9;i++)p.rect(6+i*6.6,32,4,4,['#e85868','#f8f0e0','#6090e0'][i%3]);p.outline();}});
/** Change machine */
defObj('ch08b_tickets',{w:1,h:1,frames:2,fps:2,size:[22,40],light:{y:-20,r:24,c:'#ffe890',a:.6},art(p,o,s,f){const y=ramp('#e8b430');p.ell(11,37,9,2.4,'#1e14324d');p.rect(3,4,16,33,y[2]);p.rect(3,4,16,2,y[4]);p.rect(3,4,1,33,y[4]);p.rect(18,4,1,33,y[1]);p.rect(5,8,12,8,'#241838');px(p,f?'WIN':'YAY',11,9.6,'#80f0c0',.5);p.rect(6,20,10,3,'#584010');for(let i=0;i<3;i++)p.rect(8+i,23+i*4,6,3,i%2?'#f8f0e0':'#f090a8');p.outline();}});

// ── the cafe ────────────────────────────────────────────────
/** The window on the avenue. What's in it depends on what kind of night it is. */
defObj('ch08b_window',{w:4,h:1,solid:false,oy:-2,frames:4,fps:3,size:[68,34],light:{y:-10,r:46,c:'#ffd8a8',a:.6},art(p,o,s,f){const w=ramp('#a0603c'),n=o.k==='night',d=o.k==='dusk';p.rect(1,1,66,31,w[2]);p.rect(1,1,66,2,w[4]);p.rect(4,4,60,23,n?'#202850':d?'#e88c70':'#98d4f0');if(d)p.rect(4,4,60,8,'#8c5c98');
  const T=n?['#141a3c','#1c2448']:d?['#5c3c70','#704878']:['#78a8d0','#88b8dc'];[[5,14,8],[14,9,7],[22,16,9],[32,8,8],[41,13,9],[51,10,7],[58,15,6]].forEach(([x,y,W],i)=>{p.rect(x,y,W,27-y,T[i%2]);if(n||d)for(let k=0;k<5;k++)if((k*3+i)%4<2)p.rect(x+1+(k%2)*3,y+2+k*2.2,1,1,'#ffe890');});
  if(n)for(let i=0;i<9;i++)p.line(6+(i*7+f*2)%58,5+(i*5)%16,5+(i*7+f*2)%58,8+(i*5)%16,'#8098d0',1);p.rect(33,4,2,23,w[3]);p.rect(1,27,66,4,w[3]);p.rect(1,27,66,1,w[4]);p.rect(1,31,66,1,w[0]);for(const x of[8,24,46,60]){p.ball(x,25,3,2.4,ramp('#58a858'));p.rect(x-2,26,5,3,'#c86848');}p.outline();}});
/** Yesterday's chess, and the ten years before that */
defObj('ch08b_chess',{w:2,h:1,counter:true,size:[36,30],art(p,o){const w=ramp('#a87048');p.ell(18,27,15,3,'#1e14324d');p.limb([[18,16],[18,26]],2.4,2,w[1]);p.ell(18,27,8,2,w[0]);p.ell(18,14,17,8,w[2]);p.ell(18,13,16,7,w[3]);for(let j=0;j<6;j++)for(let i=0;i<8;i++)p.rect(10+i*2,8+j*2,2,2,(i+j)%2?'#f8ecd0':'#704838');const B=o.done?[[12,9,1],[22,15,0]]:[[11,8,1],[15,9,1],[21,8,1],[13,13,0],[19,15,0],[23,14,0],[17,12,1]];for(const[x,y,c]of B){p.rect(x,y-2,2,3,c?'#302838':'#fffdf4');p.set(x,y-3,c?'#302838':'#fffdf4');}p.outline();}});
look('ch08b_granny','old1',{topC:'#9c7cc0',topC2:'#f8e8f0',bottomC:'#6c5890',hair:'#e8e4f0',hairStyle:'bun',extra:[],glasses:'half',glassesC:'#c8a048',pose:'clasp',backdrop:['#c0a8d8','plain']});
/** Tonight's poster */
defObj('ch08b_poster',{w:2,h:1,solid:false,oy:-3,size:[34,40],art(p){const c=ramp('#d83c50');p.rect(1,1,31,38,'#fff0c8');p.rect(3,3,27,34,c[2]);for(let i=0;i<9;i++){const a=i*.698;p.poly([[16,19],[16+Math.cos(a)*24,19+Math.sin(a)*24],[16+Math.cos(a+.35)*24,19+Math.sin(a+.35)*24]],c[1]);}p.rect(1,1,31,2,'#fff0c8');p.rect(1,37,31,2,'#e0c890');p.rect(1,1,2,38,'#fff0c8');p.rect(30,1,2,38,'#e0c890');
  const g=['#1c3a20','#2c5c30','#3c8040','#60a850','#a0d870'];p.ball(16,20,7,6,g);p.limb([[16,15],[17,8],[23,6]],2.4,1,g);p.limb([[17,19],[22,15],[24,11]],1.4,.8,g);p.rect(12,18,3,2,'#f8d848');p.rect(18,18,3,2,'#f8d848');px(p,'TONIGHT',16,28,'#fff8e0',.5);p.rect(7,34,18,1,'#fff8e0');p.outline();}});
/** Steinbeck's chalkboard. He draws better than you'd think, with a hoof. */
defObj('ch08b_chalk',{w:2,h:1,size:[38,44],art(p){const w=ramp('#a87048'),b=ramp('#385c50');p.ell(19,41,15,2.4,'#1e14324d');p.line(6,6,3,41,w[2],2);p.line(32,6,35,41,w[1],2);p.rect(2,3,34,27,w[2]);p.rect(2,3,34,1,w[4]);p.rect(4,5,30,22,b[1]);p.rect(4,5,30,1,b[0]);
  const c='#f0f4e8';p.curve(8,14,11,9,14,14,c,1);p.curve(8,14,11,17,14,14,c,1);p.line(11,12,11,8,c,1);p.line(17,13,21,13,c,1);p.line(19,11,21,13,c,1);p.line(19,15,21,13,c,1);p.curve(24,13,26,8,29,12,c,1);p.curve(24,13,26,16,29,12,c,1);p.line(27,14,31,9,'#f8d048',1);p.rect(7,20,20,1,'#f0a0a0');p.rect(7,23,13,1,'#a0d8f0');p.rect(3,30,32,2,w[1]);p.rect(8,29,4,1,'#fff');p.rect(14,29,3,1,'#f8d048');p.outline();}});
/** Where wrestlers come out */
defObj('ch08b_curtain',{w:5,h:1,solid:['##.##'],frames:4,fps:2,size:[84,46],light:{y:-16,r:50,c:'#ffb0e0',a:.8},art(p,o,s,f){const c=ramp('#b02c58'),g=ramp('#e0a840'),d=ramp('#30284c');for(const x of[1,74]){p.rect(x,6,9,39,d[2]);p.rect(x,6,9,1,d[4]);for(let i=0;i<4;i++)p.ball(x+4.5,12+i*9,2,2,(i+f)%2?'#fff0b0':'#e08040');}p.rect(1,1,82,9,g[2]);p.rect(1,1,82,2,g[4]);p.rect(1,8,82,2,g[0]);for(let i=0;i<11;i++)p.rect(5+i*7.2,4,3,3,(i+f)%2?'#fff8d0':'#c86828');
  p.rect(10,10,64,35,'#140c24');for(let i=0;i<5;i++){p.gpoly([[10+i*5,10],[16+i*5,10],[14+i*4+(f%2)*.5,45],[10+i*4,45]],c);p.gpoly([[69-i*5,10],[75-i*5,10],[75-i*4,45],[71-i*4-(f%2)*.5,45]],c);}p.outline();}});
/** Nothing at all, but you can read it (the wall of names stands behind it) */
defObj('ch08b_blank',{w:1,h:1,solid:false,draw(){}});
const plinth=(p,W,t)=>{const m=ramp('#9088a8');p.ell(W/2,p.h-3,W/2-2,2.6,'#1e14324d');p.rect(3,p.h-14,W-6,11,m[2]);p.rect(3,p.h-14,1,11,m[4]);p.rect(1,p.h-16,W-2,3,m[3]);p.rect(1,p.h-16,W-2,1,m[4]);p.rect(1,p.h-4,W-2,2,m[1]);px(p,t,W/2,p.h-11,'#3c3454',.5);};
defObj('ch08b_plinth',{w:1,h:1,size:[22,20],art(p){plinth(p,22,'???');p.outline();}});
/** The solid gold beetle. It is very lifelike. */
defObj('ch08b_goldbug',{w:1,h:1,frames:12,fps:2,size:[22,36],light:{y:-18,r:28,c:'#ffe080',a:.8},art(p,o,s,f){plinth(p,22,'GOLD');const g=['#7c4c10','#b87818','#e8b430','#f8dc70','#fff8d0'];const y=f===7?1:0;p.ball(11,12+y,6.4,6,g,{spec:true});p.line(11,7+y,11,17+y,g[0],1);p.ball(11,5+y,3,2.6,g);for(const d of[-1,1]){p.line(11+d*5,9+y,11+d*9,7+y,g[1],1);p.line(11+d*6,13+y,11+d*9,14+y,g[1],1);p.line(11+d*5,16+y,11+d*8,19+y,g[1],1);}const b=f===10;p.set(9,4+y,b?g[1]:'#201008');p.set(12,4+y,b?g[1]:'#201008');p.outline();p.set(14,8+(f%4),'#fff');}});
// ── where we are up to ──────────────────────────────────────
const lateNight=()=>flag('c8_robbed')&&!questReached('c10')||G.quest==='c8_lab'||G.quest==='c8_chase';
const afterTower=()=>questReached('c10')||flag('gameDone');
const tonight=()=>G.quest==='c8_dome'&&!flag('c8b_won');
const rounds=()=>['c8b_r1','c8b_r2','c8b_r3','c8b_won'].filter(k=>flag(k)).length;
/** One line for each part of the story: today, tonight (after the robbery), after the tower, after everything. */
const L4=(day,late,later,end)=>flag('gameDone')?(end||later||day):questReached('c10')?(later||day):lateNight()?(late||day):day;
/** While the tournament is on: before it starts, then after round one, two and three; then after the final. */
const R5=(...a)=>a[Math.min(rounds(),a.length-1)];
const boxes=x=>Array.isArray(x)?x:[x];
/** Rows for a room: w by h, `top` rows of back wall, then patches [x,y,w,h,char]. */
function room(w,h,top,f,bits=[]){const g=Array.from({length:h},(_,y)=>Array.from({length:w},(_,x)=>y<top||y===h-1||x===0||x===w-1?'#':f));for(const[x,y,a,b,c]of bits)for(let j=0;j<b;j++)for(let i=0;i<a;i++)g[y+j][x+i]=c;return g.map(r=>r.join(''));}

// ═══ THE FOYER ═══════════════════════════════════════════════
defMap('bugdome',{
  name:'THE BUG DOME',theme:'ch08b_foyer',music:'dome',light:'day',start:[13,16],startDir:'up',gates:{door:[13,16],hall:[23,4],fighters:[3,4],ring:[13,4]},
  rows:room(27,18,3,'_',[[1,3,25,1,'"'],[1,16,25,1,'"'],[1,3,1,14,'"'],[25,3,1,14,'"'],[10,7,7,5,'"'],[12,3,3,14,'c'],[11,8,5,3,'c'],[12,17,3,1,'c']]),
  objects:[
    ['ch08b_door',12,2,{big:true,w:3,glass:true,t:'THE RING',c:'#5c3c9c',door:{to:'domearena',at:'stands',dx:1,need:()=>flag('c8b_won')||flag('gameDone'),no:noRing}}],
    ['ch08b_door',3,2,{t:'FIGHTERS',c:'#3c7c80',door:{to:'domelocker',at:'door',dx:0,need:()=>flag('c8b_name'),no:noLocker}}],
    ['ch08b_door',23,2,{t:'CHAMPS',c:'#a8783c',door:{to:'domehall',at:'door',dx:0}}],
    ['ch08b_statue',12,8,{text:['*EL REY HÉRCULES.* Nine years. No defeats. No days off.','Somebody has been polishing one of the toes. It\'s worn *flat*.']}],
    ['ch08b_bracket',6,2,{text:bracketText}],['ch08b_poster',17,2,{}],
    ['desk_reception',3,7,{}],['velvet_rope',2,9,{}],['ch08b_merch',20,7,{}],
    ['vending',25,10,{text:['*Out of order.* It was *pinned*. It has asked for some time off.']}],['vending',25,11,{color:'#58b078',text:'Beetle Juice. *Contains no beetle. Contains no juice.*'}],
    ['trophy',11,4,{v:0}],['trophy',15,4,{v:1}],['plant_pot',1,3,{}],['plant_pot',25,3,{}],['plant_pot',10,16,{}],['plant_pot',16,16,{}],
    ['velvet_rope',11,5,{h:2,w:1}],['velvet_rope',15,5,{h:2,w:1}],['bench',2,14,{}],['bench',5,14,{}],['bench',20,14,{}],['bench',23,14,{}],
  ],
  npcs:[
    {id:'d_dolores',x:4,y:6,dir:'down',noturn:true,talk:doloresTalk},
    {id:'d_phil',sprite:'man3',name:'PHIL, SOUVENIRS',x:21,y:6,dir:'down',noturn:true,talk:philTalk},
    {id:'d_fan1',sprite:'punk',name:'BIGGEST FAN',x:9,y:6,dir:'right',move:'look',talk:s=>fanTalk(s,1)},
    {id:'d_fan2',sprite:'woman4',name:'ALSO BIGGEST FAN',x:9,y:8,dir:'up',talk:s=>fanTalk(s,2)},
    {id:'d_fan3',sprite:'kid2',name:'BOY WITH A SIGN',x:18,y:11,dir:'down',move:'wander',range:2,talk:s=>fanTalk(s,3)},
    {id:'d_fan4',sprite:'man5',name:'MAN WHO GOT LOST',x:6,y:13,dir:'down',talk:s=>fanTalk(s,4)},
    {id:'d_mum',sprite:'woman1',name:'BOY\'S MOTHER',x:21,y:13,dir:'left',talk:s=>fanTalk(s,5)},
  ],
  exits:[{x:12,y:17,w:3,h:1,to:'mushicity',at:'dome',dir:'down',fixed:true}],
});

// ═══ THE LOCKER ROOM ═════════════════════════════════════════
defMap('domelocker',{
  name:'BUG DOME, LOCKER ROOM',theme:'ch08b_locker',music:'dome',light:'day',start:[4,13],startDir:'up',gates:{door:[4,13],ring:[11,4],star:[19,4]},
  rows:room(23,15,3,'_',[[1,3,21,1,'"'],[8,6,7,5,'"'],[3,14,2,1,'c'],[10,3,2,3,'c'],[18,3,2,2,'c']]),
  objects:[
    ['ch08b_door',10,2,{t:'RING',c:'#5c3c9c',glass:true,id:'ringdoor',door:{to:'domearena',at:'tunnel',dx:1,need:()=>false,no:ringDoor}}],
    ['ch08b_door',18,2,{t:'EL REY',c:'#c89030',star:true,door:{to:'domelocker',at:'star',dx:0,need:()=>false,no:starDoor}}],
    ['ch08b_lockers',1,3,{v:0,text:lockerText(0)}],['ch08b_lockers',4,3,{v:1,text:lockerText(1)}],['ch08b_lockers',7,3,{v:2,text:lockerText(2)}],
    ['ch08b_mirror',13,2,{}],['ch08b_mirror',15,2,{}],['ch08b_chalk',20,5,{text:chalkText}],
    ['bench',9,8,{}],['bench',12,8,{}],['ch08b_table',2,8,{text:'A massage table. The towel has been folded into a *swan*. The other towel has been folded into a towel.'}],
    ['ch08b_bath',18,11,{text:['An ice bath. There\'s a *duck* in it.','The duck is wearing a tiny towel round its neck. It looks *ready*.']}],['ch08b_bag',7,12,{text:'A punch bag. Somebody has drawn a sad face on it, and then, by the look of it, *apologised*.'}],['ch08b_weights',9,12,{}],
    ['plant_pot',21,13,{if:'!c8b_unseen',label:'Look',talk:plantTalk}],['basket',1,12,{}],['basket',13,12,{}],
  ],
  npcs:[
    {id:'steinbeck',x:12,y:5,dir:'down',noturn:true,if:()=>flag('c8b_name')&&(!flag('c8b_won')||G.quest==='c8_dome'),talk:steinTalk},
    {id:'d_dentist',x:5,y:10,dir:'right',if:()=>flag('c8b_name'),talk:dentistTalk},
    {id:'nanny',name:'OLD LADY, KNITTING',sprite:'ch08b_granny',x:12,y:7,dir:'down',if:()=>flag('c8b_r1')&&!flag('c8b_r2'),talk:grannyTalk},
    {id:'d_nan',x:12,y:7,dir:'down',if:()=>flag('c8b_r2'),talk:nanTalk},
    {id:'d_mgmt',x:15,y:11,dir:'left',if:()=>flag('c8b_r2')&&!flag('c8b_r3'),talk:mgmtTalk},
    {id:'d_mgmt2',x:15,y:11,dir:'left',if:()=>flag('c8b_r3'),talk:keithTalk},
    {id:'d_unseen',x:20,y:13,dir:'left',if:'c8b_unseen',talk:unseenTalk},
    {id:'elrey',x:19,y:6,dir:'left',if:()=>flag('c8b_won')&&G.quest!=='c8_dome',talk:elreyTalk},
  ],
  exits:[{x:3,y:14,w:2,h:1,to:'bugdome',at:'fighters',dir:'down',fixed:true}],
});

// ═══ THE HALL OF CHAMPIONS ═══════════════════════════════════
defMap('domehall',{
  name:'HALL OF CHAMPIONS',theme:'ch08b_hall',music:'dome',light:'day',start:[4,11],startDir:'up',gates:{door:[4,11]},
  rows:room(25,13,3,'_',[[1,3,23,1,'"'],[1,11,23,1,'"'],[1,3,1,9,'"'],[23,3,1,9,'"'],[3,12,2,1,'c'],[3,6,19,3,'c'],[3,9,2,3,'c']]),
  objects:[
    ['ch08b_frame',3,2,{k:'first',solid:false}],['ch08b_frame',7,2,{k:'many'}],['ch08b_frame',11,2,{k:'doctor',dull:true}],['ch08b_frame',15,2,{k:'names'}],['ch08b_frame',17,2,{k:'names'}],['ch08b_frame',21,2,{k:'vacant',if:()=>flag('c8b_won')}],['ch08b_frame',19,2,{k:'you',if:()=>flag('c8b_won')}],
    ['display_case',3,3,{label:'Look',talk:s=>exhibit(s,'first')}],['display_case',7,3,{label:'Look',talk:s=>exhibit(s,'many')}],['display_case',11,3,{label:'Look',talk:s=>exhibit(s,'doctor')}],
    ['ch08b_blank',15,3,{w:4,label:'Read',talk:wallOfNames}],['champion_belt',20,3,{if:()=>flag('c8b_won'),label:'Look',talk:s=>exhibit(s,'you')}],
    ['ch08b_vend',11,9,{label:'Look',talk:s=>exhibit(s,'vend')}],['velvet_rope',10,9,{h:2,w:1}],['velvet_rope',14,9,{h:2,w:1}],
    ['trophy',1,5,{v:0}],['trophy',1,7,{v:1,color:'silver'}],['trophy',23,5,{v:2}],['trophy',23,7,{v:0,color:'bronze'}],
    ['ch08b_goldbug',18,10,{id:'goldbug',if:()=>!flag('c8b_jewel'),label:'Look',talk:jewelTalk}],['ch08b_plinth',18,10,{if:'c8b_jewel',text:'An empty stand. *"SOLID GOLD BEETLE. DO NOT FEED."*'}],
    ['bench',6,10,{}],['bench',20,10,{}],['plant_pot',9,11,{}],['plant_pot',16,11,{}],
  ],
  npcs:[
    {id:'d_norbert',x:6,y:8,dir:'down',if:()=>!flag('c8b_name')||afterTower(),talk:norbertHall},
    {id:'d_guard',sprite:'postman',name:'GUARD, ON A CHAIR',x:22,y:9,dir:'left',talk:guardTalk},
  ],
  triggers:[{x:3,y:9,w:2,h:3,if:()=>tonight()&&flag('c8b_met')&&!flag('c8b_tour'),run:hallTour}],
  exits:[{x:3,y:12,w:2,h:1,to:'bugdome',at:'hall',dir:'down',fixed:true}],
});

// ═══ THE RING ════════════════════════════════════════════════
const lightNow=()=>{const d=RING.dim;return d>.9?'#24244c':d>.4?'#4c4880':'#9890c8';};
defMap('domearena',{
  name:'BUG DOME, RINGSIDE',theme:'ch08b_arena',music:'dome',light:lightNow,start:[17,23],startDir:'up',gates:{stands:[17,26],tunnel:[17,10],steps:[17,22]},nocompanion:true,nofollow:true,plain:true,
  rows:room(35,29,6,'-',[[0,0,35,6,' '],[11,6,13,5,'e'],[16,11,3,4,'c'],[11,14,13,9,'_'],[16,21,3,8,'c'],[16,28,3,1,'c']]),
  objects:[
    ['ch08b_tron',12,3,{}],['ch08b_curtain',15,8,{id:'curtain'}],['ch08b_vip',26,6,{if:()=>true}],
    ['ring',13,14,{ropes:['#e84050','#f8f4f0','#4878e0']}],
    ['ch08b_desk',20,24,{}],['ch08b_bell',14,24,{label:'Ring',usable:()=>flag('c8b_won'),talk:async s=>{s.sfx('bell');await s.read(pick(['*DING.*','*DING.* Two people start fighting. They apologise.','*DING.* It\'s very hard to stop at one.']));}}],
    ['spotlight',10,10,{aim:[2,3],color:'#f0a0ff',sweep:true}],['spotlight',24,10,{aim:[-2,3],color:'#a0f0ff',sweep:true}],
    ...[10,12,14,16,18,20,22].flatMap(y=>[['ch08b_crowd',6,y,{dir:'right',w:4}],['ch08b_crowd',2,y,{dir:'right',w:4}],['ch08b_crowd',25,y,{dir:'left',w:4}],['ch08b_crowd',29,y,{dir:'left',w:4}]]),
    ['ch08b_crowd',2,26,{dir:'up',w:4}],['ch08b_crowd',6,26,{dir:'up',w:4}],['ch08b_crowd',10,26,{dir:'up',w:5}],['ch08b_crowd',20,26,{dir:'up',w:5}],['ch08b_crowd',25,26,{dir:'up',w:4}],['ch08b_crowd',29,26,{dir:'up',w:4}],
  ],
  npcs:[
    {id:'d_barry',x:20,y:23,dir:'down',noturn:true,talk:s=>commTalk(s)},{id:'d_maureen',x:22,y:23,dir:'down',noturn:true,talk:s=>commTalk(s)},
    {id:'d_doug',x:17,y:15,dir:'down',talk:dougTalk},
    {id:'d_norbert',x:12,y:22,dir:'right',talk:norbertRing},
    {id:'elrey',x:15,y:17,dir:'right',if:()=>flag('c8b_won')&&afterTower(),talk:elreyTalk},
  ],
  update:tickRing,lights:ringLights,drawOver:ringOver,
  exits:[{x:16,y:28,w:3,h:1,to:'bugdome',at:'ring',dir:'down',fixed:true}],
});
function noRing(){return ()=>{};}
function noLocker(){return ()=>{};}
function bracketText(){return ()=>{};}
function doloresTalk(){return ()=>{};}
function philTalk(){return ()=>{};}
function fanTalk(){return ()=>{};}
function ringDoor(){return ()=>{};}
function starDoor(){return ()=>{};}
function lockerText(){return ()=>{};}
function chalkText(){return ()=>{};}
function steinTalk(){return ()=>{};}
function dentistTalk(){return ()=>{};}
function grannyTalk(){return ()=>{};}
function nanTalk(){return ()=>{};}
function mgmtTalk(){return ()=>{};}
function keithTalk(){return ()=>{};}
function plantTalk(){return ()=>{};}
function unseenTalk(){return ()=>{};}
function elreyTalk(){return ()=>{};}
function exhibit(){return ()=>{};}
function wallOfNames(){return ()=>{};}
function jewelTalk(){return ()=>{};}
function norbertHall(){return ()=>{};}
function guardTalk(){return ()=>{};}
function hallTour(){return ()=>{};}
function commTalk(){return ()=>{};}
function dougTalk(){return ()=>{};}
function norbertRing(){return ()=>{};}
function tickRing(){return ()=>{};}
function ringLights(){return ()=>{};}
function ringOver(){return ()=>{};}
const domeText=()=>'x',domeStep=()=>['x','bugdome',[1,1]];
return{text:domeText,map:()=>domeStep()[1],at:()=>domeStep()[2]};
})();
