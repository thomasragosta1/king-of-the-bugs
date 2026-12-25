'use strict';
// ─────────────────────────────────────────────────────────────
// Chapter 9 · FORTY WINKS
// A glass tower at night, in the rain, where a thousand people are asleep by
// contract and one woman isn't. In on tiptoe, up by whispering lift, a silent
// disco on a floor that doesn't exist, a ride on the floor polisher, one night
// of complaints too many, a swarm, two resignations, a bed, and a tune with
// the end missing.
// Planted here: the corner of the contract, FORM 1-A, "how did Jesse know?"
// ─────────────────────────────────────────────────────────────
Object.assign(CAST,{
  eng9:{name:'REPAIR PERSON',sprite:'eng_repair',v:.8},cmd9:{name:'"COLIN"',sprite:'cmd_post',v:.8},nav9:{name:'CAR NINE',sprite:'nav_taxi',v:.9},felix9:{name:'DR. FELIX OKAFOR',sprite:'felix',v:1},
  lift9:{name:'THE LIFT',v:.7},hush9:{name:'GUARD, HALF ASLEEP',sprite:'guard',v:.6},recep9:{name:'RECEPTION',sprite:'ch09_recep',v:.8},murmur9:{name:'INSPECTOR MURMUR',sprite:'guard',v:.6},
  tess9:{name:'TESS, CLOAKROOM',sprite:'ch09_tess',v:1.2},dj9:{name:'DJ SHH',sprite:'ch09_dj',v:.9},derek9:{name:'DEREK, LEGAL',sprite:'ch09_derek',v:.8},
  d91:{name:'PAYROLL',sprite:'woman3',v:1.1},d92:{name:'STATIONERY',sprite:'man3',v:.9},d93:{name:'THE FLOOR ABOVE',sprite:'woman1',v:1},d94:{name:'A GUARD, DANCING',sprite:'guard',v:.7},d95:{name:'SOMEBODY\'S MUM',sprite:'old1',v:1.1},
  osbert9:{name:'OSBERT, FLOORS',sprite:'ch09_osbert',v:1.3},lull9:{name:'NIGHT MANAGER LULL',sprite:'ch09_lull',v:.6},polly9:{name:'POLLY, TEMP',sprite:'ch09_polly',v:1.2},
  pym9:{name:'DR. PYM',sprite:'ch09_pym',v:.9},low9:{name:'DR. LOW',sprite:'ch09_low',v:.65},
  fax9:{name:'THE FAX MACHINE',v:.5},
});
defChar('ch09_recep',Object.assign({},CHARS.woman2,{hair:'#3a2a3c',hairStyle:'bun',top:'suit',topC:'#48587c',innerC:'#f0f4f8',bottomC:'#38405c',eyes:'closed'}));
defChar('ch09_tess',Object.assign({},CHARS.woman4,{hair:'#e86890',hairStyle:'bun',top:'vest',topC:'#483878',innerC:'#f8d048',bottomC:'#2c2848'}));
defChar('ch09_dj',Object.assign({},CHARS.punk,{skin:'#8a5434',hair:'#70e8d8',topC:'#2c2450',innerC:'#f860a0',bottomC:'#282440',extra:[],backdrop:['#5838a0','bolts']}));
defChar('ch09_derek',Object.assign({},CHARS.man2,{hair:'#8a6040',top:'suit',topC:'#3c4468',innerC:'#f0f0f8',bottomC:'#30344c',backdrop:['#5838a0','plain']}));
defChar('ch09_osbert',Object.assign({},CHARS.old2,{hat:'cap',hatC:'#48a078',hatC2:'#28604c',top:'overalls',topC:'#3c7c9c',innerC:'#f0d8a0',bottomC:'#3c7c9c'}));
defChar('ch09_lull',Object.assign({},CHARS.man4,{hair:'#c8c8d4',hairStyle:'flat',top:'suit',topC:'#6c7488',innerC:'#e8ecf4',bottomC:'#50586c',beard:'stache',backdrop:['#8c98a4','letters']}));
defChar('ch09_polly',Object.assign({},CHARS.woman5,{hair:'#e8a040',top:'sweater',topC:'#58a868',bottomC:'#485078'}));
defChar('ch09_pym',Object.assign({},CHARS.scientist,{hair:'#382c50',backdrop:['#5cb8b0','plain']}));
defChar('ch09_low',Object.assign({},CHARS.scientist,{skin:'#7c4c34',hair:'#e8e4f0',backdrop:['#4878a8','plain']}));

// ═════════════ colours ═════════════
{const tint=(id,from,o)=>{THEMES[id]=Object.assign({},THEMES[from],o);delete THEMES[id]._r;};
tint('ch09_lobby','tower',{floor:'#c2cbdd',floor2:'#8898c0',rug:'#3a4a84',water:'#3c6c9c',wall:['#dce4f2','#8090b8']});
tint('ch09_disco','tower',{floor:'#4a3c80',floor2:'#2c2454',rug:'#a03c78',wall:['#6448a0','#2c1c54']});
tint('ch09_office','tower',{floor:'#a4b4ac',floor2:'#7c9890',rug:'#5c7c74',wall:['#e8e2d0','#98988c']});
tint('ch09_lab','lab',{floor:'#b4c8d4',floor2:'#7ca0b8',rug:'#3c7888',wall:['#d0e2ec','#648aa4'],ground:['grass','#5cac74'],tall:'#2f8a68',path:'#cbb88c',water:'#48a8c0',flower:['#f8c0e0','#f8e070','#c0a0f8'],scatter:.6});
tint('ch09_top','tower',{floor:'#564c78',floor2:'#3c3460',rug:'#8c4468',wall:['#50487c','#241e44']});
tint('ch09_roof','tower',{pave:'#7a86ac',floor:'#98a4c4',ground:['tile','#7a86ac']});}

// ═════════════ art ═════════════
const C9={v:0,who:null,bang:null,map:null,door:null,tries:{},rings:[],dark:0,memo:new Map(),once(k,f){let v=this.memo.get(k);if(!v)this.memo.set(k,v=f());return v;}};
const C9SH='#14204048';
/** Forty tons of somebody asking you to keep it down. */
defObj('ch09_hush',{w:4,h:2,size:[70,100],light:[{x:32,y:-60,r:60,c:'#c8dcff',a:.7}],art(p){const m=ramp('#d4dae8'),b=ramp('#8494b8');
  p.ell(35,94,33,5,C9SH);p.grect(8,82,54,14,b);p.rect(8,82,54,2,b[4]);p.rect(8,95,54,1,b[0]);p.rect(24,86,22,6,'#e0b858');p.rect(24,86,22,1,'#f8e8a0');for(let i=0;i<6;i++)p.rect(27+i*3,89,2,1,'#7c5820');
  p.ball(35,80,25,11,m);p.rect(9,82,52,1,b[4]);p.grect(27,58,16,16,m);p.rect(27,60,16,2,m[0]);
  p.ball(35,36,21,28,m);for(const s of[-1,1]){p.ball(35+s*21,38,3,6,m);p.ell(35+s*21,38,1,3,m[1]);}
  // hair, very neat
  p.poly([[14,34],[16,16],[24,8],[35,5],[46,8],[54,16],[56,34],[51,24],[44,17],[35,15],[26,17],[19,24]],m[1]);for(let i=0;i<7;i++)p.curve(35,7,20+i*5,9,17+i*6,22,i<3?m[3]:m[0],1);
  // closed eyes, brows, nose
  for(const s of[-1,1]){const x=35+s*9;p.curve(x-5,34,x,39,x+5,34,m[0],1.6);p.curve(x-5,32,x,36,x+5,32,m[4],1);p.curve(x-5,27,x,24,x+5,27,m[1],1.4);for(const k of[-3,0,3])p.line(x+k,37,x+k*1.2,39,m[0]);}
  p.limb([[35,31],[35,43]],1.4,3,m);p.line(37,33,38,44,m[1]);p.ell(33,45,1,.6,m[0]);p.ell(37,45,1,.6,m[0]);
  p.ell(35,53,8,2.6,m[1]);p.line(27,53,43,53,m[0]);p.rect(30,55,10,1,m[4]);
  // the finger
  p.ball(36,76,11,8,m);p.limb([[36,74],[35,46]],4,3.4,m);p.rect(33,45,4,4,m[4]);p.line(32,60,38,60,m[1]);p.line(32,68,39,68,m[1]);p.line(31,48,31,70,m[4]);for(let i=0;i<3;i++)p.curve(29+i*5,74,31+i*5,72,33+i*5,75,m[1],1.2);
  p.outline();}});
/** A jigsaw of fog */
defObj('ch09_jigsaw',{w:2,h:1,size:[36,28],light:{x:16,y:-16,r:34,c:'#ffe0a0',a:.8},art(p,o){const w=ramp('#6c5870');p.ell(18,26,16,2,C9SH);p.rect(3,16,3,10,w[1]);p.rect(30,16,3,10,w[1]);p.grect(1,8,34,10,w);p.rect(1,8,34,2,w[4]);
  for(let j=0;j<3;j++)for(let i=0;i<8;i++){if(j===1&&i===4&&!o.done)continue;const c=['#d8dce4','#c8ccd8','#e4e8f0'][(i*3+j*5)%3];p.rect(5+i*3,9+j*2.4,3,2,c);}p.rect(29,4,3,6,'#f0f4f8');p.rect(28,4,5,1,'#fff');p.rect(29,6,3,1,'#c85858');p.outline();}});
/** Somebody asleep at a desk. Six kinds of somebody. */
defObj('ch09_desk',{w:2,h:1,variants:6,frames:4,fps:2,size:[38,40],light:{x:10,y:-20,r:22,c:'#90d8f8',a:.6},art(p,o,s,f){const d=ramp('#c8b8a0'),H=['#5a3a2c','#e0b050','#382c40','#b84c3c','#c8c8d0','#70462c'][s%6],S=['#f0c098','#a86c48','#f8d0b0','#e0a878','#f0c8a8','#7c4c34'][s%6],J=ramp(['#5c7cb0','#b06478','#58987c','#8c74b0','#c09050','#4c5c7c'][s%6]),y=f===1||f===2?1:0;
  p.ell(19,37,17,2.4,C9SH);p.rect(5,9,14,12,'#242840');p.rect(6,10,12,9,'#70c8f0');for(let j=0;j<4;j++)p.rect(7,11+j*2,4+(j*5+s*3)%7,1,'#d8f4ff');p.rect(10,21,4,2,'#242840');
  p.grect(1,22,36,8,d);p.rect(1,22,36,2,d[4]);p.rect(2,30,34,7,d[1]);p.rect(2,30,34,1,d[0]);p.rect(4,32,9,3,d[2]);p.rect(7,33,3,1,d[0]);p.rect(1,29,36,1,d[2]);
  // slumped
  p.ball(28,18+y*.5,8,6,J);p.limb([[22,20],[19,25],[25,26]],2.4,2,J);p.limb([[34,20],[36,25],[30,26]],2.4,2,J);p.ball(27,20+y,5.6,4.8,[mixHex(H,'#100818',.5),mixHex(H,'#100818',.25),H,mixHex(H,'#fff',.2),mixHex(H,'#fff',.4)]);p.ell(24,23+y,3.4,2.2,S);p.rect(22,23+y,2,1,'#503038');
  p.rect(15,25,3,3,['#e05858','#f0c040','#58a8c8'][s%3]);if(s%2)p.rect(6,25,6,3,'#f8f4e8');else{p.rect(4,24,4,3,'#f8e070');}
  const z=(x,yy,b)=>(b?['###','..#','.#.','#..','###']:['##','.#','##']).forEach((r,j)=>{for(let i=0;i<r.length;i++)if(r[i]==='#')p.set(x+i,yy+j,'#f8fcff');});p.outline();if(f>0)z(31,10-f,false);if(f>1)z(34,3-(f&1),true);}});
/** DJ SHH's decks. You can see how loud it isn't. */
defObj('ch09_decks',{w:3,h:1,counter:true,frames:4,fps:6,size:[54,40],light:[{x:10,y:-18,r:30,c:'#ff70c0'},{x:38,y:-18,r:30,c:'#60f0ff'}],art(p,o,s,f){const m=ramp('#4c4470'),L=['#ff60b0','#60f0ff','#f8e060','#90f070'];p.ell(27,38,25,2.4,C9SH);p.grect(1,14,52,24,m);p.rect(1,14,52,2,m[4]);p.rect(1,36,52,2,m[0]);
  for(const x of[13,41]){p.ell(x,12,9,4.4,'#181428');p.ell(x,12,7,3.2,'#302848');p.ell(x,12,2.4,1.2,x<20?L[0]:L[1]);const a=f*Math.PI/2;p.line(x,12,x+Math.cos(a)*7,12+Math.sin(a)*3,'#6c60a0');}
  p.rect(23,8,8,7,'#181428');for(let i=0;i<3;i++)p.rect(24+i*2.4,13-((f*2+i*3)%5),1,((f*2+i*3)%5)+1,L[i]);
  for(let i=0;i<12;i++){const h=2+Math.round(Math.abs(Math.sin(i*1.7+f*1.6))*12);for(let j=0;j<h;j+=2)p.rect(4+i*4,33-j,3,1,L[(i+f)%4]);}p.outline();}});
/** Forty pairs, one tune */
defObj('ch09_phones',{w:1,h:1,size:[22,40],art(p,o){const m=ramp('#5c5480');p.ell(11,38,9,2,C9SH);p.rect(10,4,3,33,m[2]);p.rect(10,4,1,33,m[4]);p.rect(5,36,13,3,m[1]);const C=['#f860a0','#60e0f0','#f8d850','#90e870'];for(let j=0;j<4;j++)for(const s of[-1,1]){const x=11+s*5,y=7+j*7;if(o.gone&&j===0&&s>0)continue;p.curve(x-3,y+3,x,y-4,x+3,y+3,C[(j+(s>0?1:0))%4],1.3);p.rect(x-4,y+2,2,3,'#282040');p.rect(x+3,y+2,2,3,'#282040');}p.outline();}});
/** NAP POD 7 */
defObj('ch09_pod',{w:2,h:2,frames:2,fps:1,size:[42,48],light:{x:16,y:-20,r:40,c:'#a0fff0',a:.9},art(p,o,s,f){const w=ramp('#e4eaf2'),t=ramp('#3c9c98');p.ell(21,45,18,3,C9SH);p.poly([[12,38],[30,38],[33,46],[9,46]],w[1]);p.ball(21,24,19,20,w);p.ell(21,25,14,14,t[0]);p.ell(21,26,13,12.4,t[1]);p.ball(21,33,12,5.4,ramp('#f0dcc0'));p.ball(15,29,5,2.6,ramp('#fff8ec'));p.rect(17,6,8,3,f?'#70ffd8':'#40b0a0');p.curve(7,14,12,6,19,5,'#ffffff',1.6);p.rect(28,40,3,2,'#f86078');p.outline();}});
/** Ten years of forms. Drawer W does not shut. */
defObj('ch09_drawers',{w:3,h:1,variants:2,size:[52,58],art(p,o,s){const w=ramp('#a08468'),b=ramp('#d8b070');p.rect(0,1,52,56,w[1]);p.rect(0,1,52,2,w[4]);p.rect(0,55,52,2,w[0]);const W=o.w9;for(let j=0;j<7;j++)for(let i=0;i<6;i++){const x=2+i*8,y=4+j*7.2,on=W&&i===2&&j===4;if(on)continue;p.rect(x,y,7,6,w[2]);p.rect(x,y,7,1,w[3]);p.rect(x,y+5,7,1,w[0]);p.rect(x+2,y+2,3,1,'#f8f0dc');p.set(x+3,y+4,b[3]);}
  if(W){const x=17,y=31;p.rect(x-1,y-2,10,12,w[0]);for(let i=0;i<9;i++)p.rect(x+i,y-7-((i*5)%4),1,12,i%2?'#fffdf0':'#e8e0d0');p.rect(x-1,y+3,10,8,w[3]);p.rect(x-1,y+3,10,1,w[4]);p.rect(x+2,y+5,4,2,'#f8f0dc');p.rect(x+3,y+8,2,1,b[4]);p.rect(x+9,y+9,6,1,'#fffdf0');p.rect(x-6,y+20,8,3,'#fffdf0');}p.outline();}});
/** OPEN ALL. (Are you sure? Yes / Yes) */
defObj('ch09_lever',{w:2,h:1,frames:2,fps:2,size:[38,44],light:{x:16,y:-20,r:34,c:'#ff9070',a:.8},art(p,o,s,f){const m=ramp('#7c90ac'),r=ramp('#e04848');p.ell(19,42,17,2.4,C9SH);p.grect(2,22,34,20,m);p.poly([[2,22],[6,15],[32,15],[36,22]],m[3]);p.rect(2,22,34,1,m[4]);p.rect(2,40,34,2,m[0]);p.rect(6,27,11,8,'#182038');for(let i=0;i<4;i++)p.rect(8+i*2,33-((i*3+f*2)%5),1,((i*3+f*2)%5)+1,o.on?'#70f0a0':'#f8d050');p.ball(27,30,3,3,ramp(f?'#4890f8':'#2c5cb0'));p.rect(22,35,11,2,'#f8f0d8');
  p.rect(16,14,6,4,'#283048');if(o.on)p.limb([[19,16],[28,24]],1.6,1.6,m),p.ball(29,25,3.6,3.6,r);else p.limb([[19,16],[12,4]],1.6,1.6,m),p.ball(11,4,3.6,3.6,r);p.outline();}});
/** A box for one small sound */
defObj('ch09_kingbox',{w:1,h:1,frames:4,fps:3,size:[26,44],light:{x:8,y:-28,r:34,c:'#a0ffe0',a:.8},art(p,o,s,f){const m=ramp('#8c98bc'),k=ramp('#48406c');p.ell(13,42,10,2,C9SH);p.grect(6,24,14,18,ramp('#d4dcec'));p.rect(6,24,14,2,'#f8fcff');p.rect(4,40,18,2,m[1]);
  if(o.open){p.poly([[3,8],[8,2],[24,6],[20,12]],m[3]);p.poly([[3,8],[20,12],[20,14],[3,10]],m[1]);}p.grect(3,9+(o.open?4:0),20,16-(o.open?4:0),m);p.rect(3,o.open?13:9,20,2,m[4]);p.rect(6,14,14,9,'#1c1838');if(o.open){for(let i=0;i<7;i++)p.poly([[6+i*2,23],[7+i*2,18],[8+i*2,23]],k[2]);}
  else{p.ell(13,19,3.4,2.8,'#707890');p.ell(13,18,3,2,'#98a0b8');for(let i=0;i<3;i++)p.line(11+i*2,16,11+i*2,21,'#505870');p.ell(13,19,5+f*.8,4+f*.5,'#a0ffe020');p.rect(6,14,14,1,'#c8f8f0');for(let x=0;x<4;x++)p.rect(4+x*5,25,2,1,k[1]);}p.outline();}});
/** The fax machine. It has been polite for ten years. */
defObj('ch09_fax',{w:1,h:1,size:[28,46],art(p,o){const m=ramp('#a4acc0'),w=ramp('#5c5078');p.ell(14,44,11,2,C9SH);p.grect(4,22,20,22,w);p.rect(4,22,20,2,w[4]);p.rect(6,30,16,1,w[0]);p.grect(5,10,18,13,m);p.rect(5,10,18,2,m[4]);p.rect(7,14,7,4,'#182038');p.rect(8,15,4,1,'#ff7080');for(let i=0;i<6;i++)p.rect(16+(i%3)*2,14+Math.floor(i/3)*2,1,1,'#f8f8ff');
  if(o.long){p.poly([[8,19],[20,19],[22,30],[18,37],[23,44],[9,45],[5,38],[9,30]],'#f8f8f0');for(let i=0;i<7;i++)p.rect(9+(i%2),22+i*3,8-(i*3)%4,1,'#58607c');p.rect(8,19,12,1,'#c8c8d0');}p.rect(8,5,11,6,'#f8f8f0');p.rect(9,7,7,1,'#8890a8');p.outline();}});
/** Paler than the rest of the carpet, and exactly the size of a bed. */
defObj('ch09_dent',{w:3,h:3,flat:true,solid:false,size:[50,50],art(p){const c='#b88cb0';for(let y=2;y<48;y++)for(let x=2;x<48;x++)if((x+y)%2===0||(x*7+y*3)%5<2)p.set(x,y,mixHex('#564c78',c,.36));for(const[x,y]of[[4,4],[44,4],[4,44],[44,44]]){p.rect(x-1,y-1,5,5,'#3c3460');p.rect(x,y,3,3,'#302850');p.rect(x-1,y+4,5,1,'#8878a8');}}});
/** The bed. o.who: somebody is finally using it */
defObj('ch09_bed',{w:3,h:3,frames:2,fps:1,size:[60,78],art(p,o,s,f){const w=ramp('#7c4c44'),d=ramp('#c8506c'),q=ramp('#f0e8f0'),y=o.who&&f?1:0;p.ell(30,75,28,3,C9SH);
  p.rect(5,10,4,62,w[1]);p.rect(51,10,4,62,w[1]);p.grect(3,14,54,20,w);p.curve(3,16,30,0,57,16,w[4],3);p.poly([[6,16],[30,7],[54,16]],w[2]);p.ball(30,14,4,3,ramp('#e8b850'));
  p.rect(6,30,48,40,q[2]);p.ball(20,34,11,6,q);p.ball(41,34,11,6,q);
  if(o.who){p.ball(21,33,7.4,6.4,ramp('#e8e4f0'));p.ell(21,35.5,4.8,4.2,'#f0c8b0');p.rect(17,36,3,1,'#604058');p.rect(22,36,3,1,'#604058');p.rect(20,38+(f?0:0),2,1,'#a85868');p.poly([[14,31],[21,27],[28,31],[26,34],[21,31],[16,34]],'#f4f0f8');}
  p.grect(5,42-y,50,28+y,d);p.rect(5,42-y,50,5,q[3]);p.rect(5,46-y,50,1,q[0]);for(let j=0;j<3;j++)for(let i=0;i<5;i++){p.line(8+i*10,50+j*7,13+i*10,55+j*7,d[1]);p.line(13+i*10,50+j*7,8+i*10,55+j*7,d[3]);}p.rect(5,42-y,1,28,d[4]);
  p.rect(3,68,54,6,w[2]);p.rect(3,68,54,1,w[4]);p.rect(3,74,5,3,w[0]);p.rect(52,74,5,3,w[0]);p.ball(5,11,3,3,ramp('#e8b850'));p.ball(54,11,3,3,ramp('#e8b850'));
  if(o.tag){p.line(46,50,50,56,'#e0c890');p.rect(46,56,10,7,'#f8f0d8');p.rect(48,58,6,1,'#a05050');p.rect(48,60,4,1,'#a05050');}p.outline();
  if(o.who){const z=(x,yy,b)=>(b?['###','..#','.#.','#..','###']:['##','.#','##']).forEach((r,j)=>{for(let i=0;i<r.length;i++)if(r[i]==='#')p.set(x+i,yy+j,'#f8fcff');});z(30,24-f*2,false);z(35,16-f*2,true);}}});

/** The Duchess: a floor polisher, a cleaner, and somewhere to sit. */
const duchess=(p,x,y,f)=>{const r=ramp('#d84c50'),c=ramp('#c8d0dc'),k=ramp('#38344c');p.ell(x+20,y+25,19,3,C9SH);p.ell(x+20,y+22,17,4,k[1]);p.ell(x+20,y+21,16,3,f?k[3]:k[2]);for(let i=0;i<8;i++)p.line(x+5+i*4+(f?1:0),y+23,x+4+i*4+(f?2:0),y+25,'#e8d8a0');
  p.ball(x+20,y+14,15,8,r);p.rect(x+6,y+15,28,2,'#f8e0a0');p.ell(x+20,y+8,10,3,c[2]);p.ell(x+20,y+7,9,2.4,c[4]);p.rect(x+29,y+11,4,3,'#fff8c0');p.rect(x+30,y+12,2,1,'#ffffff');};
defObj('ch09_duchess',{w:2,h:1,frames:2,fps:10,size:[44,46],light:{x:30,y:-12,r:26,c:'#fff0b0',a:.7},art(p,o,s,f){duchess(p,2,17,f);const m=ramp('#9ca4bc');p.line(7,32,4,8,m[2],2);p.line(4,8,12,5,m[3],2);p.rect(10,3,5,3,'#38344c');p.outline();}});
{ // headphones on anybody, dancing, and one very smooth ride
  const base=Chars.draw,ride=f=>C9.once('ride'+f,()=>pxCanvas(48,34,p=>{duchess(p,4,4,f);p.outline();})),band=C9.once('band',()=>pxCanvas(20,14,p=>{p.curve(3,9,10,-3,17,9,'#282040',2);p.curve(3,8,10,-3,17,8,'#5c5088',1);for(const x of[2,16]){p.ell(x+1,10,2,3,'#f860a0');p.ell(x+1,9,1,1.4,'#ffc0e0');}p.outline();}));
  Chars.draw=function(g,id,x,y,dir='down',fr=0,o={}){const m=typeof id==='string'&&/^ch09:(\w+?)(?:-(\w+))?$/.exec(id);if(!m)return base.call(Chars,g,id,x,y,dir,fr,o);const t=o.t||0,e=o.ent||{};
    if(m[1]==='ride'){const s=dir==='left'?-1:1,j=(t>>2)&1;base.call(Chars,g,'ch09_osbert',x-s*11,y-7+j,dir==='left'?'left':'right',0,{t});g.drawImage(ride((t>>2)&1),Math.round(x-24),Math.round(y-27));base.call(Chars,g,'player',x+s*3,y-12+j,dir,0,Object.assign({},o,{t}));e.tall=14;return;}
    let d=dir,yy=y;if(e.def&&e.def.dance&&!C9.freeze){const b=Math.floor((t+(e.hx||0)*(flag('c9_phones')?0:9))/20),k=((t+(e.hx||0)*(flag('c9_phones')?0:9))%20)/20;d=['left','down','right','down'][(b+(e.hx||0))%4];yy=y-Math.abs(Math.sin(k*Math.PI))*3;}
    base.call(Chars,g,m[2],x,yy,d,0,o);const h=C9.headTop&&C9.headTop[m[2]]||23;g.drawImage(band,Math.round(x-10),Math.round((yy-h)*2)/2);};
}

// ═════════════ shhh ═════════════
// Walking is silent. Holding the run button is loud, and so are the tiles that
// sit a hair too high. Every noise near a sleeper wakes them a little; every
// quiet step lets them drift off again. Being caught costs one walk back to
// the last door, and each time it happens they sleep a little deeper.
const held9=()=>!!(Input.down.run||Input.down.b);
const HUSH=['swatlobby','swatoffice','swatlabs'],deep9=()=>(G.map==='swatlabs'&&flag('c9_jar_cricket'))||!!flag('winksAsleep');
const sleepers9=()=>World.objs.filter(o=>o.type==='sleeping_guard_chair');
function near9(x,y,r=6.5){let b=null,d=r;for(const o of sleepers9()){const k=Math.hypot(o.x-x,o.y-y);if(k<d){d=k;b=o;}}return b;}
function noise9(x,y,n,r){C9.rings.push({x:x*TS+8,y:y*TS+10,r,t:0});if(deep9())return;const g=near9(x,y);if(!g)return;C9.v+=n*[1,1,.7,.5,.34][Math.min(4,C9.tries[G.map]||0)];C9.who=g;}
function step9(x,y){if(Script.running)return;const b=World.objs.find(o=>o.type==='squeaky_board'&&o.x===x&&o.y===y),run=World.player.run;
  if(b){Sfx('squeak');b.hurt=true;setTimeout(()=>{b.hurt=false;},120);noise9(x,y,.36,34);}if(run){Sfx('step');noise9(x,y,.17,24);}if(!b&&!run)C9.v=Math.max(0,C9.v-.13);}
function update9(){const p=World.player;if(!p)return;if(C9.map!==World.map.id){C9.map=World.map.id;C9.door=[p.x,p.y,p.dir];C9.v=0;C9.rings=[];C9.bang=null;}
  if(G.sprite==='ch09:ride'&&!Script.running)S.playAs(null);
  C9.v=Math.max(0,C9.v-.0016);for(const r of C9.rings)r.t++;C9.rings=C9.rings.filter(r=>r.t<26);if(C9.v>=1&&!Script.running&&Scenes.top.name==='world'){C9.v=0;World.path=null;Script.run(caught9);}}
const door9=(x,y,d)=>{C9.map=World.map.id;C9.door=[x,y,d];};
const WOKE=[['(Excuse me. It is *after nine*.)','(Visitors must be *asleep*.)'],['(Were you *running?* In *shoes?*)'],['(I was having such a nice one. There was a *horse*.)'],['(Back to the door, please. On your *toes*.)'],['(Mum?)','(...You\'re not Mum.)'],['(Halt. Who goes. ...Sorry. I\'ve forgotten the *end* of it.)'],['(I\'m going to have to *report* this. In the morning. If I remember.)']];
async function caught9(s){const id=G.map,n=C9.tries[id]=(C9.tries[id]||0)+1;C9.bang=C9.who;s.sfx('spot');await s.wait(36);await s.say('hush9',WOKE[(n-1+id.length)%WOKE.length]);C9.bang=null;
  await s.fadeOut(12,'#0c0c20','iris');const d=C9.door||World.map.start;s.place('player',d[0],d[1],d[2]||'up');await s.wait(16);await s.fadeIn(12,'iris');
  if(n===1)await s.read('He walks you back to the door. He is asleep again before he sits down.');else if(n===2)s.toast(held9()||C9.ran?'Let go of the run button in here':'The loose tiles stick up a little',{life:200});else if(n===4)await s.read('Somebody has brought the guards cocoa. They will take some *waking* now.');}
function draw9(X,cx,cy,t){
  for(const r of C9.rings){const k=r.t/26;X.globalAlpha=(1-k)*.8;X.strokeStyle='#fff4c0';X.lineWidth=1.5;X.beginPath();X.ellipse(r.x,r.y,4+r.r*k,2+r.r*k*.62,0,0,7);X.stroke();}X.globalAlpha=1;
  const g=C9.bang||(C9.v>.2&&C9.who);if(!g)return;const x=g.x*TS+8,y=g.y*TS-24;drawBubble(X,x,y,C9.bang?'!':C9.v>.66?'?':'...',t);
  if(!C9.bang){for(let i=0;i<3;i++){X.fillStyle='#1c2030';X.fillRect(x-8+i*6,y+4,5,4);X.fillStyle=C9.v>i/3+.02?['#90e070','#f8d048','#f86060'][i]:'#58607c';X.fillRect(x-7+i*6,y+5,3,2);}}
}
const quiet9=id=>Object.defineProperty(MAPS[id],'norun',{get:()=>!held9(),configurable:true,enumerable:true});
const bd=(x,y,f)=>['squeaky_board',x,y,Object.assign({seed:(x*3+y)%2},f?{if:f}:{})];
const sg=(x,y,text,o)=>['sleeping_guard_chair',x,y,Object.assign({text,label:'Look'},o)];
const post9=(x,y,seed,text)=>['poster_quiet',x,y,{seed,text}];

/** A lift that whispers. `first` is said once, in the dark, on the way. */
const lift9=(to,at,mark,first,o={})=>Object.assign({to,at,dir:'down',run:async s=>{s.sfx('door');await s.fadeOut(14);await s.wait(16);if(!flag(mark)){s.music(null);await s.wait(20);await first(s);setFlag(mark);}s.sfx('ding');await s.wait(14);await s.warp(to,at,'down');}},o);

// ═════════════ the way up ═════════════
const JARS=[['cricket',9,3,'FIELD CRICKET. *Charge: singing after nine.*'],['orchid',9,17,'ORCHID MANTIS. *Charge: loitering in a flower.*'],['cicada',16,6,'CICADA. *Charge: do not open until 17 years.*'],['honeybee',25,6,'HONEYBEE. *Charge: humming. Repeat offender.*'],['watchbeetle',16,18,'DEATHWATCH BEETLE. *Charge: tapping. Nobody told it to stop, so it didn\'t.*'],['dragonfly',25,18,'GREEN DARNER. *Charge: too big for the jar. The jar has been told.*']];
const nJars=()=>JARS.filter(j=>flag('c9_jar_'+j[0])).length;
const nextJar=()=>{if(nJars()>=2&&!flag('beat_pym9'))return[12,7];const j=JARS.find(j=>!flag('c9_jar_'+j[0]));return j?[j[1],j[2]+1]:[20,9];};
defQuest('c9',{map:'mushicity',at:[51,18],text:'See what ENG makes of the door'});
defQuest('c9_lobby',{map:'swatlobby',at:[9,2],text:'Tiptoe through to the lift'});
defQuest('c9_up',{map:'swatdisco',at:()=>flag('c9_phones')?[8,3]:[4,4],text:'Up to floor 39, for the jars'});
defQuest('c9_disco',{map:'swatdisco',at:()=>flag('c9_phones')?[8,3]:[4,4],text:()=>flag('c9_phones')?'Get a stamp off DJ SHH':'Why is floor 13 awake?'});
defQuest('c9_office',{map:'swatoffice',at:()=>flag('c9_ride')?[28,2]:[7,9],text:()=>flag('c9_ride')?'The lift is behind Mr Lull':'Cross the floor of loose boards'});
defQuest('c9_file',{map:'swatoffice',at:[14,2],text:'Fetch your file: the archive'});
defQuest('c9_form',{map:'swatoffice',at:[28,2],text:'Hand your file to Mr Lull'});
defQuest('c9_jars',{map:'swatlabs',at:nextJar,text:()=>`Free the big jars: ${nJars()} of 6`});
defQuest('c9_lever',{map:'swatlabs',at:()=>flag('beat_low9')?[20,9]:[20,11],text:'Now the rest of them: the lever'});
defQuest('c9_bay',{map:'swatlabs',at:[31,11],text:'Through the bay to the top lift'});
defQuest('c9_winks',{map:'swattop',at:()=>flag('c9_beat')?[10,8]:[12,3],text:'Floor 40. He\'s up there'});
defQuest('c9_roof',{map:'swatroof',at:[13,11],text:'Up to the roof. On *tiptoe*'});
