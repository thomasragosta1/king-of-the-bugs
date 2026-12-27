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
  lift9:{name:'THE ELEVATOR',v:.7},hush9:{name:'GUARD, HALF ASLEEP',sprite:'guard',v:.6},recep9:{name:'RECEPTION',sprite:'ch09_recep',v:.8},murmur9:{name:'INSPECTOR MURMUR',sprite:'guard',v:.6},
  tess9:{name:'TESS, COAT CHECK',sprite:'ch09_tess',v:1.2},dj9:{name:'DJ SHH',sprite:'ch09_dj',v:.9},derek9:{name:'DEREK, LEGAL',sprite:'ch09_derek',v:.8},
  d91:{name:'PAYROLL',sprite:'woman3',v:1.1},d92:{name:'OFFICE SUPPLIES',sprite:'man3',v:.9},d93:{name:'FLOOR 39',sprite:'woman1',v:1},d94:{name:'GORDON',sprite:'guard',v:.7},d95:{name:'SOMEBODY\'S MOM',sprite:'old1',v:1.1},
  d96:{name:'NOBODY KNOWS',sprite:'man5',v:.9},d97:{name:'CATERING',sprite:'chef',v:1},d98:{name:'I.T.',sprite:'man4',v:.9},d99:{name:'THE BOARD',sprite:'old2',v:.8},d9a:{name:'HEALTH & SAFETY',sprite:'woman2',v:1.1},d9b:{name:'WINDOW CLEANER',sprite:'woman5',v:1.1},d9c:{name:'THE MAIL ROOM',sprite:'man1',v:.9},
  osbert9:{name:'OSBERT, FLOORS',sprite:'ch09_osbert',v:1.3},lull9:{name:'NIGHT MANAGER LULL',sprite:'ch09_lull',v:.6},polly9:{name:'POLLY, TEMP',sprite:'ch09_polly',v:1.2},
  pym9:{name:'DR. PELL',sprite:'ch09_pym',v:.9},low9:{name:'DR. LOW',sprite:'ch09_low',v:.65},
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
/** The lift, with its number beside the door, where you can read it */
defObj('ch09_lift',{w:2,h:2,doorX:0,size:[38,34],frames:4,fps:2,light:[{x:8,y:-12,r:24,c:'#e0f8ff',a:.8},{x:26,y:-24,r:16,c:'#ff90a0',a:.6}],art(p,o,s,f){const w=ramp('#dfe6f2'),r=ramp('#8c98b4');p.rect(1,1,36,33,w[2]);p.rect(1,1,36,2,w[4]);p.rect(1,1,1,33,w[4]);p.rect(35,1,2,33,w[1]);p.rect(3,4,20,30,'#2c3450');
  p.rect(5,6,8,28,r[3]);p.rect(13,6,8,28,r[2]);p.rect(5,6,1,28,r[4]);p.rect(12,6,1,28,r[0]);p.rect(20,6,1,28,r[1]);for(let j=0;j<12;j++)p.set(10-j*.3,10+j,r[4]);p.rect(5,6,16,1,'#ffffff');
  p.rect(25,5,10,9,'#1c1830');const D={G:[3,4,5,5,3],0:[7,5,5,5,7],1:[2,6,2,2,7],2:[7,1,7,4,7],3:[7,1,3,1,7],4:[5,5,7,1,1],7:[7,1,2,2,2],9:[7,5,7,1,7]},n=String(o.floor||'40');[...n].forEach((c,k)=>(D[c]||D[0]).forEach((b,j)=>{for(let i=0;i<3;i++)if(b>>(2-i)&1)p.set((n.length>1?26:28)+k*4+i,7+j,'#ff6888');}));
  p.rect(26,17,8,11,'#2c3450');p.ell(30,20,1.6,1.6,f&1?'#70ffd8':'#40a8a0');p.ell(30,25,1.6,1.6,'#8898b4');p.outline();}});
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
defObj('ch09_dent',{w:3,h:3,flat:true,solid:false,size:[50,50],art(p){for(let y=1;y<49;y++)for(let x=1;x<49;x++){const e=Math.min(x,y,49-x,49-y);if(e<3&&(x+y)%2)continue;p.set(x,y,mixHex('#564c78','#c8a0c0',((x*7+y*13)%11<2?.3:.24)));}for(const[x,y]of[[4,4],[44,4],[4,44],[44,44]]){p.rect(x-1,y-1,5,5,'#3c3460');p.rect(x,y,3,3,'#302850');p.rect(x-1,y+4,5,1,'#8878a8');}}});
/** The bed. o.who: somebody is finally using it */
defObj('ch09_bed',{w:3,h:3,frames:2,fps:1,size:[60,78],art(p,o,s,f){const w=ramp('#7c4c44'),d=ramp('#c8506c'),q=ramp('#f0e8f0'),y=o.who&&f?1:0;p.ell(30,75,28,3,C9SH);
  p.rect(5,10,4,62,w[1]);p.rect(51,10,4,62,w[1]);p.grect(3,14,54,20,w);p.curve(3,16,30,0,57,16,w[4],3);p.poly([[6,16],[30,7],[54,16]],w[2]);p.ball(30,14,4,3,ramp('#e8b850'));
  p.rect(6,30,48,40,q[2]);p.ball(20,34,11,6,q);p.ball(41,34,11,6,q);
  if(o.who){p.ball(21,33,7.4,6.4,ramp('#e8e4f0'));p.ell(21,35.5,4.8,4.2,'#f0c8b0');p.rect(17,36,3,1,'#604058');p.rect(22,36,3,1,'#604058');p.rect(20,38+(f?0:0),2,1,'#a85868');p.poly([[14,31],[21,27],[28,31],[26,34],[21,31],[16,34]],'#f4f0f8');}
  p.grect(5,42-y,50,28+y,d);p.rect(5,42-y,50,5,q[3]);p.rect(5,46-y,50,1,q[0]);for(let j=0;j<3;j++)for(let i=0;i<5;i++){p.line(8+i*10,50+j*7,13+i*10,55+j*7,d[1]);p.line(13+i*10,50+j*7,8+i*10,55+j*7,d[3]);}p.rect(5,42-y,1,28,d[4]);
  p.rect(3,68,54,6,w[2]);p.rect(3,68,54,1,w[4]);p.rect(3,74,5,3,w[0]);p.rect(52,74,5,3,w[0]);p.ball(5,11,3,3,ramp('#e8b850'));p.ball(54,11,3,3,ramp('#e8b850'));
  if(o.tag){p.line(46,50,50,56,'#e0c890');p.rect(46,56,10,7,'#f8f0d8');p.rect(48,58,6,1,'#a05050');p.rect(48,60,4,1,'#a05050');}p.outline();
  if(o.who){const z=(x,yy,b)=>(b?['###','..#','.#.','#..','###']:['##','.#','##']).forEach((r,j)=>{for(let i=0;i<r.length;i++)if(r[i]==='#')p.set(x+i,yy+j,'#f8fcff');});z(30,24-f*2,false);z(35,16-f*2,true);}}});

/** The penthouse view: the whole city, in the rain. C9.dark (0..1) puts it out, street by street. */
const view9=lit=>C9.once('view'+lit,()=>pxCanvas(290,66,p=>{
  const sky=lit?['#100e34','#1c1650','#33246c','#5c3488','#98489a','#d0609c']:['#0c0c14','#12121c','#191924','#21212e','#2a2a38','#33333f'];
  for(let y=0;y<56;y++)for(let x=0;x<290;x++){const v=y/56*5.4+((x+y)%2?.26:0);p.set(x,y,sky[Math.min(5,v|0)]);}
  const M=lit?['#fff4d8','#f0d8b0','#6c4c90']:['#484852','#3c3c46','#20202c'];p.ell(226,15,11,11,M[2]);p.ell(226,15,8.6,8.6,M[0]);p.ell(223,13,2,1.6,M[1]);p.ell(228,18,2.6,2,M[1]);p.ell(229,11,1.2,1,M[1]);
  for(const[x,y,w]of[[40,14,26],[70,18,18],[120,9,22],[208,20,24],[250,12,20],[176,24,16]]){const c=lit?'#6c4c98':'#22222e';p.ell(x,y,w,1.6,c);p.ell(x+w*.3,y-2,w*.5,1.6,c);p.ell(x-w*.4,y+2,w*.5,1,lit?'#84589c':'#282834');}
  if(lit)for(let i=0;i<40;i++)p.set((i*67)%290,(i*23)%26,i%4?'#a898d8':'#ffffff');
  const W=lit?['#ffe080','#ff90c8','#80e8ff','#ffc060','#ffffff']:['#16161f'];
  const row=(seed,c,edge,lo,hi,step,p0,ww)=>{for(let x=-4,i=0;x<290;i++){const w=step+Math.floor(hash2(i,seed)*8),h=lo+hash2(i,seed+1)*(hi-lo),y=57-h;p.rect(x,y,w-1,h,c);p.rect(x,y,w-1,1,edge);p.rect(x,y,1,h,edge);const r=hash2(i,seed+2);if(r<.25){p.rect(x+w/2-1,y-5,1,5,c);if(lit)p.set(x+w/2-1,y-6,'#ff6078');}else if(r<.45)p.rect(x+3,y-3,w-7,3,c);else if(r<.6)p.poly([[x+1,y],[x+w/2-1,y-6],[x+w-3,y]],c);
    for(let b=2;b<h-3;b+=ww+2)for(let a=2;a<w-3;a+=ww+1)if(hash2(x+a,b,seed)<p0)p.rect(x+a,y+b,ww>2?2:1,ww>2?2:ww,W[Math.floor(hash2(a,b,x)*W.length*(hash2(i,seed+5)<.6?.3:1))]);x+=w;}};
  row(3,lit?'#4a3480':'#1c1c28',lit?'#5c4494':'#22222e',20,44,11,.16,1);row(17,lit?'#2c2160':'#14141e',lit?'#40307c':'#1a1a26',12,36,15,.4,2);row(41,lit?'#171238':'#0c0c14',lit?'#2c2458':'#13131c',5,20,19,.34,3);
  // signs, a big wheel, and one baker
  if(lit){p.rect(34,30,4,16,'#ff50b0');for(let i=0;i<4;i++)p.rect(35,32+i*4,2,2,'#ffe0f4');p.rect(108,38,17,6,'#28c8e8');p.rect(109,39,15,4,'#0c3850');for(let i=0;i<4;i++)p.rect(111+i*3.4,40,2,2,'#a0f8ff');p.rect(262,28,5,14,'#ffb030');for(let i=0;i<3;i++)p.rect(263,30+i*4,3,2,'#fff4c0');}
  const wc=lit?'#c878d8':'#22222c';for(let k=0;k<40;k++){const a=k/20*Math.PI;p.set(149+Math.cos(a)*13,38+Math.sin(a)*13,wc);if(k%5===0){p.line(149,38,149+Math.cos(a)*12,38+Math.sin(a)*12,lit?'#5c4488':'#1a1a24');p.rect(148+Math.cos(a)*13,37+Math.sin(a)*13,3,3,lit?['#ffe080','#80e8ff','#ff90c8'][(k/5)%3]:'#22222c');}}p.line(149,38,142,56,wc,1);p.line(149,38,156,56,wc,1);
  p.rect(182,44,20,13,lit?'#5c3440':'#101018');p.poly([[180,44],[192,37],[204,44]],lit?'#8c4c50':'#14141e');p.rect(196,35,3,6,lit?'#8c4c50':'#14141e');p.rect(185,47,9,6,lit?'#fff0b0':'#0c0c12');p.rect(189,47,1,6,lit?'#b07040':'#101018');p.rect(196,48,4,9,lit?'#ffc870':'#0c0c12');
  // the river
  for(let y=56;y<62;y++)for(let x=0;x<290;x++)p.set(x,y,lit?(hash2(x>>2,y,3)<.3?'#4c3884':'#241c58'):'#12121a');if(lit)for(let i=0;i<70;i++){const x=(i*37)%290,c=['#ffe080','#ff70b8','#70d8ff','#ffb060'][i%4];p.rect(x,56+(i%3),1+(i%3),1,c);p.rect(x+1,59+(i%2),1,1,c);}
  for(let k=0;k<5;k++)for(let y=0;y<60;y++){p.set(20+k*60-y*.4,y,'#ffffff1c');p.set(21+k*60-y*.4,y,'#ffffff1c');p.set(26+k*60-y*.4,y,'#ffffff12');}
  const r=ramp('#48506c');p.rect(0,0,290,2,r[1]);p.rect(0,61,290,5,r[2]);p.rect(0,61,290,1,r[4]);p.rect(0,65,290,1,r[0]);for(let x=0;x<290;x+=48){p.rect(x,2,2,59,r[2]);p.rect(x,2,1,59,r[4]);}p.rect(288,2,2,59,r[1]);
}));
defObj('ch09_view',{w:18,h:2,size:[290,66],light:[],art(){},draw(g,x,y,t){const X0=Math.round(x-1),Y0=Math.round(y-66);g.drawImage(view9(true),X0,Y0);if(C9.dark>0){const d=view9(false);for(let k=0;k<29;k++)if(hash2(k,5)<C9.dark*1.02)g.drawImage(d,k*10,0,10,66,X0+k*10,Y0,10,66);}
  g.save();g.beginPath();g.rect(X0,Y0+2,290,59);g.clip();for(let i=0;i<54;i++){const sp=1.5+hash2(i,4)*2,yy=(hash2(i,5)*70+t*sp)%70-6,xx=hash2(i,3)*300-yy*.18;g.fillStyle=i%3?'rgba(190,210,255,.35)':'rgba(230,240,255,.6)';g.fillRect(X0+xx,Y0+yy,1,3+hash2(i,6)*5);}
  for(let i=0;i<26;i++){const dr=((t*(.05+hash2(i,8)*.12)+hash2(i,9)*70)%74);g.fillStyle='rgba(220,236,255,.7)';g.fillRect(X0+hash2(i,7)*288,Y0+dr,1,2);}g.restore();}});
/** The coat she was wearing. There is grass on it. */
defObj('ch09_coat',{w:1,h:1,size:[30,50],light:{x:8,y:-30,r:30,c:'#fff0c8',a:.8},art(p){const w=ramp('#6c4c5c'),c=ramp('#c89458');p.ell(15,47,11,2.4,C9SH);p.rect(6,43,18,4,w[1]);p.rect(6,43,18,1,w[4]);p.rect(14,6,2,38,w[2]);p.ball(15,5,3,3,w);
  p.poly([[8,12],[22,12],[25,22],[26,40],[4,40],[5,22]],c[2]);p.poly([[8,12],[13,12],[11,40],[4,40],[5,22]],c[3]);p.poly([[20,13],[22,12],[25,22],[26,40],[21,40]],c[1]);p.poly([[10,11],[15,17],[20,11],[21,15],[15,23],[9,15]],c[4]);p.rect(15,20,1,20,c[0]);p.rect(5,27,20,3,c[0]);p.rect(14,27,3,3,'#e8c868');for(const y of[23,33])p.set(17,y,'#503028');p.rect(4,39,22,1,c[0]);
  for(const[x,h]of[[8,4],[10,6],[12,3]])p.line(x,40,x-1,40-h,'#68b050');p.outline();}});

/** The Duchess: a floor polisher, a cleaner, and somewhere to sit. */
const duchess=(p,x,y,f)=>{const r=ramp('#d84c50'),c=ramp('#c8d0dc'),k=ramp('#38344c');p.ell(x+20,y+25,19,3,C9SH);p.ell(x+20,y+22,17,4,k[1]);p.ell(x+20,y+21,16,3,f?k[3]:k[2]);for(let i=0;i<8;i++)p.line(x+5+i*4+(f?1:0),y+23,x+4+i*4+(f?2:0),y+25,'#e8d8a0');
  p.ball(x+20,y+14,15,8,r);p.rect(x+6,y+15,28,2,'#f8e0a0');p.ell(x+20,y+8,10,3,c[2]);p.ell(x+20,y+7,9,2.4,c[4]);p.rect(x+29,y+11,4,3,'#fff8c0');p.rect(x+30,y+12,2,1,'#ffffff');};
defObj('ch09_duchess',{w:2,h:1,frames:2,fps:10,size:[44,46],light:{x:30,y:-12,r:26,c:'#fff0b0',a:.7},art(p,o,s,f){duchess(p,2,17,f);const m=ramp('#9ca4bc');p.line(7,32,4,8,m[2],2);p.line(4,8,12,5,m[3],2);p.rect(10,3,5,3,'#38344c');p.outline();}});
{ // headphones on anybody, dancing, and one very smooth ride
  const base=Chars.draw,ride=f=>C9.once('ride'+f,()=>pxCanvas(48,34,p=>{duchess(p,4,4,f);p.outline();})),band=C9.once('band',()=>pxCanvas(20,14,p=>{p.curve(3,9,10,-3,17,9,'#282040',2);p.curve(3,8,10,-3,17,8,'#5c5088',1);for(const x of[2,16]){p.ell(x+1,10,2,3,'#f860a0');p.ell(x+1,9,1,1.4,'#ffc0e0');}p.outline();}));
  const slip=(d,f)=>C9.once('slip'+d+f,()=>pxCanvas(24,14,p=>{const k=['#b8507c','#ff8cb8','#ffc4da'],one=(x,y,s)=>{p.ell(x,y,3.4,2.2,k[1]);p.rect(x-2,y-2,3,1,k[2]);p.rect(x-2,y+1,4,1,k[0]);
      if(d==='up'){p.rect(x-1,y-1,2,1,k[2]);return;}if(s){p.rect(x+s*2,y,1,1,'#40203c');p.line(x-s,y-2,x-s*3,y-5,k[2]);p.line(x,y-2,x-s*2,y-5,k[0]);p.set(x+s*4,y+1,'#fff');return;}
      p.line(x-2,y-2,x-3,y-4,k[2]);p.line(x+2,y-2,x+3,y-4,k[2]);p.set(x-1,y,'#40203c');p.set(x+1,y,'#40203c');p.set(x,y+1,'#fff');};
    const L=f===1?-1:0,R=f===2?-1:0;if(d==='left'||d==='right'){const s=d==='left'?-1:1;one(12+(f===2?3:-1)*s,9+R,s);one(12+(f===1?4:1)*s,10+L,s);}else{one(7,10+L*2);one(16,10+R*2);}p.outline();}));
  const SLIP=/^swat(lobby|disco|office|labs|top|roof)$/;
  Chars.draw=function(g,id,x,y,dir='down',fr=0,o={}){const m=typeof id==='string'&&/^ch09:(\w+?)(?:-(\w+))?$/.exec(id);if(!m){const r=base.call(Chars,g,id,x,y,dir,fr,o);if(o.ent&&o.ent===World.player&&flag('c9_slip')&&!flag('c9_done')&&World.map&&(SLIP.test(World.map.id)||World.map.id==='mushicity'))g.drawImage(slip(dir,fr),Math.round((x-12)*2)/2,Math.round((y-12)*2)/2);return r;}const t=o.t||0,e=o.ent||{};
    if(m[1]==='ride'){const s=dir==='left'?-1:1,j=(t>>2)&1;base.call(Chars,g,'ch09_osbert',x-s*12,y-10+j,dir==='left'?'left':'right',0,{t});g.drawImage(ride((t>>2)&1),Math.round(x-24),Math.round(y-27));base.call(Chars,g,'player',x+s*3,y-12+j,dir,0,Object.assign({},o,{t}));e.tall=14;return;}
    let d=dir,yy=y;if(e.def&&e.def.dance&&!C9.freeze){const b=Math.floor((t+(e.hx||0)*(flag('c9_phones')?0:9))/20),k=((t+(e.hx||0)*(flag('c9_phones')?0:9))%20)/20;d=['left','down','right','down'][(b+(e.hx||0))%4];yy=y-Math.abs(Math.sin(k*Math.PI))*3;}
    base.call(Chars,g,m[2],x,yy,d,0,o);const h=C9.headTop&&C9.headTop[m[2]]||23;g.drawImage(band,Math.round(x-10),Math.round((yy-h)*2)/2);};
}

// ═════════════ shhh ═════════════
// Walking is silent. Holding the run button is loud, and so are the tiles that
// sit a hair too high. Every noise near a sleeper wakes them a little; every
// quiet step lets them drift off again. Being caught costs one walk back to
// the last door, and each time it happens they sleep a little deeper.
const held9=()=>!!(Input.down.run||Input.down.b);
const HUSH=['swatlobby','swatoffice','swatlabs'],slip9=()=>!!flag('c9_slip'),deep9=()=>(G.map==='swatlabs'&&flag('c9_jar_cricket'))||!!flag('winksAsleep');
const sleepers9=()=>World.objs.filter(o=>o.type==='sleeping_guard_chair');
function near9(x,y,r=6.5){let b=null,d=r;for(const o of sleepers9()){const k=Math.hypot(o.x-x,o.y-y);if(k<d){d=k;b=o;}}return b;}
function noise9(x,y,n,r){if(slip9()){n*=.4;r*=.7;}C9.rings.push({x:x*TS+8,y:y*TS+10,r,t:0});if(deep9())return;const g=near9(x,y);if(!g)return;C9.v+=n*[1,1,.7,.5,.34][Math.min(4,C9.tries[G.map]||0)];C9.who=g;}
function step9(x,y){if(Script.running)return;const b=World.objs.find(o=>o.type==='squeaky_board'&&o.x===x&&o.y===y),run=World.player.run;
  if(b){Sfx('squeak');b.hurt=true;C9.jig=[b,8];noise9(x,y,.36,34);}if(run&&slip9())World.parts.push({k:'puff',x:x*TS+8,y:y*TS+14,t:0,life:14});else if(run){C9.ran=1;Sfx('step');noise9(x,y,.17,24);}if(!b&&(!run||slip9()))C9.v=Math.max(0,C9.v-.13);}
function update9(){const p=World.player;if(!p)return;if(C9.map!==World.map.id){C9.map=World.map.id;C9.door=[p.x,p.y,p.dir];C9.v=0;C9.rings=[];C9.bang=null;}
  if(G.sprite==='ch09:ride'&&!Script.running)S.playAs(null);
  if(C9.jig&&--C9.jig[1]<=0){C9.jig[0].hurt=false;C9.jig=null;}
  C9.v=Math.max(0,C9.v-.0016);for(const r of C9.rings)r.t++;C9.rings=C9.rings.filter(r=>r.t<26);if(C9.v>=1&&!Script.running&&Scenes.top.name==='world'){C9.v=0;World.path=null;Script.run(caught9);}}
const door9=(x,y,d)=>{C9.map=World.map.id;C9.door=[x,y,d];};
const WOKE=[['(Excuse me. It is *after nine*.)','(Visitors must be *asleep*.)'],['(Were you *running?* In *shoes?*)'],['(I was having such a nice dream. There was a *horse*.)'],['(Back to the door, please. On your *toes*.)'],['(Mom?)','(...You\'re not Mom.)'],['(Halt! Who goes... who goes... Sorry. I forgot how it *ends*.)'],['(I\'m going to have to *report* this. In the morning. If I remember.)']];
/** The third time they catch you, one of them decides you must be Gordon. From then on your feet are clouds. */
async function gordon9(s){
  const p=World.player,g=C9.who,at=g?[g.x,g.y]:[p.x,p.y+3],near=[[1,0],[-1,0],[0,1],[0,-1]].map(d=>[p.x+d[0],p.y+d[1]]).filter(q=>World.free(q[0],q[1]))[0]||[p.x,p.y+1];
  s.bars(true);C9.bang=null;s.music(null);await s.wait(20);await s.say('hush9','(*Gordon?*)');await s.wait(50);await s.say('hush9',['(Gordon. I can *hear* you, Gordon.)','(What have we said about *shoes?*)']);
  // he gets up and does it all with his eyes shut
  World.objs=World.objs.filter(o=>o!==g);World.objs.push({type:'chair',def:OBJ.chair,x:at[0],y:at[1],o:{},w:1,h:1,seed:1});
  const e=s.spawn({id:'gor9',sprite:'guard',x:at[0],y:at[1],dir:'down',solid:false})||World.ent('gor9');await s.emote('gor9','zzz',50);
  await s.walk('gor9',near,{speed:16,ghost:true});const n=World.ent('gor9'),d=Math.abs(n.x-p.x)>Math.abs(n.y-p.y)?(n.x>p.x?['left','right']:['right','left']):(n.y>p.y?['up','down']:['down','up']);s.face('gor9',d[0]);s.face('player',d[1]);await s.wait(30);
  await s.read('His eyes are shut. He takes a pair of *slippers* out of his jacket, and kneels down.');await s.fadeOut(10,'#0c0c20');s.sfx('squeak',{v:.5});await s.wait(20);s.sfx('squeak',{v:.5});setFlag('c9_slip');s.face('player','down');await s.wait(20);await s.fadeIn(12);
  s.sfx('pop');await s.jump('player');s.burst('player','puff',8,{c:'#ffc8dc'});await s.wait(50);
  await s.read(['They\'re pink. They\'ve got *ears*. There\'s a name sewn inside, in blue thread.','*GORDON.*']);
  await s.say('hush9',['(There. Now you can run around all you *like*.)','(Night, Gordon.)']);await s.walk('gor9',at,{speed:18,ghost:true});s.despawn('gor9');s.refresh();await s.wait(20);
  s.mapMusic();s.bars(false);s.toast('Gordon\'s slippers: running is silent in here now',{life:260,color:'#a04c78'});
}
const GORDON=['(Oh. It\'s only *Gordon*.)','(Evening, Gordon.)','(Is it *four* already, Gordon?)'];
async function caught9(s){const id=G.map,n=(flag('c9_woke')||0)+1;setFlag('c9_woke',n);C9.tries[id]=(C9.tries[id]||0)+1;C9.bang=C9.who;s.sfx('spot');await s.wait(36);
  if(slip9()){await s.say('hush9',GORDON[n%GORDON.length]);C9.bang=null;return;}
  if(n>=3){await gordon9(s);return;}
  const ran=held9()||C9.ran;await s.say('hush9',WOKE[(n-1+id.length)%WOKE.length]);if(n===2)await s.say('hush9',ran?'(And don\'t *run*. Running is *loud*.)':'(And step around the loose bits of floor. They *squeak*.)');C9.bang=null;
  await s.fadeOut(12,'#0c0c20','iris');const d=C9.door||World.map.start;s.place('player',d[0],d[1],d[2]||'up');await s.wait(16);await s.fadeIn(12,'iris');
  if(n===1)await s.read('He walks you back to the door. He is asleep again before he sits down.');else if(n===2)s.toast(ran?'Let go of the run button in here':'The loose tiles stick up a little',{life:200});}
function draw9(X,cx,cy,t){
  for(const r of C9.rings){const k=r.t/26;X.globalAlpha=(1-k)*.8;X.strokeStyle='#fff4c0';X.lineWidth=1.5;X.beginPath();X.ellipse(r.x,r.y,4+r.r*k,2+r.r*k*.62,0,0,7);X.stroke();}X.globalAlpha=1;
  const g=C9.bang||(C9.v>.2&&C9.who);if(!g)return;const x=g.x*TS+8,y=g.y*TS-24;drawBubble(X,x,y,C9.bang?'!':C9.v>.66?'?':'...',t);
  if(!C9.bang){for(let i=0;i<3;i++){X.fillStyle='#1c2030';X.fillRect(x-8+i*6,y+4,5,4);X.fillStyle=C9.v>i/3+.02?['#90e070','#f8d048','#f86060'][i]:'#58607c';X.fillRect(x-7+i*6,y+5,3,2);}}
}
const quiet9=id=>Object.defineProperty(MAPS[id],'norun',{get:()=>!slip9()&&!held9(),configurable:true,enumerable:true});
const bd=(x,y,f)=>['squeaky_board',x,y,Object.assign({seed:(x*3+y)%2},f?{if:f}:{})];
const sg=(x,y,text,o)=>['sleeping_guard_chair',x,y,Object.assign({text,label:'Look'},o)];
const post9=(x,y,seed,text)=>['poster_quiet',x,y,{seed,text}];

/** The two big fights remember how often you've lost, even if you go away and come back. */
const kept9=(k,b)=>Object.defineProperty(b,'tries',{enumerable:true,configurable:true,get(){const n=flag(k)||0;setFlag(k,n+1);return n;}});

/** An elevator that whispers. `first` is said once, in the dark, on the way. */
const lift9=(to,at,mark,first,o={})=>Object.assign({to,at,dir:'down',run:async s=>{s.sfx('door');await s.fadeOut(14);await s.wait(16);if(!flag(mark)){s.music(null);await s.wait(20);await first(s);setFlag(mark);}s.sfx('ding');await s.wait(14);await s.warp(to,at,'down');}},o);

/** The swarm spreads out behind you, for the big entrances. */
function fan9(){const p=World.player,sw=(World.tail||[]).filter(f=>/^swarm/.test(f.id)),O=[];for(let j=1;j<5;j++)for(const i of[0,-1,1,-2,2,-3,3])O.push([i,j]);let n=0;for(const f of sw){while(n<O.length&&!(World.inside(p.x+O[n][0],p.y+O[n][1])&&World.ground(p.x+O[n][0],p.y+O[n][1])&&!World.block.has((p.x+O[n][0])+','+(p.y+O[n][1]))))n++;if(n>=O.length)return;f.fx=f.x;f.fy=f.y;f.px=f.x*TS;f.py=f.y*TS;f.x=p.x+O[n][0];f.y=p.y+O[n][1];n++;f.step=0;f.dur=26;f.moving=true;f.dir=f.x>p.x?'left':'right';}}

// ═════════════ where the battles happen ═════════════
/** Her penthouse, at night: the whole city, one lamp, a very good carpet, and the place where a bed was. */
const pent9=()=>C9.once('pent',()=>pxCanvas(256,160,p=>{ // 8 spare pixels all round for shakes
  const v=view9(true).getContext('2d').getImageData(17,0,256,66).data;
  for(let y=0;y<66;y++)for(let x=0;x<256;x++){const i=(y*256+x)*4;if(v[i+3])p.set(x,y+20,'#'+[v[i],v[i+1],v[i+2]].map(q=>q.toString(16).padStart(2,'0')).join(''));}
  p.rect(0,0,256,20,'#241a40');p.rect(0,17,256,3,'#4c3c74');p.rect(0,17,256,1,'#7460a4');for(let x=20;x<256;x+=54){p.rect(x-9,9,18,3,'#fff0c8');p.rect(x-9,12,18,1,'#c89c70');}
  const F=['#3a2c60','#443470','#50407e','#5c4a8c'];for(let y=84;y<160;y++){const d=(y-84)/76,s=9+d*30,k=Math.floor(Math.pow(d,.6)*7);for(let x=0;x<256;x++){const u=Math.floor((x-128)/s+100.5);p.set(x,y,F[((u+k)&1)+(d>.35?1:0)+(d>.75&&(x+y)%2?1:0)]);}}
  p.rect(0,84,256,2,'#6c589c');p.rect(0,86,256,2,'#2c2050');
  // the clean bit of carpet, with four dents in it
  p.poly([[22,92],[74,92],[62,112],[2,112]],'#8474ac');p.poly([[24,93],[73,93],[61,111],[5,111]],'#9484bc');for(const[x,y]of[[27,95],[70,95],[59,109],[9,109]])p.ell(x,y,2.4,1.2,'#4c3c74');
  // two rugs to fight on
  const rug=(x,y,a,b)=>{p.ell(x,y+3,a+2,b+1,'#241840');p.ell(x,y+1,a+1,b,'#d8a848');p.ell(x,y,a-1,b-1.4,'#7c2c50');p.ell(x,y,a-5,b-3,'#94385c');p.ell(x,y,a*.62,b*.6,'#a8486a');p.ell(x,y,a*.56,b*.5,'#94385c');};rug(184,97,56,12);rug(71,156,78,18);
  // the desk, the lamp, the clock that is always right
  p.rect(212,66,44,24,'#2c3860');p.rect(209,63,47,5,'#485c90');p.rect(209,63,47,1,'#7c94c8');p.rect(216,72,16,8,'#38487c');p.rect(236,72,16,8,'#38487c');p.rect(222,75,4,2,'#d8a848');p.rect(242,75,4,2,'#d8a848');
  p.rect(230,54,20,9,'#1c1430');const D=[[5,5,7,1,1],[0],[7,5,5,5,7],[7,5,5,5,7]];D.forEach((c,k)=>k===1?(p.set(238,57,'#ff6888'),p.set(238,59,'#ff6888')):c.forEach((b,j)=>{for(let i=0;i<3;i++)if(b>>(2-i)&1)p.set([233,0,241,245][k]+i,56+j,'#ff6888');}));
  p.rect(219,46,2,17,'#c89c50');p.poly([[214,36],[226,36],[230,47],[210,47]],'#ffe8a8');p.poly([[214,36],[218,36],[214,47],[210,47]],'#fffadc');
  // the coat
  p.rect(97,58,1,30,'#6c4c5c');p.rect(91,87,13,2,'#6c4c5c');p.poly([[92,60],[103,60],[106,82],[89,82]],'#b07c48');p.poly([[92,60],[96,60],[94,82],[89,82]],'#c89458');p.rect(90,71,15,2,'#7c5030');p.ell(97,57,3,2,'#8c6474');
}));
/** Floor 13: a disco with no noise in it. The back row is dancing to something else. */
const club9=f=>C9.once('club'+f,()=>pxCanvas(256,160,p=>{
  for(let y=0;y<86;y++)for(let x=0;x<256;x++)p.set(x,y,['#1c1038','#281650','#341c60'][Math.min(2,Math.floor(y/30+((x+y)%2?.3:0)))]);
  p.rect(0,14,256,2,'#4c2c80');for(let x=6;x<256;x+=40){p.rect(x,0,2,72,'#241448');p.rect(x+2,0,1,72,'#44287c');}
  // speakers, bars of light
  for(const x of[18,214]){p.rect(x,34,24,44,'#141024');p.rect(x,34,24,1,'#5c4c8c');p.ell(x+12,46,7,7,'#2c2448');p.ell(x+12,46,3,3,'#6c5ca0');p.ell(x+12,65,9,9,'#2c2448');p.ell(x+12,65,4,4,'#6c5ca0');}
  for(let i=0;i<22;i++){const h=5+Math.floor(hash2(i,f,2)*24);for(let j=0;j<h;j+=3)p.rect(72+i*5,72-j,4,2,j>20?'#ff60a8':j>11?'#ffd060':'#50e0d0');}
  // the back row
  for(let i=0;i<9;i++){const x=54+i*18,b=((i+f)%2)*2,c=['#14092c','#1a0c38'][i%2];p.ell(x,64-b,5,5,c);p.rect(x-5,68-b,11,16,c);p.line(x-5,71-b,x-9,(i+f)%3?66-b:58-b,c,2);p.line(x+5,71-b,x+9,(i+f)%3?58-b:66-b,c,2);p.rect(x-6,62-b,2,5,'#ff80c0');p.rect(x+5,62-b,2,5,'#ff80c0');p.curve(x-5,62-b,x,56-b,x+5,62-b,'#ff80c0');}
  p.rect(0,84,256,2,'#6c40a8');
  const C=['#5c2c90','#7c3098','#a83c98','#3c4cb0','#3490b0','#50a070','#a89040'];for(let y=86;y<160;y++){const d=(y-86)/74,q=12+d*34,k=Math.floor(Math.pow(d,.62)*6);for(let x=0;x<256;x++){const w=(x-128)/q+50,u=Math.floor(w),e=w-u<1.4/q||Math.floor(Math.pow(Math.max(0,d-1/74),.62)*6)!==k;const h=hash2(u,k,f+4);p.set(x,y,e?'#1c1038':h<.42?C[Math.floor(h/.42*7)]:h<.7?'#3c2474':'#30205c');}}
  for(const[x,y,a,b]of[[184,97,56,12],[71,156,78,18]]){p.ell(x,y+4,a+1,b,'#180c30');p.ell(x,y+1,a,b,'#ff70b8');p.ell(x,y,a,b-1,'#48308c');p.ell(x,y-1,a-4,b-3,'#5c40a4');p.ell(x,y-1,a*.6,b*.5,'#6c50b8');}
}));
/** What the sign on the wall says, floor by floor */
const G9={F:[7,4,6,4,4],L:[4,4,4,4,7],O:[7,5,5,5,7],R:[6,5,6,5,5],B:[6,5,6,5,6],Y:[5,5,2,2,2],2:[7,1,7,4,7],7:[7,1,2,2,2],' ':[0,0,0,0,0]};
{const was=Backdrop.draw;Backdrop.draw=function(X,name,t){
  if(name==='ch09_pent'){X.drawImage(pent9(),-16,-16,512,320);const g=X.createRadialGradient(440,90,4,440,90,150);g.addColorStop(0,'rgba(255,220,150,.42)');g.addColorStop(1,'rgba(255,200,140,0)');X.fillStyle=g;X.fillRect(280,0,216,250);
    for(let i=0;i<64;i++){const sp=3+hash2(i,4)*4,y=(hash2(i,5)*130+t*sp)%130+24,x=hash2(i,3)*510-10-y*.18;X.fillStyle=i%3?'rgba(190,210,255,.34)':'rgba(230,240,255,.6)';X.fillRect(Math.round(x/2)*2,Math.round(y/2)*2,2,Math.min(152-y,6+hash2(i,6)*10));}return;}
  if(name==='ch09_club'){X.drawImage(club9(Math.floor(t/16)%6),-16,-16,512,320);X.save();X.globalCompositeOperation='lighter';for(let i=0;i<5;i++){const a=1.57+Math.sin(t*.013+i*1.7)*.7,x=60+i*90;X.fillStyle=['rgba(255,90,180,.13)','rgba(90,220,255,.12)','rgba(255,220,90,.10)'][i%3];X.beginPath();X.moveTo(x-4,0);X.lineTo(x+4,0);X.lineTo(x+Math.cos(a-.12)*330,Math.sin(a-.12)*330);X.lineTo(x+Math.cos(a+.12)*330,Math.sin(a+.12)*330);X.fill();}for(let i=0;i<26;i++){X.fillStyle='rgba(255,240,255,.4)';X.fillRect(((hash2(i,2)*520+t*.9)%520-20)&~1,(30+hash2(i,6)*250)&~1,6,2);}X.restore();return;}
  if(name!=='ch09_lobby'&&name!=='ch09_27')return was.apply(this,arguments);
  was.call(this,X,'tower',t);X.fillStyle='#f4f8fa';X.fillRect(56,100,152,26);const w=name==='ch09_lobby'?'LOBBY':'FLOOR 27';let x=132-w.length*8;X.fillStyle='#8c98b0';for(const c of w){G9[c].forEach((b,j)=>{for(let i=0;i<3;i++)if(b>>(2-i)&1)X.fillRect(x+i*4,102+j*4,4,4);});x+=16;}
};}

// ═════════════ the way up ═════════════
const JARS=[['cricket',9,3,'FIELD CRICKET. *Charge: singing after nine.*'],['orchid',9,17,'ORCHID MANTIS. *Charge: loitering in a flower.*'],['cicada',16,6,'CICADA. *Charge: do not open until 17 years.*'],['honeybee',25,6,'HONEYBEE. *Charge: humming. Repeat offender.*'],['watchbeetle',16,18,'DEATHWATCH BEETLE. *Charge: tapping. Nobody told it to stop, so it didn\'t.*'],['dragonfly',25,18,'GREEN DARNER. *Charge: too big for the jar. We got a bigger jar. Still too big.*']];
const nJars=()=>JARS.filter(j=>flag('c9_jar_'+j[0])).length;
const nextJar=()=>{if(nJars()>=2&&!flag('beat_pym9'))return[12,7];const j=JARS.find(j=>!flag('c9_jar_'+j[0]));return j?[j[1],j[2]+1]:[20,9];};
defQuest('c9',{map:'mushicity',at:[50,18],text:'Talk to ENG at the SWATCO door'});
defQuest('c9_lobby',{map:'swatlobby',at:[9,2],text:'Tiptoe to the elevator'});
defQuest('c9_up',{map:'swatdisco',at:()=>flag('c9_phones')?[8,3]:[4,4],text:'Take the elevator to floor 39'});
defQuest('c9_disco',{map:'swatdisco',at:()=>flag('c9_phones')?[8,3]:[4,4],text:()=>flag('c9_phones')?'Get a stamp from DJ SHH':'Find out why floor 13 is awake'});
defQuest('c9_office',{map:'swatoffice',at:()=>flag('c9_ride')?[28,2]:[7,9],text:()=>flag('c9_ride')?'The elevator is behind Mr. Lull':'Get past the hall of squeaky boards'});
defQuest('c9_file',{map:'swatoffice',at:[14,2],text:'Get your file: drawer W, the archive'});
defQuest('c9_form',{map:'swatoffice',at:[28,2],text:'Take your file to Mr. Lull'});
defQuest('c9_jars',{map:'swatlabs',at:nextJar,text:()=>`Open the big jars: ${nJars()} of 6`});
defQuest('c9_lever',{map:'swatlabs',at:()=>flag('beat_low9')?[20,9]:[20,11],text:'Pull the red lever to free the rest'});
defQuest('c9_bay',{map:'swatlabs',at:[31,11],text:'Go east to the loading bay elevator'});
defQuest('c9_winks',{map:'swattop',at:()=>flag('c9_beat')?[10,10]:[12,5],text:'Get your pillbug back, on floor 40'});
defQuest('c9_roof',{map:'swatroof',at:[13,11],text:'Tiptoe up the stairs to the roof'});

// ═════════════ the forecourt: every door is a toaster ═════════════
extendMap('mushicity',{npcs:[
  {id:'eng9',x:50,y:18,dir:'up',if:()=>G.quest==='c9'&&!flag('c9_open'),talk:s=>toastDoor(s)},{id:'eng9',x:52,y:18,dir:'left',if:()=>flag('c9_open')&&/^c9(_lobby)?$/.test(G.quest),talk:s=>toastDoor(s)},
  {id:'cmd9',x:49,y:21,dir:'up',if:()=>/^c9(_lobby)?$/.test(G.quest),talk:s=>s.say('cmd9',['I have filled out a form for a *missing* crew member. Name: *unknown*. Height: *half an inch*. Reason: *stolen*.',flag('c9_open')?'The tower door is *open*. Go in and find him. I will guard the sidewalk.':'Our repair person is at the tower *door*, just north of here. Go help.'])},
  {id:'felix9',x:53,y:19,dir:'left',if:()=>/^c9(_lobby)?$/.test(G.quest),talk:s=>s.say('felix9',['It\'s after nine. They\'ll all be *asleep* by now. It\'s in their contracts.',flag('c9_open')?'In you go! The elevator\'s at the *far end* of the lobby. I took a tour once. I said "wow", and they threw me out.':'That door has no handle. But your repair friend is looking at it. Go *see!*'])},
  {id:'nav9',x:47,y:21,dir:'up',if:()=>/^c9(_lobby)?$/.test(G.quest),talk:s=>s.say('nav9',['I have parked across *two* spaces. That is how a getaway looks. I looked it up.',flag('c9_open')?'The door is open. Go in. I will keep the engine *warm*.':'The tower door is just north of us. The repair person needs you there.'])},
],enter:{if:'noTravel',run:async()=>{setFlag('noTravel',false);}}});
async function toastDoor(s){
  if(flag('c9_open')){await s.say('eng9','The door stays open until it is *cold*. Go in. The elevator is at the far end, past the statue.');return;}
  s.bars(true);if(World.player.x!==50||World.player.y!==19)await s.walk('player',[50,19]);s.face('player','up');s.face('eng9','player');
  await s.say('eng9',['I have looked inside this door. There is a *spring*, a *lever*, and a man who is asleep.','It is a *toaster*.']);
  const c=await s.choose('eng9','I am putting the lever down. How would you like it?',['Light','Medium','*Open*']);setFlag('c9_toast',c+1);
  await s.say('eng9',c===2?'That is not a *setting*. ...I will make it a setting.':c===1?'Sensible.':'That will only let in a *breeze*. I will do it twice.');
  s.sfx('lever');s.sfx('click');s.shake(2,8);await s.wait(24);
  await s.say('eng9',['Now nobody *look* at it.','They go slower if you look.']);
  s.face('eng9','down');await s.wait(14);s.face('felix9','down');await s.wait(10);s.face('cmd9','down');await s.wait(10);s.face('player','down');s.face('nav9','down');await s.wait(110);
  s.face('felix9','up');await s.wait(16);await s.say('eng9','*Felix.* You are looking at it.');s.face('felix9','down');await s.wait(70);
  s.sfx('ding');s.sfx('jar');s.shake(3,12);s.burst([50,17],'spark',18,{c:'#ffe8a0'});for(const w of['eng9','cmd9','felix9','nav9','player'])s.face(w,'up');await s.all(s.jump('eng9'),s.jump('felix9'));
  await s.read('The door is up! Two slices of toast land on the step. Nobody asks.');
  await s.give('picnic',2,{text:'You got 2× *PICNIC*! They are mostly toast.'});
  await s.say('cmd9','On his form, I wrote that he is "*crew*". So you have to bring him back, or I will have *lied*.');
  await s.say('felix9',['The bug jars are on floor *thirty-nine*. Take the elevator, at the far end of the lobby.','And *tiptoe*. I mean it. You could hear a *moth* cough in there.']);
  await s.walk('eng9','r2',{ghost:true});s.face('eng9','left');setFlag('c9_open');s.refresh();s.bars(false);await s.wait(20);await s.chapter(9,'FORTY WINKS');await s.quest('c9_lobby');
}

// ═════════════ the lobby ═════════════
defMap('swatlobby',{
  name:'SWATCO TOWER, GROUND FLOOR',theme:'ch09_lobby',bg:'tower',music:'sneaking',light:'#7884cc',lantern:52,start:[11,24],startDir:'up',gates:{door:[11,24],lift:[9,3]},
  /*ROWS swatlobby*/rows:[
    '########################',
    '########################',
    '#""""""""cccccc""""""""#',
    '#"_______cccccc_______"#',
    '#"_______cccccc_______"#',
    '#"_______cccccc_______"#',
    '#"_______cccccc_______"#',
    '#""""""""cccccc""""""""#',
    '##########_cc_##########',
    '##########_cc_##########',
    '#""""""""""""""""""""""#',
    '#"____________________"#',
    '#"_____""""""""""_____"#',
    '#"_____"~~~~~~~~"_____"#',
    '#"_____"~~~~~~~~"_____"#',
    '#"_____"~~~~~~~~"_____"#',
    '#"_____"~~~~~~~~"_____"#',
    '#"_____"~~~~~~~~"_____"#',
    '#"_____"~~~~~~~~"_____"#',
    '#"_____""""""""""_____"#',
    '#"____________________"#',
    '#"_________cc_________"#',
    '#"_________cc_________"#',
    '#"_________cc_________"#',
    '#"_________cc_________"#',
    '#""""""""""cc""""""""""#',
    '###########cc###########',
  ],/*END*/
  objects:[
    ['ch09_lift',9,0,{floor:'G',door:lift9('swatdisco','lift','c9_l13',liftUp1,{need:'c9_lift',no:s=>murmurTalk(s)})}],
    ['ch09_lift',13,0,{floor:'G',text:['*OUT OF ORDER.*','Underneath, smaller: *(Sorry. It dinged.)*']}],
    ['ch09_jigsaw',11,4,{label:'Look',talk:async s=>jigsaw(s)}],
    ['ch09_hush',10,15,{}],['ch09_plaque',8,20,{label:'Read',text:['A giant marble person, with a finger to their lips.','The plaque says *"OUR FOUNDER\'S FIRST WORDS"*.']}],
    ['desk_reception',10,20,{swat:true}],
    post9(4,1,0),post9(18,1,1),post9(3,9,2,['*REST.*','*"A rested worker is a quiet worker. A quiet worker is a rested worker." Page 1 of 1.*']),post9(20,9,0,['*SHH.*','Someone has written *"make me"* underneath, in very small, very quiet handwriting.']),
    ['clock_wall',7,9,{text:'Nine fifteen. Somebody took the *tick* out of this clock.'}],
    ['lamp_floor',1,10],['lamp_floor',22,10],['lamp_floor',1,2],['lamp_floor',22,2],['plant_corp',7,2],['plant_corp',16,2],['plant_corp',9,25],['plant_corp',14,25],['plant_corp',1,18],['plant_corp',22,18],
    ['sofa_corp',3,22],['sofa_corp',6,22,{color:'#48587c'}],['sofa_corp',16,22],['sofa_corp',19,22],['vending_coffee',1,24,{text:['*SWATCO DECAF.* There is a button for sugar, and a button for *less*.','Neither of them clicks.']}],['vending',22,24,{text:'Every snack is *soft*. Bananas. Marshmallows. A bowl of cold soup.'}],
    ['velvet_rope',2,6],['velvet_rope',19,6],['statue_beetle',3,3,{text:'A beetle in bronze. The label has been changed from *"THE WORKER"* to *"PEST, LARGE"*.'}],['telescope',19,4,{text:'It\'s pointed at a noisy party, three blocks away.'}],
    sg(3,14,['He\'s asleep. His badge says *ALERT*.','(...four sugars...)']),sg(20,15,['He is asleep with his eyes open. You wave. *Nothing*.','That\'s training.'],{color:'#4c6cb0',skin:'#a86c48'}),sg(8,10,['She\'s asleep. On her clipboard: *"9 p.m. to 7 a.m. All quiet."*','She filled it out *before* her shift.'],{skin:'#e0a878'}),
    bd(5,13),bd(6,14),bd(4,15),bd(5,16),bd(2,12),bd(3,18),bd(6,18),bd(5,11),bd(18,13),bd(17,14),bd(19,16),bd(18,17),bd(21,13),bd(17,11),bd(19,12),
    bd(10,10),bd(11,10),bd(13,9),bd(10,8),bd(11,8),
    ['pickup',2,15,{item:{id:'coffee',n:2,flag:'c9_it1'},if:'!c9_it1'}],['pickup',22,13,{item:{id:'nectar',n:2,flag:'c9_it2'},if:'!c9_it2'}],
  ],
  npcs:[
    {id:'murmur9',x:9,y:2,dir:'down',if:'!c9_lift',talk:s=>murmurTalk(s)},
    {id:'murmur9',x:11,y:3,dir:'down',noturn:true,if:()=>flag('c9_lift')&&!flag('winksAsleep'),talk:s=>murmurTalk(s)},
    {id:'recep9',x:11,y:19,dir:'down',noturn:true,talk:async s=>{if(!flag('c9_recep')){await s.say('recep9',['Zzz... SWATCO, a quieter tomorrow, how may I... zzz... *direct* your...','...elevator\'s straight back... all the way north... the *left* one... zzz.']);setFlag('c9_recep');}else await s.say('recep9',G.quest==='c9_lobby'?'...straight back... the *left* elevator... please hold... *zzz*.':'...please hold... *zzz*.');}},
  ],
  exits:[{x:11,y:26,w:2,h:1,to:'mushicity',at:'tower',dir:'down',fixed:true}],
  update:update9,onStep:step9,drawOver(X,cx,cy,t){draw9(X,cx,cy,t);if(t%200<130&&!flag('gameDone'))drawBubble(X,11*TS+8,19*TS-20,'zzz',t);},
  lights(glow){glow(12*TS,23*TS,70,'#b0c4f0',.6);glow(9*TS+8,2*TS,40,'#e0f0ff',.8);},
  onEnter:async s=>{
    if(!flag('gameDone'))setFlag('noTravel');s.rest('swatlobby',11,24,'up');if(flag('c9_in'))return;
    s.bars(true);s.music(null);await s.walk('player','u1');await s.read('The door shuts behind you, in a *whisper*.');
    await s.pan(11,15,70);await s.wait(30);await s.pan(20,14,40);await s.wait(20);
    s.sfx('tick');s.burst([20,15],'spark',3,{c:'#f8d050'});await s.wait(40);await s.read('Somewhere, a pencil rolls off a clipboard.');C9.who=World.objs.find(o=>o.type==='sleeping_guard_chair'&&o.x===20);C9.bang=null;C9.v=.8;await s.wait(80);C9.v=0;
    await s.say('hush9','(...is that you, *Gordon?*)');await s.wait(50);await s.read('Nobody here is Gordon. He goes back to sleep.');
    await s.camBack(40);s.music('sneaking');
    await s.read(['A sign by the door: *NO RUNNING. NO SHOUTING. NO SHOES. NO EXCEPTIONS.*','You *tiptoe* in here. Holding the run button is *loud*'+', and so are the tiles that stick up.']);
    setFlag('c9_in');s.bars(false);door9(11,24,'up');
  },
});
quiet9('swatlobby');
async function murmurTalk(s){
  if(flag('c9_lift')){
    if(G.bag.ch09_piece)return jigsaw(s);
    if(G.quest==='c9_up'){await s.say('murmur9','(The elevator. Right there, next to me. Press *39*. I didn\'t see you.)');return;}
    await s.say('murmur9',flag('c9_fog')?L4('(It\'s *finished*. I don\'t know what to do with my hands.)','(Next, I might do a puzzle of *snow*.)'):L4('(There\'s a piece missing. There\'s *always* a piece missing.)','(I had a cup of tea on floor twenty-seven. If it\'s anywhere, it\'s there.)','(You didn\'t see me. I didn\'t see *you*. It\'s dark, and we\'re both very quiet.)'));return;}
  s.bars(true);const p=World.player;if(p.y!==3||p.x!==9)await s.walk('player',[9,4]);s.face('player','up');s.face('murmur9','down');s.rest('swatlobby',9,4,'up');
  if(!flag('c9_murmet')){
    await s.emote('murmur9','!');await s.say('murmur9',['(No.)','(No, no, no. Not *you*.)']);
    await s.say('murmur9',['(Do you know where they put me, after last time? The *night shift*. With the *elevator*.)','(It *dings*. On every floor. I complained. Nobody heard me. They were *asleep*.)']);
    const c=await s.choose('murmur9','(What do you *want?*)',['My pillbug','Is that a puzzle?','*DING.*']);
    await s.say('murmur9',c===0?['(The little gray one? Top floor. It *hummed*, all the way up.)','(It was so nice that we all had to sit down.)']:c===1?['(A thousand pieces. It\'s a picture of *fog*.)','(I\'ve done the edges.)']:'(Don\'t *you* start. I\'ve heard that ding four hundred times tonight.)');
    setFlag('c9_murmet');}
  await s.say('murmur9','(I have to stop you. We\'ll do it *nicely*. No stomping.)');s.bars(false);
  await s.battle({name:'INSPECTOR MURMUR',sprite:'guard',who:'murmur9',team:[['silverfish',37],['clothesmoth',37],['bedbug',38]],bg:'ch09_lobby',money:700,intro:'(Shhh. Begin.)',lose:'(...*ow*. Again.)',
    events:[{when:'start',once:true,do:async ui=>{await ui.say('murmur9','(Say their names *quietly*. They startle.)');}},{when:'faint',once:true,do:async ui=>{await ui.say('murmur9','(Down you go. *Gently*. No thumping.)');}}]});
  setFlag('c9_lift');s.bars(true);
  await s.say('murmur9','(I could shout. One shout, and forty floors of guards come running.)');await s.wait(70);await s.emote('murmur9','sweat');
  await s.say('murmur9',['(...I can\'t do it. I haven\'t shouted since *school*.)','(Go on. The elevator\'s right behind me. Press *39* for the jars.)','(And whatever it tells you, there is *no* floor thirteen.)']);
  await s.walk('murmur9',[11,3],{ghost:true});s.face('murmur9','down');s.refresh();s.bars(false);await s.quest('c9_up');
}
const L4=(...v)=>v[(C9.pick=(C9.pick||0)+1)%v.length];
ITEMS.ch09_piece={name:'PIECE OF FOG',kind:'key',icon:'scrap',desc:'A puzzle piece. It is gray. It could go *anywhere*.'};
async function jigsaw(s){
  if(flag('c9_fog')){await s.read('*FOG*, 1,000 pieces. Finished. It\'s very good. You can hardly see it.');return;}
  if(!G.bag.ch09_piece){await s.read(['A jigsaw puzzle of *fog*. One piece is missing, just right of the middle.',flag('c9_lift')?'He\'s trying not to look at the hole.':'There\'s a mug next to it. *WORLD\'S QUIETEST DAD*.']);return;}
  s.bars(true);await s.read('You hold out the piece of fog.');s.face('murmur9','player');await s.emote('murmur9','!',60);s.sfx('click');s.take('ch09_piece');setFlag('c9_fog');s.refresh();await s.wait(80);
  const j=World.objs.find(o=>o.type==='ch09_jigsaw');if(j)j.o=Object.assign({},j.o,{done:true});await s.wait(40);
  await s.say('murmur9','(Oh, *look* at it.)');await s.wait(70);await s.say('murmur9',['yes','(Sorry. Sorry! That slipped *out*.)']);await s.say('murmur9','(Take these. They were for *staying late*. I don\'t need to stay late now.)');await s.give('growjelly',1);s.bars(false);
}
async function liftUp1(s){
  await s.read('You press *39*.');await s.say('lift9','(Going up.)');await s.wait(40);await s.say('lift9','(Nice and quiet, huh?)');await s.wait(30);s.sfx('chime');await s.wait(20);
  await s.say('lift9',['(Ah.)','(Thirteen.)']);await s.read('There isn\'t a button for thirteen.');await s.say('lift9','(No. There *isn\'t*.)');
}

// ═════════════ floor 13 ═════════════
const dancer=(id,sp,x,y,o={})=>Object.assign({id,sprite:'ch09:h-'+sp,x,y,dir:'down',noturn:true,dance:true},o);
const deaf9=f=>async(s,e)=>{if(!flag('c9_phones')){await s.read(L4('They don\'t look up. Their feet go *shuff, shuff, shuff*. One hand points at the woman by the *headphones*.','You say hello. They point at their *headphones*, and then at the woman by the rack of them.'));return;}await f(s,e);};
defMap('swatdisco',{
  name:()=>flag('c9_phones')?'FLOOR 13, "STORAGE"':'FLOOR 13',theme:'ch09_disco',bg:'neon',music:()=>flag('c9_phones')?'neon':null,light:'#8474d0',lantern:40,start:[2,3],startDir:'down',gates:{lift:[2,3],up:[14,3]},norun:false,
  /*ROWS swatdisco*/rows:[
    '##################',
    '##################',
    '#________________#',
    '#________________#',
    '#________________#',
    '#________________#',
    '#___""""""""""___#',
    '#___""""""""""___#',
    '#___""""""""""___#',
    '#___""""""""""___#',
    '#___""""""""""___#',
    '#___""""""""""___#',
    '#________________#',
    '#________________#',
    '##################',
  ],/*END*/
  objects:[
    ['ch09_lift',2,0,{floor:'13',door:lift9('swatlobby','lift','c9_l13d',async s=>{await s.say('lift9','(Ground floor. Watch your *step*. There isn\'t one, but watch it.)');})}],
    ['ch09_lift',14,0,{floor:'13',door:lift9('swatoffice','lift','c9_l27',liftUp2,{need:'c9_dj',no:async s=>{await s.say('lift9','(I can\'t take you up without a *stamp* on your hand. Ask the DJ.)');}})}],
    ['ch09_phones',5,2,{label:'Look',talk:async s=>flag('c9_phones')?s.read('Forty pairs of headphones, all on one long wire. It runs to the DJ\'s turntables.'):tess(s)}],
    ['ch09_decks',7,4,{}],['amp',5,4,{text:'The biggest speaker in the building. It has never once been *plugged in*.'}],['amp',11,4,{text:'Someone keeps their *sandwiches* in this one.'}],
    ['poster_quiet',9,1,{seed:1,text:['*HUSH.* It\'s been turned upside down.','Upside down, it says *HSUH*, which is apparently a kind of music.']}],
    ['espresso_bar',1,13,{talk:async s=>bar9(s)}],['cafe_table',14,11,{text:'A bowl of cough drops. *UNWRAP BEFORE 9PM.*'}],['sofa_corp',11,13,{color:'#a03c78'}],['plant_corp',16,2],['plant_corp',1,2],
    ['pickup',16,13,{item:{id:'sugarwater',n:2,flag:'c9_it3'},if:'!c9_it3'}],
  ],
  npcs:[
    {id:'tess9',x:4,y:3,dir:'left',talk:s=>tess(s)},{id:'dj9',sprite:'ch09:h-ch09_dj',x:8,y:3,dir:'down',noturn:true,dance:true,talk:s=>djTalk(s)},
    dancer('d91','woman3',5,7,{talk:deaf9(s=>s.say('d91',L4('It\'s in the contract. *"Nine o\'clock, eyes shut."* It doesn\'t say anything about *feet*.','I haven\'t slept since the *training day*. Best thing that ever happened to me.')))}),
    dancer('d92','man3',8,7,{talk:deaf9(s=>s.say('d92',L4('The bugs come up in the freight elevator, in the dark. They tell us it\'s *office supplies*.','I *work* in Office Supplies. Office supplies don\'t have *wings*.')))}),
    dancer('d93','woman1',11,8,{talk:deaf9(s=>s.say('d93',L4('The boss walks around right over my head. All night. Up and down, up and down.','I used to bang on the ceiling. Then I thought, no. I\'ll put a *beat* to it.')))}),
    dancer('d94','guard',6,10,{talk:deaf9(async s=>{if(slip9()&&!flag('c9_gordon')){setFlag('c9_gordon');await s.emote('d94','!');await s.say('d94',['Are those my *SLIPPERS?*','...Keep them. I dance better in *socks*.']);return;}await s.say('d94',L4('I\'m Gordon. I work *nights*. This is nights.','I didn\'t eat the *yogurt*. Tell floor twenty-seven I didn\'t eat the yogurt.','If anybody asks, I\'m *patrolling*.'));})}),
    dancer('d95','old1',9,10,{talk:deaf9(s=>s.say('d95',L4('My son works here. I only came to bring his *lunch*. In April.','Don\'t tell him. He thinks I\'m at *bingo*.')))}),
    dancer('d96','man5',12,10,{talk:deaf9(s=>s.say('d96','...I\'m from the *building next door*.'))}),
    dancer('d97','chef',13,7,{talk:deaf9(s=>s.say('d97',L4('Upstairs, all the food has to be *soft*. Down here I make *chips*.','I made a soufflé once. She sent it back. She could hear it *rising*.')))}),
    dancer('d98','man4',10,6,{talk:deaf9(s=>s.say('d98',L4('I turned the *building* off and on again. That\'s why it skips thirteen.','The password for everything is *password*, but you have to whisper it.')))}),
    dancer('d99','old2',7,9,{talk:deaf9(s=>s.say('d99',L4('I\'m on the company *board*. I voted against all this quiet in July. I\'ve danced here every night since.','There are nine of us on the board. *Eight* of them think I\'m a plant.')))}),
    dancer('d9a','woman2',4,8,{talk:deaf9(s=>s.say('d9a',L4('There\'s no *fire exit* down here. I wrote myself a very angry letter.','Watch out for the *cable*. There. That\'s my whole *job*.')))}),
    dancer('d9b','woman5',11,11,{talk:deaf9(s=>s.say('d9b',L4('I only came in for a *bucket*.','I wash the top floor windows. Ms. Winks waves. She always looks so *happy* to see somebody.')))}),
    dancer('d9c','man1',5,11,{talk:deaf9(s=>s.say('d9c',L4('My wife thinks I work nights. I *do* work nights. I just do it to a *beat*.','A card came for the top floor. *"SORRY WE MISSED YOU."* She sent it back. She wrote *"Not as sorry as me"*.')))}),
    {id:'derek9',sprite:'ch09:h-ch09_derek',x:15,y:7,dir:'left',noturn:true,talk:deaf9(s=>derek(s))},
  ],
  drawUnder(X,cx,cy,t){const on=flag('c9_phones'),C=['#ff50a8','#40d8ff','#ffd840','#80f070','#a070ff'],b=Math.floor(t/(on?20:46));for(let y=6;y<12;y++)for(let x=4;x<14;x++){const h=hash2(x+b*3,y,b);X.globalAlpha=on?(h<.55?.8:.25):(h<.3?.4:.14);X.fillStyle=C[Math.floor(hash2(x,y+b,7)*5)];X.fillRect(x*TS+1,y*TS+1,14,14);X.globalAlpha*=.5;X.fillStyle='#fff';X.fillRect(x*TS+1,y*TS+1,14,1);X.fillRect(x*TS+1,y*TS+1,1,14);}X.globalAlpha=1;},
  drawOver(X,cx,cy,t){const on=flag('c9_phones');const ball=f=>C9.once('ball'+f,()=>pxCanvas(24,24,p=>{p.ball(12,12,9.4,9.4,['#3c3468','#6c60a8','#a098d0','#d0ccf0','#ffffff']);for(let y=4;y<21;y+=3)for(let x=3;x<22;x+=3){p.set(x,y,'#40386c');if(hash2(x+f*7,y,3)<.24)p.rect(x+1,y+1,2,2,['#ffffff','#ff90d0','#90f0ff'][(x+y)%3]);}for(let y=4;y<21;y+=3)for(let x=4;x<21;x++)if((x-12)**2+(y-12)**2<80)p.set(x,y,'#5c5290');p.rect(10,0,4,3,'#c8c0e0');p.outline();}));
    for(const bx of[3*TS+8,14*TS+8]){X.fillStyle='#b8b0dc';X.fillRect(bx-.5,2*TS-6,1,40);X.drawImage(ball(Math.floor(t/9)%4),bx-12,4*TS-2);}const bx=9*TS,by=5*TS-2;
    X.save();X.globalCompositeOperation='lighter';for(let i=0;i<16;i++){const a=t*(on?.012:.004)+i*2.4,r=26+(i*29)%104,x=bx+Math.cos(a)*r*1.25,y=by+34+Math.sin(a)*r*.7;X.globalAlpha=on?.4:.16;X.fillStyle=['#ff80c8','#80e8ff','#fff0a0','#c8a0ff'][i%4];X.beginPath();X.ellipse(x,y,5,3,0,0,7);X.fill();}X.restore();X.globalAlpha=1;},
  lights(glow,t){const on=flag('c9_phones');['#ff60b0','#50e0ff','#ffe060'].forEach((c,i)=>{const a=t*(on?.02:.006)+i*2.1;glow(9*TS+Math.cos(a)*70,8*TS+Math.sin(a)*40,on?66:40,c,on?.9:.5);});glow(9*TS,5*TS,50,'#e8e0ff',.8);},
  onEnter:async s=>{s.rest('swatdisco',2,3,'down');if(flag('c9_13'))return;
    s.bars(true);s.music(null);await s.wait(50);await s.pan(9,8,70);await s.wait(130);await s.read('Everybody is dancing. There isn\'t any *music*.');await s.wait(60);await s.read('*Shuff. Shuff. Shuff.*');await s.camBack(40);await s.read('Right next to you, a woman with pink hair and a rack of *headphones* is looking at you.');setFlag('c9_13');s.bars(false);await s.quest('c9_disco');},
});
async function tess(s){
  if(flag('c9_phones')){await s.say('tess9',G.quest==='c9_office'?'The elevator *up* is all the way over on the right! Show it your hand!':flag('c9_dj')?'Come back *any* time! We\'re not here!':L4('DJ Shh is at the *turntables*, to the right! He won\'t bite! He *might* spin!','You need a stamp from DJ Shh, at the *turntables!* And watch out for Derek! He\'s from *Legal!*'));return;}
  s.bars(true);s.face('tess9','player');s.face('player','tess9');await s.say('tess9',['(You\'re new.)','(Which floor are you from? Mail room? *Nightmares?*)']);
  const c=await s.choose('tess9','(Never mind. You\'re not *asleep*, so you\'re one of us.)',['What is this place?','Why\'s it so quiet?','(dance a little)']);
  await s.say('tess9',c===2?'(Oh, hon. Not without *music*. Here.)':'(It\'ll make more sense in a second. Here.)');
  await s.read('She puts a pair of *headphones* on you.');s.sfx('click');await s.wait(50);
  setFlag('c9_phones');s.music('neon');s.flash('#ff90d8',14);s.shake(3,14);s.burst([9,8],'note',26,{c:'#ffe060'});s.refresh();await s.pan(9,7,36);await s.wait(20);s.burst([6,9],'note',14,{c:'#80e8ff'});await s.wait(26);s.burst([12,9],'note',14,{c:'#ff80c8'});await s.wait(70);
  await s.camBack(26);await s.say('tess9',['*BETTER, ISN\'T IT!*','Half of SWATCO can\'t *sleep!* So we all come here! It\'s a *secret!*']);
  await s.say('tess9',['You want to go up? The elevator over there needs to see a *stamp!*','See DJ Shh, at the *turntables*, to the right! He won\'t stamp anybody who just *stands* there!']);s.bars(false);if(Opts.help)s.toast(QUESTS.c9_disco.text(),{life:180,color:'#3a4a80'});s.refresh();
}
async function djTalk(s){
  if(!flag('c9_phones')){await s.read(['He\'s dancing as hard as he can. All you can hear is his *sleeves*.','He points at your *ears*, and then at the woman with the headphones.']);return;}
  if(flag('c9_dj')){await s.say('dj9',G.quest==='c9_office'?'The elevator *up* is over on the right. Show it that stamp on your hand!':L4(['The boss came down here once. She stood in the elevator for one whole song. We all *froze*.','Then she said "don\'t stop", and went back up. ...So we didn\'t.'],'Any requests? I\'ve got *loud*, and I\'ve got *secretly* loud.'));return;}
  s.bars(true);await s.say('dj9',['A *walk-in!* We never get walk-ins!','You want a stamp? House rules! We battle, right here. Last bug *dancing* wins!']);s.bars(false);
  await s.battle({name:'DJ SHH',sprite:'ch09_dj',who:'dj9',team:[['cricket',38],['jumper',38],['cicada',39]],bg:'ch09_club',music:'neon',money:900,intro:'Nobody outside can hear *any* of this!',lose:'Rewind. *Rewind!*',
    events:[{when:'faint',once:true,do:async ui=>{ui.flash('#80f0ff',10);await ui.say('dj9','Drop the bass! No, drop the *bug!* No, pick her *up*, she fainted!');}}]});
  setFlag('c9_dj');s.bars(true);s.burst('player','note',20,{c:'#ffe060'});await s.say('dj9','*That\'s* a stamp.');s.sfx('stamp');await s.wait(20);
  await s.read('You have a small purple *moon* on the back of your hand.');await s.wait(20);
  await s.say('dj9',['There are *thousands* of bugs up on thirty-nine. Singers, most of them. In *jars*.','I play for forty people who can\'t hear each other. I used to think *that* was sad.']);
  await s.say('dj9',['If they get out, send \'em *down* here. I\'ve only got one record.','The elevator *up* is over on the right. Show it your hand!']);s.bars(false);await s.quest('c9_office');
}
async function derek(s){
  if(flag('c9_derek')){await s.say('derek9','I was never here. *You* were never here. Great song.');return;}
  s.bars(true);await s.say('derek9',['You didn\'t see me. I wrote the *contract*. "Eyes shut by nine."','I wrote it at *ten-thirty*.']);if(!await s.yes('derek9','We could settle this *out of court*. With bugs?','Settle it','Not now')){s.bars(false);return;}s.bars(false);
  await s.battle({name:'DEREK, LEGAL',sprite:'ch09_derek',who:'derek9',team:[['silkmoth',38],['centipede',39]],bg:'ch09_club',money:1100,intro:'See you in *court!*',lose:'I\'ll allow it.'});setFlag('c9_derek');
  await s.say('derek9',['There\'s *one* contract I didn\'t write. The boss\'s. It came by fax, all in capital letters.','I told her not to sign it. She said nobody else had ever offered to *help*.']);await s.give('growjelly',1);
}
async function bar9(s){if(flag('c9_bar')){await s.read('The barista is dancing. The machine is doing its best.');return;}await s.read('Real coffee. There\'s a note. *"Help yourself. We\'re all up anyway."*');await s.give('coffee',2);setFlag('c9_bar');}
async function liftUp2(s){
  await s.read('You show it the moon on your hand.');await s.say('lift9','(Ooh. *Lucky* you.)');await s.wait(30);await s.read('You press *39* again. You press it pretty *hard*.');await s.wait(30);s.sfx('chime');await s.say('lift9',['(Twenty-seven. *Complaints*.)','(You pressed me pretty *hard*.)']);
}

// ═════════════ floor 27, complaints ═════════════
const hall9=[];for(let y=9;y<12;y++)for(let x=11;x<20;x++)hall9.push(bd(x,y,'!c9_ride'));
const cub=(x,y,seed,text)=>['cubicle',x,y,Object.assign({seed},text?{text}:{})],slump=(x,y,seed,text)=>['ch09_desk',x,y,{seed,text:text||['Asleep. The screen says *"Dear Sir, thank you for your letter about the"*, and then a lot of *g*s.'],label:'Look'}];
defMap('swatoffice',{
  name:'FLOOR 27, COMPLAINTS',theme:'ch09_office',bg:'tower',music:'sneaking',light:'#7c88c4',lantern:52,start:[2,3],startDir:'down',gates:{lift:[2,3],up:[28,3]},
  /*ROWS swatoffice*/rows:[
    '################################',
    '################################',
    '#_________##_______#___________#',
    '#"""""""""##_______#_"""""""""_#',
    '#________"##_________"_________#',
    '#________"##_______#_"_________#',
    '#________"##_______#_"_________#',
    '#________"##########_"_________#',
    '#________"##########_"_________#',
    '#________"___________"_________#',
    '#________"""""""""""""_________#',
    '#______________________________#',
    '#_________##########___________#',
    '#_________##########___________#',
    '#_________##______##___________#',
    '#_________##______##___________#',
    '#_________##______##___________#',
    '#_________________##___________#',
    '#_________##______##___________#',
    '#_________##______##___________#',
    '#_________##______##___________#',
    '################################',
  ],/*END*/
  objects:[
    ['ch09_lift',2,0,{floor:'27',door:lift9('swatdisco','up','c9_l27d',async s=>{await s.say('lift9','(Down. To the floor that isn\'t there.)');})}],
    ['ch09_lift',28,0,{floor:'27',door:lift9('swatlabs','lift','c9_l39',liftUp3,{need:'c9_mgr',no:s=>lull(s)})}],
    // the left bay
    ['poster_quiet',6,1,{seed:0}],['clock_wall',8,1,{text:'It\'s nine forty. Somebody took the tick out of this clock, too. It looks *embarrassed*.'}],['copier',9,2,{text:['There\'s a cushion strapped to the copier.','The cushion has a sign on it: *"THANK YOU, CUSHION."*']}],['plant_corp',1,2],
    slump(1,5,0),slump(4,5,1,['Asleep on the *S* key.','sssssssssssssssssssssssssssss']),slump(1,8,2,['She\'s asleep. There\'s a crayon drawing of a *whale* by her screen.','"MOMMY AT WORK". The whale is very accurate.']),slump(4,8,3),
    cub(1,12,0),cub(4,12,1,['Someone has pinned up a postcard of a beach. *"Wish you were hear."*','Someone else has fixed it in red pen, and given it a *grade*. C plus.']),slump(1,15,4,['Asleep. He\'s dreaming about *work*. You can tell, because he\'s sighing.']),slump(4,15,5),cub(1,18,2),cub(4,18,0),
    ['ch09_duchess',7,10,{if:'!c9_ride',text:'A floor polisher. She\'s red, she\'s *enormous*, and somebody loves her.'}],['ch09_duchess',22,18,{if:'c9_ride',text:'The Duchess. She\'s *ticking* as she cools down.'}],
    // the hall
    ...hall9,sg(13,9,'He\'s asleep in a hall full of loose boards. *Nobody\'s* woken him in nine years.'),sg(17,9,'She has tied her shoelaces to the chair, so she won\'t *sleepwalk*.',{skin:'#a86c48',color:'#4c8c8c'}),sg(15,11,['Asleep. He\'s holding a cup of tea perfectly *level*.'],{color:'#8c6cb0'}),
    // the right bay
    ['poster_quiet',22,1,{seed:1}],['poster_quiet',25,1,{seed:2}],['desk',25,3,{text:['Mr. Lull\'s desk. The IN box is *full*. The OUT box has a *plant* in it.']}],['filing_cabinet',24,2],['filing_cabinet',23,2],['lamp_floor',27,3],['plant_corp',30,2],
    cub(21,6,1),slump(25,6,2),slump(28,6,0),slump(28,9,3,['Asleep on the telephone. The telephone is asleep *too*.']),slump(24,9,5),cub(23,13,2),cub(27,13,0,['A birthday card for "Sandra". Forty signatures, all *whispering*.']),slump(24,17,1),slump(28,17,4),sg(21,15,'Asleep. He has a tiny sign around his neck: *DO NOT TICKLE*.'),
    ['water_cooler',30,12,{if:()=>!!OBJ.water_cooler}],
    // the archive
    ['ch09_drawers',12,2,{w9:true,seed:0,talk:s=>drawerW(s)}],['ch09_drawers',15,2,{seed:1,text:['Drawer *D*. "Dogs, other people\'s."','Drawer *N*. "Neighbors." It has its own *second* drawer.']}],
    sg(15,6,['He\'s asleep, with a rubber stamp in each hand.','They both say *NOTED*.'],{skin:'#7c4c34'}),bd(17,4),bd(15,3),bd(16,5),bd(13,4),bd(17,2),bd(14,5),['lamp_floor',18,6],['crate_stack',12,6],
    // the tea room
    ['fridge',12,14,{talk:s=>fridge(s)}],['kitchen_counter',13,14,{text:'A kettle with a *sock* over the spout.'}],['sink',15,14,{text:'*"Your mother doesn\'t work here."* Underneath: *"Mine does. Floor 13."*'}],['stove',16,14],['ch09_pod',16,19,{talk:s=>pod9(s)}],['table_round',14,17,{text:'The lid of a puzzle box. *FOG (1,000 PIECES)*.'}],['vending_coffee',17,15,{text:'It\'s out of decaf. Someone has drawn a small, happy *face* on it.'}],
    ['pickup',12,20,{if:()=>flag('c9_lift')&&!G.bag.ch09_piece&&!flag('c9_fog'),item:{id:'ch09_piece',flag:'c9_piece'}}],
    ['pickup',30,20,{item:{id:'jelly',n:1,flag:'c9_it4'},if:'!c9_it4'}],['pickup',1,20,{item:{id:'thornoil',n:1,flag:'c9_it5'},if:'!c9_it5'}],
  ],
  npcs:[
    {id:'osbert9',x:7,y:9,dir:'down',if:'!c9_ride',talk:s=>osbert(s)},{id:'osbert9',x:24,y:19,dir:'down',if:()=>flag('c9_ride')&&!flag('winksAsleep'),talk:s=>s.say('osbert9',flag('c9_mgr')?L4('*Hello again!* I waxed the boards! They won\'t squeak till *Thursday!*','Deaf? *No!* It\'s just that nobody ever told me to stop *shouting!*','She\'s up all *night!* I should know, I clean her carpet! There\'s one spot I\'m not allowed to *vacuum!*'):flag('c9_asked')&&!flag('c9_file')?'You need your *file?* Go north, and it\'s the little room on the *left!* Drawer W! Don\'t mind the guard!':'Mr. Lull\'s desk is straight *north* of here, at the top! The elevator\'s right behind him!')},
    {id:'lull9',x:28,y:2,dir:'down',if:'!c9_mgr',talk:s=>lull(s)},{id:'lull9',x:26,y:2,dir:'down',noturn:true,if:()=>flag('c9_mgr')&&!flag('winksAsleep'),talk:s=>s.say('lull9',G.quest==='c9_jars'?'The elevator is right here, next to me. The jars are on *thirty-nine*. Go on. *Please*.':L4('I\'ve started answering the complaints. *"Dear Sir. Me too."*','She came to my goodbye party. I wasn\'t leaving. She got the *date* wrong. She stayed till six.'))},
    {id:'polly9',x:13,y:20,dir:'right',talk:s=>polly(s)},
  ],
  triggers:[{x:10,y:9,w:1,h:3,if:'!c9_ride',run:async s=>{if(!flag('c9_hall')){setFlag('c9_hall');await s.read('Every board in that hall is loose. *Every* one.');await s.say('osbert9','*You can\'t WALK down there!* Come over here a minute! By the *red* machine!');}else await s.say('osbert9',L4('*NOT ON FOOT!* Come here and hop on!','*HEY!* This machine\'s got a *seat*, you know! Come here!'));await s.walk('player','l1');s.face('player','left');}}],
  update:update9,onStep:step9,drawOver:draw9,
  lights(glow){glow(17*TS,20*TS,54,'#ffe0b0',.8);glow(28*TS,2*TS,44,'#e0f0ff',.8);glow(2*TS,2*TS,44,'#e0f0ff',.8);glow(14*TS,3*TS,56,'#ffe8c0',.7);},
  onEnter:async s=>{s.rest('swatoffice',G.x,G.y,'down');if(flag('c9_27'))return;setFlag('c9_27');s.bars(true);await s.pan(5,12,80);await s.wait(30);await s.read('A whole floor of people, asleep at their desks. Somebody has gone around and *tucked in* the computers.');await s.camBack(30);await s.read('Only one person is up: an old man with a big red *floor polisher*, just past the desks.');s.bars(false);if(G.quest!=='c9_office')await s.quest('c9_office');},
});
quiet9('swatoffice');
async function osbert(s){
  s.bars(true);s.face('osbert9','player');
  if(!flag('c9_osb')){
    s.shake(3,12);s.sfx('horn');C9.rings.push({x:7*TS+8,y:9*TS,r:90,t:0});await s.say('osbert9','*EVENING!*');for(const o of sleepers9())o.hurt=true;await s.emote('player','sweat',50);for(const o of sleepers9())o.hurt=false;await s.wait(40);
    await s.read('Nobody wakes up. Nobody even *moves*.');
    await s.say('osbert9',['Oh, don\'t mind *them!* I\'ve cleaned these floors for twenty years! They sleep right through my *singing!*','You want the elevator! It\'s past *that* hall! But every board in there *squeaks!* You can\'t walk it!']);setFlag('c9_osb');}
  const c=await s.choose('osbert9','Hop on! I\'ll give you a ride on the *Duchess!*',['Hop on','Is it safe?','WHAT?']);
  if(c)await s.say('osbert9',c===1?'*Safe?* She\'s got a *bell!*':'I LIKE YOU! *HOP ON!*');
  await ride9(s);s.bars(false);
}
/** Forty kilometres an hour, indoors. */
async function ride9(s){
  const run=(p,o)=>s.walk('player',p,Object.assign({speed:6,ghost:true},o)),tail=on=>{for(const f of World.tail||[])f.hidden=!on;};
  await s.fadeOut(8);s.hide('osbert9');tail(false);World.objs=World.objs.filter(o=>o.type!=='ch09_duchess');s.place('player',8,10,'right');s.playAs('ch09:ride');await s.fadeIn(8);
  s.bars(false);s.sfx('bell');await s.wait(30);s.music('dragonfly');s.sfx('engine');s.shake(2,20);await s.wait(16);
  let i=0;const old=World.map.onStep;const paper=(x,y)=>{s.burst([x,y],'leaf',7,{c:'#fffdf0',v:2.2});};
  World.map.onStep=(x,y)=>{i++;if(i%2)Sfx('squeak',{v:.7});if(i%3===0)paper(x-1,y);for(const o of sleepers9()){const n=Math.hypot(o.x-x,o.y-y)<3;if(n&&!o.hurt)Sfx('bounce');o.hurt=n;}for(const o of World.objs)if(o.type==='ch09_desk')o.hurt=Math.hypot(o.x+.5-x,o.y-y)<2.6;};
  try{
    await run('r10');s.toast('Weeeeeee',{life:80});s.sfx('bell');await run('r2 u2');s.sfx('whoosh');await run('r10');s.sfx('bell');paper(28,9);await run('d3 l4');s.sfx('whoosh');await run('d5');paper(24,14);await run('l4 d3');s.sfx('bell');await run('r1');
    s.sfx('whoosh');s.sfx('bump');s.shake(4,14);s.burst('player','leaf',26,{c:'#fffdf0',v:2.6});
  }finally{World.map.onStep=old;for(const o of World.objs)o.hurt=false;s.playAs(null);}
  s.bars(true);s.music(null);await s.wait(30);setFlag('c9_ride');s.refresh();s.place('player',23,19,'down');tail(true);World.spawnFollower();await s.wait(40);
  await s.read('A thousand sheets of paper settle, one by one. Somebody mumbles *"three copies, please"*, and rolls over.');
  await s.say('osbert9',['*There!* Smooth as *butter!* And I waxed the whole way! Those boards won\'t squeak till *Thursday!*','Mr. Lull\'s desk is straight *north* of here! The elevator\'s right behind him!']);s.mapMusic();door9(23,19,'up');if(Opts.help)s.toast(QUESTS.c9_office.text(),{life:180,color:'#3a4a80'});
}
const COMPL=['You stole my pillbug','It is too quiet','My toast was too hot'];
async function lull(s){
  if(flag('c9_mgr'))return;s.bars(true);if(World.player.y!==3||World.player.x!==28)await s.walk('player',[28,3]);s.face('player','up');s.face('lull9','down');s.rest('swatoffice',28,4,'up');
  if(!flag('c9_asked')){
    await s.say('lull9',['Good evening. You\'re *awake*. Somebody is going to be mad about that. Not me. I\'m too *tired*.','This is Complaints. Nobody goes up without making one.']);
    const c=await s.choose('lull9','So. What seems to be the trouble?',COMPL);G.flags.c9_comp=c+1;s.sfx('paper');await s.wait(40);
    await s.say('lull9',['*"'+['Pillbug, theft of.','Quiet, too much.','Toast, temperature of.'][c]+'"* Thank you. *Noted.*','It goes in your *file*. Everybody has a file. Please get yours, and bring it back here to me.']);
    await s.say('lull9',['The archive is the little room to the *west*. Drawer *W*, for *Whoever You Are*.','Watch the loose boards. The guard in there *dreams* about paperwork.']);setFlag('c9_asked');s.bars(false);await s.quest('c9_file');return;}
  if(!flag('c9_file')){await s.say('lull9',['The archive is the little room to the *west*. Drawer *W*. It\'s the one that won\'t shut.','No hurry. I\'m here till *seven*. I\'m always here till seven.']);s.bars(false);return;}
  if(!flag('c9_filed')){
    s.sfx('paper');await s.wait(30);await s.say('lull9','It\'s blank. I\'ve never had a *blank* one before.');await s.wait(50);await s.say('lull9','...You read the others. Didn\'t you.');
    const c=await s.choose('lull9','',['Every night?','Did you ever answer?','(say nothing)']);
    await s.say('lull9',c===1?['There\'s a box for it. *"Reply."* I look at it.','I put *"Noted"*.']:c===0?'Four in the morning. I hear the pen. It\'s the only thing you *can* hear.':'No. That\'s what I said, too.');await s.wait(40);
    await s.say('lull9','The rules say I have to stop you. I\'m sorry. I do wish they were *different* rules.');setFlag('c9_filed');}
  s.bars(false);
  await s.battle({name:'NIGHT MANAGER LULL',sprite:'ch09_lull',who:'lull9',team:[['termite',38],['watchbeetle',39],['housefly',40]],bg:'ch09_27',money:1000,intro:'Please hold.',lose:'Your call was *important* to me.',
    events:[{when:'turn',turn:3,once:true,do:async ui=>{await ui.say('lull9','You are number *one* in line.');}}]});
  setFlag('c9_mgr');s.bars(true);await s.wait(20);await s.say('lull9','I\'d like to make a complaint.');s.sfx('paper');await s.wait(70);await s.read('He writes it down himself. It takes him a while. He turns it around, so you can see.');await s.read('*"Lull, H. Can\'t sleep. Keep thinking about somebody else who can\'t."*');await s.wait(60);
  s.sfx('stamp');await s.wait(16);await s.read('He gets out the stamp, looks at it, and puts it back in the drawer.');await s.say('lull9','Go up. *Please*. The elevator is right behind me. The bug jars are on *thirty-nine*.');await s.walk('lull9',[26,2],{ghost:true});s.face('lull9','down');s.refresh();s.bars(false);await s.quest('c9_jars');
}
async function drawerW(s){
  if(!flag('c9_asked')){await s.read('Ten thousand little drawers. Drawer *W* is so full that it won\'t shut.');return;}
  s.bars(true);
  if(flag('c9_file')){await s.read(['*"There is a sound. It is a beautiful sound. Please make it stop."*',G.quest==='c9_form'?'You already have your file. Mr. Lull wants it, back at his desk by the elevator.':'You push the drawer as far shut as it goes. It isn\'t very far.']);s.bars(false);return;}
  s.sfx('paper');await s.read('Drawer W. You look for *Whoever You Are*. But the whole drawer is full of notes from *one* person.');await s.wait(20);
  await s.read(['*No. 0001. 4:00 a.m. "There is a sound. Please make it stop." C. WINKS.*','*No. 0412. 4:00 a.m. "It is a beautiful sound. Please make it stop." C. WINKS.*']);s.sfx('paper');await s.wait(40);
  await s.read(['*No. 1977. 4:00 a.m. "It never gets to the end." C. WINKS.*','*No. 3650. 4:00 a.m. "Please." C. WINKS.*']);s.music(null);await s.wait(110);
  await s.read('One for every night. That\'s ten years. Each of them has been stamped *NOTED*.');await s.wait(50);
  s.sfx('paper');await s.read('Right at the back, there\'s a thin file with *your* name on it. It\'s empty.');await s.show('gift_file',['You took your *FILE*!','Now to bring it back to Mr. Lull, at the desk by the *elevator*.']);setFlag('c9_file');s.mapMusic();s.bars(false);await s.quest('c9_form');
}
const NOTES=['*"To whoever ate my yogurt: I KNOW IT WAS YOU, GORDON."*','*"It wasn\'t me. I work nights. - Gordon"*','*"That is exactly what somebody who works nights WOULD say."*','*"I bought everyone a yogurt. Please stop. - Gordon"*','And at the bottom, in beautiful handwriting: *"It was me. I was up. I am sorry. C.W."*'];
async function fridge(s){for(const n of NOTES)await s.read(n);if(!flag('c9_yog')){setFlag('c9_yog');await s.read('There\'s one yogurt left. It has your name on it. Well, it says *"SOMEBODY"*, which is close enough.');await s.give('jelly',1,{text:'You got a *ROYAL JELLY* flavored yogurt!'});}}
async function pod9(s){
  await s.read(flag('c9_pod')?'*NAP POD 7.* It smells like clean *pillow*.':['*NAP POD 7. RESERVED: C. WINKS.*','There\'s a card on the door for signing in. Nobody has ever *signed* it.']);
  if(await s.yes(null,'Your bugs are looking at the pillow. Let them nap for five minutes?','Five minutes','Not now')){await s.fadeOut(24);s.sfx('sleep');await s.wait(70);s.heal();s.rest('swatoffice',15,20,'down');await s.fadeIn(24);await s.read(flag('c9_pod')?'Everybody\'s fresh as a daisy.':'It was forty minutes. Nobody\'s going to *say* anything.');setFlag('c9_pod');}
}
async function polly(s){
  if(flag('c9_polly')){await s.say('polly9',flag('c9_mgr')?L4('I\'m only filling in for *Sandra*. She\'ll be back Monday. It\'s been six years.','There\'s a *van* up on thirty-nine. The two with the caps couldn\'t find a parking spot.'):'You want the elevator? It\'s way up at the north end, behind *Mr. Lull*. He\'s nice. He\'s just tired.');return;}
  await s.emote('polly9','!');await s.say('polly9',['*Don\'t* tell them I\'m awake! I\'m only a temp!','I\'m filling in for *Sandra*. They said she\'d be back on Monday. That was six years ago.']);
  await s.say('polly9','Are you going up? Take these. I\'ve got a whole drawer of them. They\'re for *visitors*. I\'ve never had a visitor.');await s.give('picnic',2);setFlag('c9_polly');
}
async function liftUp3(s){await s.read('You look at the elevator. The elevator looks at you.');await s.say('lift9','(...Thirty-nine.)');await s.read('You say *thank you*.');await s.wait(40);await s.say('lift9',['(Nobody\'s ever said that to me...)','(Watch the doors. *Please*. I\'d hate it if you got squished.)']);}

// ═════════════ floor 39, the jars ═════════════
/** How many big jars are still shut, and roughly where. */
function left9(){const shut=k=>!flag('c9_jar_'+k),C={cicada:'northwest',honeybee:'northeast',watchbeetle:'southwest',dragonfly:'southeast'},h=Object.keys(C).filter(shut).map(k=>C[k]),w=[],n=6-nJars(),p=World.player,hall=p.x>12?'*this hall*':'the *big hall*'+(p.y>12?', back *north* and then *east*':', to the *east*');
  if(shut('cricket'))w.push('one near the first elevator');if(shut('orchid'))w.push('one in the *garden room*, '+(p.x>12?'back *west* and then *south*':'to the *south*'));
  if(h.length)w.push(h.length===4?(n>4?'four ':'')+'in the corners of '+hall:(n>h.length?h.length+' ':'')+'in '+hall+', in the '+(h.length>1?h.slice(0,-1).join(', ')+' and '+h[h.length-1]+' corners':h[0]+' corner'));
  return['No','One','Two','Three','Four','Five','Six'][n]+(n===1?' big jar left: ':' big jars left: ')+w.join(', and ')+'.';}
/** The way up to forty, once the lever is pulled. */
const up39=()=>flag('c9_dn')?'The elevator to forty is at the *north* end of the loading bay.':'The red beams are off. The elevator to forty is out that way, in the *loading bay*, to the east.';
if(typeof defItemArt==='function')defItemArt('ch09_piece',p=>{const m=ramp('#b8c0cc');p.grect(5,6,13,13,m);p.ball(18,12,3.4,3,m);p.ball(11,5,3,3,m);p.ell(5,12,2.4,2.4,'#00000000');p.rect(6,7,11,1,m[4]);p.curve(6,15,11,11,17,15,m[3],1.6);p.outline();});
const tube9=([id,x,y,label])=>['jar_big',x,y,{bug:id,color:{cricket:'#90f070',orchid:'#ff90c8',cicada:'#80e8ff',honeybee:'#ffd050',watchbeetle:'#c090ff',dragonfly:'#70f8d0'}[id],if:'!c9_jar_'+id,label:'Free',talk:s=>freeJar(s,id,label)}];
const wall9=(x,y,seed)=>[['glass_jar_wall',x,y,{seed,if:'!c9_lever',text:['Six jars. Six very small faces.','There\'s no lid to turn. There\'s a *wire*. It runs to a big *red lever*, in the middle of the hall.']}],['glass_jar_wall',x,y,{seed,free:true,bugs:'none',if:'c9_lever',text:'Six empty jars. Somebody tiny has breathed on the glass and written *"thank you"*.'}]];
defMap('swatlabs',{
  name:'FLOOR 39, COLLECTIONS',theme:'ch09_lab',bg:'lab',music:()=>flag('c9_lever')?'hum':'lab',light:()=>flag('c9_lever')?'#a0a4dc':'#5c68b0',lantern:46,start:[2,3],startDir:'down',gates:{lift:[2,3],up:[32,3]},
  /*ROWS swatlabs*/rows:[
    '######################################',
    '######################################',
    '#___________##______________##_______#',
    '#___________##______________##_______#',
    '#___________##______________##_______#',
    '#___________##______________##_______#',
    '#___________________________##_______#',
    '#"""""""""""""""____________##_______#',
    '#______________"__""""""____##_______#',
    '#___________##_"__""""""____##_______#',
    '#___________##_"__""""""____##_______#',
    '#___________##_"__""""""""""""_______#',
    '#___________##_"__""""""_____________#',
    '#####__#######_"__""""""____##_______#',
    '#####__#######_"____________##_______#',
    '#===========##""""""""""""""##_______#',
    '#.,,,==.,,,.##______________##_______#',
    '#.,*,==.,,,.##______________##_______#',
    '#.,,,==.,,,.##______________##_______#',
    '#==========.##______________##_______#',
    '#,,,,==,,,,,##______________##_______#',
    '#,,,,==,,**,##______________##_______#',
    '#,**,~~,,,,,##______________##_______#',
    '#,,,,~~,,,,,##########################',
    '######################################',
  ],/*END*/
  objects:[
    ['ch09_lift',2,0,{floor:'39',door:lift9('swatoffice','up','c9_l39d',async s=>{await s.say('lift9','(Complaints. I used to have *lots*.)');})}],
    ['ch09_lift',32,0,{floor:'39',door:lift9('swattop','lift','c9_l40',liftUp4,{need:'c9_dn',no:'Two slots, side by side. This elevator takes *two* SWATCO badges at once. Deet and Nella have badges.'})}],
    // room A
    ['server_rack',5,2,{seed:0}],['server_rack',6,2,{seed:1}],['lab_bench',7,2],['server_rack',11,2,{seed:2}],['poster_quiet',9,1,{seed:0}],
    ['computer',1,5,{text:['*INTAKE LOG.* "10,411 bugs received. 0 bugs returned."','"Hum detector: loudest hum EVER. It came from one (1) roly-poly. *Detector must be broken.*"','"Detector fixed. It is still the roly-poly."']}],['filing_cabinet',1,4],['lab_bench',1,11,{text:'A row of very small muzzles. Somebody has *knitted* them.'}],['plant_corp',4,12],['shelf_jars',9,11],
    sg(6,6,['She\'s asleep, with a jar in her lap. She\'s got a *finger* in her ear.']),sg(3,9,'He\'s asleep. He has earplugs. He has a *spare* pair of earplugs.',{skin:'#7c4c34',color:'#4c6cb0'}),
    bd(5,4),bd(6,4),bd(7,5),bd(8,7),bd(5,7),bd(4,8),bd(7,8),bd(9,6),bd(3,7),
    ...JARS.map(tube9),...JARS.map(([id,x,y])=>['jar_big',x,y,{open:true,if:'c9_jar_'+id,text:'It\'s empty. The label has fallen off.'}]),
    // the glasshouse
    ['terrarium',1,15,{text:'A dozen snails, asleep. *Actually* asleep. This is just what they do.'}],['pipes',9,15],['lamp_floor',11,18,{light:{x:8,y:-30,r:44,c:'#ffd0f0'}}],
    // the hall of jars
    ...wall9(14,2,0),...wall9(17,2,1),...wall9(20,2,2),...wall9(23,2,3),...wall9(18,16,1),...wall9(21,16,2),...wall9(18,20,3),...wall9(21,20,0),
    ['ch09_lever',20,8,{if:'!c9_lever',label:'Pull',talk:s=>lever9(s)}],['ch09_lever',20,8,{on:true,if:'c9_lever',label:'Look',talk:s=>blue9(s)}],
    ['shelf_jars',26,14,{label:'Read',text:['*FALSE ALARMS.* Nine jars, nine little cards.','*"KING? No. A beetle in a hat."* ... *"KING? No. Said he was."* ... *"KING? No. Two moths."*','There\'s room for a tenth jar. The space has been *dusted*. It doesn\'t have a card yet.']}],
    ['computer',14,13,{text:['*TO: C.W. RE: THE SOUND.*','"We have now silenced 10,411 bugs. Ma\'am, can you still hear it?"','*"Yes."*']}],['server_rack',14,22,{seed:1}],['server_rack',15,22,{seed:2}],['ch09_bay',32,16,{}],['barrel',30,15],['barrel',30,16],
    ['ch09_pod',26,21,{talk:async s=>{if(await s.yes(null,'*NAP POD 12.* Your bugs are looking at the pillow again.','Five minutes','Not now')){await s.fadeOut(24);await s.wait(50);s.heal();s.rest('swatlabs',25,22,'down');await s.fadeIn(24);await s.read('Everybody had a nice little *nap*.');}}}],
    ['laser_gate',28,11,{if:'!c9_lever',text:'Red laser beams block the way east. A sign says *"TO TURN OFF, SEE DR. LOW ABOUT THE LEVER"*.'}],['laser_gate',28,12,{if:'!c9_lever',text:'Red laser beams block the way east. A sign says *"TO TURN OFF, SEE DR. LOW ABOUT THE LEVER"*.'}],['laser_gate',28,11,{off:true,solid:false,if:'c9_lever'}],['laser_gate',28,12,{off:true,solid:false,if:'c9_lever'}],
    // the loading bay, on the thirty-ninth floor
    ['swatco_van',33,17,{text:()=>flag('c9_dn')?['There\'s a new note under the wiper. *"GONE ON PICNIC. NOT BACK IN 5 MINS. D + N."*','It\'s still a van, and it\'s still on the thirty-ninth floor.']:['It\'s a *van*. On the thirty-ninth floor.','There\'s a note under the wiper. *"BACK IN 5 MINS. D + N."* It\'s dated Tuesday.']}],['ch09_bed',31,6,{tag:true,if:'!winksAsleep',text:['A bed. A *magnificent* bed. It\'s on a cart, with a label.','*"PUT IN STORAGE. NOT NEEDED. C. WINKS."* It\'s dated eight years ago.']}],['ch09_picnic',31,10,{if:'c9_picnic'}],['crate_stack',35,2],['crate_stack',36,2],['crate_stack',36,3],['crate_stack',30,21],['crate_stack',31,21],['crate_stack',30,20],['crate_stack',36,14],['pipes',34,1],['lamp_floor',30,9],
    ['pickup',36,21,{item:{id:'growjelly',n:1,flag:'c9_it6'},if:'!c9_it6'}],['pickup',10,22,{item:{id:'honeynet',n:5,flag:'c9_it7'},if:'!c9_it7'}],
  ],
  npcs:[
    {id:'pym9',x:12,y:7,dir:'left',if:'!beat_pym9',talk:s=>pym(s)},{id:'pym9',x:11,y:6,dir:'down',if:'beat_pym9',talk:s=>s.say('pym9',flag('c9_lever')?['It\'s so *noisy*. I\'d forgotten. ...I had a pet bee, when I was six.',.../^c9_(bay|winks)$/.test(G.quest)?[up39()]:[]]:['I\'m on my break. I just *decided* I\'m on my break.',nJars()<6?left9()+' I didn\'t say that.':'The *red lever* opens the rest. It\'s in the middle of the hall. I didn\'t say that.'])},
    {id:'low9',x:20,y:10,dir:'down',if:'!beat_low9',talk:s=>low(s)},{id:'low9',x:23,y:10,dir:'left',if:'beat_low9',talk:s=>s.say('low9',flag('c9_lever')?['Ten thousand, four hundred and eleven bugs. I counted them *in*. I never got to count them *out* before.',.../^c9_(bay|winks)$/.test(G.quest)?[up39()]:[]]:'The lever\'s right there. It\'s the *red* one. Not the blue button. *Nobody* knows what the blue one does.')},
    {id:'deet',x:31,y:9,dir:'down',if:()=>flag('c9_lever')&&!flag('c9_dn'),talk:s=>duo9(s)},{id:'nella',x:33,y:9,dir:'down',if:()=>flag('c9_lever')&&!flag('c9_dn'),talk:s=>duo9(s)},
  ],
  triggers:[{x:30,y:11,w:1,h:2,if:()=>flag('c9_lever')&&!flag('c9_dn'),run:s=>duo9(s)}],
  wild:{n:4,terrain:'tall',list:[['luna',37,38,5],['treehopper',36,38,8],['glowworm',36,38,8],['lacewing',36,38,8],['jewel',37,38,4],['hercules',38,39,1]]},
  update:update9,onStep:step9,drawOver:draw9,
  lights(glow,t){for(const[id,x,y]of JARS)if(!flag('c9_jar_'+id))glow(x*TS+8,y*TS,60,'#90ffe0',.8);if(flag('c9_lever')){glow(21*TS,9*TS,130+Math.sin(t*.04)*14,'#ffe8a0',.9);}glow(6*TS,19*TS,96,'#c8ffd8',.9);glow(33*TS,8*TS,66,'#ffd8b0',.9);glow(33*TS,2*TS,40,'#e0f0ff',.8);},
  onEnter:async s=>{s.rest('swatlabs',G.x,G.y,'down');if(flag('c9_39'))return;
    s.bars(true);s.music(null);await s.wait(20);await s.pan(9,6,70);await s.wait(40);await s.pan(20,6,110);await s.wait(70);
    await s.read(['Jars, all the way up to the ceiling. Thousands of bugs, looking out.','Not one of them is making a *sound*.']);await s.wait(50);await s.camBack(50);await s.say('lift9','(Six of those jars are *big*. You can open those yourself. The first one\'s right there, to the *east*.)');setFlag('c9_39');s.mapMusic();s.bars(false);if(G.quest!=='c9_jars')await s.quest('c9_jars');},
});
quiet9('swatlabs');
// The jar walls are taller than you are: nobody can walk into the gap behind one and vanish.
{const q=MAPS.swatlabs;q.xsolid=q.xsolid||new Set();for(const y of[14,15,18,19])for(let x=18;x<24;x++)q.xsolid.add(x+','+y);}
const SAY9={
  cricket:['It comes out backwards. It looks at the guards. It looks at *you*.',async s=>{await s.wait(20);s.burst('player','note',10,{c:'#b0ff90'});s.sfx('chirp');await s.wait(30);s.sfx('chirp');await s.wait(30);for(const o of sleepers9())s.burst([o.x,o.y-1],'note',6,{c:'#b0ff90'});await s.read(['Then it sings. Low, and slow, and very, *very* boring.','Both guards slide down in their chairs. One of them starts to *drool*.']);await s.emote('player','zzz',40);s.heal();await s.read('Your own team falls asleep too. A minute later they all wake up, feeling *wonderful*.');s.toast('Nobody on this floor will wake up now. Run if you like!',{life:240,color:'#3a6a50'});}],
  orchid:['She steps out as if somebody had *finally* opened the door for her.',async s=>{await s.read('She picks one petal off the floor, puts it back on, and gets in line behind you.');}],
  cicada:['It blinks. It checks its watch. It doesn\'t *have* a watch.',async s=>{s.shake(3,26);s.sfx('buzz');await s.wait(26);await s.read(['*BZZZZZZZZZZZZZZZZZZZ!*','It\'s been saving that up for *years*. It looks so much better now.']);}],
  honeybee:['She comes out facing the wrong way, and does a small dance.',async s=>{await s.read('It means *"up one floor, then a little to the right"*. She\'s been listening to the elevator.');}],
  watchbeetle:['*Tap.* ... *Tap tap.*',async s=>{s.sfx('knock');await s.wait(40);s.sfx('knock');s.sfx('knock');await s.wait(40);await s.read('You tap on the glass, too. It has waited *four years* for somebody to tap back.');}],
  dragonfly:['There\'s a crack. Then there isn\'t a *jar*.',async s=>{s.sfx('gust');s.shake(4,30);for(let i=0;i<4;i++)s.burst([25,18],'puff',10,{c:'#c8fff0',v:2});await s.read(['Four wings, each as long as your *arm*. She unfolds them one at a time.','She looks at you. She looks at the air vent. Then there isn\'t an *air vent*, either.']);await s.read('Somewhere above you, something big lands on the roof, and waits.');}],
};
async function freeJar(s,id,label){
  if(flag('c9_jar_'+id))return;const j=JARS.find(k=>k[0]===id);s.bars(true);s.face('player',World.player.x<j[1]?'right':World.player.x>j[1]?'left':World.player.y>j[2]?'up':'down');
  await s.read(label);s.sfx('knock');await s.wait(20);s.sfx('jar');s.flash('#d0fff0',8);s.shake(2,8);s.burst([j[1],j[2]],'spark',22,{c:'#c0ffe8'});setFlag('c9_jar_'+id);if(id!=='dragonfly')s.swarm([...(G.swarm||[]).filter(k=>k!==id),id]);s.refresh();await s.wait(24);
  await s.read(SAY9[id][0]);await SAY9[id][1](s);s.bars(false);const n=nJars();
  if(n===6){await s.wait(20);s.heal();await s.read(['All six big jars are open! The bugs hum at your team. Your team feels *wonderful*.','Now for the thousands of *little* jars. All their wires run to one *red lever*, in the middle of the big hall.']);await s.quest('c9_lever');}else{await s.read(left9());s.toast(`Big jars open: ${n} of 6`,{life:150,color:'#3a4a80'});}
}
async function pym(s){
  if(flag('beat_pym9'))return;s.bars(true);s.face('pym9','player');s.face('player','pym9');
  if(!flag('c9_pymmet')){await s.say('pym9',['Oh, thank goodness, you\'re the new *night cleaner*.','...Why is there a *'+(BUGS[(G.swarm||['cricket'])[0]]||BUGS.cricket).name+'* behind you?']);
    const c=await s.choose('pym9','That is an *exhibit*.',['It\'s a friend','It\'s a hat','They want to go home']);await s.say('pym9',c===1?'It\'s... that\'s not... *is* it?':c===2?'They can\'t want things. It says so on the *form*.':'We\'re not allowed to have *friends* on this floor.');setFlag('c9_pymmet');}
  s.bars(false);await s.battle({name:'DR. PELL',sprite:'ch09_pym',who:'pym9',team:[['hawkmoth',38],['orchid',39],['stickbug',40]],bg:'lab',money:900,intro:'For *science!* Quietly!',lose:'Those are very *good* results.'});
  setFlag('beat_pym9');s.bars(true);await s.say('pym9',['We\'ve been doing this for ten years. Ms. Winks says "is it quieter now?" and I say "yes, ma\'am".','And she says *"not for me"*.']);await s.say('pym9',['I\'m going to stand over *here* now. I\'m not going to see anything.',...nJars()<6?['The big jars in that hall are in the *corners*. I didn\'t say that.']:[]]);await s.walk('pym9',[11,6],{ghost:true});s.face('pym9','down');s.refresh();s.bars(false);
}
async function low(s){
  if(nJars()<6){await s.say('low9',[L4('That lever opens *everything*. So I stand in front of it.','Take your time with those big jars. I *always* do.'),left9()]);return;}
  s.bars(true);s.face('low9','player');s.face('player','low9');s.rest('swatlabs',20,12,'up');
  if(!flag('c9_lowmet')){await s.say('low9',['I heard the jars open. *One. Two. Three.* I thought, any minute now, I\'ll sound the alarm.','Then I had a cup of tea.']);await s.say('low9','I have *one* job, and it\'s guarding this lever. Could I do it, just for a minute? It *is* on my badge.');setFlag('c9_lowmet');}
  s.bars(false);await s.battle({name:'DR. LOW',sprite:'ch09_low',who:'low9',team:[['atlas',39],['velvetworm',39],['jewel',41]],bg:'lab',money:1100,intro:'Do your worst. *Please*.',lose:'There. I *tried*.'});
  setFlag('beat_low9');s.bars(true);await s.say('low9','Go ahead. Pull it. It\'s the *red* one.');await s.walk('low9',[23,10],{ghost:true});s.face('low9','left');s.refresh();s.bars(false);
}
const SWARM9=['cricket','orchid','cicada','honeybee','watchbeetle','luna','ladybug','monarch','jewel','firefly','lacewing','scarab','hornet','treehopper'];
async function lever9(s){
  if(nJars()<6){await s.read(['A big red lever: *OPEN ALL*. It won\'t move until all six big jars are open.',left9()]);return;}if(!flag('beat_low9')){await low(s);return;}if(flag('c9_lever'))return;
  s.bars(true);const c=await s.choose(null,'*OPEN ALL. ARE YOU SURE?*',['YES','ALSO YES']);s.sfx('lever');await s.wait(20);s.music(null);s.sfx('powerdown');await s.wait(90);
  await s.read('For a second, nothing happens.');await s.wait(70);s.sfx('jar');await s.wait(40);s.sfx('jar');await s.wait(20);s.sfx('jar');await s.wait(10);
  setFlag('c9_lever');s.shake(5,90);s.flash('#fff8d0',40);
  for(let i=0;i<14;i++){s.sfx(i%3?'jar':'pop');for(const[x,y]of[[15,3],[19,3],[23,3],[26,3],[19,17],[22,17],[19,21],[22,21]])if((i+x)%3===0)s.burst([x,y],i%2?'spark':'note',9,{c:['#ffe060','#ff90c8','#80f0ff','#a0ff90'][(i+x)%4],v:2});if(i===2)s.music('hum');if(i===4)s.refresh();await s.wait(8);}
  s.swarm(SWARM9);fan9();await s.wait(50);
  await s.read(['Every little jar in the hall pops *open*, all at once.','Ten thousand, four hundred and eleven bugs come *out*.','Most of them head for the elevator. It holds the doors for them.','Some of them come and stand behind *you*.']);
  await s.pan(28,12,50);s.sfx('zap');s.shake(3,16);s.burst([29,12],'spark',20,{c:'#ff6070'});await s.wait(40);await s.read('Six moths fly into the fuse box, on *purpose*. The red beams in the east doorway go out.');await s.camBack(40);if(World.ent('low9'))await s.say('low9','Well. The elevator to forty is out that way, in the *loading bay*, to the east. I won\'t stop you. I *tried* that.');s.heal();s.bars(false);await s.quest('c9_bay');
}
/** Do not touch the blue thing. */
async function blue9(s){
  if(flag('c9_blue')){await s.read('*OPEN ALL: ON.* The blue button is still a little bit *warm*.');return;}
  await s.read(['*OPEN ALL: ON.*','There\'s also a blue button. It says *DO NOT*. That\'s all it says.']);
  if(await s.choose(null,'*DO NOT.*',['Do not','Do'])===0){await s.read('You do not. It takes you a *moment*.');return;}
  s.bars(true);s.sfx('click');await s.wait(70);await s.read('Nothing happens.');if(World.ent('low9')){s.face('low9','left');await s.emote('low9','!');await s.say('low9','You *pressed* it. I\'ve stood next to that button for *nine years*.');}
  s.face('player','down');await s.wait(80);s.sfx('ding',{v:.35});await s.wait(50);await s.read('Thirty-nine floors down, very faintly, a *toaster* pops.');await s.wait(40);
  s.bars(false);await s.pan(4,5,60);s.sfx('ding');await s.wait(16);s.sfx('door');s.burst([2,3],'puff',6,{c:'#ffe8c0'});await s.wait(40);const k=flag('c9_toast')||2;
  await s.read(['The elevator has come up all by itself. There\'s one slice of toast in it, on a *napkin*.',k===1?'It\'s very *light*.':k===3?'You did say *open*. It\'s an open-faced sandwich.':'It\'s *medium*. It\'s exactly medium.']);await s.camBack(40);
  setFlag('c9_blue');await s.give('picnic',1,{text:'You got a *PICNIC*! It is mostly toast.'});s.bars(false);
}
async function duo9(s){
  if(flag('c9_dn'))return;s.bars(true);s.rest('swatlabs',26,12,'left');
  if(!flag('c9_dnmet')){
    s.music(null);await s.pan(32,9,40);
    await s.say('deet',['It\'s all *feathers*, Nella. You just sink. I\'m *sinking*.']);await s.say('nella',['Get *off* it, Deet. That\'s Ms. Winks\'s *bed*.']);await s.say('deet','She sent it *down* here. Eight years ago. There\'s a label on it. *"Not needed."*');await s.wait(50);await s.say('nella','...Who doesn\'t need a *bed?*');
    await s.walk('player',[32,12]);s.face('player','up');fan9();await s.camBack(20);await s.emote('nella','!');await s.say('nella','Deet. How many *bugs* is that?');
    await s.say('deet','One. Two. Three...');await s.wait(50);await s.say('deet','...That\'s the *office supplies*, Nella. That\'s *all* of them.');setFlag('c9_dnmet');}
  else{await s.walk('player',[32,12]);s.face('player','up');}
  s.face('deet','down');s.face('nella','down');await s.say('nella','Okay. Last chance. If we win this, we get an office with *carpet*.');await s.say('deet','We\'ve never had carpet.');s.bars(false);
  await s.battle(kept9('c9_tryd',{name:'DEET & NELLA',name2:'DEET & NELLA',sprite:'deet',sprite2:'nella',who:'nella',team:[['mosquitoad',40],['cockroach',40],['bedbug',41],['centipede',41]],bg:'lab',music:'boss',money:1600,boss:true,intro:'This one\'s for the *carpet!*',lose:'We didn\'t *really* want carpet.',
    events:[{when:'faint',index:0,once:true,do:async ui=>{await ui.say('deet','That\'s okay, *Nigel*. You did your best.');await ui.wait(30);await ui.say('nella','You *named* them?');}},{when:'faint',index:1,once:true,do:async ui=>{await ui.say('nella','Oh, *Janet*. ...No, good job. *Good* job, Janet.');await ui.wait(30);await ui.say('deet','You named *yours*.');}},{when:'faint',index:2,once:true,do:async ui=>{await ui.say('nella','Deet? What do I call the *last* one?');await ui.say('deet','You can call him whatever you *like*, Nella.');}}]}));
  s.bars(true);s.music(null);await s.wait(40);
  await s.say('nella','Every time. *Every* time, Deet.');await s.wait(60);await s.say('deet','Nella? Do you *like* this job?');await s.wait(90);await s.say('nella','...You\'re asking me that *now?*');await s.wait(40);
  await s.say('nella','...I wanted to do *picnics*.');await s.say('deet','I know. You talk about it every *stakeout*.');await s.say('nella',['Real ones. With a *blanket*. And little forks.']);s.face('deet','nella');await s.wait(50);await s.say('deet','I\'d come.');s.face('nella','deet');await s.wait(70);await s.emote('nella','heart',50);
  await picnic9(s);
  s.music('small');s.face('nella','player');s.face('deet','player');await s.say('nella',['Here. Hats. They *itch*.','And here are our *badges*. The elevator behind us needs *two*. That\'s why they made us partners.']);
  await s.gear('hat','swathelm');await s.show('gift_swatbadge','You got 2× *SWATCO BADGE*!',{n:2});await s.say('deet',['It goes up to forty. The little guy\'s up there, in a box. He ate my *lanyard*.','Tell him we\'re sorry. He was so *little*. And he was warm.']);
  setFlag('c9_dn');await s.all(s.walk('deet','d3',{ghost:true}),s.walk('nella','d3',{ghost:true}));await s.say('nella','We\'re taking the *van*.');await s.say('deet','It\'s a *company* van.');await s.say('nella','It\'s a *picnic* van, Deet.');s.refresh();await s.wait(20);await s.read('They walk off around the van, arguing about *forks*.');
  s.mapMusic();s.bars(false);await s.quest('c9_winks');
}
/** Four minutes off, in the middle of a burglary. Everybody gets their breath back before floor forty. */
defObj('ch09_picnic',{w:3,h:2,flat:true,solid:false,size:[56,36],art(p){const y=ramp('#f0c838');for(let j=2;j<34;j++)for(let i=2;i<54;i++){const e=Math.min(i-2,j-2,53-i,33-j),b=e<5&&((i+j)>>2)%2===0;p.set(i,j,b?'#2c2838':e<5?y[3]:((i>>2)+(j>>2))%2?y[4]:mixHex(y[3],y[4],.45));}
  p.rect(2,33,52,1,y[1]);p.line(20,6,20,29,y[2]);p.line(37,6,37,29,y[2]);
  p.ell(29,18,9,5.4,'#8c94ac');p.ell(29,17,9,5.2,'#f4f6ff');p.ell(29,17,6.5,3.6,'#dce2f4');for(const[a,b]of[[24,17],[30,15],[31,20]]){p.poly([[a,b+2],[a+6,b+2],[a+3,b-3]],'#fff4dc');p.rect(a,b+2,7,1,'#c89458');p.rect(a+2,b,3,1,'#70b84c');p.set(a+3,b-1,'#ffd840');}
  const f=ramp('#c84c5c');p.rect(12,9,6,11,f[2]);p.rect(12,9,2,11,f[4]);p.rect(12,7,6,3,'#d8dcec');p.rect(12,19,6,1,f[0]);p.ell(12,25,3,2,'#fff');p.ell(12,25,2,1.2,'#8c5030');p.ell(20,27,3,2,'#fff');p.ell(20,27,2,1.2,'#8c5030');
  for(let i=0;i<4;i++){p.line(42+i*2,12,41+i*2,24,'#a8b0c8');p.line(42+i*2,12,43+i*2,24,'#e8ecf8');}p.ball(45,28,2.4,2.4,ramp('#e05048'));p.outline();}});
async function picnic9(s){
  await s.say('deet','...There\'s a big yellow *sheet* in the van.');await s.walk('deet','d6 r1',{ghost:true,speed:6});s.sfx('door');await s.wait(24);await s.walk('deet','l1 u6',{ghost:true,speed:6});s.face('deet','down');s.sfx('whoosh');setFlag('c9_picnic');s.refresh();for(const x of[31,32,33])s.burst([x,11],'puff',4,{c:'#ffe890'});await s.wait(40);s.music('small');
  s.face('deet','down');s.face('nella','down');await s.say('deet','And I\'ve got *tweezers*.');await s.wait(40);await s.say('nella','...Little *forks*.');await s.wait(80);
  await s.fadeOut(30);await s.wait(20);await s.read(['It\'s egg salad sandwiches. Nobody says anything for about *four minutes*.','Fourteen bugs show up. Nella says that\'s how you know it\'s a *real* picnic.']);s.heal();await s.wait(20);await s.fadeIn(30);await s.wait(30);
  await s.say('nella','No *wasps*, Deet.');await s.say('deet','There are never any wasps where we *are*, Nella.');await s.wait(50);
}
async function liftUp4(s){await s.read('You put both badges in. The elevator doesn\'t say anything for a while.');await s.wait(50);await s.say('lift9',['(Forty.)','(Ms. Winks talks to me, you know. On the way up. On the way down.)','(...Be *nice*.)']);}

// ═════════════ floor 40 ═════════════
/** The city behind the glass goes out, one window at a time. C9.dark 0..1 */
/** From launch day until it's all over, she is asleep on somebody else's green, and nobody stands round an empty bed. */
const out9=()=>!!flag('c14_winksmoved')||(questReached('c12')&&!flag('gameDone'));
const CLOCK9={4:[5,5,7,1],0:[7,5,5,7],1:[1,1,1,1]};
function topOver(X,cx,cy,t){
  if(C9.darkTo!==undefined&&C9.dark!==C9.darkTo)C9.dark+=Math.sign(C9.darkTo-C9.dark)*Math.min(C9.darkTo?.006:.01,Math.abs(C9.darkTo-C9.dark));
  draw9(X,cx,cy,t);
  if(flag('winksAsleep')){X.fillStyle='#20243c';X.fillRect(174,135,13,6);X.fillStyle='#ff5868';[[1,'4'],[7,'0'],[10,flag('c9_roof')?'4':'1']].forEach(([x,c])=>CLOCK9[c].forEach((b,j)=>{for(let i=0;i<3;i++)if(b>>(2-i)&1)X.fillRect(174+x+(c==='1'?-1:0)+i,136+j,1,1);}));X.fillRect(179,139,1,1);}
  if(flag('winksAsleep')&&flag('c9_tucked')&&!out9()&&t%260<150)drawBubble(X,4*TS+4,9*TS-10,'zzz',t);
}
defMap('swattop',{
  name:'FLOOR 40',theme:'ch09_top',bg:'tower',music:()=>flag('winksAsleep')?'memory':'winks',light:()=>flag('winksAsleep')?'#8c88cc':'#6c70b8',lantern:44,start:[10,14],startDir:'up',gates:{lift:[10,14],stairs:[19,5]},
  /*ROWS swattop*/rows:[
    '######################',
    '######################',
    '######################',
    '######################',
    '#""""""""""""""""""""#',
    '#"__________________"#',
    '#"______cccccc______"#',
    '#"______cccccc______"#',
    '#"______cccccc______"#',
    '#"______cccccc______"#',
    '#"______cccccc______"#',
    '#"______cccccc______"#',
    '#"______cccccc______"#',
    '#"______cccccc______"#',
    '#"______cccccc______"#',
    '#"""""""""cc"""""""""#',
    '##########cc##########',
  ],/*END*/
  objects:[
    ['ch09_view',1,2,{text:['The whole city. All its little lights.','There are pencil marks on the glass, in fives. She\'s been *counting* them.']}],
    ['stairs_up',19,3,{door:{to:'swatroof',at:'stairs',dir:'down',dx:0,need:'c9_tucked',no:s=>flag('winksAsleep')?s.read('Not yet. Something *clicks* in the elevator shaft.'):s.read('The stairs to the roof. You can hear *rain*. But your pillbug is in this room somewhere.')}}],
    ['desk_winks',9,8,{label:'Look',talk:s=>deskTalk(s)}],['ch09_kingbox',14,8,{if:'!c9_king',label:'Look',talk:s=>kingBox(s)}],['ch09_kingbox',14,8,{open:true,if:'c9_king',text:'It\'s padded, on the inside. There\'s a small round *dent*, and some crumbs.'}],
    ['ch09_fax',7,8,{if:()=>!flag('c9_fax'),text:['A fax machine. The last thing it said was: *"YOUR QUIET IS NEARLY READY. THANK YOU FOR HOLDING."*']}],['ch09_fax',7,8,{long:true,if:()=>flag('c9_fax')&&!flag('c9_ate')}],['ch09_fax',7,8,{if:'c9_ate',text:'It\'s off. It looks as if somebody *asked* it to be.'}],
    ['ch09_dent',3,9,{if:'!c9_tucked'}],['ch09_bed',3,9,{who:true,if:()=>flag('c9_tucked')&&!out9(),label:'Look',talk:s=>s.read(L4('Forty winks, at last. She\'s working through ten years of them.','She\'s snoring. It\'s very *elegant*.','Somebody\'s put the crayon *whale* where she\'ll see it.'))}],
    ['ch09_bed',3,9,{if:()=>flag('c9_tucked')&&out9(),label:'Look',text:['It\'s empty. It\'s been *made*. There\'s a note on the pillow.','*"GONE OUT. TO SOMEWHERE WITH GRASS. C.W."*']}],['telescope',2,5,{text:'It\'s pointed at a bakery. The *baker* gets up at four, too.'}],['coffee_mountain',16,10,{text:['Coffee cups. They\'ve been stacked by *year*.']}],['coffee_mountain',17,10],['coffee_mountain',17,11],['pill_bottle_pile',2,13,{text:['*WARM MILK, POWDERED. WHALE SOUNDS, VOL. 40. CHAMOMILE. PILLOW MIST.*','They\'re all empty. None of them has the "it worked!" box checked.']}],['pill_bottle_pile',1,12],
    ['sofa_corp',16,13,{color:'#7c4864',text:'One end is all worn out. She *sits* here, every night, and doesn\'t sleep.'}],['lamp_floor',19,13],['lamp_floor',1,7],['plant_corp',8,15],['plant_corp',13,15],['ch09_coat',17,7,{text:['A coat on a stand. A long *driving* coat, ten years out of style.','There\'s a little *grass* stuck to it. It has its own little *spotlight*.']}],
  ],
  npcs:[
    {id:'winks',x:12,y:5,dir:'up',noturn:true,if:()=>!flag('c9_beat'),talk:s=>winks9(s)},{id:'winks',x:10,y:10,dir:'left',noturn:true,if:()=>flag('c9_beat')&&!flag('winksAsleep'),talk:s=>quietNight(s)},
    {id:'murmur9',x:7,y:10,dir:'left',noturn:true,if:()=>flag('c9_tucked')&&!out9(),talk:s=>s.say('murmur9',G.quest==='c9_roof'?'(The *stairs*. Over there, in the northeast corner. Up to the roof, and *tiptoe*.)':L4('(Goodnight.)','(I\'ve never been anywhere this quiet on *purpose*.)'))},
    {id:'lull9',x:2,y:9,dir:'right',noturn:true,if:()=>flag('c9_tucked')&&!out9(),talk:s=>reply9(s)},
    {id:'osbert9',x:7,y:12,dir:'left',noturn:true,if:()=>flag('c9_tucked')&&!out9(),talk:s=>s.say('osbert9',G.quest==='c9_roof'?['...stairs. corner. by the *coat*. go on up.','...i can whisper. nobody ever *asked*.']:L4('...goodnight.','...i can whisper. nobody ever *asked*.'))},
    {id:'nella',x:5,y:12,dir:'up',noturn:true,if:()=>flag('c9_tucked')&&!out9(),talk:s=>s.say('nella',G.quest==='c9_roof'?'Something big is waiting for you on the *roof*. The stairs are in the corner, up by her coat.':L4('We were *leaving*. Then Deet said "what about the bed?"','It isn\'t work. It\'s *furniture*.'))},
    {id:'deet',x:3,y:12,dir:'up',noturn:true,if:()=>flag('c9_tucked')&&!out9(),talk:s=>s.say('deet',L4('I sank. Didn\'t I say? You *sink*.','There\'s a wasp on the *window*, Nella. No. It\'s just looking.'))},
  ],
  exits:[Object.assign({x:10,y:16,w:2,h:1,fixed:true},lift9('swatlabs','up','c9_l40d',async s=>{await s.say('lift9','(Is she okay? ...Don\'t tell me.)');},{need:()=>!flag('winksAsleep')||flag('c9_done'),no:'Not the elevator. It *dings*, and that would wake her up. Take the *stairs*, in the northeast corner.'}))],
  drawOver:topOver,update(){update9();},onStep(x,y){if(flag('c9_tucked')&&World.player.run&&!Script.running&&!(C9.shh&&World.t-C9.shh<240)){C9.shh=World.t;Script.run(async s=>{s.sfx('step');await s.all(s.emote('murmur9','!'),s.emote('lull9','!'),s.emote('nella','!'),s.emote('deet','!'),s.emote('osbert9','!'));await s.say(null,'*(SHHHHH!)*');});}},
  lights(glow,t){for(let i=0;i<8;i++)glow(24+i*40,2*TS+4,58,'#ffffff',Math.max(.12,.85*(1-C9.dark)));for(const[x,c]of[[4,'#ff80d0'],[10,'#80c0ff'],[16,'#b080ff']])if(C9.dark<.6)glow(x*TS,6*TS,80,c,.7);glow(10*TS,8*TS,56,'#ffe0a0',.9);glow(18*TS,8*TS,34,'#fff0d0',.8);glow(20*TS,4*TS,34,'#a0c0ff',.6);if(!flag('c9_king'))glow(14*TS+8,8*TS,40+Math.sin(t*.06)*6,'#a0ffe0',.8);if(flag('c9_tucked'))glow(4*TS+8,10*TS,66,'#ffd8b0',.8);},
  onEnter:async s=>{
    C9.dark=0;C9.darkTo=0;if(flag('c9_beat')&&!flag('winksAsleep')){await quietNight(s);return;}if(flag('winksAsleep')&&!flag('c9_tucked')){await tuck9(s);return;}
    if(!flag('winksAsleep'))s.rest('swattop',10,14,'up');if(flag('c9_40'))return;s.bars(true);s.music(null);await s.wait(30);await s.walk('player','u1');await s.pan(4,10,70);await s.wait(50);await s.read('There\'s a patch of carpet that\'s cleaner than the rest. It\'s exactly the size of a *bed*.');await s.pan(11,6,60);s.music('winks');await s.wait(60);
    await s.say('winks','Four hundred and nine windows. Four hundred and ten.',{pic:null});await s.wait(70);await s.say('winks',['That\'s the baker. He\'ll be asleep in a minute.','He just *lies down*. And off he goes.'],{pic:null});await s.wait(50);await s.camBack(40);setFlag('c9_40');s.bars(false);},
});
MAPS.swattop.onLoad=()=>{C9.dark=C9.darkTo=0;if(!flag('c9_40')||(flag('c9_beat')&&!flag('c9_tucked')))Script.run(s=>MAPS.swattop.onEnter(s));};
/** There's a box for it. "Reply." */
async function reply9(s){
  if(flag('c9_reply')){await s.say('lull9',L4('(No complaint. I looked in the drawer *twice*.)','(I might lie down myself. ...I might *really*.)'));return;}
  const c=flag('c9_comp')||1;s.face('lull9','player');await s.say('lull9','(About your *complaint*.)');s.sfx('paper');await s.wait(40);await s.read(`He filled out the box. The one that says *"Reply"*.`);
  await s.read(['*"Pillbug, theft of. RETURNED. We are sorry. He is very nice."*','*"Quiet, too much. AGREED. We have turned it down."*','*"Toast, temperature of. We are told this was the DOOR."*'][c-1]);await s.wait(50);
  await s.say('lull9',['(That\'s the first one I\'ve ever answered.)','(You get a prize. There was *always* a prize.)']);setFlag('c9_reply');await s.give('growjelly',1);s.face('lull9','right');
}
const deskTalk=async s=>{await s.read(flag('winksAsleep')?['The clock on the desk says *four minutes past four*.','It has been a long time since it said that.']:['The clock on the desk says *4:00*. It isn\'t four yet. It\'s just always four *here*.','A row of mugs. The oldest one has a *lid* on it. Don\'t lift the lid.']);if(!flag('winksAsleep')&&!flag('c9_beat'))await s.read('And a contract, all in capital letters. There\'s a check mark by *"QUIET"*, and a very small *9* next to it.');};
const kingBox=async s=>{await s.read('It\'s a box with thick, soft walls. Something the size of a pea is walking around and around in it.');await s.emote('player','heart',40);if(!flag('c9_beat'))await s.say('winks','I wouldn\'t open that. He\'ll only start *humming* again.',{pic:'winks'});};
async function winks9(s){
  s.bars(true);const p=World.player;if(p.x!==12||p.y!==6)await s.walk('player',[12,6]);s.face('player','up');
  if(!flag('c9_talked')){
    await s.wait(40);await s.say('winks','You\'re very *loud*, you know.');await s.wait(40);s.face('winks','down');await s.wait(60);
    await s.say('winks',[slip9()?'Not your feet. I like the *slippers*. I mean the rest of you.':'Not your feet. Your feet were very *polite*. I mean the rest of you.','That *song*. You\'ve got it all over you. Like *pollen*.']);await s.wait(30);
    await s.say('winks',['I was driving home. Ten years ago. I had a *meeting* in the morning.','And the sky went white, outside some little village, and something... *sang*.']);await s.wait(50);
    await s.say('winks',['Everybody else got to forget it. I went back and asked.','There was a small child there, with grass on both knees, fast asleep in a *hedge*. I put my coat over them.']);await s.emote('player','...',60);
    await s.say('winks','And I got back in my car. And I have not slept *since*.');await s.wait(80);s.music(null);
    await s.say('winks','You slept right through it. You\'ve slept every night since.');await s.wait(70);await s.say('winks','I think you got *my* sleep, too.');await s.wait(80);s.music('winks');
    const c=await s.choose('winks','So. What is it that you *want?*',['Give him back','I\'m sorry','Have you tried warm milk?']);
    await s.say('winks',c===0?['The little one? He\'s louder than all of them. I put my ear to the box, and it\'s the same *tune*.','I\'m not going to hurt him. I\'m only going to turn him *off*.']:c===1?['...You\'re the first one to say that. It\'s very inconvenient.','I\'m still going to have to turn him *off*.']:['I named a *bug* after it.','You\'ll see. He doesn\'t work either.']);
    setFlag('c9_talked');}
  else await s.say('winks',L4('You came back. People don\'t, usually.','Still here. I\'m *always* still here.'));
  await s.say('winks',['I bought some quiet, you see. *All* of it. It comes tonight.','And I can\'t have you here, making *noise*, when it does.']);s.bars(false);
  await s.battle(kept9('c9_tryw',{name:'CORDELIA WINKS',sprite:'winks',who:'winks',boss:true,bg:'ch09_pent',music:'winks',money:4000,
    team:[['silkmoth',40,{nick:'WARM MILK'}],['cricket',41,{nick:'WHALE SONG'}],['watchbeetle',41,{nick:'COUNTING'}],['nullmoth',42,{nick:'SILENCE'}],['luna',43,{nick:'BEDTIME'}]],
    intro:'Do be quick. I have to be up at *four*. I\'m up at four every day.',lose:'That was my last idea.',
    events:[
      {when:'faint',index:0,once:true,do:async ui=>{await ui.say('winks','Warm Milk. No. He *never* works.');}},
      {when:'turn',turn:4,once:true,do:async ui=>{ui.music(null);await ui.wait(30);await ui.say('winks','...*hhhaaaaah*.');await ui.wait(60);await ui.say('winks',['No. No, that was only a yawn.','I get my hopes up. It\'s *embarrassing*.']);ui.music('winks');}},
      {when:'faint',index:2,once:true,do:async ui=>{ui.music(null);await ui.wait(30);await ui.say('winks',['They sent me a free *sample*. Of the quiet.','Would you like to hear it?']);ui.sfx('powerdown');ui.quiet(.85);await ui.wait(50);}},
      {when:'faint',index:3,once:true,do:async ui=>{ui.sfx('bloom');ui.quiet(0);ui.flash('#fff0d0',20);ui.music('winks');await ui.wait(20);await ui.say('winks','Oh. It looked so much *nicer* in the ad.');}},
      {when:'hp',index:4,below:.5,once:true,do:async ui=>{ui.hum(50);await ui.wait(50);await ui.say('winks',['There. *There*. Did you hear that? The first half?','And then it *stops*. And I lie there, and I wait for the rest.']);}},
    ]}));
  setFlag('c9_beat');s.save();s.refresh();await quietNight(s);
}
/** The quiet arrives. Everything here can be started again from the top. */
async function quietNight(s){
  if(flag('winksAsleep'))return tuck9(s);
  s.bars(true);s.music(null);C9.dark=0;C9.darkTo=0;setFlag('c9_fax',0);setFlag('c9_ate',0);s.refresh();s.place('player',12,11,'left');s.place('winks',10,10,'right');s.face('winks','player');await s.wait(50);
  await s.say('winks',['Well. That\'s that.','You might as well sit down. There isn\'t a *chair*. I walk, mostly.']);await s.wait(60);
  s.sfx('phone');await s.wait(50);s.face('winks','up');setFlag('c9_fax');s.refresh();s.sfx('paper');await s.wait(40);s.sfx('paper');await s.wait(40);
  await s.read('The fax machine is printing. It goes on for a long time.');await s.say('fax9',['*GOOD EVENING. YOUR QUIET IS READY.*','*IT WILL BE DELIVERED NOW. THANK YOU FOR HOLDING.*']);
  await s.say('winks','I didn\'t say *tonight*. I wanted to...');await s.wait(20);s.sfx('powerdown');s.quiet(true);C9.darkTo=1;await s.pan(10,5,60);await s.wait(110);
  await s.read(['The city goes out. One window, and then a street, and then all the streets.','It isn\'t just dark. It\'s as if somebody had *erased* it.']);await s.wait(40);await s.camBack(40);
  if(G.swarm&&G.swarm.length){World.spawnFollower();fan9();const sw=World.tail.filter(f=>/^swarm/.test(f.id));for(const f of sw){f.moving=false;f.px=f.x*TS;f.py=f.y*TS;f.dir='up';f.hidden=true;}
    await s.all(...sw.map(async(f,i)=>{await s.wait(i*8);f.hidden=false;for(let k=14;k>=0;k--){f.z=k*k*.3;await s.wait(1);}s.sfx('tick',{v:.3});World.burst(f.px+8,f.py+13,'dust',3,{c:'#b8b0d0',v:.5});}));await s.wait(30);}
  await s.read(G.swarm&&G.swarm.length?'Behind you, fourteen bugs come down out of the air, one at a time. They sit on the carpet.':'Your bugs sit down on the carpet.');await s.wait(50);
  s.face('winks','player');await s.say('winks','         ');await s.wait(40);await s.read('She says something. Nothing comes *out*.');await s.wait(30);s.face('winks','up');await s.wait(16);s.face('winks','left');await s.wait(16);s.face('winks','down');await s.wait(30);await s.read('She says it again, *louder*. She puts her hand up to her own throat.');
  await s.say('fax9',['*PLEASE SEE CLAUSE 9.*','*"THE BUYER IS ALSO A NOISE."*']);await s.wait(110);
  // something the size of a pea
  await s.pan(14,9,40);const box=World.objs.find(o=>o.type==='ch09_kingbox');for(let i=0;i<4;i++){if(box)box.hurt=true;await s.wait(12);if(box)box.hurt=false;await s.wait(26);}
  setFlag('c9_king');s.refresh();s.spawn({id:'king9',bugSprite:'pillbug',x:14,y:9,dir:'left',solid:false});await s.jump('king9',2);await s.wait(20);await s.emote('king9','!');await s.walk('king9','d1 l1 d1',{speed:16,ghost:true});await s.camBack(30);await s.walk('king9','l2',{speed:16,ghost:true});s.face('king9','right');await s.wait(40);await s.emote('king9','heart',50);
  await s.read(['Something bumps into your shoe. It\'s your *pillbug*. He ate his way out of the box.','He bumps you again, in case you missed it.']);await s.wait(30);s.face('king9','left');await s.wait(50);await s.read('Then he looks up at *her*.');await s.wait(40);await s.walk('king9','l1',{speed:22,ghost:true});await s.wait(60);
  await s.read('He starts to hum. He isn\'t very big, so it isn\'t very *loud*.');s.sfx('hum',{v:.35});World.quietTo=.72;s.burst('king9','spark',4,{c:'#a0ffe0',g:-.02});await s.wait(100);
  await s.say('winks','...oh.');await s.wait(40);await s.say('winks','That\'s it. That\'s *it*. That\'s the part I know.');await s.wait(50);await s.say('winks','And then it always just...');await s.wait(80);
  await s.read('He thinks about it. Then he hums the *rest*.');s.sfx('hum',{v:.6});World.quietTo=.4;for(let i=0;i<5;i++){s.burst('king9','note',4,{c:['#a0ffe0','#ffe890','#f0a0ff'][i%3],g:-.02});await s.wait(26);}s.music('small');await s.wait(50);
  await s.say('winks',['At the end, it goes *down*.','Ten years. I always thought it went *up*.']);await s.wait(60);await s.all(s.walk('winks',[5,10],{speed:22,ghost:true}),s.pan(8,10,110));s.face('winks','down');await s.wait(30);await s.read('She sits down on the clean patch of carpet, in a very expensive suit.');await s.wait(40);
  await s.say('winks',['That\'s so much better. That\'s so... that\'s a real *ending*.','You know, I really should call the bak...']);await s.wait(150);
  setFlag('winksAsleep');s.save();World.quietTo=.4;await s.emote('winks','zzz',90);await s.wait(30);await s.read('She\'s *asleep*. She didn\'t even get to the end of the word.');await s.wait(40);await tuck9(s);
}
async function tuck9(s){
  if(flag('c9_tucked'))return;s.bars(true);const W=()=>World.ent('winks');if(!W())s.spawn({id:'winks',x:5,y:10,dir:'down'});if(!World.ent('king9'))s.spawn({id:'king9',bugSprite:'pillbug',x:11,y:11,dir:'left',solid:false});setFlag('c9_king');setFlag('c9_fax');s.refresh();if(!W())s.spawn({id:'winks',x:5,y:10,dir:'down'});if(!World.ent('king9'))s.spawn({id:'king9',bugSprite:'pillbug',x:11,y:11,dir:'left',solid:false});
  s.place('player',12,11,'left');await s.pan(8,10,1);World.quiet=Math.max(World.quiet,.4);World.quietTo=.4;C9.dark=1;C9.darkTo=1;
  s.sfx('paper');await s.wait(30);await s.say('fax9',['*DELIVERY 55% COMPLETE.*','*PLEASE DO NOT EAT THE*']);await s.wait(20);
  s.place('king9',8,10,'up');s.sfx('crunch');s.burst([7,8],'puff',6,{c:'#fffdf0'});await s.wait(36);s.sfx('crunch');s.burst([7,8],'puff',6,{c:'#fffdf0'});await s.wait(30);s.sfx('crunch');s.burst([7,8],'puff',8,{c:'#fffdf0'});await s.wait(30);
  await s.read(['Pillbugs eat paper. It\'s one of the *main* things they do.','He starts with the signature.']);setFlag('c9_ate');s.refresh();s.sfx('crunch');await s.wait(40);
  C9.darkTo=0;s.quiet(false);s.sfx('bloom',{v:.4});await s.pan(10,5,50);await s.wait(130);await s.read('The lights come back on. The river first, then the streets. The baker last.');await s.camBack(30);s.music('memory');
  await s.read(['The contract\'s gone. He\'s left the *corner*.','*"...FORM 1-A. BALANCE TO BE COLLECTED IN PERSON. - THE AUDITOR."*']);await s.wait(20);
  await kingHome(s);
  await s.read('And under the desk, tied to a paperweight so that it won\'t float off:');await s.give('gravcore',1);
  // the whole building, on tiptoe
  await s.pan(9,10,30);s.sfx('ding',{v:.3});await s.wait(50);await s.emote('player','!');s.face('player','down');const crew=[['nella',10,15,'u3'],['deet',11,15,'u2'],['murmur9',10,16,'u3 l1 u1'],['lull9',11,16,'u3 l3'],['osbert9',11,16,'u2']];for(const[id,x,y]of crew)if(!World.ent(id))s.spawn({id,sprite:CAST[id].sprite,x,y,dir:'up',solid:false});await s.all(...crew.map(([id,,,w],i)=>s.wait(i*10).then(()=>s.walk(id,w,{speed:18,ghost:true}))));for(const[id]of crew)s.face(id,'up');
  await s.say('murmur9','(*Shhh!* Not the *elevator*, I said!)');await s.say('nella','(We *quit*. This isn\'t work. We just brought up her *bed*.)');await s.wait(20);
  await s.fadeOut(30);s.sfx('squeak',{v:.4});await s.wait(40);await s.say('deet','(A little to the left.)');await s.say('nella','(*Your* left.)');s.sfx('squeak',{v:.4});await s.wait(40);await s.say('osbert9','...watch her head.');await s.read('It\'s the first time anybody has ever heard Osbert *whisper*.');
  for(const id of['nella','deet','murmur9','lull9','osbert9','winks'])s.despawn(id);setFlag('c9_tucked');World.refresh();s.place('player',9,12,'left');await s.pan(7,11,1);await s.fadeIn(50);await s.wait(130);
  await s.say('lull9','(It\'s one minute past four.)');await s.wait(80);await s.say('nella','(Somebody should wake her. Ask her what to *do*.)');await s.wait(110);await s.read('Nobody has the heart.');await s.wait(50);
  await s.say('murmur9',['(You\'d better go. The alarm went off. It\'s a *silent* alarm. It\'s been going for an hour.)','(Not the elevator. It *dings*. Take the *stairs* up to the roof, over in the northeast corner. *Tiptoe*.)']);await s.wait(30);
  s.face('player','up');await s.pan(18,6,50);s.sfx('gust');s.shake(1,14);await s.wait(50);await s.read('Something heavy is moving around up on the roof. It sounds *friendly*.');await s.camBack(40);s.bars(false);s.rest('swattop',10,13,'up');await s.quest('c9_roof');
}
/** He comes back exactly as he left, plus three levels' worth of thinking about it. */
async function kingHome(s){
  if(flag('c9_home'))return;s.place('player',12,11,'left');let k=World.ent('king9');if(!k){s.spawn({id:'king9',bugSprite:'pillbug',x:8,y:10,dir:'right',solid:false});}
  await s.walk('king9',[11,11],{speed:12,ghost:true});await s.emote('king9','heart',50);
  let b=[...G.party,...G.box].find(q=>q.key==='king');
  if(!b){b=G.flags.kingBug||newBug('pillbug',Math.max(35,partyLevel()-4),{key:'king'});b.key='king';delete G.flags.kingBug;const to=Math.min(MAX_LV,Math.max(b.lv+3,partyLevel()-1)),from=b.lv;while(b.lv<to){const r=giveXP(b,xpNext(b.lv)-b.xp);for(const m of r.learned)if(b.moves.length<4)b.moves.push(m);}b.hp=statsOf(b).hp;b.status=null;C9.up=b.lv-from;
    if(G.party.length<PARTY_MAX)G.party.push(b);else{let i=0;G.party.forEach((q,n)=>{if(n&&q.lv<G.party[i||1].lv)i=n;});i=i||G.party.length-1;const out=G.party[i];G.party[i]=b;G.box.push(out);C9.out=bugName(out);}}
  else C9.up=0;
  setFlag('c9_home');s.despawn('king9');World.spawnFollower();s.sfx('win');s.sfx('caught');await s.read(`*${bugName(b)}* climbs up your sleeve, turns around twice, and goes back in his usual pocket.`);
  if(C9.up)await s.read(`He went up *${C9.up} levels*. He\'s been doing laps.`);if(C9.out){await s.read(`Your team was full, so *${C9.out}* has gone to the BUG HOTEL, and is being very nice about it.`);C9.out=null;}
}

// ═════════════ the roof ═════════════
function skyline9(X,cx,cy,t){
  const g=C9.once('sky',()=>{const c=makeCanvas(1,216).getContext('2d'),k=c.createLinearGradient(0,0,0,216);k.addColorStop(0,'#101034');k.addColorStop(.45,'#3a2c68');k.addColorStop(.7,'#80468c');k.addColorStop(1,'#d06c90');c.fillStyle=k;c.fillRect(0,0,1,216);return c.canvas;});X.drawImage(g,0,0,240,216);
  X.fillStyle='#fff';for(let i=0;i<34;i++){X.globalAlpha=.3+.5*Math.abs(Math.sin(t*.02+i));X.fillRect((i*53)%240,(i*31)%90,1,1);}X.globalAlpha=1;X.fillStyle='#fff4d8';X.beginPath();X.arc(196,34,11,0,7);X.fill();X.fillStyle='#24204c';X.beginPath();X.arc(200,31,10,0,7);X.fill();
  const lay=(sp,c,seed,base,lit)=>{for(let i=-1;i<17;i++){const w=20,ox=-((cx*sp)%w),k=i+Math.floor(cx*sp/w),h=30+hash2(k,seed)*70,x=Math.round(i*w+ox),y=Math.round(base-h-cy*sp*.5);X.fillStyle=c;X.fillRect(x,y,w-2+(k%3),240);for(let b=0;b<14;b++)for(let a=0;a<4;a++)if(hash2(k*5+a,b,seed)<lit){X.fillStyle=['#ffe080','#ff90c8','#80e8ff'][Math.floor(hash2(a,b,k)*3)];X.fillRect(x+3+a*4,y+5+b*7,2,3);}if(hash2(k,seed,9)<.3){X.fillStyle=(t+k*20)%80<40?'#ff5068':'#702840';X.fillRect(x+8,y-5,2,2);}}};
  lay(.12,'#4c3478',3,190,.2);lay(.24,'#2c2458',7,226,.34);lay(.4,'#181638',11,270,.4);
}
defMap('swatroof',{
  name:'THE ROOF',theme:'ch09_roof',bg:'rooftop',music:'night',light:'#8088d0',weather:()=>'rain',lantern:46,start:[4,6],startDir:'down',gates:{stairs:[4,6]},backdrop:skyline9,
  /*ROWS swatroof*/rows:[
    '                        ',
    '                        ',
    '                        ',
    '  ____________________  ',
    '  _------------------_  ',
    '  _------------------_  ',
    '  _------------------_  ',
    '  _------------------_  ',
    '  _------------------_  ',
    '  _------------------_  ',
    '  _------------------_  ',
    '  _------------------_  ',
    '  _------------------_  ',
    '  _------------------_  ',
    '  _------------------_  ',
    '  _------------------_  ',
    '  _------------------_  ',
    '  ____________________  ',
    '                        ',
    '                        ',
  ],/*END*/
  objects:[
    ['stairs_down',4,4,{door:{to:'swattop',at:'stairs',dir:'down',dx:0}}],['rooftop_helipad',10,8],['antenna_quiet',17,3,{text:['The antenna that keeps the city *quiet*. It\'s been unplugged.','There\'s a note taped to the plug, in beautiful handwriting: *"please"*.']}],['water_tank',7,3,{text:'Rain on a water tank. It\'s the loudest thing in the whole building.'}],
    ['ac_unit',2,9],['ac_unit',2,10],['rooftop_vent',20,9],['rooftop_vent',20,15],['pipes',2,16],['pipes',18,16],['ch08_rail',2,18,{w:20}],['ac_unit',12,3],['ac_unit',13,3],['crate_stack',21,12],
    ['ch09_alarm',6,8,{text:'*(ALARM.)*'}],
    ['ch09_skylight',5,12,{who:true,if:()=>!out9(),label:'Look down',talk:async s=>{await s.read(flag('c9_done')?'She\'s taken *all* of the blanket.':['You can see right down into floor forty.','She\'s turned over. Somebody\'s turned the *lamp* off.']);}}],['ch09_skylight',5,12,{if:()=>out9(),label:'Look down',text:'An empty bed, very neatly *made*.'}],
    ['clothesline',17,13,{text:['A guard\'s uniform, out in the rain. The label says *GORDON*.','It\'s been up here since spring. It\'s *very* clean.']}],
    ['bench_city',15,6,{label:'Sit',text:['There\'s a lunch box under the bench. *"GORDON\'S. PLEASE."*','You can see the whole city from here. You can even hear it, a *little*.']}],['puddle_neon',8,6,{seed:0}],['puddle_neon',9,15,{seed:1}],['puddle_neon',3,9,{seed:2}],['puddle_neon',14,15,{seed:0}],
    ['pickup',20,5,{item:{id:'jelly',n:2,flag:'c9_it9'},if:'!c9_it9'}],
  ],
  npcs:[{id:'darner9',name:'GREEN DARNER',sprite:'big:dragonfly',x:13,y:11,dir:'left',noturn:true,solid:true,if:'!c9_done',light:{r:60,c:'#a0ffd8'},talk:s=>flyAway(s)}],
  drawOver(X,cx,cy,t){if(flag('c9_tucked')&&!out9()&&t%260<150)drawBubble(X,6*TS+8,12*TS-6,'zzz',t);},
  lights(glow,t){glow(6*TS+8,13*TS,44,'#ffd8b0',.8);glow(13*TS,11*TS,90,'#c8e8ff',.8);if(t%60<34)glow(6*TS+8,8*TS,60,'#ff5068',.9);glow(5*TS,5*TS,36,'#ffe0a0',.7);if(!flag('winksAsleep'))glow(19*TS,3*TS,80,'#c0a0ff',.8);},
  onEnter:async s=>{if(flag('c9_roof')||!flag('winksAsleep'))return;s.bars(true);await s.wait(20);await s.pan(13,11,70);await s.wait(60);await s.read(['The *dragonfly* from the big jar! She\'s waiting for you, over on the helipad, in the rain.','She looks as if she\'d wait all *night*.']);await s.camBack(40);setFlag('c9_roof');s.bars(false);},
});
async function flyAway(s){if(flag('c9_done'))return;
  if(!flag('winksAsleep'))return;s.bars(true);const c=await s.choose(null,'The *GREEN DARNER* lowers one shoulder. It\'s a very clear offer.',['Climb on','Not yet','Is there a seat belt?']);
  if(c===1){s.bars(false);return;}if(c===2){await s.wait(40);await s.read('She looks at you. She lowers it a little *more*.');}
  if(!flag('c9_flown')){await s.fadeOut(16);s.sfx('gust');await s.wait(20);const ride=s.mini('dragonfly',{must:true});Fx.to(0,18);await ride;setFlag('c9_flown');s.save();}await s.fadeOut(1);await landing9(s);
}
async function landing9(s){
  setFlag('c9_flown');s.swarm(null);setFlag('noTravel',false);await s.warp('mushicity',88,57,'up','none');World.quietTo=0;s.bars(true);s.music('memory');
  for(const[id,sp,x,y,d]of[['felix9','felix',89,56,'left'],['eng9','eng_repair',87,56,'right'],['cmd9','cmd_post',86,56,'right'],['nav9','nav_taxi',90,59,'left'],['darn9','big:dragonfly',84,58,'left']])s.spawn({id,sprite:sp,x,y,dir:d,solid:false});
  const fl=SWARM9.slice(0,8).map((id,i)=>{s.spawn({id:'sw'+i,bugSprite:id,x:i<2?87+i*2:[84,88,90,92,89,83][i-2],y:i<2?58:[60,59,60,60,60,56][i-2],dir:'up',solid:false});return'sw'+i;});
  await s.fadeIn(40);await s.wait(40);await s.jump('felix9');await s.say('felix9',['You came by *DRAGONFLY!*','I\'ve got a *van*. I\'m going to go home and look at my van and feel *terrible*.']);if(slip9()){await s.wait(30);await s.say('felix9','...In *slippers*.');}
  await s.say('eng9',flag('c9_blue')?['The door has gone cold.','Somebody in there pressed a *blue* button. I felt it in my *hands*.']:'The door has gone cold. The timing was *acceptable*.');
  s.face('cmd9','player');s.sfx('paper');await s.say('cmd9',['*Crew, small, gray, one.* Returned. Sign here.','There\'s a box for *condition*. I have put *"hungry"*.']);await s.wait(30);
  await s.read('Out on the road, a few thousand bugs are figuring out which way is home.');s.music('hum');await s.hum(90);
  for(let i=0;i<fl.length;i++){if(i===0||i===1)continue;s.burst(fl[i],'leaf',5);s.despawn(fl[i]);await s.wait(10);}await s.wait(20);
  if(!flag('c9_stay')){
    await s.read('They go off in every direction there is. Then there are just three left. They\'re not *going*.');const c=await s.choose(null,'You only have one spare pocket. Who gets it?',['The *cricket*, who sings','The *orchid mantis*, who poses','The *darner*, who lowers a shoulder']),id=['cricket','orchid','dragonfly'][c];setFlag('c9_stay');
    await s.bug(id,Math.max(39,partyLevel()-2),{text:`*${BUGS[id].name}* is staying. ${['It has already started on the *second* verse.','She takes the front seat. There isn\'t a front seat.','She folds up *much* smaller than you\'d think.'][c]}`});}
  for(const id of['sw0','sw1','darn9']){if(World.ent(id)){s.burst(id,'leaf',6);s.despawn(id);}}s.sfx('gust');await s.wait(40);
  // the phone
  s.sfx('phone');await s.wait(50);await s.say('felix9','That\'s *my* phone. Nobody *calls* my phone.');await s.say('jesse','*Is he okay?*',{pic:'jesse'});const c=await s.choose('jesse','Tell me he\'s okay.',['He\'s in my sleeve','He ate a contract','She\'s asleep, Jesse'],{pic:'jesse'});
  await s.say('jesse',c===1?['He *what?* ...All of it?']:c===2?['The *boss?* ...Good. That\'s good. I don\'t know why that\'s good.','But is *he* okay? Did he eat?']:['...Okay. Okay. Did he *eat?*'],{pic:'jesse'});await s.read('You tell them he left the *corner*.');await s.wait(70);await s.say('jesse','...Of *course* he did.',{pic:'jesse'});await s.wait(60);await s.read('It goes quiet on the phone. It\'s just the *ordinary* kind of quiet.');
  await s.say('jesse',['There\'s a bus. I don\'t know where it goes. I\'m getting *on* it.','I\'ll see you at *home*, okay?'],{pic:'jesse'});s.sfx('click');await s.wait(20);
  await s.say('felix9',['Hang on to that core tonight. It *likes* you.','We\'ll have your ship flying by *breakfast*. I\'ll do the wiring. ENG will do the toast.']);await s.fadeOut(40);await s.wait(30);
  for(const id of['felix9','eng9','cmd9','nav9'])s.despawn(id);s.heal();
  // home, by taxi
  s.sfx('engine');await s.wait(50);await s.say('nav9',['I will drive you home. I know the *way*.']);await s.wait(50);await s.say('nav9','That is the third time we have passed that *lighthouse*.');await s.wait(40);await s.read('There is no *ocean* here.');await s.wait(30);
  if(!flag('c9_glove')){setFlag('c9_glove');await s.say('nav9',['Something is rattling in the *glove box*. A lady left it. She got out at the first lighthouse.','You take it. I cannot *think* with that rattle.']);await s.give('growjelly',2);}await s.wait(20);
  setFlag('c9_done');s.rest('mosswick',28,26,'down');if(QUESTS.c10)await s.quest('c10');else G.quest='c10';s.bars(false);await s.warp('mosswick',28,26,'down');
}
/** (ALARM.) */
defObj('ch09_alarm',{w:1,h:1,frames:2,fps:2,size:[34,42],light:{x:8,y:-28,r:30,c:'#ff5068',a:.8},art(p,o,s,f){const m=ramp('#7c88a8');p.ell(17,40,8,2,C9SH);p.rect(16,18,3,22,m[2]);p.rect(16,18,1,22,m[4]);p.rect(2,17,30,12,'#f4f4f8');p.rect(2,17,30,1,'#fff');p.rect(2,28,30,1,'#a8b0c4');const c='#c83c50';for(let i=0;i<5;i++)p.rect(8+i*4,21,3,5,c);p.curve(6,20,4,23,6,27,c);p.curve(28,20,30,23,28,27,c);p.ball(17,11,6,6,ramp(f?'#ff5068':'#8c2c40'));p.rect(11,15,13,2,m[1]);if(f){p.line(6,8,2,6,'#ff90a0');p.line(28,8,32,6,'#ff90a0');p.line(17,2,17,0,'#ff90a0');}p.outline();}});
/** The ceiling of floor forty, from above. There is a bed in it. */
defObj('ch09_skylight',{w:3,h:2,size:[54,42],frames:2,fps:1,light:{x:24,y:-14,r:36,c:'#ffd8a8',a:.8},art(p,o,s,f){const m=ramp('#6c7898'),g=ramp('#d8a070');p.ell(27,39,26,3,C9SH);
  p.poly([[7,4],[47,4],[52,37],[2,37]],m[1]);p.poly([[8,6],[46,6],[49,33],[5,33]],g[2]);
  // the bed, a long way down
  p.poly([[17,10],[36,10],[38,30],[15,30]],'#6c4038');p.poly([[18,12],[35,12],[36,18],[17,18]],'#f4ecf4');if(o.who){p.ball(23,15,3,2.4,ramp('#dcd8e8'));p.rect(22,15,2,1,'#f0c8b0');}else p.ell(23,15,3,2,'#fff');p.ell(31,15,3,2,'#fff');
  p.poly([[17,18-(o.who?f:0)],[36,18-(o.who?f:0)],[37,29],[16,29]],'#c8506c');p.line(17,19,36,19,'#f0a0b0');for(let i=0;i<4;i++)p.line(19+i*5,21,22+i*5,27,'#98304c');
  // panes and glare
  p.line(20,5,18,34,m[3]);p.line(34,5,36,34,m[3]);p.line(6,19,49,19,m[3]);for(const[x,y]of[[10,9],[24,8],[38,9],[9,23],[40,22]]){p.line(x,y+5,x+4,y,'#fff4dc');p.line(x+2,y+5,x+5,y+1,'#ffe8c4');}
  p.rect(2,34,50,4,m[2]);p.rect(2,34,50,1,m[4]);p.rect(7,3,40,2,m[4]);p.outline();}});
/** Somebody has painted a parking space. */
defObj('ch09_bay',{w:5,h:4,flat:true,solid:false,size:[78,62],art(p){const y='#e0b83c',d='#a88430';p.rect(1,1,76,2,y);p.rect(1,1,2,60,y);p.rect(75,1,2,60,y);p.rect(3,3,72,1,d);
  for(let x=3;x<75;x++)for(let k=54;k<61;k++)p.set(x,k,((x+k)>>2)%2?y:'#4c5470');}});
defObj('ch09_plaque',{w:1,h:1,size:[20,24],art(p){const m=ramp('#7c88a8'),b=ramp('#d0a048');p.ell(10,22,7,1.8,C9SH);p.rect(9,12,3,10,m[2]);p.rect(9,12,1,10,m[4]);p.rect(6,20,9,2,m[1]);p.poly([[3,5],[17,5],[18,14],[2,14]],b[2]);p.line(3,5,17,5,b[4]);p.line(2,14,18,14,b[0]);for(const[y,w]of[[7,9],[9,11],[11,7]])p.rect(10-(w>>1),y,w,1,b[0]);p.outline();}});
