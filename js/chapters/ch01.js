'use strict';
// ─────────────────────────────────────────────────────────────
// Chapter 1 · THE MIX-UP
// Wake up, get the wrong bug, find out your house is a museum about you,
// and meet the Quiet for the first time.
// Clues planted: the cracked "—ING" jar, the pillbug x-ray, the photo caption,
// the three badges at HQ (one very small), the bite out of the bun, the hum in
// the well, Marshall's odd idea of humans, "why the ENTOMOLOGY department?"
// Mosswick has been whispering for ten years. You are the reason, and the cure.
// ─────────────────────────────────────────────────────────────
Object.assign(CAST,{
  hugo:{name:'HUGO',sprite:'kid1',v:1.5},birdie:{name:'CAMPER BIRDIE',sprite:'camper',v:1.2},dot:{name:'SHOPKEEPER DOT',sprite:'shopkeep',v:1.05},
  wendell:{name:'WENDELL',sprite:'old2',v:.7},agnes:{name:'AGNES',sprite:'old1',v:1},pipmum:{name:"PIP'S MOM",sprite:'woman2',v:1.1},
  c1_plum:{name:'BANDMASTER PLUM',sprite:'man5',v:.8},c1_len:{name:'DRIVER LEN',sprite:'man2',v:.75},c1_baker:{name:'BAKER',sprite:'chef',v:.9},
  c1_miss:{name:'MISS MARROW',sprite:'woman4',v:1.05},c1_ned:{name:'NED',sprite:'kid1',v:1.5},c1_ottie:{name:'OTTIE',sprite:'kid3',v:1.65},c1_fig:{name:'FIG',sprite:'kid4',v:1.4},
  c1_all:{name:'THE ENTIRE VILLAGE',v:1},
});
const c1_menu=()=>Input.mode==='touch'?'Tap *MENU*':`Press *${Input.label('start')}*`;
// ── props that only exist here ──────────────────────────────
/** Stone steps: sits in a gap in a one-tile cliff. */
defObj('ch01_steps',{w:3,h:1,flat:true,solid:false,oy:3,size:[56,30],art(p){const s=ramp('#c8bca4'),g=ramp('#8ab860'),W=ramp('#a89a86');
  for(let i=0;i<5;i++){const y=1+i*5.2|0;p.rect(4,y,48,6,s[3]);p.rect(4,y,48,1,s[4]);p.rect(4,y+4,48,2,s[1]);for(let x=4;x<52;x++)if(hash2(x>>2,i,4)<.2)p.set(x,y+2,s[2]);p.line(8+i*9%40,y,8+i*9%40,y+3,s[2]);}
  for(const x of[0,50]){p.grect(x,0,6,28,W);p.rect(x,0,6,2,W[4]);for(let y=5;y<27;y+=6)p.rect(x,y,6,1,W[0]);p.ball(x+3,1,3,2,g);}p.outline();}});
/** A stalk-high tile of ripe barley. You wade through it. */
defObj('ch01_barley',{w:1,h:1,solid:false,variants:6,size:[20,25],art(p,o,s){const y=ramp('#e8bc50'),d=ramp('#b08838'),r=seeded(s*31+5);
  p.ell(10,22,8,2,'#6f5a2455');
  for(let i=0;i<11;i++){const x=1.5+i*1.7+r()*.8,h=12+r()*6,l=(r()-.5)*4,b=23-(i%3);p.line(x,b,x+l,b-h,i%3===0?d[2]:y[2]);const tx=x+l,ty=b-h;p.rect(tx,ty-3,1,4,y[4]);p.rect(tx+1,ty-2,1,4,y[3]);p.set(tx-1,ty-1,y[3]);p.set(tx-(l<0?1:-1),ty-5,y[4]);}
}});
/** THE BOARD. o.n is the number on it. */
defObj('ch01_days',{w:2,h:1,label:'Read',size:[46,42],art(p,o){const w=ramp('#a8703c'),b=ramp('#f4ecd4');
  p.rect(8,20,4,20,w[2]);p.rect(8,20,1,20,w[4]);p.rect(34,20,4,20,w[2]);p.rect(37,20,1,20,w[0]);p.rect(2,4,42,24,w[2]);p.rect(2,4,42,1,w[4]);p.rect(2,27,42,1,w[0]);p.rect(4,6,38,20,b[3]);p.rect(4,6,38,1,b[4]);p.rect(4,25,38,1,b[1]);
  p.poly([[0,5],[23,0],[46,5]],w[1]);p.line(0,5,23,0,w[3]);
  const D={0:'757777757'},F=['111101101101111','010110010010111','111001111100111','111001111001111','101101111001001','111100111001111','111100111101111','111001001010010','111101111101111','111101111001111'];
  const n=String(o.n===undefined?3652:o.n),k=2,W=n.length*8-2;[...n].forEach((c,i)=>{[...F[+c]].forEach((v,j)=>{if(v==='1')p.rect(23-W/2+i*8+(j%3)*k,10+(j/3|0)*k,k,k,o.n===0?'#d8483c':'#3a4468');});});
  for(let x=9;x<38;x+=3)p.rect(x,22,2,1,'#9a8c70');if(o.n===0){p.line(9,9,12,12,'#d8483c');p.line(37,9,34,12,'#d8483c');}p.outline();}});
/** Two tins and ten years of string, from your window to Jesse's. */
defObj('ch01_string',{w:3,h:1,solid:false,size:[74,34],art(p){const t=ramp('#c8ccd8');p.curve(8,9,37,29,66,9,'#e8dcc0');p.curve(8,10,37,30,66,10,'#a8936c');
  for(const x of[3,64]){p.grect(x,4,8,10,t,{horiz:true});p.rect(x,4,8,1,t[4]);p.rect(x,8,8,3,x<9?'#d8483c':'#4878c8');p.rect(x,13,8,1,t[1]);}
  p.rect(36,18,4,5,'#f0b0c0');p.rect(37,17,2,1,'#fff');p.outline();}});
/** SHHH TOURS. The engine is off. The engine has been off since they turned into the village. */
defObj('ch01_coach',{w:5,h:2,label:'Look',size:[98,66],art(p){const b=ramp('#58a8c8'),c=ramp('#f4ead0'),g=ramp('#a8d8e8'),k='#30323e';
  p.ell(49,60,46,4,'#10285050');
  for(const[x,w,h,q]of[[20,14,8,'#c87848'],[35,10,11,'#7a5a98'],[46,16,7,'#d8a848'],[63,9,9,'#c85858']]){p.grect(x,14-h,w,h,ramp(q));p.rect(x+w/2-2,13-h,4,1,'#30323e');p.rect(x,14-h+(h>>1),w,1,ramp(q)[1]);}
  p.rect(14,13,64,2,'#8a90a0');
  p.poly([[4,20],[8,15],[86,15],[93,22],[95,38],[95,55],[3,55],[3,24]],c[2]);p.rect(6,15,80,2,c[4]);p.poly([[3,37],[95,37],[95,55],[3,55]],b[2]);p.rect(3,37,92,1,b[4]);p.rect(3,40,92,1,c[4]);p.rect(3,53,92,2,b[0]);
  for(let i=0;i<5;i++){const x=8+i*13;p.rect(x,20,11,13,g[1]);p.rect(x+1,21,9,11,g[3]);p.line(x+2,29,x+7,22,g[4]);p.line(x+3,30,x+8,23,g[4]);if(i%2===0){p.ell(x+5,28,2.4,2.6,'#e8b890');p.rect(x+3,30,5,2,['#d86058','#58a068','#6878c8'][i/2]);p.rect(x+3,25,5,1,'#604030');}}
  p.rect(74,20,9,32,g[1]);p.rect(75,21,3,30,g[3]);p.rect(79,21,3,30,g[2]);p.poly([[86,20],[90,20],[93,33],[86,33]],g[3]);p.line(87,31,90,22,g[4]);
  p.rect(20,43,42,7,c[3]);for(const[i,l]of[...'SHHH'].entries())p.sprite(24+i*9,44,l==='S'?['###','#..','###','..#','###']:['#.#','#.#','###','#.#','#.#'],{'#':'#d8483c'});
  for(const x of[18,78]){p.ell(x,56,7,6.5,k);p.ell(x,56,3.4,3.2,'#b8bcc8');p.set(x-1,55,'#fff');}p.rect(93,44,3,4,'#f8e068');p.outline();}});
/** Hopscotch, five years faded and re-chalked every morning. */
defObj('ch01_chalk',{w:2,h:4,flat:true,solid:false,size:[34,66],art(p){const c='#ffffffd0',q=(x,y)=>{p.rect(x,y,13,1,c);p.rect(x,y+12,13,1,c);p.rect(x,y,1,13,c);p.rect(x+12,y,1,13,c);};
  q(10,51);q(3,38);q(17,38);q(10,25);q(3,12);q(17,12);p.ring(16,6,8,5,c);for(const[x,y]of[[15,56],[8,43],[23,43],[15,30],[8,17],[23,17]])p.rect(x,y,2,4,['#f8c0d8d0','#c0e8f8d0'][(x+y)%2]);p.sprite(13,4,['#.#.#','.....','#...#','.###.'],{'#':c});}});
/** Four kinds of vegetable that nobody has ever tidied. */
defObj('ch01_veg',{w:1,h:1,variants:4,size:[18,20],art(p,o,s){const L=ramp('#5fae48'),v=(o.v===undefined?s:o.v)%4;p.ell(9,17,7,2,'#5a402880');
  if(v===0){p.ball(9,13,6,5,ramp('#e88838'));for(const x of[6,9,12])p.curve(x,9,x+(x-9)*.6,13,x,17,'#b85c20');p.rect(8,6,2,3,L[1]);p.set(10,6,L[2]);}
  else if(v===1){p.ball(9,13,6,5,ramp('#88c860'));p.ball(9,11,4,3.4,ramp('#b0e080'));p.curve(4,12,7,16,9,17,L[1]);p.curve(14,12,11,16,9,17,L[1]);}
  else if(v===2){for(const x of[4,9,14]){p.rect(x-1,14,3,3,'#f08038');p.line(x,13,x-2,7,L[3]);p.line(x,13,x+2,6,L[2]);p.line(x,13,x,5,L[4]);}}
  else{for(const x of[4,9,14]){p.line(x,17,x,6,L[1]);p.ball(x-1,10,1.6,1.6,ramp('#d84838'));p.ball(x+1,13,1.6,1.6,ramp('#e85848'));p.line(x,8,x+2,6,L[3]);}}
  p.outline();}});
/** A garden gnome with his fishing rod in the grass. Remember him. */
defObj('ch01_gnome',{w:1,h:1,label:'Look',size:[24,28],art(p){p.ell(11,25,6,2,'#10285050');p.grect(7,14,9,10,ramp('#4878c0'));p.rect(7,19,9,2,'#6a4428');p.rect(11,19,2,2,'#f8d048');p.rect(7,23,4,3,'#5a3c28');p.rect(12,23,4,3,'#5a3c28');
  p.ball(11.5,12,4,3.6,ramp('#f0b890'));p.poly([[7,13],[16,13],[14,18],[11,21],[9,18]],'#f4f4f8');p.rect(9,11,1,1,'#30303c');p.rect(13,11,1,1,'#30303c');p.poly([[6,10],[11,0],[17,10]],ramp('#d8483c')[2]);p.line(8,8,11,1,ramp('#d8483c')[4]);p.line(17,18,22,5,'#a87848');p.line(22,5,22,16,'#e8e8f0');p.outline();}});
/** One small shoe, on its way underground. */
defObj('ch01_shoe',{w:1,h:1,label:'Look',size:[22,16],art(p){const r=ramp('#d85048');p.ell(11,13,9,2,'#6a4c30');p.poly([[4,13],[4,5],[9,4],[11,8],[18,10],[19,13]],r[2]);p.rect(4,4,5,2,r[4]);p.line(11,8,17,10,r[4]);p.rect(4,12,16,2,'#f4f0e8');p.rect(10,7,3,1,'#fff');p.rect(12,9,3,1,'#fff');for(const x of[2,6,15,19])p.line(x,14,x-1,10,'#5a9c48');p.outline();}});
/** An ant hole, with somebody taking notes. */
defObj('ch01_ants',{w:1,h:1,label:'Look',frames:2,fps:2,size:[20,16],art(p,o,s,f){p.ball(10,11,8,4,ramp('#b88858'));p.ell(10,9,3,1.6,'#3a2418');const a='#3a2020',x=f?1:0;p.rect(14+x,5,2,2,a);p.rect(16+x,6,2,2,a);p.set(13+x,4,a);p.rect(12+x,7,2,2,'#f8f8f0');for(const[u,v]of[[2,12],[5,14],[16,14]])p.rect(u+x,v,2,1,a);}});
/** One of Margo's trail signs. o.down: flat on its back. o.ants: leaving. */
defObj('ch01_post',{w:1,h:1,label:'Read',frames:4,fps:9,size:[62,50],art(p,o,s,f){
  if(o.down){const q=new Px(62,46);OBJ.signpost.art(q,{left:true,right:true},0,0);p.ell(33,41,24,5,'#10285030');   // the same post, a quarter turn, seen from above
    for(let Y=18;Y<50;Y++)for(let y=0;y<41;y++){const c=q.d[y*62+Math.round(30+(Y-35)/.72)];if(c>>>24===255)p.d[Y*62+54-y]=c;}
    p.ball(12,37,5,3.4,ramp('#8a6440'));for(const x of[7,10,14,18])p.line(x,40,x-1,35,'#5a9c48');return;}
  if(!o.ants){OBJ.signpost.art(p,{left:true,right:true},0,0);return;}
  p.at(0,f%2);OBJ.signpost.art(p,{left:true,right:true},0,0);p.at(0,0);
  for(let i=0;i<11;i++){const x=14+i*3.2,y=44+(i%3)*1.6,k=(i+f)%2;p.rect(x,y,2,2,'#4a2420');p.set(x+2,y,'#6c3830');p.set(x+(k?0:1),y+2,'#2a1410');}}});
/** "MY DREAM", by everybody. */
defObj('ch01_dreams',{w:2,h:1,label:'Look',size:[38,40],art(p){const w=ramp('#a8743c');p.ell(19,37,17,2.4,'#10285050');for(const x of[4,31])p.rect(x,6,3,31,w[1]);p.rect(1,3,36,25,w[2]);p.rect(1,3,36,1,w[4]);p.rect(3,5,32,21,'#d8a468');
  const pg=(x,y,c)=>{p.rect(x,y,9,8,c);p.rect(x,y+7,9,1,'#00000030');p.set(x+4,y,'#e84850');};pg(4,6,'#fffdf0');pg(15,7,'#fdf2d0');pg(25,6,'#e8f4fc');pg(6,16,'#fdf2d0');pg(17,17,'#fffdf0');
  p.poly([[6,12],[8,8],[11,12]],'#48a050');p.rect(17,10,5,3,'#c86838');p.rect(17,12,1,2,'#c86838');p.ell(29,10,2,2,'#f8c838');p.rect(8,19,5,2,'#5878c8');p.line(19,22,24,19,'#d060a0');
  for(const[x,y]of[[11,12],[22,13],[32,12],[13,22],[24,23]])p.rect(x,y,2,1,'#707888');p.outline();}});
/** Headquarters. */
defObj('ch01_hq',{w:3,h:2,label:'Look',size:[60,48],art(p){const w=ramp('#8a5c38'),c=ramp('#c85850'),L=ramp('#6ab04c');p.ell(30,43,27,4,'#10285050');
  p.poly([[6,43],[30,8],[54,43]],w[0]);for(const[a,b]of[[4,28],[10,29],[16,31],[56,32],[50,31],[44,30]])p.limb([[a,44],[b,6]],2,1.4,w);
  p.poly([[8,40],[26,10],[34,10],[40,24],[27,40]],c[2]);p.clip();for(let i=0;i<7;i++){p.line(6+i*6,42,22+i*6,8,c[3],2);p.line(4,16+i*5,48,14+i*5,'#f4d8a8');}p.unclip();
  p.poly([[34,43],[38,24],[46,43]],'#2a1c20');p.ball(28,8,9,4,L);p.ball(36,7,6,3.4,L);p.rect(44,28,13,8,w[3]);p.rect(44,28,13,1,w[4]);p.sprite(46,30,['#.#.##.','###.#.#','#.#.###','#.#..##'],{'#':'#fff'});p.outline();}});
/** WHAT BEATS WHAT, in six colors of chalk. Hangs on the wall forever. */
defObj('ch01_chart',{w:5,h:1,label:'Read',size:[86,34],art(p){const w=ramp('#b88450'),b=ramp('#3c6858');p.rect(1,1,84,30,w[2]);p.rect(1,1,84,1,w[4]);p.rect(1,30,84,1,w[0]);p.rect(3,3,80,25,b[2]);for(let i=0;i<60;i++)p.set(4+hash2(i,1)*78,4+hash2(i,2)*23,b[3]);
  const K=['BEETLE','AQUATIC','FLYING','BEETLE','MOLD','COSMIC'],T=['BEETLE','FLYING','COSMIC','VENOM','MOLD','AQUATIC'];T.forEach((t,i)=>{const x=12+i*12.4,y=i%2?20:10;p.ell(x,y,4,4,TYPES[t].col);p.ring(x,y,4,4,'#ffffffb0');if(i<5){const v=i%2?10:20;p.line(x+4,y+(v>y?3:-3),x+8,v+(v>y?-3:3),'#f8f8f0');p.set(x+8,v+(v>y?-5:5),'#f8f8f0');p.set(x+6,v+(v>y?-3:3),'#f8f8f0');}});
  p.rect(3,28,80,2,w[3]);p.rect(20,27,6,1,'#fff');p.rect(30,27,5,1,'#f8d048');p.rect(60,27,7,2,'#a85848');p.outline();}});
/** One loaf-colored bun with a dent in it, on a doorstep. */
defObj('ch01_bun',{w:1,h:1,solid:false,size:[18,14],art(p){p.ell(9,11,8,2.4,'#f4f4f8');p.ball(9,7.5,6,4.4,ramp('#e0a050'));p.ell(9,5,3.4,1.3,'#fff4d8');p.outline();}});
/** Dr. Marshall painted this himself, from memory, having never seen one. */
defObj('ch01_eyes',{w:1,h:1,label:'Read',size:[20,28],art(p){p.rect(1,1,18,26,'#fbfaf2');p.rect(1,1,18,1,'#fff');p.rect(1,26,18,1,'#c8c4b4');p.rect(18,2,1,24,'#dcd8c8');const k='#30323e';
  p.sprite(7,3,['#####','#....','####.','#....','#####'],{'#':k});for(const x of[4,8,12])p.sprite(x,10,x<8?['###','##.','###']:['###','#..','###'],{'#':k});for(let x=4;x<16;x+=3)p.rect(x,15,2,2,k);for(let x=3;x<17;x+=2)p.set(x,19,k);for(let x=5;x<15;x+=2)p.set(x,22,'#d8483c');p.outline();}});
/** One slice a morning, just in case. */
defObj('ch01_toast',{w:2,h:1,label:'Look',size:[34,58],art(p){const w=ramp('#c8ccd8'),t=ramp('#d89848');p.rect(1,38,32,4,w[3]);p.rect(1,38,32,1,w[4]);for(const x of[3,29])p.rect(x,42,2,15,w[1]);p.rect(4,50,26,2,w[2]);
  for(let i=0;i<14;i++){const x=9+Math.sin(i*1.3)*1.6,y=35-i*2.4;p.rect(x,y,13,3,t[i%2?2:3]);p.rect(x,y,13,1,'#f8dca0');p.rect(x,y+2,13,1,t[1]);}
  p.ell(26,36,4,1.4,'#f4f4f8');p.rect(24,33,5,2,t[3]);p.rect(24,32,5,1,'#d83848');p.outline();}});
// ── quests ──────────────────────────────────────────────────
defQuest('c1',{text:'Talk to the doctor',map:'dept',at:'marshall'});
defQuest('c1_eyes',{text:'Read the eye chart on the wall',map:'dept',at:'eyes'});
defQuest('c1_pick',{text:()=>c1_old()?'Find the bug you were holding':'Choose your bug from the tray',map:'dept',at:'tray'});
defQuest('c1_out',{text:'Step outside',map:'mosswick',at:'pip'});
defQuest('c1_home',{text:'Go home. Your house is to the east',map:'museum',at:'pettibone'});
defQuest('c1_tour',{text:()=>tourSeen()<3?`Look at the exhibits (${tourSeen()} of 3)`:'Tell Mr. Pettibone what is wrong',map:'museum',at:()=>['ex_bed','ex_spoon','ex_photo'].find(k=>!flag(k))||'pettibone'});
defQuest('c1_north',{text:'Go north into Mossy Woods',map:'mossywoods',at:[27,43]});
defQuest('c1_margo',{text:'Find the warden, Hiker Margo',map:'mossywoods',at:'margo'});
defQuest('c1_shake',{text:()=>`Shake the fruit trees (${shaken()} of 3)`,map:'mossywoods',at:()=>['ft1','ft2','ft3'].find(k=>!flag(k))||'margo'});
defQuest('c1_signs',{text:()=>`Put up the trail signs (${signsUp()} of 3)`,map:'mossywoods',at:()=>['post1','post2','post3'].find(k=>!flag(k))||'post1'});
defQuest('c1_fish',{text:'Find Miss Plunk at the pond, by the village path',map:'mossywoods',at:'plunk'});
defQuest('c1_hatch',{text:'Walk until the chrysalis hatches',map:'mossywoods',at:()=>World.player&&World.player.x<20?[23,26]:[13,33]});
defQuest('c1_quiet',{text:'See what is wrong in the northwest',map:'mossywoods',at:[11,13]});
defQuest('c1_crest',{text:"Battle Margo at her cabin",map:'mossywoods',at:'margo2'});
/** Three starters, three type charts: first fights fit whichever bug you picked. An old team brought over from last time gets a proper match. */
const c1_up2=()=>flag('veteran')?clamp(Math.max(0,...G.party.map(b=>b.lv))-8,0,4):0;
const c1_fit=(firefly,ambush,strider)=>(({ambush,strider})[flag('starter')]||firefly).map(([id,lv])=>[id,lv+c1_up2()]);
/** Two mornings when nobody is at the Department: the day the ship comes down, and the day it goes up */
const c1_shut=()=>['c10','c10_hole','c12','c12_post','c12_board','c12_blue'].includes(G.quest);
/** Bugs that came with you from before the nap (an imported save) */
const c1_old=()=>flag('veteran')?G.party.concat(G.box).filter(b=>b.met==='Before the long nap').length:0;
const tourSeen=()=>['ex_bed','ex_spoon','ex_photo'].filter(flag).length;
const shaken=()=>['ft1','ft2','ft3'].filter(flag).length;
const signsUp=()=>['post1','post2','post3'].filter(flag).length;
/** What is still to do, in words, for whoever is telling you */
const c1_and=l=>l.length<2?l.join(''):l.slice(0,-1).join(', ')+' and '+l[l.length-1];
const c1_exhibits=()=>[['ex_bed','the *bed* on the left'],['ex_spoon','the *spoon* in the middle'],['ex_photo','the *photo* on the back wall']].filter(([k])=>!flag(k)).map(q=>q[1]);
const c1_posts=()=>[['post1','the *bridge*'],['post2','the *bend* in the middle of the woods'],['post3','the *bend* near the village']].filter(([k])=>!flag(k)).map(q=>q[1]);
/** Whoever you ask in the woods knows where the story is. Otherwise, whatever they always say. */
const c1_ask=(o,usual)=>o[G.quest]||usual;
// ── the Entomology Department ───────────────────────────────
defMap('dept',{
  name:'ENTOMOLOGY DEPT.',theme:'lab',music:'dept',bg:'lab',nofollow:true,start:[4,6],startDir:'down',nohatch:true,
  gates:{door:[10,11],bed:[4,6]},
  rows:[
    '####################',
    '####################',
    '#__________________#',
    '#__________________#',
    '#__________________#',
    '#__________________#',
    '#______""""""""____#',
    '#______""""""""____#',
    '#______""""""""____#',
    '#__________________#',
    '#__________________#',
    '#__________________#',
    '#########cc#########',
  ],
  objects:[
    ['window',3,1,{}],['window',12,1,{}],['poster_bug',9,1,{text:['*KNOW YOUR PATIENTS!*','Egg. Larva. Pupa. Adult.','Somebody has added "Human?" next to pupa, in very neat handwriting.']}],
    ['xray_lightbox',5,1,{text:['An x-ray of something small and round, with an awful lot of legs.','Somebody has drawn a tiny crown on it in pencil. Somebody else has tried to erase it.']}],
    ['ch01_eyes',8,1,{id:'eyes',talk:readEyes}],
    ['bed_hospital',3,3,{cocoon:true,text:["Your bed. The sheets are covered in fine white threads, like silk.","They don't brush off."]}],['iv_stand',2,3,{}],['medical_curtain',1,5,{}],
    ['desk_doctor',9,3,{text:()=>!c1_shut()?['Coffee, black, with a teaspoon of *soil* stirred in.','And a crossword. The clue is "home". He has written *???????* and pressed really hard.']:G.quest.startsWith('c10')?['There is somebody under the desk. They are wearing a *bucket*.','"I am not *in*," says the bucket.']:['There\'s nobody under the desk. There\'s a clean circle on the floor, about as big as a *bucket*.','His coffee is still here. It\'s *cold*.']}],
    ['tray_bugs',9,7,{id:'tray',usable:()=>G.quest==='c1_pick',label:'Choose',talk:s=>chooseStarter(s)}],
    ['shelf_jars',13,2,{text:'Hundreds of empty jars, each with a little handwritten apology.'}],['shelf_jars',15,2,{}],['bookcase',17,2,{text:'"Humans: A Beginner\'s Guide." "What Is Blood For?" "Sleep: The Complete Works."'}],
    ['machine_heal',16,5,{id:'healer',label:'Rest',talk:s=>restHere(s)}],['bug_hotel',2,8,{label:'Open',usable:()=>flag('gotStarter')||c1_old()>0,talk:s=>s.scene('hotel')}],
    ['ch01_toast',17,9,{text:['*TOAST, MORNING 3652.* It is still warm.','The other 3,651 slices are gone. *Fern* ate about nine years of them.']}],
    ['filing_cabinet',14,9,{text:'PATIENTS, A to Z. There is one file in it. It is very thick, and it is about you.'}],['plant_pot',1,11,{}],['plant_pot',18,11,{}],['stool',12,9,{}],['wheelchair',5,10,{text:'It squeaks. You take one ride across the floor. Okay, two rides.',}],['door_mat',9,12,{flat:true,solid:false}],
  ],
  npcs:[
    {id:'marshall',sprite:'doctor',x:11,y:5,dir:'down',if:()=>!c1_shut(),talk:marshallTalk},
    {id:'fern',sprite:'nurse',x:15,y:7,dir:'left',move:'look',if:()=>!c1_shut(),talk:fernTalk},
  ],
  exits:[{x:9,y:12,w:2,h:1,to:'mosswick',at:'dept',dir:'down',fixed:true,need:'gotStarter',who:'fern',no:async s=>s.say('fern',[c1_old()?"Not in your pajamas, and not while there's still a *mix-up* on that tray. We have standards. We have two.":"Not in your pajamas, and not without a bug. We have *standards*. We have two.",G.quest==='c1_pick'?'The bugs are in the jars, on the *tray*. Go pick yours.':"Talk to *Dr. Marshall* first. He's by the desk."])}],
  async onEnter(s){if(!flag('woke'))await wakeUp(s);},
  /** The morning you wake up: you're still in the middle of the silk, with your eyes shut */
  drawOver(g){const b=C1BED;if(!b.on)return;const y=74-b.up;g.save();g.beginPath();g.rect(40,34,34,34);g.clip();Chars.draw(g,'player',56,y,'down',0,{});
    if(b.on<2){g.fillStyle='#f6c8a0';g.fillRect(52,y-13,3,3);g.fillRect(58,y-13,3,3);g.fillStyle='#7a4a40';g.fillRect(52,y-11,3,1);g.fillRect(58,y-11,3,1);}g.restore();
    g.fillStyle='#ece4f4';for(const[a,q,w]of[[47,65,18],[48,67,17],[49,69,15]])g.fillRect(a,q,w,1);g.fillStyle='#ffffff';g.fillRect(46,66,20,1);g.fillRect(48,68,16,1);g.fillStyle='#b8a4cc';g.fillRect(50,70,13,1);},
});
const C1BED={on:0,up:0};

async function wakeUp(s){
  setFlag('woke');G.gear={hat:'none',jacket:'red',pants:'pajama',tool:'backpack'};s.rest('dept',10,10,'up');
  await s.fadeOut(0);s.bars(true);s.music('dept');
  await s.say('fern','Doctor? The pupa in bed one is moving.',{pic:null});
  await s.say('marshall','*Patient*, Nurse Fern. We say "patient".',{pic:null});
  await s.say('fern','You say "pupa". You say it every day.',{pic:null});
  await s.chapter(1,'THE MIX-UP','ACT ONE - THE MIX-UP');
  s.face('marshall','left');s.place('marshall',7,5,'left');s.place('fern',7,3,'left');
  // in bed, two slow blinks, up on your elbows, and out
  const me=World.player;me.hidden=true;C1BED.on=1;C1BED.up=0;World.place(me,4,5);me.dir='right';World.snapCam();
  await s.fadeIn(70);await s.wait(60);C1BED.on=2;for(const n of[14,26]){await s.fadeOut(6);await s.fadeIn(10);await s.wait(n);}
  s.sfx('rustle');for(let i=0;i<8;i++){C1BED.up=i/2;await s.wait(2);}await s.wait(26);
  C1BED.on=0;me.hidden=false;me.dir='down';s.sfx('hop');World.burst(56,60,'puff',5,{v:.8});World.burst(56,60,'spark',8,{c:'#ffffff'});
  for(let i=1;i<=18;i++){const k=i/18;me.px=lerp(48,64,k);me.py=lerp(54,80,k);me.arc=Math.sin(k*Math.PI)*14;await s.wait(1);}me.arc=0;World.place(me,4,5);s.sfx('step');s.burst('player','dust',5);await s.wait(16);me.dir='right';await s.wait(14);await s.emote('marshall','!');
  await s.say('marshall',['Good morning! Do not be alarmed. How many fingers do you have?']);
  await s.say('fern','You ask how many *you\'re* holding up, Doctor.');
  await s.say('marshall','Of course. How many am *I* holding up? I have lost count.');
  const c=await s.choose('marshall','You will have questions. People like us always do.',['How long was I asleep?','Who are you?','Is there breakfast?']);
  if(c===1)await s.say('marshall',['I am Dr. Marshall. I am an ordinary doctor from here.','I enjoy walking, and having two arms.']);
  if(c===2)await s.say('fern',"There's toast. There's been toast every morning, just in case. I've eaten a lot of toast.");
  await s.say('marshall','You have been asleep for... a little while.');
  await s.say('fern','Ten years.');
  await s.wait(40);
  await s.say('marshall','Ten years! Yes. Perfectly normal. For a cicada.');
  await Promise.all([s.walk('marshall','r4'),s.walk('fern',[15,7])]);s.face('marshall','down');s.face('fern','left');
  await s.say('marshall',['When they carried you out of *Mushroom Hollow* you were holding a bug. Very tightly.','We kept it with your things. We kept it alive, naturally. This is a very good department.']);
  const old=c1_old();if(old){
    await s.say('fern',old>1?`And the other *${old}*, Doctor.`:'And the other one, Doctor.');
    await s.say('marshall',old>1?['Yes. Those ones let themselves in. They have been taking turns sitting on your feet.','There is a sign-up sheet. I am *not* on it. I did ask.']:'Yes. That one let itself in. It has sat on your feet for ten years. It bites.');}
  s.sfx('type');await s.wait(20);
  await s.say('marshall',old?'But the one you were *holding*... There has been a small mix-up.':'But there has been... a small *mix-up* with the bug.');
  s.bars(false);s.quest('c1');await s.wait(30);
  await s.say('marshall','Please walk over to me. One foot, and then the other foot. I am told there are two.');
  s.toast(Input.mode==='touch'?`Tap where to go, or slide your ${Opts.lefty?'right':'left'} thumb. A talks.`:Input.mode==='pad'?'Stick or d-pad to walk. A talks.':`Arrow keys walk. ${Input.label('a')} talks.`,{life:Input.mode==='touch'?420:260,in:'world'});
}

async function marshallTalk(s){
  if(G.quest==='c1'){
    await s.say('marshall',['Walking: *excellent*. Both feet went.','Now, your eyes. I made an *eye chart*, from memory. It is on the wall, behind my desk. Please go read it.']);
    s.quest('c1_eyes');return;
  }
  if(G.quest==='c1_eyes'){await s.say('marshall','The eye chart is on the wall, behind my desk. There is no hurry. You have proved that already.');return;}
  if(G.quest==='c1_pick'){await s.say('marshall',['Three jars, on the tray. Please pick *one*.','Take your time. But not another ten years. Ha! That was a joke. I read about them.']);return;}
  if(flag('gameDone')){await s.say('marshall','I live here now. It says so on a form. I cried on the form, so they had to print another.');return;}
  const c=await s.choose('marshall','Ah! My favorite patient. My only patient.',['Why was I in the BUG department?','How are you, Doctor?','Bye'],{cancel:2});
  if(c===0){await s.emote('marshall','...');await s.say('marshall',pick(['*Entomology*, please. It is the long word for *bugs*. ...Oh look. A window.','It was the only department with a bed. That is not a lie. It is the only department.','There was a problem with the *paperwork*. Do you like paper?']));}
  if(c===1)await s.say('marshall',pick(["I am very well. My skeleton is still on the inside.",'This morning I said "but first, coffee". Then I had coffee. That is how it is *done*.','It rained today. Did you see? All that water, just falling out, for *free*.']));
}
/** He wrote the chart himself. Reading it teaches the button that reads things. */
async function readEyes(s){
  await s.read(['*E*','*E  G  G*','*L  A  R  V  A*','And at the very bottom, tiny: *"if you can read this you are doing much better than the last one"*.']);
  if(G.quest!=='c1_eyes')return;
  s.face('marshall','up');s.face('player','right');
  const c=await s.choose('marshall','Well? What does it say?',['What happened to the last one?','It says EGG','It moved']);
  if(c===0)await s.say('marshall','He is fine! He is a moth.');
  if(c===1)await s.say('marshall','It does! It says egg! *Both* eyes. That is the usual number.');
  if(c===2)await s.say('marshall','Good. That line is an ant. You would be amazed how many people miss that.');
  s.face('marshall','down');
  await s.say('marshall',[c1_old()?"Now. There are three jars on that tray. One is the bug you were *holding*. I'm almost completely sure.":"Now. There are three bugs on that tray. One is *yours*. I'm almost completely sure.",'It *is* one of the three. Definitely. Look at the tray and not at me.']);
  if(!flag('sawJar')){
    setFlag('sawJar');await s.pan(12,4,24);await s.wait(20);
    await s.read(["There's a *fourth* jar behind him, on the desk. It's cracked, and it's empty.",'Half the label has peeled away. All it says is *"-ING"*.']);
    await s.camBack(16);await s.emote('marshall','sweat');
    await s.say('marshall',['That is a jar for pens.','The *tray*, please. In the middle of the room. Pick your bug.']);
  }
  s.quest('c1_pick');
}
async function fernTalk(s){
  if(!flag('gotStarter')){await s.say('fern',["Welcome back. Ignore about half of what he says. I've never figured out which half.",{c1:"Go on over to him. He's the one in the *sunglasses*.",c1_eyes:"The eye chart's on the wall, behind his desk.",c1_pick:"Your bug's on the *tray*, in the middle of the room. Go pick one."}[G.quest]].filter(Boolean));return;}
  const way={c1_out:"Your house is on the *east* side of the village, over the bridge. Out the door. Shoo.",c1_home:"Your house is on the *east* side of the village, over the bridge. Shoo.",c1_north:"Mossy Woods? That's the road *north*, past the school. Take a bug with you.",c5:"*Jesse* is right outside the front door. They've been *not* waiting for you since four o'clock."}[G.quest];if(way)return s.say('fern',way);
  await s.say('fern',flag('gameDone')?["For nine years I told that man to take off his sunglasses indoors.",'Nine *years*.']:hasCrest('cloud')?"You came back in through the *roof*. I'm not going to ask. I'm going to write it down, though.":hasCrest('moss')?pick(['I can hear the band from in here. All of it. *Every note.*','He asked me what a hug was. I showed him on the wheelchair.',"If your bugs are tired, use the machine. If you're tired, tough. You've had your turn."]):pick(["If your bugs are tired, use the machine. If you're tired, tough. You've had your turn.","He's a good doctor. He once sat up four nights with a sick *roly-poly*. He just doesn't know what elbows are for."]));
}
async function restHere(s){
  if(!G.party.length){await s.read('A machine for resting bugs. It hums in a friendly way.');return;}
  s.heal();s.rest('dept',15,6,'up');await s.wait(30);await s.read('Your bugs had a nap, a snack and a tiny warm towel. *All better!*');
}

/** The three jars: a proper look at each before you decide. */
async function chooseStarter(s){
  const id=await s.scene('starter');if(!id)return;
  const b=newBug(id,5,{met:'The mix-up'});setFlag('starter',id);setFlag('gotStarter');gainBug(b);markSeen('firefly');markSeen('ambush');markSeen('strider');
  await s.say(null,`You picked the *${BUGS[id].name}*!`,{pic:'bug:'+id});
  await s.say('marshall','Yes. That one. I remember it well. It was exactly that shape.');
  await s.emote('marshall','sweat',30);
  const c=await s.choose('marshall',c1_old()?"You are *certain*? You don't remember any... *smaller* bug?":"You are *certain*? You don't remember any... *other* bug?",["I don't remember anything","There was something small..."]);
  if(c===0)await s.say('marshall','Good! I mean, how sad. How sad, and good.');
  else{await s.say('marshall','No, there was not.');await s.say('fern','Doctor, your coffee is shaking.');}
  await s.say('fern',["Here. Your pants, and a jacket. The jacket's new. You've grown."]);
  s.sfx('item');G.gear.pants='jeans';G.gearOwned.pajama=1;setFlag('dressed');s.burst('player','star',10);await s.wait(30);await Dialog.say(null,`You got your *${GEAR.pants.jeans.name}* and a new *${GEAR.jacket.red.name}*!`,{big:{gear:['jacket','red'],nw:true}});
  if(c1_old())await s.say('fern',"Your old things are in the *menu*, washed and folded. So are your old bugs. Not folded.");
  setFlag('fernToast');await s.say('fern',["And toast, for the road. It has jam on it, so it's *technically* fruit."]);await s.give('berry',3);
  await s.say('fern','And be nice to the village. They\'ve been *whispering* for ten years, so you could sleep. They\'re about to pop.');
  await s.say('fern',['Your house is on the *east* side, over the bridge. Go out this door and head *east*.',"It's still there. I'll say that much for it. It is still *there*."]);
  s.quest('c1_out');
}
Scenes.register('starter',{
  ids:['ambush','firefly','strider'],line:['Hides in flowers. Hits like a truck. Holds grudges.','Glows when it\'s happy. Glows when it\'s mad. Very fast.','Walks on water, and wants you to notice.'],
  enter(){this.i=0;this.sure=false;this.got=0;UI.toasts=[];UI.setFocus('s0','starter');},
  update(){if(this.got){const n=this.t-this.got;if(n===16||n===40)Sfx('hop');if(n===64)Sfx('ding');if(n>112)Scenes.pop(this.ids[this.i]);return;}
    if(Input.pressed('b')){if(this.sure){this.sure=false;UI.setFocus('s'+this.i,'starter');}}if(Test.fast&&this.t>5)Scenes.pop(Test.starter||'firefly');},
  draw(){
    UI.backdrop('#3c5a78','#365270');H('WHICH ONE WAS YOURS?',GW/2,40,14,'#fff','center');
    this.ids.forEach((id,i)=>{const x=16+i*152,y=64,on=this.i===i,b=BUGS[id];if(UI.isFocus('s'+i)&&!this.sure)this.i=i;
      UI.panel(x,y,144,214,'card',{bg:on?'#fffdf0':'#d8dccf',line:on?'#f8c838':'#2b3044'});
      X.fillStyle=on?'#cfeac0':'#b8c4b4';cutRect(x+12,y+12,120,120,on?'#cfeac0':'#b8c4b4',6);
      const im=BugArt.get(id,{frame:on?Math.floor(this.t/18)%2:0}),k=1.75;X.drawImage(im,x+72-32*k,y+72-34*k+(on?Math.sin(this.t*.12)*2:0),64*k,64*k);
      X.globalAlpha=.35;X.fillStyle='#fff';X.fillRect(x+20,y+20,6,70);X.fillRect(x+30,y+20,3,40);X.globalAlpha=1;
      T(b.name,x+72,y+158,textW(b.name,24)>128?20:24,INK,'center');cutRect(x+32,y+170,80,24,TYPES[b.type].col,3);T(b.type,x+72,y+188,18,'#fff','center');
      if(!this.sure&&UI.hit('s'+i,x,y,144,214)){this.i=i;this.sure=true;UI.setFocus('yes','starter');}});
    const id=this.ids[this.i];
    if(this.got){// this one: up close, two hops, and its name
      const n=this.t-this.got,b=BUGS[id],u=ease.out(clamp(n/14,0,1)),c=TYPES[b.type].col,x0=88+this.i*152,cx=lerp(x0,GW/2,u),cy=lerp(136,196,u),k=lerp(1.75,3.75,u);X.fillStyle=`rgba(16,22,40,${.78*u})`;X.fillRect(0,0,GW,GH);
      X.save();X.translate(cx,cy);X.globalAlpha=.5*u;for(let i=0;i<12;i++){const a=i/12*Math.PI*2+n*.008;X.fillStyle=i&1?c:'#fff8d8';X.beginPath();X.moveTo(0,0);X.lineTo(Math.cos(a-.13)*330,Math.sin(a-.13)*330);X.lineTo(Math.cos(a+.13)*330,Math.sin(a+.13)*330);X.fill();}X.globalAlpha=1;
      for(let i=0;i<34;i++){const a=hash2(i,3)*6.28,v=2+hash2(i,7)*5,q=n-4,r=60+v*q*(1-q/190),s=2+hash2(i,9)*4;if(q<0||q>60)continue;X.globalAlpha=1-q/60;X.fillStyle=i%3?c:'#ffffff';X.fillRect(Math.round(Math.cos(a)*r-s/2),Math.round(Math.sin(a)*r-s/2+q*q*.012),s,s);}X.globalAlpha=1;
      const hop=n>16&&n<64?Math.abs(Math.sin((n-16)/24*Math.PI))*44:0;X.fillStyle='rgba(0,0,0,.35)';X.beginPath();X.ellipse(0,98,70-hop*.6,12-hop*.12,0,0,7);X.fill();X.drawImage(BugArt.get(id,{frame:Math.floor(n/9)%2}),-32*k,-34*k-hop,64*k,64*k);X.restore();
      if(n>30){const q=ease.back(clamp((n-30)/14,0,1));H(b.name,GW/2,352,Math.round(30*q),'#fff','center');cutRect(GW/2-46,366,92,26,c,3);T(b.type,GW/2,386,20,'#fff','center');}
      return;}
    UI.panel(16,292,GW-32,108,'box');TW_(wrap(this.sure?`The *${BUGS[id].name}* is looking at you. Is this the one?`.replace(/\*/g,''):this.line[this.i],410,22),36,326,26,22);
    if(this.sure){if(UI.btn('yes',190,346,130,42,"That's the one",{color:'#b8e8a0'})){this.got=this.t;Fx.flash('#ffffff',14);Sfx('fanfare');return;}if(UI.btn('no',330,346,110,42,'Hmm, no')){this.sure=false;UI.setFocus('s'+this.i,'starter');}}
    UI.footer(this.sure?[['a','Choose'],['b','Back']]:[['a','Look closer']]);
  }});
// ── Mosswick Village ────────────────────────────────────────
// The Department looks down on everything from its terrace. Below it: the High Street, the green, the school,
// the brook, your house and Jesse's (joined by two tins and a string), the windmill, the barley and the pond.
const c1_up=()=>flag('villageAwake');
defMap('mosswick',{
  name:'MOSSWICK VILLAGE',theme:'meadow',music:()=>c1_up()?'mosswick':null,bg:'meadow',weather:'pollen clouds',fastTravel:[28,25],start:[14,10],
  gates:{dept:[14,9],north:[28,1],west:[2,21],green:[28,25],museum:[48,19],jesse:[56,19],shop:[5,20],pip:[20,17],school:[35,10],bakery:[10,20]},
  legend:{w:{t:'grass',obj:'ch01_barley'}},
  rows:[
    'TTTTTTTTTTTTTTTTTTTTTTTTTTT===TTTTTTTTTTTT~~~TTTTTTTTTTTTTTTTT',
    'TTTTTTTTTTTTTTTTTTTTTTTTTTT===TTTTTTTTTTTT~~~TTTTTTTTTTTTTTTTT',
    'TTTTTTTTT...........TTTTTTT===..TT..T..T..~~~TTTTTTTTTTTTTTTTT',
    'TTTTTTTTT...........TTTTTT.===.T..T...T...~~~.TTTTTTTTTTTTTTTT',
    'TTTTTTT.................T..===..T...T....~~~~.TTTTTTTTTTTTTTTT',
    'TTTTTTT.................^.T===..........T~~~~.TTTTTTTTTTTTTTTT',
    'TTTTT...................^..===.T.........~~~~.TTTTTTTTTTTTTTTT',
    'TTTTT...................^..===.........T.~~~~.............TTTT',
    'TTTTT...................^T.===..........T~~~.T...........TTTTT',
    'TTTTT........===........^..===..........~~~...T...........TTTT',
    'TTTTT....============...^..===....======~~~...............TTTT',
    'TTTTT....***.===.***....^T.===....===...~~~...............TTTT',
    'TTTT^^^^^^^^^===^^^^^^^^^..==========...~~~...............TTTT',
    'TTTTTT.......===..........T==========...~~~.........==....TTTT',
    'TTTTTT.......===.......T.T.===....===...~~~~........==.....TTT',
    'TTTTTT.......===.........=======..===....~~~T.......==......TT',
    'TTTT.........===......=============...T..~~~........==.....TTT',
    'TTT..........========================..T.~~~T.......==......TT',
    'TT...........===...======.......======T..~~~........==.....TTT',
    'TT...........===..=====...........=====..~~~...===..==.===.TTT',
    '=====================....*....*.....====bbbbb==============.TT',
    '====================.....*....*......===bbbbb==============TTT',
    '====================.................===bbbbb==============TTT',
    'TT...............===.................===.~~~..***......==...TT',
    'TTT...............=T=...............===..~~~...........==..TTT',
    'TTT...............T====...*****...=====..~~~...........==..TTT',
    'TTTT...............======.......=====T...~~~......***..==.TTTT',
    'TTTT................=================.T..~~~......***..==TTTTT',
    'TTTT..................=============......~~~~~~~.......==TTTTT',
    'TTTT.....................=======......T~~~~~~~~~~~.....==TTTTT',
    'TTTT..========================......T.~~~~~~~~~~~~~~~~~==T.TTT',
    'TTTT..========================...T....~~~~~~~~~~~~~~~~===T.TTT',
    'TTT........................===.T......~~~~~~~~~~~~~~~~==~..TTT',
    'TT...wwwwwwwwwwwwwwwwww....===........~~~~~~~~~~~~~~~~==~..TTT',
    'TTT.wwwwww.......wwwwwww...=======bbbbbbb~~~~~~~~~~~~~==~..TTT',
    'TTT.wwwwww.......wwwwwww...=======bbbbbbb~~~~~~~~~~~~~==...TTT',
    'TTT.wwwwww.......wwwwwww...............~~~~~~~~~~~~~~~====.TTT',
    'TTT.wwwwww.......wwwwwww...............~~~~~~~~~~~~~~~......TT',
    'TT..wwwwww.......wwwwwww..........T.....~~~~~~~~~~~~........TT',
    'TT..wwwwww.......wwwwwww.......T........~~~~~~~~~~~...T....TTT',
    'TT..wwwwww.......wwwwwww......T..T..T....~~~~~~~~..T...TTTTTTT',
    'TTT..wwwwwwwwwwwwwwwwww..T..T.........T..T..T.......T.TTTTTTTT',
    'TT...T..T....T.TT.TT..TT...TTTT.......T..T...T...TTT...TTTTTTT',
    'TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT',
    'TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT',
  ],
  objects:[
    // the Department on its terrace
    ['hospital_dept',10,5,{door:{to:'dept',at:'door',dir:'up'}}],['ch01_steps',13,12,{}],
    ['bench',20,10,{label:'Sit',talk:benchView}],['lamp',12,11,{}],['lamp',16,11,{}],['clothesline',5,6,{text:'Hospital sheets, and one pillowcase with a perfect print of your face in it.'}],['wheelchair',8,9,{text:'Your wheelchair. Somebody has sewn *"DO NOT WAKE"* on the cushion.'}],['flowerbed',7,8,{}],['flowerbed',20,7,{}],['planter',7,11,{}],['birdbath',22,8,{text:'The birds have been bathing one at a time, on tiptoe.'}],
    ['ch01_days',17,9,{n:3652,if:()=>!c1_up(),text:['*NIGHTS WITHOUT WAKING THE SLEEPER: 3652*','Please keep your voice in your pocket.']}],['ch01_days',17,9,{n:0,if:c1_up,text:['*NIGHTS WITHOUT WAKING THE SLEEPER: 0*','Somebody has drawn a very small party hat on the zero.']}],
    // High Street
    ['shop_general',3,17,{door:{to:'shop_moss',at:'door',dir:'up'}}],['shop_bakery',8,17,{door:{to:'ch01_bakery',at:'door',dir:'up'}}],['house_small',18,14,{roof:'#e0a038',door:{to:'piphouse',at:'door',dir:'up'}}],
    ['bike',8,23,{text:'The bakery bike. The bell has been wrapped in a sock.'}],['lamp',17,19,{}],['lamp',12,23,{}],['banner_bunting',12,21,{}],['noticeboard',16,18,{text:()=>null,talk:noticeboard}],['umbrella_table',14,23,{text:'A table for two. The spoons are made of felt, so they can\'t *clink*.'}],
    // the green
    ['bandstand',21,19,{text:'The Mosswick Silver Band. Ten years of Tuesday rehearsals, and nobody has heard a single note.'}],['bigtree',32,20,{text:'The Green Oak. Someone has tied a tiny scarf around every branch that used to creak.'}],
    ['statue_kid',27,21,{label:'Rub nose',talk:rubNose}],['bench',24,24,{}],['bench',31,24,{}],['lamp',20,24,{}],['lamp',36,24,{}],['lamp',26,17,{}],['lamp',30,17,{}],['tulip',26,23,{}],['tulip',29,23,{}],['tulip',26,20,{}],['tulip',29,20,{}],
    ['signpost',32,15,{left:true,right:true,up:true,text:()=>['*NORTH* Mossy Woods','*EAST* The Sleeper\'s House (now a museum)','*WEST* The Hive'+(flag('c5_open')?'':' (road closed)'),'*SOUTH* Pond. Do not feed it.']}],
    // school
    ['school',32,7,{door:{to:'school',at:'door',dir:'up'}}],['ch01_chalk',37,11,{}],...[31,32,33].map(x=>['ch01_veg',x,11,{}]),['ch01_veg',31,10,{v:2}],['picketfence',30,11,{v:1}],['picketfence',30,10,{v:1}],
    // your house, and next door
    ['museum',45,15,{door:{to:'museum',at:'door',dir:'up',need:'metPip',who:'pip',no:"WAIT! You can't go in yet! You haven't met ME yet!"}}],['house',54,16,{roof:'#5878c8',door:{to:'jessehouse',at:'door',dir:'up'}}],['ch01_string',52,17,{w:2,z:40}],
    ['mailbox',46,19,{text:"Your old mailbox. There's a slot for donations in it now."}],['mailbox',58,19,{text:'It says *JESSE*. It\'s stuffed with ten years of letters. All of them are addressed to *you*.'}],
    ['ch01_plate',55,19,{v:1,label:'Leave bun',if:()=>flag('bunsAsked')&&!flag('bunJesse'),talk:async s=>{setFlag('bunJesse');s.refresh();s.sfx('pop');await s.read('You leave the bun on the step. Nobody comes to the door.');await bunDone(s);}}],
    ['ch01_bun',55,19,{if:()=>flag('bunJesse')&&!flag('woodsBack')}],['ch01_plate',55,19,{if:()=>flag('bunJesse')&&flag('woodsBack'),talk:plateTalk}],
    ['ch01_coach',47,24,{text:['A tour bus: *SHHH TOURS.* They turned off the engine at the top of the hill and *pushed* it here, so it wouldn\'t wake you.','Three passengers are still inside. They paid for the *scenic* seats.']}],['bus_stop',52,24,{text:'*TOUR BUSES: SUNDAYS.* Under it: *AND TUESDAYS. AND, FINE, THURSDAYS.*'}],
    ['ch01_hq',47,9,{talk:hqTalk}],['stump',51,10,{}],['log',53,9,{text:'Three friends could sit on this log, if one of them was very small and sat on the end.'}],['tulip',56,11,{}],['tulip',46,12,{}],
    // south: windmill, garden, Agnes
    ['windmill',6,27,{text:'There\'s a sock on every sail. This windmill hasn\'t creaked in ten years.'}],['cottage_thatch',17,27,{text:'Nobody answers. Somebody calls from the yard: *"I\'m out HERE, dear!"*'}],
    ['scarecrow',12,26,{text:"The scarecrow is wearing your old school sweater."}],...[10,11,12,13,14].flatMap(x=>[['ch01_veg',x,27,{v:x%4}],['ch01_veg',x,25,{v:(x+2)%4}]]),
    ['haystack',4,30,{}],['well',23,28,{label:'Look',talk:wellTalk}],['ch01_circle',10,34,{text:['The barley has been folded flat in a perfect ring. Not one stalk is broken.','The village council says it\'s "probably the sprinklers".']}],
    ['hive_box',24,38,{text:['The beehive is empty. There\'s a card pinned to the lid.','*"Gone to help the Queen. Back never. Sorry about the honey."*']}],['hive_box',26,37,{text:'This beehive is empty, too. It still smells like summer.'}],['bigflower',25,39,{}],['bigflower',23,39,{}],['bigflower',27,39,{}],
    // the pond
    ['gazebo',56,33,{text:'A sign: *"Built by the village, for the view. The view is of a pond."*'}],['rowboat',38,36,{}],['reeds',40,31,{}],['reeds',38,38,{}],['cattail',52,37,{}],['lilypad',44,33,{}],['lilyflower',46,36,{}],['lilypad',49,31,{}],['bench',35,32,{}],
    // things a passing ant would write down
    ['ch01_ants',33,26,{talk:antTalk}],['ch01_gnome',36,31,{text:'A garden gnome, fishing in the grass. He looks like he has *seen* things. Things in the *sky*.'}],['ch01_shoe',30,31,{text:'One small shoe, half buried in the grass. It has been here about ten years. It would have fit you *then*.'}],
    ['pickup',2,38,{item:{id:'berry',n:2,flag:'it_m1'},if:'!it_m1'}],['pickup',57,12,{item:{id:'honey',n:1,flag:'it_m2'},if:'!it_m2'}],['pickup',13,37,{item:{id:'shinyrock',n:1,flag:'it_m3'},if:'!it_m3'}],['pickup',22,3,{item:{id:'leafwrap',n:1,flag:'it_m4'},if:'!it_m4'}],['pickup',35,39,{item:{id:'silknet',n:2,flag:'it_m5'},if:'!it_m5'}],
    ['sign',3,23,{if:'!c5_open',text:['*ROAD CLOSED*','No honey, no humming, no idea why.','- The Beekeepers']}],['fence',1,20,{v:true,if:'!c5_open'}],['fence',1,21,{v:true,if:'!c5_open'}],['fence',1,22,{v:true,if:'!c5_open'}],
  ],
  npcs:[
    {id:'pip',x:()=>!flag('metPip')?14:!flag('hasNet')?46:!hasCrest('moss')?30:25,y:()=>!flag('metPip')?14:!flag('hasNet')?20:!hasCrest('moss')?4:26,dir:()=>'up',move:'look',talk:pipTalk},
    {id:'wendell',x:()=>c1_up()?30:23,y:()=>c1_up()?23:26,dir:'left',move:()=>null,talk:wendellTalk},
    {id:'agnes',x:21,y:30,dir:'down',move:'look',talk:agnesTalk},
    {id:'c1_plum',x:23,y:24,dir:'up',talk:plumTalk},{id:'c1_tuba',name:'SECOND TRUMPET',sprite:'musician',x:22,y:22,dir:'down',talk:s=>s.say('c1_tuba',flag('gameDone')?'We played a fanfare for the King. He was right in front of us. We almost *stepped* on him.':c1_up()&&hasCrest('moss')?'We know four songs now. It was one song last week. We are *flying*.':'I joined nine years ago. Today I found out I\'m *terrible*. I\'ve never been so happy.')},{id:'c1_horn',name:'FIRST TRUMPET',sprite:'man1',x:24,y:22,dir:'down',talk:s=>s.say('c1_horn',hasCrest('moss')?'My wife wants to know if you could nap again. Just on Tuesdays.':'I\'ve had this trumpet for ten years. It turns out there was a *mouse* in it.')},
    {id:'villager_a',name:'TOURIST',sprite:'man3',x:50,y:20,dir:'left',talk:async s=>{await s.say('villager_a',flag('gameDone')?'We drove four hours to see the bug. He was *out*. Best day of our lives.':flag('museumDone')?"You're the... You're REAL? They told me you were animatronic.":['We drove four hours for this museum.','The gift shop has a *mug*.']);}},
    {id:'c1_wife',name:'OTHER TOURIST',sprite:'woman5',x:51,y:20,dir:'left',talk:s=>s.say('c1_wife',hasCrest('moss')?'We were leaving. Then we heard the woods wake up. Now we\'re staying all *week*.':flag('museumDone')?'I got a picture of you *blinking*. That\'s going on the fridge.':'Sorry about the noise. My new shoes squeak. I took them off, but my *feet* are pretty loud, too.')},
    {id:'c1_len',x:45,y:25,dir:'left',talk:s=>s.say('c1_len',flag('gameDone')?'It\'s all bug tours now. I had to have the seats made *smaller*.':flag('c9_done')?'You know that gray van? It drove by today with a picnic blanket on the roof. They *waved*.':hasCrest('moss')?['I drove past a gray van up on the ridge. No name on it. The fella inside was *listening* to the woods, with a machine.','When the crickets came back, he looked really *mad* about it.']:c1_up()?'Can I use the bus *horn* now? Please? It\'s my birthday.':'...')},
    {id:'c1_kid',name:'HOPSCOTCH KID',sprite:'kid3',x:38,y:13,dir:'up',talk:async s=>{await s.jump('c1_kid');await s.say('c1_kid',hasCrest('moss')?'Two hundred and six! Two hundred and SEVEN! You can hear it when I LAND!':'You\'re supposed to throw a stone. We always had to throw a *sock*.');}},
    {id:'moss_cat',name:'CAT',sprite:'cat',x:33,y:29,move:'wander',talk:async s=>{s.sfx('blip',{r:2});await s.emote('moss_cat','heart');await s.read(flag('gameDone')?'The cat has decided you are *royal* furniture.':'The cat has decided you are furniture.');}},
    ...[['cr1',26,29],['cr2',24,35],['cr3',50,11]].map(([id,x,y])=>({id,name:'CRICKET',bugSprite:'cricket',x,y,solid:false,if:()=>flag('metPip')&&!flag(id),talk:s=>cricketTalk(s,id)})),
    ...[[16,'cr1'],[17,'cr2'],[18,'cr3']].map(([x,k])=>({id:'c1_choir'+x,name:'CRICKET',bugSprite:'cricket',x,y:30,dir:'down',solid:false,if:'choirHome',talk:choirTalk})),
  ],
  exits:[
    {x:27,y:0,w:3,h:1,to:'mossywoods',at:'south',dir:'up',fixed:true,need:'hasNet',who:'pip',no:['STOP! You can\'t go in the WOODS without a NET! What if you see a BUG?','There\'s a net in YOUR HOUSE! In a GLASS CASE! Go EAST, over the BRIDGE!']},
    {x:0,y:20,w:1,h:3,to:'hivemeadow',at:'east',dir:'left',need:'c5_open',no:'The *beekeepers* have closed the road to the Hive. Behind the fence, not one single thing is buzzing.'},
  ],
  triggers:[
    {x:13,y:11,w:3,h:3,once:'metPip',if:'gotStarter',run:meetPip},
    {x:44,y:19,w:3,h:4,once:'raceDone',if:()=>G.quest==='c1_home',run:raceEnd},
    {x:46,y:20,w:5,h:2,once:'paparazzi',if:()=>flag('museumDone')&&!hasCrest('moss'),run:paparazzi},
    {x:27,y:2,w:5,h:1,once:'wellWishes',if:'hasNet',run:pipNets},
    {x:18,y:36,w:5,h:5,if:()=>hasCrest('moss')&&!flag('goldCricket')&&World.t>(World._gold||0),run:goldBarley},
  ],
  async onEnter(s){if(flag('gotStarter')&&!flag('sawHush')&&!c1_up())await hushScene(s);},
});
defObj('ch01_circle',{w:7,h:7,flat:true,solid:false,size:[112,112],art(p,o){const T=THEMES[(World.map&&World.map.theme)||'meadow'],k=T.tall;T.tall='#cf9f3c';try{OBJ.cropcircle.art(p,o);}finally{T.tall=k;}}});
defObj('ch01_plate',{w:1,h:1,solid:false,label:'Look',size:[18,12],art(p,o){p.ell(9,8,8,2.8,'#f4f4f8');p.ell(9,8,5,1.6,'#d8dce8');if(o.v){p.outline();return;}p.rect(5,6,1,1,'#d89848');p.rect(11,8,1,1,'#d89848');p.rect(8,6,4,2,'#f0dc98');p.outline();}});

/** First look at the village: ten years of tiptoeing. Nobody says a word, so nobody says a word. */
async function hushScene(s){
  s.bars(true);s.music(null);await s.wait(50);
  await s.read('Ten years. The air smells the same.');
  await s.pan(26,23,110);await s.wait(30);
  const mime=s.all((async()=>{for(let i=0;i<4;i++){s.jump('c1_plum',1.4);await s.wait(34);}})(),(async()=>{await s.wait(17);for(let i=0;i<3;i++){s.jump(i%2?'c1_tuba':'c1_horn',1.6);await s.wait(34);}})());
  await s.walk('wendell','r3',{speed:34});await mime;
  s.sfx('crunch');s.shake(2,8);s.face('wendell','down');
  for(const w of['c1_plum','c1_tuba','c1_horn','moss_cat','wendell','agnes']){const e=s.ent(w);if(e)e.emote={k:'!',t:70};}
  await s.wait(26);for(const w of['c1_plum','c1_tuba','c1_horn','moss_cat','wendell'])s.face(w,'up');await s.wait(90);
  s.face('wendell','right');s.face('c1_tuba','down');s.face('c1_horn','down');await s.emote('wendell','sweat',40);
  await s.walk('wendell','r2',{speed:40});await s.wait(20);
  await s.camBack(70);s.bars(false);setFlag('sawHush');
}
/** Ten years of held breath, all at once. */
async function wakeVillage(s){
  s.face('player','down');s.face('pip','up');await s.wait(24);await s.emote('pip','...',50);await s.emote('pip','!',50);
  await s.say('pip',"(you're awake.)");await s.wait(40);
  s.shake(4,26);s.sfx('spotted');s.jump('pip');await s.say('pip',"YOU'RE AWAKE! ^YOU'RE AWAKE!^");
  await s.pan(27,25,34);const all=['c1_plum','c1_tuba','c1_horn','wendell','moss_cat'];
  for(const w of all){s.face(w,'up');const e=s.ent(w);if(e)e.emote={k:'!',t:60};}
  s.sfx('gust');await s.say('c1_all','*^SHHHHHHHHHHH!^*',{pic:null});await s.wait(40);
  await s.say('pip',"But it's THEM! They're UP! We can all STOP!");
  await s.wait(110);
  await s.say('wendell','...So can I let this one *out* now?');
  await s.emote('wendell','sweat',36);s.face('wendell','down');s.sfx('whoosh');await s.wait(34);
  s.sfx('explode');s.sfx('thunder');s.shake(9,40);s.flash('#ffffff',10);World.burst(33*TS,19*TS,'leaf',40,{v:2.4,c:'#6ab04c'});World.burst(28*TS,23*TS,'leaf',24,{v:2.2,c:'#9ad070'});for(const w of all)if(w!=='wendell')s.jump(w,3);
  await s.say('wendell','*^AAAAAA-CHOO!^*');await s.wait(30);
  await s.say('wendell',"That's been in there for *nine years*.");
  await s.wait(24);s.face('c1_plum','up');await s.say('c1_plum','Gentlemen. From the top. And this time... *out loud*.');
  s.sfx('tick');await s.jump('c1_plum',1.6);s.sfx('tick');await s.jump('c1_plum',1.6);
  setFlag('villageAwake');s.mapMusic();
  for(let i=0;i<6;i++){for(const w of['c1_tuba','c1_horn'])s.burst(w,'note',4);s.burst([rint(20,34),rint(18,26)],pick(['petal','star','note']),6);s.jump(all[i%5],2.2);await s.wait(24);}
  s.sfx('applause');await s.wait(40);await s.camBack(40);
  await s.wait(16);s.refresh();s.sfx('click');s.burst([18,9],'star',10,{c:'#f8d048'});await s.wait(44);   // the board by the door: nights without waking the Sleeper, 0
}
async function meetPip(s){
  s.bars(true);
  if(!c1_up())await wakeVillage(s);else await s.emote('pip','!');
  if(Math.abs(World.player.y-s.ent('pip').y)>1)await s.walk('pip',[World.player.x,World.player.y+1],{run:true,face:'player'});s.face('player','pip');s.face('pip','player');
  await s.say('pip',['You\'re the SLEEPER! I did my school project on you!','I got a C. They said there "wasn\'t enough happening".']);
  await s.say('pip',[c1_old()>1?"I'm PIP! I'm EIGHT! Are ALL of those yours? Are they STRONG? I've got ONE!":"I'm PIP! I'm EIGHT! Is that your BUG? Is it STRONG? I've got a bug too!",'We should make them FIGHT! In a FRIENDLY way! They LOVE it! Ready? GO!']);
  await s.battle({name:'BUG KID PIP',sprite:'pip',who:'pip',team:c1_fit([['worm',3]],[['worm',4]],[['worm',2]]),bg:'meadow',money:60,lose:'BEST! DAY! EVER!'});
  await s.say('pip',["You're SO good! And you were ASLEEP! Imagine if you'd been AWAKE!"]);
  await s.say('pip',["Are you going to see your house? It's the BEST one! It's got a velvet *ROPE* out front, like for a MOVIE STAR!","I go every *Saturday*!","They let me touch your spoon once."]);
  await s.emote('player','?',40);
  await s.say('pip',"Go EAST! Past the big OAK and over the BRIDGE! I'll RACE you! *GO!*");
  s.bars(false);setFlag('metPip');s.quest('c1_home');s.sfx('dash');await s.walk('pip',[20,18],{run:true});s.place('pip',46,20,'left');
}
async function raceEnd(s){
  s.face('pip','player');s.face('player','pip');await s.jump('pip');await s.jump('pip');
  await s.say('pip',["I WON! I went through Mr. Wendell's *HOUSE!*","Second prize is a BERRY! It's for your BUG, not for you!"]);
  await s.give('berry',1);await s.say('pip',[`${c1_menu()}, then BAG, then feed your BUG! I do it every TEN MINUTES!`,"Now go IN! It's the house with the velvet *ROPE* out front!"]);
}
async function paparazzi(s){
  s.face('villager_a','player');s.face('c1_wife','player');await s.emote('c1_wife','!');
  await s.say('c1_wife','Excuse me! One of the *exhibits* is getting *out!*');
  await s.emote('player','...',50);
  for(let i=0;i<3;i++){s.sfx('click');s.flash('#ffffff',8);await s.wait(i===1?8:26);}
  await s.say('villager_a','It *blinked!* Did you get it? Did you get the *blink?*');
}
async function pipNets(s){
  s.face('pip','player');s.face('player','pip');
  if(!flag('pipNets'))await pipTalk(s);
  await s.say('pip','GOOD LUUUUCK! WATCH OUT FOR *EVERYTHING!*');
}
async function pipTalk(s){
  if(flag('gameDone'))return s.say('pip',"I'm doing my school project on you AGAIN. This time there's enough happening.");
  if(G.quest==='c1_home')return s.say('pip',"Your house is RIGHT THERE! The one with the velvet *ROPE* out front! Go IN!");
  if(hasCrest('moss')){await s.say('pip',["You got a CREST! A REAL one! There are EIGHT of them!","Nobody's EVER had all eight! My mom says they're *for* something, and nobody remembers WHAT!"]);return;}
  if(flag('pipNets'))return s.say('pip',G.quest==='c1_north'?'The WOODS are right THERE! Go NORTH! Go go GO!':'Did you see MARGO? She\'s the WARDEN! She\'s up the path, by the STONE STEPS! She\'s even louder than ME!');
  if(flag('hasNet')){await s.say('pip',['THE NET! You got it BACK! It\'s got your actual old DROOL on it!','Swing it at a bug in the tall grass, and you get to go FIRST!']);if(!flag('pipNets')){setFlag('pipNets');await s.give('silknet',3);}return;}
  await s.say('pip','HI AGAIN! Did you see ALL of it? Even the SPOON? Go back in and LOOK!');
}
async function wendellTalk(s){
  if(flag('bunsAsked')&&!flag('bunWendell')){setFlag('bunWendell');await s.say('wendell',['Is that a Napper? For me?','(He squeezes the bun and listens to it.) Oh, that\'s a good one. It still *sighs*.']);await bunDone(s);return;}
  if(flag('gameDone'))return s.say('wendell',"I bowed to a pillbug this morning. I *think* he bowed back. It's hard to tell.");
  if(G.quest==='c5_west')return s.say('wendell',['Two *beekeepers* just ran past me. Suits and everything.','They went *west*, down the road past the shop. I\'ve never seen a beekeeper run.']);
  await s.say('wendell',flag('museumDone')?['You used to be shorter.','And asleep.']:"You look just like that *statue*. It's the nose.");
  if(!flag('museumDone')&&flag('raceDone'))await s.say('wendell','Did a small person just run through *your* house? One ran through mine.');
  if(G.quest==='c1_home')await s.say('wendell',"Your house? *East*, over the bridge. You can't miss it. It has a *gift shop*.");
  if(G.quest==='c1_north')await s.say('wendell',"The woods? Straight up that road, *north*, past the school.");
  if(hasCrest('moss'))await s.say('wendell',"I saw another one of those *circles* last night, in the barley. Flat as a plate. That's three this *month*.");
}
function plumTalk(s){return s.say('c1_plum',flag('gameDone')?['We wrote an anthem for the King. It lasts four seconds.','He is very small. It seemed like the right *size*.']:hasCrest('moss')?["We hit a high note on Thursday and the pond hummed it *back*.",'I haven\'t told anybody. Nobody asked. Would you ask me again?']:['We rehearsed this song in silence for ten years.','Today we found out that each of us was playing a *different* song.']);}
async function noticeboard(s){
  const p=['*LOST:* one cricket. Then all the crickets. If you find them, see *AGNES*, at the cottage with the straw roof.','*TIRED OF BUZZING?* SWATCO is coming to a home near you. *A QUIETER TOMORROW.*'];
  if(flag('gameDone')&&flag('choirSang'))p.splice(0,2,'*FOUND:* all the crickets. Please come and get them. *Please.*');else if(flag('gameDone'))p.pop();else if(flag('choirSang')||hasCrest('moss'))p[0]="*FOUND:* one cricket. He won't shut up. It's *wonderful*.";
  if(!flag('bunsDone'))p.push('*HELP WANTED* at the bakery. Must have legs.');
  if(!flag('schoolPrize'))p.push('*GUEST SPEAKER WANTED* at the school. Must be awake.');
  if(hasCrest('moss')&&!flag('goldCricket'))p.push('*SEEN:* something gold in the east end of the barley. Finder keeps it. It jumps.');
  p.push('*MUSEUM NEWS:* The World\'s Second-Longest Nap is open daily. (The longest is a cicada. Seventeen years. We have written to him.)');await s.read(p);
}
// ── Mosswick, off the main road ─────────────────────────────
/** The bench with a view: sit, and the camera has a look round for you. */
async function benchView(s){
  s.sfx('step');await s.read('You sit for a moment.');s.bars(true);await s.pan(20,20,110);await s.wait(40);await s.pan(44,22,170);await s.wait(50);await s.pan(26,33,130);await s.wait(30);await s.camBack(90);s.bars(false);
  await s.read(flag('gameDone')?"You could watch this all day. You've got all day.":hasCrest('moss')?'The whole village hums, very faintly. Or maybe that\'s you.':flag('sawDesk')?'Somebody sat here so often that there\'s a *dent* in the bench. It faces the hospital window, not the view.':'Somebody sat on one end of this bench so often that there\'s a *dent* in it.');
}
async function rubNose(s){
  await s.read(['*THE SLEEPER*','A statue of you, asleep, holding a net. They made the nose very big.','"A gift from the Mosswick Tourist Office. Rub the nose for luck."']);
  if(flag('nose')){s.sfx('squeak');await s.read('*Squeak.* It is a very shiny nose.');return;}
  if(!(await s.yes(null,'Rub your own nose?','Rub it','Leave it')))return;
  s.sfx('squeak');s.shake(1,8);await s.wait(20);s.sfx('squeak');await s.wait(20);setFlag('nose');
  await s.read(['Something rattles down inside the statue and drops out of one nostril.','You decide not to think about that.']);await s.give('nectar',1);
}
/** Three small badges in a cookie tin. The best clue in the village, and it is behind a museum. */
async function hqTalk(s){
  if(!flag('sawHQ')){
    await s.read(['A fort made of branches and somebody\'s good blanket. A sign says *HQ*. Under it: *NO GROWN-UPS. NO WASPS.*','You know this place. You built the left half.','There\'s a cookie tin inside, with three cardboard badges in it.','*PRESIDENT.* That one\'s yours. It\'s been chewed. *VICE-PRESIDENT: JESSE.*','And a third one, the size of a lentil. The writing\'s too small to read. It starts with a *K*.']);
    await s.wait(30);await s.emote('player','...',50);setFlag('sawHQ');await s.read('There\'s a bag lunch in here, too. It\'s from *today*.');await s.give('honey',1);return;
  }
  await s.read(flag('gameDone')?'Somebody has moved the smallest badge to the top of the tin.':flag('metJesse')?'Three badges. Somebody has dusted them.':'Three badges. The floor is dusty, except for one clean spot. Somebody sits here a *lot*.');
}
/** The well gives your money back. */
async function wellTalk(s){
  const n=G.flags.well||0;
  if(n>=3){await s.read(flag('gameDone')?'You shout *hello*. A great many very small voices shout it back.':['You shout into the well.','A moment later, very far down, something hums back.']);return;}
  const c=await s.choose(null,n?'The well. It\'s a long way down.':['A wishing well. A moment after you lean over it, very far down, something *hums*.','Drop in a coin?'],['Drop a coin','Leave it'],{cancel:1});if(c)return;
  const broke=G.money<1;if(broke)await s.read('You have no coins. You drop in a button and hope nobody checks.');else G.money--;
  setFlag('well',n+1);s.sfx('whoosh');await s.wait(80);s.sfx('drip');await s.wait(60);
  if(n===0){s.sfx('coin');await s.read(broke?['*Ting.* Your button comes back up, with a coin. The coin has a note on it.','*"You looked like you needed it."*']:['*Ting.* Your coin comes back up and lands by your foot.','It\'s been *polished*.']);G.money++;}
  else if(n===1){s.sfx('coin');await s.read([broke?'Your button comes back up. So do two coins, from 1962.':'Your coin comes back up. So does another one, from 1962.','They have all been polished, and they are wearing tiny *scarves*.']);G.money+=2;}
  else{s.sfx('paper');await s.read(['This time it\'s a note, folded very, very small. The letters are as small as grains of sand.','*"PLEASE STOP. We have a very nice roof and you are DENTING it. Yours, Everyone Down Here."*','There\'s some money with it. It says, *"For the bus."*']);await s.money(60);}
}
async function antTalk(s){
  await s.read(flag('gameDone')?'The ant looks up from its clipboard, and salutes.':flag('antForm')&&!flag('antKnows')?['The ant with the clipboard knows you at once. It gets out your form.',flag('antForm')==='yes'?'It has been *stamped*. Six times. Once per *leg*. The last one says *"NICE HANDWRITING"*.':'It has been filed under *"SORRY, BUT NO"*. There is only one form in that file.']:flag('antSeen')?'The ant with the clipboard looks at you, looks at its clipboard, and turns over a page.':['An ant hole. A line of ants is carrying crumbs inside. One ant is carrying a tiny *clipboard*.','It looks at you. It writes something down.']);if(flag('antForm'))setFlag('antKnows');setFlag('antSeen');
}

// ── Agnes and the crickets ──────────────────────────────────
// Three crickets who have forgotten how. They only remember once the color is back in the woods.
const c1_crickets=()=>['cr1','cr2','cr3'].filter(flag).length;
async function agnesTalk(s){
  if(flag('gameDone')&&flag('choirSang'))return s.say('agnes','The crickets take requests now. I only know one song. They only know a *different* one.');
  if(flag('choirSang'))return s.say('agnes',"I still don't like them. ...Shh. Quiet, dear. I can't *hear* them.");
  if(flag('choirHome')){if(flag('woodsBack'))return cricketConcert(s);return s.say('agnes','Still not a peep. They keep looking at the woods. Like they\'re waiting for somebody to go first.');}
  if(c1_crickets()===3){
    await s.say('agnes','That\'s them! That\'s all three! Come on, boys. Up on the step.');setFlag('choirHome');s.refresh();await s.wait(70);
    await s.read('Three crickets rub their legs together. Nothing comes out.');await s.wait(30);
    if(flag('woodsBack'))return cricketConcert(s);
    await s.say('agnes',["...No. They *forgot how*. I think the whole woods forgot how.",'You go into those woods and find out why. I\'ll keep them warm. Here, take this. Your ears look cold.']);
    await s.gear('hat','beanie');return;
  }
  if(flag('cricketsAsked')){const L=[['cr1','One\'s right by the well, next to my cottage.'],['cr2','One\'s at the *east* edge of the barley field.'],['cr3',"One's behind *your house*, where you kids used to play."]].filter(([k])=>!flag(k)).map(q=>q[1]);return s.say('agnes',[`That's ${['none','one','two'][c1_crickets()]} so far.`,...L]);}
  await s.say('agnes',hasCrest('moss')?"Did you hear the woods come back? I had my window open. It was like somebody taking a pillow off a radio.":["It's too quiet around here. Not the *band*. The crickets.","I used to have crickets. I didn't *like* them. But I had them."]);
  await s.say('agnes',['Three of them sang on my step, every single night. Then they stopped singing. Then they *left*.','You\'re young. You\'ve had a rest. Would you find them for me?','One\'s by the well. One\'s at the *east* edge of the barley. One\'s behind *your house*, where you kids used to play.']);setFlag('cricketsAsked');if(Opts.help)s.toast('Find Agnes\'s three crickets');
}
async function cricketTalk(s,id){
  if(!flag('cricketsAsked')){await s.read(['A cricket. It rubs its legs together, over and over.','No sound comes out. It looks at you as if you might know why.']);return;}
  const e=s.ent(id),A={cr1:[[29,30],[25,32]],cr2:[[24,33],[25,36]],cr3:[[53,11],[49,12]]}[id],n=e.hops||0;
  if(n<2){e.hops=n+1;await s.emote(id,'!',20);s.sfx('hop');e.vz=3;e.z=.01;await s.walk(id,A[n],{speed:6,ghost:true});if(!n)await s.read('Boing.');return;}
  s.sfx('gotcha');setFlag(id);s.refresh();await s.read(['It lets you pick it up. It weighs about as much as the dot on an *i*.',c1_crickets()===3?'That\'s all *three*. Time to take them home to Agnes, by the cottage.':`(${c1_crickets()} of 3)`]);
}
async function choirTalk(s){if(!flag('choirSang')){await s.read('The cricket rubs its legs together, very hard. No sound comes out.');return;}for(const r of pick([[1,1.2,1.5],[1.5,1.2,1],[1,1.5,1.2,1.5]])){s.sfx('chirp',{r});await s.wait(14);}s.burst('player','note',4);}
async function cricketConcert(s){
  s.bars(true);s.music(null);await s.pan(18,29,40);await s.wait(50);
  await s.read('The one on the left clears its throat. You didn\'t know they could do that.');
  const N=[[0,1],[1,1.26],[2,1.5],[0,1],[1,1.26],[2,1.5],[2,1.68],[1,1.5],[0,1.26],[1,1.12],[0,1]];
  for(const[i,r]of N){const id='c1_choir'+(16+i);s.sfx('chirp',{r});s.jump(id,1.6);s.burst(id,'note',3);await s.wait(20);}
  await s.wait(40);await s.emote('agnes','...',60);await s.say('agnes',"I still don't like them.");await s.wait(50);await s.emote('agnes','heart',50);
  s.mapMusic();setFlag('choirSang');await s.camBack(30);s.bars(false);
  await s.say('agnes','Take this. I was saving it for something special. I think this was it.');await s.give('growjelly');
  if(!G.gearOwned.beanie){await s.say('agnes','And this. I knitted it for the big one, but he says it *itches*.');await s.gear('hat','beanie');}
}

// ── the bakery round ────────────────────────────────────────
async function bakerTalk(s){
  if(flag('gameDone')&&flag('bunsDone'))return s.say('c1_baker','My new bun is called the King. It\'s the size of a *pea*. We sell four hundred a day.');
  if(!flag('napperBun')){setFlag('napperBun');await s.say('c1_baker',["I named a bun after you. The Napper. You can eat it with your eyes *shut*."]);await s.give('honey',1,{text:'He gives you a bun. Inside the bun is a whole *HONEY JAR*.'});}
  if(flag('bunsDone'))return s.say('c1_baker',hasCrest('moss')?'I dropped a tray this morning. *CLANG!* So I did it again. I\'m doing another one at *ten*, if you\'re free.':'The Napper\'s selling well. People like to lie down after.');
  if(flag('bunsAsked')){const L=[['bunWendell','*Wendell*, on the green'],['bunSchool','*Miss Marrow*, at the school, up north'],['bunJesse',"The house next to yours, with the *blue* roof. Just leave it on the step"]].filter(([k])=>!flag(k)).map(q=>q[1]);return s.say('c1_baker','Still to go: '+L.join('. ')+'.');}
  await s.say('c1_baker',["Three Nappers, still warm, and my delivery boy's gone.","He quit. He didn't say a *word*, he just acted it out. I thought we were playing charades."]);
  if(!(await s.yes('c1_baker','You\'ve got legs. Would you deliver the *buns?*','Load me up','Not now')))return s.say('c1_baker',hasCrest('moss')?'Fair enough. I hear those legs have been *all over*.':'Fair enough. You only got your legs back an *hour* ago.');
  setFlag('bunsAsked');await s.show('gift_buns','You got three *NAPPERS*! They are still warm.');await s.say('c1_baker',['One for *Wendell*, on the *green*. That\'s the big lawn in the middle of town.','One for *Miss Marrow*, at the school, up north.','And one for the house next to yours, the *blue* roof. Nobody\'s ever home. Leave it on the step. It\'s always gone by morning.']);if(Opts.help)s.toast('Deliver three Nappers');
}
const c1_buns=()=>['bunWendell','bunSchool','bunJesse'].filter(flag).length;
async function bunDone(s){
  s.sfx('next');s.toast(`Napper delivered (${c1_buns()} of 3)`);if(c1_buns()<3)return;setFlag('bunsDone');
  await s.wait(30);await s.say('c1_baker','THAT\'S ALL THREE! I can *shout* that! From the SHOP! Take the boy\'s old vest! It\'s got *pockets!*',{pic:'c1_baker'});await s.gear('jacket','vest');await s.money(80);
}
async function plateTalk(s){
  if(!flag('gameDone'))await s.read(['The bun is gone. The plate has been licked.','Somebody has left a slice of *raw potato* on it, very neatly, as payment.','There\'s one bite mark in the potato. It is about as wide as a grain of rice.']);else await s.read('A plate. A note under it: *"More. - K."* You know that handwriting now. It\'s mostly feet.');
}

/** Something shiny has moved into the barley since the woods woke up. */
async function goldBarley(s){
  World._gold=World.t+900;await s.emote('player','!',30);
  const p=World.player,x=clamp(p.x+(p.x>21?-2:2),4,23);s.spawn({id:'c1_gold',bugSprite:'cricket',gold:true,x,y:p.y,dir:'down',solid:false});s.sfx('chirp',{r:1.6});await s.jump('c1_gold',3.4);s.burst('c1_gold','spark',10,{c:'#f8d048'});await s.wait(20);
  if(!flag('goldSeen')){setFlag('goldSeen');await s.read(['Something in the barley is *gold*. It isn\'t the barley.']);}
  const r=await s.wild('cricket',7,{gold:true,bg:'meadow'});s.despawn('c1_gold');
  if(r==='caught'){setFlag('goldCricket');await s.read('A *golden* cricket! Somewhere behind you, Agnes says "Oh, not *another* one."');}
  else await s.read('It\'s gone back in. You can see the stalks wobbling. It\'ll be back.');
}
// ── your house, the museum ──────────────────────────────────
defMap('museum',{
  name:'YOUR HOUSE (ADULTS 5 COINS)',theme:'home',music:'mosswick',bg:'lab',start:[8,10],startDir:'up',gates:{door:[8,10]},
  rows:[
    '##################','##################','#________________#','#________________#','#__cccccccccc____#','#__cccccccccc____#','#__cccccccccc____#','#________________#','#________________#','#________________#','#________________#','########cc########',
  ],
  objects:[
    ['exhibit_bed',3,4,{id:'ex_bed',label:'Look',talk:s=>exhibit(s,'ex_bed',['*EXHIBIT A: THE BED*','A store dummy with your haircut. It is drooling. Somebody has to *refill* the drool.','"The Sleeper went to bed at 7pm on a school night and *simply overdid it*."','That isn\'t what happened. You weren\'t even at home. You were in *Mushroom Hollow*, with... with...'])}],
    ['display_case',9,4,{id:'ex_spoon',label:'Look',talk:s=>exhibit(s,'ex_spoon',['*EXHIBIT B: A SPOON*','"Believed to have been used by the Sleeper."','You have never seen this spoon in your life.'])}],
    ['exhibit_photo',13,1,{id:'ex_photo',label:'Look',talk:s=>exhibit(s,'ex_photo',['*EXHIBIT C: PHOTOGRAPH*','Two kids, one jar. One of them is you. The other is *JESSE*, making a face.','You can almost see what\'s in the jar. The caption says: *"The Sleeper, a friend, and an unidentified crustacean."*','...Crustacean?'])}],
    ['velvet_rope',2,7,{}],['velvet_rope',4,7,{}],['velvet_rope',6,7,{}],['ticket_booth',12,7,{}],['gift_rack',15,4,{label:'Browse',talk:giftShop}],['gift_rack',16,4,{label:'Browse',talk:giftShop}],
    ['window',3,1,{}],['window',8,1,{}],['fireplace',5,1,{}],['clock_wall',11,1,{text:'Stopped at 7:04. "The Time Of The Nap. (Approx.)"'}],['plant_pot',1,10,{}],['plant_pot',16,10,{}],['donation_box',10,10,{text:'"Help us keep the Sleeper asleep." Awkward.'}],
    ['ch01_can',7,2,{text:['A tin-can telephone. The string goes out the window, to the house next door.','You pick it up. *"Hello?"*','Nobody answers. All you can hear is an empty room.']}],
    ['display_case',14,9,{item_shown:'bugnet',id:'netcase',text:()=>null,talk:async s=>s.read(flag('hasNet')?'An empty case. "ON LOAN TO ITS OWNER."':['*EXHIBIT D: THE NET*','That\'s your *net*. That is actually your net.'])}],
  ],
  npcs:[
    {id:'pettibone',x:12,y:9,dir:'down',talk:pettiboneTalk},
    {id:'c1_visitor',name:'VISITOR',sprite:'woman3',x:7,y:8,dir:'up',talk:s=>s.say('c1_visitor',flag('museumDone')?['So which one is the *real* Sleeper? You, or the dummy?','...Are you *both* real?']:'Shh. I think I saw the dummy *breathe*.')},
    {id:'c1_visitor2',name:'SMALL VISITOR',sprite:'kid2',x:11,y:3,dir:'left',talk:s=>s.say('c1_visitor2',flag('museumDone')?'You\'re okay. The *spoon* is still better.':'I\'ve seen spoons before. This one\'s *better*.')},
  ],
  exits:[{x:8,y:11,w:2,h:1,to:'mosswick',at:'museum',dir:'down',fixed:true}],
  drawOver(g,cx,cy,t){const im=C1UP.im,p=World.player;if(!im)return;const u=ease.back(clamp((t-C1UP.t0)/14,0,1)),z=24*u,x=p.px+8,y=p.py-14-u*6,q=g.createRadialGradient(x,y,2,x,y,24);q.addColorStop(0,'rgba(255,240,180,.8)');q.addColorStop(1,'rgba(255,240,180,0)');g.fillStyle=q;g.fillRect(x-24,y-24,48,48);g.drawImage(im,Math.round((x-z/2)*2)/2,Math.round((y-z/2)*2)/2,z,z);},
});
const C1UP={im:null,t0:0};
/** One end of the tin-can telephone. */
defObj('ch01_can',{w:1,h:1,label:'Pick up',size:[20,30],art(p){const t=ramp('#c8ccd8'),w=ramp('#a8703c');p.rect(8,16,3,13,w[2]);p.rect(3,14,14,3,w[3]);p.grect(6,5,8,9,t,{horiz:true});p.rect(6,5,8,1,t[4]);p.rect(6,9,8,2,'#d8483c');p.curve(10,5,12,0,19,1,'#e8dcc0');p.rect(5,28,9,2,w[1]);p.outline();}});
async function giftShop(s){await s.read(['Mugs. Pencils. A dish towel with your sleeping face on it.','There is no word for how this makes you feel.']);}
async function exhibit(s,id,text){await s.read(text);if(G.quest!=='c1_tour'||flag(id))return;setFlag(id);s.sfx('next');const l=c1_exhibits();await s.say('pettibone',l.length?`${l.length>1?'Two':'One'} more to see: ${c1_and(l)}!`:'That is the whole tour! Now come back to me, at the *ticket booth*, and tell me what is *wrong*.');}
async function pettiboneTalk(s){
  if(G.quest==='c1_home'){
    await s.say('pettibone','Welcome to *THE WORLD\'S SECOND-LONGEST NAP*. One adult, five coins.');
    const c=await s.choose('pettibone','No flash photography. It frightens the dummy.',['This is my house','I am the Sleeper',"What's the longest nap?"]);
    await s.say('pettibone',c===2?['A cicada. Seventeen years. We don\'t *discuss* the cicada.','...Oh no. You\'re about to tell me *you\'re* the Sleeper. You\'re the ninth one this week.']:c===0?['*Your* house? So you must be the *Sleeper*.','Of course you are. You\'re the ninth one this week.']:'Ha! Of course you are. You\'re the ninth one this week.');
    await s.say('pettibone',['Then take the tour: the *bed*, the *spoon* and the *photo*.','One of them has a *mistake* in it. The real Sleeper would spot it.']);s.quest('c1_tour');return;
  }
  if(G.quest==='c1_tour'){
    if(tourSeen()<3){await s.say('pettibone',[`You still have to see ${c1_and(c1_exhibits())}. Look for the *mistake*.`,'No running. No lying down.']);return;}
    if(!flag('c1_duel')){
    const O=['The bed','The spoon','The photograph'].filter((t,i)=>!flag('c1_no'+i)),a=O[await s.choose('pettibone',O.length<3?'Well? So what *is* wrong?':'All right, "Sleeper". One thing in this museum is *wrong*. What is it?',O)];
    if(a!=='The photograph'){setFlag(a==='The bed'?'c1_no0':'c1_no1');await s.say('pettibone',a==='The bed'?'The bed is accurate to the *crumb*. Look again.':'How DARE you. That spoon has been *authenticated*.');return;}
    await s.choose('pettibone','The photograph? I wrote that caption myself.',["It wasn't a crustacean",'He had a name'],{});
    await s.wait(30);await s.emote('player','...',50);
    await s.read('He had a name. It\'s right there. It\'s on the tip of your...','');
    await s.say('pettibone',['Nobody has *ever* questioned the crustacean.','...Prove it. The real Sleeper was the best bug catcher in Mosswick. I have *moths* in here that nobody can get rid of.','But first, museum rules. Everybody gets a *cookie* before a duel. ...Now. *En garde!*']);setFlag('c1_duel');
    }else await s.say('pettibone',['Back for more? The moths have been doing *stretches*.','Cookie first. Now, *en garde!*']);
    s.heal();s.burst('player','heart',6);await s.wait(24);
    await s.battle({name:'CURATOR PETTIBONE',sprite:'pettibone',who:'pettibone',team:c1_fit([['clothesmoth',4],['clothesmoth',3]],[['clothesmoth',2],['clothesmoth',2]],[['clothesmoth',4],['clothesmoth',4]]),bg:'lab',money:80,lose:'My word. That was a *professional* swing.'});
    await s.say('pettibone',['You\'re *you*. You\'re actually you. And I\'ve been doing your voice for ten years.','(He tries your voice.) *"Five more minutes."* ...It\'s not even close, is it?']);
    await s.walk('pettibone','r1 u0');s.sfx('glass');await s.say('pettibone','I believe this is *yours*.');
    const dummy=cap=>{const b=World.objs.find(o=>o.o.id==='ex_bed');if(b){b.o=Object.assign({},b.o,{cap});b._ok=null;}};   // it keeps your cap till he takes it off
    // both of them held up where you can see them, clear of the text
    {const p=World.player;const c=World.cam,y0=c.y;c.follow=false;for(let i=1;i<=26;i++){c.y=y0+48*ease.inOut(i/26);await s.wait(1);}s.face('player','down');setFlag('hasNet');World.refresh();dummy(true);C1UP.im=ItemArt.get('bugnet');C1UP.t0=World.t;s.sfx('item');s.burst('player','star',12);await s.wait(46);}
    G.gear.tool='net';G.gearOwned.net=1;await s.give('bugnet');C1UP.im=null;await s.wait(20);
    G.gear.hat='cap';dummy(false);s.flash('#ffffff',10);s.sfx('item');s.burst('player','spark',16,{v:1.6,c:'#f06050'});await s.jump('player',3);await s.wait(36);await Dialog.say(null,'He takes the *red cap* off the dummy, too. It still fits.',{big:{gear:['hat','cap'],nw:true}});
    s.camBack(26);
    await s.say('pettibone',['The nets in the store are fine. That one *knows* things.','They say *Mossy Woods* has gotten a little... quiet. Somebody with a *net* should go take a look.','Back over the bridge, then *north*, past the school.']);
    setFlag('museumDone');s.heal();s.rest('mosswick',48,19,'down');s.quest('c1_north');return;
  }
  await s.say('pettibone',flag('gameDone')?["I've repainted the sign. *FORMERLY ASLEEP: THE MUSEUM.*",'Kings get in free. He has been here four times. He mostly looks at the *spoon*.']:flag('gotPillbug')?['I looked up "crustacean". It says here that a *pillbug* is one.','So the caption was right. I\'m not sure that makes either of us feel better.']:G.quest==='c1_north'?'Mossy Woods? Back over the bridge, then *north*, past the school.':"I'll keep the bed made for you. That is not a *threat*.");
}

// ── Jesse's house: nobody's home ────────────────────────────
defMap('jessehouse',{
  name:"JESSE'S HOUSE",theme:'home',music:'sad',start:[6,8],startDir:'up',gates:{door:[6,8]},
  rows:['##############','##############','#____________#','#____________#','#____cccc____#','#____cccc____#','#____________#','#____________#','#____________#','######cc######'],
  objects:[
    ['bed',2,2,{text:['The bed is made, very neatly.','Nobody has slept in it for a long time.']}],['window',5,1,{}],['desk',9,2,{label:'Read',text:()=>null,talk:jesseDesk}],['terrarium',11,5,{label:'Look',talk:async s=>{await s.read(['An empty glass tank with a soft light over it. Fresh soil. A slice of *potato*. A tiny ramp.','There\'s a bottlecap in there, polished until it shines.','Somebody takes care of something very, very small.']);}}],
    ['shelf_books',7,2,{text:'"Mycelium and Memory." "Coma: What Families Ask." "Coma" again. And again. It\'s a whole *shelf*.'}],['table',5,5,{text:'One mug. One bowl. One very, *very* small bowl.'}],['chair',4,5,{}],['plant_pot',12,8,{}],['painting',11,1,{text:'A drawing in crayon. Two stick kids and one round gray dot. The dot is wearing something yellow.'}],['lamp_floor',1,7,{}],['boots_pile',10,8,{}],['door_mat',6,9,{flat:true,solid:false}],
    ['ch01_can',1,4,{talk:canPhone}],
  ],
  exits:[{x:6,y:9,w:2,h:1,to:'mosswick',at:'jesse',dir:'down',fixed:true}],
});
async function canPhone(s){
  if(flag('gameDone'))return s.read(['You pick up the can. *"Hello?"*','*"Make some hot chocolate,"* says the can. *"I\'m coming over."*']);
  await s.read(['The other end of the tin-can telephone. This can is worn completely smooth.','You put it to your ear. Very faintly, you can hear the *cash register* in your gift shop.']);
  if(!flag('canRope')){setFlag('canRope');await s.read(['There\'s a note rolled up inside. You wrote it when you were about nine.','*"TESTING. TESTING. K. SAYS HELLO. HE CAN\'T TALK YET BUT I CAN TELL."*']);}
}
async function jesseDesk(s){await s.read(flag('metJesse')?'The top page just says "I should have told you" and then nothing, for a whole notebook.':["This is Jesse's desk. Jesse is your best friend. There's a calendar, with every day crossed off for *ten years*.",'Under today it says: *"visit, 4pm"*. Under tomorrow it says the same thing. And the day after that.']);setFlag('sawDesk');}

defMap('piphouse',{
  name:"PIP'S HOUSE",theme:'home',music:'mosswick',start:[5,7],startDir:'up',gates:{door:[5,7]},
  rows:['############','############','#__________#','#__________#','#___""""___#','#___""""___#','#__________#','#__________#','#####cc#####'],
  objects:[['stove',2,2,{}],['kitchen_counter',3,2,{}],['fridge',5,2,{text:'A drawing of you asleep. It says "MY HERO". You\'re drooling in it.'}],['window',7,1,{}],['bed',9,2,{text:'Under the pillow: a flashlight, a jar, and *"The Sleeper: The TRUE Story"*, chapter one. It\'s one page. It ends *"AND THEN"*.'}],['table',5,4,{text:'Five places set for breakfast. Four of them are for worms.'}],['chair',4,4,{}],['chair',7,4,{}],['tv',10,5,{text:'"...and in other news, *SWATCO* stock is up again, as sales of silence..." Click.'}],['plant_pot',10,7,{}],['cupboard',1,6,{text:'Cups. Every one of them has your face on it.'}],['poster_bug',9,1,{text:'"BUGS OF THE WORLD". Pip has written BEST next to every single one.'}],['door_mat',5,8,{flat:true,solid:false}]],
  npcs:[{id:'pipmum',x:7,y:6,dir:'left',talk:async s=>{await s.say('pipmum',flag('gameDone')?'Pip asked for a pillbug for their birthday. I said, honey, they\'re in the *yard*. You can just go *out* there.':hasCrest('moss')?['Pip acted out the whole battle at dinner. Pip was you. I was the *stag beetle*.','I lost. Go on, sit. Your bugs look tired.']:['Pip talks about you all day. I think I know your sleeping face better than my own.','Go on, sit. Your bugs look tired.']);s.heal();s.rest('piphouse',5,6,'up');s.toast('Everyone feels better');}}],
  exits:[{x:5,y:8,w:2,h:1,to:'mosswick',at:'pip',dir:'down',fixed:true}],
});
defMap('shop_moss',{
  name:'DOT\'S GENERAL',theme:'home',music:'shop',start:[5,7],startDir:'up',gates:{door:[5,7]},
  rows:['############','############','#__________#','#__________#','#__________#','#__________#','#__________#','#__________#','#####cc#####'],
  objects:[['shelf_shop',1,2,{seed:0}],['shelf_shop',3,2,{seed:1}],['shelf_shop',9,2,{seed:2}],['counter',5,4,{}],['counter',6,4,{}],['counter',7,4,{}],['cash_register',7,4,{solid:false}],['barrel',10,4,{text:'Something pickled. It has been in there so long that it might be *furniture* now.'}],['crate',1,6,{}],['crate',1,5,{}],['gift_rack',10,7,{text:'Earplugs. The sign says, *"NOBODY NEEDED THESE FOR TEN YEARS. NOW YOU DO!"*'}],['rug_round',4,5,{flat:true}],['window',7,1,{}],['door_mat',5,8,{flat:true,solid:false}]],
  npcs:[{id:'dot',x:6,y:3,dir:'down',noturn:true,talk:async s=>{await s.say('dot',flag('gameDone')?'I sell a *very* small mug now. I made it for the King. He uses it as a bathtub.':flag('dotHi')?pick(hasCrest('moss')?['Back again! And upright!','That\'s a *real crest!* My grandma had a plate with eight of those on it, around a tiny *chair*. We never knew who the chair was for.']:["Nets, berries, and *quiet*. The quiet is free. We still have a lot of it left over.",'Back again! And upright!']):"You're the Sleeper! I sell your *mug*! You get nothing for that, legally. But have a berry.");if(!flag('dotHi')){setFlag('dotHi');await s.give('berry',2);}await s.shop(['berry','silknet','leafwrap','citronella',...(hasCrest('moss')?['honey','honeynet','coffee']:[]),{gear:['hat','straw']},{gear:['pants','khaki']},{gear:['tool','jar']}],{title:"DOT'S GENERAL",keeper:'shopkeep'});}}],
  exits:[{x:5,y:8,w:2,h:1,to:'mosswick',at:'shop',dir:'down',fixed:true}],
});
defMap('ch01_bakery',{
  name:'THE NAPPER BAKERY',theme:'home',music:'shop',start:[5,7],startDir:'up',gates:{door:[5,7]},
  rows:['############','############','#__________#','#__________#','#__________#','#__""""____#','#__""""____#','#__________#','#####cc#####'],
  objects:[['stove_wood',1,2,{text:'The oven is at four hundred degrees. It smells like *Nappers*.'}],['kitchen_counter',3,2,{}],['shelf_shop',9,2,{seed:0}],['pastry_case',4,4,{text:['*THE NAPPER.* A bun with a pillow in it. The pillow is also bun.','*THE SLEEP-IN.* A longer bun.','*THE CRUSTACEAN.* A croissant. Nobody can agree on this one.']}],['counter',6,4,{}],['counter',7,4,{}],['cash_register',7,4,{solid:false}],['window',6,1,{}],['umbrella_table',8,6,{color:'#e898b0'}],['crate',1,6,{text:'Flour. Someone has written *"SHHH"* on every sack.'}],['door_mat',5,8,{flat:true,solid:false}]],
  npcs:[{id:'c1_baker',x:6,y:3,dir:'down',noturn:true,talk:bakerTalk},{id:'c1_reg',name:'REGULAR',sprite:'woman1',x:3,y:6,dir:'up',talk:s=>s.say('c1_reg',flag('gameDone')?'One King bun, please. I\'m not going to eat it. I just like to have him *near* me.':hasCrest('moss')?'The baker *sings* now, while he works. I liked it better when he only *thought* the songs.':'Two Nappers, please. ...I still whisper it. I can\'t *stop*.')}],
  exits:[{x:5,y:8,w:2,h:1,to:'mosswick',at:'bakery',dir:'down',fixed:true}],
});
// ── the school: what beats what ─────────────────────────────
defMap('school',{
  name:'MOSSWICK SCHOOL',theme:'home',music:()=>c1_up()?'mosswick':null,start:[7,10],startDir:'up',gates:{door:[7,10]},
  rows:['################','################','#______________#','#______________#','#____ccccccc___#','#____ccccccc___#','#______________#','#______________#','#______________#','#______________#','#______________#','#######cc#######'],
  objects:[['ch01_chart',5,1,{talk:s=>s.scene('ch01_chart')}],['window',2,1,{}],['window',12,1,{}],['desk',2,3,{text:'Forty notebooks. Every one is called *"MY WEEKEND (I WAS QUIET)"*.'}],['globe',4,3,{}],['bookcase',12,2,{text:'"The Bug Book." "The Other Bug Book." "The Sleeper, by Pip." It got a *C*.'}],['ch01_dreams',1,6,{text:['*MY DREAM*, by everybody.','A dragon. A horse. A horse eating a dragon.','And down in the corner of every single picture, there\'s somebody round and gray, *waving*.']}],['terrarium',12,5,{text:'A worm farm. All the worms have parts in the school play.'}],['poster_bug',11,1,{text:'"THERE ARE NO SMALL PARTS. - The Worms"'}],
    ['desk',3,7,{}],['desk',7,7,{}],['desk',11,7,{}],['plant_pot',1,10,{}],['plant_pot',14,10,{}],['door_mat',7,11,{flat:true,solid:false}],['bin',1,3,{}]],
  npcs:[
    {id:'c1_miss',x:8,y:3,dir:'down',noturn:true,talk:missTalk},
    {id:'c1_ned',x:3,y:8,dir:'up',talk:s=>s.say('c1_ned',flag('gameDone')?'PIP SAYS THE KING IS A BUG. I SAID, *WHAT TYPE?* NOBODY KNOWS!':hasCrest('moss')?'YOU GOT THE CREST! MY DAD SAYS YOU PUNCHED A *COLOR!*':flag('schoolPrize')?'I WAS THE BEST MOLD.':'I\'M NOT SHOUTING. THIS IS JUST WHERE IT *COMES OUT.*')},
    {id:'c1_ottie',x:8,y:8,dir:'up',talk:s=>s.say('c1_ottie',hasCrest('moss')?'When I grow up I\'m going to be a LASER.':flag('schoolPrize')?'PEW. (That was goodbye.)':'WE\'VE ONLY BEEN ALLOWED TO TALK SINCE THIS *MORNING!*')},
    {id:'c1_fig',x:12,y:8,dir:'up',talk:s=>s.say('c1_fig',hasCrest('moss')?'I told my mom about the STAG BEETLE who fell down. She said that\'s nice. I said I *WAS* the stag beetle.':flag('schoolPrize')?'I fell over TWELVE TIMES. It\'s my RECORD.':'I ALWAYS HAVE TO BE THE BEETLE.')},
  ],
  exits:[{x:7,y:11,w:2,h:1,to:'mosswick',at:'school',dir:'down',fixed:true}],
});
const c1_types=['BEETLE','FLYING','AQUATIC','MOLD','VENOM','COSMIC'];
async function missTalk(s){
  if(flag('bunsAsked')&&!flag('bunSchool')){setFlag('bunSchool');await s.say('c1_miss',['A Napper! Oh, put it on the desk. No, *behind* the books.','The kids can smell a bun through a *wall*.']);await s.say('c1_ned','WE CAN SMELL A BUN.');await bunDone(s);if(flag('schoolPrize'))return;}
  if(flag('gameDone')&&flag('schoolPrize'))return s.say('c1_miss','We have a new subject. It\'s called *Listening*. It turns out there\'s a *lot* to hear.');
  if(!flag('schoolHi')){
    setFlag('schoolHi');await s.say('c1_miss','Class! It\'s our *guest speaker!* What do we say?');
    s.shake(6,26);for(const k of['c1_ned','c1_ottie','c1_fig'])s.jump(k,3);await s.say('c1_all','*^GOOD MORNING SLEEPER!^*',{pic:null,name:'THREE CHILDREN'});
    await s.say('c1_miss',['They\'ve been whispering since they were born. They have a lot of *volume* saved up.','We were just learning *what beats what*. They act it out. I\'ve stopped wearing good shoes.']);
  }else if(flag('schoolPrize')){
    if(!(await s.yes('c1_miss',hasCrest('moss')?'The whole class wants to be wardens now. Should we go through it again?':'Our guest speaker! Should we go through it again?','Yes please','No thanks')))return s.say('c1_miss','The chart\'s on the board if you want it. It\'ll *always* be on the board. They used the wrong chalk.');
    return lesson(s,false);
  }
  const c=await s.choose('c1_miss','Would you like the lesson?',['The whole performance','Just the quiz','Maybe later'],{cancel:2});
  if(c===2)return s.say('c1_miss','Come back any time. It\'s written on the board, too.');
  if(c===0)await lesson(s,true);
  await quiz(s);
}
/** Twelve matchups, three children, no safety equipment. */
async function lesson(s,first){
  const K=['c1_ned','c1_ottie','c1_fig'],home=K.map(k=>[s.ent(k).x,s.ent(k).y]);
  s.bars(true);await s.walk('player',[10,3],{face:'down'});await s.all(s.walk('c1_ned',[6,5]),s.walk('c1_ottie',[8,5]),s.walk('c1_fig',[10,5]));
  for(const k of K)s.face(k,'down');
  const intro={BEETLE:["I'M *BEETLE!* CLANK CLANK CLANK!"],FLYING:["I'M *FLYING!* WHEEEEE!"],AQUATIC:["I'M *AQUATIC!* (He has been holding that water in his mouth since lunch.)"],MOLD:["I'M *MOLD*. I'M GROWING. YOU CAN'T TELL, BUT I AM."],VENOM:["I'M *VENOM!* Ssssssss! I BIT A TABLE!"],COSMIC:["I'M *COSMIC!* PEW! PEW PEW! *PEW!*"]};
  const who={BEETLE:2,FLYING:1,AQUATIC:0,MOLD:0,VENOM:2,COSMIC:1};
  for(const t of c1_types){const a=K[who[t]],o=K.filter(k=>k!==a);let i=0;
    await s.jump(a,2.6);await s.say(a,intro[t]);
    for(const v in TYPES[t].why){const b=o[i++%2];s.face(a,b);s.face(b,a);s.sfx('dash');s.burst(b,'star',5,{c:TYPES[t].col});s.shake(3,8);s.jump(b,3.4);await s.say(a,`*${t}* beats *${v}!* ${TYPES[t].why[v]}`);s.sfx('thud');const e=s.ent(b);if(e)e.emote={k:'sweat',t:40};await s.wait(12);}
    if(first&&t==='AQUATIC')await s.say('c1_fig','WHY AM I ALWAYS THE ONE WHO FALLS OVER?');
    for(const k of K)s.face(k,'down');}
  await s.say('c1_miss','Thank you, all three. Ned, *swallow*.');
  await s.all(...K.map((k,i)=>s.walk(k,home[i])));for(const k of K)s.face(k,'up');s.bars(false);
}
async function quiz(s){
  await s.say('c1_miss','All right, guest speaker. Three questions. The class will be *watching*.');
  const Q=[['BEETLE','A *BEETLE* is charging at you, head down. Who do you send out?',['FLYING','MOLD','AQUATIC'],0],['MOLD','Now a *MOLD* bug is creeping up on you. Who eats that for breakfast?',['AQUATIC','BEETLE','COSMIC'],1],['VENOM','Last one. It\'s a *VENOM* bug, and it\'s dripping. Who washes that off?',['FLYING','MOLD','AQUATIC'],2]];
  for(const[t,q,a,r]of Q){for(;;){const c=await s.choose('c1_miss',q,a);const w=TYPES[a[r]].why[t];
    if(c===r){s.sfx('win');for(const k of['c1_ned','c1_ottie','c1_fig'])s.jump(k,2.4);await s.say('c1_miss',`*${a[r]}!* ${w}`);break;}
    s.sfx('lose');await s.say(pick(['c1_ned','c1_ottie','c1_fig']),pick(['NOOOOO!','THAT ONE GETS *EATEN!*','EVEN THE WORMS KNOW THAT ONE!']));await s.say('c1_miss','Close! Take a look at the board. *It\'s allowed.*');await s.scene('ch01_chart');}}
  if(flag('schoolPrize'))return;
  await s.say('c1_miss','A perfect score! Now, does anyone have a question for our guest?');await s.jump('c1_ottie');
  const c=await s.choose('c1_ottie','DID YOU HAVE *DREAMS?*',['I can\'t remember','There was somebody small in them']);
  if(c===1){await s.emote('c1_miss','...',50);await s.say('c1_miss',['How funny. A young person named *Jesse* comes in every spring, and asks the class to draw *their* dreams.','There\'s always somebody small in them.']);}
  else await s.say('c1_miss',['A young person named *Jesse* asks us that, too. Every single spring.','Jesse puts all the answers in a little *chart*. I\'ve never asked what it\'s for.']);
  setFlag('schoolPrize');await s.say('c1_miss','Here\'s your prize. I took it away from Ned. He was reading people\'s *diaries* with it, from across the street.');await s.gear('tool','magnifier');await s.give('honey',1);
}
/** The chart itself. Always there, always readable. */
Scenes.register('ch01_chart',{
  enter(){},update(){if(Test.fast&&this.t>5)return Scenes.pop();if(Input.pressed('a')||Input.pressed('b')||Input.tap){Input.tap=null;Sfx('back');Scenes.pop();}},
  draw(){UI.backdrop('#33584c','#2f5246');cutRect(8,8,GW-16,GH-40,'#a8743c',5);cutRect(14,14,GW-28,GH-52,'#2f5246',3);H('WHAT BEATS WHAT',GW/2,42,14,'#fff','center');
    const chip=(t,x,y,w)=>{cutRect(x,y,w,24,'#12241e',4);cutRect(x+1,y+1,w-2,22,TYPES[t].col,3);T(t,x+w/2,y+18,18,'#fff','center');};
    c1_types.forEach((t,i)=>{const y=54+i*54;chip(t,22,y+11,82);T('beats',108,y+28,18,'#cfe4d8');Object.keys(TYPES[t].why).forEach((v,j)=>{const yy=y+j*25,w=TYPES[t].why[v];chip(v,146,yy,76);let z=17;while(z>12&&textW(w,z)>GW-250)z--;T(w,230,yy+17,z,'#f8f4d8');});if(i<5){X.fillStyle='rgba(255,255,255,.14)';X.fillRect(24,y+51,GW-48,1);}});
    UI.footer([['b','Done']]);}});
// ── Mossy Woods ─────────────────────────────────────────────
// Up the west side to the old road, along to the foot of the bluff, up Margo's steps. Water comes off the bluff
// and follows you home. The gray patch is the one place in the woods where none of that makes a sound.
defMap('mossywoods',{
  name:'MOSSY WOODS',theme:'forest',music:'woods',bg:'forest',weather:'rays leaves',start:[27,45],startDir:'up',
  gates:{south:[27,46],east:[54,27],cabin:[36,11]},
  quietZone:(x,y)=>!flag('woodsBack')&&x<18&&y<(questReached('c1_quiet')?17:14)?1:0,
  rows:[
    'TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT',
    'TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT',
    'TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT',
    'TTTTTTTTTT....TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT',
    'TTTTT...........TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT',
    'TT................TTTTTT.........................TTTTTTT',
    'TT................TTTTTT....**...................TTTTTTT',
    'T................TTTTTTT.........................TTTTTTT',
    'TT...............TTTTTTT...............*..~~~~...TTTTTTT',
    'TT................TTTT...==....***.....*..~~~~~~.TTTTTTT',
    'TTT...............TTT....==.............~~~~~~~~.TTTTTTT',
    'TTT..............TTT.....==........===.~~~~~~~~..TTTTTTT',
    'TTTT............TTTT.....=============.~~~~~~~~~..TTTTTT',
    'TTTTT...........TTTT.....=============..~~~~~~~...TTTTTT',
    'TTTTTT....==....TTTTTTT..,,,,,,....===....~~~~~~.TTTTTTT',
    'TTTTTTTTT.==.TTTTTTTTTT..,,,,......===.....~~~...TTTTTTT',
    'TTTTTTTTT.==.TTTTTTTTTT............===.....~~~...TTTTTTT',
    'TTTTTTTTT.==.TTTTTTTTTT^^^^^^^^^^^^===^^^^^~~~^^^^^^^TTT',
    'TTTTTTTTT.==.TTTTTTTT..............===.....~~~......TTTT',
    'TTTTTTTTT.==.TTTT..................===.....~~~......TTTT',
    'TTTTTT....==....,,,,..=================....~~~......TTTT',
    'TTTTTTT...==...,,,,,,,=================....~~~TTTTTTTTTT',
    'TTTTTT,,..==....,,,,,.=================....~~~...,,,.TTT',
    'TTTTT,,,,,==..........===.....***...===....~~~,,,,,,....',
    'TTTT,,,,,,==..........===...........===....~~~.,,,,,....',
    'TTTT,,,,,,==..........===.,,,,......===....~~~..........',
    'TTTT..,,..====........===,,,,,,,....======bbbbb=========',
    'TTTT......====........===.,,,,,,,,..======bbbbb=========',
    'TTTT......===============.,,,,,,,,,,======bbbbb=========',
    'TTTTT.,,,...=============..,,,,,,,,,,......~~~..==......',
    'TTTTT,,,,...=============......,,,,,,TTT...~~~..==..TTTT',
    'TTTTT,,,,,..===.***.......Tvvvvvvv.TTT~~T~~~~~..==..TTTT',
    'TTTTT,,,,,,.===....,,.............TTT~~~~~~~~~..==...TTT',
    'TTTTT,,,,,,.===vvvvvvv............TTT~~~~~~~~~..==...TTT',
    'TTTT,,,,,,,.===...,,,,............TT~~~~~~~~~...==...TTT',
    'TTTT,,,,,,..===...,,,,,,.TTTT.TTTT~T~~~~~~~..........TTT',
    'TTTT,,,,,,..===...,,,,..........,~~~~~~TTT...**.......TT',
    'TTTTT.......===...........===..,,~~~~~~TT.............TT',
    'TTTTT.......=================..~~~~~~~~TT.............TT',
    'TTTTT.......=================..~~~~~~~~~TT.........,..TT',
    'TTTTT.......=================..~~~~~~~~~TT...........TTT',
    'TTTTTT....................===...~~~~~~~TTTT....,,,..TTTT',
    'TTTTTT.......TTT....TT.**.===.**~~~~~~TTTTTT......TTTTTT',
    'TTTTTTTT...TTTTTTTTTTT....===....T~~~~TTTTTTT.....TTTTTT',
    'TTTTTTTTTTTTTTTTTTTTTTT...===....TTTTTTTTTTTTTT..TTTTTTT',
    'TTTTTTTTTTTTTTTTTTTTTTTT..===...TTTTTTTTTTTTTTTTTTTTTTTT',
    'TTTTTTTTTTTTTTTTTTTTTTTTTT===TTTTTTTTTTTTTTTTTTTTTTTTTTT',
    'TTTTTTTTTTTTTTTTTTTTTTTTTT===TTTTTTTTTTTTTTTTTTTTTTTTTTT',
  ],
  objects:[
    ['log_cabin',33,8,{door:{to:'margocabin',at:'door',dir:'up',need:()=>hasCrest('moss')||questReached('c1_crest'),no:'A note on the door: *"Out being outdoors. - M."*'}}],
    ...[['ft1',23,8],['ft2',28,7],['ft3',29,10]].map(([id,x,y])=>['fruittree',x,y,{id,get fruit(){return flag(id)?'#6cba50':'#f0a030';},get cocoon(){return id==='ft3'&&!flag(id);},label:'Shake',usable:()=>questReached('c1_shake'),talk:(s,o)=>shakeTree(s,o,id)}]),
    ...[['post1',40,25],['post2',25,29],['post3',15,37]].flatMap(([id,x,y])=>[['ch01_post',x,y,{id,down:true,label:'Look',if:()=>!flag(id)&&!(id==='post3'&&G.flags.antRun),talk:s=>fixSign(s,id)}],['ch01_post',x,y,{id,if:()=>flag(id),talk:s=>fixSign(s,id)}]]),
    ...[[1,10,38],[2,7,39]].map(([n,x,y])=>['ch01_post',x,y,{id:'post3',ants:true,label:'Catch',if:()=>!flag('post3')&&G.flags.antRun===n,talk:antSign}]),
    ['ch01_steps',35,17,{}],['waterfall',43,17,{}],
    ['sign',29,43,{text:['*MOSSY WOODS*','Stay on the path. Or don\'t. The path is a *suggestion*.','- Warden M.']}],['sign',52,25,{text:'*EAST:* Murky Pond. "It\'s not that murky." - The Pond'}],['sign',16,32,{text:['*LEDGE.* You can hop down it. You can\'t hop back up.','Warden\'s record: twelve hops in a row. Broke a toe on *thirteen*.']}],
    ['bigtree',30,24,{text:'The oldest tree in the woods. Margo calls it Gerald. She calls all of them Gerald, but this one is *Gerald*.'}],['log_mossy',18,42,{}],['log',5,29,{}],['stump',15,24,{}],['boulder',20,19,{}],['boulder',48,19,{}],['rock',50,20,{}],['stump',32,42,{}],['log_mossy',32,38,{}],
    ['mushroom_m',34,43,{}],['mushroom_s',29,37,{}],['mushroom_s',22,31,{}],['mushroom_m',26,18,{}],['mushroom_s',28,19,{}],['mushroom_m',40,19,{}],['lilypad',36,39,{}],['lilyflower',34,41,{}],['reeds',38,41,{}],['cattail',39,35,{}],['lilypad',46,9,{}],['reeds',40,10,{}],
    ['campfire',40,15,{}],['bench',38,14,{text:()=>flag('gameDone')?`*J + ${(G.name||'you')[0].toUpperCase()} + K.* You finally carved yours. It's a *little* later than you promised.`:'A log bench. Somebody carved *J + ? + K* into it, a long time ago. The one in the middle was going to be *you*.'}],['barrel',32,10,{text:'Fruit from the trees. It\'s been sorted into *"FELL"*, *"PUSHED"*, and *"NOT SURE"*.'}],['beehive_tree',24,15,{text:'Bees. They are discussing you.'}],
    ['fairyring',9,8,{flat:true,solid:false,if:()=>!flag('woodsBack')}],['rock',6,11,{}],['stump',13,7,{}],['web',5,6,{solid:false}],...[[8,8],[11,8],[9,6],[10,10],[7,9],[12,9]].map(([x,y])=>['bigflower',x,y,{if:'woodsBack'}]),
    // the ring
    ['stump',45,37,{}],['stump',50,37,{}],['stump',45,40,{}],['stump',50,40,{}],['ch01_ring',46,38,{}],['mushroom_giant',51,32,{}],['mushroom_m',45,34,{}],
    ['pickup',5,36,{item:{id:'berry',n:2,flag:'it_w1'},if:'!it_w1'}],['pickup',47,42,{item:{id:'silknet',n:2,flag:'it_w2'},if:'!it_w2'}],['pickup',51,22,{item:{id:'thornoil',n:1,flag:'it_w3'},if:'!it_w3'}],['pickup',5,23,{item:{id:'honey',n:1,flag:'it_w4'},if:'!it_w4'}],['pickup',31,32,{item:{id:'berry',n:2,flag:'it_w5'},if:'!it_w5'}],
  ],
  npcs:[
    {id:'margo',x:36,y:19,dir:'down',if:()=>!questReached('c1_quiet'),talk:margoTalk},
    {id:'margo2',sprite:'margo',name:'HIKER MARGO',x:36,y:13,dir:'down',if:()=>questReached('c1_quiet'),talk:margoCrest},
    {id:'hugo',x:29,y:39,dir:'left',trainer:{sight:3,get team(){return c1_fit([['ladylarva',5],['cricket',4]],[['ladylarva',5],['cricket',3]],[['cricket',4],['ladylarva',4]]);},bg:'forest',money:60,before:['Halt! This path is guarded by *HUGO*!','I am seven and three quarters.'],won:'I would have won if I was eight.',reward:async s=>{await s.say('hugo','Your bugs can have my lunch. It\'s a *jelly* sandwich. I only licked one side.');s.heal();s.burst('player','heart',6);s.toast('Everyone feels better');},get after(){return c1_ask({c1_margo:"The warden? Follow this *path*, all the way up. She's by the stone steps. You'll *hear* her.",c1_signs:!flag('post3')&&"One of the signs fell down *west* of here, where the path bends. Some *ants* were looking at it.",c1_fish:"Miss Plunk? She's *right there*, by the water. Yellow hat. I'm *taller* than her. I checked.",c1_quiet:"It went all gray up *northwest!* The crickets stopped, and *everything!* I'm brave, but I'm not *stupid*.",c1_crest:"Margo's at her cabin! It's up the stone steps! She was doing *push-ups!*",c2:"The pond? It's *east*, over the bridge. I'm not allowed. I'm only seven and three quarters."},flag('woodsBack')?'The crickets came back! I was *never* scared. Write that down.':"There's a spot up *northwest* where the crickets just... stop. I don't go there. I'm brave, but I'm not *stupid*.");}}},
    {id:'birdie',x:18,y:27,dir:'down',trainer:{sight:4,get team(){return c1_fit([['stinkbug',4],['bee',5]],[['stinkbug',5],['bee',4]],[['stinkbug',3],['bee',5]]);},bg:'forest',money:80,before:'Shh! I\'m listening for owls. Oh, it\'s a person. Do you *battle*, person?',won:'Hoo.',reward:async s=>{await s.say('birdie','Have some of my hot acorn juice. It tastes *awful*, and it works.');s.heal();s.burst('player','heart',6);s.toast('Everyone feels better');},get after(){return c1_ask({c1_margo:"The warden? Keep following the *path*, north and then east. She's by the stone steps. She scares the *owls*.",c1_signs:!flag('post2')&&"There's a sign on the ground just *east* of me, where the path bends. I thought it was *napping*.",c1_fish:"Miss Plunk? She's at the *pond*, *south* of here, right next to the path to the village. Yellow hat. She once *shushed* an owl.",c1_quiet:"Did you hear that? *Nothing!* It's coming from the *northwest*. The path up the *west* side goes right to it.",c1_crest:"Margo's yelling for you! Her cabin's *northeast*, up the stone steps.",c2:"The pond's *east*, over the bridge. There are *no* owls there. I checked."},flag('woodsBack')?"Listen! Crickets! *Owls!* I'm never going to sleep again. It's *wonderful*.":"Usually it's too noisy to sleep out here. Last night I couldn't sleep because it was too *quiet*.");}}},
    {id:'tomi',x:35,y:24,dir:'right',trainer:{sight:4,get team(){return c1_fit([['ladylarva',5],['stag',6]],[['ladylarva',5],['stag',5]],[['ladylarva',5],['stag',4]]);},bg:'forest',money:120,before:['Scout Tomi. Badges: forty-one. Losses: zero.','I am required to inform you that this is about to be *very* organized.'],won:'Badges: forty-one. Losses: ...I\'ll need a new column.',reward:async s=>{await s.say('tomi','Rule nineteen: the loser does the *first aid*. Hold still. All of you. That\'s a lot of legs.');s.heal();s.burst('player','heart',6);s.toast('Everyone feels better');},get after(){return c1_ask({c1_margo:"The warden is straight *north* of here, by the stone steps. I have a badge in directions.",c1_signs:c1_posts().length&&`I made a list of fallen signs: ${c1_and(c1_posts())}. I also have a badge in *lists*.`,c1_fish:"Miss Plunk is at the *pond*, *south* of here, next to the path to the village. Yellow hat. She has *no* badges, and she doesn't *mind*. I don't understand it.",c1_quiet:"The gray clearing is *northwest*. Take the path up the *west* side. I don't have a badge for this.",c1_crest:"The warden's cabin is *north*, up the stone steps. Eat first. That's rule *one*.",c2:"Murky Pond is *east*, over the bridge. I have a swimming badge. You may want one."},["Margo's crest isn't like my badges. I checked. It isn't in *any* handbook.","The oldest book in the Scout hut has a drawing of eight crests in a ring. There's a tiny empty *chair* in the middle."]);}}},
    {id:'c1_mute',name:'CRICKET',bugSprite:'cricket',x:7,y:11,dir:'right',solid:false,talk:async s=>{if(!flag('woodsBack'))return s.read('The cricket rubs its legs together, over and over. No sound comes out.');for(const r of[1,1.2,1,1.5]){s.sfx('chirp',{r});await s.wait(12);}await s.emote('c1_mute','note');await s.read('He got his *chirp* back. He\'s using all of it.');}},
    {id:'c1_ref',name:'REFEREE',sprite:'kid4',x:47,y:36,dir:'down',talk:sumoTalk},
    ...[['c1_red',46,'right'],['c1_blue',47,'left']].map(([id,x,dir])=>({id,name:'STAG BEETLE',bugSprite:'stag',x,y:39,dir,if:()=>!flag('sumoDone')||id==='c1_red',talk:s=>s.read(flag('sumoDone')?'The beetle is polishing its horns. It pretends not to see you.':'They have each other by the horns. Neither of them has blinked. Neither of them *can*.')})),
  ],
  exits:[
    {x:26,y:47,w:3,h:1,to:'mosswick',at:'north',dir:'down',fixed:true},
    {x:55,y:26,w:1,h:3,to:'murkypond',at:'west',dir:'right',need:()=>hasCrest('moss'),no:async s=>{await s.read(['There\'s a rope across the path, with a sign on it.','*"NOBODY GOES EAST TILL I SAY SO. I\'m back WEST, by the stone steps. - MARGO, WARDEN"*']);}},
  ],
  triggers:[
    {x:20,y:43,w:16,h:1,once:'firstCatch',if:'hasNet',run:firstCatch},
    {x:9,y:15,w:4,h:2,once:'enteredQuiet',if:()=>questReached('c1_quiet'),run:enterQuiet},
    {x:6,y:11,w:9,h:2,if:()=>G.quest==='c1_quiet'&&!flag('woodsBack'),run:quietFight},
    {x:9,y:17,w:4,h:1,if:()=>!questReached('c1_quiet'),run:async s=>{await s.read(['The woods up ahead have turned *gray*, and there isn\'t a sound. Your bug won\'t go any closer.',questReached('c1_shake')?'Better help *Margo* first. She\'s the warden. She\'ll want to know about this.':'Somebody should tell the *warden*. Her steps are over to the *east*.']);await s.walk('player','d2');}},
  ],
  wild:{n:8,if:()=>flag('firstCatch'),list:[['bee',5,7,30,()=>World.player.y<17],['stag',4,7,5],['bee',4,7,8],['stinkbug',4,6,9],['worm',3,6,9],['cricket',3,6,9],['ladylarva',4,6,10],['ladybug',9,10,3,()=>hasCrest('moss')],['ambush',5,7,2],['firefly',5,7,2],['silkworm',4,6,2,()=>flag('hatched_monarch')]]},
});
/** A wrestling ring, scratched in the dirt with a stick, by an expert. */
defObj('ch01_ring',{w:2,h:2,flat:true,solid:false,size:[58,44],art(p){p.ell(29,22,27,19,'#a8794e');p.ell(29,22,25,17,'#c49f68');p.ring(29,22,25,17,'#f0e4c8',1.4);p.rect(28,15,2,14,'#f0e4c8');for(let i=0;i<30;i++){const a=hash2(i,3)*6.3,d=hash2(i,4);p.set(29+Math.cos(a)*24*d,22+Math.sin(a)*16*d,i%2?'#b08a58':'#d8b888');}}});
/** Two stag beetles, one ring, no way of asking them to stop. */
async function sumoTalk(s){
  if(flag('sumoDone'))return s.say('c1_ref',hasCrest('moss')?'He needed somebody new to wrestle, so I put my *shoe* in the ring. The shoe is losing.':'One of them just *left!* In the middle of a match! Who do I even *call* about that?');
  await s.say('c1_ref',['Shhh. Round one.','They\'ve been locked like that since *Tuesday*. I\'ve missed two lunches. I can\'t leave, I\'m the *referee*.']);
  for(let n=0;;n++){
    const c=await s.choose('c1_ref',n?'Still locked.':'You could cheer for one of them. Sometimes that helps.',['COME ON, LEFT!','COME ON, RIGHT!','Tickle them','Leave them to it'],{cancel:3});
    if(c===3)return s.say('c1_ref','Okay. I\'ll be here. I\'ll probably be here until I\'m *married*.');
    if(c<2){const a=c?'c1_blue':'c1_red',b=c?'c1_red':'c1_blue';s.sfx('grass');for(let i=0;i<3;i++){s.jump(a,1.2);s.burst(a,'dust',4);await s.wait(12);}s.sfx('thud');s.jump(b,2);await s.wait(24);await s.read(c?'The right one gains a *whole millimeter*. Then it gives it back.':'The left one gets a leg up. It\'s the wrong leg. They both look at it.');continue;}
    s.sfx('squeak');await s.wait(20);s.sfx('squeak');s.jump('c1_red',3.4);s.jump('c1_blue',3.4);s.burst('c1_blue','star',10);await s.wait(30);break;}
  await s.say('c1_ref','They let GO! That\'s... I don\'t have a *signal* for that!');
  await s.walk('c1_blue','r1',{speed:20});s.face('c1_blue','player');await s.emote('c1_blue','heart',50);
  await s.read(['The one on the right looks at your finger. It looks at you.','It climbs up your sleeve and grips on. You are the opponent now.']);
  setFlag('sumoDone');s.despawn('c1_blue');await s.bug('stag',6,{met:'The ring'});
}

async function firstCatch(s){
  s.spawn({id:'demo',bugSprite:'ladylarva',x:27,y:39,dir:'down'});
  await s.emote('player','!');await s.say('pip','THERE! Right THERE! A *LADYBUG LARVA!* Oh my GOSH!',{name:'PIP, FROM THE VILLAGE',pic:'pip'});
  await s.read(['Somehow you can hear Pip from here.',c1_old()?'Your hands have done this before. Weaken it a little, then throw the *net*. You feel pretty smug about it.':'You can catch any bug you see in the tall grass. Weaken it a little, then throw the *net*.']);
  await s.walk('demo','d2',{speed:16});s.despawn('demo');
  const r=await s.wild('ladylarva',flag('starter')==='firefly'?5:3,{must:true,sure:true,first:true,bg:'forest'});   // a firefly burns: a smaller one wouldn't be there to catch
  if(r==='caught')await s.say('pip','YOU GOT IT! YOU GOT IT! I felt it from HERE!',{name:'PIP, FROM THE VILLAGE',pic:'pip'});
  else{
    s.spawn({id:'demo',bugSprite:'ladylarva',x:27,y:World.player.y-3,dir:'down'});await s.wait(40);await s.emote('demo','...',40);
    await s.read(['The larva sits up. It dusts off all *six* of its feet, one at a time.','Then it walks over and climbs into your net by itself.']);await s.walk('demo','d2',{speed:16});s.despawn('demo');
    await s.bug('ladylarva',4,{met:'It insisted'});await s.say('pip','THAT\'S NOT HOW IT\'S SUPPOSED TO GO! But YOU GOT ONE!',{name:'PIP, FROM THE VILLAGE',pic:'pip'});
  }
  await s.say('pip','Now go find MARGO! She\'s the WARDEN! Stay on the PATH! She\'s way up NORTH, by the STONE STEPS!',{name:'PIP, FROM THE VILLAGE',pic:'pip'});
  s.quest('c1_margo');
}
async function margoTalk(s){
  if(!questReached('c1_shake')){
    await s.say('margo',['HA! So *you\'re* the one who slept through three elections and a flood!','I\'m Margo! Warden of the Woods! These are my trees. That\'s my moss. That\'s my *other* moss.','Your bugs look half starved! Rule one of my woods: *nobody goes anywhere on an empty stomach.*']);s.heal();s.rest('mossywoods',35,20,'right');s.burst('player','heart',6);await s.wait(24);
    await s.say('margo',["You want to go east, to the pond. *Everybody* wants to go east. Well, nobody goes till I see what they're made of!","We'll start easy. I've got *three fruit trees*, up these steps and to the *left*. Go shake 'em! See what falls out!"]);
    s.quest('c1_shake');return;
  }
  if(G.quest==='c1_shake'){await s.say('margo',`The *fruit trees!* Up these steps, then *left!* ${shaken()?`${3-shaken()} to go`:'Three of \'em'}! Shake 'em like they owe you money!`);return;}
  if(G.quest==='c1_signs'){await s.say('margo',[c1_posts().length>1?`My signs! They're still down at ${c1_and(c1_posts())}!`:`One sign to go! It's down at ${c1_and(c1_posts())}!`,'And keep that chrysalis *warm*. It hatches while you walk.']);return;}
  if(G.quest==='c1_fish'){await s.say('margo',['Go see *MISS PLUNK!* Tiny old lady, *yellow hat!* She\'s at the *POND*, back down by the *village*, right next to the path!','She won\'t shout for you. She doesn\'t *do* shouting. I offered to *TEACH* her!']);return;}
  if(G.quest==='c1_hatch'){await s.say('margo',"The signs look *great!* Now walk that chrysalis around till it hatches! It won't take long. It likes the *wobble!*");return;}
}
async function shakeTree(s,o,id){
  if(flag(id)){o.hurt=true;s.sfx('grass');await s.wait(20);o.hurt=false;await s.read('There\'s nothing left up there but leaves, and one very angry ant.');return;}
  o.hurt=true;s.sfx('grass');World.burst(o.x*TS+16,o.y*TS-14,'leaf',14,{c:'#6ab04c'});await s.wait(40);o.hurt=false;setFlag(id);
  if(id==='ft1')await s.give('berry',3);
  else if(id==='ft2'){await s.read('*Thunk.* Something falls out, and it is not fruit.');await s.wild('stinkbug',c1_fit([['stinkbug',6]],[['stinkbug',6]],[['stinkbug',5]])[0][1],{must:true,bg:'forest'});await s.give('thornoil',1,{text:'It left some *THORN OIL* behind. Rude, but generous.'});}
  else{await s.read(['Something small and green is hanging from a branch, like a lantern.','You cup your hands under it, and it lets go.']);await s.give('chrysalis');}
  if(shaken()<3)await s.say('margo',shaken()===1?'That\'s *ONE!* The other two trees are right next to it!':'That\'s *TWO!* One more tree! Shake it like a *rug!*');
  else{
    await s.say('margo',['WHAT\'D YOU GET? OH! *Oh*, that\'s a beauty!',"That's a *monarch*. Eats nothing but poison, and grows up *gorgeous*. There's a lesson in that, and I'm not learning it."],{pic:'margo'});
    s.sfx('whoosh');await s.wait(30);s.sfx('thud');s.heal();s.burst('player','heart',8);await s.read(['Margo throws you a *sandwich*. It sails all the way up the cliff and lands in your arms.','There is nothing in it but *moss*. Your bugs think it\'s the best thing that has ever happened.']);
    await s.say('margo',["Now go for a *walk!* That chrysalis will hatch if you carry it around!","And put my *three trail signs* back up! The wind knocked 'em over!","One's by the *bridge*, just south of these steps. The other two are where the path *bends*, back toward the village!"],{pic:'margo'});
    s.quest('c1_signs');
  }
}
async function fixSign(s,id){
  if(flag(id)){await s.read({post1:'*THIS WAY* (it points both ways)',post2:'*YOU ARE HERE.* Probably.',post3:'*VILLAGE:* this way. *MUSHROOM HOLLOW:* closed, since the accident.'}[id]);return;}
  if(!questReached('c1_signs')){await s.read({post1:['A trail sign, flat on its back.','It says *THIS WAY*. It is pointing at the sky.'],post2:['A trail sign, face down in the moss.','You turn it over. *YOU ARE HERE.* You turn it back.'],post3:['A trail sign on its side. Ants are walking around it, slowly.','They look like people shopping for a *car*.']}[id]);return;}
  if(id==='post3')return antSign(s);
  await plantSign(s,id);
}
/** The third sign: forty ants found it first. They will be back, in some numbers, much later on. */
async function carrySign(s,x,y,n){
  const o=World.objs.find(o=>o.o.id==='post3'),x0=o.x,y0=o.y;o.def=OBJ.ch01_post;o.o={id:'post3',ants:true};o._ok=null;
  for(let i=1;i<=n;i++){const k=i/n;o.x=x0+(x-x0)*k;o.y=y0+(y-y0)*k;if(i%8===0){s.sfx('step');World.burst(o.x*TS+8,o.y*TS+14,'dust',2);}await s.wait(1);}
  o.x=x;o.y=y;
}
async function antSign(s){
  const n=G.flags.antRun||0;
  if(n===0){
    s.sfx('hit');await s.wait(24);await s.emote('player','?',30);s.sfx('grass');await s.read('The sign stands up by itself.');await s.wait(20);
    setFlag('antRun',1);await carrySign(s,10,38,56);await s.emote('player','!',30);await s.read('The sign is *leaving*. It\'s heading *west*.');return;}
  if(n===1){
    await s.read(['There are about *forty ants* under there, all in step.','They have seen you. They start walking *faster*.']);
    setFlag('antRun',2);await carrySign(s,7,39,34);s.sfx('thud');s.shake(2,8);World.burst(6*TS,39*TS,'leaf',10,{c:'#6ab04c'});await s.wait(20);return;}
  await s.read(['The ants have run out of woods. All forty of them hold a very short meeting.','One of them has a *clipboard*. It holds up a form, about the size of a crumb.','*"ITEM: one sign, wooden. TO BE USED AS: a ballroom."*']);
  const c=await s.choose(null,'The ant is waiting, with a pen.',['Sign the form','Say sorry, but no']);
  if(c===0){s.sfx('type');await s.wait(30);await s.read(['You sign it. Mostly, you sign the *ant*.','The ant shows your signature to the others. There seems to be a problem with your *paperwork*.']);}
  else{await s.wait(30);await s.read(['The ant writes that down. Then it looks at your shoes, and writes down something about those, too.']);}
  setFlag('antForm',c===0?'yes':'no');s.sfx('whistle');s.bars(true);s.pan(12,38,50);await carrySign(s,15,37,70);
  await s.wait(16);s.sfx('hit');s.shake(2,6);await s.wait(16);s.sfx('hit');s.shake(2,6);await s.wait(30);await s.camBack(30);s.bars(false);
  setFlag('antRun',0);await plantSign(s,'post3','The ants put the sign back. They put it back *straighter*.');
}
async function plantSign(s,id,line){
  if(!line){s.sfx('hit');await s.wait(16);s.sfx('hit');}setFlag(id);s.refresh();await s.read(line?`${line} (${signsUp()} of 3)`:`You hammer the sign back into the ground. (${signsUp()} of 3)`);
  if(id==='post2')await s.read(['Something is tucked behind the post: a glossy little card.','*SORRY WE MISSED YOU!* We tried to deliver your item *last Tuesday*. Please have a RULER ready to sign.','A ruler? Like... for measuring?']).then(()=>s.give('slip',1,{desc:false}));
  const l=c1_posts();
  if(l.length)await s.say('margo',`I HEARD that! ${l.length>1?'*Two* more':'*One* more'}: ${c1_and(l)}!`,{pic:'margo'});
  else{
    await s.say('margo',['THAT\'S ALL THREE! Nobody gets lost in *MY* woods!','Now go see *MISS PLUNK!* Tiny old lady, *yellow hat!* She\'s at the *POND*, right next to the path to the *village!*','She wants to SHOW you something! But she needs somebody who can keep *QUIET!* So it can\'t be ME!'],{pic:'margo'});
    s.quest('c1_fish');}   // she is in fishing_story.js, and ends with afterPlunk
}
/** The pond is behind you. Either the chrysalis has hatched on the way, and it starts now, or you walk until it does. */
async function afterPlunk(s){
  if(flag('hatched_monarch'))return quietBegins(s);
  await s.say('margo','ARE YOU TWO DONE *WHISPERING?* GREAT! Now keep *walking!* Any minute now, that chrysalis is going to *HATCH!*',{pic:'margo'});s.quest('c1_hatch');
}
async function quietBegins(s){
  await s.wait(20);s.music(null);await s.emote('player','...',60);
  await s.read(['Then, all at once, every bird goes quiet.','Up in the *northwest*, the color is draining out of the woods.']);
  await s.say('margo',['HEY! The *northwest* clearing just went GRAY! I can\'t make my legs go in there! Will you go LOOK?','Take the path up the *WEST* side!'],{pic:'margo'});
  s.quest('c1_quiet');
}
async function enterQuiet(s){
  await s.wait(30);await s.read(['There are no birds, and no wind. Even your own footsteps don\'t make a sound.','A cricket on a stone rubs its legs together, over and over. No sound comes out.']);
}
async function quietFight(s){
  s.bars(true);await s.pan(10,8,50);s.shake(3,30);s.sfx('rumble');await s.wait(40);
  await s.read(['The gray crumples up, like paper in a fist.','Then it grows *legs*.']);
  s.spawn({id:'c1_qm',bugSprite:'quietmite',x:10,y:9,dir:'down'});s.burst('c1_qm','dust',16);await s.jump('c1_qm',3);await s.wait(30);await s.camBack(20);await s.walk('c1_qm','d1',{speed:10});
  try{await s.wild('quietmite',(flag('starter')==='firefly'?9:8)+c1_up2(),{must:true,noRun:true,noCatch:true,boss:true,bg:'quiet',music:'boss'});}finally{s.despawn('c1_qm');s.bars(false);}
  setFlag('woodsBack');World.quiet=1;await s.wait(20);await s.bloom();s.refresh();s.mapMusic();
  await s.read(['The color floods back in, and the noise comes with it. Crickets. Bees. *Everything.*','The cricket on the stone looks amazed. Then it starts to chirp, and it won\'t stop.']);
  for(let i=0;i<4;i++){s.sfx('chirp',{r:1+i*.12});s.jump('c1_mute',1.6);await s.wait(10);}
  await s.emote('player','note');
  await s.say('margo','HEY! Was that YOU? Get over to my CABIN! *EAST*, and up the stone steps! I want to shake your hand, and then I want to *fight you!*',{pic:'margo'});
  await s.say('margo',['And bring something that FLIES! There are *bees* in the tall grass by my cabin!','My bugs are big and tough, but they can\'t hit what they can\'t *reach!*'],{pic:'margo'});
  s.quest('c1_crest');
}
async function margoCrest(s){
  if(hasCrest('moss')){await s.say('margo',flag('gameDone')?['I shouted for the King, you know. At that hearing. I was the *loudest* one there.','They asked me to stop. I did *not* stop.']:G.quest==='c2'?'*Murky Pond!* Down the steps, over the *bridge*, and keep going *east!* Watch out. It\'s *full* of water.':pick(['How\'s that pond? Still *full* of water?','Eight royal bug families, eight crests! Grandma told me all the stories. I forgot \'em. *Everybody* did. Isn\'t that funny?']));return;}
  if(G.quest!=='c1_crest'){await s.say('margo',["The *northwest* clearing! It went GRAY! Take the path up the *west* side and go look!","I've been a warden for thirty years, and I can't make my legs go *in* there."]);return;}
  if(flag('c1_bout')){await s.say('margo',['You\'re BACK! Good! I\'ve been warming up on a *bush*. The bush lost.','Eat something. Then we *FIGHT!*']);}else{
  await s.say('margo',['I\'ve walked that clearing every day for thirty years. Today I couldn\'t make my legs go in.','And you just *strolled* in there and beat it up. Fresh out of bed!']);
  await s.say('margo',["All right! You want my *Moss Crest?* I can't just hand it over. The *woods* have to say yes.","So let's ask 'em! *LOUDLY!*"]);await s.say('margo','But eat something first. I\'m loud, I\'m not a *monster*.');setFlag('c1_bout');}
  s.heal();s.burst('player','heart',6);await s.wait(24);
  if(!flag('humTold')){
    await s.hum(45);await s.say('margo',['Hold on. Hear that? Your bugs are *humming!*','That *Quiet Mite* you fought makes everything go *silent*. This is the *opposite!*']);
    await s.say('margo',['Every hit makes them louder. The ones you land, and the ones you *take*.','There\'s a *HUM* meter in your battles now. When it\'s full, press it! They let it all out in *one giant attack*, and it never misses.','You\'re almost there already. Go on. Try it on *me!*']);
    setFlag('humTold');G.hum=Math.max(G.hum||0,75);}
  await s.battle({name:'HIKER MARGO',sprite:'margo',who:'margo2',team:c1_fit([['worm',6],['ladybug',7],['stag',9]],[['worm',6],['ladybug',7],['stag',8]],[['worm',4],['ladybug',6],['stag',7]]),bg:'forest',music:'champion',money:400,boss:true,lose:'HAAA! Oh, that was *GREAT!*',
    events:[{when:'hp',index:2,below:.5,once:true,do:async ui=>{await ui.say('margo','OH, NOW YOU MADE MY BIG *STAG* MAD! I love it when he\'s mad!');ui.shake(4,20);}}]});
  await s.crest('moss');
  await s.say('margo',['There are *eight* royal bug families, kid! They call \'em *courts*. Every court has a *crest*, and you just got your first one!','Nobody\'s had all eight since... huh. I don\'t think *anybody* ever has.']);
  await s.say('margo',["The next one's at *Murky Pond*. Down the steps, over the *bridge*, and keep going *east*.","There's a fella out there who says he's a *king*. He's not. But don't tell him. He'll just cry."]);
  setFlag('c1_done');s.rest('margocabin',5,7,'up');s.quest('c2');
}
defMap('margocabin',{
  name:"MARGO'S CABIN",theme:'home',music:'woods',start:[5,8],startDir:'up',gates:{door:[5,8]},
  rows:['############','############','#__________#','#__________#','#___cccc___#','#___cccc___#','#__________#','#__________#','#__________#','#####cc#####'],
  objects:[['stove_wood',1,2,{}],['bed_double',8,2,{label:'Rest',talk:async s=>{s.heal();s.rest('margocabin',5,7,'up');await s.read('You and your bugs lie down for a minute. *All better!*');}}],['antlers',5,1,{text:'Antlers. Wait, no. It\'s a *stick*. The sign says, *"He put up a TERRIBLE fight."*'}],['map_table',5,4,{text:'A map of the woods, with every tree given a name. This one\'s Gerald. They are *all* Gerald.'}],['boots_pile',1,7,{}],['window',3,1,{}],['window',7,1,{}],['shelf_books',3,2,{text:'"Moss." "Moss II." "Moss: The Reckoning."'}],['bug_hotel',9,6,{label:'Open',talk:s=>s.scene('hotel')}],['plant_pot',10,8,{text:'Moss. In a pot. It has its own chair.'}],['stool',9,8,{}],['door_mat',5,9,{flat:true,solid:false}]],
  exits:[{x:5,y:9,w:2,h:1,to:'mossywoods',at:'cabin',dir:'down',fixed:true}],
});
// The chrysalis can hatch at any point on the way round; carry on from there.
Object.assign(MAPS.mossywoods,{update(){if(!Script.running&&G.quest==='c1_hatch'&&flag('hatched_monarch')){Script.run(async s=>{await s.say('margo',"THERE she goes! I'd know that flap anywhere!",{pic:'margo'});await quietBegins(s);});}}});
