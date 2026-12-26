'use strict';
// ─────────────────────────────────────────────────────────────
// Chapter 12 · DELIVERY DAY
// Everybody comes to wave. The blue thing gets touched. The Moon has a
// doorman. The queue is four hundred and nineteen million people long, so
// you post yourself. At the bottom of everything there is a lamp, a cold
// coffee, and the man who sat with you for ten years.
// Pays off: the blue thing, the fourth chair, Jesse's stuffed mailbox, the
// torn label, "not yet, please", the crossword (seven letters, "home"), and
// why you were in the ENTOMOLOGY department.
// Plants: the gap on the shelf marked 2 OF 2, "don't sign any-".
// ─────────────────────────────────────────────────────────────
(()=>{
Object.assign(CAST,{
  ch12_doc:{name:'DOC',sprite:'doc',v:.8},ch12_m:{name:'DR. MARSHALL',sprite:'doctor',v:.8},ch12_mq:{name:'???',sprite:'doctor',v:.8},
  ch12_kit:{name:'KIT, SUMMER INTERN',sprite:'ch12_kit',v:1.5},ch12_bear:{name:'THE DOORMAN',sprite:'bug:tardigrade',v:.55},
  ch12_clerk:{name:'WINDOW ONE',sprite:'clerk',v:.6},ch12_orb:{name:'NUMBER 7',sprite:null,v:1.25},ch12_eight:{name:'NUMBER 8',sprite:null,v:.7},
  ch12_quib:{name:'QUIB',sprite:'ch12_quib',v:1.7},ch12_mum:{name:'MRS. TWELVE MILLION',sprite:'ch12_mum',v:1.1},ch12_dad:{name:'MR. TWELVE MILLION',sprite:'ch12_dad',v:.8},ch12_tot:{name:'THE ELDEST',sprite:'ch12_tot',v:1.6},
  ch12_agent:{name:'PLOVER, REAL ESTATE',sprite:'ch12_agent',v:1.05},ch12_hist:{name:'LINE HISTORIAN',sprite:'ch12_hist',v:.7},ch12_urn:{name:'MRS. URN, TEA CART',sprite:'ch12_urn',v:1.1},ch12_shop:{name:'SNACK STAND',sprite:'ch12_shop',v:.95},
  ch12_late:{name:'MR. LATE, LOST AND FOUND',sprite:'ch12_late',v:.65},ch12_a:{name:'DESK A',sprite:'ch12_a',v:1.2},ch12_b:{name:'DESK B',sprite:'ch12_b',v:.9},ch12_c:{name:'DESK C',sprite:'ch12_c',v:.7},
  ch12_perf:{name:'MISS PERF, STAMPS',sprite:'ch12_perf',v:1.35},ch12_heft:{name:'MR. HEFT, PARCELS',sprite:'ch12_heft',v:.5},ch12_squint:{name:'INSPECTOR SQUINT',sprite:'ch12_squint',v:.8},ch12_slot:{name:'SLOT, NIGHT MANAGER',sprite:'ch12_slot',v:.9},
  ch12_left:{name:'RETURNS, LEFT',sprite:'ch12_ret',v:.5},ch12_right:{name:'RETURNS, RIGHT',sprite:'ch12_ret',v:.45},ch12_round:{name:'THE LONG ROUTE',sprite:'ch12_round',v:.6},
  ch12_note:{name:'A NOTICE',v:.45},ch12_cube:{name:'A CUSTOMER',v:.6},ch12_tall:{name:'A TALL CUSTOMER',v:.5},ch12_coat:{name:'ONE NORMAL CUSTOMER',v:1.3},ch12_moon:{name:'THE MOON',v:.4},ch12_all:{name:'EVERYBODY',v:1.1},
});
// ── people ──────────────────────────────────────────────────
const AL=(id,from,o)=>defChar(id,Object.assign({},CHARS[from],{glasses:undefined},o));
AL('ch12_kit','alien_nav',{skin:'#a8b8d8',hat:'hardhat',hatC:'#f8c838',hatC2:'#d89820',topC:'#e88848',topC2:'#fff4d0',beltC:'#5a4a5a',bottomC:'#5868a0',extra:[],build:'slim',backdrop:['#7078a8','stars'],pose:'shrug'});
AL('ch12_docship','doc',{top:'uniform',topC:'#4c70b0',topC2:'#e8b848',beltC:'#3a3050',extra:[]});
AL('ch12_quib','alien_nav',{skin:'#d8a8d8',hat:'beanie',hatC:'#50b0a0',hatC2:'#f8e0a0',top:'stripes',topC:'#f0b848',topC2:'#e06070',sleeve:'short',bottom:'shorts',bottomC:'#5a68b0',shoes:'#e05868',boots:false,extra:[],build:'kid',backdrop:['#c890c8','dots'],pose:'kid'});
AL('ch12_mum','alien_cmd',{skin:'#e8b0a0',hat:'veil',hatC:'#f0d8b0',hatC2:'#d06078',top:'dress',topC:'#70a878',topC2:'#f8f0d8',innerC:'#f8f0d8',bottomC:'#70a878',shoes:'#7a5a58',boots:false,build:'round',eyes:'alienhappy',backdrop:['#90b890','dots'],pose:'soft'});
AL('ch12_q1','alien_eng',{skin:'#90c8a0',hat:'cap',hatC:'#e06858',hatC2:'#a83c40',top:'coat',topC:'#5870a8',topC2:'#f0e0b8',bottomC:'#4a4458',shoes:'#3a3440',boots:false,extra:[],brow:undefined,build:'tall',eyes:'aliensleepy',backdrop:['#98b8d8','plain'],pose:'soft'});
AL('ch12_q2','alien_nav',{skin:'#e8b880',hat:'beanie',hatC:'#7058a0',hatC2:'#f0c8e0',top:'sweater',topC:'#48988c',topC2:'#f8e8b0',bottomC:'#6a5470',shoes:'#4a3440',boots:false,extra:[],build:'round',eyes:'alienhappy',backdrop:['#b8a0d0','dots'],pose:'soft'});
AL('ch12_q3','alien_cmd',{skin:'#d08898',hat:'straw',hatC:'#f0d088',hatC2:'#c86048',top:'stripes',topC:'#f8f0e0',topC2:'#5088b0',sleeve:'short',bottom:'shorts',bottomC:'#c89858',shoes:'#c86048',boots:false,extra:[],build:'wide',eyes:'alien',backdrop:['#f0c890','plain'],pose:'hip'});
AL('ch12_q4','alien_nav',{skin:'#88a8e0',hat:'bow',hatC:'#f0d040',hatC2:'#c89020',top:'apron',topC:'#f0a0b0',topC2:'#ffffff',bottomC:'#785888',shoes:'#584060',boots:false,extra:[],build:'slim',eyes:'aliensleepy',backdrop:['#f0b8c8','dots'],pose:'kid'});
AL('ch12_dad','alien_cmd',{skin:'#a0a8d0',hat:'beret',hatC:'#8a5a48',hatC2:'#6a4438',top:'sweater',topC:'#c86858',topC2:'#f0c888',bottomC:'#6a5a50',shoes:'#4a3a38',boots:false,build:'wide',eyes:'aliensleepy',backdrop:['#c8a088','dots'],pose:'soft'});
AL('ch12_tot','alien_cmd',{skin:'#c8b0c0',hat:'boppers',hatC:'#f0c040',hatC2:'#f0c040',top:'overalls',topC:'#f8f0e0',bottomC:'#5890c8',buttonC:'#f8e0a0',shoes:'#c85868',boots:false,build:'kid',eyes:'alienhappy',backdrop:['#90b0d8','dots'],pose:'kid'});
AL('ch12_agent','alien_nav',{skin:'#d8c878',hat:'brim',hatC:'#5a4868',hatC2:'#e8b848',top:'suit',topC:'#6a5088',tieC:'#f0c040',innerC:'#f8f0e8',bottomC:'#4a3a68',shoes:'#2a2438',boots:false,extra:[['bag','#a87848']],build:'tall',backdrop:['#9a80b8','plain'],pose:'hip'});
AL('ch12_hist','alien_cmd',{skin:'#a8b0a8',hat:'beret',hatC:'#4a5a78',hatC2:'#38445c',beard:'long',beardC:'#e8e4e0',top:'robe',topC:'#7a5a48',topC2:'#d8c090',beltC:'#c89848',bottomC:'#5a4438',shoes:'#4a3430',boots:false,build:'old',eyes:'aliensleepy',backdrop:['#a89878','plain'],pose:'cane'});
AL('ch12_urn','alien_eng',{skin:'#e0a8b8',hat:'mushroom',hatC:'#f0e8d8',hatC2:'#e8a0b0',hatC3:'#f8f0e8',top:'apron',topC:'#f8f4ec',topC2:'#58a0a0',bottomC:'#6a5878',shoes:'#5a4a58',boots:false,extra:[],brow:undefined,build:'round',eyes:'alienhappy',backdrop:['#e8b8a0','dots'],pose:'hip'});
AL('ch12_shop','alien_cmd',{skin:'#98c0c8',hat:'visor',hatC:'#d85868',hatC2:'#a83c50',top:'vest',topC:'#d8a040',innerC:'#f8f0e0',sleeveC:'#f8f0e0',bottomC:'#5a5068',shoes:'#3a3440',boots:false,backdrop:['#d8b878','stripes'],pose:'soft'});
AL('ch12_late','clerk',{skin:'#b0a8c8',hatC:'#6878b8',hatC2:'#48548c',topC:'#5a6a58',build:'tall',backdrop:['#8890b0','letters']});
AL('ch12_a','clerk',{skin:'#d0b890',hatC:'#48b070',topC:'#4a7a68',build:'slim',eyes:'alien'});
AL('ch12_b','clerk',{skin:'#a8b8a0',hatC:'#e0a038',hatC2:'#a87020',topC:'#8a5a40',build:'round'});
AL('ch12_c','clerk',{skin:'#c0a0b0',hatC:'#5890d0',hatC2:'#3868a0',topC:'#4a5888',build:'old',eyes:'aliensleepy',beard:'stache',beardC:'#d8d4d0'});
AL('ch12_perf','alien_cmd',{skin:'#e8c0c8',hat:'visor',hatC:'#e06880',hatC2:'#b04860',top:'dress',topC:'#8060a8',topC2:'#f8e0f0',innerC:'#f8e0f0',bottomC:'#8060a8',shoes:'#4a3860',boots:false,build:'slim',eyes:'alien',eyesWide:true,backdrop:['#c8a0d0','letters'],pose:'shrug'});
AL('ch12_heft','alien_eng',{skin:'#98a890',hat:'courier',hatC:'#5a4838',hatC2:'#e8b848',top:'uniform',topC:'#7a5c44',topC2:'#e8b848',beltC:'#3a2c28',bottomC:'#5a4838',shoes:'#2c2428',extra:[],brow:undefined,eyes:'aliensleepy',build:'wide',backdrop:['#b89870','letters'],pose:'arms'});
AL('ch12_squint','alien_cmd',{skin:'#b8b878',hat:'courier',hatC:'#8a3848',hatC2:'#f0d070',top:'uniform',topC:'#8a3848',topC2:'#f0d070',beltC:'#3a2430',bottomC:'#4a3440',shoes:'#2a2028',build:'tall',eyes:'aliensleepy',backdrop:['#b07078','hazard'],pose:'clasp'});
AL('ch12_slot','alien_nav',{skin:'#98b8a8',hat:'capback',hatC:'#48506c',hatC2:'#f0b040',top:'vest',topC:'#f08838',innerC:'#c8d0dc',sleeveC:'#c8d0dc',bottomC:'#48506c',shoes:'#2c2c3c',extra:[['headset']],build:'slim',backdrop:['#7888a0','hazard'],pose:'clasp'});
AL('ch12_ret','alien_cmd',{skin:'#a8a8b0',hat:'courier',hatC:'#50505c',hatC2:'#d04048',top:'coat',topC:'#5c5c68',topC2:'#d04048',innerC:'#d8d8dc',coatOpen:false,bottomC:'#44444e',shoes:'#26262e',build:'tall',eyes:'aliensleepy',backdrop:['#8c8c98','plain'],pose:'clasp'});
AL('ch12_round','alien_cmd',{skin:'#b0b4a0',hat:'courier',hatC:'#7a6a50',hatC2:'#d8b060',beard:'long',beardC:'#d8d4cc',top:'coat',topC:'#7a6a50',topC2:'#d8b060',innerC:'#d8ccb0',coatOpen:false,bottomC:'#5a4c3c',shoes:'#3a3028',build:'old',eyes:'aliensleepy',extra:[['bag','#8a6844']],backdrop:['#68587c','letters'],pose:'cane'});
// ── rooms with their own colours ────────────────────────────
const tone=(id,from,o)=>{THEMES[id]=Object.assign({},THEMES[from],o);delete THEMES[id]._r;};
tone('ch12_hall','depot',{floor:'#d8c09c',floor2:'#a8c0ac',rug:'#a83c4c',wall:['#e8d4a8','#98704c']});
tone('ch12_sort','depot',{floor:'#b8a488',floor2:'#e0b84c',metal:'#8894a4',rug:'#3c5468',wall:['#9cb4b0','#4c6468']});
tone('ch12_dead','depot',{floor:'#6c6490',floor2:'#58507c',rug:'#8c5c7c',wall:['#6c6490','#3c3460'],scatter:0});
// ── small helpers ───────────────────────────────────────────
const K=window.WEIRD_KIT,{TAU,thing,shade,done,halo,dim,twinkle,drum,box,plate,tint,TINY,BOLD,txtW,txt,scrawl,badge,cloth,WOOD,DARKWOOD,IRON,BRASS,STONE,PAPER_R,NAVY,GOLD,MINT,mix}=K;
const _art=new Map(),art=(k,w,h,fn)=>{let c=_art.get(k);if(!c)_art.set(k,c=pxCanvas(w,h,fn));return c;};
const Q=id=>G.quest===id,R=id=>questReached(id),P=id=>questPast(id),step=(a,b)=>R(a)&&!P(b);
const OAK=['#4c2c28','#6c4030','#94603c','#b88050','#e0b478'],GREEN=['#123c38','#1c5c50','#2c7c68','#48a084','#88d0a8'],INK='#4a3a48',RED=['#5c1828','#8c2838','#c04048','#e87868','#ffc0a8'];
const launch=()=>step('c12','c12_blue'),over=()=>flag('gameDone');
/** A letter, read by itself in the dark. */
/** Jesse's letters are paper: an envelope first, then what was in it. */
const card=(text,o={})=>{const p=Dialog.say(null,text,{style:o.env?'envelope':'letter',auto:text?0:70}),a=Dialog.active;if(a){a.above=o.above||[];a.ring=o.ring;}return p;};
{const draw=Dialog.draw;Dialog.draw=function(){const a=this.active;if(!a||(a.style!=='letter'&&a.style!=='envelope'))return draw.call(this);
  const u=ease.out(clamp(a.t/20,0,1)),env=a.style==='envelope',w=GW-16,h=env?232:206,x=8,up=a.above||[],pg=a.pages[a.i]||[''],y=Math.round(lerp(GH,env?92:110,a.i||up.length?1:u));X.fillStyle='rgba(8,8,16,'+(.62*(env?u:1))+')';X.fillRect(0,0,GW,GH);
  X.fillStyle='rgba(8,6,20,.4)';X.fillRect(x+6,y+8,w,h);X.fillStyle=env?'#d8bc88':'#d8ccb0';X.fillRect(x,y,w,h);X.fillStyle=env?'#f0dcb0':'#fdf8ea';X.fillRect(x+2,y+2,w-4,h-6);
  if(env){X.strokeStyle='#dcc290';X.lineWidth=2;X.beginPath();X.moveTo(x+4,y+4);X.lineTo(x+w/2,y+100);X.lineTo(x+w-4,y+4);X.stroke();
    const sx=x+w-86,sy=y+18;X.fillStyle='#fffaf0';X.fillRect(sx,sy,64,72);for(let i=0;i<8;i++){X.fillStyle='#f0dcb0';X.fillRect(sx+2+i*8,sy-2,4,4);X.fillRect(sx+2+i*8,sy+70,4,4);}X.fillStyle='#8cc8a8';X.fillRect(sx+6,sy+6,52,60);const im=BugArt.get('pillbug',{frame:0});X.drawImage(im,sx+4,sy+8,56,56);
    X.strokeStyle='rgba(90,70,120,.55)';X.lineWidth=3;for(const r of[22,28]){X.beginPath();X.arc(sx-4,sy+52,r,0,7);X.stroke();}for(let i=0;i<3;i++){X.beginPath();X.moveTo(sx-86,sy+42+i*10);X.lineTo(sx-34,sy+42+i*10);X.stroke();}
    this.rich(pg,x+18,y+h-54,Math.floor(a.n),a.t);}
  else{X.fillStyle='#c8dcec';for(let i=0;i<6;i++)X.fillRect(x+10,y+46+i*26,w-20,1);X.fillStyle='#f0b8b0';X.fillRect(x+13,y+2,1,h-6);X.fillStyle='rgba(120,90,60,.10)';X.fillRect(x+2,y+(h>>1),w-4,2);X.fillRect(x+(w>>1),y+2,2,h-6);if(a.ring){X.strokeStyle='rgba(140,84,40,.34)';X.lineWidth=5;X.beginPath();X.arc(x+w-92,y+142,42,.3,6.1);X.stroke();X.strokeStyle='rgba(140,84,40,.2)';X.lineWidth=2;X.beginPath();X.arc(x+w-91,y+143,37,0,7);X.stroke();}
    if(up.length)this.rich(up,x+18,y+40,1e4,a.t);this.rich(pg,x+18,y+40+up.length*26,Math.floor(a.n),a.t);}
  if(a.n>=this.len(a)&&!a.auto){const b=Math.sin(a.t*.16)*2,X0=x+w-26,Y0=y+h-22+b;X.fillStyle='#e8483c';X.beginPath();X.moveTo(X0-7,Y0);X.lineTo(X0+7,Y0);X.lineTo(X0,Y0+9);X.fill();}};}
const J=()=>G.companion==='jesse';
// ── art for this chapter ────────────────────────────────────
const env=(p,x,y,w,h,c='#fff4dc',l='#b89c88',s='#d84c48')=>{p.rect(x,y,w,h,l);p.rect(x,y,w-1,h-1,c);p.line(x,y,x+(w>>1),y+(h*.55|0),l);p.line(x+w-1,y,x+(w>>1),y+(h*.55|0),l);if(s)p.rect(x+w-4,y+1,2,2,s);};
const parcel=(p,x,y,w,d,h,c,r)=>{box(p,x,y,w,d,h,ramp(c));if(r){p.rect(x+(w>>1)-1,y,3,d+h,r);p.rect(x,y+d+(h>>1),w,1,r);p.rect(x+(w>>1)-1,y,1,d+h,'#ffffff60');}};
// NOW SERVING. o.n is the number. It has had very little wear.
thing('ch12_board',{w:7,h:1,solid:false,size:[118,70],frames:6,fps:3,light:{x:56,y:-34,r:70,c:'#ff9868',a:.7},paint(p,o){
    for(const x of[22,94]){p.rect(x,0,2,10,IRON[1]);p.rect(x,0,1,10,IRON[3]);}
    p.rect(3,8,112,56,OAK[1]);p.rect(3,8,112,3,OAK[4]);p.rect(3,11,112,2,OAK[2]);p.rect(3,61,112,3,OAK[0]);p.rect(3,8,3,56,OAK[3]);p.rect(112,8,3,56,OAK[0]);
    p.rect(7,13,104,14,GREEN[2]);p.rect(7,13,104,1,GREEN[4]);p.rect(7,26,104,1,GREEN[0]);txt(p,'NOW SERVING',59,16,'#fff0b0',BOLD);badge(p,18,20,9,'#fff0b0',GREEN[1]);badge(p,100,20,9,'#fff0b0',GREEN[1]);
    p.rect(7,28,104,32,'#1c1424');p.rect(7,28,104,1,'#0c0814');for(let y=30;y<59;y+=2)p.rect(9,y,100,1,'#241a30');
    const s=String(o.n===undefined?7:o.n);if(s.length<5){for(const[a,b,c]of[[-1,0,'#a02c30'],[1,0,'#a02c30'],[0,-1,'#a02c30'],[0,1,'#a02c30'],[0,0,'#ff8850']])txt(p,s,59+a,33+b,c,BOLD,.5,3);}else{txt(p,s,60,41,'#a02c30',BOLD,.5,1);txt(p,s,59,40,'#ffa060',BOLD,.5,1);}
    p.outline('auto',{k:.42});p.behind=true;p.rect(6,65,110,3,'#1c164040');p.behind=false;},
  live(p,o,f){p.clip();for(let i=0;i<9;i++){const on=(i+f)%3===0;p.rect(11+i*12,62,2,1,on?'#fff4c0':'#a86c38');}if(f===4)p.rect(8,29+(f*5)%28,102,1,'#ffffff18');p.unclip();}});
// The doorman, dry. Water bears roll up into a barrel and wait. Some of them wait very well.
thing('ch12_tun',{w:1,h:1,size:[26,40],paint(p){const r=ramp('#b08860'),w=WOOD;
    for(const x of[6,18])p.rect(x,28,2,10,w[1]);p.rect(6,28,1,10,w[3]);p.rect(5,34,16,1,w[1]);p.rect(3,25,20,3,w[3]);p.rect(3,25,20,1,w[4]);p.rect(3,28,20,1,w[0]);
    p.ball(12.5,18,7.4,8,r);p.clip();for(const y of[12,15,18,21,24])for(let x=4;x<22;x++){const q=y+Math.round(Math.sin(x*.5)*.6+((x-12)*(x-12))/40);p.set(x,q,r[1]);p.set(x,q+1,r[3]);}p.unclip();for(const[x,y]of[[7,24],[11,25],[15,25],[18,23]])p.ell(x,y,1.6,1.4,r[1]);
    p.rect(8,15,3,1,r[0]);p.rect(14,15,3,1,r[0]);p.outline('auto',{k:.42});
    p.rect(6,8,13,3,NAVY[2]);p.rect(8,4,9,5,NAVY[2]);p.rect(8,4,9,1,NAVY[4]);p.rect(8,7,9,1,GOLD[2]);p.rect(5,10,15,1,NAVY[0]);p.set(12,5,GOLD[4]);done(p,12.5,38,9,2,.42);}});
// Ice from before there was anybody to put it in a drink.
thing('ch12_ice',{w:2,h:1,size:[42,38],frames:6,fps:3,light:{x:16,y:-10,r:46,c:'#90e8ff',a:.95},paint(p,o){const r=['#2c5890','#4890c8','#88d0f0','#c8f4ff','#ffffff'];
    const sh=(x,y,w,h,t)=>{p.poly([[x-w,y],[x-w*.7+t,y-h*.7],[x+t,y-h],[x+w*.8+t,y-h*.62],[x+w,y]],r[2]);p.poly([[x-w,y],[x-w*.7+t,y-h*.7],[x+t,y-h],[x-w*.1,y]],r[3]);p.poly([[x+w*.3,y],[x+w*.8+t,y-h*.62],[x+w,y]],r[1]);p.line(x+t,y-h,x-w*.1,y,r[4]);};
    if(!o.cut)sh(28,32,8,26,2);sh(12,32,8,20,-2);sh(20,34,7,14,1);sh(33,35,5,9,2);sh(6,35,4,7,-1);p.ell(20,35,19,2.4,r[1]);p.ell(19,34.4,17,1.4,r[3]);done(p,20,35,20,2.4,.42);},
  live(p,o,f){twinkle(p,[11,27,19,33,8,30][f],[14,10,22,27,29,16][f],f%2?2:1);}});
// The Moon's own postbox. Last collection: see plaque.
thing('ch12_moonbox',{w:1,h:1,size:[24,44],paint(p){const r=ramp('#4878c0');p.rect(3,36,18,6,r[0]);p.rect(3,36,18,1,r[1]);drum(p,11.5,12,36,8,2.4,r);p.ball(11.5,10,9.4,5,r);p.rect(2,12,19,2,r[1]);p.rect(3,12,17,1,r[4]);p.rect(6,16,11,3,'#141030');p.rect(6,19,11,1,r[4]);p.rect(6,22,11,9,'#f8f4e4');p.rect(6,30,11,1,'#b8a898');scrawl(p,7,24,9,3,'#6c6078',2);p.ell(8,8,2.4,1,'#ffffffa0');for(const[x,y]of[[5,33],[18,26],[15,34]])p.ell(x,y,1.6,1,'#c8c8d8');done(p,11.5,42,10,2,.42);}});
thing('ch12_nopark',{w:1,h:1,size:[26,48],paint(p,o){p.rect(12,22,2,23,IRON[2]);p.rect(12,22,1,23,IRON[4]);p.rect(9,44,8,2,IRON[1]);p.ell(12.5,13,11.4,11.4,RED[1]);p.ell(12.2,12.6,11,11,RED[2]);p.ell(12.5,13,8.4,8.4,'#f8f4ec');p.ell(12.5,14.4,6.4,2.2,'#7c88b0');p.ell(12.5,14,6.4,1.5,'#a8b4d4');p.ell(12.5,11.6,3,2.4,'#70c8c0');p.line(6,19,19,7,RED[2],2);p.line(5,18,18,6,RED[3]);
    p.rect(6,29,13,8,'#fbf4e0');p.rect(6,36,13,1,'#b8a488');scrawl(p,8,31,10,2,'#6c5870',2);done(p,12.5,46,7,1.6,.42);}});
// An envelope with a name on it, lying where it fell. It isn't really glowing. It's just the only one you can see.
thing('ch12_letter',{w:1,h:1,solid:false,size:[28,26],frames:8,fps:5,light:{x:8,y:2,r:34,c:'#ffe8a8',a:1},paint(p){p.poly([[4,13],[20,9],[24,19],[8,23]],'#c8a888');p.poly([[4,12],[20,8],[24,18],[8,22]],'#fffaf0');p.line(4,12,15,15,'#d0b098');p.line(20,8,15,15,'#d0b098');p.poly([[18.6,10],[21.4,9.4],[22.2,12],[19.4,12.6]],'#48b0a8');p.line(9,18,14,16.8,'#6c5870');p.line(10,20,17,18.4,'#a090a8');p.outline('auto',{k:.42});halo(p,14,16,13,9,'#ffe8a8',[['30',.8],['18',1]]);},
  live(p,o,f){if(f<5)twinkle(p,[7,21,14,10,19][f],[11,9,6,20,17][f],f%2?1:2,'#ffffff','#ffe8a8');}});
// Shelves of what never got there. Three bays.
thing('ch12_shelf',{w:3,h:1,variants:3,size:[54,82],paint(p,o,s){const O=['#2c2444','#443860','#645484','#8878a8','#b0a0cc'];
    p.rect(2,3,50,76,O[1]);p.rect(4,5,46,72,'#1c1630');for(const y of[24,43,62,77]){p.rect(2,y,50,3,O[2]);p.rect(2,y,50,1,O[4]);p.rect(2,y+2,50,1,O[0]);}p.rect(0,0,54,4,O[2]);p.rect(0,0,54,1,O[4]);p.rect(2,4,2,75,O[3]);p.rect(50,4,2,75,O[0]);
    const C=['#b08870','#8c90b8','#c8a898','#a8788c','#7c9c98','#d8c8b0'];for(let j=0;j<4;j++){let x=5,i=0;const base=[24,43,62,77][j];while(x<47){const h=hash2(i,j,s+3),k=hash2(j,i,s+9);if(h<.16&&!(s===2&&j===1)){x+=5;i++;continue;}const w=6+Math.floor(k*9),t=5+Math.floor(h*9);if(x+w>49)break;if(s===2&&j===1&&x>14&&x<34){x=35;i++;continue;}
        if(h>.8){env(p,x,base-7,Math.min(w+2,11),7,'#e8dcd0','#9c8c9c','#a86478');}else parcel(p,x,base-t,w,2,t-2,C[(i+j*2+s)%6],k>.5?['#e8dcc8','#a84c5c','#5878a8'][i%3]:null);x+=w+1;i++;}}
    if(s===2){p.rect(16,40,17,2,'#7090b0');p.rect(17,41,15,1,'#a8c8e0');for(const x of[18,24,30])p.rect(x,43,1,4,'#7090b0');p.rect(18,46,14,6,'#e8dcc0');txt(p,'2-2',25,47,'#5c4868');}
    if(s===1){p.ell(26,2,1,1,'#fff');}done(p,27,78,26,3,.42);}});
// A desk wound up in red tape. o.tied
thing('ch12_formdesk',{w:3,h:1,counter:true,size:[54,52],oy:5,paint(p,o){const c=o.c||'#48a084',r=ramp(c);p.rect(3,30,48,19,OAK[2]);p.rect(3,30,48,1,OAK[4]);for(const x of[6,30]){p.rect(x,33,18,6,OAK[1]);p.rect(x+1,34,16,4,OAK[3]);p.rect(x+7,36,4,1,BRASS[3]);p.rect(x,41,18,6,OAK[1]);p.rect(x+1,42,16,4,OAK[3]);p.rect(x+7,44,4,1,BRASS[3]);}p.rect(1,24,52,7,OAK[3]);p.rect(1,24,52,1,OAK[4]);p.rect(1,30,52,1,OAK[0]);
    // forms, forms, and a letter on a stand. There is a gap in the middle to see out of.
    for(let i=0;i<9;i++){const x=2+(i%2),y=23-i*2;p.rect(x,y,13,2,i%3===2?'#c8e0f0':'#fbf4e0');p.rect(x,y+1,13,1,'#b8a8a0');}
    p.rect(45,14,2,11,BRASS[2]);p.rect(39,4,14,12,r[1]);p.rect(39,4,13,11,r[2]);p.rect(39,4,13,1,r[4]);txt(p,o.l||'A',46,6,'#fffbe8',BOLD);for(let i=0;i<2;i++){p.rect(36-(i%2),23-i*2,10,2,i%2?'#f8d0c8':'#fbf4e0');p.rect(36-(i%2),24-i*2,10,1,'#b8a8a0');}
    p.rect(20,21,6,3,RED[2]);p.rect(20,21,6,1,RED[4]);p.outline('auto',{k:.42});
    if(o.tied){const q=new Px(p.w,p.h),t=[[1,27,52,34],[2,45,51,29],[0,38,53,41],[9,24,18,50],[44,24,34,50],[28,24,31,49]];for(const[a,b,x,y]of t){q.line(a,b+1,x,y+1,RED[1],3);q.line(a,b,x,y,RED[2],3);q.line(a,b-1,x,y-1,RED[4]);}q.ell(27,36,4,3,RED[2]);q.ell(26,35,2,1.4,RED[4]);q.outline('auto',{k:.42});p.stamp(q,0,0);}
    shade(p,27,49,26,2.6);}});
// The scales. You stand on them.
thing('ch12_scales',{w:3,h:2,solid:['.#.','...'],size:[56,86],frames:4,fps:3,paint(p){p.rect(6,66,44,10,IRON[3]);p.rect(6,66,44,1,IRON[4]);p.rect(8,68,40,6,'#8c94a8');for(let i=0;i<8;i++)p.rect(10+i*5,69,2,4,i%2?'#e0b84c':'#4c4858');p.rect(6,76,44,5,IRON[1]);p.rect(6,76,44,1,IRON[2]);
    p.rect(24,30,8,38,IRON[2]);p.rect(24,30,2,38,IRON[4]);p.rect(31,30,1,38,IRON[0]);p.ell(28,20,17.4,17.4,BRASS[1]);p.ell(27.6,19.6,17,17,BRASS[3]);p.ell(28,20,14.6,14.6,'#d8c098');p.ell(28.4,20.6,14,14,'#fff8e4');for(let i=0;i<11;i++){const a=(-.36+i*.072)*TAU;p.line(28+Math.sin(a)*11,20-Math.cos(a)*11,28+Math.sin(a)*13,20-Math.cos(a)*13,i>7?'#d84840':'#5c4858');}txt(p,'OW',28,27,'#d84840');done(p,28,80,26,3,.42);},
  live(p,o,f){const a=(-.3+[0,.03,.05,.02][f]+(o.on?.5:0))*TAU;p.line(28,20,28+Math.sin(a)*11,20-Math.cos(a)*11,'#d03038');p.ell(28,20,2,2,BRASS[1]);p.set(27,19,BRASS[4]);}});
// A home with a view of the back of somebody's head. Position 12,000,004.
thing('ch12_tent',{w:4,h:2,size:[76,72],frames:4,fps:2,light:{x:26,y:-10,r:34,c:'#ffd890',a:.7},paint(p){const a=ramp('#e07858'),b=ramp('#f4e4c0');
    for(let i=0;i<8;i++){const u=i/8,v=(i+1)/8,X=t=>4+t*54;p.poly([[30+u*4-2,12],[30+v*4-2,12],[X(v),66],[X(u),66]],i%2?b[i>5?1:2]:a[i>5?1:i<2?3:2]);}p.poly([[31,28],[22,66],[41,66]],'#5c3044');p.poly([[31,34],[27,66],[37,66]],'#ffd070');p.poly([[31,28],[22,66],[17,66]],b[4]);p.poly([[31,28],[41,66],[46,66]],b[1]);
    p.rect(30,5,2,9,WOOD[1]);p.poly([[32,5],[41,8],[32,11]],'#48a084');for(let x=5;x<58;x+=6)p.ell(x+2,66,2.6,1.4,a[1]);p.outline('auto',{k:.42});
    // washing, and a letterbox, because you never know
    p.rect(72,24,2,44,WOOD[1]);p.rect(72,24,1,44,WOOD[3]);p.line(38,22,72,28,'#6c5058');for(const[x,y,c,w]of[[47,25,'#70a8d8',7],[57,27,'#f8f0dc',5],[64,28,'#e8a0b0',6]]){p.rect(x,y,w,8,c);p.rect(x+w-1,y,1,8,mix(c,'#4a2850',.3));p.rect(x,y+7,w,1,mix(c,'#4a2850',.3));}
    p.rect(62,52,9,9,RED[2]);p.ell(66.4,52,4.5,3.4,RED[3]);p.rect(64,54,5,1,'#28141c');p.rect(66,61,2,7,IRON[1]);done(p,36,67,36,3,.42);},
  live(p,o,f){p.clip();if(f===2)p.rect(28,48,8,12,'#ffe8b0');p.unclip();}});
// Tea. It has been stewing since the Cambrian.
thing('ch12_urn_t',{w:2,h:1,size:[42,52],frames:6,fps:4,light:{x:14,y:-20,r:26,c:'#ffe0b0',a:.5},paint(p){for(const x of[9,33]){p.ell(x,47,3,3,'#3a3448');p.ell(x,47,1.4,1.4,'#a8a4b8');}p.rect(4,30,34,14,'#58a0a0');p.rect(4,30,34,1,'#a8e0d8');p.rect(4,43,34,1,'#2c6468');for(let i=0;i<4;i++)p.rect(6+i*8,33,6,8,'#78bcb8');p.rect(2,26,38,5,'#f8f0dc');p.rect(2,30,38,1,'#c0a890');for(let i=0;i<10;i++)p.ell(4+i*4,31,2,1.6,'#fff8ec');
    drum(p,14,10,25,7,2,ramp('#b8bccc'));p.ball(14,8,6.6,3.4,ramp('#b8bccc'));p.rect(13,3,3,3,'#3a3448');p.rect(13,20,4,3,BRASS[2]);p.rect(14,23,2,2,BRASS[1]);txt(p,'TEA',14.5,13,'#a83c4c');
    for(const[x,c]of[[25,'#e87868'],[31,'#70a8d8'],[36,'#f0c050']]){p.rect(x-2,21,5,5,c);p.rect(x-2,21,5,1,'#8a4a2c');p.set(x+3,23,c);}p.rect(23,17,9,3,'#e0a860');p.rect(23,17,9,1,'#f8d898');done(p,20,48,19,2.4,.42);},
  live(p,o,f){for(let k=0;k<3;k++){const u=(f/6+k/3)%1;p.ell(25+k*5.4+Math.sin(u*6+k)*1.4,19-u*14,1.2+u,1+u,'#ffffff'+(u<.5?'a0':'50'));}}});
// The hole everything unclaimed goes down.
thing('ch12_hatch',{w:4,h:2,flat:true,solid:['.##.','.##.'],size:[70,46],frames:6,fps:3,paint(p,o){p.rect(2,4,66,40,'#4c5464');p.rect(2,4,66,2,'#c0c8d4');p.rect(2,42,66,2,'#2c3040');for(let i=0;i<9;i++){p.poly([[2+i*8,6],[6+i*8,6],[2+i*8,10],[-2+i*8,10]],'#f0c040');p.poly([[2+i*8,38],[6+i*8,38],[2+i*8,42],[-2+i*8,42]],'#f0c040');}
    p.rect(10,11,50,26,'#12101c');p.rect(10,11,50,3,'#000008');for(let i=0;i<5;i++)p.rect(12+i,14+i*4,46-i*2,1,['#2c2848','#242040','#1c1834','#161228','#120e20'][i]);p.rect(10,36,50,2,'#8c94a4');p.rect(8,0,54,8,GREEN[2]);p.rect(8,0,54,1,GREEN[4]);p.rect(8,7,54,1,GREEN[0]);txt(p,'DEAD LETTERS',35,1.6,'#fff0b0',TINY);p.outline('auto',{k:.42});},
  live(p,o,f){for(let k=0;k<3;k++){const u=(f/6+k/3)%1;env(p,16+k*13+(u*5|0),14+(u*15|0),Math.round(9-u*5),Math.round(6-u*3),mix('#fff4dc','#12101c',u*.85),mix('#b89c88','#12101c',u*.85),null);}}});
// The sorting engine. Nobody has switched it off to see whether it needs to be on.
thing('ch12_engine',{w:6,h:2,size:[106,98],frames:8,fps:8,light:[{x:20,y:-46,r:30,c:'#90ffc8',a:.6},{x:74,y:-40,r:34,c:'#ffb070',a:.7}],paint(p){const h=ramp('#5c8c94');box(p,4,40,98,8,48,h);for(const x of[20,52,84])for(let y=52;y<84;y+=8){p.set(x,y,h[4]);p.set(x+1,y+1,h[0]);}
    p.rect(4,80,98,8,h[1]);for(let i=0;i<13;i++)p.poly([[4+i*8,80],[8+i*8,80],[4+i*8,88],[0+i*8,88]],i<13?'#e8b83c':h[1]);p.clip();p.rect(102,80,4,8,'#00000000');p.unclip();
    // hoppers, pipes, dials
    for(const[x,c]of[[12,'#c04048'],[36,'#e0a838'],[60,'#48a084']]){const r=ramp(c);p.poly([[x,18],[x+20,18],[x+14,40],[x+6,40]],r[2]);p.poly([[x,18],[x+6,18],[x+9,40],[x+6,40]],r[3]);p.poly([[x+16,18],[x+20,18],[x+14,40],[x+12,40]],r[1]);p.rect(x-1,15,22,4,r[3]);p.rect(x-1,15,22,1,r[4]);for(let k=0;k<4;k++)env(p,x+1+k*4,9+((k*5)%4),8,7,k%2?'#f8e8d0':'#e0ecf4');}
    drum(p,92,6,42,7,2,IRON);p.rect(84,24,16,3,BRASS[2]);p.rect(84,24,16,1,BRASS[4]);
    p.rect(10,52,30,22,'#1c2434');p.rect(10,52,30,1,'#0c1018');p.rect(64,52,32,24,h[0]);p.rect(66,54,28,20,'#2a1c20');p.outline('auto',{k:.42});shade(p,53,90,50,4);},
  live(p,o,f){p.clip();for(let i=0;i<5;i++)for(let j=0;j<3;j++){const on=hash2(i,j,(f>>1)+3)>.45;p.rect(13+i*5,55+j*6,3,3,on?['#90ffc8','#ffe080','#ff9080'][(i+j)%3]:'#34405a');}
    const gear=(x,y,r,n,a,c)=>{const g=ramp(c);for(let k=0;k<n;k++){const b=a+k/n*TAU;p.ell(x+Math.cos(b)*r,y+Math.sin(b)*r,1.8,1.8,g[2]);}p.ell(x,y,r,r,g[2]);p.ell(x-.5,y-.5,r-1.4,r-1.4,g[3]);p.ell(x,y,2,2,g[0]);};gear(74,64,6,8,f/8*TAU/8,'#d8a040');gear(86,63,5,7,-f/8*TAU/7+.2,'#a8b0c0');p.unclip();p.rect(48,56,6,14,'#28303c');p.rect(49,57+((f*3)%10),4,3,'#ffb070');}});
// Things people sent, and nobody got.
thing('ch12_invite',{w:2,h:1,size:[60,44],paint(p){p.poly([[2,38],[5,6],[58,4],[56,38]],'#8c7c90');p.poly([[2,37],[5,5],[57,3],[55,37]],'#f4e8d0');for(let i=0;i<12;i++)p.rect(7+i*4,6+(i%2),3,2,['#d86070','#e8b048','#58a090','#6888c0'][i%4]);txt(p,'PARTY!',30,12,'#a83c4c',BOLD);txt(p,'FRIDAY',30,23,INK);txt(p,'BRING A TAIL',30,30,'#7c6884');done(p,29,39,26,2.4,.42);}});
thing('ch12_snowman',{w:2,h:1,size:[40,58],frames:6,fps:3,light:{x:16,y:-22,r:34,c:'#a0e0ff',a:.8},paint(p){const f=ramp('#a8c0d0');p.rect(3,4,34,50,f[1]);p.rect(3,4,34,1,f[4]);p.rect(3,4,2,50,f[3]);p.rect(35,4,2,50,f[0]);p.rect(7,8,26,42,'#183858');p.rect(7,8,26,2,'#0c2440');const s=['#8cb0d0','#b8d4e8','#e4f2fa','#ffffff','#ffffff'];p.ball(20,40,9,8.4,s);p.ball(20,27,7,6.6,s);p.ball(20,17,5,4.8,s);p.rect(15,11,10,2,'#2a2440');p.rect(17,8,6,4,'#2a2440');p.rect(17,10,6,1,'#c04048');p.set(18,16,'#201830');p.set(22,16,'#201830');p.line(20,18,24,18.6,'#f08838');for(const y of[24,28,32])p.set(20,y,'#201830');p.line(13,26,9,21,'#7a5238');p.line(27,26,31,21,'#7a5238');p.clip();p.line(10,46,18,12,'#ffffff50');p.line(12,46,20,12,'#ffffff30');p.unclip();p.rect(8,45,24,7,'#fbf4e0');txt(p,'COLD',20,46,'#3878b8');done(p,20,55,18,2.4,.42);},
  live(p,o,f){for(let i=0;i<5;i++){const y=10+((hash2(i,2)*36+f*6)%36);p.set(9+hash2(i,1)*22,y,'#ffffff');}}});
// He took a ticket when there was still a Jurassic to go home to.
thing('ch12_bones',{w:2,h:1,size:[40,50],paint(p){const B=['#8c7c80','#c0b0a4','#e4d8c0','#f8f0dc','#ffffff'],b=OBJ.bench,sz=typeof b.size==='function'?b.size({}):b.size,seat=new Px(sz[0],sz[1]);b.art(seat,{},0,0);p.stamp(seat,Math.round((40-seat.w)/2),50-seat.h);
    const X=18;p.curve(X-5,34,X-11,36,X-15,30,B[2],2);p.limb([[X,34],[X+8,33],[X+9,42]],1.6,1.2,B);p.limb([[X-3,34],[X+4,35],[X+4,43]],1.6,1.2,B);p.rect(X+8,42,5,2,B[3]);p.rect(X+3,43,5,2,B[3]);p.ball(X-2,33,4,2.6,B);
    p.line(X-1,31,X,16,B[2],2);for(let i=0;i<4;i++){p.curve(X,18+i*3,X+7,18+i*3,X+4,21+i*3,B[3]);p.curve(X-1,18+i*3,X-5,19+i*3,X-3,21+i*3,B[1]);}
    p.limb([[X+2,19],[X+7,24],[X+11,21]],1,.8,B);p.rect(X+10,12,8,10,'#fff8e4');p.rect(X+10,12,8,2,'#d84c48');txt(p,'8',X+14.5,15.4,'#a83c4c');
    p.ball(X+1,8,5.6,4.8,B);p.rect(X+3,6,10,5,B[3]);p.rect(X+3,6,10,1,B[4]);p.rect(X+1,13,10,2,B[2]);p.rect(X+4,11,9,1,B[1]);for(let i=0;i<4;i++)p.set(X+4+i*2,12,B[4]);p.ell(X+2,7,1.8,1.8,'#3a2838');p.set(X+11,7,'#3a2838');done(p,20,47,17,2.4,.42);}});
thing('ch12_bottles',{w:2,h:1,size:[40,30],paint(p){const b=(x,y,c,a)=>{const r=ramp(c);p.limb([[x,y],[x+Math.cos(a)*9,y-Math.sin(a)*9]],3.4,3,r);p.limb([[x+Math.cos(a)*10,y-Math.sin(a)*10],[x+Math.cos(a)*14,y-Math.sin(a)*14]],1.4,1.4,r);p.line(x+1,y,x+Math.cos(a)*7+1,y-Math.sin(a)*7,'#f8ecd0',2);p.set(x+Math.cos(a)*15,y-Math.sin(a)*15,'#b88050');};b(8,24,'#48a084',.3);b(22,25,'#5878b0',1.3);b(30,24,'#a87840',2.3);b(14,26,'#70a8c8',2.8);b(33,26,'#48a084',.9);done(p,20,27,17,2.6,.42);}});
thing('ch12_piano',{w:3,h:1,size:[56,50],paint(p){const r=DARKWOOD;box(p,4,8,48,5,36,r);p.rect(8,15,40,10,r[1]);p.rect(8,15,40,1,r[0]);p.rect(2,27,52,8,r[2]);p.rect(2,27,52,1,r[4]);for(let i=0;i<16;i++){p.rect(4+i*3,28,3,5,'#f8f0e0');p.rect(6+i*3,28,1,5,'#b8a8a8');if(i%7!==2&&i%7!==6)p.rect(6+i*3,28,1,3,'#28203a');}p.rect(28,28,3,5,'#e8a0a0');p.rect(6,35,3,11,r[1]);p.rect(47,35,3,11,r[1]);p.rect(18,1,18,8,'#fbf4e0');p.rect(18,8,18,1,'#b8a488');scrawl(p,20,3,14,2,'#6c5870',2);p.rect(38,5,8,5,'#fbf4e0');p.rect(42,5,2,2,'#c04048');done(p,28,46,26,3,.42);}});
// ── the customers: drawn, because nobody makes a hat that fits ─
thing('ch12_orb_o',{w:1,h:1,size:[34,52],frames:8,fps:5,light:{x:8,y:-22,r:30,c:'#ffb0f0',a:.7},paint(p){},live(p,o,f){const b=Math.round(Math.sin(f/8*TAU)*1.4);
    // hover dish, handbag, bowl of rather excited gas, hat
    p.ell(16.5,44,9,3,IRON[1]);p.ell(16.5,43,9,2.4,IRON[3]);p.ell(16.5,46+(f%2),5,1.6,'#90e8ff');p.ell(16.5,28+b,12.4,12.4,'#8890c0');p.ell(16.5,28+b,11.6,11.6,'#301c50');
    p.clip();for(let i=0;i<9;i++){const a=i*2.1+f/8*TAU*(i%2?1:-1),d=3+(i%4)*2;p.ell(16.5+Math.cos(a)*d,28+b+Math.sin(a*1.3)*d,4.4-(i%3),3.4,['#a83c98','#e868c0','#ff9ce0','#b060e0','#ffd0f0'][i%5]);}p.unclip();
    p.rect(12,26+b,3,3,'#fff');p.rect(19,26+b,3,3,'#fff');p.rect(13,27+b,2,2,'#281440');p.rect(20,27+b,2,2,'#281440');if(f===6){p.rect(12,26+b,3,3,'#e868c0');p.rect(19,26+b,3,3,'#e868c0');}p.rect(15,33+b,4,1,'#581c50');
    p.line(8,22+b,12,19+b,'#ffffff');p.line(7,25+b,8,22+b,'#ffffff');p.ell(16.5,17+b,11,2.6,'#5868a8');p.ell(16.5,16+b,10,2,'#7c90d0');p.ball(16.5,12.4+b,6,4.6,ramp('#7088c8'));p.rect(11,14+b,12,2,'#f0c040');p.ell(23,9+b,2,4,'#f8f0e0');p.ell(25,7+b,1.4,3,'#e8a0b0');
    p.rect(26,36+b,7,6,'#c04858');p.rect(26,36+b,7,1,'#f08890');p.line(27,36+b,29,31+b,'#7c2838');p.line(32,36+b,30,31+b,'#7c2838');p.outline('auto',{k:.42});p.behind=true;p.ell(16.5,49,9,2,'#1410324a');p.behind=false;}});
thing('ch12_tall_o',{w:1,h:1,size:[34,74],frames:8,fps:3,paint(p){},live(p,o,f){const r=ramp('#88b858'),b=f===3||f===4?1:0;p.limb([[12,66],[13,50]],2.6,3,r);p.limb([[21,66],[20,50]],2.6,3,r);p.rect(8,65,7,3,'#4a3448');p.rect(19,65,7,3,'#4a3448');
    p.poly([[8,54],[10,32],[23,32],[26,54]],'#50689c');p.poly([[8,54],[10,32],[14,32],[13,54]],'#7890c4');p.poly([[21,32],[23,32],[26,54],[22,54]],'#38486c');p.rect(16,34,1,19,'#f0c860');p.limb([[16.5,34],[16,24+b],[16.5,18+b]],2.4,2.2,r);p.ball(16.5,12+b,9,6.6,r);
    for(const[x,y]of[[11,11],[16.5,9],[22,11]]){p.ell(x,y+b,2.8,2.8,'#fff');p.ell(x+(f===6?1:0),y+.4+b,1.2,1.4,'#241a30');}if(f===7)for(const[x,y]of[[11,11],[16.5,9],[22,11]])p.ell(x,y+b,2.8,2.8,r[3]);p.rect(13,16+b,7,1,r[0]);p.limb([[10,35],[5,44],[7,50]],2,1.6,r);p.limb([[23,35],[28,42],[27,48]],2,1.6,r);p.rect(3,49,8,6,'#fbf4e0');p.rect(3,54,8,1,'#b8a488');txt(p,'8',7,49,'#c04048');
    p.line(27,26,27,66,WOOD[1]);p.poly([[24,28],[30,28],[28,46],[26,46]],'#a83c4c');p.outline('auto',{k:.42});p.behind=true;p.ell(17,69,11,2.4,'#1410324a');p.behind=false;}});
thing('ch12_cube_o',{w:1,h:1,size:[34,40],frames:8,fps:6,paint(p){},live(p,o,f){const k=Math.sin(f/8*TAU),h=Math.round(20+k*1.4),y=35-h,x=6-(k<-.4?1:0),w=21+(k<-.4?2:0),r=ramp(o.c||'#50c8b0');p.rect(x,y,w,h,r[2]);p.rect(x+1,y-3,w-2,4,r[3]);p.rect(x+1,y-3,w-2,1,r[4]);p.rect(x,y,2,h,r[3]);p.rect(x+w-3,y,3,h,r[1]);p.rect(x,y+h-2,w,2,r[1]);
    // things it has absorbed while waiting
    p.ell(x+15,y+13,2.4,2.4,r[1]);p.rect(x+4,y+13,6,4,'#fff4dc');p.rect(x+4,y+13,6,1,r[4]);p.ring(x+16,y+14,2,2,'#f0c040',1);p.rect(x+5,y+6,3,3,'#fff');p.rect(x+13,y+6,3,3,'#fff');p.rect(x+6,y+7,2,2,'#183038');p.rect(x+14,y+7,2,2,'#183038');p.rect(x+8,y+11,5,1,r[0]);p.line(x+3,y+2,x+7,y+2,'#fff');
    const hy=y-9;p.rect(x+4,hy+5,13,2,'#3a2c48');p.rect(x+6,hy,9,6,'#3a2c48');p.rect(x+6,hy+3,9,1,'#e87868');p.rect(x+6,hy,2,5,'#5c4c74');p.outline('auto',{k:.42});p.behind=true;p.ell(16.5,36,13,2.6,'#1410324a');p.behind=false;}});
// One normal customer. Tall. In a coat. Leave it.
thing('ch12_coat_o',{w:1,h:1,size:[34,58],frames:8,fps:4,paint(p){},live(p,o,f){const c=ramp('#c0a070'),s=[['#90b8a0',46,1],['#d8a8b8',34,0],['#a0a8d8',12,1]],w=[0,0,1,1,0,0,-1,-1][f];p.poly([[8,52],[9,22],[24,22],[26,52]],c[2]);p.poly([[8,52],[9,22],[13,22],[13,52]],c[3]);p.poly([[21,22],[24,22],[26,52],[21,52]],c[1]);p.line(17,24,17,51,c[0]);
    p.ell(17,35,3.6,2.6,'#241a30');p.rect(15,34+(f===5?1:0),2,f===5?1:2,'#f8f8ff');p.rect(18,34+(f===5?1:0),2,f===5?1:2,'#f8f8ff');p.ell(16.6,47,3.4,2.2,'#241a30');p.rect(15,46+(f===1?1:0),2,f===1?1:2,'#f8f8ff');p.rect(18,46+(f===1?1:0),2,f===1?1:2,'#f8f8ff');
    p.poly([[9,22],[17,26],[24,22],[22,20],[11,20]],c[1]);p.ball(16.5+w,14,6.4,6,ramp('#a4bc9c'));p.ell(13.6+w,14,2,2.6,'#1a1830');p.ell(19.6+w,14,2,2.6,'#1a1830');p.set(13+w,13,'#fff');p.set(19+w,13,'#fff');p.rect(15+w,18,4,1,'#5c7058');p.rect(8+w,9,18,2,'#5a4438');p.rect(11+w,4,12,6,'#5a4438');p.rect(11+w,7,12,1,'#c84c58');p.rect(11+w,4,2,4,'#7c6450');
    for(const x of[9,20]){p.ell(x+2,53,3.6,2,'#38283c');}p.limb([[9,26],[5,36+w]],2,2,c);p.limb([[24,26],[28,36-w]],2,2,c);p.outline('auto',{k:.42});p.behind=true;p.ell(17,54,11,2.2,'#1410324a');p.behind=false;}});
thing('ch12_potty',{w:1,h:1,size:[28,46],frames:6,fps:3,paint(p){},live(p,o,f){const r=ramp('#58a858'),t=ramp('#c87850'),w=[0,0,1,1,0,-1][f];p.poly([[6,30],[21,30],[19,42],[8,42]],t[2]);p.poly([[6,30],[10,30],[11,42],[8,42]],t[3]);p.rect(5,27,17,4,t[3]);p.rect(5,27,17,1,t[4]);p.rect(5,30,17,1,t[0]);p.limb([[13.5,28],[13.5+w,14]],6,6,r);for(let i=0;i<9;i++)p.set(9+(i*5)%10+w,12+i*2,'#f8f8d0');p.limb([[8,22],[4,20],[4,15]],2,1.8,r);p.limb([[19,24],[23,22],[23,18]],2,1.8,r);p.rect(10+w,14,2,3,'#fff');p.rect(15+w,14,2,3,'#fff');p.set(11+w,15,'#201830');p.set(16+w,15,'#201830');p.rect(12+w,19,4,1,r[0]);p.ell(13.5+w,7,4,2.4,'#f088a8');p.ell(13.5+w,6,2.4,1.6,'#ffc8d8');p.outline('auto',{k:.42});p.behind=true;p.ell(13.5,42,9,2,'#1410324a');p.behind=false;}});
/** You, posted. */
const boxPic=()=>art('you',34,32,p=>{const r=ramp('#d09c68');p.ell(12,28,3.6,2,'#38405c');p.ell(21,28,3.6,2,'#38405c');box(p,3,3,28,8,16,r);p.rect(15,3,4,24,'#f4e0b8');p.rect(15,3,1,24,'#fff8e4');for(const x of[7,11,23,27])p.ell(x,15,1,1,'#3a2030');p.rect(6,18,8,6,'#fbf4e0');scrawl(p,7,20,7,2,INK,2);p.rect(21,18,8,6,RED[2]);p.rect(22,19,6,4,'#fff');p.rect(23,20,4,2,RED[2]);p.poly([[3,11],[31,11],[31,12],[3,12]],r[1]);p.outline('auto',{k:.42});});
thing('ch12_gang',{w:2,h:2,flat:true,solid:false,size:[32,34],paint(p){for(let i=0;i<4;i++){const x=i*8;p.rect(x,2,7,28,WOOD[2]);p.rect(x,2,7,1,WOOD[4]);p.rect(x,3,1,27,WOOD[3]);p.rect(x+6,3,1,27,WOOD[1]);p.rect(x+7,2,1,28,'#4a3040');p.set(x+3,5,WOOD[0]);p.set(x+3,27,WOOD[0]);p.rect(x+2,9+(i*7)%13,3,1,WOOD[1]);}p.rect(0,30,32,3,WOOD[0]);p.rect(0,30,32,1,WOOD[1]);}});
thing('ch12_chairs',{w:1,h:1,size:[24,34],paint(p){const m=IRON;p.line(5,14,8,31,m[1],2);p.line(18,14,15,31,m[1],2);p.line(6,31,17,20,m[2]);p.line(17,31,6,20,m[2]);p.rect(5,4,14,9,ramp('#d86050')[2]);p.rect(5,4,14,1,ramp('#d86050')[4]);p.rect(5,12,14,1,ramp('#d86050')[1]);p.rect(4,19,16,4,ramp('#d86050')[3]);p.rect(4,22,16,1,ramp('#d86050')[1]);p.rect(6,6,12,6,'#fbf4e0');txt(p,'17',12,6.4,'#5c4858');done(p,12,31,9,2,.42);}});
// The stamp counter: everything you can lick.
thing('ch12_philately',{w:3,h:1,counter:true,size:[56,66],light:{x:24,y:-34,r:30,c:'#ffe0b0',a:.5},paint(p){for(const x of[4,49]){p.rect(x,12,3,50,WOOD[1]);p.rect(x,12,1,50,WOOD[3]);}for(let i=0;i<7;i++){const r=i%2?ramp('#f8ecd8'):ramp('#8060a8');p.poly([[2+i*7.6,12],[9.6+i*7.6,12],[10+i*7.6,22],[1.6+i*7.6,22]],r[2]);p.rect(2+i*7.6,12,7,1,r[4]);p.ell(5.6+i*7.6,22,3.6,3,r[i%2?2:1]);}p.rect(8,2,40,10,GREEN[2]);p.rect(8,2,40,1,GREEN[4]);p.rect(8,11,40,1,GREEN[0]);txt(p,'STAMPS',28,4.6,'#fff0b0');
    p.rect(2,42,52,20,OAK[2]);p.rect(0,38,56,5,OAK[3]);p.rect(0,38,56,1,OAK[4]);p.rect(0,42,56,1,OAK[0]);const C=['#d85868','#58a0c8','#e0b048','#68a868','#a878b8'];for(let i=0;i<10;i++){const x=5+(i%5)*10,y=45+(i/5|0)*8;p.rect(x,y,8,6,'#fffaf0');p.rect(x+1,y+1,6,4,C[(i*3)%5]);p.set(x+3,y+2,'#fff4d0');p.set(x+4,y+3,'#fff4d0');for(let k=0;k<8;k+=2){p.set(x+k,y,OAK[2]);p.set(x+k+1,y+5,OAK[2]);}}
    p.rect(8,33,14,6,'#fbf4e0');p.rect(8,38,14,1,'#b8a488');p.rect(14,33,1,6,'#c8b8a0');for(const[x,c]of[[10,1],[16,2],[19,3]])p.rect(x,35,2,2,C[c]);p.ell(44,36,4,2.4,'#78a8c8');p.ell(44,35,3,1.4,'#c8e8f8');done(p,28,62,27,2.6,.42);}});
// The table in the tea room. It wobbled until somebody found a bit of paper.
thing('ch12_table',{w:2,h:1,size:[38,34],paint(p,o){const r=OAK;p.limb([[9,16],[7,29]],1.4,1.2,r);p.limb([[28,16],[30,28]],1.4,1.2,r);p.limb([[18,16],[18,30]],1.4,1.2,r);if(!o.bare){p.rect(27,28,7,3,'#fffaf0');p.rect(27,30,7,1,'#c8a888');p.rect(29,29,1,1,'#d04048');}p.ell(18.5,14,16,6,r[1]);p.ell(18.5,13,16,5.6,r[3]);p.ell(17,12,12,3.6,r[4]);p.ell(18,12.4,9,2.6,r[3]);p.rect(10,7,5,5,'#58a0a0');p.rect(10,7,5,1,'#5c3428');p.rect(21,8,5,5,'#e87868');p.rect(21,8,5,1,'#5c3428');done(p,18,31,16,2,.42);}});
thing('ch12_pillar',{w:1,h:1,size:[18,72],paint(p){p.rect(3,6,12,60,OAK[2]);p.rect(3,6,3,60,OAK[3]);p.rect(13,6,2,60,OAK[1]);p.rect(8,8,1,56,OAK[1]);p.rect(1,2,16,5,OAK[3]);p.rect(1,2,16,1,OAK[4]);p.rect(1,7,16,1,OAK[0]);p.rect(1,62,16,8,GREEN[1]);p.rect(1,62,16,1,BRASS[3]);p.rect(1,38,16,3,'#f8ecd8');done(p,9,69,9,1.6,.42);}});
// The Long Round's cart: nothing in it has been wrong for ninety million years, except the address.
// ── skies, and one very large shelf ─────────────────────────
const space=(cx,cy,t)=>{X.fillStyle='#070a20';X.fillRect(0,0,VW,VH);for(let i=0;i<110;i++){const d=.03+hash2(i,8)*.1,x=((hash2(i,1)*300-cx*d)%300+300)%300-30,y=((hash2(i,2)*260-cy*d)%260+260)%260-20,tw=(i+(t>>5))%13===0;X.fillStyle=tw?'#ffffff':i%5?'#8098d8':'#f8e0b0';X.globalAlpha=tw?1:.35+hash2(i,3)*.5;X.fillRect(x|0,y|0,i%13?1:2,i%13?1:2);}X.globalAlpha=1;};
/** Home. Everybody is on it. */
const EARTH=r=>art('earth'+r,r*2+24,r*2+24,p=>{const c0=r+12;for(const[a,q]of[['18',10],['30',7],['58',4]])p.ell(c0,c0,r+q,r+q,'#5aa8f0'+a);
    const O=['#122c70','#1c4c9c','#2c74c4','#4c9ce0','#88ccf4'],L=['#1c4838','#2f7448','#58a050','#94c468','#d8e098'],W=['#8494bc','#bccce4','#e8f0fa','#ffffff','#ffffff'];
    for(let y=-r;y<=r;y++)for(let x=-r;x<=r;x++){const d=Math.hypot(x,y)/r;if(d>1)continue;const z=Math.sqrt(1-d*d),u=x/r,v=y/r,li=clamp((-u*.55-v*.45+z*.72),-.2,1),lon=u/(z+.6),lat=v/(z+.6);
      let k=li*4.4+.4+(BAYER[(y&3)*4+(x&3)]-.5)*.8;k=clamp(Math.floor(k),0,4);const land=vnoise(lon*3.1+7,lat*3.1+3,5)*.62+vnoise(lon*8+3,lat*8,8)*.38,cl=vnoise(lon*3.4+20,lat*8+5,6)*.6+vnoise(lon*9,lat*17+9,9)*.4;
      let c=cl>.58?W:land>.53?L:Math.abs(v)>.9?W:O;p.set(c0+x,c0+y,c[k]);}});
/** Pigeonholes, to the horizon. Rows get bigger as they come towards you. */
const shelves=()=>art('horizon',480,300,p=>{
    const sky=['#ffe8b0','#fcd490','#f0b474','#d88c5c','#a8644c'];for(let y=0;y<70;y++)for(let x=0;x<480;x++){const v=y/70*4.2+(BAYER[(y&3)*4+(x&3)]-.5)*.9;p.set(x,y,sky[clamp(4-Math.floor(v),0,4)]);}
    for(let i=0;i<13;i++){const x=i*37+11;p.poly([[x,0],[x+13,0],[x-20,70],[x-44,70]],'#fff4c820');}
    let y=62,cell=2;const rows=[];while(y<300){rows.push([y,cell]);y+=cell*6.2;cell*=1.36;}
    rows.forEach(([y0,c],j)=>{const t=j/(rows.length-1),H=Math.round(c*5.4),far=mix('#b87850','#2c1a30',Math.min(1,t*1.15)),fr=mix('#d89c68','#5c3c3c',Math.min(1,t*1.1)),hi=mix('#ffe0a0','#8c6048',Math.min(1,t*1.1)),dk=mix('#9c5c40','#140c1c',Math.min(1,t*1.2)),bay=Math.round(c*9),gap=Math.max(1,Math.round(c*1.6));
      p.rect(0,y0,480,300-y0,dk);for(let x=-Math.round(hash2(j,4)*bay);x<480;x+=bay+gap){const up=Math.round(hash2(x+j*9,j)*c*2.2);p.rect(x,y0-up,bay,H+up,far);p.rect(x,y0-up,bay,Math.max(1,c*.35),hi);p.rect(x+bay-Math.max(1,c*.3),y0-up,Math.max(1,c*.3),H+up,dk);
        const n=Math.floor(bay/c)-1;for(let b=0;b<Math.ceil((H+up)/c);b++)for(let a=0;a<n;a++){const px=x+c*.5+a*c,py=y0-up+c*.6+b*c,h=hash2(a+x,b+j,3);if(c<3){if(h>.5)p.set(px,py,dk);if(h>.93)p.set(px,py,hi);continue;}p.rect(px,py,c*.8,c*.72,dk);if(h>.3)p.rect(px+c*.1,py+c*(.25+h*.2),c*(.3+h*.3),c*.46,mix(['#f8e8c8','#e0b088','#c8d8e4','#e0a8a0'][(a+b)%4],dk,.25+t*.35));}
        p.rect(x,y0+H,bay,Math.max(1,c*.4),fr);if(hash2(x,j,7)>.7&&c>3){const lx=x+bay*.4;for(let q=0;q<H/2;q++)p.rect(lx,y0+q*2,c*.7,1,hi);p.rect(lx,y0,1,H,hi);p.rect(lx+c*.7,y0,1,H,hi);}}
      if(c>2.4&&c<16){const q=Math.max(1,Math.round(c*.42)),w=Math.max(2,q*1.7);for(let x=(j%2?30:0);x<(j%2?480:452);x+=w){const a=hash2(x|0,j,11);if(a<.06)continue;const h=q*(1.4+a*.9),Y=y0+H+c*.75-h;p.rect(x,Y+q,q,h,['#3c4468','#6c3c50','#3c5c58','#6c5438','#54406c'][(a*50|0)%5]);p.rect(x,Y,q,q,['#8cc098','#a8a0d8','#e0b0a0','#88c0c8','#e0c880'][(a*70|0)%5]);}}
      if(c<24)for(let k=0;k<14;k++){const x=hash2(k,j,5)*480;p.set(x,y0+H+c*.5,'#ffe8a8');}});});
const hallSky=(cx,cy,t)=>{const im=shelves(),x=-(((cx*.3)%480)+480)%480,y=-Math.round(clamp(cy*.17,0,300-VH));for(let i=0;i<2;i++)X.drawImage(im,Math.round(x+i*480),y);
    // the post, going over
    for(let i=0;i<16;i++){const lane=i%4,sp=.18+lane*.16,w=520,dir=i%2?1:-1,u=((hash2(i,3)*w+t*sp*dir-cx*(.3+lane*.04))%w+w)%w-20,yy=18+lane*26+hash2(i,5)*14+Math.sin(t*.03+i)*2+y*.4;X.fillStyle=i%3?'#fff4d8':'#d08858';X.fillRect(u|0,yy|0,2+lane,2+(lane>>1));X.fillStyle='#fffaf0';if((t>>3)+i&1)X.fillRect((u|0)-1,(yy|0)-1,1,1),X.fillRect((u|0)+2+lane,(yy|0)-1,1,1);}};
/** Edges of floors that hang in the air: an oak face below, a brass rail to lean on. */
const RAWS={};const isFloor=(id,x,y)=>{const r=RAWS[id]||(RAWS[id]=MAPS[id].rows),c=r[y]&&r[y][x];return !!c&&c!==' ';};
const lip=(id,o)=>{const c=World.cam;for(let y=Math.floor(c.y/16)-2;y<c.y/16+15;y++)for(let x=Math.floor(c.x/16)-1;x<c.x/16+16;x++){if(!isFloor(id,x,y))continue;if(!isFloor(id,x,y+1)){const X0=x*16,Y0=y*16+16;X.fillStyle=o.a;X.fillRect(X0,Y0,16,12);X.fillStyle=o.b;X.fillRect(X0,Y0,16,2);X.fillStyle=o.c;X.fillRect(X0,Y0+9,16,3);X.fillStyle=o.d;X.fillRect(X0+7,Y0+3,2,6);X.fillStyle='#0c081488';X.fillRect(X0,Y0+12,16,5);if(!isFloor(id,x-1,y)){X.fillStyle=o.b;X.fillRect(X0,Y0,1,12);}}}};
const rail=(id,o,front)=>{const c=World.cam;for(let y=Math.floor(c.y/16)-1;y<c.y/16+15;y++)for(let x=Math.floor(c.x/16)-1;x<c.x/16+16;x++){if(!isFloor(id,x,y)||(o.skip&&o.skip(x,y)))continue;const X0=x*16,Y0=y*16;
    if(front&&!isFloor(id,x,y+1)){X.fillStyle=o.lo;for(let i=2;i<16;i+=5)X.fillRect(X0+i,Y0+8,1,8);X.fillStyle=o.hi;X.fillRect(X0,Y0+6,16,2);X.fillStyle=o.top;X.fillRect(X0,Y0+6,16,1);if((x&3)===0){X.fillStyle=o.post;X.fillRect(X0+6,Y0+3,4,13);X.fillStyle=o.top;X.fillRect(X0+6,Y0+2,4,2);}}
    if(!front&&!isFloor(id,x,y-1)){X.fillStyle=o.lo;for(let i=2;i<16;i+=5)X.fillRect(X0+i,Y0-6,1,8);X.fillStyle=o.hi;X.fillRect(X0,Y0-8,16,2);X.fillStyle=o.top;X.fillRect(X0,Y0-8,16,1);if((x&3)===0){X.fillStyle=o.post;X.fillRect(X0+6,Y0-11,4,13);X.fillStyle=o.top;X.fillRect(X0+6,Y0-12,4,2);}}
    if(!front){X.fillStyle=o.hi;if(!isFloor(id,x-1,y))X.fillRect(X0,Y0-6,2,18);if(!isFloor(id,x+1,y))X.fillRect(X0+14,Y0-6,2,18);}}};
const near8=(id,x,y)=>{const o=[];for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++)if((i||j)&&isFloor(id,x+i,y+j))o.push([i,j]);return o;};
/** Rounds off the ragged tile edge of ground that ends in the sky, and gives it a face of rock to hang over the drop. */
const skirt=(id,C,reach)=>{const m=MAPS[id],W=m.rows[0].length,H=m.rows.length;return art('skirt_'+id,W*16,H*16,p=>{const M=new Uint8Array(W*16*H*16),at=(x,y)=>x>=0&&y>=0&&x<W*16&&y<H*16?M[y*W*16+x]:0;
    for(let y=0;y<H;y++)for(let x=0;x<W;x++){const f=isFloor(id,x,y),n=f?null:near8(id,x,y);if(!f&&!n.length)continue;for(let b=0;b<16;b++)for(let a=0;a<16;a++){const X0=x*16+a,Y0=y*16+b;let e=99;if(!f){let d=99;for(const[i,j]of n){const dx=i<0?a+1:i>0?16-a:0,dy=j<0?b+1:j>0?16-b:0;d=Math.min(d,Math.hypot(dx,dy));}e=reach*(.35+vnoise(X0/11,Y0/11,4)*1.05)-d;if(e<0)continue;}M[Y0*W*16+X0]=f?2:e>3?3:1;}}
    for(let x=0;x<W*16;x++)for(let y=0,run=0;y<H*16;y++){const v=at(x,y);if(v){run=0;if(v===2)continue;const rim=!at(x-1,y)||!at(x+1,y)||!at(x,y-1)||!at(x,y+1);p.set(x,y,rim?C[0]:C[1]);if(v===3&&hash2(x,y)>.95)p.set(x,y,C[2]);continue;}
      if(!y||run<0)continue;if(!run&&!at(x,y-1))continue;run++;const deep=9+vnoise(x/6,2,9)*13;if(run>deep){run=-1;continue;}const cr=vnoise(x/2.4,y/9,6)>.66;p.set(x,y,run<2?C[2]:cr||run>deep-3?C[4]:run<deep*.45?C[3]:mix(C[3],C[4],.5));}});};
const HALL_LIP={a:'#7c5038',b:'#e8bc78',c:'#4c2c28',d:'#a8744c'},HALL_RAIL={lo:'#8c5c30',hi:'#c88c38',top:'#ffe090',post:'#6c4030'};
// what falls in the dark: post, slowly, for ever. It stops when he's told you.
const FALL={on:true,held:0};
const drift=(cx,cy,t,n,w,al)=>{const tt=FALL.on?t-FALL.held:FALL.at;for(let i=0;i<n;i++){const z=.5+hash2(i,4)*.9,x=((hash2(i,1)*300+Math.sin(tt*.012+i)*14-cx*z*.6)%300+300)%300-30,y=((hash2(i,2)*280+tt*(.16+z*.18)-cy*z*.6)%280+280)%280-30,a=Math.sin(tt*.03+i*2),s=Math.round((3+z*4)*w);X.globalAlpha=al*(.4+z*.45);X.fillStyle=a>0?'#fff4dc':'#b8a8c8';const h=Math.max(1,Math.round(s*.62*Math.abs(a)));X.fillRect(x|0,y|0,s,h);if(h>3){X.fillStyle='#8c7c9c';X.fillRect((x|0)+(s>>1),(y|0)+1,1,1);}}X.globalAlpha=1;};
const abyss=()=>art('abyss',300,300,p=>{const C=['#0c0a1c','#120e28','#1a1436','#241c48'];for(let y=0;y<300;y++)for(let x=0;x<300;x++){const v=vnoise(x/60,y/46,3)*2.6+(BAYER[(y&3)*4+(x&3)]-.5)*.6;p.set(x,y,C[clamp(Math.floor(v),0,3)]);}
    for(let j=0;j<9;j++)for(let i=0;i<5;i++){const x=i*62+(j%2)*28+hash2(i,j)*12,y=j*34+hash2(j,i)*8,w=34,h=24;p.rect(x,y,w,h,'#2c2450');p.rect(x,y,w,1,'#4c4078');for(let b=0;b<3;b++)for(let a=0;a<5;a++){p.rect(x+2+a*6.4,y+3+b*7,5,5,'#100c22');if(hash2(a+i*7,b+j*5)>.45)p.rect(x+3+a*6.4,y+5+b*7,3,3,'#453a6c');}}});
const pit=(cx,cy,t)=>{const im=abyss(),ox=((cx*.4)%300+300)%300,oy=((cy*.4)%300+300)%300;for(let j=0;j<2;j++)for(let i=0;i<2;i++)X.drawImage(im,Math.round(i*300-ox),Math.round(j*300-oy));drift(cx,cy,t,26,.7,.5);};
// ── the main road ───────────────────────────────────────────
const POST=[['c12_l_pip','Pip'],['c12_l_fern','Nurse Fern'],['c12_l_winks','the sleeping CEO'],['c12_l_felix','Dr. Felix'],['c12_l_jesse',"Jesse's mailbox"]];
const nextPost=()=>POST.find(l=>!flag(l[0]))||POST[4],posted=()=>POST.filter(l=>flag(l[0])).length;
/** Which way something is from where you're standing, in one word, so nobody ever points the wrong way. */
const way=(x,y)=>{const p=World.player,dx=x-p.x,dy=y-p.y,a=Math.abs(dx),b=Math.abs(dy);return(b*2>=a?dy<0?'north':'south':'')+(a*2>=b?dx<0?'west':'east':'');};
const NUM=['No','One','Two','Three','Four','Five'];
/** The letters you haven't got yet, and where the people are. What anybody on the green would tell you. */
const postWays=(box="Jesse's mailbox")=>{const l=[['c12_l_pip','Pip',24,25],['c12_l_felix','Dr. Felix',29,27],['c12_l_winks','Cordelia Winks',31,25],['c12_l_fern','Nurse Fern',12,10]].filter(q=>!flag(q[0])).map(([,n,x,y])=>'*'+n+'* is *'+way(x,y)+'*.').join(' ');return l||'Only *'+box+'* is left. It\'s all the way *'+way(58,20)+'*.';};
defQuest('c12',{text:'Launch day! Go look',map:'mosswick',at:'green'});
defQuest('c12_post',{text:()=>posted()===5?'The grass has gone gray, by Jesse\'s house':'Pick up everybody\'s mail ('+posted()+' of 5): '+nextPost()[1],map:'mosswick',at:()=>({c12_l_pip:'ch12_pip',c12_l_felix:'ch12_felix',c12_l_winks:'ch12_winks',c12_l_fern:'ch12_fern',c12_l_jesse:'ch12_box'})[nextPost()[0]]});
defQuest('c12_board',{text:'Go up the ramp, onto the ship',map:'mosswick',at:[45,33]});
defQuest('c12_blue',{text:'Touch the blue thing',map:'ch12_bridge',at:'ch12_blue'});
defQuest('c12_moon',{text:'Find the back door of the Depot',map:'moon',at:'ch12_tun'});
defQuest('c12_ice',{text:'Water! There is ice in the dark crater',map:'moon',at:'ch12_ice'});
defQuest('c12_bear',{text:'Take the ice to the doorman',map:'moon',at:()=>flag('c12_wet')?'ch12_bear':'ch12_tun'});
defQuest('c12_ticket',{text:'The Universal Depot. Take a number',map:'depot',at:'ch12_tick'});
defQuest('c12_window',{text:'Ask at Window One',map:'depot',at:'ch12_clerk'});
defQuest('c12_box',{text:()=>'To mail yourself: a box. '+(flag('c12_late')?'The one marked YOU':'Ask at Lost and Found'),map:'depot',at:()=>flag('c12_late')?'ch12_mimic':'ch12_late'});
defQuest('c12_form',{text:()=>'To mail yourself: Form 1-B. '+(flag('c12_f_c')?'Back to Desk A':flag('c12_f_b')?'Desk C':flag('c12_f_a')?'Desk B':'Desk A'),map:'depot',at:()=>flag('c12_f_c')?'ch12_a':flag('c12_f_b')?'ch12_c':flag('c12_f_a')?'ch12_b':'ch12_a'});
defQuest('c12_stamps',{text:()=>flag('c12_perf')?'To mail yourself: catch the stamps ('+stuck()+' of 3)':'To mail yourself: stamps. Ask Miss Perf',map:'depot',at:()=>flag('c12_perf')?nextTick():'ch12_perf'});
defQuest('c12_weigh',{text:'Get mailed, at the Parcels counter',map:'depot',at:'ch12_heft'});
defQuest('c12_belt',{text:'Sneak east. When he looks, stay still',map:'sorting',at:[39,26]});
defQuest('c12_shift',{text:'Do a shift on the sorting floor',map:'sorting',at:'ch12_slot'});
defQuest('c12_down',{text:'Follow the old box down the hatch',map:'sorting',at:'ch12_hatch'});
defQuest('c12_letters',{text:()=>"Follow Jesse's letters ("+readN()+' of 10)',map:'deadletters',at:()=>'ch12_j'+Math.min(10,readN()+1)});
defQuest('c12_filing',{text:'Get the old box back from the beetle',map:'deadletters',at:'ch12_ball'});
defQuest('c12_desk',{text:'Go to the light, behind the paper',map:'deadletters',at:'ch12_marshall'});
const TICKS=[['ch12_t1',3],['ch12_t2',2],['ch12_t3',1]],stuck=()=>TICKS.filter(t=>flag('c12_'+t[0].slice(5))).length,nextTick=()=>(TICKS.find(t=>!flag('c12_'+t[0].slice(5)))||TICKS[2])[0];
const readN=()=>{let n=0;while(n<10&&flag('c12_j'+(n+1)))n++;return n;};
/** While the crew are in charge you can't lose anybody: put Jesse back beside you. */
const withJesse=s=>{if(G.companion!=='jesse')s.companion('jesse');};

// ═════════════ 1. LAUNCH DAY ════════════════════════════════
const PLANK=new Set();for(let x=40;x<=47;x++)for(const y of[34,35])PLANK.add(x+','+y);PLANK.add('45,33');
MAPS.mosswick.open={has:k=>shipIn()&&PLANK.has(k)};
const shipIn=()=>launch()||over();
// the regulars step aside for one day (they come back with their own lines afterwards)
for(const n of MAPS.mosswick.npcs)if(['pip','wendell','agnes','villager_a','c1_len','moss_cat'].includes(n.id)){const old=n.if;n.if=()=>!launch()&&(old===undefined||(typeof old==='function'?old():old[0]==='!'?!flag(old.slice(1)):flag(old)));}
// the ship is parked on the pond right in front of the bus stop, so afterwards Len waits on the path beside it
for(const n of MAPS.mosswick.npcs)if(n.id==='c1_len'){const[x,y]=[n.x,n.y];n.x=()=>shipIn()?53:x;n.y=()=>shipIn()?26:y;}
// everybody who came to wave is on the green, so nobody is at home
const WAVERS=new Set(['margo2','clyde','barb','tomi','sal','iris','pig','nora','august','queen','felix','winks','deet','nella','elrey','rax','zara','joad','steinbeck','pettibone','c1_baker']);
for(const id in MAPS)if(id!=='mosswick')for(const n of MAPS[id].npcs)if(WAVERS.has(n.id)){const old=n.if;n.if=()=>!launch()&&cond(old);}
for(const o of MAPS.mosswick.objects)if(o[0]==='mailbox'&&o[1]===58&&o[2]===19){const old=o[3].if;o[3]=Object.assign({},o[3],{if:()=>!launch()&&!flag('c12_l_jesse')&&!old});}

const one=(id,lines,after)=>s=>s.say(id,after&&R('c12_board')?after:lines);
const gift=(id,k,lines,item,n,after)=>async s=>{if(!flag(k)){await s.say(id,lines);setFlag(k);await s.give(item,n);}else await s.say(id,after);};
const D=(type,x,y,o={})=>[type,x,y,Object.assign({if:launch},o)];
extendMap('mosswick',{
  objects:[
    ['ship_exterior',41,28,{id:'ch12_ship',if:shipIn,door:{to:'ch12_bridge',at:'door',dir:'up',need:()=>R('c12_board'),who:'cmd',no:s=>s.say('cmd',Q('c12_post')?['*Never* go to a post office with nothing to mail. You have *'+posted()+' of five*, so far.',postWays()]:'In a moment. There is a *speech*.')}}],
    ...Array.from({length:4},(_,i)=>['ch12_gang',40+i*2,34,{if:shipIn,flat:true}]),
    D('banner_bunting',26,19),D('string_lights',22,15),D('balloon',17,17),D('balloon',27,17,{seed:3}),D('balloon',19,18,{seed:5}),
    D('market_stall',11,20),D('umbrella_table',23,32,{seed:4}),D('truck_felix',25,26,{dir:'left'}),
    D('sign',26,29,{text:['*YOU ARE HERE.*','Somebody has added, in pen: *"for now".*']}),
    D('ch12_chairs',24,16,{text:['A folding chair, with a RESERVED sign and nobody in it.','*"OLD SEVENTEEN. Back in 17 years. Keep it warm."*']}),
    ['mailbox',58,19,{id:'ch12_box',if:launch,label:'Look',talk:jesseBox}],['mailbox',58,19,{if:()=>flag('c12_l_jesse')&&!launch(),text:'JESSE. Empty, for the first time in ten years.'}],
  ],
  npcs:[
    {id:'ch12_pip',name:'BUG KID PIP',sprite:'pip',x:24,y:25,dir:'down',move:'look',if:launch,talk:pipDay},
    {id:'ch12_felix',name:'DR. FELIX OKAFOR',sprite:'felix',x:29,y:27,dir:'down',move:'look',if:launch,talk:felixDay},
    {id:'ch12_winks',name:'CORDELIA WINKS',sprite:'winks',x:31,y:25,dir:'down',noturn:true,if:launch,talk:winksDay},
    {id:'ch12_fern',name:'NURSE FERN',sprite:'nurse',x:12,y:10,dir:'down',if:launch,talk:fernDay},
    {id:'cmd',sprite:'alien_cmd',x:37,y:33,dir:'left',if:launch,talk:s=>s.say('cmd',R('c12_board')?['Up the ramp, just *east* of me. Watch the *third step*.','It has been loose since the *Jurassic*.']:['*Everybody* has something they never sent. They look at the sack, and they *remember* it.',postWays()])},
    {id:'nav',sprite:'alien_nav',x:35,y:33,dir:'left',if:launch,talk:s=>s.say('nav',['I *parked*. First time. In a *space*.','It was a duck\'s space, but the duck has been very nice about it.'])},
    {id:'eng',sprite:'alien_eng',x:37,y:36,dir:'left',if:launch,talk:s=>s.say('eng',['All fixed. Even the parts I *broke* fixing it.','Don\'t touch anything *blue*.'])},
    {id:'d_deet',name:'DEET',sprite:'deet',x:30,y:25,dir:'right',if:launch,talk:one('deet',['Shh. She\'s been asleep since *Thursday*.','We take turns. I do the snoring.'])},
    {id:'d_nella',name:'NELLA',sprite:'nella',x:33,y:25,dir:'left',if:launch,talk:one('nella',["Somebody *hummed* at her and she smiled. I've got it on *video*.","DEET dropped the phone. In the pond. But I *had* it on video."])},
    {id:'d_margo',name:'HIKER MARGO',sprite:'margo',x:17,y:24,dir:'right',if:launch,talk:gift('margo','c12_g1',["Thirty sandwiches! It's four days to the Moon!","NAV says it's ten minutes. I've *met* NAV. Take *thirty sandwiches*."],'picnic',2,"If you get to the end of the sandwiches, turn *back*.")},
    {id:'d_clyde',name:'BOATMAN CLYDE',sprite:'clyde',x:35,y:37,dir:'right',if:launch,talk:one('clyde',["Kind of big for a pond. Nicely *tied up*, though.","Barb already said no. I haven't even *asked* yet."])},
    {id:'d_barb',name:'BARB',sprite:'barb',x:34,y:36,dir:'right',if:launch,talk:one('barb',"He wants one. I can *hear* him wanting one.")},
    {id:'d_sal',name:'POND KING SAL',sprite:'sal',x:34,y:30,dir:'right',if:launch,talk:one('sal',["I knighted the ship. Then I knighted the *duck*, for giving up the space.","It's a good job, being King. *Yours* will like it. It's mostly *waving*."])},
    {id:'d_tomi',name:'SCOUT TOMI',sprite:'tomi',x:28,y:29,dir:'down',move:'look',if:launch,talk:one('tomi',["There is *no badge* for this. I checked. Twice.","So I *made* one. It's a potato. I ran out of time."])},
    {id:'d_iris',name:'MYCOLOGIST IRIS',sprite:'iris',x:17,y:22,dir:'right',if:launch,talk:one('iris',["(whispering) Every mushroom in the county is leaning *up*.","She's on tiptoe. She wants to *see*."])},
    {id:'d_pig',name:'TRUFFLE PIG',sprite:'pig',x:26,y:30,dir:'right',if:launch,talk:gift('pig','c12_g2',["I'm told there's *tea* up there that has been brewing since before the *dinosaurs*.","Do tell me how it *tastes*. Here. For the road. Do not *cook* them."],'berry',4,"I expect it tastes like *oak*. Oak, and *despair*.")},
    {id:'d_nora',name:'BEEKEEPER NORA',sprite:'nora',x:29,y:16,dir:'down',if:launch,talk:gift('nora','c12_g3',["We brought you some...",],'honey',4,["Nora: Do you have a..."])},
    {id:'d_august',name:'BEEKEEPER AUGUST',sprite:'august',x:30,y:16,dir:'down',if:launch,talk:one('august',["...honey. For the...","*Journey*, Nora. I was going to say *journey*."])},
    {id:'d_queen',name:'QUEEN BEE',sprite:'bug:queenbee',bugSprite:'queenbee',x:30,y:19,dir:'down',if:launch,talk:one('queenbee',["King of the Bugs. *Hm.* I've met him, dear. He sat on my foot.","He has my vote. He had it when he *sat on my foot*."])},
    {id:'d_elrey',name:'EL REY HÉRCULES',sprite:'elrey',x:18,y:21,dir:'right',if:launch,talk:elreyDay},
    {id:'d_rax',name:'WANDERER RAX',sprite:'rax',x:22,y:31,dir:'right',if:launch,talk:one('rax',["I walked to the edge of *everything*.","Never once thought to look *up*. I feel a little silly."])},
    {id:'d_zara',name:'DUNE SCOUT ZARA',sprite:'zara',x:21,y:31,dir:'right',if:launch,talk:one('zara',["I've drawn you a map of the Moon.","It's a circle. It's a *really* good circle."])},
    {id:'d_joad',name:'CAMEL MAN JOAD',sprite:'joad',x:17,y:32,dir:'up',if:launch,talk:async s=>{await s.say('joad',['Came to see you off.','...']);await s.wait(40);await s.say('joad',"That's it. That's what I came to do.");}},
    {id:'d_stein',name:'STEINBECK',sprite:'camel',x:16,y:31,dir:'right',if:launch,talk:async s=>{if(flag('c12_stein')){await s.say('steinbeck','(It looks at the sack. It looks at you. It *trusts* you. Slightly.)');return;}await s.read(['The camel is holding an *envelope*. It lets go of it, into the sack.','It is blank. It has been chewed with great care.']);setFlag('c12_stein');}},
    {id:'d_marge',name:'MARGE, DISPATCH',sprite:'woman4',x:32,y:33,dir:'right',if:launch,talk:s=>s.say('d_marge',["Car Nine! You are *double-parked!* On a *DUCK!*","Best driver I ever had. He's never *once* gotten there. The tips are *unbelievable*."])},
    {id:'d_pett',name:'MR. PETTIBONE',sprite:'pettibone',x:33,y:13,dir:'down',if:launch,talk:one('pettibone',["The museum is closed today. The exhibit is *leaving*.","I've put a sign on the bed. *BACK SOON.* I would like that to be historically accurate."])},
    {id:'d_agnes',name:'AGNES',sprite:'old2',x:13,y:23,dir:'right',if:launch,talk:s=>s.say('d_agnes',["A *spaceship*. In our duck pond. With all those *lights* on.","...Don't you dare tell anyone I said it was *pretty*."])},
    {id:'d_wendell',name:'WENDELL',sprite:'old1',x:29,y:22,dir:'left',if:launch,talk:s=>s.say('d_wendell',["Flying saucer in the pond. *Told* them. Forty years I've told them.","I thought I'd be happier. Now what do I *do?*"])},
    {id:'d_baker',name:'BAKER',sprite:'chef',x:10,y:21,dir:'down',if:launch,talk:gift('d_baker','c12_g4',["Launch buns! It's a Napper, but standing *up*.",],'leafwrap',2,"The pointy end's the *front*.")},
    {id:'d_tour',name:'TOURIST',sprite:'man3',x:31,y:35,dir:'right',if:launch,talk:s=>s.say('d_tour',["We came back for the mug. Then a *spaceship* landed in the pond.","Best village we've ever been to. *Terrible* parking."])},
    {id:'d_ant',name:'ONE OF US',sprite:'bug:armyant',bugSprite:'armyant',x:19,y:22,dir:'down',if:launch,talk:s=>s.say('d_ant',["We came. *All eleven million* of us.","Please look where you are standing."])},
    {id:'d_cat',name:'CAT',sprite:'cat',x:36,y:21,dir:'left',move:'look',if:launch,talk:async s=>{s.sfx('blip',{r:2});await s.emote('d_cat','...');await s.read('The cat has seen the ship. The cat has decided the ship is *also* furniture.');}},
  ],
  triggers:[{x:0,y:0,w:62,h:45,if:()=>Q('c12')&&!flag('c12_in'),run:launchDay}],
  enter:{if:()=>Q('c12')&&!flag('c12_in'),run:launchDay},
});
/** Everybody on the green, left to right: a cheer that travels. */
const crowd=()=>World.ents.filter(e=>e!==World.player&&/^(d_|ch12_(pip|felix))/.test(e.id)&&!['d_joad','d_stein','d_cat','d_deet'].includes(e.id)).sort((a,b)=>a.x-b.x);
const cheer=async(s,gap=4)=>{const W=crowd();for(let i=0;i<W.length;i++){const e=W[i];if(e.z||e.moving)continue;e.vz=2.2+hash2(i,3)*1.4;e.z=.01;if(i%4===0)s.sfx('hop');if(i%3===0)World.burst(e.px+8,e.py-8,pick(['star','leaf','note']),5,{v:1.3,c:pick(['#f8d048','#f0a0b8','#80d8c0','#ffffff'])});await s.wait(gap);}};
async function launchDay(s){
  if(flag('c12_in'))return;setFlag('noTravel');s.bars(true);await s.fadeOut(12);s.music(null);
  await s.chapter(12,'DELIVERY DAY','ACT FIVE - THE RETURN');
  setFlag('c12_in');s.place('player',32,26,'down');withJesse(s);World.refresh();s.place('jesse',33,26,'down');s.rest('mosswick',32,26,'down');s.music('launch');await s.pan(15,22,1);await s.fadeIn(24);await s.wait(20);
  await s.all(s.pan(31,24,150),cheer(s,5));await s.read('Everybody you have ever met is standing on the grass.');
  await s.pan(45,29,70);await s.wait(24);await s.read('There is a *spaceship* in the duck pond.');await s.say('nav',"I *parked!*");s.sfx('squeak');await s.wait(30);await s.say('eng','You parked on a *duck*.');await s.wait(20);await s.say('nav','The duck *moved!*');
  s.place('cmd',31,28,'up');s.place('nav',32,29,'up');s.place('eng',33,28,'up');await s.camBack(50);
  s.face('jesse','player');s.face('player','jesse');await s.say('jesse','I got the *kettle*.');await s.wait(30);await s.say('jesse',['I was going to make *tea*.','I went out for ten *minutes*.']);await s.wait(20);
  s.face('player','down');s.face('jesse','down');await s.wait(14);
  await s.say('cmd',['{name}. Jesse. *Your Majesty.*','You have the *eight Crests*. You have *Mother\'s blessing*.','There is only the *paperwork*.']);
  await s.say('cmd','The King must *sign*.');await s.wait(16);await s.say('jesse',"He doesn't *have* hands.");await s.wait(16);
  await s.say('cmd',['The form is tied to a *box*. A very old one. The one *Mother* came in.','It is at the *Universal Depot*. That is the post office. It is *all* the post offices.','It closes *tonight*.']);
  await s.say('jesse','And if it closes?');await s.wait(50);s.music(null);
  await s.say('cmd',['Then the package goes *back*.','With everything that has *spores* on it.']);await s.wait(40);
  await s.emote('jesse','...',50);await s.say('jesse','What has *spores* on it?');await s.wait(40);s.face('cmd','left');s.face('nav','right');s.face('eng','down');await s.wait(50);
  await s.say('cmd','...Nice *weather* today.');s.face('cmd','up');s.music('launch');
  await s.say('cmd',['One rule. *Never* go to a post office with nothing to mail. They can *smell* it.','Take the sack. Everybody here has something they never *sent*.']);
  await s.show('gift_sack','You got the *MAIL SACK*!');
  await s.say('cmd',['And remember the first thing they teach you. The *very* first day.','*Customers* wait in line. *Mail* never waits.']);
  await s.say('cmd',['*Pip*, *Dr. Felix* and *Cordelia Winks* are right here on the grass.','*Nurse Fern* is by the hospital, *northwest*. And there is *Jesse\'s mailbox*, at the *east* end.']);
  await s.fadeOut(10);s.place('cmd',37,33,'left');s.place('nav',35,33,'left');s.place('eng',37,36,'left');await s.fadeIn(10);s.bars(false);s.quest('c12_post');
}
const sack=async(s,k,text)=>{s.sfx('paper');await s.read(text);setFlag(k);World.refresh();const n=posted();if(n>=5)return;s.toast('In the sack: '+n+' of 5');withJesse(s);
  await s.say('jesse',n<4?[NUM[4-n]+' more, and then my *mailbox*.',postWays()]:['That\'s everybody. So now there\'s just... my *mailbox*.','It\'s by my house. All the way *'+way(58,20)+'*.']);};
async function pipDay(s){
  if(over())return;
  if(!Q('c12_post')||flag('c12_l_pip')){await s.say('pip',R('c12_board')?'GET ON! I can\'t start the COUNTDOWN until you\'re ON!':["I'm in charge of the COUNTDOWN! I've been PRACTICING!",'TEN! NINE! EIGHT! SIX!']);if(!R('c12_board')){await s.wait(20);await s.say('jesse','You missed *seven*.');await s.say('pip',"I'm SAVING it!");}return;}
  await s.say('pip',["IS THAT THE SACK? I've got one! It's to the MOON!","I've asked it ELEVEN questions! Number three is about CHEESE!"]);
  await sack(s,'c12_l_pip','In the sack: *DEAR MOON*, from Pip. It is mostly glitter.');
}
async function felixDay(s){
  if(!Q('c12_post')||flag('c12_l_felix'))return s.say('felix',["Thirty years I've pointed a dish at the sky and said *hello*.","You're going to walk up to the *counter*."]);
  await s.say('felix',["This one's to *anybody*. See? It says so on the front. *ANYBODY.*","I've been sending it for thirty years. By *radio*. I never thought of a *stamp!*"]);
  await sack(s,'c12_l_felix','In the sack: *ANYBODY, SPACE*, from Dr. Felix. There is a stamped envelope inside, for the reply.');
}
async function winksDay(s){
  if(!Q('c12_post')||flag('c12_l_winks')){await s.emote('ch12_winks','zzz',50);return s.read('She is asleep, sitting up, in a four-thousand-coin suit. There is a *butterfly* on her nose.');}
  await s.emote('ch12_winks','zzz',50);await s.read(['Cordelia Winks is asleep. Really, *really* asleep.','She is holding an *envelope*. It slides out of her fingers, into the sack.']);
  await s.say('nella',"She wrote that in her *sleep*. We didn't want to stop her.");
  await sack(s,'c12_l_winks','In the sack: *COMPLAINTS DEPT*. You can read it right through the paper. It says *"Never mind."*');
}
async function fernDay(s){
  if(!Q('c12_post')||flag('c12_l_fern'))return s.say('fern',R('c12_board')?["Got a hat? It's space. You lose a lot of heat through your *head*.",'Go on. Before I comb your *hair*.']:"He'll turn up. He always turns up. Usually *behind* you.");
  await s.say('fern',["*Dr. Marshall* isn't here. He was under his desk *yesterday*. He took the bucket.","He left his *coffee*. In nine years he's never once left his *coffee*."]);await s.wait(20);
  await s.say('fern',["His calendar just says *POST OFFICE*.","I thought he meant for *stamps*."]);
  s.sfx('type');await s.wait(40);await s.read('She takes a Department envelope, puts something in it, and licks it like she means it.');
  await s.say('fern','If you see him, put it *in his hand*. Not on his desk. Nobody has ever *seen* that desk.');
  await sack(s,'c12_l_fern',['In the sack: a brown envelope for *DR. MARSHALL*.','The front is printed *ADDRESS*, with a line to fill in. She has not filled it in.']);
}
async function jesseBox(s){
  if(Q('c12_post')&&flag('c12_l_jesse')){s.bars(true);return notice(s);}
  if(!Q('c12_post')||flag('c12_l_jesse'))return s.read("The mailbox says *JESSE*. It's empty. There's a clean square where ten years of letters were.");
  if(posted()<4){await s.read('The mailbox says *JESSE*. It\'s stuffed with ten years of letters. They\'re all to *you*.');await s.say('jesse',['Do the *others* first. ...Just do the others first.',postWays()]);return;}
  s.bars(true);s.music(null);await s.wait(20);await s.read('The mailbox says *JESSE*. It\'s stuffed with ten years of letters. They\'re all to *you*.');await s.wait(30);
  await s.emote('jesse','...',50);await s.say('jesse',["One every birthday. *Yours*, not mine.","I never mailed them. I didn't know what *address* to put."]);await s.wait(30);
  await s.say('jesse',["I could see your hospital *window* from my bed.","I could have just *thrown* them in."]);await s.wait(50);
  const c=await s.choose('jesse','...',['Can I read them?','I\'ll mail them.']);
  await s.say('jesse',c===0?"Not while I'm *standing* here.":'...Yeah. Do it the *right* way. With a *stamp*.');
  s.sfx('paper');await s.wait(16);s.sfx('paper');await s.wait(16);s.sfx('paper');
  await sack(s,'c12_l_jesse','In the sack: *ten letters*, in a rubber band. The oldest one is in crayon.');
  await notice(s);
}
async function notice(s){
  await s.wait(30);const p=World.player;for(let i=0;i<4;i++)World.parts.push({k:'puff2',s:7-i*.5,x:p.px-8+i,y:p.py-92-i*2,vx:0,vy:1,g:0,t:0,life:92,c:['#b8a890','#fff8e8','#fffdf4','#ffffff'][i]});await s.wait(86);s.sfx('paper');await s.emote('player','!',30);
  await s.read('A sheet of paper comes down out of a clear sky. It lands *perfectly* straight.');
  await s.say('ch12_note',['NOTICE. *FINAL PICKUP* IS TONIGHT.','PLEASE LEAVE YOUR PLANET WHERE OUR STAFF CAN *SEE* IT.','THANK YOU FOR YOUR PATIENCE. IT HAS BEEN *NOTED*.'],{pic:null});
  s.quiet(true);await s.wait(50);await s.pan(23,22,60);await s.wait(30);await s.read(['The band has stopped playing. All the little flags have gone *gray*.','Pip was halfway through a countdown. He\'s stuck on *eight*.']);await s.wait(20);
  s.spawn({id:'q_1',sprite:null,bugSprite:'quietmite',x:p.x-5,y:p.y+1,dir:'right'});s.spawn({id:'q_2',sprite:null,bugSprite:'quietmite',x:p.x-5,y:p.y-1,dir:'right'});s.spawn({id:'q_3',sprite:null,bugSprite:'nullmoth',x:p.x-6,y:p.y,dir:'right'});
  await s.camBack(50);s.face('jesse','left');s.face('player','left');await s.all(s.walk('q_1','r2',{ghost:true,speed:26}),s.walk('q_2','r2',{ghost:true,speed:26}),s.walk('q_3','r3',{ghost:true,speed:20}));
  await s.say('jesse','{name}. The *Quiet*. It came *early*.');
  await s.battle({name:'THE QUIET',sprite:'bug:nullmoth',team:[['quietmite',48],['quietmite',48],['nullmoth',50]],bg:'quiet',music:'battle',money:0,intro:'...',lose:'...'});
  for(const q of['q_1','q_2','q_3'])s.despawn(q);await s.bloom();s.music('launch');await s.pan(23,22,50);await cheer(s,3);await s.say('ch12_pip2','...*SIX!*',{pic:'pip',name:'PIP'});await s.wait(16);await s.camBack(40);
  await s.say('jesse',['It\'s got to be *tonight*. Come on, before I read one of those out loud by *accident*.','The ship\'s in the pond, *'+way(45,34)+'* of here. Up the *ramp*.']);
  s.bars(false);s.quest('c12_board');s.heal();
}
async function elreyDay(s){
  if(flag('c12_elrey'))return s.say('elrey',['EL REY IS NOT CRYING. THERE ARE *ONIONS*.','El Rey is *holding* an onion. On purpose. In case.']);
  await s.say('elrey',['EL REY IS NOT CRYING. THERE ARE *ONIONS*.','El Rey will miss you. So El Rey must hit you with a *beetle*. One round. For luck.']);
  if(!await s.yes('elrey','YES?','For luck.','Not today.'))return s.say('elrey','El Rey understands. El Rey will hit the *onion*.');
  await s.battle({name:'EL REY HÉRCULES',sprite:'elrey',who:'elrey',team:[['stag',48],['rhino',48],['hercules',50]],bg:'meadow',music:'champion',money:1200,intro:'FOR LUCK!',lose:'...The onion was *not* necessary.'});
  setFlag('c12_elrey');await s.say('elrey','Go. Quickly. El Rey has something in *both* his eyes.');await s.give('jelly',2);
}
// ═════════════ 2. THE BRIDGE, AND THE BLUE THING ════════════
defMap('ch12_bridge',{
  name:'THE SHIP',theme:'ship',music:()=>'ship',bg:'ship',light:'ship',nocompanion:true,nohatch:true,start:[8,10],startDir:'up',gates:{door:[8,10]},
  rows:[/*ch12_bridge*/
    '#################',
    '#################',
    '#################',
    '#eeeeeeeeeeeeeee#',
    '#eeeeeeeeeeeeeee#',
    '#eeeeccccccceeee#',
    '#eeeeccccccceeee#',
    '#eeeeccccccceeee#',
    '#eeeeccccccceeee#',
    '#eeeeccccccceeee#',
    '#eeeeeeeeeeeeeee#',
    '#eeeeeeeeeeeeeee#',
    '#######eee#######',
    /*end*/],
  objects:[
    ['porthole',1,1,{}],['console_big',6,3,{text:()=>P('c12_blue')?'The word *START* is lit up. It looks very pleased with itself.':['*419 MILLION YEARS LATE*, says a small red light.','Somebody has stuck a note over it. *"Yes. Thank you."*']}],['porthole',14,1,{}],
    ['ch12_seat',3,5,{}],['ch12_seat',13,5,{}],['ch12_seat',3,9,{}],['ch12_seat',13,9,{v:1,text:['The *fourth* chair. There is a coffee ring on the arm.','Someone has dusted it, all except the ring.']}],
    ['velvet_rope',5,8,{if:()=>!P('c12_blue')}],['velvet_rope',10,8,{if:()=>!P('c12_blue')}],
    ['blue_thing',8,7,{id:'ch12_blue',label:'Touch it',talk:touchBlue}],['ch12_start',8,7,{solid:false,if:()=>!!flag('c12_flap')}],['ch12_review',4,2,{solid:false,label:'Look',usable:()=>true,talk:review}],['clipboard_holo',15,4,{text:['*LAUNCH LIST.* Every box is ticked.','At the very bottom, in tiny writing: *"see also: blue thing (do not)".*']}],
    ['plant_pot',1,10,{text:'A fern, in a seatbelt.'}],['parcel_stack',1,3,{text:'Forty-one toasters. They have come to see the *launch*.'}],
  ],
  npcs:[
    {id:'cmd',sprite:'alien_cmd',x:4,y:6,dir:'right',noturn:true,talk:s=>over()?ferry(s):s.say('cmd',Q('c12_blue')?['Somebody must touch the *blue thing*. It is right there, in the *middle*.','I would do it. But I am *in charge*.']:['I have been saying *"launch"* in the mirror.','Do not tell the others about the *mirror*.'])},
    {id:'nav',sprite:'alien_nav',x:12,y:6,dir:'left',noturn:true,talk:s=>over()?ferry(s):s.say('nav',Q('c12_blue')?['Don\'t look at *me*. I only do the *steering*.','You touch it. The *blue thing*. In the *middle*.']:['Moon. *Big* one. Up. Got it.','...*Which* up?'])},
    {id:'eng',sprite:'alien_eng',x:6,y:6,dir:'right',talk:s=>s.say('eng',P('c12_blue')?'Start. It said *start*.':"I'm not looking. If somebody touches the *blue thing*, I was not *looking*.")},
    {id:'b_jesse',name:'JESSE',sprite:'jesse',x:12,y:10,dir:'left',if:()=>!over(),talk:s=>s.say('jesse',["They said sit anywhere. Then I picked *that* one, and it went really quiet.","So I'm standing. Next to it. *Politely*.",...(Q('c12_blue')?["Go on. *Touch* the blue thing. If it goes wrong, we'll say it was *Pip*."]:[])])},
  ],
  exits:[{x:7,y:11,w:3,h:2,to:'mosswick',at:'ch12_ramp',dir:'down',fixed:true}],
  onEnter:async s=>{if(!Q('c12_board'))return;
    s.bars(true);s.rest('ch12_bridge',8,10,'up');s.place('player',8,10,'up');await s.wait(20);
    await s.say('cmd','*Launch.*');await s.wait(20);await s.say('eng',['Fuel. *Yes.* Core. *Yes.* Door shut. *Yes.* Everyone gone to the *bathroom*.']);await s.wait(20);await s.say('nav','*Yes.*');
    s.sfx('lever');await s.wait(50);s.sfx('click');await s.wait(50);await s.emote('eng','sweat',40);s.sfx('lever');await s.wait(20);s.sfx('lever');await s.wait(50);
    await s.say('eng',["That's the whole list. I've done *everything* on the list.","There isn't anything *left* on the..."]);await s.wait(30);s.music(null);
    s.face('eng','blue');s.face('eng','right');await s.wait(36);s.face('nav','left');s.face('nav','down');await s.wait(36);s.face('cmd','right');await s.wait(70);
    await s.say('eng','*No.*');await s.wait(20);await s.say('cmd','ENG. Why must we not touch the blue thing?');await s.say('eng',"It says. On the *sign*.");await s.say('cmd','And who put up the sign?');await s.wait(50);
    await s.say('eng','It was here when we *got* the ship.');await s.wait(30);await s.say('jesse',"So nobody's ever *tried* it.");await s.wait(60);
    await s.say('eng',["Somebody should *touch* it.","Somebody who isn't *me*."]);s.bars(false);s.quest('c12_blue');},
});
thing('ch12_seat',{w:1,h:1,size:[26,40],paint(p,o){const r=o.v?ramp('#8c8878'):NAVY;p.rect(9,30,8,5,'#cdd6ea');p.ell(12.5,36,8,2.4,'#98a4ca');p.rect(4,8,17,20,'#98a4ca');p.rect(4,8,17,2,'#ffffff');p.rect(6,10,13,14,r[2]);p.rect(6,10,13,1,r[3]);p.rect(6,17,13,1,r[1]);p.rect(3,23,19,7,r[2]);p.rect(3,23,19,2,r[3]);p.rect(3,29,19,1,r[0]);p.rect(1,19,4,8,'#eef2fa');p.rect(20,19,4,8,'#cdd6ea');if(o.v)p.ring(22,20,1.6,1,'#7a4a2c',1);done(p,12.5,36,9,2.4,.42);}});
// the front of the plinth, with the sign gone: what it said all along
thing('ch12_start',{w:1,h:1,solid:false,size:[38,60],frames:2,fps:2,light:{x:8,y:-10,r:30,c:'#80ffb0',a:.9},paint(p){},live(p,o,f){
  p.poly([[1,57],[13,50],[15,55],[4,59]],'#fff8e8');p.line(1,57,13,50,'#d83828');p.line(4,59,15,55,'#a02020');p.line(5,56,12,52.6,'#d02820');
  p.rect(5,43,29,15,'#14323c');p.rect(6,44,27,13,f?'#38c080':'#2ca068');p.rect(6,44,27,1,'#b8ffd8');p.rect(6,56,27,1,'#1c6c50');txt(p,'START',20,48,'#ffffff',TINY);p.outline('auto',{k:.42});}});
// the review from the visitors' book, framed. And the frame, framed.
const REVIEWS=['A very nice hello.','Very good slides.','Worth the wait.'];
const reviewed=()=>{const r=flag('c6_review');return typeof r==='string'?r:typeof r==='number'&&r!==true?REVIEWS[r]||REVIEWS[0]:r?REVIEWS[0]:null;};
thing('ch12_review',{w:1,h:1,solid:false,size:[28,28],paint(p){for(const[i,c,d]of[[0,GOLD[2],GOLD[0]],[3,OAK[3],OAK[0]],[6,GOLD[3],GOLD[1]]]){p.rect(1+i,1+i,26-i*2,24-i*2,c);p.rect(1+i,1+i,26-i*2,1,'#fff0c0');p.rect(1+i,24-i,26-i*2,1,d);p.rect(3+i,3+i,22-i*2,20-i*2,d);}p.rect(9,9,10,8,'#fffaf0');p.rect(11,11,6,1,INK);p.rect(11,13,4,1,INK);p.outline('auto',{k:.42});}});
async function review(s){const r=reviewed();if(!r)return s.read(['An empty frame. The frame is in a *frame*.','They are keeping it for a *review*. They have been keeping it for a while.']);
  await s.read(['*"'+r+'"*','It has been framed. Then somebody framed the *frame*.']);if(!over()&&!flag('c12_rev')){setFlag('c12_rev');s.face('cmd','player');await s.say('cmd','It is our *first*. I read it before bed.');s.face('cmd','right');}}
const ferry=async s=>{const i=await s.choose('nav','Where to? I know *all* the ways. I just don\'t know which one this is.',['The Moon','Mosswick','Nowhere']);if(i===0)await s.warp('moon','start','down','white');else if(i===1)await s.warp('mosswick','ch12_ramp','down','fade');};
MAPS.mosswick.gates.ch12_ramp=[45,34];
let shy=0;
/** ONE! And this is what it looked like from the bank. */
async function liftOff(s){
  World.load('mosswick',37,34,'right');World.banner=null;World.player.hidden=true;for(const e of World.tail||[])e.hidden=true;
  for(const id of['cmd','nav','eng'])s.hide(id);
  const fans=[['ch12_pip',38,33],['d_sal',37,33],['d_barb',37,35],['d_clyde',38,35],['d_tour',36,34],['d_marge',36,33],['d_tomi',36,32]].filter(([id])=>s.ent(id));for(const[id,x,y]of fans)s.place(id,x,y,'right');
  const ship=World.objs.find(o=>o.o.id==='ch12_ship');await World.panTo(43,29,1);if(!ship)return;const x0=ship.x,y0=ship.y;ship.o=Object.assign({},ship.o,{z:90});
  const blast=(n,v)=>{for(const x of[41,43.5,47,49.5]){World.burst(x*TS,34.4*TS,'splash',n,{v:v,c:pick(['#ffffff','#c8ecff','#8cc8f4'])});World.burst(x*TS,34.4*TS,'puff',1,{v:v*.7,g:-.01,life:44});}};
  s.sfx('engine');await s.fadeIn(12);
  for(let i=0;i<66;i++){ship.x=x0+(i%4<2?.06:-.06)*(1+i/40);if(i%5===0)blast(3,1+i/50);if(i%22===0)s.shake(2+(i/22|0),24);await s.wait(1);}
  Music('flight');s.sfx('explode');s.shake(6,70);s.flash('#fff8e0',14);for(const[id]of fans.slice(1))s.jump(id,rnd(2,3.2));
  s.walk('ch12_pip',[46,34],{speed:7,ghost:true});
  // slowly at first, then the camera goes up after it, with the village dropping away underneath
  let h=0,c=0;const cam=World.cam,cy=cam.y;for(let i=0;i<172;i++){h=i<80?8*Math.pow(i/80,2.2):h+.22+Math.max(0,i-138)*.03;if(i>56)c=Math.min(cy/TS,c+(Math.max(0,h-1)-c)*.1);ship.x=x0+(i%4<2?.05:-.05)*(1-Math.min(1,i/90));ship.y=y0-h;cam.y=cy-c*TS;
    if(i<70&&i%4===0)blast(4,2.2);if(i%4===0)World.burst((x0+4.5)*TS+rnd(-26,26),(ship.y+4.6)*TS,'puff',2,{v:.8,vy:2.6,life:50});if(i%34===20)for(const[id]of fans.slice(1))s.jump(id,rnd(1.6,2.8));
    if(i===150)s.fadeOut(20,'#fff');await s.wait(1);if(Test.fast&&i>6)break;}
  await s.fadeOut(12,'#fff');
}
async function touchBlue(s){
  if(P('c12_blue'))return s.say('eng','You can touch it *now*. Everybody touches it now. It was more special before.');
  if(!Q('c12_blue'))return s.say('eng','*Don\'t.*');
  const i=await s.choose(null,'The blue thing. It hums a little when you get close.',['Touch it','Do not touch it','Ask ENG if you can touch it']);
  if(i===1){shy++;return s.read(shy>2?'You are getting really good at this.':'You do not touch the blue thing. It is very *hard*.');}
  if(i===2){await s.say('eng','...');await s.wait(40);await s.say('eng','*Quickly.*');return;}
  s.bars(true);s.music(null);s.face('player','up');await s.wait(40);s.sfx('hum');s.flash('#70c8ff',40);await s.wait(110);
  await s.read('Nothing happens.');await s.wait(50);await s.say('eng','*Ha.* You see? Four hundred million years I\'ve been t...');s.sfx('click');await s.wait(24);
  await s.read('The little sign falls off. It has been hanging by one screw since before the *dinosaurs*.');setFlag('c12_flap');World.refresh();s.sfx('ding');s.burst([8,7],'spark',10);await s.wait(50);await s.read('There is a word behind it. One word, in friendly letters.');await s.wait(20);
  await s.read('*START.*');await s.wait(90);
  s.face('cmd','eng');s.face('nav','eng');s.face('b_jesse','eng');await s.wait(50);await s.say('cmd','ENG.');await s.wait(40);await s.emote('eng','sweat',40);
  await s.say('cmd','If nobody has ever *started* it. How have we been flying the ship?');await s.wait(60);s.face('nav','up');await s.say('nav','...*Downhill.*');await s.wait(80);
  await s.say('cmd','For four hundred and nineteen *million*...');await s.say('nav','It\'s a really *long* hill.');await s.wait(50);
  s.sfx('engine');s.shake(2,40);await s.wait(20);await s.say('ch12_pip2','TEN! NINE! EIGHT! SIX!',{pic:'pip',name:'OUTSIDE'});await s.say('ch12_all','*SEVEN, PIP!*',{pic:null,name:'OUTSIDE'});await s.say('ch12_pip2',"I'm SAVING it!",{pic:'pip',name:'OUTSIDE'});
  await s.say('ch12_all',['FIVE! FOUR! THREE!','TWO!','^ONE!^'],{pic:null,name:'OUTSIDE'});s.shake(5,60);s.sfx('rumble');await s.fadeOut(24,'#fff');await liftOff(s);
  await s.mini('flight',{must:true});
  s.quest('c12_moon');await s.warp('moon','start','down','white');
}

// ═════════════ 3. THE MOON ══════════════════════════════════
const LOOK=[25,13],SHOW={kettle:0};
thing('ch12_kettle',{w:1,h:1,solid:false,size:[26,34],frames:4,fps:9,light:{x:8,y:-8,r:22,c:'#fff0c0',a:.8},paint(p){},live(p,o,f){const S=['#4c5468','#7c88a0','#b4c0d0','#e4ecf4'],j=SHOW.kettle>1&&f&1?1:0,x=12+j;if(SHOW.kettle>1)for(let i=0;i<3;i++){const u=((f+i*1.4)%4)/4;p.ell(4-i+u*2,14-u*11-i,2+u*2,1.6+u*1.6,'#ffffff');}
  p.ell(x,24,8,6.4,S[1]);p.ell(x-1,23,6.8,5.4,S[2]);p.ell(x-3,21,2.4,2,S[3]);p.rect(x-6,28,12,2,S[0]);p.poly([[x-7,24],[x-12,17],[x-9,16],[x-5,21]],S[2]);p.line(x-12,17,x-9,16,S[3]);p.rect(x-3,17-(j?1:0),6,2,S[1]);p.rect(x-1,15-(j?1:0),2,2,'#c04048');p.curve(x-5,18,x,8,x+6,18,'#3a2c38',2);p.outline('auto',{k:.42});}});
defMap('moon',{
  name:'THE MOON',theme:'moon',music:'moon',bg:'moon',weather:()=>'stars',light:'#c4ccf0',lantern:2,bounce:14,nohatch:true,start:[8,34],startDir:'down',gates:{start:[8,34],depot:[38,12]},voidColor:'#070a20',
  backdrop(g,cx,cy,t){space(cx,cy,t);const im=EARTH(58);X.drawImage(im,Math.round(120+(288-cx)*.42-im.width/2),Math.round(44+(96-cy)*.34-im.height/2));},
  drawUnder(g,cx,cy){X.drawImage(skirt('moon',['#d4dce8','#b4b6c8','#8c8eac','#686a90','#3c3e64'],13),0,0);},
  rows:[/*moon*/
    '                                                  ',
    '                                                  ',
    '                                                  ',
    '                                                  ',
    '                                                  ',
    '                                                  ',
    '                                                  ',
    '                                                  ',
    '          ^^^^^                  ^^^^^^^^^^^^^^   ',
    '        ^^^^^^^^^*   ..          ^^^^^^^^^^^^^^   ',
    '    ..^^^^....o^^^^......        ^^^^^^^^^^^^^^   ',
    '   ...^^o.o......^^........      ^^^^^^^^^^^^^^   ',
    '   ..^^...........^^.........   ...............   ',
    '   ..^^o..........^^................*..===*....   ',
    '   ..^^......*....^^...................===.....   ',
    '   ...^^.........^^....................===.....   ',
    '   ..o^^^^.....^^^^....................===...*.   ',
    '  ......^^^...^^^....o.................===..**.   ',
    '  ........^...^.................==========......  ',
    '  ................mm.......,,,..==========....*.  ',
    '  ..........==...mmmm..o..,,,,,.==========......  ',
    '  ..........==mmmmmmmm....,,,,,.===.............  ',
    '  ..........==mmmmmmmm....,,,,,.===......o...o..  ',
    '  ....o.....==mmmmmmmm.....,,,..===..........*..  ',
    '  ......*...==.mmmmmmm..........===.............  ',
    '  ......o...==......m...........===.............  ',
    '  ....o.....==.......==============.............  ',
    '  ..........=======================.............  ',
    '  ...o......=======================.....,,,.....  ',
    '  .....o.............===.mmmmmmmmmm...,,,,,,,...  ',
    '  ............,,,....===mmmmmmmmmmm..,,,,,,,,,..  ',
    '  ...........,,,,,...===mmmmmmmmmmmm.,,,,,,,,,..  ',
    '  ........*...,,,....===mmmmmmmmmmmm.,,,,,,,,,..  ',
    '  .....=================mmmmmmmmmmmm..,,,,,,,..   ',
    '   ....=================....mmmmmmmm....,,,....   ',
    '   ....=================....ommmmm....o......*.   ',
    '   ...........................o.............*..   ',
    '   ....   *.................   ................   ',
    '   ...      ........*.....      ...............   ',
    '   .          .    ......               ......    ',
    '                                           .      ',
    '                                                  ',
    /*end*/],
  objects:[
    ['ship_exterior',4,28,{id:'ch12_ship2',door:{to:'ch12_bridge',at:'door',dir:'up',need:over,no:async s=>{await s.say('nav',"The meter's *running!* No, no, take your time. The *meter's running*.");}}}],
    ['depot_gate',36,7,{door:{to:'depot',at:'door',dir:'up',need:()=>R('c12_ticket'),no:async s=>{await s.read(['Locked. There is a bell, but nobody comes.','Just *east* of the door there is a very small *doorman*, on a stool.']);}}}],
    ['ch12_tun',40,12,{id:'ch12_tun',if:()=>!flag('c12_wet'),label:'Look',talk:tun}],
    ['ch12_kettle',39,14,{solid:false,if:()=>SHOW.kettle}],
    ['sign',41,13,{text:()=>['*DOORMAN.*','*IF ASLEEP, ADD WATER.*']}],
    ['ch12_ice',11,12,{id:'ch12_ice',label:'Nibble',if:()=>!P('c12_ice'),talk:ice}],['ch12_ice',11,12,{cut:1,if:()=>P('c12_ice'),text:'There\'s a you-sized bite out of the oldest ice in the sky.'}],
    ['signpost',14,24,{text:['*NORTH* The Dark Crater. ICE. Bring a sweater.','*NORTHEAST* Depot, Back Door. Follow the road.','*SOUTH* Parking (NO PARKING)']}],
    ['ch12_nopark',13,32,{text:['*NO PARKING. ANY PLANET. ANY PHASE.*','There is already a *ticket* on the windshield.','NAV has been here for *nine seconds*.']}],
    ['ch12_moonbox',29,14,{id:'ch12_mbox',label:'Mail it',talk:moonPost}],['bench',25,14,{label:'Sit',talk:earthrise}],
    ['flag_moon',31,24,{text:'A flag, for a courier company. *"FIRST!"* is written underneath, and crossed out, and written again.'}],
    ['ch12_hole',20,37,{text:['A perfectly round hole, going straight down.','A little sign: *BACK IN 17 YEARS.*','...*Old Seventeen* dug the wrong way.']}],
    ['crater',30,34,{}],['crater',41,22,{}],['crater',26,24,{}],['moon_rock',18,30,{seed:1}],['moon_rock',36,29,{seed:2}],['moon_rock',28,17,{seed:3}],['moon_rock',44,18,{seed:2}],['moon_rock',5,24,{seed:0}],['moon_rock',17,16,{seed:3}],['moon_rock',33,37,{seed:1}],
    ['parcel',34,13,{v:2,text:'"FRAGILE. EGGS." Something has already come out of it, and gone off to have a life.'}],['letter_bin',46,12,{v:1}],['parcel_stack',43,11,{}],
    ['pickup',44,33,{item:{id:'jelly',n:1,flag:'c12_m1'},if:'!c12_m1'}],['pickup',7,17,{item:{id:'shinyrock',n:1,flag:'c12_m2'},if:'!c12_m2'}],['pickup',16,34,{item:{id:'honeynet',n:3,flag:'c12_m3'},if:'!c12_m3'}],
  ],
  npcs:[
    {id:'cmd',sprite:'alien_cmd',x:11,y:34,dir:'left',if:()=>!over()&&!P('c12_ticket'),talk:s=>s.say('cmd',['We cannot come in. We are *four hundred and nineteen million years* late.','They will ask why. I would have to say, *"a button".*',moonWay()])},
    {id:'nav',sprite:'alien_nav',x:14,y:33,dir:'left',if:()=>!over()&&!P('c12_ticket'),talk:s=>s.say('nav',['The Moon! *First* time! I mean first time on *purpose*.','Zero stars for the parking.',moonWay()])},
    {id:'eng',sprite:'alien_eng',x:5,y:34,dir:'right',if:()=>!over()&&!P('c12_ticket'),talk:async s=>{await s.say('eng','Give me the bugs. Hold still. *Not* you. You.');s.sfx('win');s.heal();s.rest('moon',8,35,'down');await s.say('eng','*Fixed.*');}},
    {id:'ch12_bear',name:'THE DOORMAN',sprite:'bug:tardigrade',bugSprite:'tardigrade',x:40,y:12,dir:'down',if:'c12_wet',talk:bear},
    {id:'ch12_kit',sprite:'ch12_kit',x:34,y:22,dir:'down',move:'look',trainer:{sight:0,team:[['cometfly',49],['tardigrade',50],['radiocockroach',50]],money:900,intro:'You made me lose COUNT!',lose:'One. Two...',before:["Four hundred and twelve thousand and six. Four hundred and twelve thousand and...","...I'm a *summer intern*. I'm counting the *craters*. You made me lose *count*."],won:['One. Two.','They said it\'d look good on my *report card*.'],after:s=>s.say('ch12_kit',["Three hundred and nine. *Don't talk to me.*"])}},
    {id:'m_bear1',name:'WATER BEAR',sprite:'bug:tardigrade',bugSprite:'tardigrade',x:19,y:28,dir:'right',move:'wander',range:3,talk:async s=>{await s.emote('m_bear1','heart');await s.read('It pats your shoe with all eight feet. It is not in any hurry about it.');}},
    {id:'m_bear2',name:'WATER BEAR',sprite:'bug:tardigrade',bugSprite:'tardigrade',x:36,y:17,dir:'left',move:'wander',range:3,talk:s=>s.read('It was here before the Moon had a name. It would like a cookie.')},
  ],
  triggers:[
    {x:6,y:32,w:6,h:5,if:()=>Q('c12_moon')&&!flag('c12_landed'),run:landed},
    {x:23,y:12,w:5,h:4,if:()=>R('c12_moon')&&!flag('c12_view'),run:earthrise},
  ],
  exits:[],
  wild:{n:5,terrain:'tall',list:[['tardigrade',48,50,8],['cometfly',48,50,6],['springtail',48,50,4],['holebeetle',50,51,1]]},
  onEnter:async s=>{if(Q('c12_moon')&&!flag('c12_landed'))await landed(s);},
});
thing('ch12_hole',{w:1,h:1,flat:true,size:[30,24],paint(p){p.ell(14,15,12,7,'#8c8ea8');p.ell(14,14.4,11,6,'#d0d2e4');p.ell(14,15,9,4.6,'#241c38');p.ell(14,16,7.6,3.4,'#100c1c');p.rect(20,2,9,6,'#fbf4e0');p.rect(20,7,9,1,'#b8a488');p.rect(24,8,1,7,WOOD[1]);txt(p,'17',24.6,2.4,'#5c4858');p.outline('auto',{k:.42});}});
/** From the ship: where next. */
const moonWay=()=>Q('c12_ice')?'*Ice?* There is a *dark crater*, *'+way(11,14)+'* of here. It is very cold.':Q('c12_bear')?'You found *ice!* Take it to the *doorman*. Follow the road, *'+way(39,13)+'*.':'The *back door* is *'+way(38,13)+'*. Just follow the *road*.';
async function landed(s){
  if(flag('c12_landed'))return;setFlag('c12_landed');withJesse(s);s.rest('moon',8,35,'down');s.bars(true);await s.wait(40);
  await s.say('cmd','*The Moon.*');await s.wait(30);await s.say('nav','Traffic was *terrible*.');await s.wait(10);
  await s.walk('player','d1');await s.emote('jesse','!',30);await s.jump('jesse',4);await s.jump('jesse',5);await s.say('jesse',"I jumped, and I'm still coming *DOWN!* That's my new *favorite* thing. Do it. *Do it.*");
  const b=s.spawn({id:'b0',name:'WATER BEAR',sprite:null,bugSprite:'tardigrade',x:12,y:36,dir:'left'});await s.walk('b0','l3',{speed:26,ghost:true});await s.emote('jesse','!',30);await s.say('jesse','{name}. {name}. *ALIEN.*');await s.wait(20);
  await s.say('cmd',['No. That is a *water bear*. It is one of *yours*.','They get *everywhere*.']);await s.wait(20);await s.walk('b0','l2',{speed:26,ghost:true});s.despawn('b0');
  await s.say('cmd',['The *back door* of the Depot is *northeast*, over the ridge. Follow the *road*.','We must wait here. If anybody asks, you have never *met* us.']);
  s.bars(false);
}
async function earthrise(s){
  if(flag('c12_view')){await s.read('You sit down. It takes a pretty *long* time to land.');s.bars(true);await s.pan(25,8,40);await s.wait(90);await s.camBack(30);s.bars(false);return;}
  setFlag('c12_view');s.bars(true);await s.walk('player',[25,13],{speed:12,face:'up'});s.place('jesse',26,13,'up');s.music(null);await s.pan(25,8,60);await s.wait(110);
  await s.say('jesse',["That's *Earth*.","That's *everybody*."]);await s.wait(70);await s.say('jesse',["Every single person I've ever been *annoyed* at.","They're all on *that*."]);await s.wait(40);await s.say('jesse',"It's so *blue*.");await s.wait(20);
  const i=await s.choose(null,'',["Don't touch it.",'I can see your house.','(Say nothing)']);
  if(i===0){await s.wait(30);await s.say('jesse','*Ha.*');}else if(i===1)await s.say('jesse','Did I leave the *oven* on?');else{await s.wait(80);await s.say('jesse','Yeah.');}
  await s.wait(40);await s.camBack(40);s.mapMusic();s.bars(false);
}
async function tun(s){
  if(Q('c12_bear')){
    s.bars(true);withJesse(s);if(World.player.x!==39)await s.walk('player',[39,13],{speed:10});s.face('player','right');s.place('jesse',38,14,'right');await s.wait(16);await s.read(['You put the *ice* on the doorman\'s head. Nothing drips.','That ice hasn\'t melted in *four billion years*. It isn\'t going to start now.']);await s.wait(20);await s.say('jesse','Hang on.');s.face('jesse','right');SHOW.kettle=1;World.refresh();s.sfx('clang');await s.wait(30);
    await s.read(['Jesse puts the ice in the *kettle*, and the kettle in the *sun*.','The sun is really, really *hot* up here. It takes *four seconds*.']);SHOW.kettle=2;for(const i of[1,2,3,4]){s.sfx('count');s.shake(i>2?1:0,6);await s.wait(36);}s.sfx('whistle');s.burst([39,13],'spark',10,{c:'#ffffff'});await s.wait(50);await s.say('jesse','Best thing I ever *bought*.');await s.wait(20);SHOW.kettle=0;World.refresh();s.sfx('bubble');await s.wait(40);s.sfx('pop');s.burst([40,12],'splash',14);setFlag('c12_wet');World.refresh();await s.jump('ch12_bear',3);await s.wait(20);
    await s.say('ch12_bear',['Sorry. *Sorry.* I wasn\'t asleep. I was resting my *cells*.','...Is that *boiling?* Ooh. *Nice.*']);await s.wait(20);
    const i=await s.choose('ch12_bear','Did I miss anything?',['The dinosaurs.','No.','How long have you been asleep?']);
    await s.say('ch12_bear',i===0?['The *what?*','...Were they *nice?*']:i===1?'Oh, *good*.':'What\'s the date? ...No, the *other* part. The big number.');s.bars(false);await bear(s);return;}
  await s.read(['A small brown barrel, on a stool, in a tiny *hat*.','The badge says *DOORMAN*. He is as dry as a *cracker*.']);
  if(Q('c12_moon')){await s.say('jesse',["The sign says *IF ASLEEP, ADD WATER*.","We're on the *Moon*. Where are we going to get..."]);await s.wait(30);s.face('jesse','left');await s.say('jesse',["...That sign back there said *ICE*.","In the *dark crater*. It's all the way *"+way(11,13)+"*. Come on."]);s.quest('c12_ice');}
  else if(Q('c12_ice'))await s.say('jesse',['He needs *water*. So we need *ice*.','The dark crater. All the way *'+way(11,13)+'*.']);
}
async function ice(s){
  if(!R('c12_ice')){await s.read('Ice. The sun has never once been in here. It is *four billion* years old, and very cold about it.');return;}
  await s.read(['You reach for the ice. Something on it *hums*.','It\'s a *comet fly*. Comets are made of ice. She thinks this ice is her *mom*.']);s.sfx('meteor');s.flash('#c0f0ff',20);
  await s.wild('cometfly',51,{must:true,noRun:true,boss:true,bg:'moon',music:'boss',name:'COMET FLY'});
  await s.read('You snap off a lump of the oldest ice there is.');await s.show('gift_ice','You got the *VERY OLD ICE!* It has already stuck to your hand.');s.quest('c12_bear');withJesse(s);await s.say('jesse',['*Ice!* That\'s just water that\'s *asleep*.','Let\'s get it to the *doorman*. Back *'+way(39,13)+'*.']);
}
async function bear(s){
  if(R('c12_ticket')){if(over())return s.say('ch12_bear','Evening, *Your Majesty*. Watch the step.');await s.say('ch12_bear',['In you go. I\'m *awake*. I\'m always awake.',...(Q('c12_ticket')?['The big door, just *west* of me. Take a *number* when you get inside.']:[])]);if(await s.yes('ch12_bear','You look dry. Want a *drink?*','Yes, please.','No, thanks.')){s.sfx('bubble');s.heal();s.rest('moon',38,13,'down');await s.read('It\'s water. It is the *best water* you have ever had. Your bugs are all better.');}return;}
  await s.say('ch12_bear',['This is the *back door*. Deliveries only.','Are you a *delivery?*']);await s.read('You show him the sack.');await s.say('ch12_bear','Hm. And where\'s your *badge?*');await s.say('jesse',"We've got *eight*.");await s.wait(30);
  await s.say('ch12_bear',['Those are *Crests*. Oh, my. All of them.','I\'ll have to *check* them. It\'s procedure. I\'m so sorry. I hit pretty hard.']);
  await s.battle({name:'THE DOORMAN',sprite:'bug:tardigrade',team:[['tardigrade',51],['springtail',51],['springtail',51],['tardigrade',52]],bg:'moon',music:'champion',boss:true,money:1000,intro:'Watch your *toes*.',lose:'All in order!'});
  await s.say('ch12_bear',['All in order. All *eight*.','Go on in. The big door, just *west* of me. Wipe your feet. It\'s a *big* floor.','There\'s a *ticket machine* inside. Everybody has to take a *number*.']);s.heal();s.sfx('open');s.quest('c12_ticket');
}
async function moonPost(s){
  if(flag('c12_moonpost'))return s.read('*LAST PICKUP: BILLIONS.* There is a small mustache drawn on it now. In glitter.');
  await s.read(['The Moon\'s own mailbox. *NEXT PICKUP: EVENTUALLY.*','You have something for this.']);
  s.sfx('paper');await s.read('You mail *DEAR MOON*, from Pip. It rattles for a surprisingly long time.');await s.wait(60);s.sfx('rumble');s.shake(2,20);await s.wait(30);s.sfx('ding');
  await s.read(['A drawer slides out. There\'s a card in it, in huge, slow, silver writing.','*1. No.  2. No.  3. Not anymore.  4. Gray.  5. You are.*','*6. Every night.  7. I liked the dog.  8. No.  9. Only the front.*','*10. Yes.  11. YES, PLEASE.*']);
  setFlag('c12_moonpost');await s.give('shinyrock',2,{text:'Underneath it are two *SHINY ROCKS*. From the Moon. *To Pip, and to whoever brought the mail.*'});
}
// ═════════════ 4. THE UNIVERSAL DEPOT ═══════════════════════
const SPOTS={ch12_t1:[[24,22],[36,28],[44,20]],ch12_t2:[[52,28],[34,22]],ch12_t3:[[26,25]]};
const tickAt=id=>SPOTS[id][Math.min(SPOTS[id].length-1,flag('c12_h'+id.slice(6))||0)];
const customers=['q_cube','q_potty','q_coat','ch12_quib','ch12_agent','ch12_mum','ch12_dad','ch12_tot','ch12_hist'];
const SLIDE={t:-1};
const ropes=(x0,x1,ys)=>ys.flatMap(y=>Array.from({length:x1-x0+1},(_,i)=>['queue_rope',x0+i,y,{}]));
const drawn=(type,x,y,o)=>[type,x,y,Object.assign({label:'Talk'},o)];
const seven=()=>!flag('c12_seven');
defMap('depot',{
  name:'THE UNIVERSAL DEPOT',theme:'ch12_hall',music:'depot',bg:'depot',weather:'paper',nohatch:false,start:[29,45],startDir:'up',gates:{door:[29,45],urn:[47,27]},voidColor:'#3a2028',
  backdrop:(g,cx,cy,t)=>hallSky(cx,cy,t),
  drawUnder(g,cx,cy,t){lip('depot',HALL_LIP);rail('depot',HALL_RAIL,false);},
  drawOver(g,cx,cy,t){rail('depot',Object.assign({skip:(x,y)=>y===46},HALL_RAIL),true);if(SLIDE.t>=0){const u=SLIDE.t++;X.drawImage(art('slide',24,20,p=>{parcel(p,3,3,18,5,10,'#c8935a','#d84c48');p.outline();}),Math.round(26*16+u*1.5),7*16+2+Math.round(Math.sin(u*.4)));}},
  rows:[/*depot*/
    '                                                            ',
    '                                                            ',
    '                                                            ',
    '      ################################################      ',
    '      ################################################      ',
    '      """"""""""""""""""""""""""""""""""""""""""""""""      ',
    '      """"""""""""""""""""""""""""""""""""""""""""""""      ',
    '      """"""""""""""""""""""""""""""""""""""""""""""""      ',
    '      ________________________________________________      ',
    '      ________________________________________________      ',
    '      ________________________________________________      ',
    '      ________________________________________________      ',
    '      ____________________""cccc""____________________      ',
    '      ____________________""cccc""____________________      ',
    '  ________________________""cccc""________________________  ',
    '  ________________________""cccc""________________________  ',
    '  ________________________""cccc""________________________  ',
    '  ________________________""cccc""________________________  ',
    '  ________________________""cccc""________________________  ',
    '  ________________________""cccc""________________________  ',
    '  """"""""""""""""""""""""""""""""""""""""""""""""""""""""  ',
    '  """"""""""""""""""""""""""""""""""""""""""""""""""""""""  ',
    '  ________________________""cccc""________________________  ',
    '  ________________________""cccc""________________________  ',
    '  __""""""""""____________""cccc""____________""""""""""__  ',
    '  __""""""""""____________""cccc""____________""""""""""__  ',
    '  __""""""""""____________""cccc""____________""""""""""__  ',
    '  __""""""""""____________""cccc""____________""""""""""__  ',
    '  __""""""""""____________""cccc""____________""""""""""__  ',
    '  __""""""""""____________""cccc""____________""""""""""__  ',
    '  ________________________""cccc""________________________  ',
    '  ________________________""cccc""________________________  ',
    '      ____________________""cccc""____________________      ',
    '      ____________________""cccc""____________________      ',
    '      ____________________""cccc""____________________      ',
    '                      ____""cccc""____                      ',
    '                      ____""cccc""____                      ',
    '                      ____""cccc""____                      ',
    '                      ____""cccc""____                      ',
    '                      ____""cccc""____                      ',
    '                      ____""cccc""____                      ',
    '                      ____""cccc""____                      ',
    '                      ____""cccc""____                      ',
    '                      ____""cccc""____                      ',
    '                          ""cccc""                          ',
    '                          ""cccc""                          ',
    '                          ""cccc""                          ',
    '                                                            ',
    /*end*/],
  objects:[
    // the great counter
    ...[8,14,20,34,40].map((x,i)=>['counter_postal',x,8,{open:[],v:i,text:['*CLOSED.* A small card: "Back in five minutes."','The card has been there so long, it has *moss* on it.']}]),
    ['counter_postal',27,8,{open:[1]}],...[7,13,19,25,26,32,33,39,45].map(x=>['ch12_pillar',x,8,{}]),
    ['pigeonholes',7,5,{}],['pigeonholes',12,5,{}],['pigeonholes',17,5,{}],['pigeonholes',22,5,{}],['pigeonholes',34,5,{}],['pigeonholes',39,5,{}],
    ['ch12_board',26,4,{n:7,if:()=>seven()&&!over()}],['ch12_board',26,4,{n:8,if:()=>!seven()&&!over()}],['ch12_board',26,4,{n:419000002,if:over}],['clock_cosmic',45,3,{}],
    ['trilobite_form',49,4,{label:'Look',usable:()=>true,talk:slip}],
    ['trex_statue_pen',28,22,{text:['*OUR FIRST CUSTOMER.*','"He did try."','His form is on the base. It is stamped *NOT VALID*. He couldn\'t reach the last box.']}],
    // take a number
    ['ticket_machine',31,38,{n:419000001,now:7,id:'ch12_tick',label:'Ticket',usable:()=>true,talk:takeNumber}],['signpost',26,40,{text:['*WEST* Forms. Lost and Found.','*EAST* Stamps. Parcels. Tea. Benches (limited).','*NORTH* Counters 1 to 9,000. *Counter 1 is open.*']}],
    ['letter_bin',23,37,{seed:0}],['letter_bin',36,37,{seed:1}],['plant_pot',23,42,{}],['plant_pot',36,42,{}],['bench',24,43,{}],['bench',34,43,{}],
    // the queue
    ...ropes(17,24,[11,14,17]),...ropes(35,42,[11,17]),['ch12_tent',37,14,{text:['*POSITION 12,000,004.* There is a doormat.','The doormat says *PLEASE WAIT*.']}],
    drawn('ch12_cube_o',19,12,{id:'q_cube',talk:s=>s.say('ch12_cube',flag('gameDone')?['Still here. I like the *people*.']:['I came in to ask what *time* it was.','I have a good feeling about *today*.'])}),
    drawn('ch12_potty',23,12,{id:'q_potty',talk:s=>s.say('ch12_cube',['I was a *seed* when I got here.','Could you turn me *around?* The light\'s on the other side now.'],{name:'A GROWING CUSTOMER'})}),
    drawn('ch12_coat_o',18,15,{id:'q_coat',talk:coat}),
    drawn('ch12_cube_o',36,12,{c:'#e08898',talk:s=>s.say('ch12_cube',['I\'m mailing a *hole*. It\'s for my brother.','They say there\'s nothing in it. I said, *exactly*.'],{name:'ANOTHER CUSTOMER'})}),
    drawn('ch12_orb_o',31,9,{id:'q_orb',label:'Talk',talk:orb}),drawn('ch12_tall_o',26,10,{id:'q_eight',talk:eight}),
    ['signpost',34,33,{text:['*THE LINE ENDS HERE.*','Somebody has crossed out HERE, and drawn an arrow. It points at the *horizon*.']}],
    // forms
    ['ch12_formdesk',4,17,{l:'A',c:'#48a084',tied:1,if:()=>!P('c12_form')}],['ch12_formdesk',12,17,{l:'B',c:'#e0a038',tied:1,if:()=>!P('c12_form')}],['ch12_formdesk',8,23,{l:'C',c:'#5890d0',tied:1,if:()=>!P('c12_form')}],
    ['ch12_formdesk',4,17,{l:'A',c:'#48a084',if:()=>P('c12_form')}],['ch12_formdesk',12,17,{l:'B',c:'#e0a038',if:()=>P('c12_form')}],['ch12_formdesk',8,23,{l:'C',c:'#5890d0',if:()=>P('c12_form')}],
    ['form_giant',3,26,{text:['*FORM 1-A. RETURN TO SENDER.* It is the size of a tennis court.','PLANET, ticked. CONTENTS, ticked. DOG has been crossed out. *Somebody* argued for the dog.']}],['filing_cabinet',2,15,{}],['filing_cabinet',3,15,{seed:1}],['filing_cabinet',16,15,{seed:1}],['stamp_giant',13,28,{text:'Every few minutes it comes down on nothing at all. *LATE.*'}],
    ['velvet_rope',2,21,{}],['ink_pool',14,24,{text:'Ink. Somebody has put a tiny *life preserver* next to it.'}],
    // lost property
    ['desk_reception',20,32,{}],['parcel_stack',18,28,{}],['parcel_stack',21,28,{seed:1}],['parcel',20,30,{v:1}],['parcel',24,30,{v:3}],['crate_stack',17,31,{}],['parcel',19,34,{v:4}],
    ['ch12_boxbig',24,28,{id:'ch12_mimic',label:'Look inside',if:()=>!flag('c12_box'),talk:mimic}],['sign',18,33,{text:['*LOST AND FOUND.*','*IF YOU CAN SEE IT, IT ISN\'T LOST.*']}],
    // stamps, teas, a view
    ['ch12_philately',44,16,{}],['market_stall',52,17,{}],['ch12_urn_t',46,24,{}],['ch12_table',50,24,{id:'ch12_wob',if:seven,label:'Look',talk:wobble}],['ch12_table',50,24,{bare:1,if:()=>!seven(),text:'It wobbles. Mrs. Urn has put a *cookie* under it.'}],
    ['ch12_table',53,27,{bare:1,text:'Two cups. One is still warm. The other is *geology*.'}],['stool',49,25,{}],['stool',52,25,{}],['bench',50,30,{label:'Sit',talk:s=>view(s)}],['bench',53,30,{label:'Sit',talk:s=>view(s)}],['vending',56,15,{}],['plant_pot',43,29,{seed:2}],
    // the waiting room
    ['bench',36,23,{}],['bench',42,23,{}],['bench',36,27,{}],['bench',39,27,{text:['The bench is warm. The *bench* has been here longest.','A small brass plate: *"In memory of whoever is next."*']}],['bench',42,27,{}],['plant_pot',35,23,{seed:0}],['plant_pot',35,27,{seed:1}],['letter_bin',38,30,{seed:2}],['parcel_stack',40,29,{seed:0}],
    ['ch12_bones',39,23,{label:'Look',text:()=>over()?['A skeleton, with a ticket. The ticket says *8*.','They finally got to eight. Somebody has left him a cup of *tea*, so he doesn\'t feel rushed.']:flag('c12_seven')?['A skeleton, with a ticket. The ticket says *8*.','It\'s his *turn*. You say "Excuse me". You say it *louder*.']:['A skeleton, sitting up very *straight*. He is holding a ticket.','It says *8*. He\'s *next*.']}],['plant_pot',57,22,{seed:1}],
    // parcels
    ['ch12_scales',48,8,{id:'ch12_scale'}],['sorting_chute',51,7,{}],['letter_bin',47,11,{seed:2}],['parcel_stack',46,8,{seed:2}],['sign',53,11,{text:['*PARCELS.*','*NO LIQUIDS. NO BLADES. NO KINGS.*']}],
    ['pickup',57,31,{item:{id:'jelly',n:1,flag:'c12_d1'},if:'!c12_d1'}],['pickup',2,31,{item:{id:'coffee',n:1,flag:'c12_d2'},if:'!c12_d2'}],['pickup',37,36,{item:{money:700,flag:'c12_d3'},if:'!c12_d3'}],['pickup',52,14,{item:{id:'honeynet',n:3,flag:'c12_d4'},if:'!c12_d4'}],
  ],
  npcs:[
    {id:'ch12_clerk',sprite:'clerk',x:29,y:7,dir:'down',noturn:true,talk:windowOne},
    {id:'ch12_late',sprite:'ch12_late',x:21,y:31,dir:'down',talk:lateTalk},
    {id:'ch12_a',sprite:'ch12_a',x:5,y:16,dir:'down',noturn:true,talk:s=>forms(s,'a')},{id:'ch12_b',sprite:'ch12_b',x:13,y:16,dir:'down',noturn:true,talk:s=>forms(s,'b')},{id:'ch12_c',sprite:'ch12_c',x:9,y:22,dir:'down',noturn:true,talk:s=>forms(s,'c')},
    {id:'ch12_perf',sprite:'ch12_perf',x:45,y:15,dir:'down',talk:perf},{id:'ch12_heft',sprite:'ch12_heft',x:50,y:11,dir:'down',talk:heft},
    ...TICKS.map(([id,n])=>({id,name:'POSTAGE TICK',sprite:'bug:stamptick',bugSprite:'stamptick',x:()=>tickAt(id)[0],y:()=>tickAt(id)[1],dir:'left',if:()=>Q('c12_stamps')&&flag('c12_perf')&&!flag('c12_'+id.slice(5)),talk:s=>tick(s,id)})),
    {id:'ch12_urn',sprite:'ch12_urn',x:48,y:24,dir:'down',talk:tea},{id:'ch12_shop',sprite:'ch12_shop',x:55,y:17,dir:'down',talk:async s=>{await s.say('ch12_shop',over()?'Everything you need for a *long wait*. Oh! You\'re the one who *didn\'t*.':['Everything you need for a *long wait*.','The sandwiches are from *next* Wednesday. They\'re fresher that way.']);await s.shop(['honey','nectar','jelly','leafwrap','citronella','honeynet','coffee']);}},
    {id:'ch12_quib',sprite:'ch12_quib',x:21,y:15,dir:'down',talk:quib},{id:'ch12_agent',sprite:'ch12_agent',x:26,y:16,dir:'left',talk:agent},
    {id:'ch12_mum',sprite:'ch12_mum',x:36,y:16,dir:'down',talk:s=>s.say('ch12_mum',over()?["We got to the *front!* It was horrible. We went right back to the *end*."]:['We met in this line. He was behind me for a *million years* before he said hello.','I\'d dropped my *glove*.'])},
    {id:'ch12_dad',sprite:'ch12_dad',x:41,y:16,dir:'down',talk:s=>s.say('ch12_dad',["You don't want to *rush* a line. My father stood in this line. We still have his *ticket*.","And we have a great view of the back of that guy's *head*."])},
    {id:'ch12_tot',sprite:'ch12_tot',x:39,y:18,dir:'down',move:'look',talk:s=>s.say('ch12_tot',flag('c12_seven')?['It *MOVED!* I saw it *MOVE!* I\'m going to tell my *grandchildren!*']:["When I grow up, I'm going to be *next!*","Mom says it's good to have a dream."])},
    {id:'ch12_hist',sprite:'ch12_hist',x:40,y:12,dir:'left',talk:s=>s.say('ch12_hist',flag('c12_seven')?["*'And on that day, it became EIGHT.'* I've had to start a new *book*."]:["I am writing the *history* of the line. It's *nine books* long.","So far, they're all about number *seven*."])},
    ...[['ch12_q1',18,12,'up',"I came in for a *refund*. On the *Sun*."],['ch12_q2',22,16,'right',["I've forgotten what's in it. It used to be *ticking*.","It stopped in the ice age. I do *miss* it."]],['ch12_q3',24,15,'up',["It *moved!*","...No. That was *me*."]],['ch12_q4',35,16,'left',["I met someone in this line. He's at four million and six.","We *wave*."]],
      ['ch12_q2',42,12,'up',"I'm not in line. I'm with *him*. ...He was here a *century* ago."],['ch12_q4',20,18,'up','Is this the line for the *bathroom?* Please say yes. ...Please say *yes*.'],['ch12_q1',38,18,'right',['My parcel says *URGENT*.','I\'m not. I\'m having a *great* time.']],['ch12_q3',41,18,'left',"They were on seven when I *left*. I've been around the *galaxy*."]
    ].map(([sp,x,y,dir,text],i)=>({id:'q_x'+i,name:'A CUSTOMER',sprite:sp,x,y,dir,noturn:i===2,talk:s=>s.say('q_x'+i,flag('c12_seven')&&i===2?'It moved. It really, *really* moved. I don\'t know what to *do* with my face.':text,{pic:sp})})),
    {id:'ch12_hop',name:'HOP, LINE CUTTER',sprite:'ch12_tot',x:12,y:33,dir:'right',trainer:{sight:3,team:[['springtail',50],['springtail',50],['cometfly',51]],money:850,intro:'Boing!',lose:'Back of the line. *Again.*',before:["I cut in *line!* It's a sport! Watch! *Boing!*"],won:"I jumped *eleven thousand* people once. In the wrong direction.",after:s=>s.say('ch12_hop','Boing. *(quietly)*')}},
    {id:'q_mop',name:'CLEANER',sprite:'ch12_late',x:33,y:30,dir:'left',move:'wander',range:3,talk:s=>s.say('q_mop',['I mop from that end to *that* end. Takes about nine thousand years.','Then I turn around, and somebody\'s walked on it.',...depotHint()],{pic:'ch12_late'})},
    {id:'q_bear',name:'WATER BEAR',sprite:'bug:tardigrade',bugSprite:'tardigrade',x:40,y:25,dir:'left',move:'wander',range:4,talk:s=>s.read('One of yours. They get *everywhere*. This one has a visitor\'s badge.')},
    {id:'q_jesse',name:'JESSE',sprite:'jesse',x:35,y:32,dir:'up',if:()=>flag('c12_jq')&&!over(),talk:s=>s.say('jesse',P('c12_weigh')?'How are you *there?*':[...[["Four hundred and nineteen million to go. I made a *friend*. He's mailing a hole."],["I'm good at this. You just stand there, and hope, and don't look at the clock.","...What? I've had the *practice*."]][flag('c12_perf')?1:0],...depotHint()])},
  ],
  exits:[{x:29,y:46,w:2,h:1,to:'moon',at:'depot',dir:'down',fixed:true}],
  onEnter:async s=>{if(Q('c12_ticket')&&!flag('c12_hall'))await arrive(s);},
});
thing('ch12_boxbig',{w:1,h:1,size:[34,34],frames:12,fps:4,paint(p){},live(p,o,f){const r=ramp('#d09c68'),k=f===3||f===4?1:0;box(p,3,6-k,28,8,18+k,r);p.rect(15,6-k,4,26+k,'#f4e0b8');for(const x of[8,12,22,26])p.ell(x,18,1.2,1.2,'#3a2030');if(f===7||f===8){p.rect(8,16,4,3,'#fff');p.rect(22,16,4,3,'#fff');p.rect(10,17,2,2,'#301828');p.rect(23,17,2,2,'#301828');}p.rect(6,23,10,6,'#fbf4e0');txt(p,'YOU',11,23.4,'#5c4858');p.outline('auto',{k:.42});p.behind=true;p.ell(17,31,15,2.4,'#1410324a');p.behind=false;}});
/** Mailing yourself takes five stops, all over the hall. Anybody who works here can tell you the next one, and which way it is. */
const ticksOut=()=>{const n={};for(const[id]of TICKS)if(!flag('c12_'+id.slice(5))){const w=way(...tickAt(id));n[w]=(n[w]||0)+1;}return Object.keys(n).map(w=>NUM[n[w]].toLowerCase()+' *'+w+'*').join(', ');};
const depotHint=()=>{const q=G.quest,L=q==='c12_window'?'*Window One* is open. Straight up the carpet, *'+way(29,8)+'*.':
  q==='c12_box'?(flag('c12_late')?'Mr. Late said the box marked *YOU*. It\'s *'+way(24,28)+'*.':'You need a *box?* Try *Mr. Late*, at Lost and Found. He\'s *'+way(21,31)+'* of here.'):
  q==='c12_form'?(flag('c12_f_c')?'Forms? Go back to Desk *A*. It\'s *'+way(5,18)+'* of here.':flag('c12_f_b')?'Forms? Desk *C* is next. It\'s *'+way(9,24)+'* of here.':flag('c12_f_a')?'Forms? Desk *B* is next. It\'s *'+way(13,18)+'* of here.':'You need a *form?* Start with Desk *A*. It\'s *'+way(5,18)+'* of here.'):
  q==='c12_stamps'?(flag('c12_perf')?'I can see your loose *stamps!* There\'s '+ticksOut()+'.':'You need *stamps?* Miss Perf has them. She\'s *'+way(45,16)+'* of here.'):
  q==='c12_weigh'?'All stamped? Then see *Mr. Heft*, at Parcels. He\'s *'+way(50,12)+'* of here.':'';return L?[L]:[];};
async function arrive(s){
  setFlag('c12_hall');withJesse(s);s.rest('depot',29,45,'up');s.bars(true);await s.wait(30);await s.walk('player','u3',{speed:12});await s.wait(16);
  await s.pan(29,24,90);await s.wait(20);await s.pan(29,7,90);await s.wait(60);await s.camBack(60);await s.wait(20);
  await s.say('jesse','It\'s a *post office*.');await s.wait(20);await s.pan(8,20,70);await s.wait(10);await s.pan(53,18,140);await s.wait(70);await s.say('jesse','It has a *horizon*. It\'s *indoors*.');await s.wait(30);await s.camBack(50);await s.say('jesse','There\'s the *ticket machine*. Just up ahead, *'+way(31,38)+'*. We need a *number*.');s.bars(false);
}
async function takeNumber(s){
  if(!Q('c12_ticket'))return s.read(over()?'The machine offers you *419,000,002*. You let somebody else have it.':Q('c12_window')?['You already have a ticket.','*Window One* is straight up the carpet, to the *north*.']:['You already have a ticket.','One is the *correct* number of tickets.']);
  s.bars(true);s.sfx('click');await s.wait(20);s.sfx('paper');await s.read('You take a ticket. It keeps *coming*.');s.sfx('paper');await s.wait(24);s.sfx('paper');await s.wait(24);s.sfx('paper');await s.wait(24);
  await s.read('*419,000,001.*');await s.wait(30);await s.pan(29,6,80);s.sfx('ding');await s.wait(90);await s.camBack(50);await s.wait(30);
  await s.say('jesse','What number did *we* get?');await s.read('You show Jesse the ticket.');await s.wait(50);await s.say('jesse','And what number are they *on?*');await s.wait(60);await s.emote('jesse','...',60);
  await s.say('jesse','Okay.');await s.wait(40);await s.say('jesse','I should have brought a *book*.');await s.give('ticket',1);
  await s.say('jesse',['See that big counter, way up *north?* *Window One* is open.','Somebody up there must be able to *do* something. Let\'s go *ask*.']);s.bars(false);s.quest('c12_window');
}
const ahem=async s=>{for(const id of[...customers.filter(c=>World.ent(c))]){s.face(id,'player');}s.sfx('crowd');await s.wait(10);await s.say('ch12_all','*AHEM.*',{pic:null,name:'EVERYONE IN LINE'});};
async function windowOne(s){
  if(over())return s.say('ch12_clerk',['*FOUR HUNDRED AND NINETEEN MILLION AND TWO!*','...I went home, you know. For a *whole evening*. It was wonderful. Then I came back.']);
  if(!Q('c12_window')){await s.say('ch12_clerk',R('c12_box')?[...[['*Customers* wait in line. *Parcels* don\'t.','I would never tell anybody to *do* it. I am only saying what the *rule* is.'],['Box, form, stamps. In *that* order. One man did it backwards. He\'s a *postcard* now.']][flag('c12_box')?1:0],...depotHint()]:['*NUMBER?*','...No number? The *ticket machine* is by the front door. All the way *south*.']);return;}
  s.bars(true);withJesse(s);if(World.player.x!==28)await s.walk('player',[28,9],{speed:10,ghost:true});s.face('player','up');s.place('jesse',29,9,'up');await ahem(s);await s.wait(20);await s.say('ch12_clerk','*Number?*');
  const i=await s.choose('ch12_clerk','*Number?*',['419,000,001.','Seven.','It\'s urgent. It\'s the end of the world.']);
  if(i===0)await s.say('ch12_clerk','Super. *Almost* there.');else if(i===1)await s.say('ch12_clerk','Number seven is being *served*.');else await s.say('ch12_clerk','That\'s *window two*.');
  await s.wait(20);await s.say('ch12_orb',['I had it a *minute* ago. I had it when I came *in*.','It\'s a little ticket, with a *seven* on it. Oh, I am so sorry, everybody.'],{pic:null});await s.wait(20);
  await s.say('ch12_clerk','She has been looking for it for *three hundred and ninety million years*.');await s.say('ch12_clerk','I can\'t call *eight* until I\'ve had *seven*. *Order* is all we have.');await s.wait(40);
  SLIDE.t=0;s.sfx('roll');await s.wait(70);await s.read('A *parcel* slides along the counter. The clerk stamps it without looking. It goes through a little flap and is gone.');SLIDE.t=-1;s.sfx('stamp');await s.wait(40);
  await s.say('jesse','How come *that* gets to go?');await s.say('ch12_clerk','That? That\'s a *parcel*.');await s.wait(40);await s.say('ch12_clerk','*Customers* wait in line. *Mail* never waits.');await s.wait(60);
  s.face('jesse','player');await s.wait(40);s.face('player','jesse');await s.wait(50);await s.say('jesse','*No.* No way. We are not *mailing* you.');await s.wait(50);await s.say('jesse','...How much do you *weigh?*');await s.wait(40);
  await s.say('ch12_clerk',['*Mailing of Self*. You need a *box*, a *Form 1-B*, and some *stamps*. In that order.','It\'s *very* popular.']);await s.say('jesse','Is it?');await s.say('ch12_clerk','No.');await s.wait(20);
  await s.say('jesse',["One of us has to keep our *place*. In case it doesn't work.","I'll do it. I'm good at *waiting*."]);await s.wait(50);await s.say('jesse','I\'ve had the practice.');
  await s.walk('jesse',[29,17],{speed:7});   // off down the hall, to the back of the queue
  setFlag('c12_jq');s.companion(null);World.refresh();await s.say('ch12_clerk',['The *box* comes first. *Lost and Found* has boxes. Ask for *Mr. Late*.','He is way down *'+way(21,31)+'*, on the *west* side of the carpet.']);s.bars(false);s.quest('c12_box');s.toast('Jesse is keeping your place.');
}
// ── a box ──
async function lateTalk(s){
  if(!R('c12_box'))return s.say('ch12_late',["If it's *here*, it isn't lost. If it's lost, it isn't here.","I have never once been able to *help* anybody."]);
  if(P('c12_box'))return s.say('ch12_late',["One box, out. I had to start a *new column*.",'It says *OUT*. I drew a little star next to it.',...depotHint()]);
  const row=()=>'It\'s in the back row, just *'+way(24,29)+'* of here. The big one marked *YOU*. It\'s been *breathing*.';
  if(flag('c12_late'))return s.say('ch12_late',row());
  await s.say('ch12_late',['A box. About your size.','...Is it *lost?* It has to be lost. I can\'t just hand out *boxes*.']);
  const i=await s.choose('ch12_late','Is it lost?',['*I* am.','Yes.','It will be.']);await s.say('ch12_late',i===0?'*(He writes that down very gently.)*':i===1?'Then it isn\'t... Hang on. No. *Yes.* Good.':'*Forward planning.* I like that.');
  await s.say('ch12_late',row());setFlag('c12_late');World.refresh();
}
async function mimic(s){
  if(!Q('c12_box')||!flag('c12_late')){await s.read('A cardboard box. It is just your size. It has *air holes*. It has gone very still.'+(Q('c12_box')?' You should probably *ask* first. The man at the desk is *'+way(21,31)+'* of here.':''));return;}
  s.bars(true);await s.read(['A cardboard box, just your size.','It has *air holes*. It has *YOU* written on it. It is trying very hard not to blink.']);s.sfx('chomp');await s.emote('player','!',30);
  await s.wild('mimic',52,{must:true,noRun:true,boss:true,bg:'depot',music:'battle',name:'PARCEL MIMIC'});
  setFlag('c12_box');World.refresh();await s.read(['The mimic is very embarrassed. It has been a box for so long that it has a *box of its own*.','It gives you the box. It goes off to *think* about its life.']);await s.show('gift_box','You got *A BOX!* It smells like somebody else\'s vacation.');await s.say('ch12_late',['You *found* something! Nobody ever *finds* anything here!','Next is the *form*. There are three desks, *'+way(5,18)+'* of here. Start with Desk *A*.']);s.bars(false);s.quest('c12_form');
}
// ── a form ──
async function forms(s,d){
  const W='ch12_'+d;
  if(!R('c12_form'))return s.say(W,{a:['Can\'t get up. *Red tape.*','It\'s around my *ankles*. It\'s around everybody\'s ankles.'],b:'Is it Tuesday? I was told it would be over by *Tuesday*.',c:'I used to have *legs*, you know. I think I still do.'}[d]);
  if(P('c12_form'))return s.say(W,{a:['I went for a *walk*. I went all the way to Desk B.',...depotHint()],b:'Desk A came to *see* me! We\'ve been sending each other forms forever. She\'s *tall*.',c:'I found my legs! They were under the *desk* the whole time.'}[d]);
  if(flag('c12_f_c')&&d==='a'){await redTape(s);return;}
  if(d==='a'){await s.say(W,['Form 1-B? *Mailing of Self?* I just need your *pink slip*.','Desk *B* does those. Just *east* of me.']);if(!flag('c12_f_a'))setFlag('c12_f_a');}
  else if(d==='b'){if(!flag('c12_f_a'))return s.say(W,'Desk *A* first. Just *west* of me. There is an *order*. There is an order to *everything*.');if(flag('c12_f_c'))return s.say(W,'Desk *A* wants you now, I think. Just *west*. ...Is the floor *moving?*');await s.say(W,['A pink slip? Of course. I just need your *blue slip*.','Desk *C* does those. Just *southwest* of me.']);setFlag('c12_f_b');}
  else{if(!flag('c12_f_b'))return s.say(W,flag('c12_f_a')?'Not me yet. You want Desk *B*. Just *northeast* of me.':'Not me yet. You start with Desk *A*. Just *northwest* of me.');if(flag('c12_f_c'))return s.say(W,'Desk *A*. Just *northwest* of me. ...Is the floor *moving?*');await s.say(W,'A blue slip? Of course! I just need your *Form 1-B*.');await s.wait(50);await s.say(W,'You get that from Desk *A*. Just *northwest* of me.');await s.wait(50);await s.emote('player','...',60);setFlag('c12_f_c');s.sfx('rustle');s.shake(1,16);await s.read('Something red, under the desks, pulls itself a little *tighter*.');}
  World.refresh();
}
async function redTape(s){
  s.bars(true);await s.say('ch12_a','Oh, you\'re back! Do you have your *pink sl...*');const i=await s.choose('ch12_a','...',['No.','I\'m going to cut the red tape.','(Look under the desk)']);
  if(i===1){await s.wait(20);await s.say('ch12_a','People *say* that.');}else if(i===0)await s.say('ch12_a','No. Nobody ever *does*. ...Why is the floor moving?');
  s.sfx('rumble');s.shake(3,40);await s.read(['All the red tape in the room is *one piece*.','It has a *face*.']);
  await s.battle({name:'RED TAPE',sprite:'bug:redtape',team:[['redtape',52],['stamptick',52],['redtape',53]],bg:'depot',music:'boss',boss:true,money:0,intro:'Please hold. Please hold. Please hold.',lose:'*(It lets go.)*'});
  s.flash('#fff',14);s.sfx('stamp');await s.wait(16);s.sfx('stamp');await s.wait(10);s.sfx('stamp');await s.say('ch12_b','I can feel my *FEET!*');await s.say('ch12_c','We have *FEET?*');await s.wait(20);
  await s.say('ch12_a','*Form 1-B!* Take it! Take it! Quick, while nothing\'s *stopping* me!');
  await s.read('*FORM 1-B. MAILING OF SELF.* There is a pen. On a chain. The chain has been *cut*.');
  setFlag('c12_f1',await s.choose(null,'*CONTENTS:*',['One person','One person, one king','Mostly sandwiches']));s.sfx('type');
  setFlag('c12_f2',await s.choose(null,'*FRAGILE?*',['Yes','No','Depends who\'s asking']));s.sfx('type');
  setFlag('c12_f3',await s.choose(null,'*IF UNDELIVERED, RETURN TO:*',['Home','Jesse','I hadn\'t thought about it']));s.sfx('type');await s.wait(30);s.sfx('stamp');
  await s.read('*FORM 1-B* is stamped by all three desks at once. They hold *hands* while they do it.');await s.say('ch12_a',['Now you need *stamps!* Miss Perf has them.','She\'s all the way *'+way(45,16)+'*, past the carpet. *Run!* I would! I have *feet!*']);s.bars(false);s.quest('c12_stamps');
}
// ── stamps ──
async function perf(s){
  if(!R('c12_stamps'))return s.say('ch12_perf',["*Shh!* No sudden moves. No *coughing*. They're on the *sheet*.","Postage Ticks. You don't lick them. They lick *you*."]);
  if(P('c12_stamps'))return s.say('ch12_perf',over()?"They've had *babies!* We're doing them as a book of twelve!":['You look *great*. Very well stamped.',...depotHint()]);
  if(flag('c12_perf'))return s.say('ch12_perf',[NUM[3-stuck()]+' still loose! There\'s '+ticksOut()+'!','Just walk up and *grab* them. And please don\'t *sneeze*.']);
  await s.say('ch12_perf',['For a *person?* That\'s three stamps. Ours are *alive*. They\'re *Postage Ticks*.','Two small ones and a *Special Delivery*. Now, whatever you do, don\'t...']);s.face('ch12_perf','down');await s.emote('player','sweat',30);await s.read('You sneeze.');s.sfx('pop');s.sfx('escape');s.burst([45,15],'spark',10);setFlag('c12_perf');World.refresh();await s.emote('ch12_perf','!',30);
  await s.say('ch12_perf',['*THE STAMPS!* They got *loose!* They\'re all over the hall!','There\'s '+ticksOut()+'! Walk up to them and *grab* them!','Be quick! And try to look like an *envelope!*']);
}
async function tick(s,id){
  const k='c12_h'+id.slice(6),h=flag(k)||0,big=id==='ch12_t3';s.face(id,'player');await s.emote(id,'!',14);
  if(h<SPOTS[id].length-1){s.sfx('escape');await s.jump(id,3);await s.read([['It licks your hand, and is *gone*.','It says *BOING*. You didn\'t know they could say that.'],['It looks you up and down. *Not enough postage.* It leaves.']][id==='ch12_t1'?0:1][id==='ch12_t1'?h:0]);const[x,y]=SPOTS[id][h+1];const e=World.ent(id);e.hidden=false;World.burst(e.px+8,e.py+8,'spark',6);setFlag(k,h+1);World.place(e,x,y);World.refresh();s.toast('There it goes!');await s.say('ch12_perf','It went *'+way(x,y)+'!* After it!',{name:'MISS PERF, SHOUTING'});return;}
  if(big){await s.read(['This one is the size of a *dinner plate*. The picture on it is *itself*.','SPECIAL DELIVERY. It puts its feet apart.']);await s.wild('stamptick',53,{must:true,noRun:true,boss:true,bg:'depot',music:'boss',name:'SPECIAL DELIVERY'});}
  s.sfx('stamp');setFlag('c12_'+id.slice(5));World.refresh();
  await s.read(big?'It sighs, and sits down in the middle of your *forehead*. It says *FIRST CLASS*.':id==='ch12_t1'?'Out of breath. It sticks itself to your *left ear*.':'It gives up, very politely, and sticks itself to your *chin*.');
  if(stuck()===3){s.sfx('fanfare');await s.read('You are now *correctly stamped*.');s.quest('c12_weigh');await s.say('ch12_perf',['*Beautiful!* Now go get *weighed!*','Mr. Heft, at *Parcels!* He\'s *'+way(50,12)+'* of you!'],{name:'MISS PERF, SHOUTING'});}
  else await s.say('ch12_perf','You *got* one! '+NUM[3-stuck()]+' to go! There\'s '+ticksOut()+'!',{name:'MISS PERF, SHOUTING'});
}
// ── into the post ──
async function heft(s){
  if(over()){await s.say('ch12_heft','You were my *best one*.');if(await s.yes('ch12_heft','Going through again? No stamps. You\'re *staff*.','Mail me.','Not today.')){s.bars(true);await s.fadeOut(16);s.sfx('stamp');s.shake(6,20);await s.wait(30);await express(s);s.bars(false);await s.warp('sorting','door','right','fade');}return;}
  if(!Q('c12_weigh'))return s.say('ch12_heft',over()?'You were my *best one*.':R('c12_belt')?'...':['Box. Form. Stamps.','No box, no form, no stamps: that\'s not a *parcel*. That\'s a *person*.',...depotHint()]);
  s.bars(true);
  if(!flag('c12_qbeat')){await s.say('ch12_heft',['Box. Form. *Stamps.* Well, look at *that*.','It\'s all in *order*. You can go *straight* th...']);s.music(null);await s.wait(30);for(const e of World.ents)if(e.kind==='npc'&&e.id!=='ch12_heft')s.face(e.id,'player');s.face('player','left');await s.wait(50);
    await s.say('ch12_all','*Excuse* me.',{pic:null,name:'EVERYONE IN LINE'});await s.wait(40);await s.pan(30,14,50);await s.wait(70);await s.read('Four hundred and nineteen million people have turned *around*.');await s.camBack(30);await s.say('ch12_all','There is a *LINE*.',{pic:null,name:'EVERYONE IN LINE'});
    s.heal();await s.battle({name:'THE LINE',sprite:'ch12_agent',name2:'(ALL OF IT)',sprite2:'ch12_mum',team:[['springtail',50],['beanmoth',50],['radiocockroach',51],['cyberant',51],['cometfly',51]],bg:'depot',music:'boss',boss:true,money:1900,intro:'*Ahem.*',lose:'Well! How *rude*.'});
    setFlag('c12_qbeat');s.mapMusic();await s.wait(20);await s.read('There is a long silence. Then somebody, about nine million places back, shouts *"GOOD FOR THEM!"*');}
  await s.say('ch12_heft','Up on the *scale*.');await s.walk('player',[49,10],{speed:10});s.place('player',49,10,'down');s.sfx('clang');await s.wait(30);await s.say('ch12_heft',['*Hm.* You\'re fine. It\'s your *roly-poly*.','The scale says he weighs as much as *everybody on Earth*.']);await s.wait(20);
  await s.say('ch12_heft','And where\'s it going?');await s.read('You point at the other side of the counter.');await s.wait(40);await s.say('ch12_heft',['That\'s *twelve feet* away.','It\'ll take three to five business *centuries*.']);await s.wait(30);await s.say('ch12_heft','Or there\'s *Express*.');
  await s.wait(20);const j=World.ent('q_jesse');if(j){s.place('q_jesse',45,14,'up');await s.walk('q_jesse',[49,12],{speed:9});s.face('q_jesse','up');}
  await s.say('jesse',["I left the *kettle* in line for us. They respect a kettle."]);await s.wait(40);await s.say('jesse',["It's just.","Every time you get *into* something, I don't see you for *ten years*."]);await s.wait(30);
  const i=await s.choose('jesse','...',['Ten *minutes*.','Come with me.','(Give Jesse your hat)']);
  await s.say('jesse',i===0?'I\'m *counting*.':i===1?"They'd charge us *double*. Go on. I'm fine. I've got the guy with the *hole* to talk to.":'...I look *ridiculous*. Thanks.');await s.wait(40);
  await s.read('You get into the box. Jesse folds the lid over.');await s.fadeOut(30);await s.wait(40);await s.say('jesse','One. Two. Three. F...',{pic:null});s.sfx('stamp');s.shake(6,20);await s.wait(30);await express(s);s.sfx('drop');await s.wait(40);s.sfx('squeak');await s.wait(50);
  s.companion(null);s.bars(false);s.quest('c12_belt');await s.warp('sorting','door','right','fade');
}
// ── EXPRESS ─────────────────────────────────────────────────
// Four metres, the long way round. Hop for the loose change.
const TUBE={W:1720,rooms:[[0,250,'EXPRESS'],[250,520,'MIDDLE OF THE LINE'],[520,780,'SPARE TUESDAYS'],[780,1010,'LEFT SOCKS'],[1010,1210,'RIGHT SOCKS'],[1210,1480,''],[1480,1720,'PLEASE DO NOT WAKE']],
  y:x=>124+Math.sin(x*.0125+2.4)*26+Math.sin(x*.031)*9,
  coins:[[150,1],[176,1],[330,0],[352,1],[374,1],[600,1],[622,0],[644,1],[820,0],[842,1],[864,1],[886,0],[1090,1],[1112,1],[1290,1],[1312,0],[1334,1],[1356,1],[1560,1],[1582,0]],
  folk:[[270,'ch12_q1'],[288,'ch12_q2'],[306,'ch12_mum'],[322,'ch12_dad'],[344,'ch12_q3'],[364,'ch12_q4'],[396,'clerk'],[414,'ch12_agent'],[438,'ch12_q2'],[456,'ch12_hist'],[474,'ch12_q1'],[494,'ch12_tot']]};
const sock=(p,x,y,c,f=1)=>{const d=mix(c,'#30203c',.35);p.rect(x,y,4,8,c);p.rect(f>0?x:x-3,y+6,7,3,c);p.rect(x,y,4,2,'#fff6e0');p.rect(x,y+3,4,1,d);p.rect(f>0?x+5:x-3,y+6,2,3,d);};
const tubePic=()=>art('tube',TUBE.W,216,p=>{
  // the hall wall, and the queue under it
  const wall=(x0,x1,a,b)=>{for(let y=0;y<216;y++)p.rect(x0,y,x1-x0,1,mix(a,b,y/216));};
  const holes=(x0,x1,y0,y1,k=1)=>{for(let y=y0;y<y1;y+=14)for(let x=x0;x<x1;x+=16){p.rect(x,y,15,13,'#5a3830');p.rect(x+1,y+1,13,11,'#2c1c28');p.rect(x,y+12,15,1,'#c08850');const h=hash2(x,y,3);if(h<.72*k){const c=['#fff0d0','#e8b8a0','#a8c8d8','#d8a860'][(h*50|0)%4];p.rect(x+2,y+11-(h*9|0)%8,4,(h*9|0)%8+1,c);p.rect(x+7,y+7,5,5,mix(c,'#905848',.4));}}};
  wall(0,520,'#b8805c','#7c4c48');holes(4,250,46,200);p.rect(0,196,520,20,'#d8c09c');p.rect(0,196,520,2,'#f0dcb8');for(let x=0;x<520;x+=26)p.rect(x,198,1,18,'#b89c78');
  for(let x=262;x<520;x+=44){p.rect(x,46,26,66,'#8c5c4c');p.rect(x+1,47,24,64,'#f8e0a8');p.rect(x+12,47,2,64,'#8c5c4c');p.rect(x+1,76,24,2,'#8c5c4c');}for(let x=256;x<520;x+=22){p.rect(x,186,2,18,'#d8a840');p.rect(x-1,184,4,3,'#f8e090');p.rect(x-2,203,6,2,'#a87828');}p.rect(256,189,264,2,'#a82c44');p.rect(256,191,264,1,'#701c34');
  // Tuesdays
  wall(520,780,'#405870','#2c3c58');for(let r=0;r<5;r++){const y=62+r*30;p.rect(526,y+22,248,3,'#a87850');p.rect(526,y+25,248,2,'#5c3c34');for(let i=0;i<9;i++){const x=530+i*27;if(r===3&&i===4||r===0&&i===4&&0){p.rect(x+2,y+14,18,8,'#fff6e0');p.rect(x+2,y+14,18,1,'#ffffff');txt(p,'1 OUT',x+11,y+16,'#c04048',TINY);continue;}const c=['#d8a868','#c89058','#e0b880'][(i+r)%3];p.rect(x,y+4,22,18,c);p.rect(x,y+4,22,3,mix(c,'#ffffff',.4));p.rect(x+21,y+4,1,18,mix(c,'#503028',.5));p.rect(x+4,y+10,14,8,'#fff6e0');txt(p,'TUE',x+11,y+11.4,'#4a3a48',TINY);}}
  // socks, and sock
  wall(780,1010,'#f0d8b0','#c89878');for(let i=0;i<520;i++){const x=782+hash2(i,1)*220,top=54+Math.pow(Math.abs((x-895)/115),2)*70,y=210-Math.pow(hash2(i,2),.8)*(210-top);sock(p,x|0,y|0,['#d85868','#5890d0','#58a870','#e0a838','#8868b8','#e88850','#50a8a8'][i%7],1);}
  wall(1010,1210,'#282440','#1c1830');p.poly([[1098,40],[1122,40],[1150,206],[1070,206]],'#443c60');p.poly([[1104,40],[1116,40],[1136,206],[1084,206]],'#5c5078');p.ell(1110,204,34,6,'#8878a0');p.rect(1096,182,28,22,'#f0ecf8');p.rect(1096,182,28,3,'#ffffff');p.rect(1120,185,4,19,'#b8b0cc');p.rect(1092,202,36,4,'#d0c8e0');p.rect(1091,176,38,6,'#c04058');p.rect(1091,176,38,2,'#e87888');sock(p,1112,166,'#5890d0',-1);
  // a window on the outside
  wall(1210,1480,'#070a20','#141440');for(let i=0;i<130;i++){const x=1212+hash2(i,5)*266|0,y=hash2(i,6)*214|0;p.set(x,y,i%5?'#8098d8':'#fff6d8');}for(let y=0;y<216;y++)for(let x=1214;x<1480;x++){const d=Math.hypot(x-1330,(y-262)*1.0);if(d<96){const h=hash2(x>>3,y>>3,5);p.set(x,y,d>93?'#e8ecf8':h<.22?'#a8acc8':'#c4c8dc');}}for(const[x,y,r]of[[1300,186,9],[1350,196,13],[1372,184,5],[1326,206,6]]){p.ell(x,y,r,r*.5,'#9498b8');p.ell(x,y+1,r*.8,r*.36,'#7c80a4');}
  // somebody asleep in the dark
  wall(1480,1720,'#181428','#0c0a18');for(let i=0;i<26;i++){const x=1484+hash2(i,8)*230,y=150+hash2(i,9)*60;p.rect(x,y,9,6,mix('#302848','#483c60',hash2(i,3)));}
  for(const[a,b]of TUBE.rooms.slice(1).map(r=>[r[0],0])){p.rect(a-5,0,10,216,'#4c3440');p.rect(a-5,0,2,216,'#8c6458');p.rect(a+3,0,2,216,'#2c1c2c');for(let y=8;y<216;y+=24)p.rect(a-1,y,2,2,'#c08850');}
  for(const[a,b,t]of TUBE.rooms){if(!t)continue;const w=txtW(t,BOLD)+18,x=Math.round((a+b)/2-w/2);p.rect(x+6,14,1,8,'#c0a070');p.rect(x+w-7,14,1,8,'#c0a070');p.rect(x,22,w,17,'#5c3c34');p.rect(x+1,23,w-2,15,'#fff6e0');p.rect(x+1,36,w-2,2,'#d8c090');txt(p,t,x+w/2,26.4,t==='EXPRESS'?'#c04048':'#4a3a48',BOLD);}
});
const express=async s=>{s.sfx('whoosh');s.bars(false);s.music('sorting');const ride=s.scene('ch12_tube');await s.fadeIn(6);const n=await ride;s.music(null);if(n){G.money+=n*50;s.sfx('coin');await s.say(null,'You found *'+n*50+' coins* of loose change in the pipe. It\'s all in your *shoe* now.');}};
Scenes.register('ch12_tube',{
  enter(){this.n=0;this.x=20;this.z=0;this.vz=0;this.got=0;this.c=TUBE.coins.map(()=>0);this.fx=[];this.end=0;},
  leave(){Fx.cover=1;},
  hit(){return Input.pressed('a')||!!Input.tap;},
  update(){this.n++;const quick=typeof Test!=='undefined'&&Test.fast,x=this.x,sl=TUBE.y(x+4)-TUBE.y(x-4);if(this.hit()&&this.z<=0){this.vz=3.1;this.z=.01;Sfx('hop');}Input.tap=null;if(this.z>0){this.z+=this.vz;this.vz-=.24;if(this.z>17){this.z=17;this.vz=Math.min(this.vz,-.4);Sfx('bump',{v:.4});}if(this.z<=0){this.z=0;Sfx('land',{v:.4});}}
    this.x+=(clamp(this.n/40,.15,1)*(2.5+clamp(sl*.35,-.9,1.7)))*(quick?14:1);if(this.n%30===0)Sfx('roll',{v:.25});
    TUBE.coins.forEach(([cx,hi],i)=>{if(!this.c[i]&&Math.abs(this.x-cx)<9&&(hi?this.z>6:this.z<9)){this.c[i]=1;this.got++;Sfx('coin');for(let k=0;k<6;k++)this.fx.push({x:cx,y:TUBE.y(cx)-(hi?14:-2),vx:rnd(-1.4,1.4),vy:rnd(-1.6,.4),t:16});}});
    for(const f of this.fx){f.x+=f.vx;f.y+=f.vy;f.t--;}this.fx=this.fx.filter(f=>f.t>0);if(this.x>TUBE.W-90&&!this.end){this.end=1;Sfx('fall');}if(this.end&&this.end++>(quick?2:34))Scenes.pop(this.got);},
  draw(){const n=this.n,cx=clamp(this.x-86,0,TUBE.W-240);X.save();X.scale(2,2);X.imageSmoothingEnabled=false;X.drawImage(tubePic(),-Math.round(cx),0);X.translate(-Math.round(cx),0);const see=(x,m=20)=>x>cx-m&&x<cx+240+m;
    for(const[x,id]of TUBE.folk)if(see(x)){const near=Math.abs(x-this.x)<40;Chars.draw(X,id,x,194-(near?Math.abs(Math.sin(n*.25+x))*4:0),x<this.x?'right':'left',0,{});}
    if(see(314)){X.fillStyle='#e85878';const y=166+Math.round(Math.sin(n*.08)*2);X.fillRect(311,y,3,2);X.fillRect(315,y,3,2);X.fillRect(311,y+2,7,2);X.fillRect(312,y+4,5,1);X.fillRect(313,y+5,3,1);X.fillRect(314,y+6,1,1);}
    // Old Seventeen, going the wrong way
    if(see(1330,180)){const b=BugArt.get('cicada',{frame:(n>>2)%2}),bx=1452-(this.x-1230)*.62,by=62+Math.sin(n*.06)*6;X.drawImage(b,Math.round(bx-b.width/2),Math.round(by-b.height/2));PX.rect(bx-24,by+28,50,17,'#5c3c34');PX.rect(bx-23,by+29,48,15,'#fff6e0');txt(PX,'BACK IN',bx+1,by+31,'#4a3a48',TINY);txt(PX,'17 YEARS',bx+1,by+37,'#c04048',TINY);}
    // whoever it is wakes up a bit
    if(see(1610,90)){const w=clamp((this.x-1510)/40,0,1),bl=n%70<5?0:1,h=1+Math.round(15*w*bl);for(const ex of[1576,1644]){X.fillStyle='#f8d858';X.beginPath();X.ellipse(ex,74,17,h,0,0,7);X.fill();if(h>5){X.fillStyle='#e89030';X.beginPath();X.ellipse(ex,76,12,h*.7,0,0,7);X.fill();X.fillStyle='#181020';const lx=clamp((this.x-ex)*.08,-8,8);X.fillRect(Math.round(ex+lx-3),76-Math.round(h*.6),6,Math.round(h*1.2));X.fillStyle='#fff';X.fillRect(Math.round(ex+lx-6),69,3,3);}}}
    // the pipe
    const Y=TUBE.y;for(let x=Math.floor(cx);x<cx+240;x++){const y=Math.round(Y(x));X.fillStyle='rgba(190,240,250,.20)';X.fillRect(x,y-24,1,46);X.fillStyle='#e8fcff';X.fillRect(x,y-25,1,1);X.fillStyle='rgba(120,190,220,.9)';X.fillRect(x,y-24,1,1);X.fillRect(x,y+20,1,2);X.fillStyle='#4c7890';X.fillRect(x,y+22,1,1);if(x%31<17){X.fillStyle='rgba(255,255,255,.45)';X.fillRect(x,y-20,1,2);}}
    TUBE.coins.forEach(([x,hi],i)=>{if(this.c[i]||!see(x))return;const y=Math.round(Y(x))-(hi?14:-6),w=[7,5,2,5][(n>>3)%4];PX.rect(x-w/2,y-4,w,8,'#a86c18');PX.rect(x-w/2,y-4,w,7,'#f8d048');if(w>3)PX.rect(x-w/2+1,y-3,1,4,'#fff6c0');});
    const x=this.x,a=Math.atan2(Y(x+5)-Y(x-5),10)+(this.z>0?this.vz*.05:0),py=Y(x)+20-this.z;X.save();X.translate(Math.round(x),Math.round(py));X.rotate(Math.round(a*12)/12);PX.rect(-12,-21,24,21,'#4c2c28');PX.rect(-11,-20,22,19,'#d09c68');PX.rect(-11,-20,22,5,'#e8c08c');PX.rect(-2,-20,4,19,'#f4e0b8');PX.rect(3,-6,7,4,'#fff6e0');for(const h of[-8,4]){PX.rect(h,-14,5,4,'#2c1c28');if(n%90>6){PX.rect(h+1,-13,3,3,'#fff');PX.rect(h+2,-13+(this.z>0?0:1),2,2,'#2c1c28');}}X.restore();
    for(let k=Math.floor(cx/62);k<=cx/62+5;k++){const x=k*62,y=Math.round(Y(x));PX.rect(x-3,y-27,6,51,'#6c4818');PX.rect(x-2,y-27,4,50,'#d8a030');PX.rect(x-2,y-27,1,50,'#fff0b0');}
    for(const f of this.fx)PX.rect(f.x,f.y,2,2,f.t%4<2?'#fff6c0':'#f8d048');
    X.restore();
    if(this.got)T('Loose change: '+this.got,GW-16,GH-18,20,'#ffffff','right','bold');if(this.n<260&&!this.got)UI.footer([['a','Hop']]);
    const fd=this.n<14?1-this.n/14:this.end?clamp((this.end-10)/20,0,1):0;if(fd>0){X.globalAlpha=fd;X.fillStyle='#000';X.fillRect(0,0,GW,GH);X.globalAlpha=1;}}
});
// ── round the houses ──
async function orb(s){
  if(!flag('c12_seven')){await s.say('ch12_orb',R('c12_window')?["It'll be somewhere *silly*. It always is.","I had it when I sat down at the *tea tables*."]:['Just a *moment!*'],{pic:null});if(flag('c12_seven_t')){await s.read('You hold out the little folded ticket. *7.*');s.bars(true);await s.wait(40);await s.say('ch12_orb','Oh.',{pic:null});await s.wait(40);await s.say('ch12_orb','OH.',{pic:null});s.music(null);await s.pan(29,6,40);await s.say('ch12_clerk','*Seven.* Thank you, ma\'am. What can I do for you?');await s.say('ch12_orb','Two *stamps*, please.',{pic:null});await s.wait(40);s.sfx('stamp');await s.wait(60);
      s.sfx('clang');s.shake(3,20);setFlag('c12_seven');World.refresh();s.sfx('ding');await s.wait(90);await s.say('ch12_clerk','...*EIGHT?*');await s.wait(50);s.sfx('applause');s.sfx('crowd');for(let k=0;k<7;k++){World.burst(20*16+k*44,10*16,'spark',12,{v:2,c:pick(['#f8d048','#f06080','#70d0f8','#90e060'])});await s.wait(9);}
      await s.read('Four hundred and nineteen million people *cheer*. It takes some time to get to the back.');s.mapMusic();await s.camBack(40);await s.say('ch12_eight',["That's *me*. I'm *eight*. Oh no.","I'm not *ready*."],{pic:null});await s.say('ch12_orb',["You have been *such* a dear. I kept these for whoever found it.","I've had to keep them somewhere *safe*. I hope they're not too warm."],{pic:null});s.bars(false);await s.give('jelly',3);await s.money(1500);}
    return;}
  await s.say('ch12_orb',['I only came in for *stamps*, dear.','I think I\'ll stay and *watch* for a while.'],{pic:null});
}
async function eight(s){await s.say('ch12_eight',flag('c12_seven')?["In a *minute*. I'm just getting my things *straight* in my head.","It was so *important*. It had... *wings*, I think?"]:["I'm *next*. I've been next for three hundred and ninety million years.","I don't sleep. I'm too *excited*."],{pic:null});}
async function wobble(s){if(flag('c12_seven_t')){await s.read('The table wobbles more than it did. You have the *7* in your pocket. The lady at *Window One* is looking for it.');return;}
  await s.read('The table wobbles. Somebody has folded up a piece of *paper* and stuck it under one leg.');if(!R('c12_window')){return;}
  setFlag('c12_seven_t');await s.show('gift_seven','You slide it out, and unfold it. It says *7*.');await s.emote('player','!',40);await s.read('You put it in your pocket. It has a *tea ring* on it from before there were *fish*.');}
async function tea(s){
  await s.say('ch12_urn',over()?'Your usual, *Your Majesty\'s friend?*':'Tea? It\'s been *brewing* since before the dinosaurs. It\'s almost ready.');
  if(await s.yes('ch12_urn','Sit down. You look like you\'ve been standing in *line*.','Yes, please.','Just looking.')){await s.fadeOut(12);s.sfx('drop');s.heal();s.rest('depot',47,27,'up');await s.wait(30);await s.fadeIn(12);await s.read('You can feel it in your *teeth*. Everyone is wide awake.');}
  await s.say('ch12_urn',flag('c12_seven')?'My table\'s gone wobbly again. *Worth it*, though. Did you hear them?':['Careful with that *table*. It used to wobble.','Then I found a little old piece of *paper* on the floor.']);
}
async function quib(s){
  if(flag('c12_quib'))return s.say('ch12_quib',flag('gameDone')?'You can hold my place *any time*.':["I'm *QUIB!* I've lost my place forty-one times! But not *this* time!"]);
  await s.say('ch12_quib',['Can you hold my *place?* I need the bathroom. I\'ve needed the bathroom since the *ice age*.','You just stand there. Don\'t let it *move*.']);
  if(!await s.yes('ch12_quib','*Please?*','Go. Go!','I can\'t.'))return s.say('ch12_quib','*(crossing all three knees)*');
  s.bars(true);s.despawn('ch12_quib');s.sfx('dash');await s.wait(30);await s.walk('player',[21,15],{speed:10,face:'down'});await s.wait(80);await s.emote('player','...',60);await s.wait(60);await s.read('It is a good place. You start to have *strong feelings* about it.');await s.wait(80);
  await s.fadeOut(20);await s.read('*A while later.*');World.refresh();s.place('player',21,16,'up');await s.fadeIn(20);await s.say('ch12_quib','Did it *move?*');await s.choose('ch12_quib','Did it *MOVE?*',['No.','It breathed.']);await s.say('ch12_quib',["*Typical.*",'I got you this. There\'s a *gift shop* by the bathroom.']);setFlag('c12_quib');s.bars(false);await s.give('growjelly',2);
}
async function agent(s){
  if(flag('beat12_agent'))return s.say('ch12_agent',["Position nine million and two. No drafts. Close to the *trash cans*.","I'll knock off a *thousand years*. No? Suit yourself."]);
  await s.say('ch12_agent',['Spots in line, for *sale!* I have a *gorgeous* one at eleven thousand. Original *ropes*.','I\'d need a deposit. Or, if you\'re feeling *sporty*, we could settle it with bugs.']);
  if(!await s.yes('ch12_agent','Want it?','Deal.','No, thanks.'))return;
  await s.battle({name:'PLOVER, REAL ESTATE',sprite:'ch12_agent',team:[['stamptick',50],['beanmoth',51],['cyberant',51]],bg:'depot',music:'trainer',money:1400,intro:'Location, location, *location!*',lose:'You\'d have hated the neighbors.'});
  setFlag('beat12_agent');await s.say('ch12_agent',['Fair\'s fair. It\'s yours. Position *eleven thousand*.','...Which you can\'t *use*, because they\'re still on seven. I feel like I should *mention* that.']);
}
async function coat(s){
  if(flag('beat12_coat'))return s.say('ch12_coat',['We are, I mean *I* am, a normal customer.','I am mailing a normal *thing*. (A cake. *Don\'t tell him!*) (*Shh!*)'],{pic:null});
  await s.say('ch12_coat',['Hello. I am *one* customer. I am tall.','I have *one* job, and it is... (business.) *business*.'],{pic:null});
  const i=await s.choose('ch12_coat','I am *normal*.',['Of course you are.','There are three of you.']);
  if(i===0)return s.say('ch12_coat','*(It worked!)* (*Shh!*)',{pic:null});
  await s.say('ch12_coat','*NO THERE AREN\'T!* (Get him!) (*You* get him!)',{pic:null});
  await s.battle({name:'ONE NORMAL CUSTOMER',sprite:'ch12_agent',team:[['igbean',49],['springtail',50],['radiocockroach',51]],bg:'depot',music:'trainer',money:900,intro:'*(One each!)*',lose:'*(I want to go home.)*'});
  setFlag('beat12_coat');await s.say('ch12_coat',["(He's *nice*.) (Show him the *cake*.)",'It\'s our *mom\'s* birthday. She\'s in line. She doesn\'t know we\'re *behind* her.'],{pic:null});
}
async function slip(s){
  await s.read(['A frame on the wall. A *trilobite*, and next to it, very small, some writing.','*SORRY WE MISSED YOU.*','*We came to: THE SEA. We left your package with: A NEIGHBOR.*']);
  if(!flag('c12_slip')){setFlag('c12_slip');await s.wait(30);await s.read(['The trilobite is holding the pen.','It looks like it was *just* about to sign.']);await s.give('slip',1,{desc:false});}
}
async function view(s){await s.read('You sit down, and look at the pigeonholes. They go on until they turn into *weather*.');s.bars(true);await s.pan(56,36,60);await s.wait(100);await s.camBack(40);s.bars(false);}
// ═════════════ 5. SORTING ═══════════════════════════════════
// Parcels do not walk. Parcels do not walk while anybody is LOOKING.
const RIDES=[[[3,9],[22,9],[22,18],[5,18]],[[41,14],[22,14],[22,18],[5,18]],[[36,8],[36,14],[22,14],[22,18],[5,18]]].map(p=>{const d=p.map((q,i)=>i?Math.abs(q[0]-p[i-1][0])+Math.abs(q[1]-p[i-1][1]):0);return{p,d,L:d.reduce((a,b)=>a+b)*16};});
const beltDir=(x,y)=>x===22&&y>8&&y<18||x===36&&y<14?'down':y===9?'right':'left';
/** Where each lorry of parcels is meant to stand. Painted on the floor by somebody who had run out of planets. */
const BAYS=[[3,10,10,13,'EARTH',1],[14,10,21,13,'MARS',0],[3,14,10,17,'THE SUN',1],[14,14,21,17,'TUESDAY',.5],[37,9,44,13,'MAYBE',.5],[24,15,35,19,'ELSEWHERE',.5]];
const bayPaint=()=>art('bays',736,320,p=>{const c='#f4d068dc',d='#f0cc6098';for(const[a,b,e,g,t,q]of BAYS){const x=a*16+2,y=b*16+3,w=(e-a)*16-4,h=(g-b)*16-3;for(let i=0;i<w;i+=8){p.rect(x+i,y,Math.min(6,w-i),1,d);p.rect(x+i,y+h-1,Math.min(6,w-i),1,d);}for(let i=0;i<h;i+=8){p.rect(x,y+i,1,Math.min(6,h-i),d);p.rect(x+w-1,y+i,1,Math.min(6,h-i),d);}
  for(const[u,v,s,r]of[[x,y,1,1],[x+w-1,y,-1,1],[x,y+h-1,1,-1],[x+w-1,y+h-1,-1,-1]]){p.rect(s>0?u:u-7,v,8,1,c);p.rect(u,r>0?v:v-7,1,8,c);}txt(p,t,x+4+(w-8)*q,y+h-11,c,BOLD,q);}});
const SQ={t:0,look:false,strikes:0,warn:0};
/** Only what the lamp can really see: the same triangle that is drawn on the floor. */
const inLight=(p,e)=>{const y=e.py+10,d=p.py+12-y;return d>0&&Math.abs(p.px-e.px)<10+146*d/(29.8*16-y);};
const parcelling=()=>Q('c12_belt'),inLane=p=>p.y>=26&&p.x>6&&p.x<37;
defMap('sorting',{
  name:'THE SORTING FLOOR',theme:'ch12_sort',music:()=>parcelling()?'sneak':'sorting',bg:'depot',nocompanion:true,nohatch:true,start:[3,28],startDir:'right',gates:{door:[3,28],up:[39,22]},voidColor:'#1c2430',
  backdrop:(g,cx,cy,t)=>hallSky(cx+300,cy+500,t),
  drawUnder(){lip('sorting',{a:'#4c6468',b:'#a8c0b8',c:'#28383c',d:'#e0b84c'});X.drawImage(bayPaint(),0,0);},
  drawOver(g,cx,cy,t){const me=World.player;RIDES.forEach(({p,d,L},k)=>{const at=t*.45+((L+k*32)%96),n0=Math.floor(at/96);for(let s=at%96,n=n0;s<L;s+=96,n--){let u=s/16,i=1;while(u>d[i])u-=d[i++];const q=p[i-1],r=p[i],v=u/d[i],x=lerp(q[0],r[0],v)*16-1,y=lerp(q[1],r[1],v)*16;if(Math.abs(y-me.py)<14&&Math.abs(x-me.px)<18||x<cx-20||x>cx+VW||y<cy-20||y>cy+VH+8)continue;const h=hash2(n,k+3),im=art('ride'+(h*4|0),18,18,p=>{const k=h*4|0;parcel(p,2,3,13,4,8,['#c8935a','#7ab0d8','#e8a8b0','#90c088'][k],['#d84c48','#fff4d0','#5870b0','#e0b040'][k]);p.outline();});X.drawImage(im,Math.round(x),Math.round(y)-7);}});
    if(!parcelling())return;const p=World.player,im=boxPic(),k=p.moving?Math.abs(Math.sin(t*.35))*2:0;X.drawImage(im,Math.round(p.px+8-17),Math.round(p.py+16-29-k-(p.z||0)));
    const e=World.ent('ch12_squint');if(e&&SQ.look&&!flag('c12_squint')){const x=e.px+8,y=e.py+10;X.globalAlpha=.26+.06*Math.sin(t*.2);X.fillStyle='#fff0a0';X.beginPath();X.moveTo(x-4,y);X.lineTo(x+4,y);X.lineTo(x+150,29.8*16);X.lineTo(x-150,29.8*16);X.fill();X.globalAlpha=1;}},
  update(){if(!parcelling()||flag('c12_squint')||Script.running)return;const e=World.ent('ch12_squint'),p=World.player;if(!e)return;SQ.t++;const C=250,u=SQ.t%C;
    if(u===96){e.emote={k:'?',t:34};Sfx('pop');}if(u===132){SQ.look=true;e.dir='down';Sfx('squeak');}if(u===0){SQ.look=false;e.dir='up';}if(!SQ.look&&e.dir==='down')e.dir='up';
    if(SQ.look&&u>144&&p.moving&&inLane(p)&&inLight(p,e)&&(Input.dir()||(typeof Test!=='undefined'&&Test.fast)))Script.run(spotted);},
  rows:[/*sorting*/
    '                                              ',
    '                                              ',
    '  ##########################################  ',
    '  ##########################################  ',
    '  __________________________________________  ',
    '  __________________________________________  ',
    '  eeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeee  ',
    '  eeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeee  ',
    '  eeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeee  ',
    '  eeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeee  ',
    '  eeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeee  ',
    '  eeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeee  ',
    '  eeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeee  ',
    '  eeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeee  ',
    '  eeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeee  ',
    '  eeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeee  ',
    '  eeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeee  ',
    '  eeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeee  ',
    '  eeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeee  ',
    '  eeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeee  ',
    '  eeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeee  ',
    '  eeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeee  ',
    '  eeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeee  ',
    '  eeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeee  ',
    '  ####################################____##  ',
    '  ####################################____##  ',
    '  __________________________________________  ',
    '  __________________________________________  ',
    '  __________________________________________  ',
    '  __________________________________________  ',
    '                                              ',
    '                                              ',
    /*end*/],
  objects:[
    ...[...Array.from({length:20},(_,i)=>[3+i,9]),...Array.from({length:19},(_,i)=>[23+i,14]),...Array.from({length:19},(_,i)=>[4+i,18]),...Array.from({length:8},(_,i)=>[22,10+i]),...Array.from({length:6},(_,i)=>[36,8+i])].map(([x,y])=>['conveyor',x,y,{dir:beltDir(x,y)}]),
    ['parcel_stack',3,11,{seed:1}],['parcel_stack',16,11,{seed:2}],['filing_cabinet',19,11,{seed:0}],['filing_cabinet',20,11,{seed:1}],['workbench',4,16,{text:['*THE SUN.* Oven mitts, long tongs, and a bucket.','Two parcels have come *back*. They are a little *crispy*.']}],['crate_stack',8,15,{}],['letter_bin',19,16,{seed:1,text:'Everything here is for *Tuesday*. Nobody has said *which*.'}],['letter_bin',20,16,{seed:0}],
    ['filing_cabinet',24,11,{seed:1}],['filing_cabinet',25,11,{seed:0}],['filing_cabinet',38,11,{seed:0}],['filing_cabinet',39,11,{seed:1}],['filing_cabinet',40,11,{seed:0,text:'*MAYBE: A to L.* Every folder is empty. There\'s a *chance* of something, though.'}],['parcel_stack',42,10,{seed:2}],['crate_stack',26,21,{}],
    ['ch12_engine',6,5,{text:'It sorts nineteen planets a minute. The big red handle says *DO NOT STOP TO THINK*.'}],['ch12_engine',27,10,{}],['sorting_chute',15,5,{}],['sorting_chute',22,5,{}],['sorting_chute',35,5,{}],['pigeonholes',38,4,{}],['pigeonholes',29,4,{}],
    ['ch12_hatch',9,20,{id:'ch12_hatch',label:'Jump in',usable:()=>true,talk:hatch}],['letter_bin',5,12,{seed:0}],['letter_bin',7,12,{seed:1}],['letter_bin',26,17,{seed:2}],['letter_bin',28,17,{seed:0}],['letter_bin',34,20,{seed:1}],['parcel_stack',19,21,{}],['parcel_stack',30,20,{seed:1}],['parcel_stack',3,20,{seed:2}],['parcel',18,13,{v:2}],['parcel',23,21,{v:4}],['parcel',36,17,{v:0}],
    ['parcel',14,16,{v:5,label:'Read',text:['*ONE SHELL. RETURN TO: THE SEA.*','It is dry. It has been sitting here, *listening* to something.']}],
    ['parcel',33,17,{v:1,text:['Addressed to *"The person who finds this"*.','You are allowed. It\'s *you*. Inside is a small card: *"Hello!"*']}],
    ['clipboard_holo',36,21,{text:['*DAYS SINCE LAST ACCIDENT: 0*','Underneath: *"They were ALL accidents."*']}],
    ['machine_heal',40,16,{label:'Rest',usable:()=>true,talk:async s=>{s.heal();s.rest('sorting',40,19,'up');await s.read('*STAFF ONLY.* You are, sort of, staff. Everyone is rested.');}}],['vending_coffee',42,17,{text:'COFFEE, or something that has been *told* about coffee.'}],
    ['parcel_stack',11,26,{}],['parcel_stack',21,28,{seed:1}],['parcel_stack',30,26,{seed:2}],['sign',5,26,{text:'*PARCELS DO NOT WALK.* Somebody felt they had to put up a sign.'}],['crate_stack',16,29,{}],['crate_stack',26,29,{}],['ch12_pillar',22,25,{}],
    ['pickup',43,29,{item:{id:'nectar',n:2,flag:'c12_s1'},if:'!c12_s1'}],['pickup',3,5,{item:{id:'jelly',n:1,flag:'c12_s2'},if:'!c12_s2'}],
  ],
  npcs:[
    {id:'ch12_squint',sprite:'ch12_squint',x:20,y:25,dir:'up',noturn:true,if:()=>!flag('c12_squint')&&parcelling(),talk:async s=>{await s.read('You are a parcel. Parcels do not *chat*. The way out is all the way *east*.');}},
    {id:'ch12_slot',sprite:'ch12_slot',x:39,y:21,dir:'down',talk:slotTalk},
    {id:'s_a',name:'SORTER',sprite:'ch12_a',x:12,y:11,dir:'up',noturn:true,talk:s=>s.say('s_a',P('c12_shift')?['You *finished* it. The *shift*. You got to the *end*.','None of us knew it *had* an end.']:'Earth, Earth, Mars, Earth, Tuesday, Earth...')},{id:'s_b',name:'SORTER',sprite:'ch12_b',x:29,y:16,dir:'up',noturn:true,talk:s=>s.say('s_b','I don\'t read the *labels*. If you read them you start to *care*.')},{id:'s_c',name:'SORTER',sprite:'ch12_c',x:11,y:16,dir:'down',noturn:true,talk:s=>s.say('s_c',['That hatch? *Dead Letters*. It\'s for mail nobody wants, and mail nobody can *read*.','I dropped my sandwich down there once. I never heard it *land*.'])},
    {id:'ch12_left',sprite:'ch12_ret',x:10,y:23,dir:'down',if:()=>flag('c12_ret')&&!flag('c12_retbeat'),talk:returns},{id:'ch12_right',sprite:'ch12_ret',x:11,y:23,dir:'down',if:()=>flag('c12_ret')&&!flag('c12_retbeat'),talk:returns},
  ],
  triggers:[{x:38,y:24,w:4,h:3,if:parcelling,run:unbox}],
  exits:[{x:2,y:28,w:1,h:1,to:'depot',at:'urn',dir:'left',if:over}],
  onEnter:async s=>{SQ.t=0;SQ.look=false;if(!parcelling())return;s.rest('sorting',3,28,'right');s.place('player',3,28,'right');await s.wait(30);
    if(!flag('c12_lane')){setFlag('c12_lane');s.bars(true);await s.read('You are a *parcel*. It is dark, and it smells like vacation.');await s.pan(18,24,60);await s.read('Through the air holes you can see a man in a big red *hat*.');await s.say('ch12_squint',['Nothing gets past *Squint*.','Three hundred years, and not one parcel has ever *walked*.']);await s.camBack(40);s.bars(false);await s.read(['The way out is at the far end, all the way *east*.','Walk while he\'s *writing*. When he turns around, *stop*.']);}},
});
Object.defineProperty(MAPS.sorting,'nofollow',{get:()=>Q('c12_belt'),configurable:true});
async function spotted(s){
  const n=(flag('c12_strike')||0)+1;setFlag('c12_strike',n);s.sfx('spot');await s.emote('ch12_squint','!',40);
  if(n===1){await s.say('ch12_squint','Did that parcel just...');await s.wait(40);await s.say('ch12_squint','No. *No.*');}
  else if(n===2){await s.say('ch12_squint','That parcel *WALKED*.');await s.wait(50);await s.say('ch12_squint',['It\'s got *feet*.','Do parcels have *feet?*']);}
  else{await s.say('ch12_squint','Okay.');await s.wait(40);await s.say('ch12_squint',['I have worked *nights* for three hundred years.','I am going to take a *nap*.']);await s.walk('ch12_squint','u1',{ghost:true});setFlag('c12_squint');World.refresh();s.toast('He has gone to take a nap.');return;}
  await s.fadeOut(10);await s.read('He carries you back to the start, and gives you a little *pat*.');s.place('player',n===2?14:3,28,'right');SQ.t=0;SQ.look=false;await s.fadeIn(10);await s.read('Walk *east* while he\'s writing. When he turns around, *stop*.');
}
async function unbox(s){
  if(!parcelling())return;s.bars(true);await s.wait(20);await s.walk('player',[39,24],{speed:12});s.quest('c12_shift');World.spawnFollower();s.sfx('pop');s.burst('player','leaf',8);await s.wait(20);s.music('sorting');
  if(!flag('c12_strike')){await s.say('ch12_squint','*(from the hallway)* Nice *quiet* night.',{pic:null});await s.give('nectar',2,{text:'A perfect delivery! There are two *NECTARS* in the bottom of the box.'});}
  await s.walk('player',[39,22],{speed:12});s.face('player','up');s.rest('sorting',39,23,'up');await s.say('ch12_slot',["You're *late*."]);await s.wait(20);await s.read('You show him the label.');await s.say('ch12_slot',['*"Contents: '+['one person','one person, one king','mostly sandwiches'][flag('c12_f1')||0]+'."*','We\'re one person *short* tonight. What are the *chances?*']);s.bars(false);await slotTalk(s);
}
async function slotTalk(s){
  if(over())return s.say('ch12_slot',"We've put your name on a *plaque*. We spelled it right and everything. It took a *form*.");
  if(!Q('c12_shift'))return s.say('ch12_slot',P('c12_shift')?[...(Q('c12_down')?['The *hatch* is all the way *'+way(9,21)+'*.'+(flag('c12_retbeat')?' You just jump in.':' You\'ll have to get past *Returns*.')]:[]),"There's no *stairs* down there. There's never been a need for stairs.","Nothing's ever come *back*."]:'...');
  await s.read('You tell him you\'re looking for a very *old* box.');await s.say('ch12_slot',['An *old* box? They\'re *all* old. That\'s the trouble.','Do a shift. If yours comes down the belt, you\'ll *know*.']);
  if(!await s.yes('ch12_slot','Ready?','Ready.','In a minute.'))return;
  const r=await s.mini('sorting',{must:true});if(r&&r.win===false)return;
  s.bars(true);s.quest('c12_down');await s.wait(20);await s.say('ch12_slot',['You *finished*. Nobody finishes. What do we do *now?*','Is there a... do we *clap?*']);s.sfx('applause');await s.wait(50);await s.say('ch12_slot','You get *paid!* Hang on. There\'s three hundred years of pay in here.');await s.give('growjelly',3);s.heal();
  await s.say('ch12_slot',['That old box was *yours?* The one that *hummed?*','It went down the *hatch*, all the way *'+way(9,21)+'*. That\'s *Dead Letters*.']);await s.wait(30);s.music(null);setFlag('c12_ret');World.refresh();s.sfx('thud');await s.pan(10,21,50);await s.wait(20);
  await s.say('ch12_left','THAT ITEM IS *CANCELED*.');await s.say('ch12_right','THAT ITEM IS *CANCELED*.');await s.say('ch12_left','...I just *said* that.');await s.camBack(30);await s.say('ch12_slot','*Returns.* Oh, no. They\'re early. I haven\'t *vacuumed*. They\'re right in front of the hatch.');s.mapMusic();s.bars(false);
}
async function returns(s){
  await s.say('ch12_left',['RETURNS DEPARTMENT. *LEFT.*']);await s.say('ch12_right','*RIGHT.*');await s.say('ch12_left',['THE ITEM IS CANCELED. THE ADDRESS IS CANCELED.','YOU ARE, IF YOU DON\'T MIND, *CANCELED*.']);
  await s.battle({name:'RETURNS, LEFT',sprite:'ch12_ret',name2:'RETURNS, RIGHT',sprite2:'ch12_ret',team:[['stamptick',52],['cyberant',53],['mimic',52],['redtape',53]],bg:'depot',music:'boss',money:1600,intro:'PLEASE TAKE A SEAT.',lose:'WE WILL BE WRITING A *LETTER*.'});
  setFlag('c12_retbeat');await s.say('ch12_right','A *STERN* ONE.');s.sfx('dash');World.refresh();s.heal();await s.read('Now nobody is standing in front of the big *hatch*. It says *DEAD LETTERS*.');
}
async function hatch(s){
  if(flag('c12_ret')&&!flag('c12_retbeat')){await returns(s);return;}
  if(!R('c12_down')){await s.read('*DEAD LETTERS.* You drop a paperclip in. You wait. You are *still* waiting.');return;}
  if(!await s.yes(null,'It is very dark down there. Something, a long way below, is *humming*.','Jump in','Not yet'))return;
  s.bars(true);s.music(null);await s.jump('player',4);s.hide('player');s.sfx('fall');await s.fadeOut(30);await s.wait(60);if(Q('c12_down'))s.quest('c12_letters');s.hide('player',false);s.bars(false);await s.warp('deadletters','door','up','fade');
}

// ═════════════ 6. DEAD LETTERS ══════════════════════════════
const LET=[
  [[25,40],'*YEAR ONE. In crayon.*',['Dear {name},','are you awake *yet?*','Love, Jesse. PS it is *Thursday*.']],
  [[21,38],'*YEAR TWO.*',['Dear {name}, happy birthday. I ate your cake.','It was for you, but you were asleep. It was *pretty good*.']],
  [[14,38],'*YEAR THREE.*',['Dear {name}, they say you can *hear* us.','If you can, the singing in the hallway is me. *Sorry.*']],
  [[12,33],'*YEAR FOUR.*',['Dear {name}, I grew. You\'ll have to look *up* at me now.','I measured. *Twice*. Don\'t you dare catch up.']],
  [[17,29],'*YEAR FIVE.*',['Dear {name}, they gave me a *pamphlet* about being sad.','I said you\'re not *gone*, you\'re just in there. They gave me another pamphlet.']],
  [[25,27],'*YEAR SIX.*',['Dear {name}, I didn\'t come *in* today.','I got as far as the *door*. I told the door I said hi.']],
  [[30,22],'*YEAR SEVEN.*',['Dear {name}, I got a job, up at the Hollow. I look after bugs.','One of them\'s *yours*. He\'s fine. He\'s *fat*.']],
  [[38,20],'*YEAR EIGHT.*',['Dear {name},','','(There isn\'t any more. There\'s a ring, where a mug was.)']],
  [[38,14],'*YEAR NINE.*',['Dear {name}, he sits on my shoulder now. He always faces the same way.','I checked it with a compass. It\'s *you*. He\'s facing *you*.']],
  [[32,12],'*YEAR TEN. It isn\'t sealed.*',['Dear {name}, they say you\'re *awake*.','I\'ve started this forty times. I\'m just going to *tell* you.','I\'ll tell you the minute I see you.']],
];
/** Post that has slid off the edges and stuck there. */
const spill=()=>art('spill',50*16,50*16,p=>{const C=[['#fff6e0','#c8b090'],['#f8e0d8','#b89098'],['#dce8f4','#90a0b8'],['#f0e4b0','#b09c60']];for(let y=0;y<50;y++)for(let x=0;x<50;x++){if(!isFloor('deadletters',x,y))continue;for(const[dx,dy]of[[0,-1],[-1,0],[1,0],[0,1]]){if(isFloor('deadletters',x+dx,y+dy))continue;if(hash2(x+9,y,dx*3+dy)<.18)continue;const n=1+(hash2(x,y,dx+2)*3|0);for(let i=0;i<n;i++){const h=hash2(x*3+i,y*5+dy,dx+7),g=hash2(y+i*7,x,dy+4),X0=Math.round(x*16+8+dx*(3+h*10)+(dx?0:(g-.5)*18)),Y0=Math.round(y*16+8+dy*(3+h*10)+(dy?0:(g-.5)*18)),c=C[(h*37|0)%4],w=7+(g*17|0)%5;if(g>.72){p.poly([[X0-4,Y0-3],[X0+1,Y0-5],[X0+4,Y0+2],[X0-1,Y0+4]],c[1]);p.poly([[X0-4,Y0-4],[X0+1,Y0-6],[X0+4,Y0+1],[X0-1,Y0+3]],c[0]);continue;}p.rect(X0-(w>>1),Y0-2,w,6,c[1]);p.rect(X0-(w>>1),Y0-3,w,6,c[0]);if(h>.4){p.line(X0-(w>>1),Y0-3,X0,Y0,c[1]);p.line(X0+(w>>1),Y0-3,X0,Y0,c[1]);}else{p.rect(X0+1,Y0-2,2,2,'#d84c48');p.rect(X0-2,Y0+1,3,1,c[1]);}}}}});
defMap('deadletters',{
  name:'DEAD LETTERS',theme:'ch12_dead',music:()=>Q('c12_desk')||P('c12_desk')?'memory':'deadletters',bg:'void',light:'#5c5494',nocompanion:true,nohatch:true,lantern:70,start:[25,45],startDir:'up',gates:{door:[25,45]},voidColor:'#0c0a1c',
  backdrop:(g,cx,cy,t)=>pit(cx,cy,t),
  drawUnder(){lip('deadletters',{a:'#443860',b:'#8c80b8',c:'#1c1630',d:'#645890'});X.drawImage(spill(),0,0);},
  drawOver(g,cx,cy,t){const k=World.ent('kingbug');if(k&&k.onDesk)World.drawEnt(k);X.save();X.translate(cx,cy);drift(cx,cy,t+900,16,1.15,.75);X.restore();},
  rows:[/*deadletters*/
    '                                                  ',
    '                                                  ',
    '                                                  ',
    '                                                  ',
    '                                                  ',
    '                      _____                       ',
    '                   ___________                    ',
    '                  _____________                   ',
    '                 _______________                  ',
    '                 _______________    _____         ',
    '                _________________ _________       ',
    '                ____________________________      ',
    '                ________cccccccccccccccc_____     ',
    '                 _______cccccccccccccccc_____     ',
    '                 _____________________cc_____     ',
    '                  _____________  _____cc____      ',
    '                   ___________    ____cc___       ',
    '                      _____         __cc_         ',
    '                                  ____cc___       ',
    '                                ______cc_____     ',
    '                                ______cc_____     ',
    '                       _______________cc______    ',
    '                       _cccccccccccccccc______    ',
    '                       _cccccccccccccccc______    ',
    '                       _cc___________________     ',
    '           _____       _cc_     _____________     ',
    '         _________     _cc__      _________       ',
    '        ___________  ___cc____      _____         ',
    '       _________________cc_____                   ',
    '       _____cccccccccccccc_____                   ',
    '       _____cccccccccccccc_____                   ',
    '        ____cc________________                    ',
    '         ___cc____     _____                      ',
    '           _cc__                                  ',
    '         ___cc____       ___                      ',
    '        ____cc_____    _______                    ',
    '       _____cc______  _________                   ',
    '       _____cc_________________                   ',
    '       _____ccccccccccccccc____                   ',
    '        ____ccccccccccccccc___                    ',
    '         ________________cc_                      ',
    '           _____       __cc_                      ',
    '                    _____cc____                   ',
    '                   ______cc_____                  ',
    '                   ______cc_____                  ',
    '                   ______cc_____                  ',
    '                    _____cc____                   ',
    '                       _____                      ',
    '                                                  ',
    '                                                  ',
    /*end*/],
  objects:[
    ...LET.map(([p],i)=>['ch12_letter',p[0],p[1],{id:'ch12_j'+(i+1),label:'Read',if:()=>Q('c12_letters')&&readN()===i,talk:s=>letter(s,i)}]),
    ['dead_letter_pile',20,43,{seed:0}],['dead_letter_pile',28,43,{seed:1}],['dead_letter_pile',28,38,{seed:2}],['dead_letter_pile',8,39,{seed:1}],['dead_letter_pile',15,34,{seed:0}],['dead_letter_pile',8,28,{seed:2}],['dead_letter_pile',27,30,{seed:0}],['dead_letter_pile',42,21,{seed:1}],['dead_letter_pile',34,24,{seed:0}],['dead_letter_pile',41,10,{seed:2}],['dead_letter_pile',17,8,{seed:1}],['dead_letter_pile',28,7,{seed:2}],
    ['ch12_shelf',8,34,{seed:0}],['ch12_shelf',14,26,{seed:1}],['ch12_shelf',34,18,{seed:2,label:'Look',talk:async s=>s.read(['A shelf of parcels, each with a neat label. Then a *gap*.','*2 OF 2. THE SEA. Signed out: Tuesday.*','The shelf is *wet*.'])}],['ch12_shelf',40,18,{seed:0}],['ch12_shelf',22,20,{seed:1}],
    ['bug_hotel',22,35,{label:'Open',usable:()=>true,talk:async s=>{s.heal();s.rest('deadletters',23,38,'up');await s.read('A parcel marked *"BUG HOTEL, EARTH. This way up."* Somebody left the lamp on. Everybody takes a *nap*.');}}],
    ['ch12_invite',18,27,{text:['*PARTY! FRIDAY! EVERYBODY WELCOME!*','It is addressed to *all the dinosaurs*. Someone has written on the back: *"Postponed. Weather."*']}],
    ['ch12_snowman',41,24,{text:['*KEEP COLD. DO NOT OPEN. LOVE, MOM.*','He is in very good shape. He has been in the mail for *eleven thousand winters*.']}],
    ['ch12_bottles',16,40,{text:['Messages in bottles. You read one. *"HELP! Shipwrecked!"*','You read the one behind it. *"Never mind. Met someone."*']}],
    ['ch12_piano',22,31,{text:'You press a key. After a moment, somewhere in the dark, another piano *answers*.'}],
    ['parcel',36,13,{v:3,text:'*"TO WHOEVER LIVES HERE NEXT. The furnace is funny. You have to be nice to it."*'}],['parcel',12,40,{v:0,text:'One sandwich, flattened. It *just* landed.'}],
    ['ch12_filer',25,11,{id:'ch12_ball',label:'Talk',usable:()=>true,if:()=>Q('c12_filing')||(Q('c12_letters')&&readN()>=9),talk:filing}],
    ['ch12_stairs',26,45,{if:over,label:'Go up',usable:()=>true,talk:async s=>{await s.read(['*STAIRS.* They are very new. There is still some paint on the paint.','A small brass plate: *"It turned out there WAS a need."*']);if(await s.yes(null,'Go up?','Go up','Stay a while'))await s.warp('sorting','up','down','fade');}}],
    ['ch12_doclamp',21,9,{if:()=>true}],['desk_doc',23,8,{id:'ch12_desk',text:()=>null,talk:s=>Q('c12_desk')?confession(s):deskLook(s)}],['ch12_tray',27,9,{label:'Look',talk:s=>s.read(['A little tray of *coffee cups*. Ten of them, all washed, in a row.','Each one has a year on the bottom.'])}],
    ['pickup',7,31,{item:{id:'jelly',n:2,flag:'c12_x1'},if:'!c12_x1'}],['pickup',44,24,{item:{id:'nectar',n:2,flag:'c12_x2'},if:'!c12_x2'}],['pickup',29,36,{item:{id:'coffee',n:1,flag:'c12_x3'},if:'!c12_x3'}],
  ],
  npcs:[
    {id:'ch12_round',sprite:'ch12_round',x:16,y:37,dir:'left',talk:longRound},
    {id:'ch12_marshall',name:'DR. MARSHALL',sprite:'doctor',x:24,y:8,dir:'down',noturn:true,if:()=>R('c12_desk')&&!P('c12_desk'),talk:confession},
  ],
  triggers:[],exits:[],
  onEnter:async s=>{if(!Q('c12_letters')||flag('c12_fell'))return;setFlag('c12_fell');s.bars(true);s.rest('deadletters',25,45,'up');s.sfx('thud');s.burst('player','leaf',20);await s.wait(60);
    await s.read(['You land on four hundred million years of *birthday cards*.','It\'s quiet down here. Not the scary *gray* kind. Just regular quiet.']);await s.wait(20);
    await s.read(['The mail sack has burst. All the letters have blown off into the dark.','One envelope is still falling. It lands just *north* of you. It\'s got *crayon* on it.']);s.bars(false);},
});
thing('ch12_stairs',{w:2,h:2,size:[34,58],light:{x:16,y:-40,r:40,c:'#ffe0a0',a:.8},paint(p){for(let i=0;i<8;i++){const y=50-i*6,x=3+i*1.4,w=28-i*2.8;p.rect(x,y,w,6,OAK[2]);p.rect(x,y,w,2,OAK[4]);p.rect(x,y+5,w,1,OAK[0]);p.rect(x+w*.3,y,w*.4,2,'#d85868');p.rect(x+w*.3,y+2,w*.4,3,'#a83c50');}p.limb([[3,50],[14,4]],1.2,1,BRASS);p.limb([[31,50],[20,4]],1.2,1,BRASS);p.rect(10,0,14,5,'#fff4c0');done(p,17,55,16,2.4,.42);}});
thing('ch12_doclamp',{w:1,h:1,size:[24,60],light:{x:8,y:-38,r:78,c:'#ffd890',a:1},paint(p){p.rect(11,14,2,42,BRASS[2]);p.rect(11,14,1,42,BRASS[4]);p.ell(12,56,7,2.6,BRASS[1]);p.ell(12,55.4,6,1.8,BRASS[3]);p.poly([[7,3],[17,3],[22,15],[2,15]],GREEN[2]);p.poly([[7,3],[11,3],[8,15],[2,15]],GREEN[3]);p.poly([[14,3],[17,3],[22,15],[17,15]],GREEN[1]);p.rect(2,15,20,2,'#fff4c0');p.rect(5,16,14,1,'#ffffff');done(p,12,57,8,2,.42);}});
thing('ch12_tray',{w:2,h:1,size:[38,30],paint(p){box(p,3,14,32,6,9,OAK);for(let i=0;i<5;i++)for(let j=0;j<2;j++){const x=5+i*6,y=9+j*4;p.rect(x,y,4,5,'#f8f0e4');p.rect(x,y,4,1,'#c8b8b0');p.rect(x+3,y+1,1,4,'#d8ccc4');p.rect(x+1,y+3,2,1,['#c04048','#58a0a0','#e0a838','#7080c0','#a868a0'][i]);}done(p,19,26,17,2.4,.42);}});
// The Filing System: a beetle, and everything it has ever put away.
const _bug=(id,f)=>{const c=BugArt.get(id,{frame:f}),q=new Px(c.width,c.height);q.d.set(new Uint32Array(c.getContext('2d').getImageData(0,0,c.width,c.height).data.buffer));return q;};
thing('ch12_filer',{w:4,h:2,size:[92,72],frames:8,fps:5,light:{x:14,y:-26,r:44,c:'#b8a0ff',a:.8},paint(p){},live(p,o,f){const cx=25,cy=42-(f%4===1?1:0),R=23,a0=f/8*Math.PI*2;p.ell(cx,cy,R,R,'#c8b090');const L=['#fff6e0','#f8e0d8','#dce8f4','#f0e4b0','#fffaf0','#e8d0b8'],D=['#c8b090','#b89098','#90a0b8','#b09c60','#c8c0b0','#a08868'];
    p.clip((x,y)=>Math.hypot(x+.5-cx,y+.5-cy)<R);for(let i=0;i<46;i++){const h=hash2(i,3),d=Math.sqrt(hash2(i,5))*R,a=a0+hash2(i,7)*6.28,x=cx+Math.cos(a)*d,y=cy+Math.sin(a)*d,k=i%6,w=8+h*5,q=a+h*3,ux=Math.cos(q)*w/2,uy=Math.sin(q)*w/2,vx=-uy*.62,vy=ux*.62;p.poly([[x-ux-vx,y-uy-vy],[x+ux-vx,y+uy-vy],[x+ux+vx,y+uy+vy],[x-ux+vx,y-uy+vy]],L[k]);p.line(x-ux+vx,y-uy+vy,x+ux+vx,y+uy+vy,D[k]);p.line(x-ux-vx,y-uy-vy,x,y+1,D[k]);p.line(x+ux-vx,y+uy-vy,x,y+1,D[k]);if(i%7===0)p.ell(x,y,1.6,1.6,'#d84c48');}
    for(let y=0;y<72;y++)for(let x=0;x<52;x++){const v=((x-cx)*.5+(y-cy)*.8)/R;if(v>.52&&((x+y)&1||v>.72)&&Math.hypot(x-cx,y-cy)<R)p.set(x,y,mix('#7c6484','#4c3c64',clamp((v-.5)*2,0,1)));}p.unclip();
    // the small square one, in the middle, that hums
    p.rect(cx-5,cy-5,11,10,'#a87848');p.rect(cx-5,cy-5,11,1,'#e0b070');p.rect(cx-1,cy-5,2,10,'#f0e0b8');p.rect(cx-5,cy,11,1,'#f0e0b8');if(f&1){p.set(cx-8,cy-8,'#f0d8ff');p.set(cx+9,cy-7,'#f0d8ff');p.set(cx+10,cy+6,'#f0d8ff');}
    p.outline('auto',{k:.42});p.stamp(_bug('holebeetle',f>>2),28,6);p.behind=true;p.ell(46,65,42,4,'#1008204a');p.behind=false;}});
async function letter(s,i){
  const[,head,body]=LET[i];s.sfx('paper');await card(head,{env:1});s.sfx('paper');const above=[];for(const t of body){await card(t,{above:above.slice(),ring:i===7});above.push(...wrap(t.replace(/\{name\}/g,G.name||'you'),432,22));}setFlag('c12_j'+(i+1));World.refresh();
  if(i===7)await s.emote('player','...',50);
  if(i<9){s.sfx('paper');await s.read('That\'s *'+['one','two','three','four','five','six','seven','eight','nine'][i]+'* of ten. '+(i<8?'Another envelope':'The last envelope')+' is glowing, *'+way(...LET[i+1][0])+'* of here.');return;}
  s.bars(true);await s.wait(40);await s.read('You put all ten of them back in the rubber band.');await s.wait(30);s.sfx('rumble');s.shake(3,40);await s.emote('player','!',30);
  await s.pan(27,11,40);await s.read(['Something huge is rolling a ball of *paper* along in the dark, and tucking things into it.','There is a brass sign on its back. *FILING SYSTEM. PLEASE DO NOT FEED.*']);s.sfx('hum');await s.read(['The ball is *humming*. The old box is stuck in the *middle* of it.','It\'s right there, *'+way(27,12)+'* of you.']);await s.camBack(30);s.bars(false);s.quest('c12_filing');
}
async function filing(s){
  if(!Q('c12_filing')){await s.read('It is busy. It has been busy for a *very* long time.');return;}
  await s.read(['*BLACK HOLE BEETLE.* It puts everything in *one place*. It is a very good system.','It looks at you. It\'s wondering what *letter* to file you under.']);
  await s.battle({name:'THE FILING SYSTEM',sprite:'bug:holebeetle',team:[['mimic',53],['stamptick',54],['redtape',54],['holebeetle',55]],bg:'void',music:'boss',boss:true,noRun:true,money:0,intro:'*(It opens a drawer.)*',lose:'*(It hiccups.)*',events:[{when:'hp',index:3,below:.5,once:true,do:async ui=>{await ui.say(null,'It hiccups. Three socks and a *trombone* fall out.');}}]});
  s.sfx('pop');s.burst([27,12],'leaf',30);s.quest('c12_desk');s.heal();s.bars(true);await s.read(['It hiccups *again*. This time, out comes one small, square, very *old* box.','*TO: URTH. ONE SPORE.* Somebody has crossed out the *U* and put *EA*. In pen.','It\'s empty. There\'s a piece of *string* where the form was. It\'s still *humming*.']);await s.wait(30);s.music('memory');
  await s.pan(24,9,80);await s.wait(60);await s.read('Behind the heap, just *'+way(24,10)+'* of you, somebody has left a *light* on.');await s.camBack(40);s.bars(false);
}
const roundWay=()=>Q('c12_letters')&&readN()<10?['There\'s an envelope *glowing*, *'+way(...LET[readN()][0])+'* of here. That one\'s not *mine*.']:Q('c12_filing')?['There\'s a big beetle rolling *paper* around, *'+way(27,12)+'* of here. I don\'t deliver to *him*.']:Q('c12_desk')?['Somebody left a *light* on, *'+way(24,10)+'* of here.']:[];
async function longRound(s){
  if(flag('beat12_round'))return s.say('ch12_round',['I\'ll just finish this street.','...It *is* a street, isn\'t it?',...roundWay()]);
  await s.say('ch12_round',['Morning! Do you know *9 Lagoon Lane?* I\'ve looked *everywhere*.','I started out with this one *ninety million years* ago. It says *URGENT*.',...roundWay()]);
  const i=await s.choose('ch12_round','You haven\'t seen a *lagoon?*',['It dried up.','What\'s in it?','Can I help you look?']);
  await s.say('ch12_round',i===0?'...Well, *that* explains it.':i===1?'I\'d never *look*. ...It\'s a cake. I looked.':'You have a kind face. Let\'s see how you *walk*.');
  if(!await s.yes('ch12_round','I always have a battle before a long walk. Keeps your *feet* warm. Want to?','All right.','Not now.'))return;
  await s.battle({name:'THE LONG ROUTE',sprite:'ch12_round',team:[['isopod',51],['holebeetle',51],['tardigrade',52]],bg:'void',music:'trainer',money:1500,intro:'Watch out for the *dog*.',lose:'Oh, *well delivered*.'});
  setFlag('beat12_round');await s.say('ch12_round',['That warmed me right up. Here. It\'s my *spare*.','You\'ve got the walk for it.']);if(!G.gearOwned.courier)await s.gear('jacket','courier');else await s.give('jelly',2);
}
async function deskLook(s){
  const i=flag('c12_dl')||0;
  if(!R('c12_desk'))return s.read(['Somebody\'s desk. There is nobody at it.','The chair is still *warm*.']);
  await s.read([['A photo, in a nice frame. It\'s *you*. You\'re asleep. Someone has put a paper *party hat* on you.'],['A mug. *WORLD\'S OK-EST DOCTOR.* The coffee in it has gone cold. The spoon has turned *green*.'],P('c12_desk')?['A crossword. Every square is filled in. One of the answers is in much *shakier* writing.','*Seven letters. "Home."*']:['A crossword. Every square is filled in, except for one word.','*Seven letters. "Home."*'],['The drawer is open a crack. Something in there has *sequins* on it.','You close it. Doctors have a right to privacy.']][i%4]);setFlag('c12_dl',i+1);
}
// ── the glasses ─────────────────────────────────────────────
// Two portraits and one blink. That's all it needs.
Scenes.register('ch12_glasses',{
  enter(){this.n=0;},
  update(){this.n++;if(typeof Test!=='undefined'&&Test.fast)this.n+=20;if(this.n===84)Sfx('click');if(this.n>330||(this.n>210&&(Input.pressed('a')||Input.tap)))Scenes.pop();},
  draw(){const n=this.n;X.fillStyle='#0c0a1c';X.fillRect(0,0,GW,GH);const g=X.createRadialGradient(150,120,10,240,210,300);g.addColorStop(0,'#6c4c3c');g.addColorStop(.5,'#3a2440');g.addColorStop(1,'#0c0a1c');X.fillStyle=g;X.fillRect(0,0,GW,GH);
    const off=n>96,blink=n>170&&n<178||n>236&&n<243,im=off?Chars.portrait('doc',{blink}):Chars.portrait('doctor',{}),S=5,w=76*S;X.imageSmoothingEnabled=false;X.drawImage(im,(GW-w)/2,GH-w+8+Math.round(Math.sin(n*.03)*2),w,w);
    X.fillStyle='#ffd890';X.globalAlpha=.07;X.fillRect(0,0,GW,GH);X.globalAlpha=1;
    // the lids: down before, up after
    const k=n<70?0:n<90?(n-70)/20:n<104?1:n<130?1-(n-104)/26:0;if(k>0){X.fillStyle='#0c0a1c';const h=Math.round(GH/2*k*k);X.fillRect(0,0,GW,h+(k===1?4:0));X.fillRect(0,GH-h,GW,h);}
    const a=n<16?1-n/16:n>314?(n-314)/16:0;if(a>0){X.globalAlpha=clamp(a,0,1);X.fillStyle='#0c0a1c';X.fillRect(0,0,GW,GH);X.globalAlpha=1;}}
});
// ── what he saw, from the ship ──────────────────────────────
// Three small pictures under the talking. The script moves them on with CONF.k.
const CONF={k:0};
const PX={rect(x,y,w,h,c){X.fillStyle=c;X.fillRect(Math.round(x),Math.round(y),w,h);}},obj=(type,o={},seed=0)=>objArt(OBJ[type],{o,seed},World.t);
const nightPic=()=>art('night',240,216,p=>{
  for(let y=0;y<216;y++)p.rect(0,y,240,1,mix('#0e1238','#4a4c88',clamp(y/140,0,1)));
  for(let y=0;y<140;y++)for(let x=0;x<240;x++)if((x+y)%2&&hash2(x>>1,y>>1,7)<.03)p.set(x,y,mix('#0e1238','#5a5c98',clamp(y/140,0,1)));
  for(let i=0;i<90;i++){const x=hash2(i,1)*240|0,y=hash2(i,2)*118|0;p.set(x,y,i%6?'#98a8e0':'#fff6d8');if(i%17===0)twinkle(p,x,y,1,'#fff6d8');}
  p.ell(212,22,11,11,'#f4ecd0');p.ell(208,19,9.5,9.5,'#fffbe8');p.ell(215,25,2,1.6,'#dcd0b0');p.ell(208,17,1.6,1.2,'#e8dcc0');
  // hills, a wood, a village, a field
  const hill=(y0,a,f,c)=>{for(let x=0;x<240;x++){const h=Math.round(y0+Math.sin(x*f)*a+Math.sin(x*f*2.3+1)*a*.4);p.rect(x,h,1,216-h,c);}};
  hill(118,6,.022,'#2c3468');for(let i=0;i<30;i++){const x=i*8.4+hash2(i,4)*5,h=7+hash2(i,5)*6,y=119+Math.sin(x*.022)*6;p.ell(x,y,4+hash2(i,6)*3,h*.7,'#242c5c');}
  hill(132,4,.03,'#1f3a58');for(const[x,y]of[[24,128],[40,131],[56,127],[74,130]]){p.rect(x,y-5,9,7,'#38345c');p.poly([[x-2,y-5],[x+4.5,y-11],[x+11,y-5]],'#4c3c60');p.rect(x+2,y-3,2,2,'#f8d070');if(x%3)p.rect(x+6,y-3,2,2,'#f8d070');}
  hill(142,2,.05,'#1c4850');for(let i=0;i<150;i++){const x=hash2(i,11)*240|0,y=145+hash2(i,12)*66|0;p.rect(x,y,1,2,i%3?'#286058':'#347468');}
  for(let i=0;i<16;i++){const x=102+i*9;p.rect(x,140,1,6,'#6c5c78');p.rect(x-3,142,9,1,'#6c5c78');}
});
const hullPic=()=>art('nighthull',200,96,p=>{
  p.ell(80,8,112,58,'#5c6c98');p.ell(80,6,111,57,'#a8b4d4');p.ell(76,2,106,54,'#dce4f4');p.ell(70,-6,98,48,'#ffffff');
  for(let a=.28;a<2.9;a+=.13){const x=80+Math.cos(a)*103,y=7+Math.sin(a)*49;p.ell(x,y,2.2,1.8,'#e0b040');p.set(x-1,y-1,'#fff0b0');}
  p.ell(126,48,16,8,'#4c5880');p.ell(126,47,14,6.4,'#7c8cb8');p.ell(126,49,9,4,'#58f0c8');p.ell(126,48.4,6,2.4,'#d8fff0');
  p.outline('auto',{k:.42});});
const tinyKid=(x,y,cap,up)=>{const r=(a,b,w,h,c)=>{X.fillStyle=c;X.fillRect(Math.round(x+a),Math.round(y+b),w,h);};r(-3,-8,6,4,'#f0c090');r(-3,-10,6,3,cap);if(cap==='#d84038')r(-4,-8,8,1,'#a82c2c');r(-2,-4,5,3,cap==='#d84038'?'#e8e0d0':'#58a870');r(-2,-1,2,1,'#38405c');r(1,-1,2,1,'#38405c');if(up){r(-4,-7,1,3,'#f0c090');r(3,-7,1,3,'#f0c090');}};
Scenes.register('ch12_night',{
  enter(){this.n=0;this.s=0;this.k0=-1;CONF.k=0;},
  update(){this.n++;if(CONF.k!==this.k0){this.k0=CONF.k;this.s=0;}this.s++;if(this.k0===9){if(this.s>18||typeof Test!=='undefined'&&Test.fast)Scenes.pop();}},
  draw(){const n=this.n,k=this.k0<0?0:this.k0,q=k===9?6:k,s=this.s;X.save();X.scale(2,2);X.imageSmoothingEnabled=false;X.drawImage(nightPic(),0,0);
    const KX=168,KY=152,bx=112,by=58,up=q===2?clamp((s-20)/170,0,1):q>=3&&q<5?1:0,ride=q===3?clamp((s-34)/90,0,1):q===4?1:0;
    // fireflies in the field
    for(let i=0;i<14;i++){const a=.35+.65*Math.max(0,Math.sin(n*.05+i*1.7));X.globalAlpha=a;X.fillStyle='#f0f890';X.fillRect(100+(hash2(i,3)*130|0)+Math.round(Math.sin(n*.02+i)*4),134+(hash2(i,4)*24|0)+Math.round(Math.cos(n*.03+i*2)*2),1,1);}X.globalAlpha=1;
    // the beam
    if(q>=2&&q<=4){const w=q===2?clamp(s/14,0,1):1,fl=q===4?(s>46?0:s%7<3?.35:.9):1;for(let j=4;j;j--){X.globalAlpha=.13*w*fl;X.fillStyle=j>2?'#80ffd8':'#f0fff8';X.beginPath();X.moveTo(bx-3-j,by);X.lineTo(bx+3+j,by);X.lineTo(KX+6+j*5*w,KY+2);X.lineTo(KX-6-j*5*w,KY+2);X.fill();}X.globalAlpha=1;
      for(let i=0;i<9;i++){const u=((n*.008+i/9)%1);X.fillStyle='#f0fff0';X.globalAlpha=.8*fl*w;X.fillRect(Math.round(lerp(KX,bx,u)+Math.sin(n*.1+i*2)*4),Math.round(lerp(KY,by,u)),1,1);}X.globalAlpha=1;}
    // a jar, a small person, and the other small person
    const jx=lerp(KX,bx+26,up*.62),jy=lerp(KY-13,by+34,up*.72)+(up?Math.sin(n*.08)*1.5:0),fall=q===4?clamp((s-46)/36,0,1):q>=5?1:0;
    const hop=(q===1&&s<44)?Math.abs(Math.sin(s*.22))*5:0;tinyKid(KX-15,KY-hop,'#7a5030',q===1&&s<60||q>=2&&q<=4);
    if(q<5){let px=KX,py=KY,hold=q<2;if(q===3){const l=clamp((s-10)/24,0,1);px=lerp(KX,jx,Math.max(l*.6,ride));py=lerp(KY,jy+9,Math.max(l*.5,ride));if(s<10)py=KY+1;}if(q===4){px=lerp(jx,KX+4,fall);py=lerp(jy+9,KY-2,fall*fall);}tinyKid(px,py,'#d84038',hold||q>=3);}
    if(q<6){const gone=q>=5?1:q===4?clamp((s-46)/60,0,1):0,gx=gone?lerp(jx,KX-9,gone):jx,gy=gone?lerp(jy,KY-3,gone*gone):jy;X.globalAlpha=.3;X.fillStyle='#ffe890';X.beginPath();X.arc(gx,gy,7+Math.sin(n*.1),0,7);X.fill();X.globalAlpha=1;X.fillStyle='#d8f4f8';X.fillRect(Math.round(gx)-3,Math.round(gy)-3,6,6);X.fillStyle='#5878b0';X.fillRect(Math.round(gx)-2,Math.round(gy),4,2);X.fillStyle='#e0b040';X.fillRect(Math.round(gx)-3,Math.round(gy)-4,6,1);}
    // and then something soft
    if(q>=5){const u=clamp(s/(q===5?70:1),0,1);for(let i=0;i<9;i++){const a=i/9*Math.PI,r=30*(1-u)+7;X.strokeStyle='#fff4e8';X.globalAlpha=.35+.5*u;X.lineWidth=1;X.beginPath();X.moveTo(KX+4+Math.cos(a)*r*1.4,KY+4);X.quadraticCurveTo(KX+4+Math.cos(a)*r*.4,KY-10*u-6,KX+4,KY-6);X.stroke();}X.globalAlpha=u;X.fillStyle='#d8c8d0';X.beginPath();X.ellipse(KX+4,KY-5,7,8,0,0,7);X.fill();X.fillStyle='#fff8f0';X.beginPath();X.ellipse(KX+3,KY-6,5.5,7,0,0,7);X.fill();X.fillStyle='#e8d8dc';for(let j=0;j<4;j++)X.fillRect(KX-2,KY-11+j*3,11,1);X.globalAlpha=1;}
    // the ship, and its one lit window, and who is at it
    X.drawImage(hullPic(),-14,-6+Math.round(Math.sin(n*.02)*1));const wx=58,wy=27+Math.round(Math.sin(n*.02));X.fillStyle='#4c5880';X.beginPath();X.arc(wx,wy,15,0,7);X.fill();X.fillStyle='#e0b040';X.beginPath();X.arc(wx,wy,14,0,7);X.fill();X.save();X.beginPath();X.arc(wx,wy,11.5,0,7);X.clip();X.fillStyle='#ffe0a0';X.fillRect(wx-12,wy-12,24,24);X.fillStyle='#f8c878';X.fillRect(wx-12,wy+4,24,8);
    Chars.draw(X,'ch12_docship',wx+(q===2&&s<14?3:0),wy+13-(q===1&&s>30&&s<60?Math.abs(Math.sin((s-30)*.2))*3:0),q===0?'down':'right',0,{});X.restore();
    const e=q===1&&s>30&&s<80?'!':q===4&&s>50?'!':null;if(e){X.fillStyle='#fff';X.fillRect(wx+9,wy-22,10,12);X.fillStyle='#d83828';X.fillRect(wx+13,wy-20,2,5);X.fillRect(wx+13,wy-14,2,2);}
    const f=n<18?1-n/18:k===9?clamp(s/18,0,1):0;if(f>0){X.globalAlpha=f;X.fillStyle='#0c0a1c';X.fillRect(0,0,240,216);}X.restore();}
});
// Ten years, from the outside. Nobody says anything.
const SEAS=[['#a8d8f0','#88c070','#f0b8c8'],['#78c0f0','#4c9c50','#4c9c50'],['#d8c0b8','#c89048','#e08838'],['#b8c8dc','#eef4fc','#e8f0f8']];
const sitPic=()=>art('sit',160,144,p=>{
  p.rect(0,0,160,62,'#dce4d0');for(let x=4;x<160;x+=14)p.rect(x,0,1,40,'#c8d4c0');p.rect(0,40,160,22,'#a0c4b8');p.rect(0,40,160,2,'#f4f0e0');for(let x=0;x<160;x+=10)p.rect(x,42,1,20,'#8cb4a8');p.rect(0,58,160,4,'#5c7c80');p.rect(0,58,160,1,'#7c9c9c');
  for(let y=62;y<144;y++)for(let x=0;x<160;x++){const c=((x>>4)+((y-62)>>4))&1,e=x%16===0||(y-62)%16===0;p.set(x,y,e?'#a89c94':c?'#d0c4b0':'#c0b4a4');}
  p.rect(0,62,160,2,'#94887c');
  p.rect(55,5,52,42,'#5a4a50');p.rect(56,6,50,40,'#fffaf0');p.rect(52,46,58,4,'#fffaf0');p.rect(52,50,58,1,'#8a98a0');
  p.rect(115,10,40,22,'#6a4c38');p.rect(115,10,40,1,'#a87850');p.rect(117,12,36,18,'#24303c');
  p.rect(48,100,64,26,'#8c4c5c');p.rect(50,102,60,22,'#a86474');for(let x=54;x<108;x+=8)p.rect(x,112,4,2,'#d8a0a0');for(let y=100;y<126;y+=3){p.rect(46,y,2,1,'#e8d0b8');p.rect(112,y,2,1,'#e8d0b8');}
  p.rect(116,84,36,5,'#a87850');p.rect(116,84,36,1,'#d8a878');p.rect(116,89,36,2,'#6a4838');for(const x of[118,147])p.rect(x,91,3,14,'#7a5440');p.ell(134,105,20,2,'#8c80743a');});
Scenes.register('ch12_sit',{
  enter(){this.n=0;},LEN:570,
  update(){this.n++;if(typeof Test!=='undefined'&&Test.fast)this.n+=40;if(this.n>50&&this.n<490&&this.n%43===0)Sfx('drop',{v:.35});if(this.n===505)Sfx('emote');if(this.n>this.LEN)Scenes.pop();},
  draw(){const n=this.n,u=clamp((n-50)/430,0,1),yr=u*10,day=Math.round(u*3652),sn=Math.floor(yr*4),m=yr*4-sn,A=SEAS[sn%4],B=SEAS[(sn+1)%4],k=clamp((m-.6)/.4,0,1),W=n>505;
    X.save();X.scale(3,3);X.imageSmoothingEnabled=false;X.drawImage(sitPic(),0,0);
    // the window
    X.save();X.beginPath();X.rect(58,8,46,36);X.clip();X.fillStyle=mix(A[0],B[0],k);X.fillRect(58,8,46,36);X.fillStyle=mix(A[1],B[1],k);X.fillRect(58,34,46,10);X.fillRect(58,32,20,3);X.fillRect(62,31,10,2);
    X.fillStyle='#6c4c40';X.fillRect(89,24,3,14);X.fillStyle=mix(A[2],B[2],k);X.fillRect(82,14,17,10);X.fillRect(84,12,13,14);X.fillRect(80,17,21,5);X.fillStyle='#ffffff50';X.fillRect(84,13,5,2);
    for(let i=0;i<14;i++){const w=sn%4;if(w===1)continue;const x=58+((hash2(i,1)*46+n*(w===3?.2:.4))%46),y=8+((hash2(i,2)*36+n*(w===3?.5:w===2?.6:2))%36);X.fillStyle=w===0?'#f0faff':w===2?'#f0a850':'#ffffff';X.fillRect(x|0,y|0,1,w===0?3:1);}X.restore();
    X.fillStyle='#fffaf0';X.fillRect(80,8,2,36);X.fillRect(58,25,46,2);
    txt(PX,'DAY',135,14,'#88a0a0');txt(PX,String(day),135,21,'#f8e8a0',BOLD);
    X.drawImage(obj('bed_hospital',{cocoon:true}),14,52);X.drawImage(obj('ch12_doclamp',{}),86,38);
    const cups=Math.min(10,Math.floor(yr+.02));for(let i=0;i<cups;i++){const x=118+(i%5)*6,y=79-(i>4?5:0);X.fillStyle='#fffaf0';X.fillRect(x,y,4,5);X.fillRect(x+4,y+1,1,2);X.fillStyle=['#c04048','#58a0a0','#e0a838','#7080c0','#a868a0'][i%5];X.fillRect(x,y+2,4,1);X.fillStyle='#5c4858';X.fillRect(x,y+4,4,1);}
    X.drawImage(obj('stool',{}),62,92);
    const nod=!W&&(sn>>2)%3===1;Chars.draw(X,'doctor',70,W?106:104+(nod?1:0),'left',0,{});
    if(!W&&!nod){X.fillStyle='#fffaf0';X.fillRect(59,95,7,6);X.fillStyle='#b8a890';for(let i=0;i<6;i++)X.fillRect(60+(i%3)*2,96+(i>2?2:0),1,1);}
    // somebody with a blanket, once
    const f=n-240;if(f>0&&f<170){const x=f<60?lerp(172,82,f/60):f<100?82:lerp(82,172,(f-100)/70);Chars.draw(X,'nurse',x,114,f<100?'left':'right',f<60||f>100?1+(f>>3)%2:0,{});}
    if(n>312&&!W){X.fillStyle='#a84858';X.fillRect(63,95,14,10);X.fillStyle='#d87c84';X.fillRect(63,95,14,2);X.fillStyle='#f0c8b0';X.fillRect(63,99,14,1);X.fillRect(63,102,14,1);}
    if(nod){const z=n%48;X.globalAlpha=clamp(2-z/24,0,1);X.fillStyle='#5c6c90';const x=78+(z>>3),y=84-(z>>2);X.fillRect(x,y,4,1);X.fillRect(x+2,y+1,1,1);X.fillRect(x+1,y+2,1,1);X.fillRect(x,y+3,4,1);X.globalAlpha=1;}
    if(W){X.fillStyle='#4a3a48';X.fillRect(65,68,11,13);X.fillStyle='#fff';X.fillRect(66,69,9,11);X.fillStyle='#d83828';X.fillRect(70,71,2,4);X.fillRect(70,76,2,2);if((n>>2)%3===0){X.fillStyle='#fff';X.fillRect(29,66,1,3);X.fillRect(24,72,2,1);X.fillRect(34,73,2,1);}}
    const g=X.createRadialGradient(92,56,8,92,72,96);g.addColorStop(0,'rgba(255,226,150,.38)');g.addColorStop(.45,'rgba(255,200,140,.08)');g.addColorStop(1,'rgba(24,14,48,.62)');X.fillStyle=g;X.fillRect(0,0,160,144);
    const a=n<24?1-n/24:n>this.LEN-26?clamp((n-this.LEN+26)/26,0,1):0;if(a>0){X.globalAlpha=a;X.fillStyle='#0c0a1c';X.fillRect(0,0,160,144);}X.restore();}
});
async function confession(s){
  if(!Q('c12_desk'))return;
  s.bars(true);s.music(null);await s.walk('player',[24,11],{speed:14,face:'up'});await s.wait(60);await s.read(['A desk, and a photo of *you*, asleep, in a paper party hat. A mug. *WORLD\'S OK-EST DOCTOR.*']);await s.wait(20);await s.read('He is doing the crossword. He doesn\'t look up.');
  await s.say('ch12_m','Seven letters. *"Home."*');await s.wait(40);await s.say('ch12_m','I\'ve had that one for *three years*.');await s.wait(50);
  await s.read('(You are standing on a birthday card. It plays a *tune*.)');s.sfx('chime');await s.wait(40);await s.emote('ch12_marshall','!',50);s.sfx('glass');await s.wait(50);
  await s.say('ch12_m','Ah.');await s.wait(60);await s.say('ch12_m','You\'re up *late*.');await s.wait(50);
  // the King makes the first move
  s.sfx('pop');World.tail=[];World.follower=null;const k=s.spawn({id:'kingbug',sprite:null,bugSprite:'pillbug',x:23,y:11,dir:'up'});k.vz=2;k.z=.01;await s.wait(40);await s.emote('kingbug','!',40);await s.walk('kingbug','u1',{speed:26,ghost:true});await s.wait(50);await s.emote('kingbug','heart',50);
  await s.say('ch12_m','Hello, *Your Majesty*.');await s.wait(50);await s.say('ch12_m','He remembers me. I was the big bright *light*.');await s.wait(80);
  await s.scene('ch12_glasses');const d=World.ent('ch12_marshall');if(d)d.sprite='doc';await s.wait(30);
  await s.say('ch12_doc','There.',{name:'DR. MARSHALL'});await s.wait(40);await s.say('ch12_doc','It\'s very *bright*, isn\'t it? Everything. I forgot about that.',{name:'DR. MARSHALL'});await s.wait(40);
  s.music('memory');
  const a=await s.choose(null,'',['You\'re DOC.','They kept your chair.','Your eyes are nice.']);
  if(a===2)await s.say('ch12_doc','Are they? People *scream*, usually. ...One man didn\'t. He gave me his *glasses*.');
  if(a===0){await s.say('ch12_doc','Nobody\'s called me that for...');await s.wait(40);await s.say('ch12_doc','How *are* they?');await s.choose(null,'',['They kept your chair.']);}
  await s.wait(20);await s.say('ch12_doc','...With the *coffee ring?*');await s.wait(30);await s.read('You nod.');await s.wait(80);await s.emote('ch12_marshall','...',70);await s.wait(20);
  await s.say('ch12_doc','I was the ship\'s doctor. Nobody was ever *sick*. So I worked *nights*.');
  const film=s.scene('ch12_night');await s.wait(80);
  await s.say('ch12_doc','Ten years ago I had the window open. Down in a field, a *child* shouted something.');CONF.k=1;await s.wait(80);await s.say('ch12_doc','"All hail *King*."');await s.wait(40);
  await s.say('ch12_doc',['Four hundred million years we\'d been asking every pond on Earth for the *King of the Bugs*.','And there he was. In a *jam jar*.']);await s.wait(20);
  await s.say('ch12_doc','I was so happy I hit the beam with my *elbow*.');CONF.k=2;s.sfx('click');await s.wait(8);s.sfx('beam');await s.wait(150);
  await s.say('ch12_doc','It was only set for *him*. One small parcel.');CONF.k=3;s.sfx('hop');await s.wait(130);await s.say('ch12_doc','Then *you* jumped in after him. Nobody ever jumps *in*.');CONF.k=4;s.sfx('powerdown');await s.wait(100);CONF.k=5;await s.wait(80);
  await s.say('ch12_doc','*Mother* had you wrapped up before I even found the *stairs*.');await s.wait(50);CONF.k=9;await film;await s.wait(30);
  const ask=['Why was I in the ENTOMOLOGY department?','Which bug was mine?','Were you ever going to tell me?'],left=[0,1,2];
  while(left.length){const c=left[await s.choose('ch12_doc',left.length===3?'You\'ll want to *ask* me things.':left.length===2?'Go on.':'...',left.map(i=>ask[i]))];left.splice(left.indexOf(c),1);
    if(c===0){
      await s.say('ch12_doc','Nobody *told* you?');await s.wait(40);await s.read('Nobody told you.');await s.wait(20);
      await s.say('ch12_doc',['You were wrapped in silk. You didn\'t eat, and you *grew*.','That isn\'t a coma. That\'s a *pupa*.']);await s.wait(40);
      await s.say('ch12_doc',['The hospital wanted to *wake you up*. You must never wake a *pupa*. They come out half made.','So I bought a white coat. I already had the *glasses*. I put up a sign that said *ENTOMOLOGY*.','They had to bring you to *me*.']);await s.wait(20);
      await s.say('ch12_doc','There\'s only one treatment. You keep it warm, and you *sit* with it.');await s.wait(40);await s.scene('ch12_sit');await s.wait(60);await s.say('ch12_doc','You woke up on a *Tuesday*.');await s.wait(50);
    }else if(c===1){
      await s.say('ch12_doc',['There were *four* jars. The fourth one only had half a label.','*-ING.*']);await s.wait(40);
      await s.say('ch12_doc','I told myself it could be *anything*. It could have been a jar of *thing*.');await s.wait(40);
      const w=await s.choose(null,'',['It said KING.','I did the K backwards.']);await s.wait(30);await s.say('ch12_doc',w?'I know. I could see it from the *ship*.':'Yes.');await s.wait(50);
      await s.say('ch12_doc',['You\'d have gone straight to him. He\'d have *signed*. Parcel delivered.','And then they send you *home*.']);await s.wait(50);
      await s.say('ch12_doc','It doesn\'t *rain* there.');await s.wait(60);await s.say('ch12_doc','It doesn\'t do *anything* there.');await s.wait(50);
      await s.say('ch12_doc',['I\'d just *gotten* here. Rain. Coffee. People saying *"morning"* when it was obviously morning.','I thought: one more *Tuesday*.']);await s.wait(30);await s.say('ch12_doc','So I said there\'d been a *mix-up*.');await s.wait(60);
    }else{
      await s.say('ch12_doc','Every *morning*.');await s.wait(50);await s.say('ch12_doc','It\'s under the mug.');await s.wait(20);s.sfx('paper');await s.read(['Under the mug there is a sheet of paper. It is all first lines.','*"Good morning. You had better sit down."*','*"Good morning. This is going to sound..."*','*"Good morning."*']);await s.wait(50);
    }}
  await s.say('ch12_doc',['All those gray fields. All that *Quiet*. That\'s what happens when nobody signs.','It wasn\'t weather. It was *me*. Wanting another Tuesday.']);await s.wait(70);
  s.sfx('roll');await s.walk('kingbug','r1 u1',{speed:20,ghost:true});await s.wait(20);{const k2=World.ent('kingbug');if(k2){s.sfx('hop');k2.onDesk=true;k2.py-=9;}}await s.wait(40);await s.read('King climbs up onto the back of his *hand*, and sits down.');await s.wait(80);
  const b=await s.choose(null,'',['You sat with me for ten years.','You should have told me.','(Say nothing)']);
  if(b===0)await s.say('ch12_doc','You *snore*. I never minded.');else if(b===1){await s.wait(20);await s.say('ch12_doc','Yes.');await s.wait(60);}else{await s.wait(90);await s.say('ch12_doc','No. I wouldn\'t know what to say either.');}
  await s.wait(40);await s.read('There is one letter left, at the bottom of the sack. *Put it in his hand*, Fern said.');s.sfx('paper');await s.wait(40);await s.say('ch12_doc','That\'s Fern\'s writing. She forgot to fill it in. It just says *ADDRESS*.');await s.wait(70);await s.emote('ch12_marshall','?',40);await s.wait(30);await s.read('He counts on his fingers. He does it *twice*.');await s.wait(50);await s.say('ch12_doc','...*Seven.*');await s.wait(80);
  s.sfx('type');await s.wait(50);await s.read('He writes it in.');await s.wait(60);s.sfx('paper');await s.read(['Then he opens the envelope. It\'s one line.','*"I\'ve known for nine years. Your coffee\'s going cold. F."*']);await s.wait(90);
  await s.read('He folds it up again. It takes him a while.');s.sfx('open');await s.wait(20);
  await s.read('He puts it in the drawer. There\'s a satin *robe* in there. It says *THE DOCTOR*, in sequins.');await s.wait(60);await s.say('ch12_doc','It was *raining*.');await s.wait(30);s.sfx('close');await s.wait(50);
  await s.say('ch12_doc','*Okay.*');await s.wait(20);await s.say('ch12_doc',['There\'s a *hearing*. Tonight, upstairs. If the King signs in front of them, they have to stop.','I\'ll tell them what I did. I wrote it all down *years* ago.']);
  await s.say('ch12_doc','Bring the box. Stay close to the *lamp*.');await s.wait(40);
  // and then the lights go out
  s.music(null);s.sfx('click');s.flash('#0c0a1c',14);await s.wait(50);await s.emote('ch12_marshall','?',40);await s.read('The *lamp* goes out. Then it comes back on.');await s.say('ch12_doc','That\'s odd. That lamp doesn\'t *have* a switch.');FALL.at=World.t-FALL.held;FALL.on=false;await s.wait(50);await s.read('Every letter in the air has stopped *falling*.');await s.wait(50);
  s.quiet(true);await s.wait(80);await s.emote('kingbug','...',60);await s.read('King isn\'t humming.');await s.wait(60);s.sfx('powerdown');await s.fadeOut(26);await s.wait(30);
  await s.say('ch12_doc','{name}. Give me your *hand*.',{pic:null});await s.wait(50);await s.say('ch12_doc',['Listen. Wherever you wake up. Whatever it *offers* you.','Don\'t sign any-'],{pic:null});
  await s.wait(150);for(let i=0;i<4;i++){s.sfx('heartbeat',{v:.7-i*.1});await s.wait(60);}await s.wait(60);
  FALL.on=true;FALL.held=0;s.quiet(false,true);s.despawn('kingbug');s.heal();setFlag('c12_done');s.companion(null);s.bars(false);
  if(QUESTS.c13)s.quest('c13');else G.quest='c13';
  if(MAPS.quietward)await s.warp('quietward','bed','down','white');else{s.rest('deadletters',25,45,'up');await s.fadeIn(30);await s.read('*(To be continued.)*');}
}
})();
