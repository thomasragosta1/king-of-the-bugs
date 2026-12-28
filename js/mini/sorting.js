'use strict';
// ─────────────────────────────────────────────────────────────
// sorting.js — THE SORTING FLOOR (chapter 12). One night shift at the Universal Depot.
//   Scenes.push('sorting',{must:true}) → {win,score,max}
//
// Parcels drop on a plate. Send each one left, right, down or up to the chute with the same stamp
// (shape and colour always go together, so either is enough). Thirty-six of them, three complaints, and every shift is
// like the first (same, in MiniFrame). Nobody says where a parcel that ticks belongs: the first one always goes off in
// its chute and costs nothing, and the next chute that opens has a bomb-proof door. The chutes are rearranged twice, the
// second time while a parcel is already standing there. Measured with tools/minis_u3.js --only sorting.
// Then the belt stops, the lights go down, and your own parcel comes in: a spore, softly humming.
// Needs MiniFrame (cicada.js) for menus, pause, results and particles.
// ─────────────────────────────────────────────────────────────
(()=>{
  const {view:V,W,H:HH,ring,disc}=MiniFrame;
  const PX=120,PY=122;                                           // where a parcel stands on the plate
  const STAMPS={dot:['#f0505c','HERE'],tri:['#3c9cf0','THERE'],box:['#f8c030','THEN'],star:['#48c860','NOPE']};   // shape: colour, destination
  const SIGN={left:[3,74],right:[195,74],up:[143,25],down:[145,129]};       // top left corner of each chute's sign (42×42)
  const PATH={left:[-34,122],right:[274,122],up:[120,-14],down:[120,206]};  // where a parcel goes when it is sent there

  // ── the paperwork ── [looks, contents, what you hear when it is gone]
  const GOODS=[
    ['hole','One black hole. Small. Please do not look inside.','Slurp.'],
    ['nephew','Somebody\'s nephew.','Bye!'],
    ['tuesday','Tuesday.','It is Wednesday now.'],
    ['socks','400 left socks.','So THAT is where.'],
    ['door','A door. The handle is in another parcel.'],
    ['small','A handle. The door is in another parcel.'],
    ['cloud','One cloud. Do not bend.'],
    ['worm','A very long worm. Parcel 1 of 9.'],
    ['small','Nothing. Insured for nine million.'],
    ['box','The color beige.'],
    ['crate','Gravity, 5 pounds. Lift with your knees.'],
    ['sack','Dust. Premium.'],
    ['envelope','An apology, 4,000 years late.','Aww.'],
    ['envelope','Your homework. Still not graded.'],
    ['tube','The horizon. Rolled up.'],
    ['box','This parcel. It contains itself.'],
    ['crate','A slightly used volcano.'],
    ['small','The last cookie.','Crunch.'],
    ['box','Somebody\'s good mood. Handle with care.'],
    ['tube','A shortcut. It is quite long.'],
    ['sack','One ant\'s luggage: a crumb.'],
    ['box','Echo. (Echo.)','(echo)'],
    ['envelope','SORRY WE MISSED YOU. Again.'],
    ['small','The missing puzzle piece. Everyone\'s.'],
    ['crate','A spare moon, in case.'],
    ['box','Left shoes for a centipede, 1 of 50.'],
    ['sack','Ice cream. Mailed in 1974.','Drip.'],
    ['mimic','This one bites. Be quick.','Ow.'],
    ['mimic','Definitely a normal box.','Ow!'],
    ['small','Three wishes. Two used.'],
    ['envelope','A map of where you are now.'],
  ];
  const TICKS=['Tick. Tick. Tick.','It is ticking. It is probably a clock.','A surprise.'];
  /** The shift. `say` is an announcement, and the belt doesn't wait for it: `open` a chute, or `swap` two. Numbers are parcels and the frames you get for each (a few more for the first two after a swap).
   *  ticks: which of them tick. live: with this one on the plate, two chutes change places; k is what is on it */
  const SHIFT=[
    {say:'Left. Right. That is the whole job.',open:{left:'dot',right:'tri'}},{parcels:5,limit:120},
    {say:'DOWN is now open.',open:{down:'box'}},{parcels:7,limit:104,ticks:[4]},
    {say:'UP is now open. That door is bomb-proof.',open:{up:'star'}},{parcels:9,limit:98,ticks:[2,7]},
    {say:'Management has rearranged the chutes.',swap:['left','right']},{parcels:6,limit:90,ticks:[4]},
    {say:'Please sort a little faster. We have only been open for four billion years.',speed:true},{parcels:9,limit:82,ticks:[6],live:{at:3,k:'tri',swap:['down','left'],say:'Management has rearranged the chutes. Again.'}}];

  // ── sound ── waiting-room music, one jingle per bar, so it can speed up with the belts and stop dead when they do
  const BAR=[124,112,102,92];
  const TUNE=['. E5 . G5 B5 - G5 .','A5 - . E5 . C5 . .','. F5 . A5 C6 - A5 .','B5 - . F5 . D5 . .','. G5 . B5 D6 - B5 .','C#6 - . G5 . E5 . .','. F5 A5 . E5 G5 . D5','C5 - - . D5 . B4 .'];
  const CHORD='Cmaj7 Am7 Dm7 G7 Em7 A7 Dm7 G7'.split(' ');
  const muzak=(i,s)=>Sfx(MiniFrame.tune('muzak'+i+s,{bpm:4*3600/BAR[s],key:'C',beats:4,vol:.8,tracks:{l:{inst:'marimba',vol:.6,verb:.35},g:{inst:'harp',at:'C4',vol:.22,verb:.2},b:{inst:'sub',at:'E1',vol:.6},d:{kit:1,vol:.32}},
    A:{bars:1,ch:CHORD[i],l:TUNE[i],g:'x . . x . . x .',b:'1 . . 5 5 . . 1',d:{a:'x.xxx.xxx.xxx.xx',i:'x..x..x...x..x..',k:'x.......x.......'}}}));
  const hum=()=>Sfx(MiniFrame.tune('sorting hum',{bpm:66,key:'C',beats:8,tracks:{h:{inst:'hum',vol:.6,verb:.6},g:{inst:'glass',vol:.25,verb:.6}},A:{bars:1,h:'. C4:2 G4:2 A4:2 E4:2 D4:7',g:'. C5:2 G5:2 A5:2 E5:2 D5:7'}}));

  // ── sprites ──
  const cache={};const once=(k,fn)=>cache[k]||(cache[k]=fn());
  /** A postage stamp: white, perforated, one bold shape. s = 0 on parcels · 1 on signs · 2 on the label */
  const stamp=(k,s)=>once('stamp'+k+s,()=>{const r=[7,10,16][s],w=r*2+5;return pxCanvas(w,w,p=>{const c=w/2-.5,col=ramp(STAMPS[k][0]);p.rect(1,1,w-2,w-2,'#fffdf0');for(let i=1;i<w;i+=3){p.set(i,1,'#c8c0b0');p.set(i,w-2,'#c8c0b0');p.set(1,i,'#c8c0b0');p.set(w-2,i,'#c8c0b0');}
    const q=r-1.5;if(k==='dot')p.ell(c,c,q-.6,q-.6,col[2]);if(k==='box')p.rect(Math.round(c-q+1),Math.round(c-q+1),Math.round(q*2-1),Math.round(q*2-1),col[2]);if(k==='tri')p.poly([[c,c-q],[c+q,c+q-1],[c-q,c+q-1]],col[2]);
    if(k==='star'){const pts=[];for(let i=0;i<10;i++){const a=i*Math.PI/5-Math.PI/2,z=i%2?q*.48:q*1.12;pts.push([c+Math.cos(a)*z,c+.5+Math.sin(a)*z]);}p.poly(pts,col[2]);}
    p.each((x,y,[R,G_,B])=>{if(Math.max(R,G_,B)-Math.min(R,G_,B)>60&&x+y<w-r*.9)return col[3];});p.outline('#3a3048');});});

  const CARD='#c89058';
  /** A box seen from the front left: w×h front face standing on y=42 */
  function cuboid(p,w,h,c,o={}){const r=ramp(c),x=22-Math.round(w/2)-1,y=42-h;p.gpoly([[x+w,y],[x+w+5,y-5],[x+w+5,37],[x+w,42]],r,{from:[x-w,y-h],to:[x+w+6,42]});p.gpoly([[x,y],[x+5,y-5],[x+w+5,y-5],[x+w,y]],[r[2],r[3],r[4],r[4],r[4]],{from:[x,y-8],to:[x+w,y+4]});
    p.grect(x,y,w,h,[r[1],r[2],r[2],r[3],r[3]]);if(!o.bare){p.rect(x+(w>>1)-2,y,4,5,'#f0dcb0');p.poly([[x+(w>>1)-2,y],[x+(w>>1)+3,y-5],[x+(w>>1)+7,y-5],[x+(w>>1)+2,y]],'#f8ecc8');}return[x,y];}
  /** Every parcel is a 44×44 picture standing on y=42. fr 0/1 for the ones that can't keep still. */
  const LOOKS={
    box:p=>cuboid(p,28,24,CARD),small:p=>cuboid(p,21,18,'#d8a868'),
    crate:p=>{const[x,y]=cuboid(p,30,26,'#b07840',{bare:1}),d=ramp('#b07840')[1];for(const q of[8,17])p.rect(x,y+q,30,1,d);p.rect(x,y,3,26,d);p.rect(x+27,y,3,26,d);for(const q of[3,12,21])for(const u of[1,28])p.set(x+u,y+q,'#f8e0a0');},
    tube:p=>{const r=ramp('#d8b078');p.limb([[9,33],[34,33]],9,9,r);p.ball(35,33,4,9,ramp('#f0e4c8'));p.ring(35,33,1.6,5,'#a88858');p.rect(6,25,3,16,r[1]);},
    sack:p=>{const r=ramp('#c8a878');p.ball(22,30,14,12.5,r);p.ball(22,37,15,6,r);p.gpoly([[15,12],[29,12],[25,19],[19,19]],r);p.rect(18,18,9,2,'#c03838');},
    envelope:p=>{p.grect(5,18,34,24,['#d8c8a0','#ecdcb8','#f4e8cc','#f4e8cc','#fbf4e0']);p.clip();for(let x=2;x<44;x+=6){p.poly([[x,18],[x+3,18],[x+1,20],[x-2,20]],x%12<6?'#e05050':'#4888d0');p.poly([[x,40],[x+3,40],[x+1,42],[x-2,42]],x%12<6?'#e05050':'#4888d0');}p.line(5,18,16,27,'#c8b890');p.line(38,18,28,27,'#c8b890');p.unclip();},
    hole:(p,fr)=>{const[x,y]=cuboid(p,28,22,'#7a6a90',{bare:1});p.ell(x+16,y-3,14,3.6,'#181028');p.ell(24,11,9,8,'#100818');p.ring(24,11,11,4,fr?'#f0a0ff':'#a060e8');p.ring(24,11,8.5,7.5,fr?'#7048c0':'#c878f8');p.rect(22,9,2,2,'#fff');},
    nephew:(p,fr)=>{p.ball(20,10,7,7,ramp('#f6c8a0'));p.ball(20,5,7.5,3.6,ramp('#c86830'));p.ball(26,6,2.6,2.2,ramp('#c86830'));p.rect(17,8,2,3,'#241c28');p.rect(22,8,2,3,'#241c28');p.rect(19,12,3,1,'#a84838');p.limb([[32,19],[fr?37:34,8]],2,1.7,ramp('#4aa0d8'));p.ball(fr?37:34,6,2.6,2.6,ramp('#f6c8a0'));cuboid(p,28,22,CARD,{bare:1});},
    tuesday:p=>{p.grect(8,12,28,30,['#d8d0c0','#ece4d4','#fbf6e8','#fbf6e8','#fffdf4']);p.grect(8,12,28,8,ramp('#e04848'));for(const x of[13,29]){p.rect(x,9,2,6,'#8a90a8');}p.line(30,42,36,36,'#c8c0b0');},
    socks:p=>{const cs=['#e05858','#58a8e0','#f0c848','#68c070','#b078d8','#f09050'];cs.forEach((c,i)=>{const r=ramp(c),x=8+i*5;p.limb([[x,20],[x+1,11-(i*7%5)]],2.6,2.6,r);p.ball(x+3,11-(i*7%5),3.4,2.4,r);});const[x,y]=cuboid(p,30,20,CARD,{bare:1});p.limb([[x+4,y],[x+3,y+7],[x,y+9]],2,2,ramp('#e05858'));},
    mimic:(p,fr)=>{const up=fr?7:3;p.ell(23,20-up/2,14,5+up/2,'#5a1828');p.ball(22,24-up/2,7,3,ramp('#f07088'));for(let i=0;i<5;i++)p.poly([[10+i*6,20],[14+i*6,20],[12+i*6,16]],'#fff8e8');const r=ramp(CARD),y=14-up;p.gpoly([[8,y],[13,y-5],[41,y-5],[36,y]],[r[3],r[4],r[4],r[4],r[4]]);p.grect(8,y,28,5,r);for(let i=0;i<5;i++)p.poly([[9+i*6,y+5],[13+i*6,y+5],[11+i*6,y+9]],'#fff8e8');for(const x of[15,28]){p.ball(x,y-1,3.2,3.4,ramp('#fff8d8'));p.rect(x-1,y-1,2,3,'#c02030');}p.grect(8,20,28,22,r);p.gpoly([[36,20],[41,15],[41,37],[36,42]],[r[0],r[1],r[1],r[1],r[1]]);},
    tick:(p,fr)=>{const o=fr?1:0;cuboid(p,30,20,'#a83848',{bare:1});p.ball(22,13,10,9.5,ramp('#e8e4d8'));p.ring(22,13,9.5,9,'#5a6078',2);p.line(22,13,22,7,'#20242e');p.line(22,13,26,15,'#e03030');for(const x of[13,31])p.ball(x+(x<20?-o:o),4,3.6,3,ramp('#f0c040'));p.line(8,22,4,30,'#40b850');p.line(36,22,41,28,'#3888e0');},
    cloud:(p,fr)=>{const w=ramp('#dcecf8');for(const[x,y,r]of[[10,15,7],[21,10,9],[33,14,7.5],[27,17,8]])p.ball(x+(fr?1:0),y,r,r*.8,w);cuboid(p,28,20,'#90a8c8',{bare:1});p.ball(36,21,5,4,w);},
    door:p=>{p.grect(11,4,23,38,ramp('#58a070'));p.rect(14,8,17,12,ramp('#58a070')[1]);p.rect(15,9,15,10,ramp('#58a070')[3]);p.rect(14,38,17,1,ramp('#58a070')[1]);p.ball(29,24,1.8,1.8,ramp('#f0c040'));},
    worm:(p,fr)=>{const r=ramp('#f09898');p.limb([[4,40],[2,30],[8,27],[14,30]],3,3,r);cuboid(p,24,20,CARD,{bare:1});p.limb([[30,22],[33,12],[fr?39:36,8]],3.2,3,r);p.ball(fr?39:36,8,3.4,3.2,r);p.rect(fr?40:37,6,1,2,'#30202c');for(const[x,y]of[[31,18],[33,13]])p.rect(x-1,y,4,1,r[1]);},
  };
  const parcel=(k,fr)=>once('p'+k+fr,()=>pxCanvas(46,46,p=>{LOOKS[k](p,fr);p.outline();}));
  /** Yours. Brown paper, string, 419 million years of dust, and light coming through the seams. */
  const spore=lit=>once('spore'+lit,()=>pxCanvas(46,46,p=>{const r=ramp('#9a7450'),g=['#48c8b0','#90f0d8','#e0fff4'][lit];const[x,y]=cuboid(p,24,20,'#9a7450',{bare:1});p.rect(x+11,y,2,20,'#e8d8b0');p.rect(x,y+9,24,2,'#e8d8b0');p.poly([[x+11,y],[x+16,y-5],[x+18,y-5],[x+13,y]],'#e8d8b0');p.ball(x+14,y-6,3,2,ramp('#e8d8b0'));p.ball(x+19,y-6,3,2,ramp('#e8d8b0'));
    p.path([[x,y+16],[x+4,y+14],[x+7,y+17],[x+10,y+15]],g);p.path([[x+23,y+4],[x+20,y+6],[x+17,y+4]],g);p.path([[x+2,y],[x+4,y+4],[x+2,y+7]],g);p.set(x+15,y+14,r[0]);p.set(x+18,y+15,r[0]);p.limb([[x+3,y-2],[x+2,y-8]],1,1,ramp('#d8f8e8'));p.ball(x+2,y-9,3.6,2.4,ramp(g));p.outline();}));

  /** The hall: shelves up to the ceiling, a window on space, a floor somebody mops every aeon */
  const room=()=>once('room',()=>pxCanvas(W,HH,p=>{const r=seeded(12);
    for(let y=0;y<92;y++)for(let x=0;x<W;x++)p.set(x,y,y<30?'#242244':'#2a2850');
    for(let row=0;row<6;row++)for(let c=0;c<20;c++){const x=c*12+1,y=4+row*14,h=3+Math.floor(r()*7),w=5+Math.floor(r()*5),col=mixHex(pick_(r,['#c89058','#7a6a90','#b07840','#8898a8','#b86858','#68907a']),'#2a2850',.42+(5-row)*.07);p.rect(x,y,11,12,'#1c1a38');if(r()<.86){p.rect(x+1+(r()*3|0),y+12-h,w,h,col);p.rect(x+1,y+12,9,0,col);}}
    for(let row=0;row<=6;row++)p.rect(0,2+row*14,W,2,row%2?'#4a4878':'#423f70');for(let x=0;x<W;x+=48)p.rect(x,0,2,90,'#54528a');
    // window
    p.rect(190,24,46,40,'#6a68a0');p.rect(192,26,42,36,'#0c0c28');for(let i=0;i<26;i++)p.set(192+Math.floor(r()*42),26+Math.floor(r()*36),r()<.3?'#ffffff':'#8890c8');p.ball(219,47,9,9,ramp('#3c8ce0'));p.clip();p.ball(216,43,4,3,ramp('#58b858'));p.ball(223,50,4,3.4,ramp('#58b858'));p.ball(214,51,3,1.4,ramp('#f0f8ff'));p.unclip();p.rect(212,26,2,36,'#6a68a0');
    // floor
    for(let y=90;y<HH;y++)for(let x=0;x<W;x++){const v=(y-60),u=(x-120)/v*34,t=(Math.floor(u/12)+Math.floor(2600/v/7))&1;p.set(x,y,y<92?'#1c1a38':mixHex(t?'#4c4a7c':'#444274','#2a2850',clamp((112-y)/40,0,.5)));}
    for(let i=0;i<200;i++){const a=i/200*Math.PI*2;if(Math.floor(i/5)&1)p.rect(120+Math.cos(a)*50,124+Math.sin(a)*22,2,1,'#f0c040');}}));
  const pick_=(r,a)=>a[Math.floor(r()*a.length)];

  /** A moving belt. Horizontal ones show their edge and rollers, the one towards you shows arrows. */
  function belt(g,x0,x1,y,h,off){g.fillStyle='#1a1830';g.fillRect(x0,y-1,x1-x0,h+7);g.fillStyle='#5c5c80';g.fillRect(x0,y,x1-x0,h);g.fillStyle='#6e6e96';g.fillRect(x0,y,x1-x0,2);g.fillStyle='#4a4a6c';for(let x=x0-12+((off%12)+12)%12;x<x1;x+=12){const a=Math.max(x0,Math.round(x)),b=Math.min(x1,Math.round(x)+2);if(b>a)g.fillRect(a,y+2,b-a,h-2);}
    g.fillStyle='#34345a';g.fillRect(x0,y+h,x1-x0,5);for(let x=x0+4;x<x1;x+=10){g.fillStyle='#8a8ab0';g.fillRect(x,y+h+1,3,3);g.fillStyle='#d0d0e8';g.fillRect(x,y+h+1,1,1);}}
  function beltDown(g,off){for(let y=130;y<HH;y++){const w=17+(y-130)*.06;g.fillStyle='#34345a';g.fillRect(Math.round(120-w)-3,y,Math.round(w*2)+6,1);g.fillStyle='#5c5c80';g.fillRect(Math.round(120-w),y,Math.round(w*2),1);const v=((y-off)%14+14)%14;if(v<6){g.fillStyle='#8f8fbc';g.fillRect(Math.round(120-w*.6+v*1.5),y,3,1);g.fillRect(Math.round(120+w*.6-v*1.5)-3,y,3,1);}}}
  /** Pneumatic tube, back and front halves so that parcels fly up inside it */
  const tube=front=>once('tube'+front,()=>pxCanvas(52,70,p=>{const m=ramp('#9aa0b8'),gl=ramp('#a8e0e8');if(!front){p.rect(9,0,34,58,'#23344e');p.rect(12,0,28,56,'#2c4462');p.ell(26,60,23,6,'#101828');}
    else{p.rect(12,0,3,56,gl[3]);p.rect(17,0,1,56,gl[4]);p.rect(38,0,2,56,gl[1]);for(const y of[4,28])p.grect(8,y,36,5,m,{horiz:true});p.gpoly([[8,50],[44,50],[50,62],[2,62]],m,{from:[4,48],to:[50,64]});p.clip();p.rect(2,58,50,2,'#f0c040');for(let x=4;x<50;x+=8)p.rect(x,58,4,2,'#20242e');p.unclip();}p.outline();}));
  /** Chute at the end of a side belt: frame, darkness, rubber flaps */
  const mouth=(open,flap)=>once('mouth'+open+flap,()=>pxCanvas(24,56,p=>{const m=ramp('#7a80a0');p.grect(0,2,18,52,m,{horiz:true});p.rect(0,8,12,44,'#0c0a1c');if(open)for(let i=0;i<4;i++)p.gpoly([[i*3,8],[i*3+3,8],[i*3+3-flap*3,40],[i*3-flap*3,40]],ramp(i&1?'#c04848':'#e8d8a0'));else{p.grect(0,8,12,44,ramp('#5a5e78'));for(let y=11;y<52;y+=4)p.rect(0,y,12,1,'#3a3e58');}for(let y=4;y<52;y+=8)p.rect(14,y,3,4,'#f0c040');p.outline();}));
  /** Chute sign: a dark board with light bulbs round it. lit 0 closed · 1,2 bulbs alternate */
  const board=lit=>once('board'+lit,()=>pxCanvas(42,42,p=>{p.grect(1,1,40,40,ramp(lit?'#4a4680':'#3a3a50'));p.rect(4,4,34,34,'#17152c');for(let i=0;i<11;i++){const c=!lit?'#4a4a60':(i+lit)&1?'#ffe890':'#c88838';p.rect(2+i*3.7,1,2,2,c);p.rect(2+i*3.7,39,2,2,c);if(i<10){p.rect(1,4+i*3.7,2,2,c);p.rect(39,4+i*3.7,2,2,c);}}p.outline();}));
  /** Round the one that opens UP: thick, striped, riveted. It has seen things. */
  const proof=()=>once('proof',()=>pxCanvas(50,50,p=>{for(let y=1;y<49;y++)for(let x=1;x<49;x++){if(x>4&&x<45&&y>4&&y<45)continue;p.set(x,y,(x+y)%10<5?'#f8c828':'#241c30');}for(const[x,y]of[[1,1],[44,1],[1,44],[44,44]]){p.rect(x,y,5,5,'#9aa0b8');p.set(x+2,y+2,'#e8ecf8');p.set(x+3,y+3,'#4a5070');}p.outline();}));
  const complaint=used=>once('slip'+used,()=>pxCanvas(13,15,p=>{p.grect(1,1,10,12,used?['#e0d4c0','#f4ead8','#fbf4e8','#fbf4e8','#ffffff']:['#23213c','#23213c','#2c2a4a','#2c2a4a','#3a3860']);if(used){p.rect(3,3,6,1,'#a89880');p.line(3,5,8,11,'#e03838',2);p.line(8,5,3,11,'#e03838',2);}p.outline();}));

  /** What the spore wakes up: places on the shelves and belts, [x,y] */
  const WAKES=[[16,88],[40,60],[28,32],[62,88],[74,46],[88,18],[98,74],[112,90],[150,88],[158,60],[172,18],[186,88],[206,74],[222,88],[236,60],[8,118],[232,118],[52,16]];
  /** Light finding its way there over the floor, in the order it grows: [x,y,birth 0…1,tone] */
  const threads=()=>once('threads',()=>{const r=seeded(8),out=[];
    const walk=(x,y,a,t,goal,n,w)=>{while(n-->0&&t<1){a+=(r()-.5)*.6;if(goal){const to=Math.atan2(goal[1]-y,goal[0]-x);a+=Math.atan2(Math.sin(to-a),Math.cos(to-a))*.09;if(Math.hypot(goal[0]-x,goal[1]-y)<4)return;}x+=Math.cos(a);y+=Math.sin(a);if(x<0||x>=W||y>172)return;out.push([x|0,y|0,t,w]);t+=.0048;if(goal&&r()<.022)walk(x,y,a+(r()<.5?-1:1)*(.6+r()*.5),t,null,8+r()*16,0);}};
    WAKES.forEach((q,i)=>walk(120+(q[0]-120)*.12,170,Math.atan2(-60,q[0]-120),i%4*.02,q,260,i%3?1:2));return out.sort((a,b)=>a[2]-b[2]);});

  MiniFrame.define('sorting',{
    title:'THE SORTING FLOOR',sub:'Same stamp, same chute.',strict:true,patience:3,give:'Good enough. Nobody checks.',
    how:[
      {name:'Send it off',keys:['left','down','up','right'],touch:'tap the chute',pic(g,t){g.scale(.5,.5);g.drawImage(room(),-70,-70);belt(g,0,100,42,12,-t*.5);const go=ease.in((t%80-36)/40),x=Math.round(52-go*80);g.drawImage(board(1+(t>>3&1)),3,3);g.drawImage(stamp('tri',1),11,8);g.drawImage(parcel('small',0),x,7);g.drawImage(stamp('tri',0),x+12,32);}},
    ],
    reset(){
      this.f=0;this.clock=this.clock||0;this.at={};this.jobs=[];this.cur=null;this.gone=[];this.event=null;this.wait=20;this.slide=0;this.say='';this.speed=0;this.bar=0;this.barT=0;this.off=0;
      this.score=0;this.streak=0;this.best=0;this.bad=0;this.sorted=0;this.quick=0;this.life=3;this.pops=[];this.parts=new MiniFrame.Parts();this.flash={};this.flap={};this.turn=0;this.fin=null;this.over=null;this.swing=0;this.queued=null;this.finger=false;
      const r=seeded(rint(1,1e6)),bag=GOODS.map(q=>[r(),q]).sort((a,b)=>a[0]-b[0]).map(q=>q[1]),open=[];let last=null,run=0;
      let moved=0;for(const s of SHIFT){if(s.say){this.jobs.push(s);if(s.swap)moved=2;if(s.open)open.push(...Object.values(s.open));continue;}
        for(let i=0;i<s.parcels;i++){const tick=s.ticks&&s.ticks.includes(i),live=s.live&&s.live.at===i?s.live:null;if(live)moved=3;let k=live?live.k:tick?pick_(r,['dot','tri','box']):i===0?open[open.length-1]:pick_(r,open);if(!live&&k===last&&++run>1)k=pick_(r,open.filter(q=>q!==last));if(k!==last){run=0;last=k;}   // a new chute is used at once; never three of the same in a row
          const g=tick?['tick',pick_(r,TICKS),'(boom)']:bag.pop();this.jobs.push({look:g[0],text:g[1],bye:g[2],k,tick,live,limit:Math.round(s.limit*(g[0]==='mimic'?.85:1))+(live?50:moved&&moved-->0?24:0)});}}
      this.count=this.jobs.filter(j=>j.k).length;this.max=this.count*200*2;
    },
    rest(){this.clock++;this.parts.tick();},

    // ── one frame ──
    tick(){this.f++;this.clock++;this.parts.tick();for(const q of this.pops)q.t++;this.pops=this.pops.filter(q=>q.t<44);for(const o of[this.flash,this.flap])for(const k in o)if(o[k])o[k]--;if(this.swing)this.swing--;
      for(const p of this.gone)p.n++;this.gone=this.gone.filter(p=>{if(p.n===20&&p.d!=='off')this.landed(p);return p.n<24;});
      if(!this.fin&&!this.over)this.off+=1+this.speed*.25;if(this.slide>0)this.slide=Math.max(0,this.slide-3);
      if(this.over)return this.ending();
      if(this.fin)return this.finale();
      if(--this.barT<=0){this.barT=BAR[this.speed];muzak(this.bar++%8,this.speed);}
      if(this.event)this.eventTick();if(this.moved&&++this.moved.t>=34){this.flash[this.moved.a]=this.flash[this.moved.b]=50;this.moved=null;Sfx('lever');}
      if(!this.cur){if(--this.wait<=0)this.next();return;}
      const c=this.cur,d=this.wanted();c.n++;
      if(c.n<14){if(d&&c.n>4)this.queued=d;return;}              // still falling: remember an early press
      if(c.n===14){this.parts.burst(PX,PY,6,1,{c:['#b8b0d8','#e8e0f8'],flat:.4,life:16});Sfx('land',{v:.6});if(c.live){this.queued=null;this.event=Object.assign({t:0},c.live);this.say=c.live.say;this.swap(...c.live.swap);return;}}
      const go=d||this.queued;this.queued=null;c.t++;
      if(c.tick&&c.t%(c.t>c.limit*.6?12:24)===0)Sfx('click',{v:.9,r:c.t%48<24?1:.8});
      if(go)this.send(go);else if(c.t>=c.limit)this.tooSlow();},
    /** The direction asked for by d-pad or by a tap: the sign under the finger, or else the side of the plate it is on */
    wanted(){for(const d of DIRN)if(Input.pressed(d))return d;
      const h=Input.hold,p=h?(this.finger?null:h):Input.tap&&!this.finger?Input.tap:null;this.finger=!!h;if(!p||p.y<44||(p.y>=344&&Math.abs(p.x-240)>70))return null;
      for(const d of DIRN){const[x,y]=SIGN[d];if(p.x>=x*2-6&&p.x<=x*2+90&&p.y>=y*2-6&&p.y<=y*2+88)return d;}
      const x=p.x-PX*2,y=p.y-PY*2+16;return Math.abs(x)>Math.abs(y)*1.1?(x<0?'left':'right'):y<0?'up':'down';},
    next(){const j=this.jobs.shift();if(!j){this.fin={n:0,st:'dark'};return;}
      if(j.say){this.event=Object.assign({t:0},j);this.say=j.say;this.wait=26;Sfx('ding');return;}
      this.cur=Object.assign(j,{n:0,t:0});this.slide=36;Sfx('drop',{v:.5,r:1.4});},
    eventTick(){const e=this.event;e.t++;
      if(e.t===8&&e.open)for(const d in e.open){this.at[d]=e.open[d];this.flash[d]=60;Sfx('lever');Sfx('powerup',{v:.5});const[x,y]=SIGN[d];this.parts.burst(x+20,y+20,24,2,{c:['#ffe890','#ffffff'],k:'spark',life:30});}
      if(e.t===8&&e.swap&&!this.cur)this.swap(...e.swap);
      if(e.t===8&&(e.speed||e.open&&!e.open.left))this.speed=Math.min(3,this.speed+1);
      if(e.t>=110){this.event=null;this.say='';}},
    /** From now on they are the other way round; the signs need half a second to get there. */
    swap(a,b){const k=this.at[a];this.at[a]=this.at[b];this.at[b]=k;this.moved={a,b,t:0};Sfx('quake',{v:.7});Fx.shake(4,30);},

    // ── sorting ──
    answer(c){if(c.tick&&this.at.up)return'up';for(const d of DIRN)if(this.at[d]===c.k)return d;},
    send(d){const c=this.cur;if(!this.at[d]){Sfx('deny');this.word(d,'CLOSED','#c8c8d8');return;}
      const free=c.tick&&!this.at.up,ok=free||d===this.answer(c);if(free)c.free=true;this.cur=null;this.wait=6;this.swing=14;this.turn=12;this.dir=d;this.flap[d]=24;this.gone.push(Object.assign(c,{d,ok,n:0}));Sfx(d==='up'?'whoosh':'swing',{v:.8});Input.buzz(6);
      if(ok){const fast=c.t<c.limit*.35;this.streak++;this.sorted++;this.best=Math.max(this.best,this.streak);if(fast)this.quick++;this.score+=(100+(fast?100:Math.round(80*(1-c.t/c.limit))))*this.mult;}},
    get mult(){return Math.min(3,1+Math.floor(this.streak/8));},
    word(d,w,c){const[x,y]=SIGN[d];this.pops=this.pops.filter(q=>q.d!==d);this.pops.push({d,w,x:clamp(x*2+42,74,GW-74),y:d==='down'?y*2-6:y*2+106,c,t:0});},
    /** A parcel arrives in its chute */
    landed(p){const[sx,sy]=SIGN[p.d],x=sx+20,y=sy+16;this.flash[p.d]=20;
      if(p.free){this.word(p.d,p.bye,'#ffffff');this.boom(clamp(PATH[p.d][0],16,224),clamp(PATH[p.d][1],20,160));}
      else if(p.ok){Sfx('coin',{v:.7,r:1+Math.min(.6,this.streak*.04)});this.parts.burst(x,y,14,1.8,{c:[STAMPS[this.at[p.d]][0],'#ffffff'],k:'spark',life:24});this.word(p.d,p.bye||(p.t<p.limit*.35?'QUICK!':'SORTED'),p.bye?'#ffffff':p.t<p.limit*.35?'#ffe070':'#a0f8c0');
        if(p.tick){Fx.shake(4,10);Sfx('explode',{v:.35,r:1.4});this.parts.burst(120,24,26,2.2,{c:['#f8c040','#f06030','#8a88a0'],life:30,s:2});}
        if(this.streak&&this.streak%10===0){this.pops.push({w:'EMPLOYEE OF',x:104,y:276,c:'#ffe070',t:-30,big:1},{w:'THE MINUTE',x:104,y:296,c:'#ffe070',t:-30,big:1});Sfx('buff');this.score+=500;for(let i=0;i<30;i++)this.confetti();}}
      else{const boom=p.tick;this.fail(p.d,boom?'BOOM.':pick(['WRONG HOLE','OH DEAR','THEY NOTICED','NOT THERE']));if(boom)this.boom(clamp(PATH[p.d][0],16,224),clamp(PATH[p.d][1],20,160));}},
    boom(x,y){Sfx('explode');Fx.shake(8,24);this.parts.burst(x,y,40,3,{c:['#f8c040','#f06030','#ffffff','#6a6880'],life:36,s:2});},
    tooSlow(){const c=this.cur;this.cur=null;this.wait=16;this.gone.push(Object.assign(c,{d:'off',n:0,ok:false}));if(c.tick)this.boom(PX,PY-14);if(c.tick&&!this.at.up)this.word('down',c.bye,'#ffffff');else this.fail('down',c.tick?'BOOM.':'TOO SLOW');},
    fail(d,w){this.bad++;this.streak=0;Sfx('deny');Fx.shake(4,10);Input.buzz(40);this.word(d,w,'#ff9090');
      if(this.bad>=this.life){this.over={win:false,n:0};this.event=null;this.say='You are dismissed. You were never employed.';}},
    confetti(){this.parts.add(rnd(W),rnd(-20,10),{vx:rnd(-.5,.5),vy:rnd(.6,1.5),life:110,k:'bit',c:pick(['#f05878','#4aa8f4','#58d070','#f8d048','#ffffff'])});},

    /** Your parcel. No clock, no complaints: it simply waits until you let it through. */
    finale(){const F=this.fin;F.n++;
      if(F.st==='dark'){if(F.n===1){this.say='';Sfx('powerdown');}if(F.n===90){this.say='...';hum();}if(F.n===130){F.st='come';F.n=0;this.say='TO: EARTH. (Or URTH. It is hard to read.) Humming.';}return;}
      if(F.st==='come'){if(F.n===110){F.st='wait';F.n=0;Sfx('light');this.flash.down=60;}return;}
      if(F.st==='wait'){if(F.n%300===200)hum();if(F.nudge&&--F.nudge.t<=0)F.nudge=null;let d=this.wanted();if(Input.pressed('a'))d='down';
        if(!d||F.nudge)return;if(d!=='down'){F.nudge={d,t:30};Sfx('hop',{v:.4});this.pops.push({w:'It does not want to go there.',x:240,y:176,c:'#c8fff0',t:0});return;}
        F.st='go';F.n=0;this.swing=14;this.say='Mailed 419,000,000 years ago. Please forward.';hum();Sfx('shield');return;}
      if(F.n%4===0)this.parts.add(rnd(W),rnd(70,170),{vy:-rnd(.2,.7),life:80,k:'spark',c:pick(['#a0fff0','#ffe890','#ffffff'])});
      if(F.n===150)Fx.flash('#d8fff4',40);if(F.n===170){this.over={win:true,n:0};Sfx('light');}},
    ending(){const o=this.over;o.n++;if(o.win&&o.n%3===0)this.parts.add(rnd(W),rnd(60,170),{vy:-rnd(.2,.8),life:80,k:'spark',c:pick(['#a0fff0','#ffe890','#ffffff'])});if(o.n<50)return;
      const stars=!o.win?0:3-Math.min(2,this.bad);
      this.finish({win:o.win,score:this.score,max:this.max,stars,title:o.win?'SHIFT COMPLETE':'DISMISSED',
        quote:o.win?['','"Several parcels arrived. This is a record."','"Your badge says TRAINEE. Keep it."','"In four billion years, nobody has done that." Silence. "Tea?"'][stars]:'"Do not worry. The last one lasted eleven seconds."',
        lines:[['Sorted',this.sorted+' / '+this.count],['Longest streak',this.best],['Complaints',this.bad]]});},

    // ── painting ──
    paint(hud){const g=V,c=this.clock,F=this.fin;g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.globalCompositeOperation='source-over';g.imageSmoothingEnabled=false;
      const dark=!F?0:F.st==='dark'?smooth(F.n/60)*.62:F.st==='go'?.62*(1-smooth(F.n/150)*.6):.62,put=(im,x,y)=>g.drawImage(im,Math.round(x),Math.round(y));
      put(room(),0,0);
      belt(g,0,100,62,7,this.off);g.fillStyle='#34345a';g.fillRect(62,74,4,24);g.fillRect(92,74,4,24);
      put(tube(0),94,-4);belt(g,12,102,116,13,-this.off);belt(g,138,228,116,13,this.off);beltDown(g,this.off);
      this.paintSigns(g,put);
      // the plate, with the time that is left round its edge
      disc(g,PX,PY+4,32,13,'#1a1830');disc(g,PX,PY+2,32,13,'#5a5e80');disc(g,PX,PY,32,13,'#8a90b4');disc(g,PX,PY,27,10.5,'#6a6e94');disc(g,PX,PY,24,9,'#767aa2');const p=this.cur;
      if(p&&p.n>=14){const left=1-p.t/p.limit,n=Math.round(92*left),col=left>.5?'#70f090':left>.25?'#ffd848':'#ff6060';if(left>.25||c>>2&1)for(let i=0;i<n;i++){const a=-Math.PI/2+i/92*Math.PI*2;g.fillStyle=col;g.fillRect(Math.round(PX+Math.cos(a)*29.5)-1,Math.round(PY+Math.sin(a)*11.7),2,2);}}
      for(const q of this.gone)if(q.d!=='down'&&q.d!=='off')this.paintGone(g,put,q);
      put(tube(1),94,-4);
      // queue, then the parcel in hand
      this.jobs.filter(j=>j.k).slice(0,2).forEach((j,i)=>this.paintParcel(put,j,78-i*36-this.slide,65));
      Chars.draw(g,'player',76,166,this.swing?this.dir&&this.dir!=='off'&&DIRS[this.dir]?this.dir:'up':'up',0,{swing:this.swing>0});Chars.draw(g,'clerk',214,166,c%300<40?'down':'left',0,{});
      if(p){const u=clamp(p.n/14,0,1),x=lerp(80,PX,u),y=lerp(65,PY+2,u*u)-Math.sin(u*Math.PI)*12;const j=p.tick&&p.n>14?((c>>1)&1)*(p.t>p.limit*.6?2:1):0,sq=p.n>14&&p.n<20?1:0;this.paintParcel(put,p,x+j,y+sq);}
      for(const q of this.gone)if(q.d==='down'||q.d==='off')this.paintGone(g,put,q);
      if(this.moved)this.paintSwap(put);
      // lamps
      g.globalCompositeOperation='lighter';for(const x of[44,196]){g.globalAlpha=(dark?.02:.05);g.fillStyle='#ffe8b0';for(let y=0;y<150;y++)g.fillRect(Math.round(x-6-y*.24),y,Math.round(12+y*.48),1);}g.globalAlpha=1;g.globalCompositeOperation='source-over';
      if(dark){g.fillStyle='#060818';g.globalAlpha=dark;g.fillRect(0,0,W,HH);g.globalAlpha=1;this.paintFinale(g,put);}
      this.parts.draw(g);MiniFrame.show();if(hud)this.hud();else this.signText();},
    paintParcel(put,j,x,y){if(x<-30||x>W+30)return;put(parcel(j.look,this.clock>>3&1),x-22,y-43);const s=stamp(j.k,0),low=j.look==='tuesday'?33:j.look==='small'?34:32;put(s,x-1-s.width/2,y-43+low-s.height/2);},
    paintGone(g,put,q){const u=q.n/22,a=q.d==='up'?ease.in(u):u;if(q.d==='off'){this.paintParcel(put,q,PX-u*14,PY+2+ease.in(u)*90);return;}const[x,y]=PATH[q.d];if(q.d==='up'){g.save();g.beginPath();g.rect(98,0,44,120);g.clip();}this.paintParcel(put,q,lerp(PX,x,a),lerp(PY+2,y,a));if(q.d==='up')g.restore();},
    paintSigns(g,put){for(const d of DIRN){const[x,y]=SIGN[d],k=this.at[d],m=this.moved&&(d===this.moved.a||d===this.moved.b);
        if(d==='left')put(mouth(k?1:0,this.flap[d]>8?1:0),0,78);if(d==='right'){g.save();g.scale(-1,1);g.drawImage(mouth(k?1:0,this.flap[d]>8?1:0),-W,78);g.restore();}
        const dead=this.fin&&d==='down'&&this.fin.st!=='dark'&&this.fin.st!=='come';if(this.fin&&!dead){put(board(0),x,y);continue;}
        put(board(k?1+(this.clock>>(this.flash[d]?2:4)&1):0),x,y);if(k&&d==='up')put(proof(),x-4,y-4);if(!k||m||dead)continue;const s=stamp(k,1);put(s,x+21-s.width/2,y+4);}},
    /** Two stamps trading places through the air */
    paintSwap(put){const{a,b,t}=this.moved,u=ease.inOut(t/34);for(const[d,to,up]of[[a,b,-1],[b,a,1]]){const s=stamp(this.at[to],1);put(s,lerp(SIGN[d][0],SIGN[to][0],u)+21-s.width/2,SIGN[d][1]+4+Math.sin(u*Math.PI)*up*26);}},
    /** The hall in the dark, with one parcel in it that shines */
    paintFinale(g,put){const F=this.fin,c=this.clock;if(F.st==='dark')return;let x=PX,y=PY+2;
      if(F.st==='come'){const u=clamp(F.n/80,0,1),v=clamp((F.n-80)/22,0,1);x=lerp(-20,80,u);y=65;if(v){x=lerp(80,PX,v);y=lerp(65,PY+2,v*v)-Math.sin(v*Math.PI)*12;}}
      if(F.nudge){const u=Math.sin((1-F.nudge.t/30)*Math.PI)*10,[dx,dy]=DIRS[F.nudge.d];x+=dx*u;y+=dy*u;}
      const go=F.st==='go'?F.n:0;if(go)y+=ease.in(go/130)*70;
      if(go){const th=threads(),n=smooth(go/140);if(!this.web){this.web=makeCanvas(W,HH);this.webN=0;}const w=this.web.getContext('2d');while(this.webN<th.length&&th[this.webN][2]<=n){const q=th[this.webN++];w.fillStyle=['#2a8a8a','#48c8b0','#d0fff0'][q[3]];w.fillRect(q[0],q[1],1,1);}
        g.globalCompositeOperation='lighter';g.globalAlpha=.3+.1*Math.sin(c*.1);for(const[a,b]of[[-1,0],[1,0],[0,-1],[0,1]])g.drawImage(this.web,a,b);g.globalAlpha=1;g.drawImage(this.web,0,0);
        for(const[wx,wy]of WAKES){const k=smooth((go-20-Math.hypot(wx-120,wy-170)*.62)/24);if(k)for(const[q,o]of[[11,.1],[7,.14],[3,.3]]){g.globalAlpha=k*o*(.8+.2*Math.sin(c*.09+wx));disc(g,wx,wy,q,q,'#70f0d8');}}g.globalAlpha=1;g.globalCompositeOperation='source-over';}
      const b=.5+.5*Math.sin(c*.06);g.globalCompositeOperation='lighter';for(const[r,a]of[[52,.05],[36,.07],[22,.1]]){g.globalAlpha=a*(.7+b*.5);disc(g,x,y-12,r+b*4,r+b*4,'#58e8d0');}g.globalAlpha=1;g.globalCompositeOperation='source-over';
      if(c%50===0)this.parts.add(x,y-12,{k:'ring',s:44,flat:1,c:'#90f0d8',life:50});if(c%14===0)this.parts.add(x+rnd(-12,12),y-20,{vy:-rnd(.3,.7),life:50,k:'spark',c:'#a0fff0'});
      if(F.st!=='come'){const[sx,sy]=SIGN.down;g.globalCompositeOperation='lighter';g.globalAlpha=.12+.06*b;disc(g,sx+21,sy+21,36,30,'#58e8d0');g.globalAlpha=1;g.globalCompositeOperation='source-over';put(board(1+(c>>4&1)),sx,sy);const s=once('letter',()=>pxCanvas(26,20,p=>{p.grect(1,1,23,17,ramp('#c8fff0'));p.line(1,1,12,10,'#2a8a8a');p.line(23,1,12,10,'#2a8a8a');p.outline();}));put(s,sx+8,sy+10);}
      put(spore(Math.round(b*2)),x-22,y-43);},

    /** Destinations under the stamps; these stay readable behind the menus too */
    signText(){if(this.fin){if(this.fin.st==='wait'||this.fin.st==='go')TO('DEAD LETTERS',SIGN.down[0]*2+42,SIGN.down[1]*2-6,20,'#b0fff0','center','bold');return;}
      for(const d of DIRN){const[x,y]=SIGN[d],k=this.at[d];if(this.moved&&k&&(d===this.moved.a||d===this.moved.b))continue;T(k?STAMPS[k][1]:'closed',x*2+42,y*2+(k?74:48),18,k?'#fff4c8':'#8a8aa8','center','bold');}},
    hud(){this.signText();const F=this.fin;
      UI.panel(8,6,180,36,'glass');T('COMPLAINTS',18,30,18,'#f8f6e8','left','bold');for(let i=0;i<this.life;i++)X.drawImage(complaint(i<this.bad?1:0),108+i*24,10,26,30);
      TO(this.score,428,32,24,'#fff','right','bold');if(this.mult>1&&!F)TO('×'+this.mult,416-textW(String(this.score),24,'bold'),32,22,'#ffe070','right','bold');if(this.streak>2&&!F)TO(this.streak+' in a row',472,148,18,this.mult>1?'#ffe070':'#e8e4ff','right','bold');
      // the label
      const c=this.cur,txt=this.say||(c?c.text:''),talk=!!this.say&&!F;if(txt||!F)UI.panel(8,344,464,82,talk?'dark':'card');
      if(txt){let x=26;if(F&&F.st!=='dark'){X.drawImage(spore(1),22,346,74,74);x=106;}
        T(talk?'ANNOUNCEMENT':F?'CONTENTS, PROBABLY':'CONTENTS',x,365,18,talk?'#ffd860':'#8a8478','left','bold');TW_(wrap(txt,456-x,22),x,390,24,22,talk?'#f8f6e8':INK);}
      else if(!F)T('Please hold.',GW/2,390,20,'#b8b2a0','center');
      for(const q of this.pops){const t=Math.max(0,q.t+(q.big?30:q.t<0?60:0)),a=t<6?ease.back(t/6):1;X.globalAlpha=clamp((44-q.t)/10,0,1);TO(q.w,q.x,q.y-ease.out(t/40)*12,Math.max(1,Math.round((q.big?16:20)*a)),q.c,'center',q.big?'head':'bold');X.globalAlpha=1;}},
  });
})();
