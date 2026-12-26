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
  d_dentist:{name:'THE DENTIST',sprite:'ch08b_dentist',v:.8},d_wool:{name:'OLD LADY',sprite:'ch08b_granny',v:1.15},d_nan:{name:'LA TORMENTA',sprite:'ch08b_nan',v:1.15},d_mgmt:{name:'THE MANAGEMENT',sprite:'ch08b_mgmt',v:.7},
  d_mgmt2:{name:'JUST KEITH',sprite:'ch08b_keith',v:1},d_doug:{name:'DOUG, REFEREE',sprite:'ch08b_doug',v:.7},d_norbert:{name:'NORBERT, AGE 8',sprite:'ch08b_norbert',v:1.5},
  d_unseen:{name:'THE UNSEEN',sprite:'ch08b_unseen',v:.6},d_tango:{name:'TANGO, LIGHTS AND SMOKE',sprite:'ch08b_tango',v:1.1},d_campeon:{name:'CAMPEÓN',sprite:'bug:hercules',v:.4},
  d_mo:{name:'MO, ARCADE',sprite:'ch08b_mo',v:1.05},d_otto:{name:'OTTO, THE CAFE',sprite:'ch08b_otto',v:.75},d_writer:{name:'THE NOVELIST',sprite:'ch08b_writer',v:.95},
  d_vendo:{name:'THE VENDING MACHINE',sprite:'ch08b_vendo',v:.3},d_ines:{name:'INES',sprite:'ch08b_ines',v:1},d_walt:{name:'WALT',sprite:'ch08b_walt',v:.65},d_crowd:{name:'THE CROWD',pic:null,v:1},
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
look('ch08b_boy','kid3',{mask:true,maskC:'#3c7a44',mask2C:'#f0c030',glasses:'none',skin:'#f0c098',top:'tee',topC:'#f0c030',print:'#c8303c',bottomC:'#3c5c9c',extra:[['cape','#c8303c','#f0c030']],backdrop:['#e8a838','burst'],pose:'joy'});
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
const HYPE={v:.35,to:.35,wave:-99,hush:false,phones:false,side:null};
const RING={cut:null,dim:0,to:0,tron:{m:'idle'},vip:0,flames:0,spot:null,conf:0,hold:{},rope:null,pose:null};
const ringName=()=>(flag('c8b_name')||'THE NEW ONE').replace('PYJ','PAJ');   // it was spelled the other way in older saves
const NAMES=[['THE TEN-YEAR NAP','NAP!'],['SLEEPING BEAUTY','ZZZ!'],['THE PATIENT','ILL!'],['KID PAJAMAS','PJ!']];
const mySign=()=>(NAMES.find(n=>n[0]===ringName())||['','YOU!'])[1];
/** What they have written on their cardboard. It changes its mind about you as the night goes on. */
function signs(){
  if(flag('gameDone'))return[mySign(),'BUG','KING','YAY!'];if(flag('c8b_won'))return[mySign(),'MOM','WOW!','AAH!'];
  if(HYPE.hush)return['FINE','OK.','GOOD','YES.'];if(flag('c8b_r3'))return[mySign(),'REY','AAA!',mySign()];if(flag('c8b_r2'))return[mySign(),'OOH!',mySign(),'ZAP!'];if(flag('c8b_r1'))return['HUH?','ZAP!','OH?','ZAP!'];return['WHO?','REY','BUG','WHO?'];
}
/** The boy in the foyer only has the one piece of card at a time. It always says what he says it says. */
const boySign=()=>L4(R5('REY','WHO?','OOH!','AAAAAA',mySign()),' ','YOU!');
const cardArt=new Map(),card=t=>{let c=cardArt.get(t);if(!c){c=pxCanvas(24,34,p=>{const w=ramp('#a8743c');p.rect(11,13,2,19,w[2]);p.rect(11,13,1,19,w[3]);p.rect(1,1,21,12,'#fff8e4');p.rect(1,1,21,1,'#ffffff');p.rect(1,12,21,1,'#d8c8a8');px(p,t.slice(0,5),12,4,t.includes('A')?'#c8303c':'#3a2c58',.5);p.outline();});cardArt.set(t,c);}return c;};
const BAR='#6c3ca8',barArt=new Map();
function barrier(w){let im=barArt.get(w);if(!im){const c=ramp(BAR);im=pxCanvas(w,17,p=>{p.rect(0,1,w,3,c[3]);p.rect(0,1,w,1,c[4]);p.rect(0,4,w,10,c[2]);p.rect(0,4,w,1,c[1]);p.rect(0,13,w,2,c[0]);for(let i=0;i<w;i+=16){p.rect(i,2,1,12,c[0]);p.rect(i+1,4,1,9,c[3]);p.poly([[i+4,12],[i+8,6],[i+11,6],[i+7,12]],'#f8d048');p.poly([[i+8,12],[i+12,6],[i+13,6],[i+13,8],[i+11,12]],'#f8d048');}p.outline();});barArt.set(w,im);}return im;}
const fake=new Map();
defObj('ch08b_crowd',{w:4,h:1,draw(g,x,y,t,o){
  const sg=signs(),k=o.x+','+o.y+sg.join();let f=fake.get(k);if(!f){f={x:o.x,y:o.y,w:o.w,h:o.h,seed:((o.y>20?o.y:o.y>>1)+(o.x>>2)*2)%4+4*Math.floor(hash2(o.x,o.y,9)*60),o:{w:o.o.w||4,h:o.o.h||1,dir:o.o.dir||'down',signs:sg,barrier:false}};fake.set(k,f);}
  const back=f.o.dir==='up',calm=HYPE.v<.12,im=objArt(OBJ.crowd,f,calm?0:t);
  const wv=t-HYPE.wave-(o.x*2.2+(o.y>20?(40-o.x)*4:0)),up=wv>0&&wv<22?Math.sin(wv/22*Math.PI)*7:0,hop=HYPE.v>.55?Math.abs(Math.sin(t*.17+o.x*1.3+o.y))*3.4*HYPE.v:0;
  const sd=HYPE.side,st=sd&&sd.d===(back?'down':o.x<17?'left':'right')?t-sd.t:99,leap=st<54?Math.abs(Math.sin(st*.24+o.x*.5))*11*(1-st/54):0;
  if(back)g.drawImage(barrier(f.o.w*16),x,y-f.o.h*16-4);
  g.drawImage(im,Math.round(x+(f.o.w*16-im.width)/2),Math.round((y-im.height-up-hop-leap)*2)/2);
  if(!back)g.drawImage(barrier(f.o.w*16),x,y-15);
  if(st<54)for(let i=0;i<3;i++){const h=hash2(o.x+i*3,o.y,Math.floor(st/7));if(h<.55)continue;const fx=Math.round(x+h*60),fy=Math.round(y-24-hash2(i,o.y,st/7|0)*16);g.fillStyle='#ffffff';g.fillRect(fx-1,fy,5,2);g.fillRect(fx+.5,fy-1.5,2,5);}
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
  else if(m.m==='name'){burst(m.c||'#18386c',m.d||'#285898');face(m.b,X0+8,Y0-1);const L=String(m.t).split('|');L.forEach((s,i)=>{const k=clamp(Math.floor(88/(s.length*4)),1,3),yy=Y0+(L.length>1?18+i*20:26);gx(g,s,X0+132,yy+2,k,'#0c0818');gx(g,s,X0+132,yy,k,i?'#ffe890':'#ffffff');});}
  else if(m.m==='word'){g.fillStyle=m.c||'#0c0818';g.fillRect(X0,Y0,TW,TH);const L=String(m.t).split('|'),k=m.k||4;L.forEach((s,i)=>gx(g,s,cx,Y0+TH/2-(L.length*(k*5+4)-4)/2+i*(k*5+4),k,m.f||'#ffe890'));}
  else if(m.m==='hush'){g.fillStyle='#d8dce4';g.fillRect(X0,Y0,TW,TH);gx(g,'SWATCO',cx,Y0+14,4,'#5c6478');gx(g,'PLEASE ENJOY QUIETLY',cx,Y0+46,2,'#8c94a8');g.fillStyle='#8c94a8';g.fillRect(X0+20,Y0+62,TW-40,1);}
  else{const k=Math.floor(t/200)%3;if(k===1&&!flag('gameDone')&&!questReached('c10')){g.fillStyle='#d8dce4';g.fillRect(X0,Y0,TW,TH);gx(g,'SWATCO',cx,Y0+20,4,'#5c6478');gx(g,'A QUIETER TOMORROW',cx,Y0+50,2,'#8c94a8');}
    else{burst('#2c1858','#3c2474');const im=BugArt.get('hercules',{frame:Math.floor(t/24)%2});g.drawImage(im,X0+6,Y0+4);const a=k===2&&flag('c8b_won')?['KING OF|ALL BUGS','VACANT']:['BUG DOME','TONIGHT'];a[0].split('|').forEach((s,i,l)=>gx(g,s,X0+122,Y0+(l.length>1?10+i*18:20),3,'#ffd848'));gx(g,a[1],X0+122,Y0+52,2,t%60<40?'#ff80b0':'#ffe0f0');}}
  g.fillStyle='rgba(255,255,255,.05)';for(let j=0;j<TH;j+=2)g.fillRect(X0,Y0+j,TW,1);g.restore();
}});

/** The private box. It is always dark in there, and there is always a cup on the rail. */
let vipFrame=null;
defObj('ch08b_vip',{w:5,h:2,draw(g,x,y,t){
  if(!vipFrame)vipFrame=pxCanvas(92,68,p=>{const m=ramp('#5c5478'),c=ramp('#8c3454');p.rect(4,6,84,54,m[1]);p.rect(4,6,84,3,m[4]);p.rect(8,11,76,36,'#140e24');p.rect(4,46,84,15,m[2]);p.rect(4,46,84,2,m[4]);p.rect(4,59,84,2,m[0]);for(let i=0;i<5;i++)p.gpoly([[8+i*2.4,11],[14+i*2.6,11],[12+i*1.6,46],[8,46]],c);for(let i=0;i<5;i++)p.gpoly([[78-i*2.4,11],[84,11],[84,46],[80-i*1.6,46]],c);p.rect(6,9,80,3,'#e0a840');p.rect(6,9,80,1,'#f8e090');p.rect(30,1,32,9,m[0]);p.rect(30,1,32,1,m[3]);px(p,'PRIVATE',46,3,'#f8e090',.5);p.outline();});
  g.drawImage(vipFrame,x-6,y-66);
  const s=RING.vip,cx=x+40,b=y-20;if(s){g.save();g.globalAlpha=.95;g.fillStyle='#565684';const up=s===2?-7:0;g.fillRect(cx-7,b-16+up,14,18-up);g.fillRect(cx-8,b-12+up,16,3);g.fillStyle='#c0c4dc';g.beginPath();g.ellipse(cx,b-21+up,5.4,6,0,0,7);g.fill();g.fillStyle='#ecf0f8';g.fillRect(cx-6,b-27+up,12,4);if(s===2){g.fillStyle='#c0c4dc';g.fillRect(cx-9,b-24+up,3,8);g.fillRect(cx+6,b-24+up,3,8);}
    if(t%190>12){g.fillStyle='#303050';g.fillRect(cx-3,b-21+up,2,1);g.fillRect(cx+1,b-21+up,2,1);}g.restore();}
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
  if(!brk)brk=pxCanvas(68,41,p=>{p.rect(1,1,66,38,'#241838');p.rect(1,1,66,2,'#e0a840');p.rect(1,37,66,2,'#a87020');p.rect(1,1,2,38,'#e0a840');p.rect(65,1,2,38,'#c89030');px(p,'TONIGHT',34,5,'#ffe890',.5);p.outline();});
  g.drawImage(brk,x-2,y-41);const n=(flag('c8b_r1')?1:0)+(flag('c8b_r2')?1:0)+(flag('c8b_r3')?1:0)+(flag('c8b_won')?1:0),nm=['DENTIST','TORMENTA','MGMT','EL REY'];
  nm.forEach((s,i)=>{const done=i<n,now=i===n&&flag('c8b_in'),c=done?'#806c98':now&&t%40<26?'#ffffff':'#c0a8e0',yy=y-29+i*6;gx(g,s,x+6,yy,1,c,0);if(done){g.fillStyle='#ff6070';g.fillRect(x+5,yy+2,s.length*4,1);gx(g,mySign().slice(0,3),x+44,yy,1,'#80f0c0',0);}else if(now)gx(g,'NEXT',x+44,yy,1,'#ffd848',0);});
}});
/** Doors into other rooms. o.c colour, o.t what it says over the top, o.star, o.big */
defObj('ch08b_door',{w:2,h:1,doorX:0,size:o=>[o&&o.big?54:38,45],art(p,o){const W=p.w,c=ramp(o.c||'#a83c58'),g=ramp('#e0a840');p.rect(1,8,W-2,p.h-9,g[2]);p.rect(1,8,W-2,2,g[4]);p.rect(1,8,2,p.h-9,g[3]);p.rect(W-3,8,2,p.h-9,g[1]);const mid=W/2;
  for(const[a,b]of[[4,mid-1],[mid,W-4]]){p.rect(a,11,b-a,p.h-13,c[2]);p.rect(a,11,b-a,1,c[4]);p.rect(a,11,1,p.h-13,c[3]);p.rect(a+3,15,b-a-6,11,o.glass?'#f8e0a0':c[1]);if(o.glass)p.rect(a+3,15,3,6,'#fffbe0');p.rect(a+3,29,b-a-6,p.h-34,c[1]);}
  p.rect(mid-4,28,2,6,g[4]);p.rect(mid+2,28,2,6,g[4]);p.rect(mid-1,11,1,p.h-13,c[0]);if(o.star)p.sprite(mid-5,15,['....s....','...sss...','sssssssss','.sssssss.','..sssss..','.sss.sss.','.ss...ss.'],{s:'#f8d848'});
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
  const y=ramp('#f8c838');for(const x of[5,12]){p.rect(x,20,6,9,y[2]);p.rect(x+1,13,2,8,y[2]);p.rect(x,20,1,9,y[4]);p.rect(x+3,23,2,2,'#d84040');}
  [['#d83c48','#f4f0e8',41,14],['#3c6a3c','#f0c030',37,24],['#5048b8','#48e0d0',44,24]].forEach(([a,b,x,v])=>{p.ball(x,v,3.6,4.4,ramp(a));p.rect(x-1,v-4,2,8,b);p.set(x-2,v,'#fff');p.set(x+1,v,'#fff');});p.rect(6,29,42,2,w[4]);p.outline();}});

// ── things you would not expect to find in a sports hall ────
/** Two sprites that aren't people: MINE[id]={ow(p,view 0 front 1 left 2 back,frame),portrait(p),battler(p)}, on a 48x56 sheet with the ground at G. */
const MINE={},G0=52,mineArt=new Map(),mineOf=(k,f)=>{let c=mineArt.get(k);if(!c){c=f();mineArt.set(k,c);}return c;};
{const{draw,portrait,battler}=Chars;
  Chars.draw=function(g,id,x,y,dir='down',fr=0,o={}){const m=MINE[id];if(id==='ch08b_boy'&&o.ent){const c=card(boySign()),X=Math.round(x)-12+(dir==='left'?-5:5),Y=Math.round(y)-45-(fr?1:0);if(dir==='up'){draw.apply(Chars,arguments);g.drawImage(c,X,Y);}else{g.drawImage(c,X,Y);draw.apply(Chars,arguments);}return;}if(!m)return draw.apply(Chars,arguments);const im=mineOf(id+dir+fr,()=>{const c=pxCanvas(48,56,p=>{p.at(16,0);m.ow(p,{down:0,left:1,right:1,up:2}[dir],fr);p.at(0,0);if(!m.plain)p.outline();});if(dir!=='right')return c;const q=makeCanvas(48,56),h=q.getContext('2d');h.translate(48,0);h.scale(-1,1);h.drawImage(c,0,0);return q;});g.drawImage(im,Math.round(x*2)/2-24,Math.round(y*2)/2-G0-2);};
  Chars.portrait=function(id){const m=MINE[id];return m?mineOf(id+'|p',()=>pxCanvas(76,76,p=>m.portrait(p))):portrait.apply(Chars,arguments);};
  Chars.battler=function(id){const m=MINE[id];return m?mineOf(id+'|b',()=>pxCanvas(64,80,p=>m.battler(p))):battler.apply(Chars,arguments);};}
/** THE VENDING MACHINE, on its feet. Units are the 40x62 cabinet, k is how big to draw it. */
function vendo(p,X0,Y0,k,o={}){
  const R=(x,y,w,h,c)=>p.rect(Math.round(X0+x*k),Math.round(Y0+y*k),Math.max(1,Math.round(w*k)),Math.max(1,Math.round(h*k)),c),Q=(a,c)=>p.poly(a.map(q=>[X0+q[0]*k,Y0+q[1]*k]),c),E=(x,y,a,b,c)=>p.ell(X0+x*k,Y0+y*k,a*k,b*k,c),r=ramp('#d83c48'),g=ramp('#f0c030'),d=ramp('#3c3454');
  if(o.cape)p.gpoly([[X0+2*k,Y0+8*k],[X0+38*k,Y0+8*k],[X0+48*k,Y0+62*k],[X0-8*k,Y0+62*k]],ramp('#4838a0'));
  if(o.boots)for(const x of[3,24]){R(x,58,12,9,d[2]);R(x,58,12,2,d[4]);R(x-2,63,14,4,d[1]);R(x-2,66,14,1,d[0]);}
  R(0,0,40,60,r[2]);R(0,0,40,2,r[4]);R(0,0,2,60,r[3]);R(35,2,5,58,r[1]);R(0,57,40,3,r[0]);
  R(3,4,31,9,'#241838');px(p,o.sign||'SNACKS',X0+18.5*k,Y0+6*k,'#ffe860',.5);
  // the glass, with a mask painted round it
  Q([[1,15],[7,18],[32,18],[36,14],[35,30],[38,38],[30,36],[8,36],[0,40],[3,28]],g[2]);Q([[1,15],[7,18],[32,18],[36,14],[33,20],[6,20]],g[4]);R(5,20,27,15,'#20143c');
  for(let j=0;j<2;j++)for(let i=0;i<5;i++)R(6.5+i*5,29.5+j*3.2,3.4,2.2,['#58b8e0','#f8d048','#70c868','#f080a8'][(i+j*2)%4]);R(5,28.6,27,.8,'#8478b0');
  for(const[x,a]of[[11.5,1],[25.5,-1]]){E(x,25,4.6,3.8,'#fff8d8');E(x+(o.look||0),25.4,1.6,1.9,'#281020');Q([[x-5.6,20.2+(a>0?-1:2.6)],[x+5.6,20.2+(a>0?2.6:-1)],[x+5.6,20],[x-5.6,20]],r[0]);Q([[x-5.4,19.4],[x+5.4,19.4],[x+5.4,a>0?23.6:20.4],[x-5.4,a>0?20.4:23.6]],g[1]);}
  // keypad, coin slot
  // neck brace
  R(-1.4,39,42.8,8,'#f4f0e8');R(-1.4,39,42.8,1.4,'#ffffff');R(-1.4,45.4,42.8,1.6,'#c8c0c8');R(29,39,3,8,'#d8d0d8');R(30,42,1.4,2,'#8c84a0');
  R(6,50,22,6,'#1c1028');R(6,50,22,1.4,r[0]);for(let i=0;i<5;i++)Q([[7+i*4.2,51.2],[10+i*4.2,51.2],[8.5+i*4.2,53.4]],'#fff8f0');
  R(30.4,49,4,6,'#c8c0d0');R(31.6,50,1.6,3,'#282038');
  Q([[29,3],[31,1],[39,8],[37,10]],'#f0d8b0');Q([[37,1],[39,3],[31,10],[29,8]],'#f8e4c0');
}
MINE.ch08b_vendo={
  ow(p,v,fr){const G=G0,b=fr?1:0,r=ramp('#d83c48'),d=ramp('#3c3454'),X=-2,Y=G-26-b;for(const x of[0,9])p.rect(x,G-2-(fr&&(fr===1)===(x===0)?1:0),5,3,d[1]);p.rect(X,Y,19,25,r[2]);p.rect(X,Y,19,1,r[4]);p.rect(X,Y,1,25,r[3]);p.rect(X+16,Y+1,3,24,r[1]);p.rect(X,Y+24,19,1,r[0]);
    if(v===2){for(let i=0;i<5;i++)p.rect(X+4,Y+5+i*2,10,1,r[0]);}else{const o=v===1?-1:0;p.rect(X+2,Y+2,13,3,'#241838');for(let i=0;i<5;i++)p.set(X+4+i*2,Y+3,'#ffe860');p.rect(X+1,Y+6,15,9,'#f0c030');p.rect(X+2,Y+8,13,6,'#20143c');for(const x of[4,10]){p.rect(X+x,Y+9,4,3,'#fff8d8');p.rect(X+x+1+o,Y+10,2,2,'#281020');}p.rect(X+4,Y+8,4,1,'#b87818');p.rect(X+10,Y+8,4,1,'#b87818');for(let i=0;i<4;i++)p.rect(X+3+i*3,Y+13,2,1,['#58b8e0','#f8d048','#70c868','#f080a8'][i]);p.rect(X+4,Y+20,9,3,'#1c1028');for(let i=0;i<4;i++)p.set(X+5+i*2,Y+20,'#fff8f0');}
    p.rect(X-1,Y+15,21,4,'#f4f0e8');p.rect(X-1,Y+18,21,1,'#c8c0c8');},
  portrait(p){p.rect(0,0,76,76,'#e8a838');for(let i=0;i<12;i++){const a=i*.5236;p.poly([[38,38],[38+Math.cos(a)*70,38+Math.sin(a)*70],[38+Math.cos(a+.26)*70,38+Math.sin(a+.26)*70]],'#f4c050');}vendo(p,5,6,1.66,{look:-.6});},
  battler(p){vendo(p,11,9,1,{boots:true,cape:true,look:-1});p.outline();}};
/** He has never seen the ceiling before. */
MINE.ch08b_reydown={plain:true,portrait:()=>{},battler:()=>{},ow(p){
  const im=makeCanvas(48,56),g=im.getContext('2d');Chars.draw(g,'elrey',24,G0+2,'down',0,{t:0});const d=g.getImageData(0,0,48,56).data,G=G0,c=ramp('#c8303c');
  p.gpoly([[-13,G-10],[23,G-12],[28,G-3],[21,G+1],[-9,G+1]],c);p.line(-13,G-10,23,G-12,'#f0c030',1);
  for(let y=14;y<56;y++)for(let x=0;x<48;x++){const i=(y*48+x)*4;if(d[i+3]<200)continue;const isCape=d[i]>150&&d[i+1]<80&&d[i+2]<90;if(isCape)continue;const nx=Math.round(y-31),ny=Math.round(G-5+(24-x)*.72);p.set(nx-2,ny,'#'+[d[i],d[i+1],d[i+2]].map(v=>v.toString(16).padStart(2,'0')).join(''));}}};
/** Where Steinbeck was */
/** And you, showing six thousand people what you're best at. */
MINE.ch08b_napping={plain:true,portrait:()=>{},battler:()=>{},ow(p){
  const im=makeCanvas(48,56),g=im.getContext('2d');Chars.draw(g,'player',24,G0+2,'down',0,{t:0});const d=g.getImageData(0,0,48,56).data;
  for(let y=14;y<56;y++)for(let x=0;x<48;x++){const i=(y*48+x)*4;if(d[i+3]<200)continue;p.set(Math.round(y-36),Math.round(G0-6+(24-x)*.8),'#'+[d[i],d[i+1],d[i+2]].map(v=>v.toString(16).padStart(2,'0')).join(''));}}};
defObj('ch08b_dent',{w:1,h:1,solid:false,flat:true,size:[30,18],art(p){p.ell(15,9,13,7,'#00000022');p.ell(15,10,11,5,'#00000022');p.poly([[17,4],[26,6],[24,13],[15,11]],'#f8f4e4');for(let i=0;i<3;i++)p.line(18,6+i*2,23,7+i*2,'#8890a0');p.ring(20.5,9,3,1.8,'#d84848');}});
/** The machine as the Hall of Champions keeps it now: upright, lit, and rather pleased. */
defObj('ch08b_vendup',{w:3,h:2,frames:2,fps:1,size:[54,74],light:{y:-34,r:44,c:'#ffd0a0',a:.7},art(p,o,s,f){const w=ramp('#8a5c44');p.ell(27,71,25,3,'#1e14324d');p.rect(2,60,50,11,w[2]);p.rect(2,60,50,2,w[4]);p.rect(2,69,50,2,w[0]);p.rect(15,63,24,5,'#e8c048');px(p,'0-2',27,63,'#584010',.5);vendo(p,8,3,.94,{sign:f?'THANKS':'SNACKS'});p.outline();}});
/** Champions nobody remembers, in marble, in their masks */
defObj('ch08b_bust',{w:1,h:1,size:[24,44],art(p,o){const m=ramp('#c8c0d0'),c=ramp(['#d84858','#3c78c8','#48a060','#e0a030','#8858b8','#e07838'][o.v||0]),k=ramp(['#f8e060','#f8f4f0','#f0a8c0','#5c3090','#70e0c0','#283858'][o.v||0]),g=ramp('#e0a840');p.ell(12,41,10,2.6,'#1e14324d');
  p.rect(4,24,16,17,m[2]);p.rect(4,24,2,17,m[4]);p.rect(17,24,3,17,m[1]);p.rect(2,22,20,3,m[3]);p.rect(2,22,20,1,m[4]);p.rect(2,39,20,3,m[1]);p.rect(6,29,11,6,g[2]);p.rect(6,29,11,1,g[4]);px(p,o.t||'?',12,30,'#583c10',.5);
  p.ball(12,20,7,3.4,m);p.rect(9,15,6,5,m[2]);if(o.wide)p.ball(12,11,7.6,6.6,c);else p.ball(12,10.4,6.2,7.4,c);p.rect(8,9,4,3,k[2]);p.rect(13,9,4,3,k[2]);p.rect(9,10,2,1,'#201028');p.rect(14,10,2,1,'#201028');p.rect(10,15,5,1,m[3]);
  if(o.v===0){p.poly([[10,3],[12,0],[14,3]],k[3]);}if(o.v===1){p.rect(11,3,3,6,k[3]);}if(o.v===2){p.ball(6,5,2.4,2.4,c);p.ball(18,5,2.4,2.4,c);}if(o.v===3){p.line(12,4,12,16,k[2]);}if(o.v===4){p.poly([[6,6],[3,1],[9,4]],c[2]);p.poly([[18,6],[21,1],[15,4]],c[2]);}if(o.v===5){p.rect(7,7,11,1,k[2]);p.rect(8,13,9,1,k[2]);}p.outline();}});
/** Wall things for the hall: a pennant, a lit bracket, an empty hook */
defObj('ch08b_pennant',{w:1,h:1,solid:false,oy:-6,size:[16,32],art(p,o){const c=ramp(o.c||'#b03050'),g=ramp('#e8b840');p.rect(1,1,14,3,g[2]);p.rect(1,1,14,1,g[4]);p.gpoly([[2,4],[14,4],[14,26],[8,30],[2,26]],c);p.line(2,26,8,30,g[3]);p.line(8,30,14,26,g[3]);p.ball(8,14,3.4,4.2,g);p.line(8,10,8,18,g[0]);p.line(8,9,11,5.6,g[3]);for(const y of[12,15,18]){p.set(4,y,g[2]);p.set(12,y,g[2]);}p.outline();}});
defObj('ch08b_hook',{w:2,h:1,solid:false,oy:-3,size:[36,32],art(p){const v=ramp('#5c4c84');p.rect(2,3,32,25,v[1]);p.rect(3,4,30,23,v[2]);p.ball(18,6,1.8,1.8,ramp('#e0a840'));p.rect(8,17,20,7,'#f4ecd8');px(p,'SOON',18,18,'#a04858',.5);}});
/** Stick your head through and be El Rey. RING.cut is whoever is behind it. */
let cutBack=null;
defObj('ch08b_cutout',{w:2,h:1,draw(g,x,y,t){
  if(!cutBack)cutBack=pxCanvas(48,66,p=>{const b=ramp('#48a0c8'),s=ramp('#a8683c'),y=ramp('#f0c030'),c=ramp('#c8303c'),w=ramp('#a8743c');p.ell(24,63,20,2.6,'#1e14324d');p.rect(8,52,4,11,w[1]);p.rect(36,52,4,11,w[1]);p.rect(4,2,40,54,w[2]);p.rect(6,4,36,50,b[3]);for(let i=0;i<8;i++){const a=i*.785;p.poly([[24,20],[24+Math.cos(a)*44,20+Math.sin(a)*44],[24+Math.cos(a+.4)*44,20+Math.sin(a+.4)*44]].map(q=>[clamp(q[0],6,41),clamp(q[1],4,53)]),b[4]);}
    p.poly([[13,27],[35,27],[41,53],[7,53]],c[2]);p.poly([[13,27],[17,27],[11,53],[7,53]],c[3]);p.rect(17,29,14,15,s[2]);p.ball(20,32,4.4,3.6,s);p.ball(28,32,4.4,3.6,s);for(let i=0;i<3;i++)p.rect(21,38+i*3,7,1,s[1]);p.limb([[15,31],[9,27],[11,18]],3.2,2.6,s);p.limb([[33,31],[39,27],[37,18]],3.2,2.6,s);p.ball(11,16,3,3,y);p.ball(37,16,3,3,y);p.rect(15,43,18,3,y[2]);p.rect(22,42,4,5,y[4]);p.rect(16,46,16,5,'#2c4a30');p.rect(17,51,5,3,s[2]);p.rect(26,51,5,3,s[2]);
    p.ball(24,17,8.6,9.4,ramp('#3c6a3c'));p.limb([[24,9],[27,5],[33,3]],2.4,1,ramp('#4a3a30'));p.outline();p.ell(24,18,6,6.6,null);for(let q=0;q<24;q++){const a=q/24*6.283;p.set(24+Math.cos(a)*6.6,18+Math.sin(a)*7.2,y[2]);}});
  const X0=x-8,Y0=y-64;g.save();g.beginPath();g.ellipse(X0+24.5,Y0+18.5,6.6,7.2,0,0,7);g.clip();g.fillStyle='#2c4860';g.fillRect(X0+16,Y0+8,18,22);if(RING.cut)Chars.draw(g,RING.cut,X0+24.5,Y0+36,'down',0,{t});g.restore();g.drawImage(cutBack,X0,Y0);
}});
defObj('ch08b_popcorn',{w:2,h:1,frames:4,fps:5,size:[36,52],light:{y:-30,r:34,c:'#ffe0a0',a:.8},art(p,o,s,f){const r=ramp('#d83c50'),w=ramp('#f4ece0'),g=ramp('#e0a840');p.ell(18,49,16,2.6,'#1e14324d');for(const x of[9,27]){p.ball(x,45,4,4,ramp('#584868'));p.ball(x,45,1.4,1.4,g);}p.rect(3,30,30,13,r[2]);for(let i=0;i<5;i++)p.rect(4+i*6,30,3,13,w[3]);p.rect(3,30,30,2,g[3]);p.rect(3,41,30,2,r[0]);
  p.rect(5,10,26,20,'#b8e4f0');p.rect(5,10,2,20,g[2]);p.rect(29,10,2,20,g[1]);for(let i=0;i<26;i++){const x=8+hash2(i,1)*20,y=22+hash2(i,2)*7;p.ball(x,y,1.7,1.5,ramp(i%3?'#fff4c8':'#f8d868'));}for(let i=0;i<4;i++){const q=(f+i)%4;p.rect(10+i*5,18-[0,4,5,2][q],2,2,'#fffbe8');}p.rect(13,10,10,4,'#8890a8');p.gpoly([[1,10],[35,10],[31,2],[5,2]],r);for(let i=0;i<4;i++)p.poly([[5+i*8,2],[9+i*8,2],[9+i*8.4,10],[4+i*8.4,10]],w[3]);p.rect(1,9,34,2,g[3]);p.outline();}});
/** The gym corner, and the shower that everybody has been standing on something valuable in */
defObj('ch08b_mat',{w:5,h:3,flat:true,solid:false,size:[80,48],art(p){for(let i=0;i<5;i++)for(let j=0;j<3;j++){const c=ramp((i+j)%2?'#3c6cb8':'#4878c4');p.rect(i*16,j*16,16,16,c[2]);p.rect(i*16,j*16,16,1,c[3]);p.rect(i*16,j*16,1,16,c[3]);p.rect(i*16+15,j*16,1,16,c[1]);p.rect(i*16,j*16+15,16,1,c[1]);}p.rect(0,0,80,1,'#284478');p.rect(0,47,80,1,'#203460');p.rect(0,0,1,48,'#284478');p.rect(79,0,1,48,'#203460');for(const y of[1,45])for(let i=0;i<10;i++)p.rect(2+i*8,y,4,2,'#f0c840');}});
defObj('ch08b_shower',{w:2,h:2,solid:['##','..'],frames:4,fps:4,size:[38,66],art(p,o,s,f){const t=ramp('#b8dce0'),m=ramp('#8c94ac'),c=ramp('#e888a8');p.rect(1,3,36,44,t[2]);for(let j=0;j<6;j++)for(let i=0;i<5;i++){p.rect(2+i*7,4+j*7,6,6,(i+j)%4===0?t[4]:t[3]);p.rect(2+i*7,9+j*7,6,1,t[2]);}p.rect(1,47,36,18,t[1]);p.rect(2,48,34,16,t[2]);for(let i=0;i<4;i++)p.rect(2,49+i*4,34,1,t[1]);p.rect(1,3,36,1,m[4]);
  p.line(20,8,20,14,m[2],2);p.rect(15,14,11,3,m[3]);p.rect(15,17,11,1,m[0]);p.ball(28,26,2,2,ramp('#e85868'));p.ball(28,31,2,2,ramp('#4890e0'));for(let i=0;i<3;i++){const y=20+((i*11+f*7)%27);p.rect(17+i*3,y,1,3,'#f0fcff');}
  for(let i=0;i<13;i++)p.rect(1+i,5,1,45-(i%4===1?2:0),c[[3,2,1,2][i%4]]);p.rect(1,5,13,2,c[1]);p.rect(1,46,13,1,c[4]);p.rect(0,3,38,2,m[2]);for(let i=0;i<4;i++)p.set(2+i*4,5,m[4]);
  p.ell(20,57,5,2.8,m[0]);if(o.gone){p.ell(20,57,3.6,1.8,'#201828');}else{p.ell(20,57,4,2,'#18a0b0');p.ell(20,56.6,2.6,1.2,'#58f8e8');p.set(18+f%2,56,'#ff58c0');p.set(22,57,'#f8f060');if(f===1){p.set(20,54,'#ffffff');p.rect(19,55,3,1,'#ffffff');}}p.outline();}});
defObj('ch08b_towels',{w:1,h:1,size:[22,30],art(p){const w=ramp('#a87048');p.ell(11,27,9,2.4,'#1e14324d');p.rect(2,8,18,18,w[1]);p.rect(2,8,2,18,w[3]);p.rect(18,8,2,18,w[0]);['#f4f0f0','#e888a8','#f4f0f0','#58b8a8'].forEach((c,i)=>{const r=ramp(c);p.rect(4,22-i*5,14,4,r[2]);p.rect(4,22-i*5,14,1,r[4]);p.rect(4,25-i*5,14,1,r[1]);});p.outline();}});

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
  if(o.off){const w=ramp('#7c68a8');p.gpoly([[4,7],[20,7],[23,46],[1,46]],w);p.rect(4,7,16,2,w[4]);for(const x of[6,11,16])p.curve(x,10,x+1,28,x-1,45,w[1],1);p.poly([[1,46],[5,42],[9,46],[13,42],[17,46],[21,42],[23,46]],w[3]);p.rect(3,19,18,9,'#241838');p.rect(3,19,18,1,'#60e0ff');p.rect(3,27,18,1,'#60e0ff');px(p,'SOON',12.5,21,f%2?'#ff70c8':'#ffb0e0',.5);p.outline();return;}
  p.rect(2,8,20,38,c[1]);p.rect(3,8,18,37,c[2]);p.rect(3,8,1,37,c[4]);p.rect(2,1,20,8,c[3]);p.rect(3,2,18,6,'#241838');px(p,{runner:'RUN',cicada:'LOUD',strider:'ROW',sudoku:'FORM',dungball:'ROLL',dragonfly:'FLY',flight:'MOON',sorting:'MAIL',crane:'GRAB',demo:'ZAP'}[o.g]||'?',12,2.5,['#ffe860','#ffffff','#ffe860','#ffd040'][f],.5);
  p.rect(4,11,16,14,'#100c20');SCR[o.g]&&SCR[o.g](p,5,12,f);p.poly([[5,12],[9,12],[5,16]],'#ffffff40');
  p.gpoly([[1,28],[23,28],[21,24],[3,24]],c);p.rect(1,28,22,3,c[1]);p.line(7,27,7,24,'#383048',1);p.ball(7,23.4,1.4,1.4,'#e84050');p.rect(13,25,2,2,'#60e0a0');p.rect(17,25,2,2,'#f8d048');p.rect(8,34,8,6,c[0]);p.rect(11,35,2,3,'#f8c848');p.rect(3,44,18,2,c[0]);p.outline();}});
/** Prizes. The one on the top shelf has been there since they opened. */
defObj('ch08b_prizes',{w:4,h:1,counter:true,frames:4,fps:1,size:[68,58],light:{y:-26,r:46,c:'#ffb0e0',a:.8},art(p,o,s,f){const w=ramp('#5c3c9c');p.ell(34,55,32,3,'#1e14324d');p.rect(2,2,64,40,w[1]);p.rect(4,4,60,36,'#2c1c50');for(const y of[17,30])p.rect(3,y,62,2,w[4]);p.rect(1,36,66,19,w[2]);p.rect(1,36,66,3,w[4]);p.rect(1,53,66,2,w[0]);px(p,'PRIZES',34,44,'#ffe080',.5);
  if(!o.sold){const a=ramp('#c87848');p.gpoly([[24,16],[10,6],[12,14],[20,17]],a);p.gpoly([[44,16],[58,6],[56,14],[48,17]],a);p.ball(34,12,5,5,a);p.set(20,10,'#fff0c0');p.set(48,10,'#fff0c0');if(f!==2){p.rect(31,11,2,2,'#201828');p.rect(36,11,2,2,'#201828');}else{p.rect(31,12,2,1,'#201828');p.rect(36,12,2,1,'#201828');}}
  ['#f080a8','#58b8e0','#f8d048','#80d088'].forEach((c,i)=>{p.ball(11+i*15,25,4,4,ramp(c));p.set(9+i*15,24,'#201828');p.set(12+i*15,24,'#201828');});for(let i=0;i<9;i++)p.rect(6+i*6.6,32,4,4,['#e85868','#f8f0e0','#6090e0'][i%3]);p.outline();}});
/** Change machine */
defObj('ch08b_tickets',{w:1,h:1,frames:2,fps:2,size:[22,40],light:{y:-20,r:24,c:'#ffe890',a:.6},art(p,o,s,f){const y=ramp('#e8b430');p.ell(11,37,9,2.4,'#1e14324d');p.rect(3,4,16,33,y[2]);p.rect(3,4,16,2,y[4]);p.rect(3,4,1,33,y[4]);p.rect(18,4,1,33,y[1]);p.rect(5,8,12,8,'#241838');px(p,f?'WIN':'YAY',11,9.6,'#80f0c0',.5);p.rect(6,20,10,3,'#584010');for(let i=0;i<3;i++)p.rect(8+i,23+i*4,6,3,i%2?'#f8f0e0':'#f090a8');p.outline();}});

/** Air hockey: nobody is playing, and the puck knows it */
defObj('ch08b_hockey',{w:3,h:2,frames:8,fps:4,size:[52,44],light:{y:-20,r:40,c:'#a0e8ff',a:.8},art(p,o,s,f){const r=ramp('#d84878'),b=ramp('#e8f4fc');p.ell(26,41,24,3,'#1e14324d');for(const x of[5,43]){p.rect(x,30,4,11,'#302850');}p.rect(1,8,50,24,r[2]);p.rect(1,8,50,2,r[4]);p.rect(1,29,50,3,r[0]);p.rect(4,11,44,17,b[3]);p.rect(4,11,44,1,b[1]);for(let i=0;i<11;i++)for(let j=0;j<4;j++)p.set(6+i*4,14+j*4,'#a8c8d8');p.rect(25,11,2,17,'#e05068');p.ring(26,19.5,5,4,'#4878d0');p.rect(2,16,3,8,'#201838');p.rect(47,16,3,8,'#201838');
  const x=[12,17,22,27,32,36,30,20][f],y=[15,17,20,23,20,17,14,13][f];p.ell(x,y+1,2.6,1.8,'#281838');p.ell(x,y,2.6,1.8,'#f06838');p.ball(9,20,3,2.4,ramp('#f8d048'));p.ball(43,19,3,2.4,ramp('#58d088'));p.rect(21,1,10,7,'#241838');px(p,'0-0',26,2,'#80f0c0',.5);p.rect(25,8,2,3,'#584880');p.outline();}});
/** For when your sister won't leave till she beats DOC */
defObj('ch08b_sleepbag',{w:2,h:1,size:[36,20],art(p){const c=ramp('#38a088');p.ell(18,17,16,2,'#1e143240');p.gpoly([[4,8],[32,6],[34,16],[4,17]],c);for(let i=0;i<4;i++)p.line(13+i*5,7,14+i*5,16,c[1]);p.rect(12,7,1,9,'#f8d048');p.ball(8,11,5,4.4,ramp('#f0ece0'));p.outline();}});
/** What Otto will and won't be making */
defObj('ch08b_menu',{w:3,h:1,solid:false,size:[52,28],art(p){const w=ramp('#a8683c');p.rect(1,1,50,26,w[2]);p.rect(1,1,50,2,w[4]);p.rect(1,25,50,2,w[0]);p.rect(3,3,46,21,'#284840');px(p,'SOUP',6,5,'#f8f4e0');px(p,'BUN',6,11,'#f8f4e0');px(p,'SOUP 2',6,17,'#f8f4e0');px(p,'FISH',31,5,'#f0a0a0');p.line(30,7,46,7,'#f8f4e0');p.ell(38,19,5,3,'#f8f4e0');p.ell(38,18,4,1.6,'#a86838');p.set(36,13,'#c8d8d0');p.set(37,12,'#c8d8d0');p.set(40,13,'#c8d8d0');p.set(39,12,'#c8d8d0');p.outline();}});
/** One key is more worn than the others */
defObj('ch08b_piano',{w:2,h:1,size:[38,44],art(p){const w=ramp('#6c3c34');p.ell(19,41,17,2.6,'#1e14324d');p.rect(2,6,34,34,w[2]);p.rect(1,5,36,3,w[3]);p.rect(1,5,36,1,w[4]);p.rect(2,8,2,32,w[3]);p.rect(33,8,3,32,w[1]);p.rect(5,10,28,10,w[1]);p.rect(13,10,12,8,'#f8f0dc');for(let i=0;i<3;i++)p.rect(14,12+i*2,10,1,'#a89888');p.set(17,13,'#302838');p.set(21,11,'#302838');
  p.rect(1,22,36,4,w[3]);p.rect(3,24,32,5,'#fbf6ea');for(let i=1;i<16;i++)p.rect(3+i*2,24,1,5,'#c8c0b8');for(const i of[1,2,4,5,6,8,9,11,12,13])p.rect(3+i*2,24,1,3,'#282030');p.rect(19,27,1,2,'#d8a850');p.rect(1,29,36,3,w[1]);p.rect(2,37,34,3,w[0]);p.rect(14,34,2,3,'#e0b048');p.rect(21,34,2,3,'#e0b048');p.ball(8,3,2.4,2.4,ramp('#f0e0c0'));p.rect(28,1,5,4,'#e8a0b0');p.outline();}});
defObj('ch08b_brolly',{w:1,h:1,size:[20,32],art(p){const g=ramp('#8890a0');p.ell(10,29,8,2.2,'#1e14324d');p.gpoly([[3,16],[17,16],[15,28],[5,28]],g);p.rect(3,16,14,2,g[4]);p.limb([[7,16],[5,6]],1.6,2,ramp('#384878'));p.limb([[13,18],[14,7]],1.8,1.6,ramp('#d85868'));p.curve(5,5,4,1,8,2,'#c89050');p.line(14,6,14,2,'#c89050');p.outline();}});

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
look('ch08b_teen','kid4',{hair:'#383048',hairStyle:'pony',topC:'#f08030',backdrop:['#8060c0','bolts']});
/** The new king, actual size, on a plinth meant for somebody bigger */
defObj('ch08b_kingstat',{w:1,h:1,frames:10,fps:2,size:[22,38],light:{y:-18,r:26,c:'#ffe080',a:.7},art(p,o,s,f){plinth(p,24,'KING');const g=['#7c4c10','#b87818','#e8b430','#f8dc70','#fff8d0'];p.ball(11,18,7,5,g,{spec:true});for(const x of[6,8,11,14,16])p.line(x,14+Math.abs(x-11)/3|0,x-1,21,g[1],1);for(const x of[6,9,12,15])p.set(x,23,g[0]);p.set(17,17,'#201008');p.line(18,15,20,13,g[1],1);
  p.rect(8,10,7,3,'#d83848');p.rect(8,10,7,1,'#f87080');for(const x of[8,10,12,14])p.set(x,13,'#a01c30');p.outline();p.set(6+(f%5)*2,15,'#fff');}});
/** Neon words on the arcade wall. One letter in every sign is on its way out. */
defObj('ch08b_neon',{w:3,h:1,solid:false,light:{y:-14,r:44,c:'#ff80d0',a:.7},draw(g,x,y,t,o){const s=o.o.t||'PLAY',k=2,c=o.o.c||'#ff70c8',W=(s.length*4-1)*k,x0=Math.round(x+o.w*8-W/2),bad=(o.seed*7|0)%s.length;g.fillStyle='#140c28';g.fillRect(x0-5,y-27,W+10,19);g.fillStyle='#383058';g.fillRect(x0-5,y-27,W+10,1);for(let i=0;i<s.length;i++){const off=i===bad&&(t%170<8||t%170>14&&t%170<20);gx(g,s[i],x0+i*4*k,y-22,k,off?'#483858':c,0);if(!off)gx(g,s[i],x0+i*4*k,y-23,k,'#ffffff66',0);}}});
/** Light-up dance floor */
defObj('ch08b_dance',{w:4,h:3,flat:true,solid:false,light:{x:32,y:-24,r:60,c:'#c080ff',a:.6},draw(g,x,y,t){const C=['#f860a8','#48c8f0','#f8d048','#70e080','#a078f0'];g.fillStyle='#181030';g.fillRect(x-2,y-50,68,52);for(let j=0;j<3;j++)for(let i=0;i<4;i++){const q=(i*3+j*5+Math.floor(t/24))%5,on=(i+j+Math.floor(t/24))%3!==0;g.fillStyle=mixHex(C[q],'#181030',on?.12:.6);g.fillRect(x+i*16,y-48+j*16,15,15);g.fillStyle=on?'#ffffff50':'#ffffff10';g.fillRect(x+i*16+1,y-47+j*16,13,2);}}});
/** A cabinet nobody's put a coin in */
SCR.demo=(p,x,y,f)=>{p.rect(x,y,14,12,'#200c18');p.rect(x+3+f*2,y+2,3,3,'#f05060');p.rect(x+2,y+9,3,2,'#60e0f0');if(f%2)px(p,'COIN',x+7,y+6,'#ffe860',.5);};CABC.demo='#c84848';
/** Small round table for two, side by side with whoever stands at it. o.k: date | write */
defObj('ch08b_bistro',{w:1,h:1,counter:true,size:o=>o&&o.k==='write'?[38,34]:[24,32],light:{x:8,y:-16,r:24,c:'#ffd8a0',a:.5},art(p,o){const w=ramp('#a87048'),c=ramp('#f4ece0');if(o.k==='write'){p.ell(19,31,17,2.6,'#1e14324d');p.rect(5,16,3,14,w[1]);p.rect(30,16,3,14,w[1]);p.rect(1,13,36,5,w[2]);p.rect(1,13,36,2,w[4]);p.rect(4,6,8,8,c[3]);p.rect(3,8,8,6,c[4]);for(let i=0;i<3;i++)p.rect(4,9+i*2,5,1,'#a8a0b0');const k=ramp('#485068');p.rect(22,8,13,6,k[2]);p.rect(22,8,13,1,k[4]);p.rect(27,1,8,8,'#fffdf4');p.rect(28,3,5,1,'#585068');p.rect(28,5,3,1,'#585068');for(let i=0;i<4;i++)p.rect(24+i*3,11,2,1,'#e8e8f0');p.rect(15,10,4,4,'#f8f4ec');p.rect(19,11,1,2,'#f8f4ec');p.outline();return;}
  p.ell(12,29,9,2.4,'#1e14324d');p.limb([[12,16],[12,28]],2,1.8,w[1]);p.ell(12,28,6,1.8,w[0]);p.ell(12,14,11,5.4,c[1]);p.ell(12,13,11,5,c[4]);p.poly([[1,14],[5,17],[6,22],[2,18]],c[2]);p.poly([[23,14],[19,17],[18,22],[22,18]],c[1]);p.rect(11,5,2,7,'#f8f0dc');p.rect(11,2,2,3,'#f8b030');p.set(11,2,'#fff0b0');p.rect(4,11,4,2,'#fff');p.rect(16,11,4,2,'#fff');p.ball(11.5,13,2.4,1.2,'#d8a848');p.outline();}});
/** Spare capes */
defObj('ch08b_rail',{w:2,h:1,size:[38,42],art(p){const m=ramp('#8890a8');p.ell(19,39,16,2.4,'#1e14324d');for(const x of[2,34]){p.rect(x,4,2,35,m[2]);p.rect(x-1,37,4,2,m[1]);}p.rect(1,3,36,2,m[3]);[['#d83c50',6],['#7c3c98',14],['#f0b030',21],['#3c9c70',28]].forEach(([c,x],i)=>{const r=ramp(c);p.gpoly([[x-1,7],[x+4,7],[x+6,30-(i%2)*4],[x-3,30-(i%2)*4]],r);p.rect(x+1,4,1,3,m[4]);p.rect(x-3,29-(i%2)*4,9,2,'#f8e8a0');});p.outline();}});
/** Boots, large, larger, and one pair of slippers */
defObj('ch08b_boots',{w:2,h:1,size:[36,20],art(p){p.ell(18,17,16,2.4,'#1e14324d');[['#d83c50',3],['#3c6cc0',13],['#f0a8c0',24]].forEach(([c,x],i)=>{const r=ramp(c);for(const d of[0,4]){if(i<2){p.rect(x+d,4,4,11,r[2]);p.rect(x+d,4,1,11,r[4]);p.rect(x+d,13,6,4,r[2]);p.rect(x+d,16,6,1,'#282030');p.rect(x+d,6,4,1,'#fff');}else{p.ball(x+d+2,14,3.4,2.4,r);p.ball(x+d+3,12,1.4,1.2,'#fff');}}});p.outline();}});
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
// ── stage machinery ─────────────────────────────────────────
/** After you win, they want a pose. Every arrow is a different one, and a different part of the room goes mad for it. */
const POSES=['left','right','up','down'];
function tickPose(q){
  const p=World.player,F=typeof Test!=='undefined'&&Test.fast;q.t++;if(q.busy>0){q.busy--;if(q.nap){if(q.busy===96)Sfx('snore');if(q.busy===50)Sfx('snore',{v:.6});if(q.busy===12){q.nap=0;p.sprite=G.sprite||'player';RING.spot=null;p.z=.01;p.vz=4.4;p.emote=null;HYPE.v=HYPE.to=1;RING.to=.2;RING.conf=160;RING.flames=70;for(const d of['roar','crowd','explode'])Sfx(d);Fx.shake(6,34);Fx.flash('#fff0b0',14);HYPE.side={d:'down',t:World.t};tron({m:'word',t:mySign(),k:8});wave();}}if(!q.busy&&q.used.size===4)q.done=1;return;}
  q.idle++;let d=POSES.find(k=>Input.pressed(k));const next=POSES.find(k=>!q.used.has(k));if(!d&&(Input.pressed('a')||q.idle>(F?3:q.used.size?170:300)))d=next;
  if(!d&&Input.tap){const x=Input.tap.x/2+World.cam.x-p.px-8,y=Input.tap.y/2+World.cam.y-p.py;d=Math.abs(x)>Math.abs(y)?(x<0?'left':'right'):y<0?'up':'down';Input.tap=null;}if(!d)return;
  q.idle=0;q.used.add(d);q.busy=F?4:34;p.dir=d;const X0=p.px+8,Y0=p.py;
  if(d==='down'){q.nap=1;q.busy=130;for(const k of[...mineArt.keys()])if(k.startsWith('ch08b_napping'))mineArt.delete(k);p.sprite='ch08b_napping';RING.spot='player';p.emote={k:'zzz',t:112};HYPE.v=HYPE.to=0;RING.to=.8;RING.flames=RING.conf=0;Sfx('pop',{r:.6});tron({m:'word',t:'...',k:7});return;}
  p.z=.01;p.vz=3;Sfx('hop');Sfx('crowd',{r:.9+q.used.size*.12});World.burst(X0,Y0-10,'star',9);HYPE.to=1;
  if(d==='up'){RING.flames=50;Sfx('explode',{v:.6});Fx.shake(4,18);wave();}else{HYPE.side={d,t:World.t};for(let i=0;i<5;i++)World.burst((d==='left'?rint(5,11):rint(24,30))*16,rint(12,21)*16,pick(['heart','note','star']),3,{v:1,g:-.01,life:44});}
}
async function pose(s){RING.pose={t:0,idle:0,busy:0,used:new Set()};while(RING.pose&&!RING.pose.done)await s.wait(1);RING.pose=null;await s.wait(40);}
/** The four arrows round your feet while you do it */
function poseKeys(g,q){
  const p=World.player,X0=Math.round(p.px+8),Y0=Math.round(p.py+4);if(q.nap||q.busy>20)return;
  for(const[d,x,y,dx,dy]of[['left',-27,0,-1,0],['right',27,0,1,0],['up',0,-36,0,-1],['down',0,25,0,1]]){const u=q.used.has(d),b=u?0:Math.round((Math.sin(q.t*.14)+1)*1.2),cx=X0+x+dx*b,cy=Y0+y+dy*b;g.globalAlpha=u?.4:1;g.fillStyle='#1c1430';g.fillRect(cx-7,cy-6,14,13);g.fillRect(cx-6,cy-7,12,15);g.fillStyle=u?'#c8c0d8':'#ffe068';g.fillRect(cx-6,cy-6,12,11);g.fillStyle=u?'#9890b0':'#d89c28';g.fillRect(cx-6,cy+5,12,1);g.fillStyle='#1c1430';for(let i=0;i<4;i++){const w=1+i*2,k=3-i*1.5;if(dx)g.fillRect(cx+dx*k-.75,cy-.5-w/2,1.5,w);else g.fillRect(cx-w/2,cy-.5+dy*k-.75,w,1.5);}g.globalAlpha=1;}
}
function tickRing(){if(RING.pose)tickPose(RING.pose);HYPE.v+=(HYPE.to-HYPE.v)*.05;RING.dim+=(RING.to-RING.dim)*.07;const t=World.t;for(const k in RING.hold){const e=World.ent(k);if(e){e.z=RING.hold[k];e.vz=0;}}
  if(HYPE.v>.8&&!HYPE.hush&&t%46===0){const x=chance(.5)?rint(5,11):rint(23,30);World.burst(x*16,rint(11,22)*16,pick(['note','star','heart']),3,{v:1,g:-.01,life:40});}
  if(RING.flames>0){RING.flames--;for(const x of[13,21])for(let i=0;i<2;i++)World.parts.push({k:'dot',x:x*16+8+rnd(-4,4),y:9.4*16,vx:rnd(-.3,.3),vy:-rnd(1.6,3.4),t:0,life:rint(14,26),c:pick(['#fff0a0','#f8b030','#f06030','#f8d048']),s:pick([2,3,4]),g:0});}
  if(RING.conf>0&&RING.conf--){const c=World.cam;World.parts.push({k:chance(.4)?'leaf':'dot',x:c.x+rnd(-20,VW+20),y:c.y-6,vx:rnd(-.35,.35),vy:rnd(.8,1.7),g:.002,t:0,life:210,s:pick([1.5,2,2.5]),c:pick(['#f84860','#f8d048','#48d0f0','#80e070','#f088e0','#ffffff'])});}}
function ringLights(glow,t){const hot=RING.dim>.9;
  if(RING.spot){const e=World.ent(RING.spot);if(e){glow(e.px+8,e.py+2,64,'#fff4d8',1);glow(e.px+8,e.py+2,40,'#fff4d8',.8);}}
  if(!hot){glow(17.5*16,17.5*16,190,'#e8dcc8',.95);if(!HYPE.hush){glow(6*16+Math.sin(t*.02)*40,15*16,90,'#a050c0',.5);glow(29*16+Math.sin(t*.023+2)*40,17*16,90,'#3080c0',.5);}}
  for(const x of[13.6,17.5,21.4])glow(x*16,4*16,84,'#f0ecff',hot?.95:.7);if(RING.vip)glow(29.5*16,7.6*16,60,'#c8c8f0',.8);if(RING.flames>0)glow(17.5*16,9*16,130,'#f0a050',1);}
/** Beams from the roof, sweeping when the crowd is up */
function ringOver(X,cx,cy,t){
  const beam=(x0,x1,y1,c,a,w)=>{X.save();X.globalCompositeOperation='lighter';X.globalAlpha=a;const g=X.createLinearGradient(0,y1-190,0,y1);g.addColorStop(0,c+'00');g.addColorStop(1,c);X.fillStyle=g;X.beginPath();X.moveTo(x0-3,y1-190);X.lineTo(x0+3,y1-190);X.lineTo(x1+w,y1);X.lineTo(x1-w,y1);X.fill();X.beginPath();X.ellipse(x1,y1,w,w*.34,0,0,7);X.fill();X.restore();};
  if(RING.rope){const e=World.ent(RING.rope);if(e&&e.z>0){X.fillStyle='#c8c8dc';X.fillRect(Math.round(e.px+7),e.py-260,2,260-e.z-14);}}
  if(RING.spot){const e=World.ent(RING.spot);if(e)beam(e.px+8,e.px+8,e.py+14,'#fff0c0',.17,19);}
  if(RING.pose)poseKeys(X,RING.pose);
  if(RING.dim<.5&&!HYPE.hush&&HYPE.v>.3&&!RING.spot)for(let i=0;i<4;i++)beam((9+i*5.6)*16,(17.5+Math.sin(t*.013+i*1.7)*9)*16,(17+Math.cos(t*.017+i*2.1)*5)*16,['#f060c0','#60c0f0','#f0d060','#80f090'][i],.1+.07*HYPE.v,24);
}
const lights=v=>{RING.to=v;},hype=(v,now)=>{HYPE.to=v;if(now)HYPE.v=v;},tron=o=>{RING.tron=o;Sfx('blip',{v:.4});};
const wave=()=>{HYPE.wave=World.t;};
/** Everybody back to where they are on an ordinary night */
function resetRing(){Object.assign(RING,{dim:0,to:0,tron:{m:'idle'},vip:0,flames:0,spot:null,conf:0,hold:{},rope:null,show:false,pose:null});Object.assign(HYPE,{side:null,v:.35,to:.35,hush:false,phones:false,wave:-99});}
const talk=async(s,lines)=>{for(const[w,t,o]of lines)await s.say(w,t,o);};
const BA='d_barry',MO='d_maureen';
/** Lights down, everybody in their places, camera on the big screen. */
async function curtainUp(s,k){
  resetRing();RING.show=true;RING.dim=RING.to=1;HYPE.v=HYPE.to=.5;RING.vip=1;HYPE.hush=k===3;await s.warp('domearena',17,9,'down','fade');World.banner=null;World.cam.follow=false;s.hide('player');s.place('d_norbert',14,22,'up');s.place('d_doug',17,16,'down');s.bars(true);s.music(null);await s.pan(17,7,1);
}
/** You come out. How is up to you: you did tell Tango. */
async function yourEntrance(s,k){
  const st=flag('c8b_ent')||1,p='player';s.place(p,17,9,'down');s.hide(p,false);await s.pan(17,10,20);
  if(st===1){RING.flames=k===1?120:70;s.sfx('explode');s.shake(3,20);s.flash('#ffb040',10);tron({m:'name',b:'player',t:splitName(),c:'#6c1c1c',d:'#a83828'});RING.spot=p;World.cam.follow=true;await s.walk(p,'d4',{speed:k===1?16:11});}
  if(st===2){tron({m:'name',b:'player',t:splitName(),c:'#6c4c1c',d:'#a87c30'});s.spawn({id:'ride',sprite:'camel',x:17,y:9,dir:'down'});const e=World.ent(p);RING.hold.player=11;RING.spot=p;World.cam.follow=true;HYPE.to=.6;
    for(let i=0;i<4;i++){await s.all(s.walk('ride','d1',{speed:k===1?18:12,ghost:true}),s.walk(p,'d1',{speed:k===1?18:12,ghost:true}));s.sfx('hop',{v:.4,r:.6});}if(k===1){await s.emote('ride','...',30);await s.say(MO,'Is that a *camel?*');await s.say(BA,'It\'s the best *day of my LIFE*, Maureen!');}}
  if(st===3){tron({m:'word',t:'...',k:6});await s.wait(k===1?90:30);s.place(p,15,17,'right');s.hide(p,false);await s.pan(16,17,1);RING.spot=p;s.sfx('click');await s.wait(k===1?60:20);await s.emote(p,'zzz',k===1?60:24);if(k===1){await s.say(BA,'(They were in the ring the *whole time*, Maureen.)');await s.say(MO,'(That\'s the scariest thing I\'ve ever seen.)');}tron({m:'name',b:'player',t:splitName()});World.cam.follow=true;return;}
  if(st===2){const e=World.ent(p);delete RING.hold.player;await s.all(s.jump(p,3.4),s.walk(p,'d2',{ghost:true,speed:12}));e.z=0;s.sfx('thud');await s.walk('ride','u4',{ghost:true,speed:7});s.despawn('ride');}else{await s.all(s.jump(p,3.4),s.walk(p,'d2',{ghost:true,speed:12}));s.sfx('thud');}
  await s.walk(p,'l2 d2',{ghost:true});s.face(p,'right');
}
const splitName=()=>{const w=ringName().split(' ');return w.length>2?w.slice(0,-1).join(' ')+'|'+w[w.length-1]:w.join('|');};
const vs=(b,t)=>tron({m:'vs',a:'player',b,t});
/** Lost, went off for a sit down, came back. Nobody has to watch the smoke twice. */
async function quick(s,k,id,sprite,lines){
  if(!flag('c8b_s'+k))return false;await curtainUp(s,k);if(k===3){HYPE.v=HYPE.to=0;RING.dim=RING.to=.45;}else{RING.dim=RING.to=.2;HYPE.v=HYPE.to=.8;}
  s.place('player',15,17,'right');s.hide('player',false);s.spawn({id,sprite,x:19,y:17,dir:'left'});await s.pan(17,18,1);k===3?tron({m:'hush'}):vs(sprite,['','ROUND ONE','ROUND TWO','','THE FINAL'][k]);await s.fadeIn(20);
  s.music([null,'trainer','champion',null,'champion'][k]);if(k!==3)s.sfx('crowd');await talk(s,lines);if(k!==3)s.sfx('bell');await s.wait(16);return true;
}
async function backstage(s){await s.fadeOut(16);const w=World.player;resetRing();w.z=0;w.vz=0;await s.warp('domelocker','ring',undefined,'down','none');World.banner=null;s.heal();s.bars(false);s.save();await s.fadeIn(16);s.mapMusic();}

// ═══ SIGNING UP ══════════════════════════════════════════════
const noRing=s=>s.say('d_dolores',tonight()&&!flag('c8b_met')?'That door\'s for *fans*, hon. Want to be a *fighter?* Come sign up at my desk.':tonight()||flag('gameDone')?'That door\'s for *fans*, hon. Fighters use the one on the *top left*.':'Nobody goes in until the bell rings. It\'s a *beautiful* bell. You\'ll know it.');
const noLocker=s=>s.say('d_dolores',!flag('c8b_met')?'*Fighters* only, hon. Are you a fighter? Come sign up at my *desk*.':'I can\'t let you in without a *name*. Try the *top right* door, the one that says *CHAMPS*.');
function bracketText(){const n=rounds();if(!flag('c8b_in')&&!flag('c8b_name'))return['*TONIGHT:* Four fighters, one ring, no refunds.','There\'s an empty space at the bottom. Somebody has written *"ANYONE??"* in it.'];return[['*TONIGHT.* Round one: *THE DENTIST*. Then *LA TORMENTA*. Then *THE MANAGEMENT*.','And then, in gold paint, *EL REY*.'],'The Dentist is crossed out. Somebody has drawn a *bandage* on him.','Two down. Next: *THE MANAGEMENT*. His name is in a very *sensible* font.','Three down. Only the gold one is left.','*KING OF ALL BUGS: VACANT.* They had to buy a new pen.'][n];}
async function doloresTalk(s){
  if(flag('gameDone'))return champDesk(s);
  if(!questReached('c8_dome'))return s.say('d_dolores',['Sold out until *Thursday*, hon.','It\'s always Thursday.']);
  if(!tonight()){await s.say('d_dolores',G.quest==='c8_lab'?'Go tell your friends at the *lab*, hon! *East* end of the street.':L4(['We\'ve never had a night with *no king* before.','We had to order a smaller plaque.'],['It\'s quiet out there tonight. I can hear the *elevator*.','We don\'t *have* an elevator.'],['The phone won\'t stop ringing! They all want to be *king!*','I told them to get in line. Forty of them. All in *capes*.']));return;}
  if(!flag('c8b_met')){
    const c=await s.choose('d_dolores','Evening, hon. Fighter or *fan?*',['Fighter','Fan']);
    if(c===1){await s.say('d_dolores',['The fan seats sold out by *lunchtime*.','I still have one spot for a *fighter*. Nobody ever wants that one. I can\'t imagine why.']);if(!await s.yes('d_dolores','So. Fighter?','Fighter','I\'ll think about it'))return;}
    s.face('player','up');await s.emote('d_dolores','...',50);await s.say('d_dolores',['*You.*','Okay, hon. I\'ll get the small form.']);
    await s.say('d_dolores',['Three rounds, then *El Rey*. Win them all and you get the belt, the title and a *parking space*.','What\'s your name? Not your *real* name. A *ring* name.']);
    await s.say('d_dolores',['It can\'t be one we\'ve had before. Those are all on the wall in the *Hall of Champions*.','*Top right* door, the one that says *CHAMPS*. Take your time. The bell\'s in ten minutes.']);setFlag('c8b_met');s.sfx('ding');return;}
  if(!flag('c8b_name')){await s.say('d_dolores',['Go to the *Hall of Champions*. *Top right* door. Find a name nobody\'s had.','Not *Steve*. We\'ve had eleven.']);return;}
  await s.say('d_dolores',R5([`*${ringName()}*. Ooh. I got a shiver. The locker room's *top left*. The *FIGHTERS* door.`],['You *won?* Now I have to fix the board. I only brought one pen.','Back to the locker room, hon. *Top left.*'],['Two! People are asking who you *are!* I said it\'s on the *form*.','Back to the locker room, hon. *Top left.*'],['El Rey\'s next. I put your things in a paper bag, just in case.','Locker room\'s *top left*, hon.']));
}
async function philTalk(s){
  const me='d_phil';if(flag('gameDone')||afterTower()){await s.say(me,[`Foam finger? Mask? We do *yours* now. *${ringName()}*. The kids love it.`,'It\'s just a pillow with *eyeholes*.']);return;}
  if(flag('c8b_won')){await s.say(me,['I\'ve got four thousand dish towels that say *EL REY, UNDEFEATED*.','I\'ve also got a marker, and a *long night*.']);return;}
  if(flag('c8b_finger')){await s.say(me,R5('Masks, mugs, dish towels. If it holds still, he\'s *on* it.','Heard you won one! I\'ve started a mug. It\'s just a *question mark* so far.','I\'ve sold a mug with *you* on it! To your *opponent!*','If you beat him, I am *ruined*. Good luck, though!'));return;}
  if(await s.yes(me,'Official EL REY *nectar!* Same stuff he drinks! Twelve coins, or free if you can do the *pose*.','Do the pose','No thanks')){World.player.dir='down';await s.jump('player',2.6);s.sfx('horn');s.burst('player','star',10);await s.wait(20);await s.say(me,['...','I\'ve seen it done *better*, and I\'ve seen it done by a *horse*. But you can have it.']);await s.give('nectar',2);setFlag('c8b_finger');}else await s.say(me,'Nobody wants to do the pose. *I* do the pose. I do it at *home*.');
}
/** Be El Rey, for one photograph. */
async function cutTalk(s){
  if(!await s.yes(null,'*BE EL REY!* There\'s a painted wrestler with a *hole* where the face goes.','Put your head in','Better not'))return;
  const p=World.player;await s.walk('player',[21,10]);s.hide('player');RING.cut='player';s.sfx('pop');await s.wait(40);
  for(;;){for(let i=0;i<3;i++){s.sfx('click');await s.wait(24);}s.flash('#ffffff',14);s.sfx('ding');await s.wait(20);const n=flag('c8b_photo')||0;setFlag('c8b_photo',n+1);
    await s.read(['A photo slides out of a slot. You look *magnificent*. Your eyes are *closed*.','Your eyes are *closed* again.','You hold them open with your fingers. It\'s a very good photo of your *fingers*.','They\'re *open!* It\'s perfect! There\'s a *thumb* over it.'][n%4]);if(await s.choose(null,'*BE EL REY!*',['One more','That\'s enough'])!==0)break;}
  RING.cut=null;p.dir='down';s.hide('player',false);
}
async function fanTalk(s,i){
  const id='d_fan'+(i===5?'x':i),w=i===5?'d_mum':id,A={
    1:[L4(R5('*I\'m* his biggest fan. I\'ve been here since *Tuesday*.','Who\'s this *'+ringName()+'* everyone keeps talking about?','I\'m still his biggest fan. I just have a *second favorite* now.','I feel sick. I\'ve had nine hot dogs and I feel *sick*.','He got up and he *smiled!* Did you see? He\'s never smiled! It\'s a great *smile!*'),'Is it me, or did it get really *quiet?*','I\'m *your* biggest fan. I\'ve been here since Tuesday.')],
    2:[L4(R5('No, *I\'m* his biggest fan. I was here on *Monday*.','I don\'t like the look of that new one. They keep *yawning*.','The new one\'s all right. I bought the *mug*.','Whatever happens, I was here on *Monday*.','I cried so hard my mask *shrank*.'),'I keep thinking I can hear singing. Then I *can\'t*.','I got here on *Monday*. Again.')],
    3:[L4(R5('My sign says *REY*. I ran out of room for *EL*.','My sign says *WHO?* It isn\'t rude. I want to *know*.','I\'ve got a new sign! It says *OOH!*','I need a *bigger sign*.','Mom says I can only keep *one* sign. I\'m keeping *this* one.'),'My sign\'s blank. I couldn\'t *think* of anything.','My sign says *YOU*. That\'s *you!*')],
    4:[L4(R5(['Is this the *dentist?*','They said a dentist was here tonight. I\'ve had this tooth since *May*.'],['He *was* here! He fixed my tooth, right through the ropes!','I\'ve never felt better. I still don\'t know what\'s *going on*.'],'I\'ve stopped asking. I\'ve got a *hot dog*.','I\'ve decided I *like* it here.','I came in for a filling and I got *hugged by a stranger*.'),'I thought I\'d wait here until it feels less... *quiet*.','I\'ve got a season ticket. And very good *teeth*.')],
    5:[L4(R5('He wants to be a *wrestler*. Last week he wanted to be a *garbage truck*.','He\'s started *yawning* to be like you. It\'s bedtime. It\'s *perfect*.','He says you\'re his hero. Now he wants your costume. *Please* tell me it doesn\'t have horns.','I can\'t watch. I\'m *going* to watch.','He\'s asleep on his feet. So are you. It must be a *champion* thing.'),'We\'re going straight home tonight. I don\'t like it out there.','Every kid in his class sleeps through *math* now. Thank you for that.')]};
  for(const l of boxes(A[i][0]))await s.say(w,l);
}

// ═══ THE HALL ════════════════════════════════════════════════
const NB='d_norbert';
async function hallTour(s){
  if(flag('c8b_tour'))return;const n=World.ent(NB);if(!n){setFlag('c8b_tour');return;}
  s.bars(true);if(flag('c8b_t1')){s.face(NB,'player');await s.say(NB,'It\'s *still* awake. I\'ve been keeping it *talking*.');return vendoFight(s);}
  s.face(NB,'player');await s.emote(NB,'!',34);const p=World.player;await s.walk(NB,[p.x+1,p.y]);s.face(NB,'player');s.face('player',NB);
  await s.say(NB,['Are you the new *fighter?* I asked Dolores if *I* could be the new fighter. She said I\'m *eight*.','I\'m *Norbert*. I know everything about this.']);
  const c=await s.choose(NB,'How much can a rhinoceros beetle lift?',['Eight hundred times its weight','A hundred times its weight','A lot']);
  if(c===0)await s.say(NB,['*Technically* it\'s a hundred. A man measured it.','He made it walk on a *treadmill* with little weights on its back. That\'s a real *job*.']);
  if(c===1){await s.emote(NB,'star',40);await s.say(NB,['...*Technically* you\'re right.','Nobody\'s ever *right*. I don\'t know what to say now.']);}
  if(c===2)await s.say(NB,['*A lot* isn\'t a number.','It\'s a hundred times. A man measured it, on a treadmill.']);
  await s.say(NB,'Come on. I do *tours*.');
  await s.all(s.walk(NB,[4,5]),s.walk('player',[3,5]));s.face(NB,'up');s.face('player','up');
  await s.say(NB,['The *first* champion. 1931. *THE MIGHTY GERALD*.','He fought a *door*. It opened. So he won.']);
  await s.all(s.walk(NB,[7,5]),s.walk('player',[6,5]));s.face(NB,'up');s.face('player','up');
  await s.say(NB,'And this is everybody *El Rey* ever beat. Nine years. A hundred and eleven people.');
  await s.all(s.walk(NB,[10,5]),s.walk('player',[9,5]));s.face(NB,'up');s.face('player','up');
  await s.say(NB,['And *this* vending machine. It owed him a *sandwich*.','It\'s been lying there ever since. It isn\'t even plugged in.']);
  setFlag('c8b_t1');await vendoFight(s);
}
/** Nine years on its back, and now somebody turns up in boots. Leads straight on to the last photograph. */
async function vendoFight(s){
  const V='vendo',v=World.objs.find(o=>o.type==='ch08b_vend');s.rest('domehall',4,9,'up');s.music(null);
  if(World.player.y!==5||World.player.x!==9)await s.all(s.walk(NB,[10,5]),s.walk('player',[9,5]));s.face(NB,'up');s.face('player','up');
  for(let i=0;i<2;i++){if(v)v.hurt=1;s.sfx('squeak');await s.wait(26);if(v)v.hurt=0;await s.wait(24+i*20);}await s.read('*Clunk.* All its lights come *on*.');
  await s.all(s.walk(NB,'d1',{ghost:true}),s.walk('player','d1',{ghost:true}));s.face(NB,'up');s.face('player','up');await s.wait(20);
  s.spawn({id:V,sprite:'ch08b_vendo',x:9,y:4,dir:'down'});World.refresh();s.sfx('explode');s.shake(4,20);await s.jump(V,5);s.sfx('thud');s.shake(8,24);s.burst(V,'dust',18);await s.wait(30);
  await s.say('d_vendo','*PLEASE MAKE A SELECTION.*');await s.emote(NB,'!',30);await s.say(NB,['It wants a *rematch*.','I don\'t think it cares who it\'s *with*.']);
  if(!flag('c8b_vb')){setFlag('c8b_vb');await s.say(BA,'*IS THAT A FIGHT?!*',{name:'SOMEBODY IN THE HALLWAY'});s.sfx('door');s.spawn({id:BA,sprite:'ch08b_barry',x:3,y:11,dir:'up'});s.spawn({id:MO,sprite:'ch08b_maureen',x:4,y:11,dir:'up'});await s.all(s.walk(BA,'u6 r4',{run:true,ghost:true}),s.walk(MO,'u6 r2',{ghost:true}));s.face(BA,'up');s.face(MO,'right');
    await s.say(MO,'We\'re not on for *ten minutes*, Barry.');await s.jump(BA,2);await s.say(BA,'*LADIES AND GENTLEMAN!*');await s.say(MO,'He\'s *eight*, Barry.');}
  s.sfx('bell');await s.battle({name:'THE VENDING MACHINE',sprite:'ch08b_vendo',who:'d_vendo',team:[['silverfish',33,{nick:'A1 CHIPS'}],['housefly',33,{nick:'B2 NUTS'}],['weevil',34,{nick:'C3 CRACKERS'}]],bg:'dome',music:'trainer',money:400,intro:'*EXACT CHANGE ONLY.*',lose:'*THANK YOU. COME AGAIN.*',
    events:[{when:'start',do:async ui=>{await ui.say(BA,'In the *RED* corner! It\'s *ALL* red! It\'s a *VENDING MACHINE!*');await ui.say(MO,'It\'s been nine years. Things have moved *in*.');}},
      {when:'faint',index:0,once:true,do:async ui=>{await ui.say(MO,'That was a *silverfish*. They were here before the *dinosaurs*, Barry. They mostly eat *glue*.');await ui.say(BA,'I\'ve had *worse!*');}},
      {when:'hp',index:2,below:.5,do:async ui=>{ui.sfx('squeak');await ui.say('d_vendo','*PLEASE WAIT.* ... *PLEASE WAIT.*');}}]});
  setFlag('c8b_vendo');s.sfx('bell');await s.wait(16);s.sfx('drop');await s.wait(30);await s.read(['*Clunk.* Something drops into the tray.','It\'s the *sandwich*.']);await s.say(NB,['Nobody *touch* it.','That\'s *evidence*.']);
  await s.say('d_vendo','*DON\'T FORGET YOUR CHANGE.*');await s.give('nectar',3,{text:'It gives you *3× nectar*, and hums.'});
  if(World.ent(BA)){await s.say(BA,'What an *OPENING ACT!*');await s.say(MO,'It was a *hallway*, Barry. Come on. You haven\'t had your cough drop.');await s.all(s.walk(BA,'l4 d6',{ghost:true}),s.walk(MO,'l2 d6',{ghost:true}));s.sfx('door');s.despawn(BA);s.despawn(MO);}
  await s.jump(V,3);s.despawn(V);World.refresh();s.sfx('click');s.shake(2,8);await s.wait(30);
  await s.say(NB,['People don\'t usually win on the *tour*.','There\'s one more. It\'s the *strange* one.']);
  await s.all(s.walk(NB,[13,5]),s.walk('player',[12,5]));s.face(NB,'up');s.face('player','up');await s.wait(30);
  await s.say(NB,['*THE DOCTOR*. He only came in because it was *raining*.','One fight. *Four seconds.* The bell was still going.']);
  await s.say(NB,['Then he bought the other man a coffee, put some *soil* in it, and went home.','He didn\'t even take the *belt*.']);
  await s.wait(20);await s.read('A thin man, very straight, in very dark glasses. Indoors. At *night*.');s.mapMusic();
  setFlag('c8b_tour');s.bars(false);await s.all(s.walk(NB,[17,5]),s.walk('player',[16,5]));s.face(NB,'up');s.face('player','up');await wallOfNames(s);
}
/** It never says no to another go, once everything else is over. */
async function vendoAgain(s){
  await s.read('*THE VENDING MACHINE.* Two fights, two defeats. It\'s never looked *better*.');if(!flag('gameDone')||!await s.yes('d_vendo','*INSERT CHALLENGER.*','Let\'s go','Not now'))return;
  await s.battle({name:'THE VENDING MACHINE',sprite:'ch08b_vendo',who:'d_vendo',team:[['silverfish',60,{nick:'A1 CHIPS'}],['housefly',60,{nick:'B2 NUTS'}],['cockroach',61,{nick:'C3 CRACKERS'}],['weevil',62,{nick:'D4 PLEASE HELP'}]],bg:'dome',music:'trainer',money:900,intro:'*EXACT CHANGE ONLY.*',lose:'*THANK YOU. COME AGAIN.* *PLEASE.*'});
  await s.give('nectar',3,{text:'It gives you *3× nectar*. It isn\'t even *asking* for the money now.'});
}
async function wallOfNames(s){
  if(!tonight()||!flag('c8b_met')||flag('c8b_name')){await s.read(['*EVERY NAME WE\'VE EVER HAD.* STEVE. STEVE II. THE CRUNCH. MISTER KNEES. BIG STEVE. LITTLE STEVE (NO RELATION).',flag('c8b_name')?`And at the very bottom, in new gold paint: *${ringName()}*.`:'STEVE XI. There\'s a little space left at the bottom.']);return;}
  if(!flag('c8b_tour'))return hallTour(s);
  s.face('player','up');await s.read(['*EVERY NAME WE\'VE EVER HAD.* THE CRUNCH. STEVE. STEVE II. MISTER KNEES. THE ACCOUNTANT.','BIG STEVE. LITTLE STEVE (NO RELATION). SAD GARY. STEVE XI.']);
  if(World.ent(NB)){s.face(NB,'player');await s.say(NB,'You can\'t have any of *those*. You need a *new* one.');const g=await s.choose(NB,'What are you *good* at?',['Sleeping','Wrestling']);if(g===1){s.face(NB,'player');await s.emote(NB,'...',40);await s.read('Norbert looks at your arms. He looks at them for a *long* time.');await s.say(NB,'...What *else?*');}await s.say(NB,'*Sleeping.* That\'s good. Nobody\'s *done* sleeping.');}
  const c=await s.choose(null,'What will it say on the wall?',NAMES.map(n=>n[0])),nm=NAMES[c][0];setFlag('c8b_name',nm);setFlag('c8b_in');
  if(World.ent(NB))await s.say(NB,[['*Ten years?* What if you need the *bathroom?*'],['That one\'s from a *fairy tale*. But *technically* no wrestler\'s had it.'],['Is that patient like *hospital*, or patient like *waiting?*','...Both. Oh, that\'s *clever*.'],['You\'re not wearing any pajamas.','...They\'re *under* your clothes. Aren\'t they.']][c]);
  s.sfx('ding');await s.wait(20);await s.read('*Bing bong.*');await s.say('d_dolores',[`Would *${nm}* please come to the *locker room*.`,'It\'s the *FIGHTERS* door, *top left* of the lobby. Bring your own towel.']);
  if(World.ent(NB)){await s.jump(NB,2.4);await s.say(NB,['That\'s *YOU!*','I\'ll be at the front. I\'m always at the front. I\'m the one with the *notebook*.']);await s.walk(NB,[4,11],{run:true});s.sfx('door');s.despawn(NB);}
}
async function exhibit(s,k){
  if(k==='first')return s.read(['*THE MIGHTY GERALD, 1931.* He fought a door. It opened.','The door asked for a rematch. It\'s in the *basement*.']);
  if(k==='many')return s.read(['*THE HUNDRED AND ELEVEN.* Everyone El Rey has ever beaten.','Most of them are waving.',...(flag('c8b_r2')?['There\'s a very small one near the back in a *purple mask*. She isn\'t waving. She\'s *flexing*.']:[])]);
  if(k==='doctor')return s.read(flag('gameDone')||questReached('c14')?['*THE DOCTOR.* Nine years ago. One win. Four seconds.','You know those glasses. You know that *posture*. He never even mentioned it.']:['*THE DOCTOR.* Nine years ago. One win, no losses. Four seconds.','A thin man, very straight, in very dark glasses. There\'s *soil* on the photograph.']);
  if(k==='you')return s.read([`*${ringName()}.* One night. Four wins.`,'In the photograph your eyes are *closed*. It\'s the only one they took.']);
  if(k==='vacant')return s.read(['*KING OF ALL BUGS.* An empty frame.','Under it, very small, in crayon: *it\'s him really*. There\'s a drawing of a pillbug.']);
  if(flag('c8b_vendo'))return vendoAgain(s);
  return s.read(['*THE VENDING MACHINE.* Pinned by EL REY HÉRCULES. One, two, *three*.','The sandwich is still in there. It\'s an *exhibit* now.']);
}
async function norbertHall(s){
  if(tonight()&&flag('c8b_met')&&!flag('c8b_name'))return flag('c8b_tour')?wallOfNames(s):hallTour(s);
  await s.say(NB,flag('gameDone')?['I\'m writing a *book* about you. It\'s got *facts* in it.','Did you know you\'re *technically* a king\'s best friend?']:afterTower()?['Everybody\'s awake! I\'ve been awake the whole time. I\'m *eight*.','Is he with you? The round one? Tell him *hello*. Tell him it\'s Norbert.']:['Are you here for a fight or a *tour?*','You need to see *Dolores* first. Big desk. Little glasses.']);
}
async function guardTalk(s){await s.say('d_guard',flag('c8b_jewel')?['It got up and it *walked off*. Eleven years I\'ve been guarding a *beetle*.','I mean a real one. I feel like we should have *talked*.']:L4(['I guard the *solid gold beetle*. Eleven years.','I keep dreaming it *looks* at me.'],'Somebody called and asked us to keep the noise down. This is a *wrestling hall*.',['*Yaaawn.* Best night\'s sleep I ever had. On *duty*.']));}
async function jewelTalk(s){
  await s.read('*SOLID GOLD BEETLE. DO NOT FEED.* Priceless, says the card.');if(!await s.yes(null,'It really is very lifelike. Tap the glass?','Tap','Leave it'))return;
  s.sfx('click');await s.wait(40);await s.read('...');await s.wait(30);const o=World.objs.find(q=>q.type==='ch08b_goldbug');s.shake(2,14);s.sfx('squeak');s.burst([20,11],'spark',10);await s.wait(20);if(World.ent('d_guard'))await s.emote('d_guard','!',40);await s.read('The solid gold beetle *blinks*.');
  const r=await s.wild('jewel',36,{gold:true});if(r==='retry')return;setFlag('c8b_jewel');World.refresh();if(r==='caught')await s.say('d_guard',['That was... I\'ve been *dusting* that.']);else await s.say('d_guard',['It\'s *gone*. It just got up. It had *legs* the whole time.']);
}

/** Nobody has ever seen him do this. */
Scenes.register('ch08b_bow',{
  enter(){this.c=0;},
  update(){const c=++this.c;if(c===96||c===150)Sfx('thud',{v:.35,r:.6});if(c>(Test.fast?2:330)||c>210&&(Input.pressed('a')||Input.tap)){Input.tap=null;Scenes.pop();}},
  draw(){const c=this.c,g=X,k=ease.out(clamp((c-60)/120,0,1));g.fillStyle='#0c0818';g.fillRect(0,0,GW,GH);g.save();
    const gr=g.createRadialGradient(GW/2,300,20,GW/2,300,270);gr.addColorStop(0,'#5c4c8c');gr.addColorStop(1,'#0c0818');g.fillStyle=gr;g.fillRect(0,0,GW,GH);
    for(let j=0;j<4;j++)for(let i=0;i<26;i++){const h=hash2(i,j),x=i*20-(j%2)*10,y=96+j*26+h*6;g.fillStyle=['#2c2050','#382a62','#443474','#524088'][j];g.beginPath();g.arc(x,y,11,0,7);g.fill();g.fillRect(x-13,y+8,26,60);if(h>.7&&c%80<74){g.fillStyle='#e8d8ff';g.fillRect(x-4,y-1,2,2);g.fillRect(x+2,y-1,2,2);}}
    g.fillStyle='#d8c8c4';g.beginPath();g.moveTo(0,GH);g.lineTo(60,250);g.lineTo(GW-60,250);g.lineTo(GW,GH);g.fill();g.fillStyle='#c8bcc0';g.fillRect(60,250,GW-120,3);for(const[y,col]of[[196,'#e84050'],[214,'#f8f4f0'],[232,'#4878e0']]){g.fillStyle=col;g.fillRect(40,y,GW-80,5);g.fillStyle='rgba(0,0,0,.25)';g.fillRect(40,y+3,GW-80,2);}for(const x of[40,GW-52]){g.fillStyle='#3c3458';g.fillRect(x,176,12,84);g.fillStyle='#f8d048';g.fillRect(x-1,172,14,6);}
    g.globalCompositeOperation='lighter';const sp=g.createRadialGradient(GW/2,350,10,GW/2,350,190);sp.addColorStop(0,'rgba(255,220,150,.16)');sp.addColorStop(1,'rgba(255,240,190,0)');g.fillStyle=sp;g.fillRect(0,150,GW,GH-150);g.globalCompositeOperation='source-over';g.imageSmoothingEnabled=false;
    const H=BugArt.get('hercules',{frame:c<60?Math.floor(c/20)%2:0}),P=BugArt.get('pillbug',{frame:Math.floor(c/26)%2}),S=3;
    g.fillStyle='rgba(30,16,50,.35)';g.beginPath();g.ellipse(322,366,112,15,0,0,7);g.fill();g.beginPath();g.ellipse(112,376,32,7,0,0,7);g.fill();
    g.save();g.translate(392,368);g.rotate(-k*.44);g.drawImage(H,-H.width*S*.72,-H.height*S+8+k*16,H.width*S,H.height*S);g.restore();
    const hop=c>190&&c<214?Math.sin((c-190)/24*Math.PI)*10:0;g.save();g.translate(112,380-hop);g.scale(-1,1);g.drawImage(P,-P.width*.6,-P.height*1.2,P.width*1.2,P.height*1.2);g.restore();
    g.restore();const f=c<16?1-c/16:c>314?(c-314)/16:0;if(f>0){g.globalAlpha=clamp(f,0,1);g.fillStyle='#0c0818';g.fillRect(0,0,GW,GH);g.globalAlpha=1;}g.fillStyle='#000';g.fillRect(0,0,GW,36);g.fillRect(0,GH-36,GW,36);},
});
// ═══ THE LOCKER ROOM ═════════════════════════════════════════
const DD='d_dentist',NA='d_nan',MG='d_mgmt',TA='d_tango',ER='elrey',DG='d_doug',ST='steinbeck';
function lockerText(i){return[['*GERALD.* *A. DOOR.* *ACCOUNTANT.* Nobody has cleaned out these lockers in years.','One has a sticker that says *OW*.'],['*TORMENTA.* There\'s a photo of a very large baby stuck to it. He\'s *flexing*.','The baby has a little *cape*.'],['*EL REY (SPARE CAPES).* *EL REY (SPARE SPARE CAPES).*','The last one has been taped shut. *THE DOCTOR. DO NOT OPEN. HE MIGHT COME BACK.*']][i];}
const chalkText=['It\'s a chalk drawing. A bug with *wings* is knocking over a big beetle with a *horn*.','It was drawn with a *hoof*. It\'s very good.','*WINGS BEAT HORNS.* Underlined twice. Then: *EAT SOMETHING. DRINK WATER.*'];
async function corner(s){
  if(flag('c8b_corner'))return;s.bars(true);const p=World.player;
  if(Math.abs(p.x-11)>3||p.y>8)await s.walk('player',[11,7]);s.face('player','up');s.face(ST,'player');await s.emote('player','?',40);
  await s.read(['There\'s a *camel* in the locker room.','He\'s got a towel around his neck, and a *whistle*.']);
  await s.wait(16);await s.read('There\'s a note tied to him. *"HE WANTED TO COME. PUT HIM ON THE NIGHT BUS AFTER. JOAD."*');
  s.sfx('whistle');await s.jump(ST,2);await s.pan(19,5,34);await s.read(chalkText);await s.camBack(26);
  await s.read('Steinbeck looks at you. Then he hands you a bag lunch. The sandwiches are cut into *triangles*.');await s.give('picnic',2,{text:'You got *2× picnic*! You decide not to ask how he did the triangles.'});
  s.rest('domelocker',11,6,'down');setFlag('c8b_corner');s.sfx('door');s.spawn({id:TA,sprite:'ch08b_tango',x:10,y:3,dir:'down'});await s.walk(TA,[10,5]);s.face(TA,'player');s.face('player',TA);
  await s.say(TA,[`You're *${ringName()}?* I'm Tango. Lights and smoke.`]);
  const c=await s.choose(TA,'So. How do you want to *come in?*',['With everything on fire','On the camel','Quietly']);setFlag('c8b_ent',c+1);
  if(c===0)await s.say(TA,['*Yes.* Oh, thank you. Everybody\'s so *sensible* these days.','Watch your *eyebrows*. Mostly the left one.']);
  if(c===1){s.face(TA,ST);await s.wait(40);await s.emote(ST,'...',50);await s.say(TA,'He says he wants to see the *contract*.');}
  if(c===2){await s.emote(TA,'...',50);await s.say(TA,['*Quietly.* Nine years I\'ve done this. Nobody\'s ever said *quietly*.','That\'s... that\'s *horrible*. I love it.']);}
  await s.say(TA,'First round when you\'re ready. The *ring* is through this door behind me. *Don\'t* lean on it.');await s.walk(TA,[10,3]);s.sfx('door');s.despawn(TA);s.bars(false);
}
async function steinTalk(s){
  if(!flag('c8b_corner'))return corner(s);if(flag('c8b_won'))return s.read('Steinbeck has a *night bus schedule* in his mouth. He has circled one of the times.');
  s.heal();s.burst('player','heart',8);await s.read(R5('Steinbeck breathes on your bugs. Everybody feels better. *Once* is plenty.','Steinbeck has put a cold *sponge* on your head. It\'s the right thing to do. Everybody feels better.','Steinbeck gives each of your bugs a firm look. They stand up *straighter*. All better.','Steinbeck puts his whole chin on your shoulder and leaves it there. Everybody\'s better.'));
}
/** The way out to the ring. Whoever has something for you to do first stands in it. */
async function ringDoor(s){
  s.face('player','up');
  if(G.quest!=='c8_dome')return s.read('It\'s dark, and there\'s *popcorn* on the floor. It smells like the best night of your life.');
  if(!flag('c8b_corner'))return corner(s);
  if(flag('c8b_won'))return theBow(s);
  if(flag('c8b_r1')&&!flag('c8b_wool')){s.sfx('whistle');await s.read('Steinbeck is standing in the *doorway*. He keeps looking at the old lady *knitting* by the mirrors.');return;}
  if(flag('c8b_r2')&&!flag('c8b_deal')){s.face('player','down');await s.say(MG,'A *word* first, please. I\'m by the *ice bath*. It won\'t take long. It\'s been *timed*.');return;}
  if(flag('c8b_r3')&&!flag('c8b_lunch')){s.face('player','down');await s.say(NA,'*Yoo-hoo!* Dear! Not yet! Come over here! I\'ve got something for *him*.');return;}
  const n=rounds()+1,c=await s.choose(TA,[`Thirty seconds, *${ringName()}*.`,'Round *one*. Ready?','Round *two*. You\'ll want a *chair*. Trust me. Ready?','Round *three*. They asked me to turn the music *down*. ME. Ready?','This is *it*. I\'ve been saving the good fire. *Ready?*'][n],['Go out there','Not yet']);
  if(c!==0)return s.say(TA,'I\'ll hold the smoke. I\'m *literally* holding it. Be quick.');
  s.rest('domelocker',11,6,'down');return[round1,round2,round3,final][n-1](s);
}
async function starDoor(s){
  s.face('player','up');if(flag('c8b_won'))return s.read(flag('gameDone')?'*EL REY.* Somebody\'s added, underneath: *AND MOM*.':'The star\'s a little crooked now. It looks better.');
  await s.read(R5(['You put your ear to the door.','*"WHO is the king? Who IS the king? Who is THE king?"*','There\'s a pause. *"...Who is the king?"* he asks, very quietly.'],['*"El Rey has done his STRETCHES. El Rey has had his BANANA."*','*"El Rey has NOT had his banana, Hércules,"* says another voice.'],['*"One EL REY. Two EL REY. Three EL REY."* He\'s counting. Something is going up and down.','It\'s the *whole room*.'],['There\'s a note on the door. *EL REY IS IN THE CEILING.*']));
}

// ═══ ROUND ONE: THE DENTIST ══════════════════════════════════
async function round1(s){
  if(!await quick(s,1,DD,'ch08b_dentist',[[BA,'They\'re *BACK!*'],[MO,'They were just *resting*, Barry.'],[DD,'Now. Where were we. *Top left*.']])){
  await curtainUp(s,1);await s.fadeIn(24);tron({m:'word',t:'ROUND|ONE',k:5});s.sfx('bell');await s.wait(40);HYPE.to=.8;s.sfx('crowd');s.music('dome');
  await talk(s,[[BA,'*GOOD EVENING, MUSHI CITY!*'],[MO,'It\'s *six ten*, Barry.'],[BA,'TONIGHT! Four fighters! One ring! Beetles the size of *BUSES!*'],[MO,'They\'re the size of a *hand*, Barry.'],[BA,'A hand the size of a *BUS!*']]);
  await talk(s,[[BA,'First! A *NEWCOMER!* Nobody knows where they came from! Nobody knows what they *WANT!*'],[MO,'It says here: a *signature*.'],[BA,`Please go wild! For! *${ringName()}!*`]]);
  HYPE.to=.05;await yourEntrance(s,1);s.music(null);await s.wait(30);await s.read('Nothing. Six thousand people look at you.');await s.wait(20);RING.spot=NB;await s.pan(14,20,34);for(let i=0;i<4;i++){s.sfx('click');World.burst(14*16+8,21*16+8,'note',1,{v:.8,g:-.01,life:30});await s.wait(24);}await s.read('Somebody\'s clapping. He\'s *eight*.');await s.pan(17,14,30);
  s.music('trainer');RING.spot=null;HYPE.to=.8;tron({m:'word',t:'VS|?',k:6});await s.pan(17,8,36);await s.say(BA,['And your opponent! He\'s *COLD!* He\'s *CLEAN!* He\'s running *TWENTY MINUTES LATE!*','*THE! DENTIST!*']);
  s.place('d_doug',17,16,'down');s.spawn({id:DD,sprite:'ch08b_dentist',x:17,y:9,dir:'down'});RING.spot=DD;tron({m:'name',b:'ch08b_dentist',t:'THE|DENTIST',c:'#1c5c58',d:'#2c8078'});s.sfx('crowd');World.cam.follow=false;
  await s.all(s.walk(DD,'d4',{speed:13}),s.pan(17,14,52));await s.wait(16);await s.say(MO,'He\'s *wiping the ropes*, Barry.');await s.say(BA,'He\'s a *MONSTER!*');await s.all(s.jump(DD,3.2),s.walk(DD,'d2',{ghost:true,speed:12}));await s.walk(DD,'r2 d2',{ghost:true});s.face(DD,'left');await s.pan(17,18,24);RING.spot=null;lights(.2);
  await talk(s,[[DG,['Rule one. *Bugs only.* Rule two. Watch the *ropes*.']],[DD,'We *know*, Douglas.'],[DG,'Rule three. Nobody says *"we know, Douglas"*.']]);
  s.music(null);const c=await s.choose(DD,'When did you last see a *dentist?*',['About ten years ago','I\'m looking at one']);
  if(c===0){await s.wait(30);HYPE.to=.05;await s.emote(DD,'!',40);s.sfx('crowd',{v:.5});await s.read('Six thousand people breathe *in*.');await s.say(BA,'*TEN YEARS!* I\'ve got *CHILLS*, Maureen!');}
  else{await s.wait(30);s.sfx('crowd');HYPE.to=.6;await s.say(BA,'OH! They\'ve got *JOKES!*');await s.say(MO,'One joke. I\'ll make a note.');await s.say(DD,'...That\'s going on your *file*.');}
  vs('ch08b_dentist','ROUND ONE');s.sfx('bell');HYPE.to=.6;await s.wait(20);setFlag('c8b_s1');}
  await s.battle({name:'THE DENTIST',sprite:'ch08b_dentist',who:DD,team:[['trapdoor',34],['antlion',35],['stag',36]],bg:'dome',music:'trainer',money:700,intro:'Now. This may *pinch*.',lose:'I\'d like you to *rinse*.',
    events:[{when:'start',do:async ui=>{await ui.say(BA,'He only brings bugs with big *JAWS!* He says it\'s a *HOBBY!*');}},{when:'faint',index:1,once:true,do:async ui=>{await ui.say(MO,'That\'s a *stag* beetle, Barry. The big jaws are only for wrestling other stags. He can hardly eat with them.');await ui.say(BA,'He can hardly *WHAT?*');await ui.say(MO,'*Soup*, mostly.');}},{when:'hp',index:2,below:.45,do:async ui=>{ui.sfx('buzz');await ui.say(DD,'You\'re very *brave*. I\'ve got a sticker here for people who are brave.');}}]});
  setFlag('c8b_r1');s.sfx('bell');tron({m:'word',t:'HUH?',k:8});HYPE.to=.5;await s.wait(20);await s.say(DD,'*Numb.* I\'m completely... *numb*. Oh, that\'s what that\'s *like*.');
  await talk(s,[[BA,'*WHO IS THIS?!*'],[MO,flag('c8b_vendo')?'It\'s the one from the *hallway*, Barry.':'It\'s on your *card*, Barry.']]);s.sfx('applause',{v:.6});await s.read('A few people clap. One of them looks *surprised*.');
  await backstage(s);await s.wait(10);const e=World.ent(DD);if(e){await s.walk(DD,[11,6]);s.face(DD,'player');s.face('player',DD);await s.say(DD,'*Sit.* Open.');s.sfx('click');await s.wait(50);await s.say(DD,'...Ten years. Not *one* hole. What have you been *eating?*');await s.choose(null,'You think about it. What *have* you been eating?',['Nothing','Some cheese']);await s.wait(20);await s.say(DD,['That would do it.','No charge. Here. *Floss*. Some of it\'s moving. That\'s how you know it\'s *fresh*.']);await s.give('silkpod',1);await s.walk(DD,[5,10]);s.face(DD,'right');}
  await s.pan(15,8,24);s.sfx('ding',{v:.5});await s.wait(20);if(World.ent('d_wool'))await s.say('d_wool','*Excuse me*, dear! Over here, by the mirrors! Could you lend me a *hand?* Two would be *better*.',{name:'OLD LADY'});await s.camBack(20);
}
async function dentistTalk(s){
  await s.say(DD,flag('gameDone')?'Everyone\'s sleeping, everyone\'s *smiling*. I\'ve never been so *busy*.':flag('c8b_won')?L4(['He *smiled*. Did you see? *Perfect* teeth. For nine years he kept that to himself.'],['It\'s gone quiet out there. I don\'t like it. I like a little *screaming*.'],['Everybody\'s *yawning*. I can see right to the back. It\'s *wonderful*.']):!flag('c8b_corner')?'I\'m not talking to you. I\'m *visualizing your molars*.':!flag('c8b_r1')?['I don\'t hate you. I just think you\'ve been *lying* about something.','You all do. *"Every night,"* you say. *"Both rows."*']:R5('',!flag('c8b_wool')?'That lady with the *knitting* wants you. Over by the *mirrors*.':'Brush. *Both rows.* Then go through the *RING* door and fight *La Tormenta*.','*La Tormenta\'s* coming in for a cleaning on Friday. She\'s got her own teeth. She\'s got *other people\'s*, too.','*El Rey* won\'t let me look. Nine years. He says his teeth are *fine*. That\'s what worries me.'));
}

// ═══ ROUND TWO: LA TORMENTA ══════════════════════════════════
/** Hold my wool. Left, right, left, right. She starts at the speed of an old lady and doesn't stay there. */
const WOOL={n:28,say:[[0,'*Left* hand. Now the *right*. That\'s it, dear.'],[5,'My boy\'s on tonight. He does the *shouting*.'],[10,'He was a very *quiet* baby. I blame the *cape*.'],[15,'Ooh, you\'ve got a nice *rhythm*.'],[19,'...'],[23,'^FASTER, DEAR^']],bg:null,lap:null,cv:null};
/** Seconds between pulls, more or less */
const woolBeat=n=>n<15?34:n<19?22:Math.max(5,14-(n-19));
Scenes.register('ch08b_wool',{
  enter(){Object.assign(this,{c:0,n:0,wait:30,idle:0,buf:null,dip:[0,0],zip:null,end:0,r:4,say:0,sayT:0,flash:0});},
  update(){this.c++;for(const i of[0,1])this.dip[i]*=.84;this.sayT++;if(this.flash>0)this.flash--;if(this.zip&&++this.zip.t>9)this.zip=null;const F=typeof Test!=='undefined'&&Test.fast;
    if(this.end){this.end++;if(this.end===70){this.say=-1;this.sayT=0;Sfx('ding',{v:.5});}if(this.end>(F?72:96)&&(F||this.end>500||Input.pressed('a')||Input.pressed('b')||Input.tap)){Input.tap=null;Sfx('next');Scenes.pop();}return;}
    const want=this.n%2?'right':'left',tap=Input.tap;let d=['left','right'].find(k=>Input.pressed(k))||null;if(tap){d=tap.x<GW/2?'left':'right';Input.tap=null;}if(!d&&Input.pressed('a'))d=want;if(d)this.buf=d;
    if(this.wait>0){this.wait--;return;}this.idle++;const b=woolBeat(this.n);if(this.buf&&this.buf!==want){this.buf=null;this.dip[want==='left'?1:0]=-3;Sfx('click',{v:.4,r:.7});}if(!this.buf&&this.idle<(F?1:this.n<15?84:this.n<19?40:b))return;
    const i=want==='left'?0:1;this.buf=null;this.idle=0;this.n++;this.wait=F?0:b;this.dip[i]=9;this.zip={i,t:0};this.r=4+this.n*.62+Math.max(0,this.n-17)*2.7;Sfx('whoosh',{v:.3,r:.8+this.n*.035});if(this.n<20)Sfx('tick',{v:.4,r:.8+this.n*.03});
    if(this.n>=20){Fx.shake(1+(this.n-20)*.6,8);if(this.n===20||this.n===24){Sfx('thunder',{v:.7});this.flash=10;}}
    const k=WOOL.say.findIndex(q=>q[0]===this.n);if(k>=0){this.say=k;this.sayT=0;}if(this.n===WOOL.n){this.end=1;Sfx('thud');Fx.shake(5,16);}},
  draw(){const W=WOOL,c=this.c,mad=clamp((this.n-18)/8,0,1)*(this.end?clamp(1-this.end/30,0,1):1);
    if(!W.bg){W.bg=pxCanvas(240,216,p=>{const w=ramp('#6c84a0'),l=[ramp('#4c98a8'),ramp('#6c70b8'),ramp('#d06850')],b=ramp('#a8683c'),f=ramp('#a4b4bc');p.rect(0,0,240,216,w[2]);for(let j=0;j<7;j++)for(let i=0;i<13;i++)p.rect(i*20-(j%2)*10,j*18,19,17,(i+j)%5?w[2]:w[3]);
        for(let i=0;i<9;i++){const q=l[Math.floor(i/3)%3],x=i*27-1;p.rect(x,-4,26,104,q[1]);p.rect(x+2,-2,22,100,q[2]);p.rect(x+2,-2,1,100,q[3]);for(let k=0;k<4;k++)p.rect(x+7,8+k*3,12,1,q[0]);p.rect(x+6,26,14,8,'#f0e8d0');p.rect(x+8,29,[9,6,8][i%3],1,'#685c70');p.rect(x+20,48,2,8,q[0]);}
        p.rect(0,100,240,116,f[2]);for(let j=0;j<8;j++)for(let i=0;i<9;i++)p.rect(i*30-(j%2)*15,100+j*15,29,14,(i*3+j)%4?f[2]:f[3]);p.rect(0,98,240,3,w[0]);
        p.rect(40,100,160,13,b[2]);p.rect(40,100,160,2,b[4]);p.rect(40,106,160,1,b[1]);p.rect(40,112,160,1,b[0]);for(const x of[52,180]){p.rect(x,113,8,30,b[1]);p.rect(x,113,2,30,b[2]);}p.ell(120,146,74,6,'#1e143240');});
      W.cv=makeCanvas(240,216);W.hand=[0,1].map(i=>pxCanvas(104,150,p=>{const s=ramp((CHARS.player||{}).skin||'#f6c8a0'),r=ramp('#d8402f');const X=q=>i?63-q:q+40;p.limb([[X(-20),149],[X(24),50]],13,9.5,r);p.limb([[X(20),58],[X(26),47]],10,10,ramp('#f8f0e0'));p.ball(X(31),36,11,11,s);p.limb([[X(28),30],[X(27),14]],4,3.4,s);p.limb([[X(34),28],[X(35),8]],3.6,3,s);p.limb([[X(39),30],[X(42),11]],3.6,2.8,s);p.limb([[X(26),40],[X(16),30]],4,3.2,s);p.rect(Math.min(X(28),X(34)),32,7,1,s[1]);p.outline();}));}
    const g=W.cv.getContext('2d');g.imageSmoothingEnabled=false;g.globalAlpha=1;g.drawImage(W.bg,0,0);if(mad>0){g.fillStyle='rgba(40,16,80,'+(.6*mad)+')';g.fillRect(0,0,240,216);}
    const PU=['#4c2070','#8c48b8','#b478d8'],GO='#f8d048',cx=120,sh=mad*Math.sin(c*1.7)*1.5;
    // the lady
    const L=Chars.battler('ch08b_granny');g.fillStyle='#1e143240';g.beginPath();g.ellipse(cx,113,26,4,0,0,7);g.fill();if(mad>.1){g.globalAlpha=mad*.7;for(let i=0;i<3;i++){g.fillStyle=[GO,'#e8a0ff','#ffffff'][i];const a=c*.7+i*2.1,x=cx+Math.cos(a)*46,y=62+Math.sin(a*1.3)*38;for(const[u,v]of[[0,0],[3,4],[0,5],[3,9]])g.fillRect(Math.round(x+u),Math.round(y+v),3,4);}g.globalAlpha=1;}
    const peek=this.end>50?ease.out(clamp((this.end-50)/24,0,1))*this.r*1.12:0;g.drawImage(L,Math.round(cx-L.width/2+sh+peek),Math.round(114-L.height+(this.n&&this.dip[0]+this.dip[1]>2?1:0)));
    // the ball
    const R=this.r,bx=cx+sh,by=100-Math.min(R*.45,14),rr=Math.round(R);g.save();g.beginPath();g.arc(bx,by,rr,0,7);g.fillStyle=PU[0];g.fill();g.beginPath();g.arc(bx,by,Math.max(1,rr-1.2),0,7);g.clip();g.fillStyle=PU[1];g.fillRect(bx-R-2,by-R-2,R*2+4,R*2+4);const rot=this.n*.5;g.lineWidth=1;for(let k=0;k<3;k++){g.strokeStyle=k===1?PU[2]:k?GO:PU[0];for(let j=-5;j<=5;j++){g.beginPath();g.ellipse(bx,by,R*1.02,Math.abs(j)/5.2*R+.6,rot+k*1.05,j<0?Math.PI:0,j<0?6.283:Math.PI);g.globalAlpha=k===2?(j%2?0:.95):.75;g.stroke();}}g.globalAlpha=.35;g.fillStyle='#fff';g.beginPath();g.ellipse(bx-R*.35,by-R*.4,R*.3,R*.2,-.6,0,7);g.fill();g.restore();
    // hands, and what's left between them
    const H=[0,1].map(i=>({x:i?186:54,y:104+this.dip[i]+Math.sin(c*.05+i*2)*1.2})),left=W.n-this.n,rows=Math.ceil(left/2);
    const yarn=(x0,y0,x1,y1,sag,k,w=2)=>{const N=Math.max(8,Math.hypot(x1-x0,y1-y0)|0);for(let q=0;q<=N;q++){const u=q/N,x=Math.round(x0+(x1-x0)*u),y=Math.round(y0+(y1-y0)*u+Math.sin(u*Math.PI)*sag);g.fillStyle=PU[0];g.fillRect(x,y+w-1,1,1.5);g.fillStyle=(q+k*7)%17<3?GO:(q+k)%4<2?PU[1]:PU[2];g.fillRect(x,y,1,w);}};
    for(let k=0;k<rows;k++)yarn(H[0].x+4,H[0].y-10+k*1.5,H[1].x-4,H[1].y-10+k*1.5,16+k*1.3,k);
    if(!this.end){const i=this.zip?this.zip.i:this.n%2,h=H[i];yarn(h.x+(i?-6:6),h.y-26,bx,by-R*.6,this.zip?-10+this.zip.t:-4+Math.sin(c*.1)*2,this.c>>1,2);}
    H.forEach((h,i)=>g.drawImage(W.hand[i],Math.round(h.x-(i?34:70)),Math.round(h.y-34)));
    // which hand
    if(!this.end&&this.wait<=6){const i=this.n%2,h=H[i],x=Math.round(h.x+(i?-1:-1)),y=Math.round(h.y-50+Math.sin(c*.2)*2),dx=i?1:-1;g.fillStyle='#1c1430';g.fillRect(x-9,y-8,18,17);g.fillRect(x-8,y-9,16,19);g.fillStyle='#ffe068';g.fillRect(x-8,y-8,16,15);g.fillStyle='#d89c28';g.fillRect(x-8,y+6,16,2);g.fillStyle='#1c1430';for(let q=0;q<5;q++)g.fillRect(x+dx*(4-q*2)-1,y-1-q,2,1+q*2);}
    X.imageSmoothingEnabled=false;X.drawImage(W.cv,0,0,480,432);if(this.flash>0){X.globalAlpha=this.flash/14;X.fillStyle='#e8d0ff';X.fillRect(0,0,GW,GH);X.globalAlpha=1;}
    const t=this.say<0?'There. All *done*.':this.end&&this.end<70?'':W.say[this.say][1];if(t){UI.panel(8,324,464,100,'box');const nw=textW('OLD LADY',18,'bold')+24;cutRect(22,311,nw,24,'#262a3c',4);cutRect(24,313,nw-4,20,(FRAMES[Opts.frame]||FRAMES[0])[0],3);T('OLD LADY',22+nw/2,329,18,'#fff','center','bold');Dialog.rich(wrap(t,420,22),30,366,Math.floor(this.sayT*1.2),c);}
    if(this.c<16){X.globalAlpha=1-this.c/16;X.fillStyle='#0c0818';X.fillRect(0,0,GW,GH);X.globalAlpha=1;}},
});
async function grannyTalk(s){
  const me='d_wool',as={name:'OLD LADY'};if(flag('c8b_wool')){await s.say(me,'You run along, dear. I\'ve got to put my *face* on.',as);return;}
  s.face('player',me);if(!await s.yes(me,'Oh, *hello*, dear. You\'ve got two good hands. Would you hold my *yarn?*','Of course','In a minute')){await s.say(me,'I\'ve got time, dear. I\'ve got nothing *but* time.',as);return;}
  s.bars(true);s.sfx('pop');await s.read('You hold out your hands. She *winds*.');await s.scene('ch08b_wool');await s.emote('player','!',40);
  const c=await s.choose(me,'And who are *you* fighting next, dear?',['La Tormenta','Somebody horrible']);
  if(c===0)await s.say(me,['Oh, *her*.','They say she once headbutted a *bus*.'],as);else{await s.emote(me,'...',46);await s.say(me,'Do they *say* that, dear.',as);}
  await s.wait(20);await s.say(me,'You\'ve got very *steady* hands, dear. That\'s a shame.',as);await s.say(me,'Have a candy. It\'s been in my bag since the *war*.',as);await s.give('growjelly',1);
  setFlag('c8b_wool');await s.say(me,'I have to go put my *face* on.',as);await s.walk(me,[12,4],{speed:24,ghost:true});await s.wait(10);await s.walk(me,'l1',{speed:24,ghost:true});s.face(me,'up');await s.wait(16);s.sfx('door');s.despawn(me);await s.say(TA,'Round *two!* Come to the *RING* door when you\'re ready!');s.bars(false);
}
async function round2(s){
  if(!await quick(s,2,NA,'ch08b_nan',[[NA,'Did you have a nice *rest*, dear?'],[NA,'*GOOD!*',{o:1}],[MO,'She\'s had a *muffin*, Barry. She\'s dangerous.']])){
  const slow=async(n,d='d')=>{for(let i=0;i<n;i++){s.sfx('click',{r:.5});const y=World.ent(NA).y;await s.all(s.walk(NA,d+'1',{speed:44}),s.pan(17,Math.max(8,y),44));await s.wait(12);}};
  await curtainUp(s,2);await s.fadeIn(20);tron({m:'word',t:'ROUND|TWO',k:5});s.sfx('bell');HYPE.to=.8;s.music('dome');await s.wait(26);
  await talk(s,[[BA,'ROUND *TWO!* And the word on everybody\'s lips is...'],[MO,'*"Huh."*'],[BA,`*HUH!* It\'s *${ringName()}!*`]]);await yourEntrance(s,2);RING.spot=null;
  s.music(null);await s.pan(17,8,30);lights(1);await s.wait(30);s.sfx('thunder');s.flash('#c8b0ff',10);s.shake(3,20);tron({m:'name',b:'ch08b_nan',t:'LA|TORMENTA',c:'#2c1858',d:'#4c2c88'});
  await s.say(BA,['She\'s headbutted a *BUS!* She\'s bitten through a *CAMPER!* She\'s been banned from *BINGO!*','Hide your children! Hide your *COOKIES!*','*LAAAAA! TORMEEEEENTA!*']);
  s.music('boss');for(let i=0;i<3;i++){s.sfx('thunder');s.flash('#c8b0ff',8);await s.wait(18);}RING.flames=60;HYPE.to=1;s.sfx('crowd');await s.wait(70);HYPE.to=.3;s.music(null);await s.wait(50);
  s.spawn({id:NA,sprite:'ch08b_nan',x:17,y:8,dir:'down'});RING.spot=NA;await slow(1);await s.wait(30);await s.read('It\'s a very small old lady with a *cane*.');await slow(1);
  await s.say(BA,'*HERE SHE COMES!*');await slow(1);await s.say(BA,'...*Here* she comes!');await slow(1);await s.say(BA,'...Still *coming!*');
  await s.say(MO,'I\'m doing the crossword, Barry. Six letters. *"Without hurrying."*');await slow(1);await s.say(BA,'How\'s your sister?');await s.say(MO,'She\'s good. She bought a *boat*.');
  await s.fadeOut(20);await s.wait(10);await s.title(['TWENTY MINUTES LATER'],{hold:70});await s.fadeIn(20);await slow(1);await s.pan(16,17,30);await s.emote('player','zzz',70);await s.pan(17,12,30);await s.say(MO,'*Slowly!* It was *slowly*, Barry. It was right in front of me.');
  s.place(NA,17,13,'down');await s.wait(16);await s.say(NA,'Could somebody hold the *rope*, dear?');await s.walk(DG,'u1',{ghost:true});await s.wait(24);s.sfx('click');await s.walk(NA,'d1',{ghost:true,speed:30});await s.walk(NA,'d1',{ghost:true,speed:30});s.sfx('applause');await s.walk(DG,'d1');await s.fadeOut(8);s.place(NA,19,17,'left');await s.pan(17,18,1);await s.fadeIn(8);
  await s.say(NA,'Hello again, dear.');await s.wait(50);s.music('champion');lights(.2);RING.spot=null;s.sfx('roar');s.shake(6,30);s.flash('#e0c0ff',12);HYPE.to=1;wave();await s.jump(NA,4.4);s.sfx('explode');await s.say(NA,'*I WILL WEAR YOU AS A HAT!*',{o:1});
  await s.emote('player','!',30);await s.say(DG,'Rule one. *Bugs only.*');await s.say(NA,'*WE KNOW, DOUGLAS!*');vs('ch08b_nan','ROUND TWO');s.sfx('bell');await s.wait(16);setFlag('c8b_s2');}
  await s.battle({name:'LA TORMENTA',sprite:'ch08b_nan',who:NA,team:[['silkmoth',35,{nick:'MR. TIDDLES'}],['millipede',36,{nick:'BARBARA'}],['bombardier',37,{nick:'YOUR UNCLE KEN'}]],bg:'dome',music:'champion',money:760,intro:'*THIS WON\'T TAKE LONG, DEAR! I LEFT SOUP ON THE STOVE!*',lose:'*Ooh!* My hip! ...No. No, it\'s fine. It\'s the *other* one.',
    events:[{when:'start',do:async ui=>{await ui.say(MO,'That\'s a silk moth, Barry. It made the silk for her *cape*. She did the sewing.');}},
      {when:'faint',index:1,once:true,do:async ui=>{ui.sfx('ding');await ui.wait(16);ui.music(null);await ui.say(NA,'Ooh. Look at the *time*.');await ui.say(DG,'*SNACK BREAK.* Everybody stop.');await ui.wait(24);ui.sfx('splash');await ui.msg('Everyone has milk and cookies.');await ui.heal('mine',1);await ui.say(NA,'Have another one, dear. You look *pale*.');await ui.say(BA,'What a *SPREAD*, Maureen!');await ui.wait(16);ui.sfx('bell');ui.music('champion');ui.shake(6,24);await ui.say(NA,'*WHERE WERE WE!*');}},
      {when:'hp',index:2,below:.5,do:async ui=>{await ui.say(MO,'That\'s a *bombardier* beetle. It mixes two chemicals in its rear end and they *boil*.');await ui.say(BA,'Who told it it could *DO* that?!');}}]});
  setFlag('c8b_r2');s.sfx('bell');tron({m:'word',t:'OOH!',k:8});HYPE.to=.9;s.sfx('crowd');wave();await s.wait(20);await s.say(NA,['You didn\'t go *easy* on me.','*Good.* The last one went easy on me. He\'s still in a *cast*.']);await s.say(BA,`They\'re *CHANTING*, Maureen! *${ringName()}! ${ringName()}!*`);await s.say(MO,'It doesn\'t really *fit* the tune. They\'re managing.');
  await backstage(s);await s.wait(16);const m=World.ent(MG);if(m){await s.pan(15,10,34);await s.emote(MG,'...',40);await s.camBack(24);await s.read('There\'s a man in a gray suit by the *ice bath*. He\'s been there a while. He\'s got a *folder*.');await s.say(MG,'A *word*, please. When it is *convenient*. It is convenient *now*.');}
}
async function nanTalk(s){
  s.face('player',NA);if(flag('c8b_r3')&&!flag('c8b_lunch')&&G.quest==='c8_dome')return lunch(s);
  await s.say(NA,flag('gameDone')?['He calls me now! Every night! He doesn\'t even *shout*.','He says *"Mamá, I slept eight hours."* I had to sit down.']:flag('c8b_won')?L4(['He *lay down*. He hasn\'t lain down in nine years. I had to sit on my hands so I wouldn\'t put a *blanket* on him.'],['Come in out of that rain, dear. You\'ll catch your *death*, and I\'ll have to knit it a *hat*.'],['The whole building\'s asleep, dear. I went around and tucked them *in*.']):!flag('c8b_deal')?['There you are, dear. I\'ve still got your *footprint* on my cape.','That man by the *ice bath* wants a word. He asked me to fight at a *sensible volume*.']:!flag('c8b_r3')?'Through the *RING* door, dear. Go on. Show him what *loud* is.':'He\'s waiting in the *ring*, dear. Through that door. And don\'t let him skip his *lunch*.');
}

// ═══ ROUND THREE: THE MANAGEMENT ═════════════════════════════
async function mgmtTalk(s){
  s.face('player',MG);if(flag('c8b_deal')){await s.say(MG,'I\'ll see you in the *ring*. It\'s through that door. I\'ve been told to say that *calmly*.');return;}
  s.bars(true);await s.say(MG,['Good evening. I\'m *THE MANAGEMENT*. I am required to wear the mask.','SWATCO is tonight\'s *sponsor*. SWATCO would like tonight to go *smoothly*.']);
  await s.say(MG,'Nobody shouting. Nobody *upset*. Everybody home by nine and straight to... well. Not to *sleep*. Nobody does that.');
  const c=await s.choose(MG,'You lose. Quietly. You get *five thousand coins*. Sign here.',['Sign it','No, thank you']);
  if(c===0){s.sfx('rustle');await s.wait(40);await s.read('You sign it. The pen doesn\'t work.');await s.emote(MG,'...',40);await s.say(MG,['It\'s a *SWATCO* pen. It stops when it thinks you\'ve written *enough*.','It thinks that very *early*.']);await s.wait(20);await s.say(MG,'We\'ll have to do it the *loud* way. The *moderately* loud way.');}
  else await s.say(MG,['I see. I\'m required to tell you that was a *warm* offer.','I can\'t feel it either.']);
  await s.wait(20);s.face(MG,'left');await s.wait(16);s.face(MG,'player');await s.say(MG,['(I\'m *Keith*.)','(I applied for *Accounting*. They said there was a mask. I thought it was for the *dust*.)','(Round three is through the *RING* door. Whenever you\'re ready.)']);await s.emote(MG,'sweat',36);s.face(MG,'left');setFlag('c8b_deal');s.bars(false);
}
async function round3(s){
  if(!await quick(s,3,MG,'ch08b_mgmt',[[BA,'(They\'re back, Maureen. *Woo.*)'],[MG,'Your earlier defeat has been *filed*. We\'ll now do it again, for the *copy*.']])){
  await curtainUp(s,3);HYPE.v=HYPE.to=0;tron({m:'hush'});RING.dim=RING.to=.45;s.spawn({id:MG,sprite:'ch08b_mgmt',x:19,y:17,dir:'left'});await s.fadeIn(40);await s.wait(50);
  await talk(s,[[BA,'(And welcome to round three.)'],[MO,'(Brought to you by SWATCO. *"Please."*)'],[BA,'(I have to do it like *this*, Maureen. There\'s a man here with a *meter*.)'],[MO,'(This is the best one we\'ve ever done.)']]);
  s.place('player',17,9,'down');s.hide('player',false);await s.pan(17,10,30);World.cam.follow=true;await s.walk('player','d4',{speed:18});await s.wait(10);await s.read('Somebody coughs. Somebody else says *sorry*.');s.sfx('click');await s.walk('player','d2',{ghost:true,speed:20});await s.walk('player','l2 d2',{ghost:true});s.face('player','right');await s.wait(20);
  await talk(s,[[MO,'(And there\'s his opponent. He\'s been in the ring since *nine o\'clock this morning*.)'],[BA,'(He brought a *chair*. He brought a *sandwich*. In *foil*.)']]);
  await s.say(MG,['By continuing to stand there, you agree to be *pinned*.','Please allow three to five *business days* for your pinning.']);await s.say(DG,'(Rule one. *Bugs only.*)');await s.say(MG,'Noted. *Filed*. Thank you, Douglas.');await s.emote(DG,'heart',40);await s.say(DG,'(...He *thanked* me.)');
  s.sfx('click');await s.read('Nobody\'s allowed to ring the bell. Doug holds up a small card. It says *"BELL"*.');setFlag('c8b_s3');}
  await s.battle({name:'THE MANAGEMENT',sprite:'ch08b_mgmt',who:MG,team:[['clothesmoth',36],['termite',36],['bedbug',37],['cockroach',37]],bg:'dome',music:'lab',money:900,intro:'Let\'s *circle back* to you losing.',lose:'*AAAAAAH!* I mean... I\'ll take that *offline*. No! I don\'t! *AAAAH!*',
    events:[{when:'start',do:async ui=>{await ui.say(MO,'(A clothes moth. It isn\'t the moth that eats your sweater. It\'s the *baby*.)');await ui.say(BA,'(What a *terrible* baby.)');}},
      {when:'faint',index:1,once:true,do:async ui=>{await ui.say(MG,'I\'m going to call that a *learning moment*.');await ui.say(BA,'(I need to shout, Maureen. It\'s coming up. It\'s like a *burp*.)');await ui.say(MO,'(Squeeze my hand.)');}},
      {when:'hp',index:3,below:.6,do:async ui=>{ui.music(null);await ui.wait(20);await ui.say(BA,'(They\'ve got him. They\'ve actually *got* him. Don\'t shout. Don\'t shout. Don\'t sh)');await ui.wait(30);ui.shake(9,50);ui.flash('#ffe890',16);ui.sfx('roar');ui.sfx('crowd');ui.music('champion');await ui.say(BA,'*GET HIIIIIIIM!!!*');await ui.msg('Six thousand people have been holding that in for *an hour*.');ui.burst('foe',['#f8d048','#f06090','#60d0f0'],40);}}]});
  setFlag('c8b_r3');HYPE.hush=false;HYPE.v=1;HYPE.to=1;lights(.1);RING.flames=120;RING.conf=240;tron({m:'word',t:'AAAAH!',k:7,c:'#a82848',f:'#fff0a0'});s.sfx('explode');s.sfx('crowd');s.shake(5,40);s.music('dome');wave();await s.wait(40);wave();
  await s.jump(MG,3);await s.fadeOut(4,'#fff');World.ent(MG).sprite='ch08b_keith';await s.fadeIn(10);s.burst(MG,'star',16);
  await s.say('d_mgmt2',['*THAT WAS AWESOME!*','I\'ve never *shouted* before! *AAAH!* Listen to that! That\'s *ME!*']);await s.say('d_mgmt2','I\'m going to *quit!* I\'m going to do it *LOUDLY!*');
  await s.pan(29,8,50);await s.wait(30);await s.read('Up in the private box, somebody closes the *curtain* a little.');await s.pan(17,18,30);await s.say(MO,'(Barry. You can let go of my hand now.)');
  await backstage(s);await s.wait(10);if(World.ent(NA)){s.sfx('ding',{v:.5});await s.pan(15,8,20);await s.jump(NA,2);await s.say(NA,'*Yoo-hoo!* Dear! Over here, by the *mirrors!*');await s.camBack(20);}
}
async function keithTalk(s){await s.say('d_mgmt2',flag('gameDone')?['I\'m a wrestler now. *THE ACCOUNTANT*. I count *very* fast.','One two three. See? You\'re *pinned*.']:afterTower()?['The whole company\'s taking a *nap*. I got a card from my boss. It just says *"sorry"*.']:lateNight()?['I used to have a phone from work. It started *humming*. Then somebody came and *took* it.','They had a sort of *box*.']:flag('c8b_won')?'I\'ve lost my voice! I\'ve *lost my voice!* Look! It\'s *GONE!*':['I *quit!* I shouted it through the boss\'s *mail slot!*','She said *"please"*. That\'s all she ever says.']);}
async function lunch(s){
  s.bars(true);await s.say(NA,['He\'s up in the *ceiling*, dear. He likes to be *lowered* into the ring.','I can\'t climb that ladder. So you give him *this*.']);
  await s.read('She gives you a lunchbox. It\'s got a *label* on it, in very neat writing.');await s.wait(20);await s.read('*HÉRCULES.*');await s.wait(30);await s.emote('player','!',40);
  await s.say(NA,['He was *eleven pounds*, dear. Came out with his fists up.','He didn\'t eat today. He\'ll *say* he did. You make sure he gets that.']);await s.wait(16);await s.say(NA,'And then you *flatten* him. It\'ll be *good* for him.');await s.show('gift_lunchbox','You got *EL REY\'S LUNCHBOX*!');await s.say(NA,'Go on, dear. Through the *RING* door. He\'ll be *starving*.');setFlag('c8b_lunch');s.bars(false);
}

// ═══ THE FINAL ═══════════════════════════════════════════════
async function final(s){
  if(!await quick(s,4,ER,'elrey',[[BA,'*THEY\'RE BACK! AFTER A NICE REST!*'],[ER,'EL REY WAITED. EL REY DID *NOT* NEED A REST.'],[MO,'He had a rest. And a *yogurt*.'],['d_norbert','(Psst. *Wings* beat *horns*. The camel\'s right. It\'s in my *notes*.)']])){
  await curtainUp(s,4);HYPE.to=.3;tron({m:'name',b:'elrey',t:'NINE|YEARS',c:'#181828',d:'#242438'});await s.fadeIn(40);await s.wait(40);
  await talk(s,[[BA,'Nine years ago, a man walked into this building.'],[MO,'He was looking for the *swimming pool*.'],[BA,'He once pinned a *vending machine*.'],[MO,flag('c8b_vendo')?'It owed him a sandwich. That\'s been *settled*.':'It owed him a sandwich.']]);
  HYPE.to=.8;s.music('dome');s.sfx('crowd');await s.say(BA,`But first! You didn\'t know them at *SIX O\'CLOCK!* You\'d *DIE* for them now! *${ringName()}!*`);HYPE.to=1;wave();await yourEntrance(s,4);
  await s.wait(20);await s.pan(17,7,30);s.music(null);HYPE.to=.2;RING.spot=null;lights(1);tron({m:'word',t:'WHO IS|THE KING?',k:4});await s.wait(50);
  s.sfx('thunder');s.shake(4,30);RING.flames=200;s.music('boss');HYPE.to=1;s.sfx('crowd');tron({m:'name',b:'elrey',t:'EL|REY',c:'#5c4408',d:'#a87c10'});
  await s.say(BA,['*UNDEFEATED!* *UNPINNED!* *UNREASONABLE!*','*EL! REYYYYY! HÉRRRRRCULES!!*']);await s.pan(18,15,30);
  s.spawn({id:ER,sprite:'elrey',x:19,y:17,dir:'down'});RING.hold[ER]=230;RING.rope=ER;RING.spot=ER;
  const F=typeof Test!=='undefined'&&Test.fast,down=async(a,b,n)=>{for(let i=1;i<=n;i++){RING.hold[ER]=lerp(a,b,i/n);if(i%6===0)World.burst(World.ent(ER).px+8,World.ent(ER).py-RING.hold[ER],'spark',2,{c:'#ffe060'});if(!F||i===n)await s.wait(1);}};
  await down(230,56,130);s.sfx('drop',{v:.5});s.shake(2,10);await s.wait(20);s.music(null);await s.wait(50);s.sfx('squeak');await s.wait(30);await s.say(ER,['EL REY IS NOT *STUCK*.','EL REY IS *PAUSING*.']);await s.wait(24);await s.say(TA,'(It does this. There are two ropes by your foot. Want to *pull* one?)');
  await s.choose(null,'Two ropes. Neither of them has a *label*.',['Pull the left one','Pull the right one']);s.sfx('squeak');await down(56,104,40);await s.say(ER,'EL REY IS GOING *UP*.');await s.say(TA,'(...The *other* one.)');
  s.sfx('squeak');await s.wait(20);RING.rope=null;await down(104,0,12);delete RING.hold[ER];s.sfx('explode');s.shake(12,40);s.burst(ER,'dust',24);RING.flames=60;lights(.2);RING.spot=null;s.music('boss');s.sfx('crowd');wave();await s.pan(17,18,30);s.face(ER,'left');s.face('player','right');
  const c=await s.choose(ER,'WHO WALKS INTO THE HOUSE OF *EL REY?*',['Could you sign this?','Nice cape']);
  if(c===0)await s.say(ER,['EL REY SIGNS FOR WHOEVER *BEATS* EL REY.','NOBODY BEATS EL REY. SO EL REY HAS NEVER OWNED A *PEN*.']);else{await s.say(ER,'...EL REY\'S MOTHER *MADE* IT.');await s.emote(ER,'sweat',36);await s.say(ER,'EL REY MEANS IT WAS MADE BY *LIGHTNING*.');}
  await s.say(ER,'A HÉRCULES BEETLE LIFTS *EIGHT HUNDRED AND FIFTY TIMES ITS OWN WEIGHT!* AND SO DOES *EL REY!*');
  s.music(null);HYPE.to=.1;lights(1);RING.spot=NB;await s.pan(14,20,24);await s.wait(16);await s.say(NB,'*Technically* it\'s a hundred.');await s.wait(50);RING.spot=ER;await s.pan(17,18,24);await s.say(ER,'...WHO SAID THAT.');await s.say(NB,'A man *measured* it. On a *treadmill*.');await s.wait(40);await s.say(ER,'EL REY DOES NOT DO *CARDIO*.');
  // the packed lunch
  await s.wait(30);await s.read('You remember something. You hold out the *lunchbox*.');await s.emote(ER,'!',46);await s.wait(20);await s.say(ER,'...Not in front of *everybody*.');s.sfx('click');await s.wait(50);await s.read('He opens it. Six thousand people lean *forward*.');await s.wait(40);
  await s.say(ER,'She cut the *crusts* off.');for(let i=0;i<4;i++){s.sfx('chomp');s.burst(ER,'dust',3);await s.wait(46);}await s.read('He eats the whole sandwich. It takes a while. Nobody says anything.');await s.wait(30);s.sfx('chomp');await s.wait(50);
  await s.say(MO,'(Is that *cheese and pickles?*)');await s.say(BA,'(Not *now*, Maureen.)');await s.wait(20);await s.read('He folds the napkin. He puts it in his *belt*.');await s.wait(40);
  s.music('champion');lights(.1);HYPE.to=1;s.sfx('roar');s.shake(10,40);RING.flames=140;wave();await s.jump(ER,5);s.sfx('explode');await s.say(ER,'*NOW EL REY IS READY!!*');await s.say(DG,'Rule one. *Bugs*...');await s.say('d_crowd','*WE KNOW, DOUGLAS!*');vs('elrey','THE FINAL');s.sfx('bell');await s.wait(16);setFlag('c8b_s4');}
  await s.battle({name:'EL REY HÉRCULES',sprite:'elrey',who:ER,team:[['rhino',38,{nick:'EL PRÍNCIPE'}],['stickbug',37,{nick:'EL PALITO'}],['elephant',39,{nick:'EL GORDO'}],['hercules',40,{nick:'CAMPEÓN'}]],bg:'dome',music:'champion',boss:true,money:2000,intro:'EL REY WILL BE GENTLE! *THAT WAS A LIE!*',lose:'El Rey is... El Rey is *lying down*.',
    events:[{when:'start',do:async ui=>{await ui.say(BA,'He\'s had his *LUNCH*, Maureen! He\'s never fought on a *FULL STOMACH!*');}},
      {when:'faint',index:1,once:true,do:async ui=>{await ui.say(MO,'That one was a *stick bug*, Barry. They\'re not known for wrestling.');await ui.say(ER,'EL PALITO HAS OTHER *QUALITIES*. HE IS A GOOD *LISTENER*.');}},
      {when:'faint',index:2,once:true,do:async ui=>{ui.music(null);await ui.wait(24);await ui.say(BA,'Here he comes. Nine years. He\'s never bowed to *anybody*.');ui.shake(8,40);ui.music('champion');await ui.say(ER,'*CAMPEÓN! IT IS TIME!*');}},
      {when:'hp',index:3,below:.5,do:async ui=>{ui.music(null);await ui.wait(20);await ui.say(NA,'*HÉRCULES! STAND UP STRAIGHT!*',{name:'A VOICE, ROW A'});await ui.wait(30);await ui.say(ER,'...Yes, Mamá.');await ui.heal('foe',.18);ui.music('champion');await ui.msg('They both stand up *very* straight.');}}]});
  setFlag('c8b_won');setFlag('beat_elrey');s.save();await theBow(s,true);
}
/** After the last bell. Also where a reload picks it up again. */
async function theBow(s,live){
  const K='c8bking',CA='d_campeon';
  if(!live){await curtainUp(s,4);await s.fadeIn(10);}
  RING.vip=1;RING.dim=RING.to=.2;HYPE.hush=false;s.bars(true);s.music(null);HYPE.v=HYPE.to=.05;s.place('player',15,17,'right');s.hide('player',false);if(!World.ent(ER))s.spawn({id:ER,sprite:'elrey',x:19,y:17,dir:'left'});s.place(ER,19,17,'left');World.ent(ER).sprite=live?'ch08b_reydown':'elrey';s.place(DG,17,16,'right');await s.pan(17,17,1);
  if(live){await s.wait(20);for(const n of['ONE','TWO','THREE']){tron({m:'word',t:n,k:8});s.sfx('thud');s.shake(2,8);await s.wait(44);}
    s.sfx('bell');await s.wait(26);s.sfx('explode');s.sfx('crowd');s.sfx('fanfare');HYPE.v=HYPE.to=1;RING.flames=160;RING.conf=420;s.flash('#fff0b0',20);s.shake(8,50);s.music('victory');tron({m:'name',b:'player',t:splitName(),c:'#8c2848',d:'#d84868'});wave();await s.wait(50);wave();await s.say(BA,'*I DON\'T HAVE ANY WORDS!*');await s.say(MO,'He\'s got *five* and he\'s used them. Ladies and gentlemen: *'+ringName()+'*.');await s.wait(20);
    await s.say(DG,'(They want a *pose*. Left, right, up, down. Go on. It\'s in the *rules*.)');await pose(s);await s.say(BA,'They had a *NAP!* At a time like *THIS!*');await s.say(MO,'It\'s the best *nap* we\'ve ever had in here, Barry.');await s.wait(24);
    HYPE.to=.5;await s.say(ER,['Nine years El Rey has worked here.','He\'s never seen the *ceiling* before.']);await s.wait(30);await s.say(ER,'It\'s *nice*.');}
  // Campeón and somebody small
  await s.wait(20);s.music(null);HYPE.to=.1;s.sfx('pop');s.spawn({id:K,bugSprite:'pillbug',sprite:'bug:pillbug',x:15,y:18,dir:'right'});await s.wait(20);await s.walk(K,'r1',{speed:22});await s.read('The *pillbug* has climbed out of your bag. He rolls into the middle of the ring to see what everybody\'s looking at.');s.spawn({id:CA,bugSprite:'hercules',sprite:'bug:hercules',x:20,y:18,dir:'left'});await s.wait(20);await s.emote(CA,'...',50);await s.walk(CA,'l1',{speed:30});await s.wait(20);await s.walk(CA,'l1',{speed:40});await s.wait(40);
  await s.scene('ch08b_bow');await s.read('*CAMPEÓN* has put his horn flat on the floor.');await s.wait(40);if(live){World.ent(ER).sprite='elrey';s.sfx('hop');await s.jump(ER,2);await s.wait(20);}
  await s.say(ER,['...He doesn\'t *do* that.','He wouldn\'t bow to the *mayor*. He wouldn\'t bow to *Mamá*.']);await s.wait(40);await s.emote(K,'?',46);
  s.sfx('hum');await s.read('Somebody in the crowd is humming. Just one *note*.');HYPE.phones=true;await s.hum(110);await s.read('Then it\'s the whole row. Then it\'s *everybody*. Nobody seems to notice they\'re doing it.');
  await s.pan(29,8,60);RING.vip=2;await s.wait(70);await s.read('Up in the private box, somebody has both *hands* over their ears.');await s.wait(20);s.sfx('door',{v:.5});RING.vip=0;await s.wait(50);await s.read('Then the seat is empty. There\'s just a *coffee cup*.');await s.pan(17,17,40);HYPE.phones=false;
  if(World.ent(NB)){s.place(NB,17,21,'up');await s.walk(NB,'u2',{ghost:true});}await s.say(NB,'*Technically* he isn\'t a bug. He\'s a *crustacean*.');await s.wait(16);await s.emote(DG,'!',40);
  await s.say(DG,['*Rule one.*','Everybody.']);HYPE.to=.6;await s.say('d_crowd','*BUGS ONLY!*');await s.say(DG,['A pillbug is not a bug. So he can\'t be king. You\'re a *person*. And El Rey *lost*.','So nobody is *King of All Bugs*. The title is *vacant*. That means *empty*.']);tron({m:'word',t:'KING OF ALL BUGS|VACANT',k:2});s.sfx('buzz');await s.wait(40);
  await s.read('You look at CMD\'s form. *SIGNATURE OF A KING.* The line\'s still empty.');s.face(ER,'left');await s.say(ER,['El Rey would sign it. But tonight El Rey is not a *king*.','He\'s a man with a very good *mother*.']);await s.wait(20);await s.say(ER,['But you *beat* El Rey. So take this. It was in the *shower*.','Nine years El Rey thought it was the *drain cover*.']);
  if(!hasCrest('neon'))await s.crest('neon');await s.say(ER,'And one of *these*. El Rey has forty.');if(!G.gearOwned.luchador)await s.gear('hat','luchador',true);
  await s.walk(NB,'l1',{ghost:true});s.face(NB,'up');await s.wait(20);await s.say(NB,['(I looked in all the books. There isn\'t a rule about what *I* think.)','(I think it\'s *you*.)']);await s.emote(K,'heart',60);
  s.music('dome');HYPE.to=1;RING.conf=300;RING.flames=80;wave();s.sfx('crowd');await s.say(BA,'*GOODNIGHT, MUSHI CITY! DRIVE HOME! DRIVE HOME CAREFULLY!*');await s.say(MO,'And get some *sleep*, everybody.');await s.wait(20);await s.say(BA,'...*Sleep*. When did we last do *that?*');
  await s.fadeOut(30);resetRing();s.quest('c8_lab');await s.warp('bugdome',13,12,'down','none');World.banner=null;s.spawn({id:'c8bcamel',sprite:'camel',x:15,y:13,dir:'left'});s.bars(true);await s.fadeIn(24);
  await s.read('Steinbeck has his towel folded over one arm. He looks at you, and he nods. *Once.*');await s.wait(20);s.sfx('whistle',{v:.4});await s.walk('c8bcamel','l1 d3',{ghost:true});s.sfx('door');s.despawn('c8bcamel');s.face('player','down');
  await s.say('d_dolores',['There you go, hon. One belt. We\'ve never had *no king* before, so where the name goes, I just wrote *"see desk"*.','Now go tell your friends at the *lab!* *East* end of the street. One of them owes me a *pen*.']);s.bars(false);s.save();
}
async function elreyTalk(s){
  const end=flag('gameDone');s.face('player',ER);
  if(end){await s.say(ER,['EL REY sleeps *eight hours* now! EL REY has *DREAMS!*','Last night El Rey dreamed he was a *door*. It was very *restful*.']);return;}
  await s.say(ER,lateNight()?['El Rey heard. They took your *little one*.','El Rey is no good with *towers*. But he can lift a *van*. *Say the word*, and El Rey will lift a van.']:afterTower()?['El Rey slept. In the *ring*. With his boots on.','Mamá put a blanket on him in front of *six thousand people*. El Rey did not mind.']:['Everybody asks, is El Rey sad? El Rey is not sad.','El Rey is going to take a *bath*. With the *duck*.']);
}
async function unseenTalk(s){await s.say('d_unseen',flag('gameDone')?'I took up *photography*. Nobody ever knows I\'m *there*. It\'s all just people being *nice*.':['I\'ve signed up for this for nine years. Nobody\'s ever *called my name*.','They said I never *showed up*.']);}
async function plantTalk(s){
  if(!flag('c8b_corner')||!tonight()&&!flag('c8b_won')||lateNight()){await s.read('A potted plant. It looks a little *tense*.');return;}
  const n=flag('c8b_plant')||0;setFlag('c8b_plant',n+1);if(n===0){await s.read('A potted plant. It\'s wearing *boots*.');return;}if(n===1){await s.read(['A potted plant. It definitely *breathed*.','You look at it. It looks at the *floor*.']);return;}
  s.music(null);s.face('player','down');const i=await s.choose(null,'You and the potted plant look at each other.',['Say hello','Water it']);if(i===1){s.sfx('splash');await s.wait(30);}
  await s.say('d_unseen',i===1?'...That\'s *cold*.':'...*Hello*.',{name:'POTTED PLANT'});await s.wait(30);await s.say('d_unseen',['You can *see* me? Which *part?* ...Nine *years* I\'ve been waiting for my match.','*THE UNSEEN!* It was on the *poster!* They thought it was a *printing mistake!*']);
  if(!await s.yes('d_unseen','Would you... would you *fight* me?','I\'d love to','Maybe later')){await s.say('d_unseen','I\'ll be here. I\'m *always* here. That\'s the problem.');return;}
  await s.battle({name:'THE UNSEEN',sprite:'ch08b_unseen',who:'plant',team:[['stickbug',36],['orchid',36],['ambush',36],['treehopper',37]],bg:'dome',music:'trainer',money:900,intro:'You won\'t see me *COMING!* ...Sorry. That was me. I\'m over *here*.',lose:'That\'s the best night of my *life*.',
    events:[{when:'start',do:async ui=>{await ui.msg('Something might be there. It might be a *twig*.');}}]});
  setFlag('c8b_unseen');World.refresh();s.sfx('fanfare');await s.say('d_unseen',['Somebody *clapped*. Did you hear? It was the *camel*, but it still *counts*.','Here. I grew it myself. I\'ve been standing in *very* good soil.']);await s.give('growjelly',1);await s.give('leafwrap',3);
}

// ═══ RINGSIDE, ON OTHER NIGHTS ═══════════════════════════════
async function commTalk(s){
  if(flag('gameDone')){await talk(s,[[BA,'I had a *NAP*, Maureen! In the *AFTERNOON!*'],[MO,'I know, Barry. You commentated on it.']]);return;}
  if(afterTower()){await talk(s,[[BA,'I slept for *ELEVEN HOURS!* It was a *MASTERCLASS!*'],[MO,'He told me all about it. Snore by snore.']]);return;}
  if(lateNight()){await talk(s,[[BA,'(Does it feel quiet to you?)'],[MO,'(You\'re *whispering*, Barry.)'],[BA,'(I\'m not doing it on *purpose*.)']]);return;}
  await talk(s,[[BA,'Somebody has to stay and announce the *CLEANUP!*'],[MO,'The janitor missed a spot. By the *ropes*.'],[BA,'*HE MISSED A SPOT!!*']]);
}
async function dougTalk(s){await s.say(DG,flag('gameDone')?['I\'ve added a rule. *Rule nine.* "Or crustaceans."','It took me four months. There was a *committee*. I was the committee.']:afterTower()?'I\'ve been looking at rule one. I lie there and I look at it. *Then I fall asleep.* It\'s marvelous.':['Rules are rules. I don\'t *like* rule one. I just *have* it.','Between you and me, I\'d have *given* it to him.']);}
async function norbertRing(s){await s.say(NB,flag('gameDone')?'I\'ve got a *season ticket*. It\'s got my *photo* on it. I\'m blinking.':afterTower()?'Is he back? Is he *all right?* Tell him *technically* I never worried.':lateNight()?['Where\'s the little one? He\'s always *with* you.','...I\'ll keep his *seat*.']:'I\'ve written it all down. Four pages. Two of them are about the *sandwich*.');}

// ═══ WHERE NEXT ══════════════════════════════════════════════
const INDOME={bugdome:1,domelocker:1,domearena:1,domehall:1};
function domeStep(){
  if(!flag('c8b_met'))return['Sign up at the Bug Dome','bugdome','d_dolores'];
  if(!flag('c8b_name'))return['Find a ring name in the Hall of Champions','domehall',flag('c8b_tour')?'names':NB];
  if(!flag('c8b_corner'))return['Go to the locker room','domelocker','steinbeck'];
  if(!flag('c8b_r1'))return['Round one: The Dentist','domelocker','ringdoor'];
  if(!flag('c8b_wool'))return['Hold the old lady\'s yarn','domelocker','d_wool'];
  if(!flag('c8b_r2'))return['Round two: La Tormenta','domelocker','ringdoor'];
  if(!flag('c8b_deal'))return['See the man with the folder','domelocker','d_mgmt'];
  if(!flag('c8b_r3'))return['Round three: The Management','domelocker','ringdoor'];
  if(!flag('c8b_lunch'))return['See La Tormenta in the locker room','domelocker','d_nan'];
  if(!flag('c8b_won'))return['The final: El Rey Hércules','domelocker','ringdoor'];
  return['Go back to the ring','domelocker','ringdoor'];
}
const domeText=()=>domeStep()[0];
// ═══ THE ARCADE ══════════════════════════════════════════════
/** scene, name, best possible, DOC's score, when it's plugged in, and who else has been on it */
const GAMES={
  strider:{t:'THE REGATTA',max:14100,doc:8740,on:()=>true,hi:[['BRB',8120,'STOOD UP TO CHEER'],['MO',6400,''],['CMD',900,'ASKED FOR A SMALLER BOAT'],['NAV',0,'ARRIVED AT A DIFFERENT LAKE']]},
  runner:{t:'THE TRUFFLE DREAM',max:12000,doc:8800,on:()=>true,hi:[['PIG',8790,'SO CLOSE. VERY MAD.'],['MO',7000,''],['ENG',5010,''],['NAV',12,'WENT LEFT']]},
  cicada:{t:'SEVENTEEN: LIVE',max:49200,doc:30000,on:()=>true,hi:[['17',29999,'"I WROTE IT."'],['RAX',21000,''],['MO',18400,''],['CMD',40,'ASKED IT TO KEEP IT DOWN']]},
  sudoku:{t:'FORM 27B',max:300,doc:285,on:()=>true,hi:[['CMD',284,'SCORE UNDER APPEAL'],['KTH',240,'"AWESOME"'],['MO',11,'BORED'],['NAV',0,'FILLED IN THE DESK']]},
  crane:{t:'THE CLAW',scene:'ch06_crane',max:100,doc:84,on:()=>true,hi:[['ENG',83,'FAIR ENOUGH'],['MO',60,''],['CMD',4,'WON A CMD. PUT IT BACK.'],['NAV',0,'WENT IN THERE']]},
  dungball:{t:'ROLL!',max:15,doc:13,on:()=>questReached('c11')||flag('gameDone'),hi:[['JES&KNG',15,'2 PLAYERS'],['MO',9,''],['CMD',2,''],['NAV',1,'']]},
  dragonfly:{t:'GREEN DARNER',max:9000,doc:6600,on:()=>questReached('c10')||flag('gameDone'),hi:[['DWN',6100,'ONLY HAS TODAY'],['MO',5200,''],['ENG',4400,''],['NAV',90,'STILL UP THERE']]},
  flight:{t:'TO THE MOON',max:11000,doc:8000,on:()=>questReached('c13')||flag('gameDone'),hi:[['ENG',7900,''],['MO',6000,''],['CMD',5000,'SALUTED THROUGHOUT'],['NAV',1,'HIT THE MACHINE NEXT DOOR']]},
  sorting:{t:'POST HASTE',max:12000,doc:8200,on:()=>questReached('c13')||flag('gameDone'),hi:[['CRS',8100,'HOME IN TIME FOR DINNER'],['ANT',7777,'WE'],['MO',5000,''],['NAV',0,'MAILED HIMSELF']]},
};
const best=k=>G.stats.scores[GAMES[k].scene||k]||0,tix=n=>{const t=(flag('c8b_tix')||0)+n;setFlag('c8b_tix',t);return t;},beaten=()=>Object.keys(GAMES).filter(k=>best(k)>GAMES[k].doc).length;
/** The high-score page of a cabinet */
Scenes.register('ch08b_scores',{
  enter(a){this.k=a.k;const g=GAMES[a.k],b=best(a.k);this.g=g;this.rows=[['DOC',g.doc,'TEN YEARS AT THE TOP'],...g.hi];if(a.k==='dungball')this.rows.sort((p,q)=>q[1]-p[1]);if(b)this.rows.push(['YOU',b,'',1]);this.rows.sort((p,q)=>q[1]-p[1]||(p[3]?-1:q[3]?1:0));this.c=0;Sfx('powerup',{v:.4});},
  update(){this.c++;if(this.c>14&&(Input.pressed('a')||Input.pressed('b')||Input.tap)||Test.fast&&this.c>2){Input.tap=null;Sfx('coin');Scenes.pop();}},
  draw(){const c=this.c,col=CABC[this.k];X.fillStyle='#0a0618';X.fillRect(0,0,GW,GH);for(let i=0;i<40;i++){X.fillStyle=i%3?'#382868':'#5848a0';X.fillRect((hash2(i,1)*GW+c*(.2+hash2(i,2)))%GW|0,hash2(i,3)*GH|0,2,2);}
    X.fillStyle=col;X.fillRect(0,0,GW,8);X.fillRect(0,GH-8,GW,8);gx(X,this.g.t,GW/2,34,this.g.t.length>14?5:6,'#ffffff');gx(X,'HIGH SCORES',GW/2,84,4,col);
    this.rows.forEach((r,i)=>{if(c<8+i*6)return;const y=122+i*(this.rows.length>5?44:50),me=r[3],q=i===0?'#ffe050':me?'#70f0c0':'#c8b8f0';if(me&&c%30<15){X.fillStyle='#70f0c018';X.fillRect(20,y-8,GW-40,38);}gx(X,String(i+1),36,y,4,q,0);gx(X,r[0],72,y,4,q,0);gx(X,String(r[1]),GW-36,y,4,q,1);if(r[2])gx(X,r[2],72,y+23,2,'#8878b0',0);});
    if(c>30&&c%50<34)gx(X,'PRESS A',GW/2,GH-34,4,'#ffffff');X.fillStyle='rgba(0,0,0,.18)';for(let y=0;y<GH;y+=4)X.fillRect(0,y,GW,1);},
});
async function play(s,k){
  const g=GAMES[k];s.face('player','up');
  if(!g.on()){await s.read(flag('c8b_sheet')?'*COMING SOON.* Something under the sheet goes *bloop*.':['There\'s a sheet over this one. *COMING SOON*, says the sign.','You lift a corner. It goes *bloop*. You put the corner back.']);setFlag('c8b_sheet');return;}
  await s.scene('ch08b_scores',{k});
  if(best(k)>g.doc&&!flag('c8b_top_'+k)){setFlag('c8b_top_'+k);await s.read(['Your name\'s already at the *top*. You\'ve never touched this machine.','Word gets *around*.']);tix(40);s.sfx('coin');await s.read('It gives you *40 tickets*, very quickly, as if it wants you to *go away*.');}
  const i=await s.choose(null,`*${g.t}*`,['Play','Leave it']);if(i!==0)return;
  const was=best(k),r=await s.mini(g.scene||k,{})||{},n=best(k),won=r.win?12+Math.round(18*clamp((r.score||0)/g.max,0,1)):4,t=tix(won);s.mapMusic();s.sfx('coin');
  await s.read(`The machine sticks its tongue out. *${won} tickets*. You've got *${t}*.`);
  if(n>g.doc&&!flag('c8b_top_'+k)){setFlag('c8b_top_'+k);s.sfx('fanfare');s.burst('player','star',20);await s.read(['*NEW HIGH SCORE.*','DOC has been at the top for ten years. The machine plays a tune it\'s never had to play before.']);tix(40);await s.read('It gives you *40 more tickets* and makes a small noise like a *sob*.');}
  else if(n>was&&was)await s.read('Your best *ever* on this one.');
}
/** A mirror ball over the dance floor. The dots go round the whole room. */
let ballArt=null;
function mirrorBall(g,cx,cy,t){
  if(!ballArt)ballArt=pxCanvas(18,18,p=>{p.ball(9,9,7,7,ramp('#98a0d0'));for(let y=3;y<16;y+=3)for(let x=3;x<16;x+=3)if(p.get(x,y)>>>24)p.set(x,y,hash2(x,y)>.5?'#ffffff':'#584c90');p.outline();});
  g.save();g.globalCompositeOperation='lighter';for(let i=0;i<26;i++){const a=i*2.4+t*.007,r=30+(i*37%150),x=19*16+Math.cos(a)*r*1.25,y=9.6*16+Math.sin(a)*r*.42;if(y<82||y>204||x<18||x>382)continue;g.globalAlpha=.16+.1*Math.sin(t*.05+i);g.fillStyle=['#ff90e0','#90e8ff','#fff0a0','#a0ffb8'][i%4];g.fillRect(Math.round(x),Math.round(y),4,2);g.fillRect(Math.round(x)+1,Math.round(y)-1,2,4);}g.restore();
  g.fillStyle='#584c90';g.fillRect(19*16-1,82,1,10);g.drawImage(ballArt,19*16-9,90+Math.round(Math.sin(t*.03)));const k=t%50;if(k<10){g.fillStyle='#ffffff';g.fillRect(19*16-4,95,1,5);g.fillRect(19*16-6,97,5,1);}
}
const cab=(k,x,y)=>[['ch08b_cab',x,y,{g:k,if:()=>GAMES[k].on(),label:'Play',talk:s=>play(s,k)}],['ch08b_cab',x,y,{g:k,off:true,light:{y:-20,r:1,c:'#000000'},if:()=>!GAMES[k].on(),label:'Look',talk:s=>play(s,k)}]];
async function moTalk(s){
  const M='d_mo';
  if(!flag('c8b_mo')){setFlag('c8b_mo');await s.say(M,['Free play tonight. The coin slots are *full*.','You win tickets, I give you *things*. It\'s the only honest business in this city.']);await s.say(M,[beaten()?'See the name under *yours?* *DOC*. Every machine. Ten years he was top.':'See the name at the top? *DOC*. Every machine. Ten years.','I was six. He was a thin man in *dark glasses*. Never smiled. He put *soil* in his coffee.']);await s.say(M,'He cried, once. At the one with the little *ship*.');}
  if(beaten()>=4&&!flag('c8b_bed')){await s.say(M,['You\'ve knocked *DOC* off four machines. I didn\'t think I\'d ever see that.','Then you should know what he did with his *tickets*.']);s.music(null);await s.wait(20);await s.say(M,['Eleven thousand. He could\'ve had the *moose*. He pointed at a *dollhouse bed*. This big.','He said it was for a *very small patient*.']);await s.wait(40);s.mapMusic();await s.say(M,'He left the change. I\'ve been holding on to it. You take it.');await s.give('shinyrock',3);setFlag('c8b_bed');return;}
  const L=()=>[['Nectar',15,'nectar',1],['2 honey nets',20,'honeynet',2],['Grow jelly',45,'growjelly',1],['Shiny rock',35,'shinyrock',1],...(G.gearOwned.magnifier?[]:[['Magnifying glass',60,'gear']]),...(flag('c8b_moose')?[]:[['The moose',5000,'moose']])];
  for(;;){const t=flag('c8b_tix')||0,l=L(),i=await s.choose(M,`You've got *${t} ticket${t===1?'':'s'}*. What do you want?`,[...l.map(q=>`${q[0]} (${q[1]})`),'Nothing, thanks'],{cancel:l.length});if(i>=l.length||i<0){await s.say(M,L4('Come back with *tickets*.','I\'m closing early. It\'s too quiet. I can hear the *carpet*.','Everyone\'s asleep! I\'ve got the whole place to *myself!*',beaten()?'Top of the board still says *you*. I dust it.':'Nobody\'s touched *DOC* yet. You saved the *world*. How hard can it be?'));return;}
    const q=l[i];if(t<q[1]){await s.say(M,q[2]==='moose'?['Five *thousand*. I\'ve dusted it more than I\'ve *sold* it.','It\'s been up there since we opened. Between you and me, it *blinks*.']:'You\'re a little *short*. Go hit some buttons.');continue;}
    tix(-q[1]);if(q[2]==='gear')await s.gear('tool','magnifier',false);else if(q[2]==='moose'){setFlag('c8b_moose');s.sfx('fanfare');await s.say(M,'You... *what?* All right. All right! Stand back.');s.shake(4,30);s.sfx('thud');await s.read('The moose takes *its own head* off the wall, stretches, and says it\'ll walk home from here.');World.refresh();await s.say(M,'...That\'s been *Uncle Pete* this whole *TIME?*');await s.give('growjelly',5);}else await s.give(q[2],q[3]);}
}
async function arcTalk(s,i){
  if(i===1){s.face('player','d_zap');await s.say('d_zap',L4(['Don\'t *talk* to me. I\'m on level *nine hundred*.','(The screen says *INSERT COIN*.)'],['The screen went dark. I\'m still *winning*.'],['I took a nap and I came back and I was *still winning*.'],['I put a *coin* in it. It\'s much harder. I liked it *before*.']));return;}
  if(i===2){await s.say('d_dancer',L4(['My doctor said to keep *moving*. She didn\'t say to what.','I\'ve been married sixty-one years. She\'s at home. She *knows*.'],'I can\'t find the *beat*. It was here a minute ago.',['I slept like a *baby*. I was up at five. *Dancing*.'],'We\'re in the *finals*, me and my wife. Tuesday. Wear something you can *cry* in.'));return;}
  if(i===3){await s.say('d_teen',L4(['Whoever *DOC* is, I hope he\'s *happy*.','I bet he isn\'t, though. Nobody\'s that good at *Regatta* and happy.'],['My mom said to come home before dark. It\'s been dark since *lunch*.'],flag('c8b_top_strider')||beaten()?'It\'s *you!* You knocked off DOC! What\'s he *like?*':'I had a *dream* about this place. It was exactly the same but I was *good*.'));return;}
  await s.say('d_teen2',L4('She won\'t leave until she beats DOC. I brought a *sleeping bag*.','Can we go *home?*',['She fell asleep on the *buttons*. She came *third*.'],beaten()?'She\'s *second* now. Second to you. I don\'t think she\'s going to let that *go*.':'She\'s *fourth* now. She called our *grandma*.'));
}
// ═══ THE CAFE ════════════════════════════════════════════════
const OT='d_otto',IN='d_ines',WA='d_walt',WR='d_writer';
async function ottoTalk(s){
  if(!flag('c8b_cup')){await s.say(OT,'You look like somebody who *slept* once. Sit. First one\'s on the house.');s.sfx('drip');await s.wait(24);await s.read('It\'s hot, and it\'s got a little *moth* drawn in the foam. Everybody feels better.');s.heal();s.burst('player','heart',8);await s.give('coffee',1);setFlag('c8b_cup');
    await s.say(OT,['Forty of those go up to the *top floor* of that tower. Every day. Black. For *one* lady.','...I shouldn\'t tell you this. Since the spring I\'ve been sending her *decaf*.']);await s.wait(20);await s.say(OT,'She came in, once. She looked so *tired*. I didn\'t know what else to do.');return;}
  const c=await s.choose(OT,L4('Back again! What\'ll it be?','Come in, come in. Close the door. It\'s a strange kind of *night*.','Look at them! Nobody\'s ordered in an *hour!* They\'re all *asleep!*','For *you?* Anything. Sit. *Sit.*'),['Something to take with me','Just a chat','Nothing, thanks']);
  if(c===0){await s.shop(['coffee','honey','nectar','picnic','leafwrap'],{name:'OTTO\'S'});return;}
  if(c===1){const n=(flag('c8b_ot')||0);setFlag('c8b_ot',n+1);await s.say(OT,L4([['A fella came in here nine years ago. Soaking wet. *Dark glasses*.','He put *soil* in his coffee. Then he bought one for a man in a neck brace. He left a very good tip.'],['The cat\'s named *Croissant*. The croissants are named *Maureen*. She was very nice about it.'],['I open at five. There\'s always somebody already *up*. That\'s not a good thing, is it?']][n%3],[['She sent them back. All forty. With a note. *"I can tell."*','I\'ve never been so frightened of a *note*.'],['Two men came in with a *box*. I turned the grinder off. I don\'t know why. I just didn\'t want them to *hear* it.']][n%2],[['The tower only ordered *one* cup today. Herbal tea.','I drew a moth on it.'],['I closed at nine last night. At nine! And I went to *bed!* I\'ve still got my *pajamas* on!']][n%2],[['There\'s a lady who comes in on Thursdays now. Very tired eyes. They\'re getting better.','She orders a small milk. She *hums*.'],['I named a bun after you. It\'s got a *red hat*. It\'s our second best seller.']][n%2]));}
}
/** Two people who haven't spoken for ten years, and the piece that went missing. Flag c8b_chess counts the messages. */
async function chessTalk(s,who){
  const n=flag('c8b_chess')||0,w=who===IN;s.face('player',who);
  if(n>=5){await s.say(who,w?L4('Oh, he *cheats*. I\'ve missed it *terribly*.',['So our king\'s gone, too. We put the salt shaker back.','It isn\'t the *same*. It doesn\'t *think* about it.'],'He fell asleep on his own bishop. I moved it. He\'ll *never know*.',['*Checkmate.* Ten years, eleven weeks and a Tuesday.','He asked me to marry him. I said, *"your move"*.']):L4('That\'s *check*. She\'ll tell you it isn\'t. It *is*.','You bring that little fella home, you hear? We\'re *mid-game*.','I let her win a pawn. Don\'t *tell* her. She\'ll never sleep.',['I\'ve asked for a rematch. She\'s thinking.','She\'s been thinking since *Sunday*.']));return;}
  if(lateNight()){await s.say(who,'...');return;}
  const say=(t)=>s.say(who,t);
  if(n===0){if(w)await say(['Don\'t look at *him*. I don\'t. I haven\'t looked in ten years.']);else await say(['We don\'t speak. Ten years. She *knows* what she did.']);if(!await s.yes(who,w?'You could tell him it\'s *his move*.':'You could tell her it\'s *her move*.','I\'ll tell them','I\'m staying out of it')){await say('Very *wise*.');return;}setFlag('c8b_chess',1);setFlag('c8b_from',w?1:2);return;}
  const from=flag('c8b_from')===1;// true if Ines started it
  if((n%2===1)===(from===w)){await say(n===1?'Well? Go on. It\'s only the other side of the *table*.':'What did they *say?* No, don\'t tell me. Tell *them* I said that.');return;}
  if(n===1){await say(from?['*My* move? It can\'t be my move. She\'s taken my *king*.','You tell her I want it *back*.']:['*My* move? How can I move? He\'s lost my *king*.','You tell him I\'ve been waiting ten *years* for an apology.']);setFlag('c8b_chess',2);return;}
  if(n===2){await say(from?['*I* took it? *I* did? He *dropped* it!','Tell him I\'d *remember* taking a king.']:['*I* lost it? She *hid* it! She was winning and she got *nervous!*','Tell her that. Say it with the *eyebrows*.']);setFlag('c8b_chess',3);return;}
  if(n===3){await say('*Dropped* it! Under *what?* We looked. We pulled up the *floor*. There\'s no king. So there\'s no *game*.');setFlag('c8b_chess',4);await s.pan(4,5,24);await s.read('You look at the board. There\'s a *salt shaker* standing where the white king should be.');await s.camBack(20);return;}
  await say('Never mind. Chess is no good without a *king*. Go look at the board, if you don\'t believe me.');
}
async function chessBoard(s){
  const n=flag('c8b_chess')||0;if(n>=5){await s.read(lateNight()?'The salt shaker\'s back on the white king\'s square. Somebody has put a tiny *scarf* on it.':L4('A small round pillbug-shaped dent in the felt. They\'re keeping the square *free* for him.','','There\'s a little brass plate on the white king\'s square now. *RESERVED*.','It says *RESERVED* on the white king\'s square. There\'s a crumb of cheese on it.'));return;}
  if(n<4||lateNight()){await s.read(['A chess game, half finished. The dust on it is about ten years *thick*.','There\'s a *salt shaker* where the white king should be.']);return;}
  const K=[...G.party,...G.box].find(b=>b.key==='king'||b.id==='pillbug');s.bars(true);await s.read('There\'s a salt shaker where the white *king* should be.');s.music(null);await s.wait(30);await s.pan(4,5,24);s.sfx('pop');s.spawn({id:'cking',bugSprite:'pillbug',sprite:'bug:pillbug',x:4,y:5,dir:'left'});await s.wait(30);
  await s.read(K?'The *pillbug* climbs out of your bag, walks across the board, and nudges the salt away.':'A *pillbug* walks out from behind the sugar, crosses the board, and nudges the salt away.');s.sfx('click');await s.walk('cking','l1',{speed:50,ghost:true});await s.wait(30);await s.read('He sits down on the king\'s square. He\'s exactly the right *size*.');
  s.face(WA,IN);s.face(IN,WA);await s.wait(70);await s.emote(WA,'...',50);await s.emote(IN,'...',50);await s.say(IN,'...That\'s *check*.');await s.wait(40);await s.say(WA,'That\'s *never* check.');await s.wait(30);await s.say(IN,'It *is* check, you silly old goat, look at the *bishop!*');await s.say(WA,'I\'ve been *looking* at that bishop for *TEN YEARS!*');
  s.sfx('applause');s.mapMusic();for(const w of[OT,WR])if(World.ent(w))World.ent(w).emote={k:'heart',t:60};await s.say(OT,'(They\'re *talking*.)');await s.wait(20);await s.read('The whole cafe goes very quiet. Nobody wants to *interrupt*.');s.despawn('cking');setFlag('c8b_chess',5);s.face(WA,'right');s.face(IN,'left');await s.say(WA,'You. *Matchmaker*. Take this. It was the *prize*. Neither of us will need it for a while.');await s.give('growjelly',2);await s.camBack(20);s.bars(false);
}
async function writerTalk(s){
  const met=flag('c8b_wr');setFlag('c8b_wr');
  if(flag('gameDone')){await s.say(WR,['It\'s *finished*. It\'s got a title and everything. *"KING OF THE BUGS."*','You\'re in it. You sleep through the first *four chapters*.']);if(!flag('c8b_book')){setFlag('c8b_book');await s.say(WR,'I had the ending all wrong. I had everybody *shouting*. Then I thought, no. Somebody *hums*.');await s.give('shinyrock',2,{text:'You got *2× shiny rock*! "Bookmarks," says the novelist. "I ran out of *bus tickets*."'});}return;}
  if(afterTower()){await s.say(WR,['I\'ve got it! *"They slept for ten years, and then they had some cheese."*','My editor says nobody will *believe* it.']);return;}
  if(lateNight()){await s.say(WR,['I\'ve written nine pages. They all just say *please*.','I don\'t remember *writing* them.']);return;}
  if(flag('c8b_won')||rounds()>1){await s.say(WR,['*"Nobody knew where the stranger had come from, only that they needed a nap."*','That\'s you. Is that okay? I made you *taller*.']);return;}
  await s.say(WR,met?['*"It was a DAMP and stormy night."*','It\'s getting *worse*, isn\'t it.']:['I\'ve been writing a novel for eleven years. I\'ve got the first line.','*"It was a dark and stormy night."* ...Has anyone *done* that?']);
}
async function dateTalk(s,w){
  await s.say(w?'d_lulu':'d_tom',w?L4(['He\'s been looking at the menu for an hour. It\'s *upside down*.','I like him. I don\'t want to *say* anything.'],['He\'s holding my hand. He thinks I haven\'t *noticed*.'],['*Shhh.* He\'s asleep on my shoulder. My arm fell asleep, too. I\'m *never* moving it.'],['We got *married!* In a taxi! It went to the wrong *country!*','There were *ducks*.']):L4(['Is she still *there?* Don\'t look. What\'s she *doing?*','I\'ve been reading this menu for an hour. I think it\'s in *Dutch*.'],['I\'m holding her hand and I don\'t know how to *stop*.'],['*Zzz.* ...the soup\'s in *Dutch*...'],['I know what I want now. *Two teas.* Easy.']));
}
async function pianoTalk(s){
  if(lateNight())return s.read('You press the worn key. It goes *down*. Nothing comes out.');
  if(!await s.yes(null,L4('An old piano. One key\'s much more *worn* than the others.','','The stool\'s still *warm*.','There\'s a cup of *milk* on the lid. Somebody comes in on Thursdays.'),'Press it','Leave it'))return;
  s.music(null);await s.wait(16);await s.hum(60);if(World.map.id==='cafe')await s.read(flag('c8b_piano')?'*Hmmmm.* The cat sits up and looks at the *door*. Every time.':['*Hmmmm.* It\'s only the one note.','Croissant sits up. He\'s looking at your *bag*.']);setFlag('c8b_piano');s.mapMusic();
}
async function catTalk(s){s.sfx('snore');s.burst([15,3],'heart',3);await s.read(L4(['*CROISSANT.* It\'s written on the bowl.','He opens one eye. You have been *judged*.'],'Croissant is under the blanket. Only the *ears* are out. They\'re pointing at the tower.','Croissant is asleep. But he was always asleep. He\'d like that *noted*.','Croissant has caught a *toy mouse*. He brings it to you. It\'s one of *ENG\'s*. It\'s still trying to file a report.'));}
// ═══ AFTER EVERYTHING: THE CHAMPIONSHIP ══════════════════════
/** Eighteen matches, levels 60 to 75. [who, ring name, second sprite, colours, species, before, intro, lose, prize] */
const LADDER=[
  {w:'pip',n:'PIP THE PULVERIZER',t:['ladybug','jumper','stag'],pre:[['pip',['I\'ve got a *cape!* It\'s a *towel!*','I\'ve been awake since *four* because of how excited I am!']]],i:'*RAAAAR!* Was that good? Was that a good one?',l:'I\'m telling *everybody* I nearly won. I\'m starting with your *mom*.',p:['honeynet',5]},
  {w:'tomi',n:'THE REGULATION',t:['mantis','hornet','ladybug'],pre:[['tomi',['There\'s a badge for this. I *checked*.','There\'s also one for *checking*.']]],i:'Handshake. Bow. *Begin*.',l:'There\'s a badge for losing, too. It\'s *bigger*. That\'s so *unfair*.',p:['coffee',3]},
  {w:'clyde',n:'THE ANNIVERSARY',s2:'barb',t:['waterbug','backswim','diver','waterbug'],pre:[['clyde','It\'s our *anniversary*.'],['barb','It\'s always our anniversary.'],['clyde','I keep *forgetting*, so I say it every day.']],i:'This one\'s for *Barb*. So\'s this one. So are the *others*.',l:'Worth it. Look at her *face*. She\'s got *pond* on it.',p:['jelly',3]},
  {w:'sal',n:'THE KING, RETIRED',t:['raft','whirligig','strider','dragonfly'],pre:[['sal',['I\'m not a king anymore. I\'m just a man with a very good *hat*.','People *visit* now! I\'ve run out of *cookies!*']]],i:'By royal... By *me!* Have at you!',l:'Beaten by a friend! I\'ve never been able to *say* that before.',p:['shinyrock',3]},
  {w:'margo',n:'THE WARDEN',t:['atlas','rhino','elephant','stag'],pre:[['margo',['I wrestled a *bear* once. It was a mix-up. We still write.','Don\'t hold back, kid. He *didn\'t*.']]],i:'*HA!* Boots on? Good. Mine are *bigger*.',l:'That\'s the whole *forest* flattened! Oh, I\'m proud enough to *burst*.',p:['growjelly',2]},
  {w:'iris',n:'SPORE AND SNORE',s2:'pig',t:['velvetworm','tentcat','leafcutter','slug'],pre:[['iris','(Hello. It\'s very *loud* in here, isn\'t it. I like it.)'],['pig','I am in her *corner*. I have brought a *picnic basket*. There is nothing left in it.']],i:'(They\'re all *excited*. The *mold* especially.)',l:'(Oh, *good job*. The slug says good job, too. It\'s taking him a while.)',p:['sugarwater',4]},
  {w:'nora',n:'THE SWARM',s2:'august',t:['honeybee','velvetant','hornet','queenbee'],pre:[['nora','We\'ve been working on our'],['august','*entrance*. We couldn\'t agree who should go'],['nora','*first*.'],['august','...*First*. Yes.']],i:'Watch your',l:'*fingers*. Sorry. We were supposed to say that at the *start*.',p:['honey',10]},
  {w:'rax',n:'DUST AND TROUBLE',s2:'zara',t:['camelspider','dlocust','desertant','yellowjacket','scorpion'],pre:[['rax','Nobody beats *Rax*.'],['zara','*Everybody* beats Rax.'],['rax','Nobody beats Rax *twice*. In one *day*. Usually.']],i:'Eat my *dust!*',l:'He\'s eaten his *own* dust. He does this. Good fight.',p:['thornoil',4]},
  {w:'steinbeck',n:'STEINBECK',s2:'joad',t:['trapdoor','antlionfly','watchbeetle','camelspider','scarab'],pre:[['joad',['I\'m just the *cornerman*. It\'s his match.','He filled out the form *himself*.']]],i:'He looks at you. He puts down his *towel*.',l:'He picks the towel back up. He folds it. He *nods*.',p:['picnic',5]},
  {w:'deet',n:'OUT OF OFFICE',s2:'nella',t:['radiocockroach','bombardier','jumper','mosquitoad','cyberant'],pre:[['deet','We *quit!* We\'re our own bosses now!'],['nella','He means *I\'m* his boss.'],['deet','It\'s the best job I\'ve ever *had!*']],i:'Prepare to be... Nella, what are they prepared to be?',l:'*Beaten*, Deet. The word was *beaten*. And it was *us*.',p:['citronella',5]},
  {w:'seventeen',n:'OLD SEVENTEEN',t:['luna','tentcat','orchid','elephant','cicada'],pre:[['seventeen',['I\'m supposed to be *asleep* for another sixteen years.','I set an alarm. Don\'t tell the *others*.']]],i:'From the *TOP!* Again!',l:'*HA!* Okay. Back to bed. Wake me for the *rematch*.',p:['nectar',5]},
  {w:'cmd',n:'THE SPECIAL DELIVERY',s2:'nav',t:['stamptick','mimic','holebeetle','cometfly','redtape'],pre:[['nav','We\'re back for the *weekend!* Which way\'s the ring?'],['eng','We\'re *in* the ring.'],['nav','*Nailed* it.'],['cmd','By the power vested in this *hat*.']],i:'Sign *here* for your beating. And here. And initial *there*.',l:'Your beating has been *returned to sender*.',p:['chrysalis',1]},
  {w:'felix',n:'THE UNCERTAINTY',t:['firefly','lacewing','glowworm','beanmoth','fruitfly'],pre:[['felix',['Until somebody *looks*, I am winning AND losing!','Everybody shut your *EYES!*']]],i:'Oh, this is *WONDERFUL!* Is it always this *WONDERFUL?!*',l:'They *looked!* Ha! Beautiful! *Again!* No? Beautiful!',p:['shinyrock',5]},
  {w:'d_nan',n:'LA TORMENTA',t:['silkmoth','millipede','bee','velvetant','bombardier'],pre:[['d_nan',['I got new hips, dear. *Both* of them.','I\'m *quick* now.']]],i:'*THIS TIME I\'M NOT STOPPING FOR COOKIES!*',l:'*Ooh.* ...I should\'ve stopped for *cookies*.',p:['growjelly',3]},
  {w:'winks',n:'FORTY WINKS',t:['clothesmoth','hawkmoth','bedbug','silkmoth','luna','atlas'],pre:[['winks',['...Mm? Is it *nine* already?','I brought my own *pillow*. I hope that\'s allowed. I don\'t really go anywhere without it now.']]],i:'I\'ll try to stay *up* for this.',l:'I\'ll *sleep* on it. ...I really will, you know. All *night*.',p:['jelly',5]},
  {w:'elrey',n:'EL REY HÉRCULES',t:['rhino','elephant','scarab','stickbug','stag','hercules'],pre:[['elrey',['EL REY HAS HAD *EIGHT HOURS!* EL REY HAS HAD HIS *BANANA!*','EL REY HAS HAD A *HUG FROM MAMÁ!* ...DO NOT WRITE THAT *DOWN*, NORBERT.']]],i:'*CAMPEÓN! AGAIN! BUT FASTER!*',l:'El Rey is on the *floor* again. El Rey has put a *cushion* here.',p:['growjelly',4]},
  {w:'marshall',n:'THE DOCTOR',t:['isopod','watchbeetle','atlas','bullet','mantis','tardigrade'],pre:[['marshall',['It\'s *raining*.','...I was passing by.']],['d_barry','*IT\'S HIM! NINE YEARS, MAUREEN! HE\'S BACK FOR THE BELT!*'],['marshall','No, thank you. I only came in to get *dry*.']],i:'You\'ll feel a little *pinch*.',l:'Undefeated for *nine years*. Well. That\'s one down, and seven *letters*. *"Beaten."* No. Six.',p:['growjelly',5]},
  {w:'jesse',n:'THE BEST FRIEND',t:['scorpion','monarch','cicada','dragonfly','mantis','isopod'],pre:[['jesse',['They asked for a ring name. I couldn\'t think of one. So I just put what I *am*.']]],i:'Don\'t go easy on me. I\'ll *know*.',l:'...Yeah. *There* you are.',p:['growjelly',6]},
];
const LV=i=>60+Math.round(i*15/(LADDER.length-1));
async function champMatch(s,i,again){
  const L=LADDER[i],lv=LV(i),C=CAST[L.w],spr=C.sprite,n=L.t.length;s.rest('bugdome',4,8,'up');
  await curtainUp(s,5);for(const id of['elrey','ch08b_campeon'])if(World.ent(id))s.despawn(id);RING.vip=0;tron({m:'word',t:again?'BY POPULAR|DEMAND':'MATCH|'+(i+1),k:again?3:5});s.music('dome');HYPE.to=1;await s.fadeIn(16);await s.wait(36);
  s.place('player',15,17,'right');s.hide('player',false);const bug=spr.startsWith('bug:');s.spawn(Object.assign({id:'foe',sprite:spr,x:19,y:17,dir:'left'},bug?{bugSprite:spr.slice(4)}:{}));if(L.s2)s.spawn({id:'foe2',sprite:CAST[L.s2].sprite,x:19,y:18,dir:'left'});
  RING.flames=90;s.sfx('crowd');wave();tron({m:'vs',a:'player',b:spr,t:L.n});lights(.2);await s.wait(30);await s.pan(17,17,40);await s.say(BA,again?`They're *BACK!* It's *${L.n}!*`:`*${ringName()}!* Against! *${L.n}!*`);if(!again)await talk(s,L.pre);else await s.wait(10);s.sfx('bell');
  await s.battle({name:L.n,sprite:spr,sprite2:L.s2&&CAST[L.s2].sprite,who:L.w,team:L.t.map((id,j)=>[id,Math.min(75,lv-(j<2?1:0))]),bg:'dome',music:i>14?'champion':i%3===2?'boss':'trainer',boss:i>13,money:1500+i*150,intro:L.i,lose:L.l});
  s.sfx('bell');HYPE.to=1;wave();RING.conf=200;tron({m:'name',b:'player',t:splitName(),c:'#8c2848',d:'#d84868'});await s.wait(40);
  if(!again){setFlag('c8b_ladder',i+1);}
  if(!again&&i===LADDER.length-1)return kingAtLast(s);
  await s.fadeOut(16);resetRing();await s.warp('bugdome',4,8,'up','none');s.heal();s.bars(false);await s.fadeIn(16);s.mapMusic();
  if(!again){await s.give(L.p[0],L.p[1]);await s.say('d_dolores',[`*${LADDER.length-i-1}* to go, hon. Next up: *${LADDER[i+1].n}*.`]);}else await s.give(pick(['honeynet','nectar','coffee','honey']),3);
}
/** Doug's new rule */
async function kingAtLast(s){
  s.despawn('foe2');s.music(null);HYPE.to=.1;RING.conf=0;await s.wait(20);s.place(DG,17,16,'down');await s.say(DG,['*Order*, please. I\'ve got the book.','*Rule nine.*']);await s.wait(30);await s.say(DG,'*"Or crustaceans."*');await s.wait(20);
  s.sfx('pop');s.spawn({id:'kk',bugSprite:'pillbug',sprite:'bug:pillbug',x:15,y:18,dir:'right'});await s.walk('kk','r2',{speed:20});s.face('foe','kk');await s.say('jesse','...They\'re doing it. They\'re actually *doing* it.');
  tron({m:'name',b:'bug:pillbug',t:'KING OF|ALL BUGS',c:'#8c6010',d:'#d8a020'});s.sfx('fanfare');HYPE.to=1;RING.flames=240;RING.conf=600;s.flash('#fff0a0',20);s.music('victory');wave();await s.wait(50);await s.say(BA,'*THE NEW! UNDISPUTED! KING! OF! ALL! BUUUUUGS!!!*');
  if(World.ent(NB)){s.place(NB,17,21,'up');await s.walk(NB,'u2',{ghost:true});await s.say(NB,'*Technically*...');await s.wait(40);await s.say(NB,'No. That\'s just *right*.');}
  await s.emote('kk','heart',60);wave();await s.hum(100);await s.say('jesse','All hail King.');await s.wait(30);await s.say('jesse','*King of the bugs.*');await s.wait(50);
  await s.fadeOut(40);resetRing();await s.warp('bugdome',4,8,'up','none');s.heal();s.bars(false);await s.fadeIn(20);s.mapMusic();
  await crownPrize(s);
}
/** Its own step, so a reload in the middle can't lose her */
async function crownPrize(s){
  await s.say('d_dolores',['There. Filled in. No more *"see desk"*.','And this came to the back door for you. From *him*. It\'s in a *cape*.']);await s.say('elrey','CAMPEÓN HAS A *DAUGHTER*. SHE BOWS TO *NOBODY* EITHER. EL REY TRUSTS YOU WITH HER *BANANAS*.');await s.bug('grub',20,{gold:true});setFlag('c8b_crowned');await s.give('growjelly',10);
}
async function champDesk(s){
  const n=flag('c8b_ladder')||0;
  if(!flag('c8b_name'))setFlag('c8b_name',NAMES[2][0]);
  if(!flag('c8b_champ0')){setFlag('c8b_champ0');await s.say('d_dolores',['There you are! They\'ve all *signed up*, hon. Every one of them.','The *BUG DOME CHAMPIONSHIP*. Eighteen matches. Everybody you\'ve ever *met*, by the looks of it.','The title\'s still *vacant*. I\'ve been dusting it.']);}
  if(n<LADDER.length){const L=LADDER[n],c=await s.choose('d_dolores',`Match *${n+1}* of ${LADDER.length}. It's *${L.n}*. Level ${LV(n)}.`,['Ring the bell','Not tonight']);if(c===0)return champMatch(s,n);await s.say('d_dolores','I\'ll keep them *warm*. There\'s soup.');return;}
  if(!flag('c8b_crowned'))return crownPrize(s);
  const k=(flag('c8b_exh')||0)%LADDER.length,c=await s.choose('d_dolores',`Champion's back! *${LADDER[k].n}* wants a *rematch*.`,['Ring the bell','Somebody else','Not tonight']);
  if(c===2||c<0)return s.say('d_dolores','Give my *love* to the little round one.');setFlag('c8b_exh',k+1);if(c===1){return champDesk(s);}return champMatch(s,k,true);
}
/** Rows for a room: w by h, `top` rows of back wall, then patches [x,y,w,h,char]. `pad` rows of darkness below let the
 *  camera sink, so whoever stands by the door isn't behind the words. */
function room(w,h,top,f,bits=[],pad=0){const g=Array.from({length:h},(_,y)=>Array.from({length:w},(_,x)=>y<top||y===h-1||x===0||x===w-1?'#':f));for(const[x,y,a,b,c]of bits)for(let j=0;j<b;j++)for(let i=0;i<a;i++)g[y+j][x+i]=c;for(let i=0;i<pad;i++)g.push(Array(w).fill('#'));return g.map(r=>r.join(''));}

// ═══ THE FOYER ═══════════════════════════════════════════════
defMap('bugdome',{
  name:'THE BUG DOME',theme:'ch08b_foyer',music:'dome',light:'day',start:[13,16],startDir:'up',gates:{door:[13,16],hall:[23,4],fighters:[3,4],ring:[13,4]},
  rows:room(27,18,3,'_',[[1,3,25,1,'"'],[1,16,25,1,'"'],[1,3,1,14,'"'],[25,3,1,14,'"'],[10,7,7,5,'"'],[12,3,3,14,'c'],[11,8,5,3,'c'],[12,17,3,1,'c']]),
  objects:[
    ['ch08b_door',12,2,{big:true,w:3,glass:true,t:'THE RING',c:'#5c3c9c',door:{to:'domearena',at:'stands',dx:1,need:()=>flag('c8b_won')||flag('gameDone'),no:noRing}}],
    ['ch08b_door',3,2,{t:'FIGHTERS',c:'#3c7c80',door:{to:'domelocker',at:'door',dx:0,need:()=>flag('c8b_name'),no:noLocker}}],
    ['ch08b_door',23,2,{t:'CHAMPS',c:'#a8783c',door:{to:'domehall',at:'door',dx:0}}],
    ['ch08b_statue',12,8,{text:['*EL REY HÉRCULES.* Nine years. No defeats. No days off.','Somebody has been polishing one of the toes. It\'s worn *flat*.']}],
    ['ch08b_kingstat',16,10,{if:()=>flag('c8b_ladder')>=LADDER.length,text:['*KING.* No defeats. No fights, either.','Somebody has left him a *potato peel*.']}],
    ['ch08b_bracket',6,2,{text:bracketText}],['ch08b_poster',17,2,{}],
    ['desk_reception',3,7,{label:'Talk',talk:doloresTalk}],['velvet_rope',2,9,{}],['ch08b_merch',20,7,{label:'Talk',talk:philTalk}],
    ['vending',25,10,{text:['*Out of order.* It was *pinned*. It has asked for some time off.']}],['vending',25,12,{color:'#58b078',text:'Beetle Juice. *Contains no beetle. Contains no juice.*'}],
    ['trophy',11,4,{v:0}],['trophy',15,4,{v:1}],['plant_pot',1,3,{}],['plant_pot',25,3,{}],['plant_pot',10,16,{}],['plant_pot',16,16,{}],
    ['ch08b_cutout',21,11,{label:'Look',talk:cutTalk}],['ch08b_popcorn',6,11,{text:['The popcorn man has gone in to *watch*. There\'s a note. *"HELP YOURSELF. ONE."*','You help yourself. *One.*']}],
    ['velvet_rope',11,5,{h:2,w:1}],['velvet_rope',15,5,{h:2,w:1}],['bench',2,14,{}],['bench',5,14,{}],['bench',20,14,{}],['bench',23,14,{}],
  ],
  npcs:[
    {id:'d_dolores',x:4,y:6,dir:'down',noturn:true,talk:doloresTalk},
    {id:'d_phil',sprite:'man3',name:'PHIL, SOUVENIRS',x:21,y:6,dir:'down',noturn:true,talk:philTalk},
    {id:'d_fan1',sprite:'punk',name:'BIGGEST FAN',x:9,y:6,dir:'right',move:'look',talk:s=>fanTalk(s,1)},
    {id:'d_fan2',sprite:'woman4',name:'ALSO BIGGEST FAN',x:9,y:8,dir:'up',talk:s=>fanTalk(s,2)},
    {id:'d_fan3',sprite:'ch08b_boy',name:'BOY WITH A SIGN',x:18,y:11,dir:'down',move:'wander',range:2,talk:s=>fanTalk(s,3)},
    {id:'d_fan4',sprite:'man5',name:'MAN WHO GOT LOST',x:6,y:13,dir:'down',talk:s=>fanTalk(s,4)},
    {id:'d_mum',sprite:'woman1',name:'BOY\'S MOTHER',x:21,y:13,dir:'left',talk:s=>fanTalk(s,5)},
  ],
  exits:[{x:12,y:17,w:3,h:1,to:'mushicity',at:'dome',dir:'down',fixed:true}],
});

// ═══ THE LOCKER ROOM ═════════════════════════════════════════
defMap('domelocker',{
  name:'BUG DOME, LOCKER ROOM',theme:'ch08b_locker',music:'dome',light:'day',start:[4,13],startDir:'up',gates:{door:[4,13],ring:[11,4],star:[19,4]},
  rows:room(23,15,3,'_',[[1,3,21,1,'"'],[8,6,7,5,'"'],[3,14,2,1,'c'],[10,3,2,3,'c'],[18,3,2,2,'c']],3),
  objects:[
    ['ch08b_door',10,2,{t:'RING',c:'#5c3c9c',glass:true,id:'ringdoor',label:'Go out',talk:ringDoor,door:{to:'domearena',at:'tunnel',dx:1,need:()=>false,no:ringDoor}}],
    ['ch08b_door',18,2,{t:'EL REY',c:'#c89030',star:true,label:'Listen',talk:starDoor,door:{to:'domelocker',at:'star',dx:0,need:()=>false,no:starDoor}}],
    ['ch08b_lockers',1,3,{v:0,text:lockerText(0)}],['ch08b_lockers',4,3,{v:1,text:lockerText(1)}],['ch08b_lockers',7,3,{v:2,text:lockerText(2)}],
    ['ch08b_mirror',13,2,{}],['ch08b_mirror',15,2,{}],['ch08b_chalk',20,5,{text:chalkText}],
    ['bench',9,8,{}],['bench',12,8,{}],['ch08b_table',2,8,{text:'A massage table. The towel has been folded into a *swan*. The other towel has been folded into a towel.'}],
    ['ch08b_mat',6,11,{}],['ch08b_towels',20,11,{text:'Clean towels. The top one says *REY*. The others say *ALSO REY*.'}],['ch08b_shower',20,7,{if:'!c8b_won',text:'The shower. The *drain cover* is very fancy. It\'s got a little beetle on it, and it *glows*.'}],['ch08b_shower',20,7,{gone:true,if:'c8b_won',text:'There\'s a hole where the drain cover was. It\'s just a *hole* now.'}],['ch08b_bath',18,11,{text:['An ice bath. There\'s a *duck* in it.','The duck is wearing a tiny towel around its neck. It looks *ready*.']}],['ch08b_bag',7,12,{text:'A punching bag. Somebody has drawn a sad face on it, and written *SORRY* underneath.'}],['ch08b_weights',9,12,{}],
    ['plant_pot',21,13,{if:'!c8b_unseen',label:'Look',talk:plantTalk}],['ch08b_rail',1,11,{text:'Spare capes. *All* of them have his name sewn in, in very neat letters.'}],['ch08b_boots',13,12,{text:'Boots, size *enormous*. Boots, size *enormous*. A tiny pair of pink slippers.'}],
  ],
  npcs:[
    {id:'steinbeck',x:12,y:5,dir:'down',noturn:true,if:()=>flag('c8b_name')&&(!flag('c8b_won')||G.quest==='c8_dome'),talk:steinTalk},
    {id:'d_dentist',x:5,y:10,dir:'right',if:()=>flag('c8b_name'),talk:dentistTalk},
    {id:'d_wool',name:'OLD LADY, KNITTING',sprite:'ch08b_granny',x:15,y:7,dir:'down',if:()=>flag('c8b_r1')&&!flag('c8b_wool')&&!flag('c8b_r2'),talk:grannyTalk},
    {id:'d_nan',x:15,y:7,dir:'down',if:()=>flag('c8b_r2'),talk:nanTalk},
    {id:'d_mgmt',x:15,y:11,dir:'left',if:()=>flag('c8b_r2')&&!flag('c8b_r3'),talk:mgmtTalk},
    {id:'d_mgmt2',x:15,y:11,dir:'left',if:()=>flag('c8b_r3'),talk:keithTalk},
    {id:'d_unseen',x:20,y:13,dir:'left',if:'c8b_unseen',talk:unseenTalk},
    {id:'elrey',x:19,y:6,dir:'left',if:()=>flag('c8b_won')&&G.quest!=='c8_dome'&&!afterTower(),talk:elreyTalk},
  ],
  triggers:[{x:3,y:10,w:3,h:3,if:()=>tonight()&&flag('c8b_name')&&!flag('c8b_corner'),run:corner}],
  exits:[{x:3,y:14,w:2,h:1,to:'bugdome',at:'fighters',dir:'down',fixed:true}],
});

// ═══ THE HALL OF CHAMPIONS ═══════════════════════════════════
defMap('domehall',{
  name:'HALL OF CHAMPIONS',theme:'ch08b_hall',music:'dome',light:'day',start:[4,11],startDir:'up',gates:{door:[4,11]},
  rows:room(25,13,3,'_',[[1,3,23,1,'"'],[1,11,23,1,'"'],[1,3,1,9,'"'],[23,3,1,9,'"'],[2,5,21,6,'c'],[5,7,15,2,'"'],[3,11,2,2,'c']],3),
  objects:[
    ['ch08b_frame',2,2,{k:'first',label:'Look',talk:s=>exhibit(s,'first')}],['ch08b_frame',5,2,{k:'many',label:'Look',talk:s=>exhibit(s,'many')}],['ch08b_frame',12,2,{k:'doctor',dull:true,label:'Look',talk:s=>exhibit(s,'doctor')}],['ch08b_frame',15,2,{k:'names'}],['ch08b_frame',17,2,{k:'names'}],['ch08b_blank',15,3,{w:4,id:'names',label:'Read',talk:wallOfNames}],
    ['ch08b_hook',19,2,{if:()=>!flag('c8b_won'),text:'An empty hook. The card says *RESERVED FOR EL REY\'S NEXT ONE*. They\'ve dusted it.'}],['ch08b_hook',21,2,{if:()=>!flag('c8b_won'),text:'Another empty hook. *RESERVED FOR THE ONE AFTER THAT.*'}],
    ['ch08b_frame',19,2,{k:'you',if:()=>flag('c8b_won'),label:'Look',talk:s=>exhibit(s,'you')}],['ch08b_frame',21,2,{k:'vacant',if:()=>flag('c8b_won'),label:'Look',talk:s=>exhibit(s,'vacant')}],
    ['ch08b_pennant',4,2,{}],['ch08b_pennant',14,2,{c:'#3c7c80'}],['ch08b_pennant',7,2,{c:'#5c3c9c'}],['ch08b_pennant',11,2,{c:'#5c3c9c'}],
    ['ch08b_vend',8,3,{id:'vend',if:()=>!World.ent('vendo')&&!flag('c8b_vendo'),label:'Look',talk:s=>exhibit(s,'vend')}],['ch08b_vendup',8,3,{if:()=>!World.ent('vendo')&&flag('c8b_vendo'),label:'Look',talk:s=>exhibit(s,'vend')}],['velvet_rope',7,3,{h:2,w:1}],['velvet_rope',11,3,{h:2,w:1}],
    ['ch08b_bust',6,8,{v:0,t:'II',text:'*STEVE II.* Champion for a *day*. It was a Tuesday.'}],['ch08b_bust',8,8,{v:1,t:'BIG',wide:true,text:['*BIG STEVE.* He retired to open a *shop*.','It sells very large *hats*.']}],['ch08b_bust',10,8,{v:2,t:'AW',text:'*SAD GARY.* Undefeated. Nobody wanted to be the one to *do* it.'}],
    ['ch08b_bust',14,8,{v:3,t:'1+1',text:['*THE ACCOUNTANT.* He counted everybody out. *Including himself.*','That\'s how he lost.']}],['ch08b_bust',16,8,{v:4,t:'CAT',text:'*MISS WHISKERS.* She always landed on her feet. They\'ve kept the *feet*.'}],['ch08b_bust',18,8,{v:5,t:'NEE',wide:true,text:'*MISTER KNEES.* The sculptor stopped too *high up*. People have *complained*.'}],
    ['trophy',12,8,{v:0}],['trophy',1,5,{v:0}],['trophy',1,8,{v:1,color:'silver'}],['trophy',23,5,{v:2}],['trophy',23,8,{v:0,color:'bronze'}],['champion_belt',23,3,{if:()=>flag('c8b_won'),text:'The belt. It\'s heavier than it looks, and it already looked *heavy*.'}],
    ['ch08b_goldbug',20,11,{id:'goldbug',if:()=>!flag('c8b_jewel'),label:'Look',talk:jewelTalk}],['ch08b_plinth',20,11,{if:'c8b_jewel',text:'An empty stand. *"SOLID GOLD BEETLE. DO NOT FEED."*'}],
    ['bench',8,11,{}],['bench',15,11,{}],['plant_pot',6,11,{}],['plant_pot',18,11,{}],['plant_pot',1,3,{}],['plant_pot',1,11,{}],['plant_pot',12,11,{}],
  ],
  npcs:[
    {id:'d_norbert',x:6,y:9,dir:'down',if:()=>!flag('c8b_name'),talk:norbertHall},
    {id:'d_guard',sprite:'postman',name:'GUARD, ON A CHAIR',x:22,y:11,dir:'left',talk:guardTalk},
  ],
  triggers:[{x:2,y:8,w:3,h:3,if:()=>tonight()&&flag('c8b_met')&&!flag('c8b_tour'),run:hallTour}],
  exits:[{x:3,y:12,w:2,h:1,to:'bugdome',at:'hall',dir:'down',fixed:true}],
});

// ═══ THE RING ════════════════════════════════════════════════
const lightNow=()=>{const d=RING.dim;return d>.9?'#24244c':d>.4?'#4c4880':'#9890c8';};
defMap('domearena',{
  name:'BUG DOME, RINGSIDE',theme:'ch08b_arena',music:'dome',light:lightNow,start:[17,23],startDir:'up',gates:{stands:[17,25],tunnel:[17,10],steps:[17,22]},nocompanion:true,nofollow:true,plain:true,
  rows:room(35,28,7,'-',[[0,0,35,7,' '],[11,7,13,4,'e'],[16,11,3,3,'c'],[12,14,11,8,'_'],[16,21,3,7,'c']]),
  objects:[
    ['ch08b_tron',12,4,{}],['ch08b_curtain',15,8,{id:'curtain'}],['ch08b_vip',27,7,{}],
    ['ring',13,14,{ropes:['#e84050','#f8f4f0','#4878e0']}],
    ['ch08b_desk',20,22,{label:'Talk',talk:commTalk}],['ch08b_bell',15,23,{label:'Ring',usable:()=>flag('c8b_won'),talk:async s=>{s.sfx('bell');await s.read(pick(['*DING.*','*DING.* Two people start fighting. They apologize.','*DING.* It\'s very hard to stop at one.']));}}],
    ['spotlight',12,9,{aim:[2,3],color:'#f0a0ff',sweep:true}],['spotlight',22,9,{aim:[-2,3],color:'#a0f0ff',sweep:true}],
    ...[10,12,14,16,18,20,22].flatMap(y=>[['ch08b_crowd',8,y,{dir:'right',w:4}],['ch08b_crowd',4,y,{dir:'right',w:4}],['ch08b_crowd',23,y,{dir:'left',w:4}],['ch08b_crowd',27,y,{dir:'left',w:4}]]),
    ...[24,25].flatMap(y=>[['ch08b_crowd',3,y,{dir:'up',w:4}],['ch08b_crowd',7,y,{dir:'up',w:4}],['ch08b_crowd',11,y,{dir:'up',w:4}],['ch08b_crowd',20,y,{dir:'up',w:4}],['ch08b_crowd',24,y,{dir:'up',w:4}],['ch08b_crowd',28,y,{dir:'up',w:4}]]),
  ],
  npcs:[
    {id:'d_barry',x:20,y:21,dir:'down',noturn:true,talk:s=>commTalk(s)},{id:'d_maureen',x:22,y:21,dir:'down',noturn:true,talk:s=>commTalk(s)},
    {id:'d_doug',x:17,y:16,dir:'down',talk:dougTalk},
    {id:'d_norbert',x:14,y:22,dir:'up',talk:norbertRing},
    {id:'elrey',x:15,y:17,dir:'right',if:()=>flag('c8b_won')&&afterTower(),talk:elreyTalk},
  ],
  onEnter(){if(!RING.show)resetRing();},onLoad(){resetRing();if(G.quest==='c8_dome')Script.run(s=>flag('c8b_won')?theBow(s):backstage(s));},update:tickRing,lights:ringLights,drawOver:ringOver,
  exits:[{x:16,y:27,w:3,h:1,to:'bugdome',at:'ring',dir:'down',fixed:true}],
});

// ═══ THE ARCADE ══════════════════════════════════════════════
defMap('arcade',{
  name:'MO\'S ARCADE',theme:'ch08b_arcade',music:()=>lateNight()?'neon':'arcade',light:'neon',start:[12,12],startDir:'up',gates:{door:[12,12]},
  rows:room(25,14,3,'_',[[2,5,12,1,'"'],[4,9,10,1,'"'],[1,11,23,1,'"'],[11,13,2,1,'c'],[11,11,2,2,'c']],3),
  objects:[
    ['ch08b_neon',2,1,{t:'GAME ON',c:'#ff70c8'}],['ch08b_neon',7,1,{t:'HI-SCORE',c:'#60e0ff',seed:3}],['ch08b_neon',12,1,{t:'LOUD',c:'#ffe060',seed:1}],['ch08b_neon',18,1,{t:'WIN STUFF',c:'#80ffa0',seed:2}],
    ...cab('strider',2,4),...cab('runner',4,4),...cab('cicada',6,4),...cab('sudoku',8,4),...cab('crane',10,4),['ch08b_cab',13,4,{g:'demo',text:'The screen says *INSERT COIN*. Nobody has.'}],
    ...cab('dungball',5,8),...cab('dragonfly',7,8),...cab('flight',9,8),...cab('sorting',11,8),
    ['ch08b_prizes',18,4,{if:'!c8b_moose',label:'Talk',talk:moTalk}],['ch08b_prizes',18,4,{sold:true,if:'c8b_moose',label:'Talk',talk:moTalk}],['ch08b_tickets',23,4,{text:'The ticket counter. It counts them, burps, and *forgets*. Mo keeps the real number on her arm.'}],
    ['ch08b_dance',17,8,{}],['vending',1,7,{color:'#5c60d0',text:'*FIZZ.* It only comes in one flavor. The flavor is *fizz*.'}],['vending',1,9,{color:'#e860a0'}],['plant_pot',1,12,{}],['plant_pot',23,12,{}],['ch08b_sleepbag',2,11,{text:'A sleeping bag. It says *DAY TWO* on a piece of tape.'}],['ch08b_hockey',7,10,{text:['Air hockey. Nobody\'s playing. The puck\'s still *going*.','It\'s *zero to zero*. It\'s been zero to zero for a week.']}],
  ],
  drawOver:mirrorBall,
  npcs:[
    {id:'d_mo',x:22,y:4,dir:'down',noturn:true,talk:moTalk},
    {id:'d_zap',sprite:'kid1',name:'BOY ON LEVEL 900',x:13,y:5,dir:'up',noturn:true,talk:s=>arcTalk(s,1)},
    {id:'d_dancer',sprite:'old2',name:'MAN, 84',x:18,y:9,dir:'down',move:'look',talk:s=>arcTalk(s,2)},
    {id:'d_teen',sprite:'ch08b_teen',name:'GIRL WHO WANTS DOC',x:3,y:5,dir:'left',talk:s=>arcTalk(s,3)},{id:'d_teen2',sprite:'man4',name:'HER BROTHER',x:4,y:11,dir:'right',talk:s=>arcTalk(s,4)},
  ],
  exits:[{x:11,y:13,w:2,h:1,to:'mushicity',at:'arcade',dir:'down',fixed:true}],
});

// ═══ THE CAFE ════════════════════════════════════════════════
defMap('cafe',{
  name:'OTTO\'S',theme:'ch08b_cafe',music:()=>lateNight()?'sad':'shop',light:()=>lateNight()?'dusk':'day',update(){const e=World.ent('cking');if(e){e.z=10;e.vz=0;e.zoff=4;}},start:[10,12],startDir:'up',gates:{door:[10,12]},
  rows:room(21,14,2,'_',[[1,2,19,1,'"'],[1,12,19,1,'"'],[1,2,1,11,'"'],[19,2,1,11,'"'],[9,13,2,1,'c'],[9,11,2,2,'c']],3),
  objects:[
    ['ch08b_window',2,1,{k:'day',if:()=>!lateNight()&&G.quest!=='c8_dome'}],['ch08b_window',2,1,{k:'dusk',if:()=>!lateNight()&&G.quest==='c8_dome'}],['ch08b_window',2,1,{k:'night',if:lateNight}],['ch08b_menu',8,1,{text:['*TODAY.* Soup. Bun. Other soup.','*NOT TODAY.* Fish.']}],['clock_wall',12,1,{}],['painting',14,1,{}],
    ['espresso_bar',7,4,{label:'Talk',talk:ottoTalk}],['pastry_case',11,4,{label:'Talk',talk:ottoTalk}],['cash_register',13,4,{label:'Talk',talk:ottoTalk}],
    ['ch08b_chess',3,5,{id:'board',label:'Look',talk:chessBoard}],['fireplace',17,2,{}],['cat_bed',15,3,{label:'Pet',talk:catTalk}],['bookcase',18,6,{}],['rug_round',8,7,{}],
    ['ch08b_bistro',14,8,{k:'write',label:'Talk',talk:writerTalk}],['ch08b_bistro',4,10,{k:'date',label:'Talk',talk:s=>dateTalk(s,rint(0,1))}],['cafe_table',9,8,{set:2}],['ch08b_piano',14,11,{label:'Look',talk:pianoTalk}],['ch08b_brolly',11,12,{text:'Two umbrellas. They\'re both *wet*. It hasn\'t rained since Sunday.'}],['plant_pot',1,12,{}],['plant_pot',19,12,{}],['plant_pot',1,3,{}],['lamp_floor',19,10,{}],
  ],
  npcs:[
    {id:'d_otto',x:9,y:3,dir:'down',noturn:true,talk:ottoTalk},
    {id:'d_walt',x:2,y:5,dir:'right',noturn:true,talk:s=>chessTalk(s,'d_walt')},{id:'d_ines',x:5,y:5,dir:'left',noturn:true,talk:s=>chessTalk(s,'d_ines')},
    {id:'d_writer',x:14,y:7,dir:'down',noturn:true,talk:writerTalk},
    {id:'d_tom',sprite:'man1',name:'MAN WITH A MENU',x:3,y:10,dir:'right',noturn:true,talk:s=>dateTalk(s,0)},{id:'d_lulu',sprite:'woman2',name:'WOMAN, WAITING',x:5,y:10,dir:'left',noturn:true,talk:s=>dateTalk(s,1)},
  ],
  exits:[{x:9,y:13,w:2,h:1,to:'mushicity',at:'cafe',dir:'down',fixed:true}],
});
{const st=MAPS.joadsrest&&MAPS.joadsrest.npcs.find(n=>n.id==='steinbeck'),away=()=>flag('c8b_name')&&!flag('c8b_won');
  if(st){const was=st.if;st.if=()=>cond(was)&&!away();extendMap('joadsrest',{objects:[['ch08b_dent',st.x,st.y,{if:away,label:'Look',text:['A *camel-shaped* dent in the sand. It\'s still warm.','There\'s a bus schedule in it. He\'s circled *MUSHI CITY*.']}]]});}}
return{text:domeText,map:()=>World.map&&INDOME[World.map.id]?domeStep()[1]:'bugdome',at:()=>{const d=domeStep();return World.map&&INDOME[World.map.id]||d[1]==='bugdome'?d[2]:MAPS.bugdome.gates.door;}};
})();
