'use strict';
// ─────────────────────────────────────────────────────────────
// Chapter 7 · DUST
// A spaceship in bits, a camel with a year of vet school, a night market, one campfire story,
// and something very old at the bottom of a hole that has eaten the last part.
// Clues planted: the cushion marked DOC (and its crossword), the man in the hedge, the grey car,
// the kid with one hand over a shirt pocket, the hail that wasn't, the voice on the black box.
// ─────────────────────────────────────────────────────────────
(()=>{
Object.assign(CAST,{
  clove:{name:'MADAM CLOVE',sprite:'woman3',v:.9},abel:{name:'HONEST ABEL',sprite:'man4',v:1.1},judge:{name:'JUDGE PRIM',sprite:'old1',v:1.15},
  oom:{name:'MADAME OOM',sprite:'nomad2',v:.7},pearl:{name:'LUCKY PEARL',sprite:'woman4',v:1.2},safi:{name:'SAFI',sprite:'kid4',v:1.45},otis:{name:'OTIS',sprite:'old2',v:.75},
  gus7:{name:'NIGHT GUARD GUS',sprite:'nomad1',v:.8},dune_keep:{name:'SHOPKEEPER DUNE',sprite:'shopkeep',v:.95},tourist1:{name:'TOURIST',sprite:'man2',v:1},tourist2:{name:'TOURIST',sprite:'woman2',v:1.15},
  oldant:{name:'THE OLD ANTLION',sprite:'bug:antlion',v:.5},grand1:{name:'GRANDSON',sprite:'bug:antlion',v:1.4},grand2:{name:'OTHER GRANDSON',sprite:'bug:antlion',v:1.5},
  hedge:{name:'???',sprite:'doctor',v:.9},hailkid:{name:'???',sprite:'jesse_kid',v:1.4},trevor:{name:'TREVOR',sprite:'camel',v:1},
});
// Joad's Rest is greener than the desert around it; the tents are cloth walls on a sand floor.
THEMES.oasis=Object.assign({},THEMES.desert,{moss:'#7cb85c',tall:'#5ca050',path:'#dcae74',water:'#38a4c4',flower:['#f87890','#f8e070','#ffffff']});
THEMES.dust=Object.assign({},THEMES.desert,{tall:'#a4aa58'});
THEMES.tent=Object.assign({},THEMES.home,{ground:['sand','#e6c48c'],floor:'#e6c48c',floor2:'#d8b078',floorstyle:'sand',rug:'#b84a50',wall:['#d8685a','#7a3040'],wallstyle:'paper',path:'#d8b078'});
for(const k of['oasis','dust','tent'])delete THEMES[k]._r;
const R=id=>questReached(id),Q=id=>G.quest===id,DONE=()=>flag('c7_done');
/** dawn → day → night (the market) → gold (the pit and the truck) → after */
const phase=()=>DONE()?'after':R('c7_pit')?'gold':R('c7_rest')?'night':R('c7_dig')?'day':'dawn';
const near=(x,y)=>{const p=World.player;return Math.max(Math.abs(p.x-x),Math.abs(p.y-y));};
/** Two lines and a goodbye: before the campfire, the morning after, and once the whole story is over */
const chat=(a,b,g)=>async(s,e)=>{await s.say(e.id,flag('gameDone')&&g?g:(R('c7_pit')||DONE())&&b?b:a);};

// ── the main road ───────────────────────────────────────────
defQuest('c7',{text:'Talk to the man by the fire',map:'wreckage',at:'joad'});
defQuest('c7_wreck',{text:'See who is taking your ship apart',map:'wreckage',at:'rax'});
defQuest('c7_learn',{text:'Teach a bug to DIG',map:'wreckage',at:'rax'});
defQuest('c7_dig',{text:()=>`Dig up ship parts (${found()} of 4)`,map:'wreckage',at:()=>huntHint()});
defQuest('c7_dig2',{text:()=>`Dig up ship parts (${found()} of 12)`,map:'wreckage',at:()=>huntHint()});
defQuest('c7_rest',{text:"Go north to Joad's Rest for supper",map:'joadsrest',at:'joad'});
defQuest('c7_bring',{text:()=>needs()===NEED[2]&&flag('c7_abel')?"Find the one real thing at Abel's":`Bring three things for the fire (${brought()} of 3)`,map:()=>bringNext()[0],at:()=>bringNext()[1]});
defQuest('c7_fire',{text:"Sit down at Joad's fire",map:'joadsrest',at:'joad'});
defQuest('c7_white',{text:'Walk east along the path',map:'whitenight',at:()=>!flag('c7_w1')?[13,9]:!flag('c7_w2')?[20,9]:!flag('c7_w3')?[26,10]:!flag('c7_w4')?[31,9]:[44,10]});
defQuest('c7_bed',{text:"Sleep in Joad's big tent",map:'joadtent',at:'cushions'});
defQuest('c7_pit',{text:'Go to the pit, east of the wreck',map:'antlionpit',at:'zara'});
defQuest('c7_bottom',{text:'Get to the bottom of the pit',map:'antlionpit',at:()=>Test.fast?PIT.way():PIT.guide()});
defQuest('c7_truck',{text:"Meet Felix at his truck on the road",map:'wreckage',at:'felix'});

// ═════════════ the hunt ═════════════
// Eleven parts under the sand. The first four are close to the hull, the rest are all over the place.
const SPOTS=[[25,26],[41,24],[22,19],[30,31], [9,28],[24,11],[43,11],[51,21],[47,37],[25,35],[36,39]];
/** Where each one came down, the way somebody who watched it fall would put it. Same order as SPOTS */
const FELL=['just west of the ship','just east of the ship','by the broken engine, west of the ship','just south of the ship','far out west of the ship','by the big skull, northwest of the ship','northeast of the ship, past the north road','east of the ship, in the cactus garden','southeast of the ship, by the line of bones','halfway between the ship and the camp','south of the ship, near the big road'];
const COMP=['east','southeast','south','southwest','west','northwest','north','northeast'];
const found=()=>SPOTS.filter((q,i)=>flag('c7_p'+i)).length;
const wave=()=>Q('c7_dig')?[0,1,2,3]:Q('c7_dig2')?[4,5,6,7,8,9,10]:[];
const left=()=>wave().filter(i=>!flag('c7_p'+i));
const Hunt={t:0,since:0,band:0,heat:0,ping:0,pulse:0,last:0,from:null,idle:0};
/** Whoever you ask names the part nearest to you, the same one the camel is making a face about. Ask again and the answer is the same. */
const fell=()=>{const n=nearest();return n?FELL[n[0]]:'around here';};
/** The nearest part still in the ground: [index, distance in tiles] */
function nearest(){const p=World.player;let b=null,bd=1e9;for(const i of left()){const d=Math.hypot(p.x-SPOTS[i][0],p.y-SPOTS[i][1]);if(d<bd){bd=d;b=i;}}return b===null?null:[b,bd];}
/** No arrow at first: it's a game of hot and cold. Steinbeck gives in after a while (the test bot is told at once). */
function huntHint(){const n=World.map&&World.map.id==='wreckage'&&nearest();if(!n&&Hunt.from)return[33,24];return n&&(Test.fast||Hunt.since>60*45)?SPOTS[n[0]]:null;}
const WORDS=['FREEZING','COLD','WARMER','HOT','BOILING'],HUES=['#5088e8','#58b8e0','#f0c040','#f08030','#f04838'];
function huntUpdate(){
  // that was the last one: you get a few steps to yourself, and then somebody comes running. (Also picks a scene up again that was cut short.)
  if(World.map.id==='wreckage'&&(Q('c7_dig')&&found()>=4||Q('c7_dig2')&&found()>=11)){Hunt.on=false;if(Script.running||Dialog.active)return;
    if(!Hunt.from||near(...Hunt.from)>=3||++Hunt.idle>(Test.fast?30:300)){Hunt.from=null;Script.run(Q('c7_dig')?felixArrives:nightFalls);}return;}
  const on=(Q('c7_dig')||Q('c7_dig2'))&&!Script.running&&!Dialog.active,n=on&&nearest();Hunt.on=!!n;if(!n)return;
  const d=n[1];Hunt.since++;Hunt.t++;Hunt.heat=lerp(Hunt.heat,clamp(1-(d-1)/17,0,1),.12);
  const b=d<=1.5?4:d<=4.2?3:d<=8?2:d<=14?1:0;
  if(b!==Hunt.band){const up=b>Hunt.band,c=riding()?World.player:World.ent('camel')||World.ent('steinbeck');if(c)c.emote={k:up?['...','?','note','!','heart'][b]:['zzz','...','...','?','!'][b],t:44};
    if(b===4){Sfx('ding');if(c){c.vz=2.2;c.z=.01;}Input.buzz&&Input.buzz(20);}Hunt.band=b;Hunt.pop=10;}
  if(Hunt.pop)Hunt.pop--;
  const gap=[110,80,54,30,15][b];if(++Hunt.ping>=gap){Hunt.ping=0;Hunt.pulse=1;Sfx('blip',{pitch:.6+b*.22,v:.3+b*.08});}
  Hunt.pulse=Math.max(0,Hunt.pulse-.045);
}
/** The engine only draws thought bubbles for people on the map, not for whoever is walking behind you. Steinbeck has a lot of thoughts. */
const tailTalk=X=>{for(const e of World.tail||[])if(e.emote){if(!e.hidden)World.drawEmote(e);if(--e.emote.t<=0)e.emote=null;}};
/** Coloured rings round your feet, and Steinbeck's face next to five lamps. */
function huntDraw(X,cx,cy,t){
  if(!Hunt.on)return;const p=World.player,b=Hunt.band,c=HUES[b];
  if(Hunt.pulse>0){const k=1-Hunt.pulse;X.globalAlpha=Hunt.pulse*.8;X.strokeStyle=c;X.lineWidth=2;X.beginPath();X.ellipse(p.px+8,p.py+13,8+k*22,4+k*11,0,0,7);X.stroke();X.globalAlpha=1;}
  X.save();X.translate(cx,cy);X.scale(.5,.5);
  const w=262,h=62,x=(GW-w)/2,y=GH-h-8-(Hunt.pop?Math.sin(Hunt.pop/10*3.14)*5:0);
  UI.panel(x,y,w,h,'dark');X.imageSmoothingEnabled=false;
  const im=Chars.portrait('camel',[{mood:'sleepy',blink:1},{mood:'sad'},{mood:'worried'},{mood:'shock'},{mood:'happy',talk:(t>>3)&1}][b]),bob=b===4?Math.round(Math.abs(Math.sin(t*.3))*4):0;
  X.save();X.beginPath();X.rect(x+5,y+5,72,h-10);X.clip();X.fillStyle=mixHex(c,'#1c2030',.55);X.fillRect(x+5,y+5,72,h-10);X.drawImage(im,Math.round(x+1),Math.round(y+4-bob));X.restore();
  if(b===0){X.globalAlpha=.6+.4*Math.sin(t*.05);T('z',x+64,y+20-((t>>4)%3)*2,18,'#a8c0f0');X.globalAlpha=1;}
  for(let i=0;i<5;i++){const lx=x+96+i*32,on=i<=b;X.fillStyle='#0e101a';X.beginPath();X.arc(lx,y+20,10,0,7);X.fill();X.fillStyle=on?HUES[i]:'#343a50';X.beginPath();X.arc(lx,y+20,8,0,7);X.fill();if(on){X.fillStyle='rgba(255,255,255,.55)';X.fillRect(lx-4,y+14,4,3);}if(i===b&&(t>>3)&1){X.globalAlpha=.35;X.fillStyle=HUES[i];X.beginPath();X.arc(lx,y+20,14,0,7);X.fill();X.globalAlpha=1;}}
  T(WORDS[b],x+88,y+50,20,c,'left','bold');
  const w1=Q('c7_dig'),N=w1?4:8,m=w1?found():found()-4;for(let i=0;i<N;i++){const px=x+w-14-(N-i)*10,py=y+37;X.fillStyle='#0e101a';X.fillRect(px-1,py-1,9,13);X.fillStyle=i<m?'#f8d048':'#343a50';X.fillRect(px,py,7,11);if(i<m){X.fillStyle='#fff4b0';X.fillRect(px+1,py+1,2,4);}}
  X.restore();
}
// ── the twelve parts, as things you can look at: used for the big reveal, the text box and Felix's blanket ──
const BITS=['cup','horn','cushion','auto','wet','mirror','bell','map','plate','seat','blackbox'];
const bit=(id,fn)=>defItemArt('ch07_'+id,p=>{fn(p);p.at();p.outline();});
const tiny=(p,str,x,y,c)=>{const F={D:'110101101101110',O:'010101101101010',C:'011100100100011',Y:'101101010010010',E:'111100110100111',S:'011100010001110'};[...str].forEach((ch,k)=>{for(let i=0;i<15;i++)if(F[ch][i]==='1')p.set(x+k*4+i%3,y+(i/3|0),c);});};
bit('cup',p=>{p.rect(2,12,5,3,'#8c98b4');p.rect(1,9,2,9,'#c8d2e4');p.ring(13,15,8,4,'#c8d2e4',2);p.ring(13,16,8,4,'#7c88a4',1);p.poly([[8,8],[19,8],[17,21],[10,21]],'#f4ecdc');p.rect(16,9,2,11,'#d4c4ac');p.ell(13.5,8,5.4,2,'#fffaf0');p.ell(13.5,8.2,4,1.3,'#b86a34');p.rect(9,13,9,2,'#38a8b8');p.ring(20,12,2.4,2.4,'#f4ecdc',1);for(const[x,y]of[[11,1],[10,2],[11,3],[12,4],[16,0],[15,1],[16,2],[17,3]])p.set(x,y,'#ffffff');});
bit('horn',p=>{p.poly([[9,11],[20,4],[23,8],[23,15],[20,19],[9,14]],'#e8b038');p.poly([[10,11],[20,5],[22,8],[10,12]],'#fff0a0');p.ell(21.5,11.5,2.2,7,'#a86818');p.ell(21.5,11.5,1.2,5.4,'#5a3010');p.rect(7,11,4,4,'#c88820');p.ball(4.6,12.6,4.4,5,'#e04848',{spec:true});p.rect(11,16,5,1,'#8a5418');});
bit('cushion',p=>{p.ell(12,14,10.4,7.4,'#28407c');p.ell(12,12.4,10.4,7,'#4468b4');p.ell(11,11,8.6,5,'#6088d0');p.rect(3,17,18,1,'#e8c050');p.rect(5,9,14,8,'#f6ecd4');p.rect(5,16,14,1,'#c8b890');tiny(p,'DOC',6,10,'#283860');p.line(18,7,22,2,'#f0b830');p.set(22,1,'#e86878');p.set(18,7,'#2a2030');});
bit('auto',p=>{p.rect(2,5,20,16,'#7c88a0');p.rect(2,5,20,3,'#a8b4c8');p.rect(2,19,20,2,'#56607a');p.rect(5,9,14,9,'#3a4258');p.rect(6,9,12,8,'#38a058');p.rect(6,9,12,2,'#70e090');tiny(p,'YES',6.6,11,'#ffffff');for(const[x,y]of[[3,6],[20,6],[3,19],[20,19]])p.set(x,y,'#e0e8f4');p.rect(11,1,1,4,'#56607a');p.ell(11.5,1.4,1.4,1.4,'#f05848');});
bit('wet',p=>{p.poly([[8,2],[16,2],[21,22],[3,22]],'#f8c820');p.poly([[8,2],[10,2],[6,22],[3,22]],'#fff08c');p.poly([[15,2],[16,2],[21,22],[19,22]],'#c89010');p.rect(10,0,4,2,'#c89010');p.ell(12,6.6,2,1.8,'#2c2438');p.line(12,8,10,13,'#2c2438',2);p.line(11,10,16,8,'#2c2438');p.line(11,10,8,8,'#2c2438');p.line(10,13,15,14,'#2c2438',1.4);p.line(10,13,7,17,'#2c2438',1.4);p.line(15,14,18,12,'#2c2438');p.rect(6,19,12,1,'#2c2438');});
bit('mirror',p=>{p.line(12,17,6,22,'#7c88a4',3);p.rect(2,20,7,3,'#56607a');p.ell(13,9.5,10,8,'#c8d2e4');p.ell(13,9.5,8.2,6.4,'#58688c');p.ell(13,9.5,7.6,5.8,'#80d0e8');p.poly([[7,11],[13,4],[16,4],[9,13]],'#c8f4ff');p.poly([[12,15],[19,6],[20,7],[14,15]],'#a8e4f4');p.ell(15,11.4,2.8,2.4,'#e8b080');p.rect(12,8,6,2,'#d83c30');});
bit('parcel',p=>{p.poly([[2,8],[12,4],[22,8],[12,12]],'#d8a868');p.poly([[2,8],[12,12],[12,23],[2,18]],'#b07c44');p.poly([[22,8],[12,12],[12,23],[22,18]],'#8c5c30');p.line(7,6,17,10,'#f4e8c8');p.line(17,10,17,20,'#f4e8c8');p.line(17,6,7,10,'#f4e8c8');p.line(7,10,7,20,'#f4e8c8');p.rect(3,12,4,3,'#fff8e4');p.set(15,14,'#fff');p.set(19,12.6,'#fff');});
bit('bell',p=>{p.ell(12,19,10.4,3.4,'#5a3828');p.ell(12,18,10.4,3,'#8a5838');p.ell(12,16.4,9,2.4,'#c08820');p.ball(12,13,8.4,7,'#e8b838',{spec:true});p.rect(4,14,17,3,'#e0a828');p.rect(5,16,15,1,'#a87018');p.rect(11,3,2,4,'#c8d2e4');p.ell(12,3.2,2.6,1.6,'#e8eef8');});
bit('map',p=>{p.poly([[1,5],[8,3],[15,5],[23,3],[23,19],[15,21],[8,19],[1,21]],'#f4e4b8');p.poly([[8,3],[15,5],[15,21],[8,19]],'#e0cc98');p.ell(6,9,3.4,2.6,'#68b058');p.ell(18,10,3.6,3,'#68b058');p.ell(12,16,2.6,2,'#68b058');p.ring(17,15,3.4,3.4,'#a86a38',1.2);p.line(6,18,14,13,'#d83c30',1.4);p.line(14,13,10,13,'#d83c30');p.line(14,13,13,17,'#d83c30');});
bit('plate',p=>{p.poly([[3,2],[21,2],[22,4],[22,20],[20,22],[3,22],[2,20],[2,4]],'#a8b4c8');p.poly([[4,3],[20,3],[4,18]],'#d0dae8');for(const[x,y]of[[4,4],[19,4],[4,20],[19,20]])p.rect(x,y,1,1,'#56607a');for(let i=0;i<5;i++)p.rect(6,6+i*2.6,i===4?6:12-(i%2)*3,1,'#56607a');p.ell(17,17.4,3.4,3.4,'#e8b030');p.ell(16.6,17,1.8,1.8,'#fff0a0');p.poly([[15,20],[19,20],[19,23],[17,22],[15,23]],'#d83c48');});
bit('seat',p=>{p.poly([[5,1],[13,1],[14,12],[6,12]],'#d84848');p.poly([[6,1],[9,1],[10,12],[7,12]],'#f07868');p.rect(5,11,14,4,'#a83040');p.rect(5,11,14,1,'#f07868');p.line(6,3,14,11,'#2c2438',1.6);for(let i=0;i<3;i++){p.line(7,16+i*2,17,17+i*2,'#c8d2e4');p.line(17,17+i*2,7,18+i*2,'#7c88a4');}p.rect(4,22,16,2,'#56607a');p.rect(15,5,7,5,'#f8d020');p.rect(16,7,5,1,'#2c2438');});
bit('blackbox',p=>{p.rect(1,7,22,14,'#e87020');p.rect(1,7,22,3,'#ffa850');p.rect(1,18,22,3,'#b04810');p.rect(4,3,3,5,'#7c88a4');p.rect(17,3,3,5,'#7c88a4');p.rect(4,3,16,2,'#a8b4c8');p.rect(4,11,13,6,'#fff4dc');for(const[x,w]of[[5,3],[9,2],[12,4]])p.rect(x,12,w,1,'#2c2438');p.rect(5,14,8,1,'#2c2438');p.ell(19.6,14,1.8,1.8,'#58e078');});
const showBit=id=>{Show.id=id;Show.t=0;};
/** The part you have just dug up, turning in the light above its hole */
const Show={id:null,x:0,y:0,t:0};
function drawShow(X){
  if(!Show.id)return;const k=Show.t++,a=Math.min(1,k/14),x=Show.x*TS+8,y=Show.y*TS-4-ease.back(a)*30+Math.sin(k*.05)*1.5,im=ItemArt.get('ch07_'+Show.id);
  X.save();X.translate(Math.round(x*2)/2,Math.round(y*2)/2);X.globalAlpha=.5*a;for(let i=0;i<10;i++){const r=i/10*Math.PI*2+k*.012,q=r+.18,R=38+(i&1)*10;X.fillStyle=i&1?'#fff4b8':'#ffe070';X.beginPath();X.moveTo(0,0);X.lineTo(Math.cos(r)*R,Math.sin(r)*R*.9);X.lineTo(Math.cos(q)*R,Math.sin(q)*R*.9);X.fill();}
  X.globalAlpha=.35*a;X.fillStyle='#fffbe0';X.beginPath();X.arc(0,0,23,0,7);X.fill();X.globalAlpha=1;X.imageSmoothingEnabled=false;const s=1.5*a;X.drawImage(im,-12*s,-12*s,24*s,24*s);X.restore();
}
/** The whole ship on a trailer, with straps, cushions and a wet floor sign where the rear light should be */
defObj('ch07_load',{w:12,h:2,size:[208,146],frames:8,fps:5,light:[{x:18,y:-70,r:34,c:'#ff9040',a:.7,flicker:1}],art(p,o,seed,f){
  const h=new Px(178,164);OBJ.wreck_hull.art(h,{},0,f||0);for(let y=0;y<124;y++)for(let x=0;x<178;x++){const v=h.d[y*178+x];if(v>>>24&&!(y>116&&x<30))p.d[y*208+x]=v;}
  // straps go over her before the deck goes under her
  p.clip();for(const[a,b,c]of[[46,78,1],[92,4,0],[136,30,-1]]){p.curve(a-10,122,a-16+c*4,b+50,a+4,b,'#3a2438',4);p.curve(a-10,122,a-16+c*4,b+50,a+4,b,'#e0a030',2);}p.unclip();
  for(const[x,c]of[[26,'#d86048'],[42,'#3f9c94'],[58,'#e8b840'],[118,'#7a58b0'],[134,'#d86048'],[150,'#3f9c94']]){p.ell(x,117,9,5,mixHex(c,'#2a1c30',.35));p.ell(x,116,9,4.6,c);p.ell(x-2,114.6,5,2,mixHex(c,'#ffffff',.35));}
  p.rect(8,119,172,4,'#d8a060');p.rect(8,119,172,1,'#f4cc90');p.rect(8,123,172,7,'#a06c3c');p.rect(8,129,172,2,'#5a3828');for(let x=12;x<180;x+=14){p.rect(x,120,1,10,'#7a4c2c');p.set(x+3,125,'#f4cc90');}
  for(let x=10;x<178;x+=12){p.rect(x,124,6,4,x%24<12?'#d83c30':'#fff4dc');}
  p.rect(178,126,20,3,'#7c88a4');p.rect(178,126,20,1,'#c8d2e4');p.rect(196,122,6,7,'#56607a');p.rect(196,122,6,2,'#a8b4c8');
  for(const x of[34,54,128,148]){p.ell(x,136,8,8,'#241c2c');p.ell(x,136,6.6,6.6,'#3c3448');p.ell(x,136,3.6,3.6,'#c8d2e4');p.ell(x,136,1.6,1.6,'#56607a');p.set(x-2,131,'#6c6480');}
  p.poly([[2,108],[10,108],[14,126],[-1,126]],'#f8c820');p.poly([[2,108],[4,108],[2,126],[-1,126]],'#fff08c');p.rect(4,113,3,3,'#2c2438');p.line(5,116,8,122,'#2c2438',1.6);p.line(5,117,10,115,'#2c2438');
  p.outline();for(let x=14;x<196;x++)if(!(p.get(x,144)>>>24))for(let y=142;y<145;y++)p.set(x,y,'#1410324a');}});
/** What she left behind. People will pay to look at anything with a rope round it. */
defObj('ch07_dent',{w:11,h:5,size:[188,92],solid:false,flat:true,art(p){
  p.ell(94,47,92,43,'#e8bc78');p.ell(94,45,90,41,'#f6d898');p.ell(95,48,84,37,'#c88c50');p.ell(96,51,80,33,'#a86c3c');p.ell(97,54,73,28,'#8c5434');p.ell(98,57,62,22,'#744230');p.ell(99,60,46,15,'#603430');
  for(let i=0;i<70;i++){const a=i*2.4,r=.35+((i*29)%60)/95,x=Math.round(97+Math.cos(a)*78*r),y=Math.round(52+Math.sin(a)*32*r);p.rect(x,y,3+(i%3)*2,1,i%3?'#b87848':'#5a3030');}
  for(const[x,y,c]of[[52,58,'#c8d2e4'],[132,48,'#e8b038'],[88,68,'#c8d2e4'],[118,66,'#58c8e0'],[70,42,'#e8b038']]){p.rect(x,y,3,2,c);p.set(x+3,y+1,'#3a2030');}
  for(let i=0;i<16;i++){const a=i/16*Math.PI*2,x=Math.round(94+Math.cos(a)*89),y=Math.round(46+Math.sin(a)*41);p.rect(x-1,y-6,2,7,'#6a4028');p.set(x-1,y-6,'#f4cc90');const b=(i+1)/16*Math.PI*2,x2=Math.round(94+Math.cos(b)*89),y2=Math.round(46+Math.sin(b)*41);if(i!==4)p.curve(x,y-4,(x+x2)/2,(y+y2)/2,x2,y2-4,'#d83c30');}}});
/** Felix's picnic blanket. Every part you bring back gets laid out in rows, with a label. */
defObj('ch07_blanket',{w:5,h:3,size:[84,50],solid:false,flat:true,art(p){
  p.rect(3,4,78,44,'#8c5a34');p.rect(2,2,80,44,'#3f8c94');for(let x=2;x<82;x+=8)p.rect(x,2,4,44,'#58a8ac');for(let y=2;y<46;y+=8)for(let x=2;x<82;x++)for(let j=0;j<3;j++)p.set(x,y+j,(x>>2)&1?'#2f747c':'#7cc4c0');p.rect(2,2,80,1,'#a8e0d8');for(let x=2;x<82;x+=3){p.set(x,46,'#f4e8c8');p.set(x,47,'#f4e8c8');p.set(x+1,1,'#f4e8c8');}p.rect(2,2,1,44,'#a8e0d8');p.rect(81,2,1,44,'#286068');},
  draw(g,x,y,t,o){const d=this;if(!d._im){const p=new Px(84,50);d.art(p);d._im=p.canvas();}g.drawImage(d._im,x-2,y-49);
    const n=found();for(let i=0;i<12;i++){const c=i%4,r=i>>2,bx=x+3+c*19,by=y-48+r*14;if(i<n){g.fillStyle='rgba(20,40,50,.35)';g.beginPath();g.ellipse(bx+7,by+15,7,2,0,0,7);g.fill();g.drawImage(half(BITS[i]),bx-1,by);}else{g.globalAlpha=.4;g.strokeStyle='#fff8e0';g.lineWidth=1;g.setLineDash([2,2]);g.strokeRect(bx+1.5,by+5.5,11,8);g.setLineDash([]);g.globalAlpha=1;}}}});
/** A 16-pixel copy for the blanket, by dropping every third row and column: stays crisp */
const _half={};const half=id=>_half[id]||(_half[id]=(()=>{const im=ItemArt.get('ch07_'+id),c=makeCanvas(16,16),g=c.getContext('2d');g.imageSmoothingEnabled=false;g.drawImage(im,0,0,16,16);return c;})());
const blanketText=()=>{const n=found();return n<4?'Zara has put down a blanket, with a label for each part. She has very *firm* handwriting.':`${n} parts, labeled in *crayon*. ${['The cup holder says "*WOW*".','The horn says "*ME TOO!!*"','The cushion says "*whose?*"'][n%3]}`;};
/** One invisible thing per buried part: lights up a patch of sand when you are close, and says Dig. */
defObj('ch07_buried',{w:1,h:1,solid:false,flat:true,size:[16,16],art(){},draw(g,x,y,t,o){
  if(!wave().includes(o.o.i))return;const d=near(o.x,o.y);if(d>2)return;const c=['#fff2b0','#ffd070','#f8a850'][d];
  g.fillStyle='rgba(120,70,40,.3)';g.beginPath();g.ellipse(x+8,y-5,8,4.4,0,0,7);g.fill();g.fillStyle='#f8dca0';g.beginPath();g.ellipse(x+8,y-6.4,7,3.6,0,0,7);g.fill();g.fillStyle='#fff0c4';g.beginPath();g.ellipse(x+6.5,y-7.4,3.6,1.6,0,0,7);g.fill();
  for(let i=0;i<3;i++){const k=((t*.02+i/3)%1);g.globalAlpha=1-k;g.fillStyle=c;g.fillRect(Math.round(x+4+i*4),Math.round(y-8-k*12),1,2);}g.globalAlpha=1;}});

/** The bug that does the digging: whoever knows Dig, else whoever is in front. */
const digger=()=>G.party.find(b=>b.moves.includes('Dig'))||G.party.find(b=>b.hp>0)||G.party[0];
async function digUp(s,o){
  const i=o.o.i;if(!wave().includes(i)||flag('c7_p'+i))return;const n=found();Hunt.since=0;
  const f=World.ent('follower'),b=digger();s.music(null);
  if(f){f.bug=b.id;await s.jump('follower',2);}
  for(let k=0;k<3;k++){s.sfx('dig');s.shake(2,6);s.burst([o.x,o.y],'dust',10,{c:pick(['#e8c078','#f8dca0','#c89050']),v:1.5});await s.wait(9-k);}
  s.sfx('clang');s.burst([o.x,o.y],'spark',8);await s.wait(5);Show.x=o.x;Show.y=o.y-(riding()&&near(o.x,o.y)===0?1.1:0);showBit(n===5?'parcel':BITS[n]);s.sfx('item');await s.wait(16);
  try{await PIECES[n](s,o);}finally{Show.id=null;}
  setFlag('c7_p'+i);World.refresh();s.mapMusic();Hunt.band=0;Hunt.heat=0;
  const m=found(),p=World.player;if(m===4||m>=11){Hunt.from=[p.x,p.y];Hunt.idle=0;return;}
  const q=SPOTS[nearest()[0]],k=(Math.round(Math.atan2(q[1]-p.y,q[0]-p.x)/(Math.PI/4))+8)%8,c=World.ent('camel');if(c)c.dir=['right','right','down','left','left','left','up','right'][k];
  s.toast(`${m} of ${m<4?4:12}! Steinbeck looks ${COMP[k]}.`);
}
const got=async(s,id,t)=>{s.give(id,1,{quiet:true});await s.show('ch07_'+(Show.id||'cup'),t);};

// Parts turn up in this order whatever you dig first, so the jokes land in the right place.
const PIECES=[
  async s=>{await got(s,'metal','A *cup holder!* The tea is still *hot*.');s.sfx('eat');s.heal();},
  async s=>{
    const cam=World.ent('camel');for(let k=0;k<2;k++){s.sfx('honk');s.shake(3,10);await s.wait(18);if(cam){cam.emote={k:['!','anger'][k],t:30};cam.vz=2;cam.z=.01;s.sfx('honk',{pitch:.7+k*.1});await s.wait(16);}}
    s.sfx('honk',{pitch:1.3,v:.25});await got(s,'orb','The *horn!* Far away, somebody honks *back*.');
  },
  async s=>got(s,'wire','*Seat four*. The cushion says *DOC*.'),
  async s=>{s.sfx('engine');s.shake(2,20);await got(s,'metal','The *autopilot!* It drives into a *rock*, very pleased.');},
  // ── after Felix ──
  async s=>got(s,'wire','A *wet floor sign*, in every language. One of them is a *smell*.'),
  async s=>{
    await s.read('A package, for *you*. It is *breathing*.');
    await s.wild('mimic',32,{must:true,noRun:true,nocatch:true,boss:true,bg:'desert',music:'battle',name:'PARCEL MIMIC'});
    s.mapMusic();s.music(null);showBit('mirror');
    await got(s,'metal','The *side mirror!* "Objects in mirror are *older* than they appear."');
  },
  async s=>{
    await got(s,'orb','A *customer service bell!*');
    s.sfx('ding');await s.wait(16);await comeOver(s,'rax');await s.say('rax','How can I help? ...Sorry. I used to work in a *hotel*.');await goHome(s,'rax');
  },
  async s=>got(s,'wire','The *star map!* *YOU ARE HERE* is a coffee stain.'),
  async s=>{
    if(!flag('c7_scorp')){await s.wild('scorpion',32,{noRun:true,bg:'desert'});setFlag('c7_scorp');s.mapMusic();}
    await got(s,'metal','The ship\'s *warranty!* It ran out *418 million* years ago.');
  },
  async s=>{
    await got(s,'metal','An *ejection seat!* It says *DO NOT SIT*.');
    await comeOver(s,'felix');
    await s.say('felix',"Oh, it can't *possibly* still w");
    const f=World.ent('felix');s.sfx('bounce');s.shake(6,14);if(f){f.vz=9;f.z=.01;f.emote={k:'!',t:40};}
    await s.wait(24);if(f)f.hidden=true;await s.wait(24);await s.emote('camel','...',30);
    if(f){f.hidden=false;f.z=110;f.vz=0;}s.sfx('fall');await s.wait(28);while(f&&f.z>0&&!Test.fast)await s.wait(1);if(f){f.z=0;f.vz=0;}s.sfx('slam');s.shake(5,14);s.burst('felix','dust',20,{c:'#e8c078',v:2});await s.wait(10);
    await s.say('felix','I could see my *house!*');await goHome(s,'felix');
  },
  async s=>{
    await got(s,'orb','The *black box!* You press *play*.');
    s.quiet(false);s.sfx('static');await s.wait(16);s.sfx('explode');s.shake(8,30);await s.wait(24);
    await s.say('nav','The *core* is rolling *away!*',{pic:null});
    s.sfx('crunch');await s.wait(20);await s.say('eng','A *hole* ate it.',{pic:null});
    await s.say('cmd','*Hats on*. We find the *King* before *Returns* finds *us*.',{pic:null});
    s.sfx('static');s.shake(2,20);await s.wait(30);
    await s.say(null,'*THIS PARCEL IS LATE.*\n*SOMEBODY IS COMING TO PICK IT UP.*\n*DO NOT GET UP.*');s.sfx('click');
  },
];
/** Somebody jogs over from just off the screen, and jogs off again after. */
const HOME={rax:[31,26],zara:[35,26],felix:[28,22]};
async function comeOver(s,id){const p=World.player,e=World.ent(id);if(!e)return;const side=[[1,0],[-1,0],[0,1],[0,-1]].find(([a,b])=>World.free(p.x+a,p.y+b,e))||[1,0],tx=p.x+side[0],ty=p.y+side[1];
  let sx=tx,sy=ty;for(let k=1;k<=8;k++){const nx=tx+side[0]*k,ny=ty+side[1]*k;if(!World.free(nx,ny,e))break;sx=nx;sy=ny;}
  World.place(e,sx,sy);await s.walk(id,[tx,ty],{run:true});s.face(id,'player');s.face('player',id);}
async function goHome(s,id){const e=World.ent(id);if(!e)return;const p=World.player;await s.wait(6);const dx=Math.sign(e.x-p.x),dy=Math.sign(e.y-p.y),d=dx>0?'r':dx<0?'l':dy>0?'d':'u';let n=0;while(n<7&&World.free(e.x+dx*(n+1),e.y+dy*(n+1),e))n++;if(n)await s.walk(id,d+n,{run:true});World.place(e,...HOME[id]);}

// ── riding: Steinbeck has seen how fast you walk ──
/** Only on this map, while there are parts all over the desert, and again on the way to the pit. The player and the real camel are hidden; one object draws both of them. */
const riding=()=>(Q('c7_dig2')||Q('c7_pit')&&G.companion==='camel')&&flag('c7_ride')&&World.map&&World.map.id==='wreckage';
defObj('ch07_rider',{w:1,h:1,size:[8,8],solid:false,art(){},draw(g){
  if(!riding())return;const p=World.player,t=World.t,x=p.px+8,y=p.py+15-(p.z||0)-(p.arc||0),d=p.dir,fr=p.moving?[1,0,2,0][Math.floor(p.anim*2)%4]:0,b=fr?-1:0;
  g.fillStyle='rgba(20,16,50,.24)';g.beginPath();g.ellipse(x,p.py+14,d==='left'||d==='right'?12:8,3.2,0,0,7);g.fill();
  const you=(dx,dy,cut)=>{g.save();g.beginPath();g.rect(x-24,y-80,48,80-cut);g.clip();Chars.draw(g,G.sprite||'player',x+dx,y+dy,d,0,{t});g.restore();},cam=()=>Chars.draw(g,'camel',x,y,d,fr,{t});
  if(d==='down'){you(0,-17-b,17);cam();}else if(d==='up'){cam();you(0,-19-b,22);}else{cam();you(d==='left'?3:-3,-18-b,21);}}});
function rideUpdate(){
  const p=World.player,on=riding(),o=World.objs.find(o=>o.type==='ch07_rider');p.hidden=on;p.tall=on?14:0;
  if(o){o.x=p.x;o.y=p.y;o.o.z=(p.py+15.5)/TS;}
  const c=(World.tail||[]).find(e=>e.id==='companion');if(c&&!Knee.on)c.hidden=on;
  if(on&&p.moving&&p.dur>5&&!p.jump){p.step=Math.round(p.step*5/p.dur);p.dur=5;p.run=true;}
}
/** He does not kneel. He picks you up by the collar. */
/** You have a horn and a camel. Everybody within earshot has an opinion. */
const Honk={busy:0,cool:0,n:0};
function honkUpdate(){
  if(Script.running||Dialog.active)Honk.busy=12;else if(Honk.busy)Honk.busy--;if(Honk.cool)Honk.cool--;
  if(!riding()||Honk.busy||World.promptAt)return;World.prompt='Honk';if(!Input.pressed('a')||Honk.cool)return;
  Honk.cool=26;Honk.n++;const p=World.player;Sfx('honk',{pitch:.92+(Honk.n%3)*.08});Fx.shake(2,8);p.vz=1.8;p.z=.01;World.burst(p.px+8,p.py-22,'note',3);
  for(const e of World.ents){if(Math.hypot(e.x-p.x,e.y-p.y)>8)continue;if(e.kind==='bug'){e.mood='shy';e.vz=3;e.z=.01;}else if(!e.z){e.vz=2.4;e.z=.01;e.emote={k:{rax:'anger',zara:'!',felix:'heart'}[e.id]||'!',t:40};}}
}
async function mount(s){
  if(flag('c7_ride'))return;const p=World.player,c=World.ent('camel');s.face('player','right');
  if(c){const d=World.free(p.x-1,p.y,p)?-1:1;World.place(c,p.x+d*(World.free(p.x+d*2,p.y,p)?2:1),p.y);s.face('camel','player');s.face('player','camel');}
  await s.read('Steinbeck looks at the desert. He looks at your *legs*.');
  s.sfx('chomp');s.shake(2,6);p.vz=5.4;p.z=.01;p.dir='down';await s.wait(26);setFlag('c7_ride');rideUpdate();p.z=0;p.vz=0;s.sfx('bounce');s.burst('player','dust',14,{c:'#f0d090',v:1.6});s.toast(`Press ${Input.label('a')} to honk`,{life:200});
}
// ── a camel, kneeling: the sprite sinks and its legs fold ──
const Knee={on:null,k:0,to:0,c:null};
function kneelDraw(X){
  if(!Knee.on)return;const e=Knee.on;Knee.k+=clamp(Knee.to-Knee.k,-.25,.25);if(Knee.to===0&&Knee.k<=0){e.hidden=false;Knee.on=null;return;}
  const W=56,H=56,d=Math.round(Knee.k);if(!Knee.c)Knee.c=makeCanvas(W,H);const g=Knee.c.getContext('2d');g.clearRect(0,0,W,H);g.imageSmoothingEnabled=false;Chars.draw(g,'camel',28,50,e.dir,0,{t:0});
  const x=Math.round(e.px+8-28),y=Math.round(e.py+15-50);X.fillStyle='rgba(20,16,50,.22)';X.beginPath();X.ellipse(e.px+8,e.py+14,13,3,0,0,7);X.fill();
  X.drawImage(Knee.c,0,0,W,50-d,x,y+d,W,50-d);if(d>3)for(const lx of[17,30]){for(const[c,a,b,w,h]of[['#3a1c18',0,1,12,3],['#3a1c18',1,0,10,5],['#b8481c',1,1,10,3],['#d87038',2,1,7,1],['#8a3014',1,3,8,1],['#4a2a24',9,1,2,3]]){X.fillStyle=c;X.fillRect(x+lx+a,y+46+b,w,h);}}
}
async function kneel(s,id){const e=World.ent(id);if(!e)return;Knee.on=e;Knee.k=0;Knee.to=8;e.hidden=true;await s.wait(40);}
async function getUp(s){Knee.to=0;await s.wait(36);if(Test.fast&&Knee.on){Knee.on.hidden=false;Knee.on=null;}}

// ═════════════ scenes at the wreck ═════════════
async function wake(s){
  setFlag('noTravel');s.rest('wreckage',14,43,'down');await s.fadeOut(0);s.bars(true);s.music(null);await s.wait(30);
  await s.read('Something is chewing. It is your *sleeve*.');
  await s.chapter(7,'DUST');
  s.place('player',14,43,'left');s.place('steinbeck',12,43,'right');s.face('joad','down');
  await s.fadeIn(50);s.mapMusic();await s.emote('player','!',24);
  s.bars(false);setFlag('c7_woke');await s.say('joad','Hey. *North*. By the fire.');s.face('player','joad');
}
const SHIP='Two people are taking your ship apart. *Northeast* of here.';
async function joadTalk(s){
  if(Q('c7')){
    s.face('joad','player');await s.say('joad','Morning. You fell. From *up*.');
    await s.say('joad','Camel fixed your arm. One year of *vet school*. As the patient.');
    // the kneel
    s.music(null);const p=World.player;await s.walk('steinbeck',[p.x-2,p.y]);s.face('steinbeck','right');s.face('player','steinbeck');
    s.sfx('pop');const k=s.spawn({id:'kingbug',sprite:null,bugSprite:'pillbug',x:p.x-1,y:p.y,dir:'left'});k.vz=2;k.z=.01;await s.wait(30);
    await kneel(s,'steinbeck');s.sfx('hum');await s.wait(30);s.face('player','joad');
    await s.say('joad','Huh. *Steinbeck* never kneels. Not even for *soup*.');
    await getUp(s);s.sfx('pop');s.despawn('kingbug');s.mapMusic();s.heal();
    await s.say('joad',SHIP);s.quest('c7_wreck');return;
  }
  if(Q('c7_wreck')||Q('c7_learn')){s.sfx('eat');s.heal();return s.say('joad',SHIP);}
  if(Q('c7_dig')||Q('c7_dig2')){s.sfx('eat');s.heal();return s.say('joad',`Have some tea. Saw a piece come down *${fell()}*.`);}
  if(flag('gameDone'))return s.say('joad','Heard you were on the *moon*. Quiet, I bet.');
  if(Q('c7_truck'))return s.say('joad','Felix is on the big road with his truck. *East* of here. He waved. Both arms.');
  await s.say('joad','Hm.');
}
const dentOpen=()=>DONE()&&(!R('c12')||flag('gameDone'));
async function wreckTalk(s,e){
  if(DONE())return dentTalk(s,e);
  if(Q('c7'))return s.say(e.id,e.id==='rax'?"Shh. I'm selling a *door*.":"Kid, what happened to your *arm?* Go see Joad, by the fire, *southwest*.");
  if(Q('c7_wreck'))return raxZara(s);
  if(Q('c7_learn'))return e.id==='rax'?teachDig(s):s.say('zara','Tell Rax which bug should learn to *dig*.');
  if(e.id==='rax')return s.say('rax',LIGHTS);
  s.heal();await s.say('zara',`Have a juice. I saw a part come down *${fell()}*.`);
}
async function dentTalk(s,e){
  if(e.id==='zara'){s.heal();return s.say('zara',flag('gameDone')?"Rax dug a *second* dent himself. It's not the same. *Juice?*":'Forty people yesterday, to look at a *hole*. Have a juice.');}
  if(flag('c7_dentseen'))return s.say('rax',pick(['No re-entry. That was a *premium* dent experience.',"I'm thinking of doing *mugs*."]));
  const c=await s.choose('rax','*THE DENT!* Made by a real spaceship. Five coins.',['I MADE it','Five coins','No']);if(c<0||c===2)return;
  if(c===0)await s.say('rax','The *artist!* In person! ...*Six* coins.');
  if(G.money<6)return s.say('rax',"No coins? Then look at it from over *there*. Squint.");
  await s.money(c===0?-6:-5);setFlag('c7_dentseen');s.face('player','up');await s.read('It is a very good *dent*.');
  await s.give('shinyrock',2,{desc:false,text:'The gift shop is a *bucket*. You got 2 *Shiny Rocks*!'});
}
async function raxZara(s){
  if(!Q('c7_wreck'))return;s.music(null);s.face('rax','zara');s.face('zara','rax');
  if(!flag('c7_met')){
    await s.say('zara',"Where's it a door *to*, Rax?");
    await s.say('rax','To four hundred *coins*, Zara.');
    s.face('player','up');await s.read('You point at the ship. You point at *yourself*.');s.face('rax','player');s.face('zara','player');
    setFlag('c7_met');
  }
  if(!flag('c7_rax')){
    await s.say('rax','*Finders keepers*. You want it? *Win* it.');
    await s.battle({name:'WANDERER RAX',sprite:'rax',who:'rax',team:[['darkbeetle',29],['dlocust',29],['desertant',30]],bg:'desert',money:420,lose:'Losers... *weepers*.'});
    setFlag('c7_rax');
  }
  s.face('zara','player');s.heal();await s.say('zara','*Juice* first. Tired bugs are no *fun*.');
  if(!flag('c7_zara')){
    await s.battle({name:'DUNE SCOUT ZARA',sprite:'zara',who:'zara',team:[['velvetant',30],['camelspider',30],['scorpion',30]],bg:'desert',money:460});
    setFlag('c7_zara');
  }
  s.heal();s.mapMusic();
  await s.say('zara',"It's your ship. But *twelve parts* flew off it, into the *sand*.");
  if(!hasItem('digscroll'))await s.give('digscroll',1,{desc:false,text:'The *DIG SCROLL!* Rax had a *sandwich* wrapped in it.'});
  s.quest('c7_learn');await teachDig(s);
}
const LIGHTS="Watch the camel. *Blue* light, cold. *Red* light, *dig!*";
async function teachDig(s){
  if(!Q('c7_learn'))return;const known=G.party.find(b=>b.moves.includes('Dig'));let b=known;
  if(!known){const i=await s.choose('rax','Which bug learns to *dig?*',G.party.map(b=>bugName(b)),{});b=G.party[Math.max(0,i)];
    s.toast(await ItemUse.learn(b,'Dig')?`${bugName(b)} learned DIG!`:`${bugName(b)} will dig for you.`);s.sfx('ding');}
  setFlag('taughtDig');const f=World.ent('follower');if(f){f.bug=b.id;await s.jump('follower',2.4);}
  // enter Steinbeck
  const p=World.player;s.hide('steinbeck');s.companion('camel');s.sfx('grass');const c=World.ent('camel');
  if(c){World.place(c,p.x-5,p.y);await s.walk('camel','r4',{speed:7});s.face('camel','player');}
  await s.say('rax',LIGHTS);Hunt.since=0;s.quest('c7_dig');
}
async function felixArrives(s){
  s.music(null);s.sfx('squeak');
  const p=World.player,run=d=>{let n=0;while(n<8&&World.free(p.x+d*(n+1),p.y,p))n++;return n;},side=run(1)>=run(-1)?1:-1,far=Math.max(1,run(side));
  const cm=World.ent('camel');if(cm){const k=World.free(p.x-side,p.y,p)?World.free(p.x-side*2,p.y,p)?2:1:0;World.place(cm,p.x-side*k,p.y-(k?0:1));s.face('camel',side>0?'right':'left');}
  s.face('player',side>0?'right':'left');await s.emote('player','?',20);
  s.spawn({id:'felix',sprite:'felix',x:p.x+side*far,y:p.y,dir:side>0?'left':'right'});if(far>1)await s.walk('felix',(side>0?'l':'r')+(far-1),{speed:5});
  s.sfx('squeak');s.shake(2,8);await s.jump('felix',3);s.face('player','felix');
  await s.say('felix','*I SAW IT!* *Eleven years* with a telescope! And all I saw was a *trash bag!*');
  s.sfx('squeak');s.face('camel','felix');const c2=World.ent('camel');if(c2)c2.emote={k:'heart',t:40};await s.emote('felix','sweat',36);
  await s.say('felix',"We'll *fix* it! I drew the plans when I was *nine*. In *crayon*.");
  s.despawn('felix');setFlag('c7_felix');s.quest('c7_dig2');World.place(World.ent('felix'),p.x+(World.free(p.x+1,p.y)?1:0),p.y+(World.free(p.x+1,p.y)?0:1));await goHome(s,'felix');await mount(s);
}
async function nightFalls(s){
  s.music(null);await comeOver(s,'felix');await s.say('felix',"Only the *core* is left! In a hole! With *teeth!*");
  await s.fadeOut(40,'#1c1840');const fx=World.ent('felix'),fp=fx?[fx.x,fx.y]:[World.player.x+1,World.player.y];setFlag('c7_dusk');s.quest('c7_rest');World.refresh();s.spawn({id:'felix3',sprite:'felix',name:'DR. FELIX OKAFOR',x:fp[0],y:fp[1],dir:'left'});s.sfx('wind');await s.wait(30);
  const p=World.player,e=World.ent('felix');s.spawn({id:'joad2',sprite:'joad',name:'CAMEL MAN JOAD',x:p.x,y:p.y});const j=World.ent('joad2');let k=1;while(k<6&&World.free(p.x-k-1,p.y,j))k++;World.place(j,p.x-k,p.y,'right');s.music('night');await s.fadeIn(40);
  if(k>1)await s.walk('joad2','r'+(k-1),{speed:12});s.face('player','joad2');
  await s.say('joad','Not at *night*. Supper. My place, *north*, behind your ship.');
  await s.fadeOut(20);s.despawn('joad2');s.despawn('felix3');s.refresh();await s.fadeIn(20);
}

// ═════════════ the crash site ═════════════
const wildList=[['desertant',28,31,12],['dlocust',28,31,12],['darkbeetle',28,31,10],['velvetant',29,31,8],['camelspider',29,32,7],['scorpion',29,32,7],['scarab',29,32,6],['jewel',30,32,1]];
defMap('wreckage',{
  name:'THE WRECK',theme:'dust',music:()=>phase()==='night'?'night':'desert',bg:'desert',weather:()=>phase()==='night'?'stars':'dust',start:[14,43],startDir:'left',
  light:()=>({dawn:'#ffd6c8',day:'day',night:'night',gold:'#ffd2a4',after:'day'})[phase()],lantern:60,
  gates:{start:[14,43],camp:[16,43],truck:[50,47],north:[31,2],pit:[57,33]},
  rows:/*rows:wreckage*/[
    '^^^^^^^^^^^^^^^^^^^^^^^^^^^^^.===.^^^^^^^^^^^^^^^^^^^^^^^^^^',
    '^^^^^^^^^^^^^^^^^^^^^^^^^^^^^.===.^^^^^^^^^^^^^^^^^^^^^^^^^^',
    '^^^^^^^^^^^^^^^^^^^^^^^^^^^^^..===^^^^^^^^^^^^^^^^^^^^^^^^^^',
    '^^^^^^^^^^^^^^^^^^^^^^^^^^^^^..===^^^^^^^^^^^^^^^^^^^^^^^^^^',
    '^^^^^^^^^^^^^^^^^^^^^^^^^^^^^..===.^^^^^^^^^^^^^^^^^^^^^^^^^',
    '^^^^^^^^^^^^^^^^^^^^^^^^^^^^^..===...^^^^^^^^..^^^^^^^^^^^^^',
    '^^^^^^^^^^^^^^^^^^^.....^^^^...===.....^^^^^^...^^^^^^^^^^^^',
    '^^^^^^^^^^...^^^^^.............===........^.......^^^^^^^^^^',
    '^^^^^^^^^............,,,,,,,...===.................^^^^^^^^^',
    '^^^^^^^^^............,,,,,,,..===.........ssss......^^^^^^^^',
    '^^^^^^^......^^^^^^..,,,,,,,..===.......ssss,,,,,,......^^^^',
    '^^^^^^^ss...^^^^^^^...,,,,,...===......ssss,,,,,,,.....^^^^^',
    '^^^^^^sssss.^^^^^^^...........===......ssss,,,,,,,.....^^^^^',
    '^^^^^^ssssss.^^^^^............===.........s,,,,,,,,.....^^^^',
    '^^^^^^^ss.....^^..............===..............,,,,.....^^^^',
    '^^^^^^........................===..............,,,.....^^^^^',
    '^^.^^mmmmm.....................===.............,,,.....^^^^^',
    '^^...mmmmm.....................===.............,,,sss..^^^^^',
    '^^...mmmmm...mmm..............................ssssssss..^^^^',
    '^^^.........mmmmm..............mmmmmmmmmm.......sssssssss^^^',
    '^^^^.......mmmmmmm......m....mmmmmmmmmmmmm.....sssssssssss^^',
    '^^^^^^......mmmmm...mmmmmmmmmmmmmmmmmmmmmm.....sssssssssss^^',
    '^^^^^^.......mmm..mmmmmmmmmmmmmmmmmmmmmmmm.....ssssssssss^^^',
    '^^^^^^...........mmmmmmmmmmmmmmmssssmmmmmm.....ssss...,,^^^^',
    '^^^^^^.....,,,....mmmmmmmmmmmmmssssssmmmm..........,,,,,^^^^',
    '^^^^^^...,,,,,......mmmmmmmmmmmmssssmmmm...........,,,,,.^^^',
    '^^^^^^sss,,,,,............m.....mmmmmmmm...^^^^^^^^,,,,.^^^^',
    '^^^^^sssssssss..............==..==mmmm.....^^^^^^^^^,,..^^^^',
    '^^^^..ssssssss.............==....==.........^^^^^^^^....^^^^',
    '^^^^...ssssss............==......==..........^^^^^........^^',
    '^^^....ssss.............==........==......................^^',
    '^^^....,,........^^^^^^==.........==........................',
    '^^.....,,.,,,,...^^^^^^==^........==.............=======....',
    '^^.....,,,.,,,...^^^^^==^^.......===........================',
    '^^.....,,........^^^^^==^........================.......====',
    '^^^^^^................==........==..========................',
    '^^^^^^^..............==.........==.......................^^^',
    '^^^^^^^..............==.,,,...s==......^^^^^............^^^^',
    '^^^^^^^.............==.,,,,,ss==ss....^^^^^^^....ssss..^^^^^',
    '^^^^^^^............==..,,,,,,s==sss....^^^^^.....sssssssss^^',
    '^^^^^^...........==....,,,,,,==ssss......^.......sssssssss^^',
    '^^^^^...........==......,,,====ss.,,,,,..........ssssssss^^^',
    '^^^^^....................=======..,,,,,...........ssss.^^^^^',
    '...^.............==...=====...==....,,,................^^^..',
    '.................========.....==........................^^..',
    '============================================================',
    'rrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrr',
    'rrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrr',
    'rrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrr',
    '============================================================',
    '............................................................',
    '............ssssss.....................sssss................',
    '^..........ssssssssss................sssssssss............^^',
    '^^^^...........sssss....^^^^^...........sss....^^^^......^^^',
    '^^^^^^^...............^^^^^^^^^^^...........^^^^^^^^^^..^^^^',
    '^^^^^^^^^^^^......^^^^^^^^^^^^^^^^^^^...^^^^^^^^^^^^^^^^^^^^',
    '^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^',
  ],/*end*/
  objects:[
    ['wreck_hull',30,18,{id:'hull',door:{to:'wreckcabin',at:'door',dir:'up',need:()=>R('c7_learn'),no:'There is a price tag on the door. *400 COINS*. Two people are arguing about it.'},if:()=>!R('c7_truck')}],['ch07_dent',28,18,{if:()=>R('c7_truck')}],['wreck_engine',23,22,{if:()=>!R('c7_truck'),text:'One engine. It ticks as it cools, like a clock after a long day.'}],['wreck_fin',19,21,{if:()=>!R('c7_truck')}],['wreck_fin',10,17,{if:()=>!R('c7_truck')}],
    ['crater',6,15,{text:'The first bounce.'}],['crater',13,18,{text:'The second bounce. You can see where NAV steered *left*.'}],
    ['ch07_rider',1,1,{z:0}],['ch07_blanket',37,27,{id:'blanket',label:'Look',text:blanketText,if:()=>flag('taughtDig')&&!R('c7_truck')}],...[[27,25],[38,22],[20,25],[39,26]].map((q,v)=>['scrap_pile',q[0],q[1],{v,if:()=>!R('c7_truck')}]),['sign',29,23,{if:DONE,text:'*THE DENT.* Five coins. *Looking away is free*.'}],
    // Joad's camp, tucked in under the rock
    ['tent_nomad',9,37,{}],['campfire',15,40,{id:'fire',label:'Rest',talk:s=>campRest(s)}],['camel_trough',8,42,{}],['pottery',14,38,{}],['log',17,41,{}],['palm',6,40,{}],['palm',5,43,{}],
    // the highway
    ['road_sign_desert',29,44,{text:'*NOWHERE* 0\n*MUSHI CITY* 212\nSomebody has drawn a camel on it.'}],
    ['bus_stop',24,44,{text:"The bus comes on Thursday. It doesn't say *which* Thursday."}],['billboard_swatco',51,44,{text:'*A QUIETER TOMORROW.* It stands in the quietest place you have ever seen.'}],
    ['ch07_load',32,46,{id:'load',if:()=>R('c7_truck')&&!DONE(),text:'The whole ship, on a trailer. The *camel* tied the straps. In bows.'}],
    ['truck_felix',44,46,{id:'truck',dir:'right',if:()=>flag('c7_felix')&&!DONE(),text:"Felix's truck. The back is full of blankets, wires and one very large net."}],
    // the big skull and its own small desert
    ['sand_skull',21,7,{text:'Something enormous had teeth like these once. It did not floss.'}],['bones',19,11,{}],['bones',27,9,{}],
    // the cactus garden
    ...[[47,20],[49,17],[53,18],[55,21],[50,23],[53,22]].map(q=>['cactus',q[0],q[1],{}]),['cactus_flower',51,18,{text:'It is flowering, just because it can.'}],['boulder',55,16,{}],
    // the way to the pit is lined with bones. It is not subtle.
    ...[[40,32],[45,32],[50,31],[55,32],[42,36],[48,36],[53,36]].map((q,i)=>['bones',q[0],q[1],{seed:i}]),
    ...[[6,31],[13,31],[29,37],[35,36],[44,42],[55,42],[28,12],[37,10],[40,15],[52,9],[20,16],[17,28],[26,30],[56,27]].map((q,i)=>['dune_grass',q[0],q[1],{seed:i}]),...[[4,51],[21,50],[33,52],[51,51]].map((q,i)=>['dune_grass',q[0],q[1],{seed:i}]),['cactus',9,52,{}],['cactus',31,52,{}],['bones',26,51,{seed:2}],['cactus',56,51,{seed:1}],['tumbleweed',14,51,{}],['rock',45,52,{}],['tumbleweed',36,30,{}],['tumbleweed',43,21,{}],['boulder',27,6,{}],['boulder',34,10,{}],['rock',9,24,{}],['rock',46,41,{}],
    ...SPOTS.map((q,i)=>['ch07_buried',q[0],q[1],{i,label:'Dig',usable:()=>wave().includes(i)&&near(q[0],q[1])<=1,talk:digUp}]),
    ...SPOTS.map((q,i)=>['dug_hole',q[0],q[1],{if:'c7_p'+i,solid:false,flat:true}]),
  ],
  npcs:[
    {id:'joad',sprite:'joad',x:14,y:41,dir:'down',if:()=>!R('c7_rest')||R('c7_truck')&&!DONE(),talk:joadTalk},
    {id:'steinbeck',sprite:'camel',x:11,y:44,dir:'right',if:()=>G.companion!=='camel'&&!R('c7_dig'),talk:s=>s.read(pick(['The camel chews. He thinks about you. He chews some more.','The camel smells like hay, and somehow like soap.']))},
    {id:'rax',x:()=>DONE()?31:31,y:()=>DONE()?24:26,dir:()=>DONE()?'down':'up',if:()=>!R('c7_rest')||dentOpen(),talk:wreckTalk},{id:'zara',x:35,y:()=>DONE()?24:26,dir:()=>DONE()?'left':'up',if:()=>!R('c7_rest')||dentOpen(),talk:wreckTalk},
    {id:'felix',x:()=>R('c7_truck')?49:28,y:()=>R('c7_truck')?47:22,dir:()=>R('c7_truck')?'left':'down',if:()=>flag('c7_felix')&&(!R('c7_rest')||Q('c7_truck')),talk:felixTalk},
    {id:'gus7',x:29,y:7,dir:'right',if:()=>R('c7_rest')||DONE(),trainer:{sight:5,bg:'desert',money:380,if:()=>R('c7_rest'),team:[['camelspider',31],['scorpion',31]],before:'I guard the *desert*. I count it every morning.',won:"Go on. You haven't *taken* any."},talk:s=>s.say('gus7',Q('c7_rest')?"Joad's Rest? Keep going *north*. Shake your shoes out first.":Q('c7_pit')?"The pit? *East* of the ship. Don't bring any of it back.":Q('c7_truck')?"There's a truck running on the big road, *south*. It's shaking my sand.":"If there's sand in your shoes, I'll need it *back*.")},
  ],
  exits:[
    {x:29,y:0,w:5,h:1,to:'joadsrest',at:'south',dir:'up',fixed:true,need:()=>R('c7_rest'),no:s=>s.read(Q('c7_dig')||Q('c7_dig2')?'Steinbeck sits down in the road. Half of your ship is still in the *sand*.':Q('c7')?'It is a long way to anywhere. There is a man by the *fire*.':'Two strangers are taking your ship *apart*.')},
    {x:59,y:31,w:1,h:5,to:'antlionpit',at:'top',dir:'right',fixed:true,need:()=>R('c7_pit'),no:s=>s.read(Q('c7_rest')?'It is too dark to see the edge. Something down there is *awake*.':"A hand-painted sign: *DO NOT.*")},
    {x:0,y:43,w:1,h:9,need:()=>false,no:s=>s.read('*NOWHERE.* There is nothing there. The sign did warn you.')},
    {x:59,y:43,w:1,h:9,need:()=>false,no:s=>s.read(Q('c7_truck')?'212 miles to the city. Felix has a *truck*, back west on this road.':'212 miles to the city. Your legs say *no*.')},
  ],
  triggers:[{x:27,y:27,w:12,h:2,if:()=>Q('c7_wreck'),run:raxZara}],
  wild:{n:5,terrain:'tall',list:wildList,if:()=>R('c7_learn')},
  update(){this.lantern=phase()==='night'?60:0;rideUpdate();huntUpdate();honkUpdate();},
  drawUnder(X,cx,cy){const y=47*TS+7;if(y<cy-4||y>cy+VH+4)return;for(let x=Math.floor(cx/40)*40;x<cx+VW;x+=40){X.fillStyle='#8c7a68';X.fillRect(x,y+1,20,3);X.fillStyle='#f4dc98';X.fillRect(x,y,20,3);}},
  drawOver(X,cx,cy,t){kneelDraw(X);huntDraw(X,cx,cy,t);drawShow(X);tailTalk(X);},
  async onEnter(s){if(!flag('c7_woke'))await wake(s);s.rest('wreckage',14,43,'down');
    if(Q('c7_pit')&&riding()&&!flag('c7_ride2')){setFlag('c7_ride2');s.sfx('bounce');}},
});
async function campRest(s){s.sfx('heal');s.heal();await s.read('You sit by the fire. Everybody feels *better*.');}
async function felixTalk(s){
  if(Q('c7_truck'))return driveOff(s);
  await s.say('felix',`I'm not hugging it, I'm *measuring* it. One part fell *${fell()}!*`);
}
/** What's left of the inside: four seats, one of them missing its cushion */
/** The bridge, one crash later: sand coming in at one side, sky coming in at the top */
function cabinUnder(X,cx,cy,t){
  const sand=(x,y,w,h)=>{X.fillStyle='#b87c40';X.beginPath();X.ellipse(x,y+1,w,h,0,0,7);X.fill();X.fillStyle='#e8bc74';X.beginPath();X.ellipse(x,y,w,h,0,0,7);X.fill();X.fillStyle='#f6d898';X.beginPath();X.ellipse(x-w*.15,y-h*.3,w*.6,h*.4,0,0,7);X.fill();};
  X.save();X.beginPath();X.rect(16,32,176,112);X.clip();sand(22,120,40,30);sand(48,140,34,12);sand(188,46,26,16);sand(150,143,18,5);X.fillStyle='#d49c58';for(let i=0;i<9;i++)X.fillRect(22+(i*23)%60,104+(i*11)%34,5,1);
  X.fillStyle='#2c3450';for(const[x,y]of[[70,60],[132,96],[96,126],[150,70]]){X.fillRect(x,y,9,1);X.fillRect(x+4,y+1,1,5);X.fillRect(x+8,y-3,1,3);}X.restore();
}
function cabinOver(X,cx,cy,t){
  if(phase()!=='night'){X.save();X.globalAlpha=.15+.03*Math.sin(t*.02);X.fillStyle='#fff0c0';X.beginPath();X.moveTo(150,14);X.lineTo(166,14);X.lineTo(140,146);X.lineTo(92,146);X.fill();X.globalAlpha=.7;for(let i=0;i<14;i++){const k=((t*.18+i*37)%120)/120,x=154-k*36+Math.sin(t*.02+i)*9*(.4+k);X.fillRect(x,18+k*124,1,1);}X.restore();}
  if((t%190)<14&&t&2){X.fillStyle='#fff8c0';for(let i=0;i<5;i++)X.fillRect(74+(t*7+i*5)%14,34+(t*3+i*7)%12,1,2);}
}
defMap('wreckcabin',{name:'INSIDE THE WRECK',theme:'ship',music:'ship',bg:'ship',nocompanion:true,start:[6,8],gates:{door:[6,8]},light:()=>phase()==='night'?'ship':'#c8d0e8',drawUnder:cabinUnder,drawOver:cabinOver,
  rows:['#############','#############','#___________#','#___________#','#___________#','#___________#','#___________#','#___________#','#___________#','######c######'],
  objects:[['console',5,2,{label:'Look',talk:async s=>{if(R('c7_truck')||found()<4)return s.read('*DELIVERY IN PROGRESS. ESTIMATED ARRIVAL: YOU ARE LYING ON IT.*');s.sfx('ding');const c=await s.choose(null,'*HOW WAS YOUR LANDING?*',['One star','Three stars']);s.sfx(c===0?'deny':'ding');await s.read(c===0?'*THANK YOU. YOUR PILOT HAS BEEN TOLD. HE IS CRYING.*':'*YOUR PILOT WOULD LIKE THAT IN WRITING.*');}}],
    ['chair_crew',2,4,{label:'NAV',text:'*NAV.* The chair has turned all the way around, to face the back.'}],
    ['chair_crew',4,5,{label:'CMD',text:'*CMD.* The cushion is still strapped in. Somebody strapped in the *cushion*.'}],
    ['chair_crew',8,5,{label:'DOC',dusty:true,text:'*DOC.* No cushion, just a crossword. Seven letters, "home". He rubbed a *hole* in it.'}],
    ['chair_crew',10,4,{label:'ENG',text:"*ENG.* The seatbelt was fixed with three other *seatbelts*. It *held*."}],
    ['blue_thing',10,8,{id:'c7_blue',label:'Touch it',talk:async s=>{const c=await s.choose(null,'The blue thing. It rolled all this way.',["Don't touch it",'Touch it']);if(c!==1)return;s.sfx('pop');s.shake(2,8);await s.wait(20);await s.read('*"I SAID DON\'T. ...Are you all right, though?"*');}}],
    ['parcel',9,2,{v:3,text:'*FRAGILE.* It is fine. It is the only thing on the ship that is.'}]],
  exits:[{x:6,y:9,to:'wreckage',at:[33,23],dir:'down',fixed:true}]});

// ═════════════ Joad's Rest ═════════════
const NEED=[['c7_hot','teatent','clove'],['c7_sweet','joadsrest','judge'],['c7_true','abeltent',()=>Test.fast||flag('c7_wrong')?'tablet':flag('c7_abel')?null:'abel']];
const needs=()=>NEED.find(n=>!flag(n[0]));
const brought=()=>NEED.filter(n=>flag(n[0])).length;
const bringNext=()=>{const n=needs();return n?[n[1],typeof n[2]==='function'?n[2]():n[2]]:['joadsrest','joad'];};
const awake=()=>phase()!=='gold';
/** Joad's three things, and where he sends you for each. He says the same lines again, minus what you already have. */
const WHERE=['*Hot*: tea, green tent, *west*.','*Sweet*: the camel show, *east*.','*True*: Abel, gold tent, *west*.'],BACK={clove:"That's all three. Joad's fire is *southeast*.",judge:"That's all three, dear! Joad's fire is *southwest*.",abel:"That's all three. Joad's fire is *east*."};
const lack=()=>NEED.map((n,i)=>flag(n[0])?-1:i).filter(i=>i>=0);
const allThree=async(s,who)=>{if(Q('c7_bring')&&brought()===3)s.quest('c7_fire');if(Q('c7_fire'))await s.say(who,BACK[who]);};
/** Trevor. He is a camel. There is no need to look at his feet. */
defObj('ch07_trevor',{w:2,h:1,size:[44,38],solid:true,art(p,o,seed,f){
  const c='#c89858',d='#9a6c3c',l='#e4bc80',b='#3a3040',y='#f4d020';
  // four boots, two pairs of trousers
  for(const[x,k]of[[10,0],[16,1],[27,1],[33,0]]){const u=k&&f?1:0;p.rect(x,28-u,4,6,k?'#d8b41c':y);p.rect(x-1,33-u,6,3,b);}
  p.ell(23,21,14,8,c);p.ell(16,13,5,5,c);p.ell(28,13,5,5,c);p.ell(22,25,11,4,d);p.ell(16,11,3,2,l);p.ell(28,11,3,2,l);
  p.rect(29,19,7,6,'#7c98c8');p.line(29,19,35,19,'#f4ecd8');p.line(29,24,35,24,'#f4ecd8');         // a patch
  p.rect(12,20,5,4,'#d86858');p.line(12,20,16,20,'#f4ecd8');
  p.poly([[34,18],[40,8],[43,11],[38,23]],c);p.ell(40,7,5,4,c);p.rect(37,3,2,3,d);p.rect(42,2,2,3,d);
  p.ell(39,6,2,2,'#ffffff');p.ell(43,6,1.6,2,'#ffffff');p.set(39,7,'#1c1420');p.set(43,5,'#1c1420');p.line(38,10,43,10,d);p.rect(41,10,1,1,'#fff');
  for(let i=0;i<7;i++)p.set(12+i*3,13+((i*7)%3)+(i===3?6:0),i&1?'#f8f0d0':'#8a90a0');                     // the zip
  p.line(8,19,5,26,d);p.ell(5,27,2,2,'#6a4028');p.outline('auto');},frames:2,fps:2});

/** The show ring: swept sand, a rope of little flags, and one good lamp over the middle */
defObj('ch07_ring',{w:8,h:7,solid:false,flat:true,size:[128,112],light:{x:64,y:-54,r:92,c:'#ffe8b8',flicker:0},art(p){
  p.ell(64,62,60,44,'#d8a058');p.ell(64,61,59,43,'#f0cc88');p.ell(64,60,50,35,'#f8dca4');for(let i=0;i<30;i++){const a=i*2.4,r=.3+((i*37)%60)/90;p.rect(Math.round(64+Math.cos(a)*46*r),Math.round(60+Math.sin(a)*32*r),4,1,'#e0b070');}
  for(let i=0;i<44;i++){const a=i/44*Math.PI*2,x=Math.round(64+Math.cos(a)*59),y=Math.round(61+Math.sin(a)*43);p.rect(x-1,y-1,3,3,i%2?'#d85848':'#fff4d0');}}});
defObj('ch07_glow',{w:1,h:1,flat:true,solid:false,size:[2,2],light:{x:8,y:0,r:78,c:'#ffdca0',a:.8,flicker:true},art(){}});
defObj('ch07_track',{w:14,h:3,solid:false,flat:true,size:[224,48],art(p){
  for(let i=1;i<3;i++)for(let x=0;x<224;x+=10)p.rect(x,i*16,6,1,'#fff4d0');p.rect(0,0,224,1,'#b87840');p.rect(0,47,224,1,'#b87840');for(let x=0;x<224;x+=8){p.rect(x,0,4,2,'#d85848');p.rect(x+4,0,4,2,'#fff4d0');p.rect(x,46,4,2,'#d85848');p.rect(x+4,46,4,2,'#fff4d0');}
  p.rect(30,2,2,44,'#fff4d0');for(let y=0;y<11;y++)for(let x=0;x<3;x++)p.rect(206+x*4,2+y*4,4,4,(x+y)&1?'#2c2438':'#fffdf0');for(let i=0;i<3;i++){p.rect(8,6+i*16,4,5,'#8a5a38');p.rect(8+(i===1?0:0),6+i*16,4,1,'#d8a060');}}});
defObj('ch07_moon',{w:1,h:1,flat:true,solid:false,size:[2,2],light:{x:8,y:0,r:46,c:'#dfe8ff',a:.95},art(){}});
/** At night the lake keeps a copy of the sky */
function lakeSky(X,cx,cy,t){
  if(phase()==='gold')return;const x0=Math.floor(cx/TS),y0=Math.floor(cy/TS);
  const wet=(x,y)=>World.inside(x,y)&&World.kind(x,y)==='water';
  for(let y=y0;y<=y0+14;y++)for(let x=x0;x<=x0+15;x++){if(!wet(x,y)||hash2(x,y)>.5)continue;const a=.45+.55*Math.sin(t*.03+hash2(y,x)*20);if(a<=0)continue;X.globalAlpha=a;X.fillStyle=hash2(x+9,y)>.8?'#ffe8a0':'#ffffff';const px=x*TS+3+Math.floor(hash2(x,y+3)*9),py=y*TS+4+Math.floor(hash2(x+5,y)*8);X.fillRect(px,py,hash2(x,y)<.1?2:1,1);if(hash2(x,y)<.1)X.fillRect(px,py-1,1,3);}
  // the moon, in slices
  const mx=31*TS,my=19*TS+8;if(mx>cx-40&&mx<cx+VW+40&&my>cy-60&&my<cy+VH+20)for(let i=0;i<11;i++){const w=Math.sqrt(1-Math.pow((i-5)/5.8,2))*13,dx=Math.sin(t*.05+i*.9)*(1+i*.18);X.globalAlpha=.9-i*.045;X.fillStyle=i<4?'#fffbe0':'#f8ecc0';X.fillRect(Math.round(mx-w+dx),my+i*3,Math.round(w*2),2);}
  X.globalAlpha=1;
}
defMap('joadsrest',{
  drawUnder:lakeSky,update(){this.lantern=phase()==='gold'?0:56;},
  name:"JOAD'S REST",theme:'oasis',music:()=>'desert',bg:'desert',weather:()=>phase()==='gold'?'motes':'stars',start:[27,47],startDir:'up',fastTravel:[27,45],
  light:()=>phase()==='gold'?'#ffd4a0':'#6a70c0',lantern:56,
  gates:{south:[27,47],tent:[18,13],tea:[12,21],abel:[6,28],oom:[12,28],shop:[6,21]},
  rows:/*rows:joadsrest*/[
    '^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^',
    '^^^^^^^^^^^^^^^^^^^^^*ggggggggggggggg*^^^^^^^^^^^^^^^^^^',
    '^^^^^^^^^^^^^^^^^^^^*ggggggg~~~gggggggg^^^^^^^^^^^^^^^^^',
    '^^^^^^^^^^^^^^^^^^^^ggggggg~~~~~ggggggg^^^^^^^^^^^^^^^^^',
    '^^^^^^^^^^^^^^^^^^^^gggggggg~~~gg*ggggg^^^^^^^^^^^^^^^^^',
    '^^^^^^^^^^^^^^^^^^^^gggggggg~~gggggggg^^^^^^^^^^^^^^^^^^',
    '^^^^^^^^^^^^^^^^^^^^^^^==^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^',
    '^^^^^^^^^^^^^^^^^^^^^^^==^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^',
    '^^^^^^^^^^^^^^^........=^^^^^^^^^.............^^^^^^^^^^',
    '^^^^^^^^^^^^^^^........==gg~~~gg...ssssssssssssss^^^^^^^',
    '^^^^^^^^^^^^^^.........==gg~~~gg...ssssssssssssss^^^^.^^',
    '^^^^^^^^^^^^...........==gg~~~g*...ssssssssssssss.....^^',
    '^^.....................==gg~~~gg......................^^',
    '^^^.......================bbbbb================.......^^',
    '^^^......=================bbbbb=================.....^^^',
    '^^^.............==.....gggg~~~ggggggggg..==..........^^^',
    '^^^.............==..ggggg*g~~~ggggggg*ggg==..........^^^',
    '^^^.............==ggggggggg~~~~~~~~~ggggg==..........^^^',
    '^^^.............==gg*g~~~~~~~~~~~~~~~~ggg==.........^^^^',
    '^^^^............==*g~~~~~~~~~~~~~~~~~~~gg==..........^^^',
    '^^^^...........g==g~~~~~~~~~~~~~~~~~~~~gg==..sssssss.^^^',
    '^^^.==============~~~~~~~~~~~~~~~ggg~~~gg==.sssssssss^^^',
    '^^^.==============~~~~~~~~~~~~~~ggggg~~gg===sssssssss^^^',
    '^^^............g==g~~~~~~~~~~~~~~ggg~~ggg===sssssssss^^^',
    '^^^............g==g~~~~~~~~~~~~~~~~~~~g**==.sssssssss.^^',
    '^^^.............==g*~~~~~~bbbb~~~~~~~gggg==.sssssssss.^^',
    '^^^.............==gg:::~~~bbbb~~~~:::gggg==g.sssssss..^^',
    '^^^.............==gg:::::::bb:::::::ggggg==g..........^^',
    '^^..==============..gg:::::bb::::::gggggg==...........^^',
    '^^..==============...ggggggbb::::gggggg.g==...........^^',
    '^^..............==....gggg*bbgggg*gg*gg..==...........^^',
    '^^..............==.....*sssbbsssssgggg...==..........^^^',
    '^^..............==....sssssbbsssssss.....==.........^^^^',
    '^^..............==....sss==bb===ssss.....==..........^^^',
    '^^^.............==....=============......==..........^^^',
    '^^^^.===============================.....==..........^^^',
    '^^^^.======================================...........^^',
    '^^^^................=======================.ggggggg...^^',
    '^^^^^...............=================......ggggggggg..^^',
    '^^^^^................===============........ggggggg...^^',
    '^^^^..................=============...................^^',
    '^^^......................=======......................^^',
    '^^^........,,,............====.............,,,,,,,....^^',
    '^^.........,,,,,..........====.............,,,,,,,,...^^',
    '^^.........,,,,,..........====..............,,,..,,...^^',
    '^^............,,..........====...................^^...^^',
    '^^.^^^^^^^................====..................^^^^^^^^',
    '^^^^^^^^^^^...............====.................^^^^^^^^^',
    '^^^^^^^^^^^^^^^^^^^^^^^^^.====.^^^^^^^^^^^^^^^^^^^^^^^^^',
    '^^^^^^^^^^^^^^^^^^^^^^^^^.====.^^^^^^^^^^^^^^^^^^^^^^^^^',
  ],/*end*/
  objects:[
    ['waterfall',27,7,{}],['ch07_moon',30,20,{if:()=>phase()!=='gold'}],
    ['tent_big',15,9,{door:{to:'joadtent',at:'door',dir:'up'}}],
    ['tent_nomad',4,18,{c:'#d86048',door:{to:'dunetent',at:'door',dir:'up'}}],['tent_nomad',10,18,{c:'#3f9c94',door:{to:'teatent',at:'door',dir:'up'}}],
    ['tent_nomad',4,25,{c:'#c8902c',door:{to:'abeltent',at:'door',dir:'up'}}],['tent_nomad',10,25,{c:'#7a58b0',door:{to:'oomtent',at:'door',dir:'up'}}],
    // the market
    ['spice_stall',4,33,{}],['market_stall',8,33,{}],['spice_stall',12,33,{seed:3}],['rug_market',4,30,{v:0}],['rug_market',10,30,{v:1}],['rug_market',13,30,{v:2}],['pottery',15,20,{}],['pottery',9,20,{v:1}],['pottery',9,27,{}],['pottery',3,25,{v:1}],
    ['lantern_string',4,23,{}],['lantern_string',10,23,{}],['lantern_string',4,31,{}],['lantern_string',11,31,{}],['lantern_string',18,34,{}],['lantern_string',32,34,{}],['lantern_string',19,41,{}],['lantern_string',31,41,{}],
    ...[[14,12],[22,12],[32,12],[18,17],[18,25],[40,17],[40,29],[43,20],[43,26],[25,44],[30,44],[25,47],[30,47],[33,40],[22,40]].map(q=>['lantern_post',q[0],q[1],{}]),
    // the fire everybody sits round
    ['firepit_big',27,36,{id:'pit'}],['log',24,37,{}],['log',30,37,{}],['log',27,39,{}],
    // palms and green
    ...[[19,17],[20,29],[38,17],[39,24],[34,21],[23,16],[33,15],[20,20],[37,30],[24,31],[21,1],[33,2],[37,3],[44,38],[49,38],[47,37],[7,41],[51,41],[19,44],[36,45],[51,28],[52,22]].map((q,i)=>['palm',q[0],q[1],{seed:i}]),
    ...[[24,18],[35,18],[36,29],[22,28]].map((q,i)=>['reeds',q[0],q[1],{seed:i}]),['lilyflower',24,22,{}],['lilypad',26,21,{}],['lilypad',31,25,{}],['lilyflower',36,24,{}],
    ...[[9,38],[13,45],[33,46],[44,31],[52,36],[41,44],[6,14],[12,16]].map((q,i)=>['dune_grass',q[0],q[1],{seed:i}]),
    // the Camel Pageant
    ['ch07_trevor',47,23,{id:'trevor',if:()=>!flag('c7_sweet')&&awake(),label:'Talk',talk:s=>s.say('trevor','Moo. ...*"Camels don\'t go moo, Deet."*',{pic:null})}],
    ...[[52,21],[52,26]].map(q=>['lantern_post',q[0],q[1],{}]),['ch07_ring',45,20,{}],['banner_bunting',46,20,{}],['camel_trough',51,24,{if:()=>false}],['haystack',50,19,{}],['bench',46,28,{text:'Front row. Watch out for the *spit*.'}],['bench',49,28,{text:'Second row. Also spit.'}],['sign',44,20,{text:'*CAMEL PAGEANT*, every night. Walk, talent, *personality*. No biting.'}],
    // the Scarab Derby
    ['ch07_track',35,9,{}],['ch07_glow',38,10,{}],['ch07_glow',45,10,{}],['lantern_post',40,12,{}],['lantern_post',48,12,{}],['lantern_string',37,8,{}],['lantern_string',43,8,{}],['sign',34,12,{text:'*SCARAB DERBY.* No shouting *at* the beetles. Shouting *near* them is fine.'}],
    ['well_desert',44,16,{text:'You drop a pebble in. After a while, somebody throws it *back*.'}],['tent_nomad',46,31,{c:'#e08a3c',text:'*SNAKE CHARMING SCHOOL.* Students only. The students are the *snakes*.'}],['pottery',45,33,{}],['cart',21,45,{text:'Umbrellas. Four hundred of them. All dry.'}],['crate',20,46,{}],['camel_trough',8,45,{}],
    ['signpost',23,47,{text:"*JOAD'S REST.* Population: *whoever stayed*."}],
    // the end of the pier
    ['bench',27,25,{text:'The stars are in the lake, too. Every one of them.'}],
    // the terrace
    ['telescope_field',31,3,{id:'scope',text:"There is a light on the moon. It blinks on, and off, and on. It's very *neat*."}],['bench',25,2,{text:'The air up here smells like mint, and a little like *camel*.'}],
    ['cactus_flower',22,3,{id:'bloomer',if:'c7_bloom',text:'The cactus flower is still open. It is not in a hurry anymore.'}],['cactus',22,3,{if:'!c7_bloom'}],
    ['pickup',6,46,{item:{id:'jelly',n:1,flag:'it7_r1'},if:'!it7_r1'}],['pickup',36,4,{item:{id:'nectar',n:2,flag:'it7_r2'},if:'!it7_r2'}],['pickup',50,45,{item:{id:'honeynet',n:3,flag:'it7_r3'},if:'!it7_r3'}],
  ],
  npcs:[
    {id:'joad',sprite:'joad',x:29,y:36,dir:'left',if:()=>!R('c7_truck')||DONE(),talk:restJoad,light:{r:30}},
    {id:'steinbeck',sprite:'camel',x:31,y:39,dir:'left',if:()=>G.companion!=='camel'&&(R('c7_bed')||DONE()),talk:s=>s.read(flag('gameDone')?'Steinbeck looks at the pillbug. He kneels. Then he goes back to his hay.':'Steinbeck chews. It sounds like a yes.')},
    {id:'judge',x:44,y:22,dir:'right',if:awake,talk:pageant},
    {id:'felix',x:32,y:3,dir:'left',if:()=>!R('c7_truck'),talk:s=>s.say('felix',R('c7_pit')?"I haven't slept. I drew a new fin. I drew it on my *arm*.":"There's so much *sky!* They just leave it out all night, for *anybody!*")},
    {id:'rax',x:24,y:36,dir:'right',if:()=>Q('c7_rest')||Q('c7_bring')||Q('c7_fire')||Q('c7_bed'),talk:s=>s.say('rax',Q('c7_rest')?'See *Joad* first, by the fire. He has a *rule* about supper.':Q('c7_fire')?'You got all three? Tell *Joad!* I can hear my stomach.':Q('c7_bed')?'Bed is the big tent, *north* side of the lake. I call the good cushion.':"I brought something true. It's a *bill*. Joad won't take it.")},
    {id:'zara',x:25,y:39,dir:'up',if:()=>Q('c7_rest')||Q('c7_bring')||Q('c7_fire')||Q('c7_bed'),talk:s=>s.say('zara',Q('c7_rest')?"Go see *Joad*. He's right by the fire.":Q('c7_fire')?'Go tell *Joad*. Then we *eat*.':Q('c7_bed')?"We'll find that hole of yours in the *morning*.":'I always bring *soup*. I say, "This is soup." So it\'s hot, and it\'s *true*.')},
    {id:'safi',x:7,y:29,dir:'up',talk:rugGirl},{id:'otis',x:23,y:4,dir:'left',talk:cactusMan},{id:'pearl',x:36,y:12,dir:'up',if:awake,talk:derby},
    {id:'tourist1',x:21,y:33,dir:'up',talk:chat('The brochure said "ocean view". The ocean left *forty million years* ago.',"We're staying another week. The ocean could come *back*.",'We bought a tent. My wife named the lake. She named it *Ocean*.')},
    {id:'tourist2',x:22,y:33,dir:'up',talk:chat("I've had sand in this sandwich since Easter. It's pretty *good* now.","My sister's in Mushi City. Nobody there has seen a *butterfly* in a year.",'My sister called. *Butterflies!* On the streetcar!')},
    {id:'rest_fan1',name:'PAGEANT FAN',sprite:'woman5',x:47,y:27,dir:'up',if:awake,talk:(s,e)=>chat(flag('c7_sweet')?'It was two *people* in there! I cried *anyway*.':'I cry every year. At a *camel*.',"That newcomer had great *posture*. Both of him.",'They let me hold the cup. I *cried*.')(s,e)},
    {id:'rest_fan2',name:'CAMEL EXPERT',sprite:'nomad1',x:50,y:27,dir:'up',if:awake,talk:(s,e)=>chat(flag('c7_sweet')?'I knew it. No real camel ties a *double knot*.':"Thirty years I've judged camels. That Trevor has *laces*.","I said nothing. You never point at a camel's *feet*.",'Trevor sent us a postcard. Two different handwritings.')(s,e)},
    {id:'rest_oud',name:'OLD MUSICIAN',sprite:'musician',x:31,y:36,dir:'down',if:awake,talk:chat("I know one tune. It has *five notes*. Nobody ever wrote it.","I played it for a man in yellow. He put his *fingers* in his ears.",'Everybody knows my tune now. I am thinking of *charging*.')},
    {id:'rest_water',name:'WATER CARRIER',sprite:'woman1',x:17,y:33,dir:'right',trainer:{sight:3,bg:'desert',money:420,team:[['darkbeetle',29],['scarab',30]],before:'My beetles drink *fog*. I just carry the bucket.',won:'You *spilled* it.'},talk:chat('One man sat down here to empty his *boot*. Now there are four streets.',"We asked Joad to be mayor. He said \"Hm.\" We took it as a *no*.",'Joad is mayor now. Nobody has *told* him.')},
    {id:'rest_kid',name:'LANTERN GIRL',sprite:'kid2',x:21,y:14,dir:'down',move:'wander',talk:chat("I light all the lanterns. I'm not allowed *matches*, so I use fireflies.","They're asleep in the lanterns. Don't *slam* anything.",'Two hundred and *seven* lanterns. I had a birthday.')},
    {id:'rest_nomad',name:'CARPET DEALER',sprite:'nomad2',x:8,y:30,dir:'down',trainer:{sight:2,bg:'desert',money:440,team:[['velvetant',29],['velvetant',30]],before:'Feel this. *Velvet*. Oh, careful. It *stings*.',won:'Fine. No sale.'},talk:chat("Four hundred knots an inch. Now feel this one. That one's a *sheep*.","We're closed. Too much *sun*.",'I sold the sheep. He came *back*.')},
    {id:'rest_race',name:'DUNE RACER JO',sprite:'camper',x:43,y:30,dir:'left',trainer:{sight:3,bg:'desert',money:520,team:[['dlocust',32],['hawkmoth',32],['jewel',32]],before:"I've raced everything out here. Camels. Beetles. A *shed*, once.",won:'Beaten by a kid in a *splint*.',after:'It was a *fast* shed.',reward:async s=>{await s.give('thornoil',2);}}},
    {id:'rest_cook',name:'NIGHT COOK',sprite:'chef',x:9,y:35,dir:'up',if:awake,talk:async s=>{const c=await s.choose('rest_cook','Desert stew, forty coins. Everybody in your bag gets a bowl.',['Yes please','Not today']);if(c===0){const broke=G.money<40;if(!broke)await s.money(-40);s.sfx('eat');s.heal();await s.say('rest_cook',broke?"Short on coins? *Eat*. I can't stand a thin bug.":'Secret ingredient: *sand*. It gets in. I stopped fighting it.');}}},
  ],
  exits:[{x:25,y:49,w:6,h:1,to:'wreckage',at:'north',dir:'down',fixed:true,need:()=>!Q('c7_bring')&&!Q('c7_fire')&&!Q('c7_bed')&&!Q('c7_rest'),no:s=>s.read(Q('c7_bed')?'Joad said *bed*. That is the big tent, *north* of the lake.':'Steinbeck can smell *supper*. He is not leaving.')}],
  triggers:[],
  async onEnter(s){if(Q('c7_rest')&&!flag('c7_arrived')){setFlag('c7_arrived');s.rest('joadsrest',29,38,'up');}},
});
async function restJoad(s){
  if(Q('c7_rest')){await s.say('joad','Supper. Bring something *hot*, something *sweet*, and something *true*.');s.quest('c7_bring');}
  if(Q('c7_bring')&&brought()===3)s.quest('c7_fire');
  if(Q('c7_bring'))return s.say('joad',lack().map(i=>WHERE[i]).join('\n'));
  if(Q('c7_fire'))return campfire(s);
  if(Q('c7_bed'))return s.say('joad','Bed. Big tent, *north* side of the lake.');
  if(flag('gameDone'))return s.say('joad',"They made me mayor. Don't tell them I *know*.");
  s.heal();s.sfx('heal');
  await s.say('joad',DONE()?'Morning. Evening. One of them.':'Rax found your hole. *South* to the wreck, then *east*, past the bones.');
}

// ── something hot ──
async function teaTalk(s){
  if(Q('c7_bring')&&!flag('c7_hot')){
    await s.say('clove',"For Joad? *You* pour. The secret of tea is *height*.");
    const r=await s.scene('ch07_tea');if(!r||!r.win)return s.say('clove','Rest your arm. Then pour *again*.');
    setFlag('c7_hot');s.heal();await s.show('gift_tea',r.helped?'*Something hot!* Clove poured it for you.':'*Something hot!* Not a drop on the *rug*.');return allThree(s,'clove');
  }
  if(Q('c7_fire'))return allThree(s,'clove');
  if(flag('gameDone'))await s.say('clove','I poured one from the *roof*, for the King. He fell in. He was *delighted*.');
  const c=await s.choose('clove','Mint tea?',['Yes please','Can I pour?']);if(c<0)return;
  if(c===1){const r=await s.scene('ch07_tea');return s.say('clove',r&&r.win?'Show-off.':'The rug forgives you.');}
  s.sfx('eat');s.heal();await s.say('clove','Hold it with both hands and say nothing. *That* is tea.');
}
// ── something sweet ──
async function pageant(s){
  if(flag('c7_sweet')){if(Q('c7_fire'))return allThree(s,'judge');return s.say('judge',flag('gameDone')?'We have retired the cup. He *is* the cup.':'Ten times champion. He has started signing *hoofprints*.');}
  if(!Q('c7_bring'))return s.say('judge','First prize is *honeyed dates*. But see *Joad* first, dear. The big fire, *southwest*.');
  await s.say('judge','*Steinbeck!* Nine wins, so we banned him. But tonight he meets... *Trevor!*');
  s.music(null);await s.fadeOut(14);const p=World.player;s.place('player',45,27,'up');const cm=World.ent('camel');if(cm){World.place(cm,46,25);cm.dir='right';}s.face('judge','right');await s.pan(47,24,1);await s.fadeIn(14);s.music('sporeham');s.sfx('crowd');
  if(cm){await s.walk('camel','r4',{speed:12});await s.walk('camel','l4',{speed:12});cm.vz=1.5;cm.z=.01;s.face('camel','down');}s.sfx('applause');
  const tr=()=>World.objs.find(o=>o.o.id==='trevor');s.sfx('squeak');{const o=tr();if(o)o.hurt=1;await s.wait(30);if(o)o.hurt=0;}
  await s.read('The front half of *Trevor* goes left. The back half goes *home*.');
  await s.say('trevor','*"You\'re on my foot."*\n*"That\'s MY foot."*',{pic:null});s.sfx('applause');
  await s.say('judge','What a *talent!* And your wish for the world, Trevor?');
  await s.say('trevor','*"A quieter tomorrow."*',{pic:null});s.music(null);await s.wait(20);
  if(cm){await s.walk('camel',[50,25],{speed:11});await s.walk('camel',[50,23],{speed:11});s.face('camel','left');await s.wait(16);}
  s.sfx('zap',{v:.5});await s.wait(16);s.shake(3,14);
  s.burst([48,23],'dust',24,{c:'#e4bc80',v:2});setFlag('c7_unzip');const o=tr();if(o)World.objs=World.objs.filter(q=>q!==o);
  s.spawn({id:'deet',sprite:'deet',x:47,y:24,dir:'down'});s.spawn({id:'nella',sprite:'nella',x:49,y:24,dir:'down'});await s.all(s.jump('deet',3),s.jump('nella',2.4));
  await s.say('judge','Trevor just had *twins!*');s.face('deet','player');
  await s.battle({name:'DEET',sprite:'deet',name2:'NELLA',sprite2:'nella',who:'deet',team:[['velvetant',30],['scorpion',31],['darkbeetle',31],['dlocust',32]],bg:'desert',money:600,lose:'We are... *camels*.'});
  await s.say('nella','*Ms. Winks* wants the *floaty core!* In *Mushi City!*');await s.say('deet','*NELLA.*');
  await s.say('nella','...Moo?');
  s.sfx('hop');await s.all(s.walk('deet','d2 r5',{speed:5}),s.walk('nella','d3 r4',{speed:5}));s.despawn('deet');s.despawn('nella');
  s.mapMusic();setFlag('c7_sweet');await s.camBack(30);
  await s.show('gift_dates','Honeyed dates, *something sweet!* Steinbeck already ate one.');
  await allThree(s,'judge');
}
// ── something true ──
async function abelTalk(s){
  if(flag('c7_true')){if(Q('c7_fire'))return allThree(s,'abel');return s.say('abel',flag('gameDone')?"That doorstop's in a *museum* now. They sent me a new *brick*.":'A real one! In *my* shop! Do you want to buy a *pyramid?*');}
  if(!Q('c7_bring'))return s.say('abel',"*HONEST ABEL'S.* Every piece as real as I am.");
  if(flag('c7_abel')){if(!asked++&&!flag('c7_wrong'))return s.say('abel','Your *pillbug* keeps looking at the door.');setFlag('c7_wrong');return s.say('abel',"Your *pillbug* keeps looking at the door. There's only my old *doorstop* there.");}
  await s.say('abel',"Something *true?* It's all *fake*, kid. Find one *real* thing in here and it's yours.");setFlag('c7_abel');
}
/** Everything in the shop is fake, and Abel has an answer for all of it. After five of them, or the second time you ask him, the guide gives in and points at the door. */
let fakes=0,asked=0;
const fake=(t,j)=>async s=>{await s.read(t);if(!Q('c7_bring')||flag('c7_true')||!flag('c7_abel'))return;await s.say('abel',j);if(++fakes>=5)setFlag('c7_wrong');};
/** The stone, up close: the whole screen, sand sliding off it, and somebody very small sitting on top */
Scenes.register('ch07_stone',{
  enter(){this.t0=UI.t;this.clean=0;this.lines=0;},update(){},
  draw(){
    const t=UI.t-this.t0,y0=26+Math.max(0,1-t/24)*60;X.fillStyle='rgba(20,12,24,.82)';X.fillRect(0,0,GW,GH);
    const g=X.createRadialGradient(240,150,20,240,150,260);g.addColorStop(0,'rgba(255,214,130,.4)');g.addColorStop(1,'rgba(255,200,120,0)');X.fillStyle=g;X.fillRect(0,0,GW,GH);
    if(!this.im){const p=new Px(170,122),c=['#6c665e','#8c867c','#a8a094','#c4bcac','#dcd4c4'];p.poly([[8,14],[40,5],[96,8],[150,4],[163,20],[160,66],[166,104],[140,117],[70,114],[22,118],[5,96],[9,52]],c[2]);p.poly([[12,17],[41,9],[96,12],[148,8],[158,22],[155,64],[160,100],[138,111],[70,108],[25,112],[10,94],[13,52]],c[3]);for(let i=0;i<140;i++){const x=14+(i*53)%142,y=14+(i*29)%94;p.set(x,y,i%3?c[2]:c[4]);}
      for(const[a,b,d,e]of[[14,30,30,24],[30,24,38,30],[150,80,138,92],[138,92,142,104],[60,108,66,96]])p.line(a,b,d,e,c[1]);p.ell(136,34,9,7,c[2]);for(let i=0;i<6;i++)p.line(129+i*3,29,128+i*3,39,c[1]);p.outline('auto');this.im=p.canvas();}
    X.imageSmoothingEnabled=false;X.drawImage(this.im,70,y0,340,244);
    const cut=(str,x,y,sz,b)=>{T(str,x+1,y+2,sz,'#f0e8d8','left',b);T(str,x,y,sz,'#4c463e','left',b);};
    if(this.clean>.4){cut('SORRY WE',112,y0+66,30,'bold');cut('MISSED YOU',112,y0+98,30,'bold');X.fillStyle='#6c665e';X.fillRect(112,y0+110,230,3);X.fillStyle='#f0e8d8';X.fillRect(112,y0+113,230,1);
      if(this.lines>0)cut('WE CALLED ON: A WET TUESDAY',112,y0+138,17);if(this.lines>1){['OUT','ASLEEP','NOT EVOLVED YET'].forEach((q,i)=>{const y=y0+164+i*22;X.strokeStyle='#4c463e';X.lineWidth=2;X.strokeRect(113,y-12,13,13);if(i===2){X.beginPath();X.moveTo(114,y-11);X.lineTo(125,y);X.moveTo(125,y-11);X.lineTo(114,y);X.stroke();}cut(q,136,y,18);});}}
    const k=1-this.clean;if(k>0){X.fillStyle='#e2b46c';for(let i=0;i<260;i++){const x=84+hash2(i,3)*300,y=y0+20+hash2(i,7)*206;X.fillStyle=i%4?'#e2b46c':i%8?'#f2d090':'#c08a4c';if(hash2(i,11)<k*1.3)X.fillRect(Math.round(x+(1-k)*30),Math.round(y+(1-k)*70),12+(i%3)*5,6+(i&3));}}
    if(t>36){X.drawImage(BugArt.mini('pillbug','left',(t>>5)&1),250,y0-30-Math.abs(Math.sin(Math.min(1,(t-36)/20)*Math.PI))*24,48,48);}
  },
});
async function tablet(s){
  if(!Q('c7_bring'))return s.read('A flat gray stone holds the door open. There are lines on it, like a *form*.');setFlag('c7_abel');
  s.music(null);const done=Scenes.push('ch07_stone',{}),D=Scenes.top;await s.wait(30);
  await s.say('abel',"That's my *doorstop*. I found it under the *toilet*.");
  for(let i=0;i<4;i++){s.sfx('dig',{v:.5});for(let k=0;k<12;k++){D.clean=Math.min(1,D.clean+1/48);await s.wait(1);}}D.clean=1;s.sfx('stamp');await s.wait(36);
  D.lines=1;s.sfx('stamp',{v:.5});await s.wait(20);D.lines=2;s.sfx('stamp');await s.wait(60);
  if(Scenes.top===D)Scenes.pop();await done;
  await s.emote('abel','!',20);await s.say('abel','*Four hundred million* years old! The only *true* thing I ever had.');
  await s.give('slip',1,{desc:false,text:'"SORRY WE MISSED YOU", in stone. *Something true!*'});
  setFlag('c7_true');s.sfx('fanfare');s.mapMusic();await allThree(s,'abel');
}

// ── the tents ──
defObj('ch07_table',{w:1,h:1,size:[16,20],counter:true,art(p,o){const e=o.e;p.rect(0,5,16,5,'#b87848');p.rect(0,5,16,2,'#e0a868');p.rect(0,10,16,7,'#8a4a3c');for(let i=0;i<16;i+=4){p.rect(i,11,2,5,'#c86a50');p.set(i+2,16,'#f0c860');}if(e===0){p.rect(0,5,1,14,'#6a3428');p.ell(6,4,3,2.4,'#c8d2de');p.rect(5,1,2,1,'#e8b040');}if(e===2){p.rect(15,5,1,14,'#6a3428');p.ell(9,4,3,2,'#f0c050');}if(e===1){p.rect(4,3,3,3,'#e8f4ff');p.rect(4,4,3,2,'#c06030');p.rect(10,3,3,3,'#e8f4ff');p.rect(10,4,3,2,'#c06030');}}});
/** A glass lamp on a chain, hung from the tent wall */
const LAMP=['#f8c858','#f07858','#58c8b8','#b088e8'];
defObj('ch07_lamp',{w:1,h:1,size:[18,30],solid:false,oy:4,light:{x:8,y:-10,r:40,c:'#ffd090',a:.6,flicker:1},art(p,o){const c=LAMP[o.c||0];p.line(9,0,9,9,'#5a3828');p.rect(6,9,6,2,'#c89040');p.ell(8.5,17,6,6.5,mixHex(c,'#5a2838',.35));p.ell(8.5,17,5,5.5,c);p.ell(8,16,3,3.5,mixHex(c,'#fffbe0',.6));for(const x of[4,8,12])p.line(x,13,x,21,mixHex(c,'#5a2838',.45));p.rect(6,22,6,2,'#c89040');p.rect(8,24,1,4,'#d86048');p.outline('auto');}});
defObj('ch07_seat',{w:1,h:1,flat:true,solid:false,size:[18,14],art(p,o){const c=['#e0a838','#3f9c94','#7a58b0','#e8dcc8'][o.c||0];p.ell(8.5,8,8,5,mixHex(c,'#3a1c30',.4));p.ell(8.5,6.5,8,5,c);p.ell(7.5,5,5,2.4,mixHex(c,'#ffffff',.35));p.set(8,6,mixHex(c,'#3a1c30',.5));p.set(9,6,mixHex(c,'#3a1c30',.5));p.outline('auto');}});
const seats=[[4,5],[8,5],[4,6],[8,6]].map((q,i)=>['ch07_seat',q[0],q[1],{c:i}]),lamps=(...xs)=>xs.map((x,i)=>['ch07_lamp',x,2,{c:i%4}]);
const tent=(id,name,o)=>defMap(id,Object.assign({name,theme:'tent',music:'desert',bg:'desert',nocompanion:true,light:()=>'#e8c8a8',start:[6,8],startDir:'up',gates:{door:[6,8]},
  rows:['#############','#############','#___________#','#___________#','#___ccccc___#','#___ccccc___#','#___ccccc___#','#___________#','#_____c_____#','######c######'],exits:[{x:6,y:9,to:'joadsrest',at:o.back,dir:'down',fixed:true}]},o));
tent('teatent',"CLOVE'S TEA TENT",{back:[12,21],objects:[...seats,...lamps(3,5,7,9),...[4,5,6,7].map(x=>['ch07_table',x,3,{e:x===4?0:x===7?2:1}]),['pottery',1,2,{}],['pottery',11,2,{v:1}],['rug_market',2,7,{flat:true,solid:false}]],
  npcs:[{id:'clove',x:6,y:2,dir:'down',talk:teaTalk},{id:'tea_man',name:'REGULAR',sprite:'fisher',x:2,y:5,dir:'right',talk:chat("Forty years I've come here. I don't even *like* tea.","She smiled at me this morning. Or it was steam.",'We are getting married. I had to ask from the *roof*.')}]});
tent('abeltent',"HONEST ABEL'S",{back:[6,28],objects:[...lamps(3,9),['ch07_table',4,3,{e:1}],['ch07_table',8,3,{e:1}],
    ['pottery',1,2,{label:'Look',talk:fake('An urn. *2000 B.C.* is written on the bottom. In pen.','They knew it was B.C.! Very *organized* people.')}],
    ['ch07_parsnip',10,3,{label:'Look',talk:fake('Tooth of the *Terrible Lizard*. It is a *parsnip*.','It was a *vegetarian* lizard.')}],
    ['pottery',10,6,{v:2,label:'Look',talk:fake('*CROWN OF THE KING OF THE BUGS.* It is a napkin ring. The pillbug tries it on.','Tiny king. Tiny crown. It all *adds up*.')}],
    ['ch07_cheese',9,8,{label:'Look',talk:fake('The *first wheel ever made*. It is a cheese.','And it still *rolls!*')}],
    ['painting',5,1,{v:1,label:'Look',talk:fake('A portrait of a very grand beetle, by an *old master*. The paint is wet.','He was a slow worker. *Very* slow.')}],['clock_wall',7,1,{label:'Look',talk:fake('A *Roman* wristwatch. It hangs on the wall because the strap is four feet long.','The Romans had big wrists. It was all that *pointing*.')}],
    ['globe',11,5,{label:'Look',talk:fake('The *oldest globe in the world*. There is a pencil sharpener in the bottom.','The ancients thought of *everything*.')}],['trophy',1,5,{label:'Look',talk:fake('The *first trophy ever awarded*. It says "BEST TROPHY".','No other entries. Still counts.')}],
    ['crate_stack',11,8,{text:'*GENUINE ANTIQUES.* Open this end. Allow two hours to dry.'}],['display_case',2,8,{label:'Look',talk:fake('*THE FIRST MICROPHONE.* It is two thousand years older than *electricity*.','Nobody heard a *word* he said. Tragic career.')}],
    ['ch07_tablet',7,8,{id:'tablet',label:'Look',talk:tablet,if:'!c7_true'}]],
  npcs:[{id:'abel',x:6,y:3,dir:'down',talk:abelTalk}]});
// two of Abel's treasures, on little cushions with little price tags
const plinth=p=>{p.rect(3,17,18,10,'#8a5838');p.rect(3,17,18,3,'#b07848');p.rect(3,25,18,2,'#5e3a26');p.rect(5,20,14,1,'#6e4430');p.ell(12,16.4,9,3.4,'#8a2c48');p.ell(12,15.6,8.4,2.8,'#c04868');p.ell(10.5,15,5,1.4,'#e07890');p.rect(9,21,6,4,'#f8f0d8');p.rect(10,22,4,1,'#8a7860');};
defObj('ch07_cheese',{w:1,h:1,size:[24,28],solid:true,art(p){plinth(p);p.ell(12,11.4,8,4.4,'#b87818');p.rect(4,7,16,5,'#d89828');p.rect(4,7,3,4,'#f0c048');p.ell(12,7,8,4,'#f8d860');p.ell(10.6,6.2,5,2,'#fff0a0');p.poly([[12,7],[19,8],[18,14],[12,13]],'#fff4c0');p.poly([[12,7],[12,13],[7.6,11.6],[7.6,9]],'#f0d878');for(const[x,y,r]of[[15.4,10.4,1.3],[17,12,.8],[9.6,10.6,1],[6,6.4,.9],[14.4,4.8,1]])p.ell(x,y,r,r*.8,'#c88820');p.outline('auto');}});
defObj('ch07_parsnip',{w:1,h:1,size:[24,28],solid:true,art(p){plinth(p);p.poly([[4,6],[8,3.6],[20,13],[19.6,14.4],[7,12]],'#f0e0b0');p.poly([[4,6],[8,3.6],[18,11.6],[8,7]],'#fff6d8');p.poly([[6,11],[19.6,14.4],[8,12.4]],'#c8a868');for(const[x,y]of[[8,8],[11,8.6],[13.6,11]])p.line(x,y,x+1.6,y+1.2,'#b89458');p.line(4.6,6,1,3,'#58a048');p.line(5,5,3,.6,'#78c058');p.line(6,4.4,6.4,.4,'#58a048');p.set(1,2,'#a0e070');p.outline('auto');}});
defObj('ch07_tablet',{w:1,h:1,size:[16,16],solid:false,art(p){p.rect(3,5,10,9,'#a8a094');p.rect(4,4,8,1,'#c8c0b0');p.rect(4,5,8,1,'#d8d0c0');for(let i=0;i<3;i++)p.rect(5,7+i*2,6-(i&1)*2,1,'#6c665e');p.set(10,11,'#6c665e');p.set(12,13,'#6c665e');p.outline('auto');}});
tent('oomtent',"MADAME OOM SEES",{back:[12,28],light:()=>'#9a88c8',objects:[...seats,...lamps(3,9).map(l=>['ch07_lamp',l[1],2,{c:3}]),['pottery',1,2,{v:1}],['pottery',11,2,{v:2}],['crystal',6,5,{label:'Look',text:'You look into the crystal. You see your own nose, looking worried.'}],['rug_market',2,7,{flat:true,solid:false,v:1}]],
  npcs:[{id:'oom',x:6,y:3,dir:'down',talk:fortune}]});
tent('dunetent','DUNE GENERAL',{back:[6,21],objects:[...lamps(4,8),['crate_stack',1,4,{}],['haystack',9,7,{}],['rug_market',2,7,{flat:true,solid:false,v:1}],...[4,5,6,7].map(x=>['ch07_table',x,3,{e:x===4?0:x===7?2:1}]),['shelf_shop',1,2,{}],['shelf_shop',9,2,{}],['pottery',1,6,{}]],
  npcs:[{id:'dune_keep',x:6,y:2,dir:'down',talk:async s=>{await s.say('dune_keep',flag('gameDone')?'I put sand on the shelf. As a *joke*. It outsells the hats.':'Hats, honey, hope. Everything but *sand*.');await s.shop(['honey','nectar','jelly','leafwrap','silknet','thornoil','waxcoat','citronella','sugarwater','coffee',{gear:['hat','safari']},{gear:['hat','straw']}],{title:'DUNE GENERAL',keeper:'dune_keep'});}}]});
tent('joadtent',"JOAD'S BIG TENT",{back:[18,13],objects:[...lamps(5,8),['ch07_seat',9,7,{c:1}],['ch07_seat',8,7,{c:0}],['pottery',1,5,{v:1}],['ch07_cushions',4,3,{id:'cushions',label:()=>'Sleep',talk:sleepHere}],['bug_hotel',1,2,{label:'Open',talk:s=>s.scene('hotel')}],['pottery',11,2,{}],['rug_market',2,7,{flat:true,solid:false,v:2}]],
  npcs:[{id:'inn_guest',name:'GUEST',sprite:'business',x:10,y:4,dir:'left',talk:chat('I came for one night. In the spring. I sell *umbrellas*.','I finally sold an *umbrella!* The lady is using it as a boat.','I live here now. I have never been so poor or so *tan*.')}]});
defObj('ch07_cushions',{w:3,h:2,size:[48,34],art(p){const cs=['#d86048','#3f9c94','#e8b840','#7a58b0','#e8e0d0'];p.ell(24,24,22,8,'#8a3c4c');p.ell(24,22,21,7,'#b85060');[[10,18,2],[20,13,0],[31,14,1],[39,19,3],[25,21,4]].forEach(([x,y,c])=>{p.ell(x,y,7,5,cs[c]);p.ell(x-1,y-2,4,1.6,mixHex(cs[c],'#ffffff',.35));p.set(x,y,mixHex(cs[c],'#000000',.35));});p.outline('auto');}});

async function sleepHere(s){
  if(!Q('c7_bed')){if(await s.yes(null,'A heap of cushions the size of a boat. Lie down?','Yes','Not now')){await s.fadeOut(20);s.sfx('heal');s.heal();s.rest('joadtent',5,5,'down');await s.wait(30);await s.fadeIn(20);}return;}
  await s.fadeOut(40);s.music(null);s.heal();s.rest('joadtent',5,5,'down');s.sfx('hum');await s.wait(30);
  s.quest('c7_pit');World.refresh();s.spawn({id:'zara2',sprite:'zara',name:'DUNE SCOUT ZARA',x:5,y:6,dir:'up'});s.place('player',5,5,'down');await s.fadeIn(30);s.mapMusic();
  await s.say('zara','Up! Rax *fell* in your hole! *South* to the wreck, then *east!*');
  await s.walk('zara2',[6,9],{run:true});s.sfx('door');s.despawn('zara2');
}
async function fortune(s){
  if(flag('gameDone'))return s.say('oom',"I saw *all* of it, you know. I didn't say, because you had such a nice face.");
  if(flag('c7_oom'))return s.say('oom','I have told you. It was very good. Do not wear it *out*.');
  const c=await s.choose('oom',"I see all. Twenty coins. I saw you'd ask.",['Okay, go ahead','No thanks']);if(c!==0||G.money<20)return s.say('oom',c===0?'You do not have twenty coins. I *did* see that.':'I saw that too.');
  await s.money(-20);s.music(null);s.sfx('hum');await s.wait(40);
  await s.say('oom','Somebody very *neat* will make you a very good offer. It will have a *dotted line*.');
  await s.say('oom','When everything is gray, look for something *small*. No. *Smaller* than that.');setFlag('c7_oom');s.mapMusic();await s.give('honey',2);
}
async function rugGirl(s){
  if(flag('c7_rug'))return s.say('safi',flag('gameDone')?"It goes as high as the *tent* now. Mom says no higher. I've *been* higher.":'Shh. It thinks it is a *bird*.');
  if(!hasItem('gravcore')&&!flag('gameDone'))return s.say('safi',"This is a *flying* carpet. It's just not flying *yet*.");
  await s.say('safi',"What's that in your bag? It's making my *braids* go up!");s.sfx('hum');s.music(null);
  const e=World.ent('safi');if(e){for(let k=0;k<26;k++){e.z=k*.5;e.vz=0;await s.wait(2);}}await s.wait(50);await s.say('safi','*MOOOOOOOM!*');
  if(e){for(let k=26;k>4;k--){e.z=k*.5;await s.wait(2);}e.z=0;}setFlag('c7_rug');s.mapMusic();await s.say('safi','Have my hat! I live *up* now!');await s.gear('hat','straw');
}
async function cactusMan(s){
  if(flag('c7_bloom'))return s.say('otis',flag('gameDone')?"Fifty-one years, and I've seen it *twice* now.":'Did you see it? I saw it. *I saw it.*');
  if(phase()==='gold')return s.say('otis',"It's tonight. It is *always* tonight. I'll just close my ey");
  await s.say('otis',"This cactus flowers one night a year. I've sat up for it *forty-nine years*. I've never...");await s.emote('otis','zzz',40);
  const c=await s.choose(null,'He is asleep. Behind him, the bud *moves*. Wake him with what?',['The horn','The service bell','Let him sleep']);if(c<0||c===2)return;
  s.sfx(c===0?'honk':'ding');s.shake(c===0?4:0,12);await s.wait(24);await s.jump('otis',3);await s.say('otis',c===0?"I'M UP! Is the *ocean* back?":"Coming, {sir|ma'am}! Table for... oh.");
  s.music(null);setFlag('c7_bloom');World.refresh();s.sfx('bloom');s.burst([22,3],'spark',26,{c:'#fff0ff',v:1.4});await s.wait(80);await s.say('otis',"It's *pink*. I always told people white.");
  await s.wild('hawkmoth',32,{bg:'desert'});s.mapMusic();await s.give('nectar',2);await s.give('growjelly',1);
}
// ── the Scarab Derby: three dung beetles, one Milky Way ──
const RACERS=[['ROLLING THUNDER','scarab'],['LITTLE WHEEL','scarab'],['GERALD','darkbeetle']];
async function derby(s){
  if(!flag('c7_derby')){await s.say('pearl','Dung beetles! They steer by the *Milky Way*. When a cloud comes, they go in *circles*.');setFlag('c7_derby');}
  const free=G.money<50,c=await s.choose('pearl',free?"This one's on the house, hon. Who's your pick?":"Fifty coins. You win, you get a hundred and fifty. Who's your pick?",[...RACERS.map(r=>r[0]),'Not tonight']);if(c<0||c===3)return;
  if(!free)G.money-=50;s.music(null);const xs=36,end=48;RACERS.forEach((r,i)=>{const e=s.spawn({id:'rc'+i,sprite:null,bugSprite:r[1],x:xs,y:9+i,dir:'right'});e.solid=false;});
  await s.pan(42,10,26);for(const w of['3','2','1']){s.sfx('tick');await s.wait(24);}s.sfx('whistle');s.music('sporeham');
  const pos=[0,0,0];let win=-1,cloud=90+rint(0,60),t=0;const cloudT=Test.fast?0:1;
  while(win<0){t++;for(let i=0;i<3;i++){const e=World.ent('rc'+i);if(!e||e.moving)continue;const lost=cloudT&&t>cloud&&t<cloud+70;if(lost){e.dir=DIRN[(t/6+i|0)%4];continue;}if(Math.random()<.1){continue;}pos[i]++;World.tryStep(e,'right',rint(11,20),true);if(xs+pos[i]>=end){win=i;break;}}
    if(cloudT&&t===cloud){UI.toast('A cloud goes over!');s.sfx('wind');}await s.wait(1);if(Test.fast&&t>30)win=0;}
  s.sfx('crowd');await s.emote('rc'+win,'star',50);await s.say('pearl',win===2?'*GERALD!* He does not even know he is *in* it!':`*${RACERS[win][0]}*, by a ball!`);
  if(win===c)await s.money(150);
  for(let i=0;i<3;i++)s.despawn('rc'+i);await s.camBack();s.mapMusic();
}

// ═════════════ the campfire ═════════════
async function campfire(s){
  s.music(null);await s.fadeOut(24);s.place('player',27,40,'up');const cm=World.ent('camel');if(cm){World.place(cm,29,40);cm.dir='left';}
  s.place('joad',29,36,'left');s.spawn({id:'felix2',sprite:'felix',name:'DR. FELIX',x:30,y:38,dir:'left'});s.bars(true);await s.pan(27,37,1);await s.fadeIn(30);s.music('night');
  if(!flag('c7_supper')){
    await s.read('Tea. Dates. The *stone*. Nobody laughs at it.');
    await s.emote('joad','...',40);s.sfx('hum',{v:.4});await s.say('joad','Ten years ago I walked another road, past the *Hollow*. You be *me*. Walk *east*.');setFlag('c7_supper');
  }
  s.bars(false);await s.fadeOut(40,'#0c1030');s.quest('c7_white');await s.warp('whitenight','start','right',undefined,'none');
}
defMap('whitenight',{
  update(t){const k=World.ent('hailkid');if(k){k.vz=0;k.z=Math.abs(Math.sin(World.t*.16))*2;}},
  name:'TEN YEARS AGO',theme:'forest',music:()=>flag('c7_w1')?null:'night',bg:'night',weather:()=>flag('c7_w2')?'motes':'stars',light:()=>flag('c7_w2')?'#8c94c8':'#5058a0',lantern:70,nofollow:true,nohatch:true,norun:true,start:[4,9],startDir:'right',gates:{start:[4,9]},
  rows:/*rows:whitenight*/[
    'TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT',
    'TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT',
    'TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT',
    '.T.T.T.TTT.TTTTTT..TTT.TTTTTT.T.T..TT.TTTTT.TTTTT.TT',
    '......*...*...............................gggggg..TT',
    '..................*.................*....gggggggg.TT',
    '........................................gggiiiiiigTT',
    '....*.................*.................gggiiiiiiiTT',
    '===========================================iiiiiiiTT',
    '===========================================iiiiiiiTT',
    '============================================iiiiigTT',
    '..................................*.....ggggggggggTT',
    '..*.......*........*...*...........*.....ggggggg..TT',
    'TTTT.TT..TTT..TTT.TT.T.T.TT..,T..T..T..TTTTTTTTTT.TT',
    'TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT',
    'TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT',
    'TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT',
  ],/*end*/
  objects:[
    ['sign',10,7,{text:'*MUSHROOM HOLLOW.* No picnics after dark.'}],['campfire',7,6,{if:'!c7_w1'}],['lantern_post',16,7,{}],
    ['ch07_hedge',25,11,{id:'hedgebush'}],['bush',28,11,{}],['bush',24,11,{}],
    ['car',33,6,{if:()=>!flag('c7_w4'),color:'#8a90a4'}],
    ['myc_vein',42,6,{}],['mushroom_giant',46,5,{}],['mushroom_m',43,11,{}],['mushroom_m',48,11,{}],['glowshroom',45,11,{}],['glowshroom',41,5,{}],
    ['ch07_door',45,7,{id:'moss'}],
  ],
  npcs:[
    {id:'hedge',x:26,y:11,dir:'up',if:()=>flag('c7_w2'),talk:hedgeMan},
    {id:'winks',x:32,y:9,dir:'left',if:()=>flag('c7_w2')&&!flag('c7_w4'),talk:carWoman},
    {id:'hailkid',x:45,y:9,dir:'up',if:()=>flag('c7_w2'),talk:kidDigs},
  ],
  exits:[{x:0,y:8,w:1,h:3,need:()=>false,no:s=>s.say('joad','Not that way. *East*.')}],
  triggers:[
    {x:12,y:3,w:1,h:11,once:'c7_w1',run:async s=>{await s.emote('camel','!',30);s.music(null);await s.wait(30);await s.say('joad','Steinbeck stopped. Then the *crickets* did.');}},
    {x:19,y:3,w:1,h:11,once:'c7_w2',run:whiteSky},
    {x:26,y:3,w:1,h:11,once:'c7_w3',run:hedgeMan},{x:31,y:3,w:1,h:11,once:'c7_w4',run:carWoman},
    {x:41,y:3,w:1,h:11,if:'!c7_w5',run:kidDigs},
  ],
  async onEnter(s){s.playAs('joad');if(G.companion!=='camel')s.companion('camel');const cm=World.ent('camel');if(cm){World.place(cm,2,9);cm.dir='right';}for(const k of['w1','w2','w3','w3b','w4','w4b','w5','specs','mug'])setFlag('c7_'+k,false);World.refresh();await s.fadeOut(0);await s.fadeIn(50);},
});
async function whiteSky(s){
  s.face('player','right');
  await s.say('hailkid','All...! All *hail...!*',{pic:null});
  s.sfx('warp');s.shake(4,40);await s.fadeOut(8,'#ffffff');World.refresh();await s.wait(50);await s.say('joad','The sky went *white*. A kid yelled *hail*, so I put my hood up.');
  await s.fadeIn(70);
}
const sayH=(s,t)=>s.say('hedge',t,{pic:null});
async function hedgeMan(s){
  if(flag('c7_w3b'))return sayH(s,'What a good hedge. Is it all *yours?* You are so lucky.');
  s.face('player','down');await s.emote('hedge','!',24);
  await sayH(s,'I am an ordinary man, in an ordinary *hedge*.');
  await sayH(s,'How many legs do people like us have? *Two?* Of course.');
  setFlag('c7_mug');s.sfx('eat');await sayH(s,"Coffee? But it's *hot*. Ours was never *hot*.");
  s.sfx('pop');setFlag('c7_specs');await s.say('joad','He kept my mug. And my dark *glasses*.');
  await s.wait(30);await sayH(s,'I only pressed it *once*. Do you have such a thing as a *doctor?*');
  setFlag('c7_w3b');setFlag('c7_w3');
}
async function carWoman(s){
  if(flag('c7_w4b'))return;s.face('player','winks');s.sfx('engine',{v:.3});
  await s.say('winks',"It's *humming*. Make it stop. I have a meeting at *nine*.",{name:'???'});s.sfx('door');await s.wait(16);s.sfx('engine');
  setFlag('c7_w4b');setFlag('c7_w4');World.refresh();await s.wait(20);await s.say('joad','Hope she got some *sleep*.');
}
/** A hedge. There is a man in it. All you ever see of him is his eyes, and after a while not even those. */
defObj('ch07_hedge',{w:3,h:1,size:[8,8],solid:true,light:{x:24,y:-18,r:34,c:'#a8c890',a:.8},art(){},draw(g,x,y,t){
  const b=this._b||(this._b=(()=>{const p=new Px(56,34),c=['#1c4c38','#2a6a44','#3c8450','#58a45c'];for(const[a,q,r]of[[10,20,9],[22,15,11],[35,15,11],[46,20,9],[16,24,9],[28,24,10],[40,24,9]]){p.ell(a,q,r,r*.86,c[1]);p.ell(a-1,q-2,r*.8,r*.62,c[2]);p.ell(a-3,q-4,r*.4,r*.28,c[3]);}for(let i=0;i<40;i++)p.set(4+(i*13)%48,8+(i*7)%22,i%3?c[0]:c[3]);p.outline('auto');return p.canvas();})());
  g.drawImage(b,x-4,y-33);if(!flag('c7_w2'))return;const X0=x+16,Y=y-20;
  if(flag('c7_specs')){g.fillStyle='#16121c';g.fillRect(X0,Y,7,6);g.fillRect(X0+9,Y,7,6);g.fillRect(X0+6,Y+1,4,2);g.fillStyle='#6c6880';g.fillRect(X0+1,Y+1,2,1);g.fillRect(X0+10,Y+1,2,1);return;}
  if(t%170<6)return;const look=World.player.x<26?-1:World.player.x>27?1:0;g.fillStyle='#0c2018';g.fillRect(X0-2,Y-2,20,10);g.fillStyle='#fbffe8';g.fillRect(X0-1,Y-1,7,7);g.fillRect(X0+10,Y-1,7,7);g.fillStyle='#143824';g.fillRect(X0+1+look,Y+1,3,4);g.fillRect(X0+12+look,Y+1,3,4);
  if(flag('c7_mug')){g.fillStyle='#e8e0d0';g.fillRect(X0+6,Y+9,5,5);g.fillStyle='#7a4a30';g.fillRect(X0+7,Y+9,3,1);if((t>>4)&1){g.fillStyle='#fff';g.fillRect(X0+7,Y+5,1,2);g.fillRect(X0+9,Y+4,1,2);}}}});
defObj('ch07_door',{w:3,h:1,size:[52,34],art(p){p.ell(26,24,24,10,'#4a3a5c');p.ell(26,22,21,9,'#6a5480');p.ell(20,19,9,5,'#8a74a8');p.ell(34,21,8,4,'#7c6698');for(let i=0;i<16;i++){const a=i*.4,x=26+Math.cos(a)*21,y=23+Math.sin(a)*8;p.line(26+(i%5-2)*2,20,Math.round(x),Math.round(y),i%2?'#d8c8f0':'#b8a4dc');}p.ell(26,18,3,2,'#f0e8ff');p.outline('auto');}});
async function kidDigs(s){
  if(flag('c7_w5'))return;s.music(null);
  await s.walk('player',[44,10],{speed:12});s.face('player','hailkid');
  await s.read('A kid is digging with *one hand*. The other covers a shirt *pocket*.');
  await s.say('hailkid',"My friend's *in there*. Help me.",{pic:null});
  await s.say('joad','Gave the kid my good *shovel*. I used the *frying pan*.');
  for(let j=0;j<8;j++){s.sfx('dig');s.shake(1,5);s.burst([45,8],'dust',8,{c:'#8a74a8'});if(j&1)s.burst([44,8],'dust',4,{c:'#6a5480'});await s.wait(12);}
  s.sfx('hum');await s.wait(30);
  await s.say('hailkid',"It's just *humming*.",{pic:null});
  await s.say('joad','An *ambulance* came. The hedge man rode up front. He tried every *button*.');
  setFlag('c7_w5');await s.fadeOut(50,'#0c1030');s.playAs(null);s.quest('c7_bed');
  await s.warp('joadsrest',27,40,'up','none');const cm=World.ent('camel');if(cm){World.place(cm,29,40);cm.dir='left';}s.place('joad',29,36,'left');s.spawn({id:'felix2',sprite:'felix',name:'DR. FELIX',x:30,y:38,dir:'left'});
  s.bars(true);await s.pan(27,37,1);await s.fadeIn(40);await s.wait(30);
  await s.say('joad',"Never got the kid's *name*.");await s.emote('player','...',40);
  await s.say('joad',"*Jesse*, huh? Tell him from me. *He digs all right.*");
  s.music('night');s.bars(false);await s.say('joad','Bed. Big tent, *north* side of the lake.');s.despawn('felix2');await s.camBack();s.mapMusic();
}

// ═════════════ the pit ═════════════
// Three fields of running sand, and each one fits on the screen: the slope (down to the west shelf), the river (to the east shelf) and the bowl.
// One rule. Running sand carries you until something stops you, and stomping on any drum gives the Old Antlion hiccups, which turn ALL the sand round.
// So a drum always throws you away from itself, and what counts is which side of it you are standing on. Nobody says so.
// tools/pit.js searches every state there is and plays the way through. Run it after any change here.
/** Running sand while he is quiet: [x,y,w,h,where to]. A later one lies on top of an earlier one, and cliff stays cliff. */
const SAND=[
  [4,12,5,1,'down'],[2,13,9,9,'down'],[6,22,1,1,'down'],
  [9,28,9,2,'right'],[18,28,2,2,'down'],[11,30,9,2,'left'],[9,30,2,2,'down'],[9,32,9,2,'right'],[18,32,2,2,'down'],[11,34,9,2,'left'],[9,34,2,2,'down'],[9,36,11,2,'right'],
  [17,13,3,7,'down'],[21,13,3,1,'down'],[20,14,5,1,'down'],[20,19,5,1,'down'],[17,20,5,2,'right'],[22,20,1,4,'down'],[23,20,2,2,'left'],[17,22,5,2,'down'],[23,22,2,2,'down'],[25,13,3,11,'up'],
];
const DRUM=[[10,11],[6,17],[5,21],[9,21],[7,29],[10,36],[15,36],[19,37],[27,12],[26,22],[22,23]];
/** What sticks out of the sand and stops you, and which picture of it */
const STUCK=[['bones',3,14,0],['bones',2,16,2],['bones',5,16,2],['bones',7,16,0],['rock',2,18,1],['bones',7,21,1],
  ['bones',9,29,0],['rock',14,29,0],['bones',19,31,2],['rock',11,36,1],['bones',13,37,2],['bones',15,37,1],
  ['rock',26,15,1],['bones',23,19,2],['bones',26,19,0],['rock',23,20,0]];
const calm=()=>flag('c7_calm'),NEST=[22,18];
/** The rule itself. The game, the test bot and tools/pit.js all use this one. */
const PIT={W:45,at:[],SAND,DRUM,NEST,
  /** Which way the sand runs on a tile, or undefined. up: turned round */
  flow(x,y,up=flag('c7_up')){const d=this.at[y*this.W+x];return d&&(up?OPP[d]:d);},
  /** Where it takes you next from this tile, or undefined if you stay */
  carries(x,y,up){const d=calm()?0:this.flow(x,y,up);return d&&World.ground(x+DIRS[d][0],y+DIRS[d][1])?d:undefined;},
  /** Where one press leaves you: a direction, or 'stomp' next to a drum. [x,y,up,tiles], or null if nothing happens */
  press(x,y,up,m){let n=0;if(m==='stomp'){if(!DRUM.some(q=>Math.abs(q[0]-x)+Math.abs(q[1]-y)===1))return null;up=!up;}
    else{const u=x+DIRS[m][0],v=y+DIRS[m][1];if(!World.ground(u,v)||u===NEST[0]&&v===NEST[1]-1)return null;x=u;y=v;n=1;}
    for(let d;(d=this.carries(x,y,up))&&n<400;n++){x+=DIRS[d][0];y+=DIRS[d][1];}if(x===NEST[0]&&y===NEST[1]&&m==='down')up=false;return[x,y,up,n];},   // stepping off his doorstep against the sand: see landed
  /** What players are shown: on firm ground where the next sand starts, and in the sand nothing at all */
  guide(){const{x,y}=World.player;if(fieldAt(x,y))return null;if(x<12&&y>21)return[9,28];if(x>18&&x<35&&y>8&&y<38)return flag('c7_grand')||y<34?[26,12]:'grand1';return flag('c7_grand')?[31,9]:[7,11];},
  /** For the test bot only: what to touch or step on next */
  way(){const p=World.player,up=!!flag('c7_up'),key=[p.x,p.y,up,!!flag('c7_grand')].join();if(this._k===key)return this._w;const at=(x,y,u)=>(y*this.W+x)*2+(u?1:0),from=new Map([[at(p.x,p.y,up),0]]),q=[[p.x,p.y,up]];let w='oldant';
    for(let i=0;i<q.length;i++){const[x,y,u]=q[i];if(x===NEST[0]&&y===NEST[1]){let k=at(x,y,u),b;while((b=from.get(k))){w=b[1]==='stomp'?DRUM.find(d=>Math.abs(d[0]-b[2])+Math.abs(d[1]-b[3])===1):[b[2]+DIRS[b[1]][0],b[3]+DIRS[b[1]][1]];k=b[0];}break;}
      for(const m of[...DIRN,'stomp']){const r=this.press(x,y,u,m);if(!r||from.has(at(...r)))continue;from.set(at(...r),[at(x,y,u),m,x,y]);q.push(r);}}
    this._k=key;return this._w=w;},
};
defObj('ch07_drum',{w:1,h:1,size:[18,18],solid:true,low:true,label:'Stomp',talk:stomp,
  art(p){p.ell(9,11,8,5,'#7a5038');p.ell(9,9,8,5,'#b88858');p.ell(9,8.6,6.4,3.6,'#e8c890');p.ell(9,8.6,3.4,1.8,'#c08850');p.set(6,8,'#fff0c8');p.set(7,7,'#fff0c8');for(const x of[3,9,15])p.set(x,14,'#e8c890');p.outline('auto');},
  draw(g,x,y,t,o){const im=objArt(o.def,o,t),h=Sand.hit,k=h&&h.x===o.x&&h.y===o.y?h.t/16:0,q=Math.round(5*k*Math.abs(Math.cos(k*9)));g.drawImage(im,x-1,y-18+q,18,18-q);}});
/** His back, from above. Everybody tries this first. */
defObj('ch07_back',{w:3,h:1,low:true,label:'Talk',draw(){},talk:s=>s.say('oldant','Wrong end.')});
/** A horn from something large. Whoever shouts into it is heard on the rim. */
defObj('ch07_horn',{w:1,h:1,size:[26,28],solid:true,label:'Shout',art(p){const B=ramp('#e0cca0');p.ell(12,25,8,2.4,'#8a5a38');p.ball(8,24,4,2.6,'#a87850');p.ball(15,24,4.4,2.8,'#b88858');p.limb([[4,21],[8,23],[13,21],[17,15],[18,9]],1.2,4.4,B);p.clip();for(const[x,y]of[[8,22],[12,21],[15,17]])p.line(x-2,y-3,x+2,y+3,B[1]);p.unclip();p.ell(19,6,6,3.6,B[3]);p.ell(19,5.6,4.4,2.4,'#5a3828');p.ell(19,6.4,3,1.2,'#7a5038');p.outline('auto');},
  talk:async s=>{s.sfx('horn',{pitch:.7});World.burst(World.player.px+8,World.player.py-4,'note',5,{c:'#fff4cc'});await s.wait(24);await hint(s,World.player.x<14?1:2,'ZARA, YELLING');}});

// ── the sand and what it does to you ──
/** p: how far it has run, v: how fast right now (minus = turned round), brake: frames it is still slowing down, go: a ride is on, n: tiles so far, hit: the drum that was stomped on */
const Sand={p:0,v:1,brake:0,go:null,n:0,hit:null,who:null,cam:null},Hic={t:0};
/** The three fields: while you are in one, the camera stands still and shows all of it. [x,y,w,h, the picture's top left corner in tiles] */
const FIELDS=[[2,11,8,12,0,9.5],[10,13,2,10,0,9.5],[7,28,13,10,7,25.9],[16,11,13,13,15,10.5]];
const fieldAt=(x,y)=>FIELDS.find(f=>x>=f[0]&&y>=f[1]&&x<f[0]+f[2]&&y<f[1]+f[3]);
function pitTick(){
  const p=World.player,to=flag('c7_up')?-1:1;if(Sand.hit&&--Sand.hit.t<=0)Sand.hit=null;if(Hic.t>0)Hic.t--;
  if(Sand.who!==p){Object.assign(Sand,{who:p,v:to,brake:0,go:null,grip:null,cam:null});
    if(!World.ground(p.x,p.y)||p.x===NEST[0]&&p.y===NEST[1]-1){World.place(p,...(flag('c7_grand')?[27,11]:[22,3]));G.x=p.x;G.y=p.y;}}   // saved before the pit was dug over
  if(!calm()){if(Sand.brake>0){Sand.brake--;Sand.v*=.74;}else Sand.v+=clamp(to-Sand.v,-.09,.09);Sand.p+=Sand.v*.9;}
  // a thumb that is still down after a ride doesn't send you off again at once
  const g=Sand.grip;if(g){if(--g.n>0&&(g.d&&Input.dir()===g.d||g.hold&&Input.hold))World.lock=2;else Sand.grip=null;}
  if(p.push>3&&!calm()&&[[0,0],...DIRN.map(d=>DIRS[d])].some(d=>PIT.flow(p.x+d[0],p.y+d[1])))p.push=3;   // elsewhere, leaning on a wall slides you round its corner. In the sand, or right beside it, that would be a move nobody asked for
  if(!p.moving){const d=PIT.carries(p.x,p.y);
    if(Sand.go){if(d){const n=Sand.n++;World.tryStep(p,d,Test.fast?1:n<2?6:n<6?4:3,true);Sand.d=d;p.dir=DIRN[n%4];p.run=false;if(n%2===0)World.burst(p.px+8,p.py+14,'dust',2,{c:'#fff0c0'});if(n%11===1)Sfx('wind',{v:.5,pitch:1+n*.035});}
      else{const r=Sand.go;Sand.go=null;r();}}
    else if(d&&!Script.running)Script.run(slide);}
  pitCam();
}
/** Moves over to a field and back to you, from wherever the camera was before */
function pitCam(){
  const c=World.cam,p=World.player,f=fieldAt(p.x,p.y);if(!c.follow||c.pan){Sand.cam={x:c.x,y:c.y,n:0};return;}
  const x=f?f[4]*TS:c.x,y=f?f[5]*TS:c.y,q=Sand.cam;
  if(!q||Math.hypot(q.x-x,q.y-y)>150){Sand.cam={x,y,n:99,f};c.x=x;c.y=y;return;}
  if(q.f!==f){q.f=f;q.n=0;}const k=Math.min(1,.08+q.n++*.022);q.x=lerp(q.x,x,k);q.y=lerp(q.y,y,k);c.x=q.x;c.y=q.y;
}
async function slide(s){
  const p=World.player;if(!PIT.carries(p.x,p.y))return;Sand.n=0;await new Promise(r=>{Sand.go=r;});
  const n=Sand.n;p.dir=Sand.d;G.x=p.x;G.y=p.y;s.sfx(n>2?'thud':'drop',{v:Math.min(.9,.3+n*.06)});World.burst(p.px+8,p.py+14,'dust',Math.min(12,3+n),{c:'#fff0c0'});if(n>5)s.shake(2,6);if(n>12)p.emote={k:'star',t:50};
  Sand.grip={d:Input.dir(),hold:!!Input.hold,n:32};await landed(s);
}
/** The three places where the sand is done with you. Whoever loses a fight there starts again there. */
async function landed(s){
  if(!Q('c7_bottom'))return;const{x,y}=World.player;
  if(y>22&&y<30&&x<9){s.rest('antlionpit',6,23,'down');if(!flag('c7_shade'))await shade(s);}
  else if(y>35&&y<38&&x>19&&x<22){s.rest('antlionpit',20,36,'right');await grandsons(s);}
  else if(x===NEST[0]&&y===NEST[1]){s.rest('antlionpit',x,y,'up');if(!flag('c7_metant')||Sand.n>1)await oldAnt(s);else if(flag('c7_up'))await hiccup(s);}   // thrown back onto his doorstep: he hiccups by himself, so nobody is ever locked in
}
/** He hiccups: the sand slows down, stops, and runs back */
async function hiccup(s){Hic.t=72;s.sfx('pop',{pitch:.5});s.shake(4,14);Sand.brake=14;await s.wait(12);setFlag('c7_up',!flag('c7_up'));s.sfx('wind',{pitch:flag('c7_up')?1.5:.9});await s.wait(4);}
async function stomp(s,o){
  if(calm())return s.read('It is just a rock now. It looks a little *proud*.');const first=!flag('c7_stamped');
  await s.jump('player',2);Sand.hit={x:o.x,y:o.y,t:16};s.sfx('thud',{pitch:1.3});World.burst(o.x*TS+8,o.y*TS+6,'dust',8,{c:'#fff0c0'});
  if(first){await s.wait(12);await s.pan(NEST[0],16,34);}
  await hiccup(s);
  if(first){setFlag('c7_stamped');await s.wait(36);const p=World.player,f=fieldAt(p.x,p.y);if(f)await s.pan(f[4]+7,f[5]+6.25,34);else await s.camBack(34);World.cam.follow=true;}
}
/** Camel spiders really do this. They are not chasing you. They want the shade. */
async function shade(s){
  const p=World.player,d=World.free(p.x,p.y+1)?[0,1,'down','up']:World.free(p.x+1,p.y)?[1,0,'right','left']:[-1,0,'left','right'];
  await s.wait(8);const e=s.spawn({id:'shadeSpider',sprite:null,bugSprite:'camelspider',x:p.x+d[0],y:p.y+d[1],dir:d[3]});s.sfx('rustle');s.face('player',OPP[d[2]]);await s.wait(20);
  s.face('player',d[2]);await s.read('A *camel spider*. It does not want *you*. It wants your *shade*.');
  await s.wild('camelspider',32,{noRun:true,bg:'pit'});setFlag('c7_shade');s.despawn('shadeSpider');s.mapMusic();
}

defMap('antlionpit',{
  name:'THE PIT',theme:'dust',music:'desert',bg:'pit',weather:'dust',light:()=>phase()==='gold'?'#ffd0a4':'#ffdcb8',nocompanion:true,start:[22,2],startDir:'down',gates:{top:[22,2]},
  rows:/*rows:antlionpit*/[
    '^^^^^^^^^^^^^^^^^^^^.....^^^^^^^^^^^^^^^^^^^^',
    '^^^^^^^^^^^^^^^^^^^^.s...^^^^^^^^^^^^^^^^^^^^',
    '^^^^^^^^^^^^^^^^^^^......^^^^^^^^^^^^^^^^^^^^',
    '^^^^^^^^^^^^^^^^^^..s..s..^^^^^^^^^^^^^^^^^^^',
    '^^^^^^^^^^^^^^^^^.....s....^^...^^^^^^^^^^^^^',
    '^^^^^^^^^^^^^^....................^^^^^^^^^^^',
    '^^^^^^^^^.......s................s....^^^^^^^',
    '^^^^^^....s................s.............^^^^',
    '^^^^......................................^^^',
    '^^^..s........^^^^^^^^^^^^^^^^^..^^^..s...^^^',
    '^^^..........^^^^^^^^^^^^^^^^^^..^^^......^^^',
    '^^..........^^^^....s..............^^.....^^^',
    '^^^^sssss^^^^^^^...............s...^^.....^^^',
    '^^sssssssss^^^^^^sss^sss^sss^......^^...s.^^^',
    '^^sssssssss^^^^^^sssssssssss^^.....^^.....^^^',
    '^^sssssssss^^^^^^sss^^^^^sss^^.....^^^....^^^',
    '^^sssssssss^^^^^^sss^^^^^sss^^.s...^^^....^^^',
    '^^ss^^sssss^^^^^^sss^^.^^sss^^.....^^^....^^^',
    '^^sssss^^ss^^^^^^sss^^.^^^ss^^.....^^^.s..^^^',
    '^^sssssssss.^^^^^sssssssssss^^...,,^^^....^^^',
    '^^sssssssss.^^^^^ssss^ssssss^^...,,^^^....^^^',
    '^^sssssssss.^^^^^ssss^ssssss^......^^^...^^^^',
    '^^^^^^s^^^^^^^^^^ssss^ssssss^......^^^...^^^^',
    '^^.....s...^^^^^^sssssssssss^....s.^^^...^^^^',
    '^.s.......^^^^^^^^^^^^^^^^^^^......^^^...^^^^',
    '^,..s.....^^^^^^^^^^^^^^^^^^^......^^....^^^^',
    '^.,,....^^^^^^^^^^^^^^^^^^^^^......^^....^^^^',
    '^^,,....^^^^^^^^^^^^^^^^^^^........^^...s^^^^',
    '^^^^.....sssssssssss^^^^^^^........^^..,,^^^^',
    '^^^^.....sssssssssss^^^^^^^....s...^^..,.^^^^',
    '^^^^^^^^^sssssssssss^^^^...........^^....^^^^',
    '^^^^^^^^^sssssssssss^^^^.....s.....^^^....^^^',
    '^^^^^^^^^sssssssssss^^^^...........^^^....^^^',
    '^^^^^^^^^sssssssssss^^^^...........^^^.s..^^^',
    '^^^^^^^^^sssssssssss^^^^......,,.^^^^^....^^^',
    '^^^^^^^^^sssssssssss^^^^..s...,,.^^^^^....^^^',
    '^^^^^^^^^sssssssssss.........,...^^^^.....^^^',
    '^^^^^^^^^sssssssssss.............^^^^.s...^^^',
    '^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^.,,..^^^',
    '^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^......^^^^',
    '^^^^^^^^^^^^^^^^^^^^....................^^^^^',
    '^^^^^^^^^^^^^^^^^^^...........s...s....^^^^^^',
    '^^^^^^^^^^^^^^^^^^^....s......,,,....^^^^^^^^',
    '^^^^^^^^^^^^^^^^^^^^^..........,..^^^^^^^^^^^',
    '^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^',
  ],/*end*/
  objects:[
    ...DRUM.map(([x,y])=>['ch07_drum',x,y,{}]),...STUCK.map(([k,x,y,seed])=>[k,x,y,{seed}]),
    ['dungball',NEST[0],NEST[1]-1,{if:'gameDone',text:'A ball of sand and silk. It is snoring. A note: *BACK IN SPRING. WITH WINGS.*'}],
    ['ch07_horn',9,24,{}],['ch07_horn',24,11,{}],['ch07_back',NEST[0]-1,NEST[1]-3,{if:()=>!calm()&&!flag('gameDone')}],['boulder',31,9,{if:'!c7_grand',label:'Read',text:'Somebody painted *FAMILY ONLY* on it.'}],
    ['sand_skull',31,41,{text:'A skull. The Old Antlion keeps the ones he *liked*.'}],['bones',38,29,{seed:3}],['cactus',26,5,{}],['cactus',40,25,{}],['cactus',34,30,{}],['cactus_flower',1,24,{}],['rock',30,17,{}],['tumbleweed',28,41,{}],['tumbleweed',12,7,{}],['dune_grass',34,15,{}],['dune_grass',24,37,{}],['dune_grass',3,10,{}],['dune_grass',5,28,{}],
    ['sign',25,3,{text:'*PIT.* Under it, smaller: *TOLD YOU*.'}],
    ['pickup',36,9,{item:{id:'growjelly',n:1,flag:'it7_p1'},if:'!it7_p1'}],['pickup',22,41,{item:{id:'honey',n:3,flag:'it7_p2'},if:'!it7_p2'}],['pickup',31,6,{item:{id:'shinyrock',n:2,flag:'it7_p3'},if:'!it7_p3'}],['pickup',11,20,{item:{id:'jelly',n:1,flag:'it7_p4'},if:'!it7_p4'}],
  ],
  npcs:[
    {id:'zara',x:20,y:6,dir:'down',if:()=>R('c7_pit')&&!R('c7_truck'),talk:pitTalk},{id:'rax',x:23,y:6,dir:'down',if:()=>R('c7_pit')&&!R('c7_truck'),talk:pitTalk},
    {id:'steinbeck',sprite:'camel',x:18,y:6,dir:'down',if:()=>R('c7_pit')&&!R('c7_truck'),talk:s=>s.read('Steinbeck has decided to help from *up here*.')},
    {id:'grand1',sprite:null,bugSprite:'antlion',x:22,y:36,dir:'left',if:()=>!R('c7_truck')&&!flag('c7_grand'),talk:grandsons},{id:'grand2',sprite:null,bugSprite:'antlion',x:22,y:37,dir:'left',if:()=>!R('c7_truck')&&!flag('c7_grand'),talk:grandsons},
    {id:'oldant',sprite:null,bugSprite:'antlion',x:NEST[0],y:NEST[1]-1,dir:'down',if:()=>calm()&&!flag('gameDone')||Q('c7_bottom'),talk:oldAnt},
  ],
  lantern:0,exits:[{x:19,y:0,w:7,h:1,to:'wreckage',at:'pit',dir:'left',fixed:true}],
  triggers:[...SAND.map(([x,y,w,h])=>({x,y,w,h,if:()=>!calm(),run:slide})),{x:1,y:23,w:8,h:7,if:()=>!flag('c7_shade')&&Q('c7_bottom'),run:landed},{x:20,y:36,w:2,h:2,if:()=>!flag('c7_grand')&&Q('c7_bottom'),run:landed},{x:14,y:5,w:20,h:1,if:()=>Q('c7_pit'),run:pitTalk}],
  wild:{n:3,terrain:'tall',list:wildList},
  onEnter:async s=>{if(R('c7_pit')&&World.player.y<4)s.rest('antlionpit',22,3,'down');},
  drawUnder:pitDraw,drawOver:hicDraw,
  update(){for(const e of World.ents){if(e.def&&e.def.bugSprite)e.bugSprite=e.def.bugSprite;if(e.id==='oldant'){e.hidden=true;e.tall=calm()?30:44;}}pitTick();},
});
MAPS.antlionpit.pit=PIT;
{const m=MAPS.antlionpit;for(const[x,y,w,h,d]of SAND)for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++)if(KN[m.kind[j*m.w+i]]!=='cliff')PIT.at[j*m.w+i]=d;}

// ── what it looks like ──
/** Everything about the sand that can be worked out once: patches of one direction, their edges, and the pictures */
const SandArt={
  get all(){return this._||(this._=this.make());},
  make(){
    const W=PIT.W,A=PIT.at,at=(x,y)=>x<0||y<0||x>=W||y>=W?undefined:A[y*W+x],done=new Set(),patches=[],edges=[],marks=[],seams=[];
    for(let y=0;y<W;y++)for(let x=0;x<W;x++){const d=at(x,y);if(!d)continue;
      if((x+y)%2===0&&!STUCK.some(q=>q[1]===x&&q[2]===y)&&!DRUM.some(q=>q[0]===x&&q[1]===y))marks.push([x,y,d]);
      if(!done.has(y*W+x)){let w=1,h=1;const ok=(i,j)=>at(i,j)===d&&!done.has(j*W+i);while(w<9&&ok(x+w,y))w++;grow:while(h<11){for(let i=0;i<w;i++)if(!ok(x+i,y+h))break grow;h++;}for(let j=0;j<h;j++)for(let i=0;i<w;i++)done.add((y+j)*W+x+i);patches.push([x,y,w,h,d]);}
      for(const[dx,dy]of[[1,0],[0,1]])if(at(x+dx,y+dy)===OPP[d])seams.push([x*TS+dx*TS-dx,y*TS+dy*TS-dy,dx?2:TS,dy?2:TS]);
      for(const e of DIRN){const[dx,dy]=DIRS[e];if(at(x+dx,y+dy))continue;const prev=dy?at(x-1,y)&&!at(x-1,y+dy):at(x,y-1)&&!at(x+dx,y-1);if(prev)continue;let n=1;while(dy?at(x+n,y)&&!at(x+n,y+dy):at(x,y+n)&&!at(x+dx,y+n))n++;edges.push([x,y,n,e]);}}
    // one square of 64 by 64 that repeats, then laid out big enough for the largest patch wherever it has run to
    const cloth=(side,seed,paint)=>{const c=makeCanvas(64,64),g=c.getContext('2d'),r=seeded(seed),put=(a,b,w,l,col)=>{g.fillStyle=col;for(const i of[0,-64])for(const j of[0,-64])side?g.fillRect(b+i,a+j,l,w):g.fillRect(a+i,b+j,w,l);},n=k=>Math.floor(r()*k);paint(put,n);
      const big=makeCanvas(side?256:224,side?224:256),q=big.getContext('2d');for(let y=0;y<256;y+=64)for(let x=0;x<256;x+=64)q.drawImage(c,x,y);return big;};
    const deep=(put,n)=>{put(0,0,64,64,'#f0cc86');for(let i=0;i<26;i++)put(n(64),n(64),2+n(4),18+n(30),i%3?'#f5d797':'#e8bf77');for(let i=0;i<16;i++)put(n(64),n(64),1,14+n(22),'#dcae66');},
      fast=(put,n)=>{for(let i=0;i<20;i++)put(n(64),n(64),1,6+n(12),'#fff4cc');for(let i=0;i<11;i++)put(n(64),n(64),1,4+n(8),'#cf9550');for(let i=0;i<12;i++)put(n(64),n(64),1,2,'#a86c38');};
    // arrowheads: flat when the sand stands still, open when it runs
    const arrows={};for(const d of DIRN)arrows[d]=[0,.55,1].map(o=>pxCanvas(15,15,p=>{const[dx,dy]=DIRS[d],dot=(a,s,c)=>p.rect(Math.round(7+dx*s+dy*a)-(dy?0:0),Math.round(7+dy*s+dx*a),dy?1:2,dy?2:1,c);for(let j=-5;j<=5;j++){const s=Math.round(2-Math.abs(j)*o);dot(j,s-(dx+dy>0?2:-2),'#ffeab4');dot(j,s,'#a4582a');}}));
    return{patches,edges,marks,seams,deep:[cloth(0,3,deep),cloth(1,3,deep)],fast:[cloth(0,8,fast),cloth(1,8,fast)],arrows};},
};
/** The running sand, the dark getting darker towards the middle, and the Old Antlion, who hangs over his hole like a balloon somebody let go of */
function pitDraw(X,cx,cy,t){
  const A=SandArt.all,seen=(x,y,w,h)=>x<cx+VW&&y<cy+VH&&x+w>cx&&y+h>cy,wrap=v=>((v%64)+64)%64;
  for(const[im,k]of[[A.deep,.55],[A.fast,1]])for(const[x,y,w,h,d]of A.patches){const px=x*TS,py=y*TS;if(!seen(px,py,w*TS,h*TS))continue;const side=DIRS[d][0]?1:0,m=Math.round(Sand.p*k*2)/2*(side?DIRS[d][0]:DIRS[d][1]);X.drawImage(im[side],wrap(px-(side?m:0)),wrap(py-(side?0:m)),w*TS,h*TS,px,py,w*TS,h*TS);}
  for(const[x,y,n,e]of A.edges){const px=x*TS,py=y*TS,l=n*TS,up=e==='up',dn=e==='down';if(!seen(px,py,up||dn?l:TS,up||dn?TS:l))continue;const R=(c,a,k,o)=>{X.fillStyle=c;X.globalAlpha=a;if(up)X.fillRect(px,py+o,l,k);else if(dn)X.fillRect(px,py+TS-o-k,l,k);else if(e==='left')X.fillRect(px+o,py,k,l);else X.fillRect(px+TS-o-k,py,k,l);};
    R('#7c3c24',.85,1,0);if(up){R('#8a4a2c',.42,3,1);R('#8a4a2c',.18,3,4);}else if(e==='left')R('#8a4a2c',.3,2,1);else R('#fff4d0',.55,1,1);}
  X.fillStyle='#9a5a34';X.globalAlpha=.5;for(const[x,y,w,h]of A.seams)if(seen(x,y,w,h))X.fillRect(x,y,w,h);X.globalAlpha=1;   // where two currents run past each other
  if(!calm()){const v=Math.abs(Sand.v),im=v<.25?0:v<.7?1:2,run=Sand.p*.5;for(const[x,y,d]of A.marks){if(!seen(x*TS,y*TS,TS,TS))continue;const f=Sand.v<0?OPP[d]:d,[dx,dy]=DIRS[d],s=(((run+(x*5+y*9)%16)%16)+16)%16-8;X.globalAlpha=Math.min(1,(8-Math.abs(s))/4)*.92;X.drawImage(A.arrows[f][im],x*TS+Math.round(dx*s),y*TS+Math.round(dy*s));}X.globalAlpha=1;}
  X.fillStyle='#5a2850';X.globalAlpha=.042;for(let i=0;i<8;i++){X.beginPath();X.ellipse(22.5*TS,18*TS,(20-i*2)*TS,(17-i*1.8)*TS,0,0,7);X.fill();}X.globalAlpha=1;
  if(flag('gameDone')||!seen(320,190,90,110))return;
  const hx=NEST[0]*TS+8,hy=NEST[1]*TS-6,home=calm(),im=BugArt.get('antlion',{frame:Math.floor(t/26)%2}),jolt=Hic.t>40?Math.sin(Hic.t*.6)*(Hic.t-40)*.3:0;
  X.save();X.imageSmoothingEnabled=false;X.fillStyle='#4a2418';X.beginPath();X.ellipse(hx,hy,15,7,0,0,7);X.fill();X.fillStyle='#6a3824';X.beginPath();X.ellipse(hx,hy+1.5,11,4.5,0,0,7);X.fill();
  if(home){X.beginPath();X.rect(hx-55,hy-90,110,90);X.clip();X.drawImage(im,hx-32,hy-40+Math.round(Math.sin(t*.03)));}
  else{const y=hy-34-Math.sin(t*.03)*4-jolt;X.strokeStyle='#5a3428';X.lineWidth=2;X.beginPath();X.moveTo(hx,hy);X.quadraticCurveTo(hx+9,hy-9,hx+2,y+16);X.stroke();X.translate(hx,y);X.rotate(Math.sin(t*.02)*.16);X.drawImage(im,-32,-32);}
  X.restore();
}
/** HIC! Over his head, or at the edge of the picture on his side */
function hicDraw(X,cx,cy){
  if(Hic.t<=0||calm())return;const a=72-Hic.t,k=ease.back(a/9),hx=NEST[0]*TS+8,hy=NEST[1]*TS-88,x=clamp(hx,cx+36,cx+VW-36),y=clamp(hy,cy+34,cy+VH-26)-Math.min(4,a*.2),away=Math.atan2(hy+40-y,hx-x);
  X.save();X.globalAlpha=Math.min(1,Hic.t/10);X.translate(Math.round(x),Math.round(y));X.scale(k*.5,k*.5);X.rotate(Math.sin(a*.7)*Math.max(0,.12-a*.006));
  X.fillStyle='#1c2030';X.beginPath();X.moveTo(Math.cos(away-.5)*22,Math.sin(away-.5)*22);X.lineTo(Math.cos(away)*52,Math.sin(away)*44);X.lineTo(Math.cos(away+.5)*22,Math.sin(away+.5)*22);X.fill();cutRect(-48,-24,96,48,'#1c2030',6);cutRect(-44,-20,88,40,'#fffdf0',5);T('HIC!',0,10,28,'#d83828','center','bold');X.restore();
}
const WAYDOWN='The *Old Antlion* ate your core. Now he *floats*. The way down to him is *west*.';
/** Zara has seen where you got stuck. The first time you ask at each field she says a little, after that a little more, and never all of it. */
const HINT=[['The drum in the *middle* has two sides.','Get *under* the middle drum. Then stomp.'],['The drum on the *ribs?* You need its *other side*.','Let it throw you back. Then ride the sand *up*.'],['Stop trying to get *down* to him.','He is *up*. Which drum is right *under* him?']];
async function hint(s,i,name){const k='c7_ask'+i,again=flag(k);setFlag(k);await s.say('zara',HINT[i][again?1:0],name?{name}:undefined);}
async function pitTalk(s,e){
  if(Q('c7_pit')){
    s.rest('antlionpit',22,3,'down');s.music(null);await s.pan(NEST[0],17,70);await s.say('zara',WAYDOWN);await s.camBack(40);s.mapMusic();s.quest('c7_bottom');return;
  }
  s.heal();if(e&&e.id==='rax')return s.say('rax',"An antlion can't go to the *bathroom* till he's grown up. So your core is still *in there*.");
  if(!Q('c7_bottom'))return s.say('zara','Have a juice.');
  if(!flag('c7_stamped'))return s.say('zara',WAYDOWN);await hint(s,flag('c7_grand')?2:flag('c7_shade')?1:0);
}
async function grandsons(s){
  if(flag('c7_grand')||!Q('c7_bottom'))return;s.face('player','grand1');await s.emote('grand1','!',20);
  await s.say('grand1','Grandpa is not seeing visitors.');await s.say('grand2','Grandpa is seeing *everything*. He is really high up.');
  await s.battle({name:'THE GRANDSONS',sprite:'bug:antlion',who:'grand1',team:[['antlion',32],['antlion',32]],bg:'pit',money:300});
  await s.say('grand1','Next time take *our* stairs. And be nice. He is *sensitive*.');
  await s.pan(31,9,30);s.sfx('rumble');s.shake(3,14);s.burst([31,9],'dust',12,{c:'#f8dca0'});s.burst([32,10],'dust',12,{c:'#f8dca0'});setFlag('c7_grand');World.refresh();await s.wait(18);await s.camBack(30);
}
async function oldAnt(s){
  if(!Q('c7_bottom'))return s.say('oldant','Ah. The one with the *small* friend. Watch the edge. I made it myself.');
  s.music(null);
  if(!flag('c7_metant')){
    await s.say('oldant','I cannot come *down*. Something round *rolled in*. I ate it.');setFlag('c7_metant');
  }
  if(!await s.yes('oldant','*Hic.* The only cure is a good *scare*. Would you?','BOO','Give me a minute')){if(flag('c7_up'))await hiccup(s);s.mapMusic();return;}   // the way down is open again
  await s.battle({name:'THE OLD ANTLION',sprite:'bug:antlion',who:'oldant',team:[['desertant',32],['darkbeetle',31],['dlocust',31],['scarab',32],['camelspider',33],['antlion',35]],bg:'pit',music:'boss',boss:true,money:1200,lose:'Oh! Oh, there it g',
    events:[{when:'hp',index:5,below:.5,do:async ui=>{ui.sfx('pop',{pitch:.5});ui.shake(8,24);await ui.say('oldant','*Hic.* I do beg your *pardon*.');await ui.heal('foe',.12);}}]});
  // up it comes
  s.music(null);Hic.t=72;s.sfx('pop',{pitch:.4});s.shake(10,30);await s.wait(16);s.sfx('bounce');await s.wait(10);
  await s.fadeOut(12,'#fff8e0');setFlag('c7_up',false);setFlag('c7_calm');World.refresh();s.place('player',...NEST,'up');await s.fadeIn(20);s.sfx('slam');s.shake(8,20);s.burst([22,17],'dust',30,{c:'#f8dca0',v:2.4});await s.wait(16);
  await s.say('oldant','Ah. *Down*. I had forgotten about *down*.');
  await s.pan(18,6,50);const st=World.ent('steinbeck');s.sfx('ding');if(st)await s.jump('steinbeck',4);s.sfx('chomp');
  if(st){for(let k=0;k<24;k++){st.z=k*.8;st.vz=0;await s.wait(1);}}await s.read('Steinbeck caught the *core*. He seems *fine* with it.');await s.camBack(40);
  await s.emote('oldant','?',30);await s.say('oldant','Your friend is *small*. My grandmother told me about a *vote*. We all wore *hats*.');
  s.sfx('hum');await s.say('oldant','Take the *voice of the sand*. The little one has no pockets.');
  await s.crest('dune');s.mapMusic();
  await s.give('growjelly',2,{desc:false,text:'2 *Grow Jellies!* He ate them in the *spring*.'});
  await s.fadeOut(20);s.place('player',19,7,'up');await s.fadeIn(20);
  const z=World.ent('steinbeck');s.face('player','steinbeck');if(z){for(let k=24;k>=0;k--){z.z=k*.8;z.vz=0;await s.wait(1);}z.z=0;}
  await s.give('gravcore',1,{desc:false,text:'The *ANTI-GRAV CORE!* Steinbeck comes back down.'});
  await s.say('zara',"That's *twelve!* Felix's truck is on the big road, *south* of the wreck.");
  await s.fadeOut(14);s.quest('c7_truck');World.refresh();await s.fadeIn(14);
}

// ═════════════ the tea: pour from higher, and higher, and higher ═════════════
Scenes.register('ch07_tea',{
  enter(){this.round=0;this.miss=0;this.msg='';this.msgT=0;this.reset();if(Test.fast){this.auto=1;}},
  reset(){this.fill=0;this.drops=[];this.pouring=false;this.touched=false;this.state='wait';this.st=0;this.tilt=0;},
  H:[150,238,322],LO:.7,HI:.9,
  update(){
    if(this.auto){Scenes.pop({win:true});return;}
    this.st++;if(this.msgT>0)this.msgT--;
    if(Input.pressed('b')&&this.state!=='good'){Sfx('back');Scenes.pop({win:false,quit:true});return;}
    const h=this.H[this.round],hold=(Input.held?Input.held('a'):false)||!!Input.hold;
    if(this.state==='wait'){if(hold&&this.st>12){this.state='pour';Sfx('splash',{v:.4});}}
    if(this.state==='pour'){this.pouring=hold;if(hold)this.drops.push(0);else if(this.drops.length===0||this.touched)this.state='fall';else this.state='fall';}
    this.tilt=lerp(this.tilt,this.pouring?1:0,.25);
    for(let i=0;i<this.drops.length;i++)this.drops[i]+=6.4;
    while(this.drops.length&&this.drops[0]>=h){this.drops.shift();this.fill+=1/120;if(this.st%9===0)Sfx('drop',{v:.25,pitch:.7+this.fill});}
    if(this.fill>1.02&&this.state!=='over'){this.state='over';this.st=0;this.drops=[];this.pouring=false;Sfx('splash');Fx.shake(3,10);this.miss++;this.tell(pick(['That was the *rug*.','The table got some, too.','It is a cup. Not a *bath*.']));}
    if(this.state==='fall'&&!this.drops.length){this.st=0;if(this.fill>=this.LO&&this.fill<=this.HI){this.state='good';Sfx('ding');this.tell(['Good. Now from *higher*.','Good. Now from the *ladder*.','*Oh.*'][this.round]);}
      else{this.state='bad';this.miss++;Sfx('deny');this.tell(this.fill<this.LO?pick(['Is that a cup of tea or a *rumor*?','Joad will think we are *poor*.']):'And *more* tea is still on its way down.');}}
    if((this.state==='over'||this.state==='bad')&&this.st>80){if(this.miss>=5){Scenes.pop({win:true,helped:true});return;}this.reset();}
    if(this.state==='good'&&this.st>80){if(++this.round>=3){Scenes.pop({win:true});return;}this.miss=0;this.reset();}
  },
  tell(t){this.msg=t;this.msgT=150;},
  draw(){
    const t=UI.t,h=this.H[this.round],cx=250,cy=384,top=cy-h;
    // the inside of a tent, warm, and the queue
    X.fillStyle='#6c2c3c';X.fillRect(0,0,GW,GH);for(let i=-4;i<17;i++){X.fillStyle=i&1?'#8c3c44':'#a04c4c';X.beginPath();X.moveTo(240+(i-6.5)*12,-20);X.lineTo(240+(i-5.5)*12,-20);X.lineTo(240+(i-5.5)*52,GH);X.lineTo(240+(i-6.5)*52,GH);X.fill();}
    X.fillStyle='#6c2c3c';X.beginPath();X.moveTo(0,0);X.lineTo(162,0);X.lineTo(0,220);X.fill();X.beginPath();X.moveTo(GW,0);X.lineTo(318,0);X.lineTo(GW,220);X.fill();
    X.fillStyle='rgba(40,16,40,.3)';X.fillRect(0,0,GW,GH);
    for(let i=0;i<4;i++){const lx=50+i*126,ly=100+Math.sin(i*2)*12+Math.sin(t*.02+i)*3;X.fillStyle='#3a2030';X.fillRect(lx-1,0,2,ly-12);const g=X.createRadialGradient(lx,ly,2,lx,ly,90);g.addColorStop(0,'rgba(255,210,110,.6)');g.addColorStop(1,'rgba(255,180,80,0)');X.fillStyle=g;X.fillRect(lx-90,ly-90,180,180);const c=LAMP[i];X.fillStyle='#5a2838';X.fillRect(lx-11,ly-14,22,28);X.fillStyle=c;X.fillRect(lx-9,ly-12,18,24);X.fillStyle=mixHex(c,'#fffbe0',.6);X.fillRect(lx-5,ly-8,8,16);X.fillStyle='#c89040';X.fillRect(lx-7,ly-17,14,4);X.fillRect(lx-7,ly+13,14,4);}
    const who=(id,x,y,d,k=3)=>{X.save();X.imageSmoothingEnabled=false;X.translate(x,y);X.scale(k,k);Chars.draw(X,id,0,0,d,0,{t});X.restore();},hop=this.state==='good'?Math.abs(Math.sin(this.st*.2))*8:0;
    who('old1',30,cy+4-hop,'right');who('nomad2',74,cy+10-hop*.7,'right');who(CAST.clove.sprite,150,cy+2-hop*.4,'right',3.2);
    // you: on the floor, on the ladder, on the very top of the ladder
    const px=cx+96,py=top+62;
    if(this.round===0){X.fillStyle='#6a4028';X.fillRect(px-20,py+4,6,cy-py);X.fillRect(px+14,py+4,6,cy-py);X.fillRect(px-18,py+44,36,5);X.fillStyle='#a87048';X.fillRect(px-26,py-4,52,9);X.fillStyle='#c88a58';X.fillRect(px-26,py-4,52,3);}
    else{X.fillStyle='#6a4028';for(const a of[-26,20])X.fillRect(px+a,py-18,6,GH);for(let y=py;y<GH;y+=24){X.fillStyle='#a87048';X.fillRect(px-26,y,52,6);X.fillStyle='#6a4028';X.fillRect(px-26,y+6,52,2);}}
    who(G.sprite||'player',px,py+(this.round===2?Math.sin(t*.12)*1.5:0),'left',3.2);X.fillStyle='#e8b080';X.fillRect(cx+66,top+2,px-cx-78,6);X.fillStyle='#d03c34';X.fillRect(px-30,top,16,10);
    // the table
    X.fillStyle='#4a2430';X.fillRect(110,cy+6,262,60);X.fillStyle='#c88a50';X.fillRect(104,cy-2,274,14);X.fillStyle='#e8b070';X.fillRect(104,cy-2,274,4);
    // stream
    X.fillStyle='#c86830';if(this.drops.length){let a=0;for(let i=0;i<this.drops.length;i++){const y=top+this.drops[i];X.fillStyle=i&1?'#e08840':'#c86830';X.fillRect(cx-2+Math.round(Math.sin((y+t*3)*.09)*.8),y-7,4,8);}}
    // the glass
    const gw=50,gh=70,gx=cx-gw/2,gy=cy-gh;X.fillStyle='rgba(255,255,255,.14)';X.fillRect(gx,gy,gw,gh);
    const f=Math.min(1,this.fill)*(gh-6);X.fillStyle='#b85428';X.fillRect(gx+3,cy-3-f,gw-6,f);X.fillStyle='#e08c48';X.fillRect(gx+3,cy-3-f,gw-6,Math.min(f,5));if(f>4&&this.drops.length)for(let i=0;i<5;i++)X.fillRect(gx+6+((i*17+t)%(gw-14)),cy-6-f-((t+i*3)%5),4,3);
    const ly=v=>cy-3-v*(gh-6);X.fillStyle='#60d878';X.globalAlpha=.35+.15*Math.sin(t*.1);X.fillRect(gx+3,ly(this.HI),gw-6,ly(this.LO)-ly(this.HI));X.globalAlpha=1;X.fillStyle='#f8d048';X.fillRect(gx-8,ly(this.HI),8,3);X.fillRect(gx-8,ly(this.LO),8,3);X.fillRect(gx+gw,ly(this.HI),8,3);X.fillRect(gx+gw,ly(this.LO),8,3);
    X.strokeStyle='#e8f4ff';X.lineWidth=2;X.strokeRect(gx+1,gy,gw-2,gh);X.fillStyle='rgba(255,255,255,.7)';X.fillRect(gx+6,gy+6,3,gh-20);
    // the pot
    if(!this.pot){const p=new Px(46,34);p.ell(24,20,13,10,'#a8b4c4');p.ell(22,16,8,4,'#dce4ec');p.ell(24,28,9,3,'#707c90');p.poly([[13,18],[2,8],[1,12],[12,25]],'#a8b4c4');p.ell(24,10,7,3,'#c8d2de');p.ell(24,6,2,2,'#e8b040');p.line(36,14,42,18,'#8c98a8');p.line(42,18,40,25,'#8c98a8');p.line(40,25,35,26,'#8c98a8');p.line(18,20,30,20,'#e8b040');p.outline('auto');this.pot=p.canvas();}
    X.save();X.translate(cx+6,top-14);X.rotate(-.55*this.tilt);X.imageSmoothingEnabled=false;X.drawImage(this.pot,-4,-30,92,68);X.restore();
    // text
    UI.panel(10,10,218,72,'dark');T(['Cup one','Cup two','Cup three'][this.round],22,34,20,'#f8d048','left','bold');T(['from the stool','from the ladder','from the very top'][this.round],22,54,18,'#fff');for(let i=0;i<3;i++){X.fillStyle=i<this.round||(i===this.round&&this.state==='good')?'#60d878':'#4a5068';X.fillRect(22+i*20,62,14,10);}
    if(this.msgT>0){const m=this.msg.replace(/\*/g,''),w=textW(m,20)+28;UI.panel(12,250,w,34,'paper');T(m,12+w/2,273,20,INK,'center');}
    X.fillStyle='rgba(16,18,30,.85)';X.fillRect(GW-96,GH-26,96,26);UI.hint(GW-86,GH-13,'b','Leave');
  },
});

// ═════════════ the drive ═════════════
/** The round A button, as it is on the phone */
const pressArt=()=>Arcade.art('ch07_a',26,26,p=>{p.ball(12.5,13.5,12,12,'#a87414');p.ball(12.5,12,11.5,11.5,'#f0b428',{spec:true});for(const[x,y,w,h]of[[11,6,4,2],[9,8,3,9],[14,8,3,9],[11,12,4,2]])p.rect(x,y,w,h,'#5a3a00');});
Scenes.register('ch07_drive',{
  enter(){this.signs=0;this.camel=0;this.night=0;this.city=0;this.k={n:0,c:0};this.sx=GW+40;this.cx=-120;this.honk=0;this.f=0;this.up=0;this.ut=UI.t;},
  /** The horn belongs in here: by the time draw() runs, the press is gone. Steinbeck answers, once. */
  update(){if((Input.pressed('a')||Input.tap)&&this.honk<=0){Input.tap=null;Sfx('honk');this.honk=24;this.honked=true;if(this.camel&&!this.back&&this.cx>10&&this.up<.6)this.back=1;}},
  /** One 60th of a second. Runs off the game clock, not off this scene's update, because the road keeps moving while people talk. */
  tick(){this.f++;if(this.honk>0)this.honk--;this.k.n=lerp(this.k.n,this.night,.008);this.k.c=lerp(this.k.c,this.city,.012);if(this.signs)this.sx-=4.6;if(this.back&&++this.back===26){Sfx('honk',{r:.62,v:1.5});Fx.shake(5,14);}if(this.camel===1)this.cx=Math.min(450,this.cx+3);else if(this.camel){this.up=Math.min(1,this.up+1/70);this.cx+=this.up<1?-1.1:-.16;}},
  draw(){
    for(let i=clamp(UI.t-this.ut,0,300);i>0;i--)this.tick();this.ut=UI.t;const t=this.f;
    const n=this.k.n;
    // sky in flat bands, sun going down
    const D=['#5a4a90','#8c5a98','#c86c88','#f08868','#f8b060','#fcd880'],N=['#101430','#181c44','#24285c','#343478','#4c4090','#6c4c98'];for(let i=0;i<6;i++){X.fillStyle=mixHex(D[i],N[i],n);X.fillRect(0,i*44,GW,45);for(let x=0;x<GW;x+=8){if((x/8)&1)X.fillRect(x,i*44-3,8,3);}}
    if(n>.1){X.fillStyle='#fff';for(let i=0;i<70;i++){const x=(i*137)%GW,y=(i*71)%190;X.globalAlpha=n*(.4+.6*Math.abs(Math.sin(t*.02+i)));X.fillRect(x,y,2,2);}X.globalAlpha=1;}
    const sy=176+n*130;X.fillStyle=mixHex('#fff0a8','#f8a070',n);X.beginPath();X.arc(330,sy,58,0,7);X.fill();X.fillStyle=mixHex(D[4],N[4],n);for(let i=0;i<5;i++)X.fillRect(260,sy+4+i*11,140,2+i*1.6);
    // the city, small and full of lights
    if(this.k.c>.01){X.save();X.translate(0,(1-this.k.c)*70);for(let i=0;i<26;i++){const w=10+(i*7)%13,h=24+((i*37)%60)*(1-Math.abs(i-15)/18),x=150+i*13;X.fillStyle='#1c1c48';X.fillRect(x,266-h,w,h+10);for(let a=0;a<h-6;a+=6)for(let b=2;b<w-2;b+=4)if((a*3+b*7+i*5)%4>1){X.fillStyle=['#f8d868','#70e0f0','#f880c0'][(a+b+i)%3];X.fillRect(x+b,268-h+a,2,2);}}X.fillStyle='#1c1c48';X.fillRect(338,160,16,120);X.fillStyle='#f4d020';X.fillRect(338,168,16,4);if((t>>5)&1){X.fillStyle='#ff5060';X.fillRect(344,154,4,4);}X.restore();}
    const col=(a,b)=>mixHex(a,b,n);
    // mesas, dunes, road
    const mesa=(sp,y,c,W,H)=>{X.fillStyle=c;const o=(t*sp)%W;for(let i=-1;i<GW/W+1;i++){const x=i*W-o,q=((i+Math.floor(t*sp/W))*53)%40;X.beginPath();X.moveTo(x,y+H);X.lineTo(x+14,y-q+6);X.lineTo(x+W*.42,y-q+6);X.lineTo(x+W*.5,y+H*.5);X.lineTo(x+W,y+H);X.fill();}};
    mesa(.25,232,col('#b86078','#2c2858'),150,60);mesa(.6,254,col('#a04c58','#241f4a'),210,60);
    const dune=(sp,y,a,W,c)=>{X.fillStyle=c;X.beginPath();X.moveTo(0,GH);for(let x=0;x<=GW;x+=8)X.lineTo(x,y+Math.sin((x+t*sp)/W)*a+Math.sin((x+t*sp)/W*2.3)*a*.4);X.lineTo(GW,GH);X.fill();};
    X.fillStyle=col('#c87848','#332a58');X.fillRect(0,262,GW,90);dune(1.3,284,8,70,col('#d88850','#3a3060'));dune(2.2,304,6,50,col('#e8a860','#463a6c'));
    X.fillStyle=col('#7a5868','#2c2848');X.fillRect(0,330,GW,54);X.fillStyle=col('#987080','#3c3660');X.fillRect(0,330,GW,4);X.fillStyle=col('#f8d890','#8078a8');for(let i=-1;i<7;i++)X.fillRect(i*90-(t*4)%90,356,44,4);X.fillStyle=col('#d89858','#3c3260');X.fillRect(0,384,GW,60);for(let i=0;i<14;i++){const x=GW-((t*5+i*97)%(GW+60));X.fillStyle=col('#f0b870','#544878');X.fillRect(x,394+(i*13)%34,14,3);}
    // the rhyme
    if(this.signs){const L=[['THE CHIRP OF BUGS','KEEPS YOU AWAKE?'],['JUST SIGN RIGHT HERE',''],["FOR GOODNESS' SAKE.",''],['SWATCO','A QUIETER TOMORROW']];L.forEach((q,i)=>{const x=this.sx+i*320;if(x<-190||x>GW+10)return;X.fillStyle=col('#6a4030','#1c1834');X.fillRect(x+30,96,6,238);X.fillRect(x+130,96,6,238);X.fillStyle='#2c2430';X.fillRect(x-3,51,172,50);X.fillStyle=i===3?'#f4d020':'#f6ecd4';X.fillRect(x,54,166,44);if(q[1]){T(q[0],x+83,73,18,INK,'center','bold');T(q[1],x+83,91,18,INK,'center');}else T(q[0],x+83,82,18,INK,'center','bold');});}
    // the truck, and the whole ship behind it
    const pic=(id,o,f)=>{const d=OBJ[id],z=typeof d.size==='function'?d.size(o):d.size,p=new Px(z[0],z[1]);d.art(p,o,0,f);return p.canvas();},im=this.im||(this.im=pic('truck_felix',{dir:'right'},0));
    const sf=Math.floor(t/12)%8,ship=(this.ship||(this.ship=[]))[sf]||(this.ship[sf]=pic('ch07_load',{},sf)),K=1.5,W=im.width*K,H=im.height*K,jolt=this.honk>0?Math.abs(Math.sin(this.honk*.4))*7:0;
    const bx=Math.round(306+Math.sin(t*.006)*22),by=370-H+(Math.floor(t/5)%2)*1.5-jolt,tx=bx-ship.width*K+14,ty=378-ship.height*K+(Math.floor(t/7+1)%2)*1.5-jolt*.6;X.imageSmoothingEnabled=false;
    // Steinbeck: past us on the near side, then small, on the last dune, going down on his knees
    const camel=()=>{const u=this.up,k=2.4-u*1.2;X.save();X.translate(this.cx+40,404-u*134-(1-u)*Math.abs(Math.sin(t*.25))*10);X.scale(k,k);if(u<1)Chars.draw(X,'camel',0,0,'right',[1,0,2,0][(t>>2)%4],{t});else{this.kn=Math.min(7,(this.kn||0)+.12);X.globalAlpha=clamp(1-n*1.1,0,1);X.beginPath();X.rect(-30,-50,60,50);X.clip();Chars.draw(X,'camel',0,Math.round(this.kn),'left',0,{t});}X.restore();};if(this.camel&&this.up>=.5)camel();
    X.fillStyle='rgba(20,10,40,.3)';X.fillRect(tx+20,366,bx+W-tx-30,8);X.drawImage(ship,tx,ty,ship.width*K,ship.height*K);X.drawImage(im,bx,by,W,H);
    // dusk settles on them too
    if(n>.05){const dark=(c,k)=>(this.dk||(this.dk={}))[k]||(this.dk[k]=(()=>{const q=makeCanvas(c.width,c.height),g=q.getContext('2d');g.drawImage(c,0,0);g.globalCompositeOperation='source-in';g.fillStyle='#1c1850';g.fillRect(0,0,c.width,c.height);return q;})());X.globalAlpha=n*.5;X.drawImage(dark(ship,'s'+sf),tx,ty,ship.width*K,ship.height*K);X.globalAlpha=n*.3;X.drawImage(dark(im,'t'),bx,by,W,H);X.globalAlpha=1;}
    if(this.camel&&this.up<.5)camel();
    if(this.back>26&&this.back<80){const u=this.back-26;X.save();X.translate(clamp(this.cx+74,90,390),(this.up<.5?250:210)-Math.min(u,10)*2);X.rotate(-.08+Math.sin(u*.9)*.03*Math.max(0,1-u/30));TO('HONK!',0,0,24,'#fff4d0','center','head','#2c1c40',2);X.restore();}
    if(!this.honked&&this.f>30&&this.f<=130&&!Dialog.active){const c=pressArt();X.drawImage(c,190,398+((t>>4)&1)*2,26,26);TO('Honk!',224,418,22,'#fff8e8','left','bold','#2c1c40',2);}
    if(n>.2){const g=X.createLinearGradient(bx+W,0,GW,0);g.addColorStop(0,`rgba(255,240,170,${.5*n})`);g.addColorStop(1,'rgba(255,240,170,0)');X.fillStyle=g;X.beginPath();X.moveTo(bx+W-4,by+H*.62);X.lineTo(GW,336);X.lineTo(GW,384);X.lineTo(bx+W-4,by+H*.78);X.fill();}
    for(let i=0;i<5;i++){const a=(t*3+i*16)%80;X.globalAlpha=(1-a/80)*.5;X.fillStyle=col('#f8d8a0','#6a6090');X.beginPath();X.arc(tx+40-a,366-a*.12,5+a*.14,0,7);X.fill();}X.globalAlpha=1;
  },
});

// everybody above who has a face in the cast list gets it on the map too
for(const id of['wreckage','wreckcabin','joadsrest','teatent','abeltent','oomtent','dunetent','joadtent','whitenight','antlionpit'])for(const n of MAPS[id].npcs)if(!n.sprite&&!n.bugSprite&&CAST[n.id])n.sprite=CAST[n.id].sprite;

// ═════════════ the truck ═════════════
async function driveOff(s){
  if(!await s.yes('felix',"*Twelve!* My workshop's in *Mushi City*. Ready?","Let's go",'Not yet'))return s.say('felix',"Take your time! I'll look at the *core*.");
  s.music(null);await s.fadeOut(20);s.place('player',40,49,'left');s.spawn({id:'j3',sprite:'joad',name:'CAMEL MAN JOAD',x:38,y:49,dir:'right'});s.spawn({id:'r3',sprite:'rax',name:'WANDERER RAX',x:34,y:49,dir:'right'});s.spawn({id:'z3',sprite:'zara',name:'DUNE SCOUT ZARA',x:35,y:50,dir:'right'});s.hide('joad');s.place('felix',45,48,'left');
  s.companion(null);s.spawn({id:'st3',sprite:'camel',name:'STEINBECK',x:42,y:50,dir:'left'});await s.fadeIn(20);s.music('night');
  if(!flag('c7_bye')){
    s.face('player','j3');await s.say('joad',"Gets cold there. Kettle's on here. *Whenever*.");await s.gear('jacket','poncho',true,{text:'You got the *PONCHO*!'});
    s.face('player','st3');await s.read('Steinbeck takes off your splint. Your arm is *fine*.');setFlag('c7_bye');
  }
  await s.fadeOut(30);
  await theDrive(s);
  setFlag('c7_done');setFlag('noTravel',false);s.despawn('j3');s.despawn('r3');s.despawn('z3');s.despawn('st3');World.refresh();
  if(QUESTS.c8&&MAPS.mushicity){await s.warp('mushicity','truck',undefined,'down','fade');if(G.quest!=='c8')await s.quest('c8');}
  else{Fx.to(0,10);if(QUESTS.c8)await s.quest('c8');}
}
/** The long road: the picture moves by itself, the script just talks over it. */
async function theDrive(s){
  const done=Scenes.push('ch07_drive',{});const D=Scenes.top;await s.fadeIn(40);s.music('desert');
  await s.wait(30);
  D.signs=1;await s.wait(Test.fast?2:300);
  await s.say('felix','I used to get *moths* on this windshield. Then those *signs* went up.');
  D.camel=1;await s.wait(70);await s.say('felix',"Is that camel *passing* us? I'm doing *fifty!*");
  D.camel=2;await s.wait(80);
  D.night=1;await s.wait(40);
  D.city=1;await s.wait(70);await s.say('felix','*Mushi City!* Now we only have to find *parking*.');await s.wait(20);
  await s.fadeOut(40);while(Scenes.top!==D&&Scenes.has('ch07_drive'))Scenes.pop();if(Scenes.top===D)Scenes.pop({win:true});await done;
}
})();
