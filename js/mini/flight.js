'use strict';
// ─────────────────────────────────────────────────────────────
// flight.js — 'flight' (chapter 12): the patched courier ship, up through the
// lost post, to the Moon. Space looks like an old stamp album.
// Stickers fire by themselves. Popped parcels drop stamps, stamps charge the
// BLUE THING, and you must not touch the BLUE THING. (Touch the BLUE THING.)
//
// Three hearts, no more, and every go is like the first (same, in Arcade). What comes is shown where it comes from and
// never where it will land: a rubber stamp throws a shadow, a comet glints at the edge, and both mean the place where
// you were just then. The Returns Department stamps parcels, too: in its part there are crates no sticker opens, right
// across the picture, and only a rubber stamp that was meant for you makes a hole in them.
// Measured with tools/minis_u3.js --only flight.
//
// Everything lives in picture pixels (240×216). this.d is the distance flown,
// in frames at normal speed; the layout below is read against it.
// ─────────────────────────────────────────────────────────────
(()=>{
  const{PW,PH,art,glyphs}=Arcade;
  const FULL=26,WARP=110,TELL=55,GLINT=46,TAU=Math.PI*2;      // stamps for a full charge, frames of hyperspace, warning before a rubber stamp lands, and before a comet comes
  const BTN={x:213,y:189,r:21},PAGE=320;             // the blue thing on screen, height of a page of sky
  const COLX=c=>24+c*21.3,ROWY=r=>[62,96,130,160][r];
  // Layout words: _n fly on n · pC small parcel at column 0–9 · mC medium · bC big · hC first aid · fC a snake of airmail · vC a wedge of airmail
  // rCR a rubber stamp at column, row 0–3 · t a rubber stamp aimed at you · cC a comet from column C, aimed at you · x a row of crates, from side to side
  // w the water bear · sN ENG says SAY[N] · k a lost go starts again here. pace: how long all the waits of a part are, against what is written
  const PHASE=[
    {name:'LOW ORBIT',pace:1,sub:'Stickers are automatic. Steering is not.',ink:['#101638','#16244e','#1c3c68','#22607c','#4a9490','#a8cca8'],
      lay:'_40 s0 _30 f3 _100 p2 _18 p5 _18 p8 _60 f6 _95 m4 _30 p7 _24 p1 _70 v5 _100 b5 _90 p2 _14 p4 _14 p6 _14 p8 _60 m3 _30 f7 _110'},
    {name:'RETURN TO SENDER',pace:.68,sub:'The Returns Department has noticed you.',ink:['#1c0e34','#321448','#541c54','#842a50','#c04a48','#f09058'],
      lay:'_60 m5 _85 r52 _80 p2 _20 p7 _50 t _70 t _80 f4 _40 t _50 r23 r73 _50 p5 _45 b3 _45 t _40 t _60 v5 _90 x _100 t _100 t _110 p2 p7 _40 k _60 m4 _60 r13 r43 r73 _50 p3 p6 _60 f5 _50 t _42 t _42 t _42 t _90 x _100 t _90 t _110 b6 _40 t _70 x _100 t _80 t _80 p2 _80'},
    {name:'COMET CROSSING',pace:.63,sub:'Look both ways.',ink:['#0a1030','#101c48','#1c2e6c','#3a4c94','#8c84b0','#f0d090'],
      lay:'_70 c0 _75 c9 _70 p4 _20 p6 _40 c1 _70 c7 _70 f5 _30 c8 _60 w _110 c1 _34 c5 _34 c9 _80 k m3 _20 m6 c0 _60 v4 _70 c0 c9 _80 h5 _40 b2 b7 _40 c5 _60 c3 _28 c6 _28 c2 _28 c7 _28 c0 _28 c9 _110'},
  ];
  const SAY=['Hands on the wheel. Eyes on the road. There is no road.'],CLONK='It says FRAGILE. It is LYING.';
  const HUM='It is humming. Do NOT touch it.';
  const TOUCHED=['YOU TOUCHED THE BLUE THING!','AGAIN with the blue thing!','Nobody tell CMD about this.','…Fine. It likes you.'];
  const EARLY=['I SAW that. Hands off.','It is not even humming yet!','We discussed the blue thing.'];
  const DENTS=['Watch the PAINT!','That was our good side!','We are not insured for that!'];

  // ── the route ─────────────────────────────────────────────
  const ROUTE=(()=>{let d=0;const it=[],from=[],marks=[];PHASE.forEach(s=>{from.push(d);marks.push(d);for(const w of s.lay.split(' ')){if(w[0]==='_')d+=Math.round(+w.slice(1)*s.pace);else if(w==='k')marks.push(d);else it.push({d,k:w[0],c:+w[1]||0,r:+w[2]||0});}});marks.push(d-60);return{it,from,marks,end:d};})();

  // ── pictures ──────────────────────────────────────────────
  /** Rub pixels out again (Px.set would only paint nothing over them). */
  const rub=(p,x,y)=>{x|=0;y|=0;if(x>=0&&y>=0&&x<p.w&&y<p.h)p.d[y*p.w+x]=0;};
  /** Postage-stamp teeth along the edge of a w×h box at x,y. */
  const teeth=(p,x,y,w,h,step)=>{for(let i=1;i<w-1;i++)if(i%step<step/2){rub(p,x+i,y);rub(p,x+i,y+h-1);}for(let j=1;j<h-1;j++)if(j%step<step/2){rub(p,x,y+j);rub(p,x+w-1,y+j);}};
  /** A page of sky in printer's inks, halftone and all. Wraps top to bottom. */
  const sky=i=>art('ink'+i,PW,PAGE,p=>{const c=PHASE[i].ink.map(c32);for(let y=0;y<PAGE;y++){const w=smooth(y/PAGE);for(let x=0;x<PW;x++){const n=(x2,y2)=>vnoise(x2*.013,y2*.013,i+3)*.66+vnoise(x2*.045,y2*.04,i+9)*.34,v=lerp(n(x+y*.3,y),n(x+(y-PAGE)*.3,y-PAGE),w),b=(BAYER[(y&3)*4+(x&3)]-.5)*.62;p.d[y*PW+x]=c[clamp((v-.4)*9.6+b,0,5)|0];}}
    for(let k=0;k<110;k++){const x=hash2(k,i)*PW,y=hash2(k,i+7)*PAGE;p.set(x,y,k%4?'#f8ecd070':'#f8ecd0');if(k%13===0){for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]])p.set(x+a,y+b,'#f8ecd0a0');}}});
  /** Page decorations: enormous faded stamps, one planet each. */
  const album=(n,i)=>art('album'+n+i,58,72,p=>{const q=PHASE[i].ink,f=(c,a)=>mixHex(c,q[1],a);p.rect(1,1,56,70,f('#f8ecd0',.72));p.rect(2,2,54,68,f('#f8ecd0',.72));
    p.rect(6,6,46,60,q[2]);p.clip();if(n===0){p.ball(29,34,13,13,f('#f0b030',.45));p.ring(29,34,23,6,f('#f8ecd0',.4),2);p.rect(20,25,18,6,f('#f0b030',.42));}
    else if(n===1){p.ball(29,30,16,16,f('#e84830',.5));for(const[x,y,r]of[[24,26,4],[35,33,5],[27,38,2]])p.ell(x,y,r,r*.8,f('#902818',.45));}
    else if(n===2){p.ball(29,34,17,17,f('#40a0a0',.5));for(let y=22;y<48;y+=5)p.rect(12,y,34,2,f('#d0f0d8',.6));}
    else{p.line(12,50,44,16,f('#f8ecd0',.5),3);p.ball(43,17,7,7,f('#f0b030',.4));p.line(20,54,40,30,f('#f8ecd0',.65),1);}p.unclip();
    glyphs(['25C','4D','1M','99C'][n]).forEach((r,y)=>r.forEach((v,x)=>v&&p.set(9+x,56+y,f('#f8ecd0',.35))));teeth(p,1,1,56,70,4);teeth(p,2,2,54,68,4);});
  /** The top of the Earth, filling the bottom of the picture at lift-off. */
  const limb=()=>art('limb',PW,170,p=>{const R=420,cy=R+18,land=ramp('#5ca850'),sea=ramp('#2c70bc'),cl=ramp('#e8f4f8');for(let y=0;y<170;y++)for(let x=0;x<PW;x++){const e=R-Math.hypot(x-120,y-cy),b=BAYER[(y&3)*4+(x&3)];if(e<0){const a=-e/17;if(a<1&&b>a)p.d[y*PW+x]=c32(a<.35?'#c8f4f8':a<.7?'#70c8e8':'#3880c0');continue;}
      const u=x*.02,v=e*.035,q=clamp(e/34+b*.8,0,3.9)|0,s=4-q,n=vnoise(u*1.6,v*1.4,5)*.7+vnoise(u*5,v*4,6)*.3,c=vnoise(u*2.2+4,v*3.2,8)*.65+vnoise(u*7,v*8,9)*.35;p.d[y*PW+x]=c32((c>.6?cl:n>.54?land:sea)[clamp(s,0,4)]);}});
  /** The ship, nose up. lean −1, 0, 1 as it banks; empty once everybody has climbed out. Works as a lander too, if you squint and it stops. */
  const ship=(lean,empty='')=>art('ship'+Chars.whoIs()+lean+empty,48,50,p=>{const her=Chars.whoIs()==='girl';
    const wing=(s,w)=>{const x=24+s*8,e=x+s*w;p.gpoly([[x,20],[e,33],[e+s,40],[x,37]],'#e8dcc0',{});p.line(x,20,e,33,'#e84830',2);p.line(x,37,e+s,40,'#2858a8',2);p.rect(e-(s>0?1:2),30,3,12,'#3a4060');p.rect(e-(s>0?1:2),30,3,2,'#f0b030');};
    wing(-1,11-lean*3);wing(1,11+lean*3);
    for(const s of[-1,1]){p.ball(24+s*6,41,3.6,4.6,'#8890a8');p.rect(24+s*6-3,44,6,2,'#3a4060');}
    p.ball(24,24,10,20,'#f0e4c8',{spec:true});p.clip();p.rect(10,0,28,9,'#e84830');p.rect(10,9,28,1,'#902818');for(let x=8;x<42;x+=8){p.poly([[x,37],[x+4,37],[x+2,33],[x-2,33]],'#e84830');p.poly([[x+4,37],[x+8,37],[x+6,33],[x+2,33]],'#2858a8');}p.unclip();
    // repairs by Felix: a plank, some tape, a saucepan lid
    p.rect(13,26,9,4,'#a87038');p.line(13,28,21,28,'#7a4a20');p.set(14,27,'#e8e8f0');p.set(20,27,'#e8e8f0');p.line(28,29,34,25,'#c8d0dc',2);p.line(28,25,34,29,'#c8d0dc',2);p.ell(34+lean,35,3,3,'#a8b0c0');p.set(34+lean,35,'#404860');
    p.ell(24,17,7.4,7.8,'#28405c');p.ball(24,17.5,6.4,6.6,'#88d0e8');if(!empty){if(her){p.limb([[19.5,18],[18.6,20.5],[19.4,23]],1.5,1,'#383a66');}p.ball(22.4,19,3.4,3.2,her?'#e8b088':'#f2c096');if(her){p.rect(19,17,2,3,'#383a66');p.set(19,18,'#f8c838');}p.rect(19,15,7,3,'#d83030');p.rect(20,13,5,2,'#e84848');p.ball(28,20,2,2.4,'#90d890');}p.line(27,12,29,15,'#ffffff',1);p.outline();});
  const KRAFT=['#c89858','#b8804c','#d8ac68','#a8b070'];
  /** Lost post. size 0 small, 1 medium, 2 big, 3 first aid. */
  const parcel=(size,n)=>art('parcel'+size+n,[20,30,48,24][size],[18,27,43,22][size],p=>{const W=[20,30,48,24][size],Hh=[18,27,43,22][size],c=size===3?'#f8f4ec':KRAFT[n%4],top=mixHex(c,'#fff4d8',.4),dk=mixHex(c,'#402010',.45),lid=Math.round(Hh*.24);
    p.grect(1,lid,W-2,Hh-lid-1,c);p.rect(1,1,W-2,lid,top);p.rect(1,lid,W-2,1,dk);
    if(size===3){p.rect(W/2-2,8,4,11,'#3a9c78');p.rect(W/2-6,11,12,4,'#3a9c78');}
    else{const s=n%2?'#e84830':'#e8dcc0',tw=size===2?5:size?4:2;p.rect(W/2-tw/2,1,tw,Hh-2,s);if(n%3===0&&size)p.rect(1,Hh*.6,W-2,tw-1,s);p.rect(W/2-tw/2,lid,tw,1,dk);
      const lw=[6,9,14][size],lh=[4,7,9][size];p.rect(W-lw-2,Hh-lh-3,lw,lh,'#f8f0dc');p.rect(W-4,Hh-lh-2,2,Math.max(2,lh-4),'#2858a8');for(let y=Hh-lh-1;y<Hh-4;y+=2)p.rect(W-lw-1,y,lw-4,1,'#8a7a68');
      if(size===2){glyphs('UP').forEach((r,y)=>r.forEach((v,x)=>v&&p.set(4+x,Hh-6-y,'#902818')));p.ell(8,17,4,4,'#902818');p.ell(8,17,2.6,2.6,c);}
      if(size===0&&n%2===0){p.ell(W/2-3,2.5,2,1.6,'#e84830');p.ell(W/2+3,2.5,2,1.6,'#e84830');}}
    p.outline('#2a1424');});
  /** The kind no sticker opens: steel bands and a word nobody believes. */
  const crate=n=>art('crate'+n,48,34,p=>{const c=['#8c8478','#7c7a84'][n%2],dk=mixHex(c,'#201830',.5);p.grect(1,7,46,26,c);p.rect(1,1,46,7,mixHex(c,'#fff4d8',.35));p.rect(1,7,46,1,dk);for(const x of[3,40]){p.rect(x,1,5,32,'#c8d0dc');p.rect(x+4,1,1,32,'#687088');for(const y of[4,13,29])p.set(x+2,y,'#404860');}
    p.rect(9,14,30,11,'#f8f0dc');p.rect(9,14,30,1,'#c83038');p.rect(9,24,30,1,'#c83038');p.sprite(11,17,['www.ww...w...ww.w.w...www','w...w.w.w.w.w...w.w...w..','ww..ww..www.w.w.w.w...ww.','w...w.w.w.w.w.w.w.w...w..','w...w.w.w.w..ww.w.www.www'],{w:'#902818'});p.outline('#1c1424');});
  const flyer=f=>art('flyer'+f,26,18,p=>{for(const s of[-1,1]){const y=f?4:13;p.poly([[13+s*7,8],[13+s*12,y],[13+s*11,y+3],[13+s*7,11]],'#d8f0ff');}p.rect(5,4,16,11,'#fff8e8');for(let x=5;x<21;x+=4){p.rect(x,4,2,1,'#e84830');p.rect(x+2,4,2,1,'#2858a8');p.rect(x,14,2,1,'#2858a8');p.rect(x+2,14,2,1,'#e84830');}p.line(5,5,13,10,'#a89888');p.line(20,5,13,10,'#a89888');p.rect(9,7,1,2,'#302038');p.rect(16,7,1,2,'#302038');p.ell(13,10,1.4,1.4,'#e84830');p.outline('#2a1424');});
  const STAMP=['#e84830','#2f80c8','#38a068','#f0b030','#a058c0'];
  const stamp=n=>art('pick'+n,13,15,p=>{p.rect(1,1,11,13,'#fffdf4');teeth(p,1,1,11,13,2);p.rect(3,3,7,9,STAMP[n]);p.sprite(4,4,[['.w.w.','wwwww','.www.','wwwww','w.w.w'],['.www.','w.www','w..ww','w.www','.www.'],['..w..','.www.','wwwww','..w..','.www.'],['w.w.w','wwwww','wwwww','.....','wwwww'],['.w.w.','wwwww','wwwww','.www.','..w..']][n],{w:'#fffdf4'});p.outline('#2a1424');});
  const sticker=()=>art('paid',19,9,p=>{p.rect(0,0,19,9,'#f8f0dc');p.rect(1,1,17,7,'#e02c28');p.sprite(2,2,['www.www.w.ww.','w.w.w.w.w.w.w','www.www.w.w.w','w...w.w.w.w.w','w...w.w.w.ww.'],{w:'#fff'});});
  /** What people post. */
  const JUNK=[p=>{p.ball(7,10,6,4,'#f8d030');p.ball(10,5,3.6,3.6,'#f8d030');p.rect(13,5,3,2,'#f08020');p.set(11,4,'#201020');},
    p=>{p.limb([[5,1],[5,9],[12,12]],3,3,'#e84848');p.rect(2,1,7,2,'#fff');p.rect(2,5,7,2,'#fff');},
    p=>{p.ball(8,9,5.4,4.6,'#58a8d8',{spec:true});p.ell(8,4,3,1.2,'#2f6f98');p.rect(7,1,2,2,'#f8d030');p.line(13,9,15,5,'#58a8d8',2);p.ring(2.5,9,2.4,3,'#2f6f98',1);},
    p=>{p.ball(7,8,5.6,3.4,'#70c8b8',{spec:true});p.poly([[11,8],[15,4],[15,12]],'#50a090');p.set(4,7,'#102030');},
    p=>{p.limb([[8,2],[8,12]],3,3,'#58a850');p.limb([[3,5],[3,8],[7,9]],1.6,1.6,'#58a850');p.limb([[13,4],[13,7],[9,8]],1.6,1.6,'#58a850');p.rect(4,12,8,4,'#c86838');},
    p=>{p.curve(2,4,6,14,14,11,'#f8d848',4);p.set(2,3,'#6a4a20');},
    p=>{p.poly([[8,0],[4,7],[12,7]],'#e84040');p.ball(8,8,3,2.6,'#f2c096');p.ball(8,11,4,3,'#ffffff');p.rect(5,13,6,3,'#3868b8');},
    p=>{p.ball(5,5,4,4,'#d8a048');p.line(5,5,15,13,'#d8a048',3);p.line(8,3,15,9,'#fff0c0',1);p.ell(5,5,1.6,1.6,'#5a3010');}];
  const junk=n=>art('junk'+n,18,18,p=>{JUNK[n](p);p.outline('#2a1424');});
  /** The Returns Department at work, seen from underneath: 92×46 of rubber and a great deal of handle. */
  const rubber=()=>art('rubber',96,74,p=>{p.ball(48,14,13,13,'#b87038',{spec:true});p.limb([[48,20],[48,36]],7,9,'#a86030');p.grect(2,34,92,22,'#c07a40');p.rect(2,34,92,2,'#e8a868');for(let x=8;x<92;x+=17)p.line(x,40,x+9,42,'#8a5028');p.rect(2,56,92,5,'#403048');p.rect(4,61,88,8,'#c83038');p.rect(4,61,88,2,'#f06058');p.outline('#1c0e1c');});
  const ink=()=>art('returned',92,46,p=>{const c='#ff4a40';p.rect(0,0,92,2,c);p.rect(0,44,92,2,c);p.rect(0,0,2,46,c);p.rect(90,0,2,46,c);p.rect(4,4,84,1,c);p.rect(4,41,84,1,c);p.rect(4,4,1,38,c);p.rect(87,4,1,38,c);[['RETURN',22,11],['TO SENDER',10,26]].forEach(([t,x,y])=>glyphs(t).forEach((r,j)=>r.forEach((v,i)=>v&&p.set(x+i,y+j,c))));for(let i=0;i<260;i++)rub(p,hash2(i,1)*92,hash2(i,2)*46);});
  const comet=()=>art('comet',64,24,p=>{for(const[w,c]of[[10,'#4a78d070'],[7,'#78b8f0b0'],[4,'#d8f4ff']])p.poly([[2,12],[50,12-w],[56,12],[50,12+w]],c);p.ball(52,12,10.5,10.5,'#a8e0f8',{spec:true});p.ell(48,8,2.4,2,'#6ab0d8');p.ell(54,18,2,1.6,'#6ab0d8');p.line(53,7,56,9,'#203058',1);p.line(60,8,57,9,'#203058',1);p.rect(55,10,2,2,'#203058');p.rect(58,10,2,2,'#203058');p.rect(55,15,5,1,'#203058');});
  /** The blue thing, in its housing. lv 0 asleep, 1 waking, 2 humming. */
  const orb=(lv,f=0)=>art('orb'+lv+f,44,44,p=>{p.ball(22,22,20,20,'#8a6a38');p.ell(22,22,16.5,16.5,'#2a2030');for(let i=0;i<8;i++){const a=i*TAU/8+.39;p.ell(22+Math.cos(a)*18,22+Math.sin(a)*18,1.3,1.3,'#f8e0a0');}
    p.ball(22,22,14,14,['#3a4a68','#3070c0','#30b0ff'][lv],{spec:true});if(lv===2){p.ring(22,22,9+f*2,9+f*2,'#c8f4ff',1);p.ell(22,22,5,5,'#ffffff');p.ell(22,22,7,7,'#c8f4ff80');}else if(lv)p.ell(22,24,5,5,'#70b8f0');p.outline('#1a1020');});
  const planet=()=>art('earthball',84,84,p=>{const land=ramp('#58a850'),sea=ramp('#2a70c0'),cl=ramp('#f0f8fc');for(let y=0;y<84;y++)for(let x=0;x<84;x++){const u=(x-41.5)/40,v=(y-41.5)/40,r=u*u+v*v;if(r>1){if(r<1.1&&BAYER[(y&3)*4+(x&3)]>.5)p.d[y*84+x]=c32('#70c8f0a0');continue;}
      const z=Math.sqrt(1-r),l=clamp((u*.55-v*.45+z*.75)*3.4+BAYER[(y&3)*4+(x&3)]-.2,0,4)|0,a=Math.atan2(u,z)*2.2,n=vnoise(a*1.7+3,v*3.2,5)*.7+vnoise(a*5,v*8,6)*.3,c=vnoise(a*1.6-v*2,v*7,8)*.6+vnoise(a*6,v*12,9)*.4,q=Math.abs(v)>.86;p.d[y*84+x]=c32((c>.6||q?cl:n>.53?land:sea)[4-l]||'#0a1030');}});
  const moonland=()=>art('moonland',PW,84,p=>{const c=ramp('#c8c4b4');for(let x=0;x<PW;x++){const top=8+Math.round(Math.pow((x-120)/120,2)*9-vnoise(x*.05,1,3)*7);for(let y=top;y<84;y++){const v=1.1+(y-top)*.022+(vnoise(x*.06,y*.16,4)-.5)*1.7+(BAYER[(y&3)*4+(x&3)]-.5)*.8;p.d[y*PW+x]=c32(y<top+2?c[0]:c[clamp(v,0,4)|0]);}}
    for(const[x,y,r]of[[38,38,17],[196,30,13],[92,62,20],[166,66,14],[222,62,18],[14,70,12],[140,28,6],[70,26,5]]){p.ell(x,y,r,r*.34,c[0]);p.ell(x,y+1,r-1.5,r*.34-1,c[3]);p.ell(x+1,y+2.4,r-3.5,r*.34-2,c[2]);}});

  Arcade.register('flight',{
    title:'TO THE MOON',sub:'Collect stamps. Do NOT touch the blue thing.',strict:true,tells:[TELL,GLINT],patience:4,won:'DELIVERED',music:'flight',per:10,capBox:[8,356],good:20000,max:26000,
    howto:[
      {name:'Steer',keys:['up','down','left','right'],touch:'hold and drag',pic(g,t){g.drawImage(sky(0),0,(t>>1)%200,100,64,0,0,100,64);const x=50+Math.sin(t*.045)*24;for(let i=0;i<3;i++)g.drawImage(sticker(),Math.round(x-9),Math.round(28-((t*3+i*18)%54)));g.drawImage(ship(Math.round(Math.cos(t*.045))),Math.round(x-24),24);}},
    ],
    warm(){return[...[0,1,2].map(i=>()=>sky(i)),limb,...[-1,0,1].map(i=>()=>ship(i)),rubber,ink,planet,moonland,Arcade.fullMoon,()=>{for(let s=0;s<3;s++)for(let n=0;n<4;n++)parcel(s,n);},()=>JUNK.forEach((_,i)=>junk(i))];},

    setup(){
      Object.assign(this,{d:0,next:0,phase:0,skyA:0,skyB:0,fade:1,scroll:0,x:PW/2,y:PH+40,vx:0,vy:0,charge:0,warp:0,fire:0,wait:80,things:[],shots:[],picks:[],trash:[],thuds:[],comets:[],sets:{},trail:[],
        paid:0,got:0,touched:0,wall:null,early:0,heard:false,clonk:false,gave:false,landT:0});
      this.stars=Array.from({length:46},(_,i)=>({x:rnd(PW),y:rnd(PH),v:[.7,1.3,2.4][i%3]}));
    },
    start(){this.wait=80;this.banner('LIFT-OFF','Next stop: the Moon.');Sfx('rumble');Fx.shake(5,50);},
    /** From here, with a clear sky. */
    retry(){this.next=ROUTE.it.filter(o=>o.d<this.d).length;this.things=[];this.shots=[];this.thuds=[];this.comets=[];this.sets={};this.warp=0;this.wall=null;this.x=PW/2;this.y=150;this.vx=this.vy=0;this.charge=Math.max(this.charge,FULL/2|0);},
    lost:{title:'RETURN TO SENDER',who:'alien_eng',lines:['The ship is fine. Nobody ask about the other wing.','I have stuck it back together. With stamps, mostly.','Everybody crashes. Most of them put it back afterwards.'],give:'Fine. I’ll do it. Don’t watch.',giveBtn:'Close eyes'},
    /** ENG lands it. */
    giveIn(){this.things=[];this.thuds=[];this.comets=[];this.wall=null;this.hearts=0;},
    sect(){return PHASE[this.phase].name;},
    again(){this.d=ROUTE.marks.filter(m=>m<=this.d).pop();this.retry();},
    progress(){return this.d/ROUTE.end;},
    stats(){return[['Parcels stamped PAID',this.paid],['Stamps collected',this.got],['Blue thing touched',this.touched===1?'once':this.touched+' times'],['Best combo',this.topChain]];},

    // ── flying ──
    step(){
      if(this.wait>0){this.wait--;this.y+=(150-this.y)*.05;this.drift(2+this.wait*.09);return;}
      const s=this.slow*(this.warp>0?1.6:1);this.drift(this.warp>0?9:1.4*this.slow);this.steer();this.shoot();
      if(this.warp>0&&!(this.wall&&this.wall.t)){if(--this.warp===0){this.inv=Math.max(this.inv,50);Sfx('warp',{r:.6});}}
      if(!this.wall){this.d+=s;while(this.next<ROUTE.it.length&&ROUTE.it[this.next].d<=this.d)this.spawn(ROUTE.it[this.next++]);
        const p=ROUTE.from[this.phase+1];if(p!==undefined&&this.d>=p)this.enterPhase(this.phase+1);
        if(this.d>=ROUTE.end)this.backlog();}
      else this.finale();
      this.move();this.slam();
    },
    /** Sky, stars and the things already falling out of the picture. */
    drift(v){this.v=v;this.scroll+=v;if(this.fade<1)this.fade=Math.min(1,this.fade+.012);for(const q of this.stars){q.y+=q.v*v*.6;if(q.y>PH){q.y-=PH+rnd(20);q.x=rnd(PW);}}
      for(const t of this.trash){t.x+=t.vx;t.y+=t.vy+v*(t.im?.1:.2);t.vy+=.06;t.a+=t.va;}this.trash=this.trash.filter(t=>t.y<PH+20);
      this.trail.unshift([this.x,this.y]);this.trail.length=Math.min(this.trail.length,14);},
    enterPhase(n){this.phase=n;this.skyA=this.skyB;this.skyB=n;this.fade=0;this.banner(PHASE[n].name,PHASE[n].sub);Sfx('bell');},
    onBtn(x,y){return Math.hypot(x-BTN.x,y-BTN.y)<BTN.r+4;},
    steer(){
      const p=this.ptr;let wx=(Input.held('right')?1:0)-(Input.held('left')?1:0),wy=(Input.held('down')?1:0)-(Input.held('up')?1:0);if(wx&&wy){wx*=.8;wy*=.8;}
      // a finger flies the ship from a little below it, so you can see what you are doing; the mouse is exact
      if(this.aim&&!(p.held&&this.onBtn(p.x0,p.y0))&&(!p.held||p.n>4)){const ty=this.aim.y-(Input.mode==='touch'?34:0);wx=clamp((this.aim.x-this.x)/16,-1,1);wy=clamp((ty-this.y)/16,-1,1);}
      this.vx+=(wx*3.1-this.vx)*.24;this.vy+=(wy*2.7-this.vy)*.24;this.x=clamp(this.x+this.vx,16,PW-16);this.y=clamp(this.y+this.vy,44,166);
      const quick=p.up&&p.n<=9,on=p.up&&this.onBtn(p.x0,p.y0);if(Input.pressed('a')||on||(quick&&this.charge>=FULL))this.touchBlue();if(this.early>0)this.early--;
    },
    /** Do not call this function. */
    touchBlue(){
      if(this.warp>0)return;
      if(this.charge<FULL){if(this.early<=0){this.early=100;Sfx('deny');this.say('alien_eng',pick(EARLY),110);}return;}
      this.charge=0;this.heard=false;this.touched++;this.warp=WARP;Sfx('warp');Sfx('explode',{v:.4});Fx.flash('#b8ecff',18);Fx.shake(6,30);Input.buzz();
      this.burst(this.x,this.y,26,{v:5,g:0,life:30,c:['#40b8ff','#c8f4ff','#fff']});this.burst(this.x,this.y,1,{k:'ring',s:60,v:0,g:0,life:26,c:['#c8f4ff']});
      if(this.wall){this.wall.t=1;this.warp=999;this.say('alien_eng','WHO SAID IT COULD DO THAT?',150);Sfx('thunder');}else this.say('alien_eng',TOUCHED[Math.min(this.touched-1,3)],120);
    },
    shoot(){if(--this.fire>0||this.warp>0||(this.wall&&this.wall.full))return;this.fire=9;const n=this.mult>=4?3:this.mult>=2?2:1;for(let i=0;i<n;i++){const k=i-(n-1)/2;this.shots.push({x:this.x+k*20,y:this.y-22+Math.abs(k)*6,vx:k*(n===3?.5:.1)});}if(this.clk%18<9)Sfx('paper',{v:.22,r:1.5});},

    // ── the post ──
    spawn(o){
      const x=COLX(o.c),v=this.slow,box=(size,hp,r)=>this.things.push({k:'box',size,n:rint(0,3),x:clamp(x,r+2,PW-r-2),y:-26,vx:rnd(-.2,.2),vy:[1.35,1.05,.8,1.1][size]*v,a:rnd(-.2,.2),va:rnd(-.012,.012),r,hp,marks:[],hit:0});
      if(o.k==='p')box(0,1,8);else if(o.k==='m')box(1,2,13);else if(o.k==='b')box(2,6,20);else if(o.k==='h')box(3,1,11);
      else if(o.k==='f'||o.k==='v'){const id=this.next;this.sets[id]={left:o.k==='f'?6:5};for(let i=0;i<this.sets[id].left;i++){const c=o.k==='f'?{t:-i*13,sway:1}:{t:-Math.abs(i-2)*11,off:(i-2)*21};this.things.push(Object.assign({k:'fly',x:-99,y:-30,x0:clamp(x,50,PW-50),r:9,hp:1,set:id,hit:0},c));}}
      else if(o.k==='x')for(let i=0;i<5;i++)this.things.push({k:'box',crate:true,size:2,n:i,x:24+i*48,y:-22,vx:0,vy:1,a:0,va:0,r:19,hp:1e9,marks:[],hit:0});
      else if(o.k==='r')this.thuds.push({x:clamp(x,48,PW-48),y:ROWY(o.r),t:0});else if(o.k==='t'){this.thuds.push({x:clamp(this.x,48,PW-48),y:clamp(this.y,60,170),t:0});Sfx('lower');}
      else if(o.k==='c'){const dx=this.x-x,dy=this.y+24,l=Math.hypot(dx,dy)||1;this.comets.push({x,y:-24,ux:dx/l,uy:dy/l,t:0});Sfx('glass',{v:.3,r:1.7});}
      else if(o.k==='w'){this.things.push({k:'bear',x:-30,y:84,vx:.95*v,vy:0,r:22,a:0,va:.012,hp:99,hit:0});this.say('alien_eng','One of ours. They get everywhere.',190);}
      else if(o.k==='s')this.say('alien_eng',SAY[o.c],190);
    },
    move(){
      for(const s of this.shots){s.y-=6;s.x+=s.vx;}
      for(const o of this.things){
        if(o.hit>0)o.hit--;if(o.k==='fly'){o.t+=this.slow;o.x=o.x0+(o.sway?Math.sin(o.t*.045)*42:o.off);o.y=-14+o.t*1.55;}else{o.x+=o.vx;o.y+=o.vy+(this.warp>0&&o.k!=='bear'?1.2:0);o.a+=o.va;if(o.k==='bear')o.y+=Math.sin(this.clk*.05)*.4;else if(o.crate&&o.y>52)o.vy+=(.55-o.vy)*.06;}
        for(const s of this.shots)if(!s.off&&o.y>-6&&o.k!=='bear'&&Math.abs(s.x-o.x)<o.r+7&&Math.abs(s.y-o.y)<o.r){s.off=true;this.stick(o,s);if(o.off)break;}
        if(o.off)continue;const near=o.crate?Math.abs(o.x-this.x)<26&&Math.abs(o.y-this.y+4)<25?0:99:Math.hypot(o.x-this.x,o.y-(this.y-2));
        if(o.k==='bear'){if(near<34&&!o.met){o.met=true;this.link();this.gain(300,o.x,o.y-26,'#c8ffb0','WATER BEAR! +'+300*this.mult);Sfx('gotcha');for(let i=0;i<10;i++)this.drop(o.x+rnd(-12,12),o.y+rnd(-12,12));this.burst(o.x,o.y,14,{k:'spark',c:['#c8ffb0','#fff'],g:0,v:2});}}
        else if(near<o.r+(this.warp>0?22:7)){if(this.warp>0)this.crack(o,true);else if(this.hurt(this.x,this.y,'BONK!')){this.crack(o,true,true);if(chance(.7))this.say('alien_eng',pick(DENTS),110);}}
      }
      this.shots=this.shots.filter(s=>!s.off&&s.y>-8);
      for(const o of this.things)if(o.k==='fly'&&o.y>PH+12&&!o.off){o.off=true;if(this.sets[o.set])this.sets[o.set].left=99;}
      this.things=this.things.filter(o=>!o.off&&o.y<PH+40&&o.x<PW+40);
      // stamps drift, then come when called
      for(const q of this.picks){q.t++;const dx=this.x-q.x,dy=this.y-q.y,l=Math.hypot(dx,dy)||1,pull=this.warp>0||q.t>46?1:l<52?.8:0;if(pull&&q.t>10){q.vx+=dx/l*pull*.8;q.vy+=dy/l*pull*.8;q.vx*=.9;q.vy*=.9;}else{q.vx*=.96;q.vy=q.vy*.96+.03;}q.x+=q.vx;q.y+=q.vy;
        if(l<15){q.off=true;if(q.heart){this.hearts=Math.min(this.maxH,this.hearts+1);this.pop(q.x,q.y-10,'FIXED!','#ff9ab0',22);Sfx('mend');}else{this.got++;this.link();this.gain(10,undefined);Sfx('coin',{v:.5,r:1+Math.min(18,this.charge)*.045});if(this.charge<FULL&&!this.warp&&++this.charge===FULL){Sfx('powerup');this.burst(BTN.x,BTN.y,18,{v:2.4,g:0,c:['#40b8ff','#c8f4ff']});if(!this.heard){this.heard=true;this.say('alien_eng',HUM,170);}}}}}
      this.picks=this.picks.filter(q=>!q.off&&q.y<PH+30);
    },
    /** A PAID sticker lands on something. */
    stick(o,s){if(o.crate){Sfx('tick',{v:.4,r:.7});this.trash.push({x:s.x,y:s.y,vx:rnd(-1.4,1.4),vy:-.6,a:rnd(-.5,.5),va:rnd(-.2,.2),im:sticker()});if(!this.clonk){this.clonk=true;this.say('alien_eng',CLONK,150);}return;}
      o.hp--;o.hit=5;if(o.marks&&o.hp>0){o.marks.push([clamp(s.x-o.x,-o.r+6,o.r-6),clamp(s.y-o.y,-o.r+6,o.r-6),rnd(-.4,.4)]);Sfx('stamp',{v:.35,r:1.3});this.gain(5,undefined);}if(o.hp<=0)this.crack(o);},
    drop(x,y,heart){this.picks.push({x,y,vx:rnd(-1.4,1.4),vy:rnd(-1.6,.4),n:rint(0,4),t:rint(0,8),heart});},
    /** Open it. Somebody posted this. */
    crack(o,rammed,free){
      o.off=true;const big=o.size===2;Sfx(o.k==='fly'?'pop':big?'explode':'paper',{r:rnd(.9,1.2),v:big?.6:.8});
      this.burst(o.x,o.y,big?22:9,{v:big?3.4:2.2,c:o.k==='fly'?['#fff8e8','#e84830','#2858a8']:['#c89858','#e8c890','#8a5a30'],s:big?4:3,g:.06});
      if(free)return;this.paid++;this.link();this.gain(o.k==='fly'?15:[20,40,120,20][o.size],o.x,o.y);
      if(o.k==='fly'){this.drop(o.x,o.y);const s=this.sets[o.set];if(--s.left===0){this.gain(60,o.x,o.y-14,'#a0f0ff','FULL SET! +'+60*this.mult);Sfx('count');for(let i=0;i<3;i++)this.drop(o.x,o.y);}return;}
      if(o.size===3)this.drop(o.x,o.y,true);else for(let i=0;i<[1,3,6][o.size];i++)this.drop(o.x,o.y);
      for(let i=0;i<(big?4:1);i++)this.trash.push({x:o.x,y:o.y,vx:rnd(-1.6,1.6),vy:rnd(-3,-1.4),a:rnd(6),va:rnd(-.16,.16),n:rint(0,JUNK.length-1)});if(big)Fx.shake(4,12);
    },
    /** Rubber stamps and comets: both warn you first, both mean it. */
    slam(){
      const tell=TELL/this.slow;
      for(const r of this.thuds){r.t++;if(r.t===1)Sfx('tick');if(!r.down&&r.t>=tell){r.down=r.t;Sfx('slam');Fx.shake(7,14);this.burst(r.x,r.y,16,{v:3.4,g:0,c:['#ff4a40','#ffb0a0','#fff'],life:22});
          const ix=Math.abs(this.x-r.x),iy=Math.abs(this.y-r.y);if(this.warp<=0){if(ix<47&&iy<25){if(this.hurt(this.x,this.y,'RETURNED!'))this.say('alien_eng',pick(DENTS),110);}else if(ix<66&&iy<44)this.close();}let hole=0;for(const o of this.things)if(o.k!=='bear'&&Math.abs(o.x-r.x)<(o.crate?60:48)&&Math.abs(o.y-r.y)<(o.crate?36:26)){this.crack(o,true);if(o.crate)hole=1;}if(hole)for(const o of this.things)if(o.crate)o.vy=-1.6;}}   // the rest of the row jumps back
      this.thuds=this.thuds.filter(r=>!r.down||r.t-r.down<70);
      for(const c of this.comets){c.t++;const lead=GLINT/this.slow;if(c.t<lead)continue;if(!c.gone){c.gone=true;Sfx('meteor',{v:.6});}c.x+=c.ux*6.4*this.slow;c.y+=c.uy*6.4*this.slow;if(this.clk%2)this.burst(c.x-c.ux*20,c.y-c.uy*20,1,{v:.6,g:0,c:['#d8f4ff','#78b8f0'],life:26});
        const l=Math.hypot(c.x-this.x,c.y-this.y);if(this.warp>0){if(l<34){c.off=true;this.link();this.gain(80,c.x,c.y,'#c8f4ff','ICE! +'+80*this.mult);Sfx('glass');this.burst(c.x,c.y,20,{v:4,g:.05,c:['#d8f4ff','#78b8f0','#fff']});}}else if(l<13)this.hurt(this.x,this.y,'COMET!');else if(l<30&&!c.near&&this.inv<=0){c.near=true;this.close();}}
      this.comets=this.comets.filter(c=>!c.off&&c.y<PH+60&&c.x>-70&&c.x<PW+70);
    },
    close(){if(this.inv>0)return;this.gain(20,this.x,this.y-24,'#c8d8ff','CLOSE!');},

    // ── the last bit ──
    /** Four hundred million years of undelivered post, all at once. It posts itself back at you until the blue thing is full. */
    backlog(){const rows=[];for(let r=0;r<6;r++)for(let i=0;i<8;i++)rows.push({x:14+i*30+(r%2?8:0)+rnd(-3,3),y:-r*25,s:(i*3+r*5)%7===0?2:1,n:(i+r*3)%4,a:rnd(-.12,.12)});rows.sort((a,b)=>a.y-b.y||a.s-b.s);this.wall={y:-34,t:0,n:0,full:0,sent:0,rows};this.charge=Math.min(this.charge,FULL/3|0);this.warp=Math.min(this.warp,16);this.things.forEach(o=>o.vy+=1);this.thuds=[];this.comets=[];this.banner('THE BACKLOG','419 million years of it.');Sfx('quake');},
    finale(){const w=this.wall;w.n++;
      if(!w.t){w.y+=((w.full?62:42)-w.y)*.024;if(w.n%26===0)Fx.shake(2,8);for(const s of this.shots)if(s.y<w.y+14){s.off=true;this.burst(s.x,s.y,2,{c:['#e84830','#fff'],v:1.4});}
        if(w.n===56)this.say('alien_eng','It is posting BACK! Stamp everything!',150);
        if(!w.full){if(w.n>60&&w.n%Math.round((w.n<190?24:17)/this.slow)===0)this.volley(w);if(w.n===190)this.spawn({k:'t'});
          if(this.charge>=FULL||w.n>900){w.full=w.n;this.charge=FULL;Sfx('powerup');this.heard=true;this.say('alien_eng','There is no way round. …Fine. FINE. Touch the blue thing.',9999);}}
        else if(w.n>w.full+600&&this.warp<=0){this.touchBlue();this.say('alien_eng','OH, LET ME DO IT.',140);}
        this.y+=clamp(clamp(this.y,w.y+72,w.full?142:166)-this.y,-2.8,2.8);
        return;}
      w.t++;this.y+=(118-this.y)*.05;this.x+=(PW/2-this.x)*.04;
      if(w.t===22){Sfx('explode');Fx.shake(12,40);Fx.flash('#ffffff',12);this.score+=500*this.mult;this.pop(PW/2,80,'BACKLOG CLEARED!','#c8f4ff',28);this.burst(PW/2,60,60,{v:6,c:['#c89858','#e8c890','#8a5a30','#e84830'],s:4,g:.04,life:50});for(let i=0;i<14;i++)this.trash.push({x:rnd(PW),y:rnd(20,90),vx:rnd(-4,4),vy:rnd(-4,-1),a:rnd(6),va:rnd(-.3,.3),n:i%JUNK.length});
        for(const b of w.rows){const y=b.y+w.y;if(y>-40){const a=Math.atan2(y-110,b.x-PW/2)+rnd(-.3,.3),v=rnd(1.6,5.2);this.trash.push({x:b.x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v*.8,a:b.a,va:rnd(-.2,.2),im:parcel(b.s,b.n)});}}for(let i=0;i<26;i++)this.drop(rnd(16,PW-16),rnd(8,96));w.rows=[];}
      if(w.t>150){this.line=null;this.win();}},
    /** One parcel comes loose. Every third one knows where you are. */
    volley(w){const m=w.sent%4===3?1:0,r=m?13:8,x=w.sent%3===1?this.x+rnd(-6,6):rnd(20,PW-20);w.sent++;this.things.push({k:'box',size:m,n:rint(0,3),x:clamp(x,r+2,PW-r-2),y:w.y+4,vx:rnd(-.25,.25),vy:(m?1.35:1.6)*this.slow,a:rnd(-.4,.4),va:rnd(-.05,.05),r,hp:1+m,marks:[],hit:0});this.burst(x,w.y+10,4,{c:['#e8c890','#8a5a30'],v:1.6});Sfx('whoosh',{v:.35,r:1.3});},
    outro(n){this.landT=n;
      if(n===1){this.warp=0;this.trash=[];Fx.flash('#ffffff',40);Sfx('engine');}
      if(n===150){Sfx('land');Fx.shake(5,18);}if(n>=60&&n<200&&n%3===0)this.burst(120+rnd(-10,10),172,1,{ang:rnd()<.5?0:Math.PI,fan:.3,v:2.2,g:0,life:44,c:['#d8d4c4','#a8a498'],s:3});
      if(n===70)this.banner('EARTHRISE','Everybody you know is on that.');if(n===200)Sfx('door');
      if(n===300)this.say('alien_eng','We have parked. Nobody touch anything.',150);if(n===335&&this.hearts>0){this.score+=this.hearts*100;this.pop(PW/2,120,'HEARTS +'+this.hearts*100,'#ff9ab0',24);Sfx('heart');}
      return n>455;},

    hud(){
      if(this.mode!=='play'||this.wait>0)return;const full=this.charge>=FULL,x=BTN.x*2,y=BTN.y*2,bump=full?Math.sin(this.clk*.2)*3:0;X.imageSmoothingEnabled=false;
      const n=full?2:this.charge>FULL/2?1:0;X.drawImage(orb(n,full&&(this.clk>>3)&1?1:0),x-44-bump/2,y-44-bump/2,88+bump,88+bump);
      for(let i=0;i<FULL;i++){const a=-Math.PI/2+i*TAU/FULL,on=i<this.charge;X.fillStyle='#12141f';X.fillRect(x+Math.cos(a)*47-4,y+Math.sin(a)*47-4,8,8);X.fillStyle=on?'#60d0ff':'#4a5070';X.fillRect(x+Math.cos(a)*47-2,y+Math.sin(a)*47-2,4,4);}
    },

    // ── painting ──
    paint(g){
      if(this.landT){this.paintMoon(g);return;}
      this.paintSky(g);const t=this.clk;
      for(const r of this.thuds)this.paintInk(g,r);
      if(this.wall)for(const b of this.wall.rows){const y=b.y+this.wall.y,j=this.wall.t?rnd(-2,2):Math.sin(t*.3+b.x)*.6;if(y>-30)this.sprite(g,parcel(b.s,b.n),b.x+j,y+j,b.a);}
      for(const q of this.trash)this.sprite(g,q.im||junk(q.n),q.x,q.y,q.a);
      for(const o of this.things){if(o.k==='fly'){if(o.y>-20)this.sprite(g,flyer((o.t>>2)&1),o.x,o.y,Math.sin(o.t*.09)*.18);}
        else if(o.k==='bear')this.sprite(g,BugArt.get('tardigrade',{frame:(t>>4)&1,flip:true}),o.x,o.y,o.a);
        else{const j=o.hit?rnd(-1,1):0;g.save();g.translate(Math.round(o.x+j),Math.round(o.y));g.rotate(o.a);const im=o.crate?crate(o.n):parcel(o.size,o.n);g.drawImage(im,-im.width>>1,-im.height>>1);for(const[mx,my,a]of o.marks){g.save();g.translate(mx|0,my|0);g.rotate(a);g.drawImage(sticker(),-9,-4);g.restore();}g.restore();}}
      for(const c of this.comets){if(!c.gone){const u=c.t/GLINT*this.slow,r=Math.round(4+u*9+((t>>1)&1)*2),x=clamp(Math.round(c.x),8,PW-8);g.fillStyle='#78b8f0';for(const[w,h,a]of[[2.6,2.3,.22],[1.7,1.5,.4]]){g.globalAlpha=a*(.6+u*.4);g.beginPath();g.ellipse(x,0,r*w,r*h,0,0,7);g.fill();}g.globalAlpha=1;g.fillStyle='#d8f4ff';g.fillRect(x-r*2,3,r*4+1,2);g.fillRect(x-1,0,3,r*2);g.fillStyle='#ffffff';g.fillRect(x-r,2,r*2+1,4);g.fillRect(x-3,0,7,r);}else this.sprite(g,comet(),c.x-c.ux*20,c.y-c.uy*20,Math.atan2(c.uy,c.ux));}
      for(const q of this.picks){if(q.heart){g.fillStyle='#ff5070';const s=(t>>3)&1;g.fillRect(Math.round(q.x)-5-s,Math.round(q.y)-2-s,10+s*2,4+s*2);g.fillRect(Math.round(q.x)-2-s,Math.round(q.y)-5-s,4+s*2,10+s*2);g.fillStyle='#fff';g.fillRect(Math.round(q.x)-1,Math.round(q.y)-3,2,6);g.fillRect(Math.round(q.x)-3,Math.round(q.y)-1,6,2);}else this.sprite(g,stamp(q.n),q.x,q.y,Math.sin((t+q.n*20)*.12)*.35);}
      for(const s of this.shots)g.drawImage(sticker(),Math.round(s.x-9),Math.round(s.y-4));
      this.paintShip(g);
      for(const r of this.thuds)this.paintRubber(g,r);
    },
    sprite(g,im,x,y,a){g.save();g.translate(Math.round(x),Math.round(y));if(a)g.rotate(a);g.drawImage(im,-im.width>>1,-im.height>>1);g.restore();},
    paintSky(g){
      const o=Math.floor(this.scroll*.22)%PAGE,page=i=>{g.drawImage(sky(i),0,o-PAGE);g.drawImage(sky(i),0,o);},lift=clamp(this.d/620,0,1),play=this.mode!=='howto';
      page(this.skyA);if(this.fade>0){g.globalAlpha=this.fade;page(this.skyB);g.globalAlpha=1;}
      const hyper=this.warp>0;
      if(!hyper)for(let i=0;i<4;i++){const y=((this.scroll*.42+i*150)%600)-90;if(y<PH)this.sprite(g,album((i+this.skyB)%4,this.skyB),[44,190,70,178][i],y,[-.14,.1,.2,-.08][i]);}
      if(this.phase===2){const m=clamp((this.d-ROUTE.from[2])/(ROUTE.end-ROUTE.from[2]),0,1);g.drawImage(Arcade.fullMoon(),57,Math.round(-132+m*84));}
      // leaving home
      if(lift<1){const blue=play?clamp(1-this.d/260,0,1)*(this.wait>0?1:.98):1;if(blue>0){g.globalAlpha=blue;g.drawImage(art('morning',PW,PH,p=>{const c=['#2858a8','#3878c0','#58a0d4','#88c4e4','#b8e0ec','#e8f4e8'].map(c32);for(let y=0;y<PH;y++)for(let x=0;x<PW;x++)p.d[y*PW+x]=c[clamp(y/PH*6+(BAYER[(y&3)*4+(x&3)]-.5)*.9,0,5.99)|0];}),0,0);g.globalAlpha=1;}
        g.drawImage(limb(),0,Math.round(lerp(play?118-this.wait*.3:96,PH+20,ease.in(lift))));}
      g.fillStyle='#f8ecd0';for(const q of this.stars)if(hyper)g.fillRect(Math.round(q.x),Math.round(q.y),1,Math.round(q.v*26));else if(lift>.2)g.fillRect(Math.round(q.x),Math.round(q.y),q.v>2?2:1,q.v>2?2:1);
      if(hyper)this.paintHyper(g);
    },
    /** Hyperspace, by airmail. */
    paintHyper(g){const t=this.clk,a=Math.min(1,(this.wall?20:WARP-this.warp)/8,this.warp/16);g.globalAlpha=a*.62;g.fillStyle='#1048a0';g.fillRect(0,0,PW,PH);
      g.globalAlpha=a;for(let i=0;i<54;i++){const x=hash2(i,1)*PW,sp=11+hash2(i,2)*16,l=30+hash2(i,3)*80,y=(hash2(i,4)*400+t*sp)%(PH+l)-l,m=Math.abs(x-PW/2)/120;g.fillStyle=['#ffffff','#80e0ff','#f8ecd0','#ff7060','#58a8ff'][i%5];g.fillRect(x|0,y|0,m>.6?3:m>.3?2:1,l|0);}
      for(const s of[0,1])for(let i=-1;i<9;i++){const y=i*32+((t*13)%32),w=11,x=s?PW-w:0;for(const[c,o]of[['#e84830',0],['#f8ecd0',10],['#2858c8',16],['#f8ecd0',26]]){g.fillStyle=c;const h=o===0||o===16?10:6;g.beginPath();g.moveTo(x,y+o+(s?0:8));g.lineTo(x+w,y+o+(s?8:0));g.lineTo(x+w,y+o+h+(s?8:0));g.lineTo(x,y+o+h+(s?0:8));g.fill();}}g.globalAlpha=1;},
    flame(g,x,y,k,c=['#e84830','#f8b030','#fff8d0']){const f=this.clk;for(const s of[-6,6]){const l=(9+Math.sin(f*1.7+s)*3+hash2(f,s)*4)*k;c.forEach((q,i)=>{const w=6-i*2,h=l*(1-i*.28);g.fillStyle=q;g.fillRect(Math.round(x+s-w/2),Math.round(y),w,Math.round(h*.6));g.fillRect(Math.round(x+s-w/2+1),Math.round(y),Math.max(1,w-2),Math.round(h));});}},
    paintShip(g){
      const x=Math.round(this.x),y=Math.round(this.y+Math.sin(this.clk*.1)*1.2),lean=Math.abs(this.vx)>1.1?Math.sign(this.vx):0,hyper=this.warp>0;
      if(hyper){for(let i=12;i>1;i-=3){const q=this.trail[i];if(q){g.globalAlpha=.3-i*.018;g.drawImage(ship(lean),Math.round(q[0]-24),Math.round(q[1]-25+i*5));}}g.globalAlpha=1;
        g.fillStyle='#60d0ff';for(let i=0;i<20;i++){const a=i/19*Math.PI,r=30+(this.clk+i&1);g.fillRect(Math.round(x-Math.cos(a)*r),Math.round(y+4-Math.sin(a)*r*1.15),2,3);}g.fillStyle='#ffffff';for(let i=0;i<16;i++){const a=.3+i/15*2.54,r=27;g.fillRect(Math.round(x-Math.cos(a)*r),Math.round(y+4-Math.sin(a)*r*1.15),1,2);}}
      if(this.inv>0&&!hyper&&(this.inv>>2)&1)return;
      this.flame(g,x,y+20,hyper?3.4:this.wait>0?2.4:1-this.vy*.12,hyper?['#2060e0','#60c8ff','#ffffff']:undefined);g.drawImage(ship(lean),x-24,y-25);
      const c=this.charge/FULL;g.fillStyle=c>=1||hyper?((this.clk>>2)&1?'#ffffff':'#60d0ff'):mixHex('#3a4a68','#40a8f8',c);g.fillRect(x-2,y+14,5,5);g.fillRect(x-1,y+13,3,7);
    },
    paintInk(g,r){const k=TELL/this.slow,x=r.x-46,y=r.y-23;if(!r.down){const u=clamp(r.t/k,0,1),w=Math.round(92*(.3+u*.7)),h=Math.round(46*(.3+u*.7)),X0=Math.round(r.x-w/2),Y0=Math.round(r.y-h/2);g.fillStyle='#04020e';g.globalAlpha=.3+u*.35;g.fillRect(X0+2,Y0,w-4,h);g.fillRect(X0,Y0+2,w,h-4);g.globalAlpha=1;} // its shadow, and it grows
      else{g.globalAlpha=clamp((70-(r.t-r.down))/40,0,1);g.drawImage(ink(),Math.round(x),Math.round(y));g.globalAlpha=1;}},
    paintRubber(g,r){const k=TELL/this.slow,u=r.down?0:clamp((k-r.t)/k,0,1),up=r.down?(r.t-r.down-7)/16:0;if(up>1)return;const q=r.down?Math.max(0,up):Math.pow(u,.7),s=1+q*.7,w=96*s,h=74*s;g.globalAlpha=r.down?clamp(1.15-q,0,1):clamp(1.1-q*.75,0,1);g.drawImage(rubber(),Math.round(r.x-w/2),Math.round(r.y+25-h-q*130),Math.round(w),Math.round(h));g.globalAlpha=1;},
    /** The Sea of Tranquillity, plus one badly parked courier ship. */
    paintMoon(g){
      const n=this.landT+(this.mode==='tally'?this.mt:0),rise=ease.out(clamp((n-40)/330,0,1));
      g.fillStyle='#070a20';g.fillRect(0,0,PW,PH);for(let i=0;i<120;i++){const x=hash2(i,1)*PW,y=hash2(i,2)*150;g.fillStyle=(i+(n>>4))%11?'#8a90b8':'#ffffff';g.fillRect(x|0,y|0,1,1);if(i%19===0){g.fillRect((x|0)-1,y|0,3,1);g.fillRect(x|0,(y|0)-1,1,3);}}
      const ex=62,ey=Math.round(196-rise*118);g.globalAlpha=.12;g.fillStyle='#80d0ff';for(const r of[58,50]){g.beginPath();g.arc(ex,ey,r,0,7);g.fill();}g.globalAlpha=1;g.drawImage(planet(),ex-42,ey-42);
      g.drawImage(moonland(),0,PH-84);
      // down on the tail, with one low-gravity bounce
      const fall=clamp(n/150,0,1),b=n>150&&n<190?Math.sin((n-150)/40*Math.PI)*9:0,sx=150,sy=Math.round(lerp(-40,150,ease.out(fall))-b),legs=clamp((n-70)/30,0,1);
      if(n>120){g.globalAlpha=.35;g.fillStyle='#302c30';g.beginPath();g.ellipse(sx,176,22,4,0,0,7);g.fill();g.globalAlpha=1;}
      g.fillStyle='#8890a8';for(const s of[-1,1])for(let i=0;i<=10*legs;i++)g.fillRect(Math.round(sx+s*(9+i*.8)),Math.round(sy+15+i),2,2);if(legs===1){g.fillStyle='#e8dcc0';for(const s of[-1,1])g.fillRect(sx+(s>0?15:-20),sy+26,6,2);}
      if(n<150)this.flame(g,sx,sy+20,1.6-fall*.5);g.drawImage(ship(0,n>205?'empty':''),sx-24,sy-25);
      if(n>205){const q=clamp((n-205)/50,0,1),hop=(o)=>Math.abs(Math.sin(clamp((n-205-o)/50,0,1)*Math.PI*2))*11,px=Math.round(lerp(sx-10,96,q)),qx=Math.round(lerp(sx-6,118,clamp((n-225)/50,0,1)));
        if(n>225)Chars.draw(g,'alien_eng',qx,174-Math.round(hop(20)),n>290?'up':'left',(n>>3)&1,{t:n});Chars.draw(g,'player',px,177-Math.round(hop(0)),n>270?'up':'left',q<1?(n>>3)&1:0,{t:n});}
    },
  });
})();
